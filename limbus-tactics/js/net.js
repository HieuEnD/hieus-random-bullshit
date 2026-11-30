(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LimbusNet = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function NetClient() {
    this.ws = null;
    this.id = null;
    this.isHost = false;
    this.code = null;
    this.started = false;
    this.status = 'disconnected';
    this.players = [];
    this.onStatus = null;
    this.onLobby = null;
    this.onStart = null;
    this.onState = null;
    this.onAction = null;
    this.onRoster = null;
    this.onChat = null;
    this.onError = null;
    this.onClose = null;
  }

  NetClient.prototype._emit = function (fn, arg) { if (typeof this[fn] === 'function') this[fn](arg); };

  NetClient.prototype.connect = function (url, name) {
    const self = this;
    self.close();
    self.status = 'connecting';
    self._emit('onStatus', self.status);
    let ws;
    try { ws = new WebSocket(url); } catch (e) { self.status = 'error'; self._emit('onError', 'Không kết nối được server: ' + e.message); return; }
    self.ws = ws;
    ws.onopen = function () {
      self.status = 'connected';
      self._emit('onStatus', self.status);
      self._send({ t: 'hello', name: name || 'Người chơi' });
    };
    ws.onmessage = function (ev) {
      let msg;
      try { msg = JSON.parse(ev.data); } catch (e) { return; }
      self._handle(msg);
    };
    ws.onerror = function () {
      self.status = 'error';
      self._emit('onError', 'Lỗi kết nối — kiểm tra lại địa chỉ server (ws://...).');
      self._emit('onStatus', self.status);
    };
    ws.onclose = function () {
      self.status = 'disconnected';
      self._emit('onStatus', self.status);
      self._emit('onClose', null);
    };
  };

  NetClient.prototype._handle = function (msg) {
    switch (msg.t) {
      case 'welcome': this.id = msg.id; break;
      case 'created':
        this.code = msg.code; this.isHost = true;
        this.players = [{ id: this.id, name: 'Bạn', host: true }];
        this._emit('onLobby', { code: this.code, players: this.players, note: 'Đã tạo phòng — gửi mã cho bạn bè!' });
        break;
      case 'joined':
        this.code = msg.code; this.started = !!msg.started; this.isHost = false;
        this._emit('onLobby', { code: this.code, players: this.players, started: msg.started, seed: msg.seed });
        break;
      case 'lobby':
        this.players = msg.players || [];
        this._emit('onLobby', { code: msg.code, players: this.players, note: msg.note || '' });
        break;
      case 'start':
        this.started = true;
        this._emit('onStart', { seed: msg.seed, players: msg.players || [] });
        break;
      case 'state':
        this._emit('onState', msg.s);
        break;
      case 'roster':
        this._emit('onRoster', msg.sums || []);
        break;
      case 'action':
        this._emit('onAction', { a: msg.a, from: msg.from });
        break;
      case 'chat':
        this._emit('onChat', msg);
        break;
      case 'error':
        this._emit('onError', msg.msg || 'Lỗi server.');
        break;
    }
  };

  NetClient.prototype._send = function (obj) {
    if (this.ws && this.ws.readyState === 1) { this.ws.send(JSON.stringify(obj)); return true; }
    return false;
  };

  NetClient.prototype.createRoom = function () { return this._send({ t: 'create' }); };
  NetClient.prototype.joinRoom = function (code) { return this._send({ t: 'join', code: String(code || '').trim().toUpperCase() }); };
  NetClient.prototype.sendStart = function (seed) { return this._send({ t: 'start', seed: seed >>> 0 }); };
  NetClient.prototype.sendState = function (state) { return this._send({ t: 'state', s: state }); };
  NetClient.prototype.sendAction = function (a) { return this._send({ t: 'action', a: a }); };
  NetClient.prototype.sendSummary = function (s) { return this._send({ t: 'sum', s: s }); };
  NetClient.prototype.sendChat = function (m) { return this._send({ t: 'chat', m: m }); };
  NetClient.prototype.close = function () {
    if (this.ws) { try { this.ws.close(); } catch (e) {} this.ws = null; }
    this.id = null; this.isHost = false; this.code = null; this.started = false; this.players = [];
  };

  return NetClient;
});
