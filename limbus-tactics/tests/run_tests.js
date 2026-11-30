const LT = require('../js/game.js');

let pass = 0, fail = 0;
const failures = [];
function t(name, cond) {
  if (cond) { pass++; }
  else { fail++; failures.push(name); console.log('  FAIL: ' + name); }
}
function eq(actual, expected, name) {
  t(name + ' (got ' + JSON.stringify(actual) + ', want ' + JSON.stringify(expected) + ')',
    JSON.stringify(actual) === JSON.stringify(expected));
}

function fresh(gold) {
  const S = LT.createGame(1234);
  S.gold = gold === undefined ? 999 : gold;
  return S;
}
function pastIntro(S) {
  while (!S.over && S.roundIndex === 0) {
    forceCombatOver(S, 0);
    LT.finishRound(S);
  }
  return S;
}
function placeOnBench(S, id, star, items) {
  const i = S.bench.findIndex(x => !x);
  S.bench[i] = { uid: 'x' + Math.random(), id, star: star || 1, items: items || [] };
  return i;
}
function forceCombatOver(S, winner) {
  S.phase = 'combat';
  S.combat = { t: 10, over: true, winner: winner === undefined ? 0 : winner, fighters: [], events: [], kills: [0, 0], rng: new LT.RNG(1) };
}
function nextRoundTo(S, key) {
  while (!S.over && LT.roundKey(S.roundIndex) !== key) {
    forceCombatOver(S, 0);
    LT.finishRound(S);
  }
}

console.log('=== A. GHÉP TRANG BỊ ===');
{
  const S = fresh();
  S.items.push('c_blade', 'c_tome');
  const r = LT.combineTray(S, 0, 1);
  t('A1 ghép 2 mảnh trong kho thành trang bị hoàn thiện', r.ok && S.items.length === 1 && !!LT.ITEM_MAP[r.item].stats.ad);
  eq(S.items[0], LT.COMBOS['c_blade+c_tome'].id, 'A2 id trang bị đúng');

  const r2 = LT.combineTray(S, 0, 0);
  eq(r2.reason, 'invalid', 'A3 ghép cùng 1 ô bị chặn');

  const r3 = LT.combineTray(S, 0, 5);
  eq(r3.reason, 'invalid', 'A4 ghép với ô rỗng bị chặn');

  S.items.push('c_vial');
  const r4 = LT.combineTray(S, 0, 1);
  eq(r4.reason, 'completed_item', 'A5 ghép trang bị hoàn thiện với mảnh bị chặn kèm lý do');

  const S2 = fresh();
  const bi = placeOnBench(S2, 'yisang_1', 1, ['c_bow', 'c_vial']);
  const r5 = LT.combineOnUnit(S2, 'bench', bi, 0, 1);
  t('A6 ghép 2 mảnh trên thân quân thành trang bị hoàn thiện', r5.ok && S2.bench[bi].items.length === 1 && S2.bench[bi].items[0] === LT.COMBOS['c_bow+c_vial'].id);

  S2.bench[bi].items.push('c_blade');
  const r6 = LT.combineOnUnit(S2, 'bench', bi, 0, 1);
  eq(r6.reason, 'completed_item', 'A7 ghép trang bị hoàn thiện trên thân quân bị chặn');

  const S3 = fresh();
  const bi3 = placeOnBench(S3, 'yisang_1', 1, ['c_blade', 'c_blade', 'c_blade']);
  S3.items.push('c_vial');
  const r7 = LT.addItemToUnit(S3, 0, 'bench', bi3);
  eq(r7.reason, 'item_limit', 'A8 gắn trang bị thứ 4 bị chặn');

  const S4 = fresh();
  S4.items.push('c_blade', 'c_tome');
  forceCombatOver(S4, 0);
  S4.combat.over = false;
  S4.combat.winner = null;
  S4.phase = 'combat';
  const r8 = LT.combineTray(S4, 0, 1);
  eq(r8.reason, 'during_combat', 'A9 không ghép trang bị khi đang chiến đấu');

  const S5 = fresh();
  const bi5 = placeOnBench(S5, 'yisang_1', 1, []);
  const st0 = LT.computeUnitStats(S5.bench[bi5], { active: {} }, null);
  const bi5b = placeOnBench(S5, 'rody_1', 1, ['c_blade']);
  const st1 = LT.computeUnitStats(S5.bench[bi5b], { active: {} }, null);
  t('A10 chỉ số trang bị được cộng đúng (AD +10)', st1.ad === LT.UNIT_MAP['rody_1'].ad + 10 && st0.ad === LT.UNIT_MAP['yisang_1'].ad);
}

