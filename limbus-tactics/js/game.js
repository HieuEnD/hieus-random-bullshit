(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LimbusTactics = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function RNG(seed) {
    this.s = (seed >>> 0) || 1;
  }
  RNG.prototype.next = function () {
    this.s = (this.s + 0x6D2B79F5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  RNG.prototype.int = function (n) {
    return Math.min(n - 1, Math.floor(this.next() * Math.max(1, n)));
  };
  RNG.prototype.pick = function (arr) {
    return arr[this.int(arr.length)];
  };
  RNG.prototype.shuffle = function (arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.int(i + 1);
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  };

  const SINS = ['Thịnh Nộ', 'Dục Vọng', 'Lười Biếng', 'Tham Ăn', 'U Sầu', 'Kiêu Ngạo', 'Đố Kỵ'];
  function sinBeats(a, b) {
    const ia = SINS.indexOf(a), ib = SINS.indexOf(b);
    if (ia < 0 || ib < 0) return false;
    return (ia + 1) % 7 === ib;
  }

  const FACTIONS = {
    LCB: { name: 'LCB – Đoàn Limbus', bp: [2, 4, 6], effect: 'Mỗi quân LCB +125/250/400 HP' },
    KCorp: { name: 'K Corp', bp: [2, 4], effect: 'Quân K Corp +20/45 Giáp & Kháng Phép' },
    WCorp: { name: 'W Corp', bp: [2, 3], effect: 'Quân W Corp +15/30% Tốc Đánh' },
    Dieci: { name: 'Dieci', bp: [2, 3], effect: 'Quân Dieci +20/45 AP' },
    BladeLineage: { name: 'Blade Lineage', bp: [2, 3], effect: 'Quân Blade Lineage +15/30% AD & 20% chí mạng' },
    ShiAssoc: { name: 'Shi Hiệp Hội', bp: [2], effect: 'Quân Shi +10% Tốc Đánh & +1 tầm đánh' },
    ZweiAssoc: { name: 'Zwei Hiệp Hội', bp: [2, 4], effect: 'Quân Zwei +15/30 Giáp & Kháng Phép' },
    CinqAssoc: { name: 'Cinq Hiệp Hội', bp: [2, 3], effect: 'Quân Cinq +12/22% AD & 15% chí mạng' },
    OufiAssoc: { name: 'Öufi Hiệp Hội', bp: [2, 4], effect: 'Quân Öufi +150/300 HP & +10/20 Giáp' },
    TheRing: { name: 'The Ring Đoàn', bp: [2, 3], effect: 'Quân The Ring +25/50 AP & kỹ năng +8/15% sức mạnh' },
    Wuthering: { name: 'Wuthering Heights', bp: [2, 3], effect: 'Quân Wuthering +18/35 AD & +100 HP' }
  };
  const CLASSES = {
    ThuatSu: { name: 'Thuật Sư', bp: [2, 4], effect: 'Quân Thuật Sư kỹ năng +20/45% sức mạnh; đủ 4: thi triển kỹ năng 2 lần' },
    XaThu: { name: 'Xạ Thủ', bp: [2, 4], effect: 'Quân Xạ Thủ +15/30% Tốc Đánh; đủ 4: bắn thêm 1 mũi tên phụ' },
    DauSi: { name: 'Đấu Sĩ', bp: [2, 4], effect: 'Quân Đấu Sĩ +15/30% AD; đủ 4: +3% Tốc Đánh mỗi đòn đánh' },
    TankMR: { name: 'Đỡ Đòn Phép', bp: [2, 3], effect: 'Quân Đỡ Đòn Phép +30/60 Kháng Phép & khiên đầu trận 150/250' },
    TankAD: { name: 'Đỡ Đòn Vật Lý', bp: [2, 3], effect: 'Quân Đỡ Đòn Vật Lý +30/60 Giáp & khiên đầu trận 150/250' }
  };
  const FX_KEYS = ['guinsoo', 'shiv', 'runaan', 'blueBuff', 'archangel', 'burnOnSkill', 'burnAura', 'giantSlayer', 'titan', 'doubleCast', 'ionic'];

  function U(id, name, cost, s, sin, fac, cls, skill) {
    return {
      id, name, cost,
      hp: s.hp, ad: s.ad, ap: s.ap, as: s.as, range: s.range, mana: s.mana,
      sin, traits: fac, classes: cls, skill
    };
  }

  const UNITS = [
    U('yisang_1', 'Yi Sang (Cơ Sở)', 1, { hp: 570, ad: 50, ap: 10, as: 0.65, range: 1, mana: 60 }, 'U Sầu', ['LCB'], ['DauSi'],
      { name: 'Đuôi Gián: Cắt', type: 'nuke', power: 2.0, desc: 'Gây sát thương phép lớn lên mục tiêu máu thấp nhất.' }),
    U('rody_1', 'Rodion (Cơ Sở)', 1, { hp: 640, ad: 55, ap: 0, as: 0.6, range: 1, mana: 70 }, 'Tham Ăn', ['LCB'], ['TankAD', 'TankMR'],
      { name: 'Nghiệt Chủng Giận Dữ', type: 'buff', power: 0, desc: 'Tăng 40% AD còn lại của trận.' }),
    U('sinclair_1', 'Sinclair (Cơ Sở)', 1, { hp: 520, ad: 42, ap: 30, as: 0.6, range: 2, mana: 60 }, 'Đố Kỵ', ['LCB', 'TheRing'], ['XaThu'],
      { name: 'Ngọn Giao Kỳ Lân', type: 'nuke', power: 1.8, desc: 'Đâm mạnh vào kẻ địch máu thấp nhất.' }),
    U('gregor_1', 'Gregor (Cơ Sở)', 1, { hp: 600, ad: 40, ap: 40, as: 0.55, range: 1, mana: 70 }, 'Tham Ăn', ['LCB', 'OufiAssoc'], ['TankMR'],
      { name: 'Khuẩn Gai Bọc Vảy', type: 'shield', power: 1.5, desc: 'Tạo khiên cho bản thân.' }),
    U('don_2', 'Don Quixote (LCB)', 2, { hp: 560, ad: 58, ap: 0, as: 0.75, range: 1, mana: 55 }, 'Dục Vọng', ['LCB', 'CinqAssoc'], ['DauSi'],
      { name: 'Kỵ Sĩ Mang Giấc Mơ', type: 'buff', power: 0, desc: 'Tăng 50% AD còn lại của trận.' }),
    U('faust_2', 'Faust (Dieci)', 2, { hp: 500, ad: 30, ap: 60, as: 0.6, range: 3, mana: 70 }, 'Kiêu Ngạo', ['Dieci'], ['ThuatSu'],
      { name: 'Tri Thức Sửa Chữa', type: 'heal', power: 1.6, desc: 'Hồi máu đồng minh yếu nhất.' }),
    U('honglu_2', 'Hong Lu (Shi Hiệp)', 2, { hp: 590, ad: 52, ap: 20, as: 0.7, range: 1, mana: 60 }, 'Dục Vọng', ['ShiAssoc', 'CinqAssoc'], ['DauSi'],
      { name: 'Gậy Ngọc Quét', type: 'aoe', power: 1.4, desc: 'Quét sát thương quanh mục tiêu.' }),
    U('ryoshu_2', 'Ryōshū (Kiếm Ẩn)', 2, { hp: 540, ad: 60, ap: 10, as: 0.7, range: 1, mana: 65 }, 'Dục Vọng', ['BladeLineage'], ['DauSi'],
      { name: 'Hoa Đào Trảm', type: 'nuke', power: 2.2, desc: 'Một nhát chém cực mạnh.' }),
    U('heathcliff_3', 'Heathcliff (Blade Lineage)', 3, { hp: 700, ad: 70, ap: 0, as: 0.6, range: 1, mana: 70 }, 'Thịnh Nộ', ['BladeLineage'], ['DauSi'],
      { name: 'Chém Như Gió', type: 'nuke', power: 2.4, desc: 'Gây sát thương vật lý khổng lồ.' }),
    U('ishmael_3', 'Ishmael (K Corp)', 3, { hp: 650, ad: 55, ap: 30, as: 0.6, range: 2, mana: 70 }, 'U Sầu', ['KCorp'], ['XaThu'],
      { name: 'Rìu Cứu Hộ', type: 'aoe', power: 1.5, desc: 'Ném rìu xuyên qua hàng địch.' }),
    U('outis_3', 'Outis (Shi Hiệp)', 3, { hp: 600, ad: 35, ap: 65, as: 0.6, range: 3, mana: 75 }, 'Kiêu Ngạo', ['ShiAssoc', 'CinqAssoc'], ['ThuatSu'],
      { name: 'Chiến Thuật Vô Danh', type: 'heal', power: 1.8, desc: 'Hồi máu lớn cho đồng minh yếu nhất.' }),
    U('meursault_3', 'Meursault (K Corp)', 3, { hp: 820, ad: 60, ap: 0, as: 0.5, range: 1, mana: 80 }, 'Lười Biếng', ['KCorp', 'ZweiAssoc'], ['TankAD'],
      { name: 'Bất Động Như Sơn', type: 'shield', power: 2.0, desc: 'Khiên dày cho bản thân.' }),
    U('faust_3', 'Faust (W Corp)', 3, { hp: 560, ad: 40, ap: 70, as: 0.65, range: 3, mana: 70 }, 'Kiêu Ngạo', ['WCorp'], ['XaThu'],
      { name: 'Cổng Không Gian', type: 'nuke', power: 2.0, desc: 'Xạ sát thương phép từ xa.' }),
    U('yisang_4', 'Yi Sang (W Corp)', 4, { hp: 700, ad: 75, ap: 20, as: 0.75, range: 1, mana: 60 }, 'U Sầu', ['WCorp'], ['DauSi'],
      { name: 'Vết Cắt Không Gian', type: 'aoe', power: 1.6, desc: 'Cắt không gian, sát thương diện rộng.' }),
    U('honglu_4', 'Hong Lu (Dieci)', 4, { hp: 720, ad: 45, ap: 85, as: 0.6, range: 3, mana: 80 }, 'Dục Vọng', ['Dieci', 'TheRing'], ['ThuatSu'],
      { name: 'Tàng Kinh Các', type: 'nuke', power: 2.2, desc: 'Triệu hồi đòn pháp thuật hủy diệt.' }),
    U('meursault_4', 'Meursault (Đao Phủ)', 4, { hp: 900, ad: 80, ap: 0, as: 0.55, range: 1, mana: 75 }, 'Lười Biếng', ['BladeLineage', 'Wuthering'], ['TankAD', 'TankMR'],
      { name: 'Chém Một Hạ', type: 'nuke', power: 2.6, desc: 'Một phát chém kết liễu.' }),
    U('ishmael_4', 'Ishmael (Thợ Săn)', 4, { hp: 760, ad: 65, ap: 40, as: 0.7, range: 2, mana: 70 }, 'U Sầu', ['KCorp', 'ZweiAssoc'], ['XaThu'],
      { name: 'Tâm Thức Thợ Săn', type: 'buff', power: 0, desc: 'Tăng 45% AD còn lại của trận.' }),
    U('ryoshu_5', 'Ryōshū (Kiếm Thánh)', 5, { hp: 850, ad: 95, ap: 30, as: 0.7, range: 1, mana: 70 }, 'Dục Vọng', ['BladeLineage', 'Wuthering'], ['DauSi'],
      { name: 'Bách Hoa Tề Phóng', type: 'aoe', power: 1.9, desc: 'Trăm hoa đao kỹ sát thương diện rộng.' }),
    U('heathcliff_5', 'Heathcliff (Wild Hunt)', 5, { hp: 1000, ad: 85, ap: 40, as: 0.6, range: 1, mana: 80 }, 'Thịnh Nộ', ['WCorp', 'Wuthering'], ['DauSi'],
      { name: 'Săn Bắn Điên Cuồng', type: 'nuke', power: 2.5, desc: 'Đòn kết liễu của thợ săn cuồng nộ.' }),
    U('faust_5', 'Faust (Toàn Tri)', 5, { hp: 800, ad: 40, ap: 110, as: 0.6, range: 4, mana: 90 }, 'Kiêu Ngạo', ['Dieci', 'TheRing'], ['ThuatSu'],
      { name: 'Tri Thức Tuyệt Đối', type: 'aoe', power: 1.8, desc: 'Sát thương phép toàn diện.' })
  ];

  const UNIT_MAP = {};
  for (const u of UNITS) UNIT_MAP[u.id] = u;

  const COMPONENTS = [
    { id: 'c_blade', name: 'Kiếm B.F', icon: '🗡', stats: { ad: 10 } },
    { id: 'c_bow', name: 'Cung Tơ', icon: '🎯', stats: { as: 0.1 } },
    { id: 'c_tome', name: 'Ná Hủy Diệt', icon: '📖', stats: { ap: 15 } },
    { id: 'c_tear', name: 'Nước Mắt', icon: '💧', stats: { manaStart: 18 } },
    { id: 'c_plate', name: 'Giáp Xích', icon: '🛡', stats: { armor: 20 } },
    { id: 'c_cloak', name: 'Kháng Phép', icon: '🧥', stats: { mr: 20 } },
    { id: 'c_vial', name: 'Đai Lưng', icon: '🩸', stats: { hp: 150 } },
    { id: 'c_spat', name: 'Xẻng Vàng', icon: '🥄', stats: { hp: 100 } },
    { id: 'c_pan', name: 'Chảo Sắt', icon: '🍳', stats: { hp: 100, armor: 10 } }
  ];
  const COMP_MAP = {};
  for (const c of COMPONENTS) COMP_MAP[c.id] = c;

  function comboKey(a, b) {
    const arr = [a, b].sort();
    return arr[0] + '+' + arr[1];
  }

  const COMBO_DEFS = [
    ['c_blade', 'c_blade', 'Vô Cực Kiếm', '⚔', { ad: 30 }, { crit: 0.25, critDmg: 0.40 }],
    ['c_blade', 'c_tome', 'Kiếm Hút Huyết', '🗡', { ad: 15, ap: 15 }, { lifesteal: 0.22 }],
    ['c_blade', 'c_plate', 'Đêm Vô Ảnh', '🌑', { ad: 15, armor: 15 }, { drPct: 0.08 }],
    ['c_blade', 'c_cloak', 'Huyết Kiếm Máu Lạnh', '🩸', { ad: 25 }, { lifesteal: 0.30 }],
    ['c_blade', 'c_bow', 'Lưỡi Diệt Khổng Lồ', '🎯', { ad: 15, as: 0.1 }, { giantSlayer: true }],
    ['c_blade', 'c_vial', 'Găng Titan Sterak', '💪', { ad: 15, hp: 150 }, { shieldStartPct: 0.30 }],
    ['c_blade', 'c_tear', 'Thương Shojin', '🔱', { ad: 15 }, { manaOnHit: 12 }],
    ['c_blade', 'c_spat', 'Xẻng Huyết Kiếm', '🥄', { ad: 25, hp: 100 }, {}],
    ['c_blade', 'c_pan', 'Chảo Xuyên Giáp', '🍳', { ad: 20, hp: 100, armor: 10 }, {}],
    ['c_tome', 'c_tome', 'Mũ Rabadon', '🎩', { ap: 25 }, { apAmp: 0.30 }],
    ['c_tome', 'c_plate', 'Vương Miện Gai', '🌵', { ap: 20, armor: 20 }, {}],
    ['c_tome', 'c_cloak', 'Tia Lửa Ion', '⚡', { ap: 15, mr: 20 }, { ionic: true }],
    ['c_tome', 'c_bow', 'Trượng Hủy Diệt', '💥', { ap: 20, as: 0.15 }, {}],
    ['c_tome', 'c_vial', 'Morellonomicon', '📕', { ap: 20, hp: 100 }, { burnOnSkill: true }],
    ['c_tome', 'c_tear', 'Trượng Đại Thiên Sứ', '📖', { ap: 15 }, { archangel: true }],
    ['c_tome', 'c_spat', 'Xẻng Ma Thuật', '🥄', { ap: 35, hp: 100 }, {}],
    ['c_tome', 'c_pan', 'Chảo Nấu Sách', '🍳', { ap: 30, hp: 100 }, {}],
    ['c_plate', 'c_plate', 'Áo Giáp Gai', '🌵', { armor: 40 }, { thorns: 0.30 }],
    ['c_plate', 'c_cloak', 'Song Giáp Bạch Ngân', '☯', { armor: 20, mr: 20 }, {}],
    ['c_plate', 'c_bow', 'Khiên Titan', '🗿', { armor: 15, as: 0.1 }, { titan: true }],
    ['c_plate', 'c_vial', 'Áo Choàng Mặt Trời', '☀', { armor: 25, hp: 150 }, { burnAura: true }],
    ['c_plate', 'c_tear', 'Lồng Đèn Trấn Hồn', '🏮', { armor: 20 }, { manaStart: 15 }],
    ['c_plate', 'c_spat', 'Xẻng Kim Cương', '🥄', { hp: 250, armor: 25 }, {}],
    ['c_plate', 'c_pan', 'Chảo Chống Đạn', '🍳', { hp: 350, armor: 35 }, {}],
    ['c_cloak', 'c_cloak', 'Vuốt Rồng', '🐉', { mr: 50 }, { drPct: 0.20 }],
    ['c_cloak', 'c_bow', 'Đao Cuồng Phong', '🌪', { as: 0.15, mr: 15 }, { runaan: true }],
    ['c_cloak', 'c_vial', 'Lá Chắn Sinh Mệnh', '🛡', { mr: 20, hp: 150 }, {}],
    ['c_cloak', 'c_tear', 'Bình Nước Thánh', '💠', { mr: 15 }, { manaStart: 15 }],
    ['c_cloak', 'c_spat', 'Xẻng Bóng Tối', '🥄', { hp: 250, mr: 25 }, {}],
    ['c_cloak', 'c_pan', 'Chảo Phản Phép', '🍳', { hp: 350, mr: 35 }, {}],
    ['c_bow', 'c_bow', 'Nỏ Thần Guinsoo', '🔥', { as: 0.25 }, { guinsoo: true }],
    ['c_bow', 'c_vial', 'Tim Đồng Hồ', '⏱', { as: 0.15, hp: 150 }, {}],
    ['c_bow', 'c_tear', 'Kiếm Sét Statikk', '⚡', { as: 0.1 }, { shiv: true }],
    ['c_bow', 'c_spat', 'Xẻng Thần Tốc', '🥄', { as: 0.25, hp: 100 }, {}],
    ['c_bow', 'c_pan', 'Chảo Rán Thần Tốc', '🍳', { hp: 250, as: 0.2 }, {}],
    ['c_vial', 'c_vial', 'Giáp Warmog', '❤', { hp: 600 }, { regen: 15 }],
    ['c_vial', 'c_tear', 'Nghi Thức Cứu Rỗi', '💠', { hp: 150 }, { manaStart: 15 }],
    ['c_vial', 'c_spat', 'Xẻng Hồi Máu', '🥄', { hp: 300 }, { regen: 8 }],
    ['c_vial', 'c_pan', 'Chảo Súp Nóng', '🍳', { hp: 350 }, { regen: 6 }],
    ['c_tear', 'c_tear', 'Xanh Thẳm (Blue Buff)', '💙', {}, { manaStart: 30, blueBuff: true }],
    ['c_tear', 'c_spat', 'Xẻng Nước Mắt', '🥄', { hp: 100 }, { manaStart: 20 }],
    ['c_tear', 'c_pan', 'Chảo Súp Đặc', '🍳', { hp: 200 }, { manaStart: 15 }],
    ['c_spat', 'c_spat', 'Xẻng Nhân Bản', '🥄', { hp: 400 }, { regen: 6 }],
    ['c_spat', 'c_pan', 'Xẻng Chảo Vàng', '🏆', { hp: 350, ad: 25, ap: 25 }, { regen: 10 }],
    ['c_pan', 'c_pan', 'Chảo Song Sát', '🍳', { hp: 500, armor: 20 }, {}]
  ];

  const COMBOS = {};
  for (const [a, b, name, icon, stats, passive] of COMBO_DEFS) {
    const id = 'i_' + a.replace('c_', '') + '__' + b.replace('c_', '');
    COMBOS[comboKey(a, b)] = {
      id, name, icon, stats, passive: passive || {},
      components: [a, b]
    };
  }
  const ITEM_MAP = {};
  for (const k in COMBOS) ITEM_MAP[COMBOS[k].id] = COMBOS[k];
  for (const c of COMPONENTS) ITEM_MAP[c.id] = c;

  const CORES = [
    { id: 'core_wrath', name: 'Lõi EGO: Thịnh Nộ', desc: 'Toàn đội +12% AD', mods: { adPct: 0.12 } },
    { id: 'core_gloom', name: 'Lõi EGO: U Sầu', desc: 'Toàn đội +150 HP', mods: { hpFlat: 150 } },
    { id: 'core_envy', name: 'Lõi EGO: Đố Kỵ', desc: 'Kỹ năng gây +15% sát thương', mods: { skillPow: 0.15 } },
    { id: 'core_gluttony', name: 'Lõi EGO: Tham Ăn', desc: 'Toàn đội hút máu 10% sát thương', mods: { lifesteal: 0.10 } },
    { id: 'core_sloth', name: 'Lõi EGO: Lười Biếng', desc: 'Địch -8% Tốc Đánh', mods: { enemyAsPct: -0.08 } },
    { id: 'core_pride', name: 'Lõi EGO: Kiêu Ngạo', desc: 'Toàn đội +15 Giáp & Kháng Phép', mods: { armorMr: 15 } },
    { id: 'core_lust', name: 'Lõi EGO: Dục Vọng', desc: 'Toàn đội +10% Tốc Đánh', mods: { asPct: 0.10 } },
    { id: 'core_gold', name: 'Lõi Vàng: Tham Lam', desc: '+10 vàng ngay & +1 vàng mỗi vòng', mods: { income: 1 }, gold: 10 },
    { id: 'core_xp', name: 'Lõi Kinh Nghiệm', desc: '+16 XP ngay', mods: {}, xp: 16 },
    { id: 'core_clash', name: 'Lõi EGO: Đấu Đơn', desc: 'Thắng Clash mạnh hơn +10% sức mạnh', mods: { clashBonus: 0.10 } }
  ];
  const CORE_MAP = {};
  for (const c of CORES) CORE_MAP[c.id] = c;

  const BOARD_W = 7;
  const PLAYER_ROWS = 4;
  const BENCH_SIZE = 9;
  const BOARD_SIZE = PLAYER_ROWS * BOARD_W;
  const MAX_LEVEL = 9;
  const XP_NEED = { 1: 2, 2: 6, 3: 10, 4: 20, 5: 36, 6: 48, 7: 76, 8: 84 };
  const ODDS = {
    1: [100, 0, 0, 0, 0],
    2: [100, 0, 0, 0, 0],
    3: [75, 25, 0, 0, 0],
    4: [55, 30, 15, 0, 0],
    5: [45, 33, 20, 2, 0],
    6: [30, 40, 25, 5, 0],
    7: [19, 30, 35, 15, 1],
    8: [18, 25, 32, 22, 3],
    9: [10, 20, 25, 35, 10]
  };
  const POOL_SIZE = { 1: 22, 2: 18, 3: 15, 4: 10, 5: 9 };
  const REROLL_COST = 2;
  const XP_COST = 4;
  const TOTAL_ROUNDS = 4 + 5 * 7;
  const CORE_ROUNDS = ['2-1', '3-2', '4-2'];
  const CHEST_GRANT = { '2-2': 1, '3-6': 1, '4-6': 1, '5-2': 1 };

  const REASONS = {
    ok: 'Thành công',
    game_over: 'Trận đấu đã kết thúc!',
    during_combat: 'Không thể làm khi đang chiến đấu!',
    no_gold: 'Không đủ vàng!',
    bench_full: 'Băng ghế đã đầy!',
    board_full: 'Sân đã đạt giới hạn quân theo cấp độ!',
    invalid: 'Hành động không hợp lệ!',
    no_chest: 'Không có hòm quà để mở!',
    item_limit: 'Quân chỉ mang tối đa 3 trang bị!',
    completed_item: 'Không thể ghép trang bị đã hoàn thiện!',
    no_core: 'Không có lõi nào để chọn ở vòng này!',
    board_empty: 'Cần ít nhất 1 quân trên sân!',
    max_level: 'Đã đạt cấp tối đa!',
    invalid_slot: 'Ô trang bị không hợp lệ!',
    no_shop_round1: 'Vòng 1-1 đánh quái — chưa thể mua quân!',
    no_orb: 'Không có quả cầu quà để mở!'
  };

  function roundOf(roundIndex) {
    if (roundIndex < 4) return { stage: 1, r: roundIndex + 1 };
    const rest = roundIndex - 4;
    return { stage: 2 + Math.floor(rest / 7), r: (rest % 7) + 1 };
  }
  function roundKey(ri) {
    const { stage, r } = roundOf(ri);
    return stage + '-' + r;
  }
  function isPve(ri) {
    const { stage, r } = roundOf(ri);
    return stage === 1 || r === 7;
  }

  function buildPool() {
    const pool = { 1: {}, 2: {}, 3: {}, 4: {}, 5: {} };
    for (const u of UNITS) pool[u.cost][u.id] = POOL_SIZE[u.cost];
    return pool;
  }

  let uidCounter = 1;
  function nextUid() {
    return 'u' + (uidCounter++);
  }

  function createGame(seed) {
    uidCounter = 1;
    const s = (seed >>> 0) || Math.floor(Math.random() * 4294967295);
    const state = {
      seed: s,
      rng: new RNG(s ^ 0x9E3779B9),
      phase: 'planning',
      roundIndex: 0,
      hp: 100,
      gold: 2,
      level: 1,
      xp: 0,
      bench: new Array(BENCH_SIZE).fill(null),
      board: new Array(BOARD_SIZE).fill(null),
      items: [],
      chests: 0,
      openedChests: 0,
      shop: new Array(5).fill(null),
      shopLocked: false,
      pool: buildPool(),
      players: [],
      placement: null,
      streak: { type: 'none', count: 0 },
      chosenCores: [],
      pendingCore: null,
      pendingEncounter: null,
      roundMods: null,
      orbs: [],
      combat: null,
      lastResult: null,
      over: false,
      victory: false,
      log: []
    };
    rollShop(state);
    const botNames = ['Jun', 'Vương', 'Khôi', 'Lam', 'Trâm', 'Duy', 'Thiện'];
    const shuffled = botNames.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(state.rng.next() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    state.players = shuffled.map(n => ({ name: n, hp: 100, alive: true, board: [] }));
    const freeDef = state.rng.pick(UNITS.filter(u => u.cost === 1));
    state.bench[0] = { uid: nextUid(), id: freeDef.id, star: 1, items: [] };
    log(state, '\ud83c\udf81 Qu\u00e2n mi\u1ec5n ph\u00ed kh\u1edfi \u0111\u1ea7u: ' + freeDef.name);
    return state;
  }

  function log(state, msg) {
    state.log.push(msg);
    if (state.log.length > 200) state.log.shift();
  }

  function shopOdds(level) {
    return ODDS[Math.min(MAX_LEVEL, Math.max(1, level))];
  }

  function rollShop(state) {
    const odds = shopOdds(state.level);
    for (let i = 0; i < 5; i++) {
      state.shop[i] = rollOneSlot(state, odds);
    }
  }

  function rollOneSlot(state, odds) {
    const roll = state.rng.next() * 100;
    let acc = 0, cost = 1;
    for (let c = 1; c <= 5; c++) {
      acc += odds[c - 1];
      if (roll < acc) { cost = c; break; }
    }
    const tryCosts = [cost, 1, 2, 3, 4, 5];
    for (const c of tryCosts) {
      const ids = Object.keys(state.pool[c]).filter(id => state.pool[c][id] > 0);
      if (ids.length) return state.rng.pick(ids);
    }
    return null;
  }

  function rerollShop(state) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (state.phase !== 'planning') return { ok: false, reason: 'during_combat' };
    if (state.roundMods && state.roundMods.freeRolls > 0) {
      state.roundMods.freeRolls--;
    } else if (state.gold < REROLL_COST) {
      return { ok: false, reason: 'no_gold' };
    } else {
      state.gold -= REROLL_COST;
    }
    rollShop(state);
    return { ok: true };
  }

  function buyXp(state) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (state.phase !== 'planning') return { ok: false, reason: 'during_combat' };
    if (state.level >= MAX_LEVEL) return { ok: false, reason: 'max_level' };
    if (state.gold < XP_COST) return { ok: false, reason: 'no_gold' };
    state.gold -= XP_COST;
    addXp(state, 4);
    return { ok: true };
  }

  function addXp(state, amount) {
    state.xp += amount;
    while (state.level < MAX_LEVEL && state.xp >= XP_NEED[state.level]) {
      state.xp -= XP_NEED[state.level];
      state.level++;
      log(state, '⬆ Nâng cấp lên level ' + state.level + '!');
    }
  }

  function allInstances(state) {
    const out = [];
    for (let i = 0; i < state.bench.length; i++) {
      if (state.bench[i]) out.push({ unit: state.bench[i], zone: 'bench', idx: i });
    }
    for (let i = 0; i < state.board.length; i++) {
      if (state.board[i]) out.push({ unit: state.board[i], zone: 'board', idx: i });
    }
    return out;
  }

  function zoneArr(state, zone) {
    return zone === 'bench' ? state.bench : zone === 'board' ? state.board : null;
  }

  function benchCount(state) {
    return state.bench.filter(Boolean).length;
  }
  function boardCount(state) {
    return state.board.filter(Boolean).length;
  }

  function buyShopUnit(state, slot) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (state.phase !== 'planning') return { ok: false, reason: 'during_combat' };
    if (state.roundIndex === 0) return { ok: false, reason: 'no_shop_round1' };
    if (slot < 0 || slot > 4 || !state.shop[slot]) return { ok: false, reason: 'invalid' };
    const id = state.shop[slot];
    const def = UNIT_MAP[id];
    if (state.gold < def.cost) return { ok: false, reason: 'no_gold' };
    if ((state.pool[def.cost][id] || 0) <= 0) return { ok: false, reason: 'invalid' };
    const hasSpace = state.bench.some(x => !x);
    const sameStar1 = allInstances(state).filter(x => x.unit.id === id && x.unit.star === 1).length;
    if (!hasSpace && sameStar1 < 2) return { ok: false, reason: 'bench_full' };
    state.gold -= def.cost;
    state.pool[def.cost][id]--;
    state.shop[slot] = null;
    const emptyIdx = state.bench.findIndex(x => !x);
    const unit = { uid: nextUid(), id, star: 1, items: [] };
    log(state, '🛒 Mua ' + def.name);
    let merged;
    if (emptyIdx >= 0) {
      state.bench[emptyIdx] = unit;
      merged = tryAutoCombine(state, unit, 'bench', emptyIdx);
    } else {
      merged = tryAutoCombine(state, unit, null, -1);
    }
    return { ok: true, unit: merged };
  }

  function tryAutoCombine(state, unit, zone, idx) {
    let guard = 0;
    let cur = unit, curZone = (zone === 'bench' || zone === 'board') ? zone : null, curIdx = idx;
    while (guard++ < 4) {
      const def = UNIT_MAP[cur.id];
      if (!def || cur.star >= 3) break;
      let same = allInstances(state).filter(x => x.unit.id === cur.id && x.unit.star === cur.star);
      if (curZone === null) {
        same.push({ unit: cur, zone: null, idx: -1 });
      } else if (!same.some(x => x.unit === cur)) {
        same.push({ unit: cur, zone: curZone, idx: curIdx });
      }
      if (same.length < 3) break;
      const chosen = same.slice(0, 3);
      const pos = chosen.find(x => x.zone !== null && x.zone === curZone && x.idx === curIdx) ||
        chosen.find(x => x.zone !== null) || chosen[0];
      const items = [];
      for (const c of chosen) {
        for (const it of c.unit.items) {
          if (items.length < 3) items.push(it);
          else state.items.push(it);
        }
      }
      for (const c of chosen) {
        if (c.zone !== null) zoneArr(state, c.zone)[c.idx] = null;
      }
      const merged = { uid: nextUid(), id: cur.id, star: cur.star + 1, items };
      zoneArr(state, pos.zone)[pos.idx] = merged;
      log(state, '✨ Ghép thành ' + def.name + ' ' + '★'.repeat(merged.star));
      cur = merged; curZone = pos.zone; curIdx = pos.idx;
    }
    return cur;
  }

  function sellUnit(state, zone, idx) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (state.phase !== 'planning') return { ok: false, reason: 'during_combat' };
    const arr = zoneArr(state, zone);
    if (!arr) return { ok: false, reason: 'invalid' };
    const unit = arr[idx];
    if (!unit) return { ok: false, reason: 'invalid' };
    const def = UNIT_MAP[unit.id];
    if (!def) return { ok: false, reason: 'invalid' };
    const copies = Math.pow(3, unit.star - 1);
    const refund = def.cost * copies;
    state.gold += refund;
    state.pool[def.cost][unit.id] = (state.pool[def.cost][unit.id] || 0) + copies;
    for (const it of unit.items) state.items.push(it);
    arr[idx] = null;
    log(state, '💰 Bán ' + def.name + ' (+' + refund + ' vàng)');
    return { ok: true, refund };
  }

  function moveUnit(state, from, to) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (state.phase !== 'planning') return { ok: false, reason: 'during_combat' };
    const fromArr = zoneArr(state, from.zone);
    const toArr = zoneArr(state, to.zone);
    if (!fromArr || !toArr) return { ok: false, reason: 'invalid' };
    if (from.idx < 0 || from.idx >= fromArr.length || to.idx < 0 || to.idx >= toArr.length) {
      return { ok: false, reason: 'invalid' };
    }
    const unit = fromArr[from.idx];
    if (!unit) return { ok: false, reason: 'invalid' };
    if (from.zone === to.zone && from.idx === to.idx) return { ok: true, moved: false };
    const target = toArr[to.idx];
    if (!target) {
      if (from.zone === 'bench' && to.zone === 'board' && boardCount(state) >= state.level) {
        return { ok: false, reason: 'board_full' };
      }
      if (from.zone === 'board' && to.zone === 'bench' && benchCount(state) >= BENCH_SIZE) {
        return { ok: false, reason: 'bench_full' };
      }
    }
    toArr[to.idx] = unit;
    fromArr[from.idx] = target;
    return { ok: true, moved: true, swapped: !!target };
  }

  function addItemToUnit(state, trayIdx, zone, unitIdx) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (state.phase !== 'planning') return { ok: false, reason: 'during_combat' };
    if (trayIdx < 0 || trayIdx >= state.items.length) return { ok: false, reason: 'invalid' };
    const arr = zoneArr(state, zone);
    if (!arr) return { ok: false, reason: 'invalid' };
    const unit = arr[unitIdx];
    if (!unit) return { ok: false, reason: 'invalid' };
    if (unit.items.length >= 3) return { ok: false, reason: 'item_limit' };
    const item = state.items[trayIdx];
    state.items.splice(trayIdx, 1);
    unit.items.push(item);
    log(state, '🎒 Trang bị ' + ITEM_MAP[item].name + ' lên ' + UNIT_MAP[unit.id].name);
    return { ok: true };
  }

  function removeItemFromUnit(state, zone, unitIdx, slot) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (state.phase !== 'planning') return { ok: false, reason: 'during_combat' };
    const arr = zoneArr(state, zone);
    if (!arr) return { ok: false, reason: 'invalid' };
    const unit = arr[unitIdx];
    if (!unit) return { ok: false, reason: 'invalid' };
    if (slot < 0 || slot >= unit.items.length) return { ok: false, reason: 'invalid_slot' };
    const item = unit.items.splice(slot, 1)[0];
    state.items.push(item);
    return { ok: true, item };
  }

  function combineTray(state, a, b) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (state.phase !== 'planning') return { ok: false, reason: 'during_combat' };
    if (a === b) return { ok: false, reason: 'invalid' };
    if (a < 0 || b < 0 || a >= state.items.length || b >= state.items.length) {
      return { ok: false, reason: 'invalid' };
    }
    const idA = state.items[a], idB = state.items[b];
    if (!COMP_MAP[idA] || !COMP_MAP[idB]) return { ok: false, reason: 'completed_item' };
    const combo = COMBOS[comboKey(idA, idB)];
    if (!combo) return { ok: false, reason: 'invalid' };
    const hi = Math.max(a, b), lo = Math.min(a, b);
    state.items.splice(hi, 1);
    state.items.splice(lo, 1);
    state.items.push(combo.id);
    log(state, '⚒ Ghép thành ' + combo.name + '!');
    return { ok: true, item: combo.id };
  }

  function combineOnUnit(state, zone, unitIdx, slotA, slotB) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (state.phase !== 'planning') return { ok: false, reason: 'during_combat' };
    const arr = zoneArr(state, zone);
    if (!arr) return { ok: false, reason: 'invalid' };
    const unit = arr[unitIdx];
    if (!unit) return { ok: false, reason: 'invalid' };
    if (slotA === slotB) return { ok: false, reason: 'invalid' };
    if (slotA < 0 || slotA >= unit.items.length || slotB < 0 || slotB >= unit.items.length) {
      return { ok: false, reason: 'invalid_slot' };
    }
    const idA = unit.items[slotA], idB = unit.items[slotB];
    if (!COMP_MAP[idA] || !COMP_MAP[idB]) return { ok: false, reason: 'completed_item' };
    const combo = COMBOS[comboKey(idA, idB)];
    if (!combo) return { ok: false, reason: 'invalid' };
    unit.items[slotA] = combo.id;
    unit.items.splice(slotB, 1);
    log(state, '⚒ Ghép thành ' + combo.name + ' trên ' + UNIT_MAP[unit.id].name + '!');
    return { ok: true, item: combo.id };
  }

  function grantChest(state, n) {
    state.chests += n;
    log(state, '🎁 Nhận ' + n + ' hòm quà!');
  }

  function openChest(state) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (state.phase === 'combat') return { ok: false, reason: 'during_combat' };
    if (state.chests <= 0) return { ok: false, reason: 'no_chest' };
    state.chests--;
    state.openedChests++;
    const roll = state.rng.next();
    if (roll < 0.55) {
      const comp = state.rng.pick(COMPONENTS);
      state.items.push(comp.id);
      log(state, '📦 Hòm quà: ' + comp.name);
      return { ok: true, reward: { type: 'item', id: comp.id, name: comp.name, icon: comp.icon } };
    }
    if (roll < 0.8) {
      const g = 2 + state.rng.int(7);
      state.gold += g;
      log(state, '📦 Hòm quà: +' + g + ' vàng');
      return { ok: true, reward: { type: 'gold', amount: g } };
    }
    if (roll < 0.92) {
      const done = state.rng.pick(Object.values(COMBOS));
      state.items.push(done.id);
      log(state, '📦 Hòm quà: ' + done.name + ' (trang bị hoàn thiện!)');
      return { ok: true, reward: { type: 'item', id: done.id, name: done.name, icon: done.icon } };
    }
    const maxCost = Math.min(3, 1 + Math.ceil(state.level / 3));
    const candidates = UNITS.filter(u => u.cost <= maxCost);
    const def = state.rng.pick(candidates);
    const emptyIdx = state.bench.findIndex(x => !x);
    if (emptyIdx >= 0) {
      const unit = { uid: nextUid(), id: def.id, star: 1, items: [] };
      state.bench[emptyIdx] = unit;
      tryAutoCombine(state, unit, 'bench', emptyIdx);
      log(state, '📦 Hòm quà: quân ' + def.name + '!');
      return { ok: true, reward: { type: 'unit', id: def.id, name: def.name } };
    }
    const g = def.cost * 2;
    state.gold += g;
    log(state, '📦 Hòm quà (băng ghế đầy): +' + g + ' vàng');
    return { ok: true, reward: { type: 'gold', amount: g } };
  }

  function maybeStartCoreDraft(state) {
    const key = roundKey(state.roundIndex);
    if (CORE_ROUNDS.includes(key) && !state.over && !state.pendingCore) {
      const opts = state.rng.shuffle(CORES.map(c => c.id)).slice(0, 3);
      const tiers = opts.map(() => {
        const r = state.rng.next();
        return r < 0.5 ? 'silver' : (r < 0.82 ? 'gold' : 'prismatic');
      });
      state.pendingCore = { options: opts, tiers, round: key, picked: false };
      log(state, '🔮 Vòng chọn Lõi EGO! (' + key + ')');
    }
  }

  function selectCore(state, i) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (!state.pendingCore || state.pendingCore.picked) return { ok: false, reason: 'no_core' };
    if (i < 0 || i >= state.pendingCore.options.length) return { ok: false, reason: 'invalid' };
    const coreId = state.pendingCore.options[i];
    const core = CORE_MAP[coreId];
    if (core.gold) state.gold += core.gold;
    if (core.xp) addXp(state, core.xp);
    state.chosenCores.push(coreId);
    state.pendingCore.picked = true;
    state.pendingCore = null;
    log(state, '🔮 Chọn lõi: ' + core.name);
    return { ok: true, core: coreId };
  }

  function skipCore(state) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (!state.pendingCore || state.pendingCore.picked) return { ok: false, reason: 'no_core' };
    state.chosenCores.push('skip');
    state.pendingCore = null;
    log(state, '🔮 Bỏ qua lõi EGO.');
    return { ok: true };
  }

  function collectMods(chosenCores) {
    const mods = {
      adPct: 0, hpFlat: 0, skillPow: 0, lifesteal: 0, asPct: 0,
      armorMr: 0, enemyAsPct: 0, clashBonus: 0, income: 0
    };
    for (const id of chosenCores) {
      const core = CORE_MAP[id];
      if (!core) continue;
      for (const k in core.mods) mods[k] += core.mods[k];
    }
    return mods;
  }

  function computeTraits(state) {
    const counts = {};
    for (const u of state.board) {
      if (!u) continue;
      const def = UNIT_MAP[u.id];
      if (!def) continue;
      for (const t of (def.traits || [])) counts[t] = (counts[t] || 0) + 1;
      for (const t of (def.classes || [])) counts[t] = (counts[t] || 0) + 1;
    }
    const active = {};
    const allDefs = Object.assign({}, FACTIONS, CLASSES);
    for (const key in allDefs) {
      const n = counts[key] || 0;
      if (n <= 0) continue;
      let tier = 0;
      const bps = allDefs[key].bp;
      for (let i = 0; i < bps.length; i++) {
        if (n >= bps[i]) tier = i + 1;
      }
      if (tier > 0) active[key] = { count: n, tier };
    }
    return { counts, active };
  }

  function computeUnitStats(unit, traitState, mods) {
    const def = UNIT_MAP[unit.id];
    const sm = unit.star === 1 ? 1 : unit.star === 2 ? 1.8 : 3.24;
    const am = unit.star === 1 ? 1 : unit.star === 2 ? 1.5 : 2.25;
    let hp = def.hp * sm, ad = def.ad * am, ap = def.ap * am, as = def.as,
      range = def.range, armor = 20, mr = 20, manaStart = 0,
      lifesteal = 0, crit = 0, critDmg = 0.3, skillPow = 1, regen = 0,
      dmgAmp = 0, drPct = 0, apAmp = 0, manaOnHit = 0, thorns = 0,
      shieldStart = 0, shieldStartPct = 0;
    const fx = {};
    for (const itId of unit.items || []) {
      const it = ITEM_MAP[itId];
      if (!it) continue;
      const st = it.stats || {};
      hp += st.hp || 0;
      ad += st.ad || 0;
      ap += st.ap || 0;
      as += st.as || 0;
      armor += st.armor || 0;
      mr += st.mr || 0;
      manaStart += st.manaStart || 0;
      if (it.passive) {
        const p = it.passive;
        lifesteal += p.lifesteal || 0;
        regen += p.regen || 0;
        crit += p.crit || 0;
        critDmg += p.critDmg || 0;
        dmgAmp += p.dmgAmp || 0;
        drPct += p.drPct || 0;
        apAmp += p.apAmp || 0;
        manaOnHit += p.manaOnHit || 0;
        manaStart += p.manaStart || 0;
        thorns += p.thorns || 0;
        shieldStart += p.shieldStart || 0;
        shieldStartPct += p.shieldStartPct || 0;
        for (const fk of FX_KEYS) if (p[fk]) fx[fk] = true;
      }
    }
    const holderTraits = (def.traits || []).concat(def.classes || []);
    for (const t of holderTraits) {
      const act = traitState && traitState.active[t];
      if (!act) continue;
      const tier = act.tier;
      if (t === 'LCB') hp += [125, 250, 400][tier - 1];
      else if (t === 'KCorp') { armor += [20, 45][tier - 1]; mr += [20, 45][tier - 1]; }
      else if (t === 'WCorp') as += [0.15, 0.30][tier - 1];
      else if (t === 'Dieci') ap += [20, 45][tier - 1];
      else if (t === 'BladeLineage') { ad *= 1 + [0.15, 0.30][tier - 1]; crit = Math.max(crit, 0.2); }
      else if (t === 'ShiAssoc') { as += 0.10; range += 1; }
      else if (t === 'DauSi') ad *= 1 + [0.12, 0.25][tier - 1];
      else if (t === 'XaThu') as += [0.10, 0.20][tier - 1];
      else if (t === 'ThuatSu') { skillPow += [0.20, 0.45][tier - 1]; if (tier >= 2) fx.doubleCast = true; }
      else if (t === 'XaThu') { as += [0.15, 0.30][tier - 1]; if (tier >= 2) fx.archer = true; }
      else if (t === 'DauSi') { ad *= 1 + [0.15, 0.30][tier - 1]; if (tier >= 2) fx.duelist = true; }
      else if (t === 'TankMR') { mr += [30, 60][tier - 1]; shieldStart += [150, 250][tier - 1]; }
      else if (t === 'TankAD') { armor += [30, 60][tier - 1]; shieldStart += [150, 250][tier - 1]; }
      else if (t === 'ZweiAssoc') { armor += [15, 30][tier - 1]; mr += [15, 30][tier - 1]; }
      else if (t === 'CinqAssoc') { ad *= 1 + [0.12, 0.22][tier - 1]; crit = Math.max(crit, 0.15); }
      else if (t === 'OufiAssoc') { hp += [150, 300][tier - 1]; armor += [10, 20][tier - 1]; }
      else if (t === 'TheRing') { ap += [25, 50][tier - 1]; skillPow += [0.08, 0.15][tier - 1]; }
      else if (t === 'Wuthering') { ad += [18, 35][tier - 1]; hp += 100; }
    }
    if (mods) {
      ad *= 1 + (mods.adPct || 0);
      hp += mods.hpFlat || 0;
      skillPow += mods.skillPow || 0;
      lifesteal += mods.lifesteal || 0;
      as += mods.asPct || 0;
      armor += mods.armorMr || 0;
      mr += mods.armorMr || 0;
    }
    as = Math.min(2.5, Math.max(0.2, as));
    return {
      hp: Math.round(hp), ad: Math.round(ad), ap: Math.round(ap), as,
      range, armor: Math.round(armor), mr: Math.round(mr),
      manaStart, lifesteal, crit, critDmg, skillPow, regen, maxMana: def.mana,
      dmgAmp, drPct, apAmp, manaOnHit, thorns,
      shieldStart: Math.round(shieldStart + hp * shieldStartPct), fx
    };
  }

  function makeFighter(opts) {
    return Object.assign({
      uid: nextUid(), name: '?', star: 1, team: 0, r: 0, c: 0,
      hp: 100, maxHp: 100, shield: 0, ad: 10, ap: 0, as: 0.6, range: 1,
      armor: 20, mr: 20, mana: 0, maxMana: 9999,
      atkCd: 0.3, moveCd: 0, lastAttackTarget: null, lastAttackTime: -9,
      lifesteal: 0, crit: 0, skillPow: 1, sin: null, clashBonus: 0, regen: 0,
      critDmg: 0.3, dmgAmp: 0, drPct: 0, apAmp: 0, manaOnHit: 0, thorns: 0,
      fx: null, atkCount: 0, guinsooStacks: 0, titanStacks: 0, burnUntil: 0, auraCd: 0,
      skill: null, buffed: false, alive: true
    }, opts);
  }

  function genEnemyComp(state, cb) {
    const { stage, r } = roundOf(state.roundIndex);
    const rng = cb.rng;
    const fighters = [];
    if (stage === 1 || r === 7) {
      const isBoss = stage === 5 && r === 7;
      const count = isBoss ? 1 : r + 1;
      for (let i = 0; i < count; i++) {
        const c = rng.int(BOARD_W);
        const rw = rng.int(PLAYER_ROWS);
        if (isBoss) {
          fighters.push(makeFighter({
            uid: 'e_boss', name: 'Đom Đóm Điên (BOSS)', star: 2, team: 1, r: 0, c: 3,
            hp: 2800, maxHp: 2800, ad: 95, ap: 60, as: 0.6, range: 1,
            armor: 35, mr: 35, maxMana: 9999
          }));
        } else {
          const hp = 240 + 110 * r + 60 * (stage - 1);
          const ad = 18 + 8 * r;
          fighters.push(makeFighter({
            uid: 'e' + i, name: 'Tàn Dư Gương Vỡ', star: 1, team: 1, r: rw, c,
            hp, maxHp: hp, ad, ap: 0, as: 0.5, range: 1,
            armor: 15, mr: 15, maxMana: 9999
          }));
        }
      }
      return fighters;
    }
    const aliveBots = state.players.filter(p => p.alive && p.board && p.board.length);
    if (aliveBots.length) {
      const bot = aliveBots[rng.int(aliveBots.length)];
      const scale = 1 + (stage - 2) * 0.07;
      const slots = rng.shuffle(Array.from({ length: BOARD_SIZE }, (_, i) => i));
      return bot.board.slice(0, 9).map((u, i) => {
        const def = UNIT_MAP[u.id];
        if (!def) return null;
        const star = u.star || 1;
        const sm = star === 1 ? 1 : star === 2 ? 1.8 : 3.2;
        const am = star === 1 ? 1 : star === 2 ? 1.5 : 2.4;
        const idx = slots[i];
        const hp = Math.round(def.hp * sm * scale);
        const ult3 = def.cost === 5 && star === 3;
        return makeFighter({
          uid: 'e' + i, name: def.name, star, team: 1,
          r: Math.floor(idx / BOARD_W), c: idx % BOARD_W,
          hp: ult3 ? Math.round(hp * 1.15) : hp, maxHp: ult3 ? Math.round(hp * 1.15) : hp,
          ad: Math.round(def.ad * am * scale * (ult3 ? 1.15 : 1)),
          ap: Math.round(def.ap * am * scale * (ult3 ? 1.15 : 1)),
          as: def.as, range: def.range,
          armor: 20, mr: 20, maxMana: def.mana,
          skill: def.skill, sin: def.sin, cost: def.cost || 1
        });
      }).filter(Boolean);
    }
    const size = Math.max(2, Math.min(9, 1 + Math.round(stage * 1.05)));
    const w = [
      Math.max(6 - 2 * stage, 0.5),
      Math.max(stage - 0.5, 1),
      Math.max(stage - 1.5, 0),
      Math.max(stage - 2.5, 0) * 0.7,
      stage >= 5 ? 0.5 : 0
    ];
    const totalW = w.reduce((a, b) => a + b, 0);
    const p2star = Math.min(0.5, Math.max(0, (stage - 3) * 0.18));
    const scale = 1 + (stage - 2) * 0.07;
    const slots = rng.shuffle(Array.from({ length: BOARD_SIZE }, (_, i) => i)).slice(0, size);
    for (let i = 0; i < size; i++) {
      let roll = rng.next() * totalW, cost = 1;
      for (let cIdx = 0; cIdx < 5; cIdx++) {
        roll -= w[cIdx];
        if (roll <= 0) { cost = cIdx + 1; break; }
      }
      const pool = UNITS.filter(u => u.cost === cost);
      const def = rng.pick(pool);
      const star = rng.next() < p2star ? 2 : 1;
      const sm = star === 1 ? 1 : 1.8;
      const am = star === 1 ? 1 : 1.5;
      const idx = slots[i];
      const hp = Math.round(def.hp * sm * scale);
      fighters.push(makeFighter({
        uid: 'e' + i, name: def.name, star, team: 1,
        r: Math.floor(idx / BOARD_W), c: idx % BOARD_W,
        hp, maxHp: hp,
        ad: Math.round(def.ad * am * scale),
        ap: Math.round(def.ap * am * scale),
        as: def.as, range: def.range,
        armor: 20, mr: 20, maxMana: def.mana,
        skill: def.skill, sin: def.sin, cost: def.cost || 1
      }));
    }
    return fighters;
  }

  function startCombat(state) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (state.phase !== 'planning') return { ok: false, reason: 'during_combat' };
    const traitState = computeTraits(state);
    const mods = collectMods(state.chosenCores);
    const rng = new RNG((state.seed ^ ((state.roundIndex + 1) * 2654435761)) >>> 0);
    const cb = { t: 0, fighters: [], events: [], floats: [], winner: null, over: false, rng, kills: [0, 0],
      stats: { 0: { dealt: 0, taken: 0, healed: 0, buffed: 0 }, 1: { dealt: 0, taken: 0, healed: 0, buffed: 0 } } };
    for (let i = 0; i < state.board.length; i++) {
      const u = state.board[i];
      if (!u) continue;
      const def = UNIT_MAP[u.id];
      const st = computeUnitStats(u, traitState, mods);
      if (def.cost === 5 && u.star === 3) { st.skillPow += 0.35; st.hp = Math.round(st.hp * 1.15); st.ad = Math.round(st.ad * 1.15); st.ap = Math.round(st.ap * 1.15); }
      cb.fighters.push(makeFighter({
        uid: u.uid, name: def.name, star: u.star, team: 0,
        r: PLAYER_ROWS + Math.floor(i / BOARD_W), c: i % BOARD_W,
        hp: st.hp, maxHp: st.hp, ad: st.ad, ap: st.ap, as: st.as, range: st.range,
        armor: st.armor, mr: st.mr, mana: st.manaStart, maxMana: st.maxMana,
        lifesteal: st.lifesteal, crit: st.crit, critDmg: st.critDmg, skillPow: st.skillPow, regen: st.regen,
        dmgAmp: st.dmgAmp || 0, drPct: st.drPct || 0, apAmp: st.apAmp || 0,
        manaOnHit: st.manaOnHit || 0, thorns: st.thorns || 0, fx: st.fx || null,
        shield: st.shieldStart || 0,
        skill: def.skill, sin: def.sin, cost: def.cost || 1,
        clashBonus: mods.clashBonus || 0
      }));
    }
    for (const f of genEnemyComp(state, cb)) {
      f.as = Math.min(2.5, Math.max(0.2, f.as * (1 + (mods.enemyAsPct || 0))));
      if (state.roundMods) {
        if (state.roundMods.enemyHpPct) { f.hp = Math.round(f.hp * state.roundMods.enemyHpPct); f.maxHp = Math.round(f.maxHp * state.roundMods.enemyHpPct); }
        if (state.roundMods.enemyAdPct) f.ad = Math.round(f.ad * state.roundMods.enemyAdPct);
      }
      cb.fighters.push(f);
    }
    state.pendingEncounter = null;
    state.roundMods = null;
    state.combat = cb;
    state.phase = 'combat';
    log(state, '⚔️ Bắt đầu giao tranh vòng ' + roundKey(state.roundIndex));
    return { ok: true };
  }

  function pushFloat(cb, f, text, kind) {
    if (!f) return;
    cb.floats.push({ r: f.r, c: f.c, team: f.team, text: String(text), kind, born: cb.t });
    if (cb.floats.length > 40) cb.floats.splice(0, cb.floats.length - 40);
  }

  function pushEvent(cb, msg) {
    cb.events.push(msg);
    if (cb.events.length > 150) cb.events.shift();
  }

  function aliveOf(cb, team) {
    return cb.fighters.filter(f => f.team === team && f.alive);
  }

  function nearestEnemy(cb, f) {
    let best = null, bestD = Infinity;
    for (const e of cb.fighters) {
      if (!e.alive || e.team === f.team) continue;
      const d = Math.abs(e.r - f.r) + Math.abs(e.c - f.c);
      if (d < bestD || (d === bestD && e.hp < best.hp)) {
        best = e; bestD = d;
      }
    }
    return best;
  }

  function phys(ad, armor) {
    return ad * (100 / (100 + Math.max(0, armor)));
  }
  function magic(ap, mr) {
    return ap * (100 / (100 + Math.max(0, mr)));
  }

  function dealDamage(cb, attacker, target, amount, opts) {
    opts = opts || {};
    if (!target || !target.alive || amount <= 0) return;
    let dmg = amount;
    if (attacker) {
      dmg *= 1 + (attacker.dmgAmp || 0);
      if (attacker.fx && attacker.fx.giantSlayer && target.maxHp >= 1600) dmg *= 1.12;
    }
    if (cb.dmgAmp) dmg *= cb.dmgAmp;
    if (target.drPct) dmg *= 1 - Math.min(0.6, target.drPct);
    dmg = Math.max(0, dmg);
    if (cb.stats && attacker) {
      const from = attacker.team === undefined ? 1 : attacker.team;
      if (cb.stats[from]) cb.stats[from].dealt += Math.round(dmg);
      if (cb.stats[target.team]) cb.stats[target.team].taken += Math.round(dmg);
    }
    if (dmg > 0 && target.maxMana < 9999 && !opts.noMana) {
      target.mana = Math.min(target.maxMana, target.mana + Math.min(target.maxMana * 0.425, dmg * 0.08));
    }
    if (target.fx && target.fx.titan && opts.isAttack) {
      target.titanStacks = Math.min(15, (target.titanStacks || 0) + 1);
      target.armor += 2;
      target.mr += 2;
    }
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, dmg);
      target.shield -= absorbed;
      dmg -= absorbed;
    }
    if (dmg > 0) pushFloat(cb, target, '-' + Math.round(dmg), opts.isCrit ? 'crit' : 'dmg');
    target.hitT = cb.t;
    target.hp -= dmg;
    if (attacker && attacker.lifesteal > 0 && attacker.alive) {
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + dmg * attacker.lifesteal);
    }
    if (opts.isAttack && target.thorns > 0 && attacker && attacker.alive && attacker !== target && !opts.isReflect) {
      const ref = magic(amount * target.thorns, attacker.mr);
      pushFloat(cb, attacker, '🌵' + Math.round(ref), 'dmg');
      dealDamage(cb, target, attacker, ref, { isReflect: true, noMana: true });
    }
    if (opts.isSkill && attacker && attacker.fx && attacker.fx.burnOnSkill && target.alive) {
      target.burnUntil = cb.t + 5;
      target.burnTeam = attacker.team;
    }
    if (target.hp <= 0) {
      target.hp = 0;
      target.alive = false;
      pushFloat(cb, target, '☠', 'death');
      pushEvent(cb, '💀 ' + target.name + ' gục ngã!');
      if (attacker && attacker.alive) {
        attacker.mana = Math.min(attacker.maxMana, attacker.mana + 20);
      }
    }
  }

  function attack(cb, f, target) {
    const clash = target.lastAttackTarget === f.uid && (cb.t - target.lastAttackTime) <= 0.6;
    f.lastAttackTarget = target.uid;
    f.lastAttackTime = cb.t;
    f.atkCount = (f.atkCount || 0) + 1;
    if (clash) {
      let pa = f.ad + f.ap * 0.5, pb = target.ad + target.ap * 0.5;
      if (sinBeats(f.sin, target.sin)) pa *= 1.2;
      if (sinBeats(target.sin, f.sin)) pb *= 1.2;
      pa *= 1 + (f.clashBonus || 0);
      pb *= 1 + (target.clashBonus || 0);
      pushEvent(cb, '⚔️ CLASH! ' + f.name + ' vs ' + target.name);
      if (pa >= pb) {
        dealDamage(cb, f, target, phys(f.ad, target.armor), { isAttack: true });
        dealDamage(cb, target, f, phys(target.ad * 0.35, f.armor), { isAttack: true });
      } else {
        dealDamage(cb, target, f, phys(target.ad, f.armor), { isAttack: true });
        dealDamage(cb, f, target, phys(f.ad * 0.35, target.armor), { isAttack: true });
      }
      return;
    }
    let dmg = phys(f.ad, target.armor);
    const isCrit = f.crit > 0 && cb.rng.next() < f.crit;
    if (isCrit) {
      dmg *= 1 + (f.critDmg || 0.3);
      pushEvent(cb, '✨ ' + f.name + ' chí mạng!');
    }
    f.swingT = cb.t;
    if (f.fx && f.fx.ionic) target.mr = Math.max(0, target.mr - 2);
    if (f.fx && f.fx.duelist) f.as = Math.min(2.5, f.as + 0.03);
    if (f.fx && f.fx.guinsoo) f.as = Math.min(2.5, f.as + 0.04);
    dealDamage(cb, f, target, dmg, { isAttack: true, isCrit });
    if (f.maxMana < 9999) f.mana = Math.min(f.maxMana, f.mana + 10 + (f.manaOnHit || 0));
    if (!target.alive) return;
    const others = cb.fighters.filter(x => x.alive && x.team !== f.team && x !== target)
      .sort((a, b) => (Math.abs(a.r - f.r) + Math.abs(a.c - f.c)) - (Math.abs(b.r - f.r) + Math.abs(b.c - f.c)));
    if (f.fx && f.fx.archer) {
      const t2 = others[0] || target;
      dealDamage(cb, f, t2, dmg * 0.5, { noMana: true });
    }
    if (f.fx && f.fx.runaan) {
      for (const t2 of others.slice(0, 2)) {
        dealDamage(cb, f, t2, dmg * 0.6, { noMana: true });
      }
    }
    if (f.fx && f.fx.shiv && f.atkCount % 3 === 0) {
      const chain = [target].concat(others).slice(0, 3);
      for (const t2 of chain) {
        dealDamage(cb, f, t2, magic(90 + f.ap * 0.15, t2.mr), { isSkill: true, noMana: true });
      }
      pushEvent(cb, '⚡ ' + f.name + ' xạ sét lan!');
    }
  }

  function castSkill(cb, f) {
    if (f.maxMana >= 9999 || !f.skill) {
      f.mana = 0;
      return;
    }
    f.mana = 0;
    const apEff = f.ap * (1 + (f.apAmp || 0));
    if (f.star === 3 && f.cost === 5) {
      pushEvent(cb, '👑 ' + f.name + ' — TUYỆT CHIÊU 3★ 5-COST! Sát thương khủng khiếp!');
      pushFloat(cb, f, '✨ TUYỆT CHIÊU ✨', 'ult');
      cb.ultT = cb.t;
    }
    const doCast = () => {
      const skill = f.skill;
      const pow = f.skillPow;
      const enemies = cb.fighters.filter(x => x.alive && x.team !== f.team);
      const allies = cb.fighters.filter(x => x.alive && x.team === f.team);
      if (!enemies.length) return;
      pushEvent(cb, '🌟 ' + f.name + ' kích hoạt EGO: ' + skill.name + '!');
      if (skill.type === 'nuke') {
        let target = enemies[0], bestRatio = Infinity;
        for (const e of enemies) {
          const ratio = e.hp / e.maxHp;
          if (ratio < bestRatio) { bestRatio = ratio; target = e; }
        }
        const dmg = (magic(apEff * skill.power, target.mr) + phys(f.ad, target.armor)) * pow;
        dealDamage(cb, f, target, dmg, { isSkill: true });
      } else if (skill.type === 'aoe') {
        let target = enemies[0], bestD = Infinity;
        for (const e of enemies) {
          const d = Math.abs(e.r - f.r) + Math.abs(e.c - f.c);
          if (d < bestD) { bestD = d; target = e; }
        }
        for (const e of enemies.slice()) {
          const d = Math.abs(e.r - target.r) + Math.abs(e.c - target.c);
          const mult = d <= 1 ? 1 : d <= 2 ? 0.6 : 0.3;
          if (mult > 0) {
            dealDamage(cb, f, e, magic(apEff * skill.power * mult, e.mr) * pow, { isSkill: true });
          }
        }
      } else if (skill.type === 'heal') {
        let target = f, bestRatio = Infinity;
        for (const a of allies) {
          const ratio = a.hp / a.maxHp;
          if (ratio < bestRatio) { bestRatio = ratio; target = a; }
        }
        const heal = (150 + apEff * skill.power) * pow;
        const beforeHp = target.hp;
        target.hp = Math.min(target.maxHp, target.hp + heal);
        pushFloat(cb, target, '+' + Math.round(target.hp - beforeHp), 'heal');
        if (cb.stats) cb.stats[f.team].healed += Math.round(target.hp - beforeHp);
        pushEvent(cb, '💚 ' + target.name + ' hồi ' + Math.round(heal) + ' HP');
      } else if (skill.type === 'shield') {
        const sh = (150 + apEff * skill.power) * pow;
        f.shield += sh;
        pushFloat(cb, f, '✨' + Math.round(sh), 'shield');
        if (cb.stats) cb.stats[f.team].buffed += Math.round(sh);
        pushEvent(cb, '🛡 ' + f.name + ' nhận khiên ' + Math.round(sh));
      } else if (skill.type === 'buff') {
        if (!f.buffed) {
          f.buffed = true;
          f.ad = Math.round(f.ad * 1.4);
          pushEvent(cb, '💢 ' + f.name + ' tăng sức mạnh!');
        }
      }
    };
    doCast();
    if (f.fx && f.fx.doubleCast && f.alive) doCast();
    if (f.fx && f.fx.blueBuff) f.mana = Math.min(f.maxMana, 30);
  }

  function stepToward(cb, f, target) {
    if (target.r > f.r) f.r++;
    else if (target.r < f.r) f.r--;
    else if (target.c > f.c) f.c++;
    else if (target.c < f.c) f.c--;
  }

  function stepCombat(state, dt) {
    const cb = state.combat;
    if (!cb || cb.over) return cb;
    cb.t += dt;
    while (cb.floats.length && cb.t - cb.floats[0].born > 1.0) cb.floats.shift();
    if (!aliveOf(cb, 0).length || !aliveOf(cb, 1).length) {
      endCombat(cb);
      return cb;
    }
    if (cb.t >= 30) {
      if (!cb.overtime) {
        cb.overtime = true;
        pushEvent(cb, '⏱ HIỆP PHỤ — sát thương tăng dần!');
      }
      cb.dmgAmp = 1 + (cb.t - 30) * 0.12;
      cb.asAmp = 1 + (cb.t - 30) * 0.10;
      if (cb.t >= 45) {
        cb.over = true;
        cb.winner = null;
        pushEvent(cb, '⏱ Hết hiệp phụ — hòa!');
        return cb;
      }
    }
    for (const f of cb.fighters.slice()) {
      if (!f.alive) continue;
      if (f.burnUntil && cb.t < f.burnUntil) {
        dealDamage(cb, { team: f.burnTeam === undefined ? 1 : f.burnTeam, alive: true, lifesteal: 0, fx: null, maxMana: 9999 }, f, f.maxHp * 0.02 * dt, { noMana: true });
        if (!f.alive) continue;
      }
      if (f.fx && f.fx.archangel) f.ap += 4 * dt;
      if (f.fx && f.fx.burnAura) {
        f.auraCd = (f.auraCd || 0) - dt;
        if (f.auraCd <= 0) {
          f.auraCd = 1;
          for (const e of cb.fighters) {
            if (!e.alive || e.team === f.team) continue;
            if (Math.abs(e.r - f.r) + Math.abs(e.c - f.c) <= 2) {
              e.burnUntil = cb.t + 2;
              e.burnTeam = f.team;
            }
          }
        }
      }
      if (f.regen > 0 && f.hp < f.maxHp) {
        f.hp = Math.min(f.maxHp, f.hp + f.regen * dt);
      }
      if (f.maxMana < 9999 && f.mana >= f.maxMana && f.skill) {
        castSkill(cb, f);
        if (!f.alive) continue;
      }
      const target = nearestEnemy(cb, f);
      if (!target) continue;
      const dist = Math.abs(target.r - f.r) + Math.abs(target.c - f.c);
      if (dist <= f.range) {
        f.atkCd -= dt;
        if (f.atkCd <= 0) {
          attack(cb, f, target);
          f.atkCd = 1 / (f.as * (cb.asAmp || 1));
        }
      } else {
        f.moveCd -= dt;
        if (f.moveCd <= 0) {
          stepToward(cb, f, target);
          f.moveCd = 0.6;
        }
      }
    }
    if (!aliveOf(cb, 0).length || !aliveOf(cb, 1).length) {
      endCombat(cb);
    }
    return cb;
  }

  function endCombat(cb) {
    if (cb.over) return;
    cb.over = true;
    for (const f of cb.fighters) { f.mana = 0; f.atkCd = 0; }
    const p0 = aliveOf(cb, 0).length, p1 = aliveOf(cb, 1).length;
    cb.winner = p0 > 0 && p1 === 0 ? 0 : p1 > 0 && p0 === 0 ? 1 : null;
    if (cb.winner === 0) pushEvent(cb, '🏆 Đội của bạn thắng!');
    else if (cb.winner === 1) pushEvent(cb, '💢 Đội địch thắng!');
    else pushEvent(cb, '⌛ Hòa!');
  }

  function botBoardCap(stage) { return Math.max(3, Math.min(9, 2 + stage)); }

  function evolveBotBoards(state, stage) {
    const cap = botBoardCap(stage);
    for (const p of state.players) {
      if (!p.alive) continue;
      if (p.board.length < cap && state.rng.next() < 0.55) {
        const maxCost = Math.min(5, 1 + Math.floor(stage * 0.8));
        const cost = 1 + state.rng.int(maxCost);
        const pool = UNITS.filter(u => u.cost === cost);
        if (pool.length) p.board.push({ id: state.rng.pick(pool).id, star: 1 });
      }
      if (state.rng.next() < 0.12 && p.board.length) {
        const u = p.board[state.rng.int(p.board.length)];
        if (u.star < 3) u.star += 1;
      }
      if (p.board.length > cap) p.board.length = cap;
    }
  }

  function simulateLobby(state, playerWon, stage) {
    let eliminated = false;
    for (const p of state.players) {
      if (!p.alive) continue;
      const lost = state.rng.next() < 0.5;
      if (lost) {
        const dmg = 3 + stage + Math.floor(state.rng.next() * 8) + (playerWon ? 0 : 2);
        p.hp = Math.max(0, p.hp - dmg);
        if (p.hp <= 0) { p.alive = false; eliminated = true; log(state, '💀 ' + p.name + ' đã bị loại!'); }
      } else {
        p.hp = Math.min(100, p.hp + 2);
      }
    }
    evolveBotBoards(state, stage);
    const aliveBots = state.players.filter(p => p.alive).length;
    if (aliveBots === 0 && !state.over) {
      state.over = true;
      state.victory = true;
      state.phase = 'over';
      state.placement = 1;
      log(state, '🎉 Bạn là người sống sót cuối cùng — CHIẾN THẮNG #1/8!');
    } else if (aliveBots === 1 && !state.over) {
      log(state, '⚔ Chỉ còn 2 người! Sống sót để là nhà vô địch!');
    }
  }

  function toggleShopLock(state) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (state.phase !== 'planning') return { ok: false, reason: 'during_combat' };
    state.shopLocked = !state.shopLocked;
    return { ok: true, locked: state.shopLocked };
  }

  function streakBonus(count) {
    if (count >= 5) return 3;
    if (count >= 4) return 2;
    if (count >= 2) return 1;
    return 0;
  }

  function unitCostByName(name) {
    for (const u of UNITS) if (u.name === name) return u.cost;
    return 1;
  }

  const PLAYER_BASE_DMG = { 2: 2, 3: 3, 4: 6, 5: 8, 6: 10, 7: 12, 8: 15, 9: 15 };
  function playerDamage(survivors, stage) {
    let dmg = PLAYER_BASE_DMG[Math.min(Math.max(stage, 2), 9)] || 15;
    for (const f of survivors) {
      const star = f.star || 1;
      dmg += star >= 3 ? 3 : star >= 2 ? 2 : 1;
    }
    return dmg;
  }

  function finishRound(state) {
    if (state.over) return { ok: false, reason: 'game_over' };
    const cb = state.combat;
    if (!cb || !cb.over) return { ok: false, reason: 'during_combat' };
    const { stage, r } = roundOf(state.roundIndex);
    const win = cb.winner === 0;
    const draw = cb.winner === null;
    const survivors = cb.fighters.filter(f => f.team === 1 && f.alive);
    let dmg = 0;
    if (!win && !draw) dmg = playerDamage(survivors, stage);
    const goldBefore = state.gold;
    const interest = Math.min(5, Math.floor(goldBefore / 10));
    const sBonus = streakBonus(state.streak.count);
    const pveGold = isPve(state.roundIndex) ? (stage === 5 ? 6 : 2 + r) : 0;
    let income = 5 + interest + sBonus + pveGold;
    for (const id of state.chosenCores) {
      const core = CORE_MAP[id];
      if (core && core.mods && core.mods.income) income += core.mods.income;
    }
    state.gold += income;
    if (!win && !draw) {
      state.hp -= dmg;
      state.streak = { type: 'lose', count: state.streak.type === 'lose' ? state.streak.count + 1 : 1 };
    } else if (win) {
      state.streak = { type: 'win', count: state.streak.type === 'win' ? state.streak.count + 1 : 1 };
    }
    addXp(state, 2);
    const key = roundKey(state.roundIndex);
    if (CHEST_GRANT[key]) grantChest(state, CHEST_GRANT[key]);
    maybeDropOrb(state, win, isPve(state.roundIndex));
    state.combat = null;
    state.lastResult = { win, draw, dmg, income, interest, sBonus, pveGold, stage, r };
    if (state.hp <= 0) {
      state.hp = 0;
      state.over = true;
      state.victory = false;
      state.phase = 'over';
      state.placement = 1 + state.players.filter(p => p.alive).length;
      log(state, '☠️ Bạn đã bị loại! Hạng: #' + state.placement + '/8');
      return { ok: true, over: true, victory: false };
    }
    state.roundIndex++;
    if (state.roundIndex >= TOTAL_ROUNDS) {
      state.over = true;
      state.victory = true;
      state.phase = 'over';
      log(state, '🎉 CHIẾN THẮNG! Bạn sống sót qua hết các vòng!');
      return { ok: true, over: true, victory: true };
    }
    state.phase = 'planning';
    if (!state.shopLocked) rollShop(state);
    simulateLobby(state, win, stage);
    maybeStartCoreDraft(state);
    maybeEncounter(state);
    maybeCarousel(state);
    return { ok: true, over: false };
  }


  const ORB_TYPES = {
    blue: { name: 'Cầu Xanh', icon: '🔵' },
    gold: { name: 'Cầu Vàng', icon: '🟡' },
    prismatic: { name: 'Cầu Cầu Vồng', icon: '🌈' }
  };

  function maybeDropOrb(state, win, pve) {
    const { stage, r } = roundOf(state.roundIndex);
    let type = null;
    if (pve && win) {
      if (stage === 1) {
        if (r === 2 || r === 3) {
          const comp = state.rng.pick(COMPONENTS);
          state.items.push(comp.id);
          log(state, '🎁 Quái rơi: ' + comp.name);
        }
        if (r === 4) {
          const comp = state.rng.pick(COMPONENTS);
          state.items.push(comp.id);
          state.orbs.push({ id: 'orb' + state.orbs.length, type: 'blue' });
          log(state, '🎁 Quái rơi: ' + comp.name + ' + ' + ORB_TYPES.blue.icon + ' Quả cầu!');
        }
        if (r >= 5) {
          const compR = state.rng.pick(COMPONENTS);
          state.items.push(compR.id);
          log(state, '🎁 Quái rơi: ' + compR.name);
        }
        return;
      }
      const comp = state.rng.pick(COMPONENTS);
      state.items.push(comp.id);
      log(state, '👹 Quái rơi: ' + comp.name);
      const comp2 = state.rng.pick(COMPONENTS);
      state.items.push(comp2.id);
      log(state, '🎁 Quái rơi thêm: ' + comp2.name);
      type = stage >= 5 ? 'prismatic' : (stage >= 3 ? 'gold' : 'blue');
      state.orbs.push({ id: 'orb' + state.orbs.length, type });
      log(state, 'ORB ' + ORB_TYPES[type].icon + ' ' + ORB_TYPES[type].name + ' rơi ra!');
      return;
    }
    if (win && state.rng.next() < 0.45) type = 'blue';
    else if (!win && state.rng.next() < 0.15) type = 'blue';
    if (!type) return;
    state.orbs.push({ id: 'orb' + state.orbs.length, type });
    log(state, 'ORB ' + ORB_TYPES[type].icon + ' ' + ORB_TYPES[type].name + ' rơi ra!');
  }

  function grantUnit(state, def) {
    const idx = state.bench.findIndex(x => !x);
    if (idx >= 0) {
      const unit = { uid: nextUid(), id: def.id, star: 1, items: [] };
      state.bench[idx] = unit;
      tryAutoCombine(state, unit, 'bench', idx);
      return { granted: true, name: def.name };
    }
    const g = def.cost * 2;
    state.gold += g;
    return { granted: false, name: def.name, gold: g };
  }

  function openOrb(state, i) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (i < 0 || i >= state.orbs.length) return { ok: false, reason: 'no_orb' };
    const orb = state.orbs.splice(i, 1)[0];
    const roll = state.rng.next();
    let reward;
    if (orb.type === 'blue') {
      if (roll < 0.45) {
        const g = 1 + state.rng.int(3);
        state.gold += g;
        reward = { type: 'gold', amount: g };
      } else if (roll < 0.9) {
        const comp = state.rng.pick(COMPONENTS);
        state.items.push(comp.id);
        reward = { type: 'item', id: comp.id, name: comp.name, icon: comp.icon };
      } else {
        const def = state.rng.pick(UNITS.filter(u => u.cost === 1));
        state.items.push('c_spat');
        const g = grantUnit(state, def);
        reward = g.granted ? { type: 'unit', id: def.id, name: def.name }
          : { type: 'gold', amount: g.gold, name: g.gold + ' vàng (băng ghế đầy!)' };
      }
    } else if (orb.type === 'gold') {
      if (roll < 0.3) {
        const g = 3 + state.rng.int(4);
        state.gold += g;
        reward = { type: 'gold', amount: g };
      } else if (roll < 0.65) {
        const done = state.rng.pick(Object.values(COMBOS));
        state.items.push(done.id);
        reward = { type: 'item', id: done.id, name: done.name, icon: done.icon };
      } else if (roll < 0.9) {
        const comp = state.rng.pick(COMPONENTS);
        state.items.push(comp.id, state.rng.pick(COMPONENTS).id);
        reward = { type: 'item', id: comp.id, name: comp.name + ' +1 mảnh', icon: comp.icon };
      } else {
        const def = state.rng.pick(UNITS.filter(u => u.cost === 2));
        const g = grantUnit(state, def);
        reward = g.granted ? { type: 'unit', id: def.id, name: def.name }
          : { type: 'gold', amount: g.gold, name: g.gold + ' vàng (băng ghế đầy!)' };
      }
    } else {
      if (roll < 0.25) {
        state.items.push('c_spat', 'c_pan');
        reward = { type: 'item', id: 'c_spat', name: 'Xẻng Vàng + Chảo Sắt (ghép thành Xẻng Chảo Vàng!)', icon: '🥄' };
      } else if (roll < 0.5) {
        const done = state.rng.pick(Object.values(COMBOS));
        state.items.push(done.id);
        reward = { type: 'item', id: done.id, name: done.name, icon: done.icon };
      } else if (roll < 0.75) {
        const g = 6 + state.rng.int(5);
        state.gold += g;
        reward = { type: 'gold', amount: g };
      } else {
        const def = state.rng.pick(UNITS.filter(u => u.cost >= 3));
        const g = grantUnit(state, def);
        reward = g.granted ? { type: 'unit', id: def.id, name: def.name }
          : { type: 'gold', amount: g.gold, name: g.gold + ' vàng (băng ghế đầy!)' };
      }
    }
    log(state, 'ORB Mở ' + ORB_TYPES[orb.type].icon + ': ' + reward.name + '!');
    return { ok: true, reward, orbType: orb.type };
  }

  const ENCOUNTERS = [
    { id: 'enc_gold', name: 'Kho Báu Bị Bỏ Quên', icon: '💰', desc: 'Bạn nhặt được 6 vàng trên đường!', apply: (s) => { s.gold += 6; } },
    { id: 'enc_xp', name: 'Giấc Mơ Kinh Nghiệm', icon: '📖', desc: '+8 XP cho cả đội!', apply: (s) => { addXp(s, 8); } },
    { id: 'enc_fog', name: 'Sương Mù Dày Đặc', icon: '🌫️', desc: 'Quái vật vòng này yếu hơn 15% HP!', mods: { enemyHpPct: 0.85 } },
    { id: 'enc_mad', name: 'Quái Vật Điên Loạn', icon: '💢', desc: 'Quái vật vòng này mạnh hơn 10% AD — nhưng thưởng thêm 4 vàng!', mods: { enemyAdPct: 1.10 }, apply: (s) => { s.gold += 4; } },
    { id: 'enc_wanderer', name: 'Kẻ Lang Thang', icon: '🧍', desc: 'Một Sinners 1-cost gia nhập đội ngũ!', apply: (s) => {
        const idx = s.bench.findIndex(x => !x);
        if (idx >= 0) {
          const def = s.rng.pick(UNITS.filter(u => u.cost === 1));
          s.bench[idx] = { uid: nextUid(), id: def.id, star: 1, items: [] };
        } else {
          s.gold += 2;
        }
      } },
    { id: 'enc_blessing', name: 'Phước Lành Đường Xa', icon: '✨', desc: 'Cửa hàng miễn phí Roll trong vòng này!', mods: { freeRolls: 3 } }
  ];

  const ENCOUNTER_ROUNDS = ['2-3', '3-6', '4-3', '5-6'];
  const CAROUSEL_ROUNDS = ['2-4', '3-4', '4-4', '5-4', '6-4'];

  function maybeCarousel(state) {
    const key = roundKey(state.roundIndex);
    if (!CAROUSEL_ROUNDS.includes(key) || state.over || state.pendingCarousel) return;
    const { stage } = roundOf(state.roundIndex);
    const maxCost = Math.min(5, 1 + Math.floor(stage / 2));
    const options = [], items = [];
    const seen = new Set();
    while (options.length < 6) {
      const pool = UNITS.filter(u => u.cost <= maxCost && !seen.has(u.id + options.length));
      const def = state.rng.pick(pool);
      options.push(def.id);
      items.push(state.rng.next() < 0.45 ? state.rng.pick(COMPONENTS).id : null);
    }
    state.pendingCarousel = { options, items, round: key };
    log(state, '🌊 Vòng Carousel! Chọn 1 quân.');
  }

  function pickCarousel(state, i) {
    if (state.over) return { ok: false, reason: 'game_over' };
    if (!state.pendingCarousel) return { ok: false, reason: 'invalid' };
    if (i < 0 || i >= state.pendingCarousel.options.length) return { ok: false, reason: 'invalid' };
    const id = state.pendingCarousel.options[i];
    const itemId = state.pendingCarousel.items[i];
    const def = UNIT_MAP[id];
    const idx = state.bench.findIndex(x => !x);
    if (idx >= 0) {
      const unit = { uid: nextUid(), id, star: 1, items: itemId ? [itemId] : [] };
      state.bench[idx] = unit;
      tryAutoCombine(state, unit, 'bench', idx);
      state.pendingCarousel = null;
      log(state, '🌊 Carousel: chọn ' + def.name + (itemId ? ' + ' + ITEM_MAP[itemId].name : ''));
      return { ok: true, unit, itemId };
    }
    const g = def.cost + (itemId ? 2 : 0);
    state.gold += g;
    state.pendingCarousel = null;
    log(state, '🌊 Carousel: băng ghế đầy — nhận ' + g + ' vàng');
    return { ok: true, gold: g };
  }

  function maybeEncounter(state) {
    const key = roundKey(state.roundIndex);
    if (!ENCOUNTER_ROUNDS.includes(key) || state.over || state.pendingEncounter) return;
    const enc = state.rng.pick(ENCOUNTERS);
    if (enc.apply) enc.apply(state);
    state.roundMods = enc.mods ? Object.assign({}, enc.mods) : null;
    state.pendingEncounter = { id: enc.id, name: enc.name, icon: enc.icon, desc: enc.desc, round: key };
    log(state, 'KỲ NGỘ ' + enc.icon + ' ' + enc.name + '!');
  }

  function ackEncounter(state) {
    if (!state.pendingEncounter) return { ok: false, reason: 'invalid' };
    state.pendingEncounter = null;
    return { ok: true };
  }
  return {
    version: '1.0.0',
    RNG, SINS, sinBeats, FACTIONS, CLASSES,
    UNITS, UNIT_MAP, COMPONENTS, COMP_MAP, COMBOS, ITEM_MAP, comboKey,
    CORES, CORE_MAP, REASONS,
    BOARD_W, PLAYER_ROWS, BENCH_SIZE, BOARD_SIZE, MAX_LEVEL, TOTAL_ROUNDS,
    REROLL_COST, XP_COST, XP_NEED,
    createGame, roundOf, roundKey, isPve, shopOdds,
    rollShop, rerollShop, buyXp, buyShopUnit, sellUnit, moveUnit,
    addItemToUnit, removeItemFromUnit, combineTray, combineOnUnit,
    openChest, selectCore, skipCore, openOrb, ackEncounter, ORB_TYPES, ENCOUNTERS, pickCarousel,
    computeTraits, computeUnitStats, collectMods,
    startCombat, stepCombat, finishRound, dealDamage, attack, castSkill,
    benchCount, boardCount, allInstances, streakBonus, playerDamage, toggleShopLock
  };
});
