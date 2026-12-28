(() => {
  const CFG = window.DAY_CONFIG;
  const VOICE_CLIPS = window.VOICE_CLIPS || {};
  const AUTO_NEXT_DELAY_MS = 3000;
  const REMIND_DELAY_MS = 5000;
  const CHOICE_COUNT = CFG.choiceCount || (CFG.day >= 10 ? 4 : 3);

  const PARTS_META = [
    { id: 1, short: '1. Khởi động', icon: '🌱' },
    { id: 2, short: '2. Khám phá', icon: '✨' },
    { id: 3, short: '3. Giải lao', icon: '🤸‍♀️' },
    { id: 4, short: '4. Thử thách', icon: '🎯' },
    { id: 5, short: '5. Tổng kết', icon: '🏆' }
  ];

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
        <div class="grid grid-cols-2 gap-0.5">${Array.from({length: 10}).map(() => '<span class="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>').join('')}</div>
        <span class="text-xs font-black text-amber-900 mt-1">10</span>
      </div>`;
    }
    if (ones > 0) {
      html += `<div class="flex flex-wrap gap-1 max-w-[140px] p-2 rounded-2xl bg-rose-50 border-2 border-rose-200">
        ${Array.from({length: ones}).map(() => '<svg class="w-7 h-7"><use href="#svg-apple"/></svg>').join('')}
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
    // Simple isometric-like stacked cube blocks
    let rects = '';
    const w = 36, h = 28;
    cols.forEach((cnt, ci) => {
      for (let r = 0; r < cnt; r++) {
        const x = 30 + ci * 44;
        const y = 135 - r * 30;
        rects += `<g>
          <polygon points="${x},${y} ${x+12},${y-10} ${x+w+12},${y-10} ${x+w},${y}" fill="#fde047" stroke="#b45309" stroke-width="2"/>
          <polygon points="${x+w},${y} ${x+w+12},${y-10} ${x+w+12},${y+h-10} ${x+w},${y+h}" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
        </g>`;
      }
    });
    const vw = Math.max(180, 60 + cols.length * 46);
    return `<svg viewBox="0 0 ${vw} 175" class="h-40 sm:h-44 drop-shadow">${rects}</svg>`;
  }

  // =========================================================

  function renderSolidSvg(kind) {
    if (kind === 'circle') return '<svg viewBox="0 0 140 140" class="w-36 h-36 drop-shadow"><circle cx="70" cy="70" r="54" fill="#fb7185" stroke="#be123c" stroke-width="5"/></svg>';
    if (kind === 'square') return '<svg viewBox="0 0 140 140" class="w-36 h-36 drop-shadow"><rect x="20" y="20" width="100" height="100" rx="6" fill="#38bdf8" stroke="#0369a1" stroke-width="5"/></svg>';
    if (kind === 'triangle') return '<svg viewBox="0 0 140 140" class="w-36 h-36 drop-shadow"><polygon points="70,16 126,120 14,120" fill="#fbbf24" stroke="#b45309" stroke-width="5"/></svg>';
    if (kind === 'rect') return '<svg viewBox="0 0 170 120" class="w-44 h-32 drop-shadow"><rect x="14" y="20" width="142" height="80" rx="6" fill="#34d399" stroke="#047857" stroke-width="5"/></svg>';
    if (kind === 'pentagon') return '<svg viewBox="0 0 140 140" class="w-36 h-36 drop-shadow"><polygon points="70,14 126,56 105,122 35,122 14,56" fill="#a78bfa" stroke="#6d28d9" stroke-width="5"/></svg>';
    if (kind === 'hexagon') return '<svg viewBox="0 0 140 140" class="w-36 h-36 drop-shadow"><polygon points="70,14 120,42 120,98 70,126 20,98 20,42" fill="#f97316" stroke="#c2410c" stroke-width="5"/></svg>';
    if (kind === 'sphere') return '<svg viewBox="0 0 140 140" class="w-36 h-36 drop-shadow-lg"><defs><radialGradient id="gSph" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#fb7185"/><stop offset="100%" stop-color="#9f1239"/></radialGradient></defs><circle cx="70" cy="70" r="54" fill="url(#gSph)" stroke="#881337" stroke-width="3"/><ellipse cx="70" cy="70" rx="54" ry="18" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2.5" stroke-dasharray="5 5"/></svg>';
    if (kind === 'cube') return '<svg viewBox="0 0 150 150" class="w-36 h-36 drop-shadow-lg"><polygon points="35,45 75,20 125,45 85,70" fill="#fde047" stroke="#92400e" stroke-width="3.5"/><polygon points="85,70 125,45 125,105 85,130" fill="#f59e0b" stroke="#92400e" stroke-width="3.5"/><polygon points="35,45 85,70 85,130 35,105" fill="#fbbf24" stroke="#92400e" stroke-width="3.5"/></svg>';
    if (kind === 'cylinder') return '<svg viewBox="0 0 150 150" class="w-36 h-36 drop-shadow-lg"><path d="M35,38 L35,112 A40,16 0 0,0 115,112 L115,38 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="3.5"/><ellipse cx="75" cy="38" rx="40" ry="16" fill="#bae6fd" stroke="#0369a1" stroke-width="3.5"/><ellipse cx="75" cy="112" rx="40" ry="16" fill="none" stroke="#0369a1" stroke-width="2.5" stroke-dasharray="5 4"/></svg>';
    if (kind === 'cone') return '<svg viewBox="0 0 150 150" class="w-36 h-36 drop-shadow-lg"><path d="M75,18 L30,115 A45,16 0 0,0 120,115 Z" fill="#34d399" stroke="#047857" stroke-width="3.5"/><ellipse cx="75" cy="115" rx="45" ry="16" fill="#6ee7b7" stroke="#047857" stroke-width="3"/></svg>';
    if (kind === 'box') return '<svg viewBox="0 0 170 140" class="w-44 h-36 drop-shadow-lg"><polygon points="22,50 62,24 148,24 108,50" fill="#c4b5fd" stroke="#5b21b6" stroke-width="3.5"/><polygon points="108,50 148,24 148,94 108,120" fill="#8b5cf6" stroke="#5b21b6" stroke-width="3.5"/><rect x="22" y="50" width="86" height="70" fill="#a78bfa" stroke="#5b21b6" stroke-width="3.5"/></svg>';
    if (kind === 'pyramid') return '<svg viewBox="0 0 150 150" class="w-36 h-36 drop-shadow-lg"><polygon points="75,18 24,112 88,128" fill="#fb923c" stroke="#9a3412" stroke-width="3.5"/><polygon points="75,18 88,128 128,100" fill="#ea580c" stroke="#9a3412" stroke-width="3.5"/></svg>';
    if (kind === 'house3d') return '<svg viewBox="0 0 150 155" class="w-36 h-36 drop-shadow-lg"><polygon points="75,12 28,64 122,64" fill="#fb7185" stroke="#9f1239" stroke-width="3.5"/><rect x="36" y="64" width="78" height="72" fill="#fde047" stroke="#b45309" stroke-width="3.5"/><rect x="64" y="96" width="22" height="40" fill="#92400e"/></svg>';
    if (kind === 'rocket3d') return '<svg viewBox="0 0 150 155" class="w-36 h-36 drop-shadow-lg"><path d="M75,10 L46,56 L104,56 Z" fill="#f43f5e" stroke="#881337" stroke-width="3"/><rect x="46" y="56" width="58" height="76" rx="8" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/><circle cx="75" cy="86" r="13" fill="#fef08a" stroke="#0369a1" stroke-width="3"/></svg>';
    return '';
  }

  // QUESTION FACTORY — 14 PROGRESSIVE ENGINES (INCLUDING SHAPES, OBJECTS & 3D SOLIDS) (LEVEL > DAY 01)
  // =========================================================
  function makeQuestion(spec, idx) {
    const engine = spec.engine;
    const mode = spec.mode || 'default';
    const minV = spec.minV ?? 1;
    const maxV = spec.maxV ?? 20;


    // 14. SHAPE, REAL-WORLD OBJECT & 3D SOLID RECOGNITION (TIERS 1..6)
    if (engine === 'shape_solid') {
      const tier = spec.tier || Math.min(6, Math.max(1, CFG.phase || 1));
      const banks = {
        1: [
          { svgKind: 'circle', q: 'Nhìn hình trên màn hình: Đây là hình gì?', ans: 'Hình tròn', opts: ['Hình tròn', 'Hình vuông', 'Hình tam giác', 'Hình chữ nhật'] },
          { svgKind: 'square', q: 'Hình có 4 cạnh dài bằng nhau này gọi là hình gì?', ans: 'Hình vuông', opts: ['Hình vuông', 'Hình tròn', 'Hình tam giác', 'Hình chữ nhật'] },
          { svgKind: 'triangle', q: 'Hình có 3 cạnh và 3 góc nhọn này là hình gì?', ans: 'Hình tam giác', opts: ['Hình tam giác', 'Hình vuông', 'Hình tròn', 'Hình chữ nhật'] },
          { svgKind: 'rect', q: 'Hình có 2 cạnh dài và 2 cạnh ngắn này là hình gì?', ans: 'Hình chữ nhật', opts: ['Hình chữ nhật', 'Hình tròn', 'Hình tam giác', 'Hình vuông'] },
          { emoji: '⚽ 🛞 🪙', q: 'Quả bóng, bánh xe và đồng xu có dạng giống hình gì?', ans: 'Hình tròn', opts: ['Hình tròn', 'Hình tam giác', 'Hình vuông', 'Hình chữ nhật'] },
          { emoji: '🍕 ⛺ ⚠️', q: 'Miếng bánh pizza và biển báo giao thông giống hình gì?', ans: 'Hình tam giác', opts: ['Hình tam giác', 'Hình tròn', 'Hình vuông', 'Hình chữ nhật'] },
          { emoji: '📺 🚪 📱', q: 'Chiếc TV, cánh cửa và điện thoại có dạng hình gì?', ans: 'Hình chữ nhật', opts: ['Hình chữ nhật', 'Hình tròn', 'Hình tam giác', 'Hình ngôi sao'] }
        ],
        2: [
          { svgKind: 'sphere', q: 'Khối 3D tròn đều mọi phía như quả bóng gọi là khối gì?', ans: 'Khối cầu', opts: ['Khối cầu', 'Khối lập phương', 'Khối trụ', 'Khối nón'] },
          { svgKind: 'cube', q: 'Khối 3D có 6 mặt vuông giống cục xúc xắc gọi là khối gì?', ans: 'Khối lập phương', opts: ['Khối lập phương', 'Khối cầu', 'Khối trụ', 'Khối nón'] },
          { svgKind: 'cylinder', q: 'Khối 3D giống lon sữa, cốc nước tròn gọi là khối gì?', ans: 'Khối trụ', opts: ['Khối trụ', 'Khối lập phương', 'Khối nón', 'Khối cầu'] },
          { svgKind: 'cone', q: 'Khối 3D có đỉnh nhọn giống chiếc nón sinh nhật gọi là khối gì?', ans: 'Khối nón', opts: ['Khối nón', 'Khối cầu', 'Khối trụ', 'Khối lập phương'] },
          { svgKind: 'box', q: 'Khối 3D giống hộp sữa, viên gạch, quyển sách gọi là khối gì?', ans: 'Khối hộp chữ nhật', opts: ['Khối hộp chữ nhật', 'Khối cầu', 'Khối nón', 'Khối trụ'] },
          { emoji: '🎲 🧊 📦', q: 'Cục xúc xắc và viên đá lạnh có dạng khối gì?', ans: 'Khối lập phương', opts: ['Khối lập phương', 'Khối cầu', 'Khối nón', 'Khối trụ'] },
          { emoji: '🍦 🎉 🥳', q: 'Ốc quế kem và mũ sinh nhật có dạng khối gì?', ans: 'Khối nón', opts: ['Khối nón', 'Khối lập phương', 'Khối hộp chữ nhật', 'Khối cầu'] },
          { emoji: '🥫 🔋 🥤', q: 'Lon nước ngọt và cục pin tròn có dạng khối gì?', ans: 'Khối trụ', opts: ['Khối trụ', 'Khối cầu', 'Khối lập phương', 'Khối nón'] }
        ],
        3: [
          { svgKind: 'pentagon', q: 'Hình phẳng có 5 cạnh này gọi là hình gì?', ans: 'Hình ngũ giác', opts: ['Hình ngũ giác', 'Hình lục giác', 'Hình vuông', 'Hình tam giác'] },
          { svgKind: 'hexagon', q: 'Hình tổ ong có 6 cạnh bằng nhau gọi là hình gì?', ans: 'Hình lục giác', opts: ['Hình lục giác', 'Hình ngũ giác', 'Hình chữ nhật', 'Hình tam giác'] },
          { svgKind: 'sphere', q: 'Trong các khối sau, khối nào có thể LĂN TRÒN theo mọi hướng?', ans: 'Khối cầu ⚽', opts: ['Khối cầu ⚽', 'Khối lập phương 🎲', 'Khối hộp chữ nhật 📦', 'Khối chóp 🔺'] },
          { svgKind: 'cylinder', q: 'Khối nào đặt đứng thì đứng yên, đặt nằm ngang thì lăn được?', ans: 'Khối trụ 🥫', opts: ['Khối trụ 🥫', 'Khối lập phương 🎲', 'Khối hộp chữ nhật 📦', 'Khối chóp 🔺'] },
          { svgKind: 'cone', q: 'Mặt đáy tròn ở phía dưới của Khối nón là hình phẳng gì?', ans: 'Hình tròn', opts: ['Hình tròn', 'Hình vuông', 'Hình tam giác', 'Hình chữ nhật'] },
          { svgKind: 'cube', q: 'Mỗi mặt phẳng của Khối lập phương là hình gì?', ans: 'Hình vuông', opts: ['Hình vuông', 'Hình tròn', 'Hình tam giác', 'Hình lục giác'] }
        ],
        4: [
          { svgKind: 'pyramid', q: 'Khối giống Kim tự tháp Ai Cập có các mặt bên hình tam giác gọi là gì?', ans: 'Khối chóp', opts: ['Khối chóp', 'Khối trụ', 'Khối cầu', 'Khối hộp chữ nhật'] },
          { svgKind: 'cube', q: 'Một Khối lập phương có tất cả mấy mặt hình vuông?', ans: '6 mặt', opts: ['6 mặt', '4 mặt', '5 mặt', '8 mặt'] },
          { svgKind: 'cylinder', q: 'Một Khối trụ (như lon sữa) có mấy mặt phẳng hình tròn?', ans: '2 mặt tròn', opts: ['2 mặt tròn', '1 mặt tròn', '4 mặt tròn', '6 mặt tròn'] },
          { svgKind: 'box', q: 'Vật nào sau đây KHÔNG phải Khối hộp chữ nhật?', ans: 'Quả cam 🍊', opts: ['Quả cam 🍊', 'Hộp sữa tươi 🧃', 'Quyển sách 📕', 'Viên gạch 🧱'] }
        ],
        5: [
          { svgKind: 'house3d', q: 'Ngôi nhà đồ chơi được ghép từ 2 hình khối nào?', ans: 'Khối lập phương + Khối chóp', opts: ['Khối lập phương + Khối chóp', 'Khối cầu + Khối trụ', '2 Khối cầu', 'Khối trụ + Khối tròn'] },
          { svgKind: 'rocket3d', q: 'Chiếc tên lửa đồ chơi được ghép từ Khối trụ và khối nào ở đỉnh?', ans: 'Khối nón', opts: ['Khối nón', 'Khối cầu', 'Khối lập phương', 'Khối hộp chữ nhật'] },
          { svgKind: 'cube', q: 'Khối lập phương có bao nhiêu ĐỈNH nhọn ở các góc?', ans: '8 đỉnh', opts: ['8 đỉnh', '6 đỉnh', '4 đỉnh', '12 đỉnh'] },
          { svgKind: 'cone', q: 'Khối nón có mấy đỉnh nhọn ở phía trên cùng?', ans: '1 đỉnh nhọn', opts: ['1 đỉnh nhọn', '2 đỉnh nhọn', '4 đỉnh nhọn', '0 đỉnh nhọn'] }
        ],
        6: [
          { svgKind: 'cylinder', q: 'Nếu nhìn thẳng TỪ TRÊN XUỐNG một Khối trụ đang đứng, ta thấy hình gì?', ans: 'Hình tròn', opts: ['Hình tròn', 'Hình vuông', 'Hình tam giác', 'Hình chữ nhật'] },
          { svgKind: 'cube', q: 'Nếu nhìn thẳng TỪ TRÊN XUỐNG một Khối lập phương, ta thấy hình gì?', ans: 'Hình vuông', opts: ['Hình vuông', 'Hình tròn', 'Hình tam giác', 'Hình lục giác'] },
          { emoji: '⚽  🍊  🎱  🎲', q: 'Tìm vật KHÁC LOẠI về hình khối trong 4 vật sau:', ans: '🎲 Xúc xắc (Khối lập phương)', opts: ['🎲 Xúc xắc (Khối lập phương)', '⚽ Quả bóng', '🍊 Quả cam', '🎱 Bi da'] },
          { emoji: '🥫  🥤  🔋  🍦', q: 'Tìm vật KHÁC LOẠI về hình khối trong 4 vật sau:', ans: '🍦 Kem ốc quế (Khối nón)', opts: ['🍦 Kem ốc quế (Khối nón)', '🥫 Lon đồ hộp', '🥤 Cốc tròn', '🔋 Cục pin'] }
        ]
      };
      const pool = banks[tier] || banks[1];
      const it = pool[(idx + CFG.day) % pool.length];
      return {
        engine: 'shape_solid',
        svgKind: it.svgKind || null,
        emoji: it.emoji || null,
        answer: it.ans,
        choices: shuffle(it.opts.slice(0, CHOICE_COUNT).includes(it.ans) ? it.opts.slice(0, CHOICE_COUNT) : [it.ans, ...it.opts.filter(x => x !== it.ans).slice(0, CHOICE_COUNT - 1)]),
        prompt: it.q,
        voiceKey: 'count'
      };
    }

    // 1. TENFRAME & MAKE-A-TEN / BREAK-A-TEN
    if (engine === 'tenframe_bond') {
      if (mode === 'bond10') {
        const a = randInt(1, 9), ans = 10 - a;
        return {
          engine, mode, a, ans, answer: ans,
          choices: numChoices(ans, 1, 9),
          prompt: `Khung 10 đang có ${a} quả táo. Cần thêm mấy quả nữa để tròn đúng 10 quả?`,
          voiceKey: 'split'
        };
      }
      if (mode === 'make10_add') {
        const a = randInt(6, 9);
        const minB = Math.max(11 - a, 2);
        const maxB = Math.min(9, maxV - a);
        const b = randInt(minB, Math.max(minB, maxB));
        const ans = a + b;
        return {
          engine, mode, a, b, answer: ans,
          choices: numChoices(ans, 11, maxV),
          prompt: `Gộp qua mốc 10: ${a} quả táo 🍎 thêm ${b} quả cam 🍊 thành tất cả bao nhiêu quả?`,
          voiceKey: 'combine'
        };
      }
      if (mode === 'break10_sub') {
        const total = randInt(Math.max(11, minV), Math.min(18, maxV));
        const sub = randInt(total - 9, Math.min(9, total - 3));
        const ans = total - sub;
        return {
          engine, mode, total, sub, answer: ans,
          choices: numChoices(ans, 2, 12),
          prompt: `Tách qua mốc 10: Có ${total} quả táo, tặng Gấu Nâu ${sub} quả. Còn lại mấy quả?`,
          voiceKey: 'split'
        };
      }
      // default subitize 11-20 on double ten-frame
      const val = randInt(Math.max(11, minV), Math.min(20, maxV));
      return {
        engine, mode: 'double_tf', val, answer: val,
        choices: numChoices(val, 10, 20),
        prompt: 'Nhìn nhanh 2 Khung 10 xem có tất cả bao nhiêu quả táo nhé!',
        voiceKey: 'count'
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
      const dirTxt = delta > 0 ? `nhảy tiến thêm +${delta} bước` : `nhảy lùi ${Math.abs(delta)} bước (${delta})`;
      return {
        engine, start, delta, answer: ans,
        choices: numChoices(ans, Math.max(0, minV - 5), maxV + 5, CHOICE_COUNT, Math.abs(delta) >= 5 ? 5 : 1),
        prompt: `Thỏ Bông đang ở ô số ${start}, ${dirTxt} thì tới ô số mấy?`,
        voiceKey: delta > 0 ? 'next1' : (delta === -2 ? 'prev2' : 'prev1')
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
          prompt: `Tìm số bí ẩn trong dấu hỏi chấm: ${a} + ? = ${total}`,
          voiceKey: 'combine'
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
          voiceKey: 'combine'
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
          voiceKey: 'split'
        };
      }
      // balance: a + b = c + ?
      const sum = randInt(Math.max(10, minV), maxV);
      const a = randInt(3, sum - 3), b = sum - a;
      let c = randInt(2, sum - 2);
      if (c === a || c === b) c = Math.max(1, c - 1);
      const ans = sum - c;
      return {
        engine, mode: 'balance', expr: `${a} + ${b}  =  ${c} + ❓`, answer: ans,
        choices: numChoices(ans, 1, sum - 1),
        prompt: `Làm cân thăng bằng: ${a} + ${b} bằng ${c} cộng với số nào?`,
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
          choices: ['>', '<', '='],
          prompt: `Tính nhanh vế trái rồi chọn dấu so sánh: (${a} + ${b})  ?  ${right}`,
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
        choices: ['>', '<', '='],
        prompt: `Cá Sấu so sánh: giữa ${left} và ${right}, chọn dấu >, < hay = nhé!`,
        voiceKey: 'compare'
      };
    }

    // 5. ARITHMETIC (ADD/SUB UP TO 100, 3-TERM, DOUBLES, HALVES)
    if (engine === 'arith') {
      if (mode === 'add_20' || mode === 'add_no_carry' || mode === 'add_tens' || mode === 'add_2d1d' || mode === 'add_2d_tens') {
        let a, b;
        if (mode === 'add_tens') {
          a = randInt(1, Math.floor(maxV / 10) - 1) * 10;
          b = randInt(1, Math.floor((maxV - a) / 10)) * 10;
        } else if (mode === 'add_2d1d') {
          const tens = randInt(Math.max(1, Math.floor(minV / 10)), Math.floor(maxV / 10) - 1);
          const u1 = randInt(1, 5);
          b = randInt(2, 9 - u1);
          a = tens * 10 + u1;
        } else if (mode === 'add_2d_tens') {
          const t1 = randInt(1, Math.floor(maxV / 10) - 2);
          const u1 = randInt(1, 9);
          a = t1 * 10 + u1;
          b = randInt(1, Math.floor((maxV - a) / 10)) * 10;
        } else if (mode === 'add_no_carry') {
          const t1 = randInt(1, 5), t2 = randInt(1, Math.min(4, Math.floor(maxV / 10) - t1));
          const u1 = randInt(1, 5), u2 = randInt(1, 9 - u1);
          a = t1 * 10 + u1; b = t2 * 10 + u2;
        } else {
          a = randInt(Math.max(4, minV - 6), Math.min(12, maxV - 3));
          b = randInt(3, Math.min(9, maxV - a));
        }
        const ans = a + b;
        return {
          engine, mode, expr: `${a} + ${b} = ?`, answer: ans,
          choices: numChoices(ans, Math.max(2, ans - 10), maxV + 5, CHOICE_COUNT, mode === 'add_tens' ? 10 : 1),
          prompt: `Tính nhẩm siêu tốc: ${a} + ${b} bằng bao nhiêu?`,
          voiceKey: 'combine'
        };
      }
      if (mode === 'sub_20' || mode === 'sub_no_borrow' || mode === 'sub_tens' || mode === 'sub_2d1d' || mode === 'sub_2d_tens') {
        let a, b;
        if (mode === 'sub_tens') {
          a = randInt(2, Math.floor(maxV / 10)) * 10;
          b = randInt(1, a / 10 - 1) * 10;
        } else if (mode === 'sub_2d1d') {
          const tens = randInt(2, Math.floor(maxV / 10));
          const u1 = randInt(4, 9);
          b = randInt(2, u1 - 1);
          a = tens * 10 + u1;
        } else if (mode === 'sub_2d_tens') {
          const t1 = randInt(2, Math.floor(maxV / 10));
          const u1 = randInt(1, 9);
          a = t1 * 10 + u1;
          b = randInt(1, t1 - 1) * 10;
        } else if (mode === 'sub_no_borrow') {
          const t1 = randInt(3, Math.floor(maxV / 10)), t2 = randInt(1, t1 - 1);
          const u1 = randInt(4, 9), u2 = randInt(1, u1 - 1);
          a = t1 * 10 + u1; b = t2 * 10 + u2;
        } else {
          a = randInt(Math.max(11, minV), maxV);
          b = randInt(3, Math.min(9, a - 2));
        }
        const ans = a - b;
        return {
          engine, mode, expr: `${a} − ${b} = ?`, answer: ans,
          choices: numChoices(ans, 0, maxV, CHOICE_COUNT, mode === 'sub_tens' ? 10 : 1),
          prompt: `Tính nhẩm phép trừ: ${a} − ${b} còn lại bao nhiêu?`,
          voiceKey: 'split'
        };
      }
      if (mode === 'add3') {
        const a = randInt(2, 6), b = randInt(2, 5), c = randInt(1, Math.max(2, maxV - a - b));
        const ans = a + b + c;
        return {
          engine, mode, expr: `${a} + ${b} + ${c} = ?`, answer: ans,
          choices: numChoices(ans, 5, maxV + 3),
          prompt: `Cộng liên tiếp 3 số: ${a} + ${b} + ${c} bằng mấy?`,
          voiceKey: 'combine'
        };
      }
      if (mode === 'sub3') {
        const a = randInt(10, maxV), b = randInt(2, 5), c = randInt(1, Math.min(5, a - b - 1));
        const ans = a - b - c;
        return {
          engine, mode, expr: `${a} − ${b} − ${c} = ?`, answer: ans,
          choices: numChoices(ans, 0, maxV),
          prompt: `Trừ liên tiếp 2 bước: ${a} − ${b} − ${c} còn mấy?`,
          voiceKey: 'split'
        };
      }
      if (mode === 'doubles') {
        const n = randInt(minV, maxV);
        const ans = n * 2;
        return {
          engine, mode, expr: `${n} + ${n} = ?`, answer: ans,
          choices: numChoices(ans, 4, maxV * 2 + 4, CHOICE_COUNT, 2),
          prompt: `Gấp đôi thần tốc: ${n} cộng ${n} bằng bao nhiêu?`,
          voiceKey: 'combine'
        };
      }
      // halves
      const half = randInt(minV, maxV);
      const total = half * 2;
      return {
        engine, mode: 'halves', expr: `Chia đều ${total} quả cho 2 bạn 🐰 🐻`, answer: half,
        choices: numChoices(half, 1, maxV + 2),
        prompt: `Chia đôi công bằng: có ${total} quả táo chia đều cho 2 bạn, mỗi bạn được mấy quả?`,
        voiceKey: 'split'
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
        prompt: `Đếm số bó chục (mỗi bó 10 quả) và quả lẻ — tất cả có bao nhiêu quả táo?`,
        voiceKey: 'count'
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
      else start = randInt(Math.max(minV, Math.abs(step) * 3 + 2), maxV);
      const seq = [start, start + step, start + step * 2, start + step * 3];
      const ans = seq[3];
      return {
        engine, mode: 'seq', seq: [seq[0], seq[1], seq[2], '❓'], step, answer: ans,
        choices: numChoices(ans, 0, maxV + 10, CHOICE_COUNT, Math.abs(step) >= 5 ? 5 : 1),
        prompt: `Tìm quy luật dãy số (${step > 0 ? '+' + step : step}) rồi điền số tiếp theo vào dấu hỏi chấm!`,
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
          voiceKey: 'split'
        };
      }
      const groupSizes = spec.groupSizes || [2, 3];
      const per = pick(groupSizes);
      const groups = randInt(2, Math.min(6, Math.floor(maxV / per)));
      const ans = groups * per;
      return {
        engine, mode: 'mult', groups, per, answer: ans,
        choices: numChoices(ans, per, maxV + 5, CHOICE_COUNT, per >= 5 ? 5 : 1),
        prompt: `Có ${groups} giỏ táo, mỗi giỏ có ${per} quả. Tất cả có bao nhiêu quả táo?`,
        voiceKey: 'combine'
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
          prompt: `Đồng hồ đang chỉ ${hour}:00. Sau 1 giờ nữa sẽ là mấy giờ?`,
          voiceKey: 'next1'
        };
      }
      const ans = fmt(hour, half);
      const opts = new Set([ans]);
      while (opts.size < CHOICE_COUNT) opts.add(fmt(randInt(1, 12), half));
      return {
        engine, mode, hour, half, answer: ans, choices: shuffle(Array.from(opts)),
        prompt: half ? 'Nhìn kim ngắn và kim dài: Đồng hồ đang chỉ mấy giờ rưỡi?' : 'Nhìn đồng hồ thật kỹ: Bây giờ là mấy giờ đúng?',
        voiceKey: 'count'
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
          prompt: `Mua ${it.n} giá ${price}k, đưa cô bán hàng ${pay}k. Được thối lại bao nhiêu?`,
          voiceKey: 'split'
        };
      }
      const it1 = items[idx % items.length], it2 = items[(idx + 2) % items.length];
      const p1 = randInt(2, 8), p2 = randInt(2, 8);
      const ans = p1 + p2;
      return {
        engine, mode: 'total', it1, it2, p1, p2, answer: `${ans}k`,
        choices: numChoices(ans, 4, 20).map(v => `${v}k`),
        prompt: `Mua ${it1.n} (${p1}k) và ${it2.n} (${p2}k). Hết tất cả bao nhiêu tiền?`,
        voiceKey: 'combine'
      };
    }

    // 11. GEOMETRY, CUBES, SYMMETRY, RULER & BALANCE SCALE
    if (engine === 'geo_measure') {
      if (mode === 'polygons') {
        const bank = [
          { name: 'Tam giác', sides: 3, svg: '<polygon points="60,12 108,104 12,104" fill="#fb7185" stroke="#be123c" stroke-width="5"/>' },
          { name: 'Hình vuông', sides: 4, svg: '<rect x="16" y="16" width="88" height="88" fill="#38bdf8" stroke="#0369a1" stroke-width="5"/>' },
          { name: 'Ngũ giác', sides: 5, svg: '<polygon points="60,10 108,46 90,104 30,104 12,46" fill="#34d399" stroke="#047857" stroke-width="5"/>' },
          { name: 'Lục giác', sides: 6, svg: '<polygon points="60,10 104,35 104,85 60,110 16,85 16,35" fill="#fbbf24" stroke="#b45309" stroke-width="5"/>' }
        ];
        const it = bank[idx % bank.length];
        return {
          engine, mode, item: it, answer: it.sides, choices: shuffle([3, 4, 5, 6]).slice(0, CHOICE_COUNT).includes(it.sides) ? shuffle([3, 4, 5, 6]) : [3, 4, 5, 6],
          prompt: `Đếm thật kỹ xem ${it.name} này có tất cả mấy cạnh nhé!`,
          voiceKey: 'count'
        };
      }
      if (mode === 'cubes') {
        const cols = [randInt(1, 3), randInt(2, 4), randInt(1, 3)];
        const ans = cols.reduce((a, b) => a + b, 0);
        return {
          engine, mode, cols, answer: ans, choices: numChoices(ans, 3, 12),
          prompt: 'Đếm thật tinh xem tháp gỗ 3D được xếp từ bao nhiêu khối lập phương?',
          voiceKey: 'count'
        };
      }
      if (mode === 'symmetry') {
        const bank = [
          { q: 'Ghép 2 hình Tam giác vuông bằng nhau tạo thành hình gì?', icon: '📐 + 📐 = ?', ans: 'Hình vuông / Chữ nhật', opts: ['Hình vuông / Chữ nhật', 'Hình tròn', 'Hình ngôi sao', 'Hình bầu dục'] },
          { q: 'Gấp đôi một tờ giấy Hình vuông theo đường chéo, mở ra ta thấy mấy hình tam giác?', icon: '🟦 ✂️', ans: '2 hình tam giác', opts: ['2 hình tam giác', '3 hình tam giác', '4 hình tròn', '1 hình tròn'] },
          { q: 'Cắt đôi chiếc bánh Hình tròn qua tâm, ta được 2 nửa giống hệt nhau gọi là gì?', icon: '🍕 ✂️', ans: 'Nửa hình tròn', opts: ['Nửa hình tròn', 'Hình vuông', 'Hình tam giác', 'Hình lục giác'] },
          { q: 'Hình nào có thể lăn tròn trơn tru trên sàn nhà?', icon: '⚽ 🧊 📦', ans: 'Khối cầu ⚽', opts: ['Khối cầu ⚽', 'Khối lập phương 🧊', 'Khối hộp chữ nhật 📦', 'Kim tự tháp 🔺'] }
        ];
        const it = bank[idx % bank.length];
        return { engine, mode, item: it, answer: it.ans, choices: shuffle(it.opts.slice(0, CHOICE_COUNT)), prompt: it.q, voiceKey: 'count' };
      }
      if (mode === 'ruler') {
        const a = randInt(2, 8), b = randInt(2, 8), ans = a + b;
        return {
          engine, mode, a, b, answer: `${ans} cm`,
          choices: numChoices(ans, 4, 18).map(v => `${v} cm`),
          prompt: `Nối băng giấy dài ${a} cm với băng giấy dài ${b} cm. Tổng độ dài là bao nhiêu?`,
          voiceKey: 'combine'
        };
      }
      // balance scale logic
      const bank = [
        { visual: '🍉 > 🍍   và   🍍 > 🍎', q: 'Dưa hấu nặng hơn Dứa, Dứa nặng hơn Táo. Quả nào NẶNG NHẤT?', ans: '🍉 Dưa hấu', opts: ['🍉 Dưa hấu', '🍍 Dứa', '🍎 Táo'] },
        { visual: '🐻 > 🦊   và   🦊 > 🐰', q: 'Gấu nặng hơn Cáo, Cáo nặng hơn Thỏ. Bạn nào NHẸ NHẤT?', ans: '🐰 Thỏ', opts: ['🐰 Thỏ', '🦊 Cáo', '🐻 Gấu'] },
        { visual: '1 🍉 = 2 🍍   và   1 🍍 = 3 🍎', q: '1 quả Dưa hấu nặng bằng 2 quả Dứa, mỗi quả Dứa bằng 3 quả Táo. 1 Dưa hấu bằng mấy Táo?', ans: '6 quả táo', opts: ['6 quả táo', '5 quả táo', '4 quả táo', '3 quả táo'] }
      ];
      const it = bank[idx % bank.length];
      return { engine, mode: 'scale', item: it, answer: it.ans, choices: shuffle(it.opts), prompt: it.q, voiceKey: 'compare' };
    }

    // 12. WORD PROBLEMS, BAR CHARTS & LOGIC PUZZLES
    if (engine === 'word_logic') {
      if (mode === 'word_1step') {
        const isAdd = idx % 2 === 0;
        const a = randInt(8, Math.min(20, maxV - 5));
        const b = randInt(3, 9);
        const ans = isAdd ? a + b : a - b;
        const story = isAdd
          ? `Thỏ Bông hái được ${a} quả táo 🍎, Sóc Nhỏ tặng thêm ${b} quả nữa. Hỏi Thỏ Bông có tất cả mấy quả?`
          : `Gấu Nâu có ${a} chiếc bánh 🧁, Gấu mời các bạn ăn hết ${b} chiếc. Hỏi Gấu còn lại mấy chiếc?`;
        return { engine, mode, story, answer: ans, choices: numChoices(ans, 1, maxV + 5), prompt: story, voiceKey: isAdd ? 'combine' : 'split' };
      }
      if (mode === 'word_more_less') {
        const more = idx % 2 === 0;
        const a = randInt(8, 18), diff = randInt(3, 7);
        const ans = more ? a + diff : a - diff;
        const story = more
          ? `Gấu Nâu có ${a} quả táo 🍎. Sóc Nhỏ có NHIỀU HƠN Gấu ${diff} quả. Hỏi Sóc Nhỏ có mấy quả?`
          : `Thỏ Bông có ${a} bông hoa 🌸. Gấu Nâu có ÍT HƠN Thỏ ${diff} bông. Hỏi Gấu Nâu có mấy bông?`;
        return { engine, mode, story, answer: ans, choices: numChoices(ans, 1, 28), prompt: story, voiceKey: 'compare' };
      }
      if (mode === 'word_2step') {
        const a = randInt(10, 18), b = randInt(3, 6), c = randInt(2, 7);
        const ans = a - b + c;
        const story = `Giỏ táo có ${a} quả 🍎. Thỏ Bông tặng Gấu ${b} quả, rồi lại hái thêm ${c} quả nữa. Bây giờ giỏ có mấy quả?`;
        return { engine, mode, story, answer: ans, choices: numChoices(ans, 2, 25), prompt: story, voiceKey: 'combine' };
      }
      if (mode === 'bar_chart') {
        const v1 = randInt(4, 9), v2 = randInt(2, 8), v3 = randInt(3, 10);
        const vals = [v1, v2, v3];
        const maxVal = Math.max(...vals), minVal = Math.min(...vals);
        const ans = maxVal - minVal;
        return {
          engine, mode, vals, answer: ans, choices: numChoices(ans, 0, 9),
          prompt: `Nhìn biểu đồ số quả của 3 bạn: Bạn nhiều nhất hơn bạn ít nhất mấy quả?`,
          voiceKey: 'compare'
        };
      }
      // sudoku / rank logic
      const bank = [
        { visual: 'Hàng 3 bạn: 🐰 đứng ĐẦU, 🐻 đứng CUỐI', q: 'Có 3 bạn Thỏ 🐰, Sóc 🐿️, Gấu 🐻 xếp hàng. Thỏ đứng đầu, Gấu đứng cuối. Ai đứng GIỮA?', ans: '🐿️ Sóc Nhỏ', opts: ['🐿️ Sóc Nhỏ', '🐰 Thỏ Bông', '🐻 Gấu Nâu'] },
        { visual: 'Ô vuông 3×3: mỗi hàng đủ 🍎 🍊 🍓\nHàng dưới đã có: 🍎   🍓   ❓', q: 'Mỗi hàng phải có đủ 🍎, 🍊, 🍓 không trùng nhau. Ô ❓ là quả gì?', ans: '🍊 Cam', opts: ['🍊 Cam', '🍎 Táo', '🍓 Dâu'] },
        { visual: 'Xếp hàng: trước mặt Thỏ có 3 bạn, sau lưng Thỏ có 2 bạn', q: 'Trước mặt Thỏ Bông có 3 bạn, sau lưng có 2 bạn. Tính cả Thỏ Bông thì hàng có tất cả mấy bạn?', ans: '6 bạn', opts: ['6 bạn', '5 bạn', '7 bạn', '4 bạn'] }
      ];
      const it = bank[idx % bank.length];
      return { engine, mode: 'logic', item: it, answer: it.ans, choices: shuffle(it.opts), prompt: it.q, voiceKey: 'count' };
    }

    // 13. RECORD (MIC SKIP-COUNTING)
    const target = spec.target || 20;
    const step = spec.step || 2;
    return {
      engine: 'record', target, step, answer: 'DONE', choices: [],
      prompt: `Bấm Micro 🎤 và đọc to dãy đếm nhảy cách ${step} đến ${target} cùng Thỏ Bông nhé!`,
      voiceKey: 'record'
    };
  }

  // =========================================================
  // BUILD DOM STRUCTURE
  // =========================================================
  const nextHref = CFG.day < 60 ? `ngay-${String(CFG.day + 1).padStart(2, '0')}.html` : 'index.html';
  const nextLabel = CFG.day < 60 ? `Sang Ngày ${String(CFG.day + 1).padStart(2, '0')} ➡️` : '🏆 Về Bản Đồ 60 Ngày';
  document.title = `Ngày ${String(CFG.day).padStart(2, '0')}: ${CFG.title} • Vườn Toán 3D`;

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
        <a href="index.html" title="Về bản đồ 60 ngày"
          class="toy-btn flex items-center justify-center w-11 h-11 rounded-2xl bg-amber-400 border-b-4 border-amber-600 text-2xl shrink-0 no-underline">🏠</a>
        <div class="w-11 h-11 shrink-0 bunny-float">
          <img src="assets/images/tho_bong_3d.jpg" alt="Thỏ Bông 3D" class="w-full h-full avatar-3d" />
        </div>
        <div class="truncate">
          <h1 class="text-base sm:text-xl font-black text-rose-600 leading-tight truncate">Ngày ${String(CFG.day).padStart(2, '0')} • ${CFG.title}</h1>
          <p class="text-xs font-extrabold text-amber-700 truncate">Cấp độ ${CFG.day}/60 • Giai đoạn ${CFG.phase} • Tăng độ khó mỗi ngày</p>
        </div>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <span class="hidden sm:inline-flex items-center gap-1 px-3 h-11 rounded-2xl bg-amber-100 border-2 border-amber-300 text-amber-900 font-black text-sm">
          ⏱️ <span id="sessionClockText">30:00</span>
        </span>
        <button id="btnToggleMusic" type="button" class="toy-btn flex items-center justify-center w-11 h-11 rounded-2xl bg-amber-100 border-2 border-amber-300 border-b-4 text-2xl">🎵</button>
        <button id="btnToggleVoice" type="button" class="toy-btn flex items-center justify-center w-11 h-11 rounded-2xl bg-sky-100 border-2 border-sky-300 border-b-4 text-2xl">🔊</button>
      </div>
    </div>
  </header>

  <main class="flex-1 w-full max-w-4xl mx-auto px-3 sm:px-5 py-4 flex flex-col gap-4">
    <nav id="partStepper" class="glass-panel-3d rounded-2xl p-2 grid grid-cols-5 gap-1.5 text-center"></nav>

    <section id="viewIntro" class="glass-panel-3d rounded-3xl p-5 sm:p-7 flex flex-col items-center text-center gap-4 animate-pop">
      <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-100 border-2 border-rose-300 text-rose-700 font-black text-sm">
        🚀 CẤP ĐỘ ${CFG.day}/60 • ${CFG.levelBadge}
      </div>
      <div class="w-28 h-28 sm:w-32 sm:h-32 bunny-float">
        <img src="assets/images/tho_bong_3d.jpg" alt="Thỏ Bông 3D" class="w-full h-full avatar-3d" />
      </div>
      <h2 class="text-2xl sm:text-3xl font-black text-amber-900">${CFG.icon} ${CFG.title}</h2>
      <p class="text-base sm:text-lg font-extrabold text-amber-800 max-w-xl leading-snug">${CFG.subtitle}</p>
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
        🚀 Bắt đầu Ngày ${String(CFG.day).padStart(2, '0')} cùng Su Chin!
      </button>
    </section>

    <section id="viewLesson" class="hidden flex-col gap-4">
      <div class="glass-panel-3d rounded-3xl p-4 sm:p-6 flex flex-col gap-4 relative overflow-hidden">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span id="partBadge" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-900 font-black text-sm"></span>
          <div id="starsBar" class="flex items-center gap-1 text-xl"></div>
        </div>
        <div class="flex items-center gap-3 bg-white/85 rounded-2xl p-3 border-2 border-amber-200 shadow-sm">
          <button id="btnReplayPrompt" type="button" title="Nghe lại"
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
        Su Chin đứng dậy vươn vai thật cao, vỗ tay ${Math.min(10, 4 + (CFG.day % 6))} cái và hít thở sâu trước khi vào Phần 4 Thử thách nhé!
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
      <h2 id="sumTitle" class="text-2xl sm:text-4xl font-black text-rose-600">Su Chin Xuất Sắc!</h2>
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
        <p class="text-sm font-bold text-sky-950 mt-1">${CFG.parentTip}</p>
      </div>
      <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button id="btnReplayDay" type="button"
          class="toy-btn px-6 py-3.5 rounded-2xl bg-amber-100 border-2 border-amber-300 border-b-4 text-amber-900 font-black text-lg">
          🔄 Chơi lại Ngày ${String(CFG.day).padStart(2, '0')}
        </button>
        <a href="${nextHref}"
          class="toy-btn shine-3d px-7 py-3.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 border-b-4 border-emerald-800 text-white font-black text-lg no-underline">
          ${nextLabel}
        </a>
      </div>
    </section>
  </main>`;

  // =========================================================
  // AUDIO ENGINE (BGM + STUDIO VOICE + APPLAUSE + MIC)
  // =========================================================
  let audioCtx = null, bgmAudio = null, currentVoiceAudio = null, voiceToken = 0;
  let mediaRecorder = null, micStream = null, micChunks = [], recAudioUrl = null;
  const state = {
    activePart: 0, questions: [], qIndex: 0,
    isLocked: false, answeredRight: false, wrongAttempts: 0,
    totalFirstTryRight: 0, totalWrongQ: 0, totalAnswered: 0,
    musicOn: true, voiceOn: true,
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
      bgmAudio.volume = 0.24;
    }
    bgmAudio.play().catch(() => {});
  }
  function setBgmDuck(mode) {
    if (!bgmAudio) return;
    if (!state.musicOn) { bgmAudio.pause(); return; }
    if (mode === 'mute') bgmAudio.volume = 0;
    else if (mode === 'duck') bgmAudio.volume = 0.08;
    else bgmAudio.volume = 0.24;
  }

  function playPopSfx() {
    const ctx = getAudioCtx(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(520, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.07);
    g.gain.setValueAtTime(0.11, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.09);
  }

  function playCorrectJingle() {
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
    const ctx = getAudioCtx(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(300, ctx.currentTime);
    o.frequency.linearRampToValueAtTime(220, ctx.currentTime + 0.2);
    g.gain.setValueAtTime(0.13, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.23);
  }

  function playApplause(dur = 1.6) {
    const ctx = getAudioCtx(); if (!ctx) return;
    const n = Math.floor(dur * 16);
    for (let i = 0; i < n; i++) {
      const t = ctx.currentTime + (i / 16) + Math.random() * 0.04;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.07), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let j = 0; j < data.length; j++) data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (ctx.sampleRate * 0.015));
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100 + Math.random() * 900; bp.Q.value = 1.4;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      src.connect(bp); bp.connect(g); g.connect(ctx.destination); src.start(t);
    }
  }

  function stopVoice() {
    voiceToken++;
    if (currentVoiceAudio) { try { currentVoiceAudio.pause(); } catch (e) {} currentVoiceAudio = null; }
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    setBgmDuck('normal');
  }

  function playVoiceSeq(keys, onDone) {
    stopVoice();
    if (!state.voiceOn) { if (onDone) onDone(); return; }
    const myTok = voiceToken;
    const valid = keys.filter(k => VOICE_CLIPS[k]);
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
      audio.play().catch(next);
    }
    next();
  }

  function playPromptVoice(q, onDone) {
    if (!state.voiceOn) { if (onDone) onDone(); return; }
    playVoiceSeq([q.voiceKey || 'count'], onDone);
  }

  function clearAutoNext() { if (state.autoNextTimer) { clearTimeout(state.autoNextTimer); state.autoNextTimer = null; } }
  function clearRemind() { if (state.remindTimer) { clearTimeout(state.remindTimer); state.remindTimer = null; } }
  function arm5SecondReminder() {
    clearRemind();
    state.remindTimer = setTimeout(() => {
      if (state.activePart !== 1 && state.activePart !== 2 && state.activePart !== 4) return;
      if (state.answeredRight || state.isLocked) return;
      showToast('🐰', 'Su Chin ơi, quay lại chọn đáp án cùng Thỏ Bông nào!', 'amber');
      playVoiceSeq([pick(['remind1', 'remind2'])]);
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

  function syncNextBtn(unlocked) {
    els.btnNextQuestion.disabled = !unlocked;
    if (unlocked) {
      els.btnNextQuestion.className = 'toy-btn shine-3d next-q-btn-3d px-8 py-3.5 rounded-2xl font-black text-lg sm:text-xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 text-amber-950 border-b-4 border-amber-700';
      els.btnNextQuestion.textContent = '➡️ Câu tiếp theo (tự qua sau 3 giây)';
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
      const done = state.activePart > p.id, active = state.activePart === p.id;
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
    state.activePart = partId;
    renderStepper();
    if (partId === 3) {
      showOnlyView(els.viewBreak);
      let sec = 120;
      clearInterval(state.breakTimer);
      state.breakTimer = setInterval(() => {
        if (sec > 0) sec--;
        els.breakClockText.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
      }, 1000);
      return;
    }
    if (partId === 5) { clearInterval(state.breakTimer); showSummary(); return; }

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
          <div class="flex flex-wrap justify-center gap-3">${renderTenFrameHtml(10, q.a)}${renderTenFrameHtml(q.a + q.b - 10, 0)}</div>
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
      const pts = [];
      const base = q.delta > 0 ? q.start - step : q.answer - step;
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
          ${Array.from({length: gCount}).map(() => `<div class="p-3 rounded-2xl bg-amber-50 border-3 border-amber-400 shadow flex flex-col items-center min-w-[78px]">
            <div class="flex flex-wrap justify-center gap-0.5 max-w-[72px]">${q.mode === 'share' ? '<span class="text-3xl">❓</span>' : Array.from({length: Math.min(q.per, 10)}).map(() => '<span class="text-lg">🍎</span>').join('')}</div>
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
        st.innerHTML = `<div class="p-5 rounded-3xl bg-white/95 border-4 border-amber-300 shadow"><svg viewBox="0 0 120 120" class="w-36 h-36">${q.item.svg}</svg></div>`;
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
          <img src="assets/images/gau_nau_3d.jpg" class="w-20 h-20 avatar-3d shrink-0"/>
          <p class="text-lg sm:text-xl font-black text-amber-950 text-left leading-snug">${q.story}</p>
        </div>`;
      }
    } else if (q.engine === 'shape_solid') {
      st.innerHTML = `<div class="p-6 rounded-3xl bg-white/95 border-4 border-amber-300 shadow-lg flex flex-col items-center justify-center gap-2">
        ${q.svgKind ? renderSolidSvg(q.svgKind) : `<div class="text-6xl sm:text-7xl tracking-widest">${q.emoji}</div>`}
      </div>`;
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

    // RENDER CHOICES
    els.choicesArea.innerHTML = '';
    const palette = [
      'from-amber-200 to-amber-300 border-amber-500 text-amber-950',
      'from-sky-200 to-sky-300 border-sky-500 text-sky-950',
      'from-emerald-200 to-emerald-300 border-emerald-500 text-emerald-950',
      'from-rose-200 to-rose-300 border-rose-500 text-rose-950'
    ];
    q.choices.forEach((ch, ci) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.choice = String(ch);
      const isLong = String(ch).length > 5;
      btn.className = `toy-btn choice-3d bg-gradient-to-b ${palette[ci % palette.length]} border-b-[6px] rounded-3xl font-black ${
        isLong ? 'px-5 py-3.5 text-lg sm:text-xl min-w-[140px]' : 'min-w-[88px] sm:min-w-[104px] h-20 sm:h-24 px-5 text-3xl sm:text-4xl'
      }`;
      btn.textContent = ch;
      btn.addEventListener('click', () => handleChoice(ch, btn));
      els.choicesArea.appendChild(btn);
    });

    playPromptVoice(q, () => arm5SecondReminder());
  }

  function handleChoice(chosen, btnEl) {
    if (state.isLocked || state.answeredRight) return;
    const q = state.questions[state.qIndex];
    if (String(chosen) === String(q.answer)) {
      state.isLocked = true; state.answeredRight = true;
      clearRemind();
      state.totalAnswered++;
      if (state.wrongAttempts === 0) state.totalFirstTryRight++;
      else state.totalWrongQ++;

      if (btnEl) btnEl.classList.add('ring-4', 'ring-emerald-400', 'scale-105');
      showToast('🎉', 'Chính xác rồi! Su Chin giỏi quá đi!', 'emerald');
      playCorrectJingle(); playApplause(1.5);
      if (typeof confetti === 'function') confetti({ particleCount: 55, spread: 70, origin: { y: 0.65 } });
      playVoiceSeq([pick(['praise1', 'praise2', 'praise3', 'praise4'])]);
      syncNextBtn(true);
      clearAutoNext();
      state.autoNextTimer = setTimeout(() => goNextQuestion(true), AUTO_NEXT_DELAY_MS);
    } else {
      state.wrongAttempts++;
      if (btnEl) { btnEl.classList.add('animate-shake', 'opacity-60'); setTimeout(() => btnEl.classList.remove('animate-shake'), 450); }
      playWrongSfx();
      showToast('💛', 'Chưa đúng rồi, Su Chin tính lại thật kỹ nhé!', 'rose');
      playVoiceSeq([pick(['retry1', 'retry2'])], () => arm5SecondReminder());
      if (state.wrongAttempts >= 2) {
        const rb = els.choicesArea.querySelector(`[data-choice="${String(q.answer).replace(/"/g, '\\"')}"]`);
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
      if (state.activePart === 1) startPart(2);
      else if (state.activePart === 2) startPart(3);
      else if (state.activePart === 4) startPart(5);
    } else { renderQuestion(); }
  }

  function showSummary() {
    showOnlyView(els.viewSummary);
    try { localStorage.setItem(`suchin_day_${String(CFG.day).padStart(2, '0')}_done`, '1'); } catch (e) {}
    const total = Math.max(state.totalAnswered, CFG.part1.count + CFG.part2.count + CFG.part4.count);
    const right = Math.min(total, state.totalFirstTryRight);
    const wrong = Math.max(0, total - right);

    document.getElementById('statCorrectCount').textContent = right;
    document.getElementById('statWrongCount').textContent = wrong;
    document.getElementById('statTotalCount').textContent = total;
    document.getElementById('sumTitle').textContent = wrong === 0 ? 'Su Chin Siêu Xuất Sắc!' : 'Su Chin Giỏi Quá Đi!';
    document.getElementById('sumPraiseBanner').textContent = wrong === 0
      ? `🌟 Tuyệt đối! Su Chin chinh phục Cấp độ ${CFG.day}/60 với ${right}/${total} câu đúng ngay lần đầu!`
      : `👏 Hoan hô Su Chin hoàn thành Cấp độ ${CFG.day}/60! Đúng ngay ${right} câu, làm lại ${wrong} câu — tiến bộ vượt bậc!`;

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
  document.getElementById('btnStartDay').addEventListener('click', () => { ensureBgm(); startSessionClock(); startPart(1); });
  document.getElementById('btnReplayPrompt').addEventListener('click', () => { const q = state.questions[state.qIndex]; if (q) playPromptVoice(q, () => arm5SecondReminder()); });
  els.btnNextQuestion.addEventListener('click', () => goNextQuestion(true));
  document.getElementById('btnFinishBreak').addEventListener('click', () => startPart(4));
  document.getElementById('btnReplayDay').addEventListener('click', () => { state.totalFirstTryRight = 0; state.totalWrongQ = 0; state.totalAnswered = 0; startPart(1); });
  els.btnToggleMusic.addEventListener('click', () => {
    state.musicOn = !state.musicOn; els.btnToggleMusic.textContent = state.musicOn ? '🎵' : '🔕';
    els.btnToggleMusic.classList.toggle('opacity-55', !state.musicOn);
    if (state.musicOn) ensureBgm(); else setBgmDuck('normal');
  });
  els.btnToggleVoice.addEventListener('click', () => {
    state.voiceOn = !state.voiceOn; els.btnToggleVoice.textContent = state.voiceOn ? '🔊' : '🔇';
    els.btnToggleVoice.classList.toggle('opacity-55', !state.voiceOn);
    if (!state.voiceOn) stopVoice();
  });

  renderStepper();
})();