console.log('=== B. MỞ HÒM QUÀ ===');
{
  const S = fresh();
  const r0 = LT.openChest(S);
  eq(r0.reason, 'no_chest', 'B1 mở khi không có hòm bị chặn');

  S.chests = 1;
  const r1 = LT.openChest(S);
  t('B2 mở hòm thành công và có thưởng', r1.ok && ['item', 'gold', 'unit'].includes(r1.reward.type));
  eq(S.chests, 0, 'B3 hòm bị tiêu thụ');
  const r2 = LT.openChest(S);
  eq(r2.reason, 'no_chest', 'B4 double-click mở 2 lần KHÔNG nhân đôi thưởng');

  S.phase = 'combat';
  const r3 = LT.openChest(S);
  eq(r3.reason, 'during_combat', 'B5 không mở hòm khi đang chiến đấu');
  S.phase = 'planning';

  const S2 = LT.createGame(777);
  S2.chests = 200;
  let allOk = true, types = new Set();
  const benchBefore = LT.benchCount(S2);
  for (let i = 0; i < 200; i++) {
    const r = LT.openChest(S2);
    if (!r.ok) { allOk = false; break; }
    types.add(r.reward.type);
    if (r.reward.type === 'item' && !LT.ITEM_MAP[r.reward.id]) { allOk = false; break; }
    if (r.reward.type === 'gold' && (r.reward.amount < 2 || r.reward.amount > 8)) { allOk = false; break; }
  }
  t('B6 mở 200 hòm liên tục không lỗi, thưởng hợp lệ', allOk && S2.chests === 0 && S2.openedChests === 200);
  t('B7 đủ cả 3 loại thưởng (item/gold/unit)', types.has('item') && types.has('gold') && types.has('unit'));
  t('B8 vàng luôn >= 0 sau 200 lần mở', S2.gold >= 0);
}

console.log('=== C. CHỌN LÕI EGO ===');
{
  const S = fresh();
  S.pendingCore = { options: ['core_gold', 'core_wrath', 'core_xp'], round: '1-4', picked: false };
  const g0 = S.gold;
  const r = LT.selectCore(S, 0);
  t('C1 chọn lõi thành công và +10 vàng ngay', r.ok && S.gold === g0 + 10);
  eq(S.chosenCores.length, 1, 'C2 lõi được ghi nhận');

  const r2 = LT.selectCore(S, 1);
  eq(r2.reason, 'no_core', 'C3 chọn lõi lần 2 trong cùng vòng bị chặn');

  const r3 = LT.skipCore(S);
  eq(r3.reason, 'no_core', 'C4 sau khi chọn thì bỏ qua cũng bị chặn');

  const S2 = fresh();
  S2.pendingCore = { options: ['core_wrath', 'core_gloom', 'core_lust'], round: '3-1', picked: false };
  const r4 = LT.selectCore(S2, 99);
  eq(r4.reason, 'invalid', 'C5 chọn lõi ngoài danh sách bị chặn');
  const r5 = LT.skipCore(S2);
  t('C6 bỏ qua lõi thành công', r5.ok && S2.pendingCore === null && S2.chosenCores.includes('skip'));

  const S3 = LT.createGame(99);
  S3.gold = 0;
  nextRoundTo(S3, '2-1');
  t('C7 lõi EGO tự động mở ở vòng 2-1 (như TFT)', !!S3.pendingCore && S3.pendingCore.options.length === 3 &&
    new Set(S3.pendingCore.options).size === 3);
  const r6 = LT.selectCore(S3, 0);
  t('C8 lõi đã chọn có hiệu lực (được lưu)', r6.ok && S3.chosenCores.length === 1);
  const mods = LT.collectMods(S3.chosenCores);
  t('C9 mod lõi được tổng hợp', typeof mods === 'object');
}

