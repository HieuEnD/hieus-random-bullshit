(function () {
  'use strict';
  const LT = window.LimbusTactics;

  const SIN_COLORS = {
    'Thịnh Nộ': '#ff4d5e', 'Dục Vọng': '#ff8ad4', 'Lười Biếng': '#e8d44d',
    'Tham Ăn': '#7ce85c', 'U Sầu': '#5cc8e8', 'Kiêu Ngạo': '#4d6bff', 'Đố Kỵ': '#c84dff'
  };
  const COST_COLORS = { 1: '#8a97a8', 2: '#38c463', 3: '#3193d6', 4: '#c44fd4', 5: '#f5c542' };
  const TIER_STYLE = { 1: 'tier-bronze', 2: 'tier-silver', 3: 'tier-gold' };
  const AUGMENT_TIER = { silver: { cls: 'aug-silver', label: 'BẠC' }, gold: { cls: 'aug-gold', label: 'VÀNG' }, prismatic: { cls: 'aug-prismatic', label: 'CẦU VỒNG' } };
  const PLAN_SECONDS = 30;

  let S = null;
  const ui = { sel: null, combineMode: false, combatTimer: null, finishPending: false,
    statsOpen: false, lastStats: null, planDeadline: 0, planTick: null,
    drag: null, ghost: null, dropEl: null, dragSuppressClick: false, orbReward: null, bannerTimer: null, lobbyTick: null,
    net: null, mp: { active: false, host: false, name: '', sums: {} }, sumTimer: null };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function start(seed) {
    S = LT.createGame(seed);
    ui.sel = null;
    ui.combineMode = false;
    ui.statsOpen = false;
    ui.lastStats = null;
    ui.orbReward = null;
    stopCombatLoop();
    stopPlanning();
    closeModal();
    render();
    startPlanning();
    toast('Chào mừng đến LIMBUS TACTICS! Mua quân ở cửa hàng, đặt lên sân rồi bấm ⚔ Giao Đấu.', true);
  }

  function toast(msg, good) {
    const el = $('toast');
    el.textContent = msg;
    el.className = 'show' + (good ? ' good' : '');
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.className = ''; }, 2400);
  }

  function fail(res) {
    if (res && !res.ok && res.reason) {
      toast(LT.REASONS[res.reason] || res.reason);
      return true;
    }
    return false;
  }

  function stopCombatLoop() {
    if (ui.combatTimer) { clearInterval(ui.combatTimer); ui.combatTimer = null; }
  }

  function startPlanning() {
    ui.planDeadline = Date.now() + PLAN_SECONDS * 1000;
    if (!ui.planTick) ui.planTick = setInterval(tickPlanning, 250);
  }

  function stopPlanning() {
    if (ui.planTick) { clearInterval(ui.planTick); ui.planTick = null; }
  }

  function modalBlocking() {
    return !!(S.pendingCore || S.pendingEncounter || S.pendingCarousel || ui.orbReward || ui.forceChestModal);
  }

  function tickPlanning() {
    if (!S || S.over) { stopPlanning(); return; }
    if (S.phase === 'combat' && S.combat && S.combat.over) {
      stopCombatLoop();
      finishRoundFlow();
      return;
    }
    if (S.phase !== 'planning') return;
    if (modalBlocking()) { ui.planDeadline += 250; updateTimerText(PLAN_SECONDS); return; }
    const left = Math.max(0, (ui.planDeadline - Date.now()) / 1000);
    updateTimerText(left);
    if (left > 0) return;
    if (LT.boardCount(S) === 0) {
      ui.planDeadline = Date.now() + PLAN_SECONDS * 1000;
      updateTimerText(PLAN_SECONDS);
      toast('⏰ Hết giờ nhưng sân trống — hãy kéo quân lên sân!');
      return;
    }
    startCombatFlow();
  }

  function updateTimerText(sec) {
    const el = document.getElementById('planTimer');
    if (el) el.textContent = '⏱ ' + Math.ceil(sec) + 's';
  }

  function incomePreview() {
    const { stage, r } = LT.roundOf(S.roundIndex);
    const interest = Math.min(5, Math.floor(S.gold / 10));
    const sBonus = LT.streakBonus(S.streak.count);
    const pveGold = LT.isPve(S.roundIndex) ? (stage === 5 ? 6 : 2 + r) : 0;
    return 5 + interest + sBonus + pveGold;
  }

  function render() {
    renderHud();
    renderLobby();
    renderTraits();
    renderBoard();
    renderBench();
    renderOrbs();
    renderShop();
    renderControls();
    renderSelected();
    renderTray();
    renderStatsPanel();
    renderModals();
  }

  function xpNeed() {
    return S.level < LT.MAX_LEVEL ? LT.XP_NEED[S.level] : 0;
  }

  function sellRefund(unit) {
    const def = LT.UNIT_MAP[unit.id];
    return def ? def.cost * Math.pow(3, unit.star - 1) : 0;
  }

  function renderHud() {
    const { stage, r } = LT.roundOf(S.roundIndex);
    const need = xpNeed();
    const xpPct = need ? Math.min(100, Math.round(S.xp / need * 100)) : 100;
    const streak = (S.streak.count >= 2 && S.streak.type !== 'none')
      ? '<span class="hud-item ' + (S.streak.type === 'win' ? 'streak-win' : 'streak-lose') + '">' +
        (S.streak.type === 'win' ? '🔥 ' : '🌧 ') + S.streak.count + '</span>' : '';
    $('hud').innerHTML =
      '<div class="hud-left">' +
        '<div class="hud-item hp-box" title="Máu người chơi — về 0 là bị loại">❤ <div class="hpbar"><div class="hpfill" style="width:' + S.hp + '%"></div></div> <b>' + S.hp + '</b></div>' +
        streak +
        (S.chests > 0 ? '<span class="hud-item chest-count" title="Hòm quà chờ mở">🎁 x' + S.chests + '</span>' : '') +
      '</div>' +
      '<div class="hud-center">' +
        '<span class="round-pill">' + (LT.isPve(S.roundIndex) ? '🐉' : '⚔') + ' Vòng ' + stage + '-' + r + '</span>' +
        (S.activeEncounter ? '<span class="hud-item enc-badge" title="' + esc(S.activeEncounter.desc) + '">' + S.activeEncounter.icon + ' ' + esc(S.activeEncounter.name) + '</span>' : '') +
        '<span class="timer-pill' + (S.phase === 'combat' && S.combat && S.combat.overtime ? ' ot' : '') + '" id="planTimer" title="Thời gian chuẩn bị — hết giờ tự động giao đấu">⏱ ' +
          (S.phase === 'combat' && S.combat
            ? (S.combat.overtime ? '⚡ HIỆP PHỤ +' + Math.floor(S.combat.t - 30) + 's' : Math.max(0, Math.ceil(30 - S.combat.t)) + 's')
            : PLAN_SECONDS + 's') + '</span>' +
      '</div>' +
      '<div class="hud-right">' +
        (S.roundMods && S.roundMods.freeRolls > 0 ? '<span class="hud-item free-rolls" title="Roll miễn phí còn lại (kỳ ngộ Phúc Lành)">✨ Roll x' + S.roundMods.freeRolls + '</span>' : '') +
        '<span class="hud-item gold-box" title="Thu nhập vòng tới">🪙 <b>' + S.gold + '</b>' +
          '<span class="income-preview">(+' + incomePreview() + ')</span></span>' +
      '</div>';
  }

  function renderLobby() {
    const el = $('lobbyPanel');
    if (!el) return;
    if (!S.players || !S.players.length) { el.className = 'hidden'; return; }
    const rows = [{ name: 'BẠN', hp: S.hp, alive: !S.over, me: true }]
      .concat(S.players.map(p => ({ name: p.name, hp: p.hp, alive: p.alive, me: false })))
      .sort((a, b) => (b.alive - a.alive) || (b.hp - a.hp));
    el.className = '';
    el.innerHTML = rows.map(r =>
      '<div class="lobby-row' + (r.me ? ' me' : '') + (!r.alive ? ' dead' : '') + '">' +
      '<span class="lname">' + esc(r.name) + '</span>' +
      '<div class="lhp"><div class="lhpfill" style="width:' + Math.max(0, r.hp) + '%"></div></div>' +
      '<b class="lhpnum">' + r.hp + '</b></div>').join('');
  }

  function renderTraits() {
    const ts = LT.computeTraits(S);
    const defs = Object.assign({}, LT.FACTIONS, LT.CLASSES);
    const rows = [];
    for (const key in ts.counts) {
      const def = defs[key];
      if (!def) continue;
      const n = ts.counts[key];
      const act = ts.active[key];
      const nextBp = def.bp.find(b => b > n);
      const cls = act ? ' active ' + (TIER_STYLE[act.tier] || '') : '';
      const goal = nextBp ? ' <span class="trait-goal">' + n + '/' + nextBp + '</span>' : ' <span class="trait-goal">✓ ' + n + '</span>';
      rows.push('<div class="trait-row' + cls + '" title="' + esc(def.effect) + '">' +
        '<span class="trait-hex">' + esc(def.name.charAt(0)) + '</span>' +
        '<span class="trait-name">' + esc(def.name) + '</span>' + goal + '</div>');
    }
    rows.sort((a, b) => (b.includes('active') ? 1 : 0) - (a.includes('active') ? 1 : 0));
    $('traitPanel').innerHTML = '<h4>⚡ Nguồn gốc & Lớp</h4>' +
      (rows.join('') || '<div class="hint">Đặt quân lên sân để kích hoạt hiệu ứng hiệu sách.</div>');
  }

  function unitChip(unit, team, selKey) {
    const def = LT.UNIT_MAP[unit.id];
    if (!def) return '';
    const items = (unit.items || []).map((itId, slot) =>
      '<span class="item-dot" data-act="unitItem" data-zone="' + selKey.zone + '" data-idx="' + selKey.idx + '" data-slot="' + slot + '" title="' +
      esc(LT.ITEM_MAP[itId] ? LT.ITEM_MAP[itId].name : '?') + '">' +
      (LT.ITEM_MAP[itId] ? LT.ITEM_MAP[itId].icon : '?') + '</span>').join('');
    return '<div class="unit team' + team + (isLegend(unit.star, def.cost) ? ' legendary' : '') + '" style="--ccost:' + COST_COLORS[def.cost] + '">' +
      (isLegend(unit.star, def.cost) ? '<div class="ucrown">👑</div>' : '') +
      '<div class="ustar">' + '★'.repeat(unit.star) + '</div>' +
      '<div class="uport"><span class="uname">' + esc(def.name.split(' (')[0]) + '</span></div>' +
      '<div class="uitems">' + items + '</div></div>';
  }

  function isLegend(star, cost) { return star === 3 && cost === 5; }
  function fighterChip(f) {
    const hpPct = Math.max(0, Math.round(f.hp / f.maxHp * 100));
    const shPct = f.shield > 0 ? Math.min(100 - hpPct, Math.round(f.shield / f.maxHp * 100)) : 0;
    const manaPct = (f.maxMana && f.maxMana < 9999 && !S.combat.over) ? Math.min(100, Math.round(f.mana / f.maxMana * 100)) : 0;
    const cbT = (S.combat && S.combat.t) || 0;
    const swinging = f.swingT !== undefined && cbT - f.swingT < 0.25 ? ' swing' : '';
    const hit = f.hitT !== undefined && cbT - f.hitT < 0.2 ? ' hit' : '';
    return '<div class="unit team' + f.team + swinging + hit + (f.alive ? '' : ' dead') + (isLegend(f.star, f.cost) ? ' legendary' : '') + '">' +
      (isLegend(f.star, f.cost) ? '<div class="ucrown">👑</div>' : '') +
      '<div class="ustar">' + '★'.repeat(f.star) + '</div>' +
      '<div class="uport"><span class="uname">' + esc(f.name.split(' (')[0]) + '</span></div>' +
      '<div class="uhpwrap">' +
      '<div class="uhpbar"><div class="uhpfill" style="width:' + hpPct + '%"></div>' +
      (shPct > 0 ? '<div class="ushield" style="width:' + shPct + '%"></div>' : '') + '</div>' +
      (manaPct > 0 ? '<div class="umanabar"><div class="umanafill" style="width:' + manaPct + '%"></div></div>' : '') +
      '</div></div>';
  }

  function renderBoard() {
    const inCombat = S.phase === 'combat' && S.combat;
    const enemyMap = {}, playerMap = {};
    if (inCombat) {
      for (const f of S.combat.fighters) {
        const key = f.r * LT.BOARD_W + f.c;
        const map = f.team === 1 ? enemyMap : playerMap;
        if (!map[key]) map[key] = [];
        map[key].push(f);
      }
    }
    const cb = inCombat ? S.combat : null;
    const shake = cb && cb.ultT !== undefined && cb.t - cb.ultT < 0.6 ? ' shake' : '';
    let html = '<div class="board3d' + shake + '">';
    for (let row = 0; row < 8; row++) {
      html += '<div class="brow' + (row % 2 ? ' odd' : '') + (row < 4 ? ' enemy-half' : ' player-half') + '">';
      for (let col = 0; col < LT.BOARD_W; col++) {
        const key = row * LT.BOARD_W + col;
        if (row < 4) {
          const es = inCombat ? (enemyMap[key] || []) : [];
          const chips = es.map(e => fighterChip(e) + floatsHtml(cb, e)).join('');
          html += '<div class="cell hex' + (es.length ? '' : ' enemy-zone') + '">' + chips + '</div>';
          continue;
        }
        const idx = (row - 4) * LT.BOARD_W + col;
        const unit = inCombat ? null : S.board[idx];
        const selCls = (ui.sel && ui.sel.type === 'unit' && ui.sel.zone === 'board' && ui.sel.idx === idx) ? ' sel' : '';
        const ps = inCombat ? (playerMap[key] || []) : [];
        if (inCombat && ps.length) {
          html += '<div class="cell hex">' + ps.map(pf => fighterChip(pf) + floatsHtml(cb, pf)).join('') + '</div>';
        } else if (unit) {
          html += '<div class="cell hex' + selCls + '" data-act="cell" data-zone="board" data-idx="' + idx + '">' +
            unitChip(unit, 0, { zone: 'board', idx }) + '</div>';
        } else {
          const hint = (ui.sel && (ui.sel.type === 'unit' || ui.sel.type === 'tray')) ? ' highlight' : '';
          html += '<div class="cell hex' + hint + selCls + '" data-act="cell" data-zone="board" data-idx="' + idx + '"></div>';
        }
      }
      html += '</div>';
    }
    html += '</div>';
    $('board').innerHTML = html;
  }

  function floatsHtml(cb, f) {
    if (!cb || !cb.floats || !f) return '';
    const now = cb.t;
    const mine = cb.floats.filter(fl => fl.r === f.r && fl.c === f.c);
    return mine.map(fl => {
      const prog = Math.min(1, (now - fl.born) / 1.0);
      if (prog >= 1) return '';
      const cls = fl.kind === 'death' ? 'dfloat-death' :
        fl.kind === 'heal' ? 'dfloat-heal' :
        fl.kind === 'shield' ? 'dfloat-shield' :
        fl.kind === 'crit' ? 'dfloat-crit' :
        fl.kind === 'ult' ? 'dfloat-ult' : 'dfloat-dmg';
      return '<span class="dfloat ' + cls + '" style="transform:translateY(-' + Math.round(prog * 34) + 'px);opacity:' + (1 - prog).toFixed(2) + '">' +
        esc(fl.text) + '</span>';
    }).join('');
  }

  function renderBench() {
    let html = '';
    for (let i = 0; i < LT.BENCH_SIZE; i++) {
      const unit = S.bench[i];
      const selCls = (ui.sel && ui.sel.type === 'unit' && ui.sel.zone === 'bench' && ui.sel.idx === i) ? ' sel' : '';
      if (unit) {
        html += '<div class="bench-cell' + selCls + '" data-act="cell" data-zone="bench" data-idx="' + i + '">' +
          unitChip(unit, 0, { zone: 'bench', idx: i }) + '</div>';
      } else {
        const hint = (ui.sel && ui.sel.type === 'unit') ? ' highlight' : '';
        html += '<div class="bench-cell' + hint + selCls + '" data-act="cell" data-zone="bench" data-idx="' + i + '"></div>';
      }
    }
    $('bench').innerHTML = html;
  }

  function renderShop() {
    const bar = $('shopBar');
    if (S.phase === 'combat' || S.pendingCore) {
      bar.innerHTML = '<div class="shop-hidden-hint">' +
        (S.pendingCore ? '⚗ Đang chọn Lõi EGO — cửa hàng đóng! Chọn lõi xong sẽ mở lại.' : '⚔ Đang giao tranh — cửa hàng đóng! Kết thúc trận sẽ mở lại.') +
        '</div>';
      return;
    }
    const odds = LT.shopOdds(S.level);
    const need = xpNeed();
    let cards = '';
    for (let i = 0; i < 5; i++) {
      const id = S.shop[i];
      if (!id) { cards += '<div class="shop-card empty">Đã mua</div>'; continue; }
      const def = LT.UNIT_MAP[id];
      const locked = S.roundIndex === 0 ? ' locked' : '';
      cards += '<div class="shop-card' + locked + '" style="--ccost:' + COST_COLORS[def.cost] + '" data-act="shop" data-slot="' + i + '" title="' + esc(def.skill.name + ': ' + def.skill.desc) + '">' +
        '<div class="cport" style="color:' + COST_COLORS[def.cost] + '">' + esc(def.name.charAt(0)) + '</div>' +
        '<div class="cname">' + esc(def.name.split(' (')[0]) + '</div>' +
        '<div class="ctraits">' + esc(def.sin) + ' · ' + def.traits.map(t => esc(LT.FACTIONS[t].name.split(' ')[0])).join(', ') +
        ' · ' + def.classes.map(c => esc(LT.CLASSES[c].name)).join(', ') + '</div>' +
        '<div class="cskill">🌟 ' + esc(def.skill.name) + '</div>' +
        '<span class="ccost">' + def.cost + '🪙</span>' +
        '</div>';
    }
    $('shopBar').innerHTML =
      '<div class="shop-level" title="Mua XP (' + LT.XP_COST + '🪙) để lên cấp — mỗi cấp +1 ô sân và tỉ lệ quân hiếm hơn">' +
        '<b class="lv-num">' + S.level + '</b>' +
        '<div class="lv-info"><b>Cấp ' + S.level + '</b>' +
        (need ? '<div class="xpbar"><div class="xpfill" style="width:' + Math.min(100, Math.round(S.xp / need * 100)) + '%"></div></div><small>' + S.xp + '/' + need + ' XP</small>' : '<small>(TỐI ĐA)</small>') +
        '</div></div>' +
      '<div class="shop-cards">' + cards + '</div>' +
      '<div class="shop-btns">' +
        '<button data-act="lockShop" title="Khóa cửa hàng — không tự làm mới qua vòng (như TFT)">' + (S.shopLocked ? '🔒 Đã khóa' : '🔓 Khóa') + '</button>' +
        '<button data-act="reroll" title="Phím tắt: D — Làm mới cửa hàng (2🪙)"><span>⟳</span>Roll <small>' + LT.REROLL_COST + '🪙</small></button>' +
        '<button data-act="xp" class="xpbtn" title="Phím tắt: F — Mua 4 XP (4🪙)"><span>⤴</span>' + (need ? 'XP <small>' + LT.XP_COST + '🪙</small>' : 'MAX') + '</button>' +
        '<span class="odds" title="Tỉ lệ ra quân theo giá tại cấp hiện tại">Tỉ lệ Lv' + S.level + ': ' + odds.join('/') + '</span>' +
      '</div>';
  }

  function renderControls() {
    const inCombat = S.phase === 'combat';
    const canFight = !inCombat && !S.over && LT.boardCount(S) > 0;
    $('controls').innerHTML =
      '<button data-act="fight" class="primary" ' + (canFight ? '' : 'disabled') +
        ' title="' + (LT.boardCount(S) === 0 ? 'Cần đặt ít nhất 1 quân lên sân (đang còn trên băng ghế)!' : 'Bắt đầu giao tranh vòng này') + '">⚔ GIAO ĐẤU</button>' +
      '<button data-act="chest"' + (inCombat || S.over ? ' disabled' : '') + '>🎁 Hòm Quà (' + S.chests + ')</button>' +
      '<button data-act="restart">↻ Chơi Lại</button>';
  }

  function renderSelected() {
    const el = $('selectedPanel');
    if (S.phase === 'combat') {
      el.innerHTML = '<span class="hint">Đang giao tranh… kết quả sẽ hiện khi trận kết thúc.</span>';
      return;
    }
    if (!ui.sel) {
      el.innerHTML = '<span class="hint">Bấm chọn quân / trang bị để thao tác. Bấm quân rồi bấm ô khác để di chuyển. Phím tắt: <b>D</b> Roll · <b>F</b> XP · <b>W</b> Đặt lên sân · <b>E</b> Bán.</span>';
      return;
    }
    if (ui.sel.type === 'unit') {
      const unit = zoneGet(ui.sel.zone, ui.sel.idx);
      if (!unit) { ui.sel = null; renderSelected(); return; }
      const def = LT.UNIT_MAP[unit.id];
      const st = LT.computeUnitStats(unit, LT.computeTraits(S), LT.collectMods(S.chosenCores));
      const itemPills = unit.items.map((itId, slot) =>
        '<span class="pill" data-act="unitItem" data-zone="' + ui.sel.zone + '" data-idx="' + ui.sel.idx + '" data-slot="' + slot + '">' +
        LT.ITEM_MAP[itId].icon + ' ' + esc(LT.ITEM_MAP[itId].name) + '</span>').join('');
      el.innerHTML = '<div class="sel-head"><b style="color:' + COST_COLORS[def.cost] + '">' + esc(def.name) + ' ' + '★'.repeat(unit.star) + '</b>' +
        '<span class="sin-tag" style="background:' + (SIN_COLORS[def.sin] || '#fff') + '">' + esc(def.sin) + '</span></div>' +
        '<div class="stat-grid">' +
        '<span>❤ HP</span><b>' + st.hp + '</b><span>⚔ AD</span><b>' + st.ad + '</b>' +
        '<span>🔮 AP</span><b>' + st.ap + '</b><span>⚡ TĐ</span><b>' + st.as.toFixed(2) + '</b>' +
        '<span>🎯 Tầm</span><b>' + st.range + '</b><span>🛡 Giáp/KP</span><b>' + st.armor + '/' + st.mr + '</b>' +
        '</div>' +
        '<div class="cskill" title="' + esc(def.skill.desc) + '">🌟 ' + esc(def.skill.name) + ': ' + esc(def.skill.desc) + '</div>' +
        '<div class="row">' + (itemPills || '<span class="hint">Chưa có trang bị</span>') + '</div>' +
        '<div class="row"><button data-act="sell">💰 Bán (+' + sellRefund(unit) + '🪙)</button>' +
        '<button data-act="deselect">✖ Bỏ chọn</button></div>';
      return;
    }
    if (ui.sel.type === 'tray') {
      const it = LT.ITEM_MAP[S.items[ui.sel.idx]];
      if (!it) { ui.sel = null; renderSelected(); return; }
      el.innerHTML = '<b>' + it.icon + ' ' + esc(it.name) + '</b> <span class="hint">(' + statsText(it) + ')</span>' +
        '<div class="row"><span class="hint">Bấm vào 1 quân để trang bị' +
        (LT.COMP_MAP[it.id] ? '; bật Chế độ ghép rồi bấm mảnh thứ 2 để ghép.' : ' (trang bị hoàn thiện, không ghép tiếp được).') + '</span>' +
        '<button data-act="deselect">✖ Bỏ chọn</button></div>';
      return;
    }
    if (ui.sel.type === 'unitItem') {
      const unit = zoneGet(ui.sel.zone, ui.sel.idx);
      if (!unit || !unit.items[ui.sel.slot]) { ui.sel = null; renderSelected(); return; }
      const it = LT.ITEM_MAP[unit.items[ui.sel.slot]];
      el.innerHTML = '<b>' + it.icon + ' ' + esc(it.name) + '</b> trên <b>' + esc(LT.UNIT_MAP[unit.id].name) + '</b>' +
        '<div class="row">' + (ui.combineMode ? '<span class="hint">Bấm 1 mảnh khác trên cùng quân để ghép, hoặc bấm kho đồ để tháo.</span>' : '<span class="hint">Bấm kho đồ để tháo ra.</span>') +
        '<button data-act="unequip">Tháo</button><button data-act="deselect">✖ Bỏ chọn</button></div>';
    }
  }

  function statsText(it) {
    const st = it.stats || {};
    const parts = [];
    if (st.ad) parts.push('+' + st.ad + ' AD');
    if (st.ap) parts.push('+' + st.ap + ' AP');
    if (st.as) parts.push('+' + Math.round(st.as * 100) + '% TĐ');
    if (st.hp) parts.push('+' + st.hp + ' HP');
    if (st.armor) parts.push('+' + st.armor + ' Giáp');
    if (st.mr) parts.push('+' + st.mr + ' KP');
    if (st.manaStart) parts.push('+' + st.manaStart + ' mana đầu trận');
    const p = passiveText(it.passive || {});
    if (p) parts.push(p);
    return parts.join(', ') || '—';
  }

  function passiveText(p) {
    if (!p) return '';
    const parts = [];
    if (p.lifesteal) parts.push('hút ' + Math.round(p.lifesteal * 100) + '%');
    if (p.regen) parts.push('+' + p.regen + ' HP/giây');
    if (p.thorns) parts.push('phản ' + Math.round(p.thorns * 100) + '% ST');
    if (p.manaOnHit) parts.push('+' + p.manaOnHit + ' mana/đòn');
    if (p.manaStart) parts.push('+' + p.manaStart + ' mana đầu trận');
    if (p.crit) parts.push('+' + Math.round(p.crit * 100) + '% Chí Mạng');
    if (p.critDmg) parts.push('+' + Math.round(p.critDmg * 100) + '% ST Chí Mạng');
    if (p.dmgAmp) parts.push('+' + Math.round(p.dmgAmp * 100) + '% Sát Thương');
    if (p.drPct) parts.push('-' + Math.round(p.drPct * 100) + '% ST nhận vào');
    if (p.apAmp) parts.push('+' + Math.round(p.apAmp * 100) + '% AP');
    if (p.shieldStart) parts.push('khiên đầu trận ' + p.shieldStart);
    if (p.shieldStartPct) parts.push('khiên đầu trận ' + Math.round(p.shieldStartPct * 100) + '% HP');
    const FXNAMES = {
      guinsoo: 'Cộng dồn Tốc Đánh', shiv: 'Sét lan chuỗi', runaan: 'Đa xạ',
      blueBuff: 'Hoàn 30 mana sau khi cast', archangel: '+AP theo thời gian',
      burnOnSkill: 'Thiêu đốt khi cast', burnAura: 'Sương thiêu lan',
      giantSlayer: 'Diệt Khổng Lồ (+12% ST)', titan: 'Vảy Titan (+giáp/KP)',
      doubleCast: 'Song Triệu', ionic: 'Xuyên Kháng Phép'
    };
    for (const k in FXNAMES) if (p[k]) parts.push(FXNAMES[k]);
    return parts.join(', ');
  }

  function renderTray() {
    let html = '<h4>🧰 Kho Trang Bị <button data-act="toggleCombine" class="mini">' +
      (ui.combineMode ? '⚒ Ghép: BẬT' : '⚒ Ghép: TẮT') + '</button></h4><div class="tray-grid">';
    if (!S.items.length) html += '<span class="hint">Chưa có trang bị. Mở hòm quà 🎁 để nhận!</span>';
    S.items.forEach((itId, idx) => {
      const it = LT.ITEM_MAP[itId];
      const isComp = !!LT.COMP_MAP[itId];
      const selCls = (ui.sel && ui.sel.type === 'tray' && ui.sel.idx === idx) ? ' selected' : '';
      html += '<div class="tray-item ' + (isComp ? 'component' : 'completed') + selCls + '" data-act="tray" data-idx="' + idx + '">' +
        it.icon + '<span class="tip">' + esc(it.name + ' — ' + statsText(it)) + '</span></div>';
    });
    html += '</div>';
    $('itemTray').innerHTML = html;
  }

  function renderStatsPanel() {
    const el = $('logPanel');
    if (!ui.statsOpen) { el.className = 'hidden'; el.innerHTML = ''; return; }
    el.className = 'stats-open';
    const stats = (S.combat && S.combat.stats) ? S.combat.stats : ui.lastStats;
    let body;
    if (stats) {
      body = '<table class="stats-table"><tr><th></th><th>🔵 Bạn</th><th>🔴 Địch</th></tr>' +
        statRow('⚔ Dame gây ra', stats, 'dealt') +
        statRow('🛡 Dame nhận', stats, 'taken') +
        statRow('💚 Máu đã hồi', stats, 'healed') +
        statRow('✨ Giáp/Khiên đã buff', stats, 'buffed') +
        '</table>';
    } else {
      body = '<div class="hint">Chưa có số liệu. Số liệu hiển thị sau khi giao tranh.</div>';
    }
    let feed = '';
    if (S.phase === 'combat' && S.combat && S.combat.events.length) {
      feed = '<h4>⚔ Diễn Biến</h4>' + S.combat.events.slice(-8).reverse().map(l => '<div>' + esc(l) + '</div>').join('');
    }
    el.innerHTML = '<h4>📊 Thống Kê Trận <span class="hint">(Tab: ẩn/hiện)</span></h4>' + body + feed;
  }

  function statRow(label, stats, k) {
    return '<tr><td>' + label + '</td><td>' + (stats[0][k] || 0) + '</td><td>' + (stats[1][k] || 0) + '</td></tr>';
  }

  function renderOrbs() {
    const el = $('orbRow');
    if (!el) return;
    if (!S.orbs.length) { el.innerHTML = ''; el.className = ''; return; }
    el.className = 'has-orbs';
    el.innerHTML = S.orbs.map((o, i) => {
      const t = LT.ORB_TYPES[o.type] || LT.ORB_TYPES.blue;
      return '<button class="orb orb-' + o.type + '" data-act="orbOpen" data-i="' + i + '" title="' + esc(t.name) + ' — bấm để mở quà!">' + t.icon + '</button>';
    }).join('') + '<span class="orb-hint">Quả cầu quà!</span>';
  }

  function zoneGet(zone, idx) {
    return zone === 'bench' ? S.bench[idx] : zone === 'board' ? S.board[idx] : null;
  }

  function renderModals() {
    if (S.over) { renderGameOverModal(); return; }
    if (S.pendingCore) { renderCoreModal(); return; }
    if (S.pendingEncounter) { renderEncounterModal(); return; }
    if (S.pendingCarousel) { renderCarouselModal(); return; }
    if (ui.orbReward) { renderOrbModal(); return; }
    if (ui.forceChestModal) { renderChestModal(); return; }
    closeModal();
  }

  function renderCarouselModal() {
    const pc = S.pendingCarousel;
    const cards = pc.options.map((id, i) => {
      const def = LT.UNIT_MAP[id];
      const item = pc.items[i] ? LT.ITEM_MAP[pc.items[i]] : null;
      return '<div class="carousel-card" style="--ccost:' + COST_COLORS[def.cost] + '" data-act="carouselPick" data-i="' + i + '">' +
        (item ? '<span class="car-item" title="' + esc(item.name) + '">' + item.icon + '</span>' : '') +
        '<div class="cstar">★</div><div class="cname">' + esc(def.name.split(' (')[0]) + '</div>' +
        '<div class="ctraits">' + esc(def.sin) + ' · ' + def.traits.map(t2 => esc(LT.FACTIONS[t2].name.split(' ')[0])).join(', ') + '</div>' +
        '<span class="ccost">' + def.cost + '🪙</span></div>';
    }).join('');
    openModal('<h2>🌊 VÒNG CAROUSEL</h2>' +
      '<div class="modal-sub">Chọn 1 trong 6 quân đứng trên vòng trận — một số có kèm trang bị!</div>' +
      '<div class="carousel-grid">' + cards + '</div>');
  }

  function renderEncounterModal() {
    const e = S.pendingEncounter;
    openModal('<h2>' + e.icon + ' KÌ NGỘ: ' + esc(e.name) + '</h2>' +
      '<div class="enc-round">Xuất hiện trước vòng ' + esc(e.round) + '</div>' +
      '<div class="modal-sub">' + esc(e.desc) + '</div>' +
      '<div class="modal-actions"><button data-act="encAck" class="primary">Vào trận! ➜</button></div>');
  }

  function renderOrbModal() {
    const rw = ui.orbReward;
    const body = rw.type === 'gold'
      ? '<div class="reward-icon">🪙</div><div class="reward-name">+' + rw.amount + ' Vàng' + (rw.name && rw.name.includes('đầy') ? ' <small>(' + esc(rw.name) + ')</small>' : '') + '</div>'
      : rw.type === 'unit'
        ? '<div class="reward-icon">🧍</div><div class="reward-name">' + esc(rw.name) + ' gia nhập đội ngũ!</div>'
        : '<div class="reward-icon">' + (LT.ITEM_MAP[rw.id] ? LT.ITEM_MAP[rw.id].icon : '📦') + '</div><div class="reward-name">' + esc(rw.name) + '</div>';
    openModal('<h2>🎁 QUẢ CẦU QUÀ</h2>' + body +
      '<div class="modal-actions"><button data-act="orbClose" class="primary">Tuyệt vời!</button></div>');
  }

  function closeModal() {
    ui.forceChestModal = false;
    $('modalRoot').className = '';
    $('modalRoot').innerHTML = '';
  }

  function openModal(html) {
    $('modalRoot').innerHTML = '<div class="modal">' + html + '</div>';
    $('modalRoot').className = 'show';
  }

  function renderCoreModal() {
    const pc = S.pendingCore;
    const cards = pc.options.map((id, i) => {
      const c = LT.CORE_MAP[id];
      const tier = AUGMENT_TIER[(pc.tiers || [])[i]] || AUGMENT_TIER.silver;
      return '<div class="core-card ' + tier.cls + '" data-act="corePick" data-i="' + i + '">' +
        '<div class="core-icon">🔮</div><div class="ctier">' + tier.label + '</div><div class="cname">' + esc(c.name) + '</div><div class="cdesc">' + esc(c.desc) + '</div></div>';
    }).join('');
    openModal('<h2>🔮 CHỌN LÕI EGO</h2>' +
      '<div class="modal-sub">Chọn 1 trong 3 Lõi để nhận sức mạnh cho phần còn lại của trận — như Augment của TFT.</div>' +
      '<div class="cards">' + cards + '</div>' +
      '<button data-act="coreSkip" class="ghost">Bỏ qua</button>');
  }

  function renderChestModal() {
    if (ui.lastChestReward) {
      const rw = ui.lastChestReward;
      const body = rw.type === 'gold'
        ? '<div class="reward-icon">🪙</div><div class="reward-name">+' + rw.amount + ' Vàng</div>'
        : rw.type === 'unit'
          ? '<div class="reward-icon">🧍</div><div class="reward-name">' + esc(rw.name) + ' gia nhập đội ngũ!</div>'
          : '<div class="reward-icon">' + (LT.ITEM_MAP[rw.id] ? LT.ITEM_MAP[rw.id].icon : '📦') + '</div><div class="reward-name">' + esc(rw.name) + '</div>';
      openModal('<h2>🎁 HÒM QUÀ</h2>' + body +
        (S.chests > 0
          ? '<div class="modal-actions"><button data-act="chestOpen" class="primary">Mở tiếp (' + S.chests + ' còn lại)</button> <button data-act="chestClose">Đóng</button></div>'
          : '<div class="modal-actions"><button data-act="chestClose">Đóng</button></div>'));
      return;
    }
    openModal('<h2>🎁 HÒM QUÀ</h2><div class="reward-icon">🎁</div>' +
      '<div class="modal-sub">Bạn có ' + S.chests + ' hòm quà. Bấm để mở!</div>' +
      '<div class="modal-actions"><button data-act="chestOpen" class="primary">📦 Mở Hòm</button> ' +
      '<button data-act="chestClose">Đóng</button></div>');
  }



  function renderGameOverModal() {
    const { stage, r } = LT.roundOf(Math.min(S.roundIndex, LT.TOTAL_ROUNDS - 1));
    openModal('<h2>' + (S.victory ? '🎉 CHIẾN THẮNG TUYỆT ĐỐI!' : '☠️ BẠN ĐÃ GỤC NGÃ') + '</h2>' +
      '<div class="result-line">Sống sót đến vòng ' + stage + '-' + r + ' — Hạng <b>#' + (S.placement || (1 + (S.players || []).filter(p => p.alive).length)) + '/8</b></div>' +
      '<div class="result-line">Hòm đã mở: ' + S.openedChests + ' · Lõi đã chọn: ' + S.chosenCores.filter(c => c !== 'skip').length + '/3</div>' +
      '<div class="modal-actions"><button data-act="restart" class="primary">↻ Chơi Lại</button></div>');
  }

  function showBanner(res) {
    const el = $('banner');
    if (!el) return;
    if (!res) { el.className = ''; return; }
    const kind = res.win ? 'win' : res.draw ? 'draw' : 'lose';
    const title = res.win ? '🏆 THẮNG!' : res.draw ? '⚖ HÒA!' : '☠ THẤT BẠI';
    const dmg = res.dmg ? ' — Mất ' + res.dmg + ' HP' : '';
    const inc = '+' + res.income + '🥙';
    el.innerHTML = '<div class="banner-title">' + title + dmg + '</div>' +
      '<div class="banner-sub">Thu nhập ' + inc + ' · Chuẩn bị vòng ' + LT.roundKey(S.roundIndex) + '</div>';
    el.className = 'show ' + kind;
    clearTimeout(ui.bannerTimer);
    ui.bannerTimer = setTimeout(() => { el.className = ''; }, 2600);
  }

  function sendSummary() {
    if (!ui.mp.active || !ui.net || !S) return;
    const board = S.board.filter(Boolean).slice(0, 9).map(u => ({ id: u.id, star: u.star }));
    ui.net.sendSummary({
      hp: S.hp, alive: !S.over, round: LT.roundKey(S.roundIndex),
      placement: S.over ? (S.placement || 8) : 0, board, level: S.level || 0
    });
  }

  function mergePeers() {
    if (!S || !S.players || !ui.net) return;
    const peers = Object.values(ui.mp.sums).filter(x => x.id !== ui.net.id);
    for (let i = 0; i < S.players.length; i++) {
      const p = S.players[i];
      if (i < peers.length) {
        const peer = peers[i];
        if (p.alive && peer.s && peer.s.alive === false) toast('☠ ' + peer.name + ' đã bị loại! Hạng #' + (peer.s.placement || '?'));
        p.name = '🧑 ' + peer.name;
        p.hp = peer.s ? Math.max(0, peer.s.hp) : p.hp;
        p.alive = peer.s ? peer.s.alive : p.alive;
        p.board = (peer.s && peer.s.board && peer.s.board.length) ? peer.s.board : p.board;
      }
    }
  }

  function mpSetStatus(txt) {
    const el = $('mpStatus');
    if (el) el.textContent = txt;
  }

  function mpRenderRoom() {
    const room = $('mpRoom');
    if (!room) return;
    const net = ui.net;
    if (!net || !net.code) { room.innerHTML = ''; return; }
    room.innerHTML = '<div class="mp-code">PHÒNG: <b>' + esc(net.code) + '</b> — gửi mã này cho bạn bè!</div>';
    const pl = $('mpPlayers');
    const rows = net.players.map(p =>
      '<div class="mp-row' + (p.host ? ' host' : '') + '">' +
      '<span>' + (p.host ? '👑 ' : '🧑 ') + esc(p.name || '...') + '</span>' +
      (p.host ? '<b class="mp-host-tag">CHỦ PHÒNG</b>' : '') + '</div>').join('');
    pl.innerHTML = rows;
    const go = $('mpStartBtn');
    if (go) go.className = net.isHost ? 'primary' : 'hidden';
  }

  function mpWire(net) {
    net.onStatus = (st) => {
      if (st === 'connected') mpSetStatus('Đã kết nối server ✓ — đang tạo/vào phòng...');
      else if (st === 'error') mpSetStatus('Lỗi kết nối — kiểm tra địa chỉ server.');
      else mpSetStatus('Đang kết nối tới server...');
    };
    net.onError = (msg) => mpSetStatus('⚠ ' + msg);
    net.onLobby = (l) => {
      mpRenderRoom();
      if (l.note) mpSetStatus(l.note);
      if (l.started && l.seed !== undefined && l.seed !== null) mpBeginOnline(l.seed);
    };
    net.onStart = (m) => mpBeginOnline(m.seed);
    net.onRoster = (sums) => {
      ui.mp.sums = {};
      for (const e of sums) ui.mp.sums[e.id] = { name: e.name, s: e.s };
      mergePeers();
      if (S) render();
    };
  }

  function mpBeginOnline(seed) {
    if (ui.net && ui.net.started && S && ui.mp.active) return;
    ui.mp.active = true;
    ui.mp.host = !!(ui.net && ui.net.isHost);
    const ls = $('mpScreen');
    if (ls) ls.className = 'hidden';
    start(seed >>> 0);
    sendSummary();
    clearInterval(ui.sumTimer);
    ui.sumTimer = setInterval(sendSummary, 5000);
    toast('🌐 Multiplayer: lobby đang đấu với nhau thật!', true);
  }

  function showMpScreen() {
    const el = $('mpScreen');
    if (!el) return;
    el.className = 'show';
    const nameEl = $('mpName');
    if (nameEl && !nameEl.value) nameEl.value = 'Người chơi ' + (100 + Math.floor(Math.random() * 900));
  }

  const LOBBY_BOTS = ['Jun', 'Vương', 'Khôi', 'Lam', 'Trâm', 'Duy', 'Thiện'];
  function showLobbyScreen() {
    const el = $('lobbyScreen');
    if (!el) { start(Math.floor(Math.random() * 4294967295)); return; }
    el.className = 'show';
    const joined = ['BẠN'];
    const draw = () => {
      const slots = [];
      for (let i = 0; i < 8; i++) {
        const n = joined[i];
        slots.push('<div class="lobby-slot' + (n ? ' filled' : '') + '">' +
          '<span class="ls-ava">' + (n ? (i === 0 ? '🧑' : '🤖') : '·') + '</span>' +
          '<span class="ls-name">' + (n ? esc(n) : 'Đang tìm người chơi...') + '</span>' +
          (n ? '<span class="ls-ready">✓</span>' : '') + '</div>');
      }
      $('lobbySlots').innerHTML = slots.join('');
      const go = $('lobbyGo');
      go.disabled = joined.length < 8;
      go.textContent = joined.length < 8 ? '⏳ ĐANG TÌM (' + joined.length + '/8)' : '▶ BẮT ĐẦU ĐẤU (8/8)';
    };
    draw();
    clearInterval(ui.lobbyTick);
    ui.lobbyTick = setInterval(() => {
      if (joined.length > 7) { clearInterval(ui.lobbyTick); return; }
      joined.push(LOBBY_BOTS[joined.length - 1]);
      draw();
    }, 300);
  }

  function finishRoundFlow() {
    if (ui.finishPending) return;
    ui.finishPending = true;
    setTimeout(() => {
      ui.finishPending = false;
      if (!S || !S.combat || !S.combat.over) return;
      try {
        const orbBefore = S.orbs.length;
        const fr = LT.finishRound(S);
        if (fail(fr)) { render(); return; }
        if (S.orbs.length > orbBefore) {
          const o = S.orbs[S.orbs.length - 1];
          const t = LT.ORB_TYPES[o.type] || LT.ORB_TYPES.blue;
          toast(t.icon + ' ' + t.name + ' rơi ra — nhấn vào quả cầu ở dưới để mở quà!', true);
        }
        showBanner(S.lastResult);
        render();
        startPlanning();
        sendSummary();
        if (!S.over) {
          const nk = LT.roundKey(S.roundIndex);
          setTimeout(() => { toast('— VÒNG ' + nk + (LT.isPve(S.roundIndex) ? ' 🐉 ĐÁNH QUÁI —' : ' ⚔ ĐẤU VỚI ĐỐI THỦ —'), true); }, 1000);
        }
      } catch (e) {
        if (window.console && window.console.error) window.console.error('finishRoundFlow error:', e);
        try { render(); } catch (e2) {}
      }
    }, 3000);
  }

  function startCombatFlow() {
    const res = LT.startCombat(S);
    if (fail(res)) return;
    ui.sel = null;
    render();
    stopCombatLoop();
    stopPlanning();
    let steps = 0;
    ui.combatTimer = setInterval(() => {
      try {
        LT.stepCombat(S, 0.25);
        if (S.combat && S.combat.stats) ui.lastStats = S.combat.stats;
      } catch (e) {
        if (window.console && window.console.error) window.console.error('stepCombat error:', e);
      }
      if (!S.combat || S.combat.over) {
        stopCombatLoop();
        try { render(); } catch (e) {}
        finishRoundFlow();
        return;
      }
      try { render(); } catch (e) {}
      if (++steps > 250) stopCombatLoop();
    }, 250);
  }

  document.addEventListener('click', (ev) => {
    if (ui.dragSuppressClick) { ui.dragSuppressClick = false; return; }
    const t = ev.target.closest('[data-act]');
    if (!t) return;
    const act = t.dataset.act;
    if (act === 'cell') onCellClick(t.dataset.zone, +t.dataset.idx);
    else if (act === 'shop') onShopClick(+t.dataset.slot);
    else if (act === 'tray') onTrayClick(+t.dataset.idx);
    else if (act === 'unitItem') onUnitItemClick(t.dataset.zone, +t.dataset.idx, +t.dataset.slot);
    else if (act === 'reroll') { if (!fail(LT.rerollShop(S))) render(); }
    else if (act === 'lockShop') { const r = LT.toggleShopLock(S); if (!fail(r)) { render(); toast(r.locked ? '🔒 Đã khóa cửa hàng!' : '🔓 Đã mở khóa cửa hàng.', true); } }
    else if (act === 'xp') { if (!fail(LT.buyXp(S))) { render(); toast('⬆ Mua 4 XP!', true); } }
    else if (act === 'fight') startCombatFlow();
    else if (act === 'mpCreate' || act === 'mpJoin') {
      const url = ($('mpUrl') && $('mpUrl').value.trim()) || 'ws://localhost:8080';
      const name = ($('mpName') && $('mpName').value.trim()) || 'Người chơi';
      if (typeof window.LimbusNet !== 'function') { mpSetStatus('⚠ Thiếu js/net.js!'); return; }
      ui.net = new window.LimbusNet();
      ui.mp.name = name;
      mpWire(ui.net);
      ui.net.onStatus = (st) => {
        if (st === 'connected') {
          mpSetStatus('Đã kết nối ✓ ...');
          if (act === 'mpCreate') { ui.net.createRoom(); }
          else {
            const code = ($('mpCode') && $('mpCode').value.trim().toUpperCase()) || '';
            if (code.length < 4) { mpSetStatus('⚠ Nhập mã phòng 4 ký tự!'); return; }
            ui.net.joinRoom(code);
          }
        } else if (st === 'error') mpSetStatus('⚠ Không kết nối được server: ' + url);
        else mpSetStatus('Đang kết nối tới ' + url + ' ...');
      };
      mpSetStatus('Đang kết nối tới ' + url + ' ...');
      ui.net.connect(url, name);
    }
    else if (act === 'mpStart') {
      if (ui.net && ui.net.isHost) { ui.net.sendStart(Math.floor(Math.random() * 4294967295)); }
    }
    else if (act === 'mpBack') {
      if (ui.net) { ui.net.close(); ui.net = null; }
      ui.mp.active = false;
      const el2 = $('mpScreen');
      if (el2) el2.className = 'hidden';
      showMenu();
    }
    else if (act === 'lobbyStart') {
      const ls = $('lobbyScreen');
      if (ls) ls.className = 'hidden';
      clearInterval(ui.lobbyTick);
      start(Math.floor(Math.random() * 4294967295));
    }
    else if (act === 'chest') {
      if (S.chests <= 0) { toast(LT.REASONS.no_chest); return; }
      ui.lastChestReward = null;
      ui.forceChestModal = true;
      render();
    }
    else if (act === 'chestOpen') {
      const res = LT.openChest(S);
      if (fail(res)) {
        if (res.reason === 'no_chest') { ui.forceChestModal = false; closeModal(); render(); }
        return;
      }
      ui.lastChestReward = res.reward;
      ui.forceChestModal = true;
      render();
    }
    else if (act === 'chestClose') { ui.lastChestReward = null; ui.forceChestModal = false; closeModal(); render(); }
    else if (act === 'corePick') {
      const res = LT.selectCore(S, +t.dataset.i);
      if (fail(res)) return;
      closeModal();
      render();
      toast('🔮 Đã chọn Lõi EGO!', true);
    }
    else if (act === 'coreSkip') {
      if (!fail(LT.skipCore(S))) { closeModal(); render(); }
    }
    else if (act === 'carouselPick') {
      const res = LT.pickCarousel(S, +t.dataset.i);
      if (fail(res)) return;
      closeModal();
      render();
      toast(res.gold ? '🌊 Nhận ' + res.gold + ' vàng (băng ghế đầy)!' : '🌊 Đã chọn quân từ Carousel!', true);
    }
    else if (act === 'encAck') {
      if (!fail(LT.ackEncounter(S))) { closeModal(); render(); startPlanning(); toast('Kì ngộ đã áp dụng cho vòng này!', true); }
    }
    else if (act === 'orbOpen') {
      const res = LT.openOrb(S, +t.dataset.i);
      if (fail(res)) return;
      ui.orbReward = res.reward;
      render();
    }
    else if (act === 'orbClose') { ui.orbReward = null; closeModal(); render(); }
    else if (act === 'sell') onSellClick();
    else if (act === 'unequip') onUnequipClick();
    else if (act === 'deselect') { ui.sel = null; render(); }
    else if (act === 'toggleCombine') { ui.combineMode = !ui.combineMode; render(); toast(ui.combineMode ? '⚒ Chế độ ghép BẬT: chọn 2 mảnh để ghép' : 'Chế độ ghép TẮT', true); }
    else if (act === 'restart') start(Math.floor(Math.random() * 4294967295));
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const k = ev.key.toLowerCase();
    if (k === 'escape') { ui.sel = null; render(); return; }
    if (k === 'tab') {
      ev.preventDefault();
      ui.statsOpen = !ui.statsOpen;
      renderStatsPanel();
      return;
    }
    if (S.over || S.pendingCore || S.pendingEncounter || S.pendingCarousel || S.phase === 'combat') return;
    if (k === 'd') { if (!fail(LT.rerollShop(S))) render(); }
    else if (k === 'f') { if (!fail(LT.buyXp(S))) { render(); toast('⬆ Mua 4 XP!', true); } }
    else if (k === 'e') onSellClick();
    else if (k === 'w') {
      if (!ui.sel || ui.sel.type !== 'unit' || ui.sel.zone !== 'bench') { toast('Chọn 1 quân trên băng ghế rồi bấm W để đặt lên sân.'); return; }
      for (let i = 0; i < S.board.length; i++) {
        if (!S.board[i]) {
          const res = LT.moveUnit(S, { zone: 'bench', idx: ui.sel.idx }, { zone: 'board', idx: i });
          if (fail(res)) return;
          ui.sel = null;
          render();
          return;
        }
      }
      toast(LT.REASONS.board_full);
    }
  });

  function onCellClick(zone, idx) {
    if (S.phase === 'combat') { toast(LT.REASONS.during_combat); return; }
    const clicked = zoneGet(zone, idx);
    if (ui.sel && ui.sel.type === 'unit') {
      if (ui.sel.zone === zone && ui.sel.idx === idx) { ui.sel = null; render(); return; }
      const res = LT.moveUnit(S, { zone: ui.sel.zone, idx: ui.sel.idx }, { zone, idx });
      if (fail(res)) return;
      ui.sel = null;
      render();
      return;
    }
    if (ui.sel && ui.sel.type === 'tray') {
      if (!clicked) { toast('Chọn 1 quân để gắn trang bị!'); return; }
      const res = LT.addItemToUnit(S, ui.sel.idx, zone, idx);
      if (fail(res)) return;
      ui.sel = null;
      render();
      toast('🎒 Đã trang bị!', true);
      return;
    }
    if (ui.sel && ui.sel.type === 'unitItem') { ui.sel = null; }
    if (clicked) {
      ui.sel = { type: 'unit', zone, idx };
    }
    render();
  }

  function onShopClick(slot) {
    const res = LT.buyShopUnit(S, slot);
    if (fail(res)) return;
    render();
  }

  function onTrayClick(idx) {
    if (S.phase === 'combat') { toast(LT.REASONS.during_combat); return; }
    if (ui.sel && ui.sel.type === 'unitItem') {
      const res = LT.removeItemFromUnit(S, ui.sel.zone, ui.sel.idx, ui.sel.slot);
      if (fail(res)) return;
      ui.sel = null;
      render();
      toast('Tháo trang bị về kho.', true);
      return;
    }
    if (ui.sel && ui.sel.type === 'tray' && ui.combineMode && ui.sel.idx !== idx) {
      const res = LT.combineTray(S, ui.sel.idx, idx);
      if (fail(res)) return;
      ui.sel = null;
      render();
      toast('⚒ Ghép trang bị thành công!', true);
      return;
    }
    ui.sel = (ui.sel && ui.sel.type === 'tray' && ui.sel.idx === idx) ? null : { type: 'tray', idx };
    render();
  }

  function onUnitItemClick(zone, idx, slot) {
    if (S.phase === 'combat') { toast(LT.REASONS.during_combat); return; }
    if (ui.sel && ui.sel.type === 'unitItem' && ui.combineMode &&
      ui.sel.zone === zone && ui.sel.idx === idx && ui.sel.slot !== slot) {
      const res = LT.combineOnUnit(S, zone, idx, ui.sel.slot, slot);
      if (fail(res)) return;
      ui.sel = null;
      render();
      toast('⚒ Ghép trang bị trên thân quân thành công!', true);
      return;
    }
    ui.sel = (ui.sel && ui.sel.type === 'unitItem' && ui.sel.zone === zone && ui.sel.idx === idx && ui.sel.slot === slot)
      ? null : { type: 'unitItem', zone, idx, slot };
    render();
  }

  function onSellClick() {
    if (!ui.sel || ui.sel.type !== 'unit') return;
    const res = LT.sellUnit(S, ui.sel.zone, ui.sel.idx);
    if (fail(res)) return;
    ui.sel = null;
    render();
  }

  function onUnequipClick() {
    if (!ui.sel || ui.sel.type !== 'unitItem') return;
    const res = LT.removeItemFromUnit(S, ui.sel.zone, ui.sel.idx, ui.sel.slot);
    if (fail(res)) return;
    ui.sel = null;
    render();
    toast('Tháo trang bị về kho.', true);
  }

  function initDrag() {
    document.addEventListener('pointerdown', (ev) => {
      if (ui.dragSuppressClick) return;
      if (ev.preventDefault) ev.preventDefault();
      if (!S || S.phase !== 'planning' || S.over || S.pendingCore || S.pendingEncounter || S.pendingCarousel) return;
      const t = ev.target.closest('[data-act="cell"]');
      if (t) {
        const zone = t.dataset.zone, idx = +t.dataset.idx;
        if (!zoneGet(zone, idx)) return;
        const def = LT.UNIT_MAP[zoneGet(zone, idx).id];
        ui.drag = { from: { zone, idx }, startX: ev.clientX, startY: ev.clientY, moved: false, target: null, name: def ? def.name.split(' (')[0] : '?' };
        return;
      }
      const tr = ev.target.closest('[data-act="tray"]');
      if (tr) {
        const ti = +tr.dataset.idx;
        const it = LT.ITEM_MAP[S.items[ti]];
        if (!it) return;
        ui.drag = { from: { tray: ti }, startX: ev.clientX, startY: ev.clientY, moved: false, target: null, name: it.icon + ' ' + it.name };
      }
    });
    document.addEventListener('pointermove', (ev) => {
      if (!ui.drag) return;
      const dx = ev.clientX - ui.drag.startX, dy = ev.clientY - ui.drag.startY;
      if (!ui.drag.moved && Math.hypot(dx, dy) < 8) return;
      if (!ui.drag.moved) {
        ui.drag.moved = true;
        showGhost(ui.drag.name, ev.clientX, ev.clientY);
      }
      moveGhost(ev.clientX, ev.clientY);
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const drop = el && el.closest ? el.closest('[data-act="cell"]') : null;
      const sz = el && el.closest ? el.closest('#sellZone') : null;
      setDropTarget(sz ? { sell: true, el: sz } : (drop ? { zone: drop.dataset.zone, idx: +drop.dataset.idx, el: drop } : null));
    });
    document.addEventListener('pointerup', (ev) => {
      if (!ui.drag) return;
      const d = ui.drag;
      ui.drag = null;
      removeGhost();
      setDropTarget(null);
      if (!d.moved) return;
      ui.dragSuppressClick = true;
      setTimeout(() => { ui.dragSuppressClick = false; }, 0);
      if (d.from.tray !== undefined) {
        if (d.target && !d.target.sell) {
          const r = LT.addItemToUnit(S, d.from.tray, d.target.zone, d.target.idx);
          if (!fail(r)) { toast('🎒 Đã gắn trang bị!', true); render(); return; }
          render();
          return;
        }
        toast('Kéo trang bị vào 1 quân để gắn!');
        return;
      }
      if (d.target && d.target.sell) {
        const unit = zoneGet(d.from.zone, d.from.idx);
        const res = LT.sellUnit(S, d.from.zone, d.from.idx);
        if (!fail(res)) { toast('💰 Đã bán (+' + sellRefund(unit) + '🪙)', true); render(); }
        return;
      }
      if (d.target) {
        if (d.target.zone === d.from.zone && d.target.idx === d.from.idx) return;
        const res = LT.moveUnit(S, d.from, { zone: d.target.zone, idx: d.target.idx });
        fail(res);
        render();
      }
    });
    document.addEventListener('pointercancel', () => {
      if (!ui.drag) return;
      ui.drag = null;
      removeGhost();
      setDropTarget(null);
    });
    document.addEventListener('dragstart', (ev) => { ev.preventDefault(); });
  }

  function showGhost(name, x, y) {
    removeGhost();
    const g = document.createElement('div');
    g.className = 'drag-ghost';
    g.textContent = name;
    document.body.appendChild(g);
    ui.ghost = g;
    moveGhost(x, y);
  }

  function moveGhost(x, y) {
    if (!ui.ghost) return;
    ui.ghost.style.left = (x + 12) + 'px';
    ui.ghost.style.top = (y - 10) + 'px';
  }

  function removeGhost() {
    if (ui.ghost) { ui.ghost.remove(); ui.ghost = null; }
  }

  function setDropTarget(target) {
    if (ui.dropEl && ui.dropEl.el) ui.dropEl.el.classList.remove('drag-over');
    ui.dropEl = target;
    if (ui.drag) ui.drag.target = target;
    if (target && target.el) target.el.classList.add('drag-over');
    const sz = document.getElementById('sellZone');
    if (sz) sz.className = target && target.sell ? 'active' : '';
  }

  initDrag();

  function showMenu() {
    const el = $('menuRoot');
    el.className = 'show';
    el.innerHTML =
      '<div class="menu-box">' +
        '<div class="menu-art">⚔</div>' +
        '<h1 class="menu-title">LIMBUS TACTICS</h1>' +
        '<div class="menu-sub">Đấu Trường Tổng Hợp Sinh Tồn — TFT × Limbus Company</div>' +
        '<button data-act="menuStart" class="primary menu-start">▶ VÀO TRẬN</button>' +
        '<button data-act="menuMulti" class="menu-start">🌐 MULTIPLAYER</button>' +
        '<div class="menu-guide">' +
          '<div><b>Mua quân</b> ở cửa hàng dưới, <b>kéo thả</b> lên sân hex</div>' +
          '<div>3 quân giống nhau → ghép thành <b>★★</b>, 3 quân ★★ → <b>★★★</b></div>' +
          '<div>Thắng vòng đánh quái để nhận <b>trang bị + quả cầu quà</b></div>' +
          '<div>Phím: <b>D</b> Roll · <b>F</b> Mua XP · <b>W</b> Đặt quân · <b>E</b> Bán · <b>Tab</b> Thống kê</div>' +
        '</div>' +
      '</div>';
  }

  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-act="menuStart"]');
    if (t) {
      $('menuRoot').className = '';
      $('menuRoot').innerHTML = '';
      ui.mp.active = false;
      showLobbyScreen();
    }
    const tm = ev.target.closest('[data-act="menuMulti"]');
    if (tm) {
      $('menuRoot').className = '';
      $('menuRoot').innerHTML = '';
      showMpScreen();
    }
  });

  showMenu();
})();
