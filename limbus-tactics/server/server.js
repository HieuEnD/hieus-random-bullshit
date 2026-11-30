#!/usr/bin/env node
'use strict';
/*
 * Limbus Tactics — Multiplayer Server (zero dependency)
 * Chạy:  node server/server.js        (PORT env tuỳ chọn, mặc định 8080)
 * Test:  open http://localhost:8080/  → "OK" nghĩa là server đang chạy
 */
const http = require('http');
const crypto = require('crypto');

const PORT = process.env.PORT || 8080;
const MAX_PLAYERS = 8;
const MAX_ROOMS = 200;
const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

let nextId = 1;
const clients = new Set();
const rooms = new Map();

function makeCode() {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  for (let tries = 0; tries < 40; tries++) {
    let code = '';
    for (let i = 0; i < 4; i++) code += alphabet[crypto.randomInt(alphabet.length)];
    if (!rooms.has(code)) return code;
  }
  return null;
}

function lobbyList(room) {
  return room.players.map(c => ({ id: c.id, name: c.name, host: c === room.host }));
}

function sendTo(client, obj) {
  try { frame(client.socket, 0x81, Buffer.from(JSON.stringify(obj))); } catch (e) { /* drop */ }
}

function broadcast(room, obj, except) {
  for (const c of room.players.slice()) {
    if (c === except) continue;
    sendTo(c, obj);
  }
}

function leaveRoom(client) {
  const room = client.room;
  if (!room) return;
  client.room = null;
  const idx = room.players.indexOf(client);
  if (idx >= 0) room.players.splice(idx, 1);
  if (!room.players.length) { rooms.delete(room.code); return; }
  if (room.host === client) {
    room.host = room.players[0];
    broadcast(room, { t: 'lobby', code: room.code, players: lobbyList(room), note: room.host.name + ' là chủ phòng mới.' });
  } else {
    broadcast(room, { t: 'lobby', code: room.code, players: lobbyList(room), note: client.name + ' đã rời phòng.' });
  }
}

function frame(socket, opcode, payload) {
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.from([0x80 | opcode, len]);
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode; header[1] = 126; header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode; header[1] = 127; header.writeBigUInt64BE(BigInt(len), 2);
  }
  socket.write(Buffer.concat([header, payload]));
}

function parseFrames(client, chunk, onMessage) {
  client.buf = client.buf.length ? Buffer.concat([client.buf, chunk]) : chunk;
  while (true) {
    const buf = client.buf;
    if (buf.length < 2) return;
    const fin = (buf[0] & 0x80) !== 0;
    const opcode = buf[0] & 0x0f;
    const masked = (buf[1] & 0x80) !== 0;
    let len = buf[1] & 0x7f;
    let off = 2;
    if (len === 126) {
      if (buf.length < 4) return;
      len = buf.readUInt16BE(2); off = 4;
    } else if (len === 127) {
      if (buf.length < 10) return;
      len = Number(buf.readBigUInt64BE(2)); off = 10;
    }
    if (len > 4 * 1024 * 1024) { client.socket.destroy(); return; }
    const maskLen = masked ? 4 : 0;
    if (buf.length < off + maskLen + len) return;
    let payload = buf.slice(off + maskLen, off + maskLen + len);
    if (masked) {
      const mask = buf.slice(off, off + 4);
      for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3];
    }
    client.buf = buf.slice(off + maskLen + len);
    if (opcode === 0x8) { try { client.socket.end(); } catch (e) {} return; }
    if (opcode === 0x9) { frame(client.socket, 0xA, payload); continue; }
    if (opcode === 0xA) { client.alive = true; continue; }
    if (opcode === 0x1 && fin) {
      try { onMessage(JSON.parse(payload.toString('utf8'))); } catch (e) { /* ignore bad json */ }
      continue;
    }
  }
}

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
  res.end('LIMBUS TACTICS multiplayer server is running. Phòng: tối đa ' + MAX_PLAYERS + ' người/phòng.');
});