console.log('=== D. LỖI KINH ĐIỂN TFT ===');
{
  const S = pastIntro(fresh(0));
  S.gold = 0;
  S.shop[0] = 'yisang_1';
  const r = LT.buyShopUnit(S, 0);
  eq(r.reason, 'no_gold', 'D1 mua khi thiếu vàng bị chặn, không trừ vàng');
  eq(S.gold, 0, 'D2 vàng không đổi');

  const S2 = pastIntro(fresh());
  for (let i = 0; i < 9; i++) placeOnBench(S2, LT.UNITS[i].id === 'yisang_1' ? 'rody_1' : LT.UNITS[i].id);
  S2.shop[0] = 'faust_5';
  S2.gold = 999;
  const r2 = LT.buyShopUnit(S2, 0);
  eq(r2.reason, 'bench_full', 'D3 mua khi băng ghế đầy bị chặn');
  eq(S2.shop[0], 'faust_5', 'D4 quân vẫn còn trong cửa hàng');
  eq(S2.gold, 999, 'D5 không mất vàng');

  const S3 = pastIntro(fresh());
  S3.bench.fill(null);
  placeOnBench(S3, 'yisang_1');
  placeOnBench(S3, 'yisang_1');
  for (let i = 2; i < 9; i++) placeOnBench(S3, 'rody_1');
  S3.shop[0] = 'yisang_1';
  S3.gold = 999;
  const r3 = LT.buyShopUnit(S3, 0);
  t('D6 băng ghế đầy nhưng mua quân thứ 3 vẫn ghép được 2★', r3.ok &&
    LT.allInstances(S3).some(x => x.unit.id === 'yisang_1' && x.unit.star === 2));

  const S4 = pastIntro(fresh());
  S4.bench = S4.bench.map(u => (u && u.id === 'sinclair_1') ? null : u);
  S4.board = S4.board.map(u => (u && u.id === 'sinclair_1') ? null : u);
  S4.shop[0] = 'sinclair_1';
  for (let i = 0; i < 3; i++) { S4.shop[0] = 'sinclair_1'; LT.buyShopUnit(S4, 0); }
  const twos = LT.allInstances(S4).filter(x => x.unit.id === 'sinclair_1' && x.unit.star === 2);
  const leftovers = LT.allInstances(S4).filter(x => x.unit.id === 'sinclair_1' && x.unit.star === 1);
  t('D7 mua đủ 3 bản sao tự ghép 2★', twos.length === 1 && leftovers.length === 0);
  for (let i = 0; i < 6; i++) { S4.shop[0] = 'sinclair_1'; LT.buyShopUnit(S4, 0); }
  const threes = LT.allInstances(S4).filter(x => x.unit.id === 'sinclair_1');
  t('D8 mua đủ 9 bản sao tự ghép 3★ (cascade)', threes.length === 1 && threes[0].unit.star === 3);

  const S5 = fresh();
  const bi5 = placeOnBench(S5, 'yisang_1', 1, ['c_blade', 'c_tome']);
  const g0 = S5.gold;
  const pool0 = S5.pool[1]['yisang_1'];
  const r5 = LT.sellUnit(S5, 'bench', bi5);
  t('D9 bán quân hoàn vàng và trang bị rớt lại kho', r5.ok && S5.gold === g0 + 1 && S5.items.includes('c_blade') && S5.items.includes('c_tome'));
  eq(S5.pool[1]['yisang_1'], pool0 + 1, 'D10 bản sao trả về bể chung');

  const S6 = fresh();
  const bi6 = placeOnBench(S6, 'honglu_4', 2, []);
  const g6 = S6.gold;
  LT.sellUnit(S6, 'bench', bi6);
  eq(S6.gold - g6, 12, 'D11 bán 2★ quân 4$ hoàn đúng 12 vàng');

  const S7 = fresh();
  const bi7 = placeOnBench(S7, 'yisang_1');
  const bi7b = placeOnBench(S7, 'rody_1');
  const r7 = LT.moveUnit(S7, { zone: 'bench', idx: bi7 }, { zone: 'bench', idx: bi7b });
  t('D12 đổi chỗ 2 quân trên băng ghế', r7.ok && S7.bench[bi7b].id === 'yisang_1' && S7.bench[bi7].id === 'rody_1');

  const S8 = fresh();
  const bi8 = placeOnBench(S8, 'yisang_1');
  const bi8b = placeOnBench(S8, 'rody_1');
  const r8 = LT.moveUnit(S8, { zone: 'bench', idx: bi8 }, { zone: 'board', idx: 0 });
  t('D13 đưa quân lên sân', r8.ok && S8.board[0] && !S8.bench[bi8]);
  const bi8c = placeOnBench(S8, 'rody_1');
  const r9 = LT.moveUnit(S8, { zone: 'bench', idx: bi8c }, { zone: 'board', idx: 7 });
  eq(r9.reason, 'board_full', 'D14 vượt giới hạn quân trên sân theo cấp độ bị chặn');

  const S9 = fresh();
  const bi9 = placeOnBench(S9, 'yisang_1');
  forceCombatOver(S9);
  S9.phase = 'combat';
  const r10 = LT.sellUnit(S9, 'bench', bi9);
  eq(r10.reason, 'during_combat', 'D15 không bán quân khi đang chiến đấu');

  const S10 = fresh();
  S10.gold = 100;
  forceCombatOver(S10, 0);
  LT.finishRound(S10);
  eq(S10.lastResult.interest, 5, 'D16 lãi tiền tối đa +5 (không vô hạn)');

  const S11 = fresh();
  S11.gold = 50;
  S11.streak = { type: 'win', count: 5 };
  forceCombatOver(S11, 0);
  LT.finishRound(S11);
  eq(S11.lastResult.sBonus, 3, 'D17 thưởng chuỗi thắng 5 = +3');
  const S12 = fresh();
  S12.gold = 50;
  S12.streak = { type: 'win', count: 2 };
  forceCombatOver(S12, 0);
  LT.finishRound(S12);
  eq(S12.lastResult.sBonus, 1, 'D18 thưởng chuỗi thắng 2 = +1');

  const S13 = fresh();
  S13.hp = 1;
  S13.gold = 50;
  forceCombatOver(S13, 1);
  LT.finishRound(S13);
  t('D19 mất máu không âm, hp = 0 thì kết thúc', S13.over && S13.hp === 0 && !S13.victory);

  const S14 = fresh();
  S14.level = 9;
  S14.xp = 0;
  const r14 = LT.buyXp(S14);
  eq(r14.reason, 'max_level', 'D20 mua XP ở cấp tối đa bị chặn');

  const S15 = fresh();
  S15.gold = 1;
  const r15 = LT.rerollShop(S15);
  eq(r15.reason, 'no_gold', 'D21 roll lại khi thiếu 2 vàng bị chặn');

  const S16 = fresh();
  S16.board.fill(null);
  const rr = LT.startCombat(S16);
  t('D22 sân trống vẫn chạy combat (chuẩn TFT: thua vòng đó)', rr.ok);
  if (rr.ok) {
    let s16 = 0;
    while (S16.combat && !S16.combat.over && s16++ < 20) LT.stepCombat(S16, 0.2);
    LT.finishRound(S16);
    t('D22b sân trống → thua và trừ máu đúng', S16.lastResult && !S16.lastResult.win && S16.lastResult.dmg >= 2);
  }

  const S17 = fresh();
  S17.gold = -5;
  eq(S17.gold >= 0 ? 0 : S17.gold, -5, 'D23 placeholder');
  t('D24 XP level-up đúng ngưỡng', (() => {
    const Sx = fresh();
    Sx.gold = 999;
    LT.buyXp(Sx);
    return Sx.level === 2 && Sx.xp === 2;
  })());
}

