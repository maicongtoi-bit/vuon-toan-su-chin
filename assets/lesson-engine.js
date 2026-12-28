(() => {
  const CFG = window.DAY_CONFIG;
  const VOICE_CLIPS = window.VOICE_CLIPS || {};
  const AUTO_NEXT_DELAY_MS = 3000;
  const REMIND_DELAY_MS = 5000;

  const PARTS_META = [
    { id: 1, short: '1. Khởi động', icon: '🌱' },
    { id: 2, short: '2. Khám phá', icon: '✨' },
    { id: 3, short: '3. Giải lao', icon: '🤸‍♀️' },
    { id: 4, short: '4. Luyện & Mic', icon: '🎯' },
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

  function numChoices(ans, minV, maxV) {
    const s = new Set([ans]);
    let guard = 0;
    while (s.size < 3 && guard < 80) {
      guard++;
      const c = randInt(Math.max(0, minV), Math.max(maxV, ans + 2));
      if (c !== ans) s.add(c);
    }
    while (s.size < 3) s.add(ans + s.size);
    return shuffle(Array.from(s));
  }

  // =========================================================
  // QUESTION FACTORY FOR ALL 11 WORLD-CURRICULUM ENGINES
  // =========================================================
  function makeQuestion(engine, minV, maxV, subMode, idx) {
    const icons = ['apple', '🍓', '🥕', '🍊', '⭐'];
    const ico = icons[idx % icons.length];

    if (engine === 'subitize') {
      const val = randInt(minV, maxV);
      return {
        engine: 'subitize',
        subMode: subMode || (maxV > 5 ? 'tenframe' : 'dice'),
        val,
        answer: val,
        choices: numChoices(val, minV, maxV),
        prompt: maxV > 5
          ? 'Mắt tinh nhìn nhanh Khung 10 xem có mấy quả táo nhé!'
          : 'Mắt tinh nhìn thật nhanh không cần đếm xem có mấy quả táo nào!',
        voiceKey: 'count'
      };
    }

    if (engine === 'count') {
      const val = randInt(minV, maxV);
      return {
        engine: 'count',
        subMode: subMode || 'normal',
        icon: subMode === 'friends' ? 'apple' : ico,
        val,
        answer: val,
        choices: numChoices(val, minV, maxV),
        prompt: subMode === 'friends'
          ? 'Chạm tặng mỗi bạn thú 1 quả táo rồi chọn tổng số quả nhé!'
          : subMode === 'scatter'
            ? 'Quả táo xếp hơi lộn xộn — Su Chin chạm từng quả để đếm không bỏ sót nhé!'
            : 'Su Chin chạm từng hình để đếm rồi chọn đúng con số nhé!',
        voiceKey: 'count'
      };
    }

    if (engine === 'record') {
      const val = subMode === 'countdown' ? 10 : randInt(minV, maxV);
      return {
        engine: 'record',
        subMode: subMode || 'countup',
        icon: ico,
        val,
        answer: val,
        choices: numChoices(val, Math.max(1, minV), maxV),
        prompt: subMode === 'countdown'
          ? 'Bấm Micro 🎤 đếm ngược từ 10 về 1 để phóng tên lửa rồi chọn số 10 nhé!'
          : 'Su Chin bấm Micro 🎤 đếm thật to rồi chọn đúng số lượng nhé!',
        voiceKey: 'record'
      };
    }

    if (engine === 'compare') {
      const a = randInt(minV, maxV);
      let b = randInt(minV, maxV);
      if (idx % 3 === 1) b = a;
      else if (b === a) b = a < maxV ? a + 1 : Math.max(minV, a - 1);
      const ans = a < b ? '<' : a > b ? '>' : '=';
      return {
        engine: 'compare',
        subMode: subMode || 'symbol',
        left: a,
        right: b,
        answer: ans,
        choices: ['<', '=', '>'],
        prompt: 'Cá Sấu tham ăn luôn há miệng về phía giỏ nhiều táo hơn! Su Chin chọn dấu nào?',
        voiceKey: 'compare'
      };
    }

    if (engine === 'tenframe') {
      const val = randInt(minV, maxV);
      return {
        engine: 'tenframe',
        val,
        answer: val,
        choices: numChoices(val, minV, maxV),
        prompt: val > 10
          ? `Khung 10 đã đầy 10 quả rồi, đếm thêm quả lẻ bên cạnh xem tất cả là mấy nhé!`
          : 'Hàng trên đủ 5 quả táo, Su Chin đếm thêm hàng dưới xem có mấy quả nhé!',
        voiceKey: 'tenframe'
      };
    }

    if (engine === 'split') {
      let total = randInt(Math.max(3, minV), Math.max(4, maxV));
      let give = randInt(1, total - 1);
      if (subMode === 'share2') {
        const evens = [4, 6, 8, 10].filter(n => n >= minV && n <= maxV);
        total = evens.length ? pick(evens) : 6;
        give = total / 2;
      }
      const remain = total - give;
      const ans = subMode === 'missing' ? give : remain;
      return {
        engine: 'split',
        subMode: subMode || 'story',
        total,
        give,
        remain,
        answer: ans,
        choices: numChoices(ans, 1, total - 1),
        prompt: subMode === 'share2'
          ? `Có ${total} quả táo chia đều cho Thỏ Bông và Gấu Nâu. Mỗi bạn được mấy quả nhỉ?`
          : subMode === 'missing'
            ? `Thỏ Bông có ${total} quả, tặng vào giỏ bí mật một số quả nên còn ${remain} quả. Đố bé giỏ bí mật có mấy quả?`
            : `Thỏ Bông có ${total} quả táo, tặng Gấu Nâu ${give} quả. Hỏi Thỏ Bông còn lại mấy quả?`,
        voiceKey: 'split'
      };
    }

    if (engine === 'combine') {
      let partA, partB, total;
      if (subMode === 'make10') {
        partA = randInt(1, 9);
        partB = 10 - partA;
        total = 10;
        return {
          engine: 'combine',
          subMode: 'make10',
          partA,
          partB,
          total: 10,
          answer: partB,
          choices: numChoices(partB, 1, 9),
          prompt: `Khung 10 đã có ${partA} quả táo. Cần thêm mấy quả nữa để đầy tròn 10 quả nhỉ?`,
          voiceKey: 'combine_story'
        };
      } else if (subMode === 'doubles') {
        partA = randInt(1, 5);
        partB = partA;
        total = partA + partB;
      } else {
        total = randInt(Math.max(3, minV), Math.max(5, maxV));
        partA = randInt(1, total - 1);
        partB = total - partA;
      }
      return {
        engine: 'combine',
        subMode: subMode || 'story',
        partA,
        partB,
        total,
        answer: total,
        choices: numChoices(total, 2, Math.max(10, maxV)),
        prompt: subMode === 'doubles'
          ? `Gương thần gấp đôi! Thỏ Bông có ${partA} quả, gương tạo thêm ${partB} quả. Gộp lại có tất cả mấy quả?`
          : `Thỏ Bông có ${partA} quả táo, Sóc Nhỏ có ${partB} quả táo. Gộp chung 2 giỏ có tất cả mấy quả?`,
        voiceKey: 'combine'
      };
    }

    if (engine === 'hop') {
      let delta = 1;
      if (subMode === 'prev1') delta = -1;
      else if (subMode === 'prev2') delta = -2;
      else if (subMode === 'mix1') delta = idx % 2 === 0 ? 1 : -1;
      else if (subMode === 'mixAll') delta = pick([1, -1, -2]);
      const lo = delta === -2 ? Math.max(3, minV) : delta === -1 ? Math.max(2, minV) : Math.max(1, minV);
      const hi = delta === 1 ? Math.min(19, maxV - 1) : Math.min(20, maxV);
      const base = randInt(lo, Math.max(lo, hi));
      const answer = base + delta;
      const dirText = delta === 1 ? 'bước sang phải 1 bước' : delta === -1 ? 'bước sang trái 1 bước' : 'bước sang trái 2 bước';
      return {
        engine: 'hop',
        base,
        delta,
        answer,
        choices: numChoices(answer, Math.max(1, answer - 2), Math.min(20, answer + 2)),
        prompt: `Thỏ Bông đang đứng ở ô số ${base}. Nếu ${dirText} thì Thỏ Bông đứng ở ô số nào nhỉ?`,
        voiceKey: 'hop'
      };
    }

    if (engine === 'pattern') {
      const sets = [
        ['🍎', '🍌', '🍇'],
        ['🍓', '🍊', '🍉'],
        ['🔴', '🟡', '🔵'],
        ['🌸', '🍀', '⭐']
      ];
      const [A, B, C] = pick(sets);
      let seq, ans;
      if (subMode === 'AABB') { seq = [A, A, B, B, A, A]; ans = B; }
      else if (subMode === 'ABB') { seq = [A, B, B, A, B]; ans = B; }
      else if (subMode === 'ABC') { seq = [A, B, C, A, B]; ans = C; }
      else { seq = [A, B, A, B, A]; ans = B; }
      return {
        engine: 'pattern',
        seq,
        answer: ans,
        choices: shuffle([A, B, C]),
        prompt: 'Su Chin nhìn chuỗi quy luật và chọn hình tiếp theo đặt vào dấu ? nhé!',
        voiceKey: 'count'
      };
    }

    if (engine === 'shape') {
      if (subMode === 'spatial') {
        const cases = [
          { scene: '🍎 ở TRÊN chiếc bàn 🪑', visual: '<div class="flex flex-col items-center"><span class="text-5xl animate-bounce">🍎</span><div class="w-40 h-4 bg-amber-600 rounded-full shadow"></div><span class="text-sm font-black text-amber-800 mt-1">Mặt bàn</span></div>', answer: 'Trên', choices: ['Trên', 'Dưới', 'Trong'], prompt: 'Quả táo đỏ đang ở TRÊN hay ở DƯỚI mặt bàn nhỉ?' },
          { scene: '🍎 ở DƯỚI chiếc bàn 🪑', visual: '<div class="flex flex-col items-center"><div class="w-40 h-4 bg-amber-600 rounded-full shadow"></div><span class="text-5xl mt-2">🍎</span></div>', answer: 'Dưới', choices: ['Trên', 'Dưới', 'Ngoài'], prompt: 'Quả táo đang trốn ở TRÊN hay ở DƯỚI mặt bàn nhỉ?' },
          { scene: '🍎 ở TRONG giỏ', visual: '<div class="relative w-32 h-28 rounded-3xl border-4 border-amber-500 bg-amber-100/70 flex items-center justify-center"><span class="text-5xl">🍎</span></div>', answer: 'Trong', choices: ['Trong', 'Ngoài', 'Trên'], prompt: 'Quả táo đang nằm TRONG hay NGOÀI chiếc hộp nhỉ?' },
          { scene: '🍎 ở NGOÀI giỏ', visual: '<div class="flex items-center gap-5"><div class="w-24 h-24 rounded-3xl border-4 border-amber-500 bg-amber-100/50"></div><span class="text-5xl">🍎</span></div>', answer: 'Ngoài', choices: ['Trong', 'Ngoài', 'Dưới'], prompt: 'Quả táo đang nằm TRONG hay NGOÀI chiếc hộp nhỉ?' }
        ];
        const c = cases[idx % cases.length];
        return { engine: 'shape', subMode: 'spatial', visual: c.visual, answer: c.answer, choices: shuffle(c.choices), prompt: c.prompt, voiceKey: 'count' };
      }
      const shapes = [
        { name: 'Tròn', svg: '<svg viewBox="0 0 100 100" class="w-28 h-28"><circle cx="50" cy="50" r="42" fill="#fb7185" stroke="#be123c" stroke-width="6"/></svg>' },
        { name: 'Vuông', svg: '<svg viewBox="0 0 100 100" class="w-28 h-28"><rect x="14" y="14" width="72" height="72" rx="8" fill="#38bdf8" stroke="#0369a1" stroke-width="6"/></svg>' },
        { name: 'Tam giác', svg: '<svg viewBox="0 0 100 100" class="w-28 h-28"><polygon points="50,10 90,86 10,86" fill="#fbbf24" stroke="#b45309" stroke-width="6" stroke-linejoin="round"/></svg>' },
        { name: 'Chữ nhật', svg: '<svg viewBox="0 0 120 90" class="w-36 h-24"><rect x="10" y="16" width="100" height="58" rx="8" fill="#34d399" stroke="#047857" stroke-width="6"/></svg>' }
      ];
      const target = shapes[idx % shapes.length];
      const others = shuffle(shapes.filter(s => s.name !== target.name)).slice(0, 2);
      return {
        engine: 'shape',
        subMode: '2d',
        visual: target.svg,
        answer: target.name,
        choices: shuffle([target.name, others[0].name, others[1].name]),
        prompt: subMode === 'tangram'
          ? 'Ghép các mảnh gỗ lại tạo thành hình gì đây Su Chin ơi?'
          : 'Đố Su Chin đây là hình gì trong kho báu vườn táo?',
        voiceKey: 'count'
      };
    }

    if (engine === 'measure') {
      if (subMode === 'unit') {
        const len = randInt(2, 5);
        return {
          engine: 'measure',
          subMode: 'unit',
          len,
          answer: len,
          choices: numChoices(len, 1, 5),
          prompt: 'Chiếc cầu gỗ dài bằng mấy củ cà rốt xếp nối tiếp nhau nhỉ?',
          voiceKey: 'count'
        };
      }
      if (subMode === 'weight') {
        const items = [
          { heavy: '🍉', light: '🍓', ask: 'heavy', prompt: 'Nhìn cân bập bênh của Gấu Nâu: bên thấp hơn là NẶNG hơn! Quả nào NẶNG hơn?' },
          { heavy: '🎃', light: '🍒', ask: 'heavy', prompt: 'Quả bí ngô và quả anh đào, quả nào NẶNG hơn nhỉ?' },
          { heavy: '🥥', light: '🍃', ask: 'light', prompt: 'Quả dừa và chiếc lá, vật nào NHẸ hơn bay lên cao nhỉ?' }
        ];
        const it = items[idx % items.length];
        const ans = it.ask === 'heavy' ? it.heavy : it.light;
        return {
          engine: 'measure',
          subMode: 'weight',
          heavy: it.heavy,
          light: it.light,
          answer: ans,
          choices: shuffle([it.heavy, it.light, '⚖️']),
          prompt: it.prompt,
          voiceKey: 'compare'
        };
      }
      // Left-Right & Long-Short
      const lr = idx % 2 === 0;
      return {
        engine: 'measure',
        subMode: 'leftright',
        askSide: lr ? 'Phải' : 'Trái',
        answer: lr ? 'Bên Phải 👉' : '👈 Bên Trái',
        choices: ['👈 Bên Trái', 'Ở Giữa', 'Bên Phải 👉'],
        prompt: lr ? 'Quả táo vàng đang ở bên TRÁI hay bên PHẢI của Thỏ Bông nhỉ?' : 'Quả táo vàng đang ở bên TRÁI hay bên PHẢI của Thỏ Bông nhỉ?',
        voiceKey: 'count'
      };
    }

    // Logic / Sorting / Ordinal / Time
    if (subMode === 'ordinal') {
      const pos = randInt(1, 5);
      const animals = ['🐰', '🐻', '🐿️', '🦊', '🐥'];
      return {
        engine: 'logic',
        subMode: 'ordinal',
        animals,
        targetIdx: pos - 1,
        answer: pos,
        choices: numChoices(pos, 1, 5),
        prompt: `Cuộc đua thú rừng! Bạn ${animals[pos - 1]} đang đứng ở vị trí thứ mấy (từ trái sang)?`,
        voiceKey: 'count'
      };
    }
    if (subMode === 'time') {
      const times = [
        { icon: '🌅🪥', label: 'Buổi Sáng', prompt: 'Thỏ Bông thức dậy đánh răng đón mặt trời mọc vào buổi nào?' },
        { icon: '☀️🍚', label: 'Buổi Trưa', prompt: 'Mặt trời lên cao và cả nhà ăn cơm vào buổi nào nhỉ?' },
        { icon: '🌙🛌', label: 'Buổi Tối', prompt: 'Trăng sao lấp lánh và Thỏ Bông đi ngủ vào buổi nào?' }
      ];
      const t = times[idx % times.length];
      return {
        engine: 'logic',
        subMode: 'time',
        icon: t.icon,
        answer: t.label,
        choices: ['Buổi Sáng', 'Buổi Trưa', 'Buổi Tối'],
        prompt: t.prompt,
        voiceKey: 'count'
      };
    }
    // Odd one out / Color sorting
    const oddSets = [
      { items: ['🍎', '🍎', '🥕', '🍎'], ans: '🥕', prompt: 'Trong 4 hình này, món nào KHÁC LOẠI với các bạn còn lại nhỉ?' },
      { items: ['🍓', '🍓', '🍓', '🍌'], ans: '🍌', prompt: 'Đố Su Chin tìm ra quả có MÀU KHÁC BIỆT nhé!' },
      { items: ['🔵', '🔴', '🔵', '🔵'], ans: '🔴', prompt: 'Viên bi nào có màu khác với 3 viên bi còn lại?' },
      { items: ['🐻', '🍎', '🐰', '🐿️'], ans: '🍎', prompt: 'Có 3 bạn thú và 1 loại quả — món nào khác nhóm nhỉ?' }
    ];
    const os = oddSets[idx % oddSets.length];
    return {
      engine: 'logic',
      subMode: 'odd',
      items: shuffle(os.items),
      answer: os.ans,
      choices: shuffle(Array.from(new Set(os.items)).concat(['⭐']).slice(0, 3)),
      prompt: os.prompt,
      voiceKey: 'count'
    };
  }

  function buildPartQuestions(partNum) {
    const spec = partNum === 1 ? CFG.part1 : partNum === 2 ? CFG.part2 : CFG.part4;
    const list = [];
    for (let i = 0; i < spec.count; i++) {
      const eng = Array.isArray(spec.engines) ? spec.engines[i % spec.engines.length] : spec.engine;
      const sm = Array.isArray(spec.subModes) ? spec.subModes[i % spec.subModes.length] : spec.subMode;
      list.push(makeQuestion(eng, spec.minV ?? 1, spec.maxV ?? 5, sm, i));
    }
    return list;
  }

  // =========================================================
  // RENDER SHELL HTML
  // =========================================================
  const nextHref = CFG.day < 60 ? `ngay-${String(CFG.day + 1).padStart(2, '0')}.html` : 'index.html';
  const nextLabel = CFG.day < 60 ? `Sang Ngày ${String(CFG.day + 1).padStart(2, '0')} ➡️` : '🏆 Về Bản Đồ 60 Ngày';
  document.title = `Ngày ${String(CFG.day).padStart(2, '0')}: ${CFG.title} • Vườn Toán 3D`;

  document.body.innerHTML = `
  <svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
    <defs>
      <linearGradient id="appleSkin" x1=".2" y1="0" x2=".55" y2="1"><stop stop-color="#ff8573"/><stop offset=".42" stop-color="#fa3e32"/><stop offset="1" stop-color="#c8162c"/></linearGradient>
      <linearGradient id="basketGrad" x2="0" y2="1"><stop stop-color="#ffc966"/><stop offset="1" stop-color="#d96b1f"/></linearGradient>
      <symbol id="svg-apple" viewBox="0 0 100 100">
        <path fill="url(#appleSkin)" d="M51 26C34 17 9 23 6 49 3 72 22 102 43 95Q50 92 57 95C76 102 95 75 94 51 94 26 70 16 51 26Z"/>
        <path d="M7 48C11 93 44 83 51 82 65 81 80 88 94 50Q95 71 80 88C70 99 63 97 56 95Q50 93 42 95C24 102 2 72 7 48" fill="#a8102b" opacity=".28"/>
        <path d="M40 28Q50 34 61 28" fill="none" stroke="#c6282a" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M50 28Q51 16 43 8" fill="none" stroke="#7c3a21" stroke-width="6.6" stroke-linecap="round"/>
        <path d="M49 21Q52 -1 84 5Q78 26 49 21" fill="#238236"/>
        <path d="M49 21Q52 -1 84 5Q63 9 49 21" fill="#70cc47"/>
        <path d="M18 50Q19 38 31 34" stroke="#ffd8cc" stroke-width="7.5" stroke-linecap="round" fill="none"/>
        <circle cx="18.5" cy="60" r="3.8" fill="#ffb8ab"/>
      </symbol>
      <symbol id="svg-bucket" viewBox="0 0 180 130">
        <path d="M29 60C32 -9 146 -13 151 60" fill="none" stroke="#a6521b" stroke-width="14" stroke-linecap="round"/>
        <path d="M29 56C32 -10 146 -13 151 56" fill="none" stroke="#ffd27d" stroke-width="7" stroke-linecap="round"/>
        <path d="M11 56L23 108Q25 122 41 123H139Q154 122 157 108L170 56Z" fill="url(#basketGrad)" stroke="#a6521b" stroke-width="5"/>
        <rect x="5" y="45" width="170" height="23" rx="11" fill="#ffbe4a" stroke="#a6521b" stroke-width="5"/>
      </symbol>
    </defs>
  </svg>

  <div class="cinema-backdrop" aria-hidden="true">
    <img src="assets/images/bg_orchard_3d.jpg" alt="" class="cinema-bg-img" />
    <div class="cinema-vignette"></div>
    <span class="firefly" style="left:14%;top:70%;--dur:7.2s;--del:0s"></span>
    <span class="firefly" style="left:32%;top:54%;--dur:8.6s;--del:1.1s"></span>
    <span class="firefly" style="left:56%;top:76%;--dur:6.8s;--del:0.5s"></span>
    <span class="firefly" style="left:78%;top:62%;--dur:8.2s;--del:1.8s"></span>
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
          <p class="text-xs font-extrabold text-amber-700 truncate">Giai đoạn ${CFG.phase} • Buổi học 30 phút cùng Thỏ Bông</p>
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

  <main class="flex-1 w-full max-w-4xl mx-auto px-3 py-3.5 sm:px-5 sm:py-5 flex flex-col gap-3.5">
    <div id="partStepper" class="grid grid-cols-5 gap-1.5 sm:gap-2"></div>

    <section id="viewIntro" class="glass-panel-3d rounded-[2.2rem] p-5 sm:p-7 flex flex-col items-center text-center gap-4 animate-pop">
      <div class="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-rose-100 text-rose-600 font-black text-xs sm:text-sm">
        <span>${CFG.icon} NGÀY ${String(CFG.day).padStart(2, '0')} / 60 • GIAI ĐOẠN ${CFG.phase}</span>
      </div>
      <div class="relative w-32 h-32 bunny-float">
        <img src="assets/images/tho_bong_3d.jpg" alt="Thỏ Bông 3D" class="w-full h-full avatar-3d" />
        <span class="absolute -right-2 -bottom-1 text-4xl drop-shadow-md">${CFG.icon}</span>
      </div>
      <div>
        <h2 class="text-2xl sm:text-4xl font-black text-rose-600 leading-tight">${CFG.title}</h2>
        <p class="text-sm sm:text-base font-bold text-amber-900/85 mt-1.5 max-w-xl mx-auto">${CFG.subtitle}</p>
      </div>
      <button id="btnStartDay" type="button"
        class="toy-btn shine-3d next-q-btn-3d mt-1 px-9 py-4 rounded-full bg-gradient-to-b from-amber-300 via-amber-400 to-orange-400 text-amber-950 font-black text-xl sm:text-2xl flex items-center gap-3">
        <span>▶️</span><span>Bắt đầu Ngày ${String(CFG.day).padStart(2, '0')} ngay!</span>
      </button>
    </section>

    <section id="viewPlay" class="hidden flex-col gap-3 flex-1">
      <div class="glass-panel-3d rounded-3xl p-3 flex items-center justify-between gap-2.5">
        <button id="btnReplayPrompt" type="button"
          class="toy-btn flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-sky-500 hover:bg-sky-400 border-b-4 border-sky-700 text-white font-black text-sm sm:text-base shrink-0">
          <span class="text-xl">🔊</span><span class="hidden sm:inline">Nghe lại</span>
        </button>
        <div class="flex-1 flex flex-col items-center gap-1 min-w-0">
          <div class="flex items-center gap-2 text-xs sm:text-base font-black text-rose-700">
            <span id="partTitleLabel" class="truncate">Phần 1</span>
            <span id="qCounterBadge" class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs sm:text-sm font-black">1 / 3</span>
          </div>
          <div id="starsBar" class="flex items-center justify-center gap-0.5 flex-wrap"></div>
        </div>
        <button id="buddyBtn" type="button" class="toy-btn w-13 h-13 rounded-full p-0 shrink-0 bunny-float">
          <img src="assets/images/tho_bong_3d.jpg" alt="Thỏ Bông" class="w-12 h-12 sm:w-14 sm:h-14 avatar-3d" />
        </button>
      </div>

      <div class="bg-white/95 border-2 border-amber-200 rounded-2xl px-4 py-2.5 text-center shadow-sm flex items-center justify-center gap-2">
        <span id="promptIcon" class="text-2xl shrink-0">${CFG.icon}</span>
        <p id="promptText" class="text-base sm:text-xl font-black text-amber-950 leading-snug"></p>
      </div>

      <div id="visualStage" class="glass-panel-3d flex-1 rounded-[2rem] p-4 sm:p-6 flex flex-col items-center justify-center min-h-[255px] sm:min-h-[295px] relative overflow-hidden"></div>
      <div id="choicesArea" class="grid grid-cols-3 gap-3 sm:gap-5"></div>

      <div class="flex items-center justify-center pt-1 pb-2">
        <button id="btnNextQuestion" type="button" disabled
          class="toy-btn px-8 py-3.5 rounded-full bg-slate-200 border-b-4 border-slate-300 text-slate-500 font-black text-base sm:text-xl flex items-center justify-center gap-2.5 min-w-[260px] opacity-70 cursor-not-allowed">
          <span id="btnNextQuestionLabel">🔒 Trả lời đúng để qua câu</span>
          <span id="btnNextQuestionIcon" class="text-2xl opacity-50">➡️</span>
        </button>
      </div>
    </section>

    <section id="viewBreak" class="hidden glass-panel-3d rounded-[2.2rem] p-5 sm:p-7 flex-col items-center text-center gap-4 animate-pop">
      <div class="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-100 text-amber-800 font-black text-sm">
        <span>🎵 PHẦN 3 • GIỜ GIẢI LAO VẬN ĐỘNG 2 PHÚT</span>
      </div>
      <div class="w-32 h-32 bunny-float"><img src="assets/images/tho_bong_3d.jpg" alt="Thỏ Bông" class="w-full h-full avatar-3d" /></div>
      <h2 class="text-2xl sm:text-3xl font-black text-rose-600">Su Chin Giỏi Quá! Nghỉ 2 Phút Nào!</h2>
      <div id="breakTimerDisplay" class="text-5xl sm:text-6xl font-black text-rose-500 bg-rose-50 px-8 py-2 rounded-3xl border-4 border-rose-200 tracking-wider">02:00</div>
      <div class="grid grid-cols-3 gap-2.5 sm:gap-4 w-full max-w-xl">
        <div class="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3 flex flex-col items-center gap-1"><span class="text-4xl">🙆‍♀️</span><span class="font-black text-xs sm:text-sm text-sky-900">Vươn vai cao</span></div>
        <div class="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3 flex flex-col items-center gap-1"><span class="text-4xl">👀</span><span class="font-black text-xs sm:text-sm text-amber-900">Chớp mắt thư giãn</span></div>
        <div class="rounded-2xl bg-rose-50 border-2 border-rose-200 p-3 flex flex-col items-center gap-1"><span class="text-4xl">💧</span><span class="font-black text-xs sm:text-sm text-rose-900">Uống ngụm nước</span></div>
      </div>
      <button id="btnFinishBreak" type="button"
        class="toy-btn shine-3d next-q-btn-3d px-8 py-3.5 rounded-full bg-gradient-to-b from-amber-300 via-amber-400 to-orange-400 text-amber-950 font-black text-lg sm:text-xl flex items-center gap-2">
        <span>Su Chin sẵn sàng vào Phần 4!</span><span class="text-2xl">➡️</span>
      </button>
    </section>

    <section id="viewSummary" class="hidden glass-panel-3d rounded-[2.2rem] p-5 sm:p-7 flex-col items-center text-center gap-4 animate-pop">
      <div class="text-7xl bunny-float drop-shadow-md">${CFG.sticker}</div>
      <div class="inline-block px-4 py-1 rounded-full bg-amber-100 text-amber-800 font-black text-xs sm:text-sm">
        🏆 HOÀN THÀNH NGÀY ${String(CFG.day).padStart(2, '0')} / 60 • STICKER ${CFG.stickerName.toUpperCase()}
      </div>
      <h2 id="sumTitle" class="text-2xl sm:text-3xl font-black text-rose-600">Su Chin Giỏi Quá Đi!</h2>
      <p id="sumPraiseBanner" class="text-sm sm:text-base font-black text-amber-900 bg-amber-100/90 border-2 border-amber-300 rounded-2xl px-4 py-2.5 max-w-xl"></p>

      <div class="grid grid-cols-3 gap-3 w-full max-w-md">
        <div class="rounded-2xl bg-gradient-to-b from-emerald-50 to-emerald-100 border-2 border-emerald-300 border-b-4 p-3 shadow-sm">
          <div class="text-2xl mb-1">✅</div><div id="statCorrectCount" class="text-3xl font-black text-emerald-700 leading-none">17</div><div class="text-xs font-extrabold text-emerald-800 mt-1">Câu đúng</div>
        </div>
        <div class="rounded-2xl bg-gradient-to-b from-amber-50 to-orange-100 border-2 border-orange-300 border-b-4 p-3 shadow-sm">
          <div class="text-2xl mb-1">💡</div><div id="statWrongCount" class="text-3xl font-black text-orange-600 leading-none">0</div><div class="text-xs font-extrabold text-orange-800 mt-1">Câu sai</div>
        </div>
        <div class="rounded-2xl bg-gradient-to-b from-sky-50 to-indigo-100 border-2 border-sky-300 border-b-4 p-3 shadow-sm">
          <div class="text-2xl mb-1">🎯</div><div id="statTotalCount" class="text-3xl font-black text-sky-700 leading-none">17</div><div class="text-xs font-extrabold text-sky-800 mt-1">Tổng số câu</div>
        </div>
      </div>

      <div class="w-full max-w-xl text-left rounded-3xl bg-white/90 border-2 border-rose-200 p-4 shadow-sm flex items-start gap-3">
        <span class="text-4xl shrink-0">🖐️</span>
        <div>
          <div class="font-black text-sm sm:text-base text-rose-600">Góc Thực Tế 5 phút cùng Ba Mẹ (Chuẩn Singapore CPA)</div>
          <p class="text-xs sm:text-sm font-bold text-slate-700 mt-1 leading-relaxed">${CFG.parentTip}</p>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-3 pt-1 w-full max-w-xl">
        <button id="btnReplayDay" type="button" class="toy-btn px-5 py-3.5 rounded-2xl bg-white border-2 border-amber-300 border-b-4 text-amber-900 font-black text-base">🔄 Học lại</button>
        <a href="index.html" class="toy-btn px-5 py-3.5 rounded-2xl bg-sky-100 border-2 border-sky-300 border-b-4 text-sky-900 font-black text-base no-underline">🗺️ Bản đồ 60 ngày</a>
        <a href="${nextHref}" class="toy-btn shine-3d next-q-btn-3d px-6 py-3.5 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-400 text-amber-950 font-black text-base sm:text-lg no-underline">${nextLabel}</a>
      </div>
    </section>
  </main>

  <div id="toastWrap" class="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 pointer-events-none opacity-0 translate-y-4 transition-all duration-200">
    <div id="toastInner" class="px-5 py-2.5 rounded-full bg-white/95 border-3 border-amber-300 shadow-2xl font-black text-sm sm:text-base text-amber-950 flex items-center gap-2 whitespace-nowrap"></div>
  </div>`;

  const state = {
    activePart: 0, voiceOn: true, musicOn: true,
    questions: [], qIndex: 0, wrongThisQ: 0, isLocked: false, answeredRight: false,
    totalFirstTryRight: 0, totalWrongQ: 0, totalAnswered: 0,
    sessionSecLeft: 30 * 60, breakSecLeft: 120, remindToggle: 0
  };

  const els = {
    partStepper: document.getElementById('partStepper'),
    viewIntro: document.getElementById('viewIntro'),
    viewPlay: document.getElementById('viewPlay'),
    viewBreak: document.getElementById('viewBreak'),
    viewSummary: document.getElementById('viewSummary'),
    partTitleLabel: document.getElementById('partTitleLabel'),
    qCounterBadge: document.getElementById('qCounterBadge'),
    starsBar: document.getElementById('starsBar'),
    promptIcon: document.getElementById('promptIcon'),
    promptText: document.getElementById('promptText'),
    visualStage: document.getElementById('visualStage'),
    choicesArea: document.getElementById('choicesArea'),
    btnNextQuestion: document.getElementById('btnNextQuestion'),
    btnNextQuestionLabel: document.getElementById('btnNextQuestionLabel'),
    btnNextQuestionIcon: document.getElementById('btnNextQuestionIcon'),
    buddyBtn: document.getElementById('buddyBtn'),
    toastWrap: document.getElementById('toastWrap'),
    toastInner: document.getElementById('toastInner'),
    btnToggleMusic: document.getElementById('btnToggleMusic'),
    btnToggleVoice: document.getElementById('btnToggleVoice'),
    sessionClockText: document.getElementById('sessionClockText'),
    breakTimerDisplay: document.getElementById('breakTimerDisplay')
  };

  // AUDIO & BGM ENGINE
  let audioCtx = null, bgmAudio = null, bgmDuck = 'normal', bgmVolTimer = null;
  let voiceAudio = null, voiceToken = 0;
  const voiceCache = {};
  let isRecording = false, mediaRecorder = null, mediaStream = null, recordedUrl = null, waveInterval = null;
  let sessionInterval = null, breakInterval = null, remindTimer = null, autoNextTimer = null, autoNextCountdown = null, toastTimer = null;

  function getCtx() {
    if (!audioCtx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) audioCtx = new AC(); }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  function getBgmTarget() { return (!state.musicOn || bgmDuck === 'mic') ? 0 : (bgmDuck === 'voice' ? 0.10 : 0.35); }
  function setBgmDuck(mode) {
    bgmDuck = mode;
    if (!bgmAudio) return;
    const target = getBgmTarget();
    if (state.musicOn && bgmAudio.paused && target > 0) bgmAudio.play().catch(() => {});
    if (bgmVolTimer) clearInterval(bgmVolTimer);
    bgmVolTimer = setInterval(() => {
      if (!bgmAudio) { clearInterval(bgmVolTimer); return; }
      const diff = target - bgmAudio.volume;
      if (Math.abs(diff) < 0.015) {
        bgmAudio.volume = Math.max(0, Math.min(1, target));
        clearInterval(bgmVolTimer); bgmVolTimer = null;
        if (target === 0 && !state.musicOn) bgmAudio.pause();
      } else { bgmAudio.volume = Math.max(0, Math.min(1, bgmAudio.volume + diff * 0.25)); }
    }, 35);
  }
  function ensureBgm() {
    if (!state.musicOn) return;
    if (!bgmAudio) { bgmAudio = new Audio('assets/audio/bgm_meadow.mp3'); bgmAudio.loop = true; bgmAudio.volume = 0.02; }
    if (bgmAudio.paused) bgmAudio.play().catch(() => {});
    setBgmDuck(bgmDuck);
  }
  function playTone(freq, start, dur, type = 'triangle', vol = 0.18) {
    const ctx = getCtx(); if (!ctx) return;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.001, start); g.gain.linearRampToValueAtTime(vol, start + 0.015); g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(g); g.connect(ctx.destination); osc.start(start); osc.stop(start + dur + 0.02);
  }
  function playPopSfx() {
    const ctx = getCtx(); if (!ctx || (!state.voiceOn && !state.musicOn)) return;
    const t = ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(430, t); osc.frequency.exponentialRampToValueAtTime(810, t + 0.075);
    g.gain.setValueAtTime(0.11, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    osc.connect(g); g.connect(ctx.destination); osc.start(t); osc.stop(t + 0.095);
  }
  function playCountTing(n) {
    const ctx = getCtx(); if (!ctx || !state.voiceOn) return;
    const sc = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
    playTone(sc[(n - 1) % sc.length], ctx.currentTime, 0.22, 'triangle', 0.2);
  }
  function playCorrectJingle() {
    const ctx = getCtx(); if (!ctx || !state.voiceOn) return;
    const t = ctx.currentTime;
    playTone(523.25, t, 0.13, 'triangle', 0.22); playTone(659.25, t + 0.09, 0.13, 'triangle', 0.22);
    playTone(783.99, t + 0.18, 0.22, 'triangle', 0.24); playTone(1046.5, t + 0.27, 0.34, 'sine', 0.20);
  }
  function playGentleWrong() {
    const ctx = getCtx(); if (!ctx || !state.voiceOn) return;
    const t = ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(310, t); osc.frequency.exponentialRampToValueAtTime(215, t + 0.22);
    g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(g); g.connect(ctx.destination); osc.start(t); osc.stop(t + 0.25);
  }
  function playApplause(durationSec = 1.85, onDone = null) {
    const ctx = getCtx(); if (!ctx || (!state.voiceOn && !state.musicOn)) { if (onDone) onDone(); return; }
    const now = ctx.currentTime, len = Math.floor(ctx.sampleRate * 0.095);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) { const t = i / ctx.sampleRate; d[i] = (Math.random() * 2 - 1) * (Math.exp(-t * 48) + 0.55 * Math.exp(-Math.max(0, t - 0.011) * 58)); }
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now); master.gain.linearRampToValueAtTime(0.86, now + 0.07);
    master.gain.setValueAtTime(0.82, now + Math.max(0.25, durationSec - 0.45)); master.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    master.connect(ctx.destination);
    const total = Math.floor(durationSec * 36);
    for (let i = 0; i < total; i++) {
      const off = (i / total) * durationSec * 0.9 + Math.random() * 0.045;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 950 + Math.random() * 1900; bp.Q.value = 0.85 + Math.random() * 1.1;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.30 + Math.random() * 0.34, now + off); g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.075);
      src.connect(bp); bp.connect(g); g.connect(master); src.start(now + off);
    }
    if (onDone) setTimeout(onDone, Math.round(durationSec * 1000));
  }
  function stopVoice() {
    voiceToken++;
    if (voiceAudio) { try { voiceAudio.onended = null; voiceAudio.pause(); voiceAudio.currentTime = 0; } catch (e) {} voiceAudio = null; }
    if (bgmDuck === 'voice') setBgmDuck('normal');
  }
  function playVoiceSeq(keys, onDone = null) {
    const list = (Array.isArray(keys) ? keys : [keys]).filter(k => k && VOICE_CLIPS[k]);
    if (!state.voiceOn || !list.length) { if (onDone) onDone(); return; }
    stopVoice(); setBgmDuck('voice');
    const tok = voiceToken; let idx = 0;
    function next() {
      if (tok !== voiceToken) return;
      if (idx >= list.length) { setBgmDuck('normal'); if (onDone) onDone(); return; }
      const k = list[idx++];
      if (!voiceCache[k]) voiceCache[k] = new Audio(VOICE_CLIPS[k]);
      const p = voiceCache[k].cloneNode(); p.volume = 1.0;
      p.onended = () => { if (tok === voiceToken) next(); };
      voiceAudio = p;
      const pr = p.play();
      if (pr && pr.catch) pr.catch(() => { if (tok === voiceToken) { setBgmDuck('normal'); if (onDone) onDone(); } });
    }
    next();
  }
  function playPromptVoice(q, onDone) {
    if (q.engine === 'split' && q.subMode === 'story') {
      playVoiceSeq(['sp_intro', String(q.total), 'sp_give', String(q.give), 'sp_end'], onDone);
    } else if (q.engine === 'combine' && q.subMode === 'story') {
      playVoiceSeq(['cb_intro', String(q.partA), 'cb_add', String(q.partB), 'cb_end'], onDone);
    } else if (q.engine === 'hop') {
      const tail = q.delta === 1 ? 'hop_next1_q' : q.delta === -1 ? 'hop_prev1_q' : 'hop_prev2_q';
      playVoiceSeq(['hop_at', String(q.base), tail], onDone);
    } else {
      playVoiceSeq([q.voiceKey || 'count'], onDone);
    }
  }

  function formatMMSS(sec) {
    const m = Math.floor(Math.max(0, sec) / 60), s = Math.max(0, sec) % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  function startSessionClock() {
    if (sessionInterval) return;
    sessionInterval = setInterval(() => {
      if (state.sessionSecLeft > 0) { state.sessionSecLeft--; els.sessionClockText.textContent = formatMMSS(state.sessionSecLeft); }
    }, 1000);
  }
  function showToast(emoji, msg) {
    els.toastInner.innerHTML = `<span class="text-xl">${emoji}</span><span>${msg}</span>`;
    els.toastWrap.classList.remove('opacity-0', 'translate-y-4'); els.toastWrap.classList.add('opacity-100', 'translate-y-0');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { els.toastWrap.classList.add('opacity-0', 'translate-y-4'); els.toastWrap.classList.remove('opacity-100', 'translate-y-0'); }, 2400);
  }
  function clearRemind() { if (remindTimer) { clearTimeout(remindTimer); remindTimer = null; } }
  function arm5SecondReminder() {
    clearRemind();
    if (state.isLocked || isRecording || ![1, 2, 4].includes(state.activePart)) return;
    remindTimer = setTimeout(() => {
      if (state.isLocked || isRecording || ![1, 2, 4].includes(state.activePart)) return;
      els.buddyBtn.classList.remove('bunny-hop'); void els.buddyBtn.offsetWidth; els.buddyBtn.classList.add('bunny-hop');
      const key = state.remindToggle % 2 === 0 ? 'remind_1' : 'remind_2'; state.remindToggle++;
      showToast('🐰', key === 'remind_1' ? 'Su Chin ơi! Quay lại học bài cùng Thỏ Bông nào!' : 'Chin ơi, tập trung chọn đáp án nhé!');
      const b = els.choicesArea.querySelector('button:not(:disabled)'); if (b) b.classList.add('hint-pulse');
      playVoiceSeq([key], () => { if (!state.isLocked && !isRecording) remindTimer = setTimeout(arm5SecondReminder, 2500); });
    }, REMIND_DELAY_MS);
  }
  function clearAutoNext() {
    if (autoNextTimer) { clearTimeout(autoNextTimer); autoNextTimer = null; }
    if (autoNextCountdown) { clearInterval(autoNextCountdown); autoNextCountdown = null; }
    els.btnNextQuestion.classList.remove('hint-pulse');
  }
  function syncNextBtn(unlocked, label = null) {
    if (unlocked) {
      els.btnNextQuestion.disabled = false;
      els.btnNextQuestion.className = 'toy-btn shine-3d next-q-btn-3d px-8 py-3.5 rounded-full bg-gradient-to-b from-amber-300 via-amber-400 to-orange-400 text-amber-950 font-black text-base sm:text-xl flex items-center justify-center gap-2.5 min-w-[260px] cursor-pointer';
      els.btnNextQuestionLabel.textContent = label || 'Câu tiếp theo';
      els.btnNextQuestionIcon.className = 'text-2xl opacity-100';
    } else {
      els.btnNextQuestion.disabled = true;
      els.btnNextQuestion.className = 'toy-btn px-8 py-3.5 rounded-full bg-slate-200 border-b-4 border-slate-300 text-slate-500 font-black text-base sm:text-xl flex items-center justify-center gap-2.5 min-w-[260px] opacity-70 cursor-not-allowed';
      els.btnNextQuestionLabel.textContent = label || '🔒 Trả lời đúng để qua câu';
      els.btnNextQuestionIcon.className = 'text-2xl opacity-50';
    }
  }
  function scheduleAutoNext() {
    clearAutoNext(); let sec = 3;
    els.btnNextQuestionLabel.textContent = `Câu tiếp theo (${sec}s)`; els.btnNextQuestion.classList.add('hint-pulse');
    autoNextCountdown = setInterval(() => { sec--; if (sec > 0) els.btnNextQuestionLabel.textContent = `Câu tiếp theo (${sec}s)`; else { clearInterval(autoNextCountdown); autoNextCountdown = null; } }, 1000);
    autoNextTimer = setTimeout(() => goNextQuestion(true), AUTO_NEXT_DELAY_MS);
  }
  function stopMic() {
    isRecording = false; if (bgmDuck === 'mic') setBgmDuck('normal');
    if (waveInterval) { clearInterval(waveInterval); waveInterval = null; }
    if (mediaRecorder && mediaRecorder.state !== 'inactive') { try { mediaRecorder.stop(); } catch (e) {} }
    if (mediaStream) { mediaStream.getTracks().forEach(t => t.stop()); mediaStream = null; }
  }

  function renderStepper() {
    els.partStepper.innerHTML = '';
    PARTS_META.forEach(p => {
      const active = state.activePart === p.id, done = state.activePart > p.id;
      const b = document.createElement('button'); b.type = 'button';
      b.className = `toy-btn rounded-2xl px-2 py-2 text-center border-2 font-black text-[11px] sm:text-xs flex flex-col sm:flex-row items-center justify-center gap-1 ${
        active ? 'bg-gradient-to-b from-amber-300 to-orange-400 border-orange-500 text-amber-950 shadow-md scale-[1.03]'
        : done ? 'bg-emerald-100/95 border-emerald-300 text-emerald-800'
        : 'bg-white/80 border-amber-200/80 text-slate-600'}`;
      b.innerHTML = `<span class="text-base sm:text-lg">${done ? '✅' : p.icon}</span><span class="truncate">${p.short}</span>`;
      b.addEventListener('click', () => { ensureBgm(); startPart(p.id); });
      els.partStepper.appendChild(b);
    });
  }
  function showOnlyView(viewEl) {
    [els.viewIntro, els.viewPlay, els.viewBreak, els.viewSummary].forEach(v => { v.classList.add('hidden'); v.classList.remove('flex'); });
    viewEl.classList.remove('hidden'); viewEl.classList.add('flex');
  }
  function startPart(partId) {
    clearRemind(); clearAutoNext(); stopMic(); stopVoice();
    if (breakInterval) { clearInterval(breakInterval); breakInterval = null; }
    state.activePart = partId; renderStepper();
    if (partId === 1 || partId === 2 || partId === 4) {
      state.questions = buildPartQuestions(partId); state.qIndex = 0;
      els.partTitleLabel.textContent = partId === 1 ? 'Phần 1: Khởi động' : partId === 2 ? 'Phần 2: Khám phá' : 'Phần 4: Luyện tập (10 câu)';
      showOnlyView(els.viewPlay); renderQuestion();
    } else if (partId === 3) {
      showOnlyView(els.viewBreak); state.breakSecLeft = 120; els.breakTimerDisplay.textContent = formatMMSS(120);
      playVoiceSeq(['break_time']);
      breakInterval = setInterval(() => {
        state.breakSecLeft--; els.breakTimerDisplay.textContent = formatMMSS(state.breakSecLeft);
        if (state.breakSecLeft <= 0) { clearInterval(breakInterval); breakInterval = null; startPart(4); }
      }, 1000);
    } else if (partId === 5) { showSummary(); }
  }

  function renderTenFrameHtml(n) {
    const cells = [];
    for (let i = 0; i < 10; i++) {
      cells.push(`<div class="w-11 h-11 sm:w-13 sm:h-13 rounded-xl border-2 border-amber-300 bg-white/90 flex items-center justify-center">${i < n ? '<svg class="w-9 h-9"><use href="#svg-apple"/></svg>' : ''}</div>`);
    }
    return `<div class="grid grid-cols-5 gap-1.5 p-2.5 rounded-2xl bg-amber-100/80 border-3 border-amber-400 shadow-inner">${cells.join('')}</div>`;
  }

  function renderScene(q) {
    const st = els.visualStage; st.innerHTML = '';

    if (q.engine === 'subitize') {
      const box = document.createElement('div');
      box.className = 'flex flex-col items-center gap-3';
      const content = document.createElement('div');
      content.className = 'p-4 rounded-3xl bg-white/90 border-4 border-amber-300 shadow-lg transition-opacity duration-300';
      if (q.val > 5) {
        content.innerHTML = renderTenFrameHtml(q.val);
      } else {
        content.innerHTML = `<div class="flex flex-wrap justify-center gap-3 max-w-[240px]">${Array.from({length: q.val}).map(() => '<svg class="w-16 h-16"><use href="#svg-apple"/></svg>').join('')}</div>`;
      }
      const btnPeek = document.createElement('button');
      btnPeek.type = 'button';
      btnPeek.className = 'toy-btn px-4 py-1.5 rounded-full bg-amber-200 border-2 border-amber-400 text-amber-950 font-black text-sm';
      btnPeek.textContent = '👀 Xem lại rổ táo';
      btnPeek.addEventListener('click', () => { content.style.opacity = '1'; setTimeout(() => { if (!state.isLocked) content.style.opacity = '0.18'; }, 2200); });
      box.appendChild(content); box.appendChild(btnPeek); st.appendChild(box);
      setTimeout(() => { if (!state.isLocked) content.style.opacity = '0.18'; }, 2800);
      return;
    }

    if (q.engine === 'count') {
      let counted = 0;
      const badge = document.createElement('div');
      badge.className = 'mb-3 px-4 py-1 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-900 font-black text-sm';
      badge.textContent = q.subMode === 'friends' ? 'Chạm vào từng bạn thú để tặng 1 quả táo!' : 'Chạm từng hình để đếm to cùng Thỏ Bông!';
      st.appendChild(badge);
      const grid = document.createElement('div');
      grid.className = 'flex flex-wrap items-center justify-center gap-3.5 sm:gap-5 max-w-xl';
      const avatars = ['assets/images/tho_bong_3d.jpg', 'assets/images/gau_nau_3d.jpg', 'assets/images/soc_nho_3d.jpg'];
      for (let i = 0; i < q.val; i++) {
        const b = document.createElement('button'); b.type = 'button';
        if (q.subMode === 'friends') {
          b.className = 'toy-btn rounded-3xl bg-white/90 border-2 border-amber-200 p-2 flex flex-col items-center gap-1 w-22 sm:w-24 shadow';
          b.innerHTML = `<img src="${avatars[i % 3]}" class="w-14 h-14 avatar-3d"/><span class="slot text-xs font-black text-amber-700">+ Tặng 🍎</span>`;
        } else {
          b.className = 'apple-btn-3d w-16 h-16 sm:w-20 sm:h-20 bg-transparent border-0';
          if (q.subMode === 'scatter') b.style.transform = `translateY(${(i % 2 === 0 ? -8 : 8)}px) rotate(${(i % 3 - 1) * 9}deg)`;
          b.innerHTML = q.icon === 'apple' ? '<svg class="w-full h-full"><use href="#svg-apple"/></svg>' : `<span class="text-5xl sm:text-6xl leading-none">${q.icon}</span>`;
          b.innerHTML += '<span class="ntag hidden absolute -top-2 -right-2 w-7 h-7 rounded-full bg-amber-400 border-2 border-white text-amber-950 font-black text-sm flex items-center justify-center shadow"></span>';
        }
        b.addEventListener('click', () => {
          if (b.dataset.c === '1') return; b.dataset.c = '1'; counted++;
          if (q.subMode === 'friends') { b.classList.add('bg-emerald-50', 'border-emerald-400'); b.querySelector('.slot').innerHTML = `🍎 ${counted}`; }
          else { b.classList.add('apple-counted'); const nt = b.querySelector('.ntag'); nt.textContent = counted; nt.classList.remove('hidden'); }
          badge.textContent = `Su Chin đã đếm: ${counted}`;
          playCountTing(counted); playVoiceSeq([String(counted)]); arm5SecondReminder();
        });
        grid.appendChild(b);
      }
      st.appendChild(grid);
      return;
    }

    if (q.engine === 'record') {
      const row = document.createElement('div');
      row.className = 'flex flex-wrap justify-center gap-2.5 mb-3 max-w-xl';
      if (q.val > 10) {
        row.innerHTML = renderTenFrameHtml(10) + renderTenFrameHtml(q.val - 10);
      } else {
        for (let i = 0; i < q.val; i++) row.innerHTML += q.icon === 'apple' ? '<svg class="w-12 h-12"><use href="#svg-apple"/></svg>' : `<span class="text-4xl">${q.icon}</span>`;
      }
      st.appendChild(row);
      const box = document.createElement('div');
      box.className = 'w-full max-w-md rounded-3xl bg-rose-50/90 border-2 border-rose-200 p-3 flex flex-col items-center gap-2';
      box.innerHTML = `<div class="flex items-end justify-center gap-1.5 h-9">${Array.from({length: 10}).map(() => '<div class="wave-bar" style="height:8px"></div>').join('')}</div>
        <div class="flex items-center gap-2"><button id="btnRec" type="button" class="toy-btn px-5 py-2 rounded-2xl bg-rose-500 border-b-4 border-rose-700 text-white font-black text-sm sm:text-base">🎤 Bấm để Su Chin đếm</button>
        <button id="btnPlayRec" type="button" class="hidden toy-btn px-4 py-2 rounded-2xl bg-amber-400 border-b-4 border-amber-600 text-amber-950 font-black text-sm">▶️ Nghe lại</button></div>`;
      st.appendChild(box);
      const btnRec = box.querySelector('#btnRec'), btnPlay = box.querySelector('#btnPlayRec'), bars = box.querySelectorAll('.wave-bar');
      btnRec.addEventListener('click', async () => {
        if (isRecording) { stopMic(); btnRec.textContent = '🎤 Thu âm lại'; bars.forEach(b => b.style.height = '8px'); playVoiceSeq(['rec_done'], () => arm5SecondReminder()); return; }
        clearRemind(); stopVoice(); isRecording = true; setBgmDuck('mic'); btnRec.textContent = '⏹️ Dừng thu âm';
        waveInterval = setInterval(() => bars.forEach(b => b.style.height = `${8 + Math.floor(Math.random() * 28)}px`), 90);
        try {
          if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const chunks = []; mediaRecorder = new MediaRecorder(mediaStream);
            mediaRecorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
            mediaRecorder.onstop = () => { if (chunks.length) { if (recordedUrl) URL.revokeObjectURL(recordedUrl); recordedUrl = URL.createObjectURL(new Blob(chunks, { type: 'audio/webm' })); btnPlay.classList.remove('hidden'); } };
            mediaRecorder.start();
          }
        } catch (e) { showToast('🎤', 'Su Chin cứ đếm thật to rồi bấm dừng nhé!'); }
      });
      btnPlay.addEventListener('click', () => { if (!recordedUrl) return; setBgmDuck('voice'); const a = new Audio(recordedUrl); a.onended = () => setBgmDuck('normal'); a.play().catch(() => setBgmDuck('normal')); });
      return;
    }

    if (q.engine === 'compare') {
      const renderSide = (n, img, name) => `
        <div class="flex-1 rounded-3xl bg-white/90 border-2 border-amber-200 p-3 flex flex-col items-center gap-2 shadow">
          <div class="flex items-center gap-1.5"><img src="${img}" class="w-10 h-10 avatar-3d"/><span class="font-black text-sm text-amber-900">${name} (${n})</span></div>
          <div class="flex flex-wrap justify-center gap-1.5">${Array.from({length: Math.min(n, 10)}).map(() => '<svg class="w-8 h-8"><use href="#svg-apple"/></svg>').join('')}${n > 10 ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 font-black text-xs text-rose-600">+${n - 10} quả</span>` : ''}</div>
        </div>`;
      st.innerHTML = `<div class="w-full flex items-center justify-center gap-2 sm:gap-4">
        ${renderSide(q.left, 'assets/images/tho_bong_3d.jpg', 'Thỏ Bông')}
        <div id="cmpSlot" class="w-16 h-16 rounded-full bg-amber-100 border-4 border-amber-400 flex items-center justify-center text-3xl font-black text-amber-700 shrink-0">🐊</div>
        ${renderSide(q.right, 'assets/images/gau_nau_3d.jpg', 'Gấu Nâu')}
      </div>`;
      return;
    }

    if (q.engine === 'tenframe') {
      st.innerHTML = `<div class="flex flex-wrap items-center justify-center gap-4">
        ${renderTenFrameHtml(Math.min(10, q.val))}
        ${q.val > 10 ? renderTenFrameHtml(q.val - 10) : ''}
      </div>`;
      return;
    }

    if (q.engine === 'split') {
      let moved = 0;
      st.innerHTML = `<div class="w-full flex flex-col sm:flex-row items-center justify-center gap-4">
        <div class="flex-1 rounded-3xl bg-white/90 border-2 border-rose-200 p-3 text-center">
          <div class="flex items-center justify-center gap-2 mb-2"><img src="assets/images/tho_bong_3d.jpg" class="w-11 h-11 avatar-3d"/><span class="font-black text-rose-600">Thỏ Bông (có ${q.total})</span></div>
          <div id="spLeft" class="flex flex-wrap justify-center gap-2"></div>
        </div>
        <div class="text-3xl font-black text-amber-600">➡️</div>
        <div class="flex-1 rounded-3xl bg-amber-50/90 border-2 border-amber-300 p-3 text-center">
          <div class="flex items-center justify-center gap-2 mb-2"><img src="assets/images/gau_nau_3d.jpg" class="w-11 h-11 avatar-3d"/><span class="font-black text-amber-800">${q.subMode === 'missing' ? 'Giỏ Bí Mật ❓' : `Gấu Nâu (nhận ${q.give})`}</span></div>
          <div id="spRight" class="flex flex-wrap justify-center gap-2 min-h-[48px]"></div>
        </div>
      </div>`;
      const leftEl = st.querySelector('#spLeft'), rightEl = st.querySelector('#spRight');
      for (let i = 0; i < q.total; i++) {
        const a = document.createElement('button'); a.type = 'button'; a.className = 'apple-btn-3d w-12 h-12 bg-transparent border-0';
        a.innerHTML = '<svg class="w-full h-full"><use href="#svg-apple"/></svg>';
        if (i < q.give && q.subMode !== 'story') {
          if (q.subMode === 'missing') rightEl.innerHTML += '<span class="text-3xl">❓</span>';
          else rightEl.appendChild(a);
        } else {
          a.addEventListener('click', () => {
            if (moved >= q.give || a.dataset.m === '1') return;
            a.dataset.m = '1'; moved++; rightEl.appendChild(a); playCountTing(moved);
          });
          leftEl.appendChild(a);
        }
      }
      return;
    }

    if (q.engine === 'combine') {
      if (q.subMode === 'make10') {
        st.innerHTML = `<div class="flex flex-col items-center gap-3">${renderTenFrameHtml(q.partA)}<div class="font-black text-amber-900 text-sm sm:text-base">Đã có ${q.partA} quả • Còn mấy ô trống để đầy 10?</div></div>`;
        return;
      }
      st.innerHTML = `<div class="w-full flex flex-col items-center gap-3">
        <div class="w-full flex items-center justify-center gap-3">
          <div class="flex-1 rounded-3xl bg-white/90 border-2 border-rose-200 p-3 text-center">
            <div class="flex items-center justify-center gap-1.5 mb-2"><img src="assets/images/tho_bong_3d.jpg" class="w-10 h-10 avatar-3d"/><span class="font-black text-rose-600 text-sm">${q.partA} quả</span></div>
            <div class="flex flex-wrap justify-center gap-1.5">${Array.from({length: q.partA}).map(() => '<svg class="w-10 h-10"><use href="#svg-apple"/></svg>').join('')}</div>
          </div>
          <span class="text-4xl font-black text-amber-600">+</span>
          <div class="flex-1 rounded-3xl bg-amber-50/90 border-2 border-amber-300 p-3 text-center">
            <div class="flex items-center justify-center gap-1.5 mb-2"><img src="assets/images/soc_nho_3d.jpg" class="w-10 h-10 avatar-3d"/><span class="font-black text-amber-800 text-sm">${q.partB} quả</span></div>
            <div class="flex flex-wrap justify-center gap-1.5">${Array.from({length: q.partB}).map(() => '<svg class="w-10 h-10"><use href="#svg-apple"/></svg>').join('')}</div>
          </div>
        </div>
      </div>`;
      return;
    }

    if (q.engine === 'hop') {
      const start = Math.max(1, Math.min(q.base, q.answer) - 1);
      const stones = [];
      for (let n = start; n <= Math.min(20, start + 4); n++) stones.push(n);
      const dirArrow = q.delta === 1 ? '➡️ Sang phải 1 bước' : q.delta === -1 ? '⬅️ Sang trái 1 bước' : '⬅️⬅️ Sang trái 2 bước';
      st.innerHTML = `<div class="w-full flex flex-col items-center gap-4">
        <div class="px-4 py-1.5 rounded-full bg-amber-100 border-2 border-amber-300 font-black text-amber-900 text-sm sm:text-base">${dirArrow}</div>
        <div class="grid grid-cols-5 gap-2 sm:gap-3 w-full max-w-xl">
          ${stones.map(n => {
            const isBase = n === q.base, isTarget = n === q.answer;
            return `<div ${isTarget ? 'id="hopTarget"' : ''} class="stone-3d rounded-3xl py-4 flex flex-col items-center justify-center border-4 ${
              isBase ? 'bg-sky-500 border-sky-200 text-white' : isTarget ? 'bg-amber-200 border-amber-400 text-amber-900' : 'bg-white/90 border-amber-200 text-slate-700'
            }">
              ${isBase ? '<img id="hopBunny" src="assets/images/tho_bong_3d.jpg" class="w-11 h-11 avatar-3d mb-1 bunny-float"/>' : ''}
              <span class="text-2xl sm:text-3xl font-black">${isTarget ? '?' : n}</span>
            </div>`;
          }).join('')}
        </div>
      </div>`;
      return;
    }

    if (q.engine === 'pattern') {
      st.innerHTML = `<div class="flex flex-wrap items-center justify-center gap-2 sm:gap-3 p-4 rounded-3xl bg-white/90 border-3 border-amber-300 shadow-lg">
        ${q.seq.map(item => `<div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-50 border-2 border-amber-200 flex items-center justify-center text-4xl shadow-sm">${item}</div>`).join('')}
        <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-rose-100 border-3 border-rose-400 flex items-center justify-center text-3xl font-black text-rose-600 animate-pulse">?</div>
      </div>`;
      return;
    }

    if (q.engine === 'shape') {
      st.innerHTML = `<div class="p-6 rounded-3xl bg-white/90 border-3 border-amber-300 shadow-lg flex items-center justify-center">${q.visual}</div>`;
      return;
    }

    if (q.engine === 'measure') {
      if (q.subMode === 'unit') {
        st.innerHTML = `<div class="flex flex-col items-center gap-3 w-full max-w-md">
          <div class="h-6 rounded-full bg-gradient-to-r from-amber-600 to-amber-500 border-2 border-amber-800 shadow" style="width:${q.len * 64}px; max-width:95%"></div>
          <div class="flex items-center justify-center gap-1">${Array.from({length: q.len}).map(() => '<span class="text-4xl sm:text-5xl">🥕</span>').join('')}</div>
        </div>`;
      } else if (q.subMode === 'weight') {
        st.innerHTML = `<div class="flex flex-col items-center gap-2">
          <div class="flex items-end justify-between w-64 px-4" style="transform:rotate(-10deg)">
            <div class="flex flex-col items-center"><span class="text-5xl">${q.heavy}</span><div class="w-16 h-2.5 bg-amber-600 rounded-full"></div></div>
            <div class="flex flex-col items-center -translate-y-6"><span class="text-4xl">${q.light}</span><div class="w-16 h-2.5 bg-amber-600 rounded-full"></div></div>
          </div>
          <div class="w-60 h-3 bg-amber-700 rounded-full" style="transform:rotate(-10deg)"></div>
          <div class="text-3xl">🔺</div>
        </div>`;
      } else {
        const right = q.askSide === 'Phải';
        st.innerHTML = `<div class="flex items-center justify-center gap-8 p-4 rounded-3xl bg-white/90 border-3 border-amber-200">
          <div class="w-20 h-20 flex items-center justify-center text-5xl">${right ? '' : '🍎'}</div>
          <img src="assets/images/tho_bong_3d.jpg" class="w-24 h-24 avatar-3d bunny-float"/>
          <div class="w-20 h-20 flex items-center justify-center text-5xl">${right ? '🍎' : ''}</div>
        </div>`;
      }
      return;
    }

    // Logic
    if (q.subMode === 'ordinal') {
      st.innerHTML = `<div class="flex items-center justify-center gap-2 sm:gap-4 p-4 rounded-3xl bg-white/90 border-3 border-amber-200">
        <span class="text-2xl font-black text-amber-700">🏁</span>
        ${q.animals.map((a, i) => `<div class="flex flex-col items-center p-2 rounded-2xl ${i === q.targetIdx ? 'bg-amber-200 border-3 border-rose-400 scale-110' : 'bg-amber-50'}">
          <span class="text-4xl sm:text-5xl">${a}</span><span class="text-xs font-black text-slate-600 mt-1">${i === q.targetIdx ? '❓' : i + 1}</span>
        </div>`).join('')}
      </div>`;
    } else if (q.subMode === 'time') {
      st.innerHTML = `<div class="p-6 rounded-3xl bg-white/90 border-3 border-amber-300 text-6xl sm:text-7xl shadow-lg">${q.icon}</div>`;
    } else {
      st.innerHTML = `<div class="flex flex-wrap items-center justify-center gap-4 p-5 rounded-3xl bg-white/90 border-3 border-amber-200">
        ${q.items.map(it => `<div class="w-20 h-20 rounded-2xl bg-amber-50 border-2 border-amber-300 flex items-center justify-center text-5xl shadow-sm">${it}</div>`).join('')}
      </div>`;
    }
  }

  function renderQuestion() {
    clearRemind(); clearAutoNext(); stopMic();
    state.wrongThisQ = 0; state.isLocked = false; state.answeredRight = false;
    syncNextBtn(false);

    const total = state.questions.length;
    els.starsBar.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const sp = document.createElement('span');
      sp.className = `text-base sm:text-lg ${i < state.qIndex ? 'opacity-100 scale-110' : 'opacity-25 grayscale'}`;
      sp.textContent = '⭐'; els.starsBar.appendChild(sp);
    }
    els.qCounterBadge.textContent = `${state.qIndex + 1} / ${total}`;

    const q = state.questions[state.qIndex];
    els.promptText.textContent = q.prompt;
    renderScene(q);

    els.choicesArea.innerHTML = '';
    const palette = [
      'from-rose-400 to-pink-500 border-rose-700 text-white',
      'from-amber-300 to-orange-400 border-orange-600 text-amber-950',
      'from-sky-400 to-blue-500 border-blue-700 text-white'
    ];
    q.choices.forEach((choice, idx) => {
      const b = document.createElement('button'); b.type = 'button';
      b.dataset.choice = String(choice);
      const isLong = String(choice).length > 4;
      b.className = `toy-btn shine-3d choice-3d rounded-3xl py-4 sm:py-5 px-2 bg-gradient-to-b ${palette[idx % 3]} border-b-8 font-black ${isLong ? 'text-lg sm:text-2xl' : 'text-3xl sm:text-5xl'}`;
      b.textContent = choice;
      b.addEventListener('click', () => handleAnswer(choice, b, q));
      els.choicesArea.appendChild(b);
    });

    playPromptVoice(q, () => arm5SecondReminder());
  }

  function handleAnswer(val, btnEl, q) {
    if (state.isLocked) return;
    clearRemind(); stopMic();

    if (String(val) === String(q.answer)) {
      state.isLocked = true; state.answeredRight = true; state.totalAnswered++;
      if (state.wrongThisQ === 0) state.totalFirstTryRight++;
      syncNextBtn(true, 'Câu tiếp theo');

      btnEl.classList.remove('hint-pulse'); btnEl.classList.add('ring-8', 'ring-emerald-300', 'scale-105');
      if (q.engine === 'compare') {
        const slot = document.getElementById('cmpSlot');
        if (slot) { slot.textContent = q.answer; slot.className = 'w-16 h-16 rounded-full bg-emerald-500 border-4 border-emerald-200 flex items-center justify-center text-4xl font-black text-white shrink-0 animate-pop'; }
      } else if (q.engine === 'hop') {
        const tgt = document.getElementById('hopTarget'), bun = document.getElementById('hopBunny');
        if (tgt) {
          tgt.className = 'stone-3d rounded-3xl py-4 flex flex-col items-center justify-center border-4 bg-emerald-500 border-amber-300 text-white scale-110 animate-pop';
          tgt.innerHTML = `<span class="text-3xl font-black">${q.answer}</span>`;
          if (bun) { bun.remove(); tgt.prepend(bun); }
        }
      }

      playCorrectJingle(); playApplause(0.85);
      if (typeof confetti === 'function') confetti({ particleCount: 55, spread: 75, origin: { y: 0.7 } });

      const afterPraise = () => {
        if (!state.isLocked) return;
        playApplause(1.75, () => { if (state.isLocked) scheduleAutoNext(); });
      };

      if (q.engine === 'split' && q.subMode === 'story') {
        showToast('👏', `Có ${q.total} quả, tặng ${q.give} quả, còn ${q.remain} quả!`);
        playVoiceSeq(['sp_win_1', String(q.total), 'sp_win_2', String(q.give), 'sp_win_3', String(q.remain), 'sp_win_4'], afterPraise);
      } else if (q.engine === 'combine' && q.subMode === 'story') {
        showToast('👏', `Gộp ${q.partA} quả và ${q.partB} quả được ${q.total} quả!`);
        playVoiceSeq(['cb_win_1', String(q.partA), 'cb_win_2', String(q.partB), 'cb_win_3', String(q.total), 'sp_win_4'], afterPraise);
      } else if (q.engine === 'hop') {
        const wk = q.delta === 1 ? 'hop_win_next1' : q.delta === -1 ? 'hop_win_prev1' : 'hop_win_prev2';
        showToast('👏', `Đúng rồi! Đến ô số ${q.answer}!`);
        playVoiceSeq([wk, String(q.answer), 'hop_good'], afterPraise);
      } else {
        showToast('👏', 'Hoan hô Su Chin! Giỏi quá!');
        playVoiceSeq([pick(['praise_1', 'praise_2', 'praise_3'])], afterPraise);
      }
    } else {
      if (state.wrongThisQ === 0) state.totalWrongQ++;
      state.wrongThisQ++;
      playGentleWrong();
      btnEl.classList.add('animate-shake', 'opacity-55');
      setTimeout(() => btnEl.classList.remove('animate-shake'), 420);
      showToast('💡', 'Gần đúng rồi Su Chin ơi, thử lại nhé!');
      playVoiceSeq([pick(['encourage_1', 'encourage_2'])], () => arm5SecondReminder());
      if (state.wrongThisQ >= 2) {
        const rb = els.choicesArea.querySelector(`[data-choice="${q.answer}"]`);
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
      ? `🌟 Tuyệt đối! Su Chin làm đúng hết ${right}/${total} câu trong Ngày ${String(CFG.day).padStart(2, '0')}, không sai câu nào luôn!`
      : `👏 Hoan hô Su Chin đã hoàn thành Ngày ${String(CFG.day).padStart(2, '0')}! Con làm đúng ${right} câu và làm sai ${wrong} câu — thật đáng khen!`;

    playCorrectJingle(); playApplause(2.0);
    if (typeof confetti === 'function') {
      confetti({ particleCount: 100, spread: 90, origin: { y: 0.6 } });
      setTimeout(() => confetti({ particleCount: 70, angle: 60, spread: 70, origin: { x: 0, y: 0.65 } }), 350);
      setTimeout(() => confetti({ particleCount: 70, angle: 120, spread: 70, origin: { x: 1, y: 0.65 } }), 650);
    }
    setTimeout(() => {
      const rKey = String(Math.min(20, right)), wKey = String(Math.min(20, wrong));
      const seq = wrong === 0 ? ['stat_right', rKey, 'stat_perfect'] : ['stat_right', rKey, 'stat_wrong', wKey, 'stat_end'];
      playVoiceSeq(seq, () => playApplause(2.0));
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