server.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key || (req.headers.upgrade || '').toLowerCase() !== 'websocket') { socket.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + GUID).digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  const client = { id: nextId++, socket, buf: Buffer.alloc(0), name: null, room: null, alive: true };
  clients.add(client);

  const onMessage = (msg) => {
    if (!msg || typeof msg.t !== 'string') return;
    if (msg.t === 'hello') {
      client.name = String(msg.name || 'Người chơi').slice(0, 16);
      sendTo(client, { t: 'welcome', id: client.id });
      return;
    }
    if (msg.t === 'create') {
      if (client.room) leaveRoom(client);
      if (rooms.size >= MAX_ROOMS) { sendTo(client, { t: 'error', msg: 'Server đầy phòng, thử lại sau.' }); return; }
      const code = makeCode();
      if (!code) { sendTo(client, { t: 'error', msg: 'Không tạo được phòng.' }); return; }
      const room = { code, players: [client], host: client, seed: null, started: false };
      rooms.set(code, room);
      client.room = room;
      sendTo(client, { t: 'created', code });
      return;
    }
    if (msg.t === 'join') {
      const room = rooms.get(String(msg.code || '').toUpperCase());
      if (!room) { sendTo(client, { t: 'error', msg: 'Không tìm thấy phòng ' + msg.code + '.' }); return; }
      if (room.players.length >= MAX_PLAYERS) { sendTo(client, { t: 'error', msg: 'Phòng đã đủ 8 người.' }); return; }
      if (client.room) leaveRoom(client);
      client.room = room;
      room.players.push(client);
      sendTo(client, { t: 'joined', code: room.code, started: room.started, seed: room.seed, hostId: room.host.id });
      broadcast(room, { t: 'lobby', code: room.code, players: lobbyList(room), note: client.name + ' đã vào phòng!', except: client });
      return;
    }
    if (!client.room) { sendTo(client, { t: 'error', msg: 'Bạn chưa ở trong phòng nào.' }); return; }
    const room = client.room;
    const isHost = room.host === client;
    if (msg.t === 'start') {
      if (!isHost) { sendTo(client, { t: 'error', msg: 'Chỉ chủ phòng mới bắt đầu được.' }); return; }
      room.started = true;
      room.seed = msg.seed >>> 0;
      broadcast(room, { t: 'start', seed: room.seed, players: lobbyList(room) });
      return;
    }
    if (msg.t === 'state') {
      if (!isHost) return;
      broadcast(room, msg, client);
      return;
    }
    if (msg.t === 'action') {
      broadcast(room, { t: 'action', a: msg.a, from: client.id }, client);
      return;
    }
    if (msg.t === 'chat') {
      broadcast(room, { t: 'chat', m: String(msg.m || '').slice(0, 200), from: client.id, name: client.name });
      return;
    }
    if (msg.t === 'sum') {
      if (!client.room) return;
      const room = client.room;
      if (!room.sums) room.sums = new Map();
      room.sums.set(client.id, { name: client.name, s: msg.s });
      const sums = [];
      for (const [id, v] of room.sums) sums.push({ id, name: v.name, s: v.s });
      broadcast(room, { t: 'roster', sums });
      return;
    }
  };

  socket.on('data', (chunk) => parseFrames(client, chunk, onMessage));
  socket.on('close', () => { clients.delete(client); leaveRoom(client); });
  socket.on('error', () => { try { socket.destroy(); } catch (e) {} clients.delete(client); leaveRoom(client); });
});

setInterval(() => {
  for (const c of clients) {
    if (!c.alive) { try { c.socket.destroy(); } catch (e) {} clients.delete(c); continue; }
    c.alive = false;
    try { frame(c.socket, 0x9, Buffer.alloc(0)); } catch (e) {}
  }
}, 30000).unref();

server.listen(PORT, () => {
  console.log('⚔ LIMBUS TACTICS multiplayer server đang chạy tại ws://localhost:' + PORT);
  console.log('  Mở game (GitHub Pages) → MULTIPLAYER → nhập địa chỉ server này → Tạo phòng & mời bạn bè.');
});