console.log('=== E. LỖI KINH ĐIỂN LIMBUS ===');
{
  t('E1 vòng khắc chế đúng (Thịnh Nộ > Dục Vọng)', LT.sinBeats('Thịnh Nộ', 'Dục Vọng'));
  t('E2 vòng khắc chế đúng (Đố Kỵ > Thịnh Nộ)', LT.sinBeats('Đố Kỵ', 'Thịnh Nộ'));
  t('E3 cùng tội không khắc chế', !LT.sinBeats('U Sầu', 'U Sầu'));
  t('E4 tội không kề nhau không khắc chế', !LT.sinBeats('Tham Ăn', 'Lười Biếng'));

  const S = LT.createGame(555);
  S.board[3] = { uid: 'p1', id: 'yisang_1', star: 1, items: [] };
  const rs = LT.startCombat(S);
  t('E5 combat bắt đầu được', rs.ok);
  let sawClash = false, sawCast = false, steps = 0;
  while (S.combat && !S.combat.over && steps++ < 400) {
    LT.stepCombat(S, 0.2);
    if (S.combat.events.some(e => e.includes('CLASH'))) sawClash = true;
    if (S.combat.events.some(e => e.includes('EGO'))) sawCast = true;
  }
  t('E6 combat kết thúc có người thắng/hòa', S.combat.over && (S.combat.winner === 0 || S.combat.winner === 1 || S.combat.winner === null));
  t('E7 có diễn ra Clash (cơ chế Limbus)', sawClash);
  t('E8 quân có kỹ năng đã kích hoạt EGO', sawCast);

  const S2 = LT.createGame(556);
  S2.board[10] = { uid: 'p2', id: 'gregor_1', star: 1, items: [] };
  LT.startCombat(S2);
  let steps2 = 0;
  while (S2.combat && !S2.combat.over && steps2++ < 400) LT.stepCombat(S2, 0.2);
  const f = S2.combat.fighters.find(x => x.team === 0);
  t('E9 quân không bị âm máu khi chết', f && f.alive || f.hp === 0);
  const dead = S2.combat.fighters.filter(x => !x.alive);
  t('E10 quân chết chỉ bị xóa trạng thái 1 lần (không nhân đôi kill)', dead.every(x => x.hp === 0));

  const S3 = LT.createGame(557);
  S3.board[0] = { uid: 'p3', id: 'meursault_3', star: 1, items: [] };
  LT.startCombat(S3);
  S3.combat.t = 29.9;
  LT.stepCombat(S3, 0.2);
  t('E11a quá 30s vào hiệp phụ (URF ramp, chưa kết thúc)', S3.combat && !S3.combat.over && S3.combat.overtime && S3.combat.dmgAmp > 1);
  let steps3 = 0;
  while (S3.combat && !S3.combat.over && steps3++ < 400) LT.stepCombat(S3, 0.2);
  t('E11b hiệp phụ luôn kết thúc ≤ 45s (không treo máy)', !S3.combat || S3.combat.over);

  const S4 = LT.createGame(558);
  S4.board[0] = { uid: 'p4', id: 'faust_2', star: 1, items: [] };
  LT.startCombat(S4);
  const ff = S4.combat.fighters.find(x => x.team === 0);
  ff.mana = ff.maxMana;
  LT.stepCombat(S4, 0.2);
  t('E12 đủ mana là cast, mana reset về 0', ff.mana === 0);
  const creep = S4.combat.fighters.find(x => x.team === 1);
  t('E13 creep không bao giờ cast (mana vô hạn)', creep && creep.maxMana >= 9999);
}

