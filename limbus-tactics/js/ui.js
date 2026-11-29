(function () {
  'use strict';
  const LT = window.LimbusTactics;

  const SIN_COLORS = {
    'Thịnh Nộ': '#ff4d5e', 'Dục Vọng': '#ff8ad4', 'Lười Biếng': '#e8d44d',
    'Tham Ăn': '#7ce85c', 'U Sầu': '#5cc8e8', 'Kiêu Ngạo': '#4d6bff', 'Đố Kỵ': '#c84dff'
  };
  const COST_COLORS = { 1: '#9a8fb8', 2: '#5dd97c', 3: '#6aa6ff', 4: '#c84dff', 5: '#ffd257' };

  let S = null;
  const ui = { sel: null, combineMode: false, combatTimer: null };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function start(seed) {
    S = LT.createGame(seed);
    ui.sel = null;
    ui.combineMode = false;
    stopCombatLoop();
    closeModal();
    render();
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

  function render() {
    renderHud();
    renderTraits();
    renderBoard();
    renderBench();
    renderShop();
    renderControls();
    renderSelected();
    renderTray();
    renderLog();
    renderModals();
  }

  function renderHud() {
    const { stage, r } = LT.roundOf(S.roundIndex);
    const xpNeed = S.level < LT.MAX_LEVEL ? LT.XP_NEED[S.level] : 0;
    $('hud').innerHTML =
      '<span class="title-ego">LIMBUS TACTICS</span>' +
      '<span class="hud-item">❤ <div class="hpbar"><div class="hpfill" style="width:' + S.hp + '%"></div></div> ' + S.hp + '/100</span>' +
      '<span class="hud-item big" style="color:var(--gold)">🪙 ' + S.gold + '</span>' +
      '<span class="hud-item">Lv ' + S.level +
      (S.level < LT.MAX_LEVEL ? ' <div class="xpbar"><div class="xpfill" style="width:' + Math.min(100, Math.round(S.xp / xpNeed * 100)) + '%"></div></div> ' + S.xp + '/' + xpNeed : ' (MAX)') +
      '</span>' +
      '<span class="hud-item">📍 Vòng ' + stage + '-' + r + '</span>' +
      '<span class="hud-item">' + streakText() + '</span>' +
      (S.chests > 0 ? '<span class="hud-item" style="color:var(--amber)">🎁 x' + S.chests + '</span>' : '') +
      (S.phase === 'combat' ? '<span class="hud-item" style="color:var(--red)">⚔ ĐANG CHIẾN ĐẤU</span>' : '');
  }

  function streakText() {
    if (S.streak.count >= 2 && S.streak.type !== 'none') {
      return (S.streak.type === 'win' ? '🔥 Chuỗi thắng ' : '🌧 Chuỗi thua ') + S.streak.count;
    }
    return '—';
  }

  function renderTraits() {
    const ts = LT.computeTraits(S);
    const defs = Object.assign({}, LT.FACTIONS, LT.CLASSES);
    let html = '';
    for (const key in ts.counts) {
      const def = defs[key];
      if (!def) continue;
      const act = ts.active[key];
      html += '<span class="trait-chip' + (act ? ' active' : '') + '" title="' + esc(def.effect) + '">' +
        esc(def.name) + ' ' + ts.counts[key] + (act ? '/Bậc ' + act.tier : '') + '</span>';
    }
    $('traitPanel').innerHTML = html || '<span class="trait-chip">Đặt quân lên sân để kích hoạt nguồn gốc & lớp</span>';
  }

  function unitChip(unit, team, selKey) {
    const def = LT.UNIT_MAP[unit.id];
    if (!def) return '';
    const items = (unit.items || []).map((itId, slot) =>
      '<span data-act="unitItem" data-zone="' + selKey.zone + '" data-idx="' + selKey.idx + '" data-slot="' + slot + '">' +
      (LT.ITEM_MAP[itId] ? LT.ITEM_MAP[itId].icon : '?') + '</span>').join('');
    const sinDot = def.sin ? '<span class="sin-dot" style="background:' + (SIN_COLORS[def.sin] || '#fff') + '" title="Tội: ' + def.sin + '"></span>' : '';
    return '<div class="unit team' + team + '">' +
      '<div class="ustar">' + '★'.repeat(unit.star) + '</div>' +
      '<div class="uname">' + esc(def.name.split(' (')[0]) + '</div>' + sinDot +
      '<div class="uitems">' + items + '</div></div>';
  }

  function fighterChip(f) {
    const hpPct = Math.max(0, Math.round(f.hp / f.maxHp * 100));
    const shPct = f.shield > 0 ? Math.min(100 - hpPct, Math.round(f.shield / f.maxHp * 100)) : 0;
    const sinDot = f.sin ? '<span class="sin-dot" style="background:' + (SIN_COLORS[f.sin] || '#fff') + '"></span>' : '';
    return '<div class="unit team' + f.team + (f.alive ? '' : ' dead') + '">' +
      '<div class="uhpbar"><div class="uhpfill" style="width:' + hpPct + '%"></div></div>' +
      (shPct > 0 ? '<div class="ushield" style="width:' + shPct + '%"></div>' : '') +
      '<div class="ustar">' + '★'.repeat(f.star) + '</div>' +
      '<div class="uname">' + esc(f.name.split(' (')[0]) + '</div>' + sinDot + '</div>';
  }

  function renderBoard() {
    let html = '';
    const inCombat = S.phase === 'combat' && S.combat;
    const enemyMap = {};
    if (inCombat) {
      for (const f of S.combat.fighters) {
        if (f.team === 1) enemyMap[f.r * LT.BOARD_W + f.c] = f;
      }
    }
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < LT.BOARD_W; col++) {
        if (row < 2) {
          const e = enemyMap[row * LT.BOARD_W + col];
          if (inCombat && e) {
            html += '<div class="cell enemy-zone">' + fighterChip(e) + '</div>';
          } else {
            html += '<div class="cell enemy-zone empty-hint"></div>';
          }
          continue;
        }
        const idx = (row - 2) * LT.BOARD_W + col;
        const unit = inCombat ? null : S.board[idx];
        let f = null;
        if (inCombat) {
          f = S.combat.fighters.find(x => x.team === 0 && x.r === row && x.c === col);
        }
        const selCls = (ui.sel && ui.sel.type === 'unit' && ui.sel.zone === 'board' && ui.sel.idx === idx) ? ' sel' : '';
        if (inCombat && f) {
          html += '<div class="cell">' + fighterChip(f) + '</div>';
        } else if (unit) {
          html += '<div class="cell' + selCls + '" data-act="cell" data-zone="board" data-idx="' + idx + '">' +
            unitChip(unit, 0, { zone: 'board', idx }) + '</div>';
        } else {
          const hint = (ui.sel && (ui.sel.type === 'unit' || ui.sel.type === 'tray')) ? ' highlight' : '';
          html += '<div class="cell' + hint + selCls + '" data-act="cell" data-zone="board" data-idx="' + idx + '"></div>';
        }
      }
    }
    $('board').innerHTML = html;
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
    const odds = LT.shopOdds(S.level);
    let html = '';
    for (let i = 0; i < 5; i++) {
      const id = S.shop[i];
      if (!id) { html += '<div class="shop-card empty">Đã mua</div>'; continue; }
      const def = LT.UNIT_MAP[id];
      html += '<div class="shop-card" data-act="shop" data-slot="' + i + '" title="' + esc(def.skill.name + ': ' + def.skill.desc) + '">' +
        '<span class="ccost">' + def.cost + '🪙</span>' +
        '<div class="cname" style="color:' + COST_COLORS[def.cost] + '">' + esc(def.name) + '</div>' +
        '<div class="ctraits">' + esc(def.sin) + ' · ' + def.traits.map(t => LT.FACTIONS[t].name.split(' ')[0]).join(', ') + ' · ' + def.classes.map(c => LT.CLASSES[c].name).join(', ') + '</div>' +
        '<div class="cskill">🌟 ' + esc(def.skill.name) + '</div>' +
        '</div>';
    }
    html += '<div class="shop-side">' +
      '<span style="font-size:10px;color:var(--dim)">Tỷ lệLv' + S.level + ': ' + odds.join('/') + '</span>' +
      '</div>';
    $('shopBar').innerHTML = html;
  }

  function renderControls() {
    const inCombat = S.phase === 'combat';
    $('controls').innerHTML =
      '<button data-act="fight" class="primary" ' + (inCombat || S.over ? 'disabled' : '') + '>⚔ Giao Đấu</button>' +
      '<button data-act="reroll" ' + (inCombat || S.over ? 'disabled' : '') + '>🔄 Roll (' + LT.REROLL_COST + '🪙)</button>' +
      '<button data-act="xp" class="gold" ' + (inCombat || S.over ? 'disabled' : '') + '>⬆ Mua XP (' + LT.XP_COST + '🪙)</button>' +
      '<button data-act="chest">🎁 Hòm Quà (' + S.chests + ')</button>' +
      '<button data-act="restart">↻ Chơi Lại</button>';
  }

  function renderSelected() {
    const el = $('selectedPanel');
    if (S.phase === 'combat') {
      el.innerHTML = '<span class="hint">Đang giao tranh… xem kết quả khi trận kết thúc.</span>';
      return;
    }
    if (!ui.sel) {
      el.innerHTML = '<span class="hint">Bấm chọn quân / trang bị để thao tác. Bấm quân rồi bấm ô khác để di chuyển hoặc đổi chỗ.</span>';
      return;
    }
    if (ui.sel.type === 'unit') {
      const unit = zoneGet(ui.sel.zone, ui.sel.idx);
      if (!unit) { ui.sel = null; renderSelected(); return; }
      const def = LT.UNIT_MAP[unit.id];
      const itemPills = unit.items.map((itId, slot) =>
        '<span class="pill" data-act="unitItem" data-zone="' + ui.sel.zone + '" data-idx="' + ui.sel.idx + '" data-slot="' + slot + '">' +
        LT.ITEM_MAP[itId].icon + ' ' + esc(LT.ITEM_MAP[itId].name) + '</span>').join('');
      el.innerHTML = '<b style="color:' + COST_COLORS[def.cost] + '">' + esc(def.name) + ' ' + '★'.repeat(unit.star) + '</b>' +
        '<div class="row">' + (itemPills || '<span class="hint">Chưa có trang bị</span>') + '</div>' +
        '<div class="row"><span class="hint">Bấm ô khác để di chuyển/đổi chỗ.</span>' +
        '<button data-act="sell">💰 Bán</button><button data-act="deselect">✖ Bỏ chọn</button></div>';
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
    return parts.join(', ') || '—';
  }

  function renderTray() {
    let html = '<h4>🧰 Kho Trang Bị <button data-act="toggleCombine" style="font-size:11px;padding:2px 8px;margin-left:6px">' +
      (ui.combineMode ? '⚒ Chế độ ghép: BẬT' : '⚒ Chế độ ghép: TẮT') + '</button></h4><div class="tray-grid">';
    if (!S.items.length) html += '<span style="color:var(--dim);font-size:12px">Chưa có trang bị. Mở hòm quà 🎁 hoặc thắng vòng quái để nhận!</span>';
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

  function renderLog() {
    const lines = S.log.slice(-12).reverse();
    $('logPanel').innerHTML = '<h4>📜 Nhật Ký</h4>' + lines.map(l => '<div>' + esc(l) + '</div>').join('');
  }

  function zoneGet(zone, idx) {
    return zone === 'bench' ? S.bench[idx] : zone === 'board' ? S.board[idx] : null;
  }

  function renderModals() {
    if (S.over) { renderGameOverModal(); return; }
    if (S.pendingCore) { renderCoreModal(); return; }
    if (ui.forceChestModal) { renderChestModal(); return; }
    if (ui.forceResult) { renderResultModal(); return; }
    closeModal();
  }

  function closeModal() {
    ui.forceChestModal = false;
    ui.forceResult = false;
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
      return '<div class="core-card" data-act="corePick" data-i="' + i + '">' +
        '<div class="cname">' + esc(c.name) + '</div><div class="cdesc">' + esc(c.desc) + '</div></div>';
    }).join('');
    openModal('<h2>🔮 CHỌN LÕI EGO — Vòng ' + pc.round + '</h2>' +
      '<div style="color:var(--dim);font-size:13px">Chọn 1 trong 3 Lõi để nhận sức mạnh cho phần còn lại của trận.</div>' +
      '<div class="cards">' + cards + '</div>' +
      '<button data-act="coreSkip">Bỏ qua</button>');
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
          ? '<div style="margin-top:12px"><button data-act="chestOpen" class="primary">Mở tiếp (' + S.chests + ' còn lại)</button> <button data-act="chestClose">Đóng</button></div>'
          : '<div style="margin-top:12px"><button data-act="chestClose">Đóng</button></div>'));
      return;
    }
    openModal('<h2>🎁 HÒM QUÀ</h2><div class="reward-icon">🎁</div>' +
      '<div style="color:var(--dim)">Bạn có ' + S.chests + ' hòm quà. Bấm để mở!</div>' +
      '<div style="margin-top:12px"><button data-act="chestOpen" class="primary">📦 Mở Hòm</button> ' +
      '<button data-act="chestClose">Đóng</button></div>');
  }

  function renderResultModal() {
    const res = S.lastResult;
    if (!res) { closeModal(); return; }
    const title = res.win ? '🏆 CHIẾN THẮNG!' : res.draw ? '⚖ HÒA!' : '💢 THẤT BẠI';
    openModal('<h2>' + title + '</h2>' +
      (res.dmg ? '<div class="result-line" style="color:var(--red)">Mất ' + res.dmg + ' máu người chơi</div>' : '') +
      '<div class="result-line">Thu nhập: +5 cơ bản' +
      (res.interest ? ' + ' + res.interest + ' lãi' : '') +
      (res.sBonus ? ' + ' + res.sBonus + ' chuỗi' : '') +
      (res.pveGold ? ' + ' + res.pveGold + ' quái' : '') +
      ' = <b style="color:var(--gold)">+' + res.income + '🪙</b></div>' +
      '<div style="margin-top:12px"><button data-act="continue" class="primary">Tiếp Tục ➜</button></div>');
  }

  function renderGameOverModal() {
    const { stage, r } = LT.roundOf(Math.min(S.roundIndex, LT.TOTAL_ROUNDS - 1));
    openModal('<h2>' + (S.victory ? '🎉 CHIẾN THẮNG TUYỆT ĐỐI!' : '☠️ BẠN ĐÃ GỤC NGÃ') + '</h2>' +
      '<div class="result-line">Sống sót đến vòng ' + stage + '-' + r + '</div>' +
      '<div class="result-line">Hòm đã mở: ' + S.openedChests + ' · Lõi đã chọn: ' + S.chosenCores.filter(c => c !== 'skip').length + '/3</div>' +
      '<div style="margin-top:12px"><button data-act="restart" class="primary">↻ Chơi Lại</button></div>');
  }

  function startCombatFlow() {
    const res = LT.startCombat(S);
    if (fail(res)) return;
    ui.sel = null;
    render();
    stopCombatLoop();
    let steps = 0;
    ui.combatTimer = setInterval(() => {
      LT.stepCombat(S, 0.25);
      render();
      if (!S.combat || S.combat.over) {
        stopCombatLoop();
        setTimeout(() => {
          const fr = LT.finishRound(S);
          if (fail(fr)) { render(); return; }
          ui.forceResult = true;
          render();
        }, 900);
      }
      if (++steps > 250) stopCombatLoop();
    }, 250);
  }

  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-act]');
    if (!t) return;
    const act = t.dataset.act;
    if (act === 'cell') onCellClick(t.dataset.zone, +t.dataset.idx);
    else if (act === 'shop') onShopClick(+t.dataset.slot);
    else if (act === 'tray') onTrayClick(+t.dataset.idx);
    else if (act === 'unitItem') onUnitItemClick(t.dataset.zone, +t.dataset.idx, +t.dataset.slot);
    else if (act === 'reroll') { if (!fail(LT.rerollShop(S))) render(); }
    else if (act === 'xp') { if (!fail(LT.buyXp(S))) { render(); toast('⬆ Mua 4 XP!', true); } }
    else if (act === 'fight') startCombatFlow();
    else if (act === 'continue') { ui.forceResult = false; closeModal(); render(); }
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
    else if (act === 'sell') onSellClick();
    else if (act === 'unequip') onUnequipClick();
    else if (act === 'deselect') { ui.sel = null; render(); }
    else if (act === 'toggleCombine') { ui.combineMode = !ui.combineMode; render(); toast(ui.combineMode ? '⚒ Chế độ ghép BẬT: chọn 2 mảnh để ghép' : 'Chế độ ghép TẮT', true); }
    else if (act === 'restart') start(Math.floor(Math.random() * 4294967295));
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

  start(Math.floor(Math.random() * 4294967295));
})();
