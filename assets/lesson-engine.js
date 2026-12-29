(() => {
  'use strict';

  const CFG = window.DAY_CONFIG;
  const VOICE_CLIPS = Object.assign({}, window.VOICE_CLIPS || {}, window.SHAPE_CLIPS || {});
  const AUTO_NEXT_DELAY_MS = 3000;
  const REMIND_DELAY_MS = 5000;
  const CHOICE_COUNT = CFG.choiceCount || (CFG.day >= 10 ? 4 : 3);
  const DAY_PAD = String(CFG.day).padStart(2, '0');
  const PORTAL_STORAGE_KEY = 'vuon_toan_su_chin_60days_v1';
  const DAY1_STORAGE_KEY = 'vuon_toan_su_chin_v1';
  const DAY_STORAGE_KEY = `vuon_toan_su_chin_ngay_${DAY_PAD}`;

  // Date calculation synchronized with lich-60-ngay.js (Day 1 = 28/12/2026)
  const WEEKDAYS_LONG = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const START_DATE = new Date(2026, 11, 28 + (CFG.day - 1));
  const DATE_LABEL = `${WEEKDAYS_LONG[START_DATE.getDay()]}, ${String(START_DATE.getDate()).padStart(2, '0')}/${String(START_DATE.getMonth() + 1).padStart(2, '0')}/${START_DATE.getFullYear()}`;
  const DATE_SHORT = `${String(START_DATE.getDate()).padStart(2, '0')}/${String(START_DATE.getMonth() + 1).padStart(2, '0')}/${START_DATE.getFullYear()}`;

  // Read shared preferences (childName, voiceOn, musicOn) synced with index.html & ngay-01.html
  function readSharedPrefs() {
    let childName = 'Su Chin';
    let voiceOn = true;
    let musicOn = true;
    try {
      const r1 = localStorage.getItem(DAY1_STORAGE_KEY);
      if (r1) {
        const p1 = JSON.parse(r1);
        if (typeof p1.childName === 'string' && p1.childName.trim()) childName = p1.childName.trim();
        if (typeof p1.voiceOn === 'boolean') voiceOn = p1.voiceOn;
        if (typeof p1.musicOn === 'boolean') musicOn = p1.musicOn;
      }
    } catch (e) {}
    try {
      const rp = localStorage.getItem(PORTAL_STORAGE_KEY);
      if (rp) {
        const pp = JSON.parse(rp);
        if (typeof pp.childName === 'string' && pp.childName.trim()) childName = pp.childName.trim();
        if (typeof pp.voiceOn === 'boolean') voiceOn = pp.voiceOn;
      }
    } catch (e) {}
    return { childName, voiceOn, musicOn };
  }

  const SHARED = readSharedPrefs();
  function getChildName() { return SHARED.childName || 'Su Chin'; }
  function pText(str) {
    const cname = getChildName();
    return cname === 'Su Chin' ? str : String(str).replace(/Su Chin/g, cname);
  }

  const PARTS_META = [
    { id: 1, short: '1. Khởi động', icon: '🌱' },
    { id: 2, short: '2. Khám phá', icon: '✨' },
    { id: 3, short: '3. Giải lao', icon: '🤸‍♀️' },
    { id: 4, short: '4. Thử thách', icon: '🎯' },
    { id: 5, short: '5. Tổng kết', icon: '🏆' }
  ];

  // Progress persistence synced with index.html (totalStages = 3: Parts 1, 2, 4)
  function loadDayCompletedStages() {
    try {
      const raw = localStorage.getItem(DAY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.completedStages)) return parsed.completedStages.slice();
      }
    } catch (e) {}
    return [];
  }

  const completedPartsSet = new Set(loadDayCompletedStages());
  function saveDayProgress(dayCompleted = false, stats = null) {
    try {
      const prevRaw = localStorage.getItem(DAY_STORAGE_KEY);
      const prev = prevRaw ? JSON.parse(prevRaw) : {};
      const payload = Object.assign({}, prev, {
        day: CFG.day,
        totalStages: 3,
        completedStages: Array.from(completedPartsSet).sort((a, b) => a - b),
        dayCompleted: Boolean(dayCompleted || prev.dayCompleted || completedPartsSet.size >= 3),
        updatedAt: new Date().toISOString()
      });
      if (stats) {
        payload.firstTryRight = stats.right;
        payload.totalQuestions = stats.total;
      }
      localStorage.setItem(DAY_STORAGE_KEY, JSON.stringify(payload));
      if (payload.dayCompleted) {
        localStorage.setItem(`suchin_day_${DAY_PAD}_done`, '1');
      }
    } catch (e) {}
  }

  function randInt(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function numChoices(ans, minV, maxV, count = CHOICE_COUNT, step = 1) {
    const s = new Set([ans]);
    const offsets = step > 1 ? [-step, step, -2 * step, 2 * step, -1, 1] : [-1, 1, -2, 2, -3, 3, -5, 5, -10, 10];
    for (const d of shuffle(offsets)) {
      if (s.size >= count) break;
      const c = ans + d;
      if (c >= Math.max(0, minV) && c <= Math.max(maxV, ans + 10) && c !== ans) s.add(c);
    }
    let guard = 0;
    while (s.size < count && guard < 100) {
      guard++;
      const c = randInt(Math.max(0, minV), Math.max(maxV, ans + 6));
      if (c !== ans) s.add(c);
    }
    while (s.size < count) s.add(ans + s.size);
    return shuffle(Array.from(s));
  }

  // Unique ID counter for SVG gradients (prevents ID collision when multiple 3D cards render simultaneously)
  let svgUid = 0;

  function renderTenFrameHtml(n, highlightFrom = 99) {
    let cells = '';
    for (let i = 0; i < 10; i++) {
      const filled = i < n;
      const isSecond = i >= highlightFrom && filled;
      cells += `<div class="w-9 h-9 sm:w-11 sm:h-11 rounded-xl border-2 ${filled ? (isSecond ? 'border-sky-400 bg-sky-50' : 'border-amber-400 bg-amber-50') : 'border-amber-200 bg-white/80'} flex items-center justify-center">
        ${filled ? (isSecond ? '<span class="text-2xl sm:text-3xl">🍊</span>' : '<svg class="w-7 h-7 sm:w-8 sm:h-8"><use href="#svg-apple"/></svg>') : ''}
      </div>`;
    }
    return `<div class="grid grid-cols-5 gap-1.5 p-2.5 rounded-2xl bg-amber-100/90 border-3 border-amber-400 shadow-inner">${cells}</div>`;
  }

  function renderBundlesHtml(n) {
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    let html = '<div class="flex flex-wrap items-end justify-center gap-3 p-3 rounded-3xl bg-white/90 border-3 border-amber-300 shadow-md">';
    for (let i = 0; i < tens; i++) {
      html += `<div class="flex flex-col items-center px-2.5 py-2 rounded-2xl bg-gradient-to-b from-amber-200 to-amber-300 border-2 border-amber-500 shadow">
        <div class="grid grid-cols-2 gap-0.5">${Array.from({ length: 10 }).map(() => '<span class="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>').join('')}</div>
        <span class="text-xs font-black text-amber-900 mt-1">10</span>
      </div>`;
    }
    if (ones > 0) {
      html += `<div class="flex flex-wrap gap-1 max-w-[140px] p-2 rounded-2xl bg-rose-50 border-2 border-rose-200">
        ${Array.from({ length: ones }).map(() => '<svg class="w-7 h-7"><use href="#svg-apple"/></svg>').join('')}
      </div>`;
    }
    html += '</div>';
    return html;
  }

  function renderClockSvg(hour, half) {
    const hAngle = ((hour % 12) + (half ? 0.5 : 0)) * 30;
    const mAngle = half ? 180 : 0;
    let nums = '';
    for (let i = 1; i <= 12; i++) {
      const rad = ((i * 30 - 90) * Math.PI) / 180;
      const x = 100 + Math.cos(rad) * 72;
      const y = 100 + Math.sin(rad) * 72 + 5;
      nums += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="16" font-weight="900" fill="#78350f">${i}</text>`;
    }
    return `<svg viewBox="0 0 200 200" class="w-48 h-48 sm:w-56 sm:h-56 drop-shadow-lg">
      <circle cx="100" cy="100" r="94" fill="#fffbeb" stroke="#f59e0b" stroke-width="8"/>
      <circle cx="100" cy="100" r="85" fill="none" stroke="#fde68a" stroke-width="2"/>
      ${nums}
      <line x1="100" y1="100" x2="100" y2="48" stroke="#dc2626" stroke-width="7" stroke-linecap="round" transform="rotate(${hAngle} 100 100)"/>
      <line x1="100" y1="100" x2="100" y2="30" stroke="#0284c7" stroke-width="4.5" stroke-linecap="round" transform="rotate(${mAngle} 100 100)"/>
      <circle cx="100" cy="100" r="7" fill="#78350f"/>
    </svg>`;
  }

  function renderCubesSvg(cols) {
    let rects = '';
    const w = 36, h = 28;
    cols.forEach((cnt, ci) => {
      for (let r = 0; r < cnt; r++) {
        const x = 30 + ci * 44;
        const y = 135 - r * 30;
        rects += `<g>
          <polygon points="${x},${y} ${x + 12},${y - 10} ${x + w + 12},${y - 10} ${x + w},${y}" fill="#fde047" stroke="#b45309" stroke-width="2"/>
          <polygon points="${x + w},${y} ${x + w + 12},${y - 10} ${x + w + 12},${y + h - 10} ${x + w},${y + h}" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
        </g>`;
      }
    });
    const vw = Math.max(180, 60 + cols.length * 46);
    return `<svg viewBox="0 0 ${vw} 175" class="h-40 sm:h-44 drop-shadow">${rects}</svg>`;
  }

  function renderSolidSvg(kind) {
    const uid = ++svgUid;
    if (kind === 'circle') return '<svg viewBox="0 0 140 140" class="w-36 h-36 drop-shadow"><circle cx="70" cy="70" r="54" fill="#fb7185" stroke="#be123c" stroke-width="5"/></svg>';
    if (kind === 'square') return '<svg viewBox="0 0 140 140" class="w-36 h-36 drop-shadow"><rect x="20" y="20" width="100" height="100" rx="6" fill="#38bdf8" stroke="#0369a1" stroke-width="5"/></svg>';
    if (kind === 'triangle') return '<svg viewBox="0 0 140 140" class="w-36 h-36 drop-shadow"><polygon points="70,16 126,120 14,120" fill="#fbbf24" stroke="#b45309" stroke-width="5"/></svg>';
    if (kind === 'rect') return '<svg viewBox="0 0 170 120" class="w-44 h-32 drop-shadow"><rect x="14" y="20" width="142" height="80" rx="6" fill="#34d399" stroke="#047857" stroke-width="5"/></svg>';
    if (kind === 'pentagon') return '<svg viewBox="0 0 140 140" class="w-36 h-36 drop-shadow"><polygon points="70,14 126,56 105,122 35,122 14,56" fill="#a78bfa" stroke="#6d28d9" stroke-width="5"/></svg>';
    if (kind === 'hexagon') return '<svg viewBox="0 0 140 140" class="w-36 h-36 drop-shadow"><polygon points="70,14 120,42 120,98 70,126 20,98 20,42" fill="#f97316" stroke="#c2410c" stroke-width="5"/></svg>';
    if (kind === 'sphere') return `<svg viewBox="0 0 140 140" class="w-36 h-36 drop-shadow-lg"><defs><radialGradient id="gSph_${uid}" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#fb7185"/><stop offset="100%" stop-color="#9f1239"/></radialGradient></defs><circle cx="70" cy="70" r="54" fill="url(#gSph_${uid})" stroke="#881337" stroke-width="3"/><ellipse cx="70" cy="70" rx="54" ry="18" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2.5" stroke-dasharray="5 5"/></svg>`;
    if (kind === 'cube') return '<svg viewBox="0 0 150 150" class="w-36 h-36 drop-shadow-lg"><polygon points="35,45 75,20 125,45 85,70" fill="#fde047" stroke="#92400e" stroke-width="3.5"/><polygon points="85,70 125,45 125,105 85,130" fill="#f59e0b" stroke="#92400e" stroke-width="3.5"/><polygon points="35,45 85,70 85,130 35,105" fill="#fbbf24" stroke="#92400e" stroke-width="3.5"/></svg>';
    if (kind === 'cylinder') return '<svg viewBox="0 0 150 150" class="w-36 h-36 drop-shadow-lg"><path d="M35,38 L35,112 A40,16 0 0,0 115,112 L115,38 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="3.5"/><ellipse cx="75" cy="38" rx="40" ry="16" fill="#bae6fd" stroke="#0369a1" stroke-width="3.5"/><ellipse cx="75" cy="112" rx="40" ry="16" fill="none" stroke="#0369a1" stroke-width="2.5" stroke-dasharray="5 4"/></svg>';
    if (kind === 'cone') return '<svg viewBox="0 0 150 150" class="w-36 h-36 drop-shadow-lg"><path d="M75,18 L30,115 A45,16 0 0,0 120,115 Z" fill="#34d399" stroke="#047857" stroke-width="3.5"/><ellipse cx="75" cy="115" rx="45" ry="16" fill="#6ee7b7" stroke="#047857" stroke-width="3"/></svg>';
    if (kind === 'box') return '<svg viewBox="0 0 170 140" class="w-44 h-36 drop-shadow-lg"><polygon points="22,50 62,24 148,24 108,50" fill="#c4b5fd" stroke="#5b21b6" stroke-width="3.5"/><polygon points="108,50 148,24 148,94 108,120" fill="#8b5cf6" stroke="#5b21b6" stroke-width="3.5"/><rect x="22" y="50" width="86" height="70" fill="#a78bfa" stroke="#5b21b6" stroke-width="3.5"/></svg>';
    if (kind === 'pyramid') return '<svg viewBox="0 0 150 150" class="w-36 h-36 drop-shadow-lg"><polygon points="75,18 24,112 88,128" fill="#fb923c" stroke="#9a3412" stroke-width="3.5"/><polygon points="75,18 88,128 128,100" fill="#ea580c" stroke="#9a3412" stroke-width="3.5"/></svg>';
    if (kind === 'house3d') return '<svg viewBox="0 0 150 155" class="w-36 h-36 drop-shadow-lg"><polygon points="75,12 28,64 122,64" fill="#fb7185" stroke="#9f1239" stroke-width="3.5"/><rect x="36" y="64" width="78" height="72" fill="#fde047" stroke="#b45309" stroke-width="3.5"/><rect x="64" y="96" width="22" height="40" fill="#92400e"/></svg>';
    if (kind === 'rocket3d') return '<svg viewBox="0 0 150 155" class="w-36 h-36 drop-shadow-lg"><path d="M75,10 L46,56 L104,56 Z" fill="#f43f5e" stroke="#881337" stroke-width="3"/><rect x="46" y="56" width="58" height="76" rx="8" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/><circle cx="75" cy="86" r="13" fill="#fef08a" stroke="#0369a1" stroke-width="3"/></svg>';
    return '';
  }

  // =========================================================
  // SHAPE & OBJECT VOICE METADATA (USED TO ALWAYS SPEAK SHAPE NAMES)
  // =========================================================
  const SHAPE_META = {
    circle: { label: 'Hình tròn', voiceKey: 'name_circle', pickVoice: 'pick_circle', svgKind: 'circle' },
    square: { label: 'Hình vuông', voiceKey: 'name_square', pickVoice: 'pick_square', svgKind: 'square' },
    triangle: { label: 'Hình tam giác', voiceKey: 'name_triangle', pickVoice: 'pick_triangle', svgKind: 'triangle' },
    rect: { label: 'Hình chữ nhật', voiceKey: 'name_rect', pickVoice: 'pick_rect', svgKind: 'rect' },
    pentagon: { label: 'Hình ngũ giác', voiceKey: 'name_pentagon', pickVoice: 'pick_pentagon', svgKind: 'pentagon' },
    hexagon: { label: 'Hình lục giác', voiceKey: 'name_hexagon', pickVoice: 'pick_hexagon', svgKind: 'hexagon' },
    sphere: { label: 'Khối cầu', voiceKey: 'name_sphere', pickVoice: 'pick_sphere', svgKind: 'sphere' },
    cube: { label: 'Khối lập phương', voiceKey: 'name_cube', pickVoice: 'pick_cube', svgKind: 'cube' },
    cylinder: { label: 'Khối trụ', voiceKey: 'name_cylinder', pickVoice: 'pick_cylinder', svgKind: 'cylinder' },
    cone: { label: 'Khối nón', voiceKey: 'name_cone', pickVoice: 'pick_cone', svgKind: 'cone' },
    box: { label: 'Khối hộp chữ nhật', voiceKey: 'name_box', pickVoice: 'pick_box', svgKind: 'box' },
    pyramid: { label: 'Khối chóp', voiceKey: 'name_pyramid', pickVoice: 'pick_pyramid', svgKind: 'pyramid' }
  };

  const OBJECT_META = {
    ball: { emoji: '⚽', label: 'Quả bóng', voiceKey: 'obj_ball' },
    wheel: { emoji: '🛞', label: 'Bánh xe', voiceKey: 'obj_wheel' },
    coin: { emoji: '🪙', label: 'Đồng xu', voiceKey: 'obj_coin' },
    orange: { emoji: '🍊', label: 'Quả cam', voiceKey: 'obj_orange' },
    pizza: { emoji: '🍕', label: 'Bánh pizza', voiceKey: 'obj_pizza' },
    sign: { emoji: '⚠️', label: 'Biển báo', voiceKey: 'obj_sign' },
    tv: { emoji: '📺', label: 'Chiếc TV', voiceKey: 'obj_tv' },
    door: { emoji: '🚪', label: 'Cánh cửa', voiceKey: 'obj_door' },
    window: { emoji: '🪟', label: 'Cửa sổ vuông', voiceKey: 'obj_window' },
    dice: { emoji: '🎲', label: 'Cục xúc xắc', voiceKey: 'obj_dice' },
    icecream: { emoji: '🍦', label: 'Kem ốc quế', voiceKey: 'obj_icecream' },
    partyhat: { emoji: '🎉', label: 'Mũ sinh nhật', voiceKey: 'obj_partyhat' },
    can: { emoji: '🥫', label: 'Lon nước', voiceKey: 'obj_can' },
    cup: { emoji: '🥤', label: 'Cốc tròn', voiceKey: 'obj_cup' },
    battery: { emoji: '🔋', label: 'Cục pin', voiceKey: 'obj_battery' },
    milkbox: { emoji: '🧃', label: 'Hộp sữa tươi', voiceKey: 'obj_milkbox' },
    book: { emoji: '📕', label: 'Quyển sách', voiceKey: 'obj_book' },
    brick: { emoji: '🧱', label: 'Viên gạch', voiceKey: 'obj_brick' },
    billiard: { emoji: '🎱', label: 'Quả bi da', voiceKey: 'obj_billiard' },
    tinfo: { emoji: '🥫', label: 'Lon đồ hộp', voiceKey: 'obj_tinfo' }
  };

  // Map option text label -> studio voice key
  const OPTION_VOICE_MAP = {
    'Hình tròn': 'name_circle',
    'Hình vuông': 'name_square',
    'Hình tam giác': 'name_triangle',
    'Hình chữ nhật': 'name_rect',
    'Hình ngũ giác': 'name_pentagon',
    'Hình lục giác': 'name_hexagon',
    'Hình ngôi sao': 'name_star',
    'Hình bầu dục': 'name_oval',
    'Nửa hình tròn': 'name_half_circle',
    'Hình vuông / Chữ nhật': 'name_sq_rect',
    'Khối cầu': 'name_sphere',
    'Khối cầu ⚽': 'name_sphere',
    'Khối lập phương': 'name_cube',
    'Khối lập phương 🎲': 'name_cube',
    'Khối lập phương 🧊': 'name_cube',
    'Khối trụ': 'name_cylinder',
    'Khối trụ 🥫': 'name_cylinder',
    'Khối nón': 'name_cone',
    'Khối hộp chữ nhật': 'name_box',
    'Khối hộp chữ nhật 📦': 'name_box',
    'Khối chóp': 'name_pyramid',
    'Khối chóp 🔺': 'name_pyramid',
    'Kim tự tháp 🔺': 'name_pyramid',
    'Khối lập phương + Khối chóp': 'name_house3d',
    'Khối cầu + Khối trụ': 'name_sph_cyl',
    'Khối trụ + Khối nón': 'name_rocket3d',
    '2 Khối cầu': 'name_2_sphere',
    'Khối trụ + Khối tròn': 'name_cyl_circle',
    '6 mặt': 'ans_6_mat',
    '4 mặt': 'ans_4_mat',
    '5 mặt': 'ans_5_mat',
    '8 mặt': 'ans_8_mat',
    '2 mặt tròn': 'ans_2_mat_tron',
    '1 mặt tròn': 'ans_1_mat_tron',
    '4 mặt tròn': 'ans_4_mat_tron',
    '6 mặt tròn': 'ans_6_mat_tron',
    '8 đỉnh': 'ans_8_dinh',
    '6 đỉnh': 'ans_6_dinh',
    '4 đỉnh': 'ans_4_dinh',
    '4 đỉnh nhọn': 'ans_4_dinh_nhon',
    '12 đỉnh': 'ans_12_dinh',
    '1 đỉnh nhọn': 'ans_1_dinh',
    '2 đỉnh nhọn': 'ans_2_dinh',
    '0 đỉnh nhọn': 'ans_0_dinh',
    '2 hình tam giác': 'ans_2_tg',
    '3 hình tam giác': 'ans_3_tg',
    '4 hình tròn': 'ans_4_tron',
    '1 hình tròn': 'ans_1_tron',
    'Quả cam 🍊': 'obj_orange',
    'Hộp sữa tươi 🧃': 'obj_milkbox',
    'Quyển sách 📕': 'obj_book',
    'Viên gạch 🧱': 'obj_brick',
    '🎲 Xúc xắc (Khối lập phương)': 'sh_dice_cube',
    '⚽ Quả bóng': 'obj_ball',
    '🍊 Quả cam': 'obj_orange',
    '🎱 Bi da': 'obj_billiard',
    '🍦 Kem ốc quế (Khối nón)': 'sh_icecream_cone',
    '🥫 Lon đồ hộp': 'obj_tinfo',
    '🥤 Cốc tròn': 'obj_cup',
    '🔋 Cục pin': 'obj_battery',
    '>': 'cmp_gt',
    '<': 'cmp_lt',
    '=': 'cmp_eq'
  };

  function getOptionVoiceKey(val) {
    const s = String(val);
    if (OPTION_VOICE_MAP[s]) return OPTION_VOICE_MAP[s];
    if (SHAPE_META[s]) return SHAPE_META[s].voiceKey;
    if (OBJECT_META[s]) return OBJECT_META[s].voiceKey;
    if (/^\d+$/.test(s) && VOICE_CLIPS[s]) return s;
    return null;
  }

  function buildShapePickQuestion(targetKey, poolKeys) {
    const t = SHAPE_META[targetKey];
    const distractors = shuffle(poolKeys.filter(k => k !== targetKey)).slice(0, CHOICE_COUNT - 1);
    const chosenKeys = shuffle([targetKey, ...distractors]);
    return {
      engine: 'shape_solid',
      shapeMode: 'pick_shape',
      shapeKey: targetKey,
      targetKey,
      targetLabel: t.label,
      prompt: `Bé ${getChildName()} hãy tìm và chọn ${t.label} nhé!`,
      promptVoiceKey: t.pickVoice,
      answer: t.label,
      answerVoiceKey: t.voiceKey,
      choices: chosenKeys.map(k => ({
        value: SHAPE_META[k].label,
        label: SHAPE_META[k].label,
        svgKind: SHAPE_META[k].svgKind,
        voiceKey: SHAPE_META[k].voiceKey
      })),
      speakChoicesSequentially: false,
      voiceKey: t.pickVoice
    };
  }

  function buildObjPickQuestion(targetObjKey, distractorKeys, promptText, promptVoiceKey, shapeLabel, shapeVoiceKey, shapeKey, isNegation = false) {
    const target = OBJECT_META[targetObjKey];
    const others = shuffle(distractorKeys.filter(k => k !== targetObjKey)).slice(0, CHOICE_COUNT - 1);
    const chosenKeys = shuffle([targetObjKey, ...others]);
    return {
      engine: 'shape_solid',
      shapeMode: 'pick_obj',
      shapeKey: shapeKey || null,
      isNegation,
      targetLabel: shapeLabel,
      prompt: promptText,
      promptVoiceKey,
      answer: target.label,
      answerVoiceKey: target.voiceKey,
      shapeConfirmVoice: shapeVoiceKey,
      choices: chosenKeys.map(k => ({
        value: OBJECT_META[k].label,
        label: OBJECT_META[k].label,
        emoji: OBJECT_META[k].emoji,
        voiceKey: OBJECT_META[k].voiceKey
      })),
      speakChoicesSequentially: false,
      voiceKey: promptVoiceKey
    };
  }

  function buildNameShapeQuestion(spec) {
    const opts = [spec.ans, ...shuffle(spec.opts.filter(x => x !== spec.ans)).slice(0, CHOICE_COUNT - 1)];
    const shuffled = shuffle(opts);
    return {
      engine: 'shape_solid',
      shapeMode: 'name_shape',
      shapeKey: spec.shapeKey || (SHAPE_META[spec.svgKind] ? spec.svgKind : null),
      svgKind: spec.svgKind || null,
      emoji: spec.emoji || null,
      isCountAttr: Boolean(spec.isCountAttr),
      initialAngleId: spec.initialAngleId || null,
      prompt: spec.q,
      promptVoiceKey: spec.promptVoiceKey,
      answer: spec.ans,
      answerVoiceKey: getOptionVoiceKey(spec.ans),
      choices: shuffled.map(val => ({
        value: val,
        label: val,
        voiceKey: getOptionVoiceKey(val)
      })),
      speakChoicesSequentially: true,
      voiceKey: spec.promptVoiceKey || 'sh_ask_2d'
    };
  }

  // =========================================================
  // PRESCHOOL VISUAL GUIDE: 2D SIMPLE MEMORY + 3D MULTI-ANGLE
  // =========================================================
  const SHAPE_GUIDE = {
    circle: {
      dim: '2d', name: 'Hình tròn', descVoice: 'desc_circle',
      shortDesc: 'Tròn xoe, KHÔNG có góc nhọn nào, lăn vòng vòng như bánh xe!',
      badge: '0 góc nhọn • Lăn tròn được',
      examples: ['⚽ Quả bóng', '🛞 Bánh xe', '🪙 Đồng xu', '☀️ Mặt trời'],
      annotatedSvg: () => `<svg viewBox="0 0 180 155" class="w-44 h-36 sm:w-52 sm:h-44 drop-shadow-md">
        <circle cx="90" cy="76" r="54" fill="#ffe4e6" stroke="#e11d48" stroke-width="6" stroke-dasharray="12 6"/>
        <circle cx="90" cy="76" r="40" fill="#fb7185" opacity="0.28"/>
        <path d="M 90 12 A 64 64 0 0 1 154 76" fill="none" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
        <polygon points="154,76 146,66 161,66" fill="#f59e0b"/>
        <text x="90" y="73" text-anchor="middle" font-size="16" font-weight="900" fill="#9f1239">Tròn xoe</text>
        <text x="90" y="94" text-anchor="middle" font-size="12" font-weight="900" fill="#be123c">0 góc nhọn</text>
        <text x="90" y="148" text-anchor="middle" font-size="12" font-weight="900" fill="#b45309">Đường cong tròn, không góc!</text>
      </svg>`
    },
    square: {
      dim: '2d', name: 'Hình vuông', descVoice: 'desc_square',
      shortDesc: 'Có 4 cạnh dài BẰNG NHAU và 4 góc vuông như chiếc khăn tay!',
      badge: '4 cạnh bằng nhau • 4 góc vuông',
      examples: ['🪟 Cửa sổ', '🎲 Mặt xúc xắc', '🧩 Ô cờ'],
      annotatedSvg: () => `<svg viewBox="0 0 180 165" class="w-44 h-40 sm:w-52 sm:h-44 drop-shadow-md">
        <rect x="38" y="28" width="104" height="104" rx="6" fill="#bae6fd" stroke="#0284c7" stroke-width="6"/>
        <line x1="84" y1="22" x2="84" y2="34" stroke="#e11d48" stroke-width="4"/><line x1="96" y1="22" x2="96" y2="34" stroke="#e11d48" stroke-width="4"/>
        <line x1="84" y1="126" x2="84" y2="138" stroke="#e11d48" stroke-width="4"/><line x1="96" y1="126" x2="96" y2="138" stroke="#e11d48" stroke-width="4"/>
        <line x1="32" y1="74" x2="44" y2="74" stroke="#e11d48" stroke-width="4"/><line x1="32" y1="86" x2="44" y2="86" stroke="#e11d48" stroke-width="4"/>
        <line x1="136" y1="74" x2="148" y2="74" stroke="#e11d48" stroke-width="4"/><line x1="136" y1="86" x2="148" y2="86" stroke="#e11d48" stroke-width="4"/>
        <circle cx="38" cy="28" r="7" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
        <circle cx="142" cy="28" r="7" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
        <circle cx="142" cy="132" r="7" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
        <circle cx="38" cy="132" r="7" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
        <text x="90" y="18" text-anchor="middle" font-size="12" font-weight="900" fill="#0369a1">Cạnh 1</text>
        <text x="163" y="84" text-anchor="middle" font-size="11" font-weight="900" fill="#0369a1">2</text>
        <text x="90" y="154" text-anchor="middle" font-size="12" font-weight="900" fill="#0369a1">Cạnh 3</text>
        <text x="18" y="84" text-anchor="middle" font-size="11" font-weight="900" fill="#0369a1">4</text>
        <text x="90" y="85" text-anchor="middle" font-size="14" font-weight="900" fill="#0c4a6e">Bằng nhau!</text>
      </svg>`
    },
    triangle: {
      dim: '2d', name: 'Hình tam giác', descVoice: 'desc_triangle',
      shortDesc: 'Có 3 cạnh và 3 góc nhọn giống mái nhà và miếng bánh pizza!',
      badge: '3 cạnh • 3 góc nhọn',
      examples: ['🍕 Bánh pizza', '⛺ Mái nhà', '⚠️ Biển báo'],
      annotatedSvg: () => `<svg viewBox="0 0 180 165" class="w-44 h-40 sm:w-52 sm:h-44 drop-shadow-md">
        <polygon points="90,22 152,130 28,130" fill="#fef08a" stroke="#d97706" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="90" cy="22" r="8" fill="#ef4444" stroke="#fff" stroke-width="2"/>
        <circle cx="152" cy="130" r="8" fill="#ef4444" stroke="#fff" stroke-width="2"/>
        <circle cx="28" cy="130" r="8" fill="#ef4444" stroke="#fff" stroke-width="2"/>
        <text x="45" y="76" text-anchor="middle" font-size="14" font-weight="900" fill="#92400e">1</text>
        <text x="135" y="76" text-anchor="middle" font-size="14" font-weight="900" fill="#92400e">2</text>
        <text x="90" y="150" text-anchor="middle" font-size="13" font-weight="900" fill="#92400e">Cạnh 3</text>
        <text x="90" y="96" text-anchor="middle" font-size="13" font-weight="900" fill="#b45309">3 góc nhọn!</text>
      </svg>`
    },
    rect: {
      dim: '2d', name: 'Hình chữ nhật', descVoice: 'desc_rect',
      shortDesc: 'Có 2 cạnh DÀI bằng nhau và 2 cạnh NGẮN bằng nhau giống cánh cửa!',
      badge: '2 cạnh dài • 2 cạnh ngắn',
      examples: ['🚪 Cánh cửa', '📺 Ti vi', '📱 Điện thoại'],
      annotatedSvg: () => `<svg viewBox="0 0 210 150" class="w-52 h-36 sm:w-60 sm:h-40 drop-shadow-md">
        <rect x="26" y="32" width="158" height="84" rx="5" fill="#d1fae5" stroke="none"/>
        <line x1="26" y1="32" x2="184" y2="32" stroke="#ea580c" stroke-width="7" stroke-linecap="round"/>
        <line x1="26" y1="116" x2="184" y2="116" stroke="#ea580c" stroke-width="7" stroke-linecap="round"/>
        <line x1="26" y1="32" x2="26" y2="116" stroke="#0284c7" stroke-width="7" stroke-linecap="round"/>
        <line x1="184" y1="32" x2="184" y2="116" stroke="#0284c7" stroke-width="7" stroke-linecap="round"/>
        <circle cx="26" cy="32" r="6.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
        <circle cx="184" cy="32" r="6.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
        <circle cx="184" cy="116" r="6.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
        <circle cx="26" cy="116" r="6.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
        <text x="105" y="20" text-anchor="middle" font-size="13" font-weight="900" fill="#c2410c">Cạnh DÀI</text>
        <text x="105" y="138" text-anchor="middle" font-size="13" font-weight="900" fill="#c2410c">Cạnh DÀI</text>
        <text x="105" y="79" text-anchor="middle" font-size="13" font-weight="900" fill="#065f46">2 Dài • 2 Ngắn</text>
        <text x="12" y="78" text-anchor="middle" font-size="10" font-weight="900" fill="#0369a1" transform="rotate(-90 12 78)">NGẮN</text>
        <text x="199" y="78" text-anchor="middle" font-size="10" font-weight="900" fill="#0369a1" transform="rotate(90 199 78)">NGẮN</text>
      </svg>`
    },
    pentagon: {
      dim: '2d', name: 'Hình ngũ giác', descVoice: 'desc_pentagon',
      shortDesc: 'Có đúng 5 cạnh và 5 góc giống ngôi nhà nhỏ có mái!',
      badge: '5 cạnh • 5 góc',
      examples: ['🏠 Ngôi nhà', '⚽ Ô bóng'],
      annotatedSvg: () => `<svg viewBox="0 0 180 165" class="w-44 h-40 drop-shadow-md">
        <polygon points="90,22 148,66 126,136 54,136 32,66" fill="#ede9fe" stroke="#7c3aed" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="90" cy="22" r="6.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
        <circle cx="148" cy="66" r="6.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
        <circle cx="126" cy="136" r="6.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
        <circle cx="54" cy="136" r="6.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
        <circle cx="32" cy="66" r="6.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
        <text x="90" y="92" text-anchor="middle" font-size="17" font-weight="900" fill="#5b21b6">5 cạnh!</text>
        <text x="126" y="38" font-size="12" font-weight="900" fill="#6d28d9">1</text>
        <text x="144" y="108" font-size="12" font-weight="900" fill="#6d28d9">2</text>
        <text x="86" y="155" font-size="12" font-weight="900" fill="#6d28d9">3</text>
        <text x="29" y="108" font-size="12" font-weight="900" fill="#6d28d9">4</text>
        <text x="48" y="38" font-size="12" font-weight="900" fill="#6d28d9">5</text>
      </svg>`
    },
    hexagon: {
      dim: '2d', name: 'Hình lục giác', descVoice: 'desc_hexagon',
      shortDesc: 'Có đúng 6 cạnh bằng nhau giống ô tổ ong của bạn ong!',
      badge: '6 cạnh • 6 góc',
      examples: ['🐝 Tổ ong', '🔩 Đai ốc'],
      annotatedSvg: () => `<svg viewBox="0 0 180 165" class="w-44 h-40 drop-shadow-md">
        <polygon points="90,20 144,50 144,114 90,144 36,114 36,50" fill="#ffedd5" stroke="#ea580c" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="90" cy="20" r="6" fill="#0ea5e9" stroke="#fff" stroke-width="2"/>
        <circle cx="144" cy="50" r="6" fill="#0ea5e9" stroke="#fff" stroke-width="2"/>
        <circle cx="144" cy="114" r="6" fill="#0ea5e9" stroke="#fff" stroke-width="2"/>
        <circle cx="90" cy="144" r="6" fill="#0ea5e9" stroke="#fff" stroke-width="2"/>
        <circle cx="36" cy="114" r="6" fill="#0ea5e9" stroke="#fff" stroke-width="2"/>
        <circle cx="36" cy="50" r="6" fill="#0ea5e9" stroke="#fff" stroke-width="2"/>
        <text x="90" y="88" text-anchor="middle" font-size="17" font-weight="900" fill="#c2410c">6 cạnh!</text>
      </svg>`
    },
    sphere: {
      dim: '3d', name: 'Khối cầu', descVoice: 'desc_sphere',
      shortDesc: 'Tròn vo mọi phía như quả bóng! Nhìn trước, trên hay nghiêng đều là hình tròn!',
      badge: 'Lăn mọi hướng • Mọi góc đều tròn',
      examples: ['⚽ Quả bóng', '🍊 Quả cam', '🌍 Địa cầu'],
      views: [
        { id: 'front', icon: '👀', label: 'Nhìn trước', sub: 'Hình tròn', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><defs><radialGradient id="sp1_${++svgUid}" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#fb7185"/><stop offset="100%" stop-color="#9f1239"/></radialGradient></defs><circle cx="40" cy="40" r="30" fill="url(#sp1_${svgUid})" stroke="#881337" stroke-width="2.5"/></svg>`,
          bigSvg: () => `<svg viewBox="0 0 160 155" class="w-40 h-40 drop-shadow-lg"><defs><radialGradient id="spb1_${++svgUid}" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#fef08a"/><stop offset="48%" stop-color="#fb7185"/><stop offset="100%" stop-color="#9f1239"/></radialGradient></defs><circle cx="80" cy="76" r="56" fill="url(#spb1_${svgUid})" stroke="#881337" stroke-width="3.5"/><text x="80" y="149" text-anchor="middle" font-size="13" font-weight="900" fill="#9f1239">Nhìn trước → Hình tròn!</text></svg>` },
        { id: 'top', icon: '⬆️', label: 'Nhìn trên', sub: 'Vẫn tròn', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><circle cx="40" cy="40" r="29" fill="#fda4af" stroke="#be123c" stroke-width="3"/><circle cx="40" cy="40" r="8" fill="#fef08a" opacity="0.8"/></svg>`,
          bigSvg: () => `<svg viewBox="0 0 160 155" class="w-40 h-40 drop-shadow-lg"><circle cx="80" cy="74" r="54" fill="#fda4af" stroke="#be123c" stroke-width="5"/><circle cx="80" cy="74" r="14" fill="#fef08a" opacity="0.85"/><text x="80" y="148" text-anchor="middle" font-size="13" font-weight="900" fill="#9f1239">Nhìn trên → Vẫn tròn!</text></svg>` },
        { id: 'iso', icon: '↗️', label: 'Góc nghiêng', sub: 'Lăn mọi phía', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><defs><radialGradient id="sp2_${++svgUid}" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#fb7185"/><stop offset="100%" stop-color="#9f1239"/></radialGradient></defs><circle cx="40" cy="40" r="29" fill="url(#sp2_${svgUid})" stroke="#881337" stroke-width="2.5"/><ellipse cx="40" cy="40" rx="29" ry="10" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="2" stroke-dasharray="4 3"/><ellipse cx="40" cy="40" rx="10" ry="29" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="2" stroke-dasharray="4 3"/></svg>`,
          bigSvg: () => `<svg viewBox="0 0 160 155" class="w-40 h-40 drop-shadow-lg"><defs><radialGradient id="spb2_${++svgUid}" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#fef08a"/><stop offset="48%" stop-color="#fb7185"/><stop offset="100%" stop-color="#9f1239"/></radialGradient></defs><circle cx="80" cy="74" r="54" fill="url(#spb2_${svgUid})" stroke="#881337" stroke-width="3.5"/><ellipse cx="80" cy="74" rx="54" ry="18" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="3" stroke-dasharray="6 4"/><ellipse cx="80" cy="74" rx="18" ry="54" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="3" stroke-dasharray="6 4"/><text x="80" y="148" text-anchor="middle" font-size="13" font-weight="900" fill="#9f1239">Tròn vo → Lăn mọi phía!</text></svg>` }
      ]
    },
    cube: {
      dim: '3d', name: 'Khối lập phương', descVoice: 'desc_cube',
      shortDesc: 'Có 6 mặt vuông bằng nhau giống cục xúc xắc! Đứng yên rất chắc chắn!',
      badge: '6 mặt vuông • 8 đỉnh nhọn',
      examples: ['🎲 Xúc xắc', '🧊 Đá lạnh', '🎁 Hộp quà'],
      css3d: { w: 88, h: 88, d: 88, colors: ['#fde047', '#fbbf24', '#f59e0b', '#fcd34d', '#fef08a', '#d97706'], labels: ['1', '2', '3', '4', '5', '6'] },
      views: [
        { id: 'front', icon: '👀', label: 'Nhìn trước', sub: 'Hình vuông', rot: 'rotateX(0deg) rotateY(0deg)', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><rect x="14" y="14" width="52" height="52" rx="4" fill="#fbbf24" stroke="#92400e" stroke-width="3.5"/><text x="40" y="47" text-anchor="middle" font-size="22" font-weight="900" fill="#78350f">1</text></svg>` },
        { id: 'top', icon: '⬆️', label: 'Nhìn trên', sub: 'Hình vuông', rot: 'rotateX(-90deg) rotateY(0deg)', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><rect x="14" y="14" width="52" height="52" rx="4" fill="#fef08a" stroke="#92400e" stroke-width="3.5"/><text x="40" y="47" text-anchor="middle" font-size="22" font-weight="900" fill="#78350f">5</text></svg>` },
        { id: 'iso', icon: '↗️', label: 'Góc 3D', sub: '6 mặt vuông', rot: 'rotateX(-26deg) rotateY(-36deg)', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><polygon points="18,28 40,14 66,28 44,42" fill="#fde047" stroke="#92400e" stroke-width="2.5"/><polygon points="44,42 66,28 66,58 44,72" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/><polygon points="18,28 44,42 44,72 18,58" fill="#fbbf24" stroke="#92400e" stroke-width="2.5"/></svg>` }
      ]
    },
    box: {
      dim: '3d', name: 'Khối hộp chữ nhật', descVoice: 'desc_box',
      shortDesc: 'Giống hộp sữa tươi và quyển sách! Có 6 mặt phẳng hình chữ nhật!',
      badge: '6 mặt phẳng • Dài hơn khối lập phương',
      examples: ['🧃 Hộp sữa', '📕 Quyển sách', '🧱 Viên gạch'],
      css3d: { w: 112, h: 72, d: 64, colors: ['#a78bfa', '#8b5cf6', '#c4b5fd', '#7c3aed', '#ddd6fe', '#6d28d9'], labels: ['1', '2', '3', '4', '5', '6'] },
      views: [
        { id: 'front', icon: '👀', label: 'Nhìn trước', sub: 'Chữ nhật', rot: 'rotateX(0deg) rotateY(0deg)', svg: () => `<svg viewBox="0 0 90 70" class="w-14 h-11"><rect x="8" y="14" width="74" height="42" rx="4" fill="#a78bfa" stroke="#5b21b6" stroke-width="3.5"/></svg>` },
        { id: 'top', icon: '⬆️', label: 'Nhìn trên', sub: 'Chữ nhật', rot: 'rotateX(-90deg) rotateY(0deg)', svg: () => `<svg viewBox="0 0 90 70" class="w-14 h-11"><rect x="8" y="16" width="74" height="38" rx="4" fill="#ddd6fe" stroke="#5b21b6" stroke-width="3.5"/></svg>` },
        { id: 'iso', icon: '↗️', label: 'Góc 3D', sub: 'Hộp chữ nhật', rot: 'rotateX(-24deg) rotateY(-34deg)', svg: () => `<svg viewBox="0 0 90 72" class="w-14 h-11"><polygon points="10,28 30,14 80,14 60,28" fill="#ddd6fe" stroke="#5b21b6" stroke-width="2.5"/><polygon points="60,28 80,14 80,48 60,62" fill="#7c3aed" stroke="#5b21b6" stroke-width="2.5"/><rect x="10" y="28" width="50" height="34" fill="#a78bfa" stroke="#5b21b6" stroke-width="2.5"/></svg>` }
      ]
    },
    cylinder: {
      dim: '3d', name: 'Khối trụ', descVoice: 'desc_cylinder',
      shortDesc: 'Giống lon sữa! Nhìn trên thấy hình tròn, đặt đứng yên, đặt nằm thì lăn!',
      badge: '2 mặt tròn • Đứng yên / Nằm lăn',
      examples: ['🥫 Lon sữa', '🥤 Cốc tròn', '🔋 Cục pin'],
      views: [
        { id: 'front', icon: '👀', label: 'Nhìn trước', sub: 'Như lon sữa', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><rect x="20" y="16" width="40" height="50" rx="4" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/></svg>`,
          bigSvg: () => `<svg viewBox="0 0 160 155" class="w-40 h-40 drop-shadow-lg"><rect x="42" y="24" width="76" height="106" rx="4" fill="#38bdf8" stroke="#0369a1" stroke-width="4"/><line x1="42" y1="24" x2="118" y2="24" stroke="#bae6fd" stroke-width="6"/><text x="80" y="82" text-anchor="middle" font-size="15" font-weight="900" fill="#0c4a6e">Nhìn trước</text></svg>` },
        { id: 'top', icon: '⬆️', label: 'Nhìn trên', sub: 'Hình tròn!', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><circle cx="40" cy="40" r="26" fill="#bae6fd" stroke="#0369a1" stroke-width="3.5"/></svg>`,
          bigSvg: () => `<svg viewBox="0 0 160 155" class="w-40 h-40 drop-shadow-lg"><circle cx="80" cy="78" r="54" fill="#bae6fd" stroke="#0369a1" stroke-width="5"/><circle cx="80" cy="78" r="38" fill="#38bdf8" opacity="0.3"/><text x="80" y="75" text-anchor="middle" font-size="16" font-weight="900" fill="#0c4a6e">Nhìn trên</text><text x="80" y="96" text-anchor="middle" font-size="14" font-weight="900" fill="#0369a1">Hình tròn!</text></svg>` },
        { id: 'side', icon: '↔️', label: 'Đặt nằm', sub: 'Lăn được!', svg: () => `<svg viewBox="0 0 90 70" class="w-14 h-11"><path d="M16,18 L66,18 A12,18 0 0,1 66,54 L16,54 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/><ellipse cx="16" cy="36" rx="11" ry="18" fill="#bae6fd" stroke="#0369a1" stroke-width="3"/></svg>`,
          bigSvg: () => `<svg viewBox="0 0 190 140" class="w-48 h-36 drop-shadow-lg"><path d="M38,32 L138,32 A22,38 0 0,1 138,108 L38,108 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="4"/><ellipse cx="38" cy="70" rx="22" ry="38" fill="#bae6fd" stroke="#0369a1" stroke-width="4"/><text x="95" y="130" text-anchor="middle" font-size="14" font-weight="900" fill="#0369a1">Đặt nằm → Lăn được! ➡️</text></svg>` },
        { id: 'iso', icon: '↗️', label: 'Góc 3D', sub: '2 mặt tròn', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><path d="M20,24 L20,60 A20,8 0 0,0 60,60 L60,24 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5"/><ellipse cx="40" cy="24" rx="20" ry="8" fill="#bae6fd" stroke="#0369a1" stroke-width="2.5"/></svg>`,
          bigSvg: () => renderSolidSvg('cylinder').replace('w-36 h-36', 'w-40 h-40') }
      ]
    },
    cone: {
      dim: '3d', name: 'Khối nón', descVoice: 'desc_cone',
      shortDesc: 'Giống mũ sinh nhật và kem ốc quế! Trên có 1 đỉnh nhọn, dưới có mặt tròn!',
      badge: '1 đỉnh nhọn • Đáy hình tròn',
      examples: ['🍦 Kem ốc quế', '🎉 Mũ sinh nhật', '⛺ Lều'],
      views: [
        { id: 'front', icon: '👀', label: 'Nhìn trước', sub: 'Tam giác nhọn', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><polygon points="40,12 68,66 12,66" fill="#34d399" stroke="#047857" stroke-width="3"/><circle cx="40" cy="12" r="5" fill="#ef4444"/></svg>`,
          bigSvg: () => `<svg viewBox="0 0 160 155" class="w-40 h-40 drop-shadow-lg"><polygon points="80,18 136,132 24,132" fill="#34d399" stroke="#047857" stroke-width="4" stroke-linejoin="round"/><circle cx="80" cy="18" r="8" fill="#ef4444" stroke="#fff" stroke-width="2"/><text x="80" y="96" text-anchor="middle" font-size="14" font-weight="900" fill="#064e3b">1 đỉnh nhọn</text></svg>` },
        { id: 'top', icon: '⬆️', label: 'Nhìn trên', sub: 'Đỉnh + Tròn', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><circle cx="40" cy="40" r="26" fill="#6ee7b7" stroke="#047857" stroke-width="3"/><circle cx="40" cy="40" r="6" fill="#ef4444"/></svg>`,
          bigSvg: () => `<svg viewBox="0 0 160 155" class="w-40 h-40 drop-shadow-lg"><circle cx="80" cy="76" r="54" fill="#6ee7b7" stroke="#047857" stroke-width="5"/><circle cx="80" cy="76" r="9" fill="#ef4444" stroke="#fff" stroke-width="2"/><text x="80" y="148" text-anchor="middle" font-size="11.5" font-weight="900" fill="#065f46">Đáy tròn + chấm đỉnh giữa!</text></svg>` },
        { id: 'iso', icon: '↗️', label: 'Góc 3D', sub: 'Đáy hình tròn', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><path d="M40,12 L16,60 A24,8 0 0,0 64,60 Z" fill="#34d399" stroke="#047857" stroke-width="2.5"/><ellipse cx="40" cy="60" rx="24" ry="8" fill="#6ee7b7" stroke="#047857" stroke-width="2"/></svg>`,
          bigSvg: () => renderSolidSvg('cone').replace('w-36 h-36', 'w-40 h-40') }
      ]
    },
    pyramid: {
      dim: '3d', name: 'Khối chóp', descVoice: 'desc_pyramid',
      shortDesc: 'Giống kim tự tháp! Các mặt bên hình tam giác chụm lên 1 đỉnh nhọn!',
      badge: '1 đỉnh nhọn • Mặt bên tam giác',
      examples: ['⛺ Lều chóp', '🔺 Kim tự tháp'],
      views: [
        { id: 'front', icon: '👀', label: 'Nhìn trước', sub: 'Tam giác', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><polygon points="40,12 68,66 12,66" fill="#fb923c" stroke="#9a3412" stroke-width="3"/></svg>`,
          bigSvg: () => `<svg viewBox="0 0 160 155" class="w-40 h-40 drop-shadow-lg"><polygon points="80,18 136,132 24,132" fill="#fb923c" stroke="#9a3412" stroke-width="4"/><circle cx="80" cy="18" r="8" fill="#ef4444" stroke="#fff" stroke-width="2"/><text x="80" y="96" text-anchor="middle" font-size="14" font-weight="900" fill="#7c2d12">Mặt bên tam giác</text></svg>` },
        { id: 'top', icon: '⬆️', label: 'Nhìn trên', sub: 'Đỉnh vuông', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><rect x="14" y="14" width="52" height="52" fill="#fed7aa" stroke="#9a3412" stroke-width="3"/><line x1="14" y1="14" x2="66" y2="66" stroke="#9a3412" stroke-width="2"/><line x1="66" y1="14" x2="14" y2="66" stroke="#9a3412" stroke-width="2"/><circle cx="40" cy="40" r="6" fill="#ef4444"/></svg>`,
          bigSvg: () => `<svg viewBox="0 0 160 155" class="w-40 h-40 drop-shadow-lg"><rect x="30" y="24" width="100" height="100" fill="#fed7aa" stroke="#9a3412" stroke-width="4"/><line x1="30" y1="24" x2="130" y2="124" stroke="#9a3412" stroke-width="3"/><line x1="130" y1="24" x2="30" y2="124" stroke="#9a3412" stroke-width="3"/><circle cx="80" cy="74" r="9" fill="#ef4444" stroke="#fff" stroke-width="2"/><text x="80" y="146" text-anchor="middle" font-size="13" font-weight="900" fill="#7c2d12">4 cạnh chụm vào 1 đỉnh!</text></svg>` },
        { id: 'iso', icon: '↗️', label: 'Góc 3D', sub: 'Kim tự tháp', svg: () => `<svg viewBox="0 0 80 80" class="w-12 h-12"><polygon points="40,12 14,60 48,70" fill="#fb923c" stroke="#9a3412" stroke-width="2.5"/><polygon points="40,12 48,70 68,54" fill="#ea580c" stroke="#9a3412" stroke-width="2.5"/></svg>`,
          bigSvg: () => renderSolidSvg('pyramid').replace('w-36 h-36', 'w-40 h-40') }
      ]
    }
  };

  function buildCss3dBoxHtml(cfg3d) {
    const { w, h, d, colors, labels } = cfg3d;
    const hw = w / 2, hh = h / 2, hd = d / 2;
    const face = (bg, lbl, tw, th, tr) =>
      `<div class="solid-3d-face" style="width:${tw}px;height:${th}px;margin-left:${-tw / 2}px;margin-top:${-th / 2}px;background:${bg};transform:${tr}">${lbl}</div>`;
    return `<div class="scene-3d-viewport" title="Chạm kéo để xoay khối 3D">
      <div class="solid-3d-rotator auto-spin" style="width:${w}px;height:${h}px">
        ${face(colors[0], labels[0], w, h, `translateZ(${hd}px)`)}
        ${face(colors[1], labels[1], w, h, `rotateY(180deg) translateZ(${hd}px)`)}
        ${face(colors[2], labels[2], d, h, `rotateY(90deg) translateZ(${hw}px)`)}
        ${face(colors[3], labels[3], d, h, `rotateY(-90deg) translateZ(${hw}px)`)}
        ${face(colors[4], labels[4], w, d, `rotateX(90deg) translateZ(${hh}px)`)}
        ${face(colors[5], labels[5], w, d, `rotateX(-90deg) translateZ(${hh}px)`)}
      </div>
    </div>`;
  }

  function renderShapeShowcase(container, shapeKey, onInteractReplay, initialAngleId = null) {
    const guide = SHAPE_GUIDE[shapeKey];
    if (!guide) return false;

    const card = document.createElement('div');
    card.className = 'showcase-card-3d rounded-3xl p-4 sm:p-5 w-full max-w-xl flex flex-col items-center gap-3 animate-pop text-center';

    if (guide.dim === '2d') {
      card.innerHTML = `
        <div class="inline-flex flex-wrap items-center justify-center gap-2">
          <span class="px-3.5 py-1 rounded-full bg-emerald-500 text-white font-black text-sm shadow">✅ ${guide.name}</span>
          <span class="px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-black text-xs">${guide.badge}</span>
        </div>
        <div class="shape-float-gentle my-0.5">${guide.annotatedSvg()}</div>
        <p class="text-base sm:text-lg font-black text-sky-950 bg-white/90 rounded-2xl px-4 py-2.5 border-2 border-sky-200 leading-snug max-w-md">
          💡 ${guide.shortDesc}
        </p>
        <div class="flex flex-wrap items-center justify-center gap-2">
          ${guide.examples.map(ex => `<span class="px-3 py-1 rounded-full bg-white border-2 border-amber-200 font-extrabold text-xs sm:text-sm text-amber-900 shadow-sm">${ex}</span>`).join('')}
        </div>
        <button id="btnShowcaseSpeak" type="button"
          class="toy-btn px-5 py-2 rounded-2xl bg-sky-500 hover:bg-sky-400 border-b-4 border-sky-700 text-white font-black text-sm flex items-center gap-1.5 shadow">
          <span>🔊</span><span>Nghe lại lời ghi nhớ</span>
        </button>
      `;
    } else {
      // 3D Multi-Angle Interactive Showcase!
      const isCss3d = Boolean(guide.css3d);
      const isSphere = shapeKey === 'sphere';
      const defaultIdx = initialAngleId
        ? Math.max(0, guide.views.findIndex(v => v.id === initialAngleId))
        : (guide.views.length - 1);
      const defaultView = guide.views[defaultIdx];
      const initialStage = isCss3d
        ? buildCss3dBoxHtml(guide.css3d)
        : isSphere
          ? `<div id="solidAngleBig" class="flex items-center justify-center min-h-[156px] shape-float-gentle">${(initialAngleId && defaultView.bigSvg) ? defaultView.bigSvg() : renderSolidSvg('sphere').replace('w-36 h-36', 'w-40 h-40')}</div>`
          : `<div id="solidAngleBig" class="flex items-center justify-center min-h-[156px]">${defaultView.bigSvg()}</div>`;

      card.innerHTML = `
        <div class="inline-flex flex-wrap items-center justify-center gap-2">
          <span class="px-3.5 py-1 rounded-full bg-emerald-500 text-white font-black text-sm shadow">✅ ${guide.name} (3D)</span>
          <span class="px-3 py-1 rounded-full bg-violet-100 border border-violet-300 text-violet-900 font-black text-xs">${guide.badge}</span>
        </div>
        <div class="w-full flex flex-col items-center gap-2">
          <div id="solidStageWrap" class="w-full flex items-center justify-center min-h-[164px] py-1">${initialStage}</div>
          <div class="flex flex-wrap items-center justify-center gap-2">
            ${isCss3d ? `<button id="btnSpin3d" type="button" class="toy-btn px-3 py-1.5 rounded-xl bg-amber-400 border-b-4 border-amber-600 text-amber-950 font-black text-xs shadow">🔄 Tự xoay 3D</button>` : ''}
            <span class="text-[11px] font-extrabold text-slate-600">${isCss3d ? 'Kéo bằng tay hoặc bấm chọn góc nhìn bên dưới!' : 'Bấm từng góc nhìn bên dưới để khám phá nhé!'}</span>
          </div>
          <div class="grid grid-cols-${guide.views.length} gap-2 w-full max-w-md pt-0.5">
            ${guide.views.map((v, vi) => `
              <button type="button" data-angle-idx="${vi}" class="angle-mini-card ${vi === defaultIdx ? 'active' : ''}">
                ${v.svg()}
                <span class="text-[11px] font-black text-sky-900 leading-tight">${v.icon} ${v.label}</span>
                <span class="text-[10px] font-extrabold text-amber-700 leading-tight">${v.sub}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <p class="text-sm sm:text-base font-black text-sky-950 bg-white/90 rounded-2xl px-4 py-2 border-2 border-sky-200 leading-snug max-w-md">
          💡 ${guide.shortDesc}
        </p>
        <div class="flex flex-wrap items-center justify-center gap-2">
          ${guide.examples.map(ex => `<span class="px-3 py-1 rounded-full bg-white border-2 border-amber-200 font-extrabold text-xs sm:text-sm text-amber-900 shadow-sm">${ex}</span>`).join('')}
        </div>
        <button id="btnShowcaseSpeak" type="button"
          class="toy-btn px-5 py-2 rounded-2xl bg-sky-500 hover:bg-sky-400 border-b-4 border-sky-700 text-white font-black text-sm flex items-center gap-1.5 shadow">
          <span>🔊</span><span>Nghe lại mô tả</span>
        </button>
      `;

      // Wire interactive 3D drag-to-rotate for CSS 3D cube/box
      if (isCss3d) {
        const vp = card.querySelector('.scene-3d-viewport');
        const rotEl = card.querySelector('.solid-3d-rotator');
        const btnSpin = card.querySelector('#btnSpin3d');
        if (initialAngleId && defaultView.rot) {
          rotEl.classList.remove('auto-spin');
          rotEl.style.transform = defaultView.rot;
        }
        let rx = -24, ry = -35, dragging = false, sx = 0, sy = 0;

        const stopSpin = () => rotEl.classList.remove('auto-spin');
        if (btnSpin) {
          btnSpin.addEventListener('click', (e) => {
            e.stopPropagation();
            rotEl.classList.add('auto-spin');
            if (onInteractReplay) onInteractReplay(false);
          });
        }
        vp.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          dragging = true; sx = e.clientX; sy = e.clientY;
          stopSpin();
          vp.setPointerCapture && vp.setPointerCapture(e.pointerId);
          if (onInteractReplay) onInteractReplay(false);
        });
        vp.addEventListener('pointermove', (e) => {
          if (!dragging) return;
          const dx = e.clientX - sx, dy = e.clientY - sy;
          sx = e.clientX; sy = e.clientY;
          ry += dx * 0.9; rx -= dy * 0.9;
          rotEl.style.transition = 'none';
          rotEl.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
        });
        const endDrag = () => { dragging = false; rotEl.style.transition = 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)'; };
        vp.addEventListener('pointerup', endDrag);
        vp.addEventListener('pointercancel', endDrag);

        card.querySelectorAll('[data-angle-idx]').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const v = guide.views[Number(btn.dataset.angleIdx)];
            stopSpin();
            rotEl.style.transition = 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)';
            rotEl.style.transform = v.rot;
            card.querySelectorAll('[data-angle-idx]').forEach(x => x.classList.remove('active'));
            btn.classList.add('active');
            if (onInteractReplay) onInteractReplay(false);
          });
        });
      } else {
        // Wire angle switcher for sphere / cylinder / cone / pyramid
        const bigEl = card.querySelector('#solidAngleBig');
        card.querySelectorAll('[data-angle-idx]').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const v = guide.views[Number(btn.dataset.angleIdx)];
            if (bigEl && v.bigSvg) {
              bigEl.innerHTML = v.bigSvg();
              bigEl.classList.remove('animate-pop');
              void bigEl.offsetWidth;
              bigEl.classList.add('animate-pop');
            }
            card.querySelectorAll('[data-angle-idx]').forEach(x => x.classList.remove('active'));
            btn.classList.add('active');
            if (onInteractReplay) onInteractReplay(false);
          });
        });
      }
    }

    const spkBtn = card.querySelector('#btnShowcaseSpeak');
    if (spkBtn) {
      spkBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (onInteractReplay) onInteractReplay(true);
      });
    }

    container.innerHTML = '';
    container.appendChild(card);
    return true;
  }

  // =========================================================
  // QUESTION FACTORY — 14 PROGRESSIVE ENGINES (LEVEL > DAY 01)
  // =========================================================
  function makeQuestion(spec, idx) {
    const engine = spec.engine;
    const mode = spec.mode || 'default';
    const minV = spec.minV ?? 1;
    const maxV = spec.maxV ?? 20;

    // 14. SHAPE, REAL-WORLD OBJECT & 3D SOLID RECOGNITION (TIERS 1..6)
    // ALWAYS READS THE SHAPE NAME ALOUD SO PRE-READERS CAN PLAY INDEPENDENTLY!
    if (engine === 'shape_solid') {
      const tier = spec.tier || Math.min(6, Math.max(1, CFG.phase || 1));
      const p2d = ['circle', 'square', 'triangle', 'rect'];
      const p3d = ['sphere', 'cube', 'cylinder', 'cone', 'box'];
      const banks = {
        1: [
          () => buildShapePickQuestion('circle', p2d),
          () => buildShapePickQuestion('square', p2d),
          () => buildShapePickQuestion('triangle', p2d),
          () => buildShapePickQuestion('rect', p2d),
          () => buildObjPickQuestion('ball', ['pizza', 'door', 'window'], 'Trong các đồ vật sau, vật nào có dạng giống Hình tròn?', 'obj_q_circle', 'Hình tròn', 'name_circle', 'circle'),
          () => buildObjPickQuestion('pizza', ['ball', 'door', 'window'], 'Trong các đồ vật sau, vật nào có dạng giống Hình tam giác?', 'obj_q_triangle', 'Hình tam giác', 'name_triangle', 'triangle'),
          () => buildObjPickQuestion('door', ['ball', 'pizza', 'dice'], 'Trong các đồ vật sau, vật nào có dạng giống Hình chữ nhật?', 'obj_q_rect', 'Hình chữ nhật', 'name_rect', 'rect'),
          () => buildNameShapeQuestion({ svgKind: 'circle', q: 'Nhìn hình trên màn hình: Đây là hình gì?', promptVoiceKey: 'sh_ask_2d', ans: 'Hình tròn', opts: ['Hình tròn', 'Hình vuông', 'Hình tam giác', 'Hình chữ nhật'] }),
          () => buildNameShapeQuestion({ svgKind: 'square', q: 'Hình có 4 cạnh dài bằng nhau này gọi là hình gì?', promptVoiceKey: 'sh_ask_sq_desc', ans: 'Hình vuông', opts: ['Hình vuông', 'Hình tròn', 'Hình tam giác', 'Hình chữ nhật'] }),
          () => buildNameShapeQuestion({ svgKind: 'triangle', q: 'Hình có 3 cạnh và 3 góc nhọn này là hình gì?', promptVoiceKey: 'sh_ask_tri_desc', ans: 'Hình tam giác', opts: ['Hình tam giác', 'Hình vuông', 'Hình tròn', 'Hình chữ nhật'] }),
          () => buildNameShapeQuestion({ svgKind: 'rect', q: 'Hình có 2 cạnh dài và 2 cạnh ngắn này là hình gì?', promptVoiceKey: 'sh_ask_rect_desc', ans: 'Hình chữ nhật', opts: ['Hình chữ nhật', 'Hình tròn', 'Hình tam giác', 'Hình vuông'] })
        ],
        2: [
          () => buildShapePickQuestion('sphere', p3d),
          () => buildShapePickQuestion('cube', p3d),
          () => buildShapePickQuestion('cylinder', p3d),
          () => buildShapePickQuestion('cone', p3d),
          () => buildShapePickQuestion('box', p3d),
          () => buildObjPickQuestion('dice', ['ball', 'icecream', 'can'], 'Trong các đồ vật sau, vật nào có dạng Khối lập phương?', 'obj_q_cube', 'Khối lập phương', 'name_cube', 'cube'),
          () => buildObjPickQuestion('icecream', ['dice', 'ball', 'milkbox'], 'Trong các đồ vật sau, vật nào có dạng Khối nón?', 'obj_q_cone', 'Khối nón', 'name_cone', 'cone'),
          () => buildObjPickQuestion('can', ['ball', 'dice', 'icecream'], 'Trong các đồ vật sau, vật nào có dạng Khối trụ?', 'obj_q_cylinder', 'Khối trụ', 'name_cylinder', 'cylinder'),
          () => buildNameShapeQuestion({ svgKind: 'sphere', q: 'Nhìn khối 3D trên màn hình: Đây là khối gì?', promptVoiceKey: 'sh_ask_3d', ans: 'Khối cầu', opts: ['Khối cầu', 'Khối lập phương', 'Khối trụ', 'Khối nón'] }),
          () => buildNameShapeQuestion({ svgKind: 'cube', q: 'Nhìn khối 3D trên màn hình: Đây là khối gì?', promptVoiceKey: 'sh_ask_3d', ans: 'Khối lập phương', opts: ['Khối lập phương', 'Khối cầu', 'Khối trụ', 'Khối nón'] })
        ],
        3: [
          () => buildShapePickQuestion('pentagon', ['pentagon', 'hexagon', 'square', 'triangle']),
          () => buildShapePickQuestion('hexagon', ['hexagon', 'pentagon', 'rect', 'triangle']),
          () => buildNameShapeQuestion({ svgKind: 'pentagon', q: 'Hình phẳng có 5 cạnh này gọi là hình gì?', promptVoiceKey: 'sh_ask_pent_desc', ans: 'Hình ngũ giác', opts: ['Hình ngũ giác', 'Hình lục giác', 'Hình vuông', 'Hình tam giác'] }),
          () => buildNameShapeQuestion({ svgKind: 'hexagon', q: 'Hình tổ ong có 6 cạnh bằng nhau gọi là hình gì?', promptVoiceKey: 'sh_ask_hex_desc', ans: 'Hình lục giác', opts: ['Hình lục giác', 'Hình ngũ giác', 'Hình chữ nhật', 'Hình tam giác'] }),
          () => buildNameShapeQuestion({ emoji: '⚽  🎲  📦  🔺', q: 'Trong các khối sau, khối nào có thể LĂN TRÒN theo mọi hướng?', promptVoiceKey: 'sh_ask_roll_all', shapeKey: 'sphere', ans: 'Khối cầu ⚽', opts: ['Khối cầu ⚽', 'Khối lập phương 🎲', 'Khối hộp chữ nhật 📦', 'Khối chóp 🔺'] }),
          () => buildNameShapeQuestion({ emoji: '🥫  🎲  📦  🔺', q: 'Khối nào đặt đứng thì đứng yên, đặt nằm ngang thì lăn được?', promptVoiceKey: 'sh_ask_roll_cyl', shapeKey: 'cylinder', initialAngleId: 'side', ans: 'Khối trụ 🥫', opts: ['Khối trụ 🥫', 'Khối lập phương 🎲', 'Khối hộp chữ nhật 📦', 'Khối chóp 🔺'] }),
          () => buildNameShapeQuestion({ svgKind: 'cone', q: 'Mặt đáy tròn ở phía dưới của Khối nón là hình phẳng gì?', promptVoiceKey: 'sh_ask_cone_base', shapeKey: 'cone', initialAngleId: 'top', ans: 'Hình tròn', opts: ['Hình tròn', 'Hình vuông', 'Hình tam giác', 'Hình chữ nhật'] }),
          () => buildNameShapeQuestion({ svgKind: 'cube', q: 'Mỗi mặt phẳng của Khối lập phương là hình gì?', promptVoiceKey: 'sh_ask_cube_face', shapeKey: 'cube', initialAngleId: 'front', ans: 'Hình vuông', opts: ['Hình vuông', 'Hình tròn', 'Hình tam giác', 'Hình lục giác'] })
        ],
        4: [
          () => buildShapePickQuestion('pyramid', ['pyramid', 'cylinder', 'sphere', 'box']),
          () => buildNameShapeQuestion({ svgKind: 'pyramid', q: 'Khối giống Kim tự tháp này gọi là khối gì?', promptVoiceKey: 'sh_ask_pyramid', ans: 'Khối chóp', opts: ['Khối chóp', 'Khối trụ', 'Khối cầu', 'Khối hộp chữ nhật'] }),
          () => buildNameShapeQuestion({ svgKind: 'cube', q: 'Một Khối lập phương có tất cả mấy mặt hình vuông?', promptVoiceKey: 'sh_ask_cube_faces_cnt', isCountAttr: true, ans: '6 mặt', opts: ['6 mặt', '4 mặt', '5 mặt', '8 mặt'] }),
          () => buildNameShapeQuestion({ svgKind: 'cylinder', q: 'Một Khối trụ (như lon sữa) có mấy mặt phẳng hình tròn?', promptVoiceKey: 'sh_ask_cyl_faces_cnt', isCountAttr: true, ans: '2 mặt tròn', opts: ['2 mặt tròn', '1 mặt tròn', '4 mặt tròn', '6 mặt tròn'] }),
          () => buildObjPickQuestion('orange', ['milkbox', 'book', 'brick'], 'Vật nào sau đây KHÔNG phải Khối hộp chữ nhật?', 'obj_q_not_box', 'Quả cam', 'obj_orange', 'box', true)
        ],
        5: [
          () => buildShapePickQuestion('cube', p3d),
          () => buildNameShapeQuestion({ svgKind: 'house3d', q: 'Ngôi nhà đồ chơi được ghép từ 2 hình khối nào?', promptVoiceKey: 'sh_ask_house', ans: 'Khối lập phương + Khối chóp', opts: ['Khối lập phương + Khối chóp', 'Khối cầu + Khối trụ', '2 Khối cầu', 'Khối trụ + Khối tròn'] }),
          () => buildNameShapeQuestion({ svgKind: 'rocket3d', q: 'Chiếc tên lửa đồ chơi được ghép từ Khối trụ và khối nào ở đỉnh?', promptVoiceKey: 'sh_ask_rocket', shapeKey: 'cone', ans: 'Khối nón', opts: ['Khối nón', 'Khối cầu', 'Khối lập phương', 'Khối hộp chữ nhật'] }),
          () => buildNameShapeQuestion({ svgKind: 'cube', q: 'Khối lập phương có bao nhiêu ĐỈNH nhọn ở các góc?', promptVoiceKey: 'sh_ask_cube_verts', isCountAttr: true, ans: '8 đỉnh', opts: ['8 đỉnh', '6 đỉnh', '4 đỉnh', '12 đỉnh'] }),
          () => buildNameShapeQuestion({ svgKind: 'cone', q: 'Khối nón có mấy đỉnh nhọn ở phía trên cùng?', promptVoiceKey: 'sh_ask_cone_verts', isCountAttr: true, ans: '1 đỉnh nhọn', opts: ['1 đỉnh nhọn', '2 đỉnh nhọn', '4 đỉnh nhọn', '0 đỉnh nhọn'] })
        ],
        6: [
          () => buildShapePickQuestion('cylinder', p3d),
          () => buildNameShapeQuestion({ svgKind: 'cylinder', q: 'Nếu nhìn thẳng TỪ TRÊN XUỐNG một Khối trụ đang đứng, ta thấy hình gì?', promptVoiceKey: 'sh_ask_top_cyl', shapeKey: 'cylinder', initialAngleId: 'top', ans: 'Hình tròn', opts: ['Hình tròn', 'Hình vuông', 'Hình tam giác', 'Hình chữ nhật'] }),
          () => buildNameShapeQuestion({ svgKind: 'cube', q: 'Nếu nhìn thẳng TỪ TRÊN XUỐNG một Khối lập phương, ta thấy hình gì?', promptVoiceKey: 'sh_ask_top_cube', shapeKey: 'cube', initialAngleId: 'top', ans: 'Hình vuông', opts: ['Hình vuông', 'Hình tròn', 'Hình tam giác', 'Hình lục giác'] }),
          () => buildNameShapeQuestion({ emoji: '⚽  🍊  🎱  🎲', q: 'Tìm vật KHÁC LOẠI về hình khối trong các vật sau:', promptVoiceKey: 'sh_ask_odd_cube', shapeKey: 'cube', ans: '🎲 Xúc xắc (Khối lập phương)', opts: ['🎲 Xúc xắc (Khối lập phương)', '⚽ Quả bóng', '🍊 Quả cam', '🎱 Bi da'] }),
          () => buildNameShapeQuestion({ emoji: '🥫  🥤  🔋  🍦', q: 'Tìm vật KHÁC LOẠI về hình khối trong các vật sau:', promptVoiceKey: 'sh_ask_odd_cone', shapeKey: 'cone', ans: '🍦 Kem ốc quế (Khối nón)', opts: ['🍦 Kem ốc quế (Khối nón)', '🥫 Lon đồ hộp', '🥤 Cốc tròn', '🔋 Cục pin'] })
        ]
      };
      const pool = banks[tier] || banks[1];
      return pool[(idx + CFG.day) % pool.length]();
    }

    // 1. TENFRAME & MAKE-A-TEN / BREAK-A-TEN
    if (engine === 'tenframe_bond') {
      if (mode === 'bond10') {
        const a = randInt(1, 9), ans = 10 - a;
        return {
          engine, mode, a, ans, answer: ans,
          choices: numChoices(ans, 1, 9),
          prompt: `Khung 10 đang có ${a} quả táo. Cần thêm mấy quả nữa để tròn đúng 10 quả?`,
          voiceKey: 'bond10_q'
        };
      }
      if (mode === 'make10_add') {
        const a = randInt(6, 9);
        const minB = Math.max(11 - a, 2);
        const maxB = Math.max(minB, Math.min(9, maxV - a));
        const b = randInt(minB, maxB);
        const ans = a + b;
        return {
          engine, mode, a, b, answer: ans,
          choices: numChoices(ans, 11, Math.max(maxV, ans + 2)),
          prompt: `Gộp qua mốc 10: ${a} quả táo thêm ${b} quả cam thành tất cả bao nhiêu quả?`,
          voiceKey: 'combine_story'
        };
      }
      if (mode === 'break10_sub') {
        const total = randInt(Math.max(11, minV), Math.min(18, maxV));
        const sub = randInt(Math.max(1, total - 9), Math.min(9, total - 3));
        const ans = total - sub;
        return {
          engine, mode, total, sub, answer: ans,
          choices: numChoices(ans, 2, 12),
          prompt: `Tách qua mốc 10: Có ${total} quả táo, tặng Gấu Nâu ${sub} quả. Còn lại mấy quả?`,
          voiceKey: 'split_story'
        };
      }
      const val = randInt(Math.max(11, minV), Math.min(20, maxV));
      return {
        engine, mode: 'double_tf', val, answer: val,
        choices: numChoices(val, 10, 20),
        prompt: 'Nhìn nhanh 2 Khung 10 xem có tất cả bao nhiêu quả táo nhé!',
        voiceKey: 'tenframe'
      };
    }

    // 2. NUMBER LINE HOP (+2, -2, +3, -3, +5, -5, +10, -10 up to 100)
    if (engine === 'hop') {
      const steps = spec.steps || [2, -2];
      const delta = steps[idx % steps.length];
      let start;
      if (delta > 0) start = randInt(minV, Math.max(minV, maxV - delta));
      else start = randInt(Math.max(minV, Math.abs(delta) + 1), maxV);
      const ans = start + delta;
      const dirTxt = delta > 0 ? `nhảy tiến thêm ${delta} bước` : `nhảy lùi ${Math.abs(delta)} bước`;
      return {
        engine, start, delta, answer: ans,
        choices: numChoices(ans, Math.max(0, minV - 5), maxV + 5, CHOICE_COUNT, Math.abs(delta) >= 5 ? 5 : 1),
        prompt: `Thỏ Bông đang ở ô số ${start}, ${dirTxt} thì tới ô số mấy?`,
        voiceKey: delta > 0 ? (delta === 1 ? 'next1' : 'hop_fwd_gen') : (delta === -2 ? 'prev2' : (delta === -1 ? 'prev1' : 'hop_back_gen'))
      };
    }

    // 3. MISSING NUMBER & EQUATION BALANCE
    if (engine === 'missing') {
      if (mode === 'add_right') {
        const total = randInt(Math.max(6, minV), maxV);
        const a = randInt(1, total - 1);
        const ans = total - a;
        return {
          engine, mode, expr: `${a} + ❓ = ${total}`, answer: ans,
          choices: numChoices(ans, 1, maxV),
          prompt: `Tìm số bí ẩn trong dấu hỏi chấm: ${a} cộng mấy bằng ${total}?`,
          voiceKey: 'combine_story'
        };
      }
      if (mode === 'add_left') {
        const total = randInt(Math.max(8, minV), maxV);
        const b = randInt(2, total - 2);
        const ans = total - b;
        return {
          engine, mode, expr: `❓ + ${b} = ${total}`, answer: ans,
          choices: numChoices(ans, 1, maxV),
          prompt: `Số bí ẩn nào cộng với ${b} thì bằng ${total}?`,
          voiceKey: 'combine_story'
        };
      }
      if (mode === 'sub_mid') {
        const a = randInt(Math.max(8, minV), maxV);
        const c = randInt(2, a - 2);
        const ans = a - c;
        return {
          engine, mode, expr: `${a} − ❓ = ${c}`, answer: ans,
          choices: numChoices(ans, 1, a - 1),
          prompt: `Có ${a} quả táo, bớt đi mấy quả thì còn lại ${c} quả?`,
          voiceKey: 'split_story'
        };
      }
      const sum = randInt(Math.max(10, minV), maxV);
      const a = randInt(3, sum - 3), b = sum - a;
      let c = randInt(2, sum - 2);
      for (let g = 0; g < 10 && (c === a || c === b); g++) c = randInt(2, sum - 2);
      if (c === a || c === b) c = Math.max(1, c - 1);
      const ans = sum - c;
      return {
        engine, mode: 'balance', expr: `${a} + ${b}  =  ${c} + ❓`, answer: ans,
        choices: numChoices(ans, 1, sum - 1),
        prompt: `Làm cân thăng bằng: ${a} cộng ${b}, bằng ${c} cộng với số nào?`,
        voiceKey: 'compare'
      };
    }

    // 4. COMPARE NUMBERS / EXPRESSIONS / ORDERING
    if (engine === 'compare_expr') {
      if (mode === 'expr') {
        const a = randInt(3, Math.floor(maxV / 2));
        const b = randInt(2, Math.floor(maxV / 2));
        const left = a + b;
        const right = idx % 3 === 0 ? left : Math.max(2, left + pick([-3, -2, -1, 1, 2, 3]));
        const ans = left > right ? '>' : (left < right ? '<' : '=');
        return {
          engine, mode, leftText: `${a} + ${b}`, rightText: `${right}`, answer: ans,
          choices: [
            { value: '>', label: 'Lớn hơn', sym: '>', voiceKey: 'cmp_gt' },
            { value: '<', label: 'Nhỏ hơn', sym: '<', voiceKey: 'cmp_lt' },
            { value: '=', label: 'Bằng nhau', sym: '=', voiceKey: 'cmp_eq' }
          ],
          prompt: `Tính nhanh vế trái rồi chọn dấu so sánh: ${a} cộng ${b} so với ${right}.`,
          voiceKey: 'compare'
        };
      }
      if (mode === 'order3') {
        const s = new Set();
        while (s.size < 3) s.add(randInt(minV, maxV));
        const arr = Array.from(s);
        const askMax = idx % 2 === 0;
        const ans = askMax ? Math.max(...arr) : Math.min(...arr);
        return {
          engine, mode, nums: shuffle(arr), askMax, answer: ans,
          choices: shuffle(arr),
          prompt: askMax ? 'Trong 3 số dưới đây, số nào LỚN NHẤT?' : 'Trong 3 số dưới đây, số nào BÉ NHẤT?',
          voiceKey: 'compare'
        };
      }
      const left = randInt(minV, maxV);
      const right = idx % 4 === 0 ? left : randInt(minV, maxV);
      const ans = left > right ? '>' : (left < right ? '<' : '=');
      return {
        engine, mode: 'num', leftText: `${left}`, rightText: `${right}`, answer: ans,
        choices: [
          { value: '>', label: 'Lớn hơn', sym: '>', voiceKey: 'cmp_gt' },
          { value: '<', label: 'Nhỏ hơn', sym: '<', voiceKey: 'cmp_lt' },
          { value: '=', label: 'Bằng nhau', sym: '=', voiceKey: 'cmp_eq' }
        ],
        prompt: `Cá Sấu so sánh: giữa ${left} và ${right}, chọn dấu lớn hơn, nhỏ hơn hay bằng nhé!`,
        voiceKey: 'cmp_num_q'
      };
    }

    // 5. ARITHMETIC (FIXED RANGE OVERFLOWS & NEGATIVES)
    if (engine === 'arith') {
      if (mode === 'add_20' || mode === 'add_no_carry' || mode === 'add_tens' || mode === 'add_2d1d' || mode === 'add_2d_tens') {
        let a = 5, b = 5;
        if (mode === 'add_tens') {
          a = randInt(1, Math.max(1, Math.floor(maxV / 10) - 1)) * 10;
          b = randInt(1, Math.max(1, Math.floor((maxV - a) / 10))) * 10;
        } else if (mode === 'add_2d1d') {
          const tens = randInt(Math.max(1, Math.floor(minV / 10)), Math.max(1, Math.floor(maxV / 10) - 1));
          const u1 = randInt(1, 5);
          b = randInt(2, 9 - u1);
          a = tens * 10 + u1;
        } else if (mode === 'add_2d_tens') {
          const t1 = randInt(1, Math.max(1, Math.floor(maxV / 10) - 2));
          const u1 = randInt(1, 9);
          a = t1 * 10 + u1;
          b = randInt(1, Math.max(1, Math.floor((maxV - a) / 10))) * 10;
        } else if (mode === 'add_no_carry') {
          const maxTens = Math.max(2, Math.floor(maxV / 10));
          for (let g = 0; g < 60; g++) {
            const t1 = randInt(1, Math.min(5, maxTens - 1));
            const t2 = randInt(1, Math.max(1, Math.min(4, maxTens - t1)));
            const u1 = randInt(1, 5);
            const u2 = randInt(1, 9 - u1);
            const ca = t1 * 10 + u1, cb = t2 * 10 + u2;
            if (ca + cb <= maxV && ca + cb >= minV) { a = ca; b = cb; break; }
            a = ca; b = cb;
          }
          if (a + b > maxV) {
            const t1 = 1, t2 = 1, u1 = 2, u2 = 3;
            a = t1 * 10 + u1; b = t2 * 10 + u2;
          }
        } else {
          // add_20: strictly within [minV, maxV]
          const targetSum = randInt(Math.max(6, minV), Math.max(minV, maxV));
          const minA = Math.max(2, targetSum - 9);
          const maxA = Math.min(targetSum - 2, Math.min(12, targetSum - 1));
          a = randInt(minA, Math.max(minA, maxA));
          b = targetSum - a;
        }
        const ans = a + b;
        return {
          engine, mode, expr: `${a} + ${b} = ?`, answer: ans,
          choices: numChoices(ans, Math.max(2, ans - 10), Math.max(maxV + 5, ans + 5), CHOICE_COUNT, mode === 'add_tens' ? 10 : 1),
          prompt: `Tính nhẩm siêu tốc: ${a} cộng ${b} bằng bao nhiêu?`,
          voiceKey: 'math_add_q'
        };
      }
      if (mode === 'sub_20' || mode === 'sub_no_borrow' || mode === 'sub_tens' || mode === 'sub_2d1d' || mode === 'sub_2d_tens') {
        let a = 15, b = 5;
        if (mode === 'sub_tens') {
          a = randInt(2, Math.max(2, Math.floor(maxV / 10))) * 10;
          b = randInt(1, Math.max(1, a / 10 - 1)) * 10;
        } else if (mode === 'sub_2d1d') {
          const tens = randInt(2, Math.max(2, Math.floor(maxV / 10)));
          const u1 = randInt(4, 9);
          b = randInt(2, u1 - 1);
          a = tens * 10 + u1;
        } else if (mode === 'sub_2d_tens') {
          const t1 = randInt(2, Math.max(2, Math.floor(maxV / 10)));
          const u1 = randInt(1, 9);
          a = t1 * 10 + u1;
          b = randInt(1, Math.max(1, t1 - 1)) * 10;
        } else if (mode === 'sub_no_borrow') {
          const t1 = randInt(3, Math.max(3, Math.floor(maxV / 10)));
          const t2 = randInt(1, t1 - 1);
          const u1 = randInt(4, 9), u2 = randInt(1, u1 - 1);
          a = t1 * 10 + u1; b = t2 * 10 + u2;
        } else {
          a = randInt(Math.max(11, minV), Math.max(11, maxV));
          b = randInt(3, Math.min(9, a - 2));
        }
        const ans = a - b;
        return {
          engine, mode, expr: `${a} − ${b} = ?`, answer: ans,
          choices: numChoices(ans, 0, maxV, CHOICE_COUNT, mode === 'sub_tens' ? 10 : 1),
          prompt: `Tính nhẩm phép trừ: ${a} trừ ${b} còn lại bao nhiêu?`,
          voiceKey: 'math_sub_q'
        };
      }
      if (mode === 'add3') {
        const a = randInt(2, 6), b = randInt(2, 5), c = randInt(1, Math.max(2, maxV - a - b));
        const ans = a + b + c;
        return {
          engine, mode, expr: `${a} + ${b} + ${c} = ?`, answer: ans,
          choices: numChoices(ans, 5, maxV + 3),
          prompt: `Cộng liên tiếp 3 số: ${a} cộng ${b} cộng ${c} bằng mấy?`,
          voiceKey: 'combine_story'
        };
      }
      if (mode === 'sub3') {
        const a = randInt(10, maxV), b = randInt(2, 5), c = randInt(1, Math.max(1, Math.min(5, a - b - 1)));
        const ans = a - b - c;
        return {
          engine, mode, expr: `${a} − ${b} − ${c} = ?`, answer: ans,
          choices: numChoices(ans, 0, maxV),
          prompt: `Trừ liên tiếp 2 bước: ${a} trừ ${b} trừ ${c} còn mấy?`,
          voiceKey: 'split_story'
        };
      }
      if (mode === 'doubles') {
        const n = randInt(minV, maxV);
        const ans = n * 2;
        return {
          engine, mode, expr: `${n} + ${n} = ?`, answer: ans,
          choices: numChoices(ans, 4, maxV * 2 + 4, CHOICE_COUNT, 2),
          prompt: `Gấp đôi thần tốc: ${n} cộng ${n} bằng bao nhiêu?`,
          voiceKey: 'combine_story'
        };
      }
      const half = randInt(minV, maxV);
      const total = half * 2;
      return {
        engine, mode: 'halves', expr: `Chia đều ${total} quả cho 2 bạn 🐰 🐻`, answer: half,
        choices: numChoices(half, 1, maxV + 2),
        prompt: `Chia đôi công bằng: có ${total} quả táo chia đều cho 2 bạn, mỗi bạn được mấy quả?`,
        voiceKey: 'split_story'
      };
    }

    // 6. PLACE VALUE (BÓ CHỤC & ĐƠN VỊ)
    if (engine === 'place_value') {
      const val = mode === 'tens_only'
        ? randInt(Math.max(1, Math.floor(minV / 10)), Math.floor(maxV / 10)) * 10
        : randInt(minV, maxV);
      return {
        engine, mode, val, answer: val,
        choices: numChoices(val, Math.max(10, minV - 5), maxV + 5, CHOICE_COUNT, mode === 'tens_only' ? 10 : 1),
        prompt: `Đếm số bó chục, mỗi bó 10 quả, và quả lẻ. Tất cả có bao nhiêu quả táo?`,
        voiceKey: 'tenframe'
      };
    }

    // 7. SEQUENCE & EVEN/ODD
    if (engine === 'sequence') {
      if (mode === 'even_odd') {
        const askEven = idx % 2 === 0;
        const evens = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
        const odds = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
        const ans = askEven ? pick(evens) : pick(odds);
        const others = shuffle(askEven ? odds : evens).slice(0, CHOICE_COUNT - 1);
        return {
          engine, mode, askEven, answer: ans, choices: shuffle([ans, ...others]),
          prompt: askEven ? 'Chọn SỐ CHẴN (xếp thành từng đôi không dư quả nào)!' : 'Chọn SỐ LẺ (xếp thành đôi luôn dư ra 1 quả)!',
          voiceKey: 'count'
        };
      }
      const steps = spec.steps || [2, 3, -2];
      const step = steps[idx % steps.length];
      let start;
      if (step > 0) start = randInt(minV, Math.max(minV, maxV - step * 3));
      else start = randInt(Math.max(minV, Math.abs(step) * 3 + 2), Math.max(maxV, Math.abs(step) * 3 + 2));
      const seq = [start, start + step, start + step * 2, start + step * 3];
      const ans = seq[3];
      return {
        engine, mode: 'seq', seq: [seq[0], seq[1], seq[2], '❓'], step, answer: ans,
        choices: numChoices(ans, 0, maxV + 10, CHOICE_COUNT, Math.abs(step) >= 5 ? 5 : 1),
        prompt: `Tìm quy luật dãy số (${step > 0 ? 'cộng ' + step : 'trừ ' + Math.abs(step)}) rồi điền số tiếp theo vào dấu hỏi chấm!`,
        voiceKey: step > 0 ? 'next1' : 'prev1'
      };
    }

    // 8. GROUP OPS (PRE-MULTIPLICATION & PRE-DIVISION)
    if (engine === 'group_ops') {
      if (mode === 'share') {
        const divisors = spec.divisors || [3, 4];
        const groups = pick(divisors);
        const per = randInt(2, 5);
        const total = groups * per;
        return {
          engine, mode, groups, per, total, answer: per,
          choices: numChoices(per, 1, 8),
          prompt: `Chia đều ${total} quả táo vào ${groups} giỏ. Mỗi giỏ có mấy quả táo?`,
          voiceKey: 'split_story'
        };
      }
      const groupSizes = spec.groupSizes || [2, 3];
      const per = pick(groupSizes);
      const groups = randInt(2, Math.max(2, Math.min(6, Math.floor(maxV / per))));
      const ans = groups * per;
      return {
        engine, mode: 'mult', groups, per, answer: ans,
        choices: numChoices(ans, per, Math.max(maxV + 5, ans + 5), CHOICE_COUNT, per >= 5 ? 5 : 1),
        prompt: `Có ${groups} giỏ táo, mỗi giỏ có ${per} quả. Tất cả có bao nhiêu quả táo?`,
        voiceKey: 'combine_story'
      };
    }

    // 9. CLOCK (GIỜ ĐÚNG & GIỜ RƯỠI)
    if (engine === 'clock') {
      const hour = randInt(1, 12);
      const half = mode === 'half' ? true : (mode === 'mixed' ? idx % 2 === 1 : false);
      const fmt = (h, hf) => `${h}:${hf ? '30' : '00'}`;
      if (mode === 'plus1') {
        const nextH = hour === 12 ? 1 : hour + 1;
        const ans = fmt(nextH, false);
        const opts = new Set([ans]);
        while (opts.size < CHOICE_COUNT) opts.add(fmt(randInt(1, 12), false));
        return {
          engine, mode, hour, half: false, answer: ans, choices: shuffle(Array.from(opts)),
          prompt: `Đồng hồ đang chỉ ${hour} giờ đúng. Sau 1 giờ nữa sẽ là mấy giờ?`,
          voiceKey: 'next1'
        };
      }
      const ans = fmt(hour, half);
      const opts = new Set([ans]);
      while (opts.size < CHOICE_COUNT) opts.add(fmt(randInt(1, 12), half));
      return {
        engine, mode, hour, half, answer: ans, choices: shuffle(Array.from(opts)),
        prompt: half ? 'Nhìn kim ngắn và kim dài: Đồng hồ đang chỉ mấy giờ rưỡi?' : 'Nhìn đồng hồ thật kỹ: Bây giờ là mấy giờ đúng?',
        voiceKey: 'clock_q'
      };
    }

    // 10. SHOP (TIỀN XU & SIÊU THỊ TÁO 3D)
    if (engine === 'shop') {
      const items = [
        { e: '🍎', n: 'Táo đỏ' }, { e: '🧁', n: 'Bánh kem' },
        { e: '🧃', n: 'Nước ép' }, { e: '🧸', n: 'Gấu bông' },
        { e: '🍦', n: 'Kem ốc quế' }, { e: '🍓', n: 'Dâu tây' }
      ];
      if (mode === 'change') {
        const pay = pick([10, 20]);
        const price = randInt(3, pay - 2);
        const ans = pay - price;
        const it = pick(items);
        return {
          engine, mode, pay, price, item: it, answer: `${ans}k`,
          choices: numChoices(ans, 1, pay - 1).map(v => `${v}k`),
          prompt: `Mua ${it.n} giá ${price} nghìn, đưa cô bán hàng ${pay} nghìn. Được thối lại bao nhiêu?`,
          voiceKey: 'shop_q'
        };
      }
      const it1 = items[idx % items.length], it2 = items[(idx + 2) % items.length];
      const p1 = randInt(2, 8), p2 = randInt(2, 8);
      const ans = p1 + p2;
      return {
        engine, mode: 'total', it1, it2, p1, p2, answer: `${ans}k`,
        choices: numChoices(ans, 4, 20).map(v => `${v}k`),
        prompt: `Mua ${it1.n} ${p1} nghìn và ${it2.n} ${p2} nghìn. Hết tất cả bao nhiêu tiền?`,
        voiceKey: 'shop_q'
      };
    }

    // 11. GEOMETRY, CUBES, SYMMETRY, RULER & BALANCE SCALE
    if (engine === 'geo_measure') {
      if (mode === 'polygons') {
        const bank = [
          { name: 'Hình tam giác', sides: 3, voiceKey: 'sh_ask_sides_3', nameVoice: 'name_triangle', svg: '<polygon points="60,12 108,104 12,104" fill="#fb7185" stroke="#be123c" stroke-width="5"/>' },
          { name: 'Hình vuông', sides: 4, voiceKey: 'sh_ask_sides_4', nameVoice: 'name_square', svg: '<rect x="16" y="16" width="88" height="88" fill="#38bdf8" stroke="#0369a1" stroke-width="5"/>' },
          { name: 'Hình ngũ giác', sides: 5, voiceKey: 'sh_ask_sides_5', nameVoice: 'name_pentagon', svg: '<polygon points="60,10 108,46 90,104 30,104 12,46" fill="#34d399" stroke="#047857" stroke-width="5"/>' },
          { name: 'Hình lục giác', sides: 6, voiceKey: 'sh_ask_sides_6', nameVoice: 'name_hexagon', svg: '<polygon points="60,10 104,35 104,85 60,110 16,85 16,35" fill="#fbbf24" stroke="#b45309" stroke-width="5"/>' }
        ];
        const it = bank[idx % bank.length];
        const opts = shuffle([it.sides, ...shuffle([3, 4, 5, 6].filter(x => x !== it.sides)).slice(0, CHOICE_COUNT - 1)]);
        return {
          engine, mode, item: it, answer: it.sides,
          answerVoiceKey: String(it.sides),
          choices: opts.map(v => ({ value: v, label: `${v}`, voiceKey: String(v) })),
          prompt: `Đây là ${it.name}. Đếm thật kỹ xem ${it.name} này có tất cả mấy cạnh nhé!`,
          promptVoiceKey: it.voiceKey,
          voiceKey: it.voiceKey
        };
      }
      if (mode === 'cubes') {
        const cols = [randInt(1, 3), randInt(2, 4), randInt(1, 3)];
        const ans = cols.reduce((a, b) => a + b, 0);
        return {
          engine, mode, cols, answer: ans, choices: numChoices(ans, 3, 12),
          prompt: 'Đếm thật tinh xem tháp gỗ 3D được xếp từ bao nhiêu khối lập phương?',
          voiceKey: 'cubes_q'
        };
      }
      if (mode === 'symmetry') {
        const bank = [
          { q: 'Ghép 2 hình Tam giác vuông bằng nhau tạo thành hình gì?', promptVoiceKey: 'sym_tri2', icon: '📐 + 📐 = ?', ans: 'Hình vuông / Chữ nhật', opts: ['Hình vuông / Chữ nhật', 'Hình tròn', 'Hình ngôi sao', 'Hình bầu dục'] },
          { q: 'Gấp đôi một tờ giấy Hình vuông theo đường chéo, mở ra ta thấy mấy hình tam giác?', promptVoiceKey: 'sym_fold_sq', icon: '🟦 ✂️', ans: '2 hình tam giác', opts: ['2 hình tam giác', '3 hình tam giác', '4 hình tròn', '1 hình tròn'] },
          { q: 'Cắt đôi chiếc bánh Hình tròn qua tâm, ta được 2 nửa giống hệt nhau gọi là gì?', promptVoiceKey: 'sym_half_circle', icon: '🍕 ✂️', ans: 'Nửa hình tròn', opts: ['Nửa hình tròn', 'Hình vuông', 'Hình tam giác', 'Hình lục giác'] },
          { q: 'Hình nào có thể lăn tròn trơn tru trên sàn nhà?', promptVoiceKey: 'sym_roll', icon: '⚽ 🧊 📦', ans: 'Khối cầu ⚽', opts: ['Khối cầu ⚽', 'Khối lập phương 🧊', 'Khối hộp chữ nhật 📦', 'Kim tự tháp 🔺'] }
        ];
        const it = bank[idx % bank.length];
        const opts = shuffle([it.ans, ...shuffle(it.opts.filter(x => x !== it.ans)).slice(0, CHOICE_COUNT - 1)]);
        return {
          engine, mode, item: it, answer: it.ans,
          answerVoiceKey: getOptionVoiceKey(it.ans),
          choices: opts.map(v => ({ value: v, label: v, voiceKey: getOptionVoiceKey(v) })),
          speakChoicesSequentially: true,
          prompt: it.q,
          promptVoiceKey: it.promptVoiceKey,
          voiceKey: it.promptVoiceKey
        };
      }
      if (mode === 'ruler') {
        const a = randInt(2, 8), b = randInt(2, 8), ans = a + b;
        return {
          engine, mode, a, b, answer: `${ans} cm`,
          choices: numChoices(ans, 4, 18).map(v => `${v} cm`),
          prompt: `Nối băng giấy dài ${a} xăng ti mét với băng giấy dài ${b} xăng ti mét. Tổng độ dài là bao nhiêu?`,
          voiceKey: 'combine_story'
        };
      }
      const bank = [
        { visual: '🍉 > 🍍   và   🍍 > 🍎', q: 'Dưa hấu nặng hơn Dứa, Dứa nặng hơn Táo. Quả nào NẶNG NHẤT?', ans: '🍉 Dưa hấu', opts: ['🍉 Dưa hấu', '🍍 Dứa', '🍎 Táo'] },
        { visual: '🐻 > 🦊   và   🦊 > 🐰', q: 'Gấu nặng hơn Cáo, Cáo nặng hơn Thỏ. Bạn nào NHẸ NHẤT?', ans: '🐰 Thỏ', opts: ['🐰 Thỏ', '🦊 Cáo', '🐻 Gấu'] },
        { visual: '1 🍉 = 2 🍍   và   1 🍍 = 3 🍎', q: '1 quả Dưa hấu nặng bằng 2 quả Dứa, mỗi quả Dứa bằng 3 quả Táo. 1 Dưa hấu bằng mấy Táo?', ans: '6 quả táo', opts: ['6 quả táo', '5 quả táo', '4 quả táo', '3 quả táo'] }
      ];
      const it = bank[idx % bank.length];
      const opts = shuffle([it.ans, ...shuffle(it.opts.filter(x => x !== it.ans)).slice(0, Math.min(it.opts.length, CHOICE_COUNT) - 1)]);
      return { engine, mode: 'scale', item: it, answer: it.ans, choices: opts, prompt: it.q, voiceKey: 'compare' };
    }

    // 12. WORD PROBLEMS, BAR CHARTS & LOGIC PUZZLES
    if (engine === 'word_logic') {
      if (mode === 'word_1step') {
        const isAdd = idx % 2 === 0;
        const a = randInt(8, Math.min(20, Math.max(8, maxV - 5)));
        // FIXED: subtraction always keeps result >= 1 (previously a=8, b=9 gave -1!)
        const b = isAdd ? randInt(3, 9) : randInt(2, Math.min(9, a - 1));
        const ans = isAdd ? a + b : a - b;
        const story = isAdd
          ? `Thỏ Bông hái được ${a} quả táo 🍎, Sóc Nhỏ tặng thêm ${b} quả nữa. Hỏi Thỏ Bông có tất cả mấy quả?`
          : `Gấu Nâu có ${a} chiếc bánh 🧁, Gấu mời các bạn ăn hết ${b} chiếc. Hỏi Gấu còn lại mấy chiếc?`;
        const avatar = isAdd ? 'assets/images/tho_bong_3d.jpg' : 'assets/images/gau_nau_3d.jpg';
        return { engine, mode, story, avatar, answer: ans, choices: numChoices(ans, 1, Math.max(maxV + 5, ans + 4)), prompt: story, voiceKey: isAdd ? 'combine_story' : 'split_story' };
      }
      if (mode === 'word_more_less') {
        const more = idx % 2 === 0;
        const a = randInt(8, 18), diff = randInt(3, 7);
        const ans = more ? a + diff : a - diff;
        const story = more
          ? `Gấu Nâu có ${a} quả táo 🍎. Sóc Nhỏ có NHIỀU HƠN Gấu ${diff} quả. Hỏi Sóc Nhỏ có mấy quả?`
          : `Thỏ Bông có ${a} bông hoa 🌸. Gấu Nâu có ÍT HƠN Thỏ ${diff} bông. Hỏi Gấu Nâu có mấy bông?`;
        const avatar = more ? 'assets/images/soc_nho_3d.jpg' : 'assets/images/tho_bong_3d.jpg';
        return { engine, mode, story, avatar, answer: ans, choices: numChoices(ans, 1, 28), prompt: story, voiceKey: 'compare' };
      }
      if (mode === 'word_2step') {
        const a = randInt(10, 18), b = randInt(3, 6), c = randInt(2, 7);
        const ans = a - b + c;
        const story = `Giỏ táo có ${a} quả 🍎. Thỏ Bông tặng Gấu ${b} quả, rồi lại hái thêm ${c} quả nữa. Bây giờ giỏ có mấy quả?`;
        return { engine, mode, story, avatar: 'assets/images/tho_bong_3d.jpg', answer: ans, choices: numChoices(ans, 2, 25), prompt: story, voiceKey: 'combine_story' };
      }
      if (mode === 'bar_chart') {
        const v1 = randInt(4, 9), v2 = randInt(2, 8), v3 = randInt(3, 10);
        const vals = [v1, v2, v3];
        const ans = Math.max(...vals) - Math.min(...vals);
        return {
          engine, mode, vals, answer: ans, choices: numChoices(ans, 0, 9),
          prompt: `Nhìn biểu đồ số quả của 3 bạn: Bạn nhiều nhất hơn bạn ít nhất mấy quả?`,
          voiceKey: 'compare'
        };
      }
      const bank = [
        { visual: 'Hàng 3 bạn: 🐰 đứng ĐẦU, 🐻 đứng CUỐI', q: 'Có 3 bạn Thỏ, Sóc, Gấu xếp hàng. Thỏ đứng đầu, Gấu đứng cuối. Ai đứng GIỮA?', ans: '🐿️ Sóc Nhỏ', opts: ['🐿️ Sóc Nhỏ', '🐰 Thỏ Bông', '🐻 Gấu Nâu'] },
        { visual: 'Ô vuông 3×3: mỗi hàng đủ 🍎 🍊 🍓\nHàng dưới đã có: 🍎   🍓   ❓', q: 'Mỗi hàng phải có đủ táo, cam, dâu không trùng nhau. Ô dấu hỏi chấm là quả gì?', ans: '🍊 Cam', opts: ['🍊 Cam', '🍎 Táo', '🍓 Dâu'] },
        { visual: 'Xếp hàng: trước mặt Thỏ có 3 bạn, sau lưng Thỏ có 2 bạn', q: 'Trước mặt Thỏ Bông có 3 bạn, sau lưng có 2 bạn. Tính cả Thỏ Bông thì hàng có tất cả mấy bạn?', ans: '6 bạn', opts: ['6 bạn', '5 bạn', '7 bạn', '4 bạn'] }
      ];
      const it = bank[idx % bank.length];
      const opts = shuffle([it.ans, ...shuffle(it.opts.filter(x => x !== it.ans)).slice(0, Math.min(it.opts.length, CHOICE_COUNT) - 1)]);
      return { engine, mode: 'logic', item: it, answer: it.ans, choices: opts, prompt: it.q, voiceKey: 'count' };
    }

    // 13. RECORD (MIC SKIP-COUNTING)
    const target = spec.target || 20;
    const step = spec.step || 2;
    return {
      engine: 'record', target, step, answer: 'DONE', choices: [],
      prompt: `Bấm Micro và đọc to dãy đếm nhảy cách ${step} đến ${target} cùng Thỏ Bông nhé!`,
      voiceKey: 'record'
    };
  }

  // =========================================================
  // BUILD DOM STRUCTURE
  // =========================================================
  const nextHref = CFG.day < 60 ? `ngay-${String(CFG.day + 1).padStart(2, '0')}.html` : 'index.html';
  const nextLabel = CFG.day < 60 ? `Sang Ngày ${String(CFG.day + 1).padStart(2, '0')} ➡️` : '🏆 Về Bản Đồ 60 Ngày';
  document.title = `Ngày ${DAY_PAD}: ${CFG.title} • Vườn Toán 3D`;

  document.body.innerHTML = `
  <svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
    <defs>
      <linearGradient id="appleSkin" x1=".2" y1="0" x2=".55" y2="1"><stop stop-color="#ff8573"/><stop offset=".42" stop-color="#fa3e32"/><stop offset="1" stop-color="#c8162c"/></linearGradient>
      <symbol id="svg-apple" viewBox="0 0 100 100">
        <path fill="url(#appleSkin)" d="M51 26C34 17 9 23 6 49 3 72 22 102 43 95Q50 92 57 95C76 102 95 75 94 51 94 26 70 16 51 26Z"/>
        <path d="M50 28Q51 16 43 8" fill="none" stroke="#7c3a21" stroke-width="6.6" stroke-linecap="round"/>
        <path d="M49 21Q52 -1 84 5Q78 26 49 21" fill="#238236"/>
        <path d="M18 50Q19 38 31 34" stroke="#ffd8cc" stroke-width="7.5" stroke-linecap="round" fill="none"/>
      </symbol>
    </defs>
  </svg>

  <div class="cinema-backdrop" aria-hidden="true">
    <img src="assets/images/bg_orchard_3d.jpg" alt="" class="cinema-bg-img" />
    <div class="cinema-vignette"></div>
    <span class="firefly" style="left:14%;top:70%;--dur:7.2s;--del:0s"></span>
    <span class="firefly" style="left:36%;top:52%;--dur:8.6s;--del:1.1s"></span>
    <span class="firefly" style="left:62%;top:74%;--dur:6.8s;--del:0.5s"></span>
    <span class="firefly" style="left:82%;top:58%;--dur:8.2s;--del:1.8s"></span>
  </div>

  <header class="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b-4 border-amber-200/80 px-3 py-2 sm:px-5 shadow-md">
    <div class="max-w-4xl mx-auto flex items-center justify-between gap-2">
      <div class="flex items-center gap-2.5 min-w-0">
        <a href="index.html" title="Về Lịch 60 Ngày"
          class="toy-btn flex items-center justify-center w-11 h-11 rounded-2xl bg-rose-400 border-b-4 border-rose-600 text-2xl shrink-0 no-underline">📅</a>
        <div class="w-11 h-11 shrink-0 bunny-float">
          <img src="assets/images/tho_bong_3d.jpg" alt="Thỏ Bông 3D" class="w-full h-full avatar-3d" />
        </div>
        <div class="truncate">
          <h1 class="text-base sm:text-xl font-black text-rose-600 leading-tight truncate">Ngày ${DAY_PAD} • ${CFG.title}</h1>
          <p class="text-xs font-extrabold text-amber-700 truncate">${DATE_SHORT} • Cấp độ ${CFG.day}/60 • Giai đoạn ${CFG.phase}</p>
        </div>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <span class="hidden sm:inline-flex items-center gap-1 px-3 h-11 rounded-2xl bg-amber-100 border-2 border-amber-300 text-amber-900 font-black text-sm">
          ⏱️ <span id="sessionClockText">30:00</span>
        </span>
        <button id="btnToggleMusic" type="button" title="Bật/tắt nhạc nền" class="toy-btn flex items-center justify-center w-11 h-11 rounded-2xl bg-amber-100 border-2 border-amber-300 border-b-4 text-2xl">🎵</button>
        <button id="btnToggleVoice" type="button" title="Bật/tắt giọng đọc" class="toy-btn flex items-center justify-center w-11 h-11 rounded-2xl bg-sky-100 border-2 border-sky-300 border-b-4 text-2xl">🔊</button>
      </div>
    </div>
  </header>

  <main class="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-5 py-4 flex flex-col gap-4">
    <nav id="partStepper" class="glass-panel-3d rounded-2xl p-2 grid grid-cols-5 gap-1.5 text-center"></nav>

    <section id="viewIntro" class="glass-panel-3d rounded-3xl p-5 sm:p-7 flex flex-col items-center text-center gap-4 animate-pop">
      <div class="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-rose-100 border-2 border-rose-300 text-rose-700 font-black text-xs sm:text-sm">
        <span>📅 ${DATE_LABEL}</span>
        <span>•</span>
        <span>🚀 CẤP ĐỘ ${CFG.day}/60 • ${CFG.levelBadge}</span>
      </div>
      <div class="w-28 h-28 sm:w-32 sm:h-32 bunny-float">
        <img src="assets/images/tho_bong_3d.jpg" alt="Thỏ Bông 3D" class="w-full h-full avatar-3d" />
      </div>
      <h2 class="text-2xl sm:text-3xl font-black text-amber-900">${CFG.icon} ${CFG.title}</h2>
      <p class="text-base sm:text-lg font-extrabold text-amber-800 max-w-xl leading-snug">${pText(CFG.subtitle)}</p>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full max-w-2xl text-left">
        <div class="rounded-2xl bg-emerald-50/90 border-2 border-emerald-200 p-3">
          <div class="font-black text-emerald-700 text-sm">1️⃣ Khởi động nhanh</div>
          <div class="text-xs font-bold text-emerald-900 mt-0.5">${CFG.part1.count} câu ôn & mở khóa tư duy</div>
        </div>
        <div class="rounded-2xl bg-sky-50/90 border-2 border-sky-200 p-3">
          <div class="font-black text-sky-700 text-sm">2️⃣ Khám phá cấp độ mới</div>
          <div class="text-xs font-bold text-sky-900 mt-0.5">${CFG.part2.count} câu kiến thức nâng cao</div>
        </div>
        <div class="rounded-2xl bg-rose-50/90 border-2 border-rose-200 p-3">
          <div class="font-black text-rose-700 text-sm">4️⃣ Thử thách & Huy hiệu</div>
          <div class="text-xs font-bold text-rose-900 mt-0.5">${CFG.part4.count} câu luyện tập • ${CHOICE_COUNT} lựa chọn</div>
        </div>
      </div>
      <button id="btnStartDay" type="button"
        class="toy-btn shine-3d mt-1 px-8 py-4 rounded-3xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-b-[6px] border-amber-700 text-amber-950 font-black text-xl sm:text-2xl shadow-xl">
        🚀 Bắt đầu Ngày ${DAY_PAD} cùng ${getChildName()}!
      </button>
    </section>

    <section id="viewLesson" class="hidden flex-col gap-4">
      <div class="glass-panel-3d rounded-3xl p-4 sm:p-6 flex flex-col gap-4 relative overflow-hidden">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span id="partBadge" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-900 font-black text-sm"></span>
          <div id="starsBar" class="flex items-center gap-1 text-xl"></div>
        </div>
        <div class="flex items-center gap-3 bg-white/85 rounded-2xl p-3 border-2 border-amber-200 shadow-sm">
          <button id="btnReplayPrompt" type="button" title="Nghe lại câu hỏi"
            class="toy-btn w-12 h-12 rounded-2xl bg-sky-100 border-2 border-sky-300 border-b-4 text-2xl shrink-0">🔊</button>
          <p id="promptText" class="text-base sm:text-xl font-black text-amber-950 leading-snug"></p>
        </div>
        <div id="visualStage" class="min-h-[210px] sm:min-h-[245px] flex flex-col items-center justify-center gap-4 py-2"></div>
        <div id="choicesArea" class="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-1"></div>
        <div class="flex justify-center pt-1">
          <button id="btnNextQuestion" type="button" disabled
            class="toy-btn px-7 py-3.5 rounded-2xl font-black text-lg sm:text-xl transition-all bg-slate-200 text-slate-500 border-b-4 border-slate-300 cursor-not-allowed">
            🔒 Trả lời đúng để qua câu
          </button>
        </div>
        <div id="feedbackToast" class="hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl font-black text-base sm:text-lg shadow-2xl border-2">
          <div id="toastInner" class="flex items-center gap-2"></div>
        </div>
      </div>
    </section>

    <section id="viewBreak" class="hidden glass-panel-3d rounded-3xl p-6 sm:p-8 flex-col items-center text-center gap-4 animate-pop">
      <div class="text-6xl bunny-float">🤸‍♀️✨</div>
      <h2 class="text-2xl sm:text-3xl font-black text-emerald-700">Phần 3: Giải lao vận động 2 phút!</h2>
      <p class="text-base sm:text-lg font-extrabold text-amber-900 max-w-lg">
        ${getChildName()} đứng dậy vươn vai thật cao, vỗ tay ${Math.min(10, 4 + (CFG.day % 6))} cái và hít thở sâu trước khi vào Phần 4 Thử thách nhé!
      </p>
      <div class="text-4xl font-black text-amber-600 bg-amber-100 px-6 py-3 rounded-2xl border-2 border-amber-300">
        ⏱️ <span id="breakClockText">02:00</span>
      </div>
      <button id="btnFinishBreak" type="button"
        class="toy-btn shine-3d px-8 py-4 rounded-3xl bg-gradient-to-b from-emerald-400 to-emerald-600 border-b-[6px] border-emerald-800 text-white font-black text-xl shadow-xl">
        🎯 Vào Phần 4 Thử Thách!
      </button>
    </section>

    <section id="viewSummary" class="hidden glass-panel-3d rounded-3xl p-6 sm:p-8 flex-col items-center text-center gap-4 animate-pop">
      <div class="text-7xl bunny-float">${CFG.sticker}</div>
      <h2 id="sumTitle" class="text-2xl sm:text-4xl font-black text-rose-600">${getChildName()} Xuất Sắc!</h2>
      <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-900 font-black">
        🏅 Mở khóa huy hiệu: ${CFG.sticker} ${CFG.stickerName}
      </div>
      <p id="sumPraiseBanner" class="text-base sm:text-lg font-extrabold text-amber-950 bg-white/85 rounded-2xl px-4 py-3 border-2 border-amber-200 max-w-xl"></p>
      <div class="grid grid-cols-3 gap-3 w-full max-w-md">
        <div class="rounded-2xl bg-emerald-100 border-2 border-emerald-300 p-3">
          <div class="text-xs font-black text-emerald-800">ĐÚNG NGAY</div>
          <div id="statCorrectCount" class="text-3xl font-black text-emerald-700">0</div>
        </div>
        <div class="rounded-2xl bg-rose-100 border-2 border-rose-300 p-3">
          <div class="text-xs font-black text-rose-800">LÀM LẠI</div>
          <div id="statWrongCount" class="text-3xl font-black text-rose-600">0</div>
        </div>
        <div class="rounded-2xl bg-amber-100 border-2 border-amber-300 p-3">
          <div class="text-xs font-black text-amber-800">TỔNG CÂU</div>
          <div id="statTotalCount" class="text-3xl font-black text-amber-700">0</div>
        </div>
      </div>
      <div class="w-full max-w-xl rounded-2xl bg-sky-50/95 border-2 border-sky-200 p-4 text-left">
        <div class="font-black text-sky-800 text-sm">👨‍👩‍👧 Hoạt động 5 phút ngoài đời thực cùng ba mẹ:</div>
        <p class="text-sm font-bold text-sky-950 mt-1">${pText(CFG.parentTip)}</p>
      </div>
      <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button id="btnReplayDay" type="button"
          class="toy-btn px-6 py-3.5 rounded-2xl bg-amber-100 border-2 border-amber-300 border-b-4 text-amber-900 font-black text-lg">
          🔄 Chơi lại Ngày ${DAY_PAD}
        </button>
        <a href="index.html"
          class="toy-btn px-6 py-3.5 rounded-2xl bg-sky-100 border-2 border-sky-300 border-b-4 text-sky-900 font-black text-lg no-underline">
          📅 Lịch 60 Ngày
        </a>
        <a href="${nextHref}"
          class="toy-btn shine-3d px-7 py-3.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 border-b-4 border-emerald-800 text-white font-black text-lg no-underline">
          ${nextLabel}
        </a>
      </div>
    </section>
  </main>`;

  // =========================================================
  // AUDIO ENGINE (BGM + STUDIO VOICE + SHAPE CLIPS + TTS FALLBACK)
  // =========================================================
  let audioCtx = null, bgmAudio = null, currentVoiceAudio = null, voiceToken = 0;
  let mediaRecorder = null, micStream = null, micChunks = [], recAudioUrl = null;
  let activeHighlightBtn = null;
  const state = {
    activePart: 0, questions: [], qIndex: 0,
    isLocked: false, answeredRight: false, wrongAttempts: 0,
    totalFirstTryRight: 0, totalWrongQ: 0, totalAnswered: 0,
    musicOn: SHARED.musicOn, voiceOn: SHARED.voiceOn,
    autoNextTimer: null, remindTimer: null, sessionTimer: null, breakTimer: null,
    sessionSecLeft: 1800
  };

  const els = {
    partStepper: document.getElementById('partStepper'),
    viewIntro: document.getElementById('viewIntro'),
    viewLesson: document.getElementById('viewLesson'),
    viewBreak: document.getElementById('viewBreak'),
    viewSummary: document.getElementById('viewSummary'),
    partBadge: document.getElementById('partBadge'),
    starsBar: document.getElementById('starsBar'),
    promptText: document.getElementById('promptText'),
    visualStage: document.getElementById('visualStage'),
    choicesArea: document.getElementById('choicesArea'),
    btnNextQuestion: document.getElementById('btnNextQuestion'),
    feedbackToast: document.getElementById('feedbackToast'),
    toastInner: document.getElementById('toastInner'),
    sessionClockText: document.getElementById('sessionClockText'),
    breakClockText: document.getElementById('breakClockText'),
    btnToggleMusic: document.getElementById('btnToggleMusic'),
    btnToggleVoice: document.getElementById('btnToggleVoice')
  };

  function syncAudioButtons() {
    els.btnToggleMusic.textContent = state.musicOn ? '🎵' : '🔕';
    els.btnToggleMusic.classList.toggle('opacity-55', !state.musicOn);
    els.btnToggleVoice.textContent = state.voiceOn ? '🔊' : '🔇';
    els.btnToggleVoice.classList.toggle('opacity-55', !state.voiceOn);
  }
  syncAudioButtons();

  function getAudioCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function ensureBgm() {
    if (!state.musicOn) return;
    if (!bgmAudio) {
      bgmAudio = new Audio('assets/audio/bgm_meadow.mp3');
      bgmAudio.loop = true;
      bgmAudio.volume = 0.22;
    }
    bgmAudio.play().catch(() => {});
  }
  function setBgmDuck(mode) {
    if (!bgmAudio) return;
    if (!state.musicOn) { bgmAudio.pause(); return; }
    if (mode === 'mute') bgmAudio.volume = 0;
    else if (mode === 'duck') bgmAudio.volume = 0.08;
    else bgmAudio.volume = 0.22;
  }

  function playPopSfx() {
    if (!state.voiceOn && !state.musicOn) return;
    const ctx = getAudioCtx(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(520, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.07);
    g.gain.setValueAtTime(0.11, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.09);
  }

  function playCorrectJingle() {
    if (!state.voiceOn && !state.musicOn) return;
    const ctx = getAudioCtx(); if (!ctx) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      const t = ctx.currentTime + i * 0.09;
      o.type = 'triangle'; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.26);
    });
  }

  function playWrongSfx() {
    if (!state.voiceOn) return;
    const ctx = getAudioCtx(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(300, ctx.currentTime);
    o.frequency.linearRampToValueAtTime(220, ctx.currentTime + 0.2);
    g.gain.setValueAtTime(0.13, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.23);
  }

  function playApplause(dur = 1.6) {
    if (!state.voiceOn && !state.musicOn) return;
    const ctx = getAudioCtx(); if (!ctx) return;
    const clapLen = Math.floor(ctx.sampleRate * 0.07);
    const buf = ctx.createBuffer(1, clapLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let j = 0; j < clapLen; j++) data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (ctx.sampleRate * 0.015));
    const n = Math.floor(dur * 16);
    for (let i = 0; i < n; i++) {
      const t = ctx.currentTime + (i / 16) + Math.random() * 0.04;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100 + Math.random() * 900; bp.Q.value = 1.4;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      src.connect(bp); bp.connect(g); g.connect(ctx.destination); src.start(t);
    }
  }

  function clearReadingHighlight() {
    if (activeHighlightBtn) {
      activeHighlightBtn.classList.remove('reading-glow');
      activeHighlightBtn = null;
    }
  }

  function stopVoice() {
    voiceToken++;
    clearReadingHighlight();
    if (currentVoiceAudio) { try { currentVoiceAudio.onended = null; currentVoiceAudio.pause(); } catch (e) {} currentVoiceAudio = null; }
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    setBgmDuck('normal');
  }

  function getBestViVoice() {
    if (!('speechSynthesis' in window)) return null;
    const vs = window.speechSynthesis.getVoices() || [];
    const vi = vs.filter(v => (v.lang || '').toLowerCase().startsWith('vi'));
    if (!vi.length) return null;
    const hints = ['hoaimy', 'linh', 'mai', 'lan', 'my', 'female', 'nu', 'google'];
    return vi.find(v => hints.some(h => (v.name || '').toLowerCase().includes(h))) || vi[0];
  }

  function playVoiceSeq(keys, onDone) {
    stopVoice();
    if (!state.voiceOn) { if (onDone) onDone(); return; }
    const myTok = voiceToken;
    const valid = (Array.isArray(keys) ? keys : [keys]).filter(k => k && VOICE_CLIPS[k]);
    if (!valid.length) { if (onDone) onDone(); return; }
    setBgmDuck('duck');
    let idx = 0;
    function next() {
      if (myTok !== voiceToken) return;
      if (idx >= valid.length) { setBgmDuck('normal'); if (onDone) onDone(); return; }
      const audio = new Audio(VOICE_CLIPS[valid[idx++]]);
      currentVoiceAudio = audio;
      audio.onended = next;
      audio.onerror = next;
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(next);
    }
    next();
  }

  function playStepsWithHighlight(steps, onDone) {
    // Each step is { key?: string, text?: string, highlightEl?: HTMLElement, pauseMs?: number }
    stopVoice();
    if (!state.voiceOn) { if (onDone) onDone(); return; }
    const myTok = voiceToken;
    setBgmDuck('duck');
    let idx = 0;
    function runNext() {
      if (myTok !== voiceToken) return;
      clearReadingHighlight();
      if (idx >= steps.length) {
        setBgmDuck('normal');
        if (onDone) onDone();
        return;
      }
      const step = steps[idx++];
      if (step.highlightEl) {
        step.highlightEl.classList.add('reading-glow');
        activeHighlightBtn = step.highlightEl;
      }
      const after = () => {
        if (myTok !== voiceToken) return;
        setTimeout(runNext, step.pauseMs ?? 240);
      };
      if (step.key && VOICE_CLIPS[step.key]) {
        const audio = new Audio(VOICE_CLIPS[step.key]);
        currentVoiceAudio = audio;
        audio.onended = after;
        audio.onerror = after;
        const p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(after);
      } else if (step.text && getBestViVoice()) {
        try {
          const u = new SpeechSynthesisUtterance(step.text);
          u.lang = 'vi-VN';
          u.voice = getBestViVoice();
          u.rate = 0.94;
          u.pitch = 1.06;
          u.onend = after;
          u.onerror = after;
          window.speechSynthesis.speak(u);
        } catch (e) { after(); }
      } else {
        after();
      }
    }
    runNext();
  }

  function speakViText(text, fallbackKeys, onDone) {
    if (!state.voiceOn) { if (onDone) onDone(); return; }
    const viVoice = getBestViVoice();
    if (!('speechSynthesis' in window) || !viVoice) {
      playVoiceSeq(fallbackKeys || [], onDone);
      return;
    }
    stopVoice();
    const myTok = voiceToken;
    setBgmDuck('duck');
    try {
      const clean = String(text).replace(/[❓\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ').replace(/\s+/g, ' ').trim();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'vi-VN';
      u.voice = viVoice;
      u.rate = 0.95;
      u.pitch = 1.06;
      u.onend = () => {
        if (myTok === voiceToken) { setBgmDuck('normal'); if (onDone) onDone(); }
      };
      u.onerror = () => {
        if (myTok === voiceToken) playVoiceSeq(fallbackKeys || [], onDone);
      };
      window.speechSynthesis.speak(u);
    } catch (e) {
      playVoiceSeq(fallbackKeys || [], onDone);
    }
  }

  function playPromptVoice(q, onDone) {
    if (!state.voiceOn) { if (onDone) onDone(); return; }
    // For shape, polygon & symmetry questions: ALWAYS use studio SHAPE_CLIPS + highlight each choice if applicable!
    if (q.engine === 'shape_solid' || (q.engine === 'geo_measure' && (q.mode === 'polygons' || q.mode === 'symmetry'))) {
      const steps = [];
      if (q.promptVoiceKey && VOICE_CLIPS[q.promptVoiceKey]) {
        steps.push({ key: q.promptVoiceKey, pauseMs: 280 });
      } else {
        steps.push({ text: q.prompt, pauseMs: 280 });
      }
      if (q.speakChoicesSequentially) {
        const btns = Array.from(els.choicesArea.querySelectorAll('button[data-choice]'));
        btns.forEach(btn => {
          const vk = btn.dataset.voiceKey;
          const lbl = btn.dataset.label || btn.dataset.choice;
          if (vk && VOICE_CLIPS[vk]) {
            steps.push({ key: vk, highlightEl: btn, pauseMs: 280 });
          } else {
            steps.push({ text: lbl, highlightEl: btn, pauseMs: 280 });
          }
        });
      }
      playStepsWithHighlight(steps, onDone);
      return;
    }
    // For all other dynamic questions, read the real Vietnamese question text with fallback to studio VOICE_CLIPS
    speakViText(q.prompt, [q.voiceKey || 'count'], onDone);
  }

  function clearAutoNext() { if (state.autoNextTimer) { clearTimeout(state.autoNextTimer); state.autoNextTimer = null; } }
  function clearRemind() { if (state.remindTimer) { clearTimeout(state.remindTimer); state.remindTimer = null; } }
  function arm5SecondReminder() {
    clearRemind();
    state.remindTimer = setTimeout(() => {
      if (state.activePart !== 1 && state.activePart !== 2 && state.activePart !== 4) return;
      if (state.answeredRight || state.isLocked) return;
      showToast('🐰', `${getChildName()} ơi, quay lại chọn đáp án cùng Thỏ Bông nào!`, 'amber');
      playVoiceSeq([pick(['remind_1', 'remind_2'])]);
    }, REMIND_DELAY_MS);
  }

  function showToast(emoji, msg, tone = 'emerald') {
    const map = {
      emerald: 'bg-emerald-50 border-emerald-400 text-emerald-900',
      rose: 'bg-rose-50 border-rose-400 text-rose-900',
      amber: 'bg-amber-50 border-amber-400 text-amber-900'
    };
    els.feedbackToast.className = `fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl font-black text-base sm:text-lg shadow-2xl border-2 animate-pop ${map[tone] || map.emerald}`;
    els.toastInner.innerHTML = `<span class="text-xl">${emoji}</span><span>${msg}</span>`;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => els.feedbackToast.classList.add('hidden'), 2600);
  }

  function syncNextBtn(unlocked, customLabel = null) {
    els.btnNextQuestion.disabled = !unlocked;
    if (unlocked) {
      els.btnNextQuestion.className = 'toy-btn shine-3d next-q-btn-3d px-8 py-3.5 rounded-2xl font-black text-lg sm:text-xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 text-amber-950 border-b-4 border-amber-700';
      els.btnNextQuestion.textContent = customLabel || '➡️ Câu tiếp theo (tự qua sau 3 giây)';
    } else {
      els.btnNextQuestion.className = 'toy-btn px-7 py-3.5 rounded-2xl font-black text-lg sm:text-xl bg-slate-200 text-slate-500 border-b-4 border-slate-300 cursor-not-allowed';
      els.btnNextQuestion.textContent = '🔒 Trả lời đúng để qua câu';
    }
  }

  function showOnlyView(v) {
    [els.viewIntro, els.viewLesson, els.viewBreak, els.viewSummary].forEach(el => {
      el.classList.add('hidden'); el.classList.remove('flex');
    });
    v.classList.remove('hidden'); v.classList.add('flex');
  }

  function renderStepper() {
    els.partStepper.innerHTML = '';
    PARTS_META.forEach(p => {
      const done = state.activePart > p.id || completedPartsSet.has(p.id), active = state.activePart === p.id;
      const b = document.createElement('div');
      b.className = `rounded-xl px-1.5 py-2 text-xs font-black flex flex-col sm:flex-row items-center justify-center gap-1 ${
        active ? 'bg-amber-400 text-amber-950 shadow' : done ? 'bg-emerald-100 text-emerald-800' : 'bg-white/70 text-amber-900/60'
      }`;
      b.innerHTML = `<span class="text-base sm:text-lg">${done ? '✅' : p.icon}</span><span class="truncate">${p.short}</span>`;
      els.partStepper.appendChild(b);
    });
  }

  function startSessionClock() {
    if (state.sessionTimer) return;
    state.sessionTimer = setInterval(() => {
      if (state.sessionSecLeft > 0) state.sessionSecLeft--;
      const m = String(Math.floor(state.sessionSecLeft / 60)).padStart(2, '0');
      const s = String(state.sessionSecLeft % 60).padStart(2, '0');
      els.sessionClockText.textContent = `${m}:${s}`;
    }, 1000);
  }

  function stopMic() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') { try { mediaRecorder.stop(); } catch (e) {} }
    if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
    setBgmDuck('normal');
  }

  function startPart(partId) {
    clearAutoNext(); clearRemind(); stopMic(); stopVoice();
    clearInterval(state.breakTimer); state.breakTimer = null;
    state.activePart = partId;
    renderStepper();
    if (partId === 3) {
      showOnlyView(els.viewBreak);
      let sec = 120;
      els.breakClockText.textContent = '02:00';
      playVoiceSeq(['break_time']);
      state.breakTimer = setInterval(() => {
        if (sec > 0) sec--;
        els.breakClockText.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
      }, 1000);
      return;
    }
    if (partId === 5) { showSummary(); return; }

    const pCfg = partId === 1 ? CFG.part1 : (partId === 2 ? CFG.part2 : CFG.part4);
    const list = [];
    if (pCfg.specs) {
      for (let i = 0; i < pCfg.count; i++) list.push(makeQuestion(pCfg.specs[i % pCfg.specs.length], i));
    } else {
      for (let i = 0; i < pCfg.count; i++) list.push(makeQuestion(pCfg, i));
    }
    state.questions = list; state.qIndex = 0;
    state.isLocked = false; state.answeredRight = false;
    showOnlyView(els.viewLesson);
    renderQuestion();
  }

  function renderQuestion() {
    clearAutoNext(); clearRemind(); stopMic();
    const q = state.questions[state.qIndex];
    state.wrongAttempts = 0; state.isLocked = false; state.answeredRight = false;
    syncNextBtn(false);

    const pMeta = PARTS_META.find(p => p.id === state.activePart);
    els.partBadge.textContent = `${pMeta.icon} ${pMeta.short} • Câu ${state.qIndex + 1}/${state.questions.length}`;
    els.promptText.textContent = q.prompt;

    els.starsBar.innerHTML = '';
    for (let i = 0; i < state.questions.length; i++) {
      const sp = document.createElement('span');
      sp.textContent = i < state.qIndex ? '⭐' : (i === state.qIndex ? '🌟' : '⚪');
      els.starsBar.appendChild(sp);
    }

    const st = els.visualStage; st.innerHTML = '';

    // RENDER VISUAL STAGE BY ENGINE
    if (q.engine === 'tenframe_bond') {
      if (q.mode === 'bond10') {
        st.innerHTML = `<div class="flex flex-col items-center gap-3">${renderTenFrameHtml(q.a)}
          <div class="px-5 py-2 rounded-2xl bg-white/90 border-2 border-amber-300 font-black text-2xl sm:text-3xl text-rose-600">${q.a} + ❓ = 10</div></div>`;
      } else if (q.mode === 'make10_add') {
        st.innerHTML = `<div class="flex flex-col items-center gap-3">
          <div class="flex flex-wrap justify-center gap-3">${renderTenFrameHtml(10, q.a)}${renderTenFrameHtml(Math.max(0, q.a + q.b - 10), 0)}</div>
          <div class="px-5 py-2 rounded-2xl bg-white/90 border-2 border-amber-300 font-black text-2xl sm:text-3xl text-amber-900">${q.a} + ${q.b} = ❓</div></div>`;
      } else if (q.mode === 'break10_sub') {
        st.innerHTML = `<div class="flex flex-col items-center gap-3">
          <div class="flex flex-wrap justify-center gap-3">${renderTenFrameHtml(10)}${renderTenFrameHtml(q.total - 10)}</div>
          <div class="px-5 py-2 rounded-2xl bg-white/90 border-2 border-rose-300 font-black text-2xl sm:text-3xl text-rose-700">${q.total} − ${q.sub} = ❓</div></div>`;
      } else {
        st.innerHTML = `<div class="flex flex-wrap justify-center gap-3">${renderTenFrameHtml(10)}${renderTenFrameHtml(q.val - 10)}</div>`;
      }
    } else if (q.engine === 'hop') {
      const step = Math.abs(q.delta);
      let base = q.delta > 0 ? q.start - step : q.answer - step;
      if (base < 0) base = q.delta > 0 ? q.start : q.answer;
      const pts = [];
      for (let i = 0; i < 5; i++) pts.push(base + i * step);
      st.innerHTML = `<div class="w-full flex flex-col items-center gap-4">
        <div class="px-4 py-1.5 rounded-full bg-amber-100 border-2 border-amber-300 font-black text-amber-900">
          ${q.delta > 0 ? `🐇 Nhảy tiến +${q.delta}` : `⬅️ Nhảy lùi ${q.delta}`}
        </div>
        <div class="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
          ${pts.map(v => {
            const isStart = v === q.start, isAns = v === q.answer;
            return `<div class="stone-3d w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex flex-col items-center justify-center font-black text-xl sm:text-2xl border-3 ${
              isStart ? 'bg-amber-300 border-amber-600 text-amber-950' : isAns ? 'bg-rose-100 border-rose-400 text-rose-600 hint-pulse' : 'bg-white/90 border-sky-200 text-sky-900'
            }">${isStart ? '🐰' : ''}${isAns ? '❓' : v}</div>`;
          }).join('')}
        </div></div>`;
    } else if (q.engine === 'missing' || q.engine === 'arith') {
      st.innerHTML = `<div class="px-7 py-6 rounded-3xl bg-white/95 border-4 border-amber-300 shadow-lg text-center">
        <div class="text-3xl sm:text-5xl font-black text-rose-600 tracking-wide">${q.expr}</div>
      </div>`;
    } else if (q.engine === 'compare_expr') {
      if (q.mode === 'order3') {
        st.innerHTML = `<div class="flex items-center justify-center gap-4">
          ${q.nums.map(n => `<div class="stone-3d w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white border-4 border-amber-300 flex items-center justify-center font-black text-3xl sm:text-4xl text-amber-900">${n}</div>`).join('')}
        </div>`;
      } else {
        st.innerHTML = `<div class="flex items-center justify-center gap-3 sm:gap-5">
          <div class="px-6 py-5 rounded-3xl bg-white border-4 border-sky-300 font-black text-3xl sm:text-4xl text-sky-900 shadow">${q.leftText}</div>
          <div class="w-16 h-16 rounded-2xl bg-amber-100 border-3 border-amber-400 flex items-center justify-center text-3xl font-black text-amber-700">❓</div>
          <div class="px-6 py-5 rounded-3xl bg-white border-4 border-rose-300 font-black text-3xl sm:text-4xl text-rose-900 shadow">${q.rightText}</div>
        </div>`;
      }
    } else if (q.engine === 'place_value') {
      st.innerHTML = renderBundlesHtml(q.val);
    } else if (q.engine === 'sequence') {
      if (q.mode === 'even_odd') {
        st.innerHTML = `<div class="px-6 py-5 rounded-3xl bg-white/95 border-4 border-violet-300 shadow text-center">
          <div class="text-5xl mb-2">${q.askEven ? '👯‍♀️' : '☝️'}</div>
          <div class="text-xl sm:text-2xl font-black text-violet-800">${q.askEven ? 'Tìm SỐ CHẴN (chia đều thành đôi)' : 'Tìm SỐ LẺ (xếp đôi dư 1)'}</div>
        </div>`;
      } else {
        st.innerHTML = `<div class="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
          ${q.seq.map((v, i) => `<div class="stone-3d w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center font-black text-2xl sm:text-3xl border-3 ${
            i === 3 ? 'bg-rose-100 border-rose-400 text-rose-600 hint-pulse' : 'bg-white border-amber-300 text-amber-950'
          }">${v}</div>`).join('<span class="text-2xl font-black text-amber-600">→</span>')}
        </div>`;
      }
    } else if (q.engine === 'group_ops') {
      const gCount = q.groups;
      const perShow = q.mode === 'share' ? '?' : q.per;
      st.innerHTML = `<div class="flex flex-col items-center gap-3">
        ${q.mode === 'share' ? `<div class="px-4 py-1.5 rounded-full bg-rose-100 border-2 border-rose-300 font-black text-rose-800">Tổng cộng: ${q.total} quả 🍎 chia đều cho ${q.groups} giỏ</div>` : ''}
        <div class="flex flex-wrap justify-center gap-3">
          ${Array.from({ length: gCount }).map(() => `<div class="p-3 rounded-2xl bg-amber-50 border-3 border-amber-400 shadow flex flex-col items-center min-w-[78px]">
            <div class="flex flex-wrap justify-center gap-0.5 max-w-[72px]">${q.mode === 'share' ? '<span class="text-3xl">❓</span>' : Array.from({ length: Math.min(q.per, 10) }).map(() => '<span class="text-lg">🍎</span>').join('')}</div>
            <div class="text-xs font-black text-amber-800 mt-1">${perShow} quả</div>
          </div>`).join('')}
        </div></div>`;
    } else if (q.engine === 'clock') {
      st.innerHTML = renderClockSvg(q.hour, q.half);
    } else if (q.engine === 'shop') {
      if (q.mode === 'change') {
        st.innerHTML = `<div class="flex flex-wrap items-center justify-center gap-4 p-5 rounded-3xl bg-white/95 border-4 border-emerald-300 shadow">
          <div class="text-center"><div class="text-5xl">${q.item.e}</div><div class="font-black text-rose-600 text-xl mt-1">Giá ${q.price}k</div></div>
          <div class="text-3xl font-black text-amber-700">💵 Đưa ${q.pay}k</div>
          <div class="px-4 py-2 rounded-2xl bg-emerald-100 border-2 border-emerald-400 font-black text-emerald-800 text-xl">Thối lại: ❓</div>
        </div>`;
      } else {
        st.innerHTML = `<div class="flex items-center justify-center gap-4 p-5 rounded-3xl bg-white/95 border-4 border-amber-300 shadow">
          <div class="text-center"><div class="text-5xl">${q.it1.e}</div><div class="font-black text-rose-600 text-xl mt-1">${q.p1}k</div></div>
          <div class="text-4xl font-black text-amber-600">+</div>
          <div class="text-center"><div class="text-5xl">${q.it2.e}</div><div class="font-black text-rose-600 text-xl mt-1">${q.p2}k</div></div>
          <div class="text-4xl font-black text-amber-600">= ❓</div>
        </div>`;
      }
    } else if (q.engine === 'geo_measure') {
      if (q.mode === 'polygons') {
        st.innerHTML = `<div class="p-5 rounded-3xl bg-white/95 border-4 border-amber-300 shadow flex flex-col items-center gap-2">
          <svg viewBox="0 0 120 120" class="w-36 h-36">${q.item.svg}</svg>
          <span class="px-3.5 py-1 rounded-full bg-amber-100 border border-amber-300 font-black text-amber-900 text-sm">${q.item.name}</span>
        </div>`;
      } else if (q.mode === 'cubes') {
        st.innerHTML = `<div class="p-4 rounded-3xl bg-white/95 border-4 border-amber-300 shadow">${renderCubesSvg(q.cols)}</div>`;
      } else if (q.mode === 'ruler') {
        st.innerHTML = `<div class="flex flex-col items-center gap-3 p-5 rounded-3xl bg-white/95 border-4 border-sky-300 shadow w-full max-w-md">
          <div class="flex items-center w-full gap-1">
            <div class="h-10 rounded-xl bg-rose-400 text-white font-black flex items-center justify-center" style="flex:${q.a}">${q.a} cm</div>
            <div class="h-10 rounded-xl bg-sky-400 text-white font-black flex items-center justify-center" style="flex:${q.b}">${q.b} cm</div>
          </div>
          <div class="text-lg font-black text-amber-900">Tổng độ dài = ❓</div>
        </div>`;
      } else {
        st.innerHTML = `<div class="p-6 rounded-3xl bg-white/95 border-4 border-amber-300 shadow text-center max-w-lg">
          <div class="text-3xl sm:text-4xl font-black text-amber-900 whitespace-pre-line">${q.item.visual || q.item.icon}</div>
        </div>`;
      }
    } else if (q.engine === 'word_logic') {
      if (q.mode === 'bar_chart') {
        const names = ['🐰 Thỏ', '🐻 Gấu', '🐿️ Sóc'];
        const cols = ['bg-rose-400', 'bg-amber-400', 'bg-sky-400'];
        st.innerHTML = `<div class="flex items-end justify-center gap-6 p-5 rounded-3xl bg-white/95 border-4 border-amber-300 shadow h-52">
          ${q.vals.map((v, i) => `<div class="flex flex-col items-center gap-1">
            <span class="font-black text-lg text-amber-900">${v}</span>
            <div class="w-12 rounded-t-xl ${cols[i]}" style="height:${v * 12}px"></div>
            <span class="text-sm font-black">${names[i]}</span>
          </div>`).join('')}
        </div>`;
      } else if (q.mode === 'logic') {
        st.innerHTML = `<div class="p-5 rounded-3xl bg-white/95 border-4 border-violet-300 shadow text-center max-w-lg">
          <div class="text-2xl sm:text-3xl font-black text-violet-900 whitespace-pre-line">${q.item.visual}</div>
        </div>`;
      } else {
        st.innerHTML = `<div class="flex items-center gap-4 p-5 rounded-3xl bg-white/95 border-4 border-amber-300 shadow max-w-xl">
          <img src="${q.avatar || 'assets/images/gau_nau_3d.jpg'}" class="w-20 h-20 avatar-3d shrink-0"/>
          <p class="text-lg sm:text-xl font-black text-amber-950 text-left leading-snug">${q.story}</p>
        </div>`;
      }
    } else if (q.engine === 'shape_solid') {
      if (q.shapeMode === 'pick_shape' || q.shapeMode === 'pick_obj') {
        const wrap = document.createElement('div');
        wrap.className = 'p-5 sm:p-6 rounded-3xl bg-white/95 border-4 border-sky-300 shadow-lg flex flex-col items-center justify-center gap-3 text-center max-w-lg';
        wrap.innerHTML = `
          <div class="w-20 h-20 bunny-float"><img src="assets/images/tho_bong_3d.jpg" alt="Thỏ Bông" class="w-full h-full avatar-3d"/></div>
          <div class="text-xs sm:text-sm font-black text-sky-700 uppercase tracking-wider">🔊 Nghe Thỏ Bông đọc tên hình rồi chọn bên dưới nhé!</div>
          <button id="btnShapeSpeakTarget" type="button"
            class="toy-btn shine-3d px-6 py-3 rounded-2xl bg-gradient-to-b from-amber-200 to-amber-400 border-b-4 border-amber-600 text-amber-950 font-black text-2xl sm:text-3xl flex items-center gap-2.5 shadow-md">
            <span>🔊</span>
            <span>${q.targetLabel}</span>
          </button>
        `;
        wrap.querySelector('#btnShapeSpeakTarget').addEventListener('click', (e) => {
          e.stopPropagation();
          clearRemind();
          playPromptVoice(q, () => arm5SecondReminder());
        });
        st.appendChild(wrap);
      } else {
        st.innerHTML = `<div class="p-6 rounded-3xl bg-white/95 border-4 border-amber-300 shadow-lg flex flex-col items-center justify-center gap-2">
          ${q.svgKind ? renderSolidSvg(q.svgKind) : `<div class="text-6xl sm:text-7xl tracking-widest">${q.emoji}</div>`}
          <div class="text-xs font-extrabold text-amber-700">🔊 Bấm biểu tượng loa ở từng nút để nghe tên hình nhé!</div>
        </div>`;
      }
    } else if (q.engine === 'record') {
      const box = document.createElement('div');
      box.className = 'flex flex-col items-center gap-4 p-5 rounded-3xl bg-white/95 border-4 border-rose-300 shadow-lg w-full max-w-md';
      const seqPreview = [];
      for (let v = q.step; v <= q.target; v += q.step) seqPreview.push(v);
      box.innerHTML = `<div class="text-lg font-black text-rose-600 text-center">${seqPreview.join(' • ')}</div>
        <button id="btnRec" type="button" class="toy-btn px-7 py-3.5 rounded-2xl bg-gradient-to-b from-rose-400 to-rose-600 border-b-4 border-rose-800 text-white font-black text-xl">🎤 Bắt đầu thu âm</button>
        <div id="recPlayback" class="hidden flex flex-col items-center gap-2"></div>`;
      st.appendChild(box);
      const btnRec = box.querySelector('#btnRec'), playBox = box.querySelector('#recPlayback');
      let isRec = false;
      btnRec.addEventListener('click', async () => {
        if (!isRec) {
          stopVoice(); setBgmDuck('mute');
          try {
            micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            micChunks = [];
            mediaRecorder = new MediaRecorder(micStream);
            mediaRecorder.ondataavailable = e => { if (e.data.size) micChunks.push(e.data); };
            mediaRecorder.onstop = () => {
              const blob = new Blob(micChunks, { type: 'audio/webm' });
              if (recAudioUrl) URL.revokeObjectURL(recAudioUrl);
              recAudioUrl = URL.createObjectURL(blob);
              playBox.classList.remove('hidden');
              playBox.innerHTML = `<audio controls src="${recAudioUrl}" class="h-10"></audio>`;
              handleChoice('DONE', btnRec);
            };
            mediaRecorder.start();
            isRec = true; btnRec.textContent = '⏹️ Dừng & Nghe lại';
          } catch (err) {
            setBgmDuck('normal');
            handleChoice('DONE', btnRec);
          }
        } else {
          isRec = false; btnRec.textContent = '✅ Đã thu âm xong!';
          stopMic();
        }
      });
    }

    // RENDER CHOICES (WITH 🔊 SHAPE-NAME READER ON ALL SHAPES, OBJECTS, POLYGONS & COMPARISONS)
    els.choicesArea.innerHTML = '';
    const palette = [
      'from-amber-100 to-amber-200 border-amber-500 text-amber-950',
      'from-sky-100 to-sky-200 border-sky-500 text-sky-950',
      'from-emerald-100 to-emerald-200 border-emerald-500 text-emerald-950',
      'from-rose-100 to-rose-200 border-rose-500 text-rose-950'
    ];
    q.choices.forEach((ch, ci) => {
      const isObj = typeof ch === 'object' && ch !== null;
      const val = isObj ? ch.value : ch;
      const lbl = isObj ? (ch.label ?? String(ch.value)) : String(ch);
      const vk = isObj ? ch.voiceKey : getOptionVoiceKey(val);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.choice = String(val);
      btn.dataset.label = lbl;
      if (vk) btn.dataset.voiceKey = vk;

      if (isObj && ch.svgKind) {
        // Big 2D/3D SVG shape card!
        btn.className = `toy-btn choice-3d shape-card-choice bg-white border-4 border-sky-300 border-b-[6px] rounded-3xl shadow-md hover:border-amber-400`;
        btn.innerHTML = `${renderSolidSvg(ch.svgKind)}<span class="shape-reveal-label hidden mt-1 text-xs sm:text-sm font-black text-emerald-800">${lbl}</span>`;
      } else if (isObj && ch.emoji) {
        // Real-world object picture card!
        btn.className = `toy-btn choice-3d shape-card-choice bg-gradient-to-b ${palette[ci % palette.length]} border-b-[6px] rounded-3xl`;
        btn.innerHTML = `<span class="text-5xl sm:text-6xl leading-none">${ch.emoji}</span><span class="mt-1.5 text-xs sm:text-sm font-black">${lbl}</span>`;
      } else if (isObj && ch.sym) {
        // Comparison operator card (>, <, =) with Vietnamese label
        btn.className = `toy-btn choice-3d relative bg-gradient-to-b ${palette[ci % palette.length]} border-b-[6px] rounded-3xl font-black px-5 py-3 min-w-[104px] sm:min-w-[122px] flex flex-col items-center`;
        btn.innerHTML = `<span class="text-4xl sm:text-5xl leading-none">${ch.sym}</span><span class="text-xs font-black mt-1">${lbl}</span>`;
      } else {
        const isLong = lbl.length > 5;
        btn.className = `toy-btn choice-3d relative bg-gradient-to-b ${palette[ci % palette.length]} border-b-[6px] rounded-3xl font-black ${
          isLong ? 'px-5 pr-11 py-3.5 text-base sm:text-xl min-w-[155px]' : 'min-w-[88px] sm:min-w-[104px] h-20 sm:h-24 px-5 text-3xl sm:text-4xl'
        }`;
        btn.textContent = lbl;
      }

      // Add corner mini 🔊 button to hear this choice's name read aloud (without triggering answer check!)
      if (vk && VOICE_CLIPS[vk] && (isObj && (ch.svgKind || ch.emoji || ch.sym) || q.engine === 'shape_solid' || (q.engine === 'geo_measure' && q.mode === 'symmetry'))) {
        const spk = document.createElement('span');
        spk.className = 'choice-speaker-btn';
        spk.title = `Nghe tên: ${lbl}`;
        spk.textContent = '🔊';
        spk.addEventListener('click', (ev) => {
          ev.stopPropagation();
          ev.preventDefault();
          clearRemind();
          playStepsWithHighlight([{ key: vk, highlightEl: btn, pauseMs: 120 }], () => arm5SecondReminder());
        });
        btn.appendChild(spk);
      }

      btn.addEventListener('click', () => handleChoice(val, btn));
      els.choicesArea.appendChild(btn);
    });

    playPromptVoice(q, () => arm5SecondReminder());
  }

  function handleChoice(chosen, btnEl) {
    if (state.isLocked || state.answeredRight) return;
    const q = state.questions[state.qIndex];
    const isShapeQ = q.engine === 'shape_solid' || (q.engine === 'geo_measure' && q.mode === 'polygons');

    if (String(chosen) === String(q.answer)) {
      state.isLocked = true; state.answeredRight = true;
      clearRemind();
      state.totalAnswered++;
      if (state.wrongAttempts === 0) state.totalFirstTryRight++;
      else state.totalWrongQ++;

      if (btnEl) {
        btnEl.classList.add('ring-4', 'ring-emerald-400', 'scale-105');
        const rv = btnEl.querySelector('.shape-reveal-label');
        if (rv) rv.classList.remove('hidden');
      }
      // Also reveal labels on all SVG cards after answering correctly
      els.choicesArea.querySelectorAll('.shape-reveal-label').forEach(el => el.classList.remove('hidden'));

      const okMsg = isShapeQ
        ? `Chính xác! Đây là ${q.engine === 'geo_measure' ? `${q.item.name} (${q.answer} cạnh)` : q.answer}!`
        : `Chính xác rồi! ${getChildName()} giỏi quá đi!`;
      showToast('🎉', okMsg, 'emerald');
      playCorrectJingle(); playApplause(1.4);
      if (typeof confetti === 'function') confetti({ particleCount: 55, spread: 70, origin: { y: 0.65 } });

      if (isShapeQ && q.shapeKey && SHAPE_GUIDE[q.shapeKey]) {
        const guide = SHAPE_GUIDE[q.shapeKey];
        const scheduleShowcaseNext = (ms) => {
          clearAutoNext();
          state.autoNextTimer = setTimeout(() => goNextQuestion(true), ms);
        };
        const playShapeExplainVoice = (fullSeq = true) => {
          let seq;
          if (!fullSeq) {
            seq = [guide.descVoice];
          } else if (q.isNegation) {
            // "Vật nào KHÔNG phải Khối hộp chữ nhật?" -> "Chính xác rồi! Quả cam không phải khối hộp chữ nhật! + desc_box"
            seq = ['sh_not_box_confirm', guide.descVoice];
          } else if (q.shapeMode === 'pick_obj' && q.shapeConfirmVoice && VOICE_CLIPS[q.shapeConfirmVoice]) {
            // "Quả bóng có dạng Hình tròn! + desc_circle"
            seq = ['sh_here_is', q.answerVoiceKey, 'sh_has_form', q.shapeConfirmVoice, guide.descVoice];
          } else if (q.isCountAttr) {
            // "Chính xác rồi! Sáu mặt! + desc_cube" (natural grammar, no "Đây là Sáu mặt")
            seq = ['sh_correct_ok', q.answerVoiceKey, guide.descVoice];
          } else {
            seq = ['sh_here_is', q.answerVoiceKey, guide.descVoice];
          }
          playVoiceSeq(seq.filter(k => k && VOICE_CLIPS[k]), () => scheduleShowcaseNext(6500));
        };
        renderShapeShowcase(els.visualStage, q.shapeKey, (replayAudio) => {
          if (replayAudio) playShapeExplainVoice(false);
          else scheduleShowcaseNext(9000);
        }, q.initialAngleId || null);
        syncNextBtn(true, '➡️ Câu tiếp theo (xem xong bấm qua nhé!)');
        playShapeExplainVoice(true);
      } else if (isShapeQ && q.answerVoiceKey && VOICE_CLIPS[q.answerVoiceKey]) {
        const seq = q.engine === 'geo_measure'
          ? ['sh_correct_ok', q.answerVoiceKey, pick(['praise_1', 'praise_2', 'praise_3'])]
          : ['sh_here_is', q.answerVoiceKey, pick(['praise_1', 'praise_2', 'praise_3'])];
        playVoiceSeq(seq);
        syncNextBtn(true);
        clearAutoNext();
        state.autoNextTimer = setTimeout(() => goNextQuestion(true), AUTO_NEXT_DELAY_MS);
      } else {
        playVoiceSeq([pick(['praise_1', 'praise_2', 'praise_3'])]);
        syncNextBtn(true);
        clearAutoNext();
        state.autoNextTimer = setTimeout(() => goNextQuestion(true), AUTO_NEXT_DELAY_MS);
      }
    } else {
      state.wrongAttempts++;
      if (btnEl) { btnEl.classList.add('animate-shake', 'opacity-65'); setTimeout(() => btnEl.classList.remove('animate-shake'), 450); }
      playWrongSfx();

      const wrongVk = btnEl && btnEl.dataset.voiceKey;
      const wrongLbl = btnEl && (btnEl.dataset.label || chosen);
      if (isShapeQ && wrongVk && VOICE_CLIPS[wrongVk]) {
        showToast('💛', `Đó là ${wrongLbl}! ${getChildName()} chọn lại nhé!`, 'rose');
        playVoiceSeq(['sh_that_is', wrongVk, pick(['encourage_1', 'encourage_2'])], () => arm5SecondReminder());
      } else {
        showToast('💛', `Chưa đúng rồi, ${getChildName()} tính lại thật kỹ nhé!`, 'rose');
        playVoiceSeq([pick(['encourage_1', 'encourage_2'])], () => arm5SecondReminder());
      }

      if (state.wrongAttempts >= 2) {
        const allBtns = Array.from(els.choicesArea.querySelectorAll('button[data-choice]'));
        const rb = allBtns.find(b => b.dataset.choice === String(q.answer));
        if (rb) rb.classList.add('hint-pulse');
      }
    }
  }

  function goNextQuestion(requireRight = true) {
    if (requireRight && !state.answeredRight) return;
    clearAutoNext(); clearRemind(); stopMic(); stopVoice();
    state.isLocked = false; state.answeredRight = false; syncNextBtn(false);
    state.qIndex++;
    if (state.qIndex >= state.questions.length) {
      // Save completed part immediately to localStorage synced with index.html!
      completedPartsSet.add(state.activePart);
      saveDayProgress(state.activePart === 4, null);
      if (state.activePart === 1) startPart(2);
      else if (state.activePart === 2) startPart(3);
      else if (state.activePart === 4) startPart(5);
    } else { renderQuestion(); }
  }

  function showSummary() {
    showOnlyView(els.viewSummary);
    const total = Math.max(state.totalAnswered, CFG.part1.count + CFG.part2.count + CFG.part4.count);
    const right = Math.min(total, state.totalFirstTryRight);
    const wrong = Math.max(0, total - right);
    completedPartsSet.add(1); completedPartsSet.add(2); completedPartsSet.add(4);
    saveDayProgress(true, { right, total });
    renderStepper();

    document.getElementById('statCorrectCount').textContent = right;
    document.getElementById('statWrongCount').textContent = wrong;
    document.getElementById('statTotalCount').textContent = total;
    document.getElementById('sumTitle').textContent = wrong === 0 ? `${getChildName()} Siêu Xuất Sắc!` : `${getChildName()} Giỏi Quá Đi!`;
    document.getElementById('sumPraiseBanner').textContent = wrong === 0
      ? `🌟 Tuyệt đối! ${getChildName()} chinh phục Cấp độ ${CFG.day}/60 với ${right}/${total} câu đúng ngay lần đầu!`
      : `👏 Hoan hô ${getChildName()} hoàn thành Cấp độ ${CFG.day}/60! Đúng ngay ${right} câu, làm lại ${wrong} câu — tiến bộ vượt bậc!`;

    playCorrectJingle(); playApplause(2.0);
    if (typeof confetti === 'function') {
      confetti({ particleCount: 95, spread: 90, origin: { y: 0.6 } });
      setTimeout(() => confetti({ particleCount: 65, angle: 60, spread: 70, origin: { x: 0, y: 0.65 } }), 350);
    }
    setTimeout(() => {
      const rKey = String(Math.min(20, right)), wKey = String(Math.min(20, wrong));
      const seq = wrong === 0 ? ['stat_right', rKey, 'stat_perfect'] : ['stat_right', rKey, 'stat_wrong', wKey, 'stat_end'];
      playVoiceSeq(seq, () => playApplause(1.8));
    }, 800);
  }

  function spawnSparkles(x, y) {
    const icons = ['✨', '⭐', '🌟', '💛', CFG.icon];
    for (let i = 0; i < 6; i++) {
      const el = document.createElement('span'); el.className = 'tap-sparkle'; el.textContent = icons[i % icons.length];
      const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.4, dist = 34 + Math.random() * 40;
      el.style.left = `${x}px`; el.style.top = `${y}px`;
      el.style.setProperty('--dx', `${Math.round(Math.cos(ang) * dist)}px`);
      el.style.setProperty('--dy', `${Math.round(Math.sin(ang) * dist - 12)}px`);
      document.body.appendChild(el); setTimeout(() => el.remove(), 740);
    }
  }

  document.addEventListener('pointerdown', (e) => {
    ensureBgm();
    const b = e.target && e.target.closest('button, a');
    if (b && !b.disabled) { spawnSparkles(e.clientX, e.clientY); playPopSfx(); }
  });
  document.getElementById('btnStartDay').addEventListener('click', () => {
    ensureBgm();
    startSessionClock();
    startPart(1);
  });
  document.getElementById('btnReplayPrompt').addEventListener('click', () => {
    const q = state.questions[state.qIndex];
    if (q) playPromptVoice(q, () => arm5SecondReminder());
  });
  els.btnNextQuestion.addEventListener('click', () => goNextQuestion(true));
  document.getElementById('btnFinishBreak').addEventListener('click', () => startPart(4));
  document.getElementById('btnReplayDay').addEventListener('click', () => {
    clearInterval(state.breakTimer); state.breakTimer = null;
    state.totalFirstTryRight = 0; state.totalWrongQ = 0; state.totalAnswered = 0;
    state.sessionSecLeft = 1800;
    els.sessionClockText.textContent = '30:00';
    startPart(1);
  });
  els.btnToggleMusic.addEventListener('click', () => {
    state.musicOn = !state.musicOn;
    syncAudioButtons();
    if (state.musicOn) ensureBgm(); else setBgmDuck('normal');
  });
  els.btnToggleVoice.addEventListener('click', () => {
    state.voiceOn = !state.voiceOn;
    syncAudioButtons();
    if (!state.voiceOn) stopVoice();
  });

  if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
  renderStepper();
})();