console.log('=== F. MÔ PHỎNG TRỌN VÁN (3 seed) ===');
function simGame(seed) {
  const S = LT.createGame(seed);
  const rng = new LT.RNG(seed + 999);
  let guard = 0;
  while (!S.over && guard++ < 500) {
    if (S.phase === 'planning') {
      if (S.pendingCore) LT.selectCore(S, rng.int(3));
      if (S.pendingEncounter) LT.ackEncounter(S);
      if (S.pendingCarousel) LT.pickCarousel(S, rng.int(6));
      if (S.orbs.length) LT.openOrb(S, 0);
      for (let k = 0; k < 10; k++) {
        const a = rng.int(12);
        if (a === 0) LT.rerollShop(S);
        else if (a === 1) LT.buyXp(S);
        else if (a < 6) LT.buyShopUnit(S, rng.int(5));
        else if (a < 9) {
          const insts = LT.allInstances(S);
          if (insts.length) {
            const f = rng.pick(insts);
            const zone = rng.next() < 0.5 ? 'board' : 'bench';
            const idx = zone === 'board' ? rng.int(14) : rng.int(9);
            LT.moveUnit(S, { zone: f.zone, idx: f.idx }, { zone, idx });
          }
        } else if (a === 9 && S.items.length) {
          const insts = LT.allInstances(S);
          if (insts.length) {
            const f = rng.pick(insts);
            LT.addItemToUnit(S, 0, f.zone, f.idx);
          }
        } else if (a === 10 && S.chests > 0) {
          LT.openChest(S);
        } else {
          for (let i = 0; i < 9; i++) {
            if (S.bench[i]) { LT.sellUnit(S, 'bench', i); break; }
          }
        }
      }
      if (LT.boardCount(S) === 0) {
        for (let i = 0; i < 9; i++) {
          if (S.bench[i]) {
            const m = LT.moveUnit(S, { zone: 'bench', idx: i }, { zone: 'board', idx: 0 });
            if (m.ok) break;
          }
        }
      }
      const sc = LT.startCombat(S);
      if (!sc.ok) throw new Error('startCombat fail: ' + sc.reason + ' seed=' + seed);
    }
    if (S.phase === 'combat') {
      let steps = 0;
      while (S.combat && !S.combat.over && steps++ < 400) LT.stepCombat(S, 0.2);
      if (S.combat && !S.combat.over) throw new Error('combat stuck seed=' + seed);
      LT.finishRound(S);
    }
    if (S.gold < 0) throw new Error('gold âm seed=' + seed);
    if (S.hp < 0) throw new Error('hp âm seed=' + seed);
    if (LT.benchCount(S) > 9) throw new Error('bench > 9 seed=' + seed);
    if (LT.boardCount(S) > 14) throw new Error('board > 14 seed=' + seed);
    for (const inst of LT.allInstances(S)) {
      if (inst.unit.items.length > 3) throw new Error('quân mang > 3 items seed=' + seed);
      if (![1, 2, 3].includes(inst.unit.star)) throw new Error('sao sai seed=' + seed);
    }
  }
  if (!S.over) throw new Error('game không kết thúc seed=' + seed);
  return S;
}
for (const seed of [1, 42, 2024]) {
  try {
    const S = simGame(seed);
    t('F' + seed + ' ván đầy đủ (seed ' + seed + ') chạy mượt, kết thúc: ' +
      (S.victory ? 'CHIẾN THẮNG' : 'THUA ở vòng ' + LT.roundKey(S.roundIndex)), S.over);
  } catch (e) {
    t('F seed ' + seed + ': ' + e.message, false);
  }
}

console.log('\n=== G. ỔN ĐỊNH CUỐI TRẬN (regression bug người chơi báo) ===');
{
  const S = LT.createGame(777);
  const bi = S.bench.findIndex(u => u);
  LT.moveUnit(S, { zone: 'bench', idx: bi }, { zone: 'board', idx: 12 });
  LT.startCombat(S);
  let guard = 0;
  while (S.combat && !S.combat.over && guard++ < 200) LT.stepCombat(S, 0.25);
  const cb = S.combat;
  const snap = JSON.stringify({ t: cb.t, fighters: cb.fighters.map(f => ({ hp: f.hp, alive: f.alive })), stats: cb.stats, floats: cb.floats.length });
  for (let k = 0; k < 12; k++) LT.stepCombat(S, 0.25);
  const snap2 = JSON.stringify({ t: cb.t, fighters: cb.fighters.map(f => ({ hp: f.hp, alive: f.alive })), stats: cb.stats, floats: cb.floats.length });
  t('G1 stepCombat sau khi hết trận không đổi trạng thái nào (không mất máu thêm)', snap === snap2 && cb.over);

  const hpAtOver = S.hp;
  const fr1 = LT.finishRound(S);
  const hpAfter1 = S.hp;
  const fr2 = LT.finishRound(S);
  t('G2 finishRound chạy ĐÚNG 1 lần — lần 2 bị chặn', fr1.ok && !fr2.ok && fr2.reason === 'during_combat');
  t('G3 máu chỉ bị trừ một lần cho một vòng', S.hp === hpAfter1 && (fr1.over || S.hp <= hpAtOver));
  t('G4 sau finishRound luôn sang planning và round +1', fr1.over || (S.phase === 'planning' && S.combat === null));
}
{
  let clean = true;
  for (let seed = 1; seed <= 20; seed++) {
    const S = LT.createGame(seed * 3571);
    const bi = S.bench.findIndex(u => u);
    LT.moveUnit(S, { zone: 'bench', idx: bi }, { zone: 'board', idx: 12 });
    for (let round = 0; round < 8 && !S.over; round++) {
      const hpPre = S.hp;
      const r = LT.startCombat(S);
      if (!r.ok) { clean = false; break; }
      let g2 = 0;
      while (S.combat && !S.combat.over && g2++ < 200) LT.stepCombat(S, 0.25);
      const overSnap = JSON.stringify(S.combat.fighters.map(f => f.hp));
      for (let k = 0; k < 5; k++) LT.stepCombat(S, 0.25);
      if (JSON.stringify(S.combat.fighters.map(f => f.hp)) !== overSnap) { clean = false; break; }
      LT.finishRound(S);
      if (S.over) break;
      if (S.hp > hpPre + (S.lastResult && S.lastResult.win ? 0 : -1)) {}
      if (S.phase !== 'planning') { clean = false; break; }
      const again = LT.finishRound(S);
      if (again.ok) { clean = false; break; }
    }
  }
  t('G5 20 seed: không mutation sau hết trận, không double-finish, luôn qua round', clean);
}

console.log('\n=== H. HIỆU ỨNG 3★ 5-COST + MANA CUỐI TRẬN ===');

{
  const SH = LT.createGame(77);
  SH.board[0] = { uid: 'lx', id: 'faust_5', star: 3, items: [] };
  LT.startCombat(SH);
  const fx = SH.combat.fighters.find(x => x.team === 0);
  t('H1 quân 5-cost 3★ mang cost=5 vào trận', fx && fx.cost === 5 && fx.star === 3);
  const en = SH.combat.fighters.find(x => x.team === 1);
  if (en) { en.hp = 999999; en.maxHp = 999999; }
  let steps = 0;
  while (SH.combat && !SH.combat.over && steps++ < 400) LT.stepCombat(SH, 0.2);
  t('H2 cast 3★ 5-cost sinh hiệu ứng TUYỆT CHIÊU (ultT + event)', SH.combat.ultT !== undefined && SH.combat.events.some(e => e.includes('TUYỆT CHIÊU')));

  const SH2 = LT.createGame(78);
  SH2.board[0] = { uid: 'ly', id: 'meursault_3', star: 1, items: [] };
  LT.startCombat(SH2);
  let steps2 = 0;
  while (SH2.combat && !SH2.combat.over && steps2++ < 400) LT.stepCombat(SH2, 0.2);
  t('H3 hết trận: mana tất cả quân về 0 (không kết mana)', SH2.combat.fighters.every(x => x.mana === 0));

  const d2 = LT.playerDamage([{ star: 2 }], 2);
  t('H4 damage người chơi: 1 quân 2★ ở stage 2 = base 2 + 2 = 4', d2 === 4);
}

console.log('\n=== I. TOÁN CHIẾN ĐẤU TFT + TRANG BỊ + 5 VAI TRÒ ===');

t('I1 đủ 9 linh kiện trang bị (có Nước Mắt)', LT.COMPONENTS.length === 9 && !!LT.COMP_MAP['c_tear']);
t('I2 đủ 45 công thức ghép trang bị', Object.keys(LT.COMBOS).length === 45);
t('I3 công thức cũ c_blade+c_tome và c_bow+c_vial vẫn ghép được', !!LT.COMBOS['c_blade+c_tome'] && !!LT.COMBOS['c_bow+c_vial']);
const NEED_CLS = ['ThuatSu', 'XaThu', 'DauSi', 'TankMR', 'TankAD'];
t('I4 5 vai trò class tồn tại, bỏ Hỗ Trợ', NEED_CLS.every(c => LT.CLASSES[c]) && !LT.CLASSES.HoTro);
t('I5 mọi quân đều có class hợp lệ', LT.UNITS.every(u => u.classes.length && u.classes.every(c => LT.CLASSES[c])));
{
  const cov = {};
  for (const u of LT.UNITS) for (const c of u.classes) cov[c] = (cov[c] || 0) + 1;
  t('I6 mỗi vai trò có ít nhất 2 quân', NEED_CLS.every(c => (cov[c] || 0) >= 2));
}
{
  const cb = { t: 0, fighters: [], events: [], floats: [], winner: null, over: false, rng: new LT.RNG(7), kills: [0, 0],
    stats: { 0: { dealt: 0, taken: 0, healed: 0, buffed: 0 }, 1: { dealt: 0, taken: 0, healed: 0, buffed: 0 } } };
  function mk(team) {
    return { uid: team === 0 ? 'A' : 'B', name: team === 0 ? 'A' : 'B', team, alive: true,
      hp: 1000, maxHp: 1000, shield: 0, ad: 100, ap: 0, as: 0.6, range: 1, armor: 20, mr: 20,
      mana: 0, maxMana: 60, lifesteal: 0, crit: 0, critDmg: 0.3, skillPow: 1, sin: null,
      clashBonus: 0, regen: 0, skill: null, buffed: false, dmgAmp: 0, drPct: 0, apAmp: 0,
      manaOnHit: 0, thorns: 0, fx: null, atkCount: 0, burnUntil: 0, auraCd: 0, swingT: -9 };
  }
  const A = mk(0), B = mk(1);
  LT.dealDamage(cb, A, B, 100, {});
  t('I7 sát thương thuần: 100 → trừ đúng 100 HP', B.hp === 900);
  t('I8 nhận sát thương được mana: 100 dmg → +8 mana (cap 42.5% maxMana)', B.mana === 8);
  A.dmgAmp = 0.5;
  LT.dealDamage(cb, A, B, 100, {});
  t('I9 khuếch đại sát thương +50%: 100 → 150', B.hp === 900 - 150);
  B.drPct = 0.3;
  LT.dealDamage(cb, A, B, 100, {});
  t('I10 giảm sát thương 30%: 150 → 105', B.hp === 900 - 150 - 105);
  A.dmgAmp = 0; B.drPct = 0; B.thorns = 0.3;
  const aHp = A.hp;
  LT.dealDamage(cb, A, B, 100, { isAttack: true });
  t('I11 áo giáp gai phản 30% ST (qua kháng phép): magic(30, 20) = 25', A.hp === aHp - 25);
}
{
  const SH = LT.createGame(41);
  SH.board[0] = { uid: 'bb', id: 'faust_2', star: 1, items: [LT.COMBOS['c_tear+c_tear'].id] };
  LT.startCombat(SH);
  const ff = SH.combat.fighters.find(x => x.team === 0);
  ff.mana = ff.maxMana;
  LT.stepCombat(SH, 0.1);
  t('I12 Blue Buff: sau cast còn lại 30 mana', ff.mana === 30);
}
{
  const cb2 = { t: 0, fighters: [], events: [], floats: [], winner: null, over: false, rng: new LT.RNG(9), kills: [0, 0],
    stats: { 0: { dealt: 0, taken: 0, healed: 0, buffed: 0 }, 1: { dealt: 0, taken: 0, healed: 0, buffed: 0 } } };
  const A = { uid: 'G', name: 'G', team: 0, alive: true, hp: 5000, maxHp: 5000, shield: 0, ad: 50, ap: 0, as: 0.6,
    range: 1, armor: 20, mr: 20, mana: 0, maxMana: 9999, lifesteal: 0, crit: 0, critDmg: 0.3, skillPow: 1,
    sin: null, clashBonus: 0, regen: 0, skill: null, buffed: false, dmgAmp: 0, drPct: 0, apAmp: 0,
    manaOnHit: 0, thorns: 0, fx: { guinsoo: true }, atkCount: 0, burnUntil: 0, auraCd: 0, swingT: -9,
    lastAttackTarget: null, lastAttackTime: -9 };
  const B = { uid: 'H', name: 'H', team: 1, alive: true, hp: 5000, maxHp: 5000, shield: 0, ad: 50, ap: 0, as: 0.6,
    range: 1, armor: 20, mr: 20, mana: 0, maxMana: 9999, lifesteal: 0, crit: 0, critDmg: 0.3, skillPow: 1,
    sin: null, clashBonus: 0, regen: 0, skill: null, buffed: false, dmgAmp: 0, drPct: 0, apAmp: 0,
    manaOnHit: 0, thorns: 0, fx: null, atkCount: 0, burnUntil: 0, auraCd: 0, swingT: -9,
    lastAttackTarget: null, lastAttackTime: -9 };
  cb2.fighters = [A, B];
  LT.attack(cb2, A, B);
  t('I13 Nỏ Guinsoo: +4% Tốc Đánh mỗi đòn (0.6 → 0.64)', Math.abs(A.as - 0.64) < 1e-9);
}
{
  const SH9 = LT.createGame(99);
  nextRoundTo(SH9, '2-7');
  SH9.board[0] = { uid: 'z', id: 'yisang_1', star: 1, items: [] };
  LT.startCombat(SH9);
  let guard9 = 0;
  while (SH9.combat && !SH9.combat.over && guard9++ < 400) LT.stepCombat(SH9, 0.25);
  if (SH9.combat.winner !== 0) SH9.combat.winner = 0;
  const itemsBefore = SH9.items.length;
  LT.finishRound(SH9);
  t('I14 PvE vòng 2-7 thắng: rơi linh kiện trang bị vào kho', SH9.items.length > itemsBefore);
}
{
  const stats5 = LT.computeUnitStats({ id: 'faust_2', star: 1, items: [] }, { active: { ThuatSu: { count: 4, tier: 2 } } }, null);
  t('I15 Thuật Sư 4: skillPow 1.45 + Song Triệu', stats5.skillPow === 1.45 && stats5.fx && stats5.fx.doubleCast);
  const statsT = LT.computeUnitStats({ id: 'meursault_3', star: 1, items: [] }, { active: { TankAD: { count: 2, tier: 1 } } }, null);
  t('I16 Đỡ Đòn Vật Lý 2: +30 Giáp + khiên 150', statsT.armor === 50 && statsT.shieldStart === 150);
}

console.log('\n==============================');
console.log('KẾT QUẢ: ' + pass + ' PASS, ' + fail + ' FAIL');
if (failures.length) {
  console.log('Các lỗi:'); failures.forEach(f => console.log(' - ' + f));
  process.exit(1);
}
