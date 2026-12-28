// ============================================================================
// CẤU HÌNH LỘ TRÌNH 60 NGÀY VƯỜN TOÁN CỦA BÉ SU CHIN (ĐỒNG BỘ 100% NGÀY 1 → 60)
// Ngày 1 bắt đầu: Thứ Hai, 28/12/2026  -->  Ngày 60 kết thúc: Thứ Năm, 25/02/2027
//
// Mọi thông tin bài học từ Ngày 2 đến Ngày 60 được đồng bộ trực tiếp từ DAY_CONFIG
// trong từng tệp ngay-02.html ... ngay-60.html.
// ============================================================================

window.CAUHINH_60_NGAY = {
  ngayBatDau: '2026-12-28', // Ngày 1 = 28/12/2026 (YYYY-MM-DD)
  tongSoNgay: 60,
  tenBeMacDinh: 'Su Chin',

  // 6 Chặng hành trình (mỗi chặng 10 ngày — khớp chính xác nội dung thực tế)
  cacChangLon: [
    {
      id: 1,
      tuNgay: 1,
      denNgay: 10,
      ten: 'Chặng 1 • Khu Vườn Táo Đỏ',
      moTa: 'Đếm 1–20, gộp tròn 10, tách – gộp qua mốc 10, nhảy tia số, so sánh & nhận biết hình – khối 3D',
      icon: '🍎',
      gradient: 'from-rose-400 to-orange-400',
      border: 'border-rose-600',
      badgeBg: 'bg-rose-100 text-rose-800 border-rose-300'
    },
    {
      id: 2,
      tuNgay: 11,
      denNgay: 20,
      ten: 'Chặng 2 • Đồi Hoa Cúc Vàng',
      moTa: 'Cộng – trừ nhẩm siêu tốc phạm vi 20, tìm số bí ẩn, chẵn – lẻ, so sánh biểu thức & khối 3D',
      icon: '🌼',
      gradient: 'from-amber-400 to-orange-500',
      border: 'border-amber-600',
      badgeBg: 'bg-amber-100 text-amber-800 border-amber-300'
    },
    {
      id: 3,
      tuNgay: 21,
      denNgay: 30,
      ten: 'Chặng 3 • Dòng Suối Bướm Xinh',
      moTa: 'Bó chục & đơn vị, đếm nhảy +5, cộng – trừ tròn chục và 2 chữ số trong phạm vi 50',
      icon: '🦋',
      gradient: 'from-emerald-400 to-teal-500',
      border: 'border-emerald-600',
      badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300'
    },
    {
      id: 4,
      tuNgay: 31,
      denNgay: 40,
      ten: 'Chặng 4 • Rừng Thông Sóc Nhỏ',
      moTa: 'Hình học đa giác, khối lập phương 3D, đối xứng, thước cm, cân thăng bằng, xem đồng hồ & siêu thị',
      icon: '🐿️',
      gradient: 'from-sky-400 to-blue-500',
      border: 'border-sky-600',
      badgeBg: 'bg-sky-100 text-sky-800 border-sky-300'
    },
    {
      id: 5,
      tuNgay: 41,
      denNgay: 50,
      ten: 'Chặng 5 • Cầu Vồng Kẹo Ngọt',
      moTa: 'Chinh phục phạm vi 100, phép gấp đôi – chia đôi và đếm nhóm đều (tiền nhân & tiền chia)',
      icon: '🌈',
      gradient: 'from-violet-400 to-purple-500',
      border: 'border-violet-600',
      badgeBg: 'bg-violet-100 text-violet-800 border-violet-300'
    },
    {
      id: 6,
      tuNgay: 51,
      denNgay: 60,
      ten: 'Chặng 6 • Lâu Đài Vương Miện',
      moTa: 'Toán lời văn 1–2 bước, biểu đồ cột, cân bằng 2 vế, logic Sudoku 3×3 & Lễ Tốt Nghiệp 60 Ngày!',
      icon: '👑',
      gradient: 'from-pink-500 to-rose-600',
      border: 'border-rose-700',
      badgeBg: 'bg-pink-100 text-pink-800 border-pink-300'
    }
  ],

  iconsMacDinh: [
    '🍎', '🍓', '🐰', '🐊', '🐻', '🐿️', '🦋', '🐼', '🦊', '🌟',
    '🌼', '🍊', '🐥', '🐢', '🐝', '🎈', '🍉', '🦄', '🍭', '🏆'
  ],

  // Danh sách chi tiết đầy đủ 60 ngày học (1 -> 60)
  baiHocTheoNgay: {
  "1": {
    "title": "Thỏ Bông Phiêu Lưu Vườn Táo",
    "shortTitle": "Phiêu Lưu Vườn Táo",
    "subtitle": "10 Chặng vui học & Buổi học 35 phút: Đếm 1–20, Thu âm, Cá Sấu So Sánh, Tách – Gộp & Nhảy Tia Số",
    "icon": "🍎",
    "file": "ngay-01.html",
    "ready": true,
    "totalStages": 10,
    "storageKey": "vuon_toan_su_chin_v1"
  },
  "2": {
    "title": "Gộp tròn 10 & Nhận biết Hình – Vật thể – Khối",
    "shortTitle": "Gộp tròn 10 & Nhận biết Hì…",
    "subtitle": "Nâng cấp từ Ngày 01: Gộp tròn 10, so sánh phạm vi 15 & nhận biết hình phẳng, vật thể, khối 3D!",
    "icon": "🔟",
    "file": "ngay-02.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_02"
  },
  "3": {
    "title": "Thỏ nhảy tiến +2 và lùi −2",
    "shortTitle": "Thỏ nhảy tiến +2 và lùi −2",
    "subtitle": "Nâng bước nhảy từ +1/−1/−2 (≤15) của Ngày 01 lên nhảy tiến +2 và lùi −2 tới 18!",
    "icon": "🐇",
    "file": "ngay-03.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_03"
  },
  "4": {
    "title": "Tìm số bí ẩn a + ? = 10..12",
    "shortTitle": "Tìm số bí ẩn a + ? = 10..12",
    "subtitle": "Tư duy ngược Singapore Math: biết tổng và một phần, tìm nhanh phần còn thiếu!",
    "icon": "🔍",
    "file": "ngay-04.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_04"
  },
  "5": {
    "title": "Vua So Sánh & Xếp thứ tự 1–20",
    "shortTitle": "Vua So Sánh & Xếp thứ tự 1…",
    "subtitle": "Nâng từ so sánh 1–10 của Ngày 01 lên so sánh 1–20 và chọn số lớn nhất/bé nhất trong 3 số!",
    "icon": "🐊",
    "file": "ngay-05.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_05"
  },
  "6": {
    "title": "Thỏ nhảy bước lớn +3 và −3",
    "shortTitle": "Thỏ nhảy bước lớn +3 và −3",
    "subtitle": "Tăng độ rộng bước nhảy từ ±2 lên ±3 trong phạm vi 20 để rèn cộng trừ nhẩm nhanh!",
    "icon": "🦘",
    "file": "ngay-06.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_06"
  },
  "7": {
    "title": "Gộp qua mốc 10 (Make-a-Ten)",
    "shortTitle": "Gộp qua mốc 10 (Make-a-Ten)",
    "subtitle": "Bí kíp Toán Singapore: gộp cho đủ 10 trước rồi cộng phần dư để tính tổng 11–14 cực nhanh!",
    "icon": "🍊",
    "file": "ngay-07.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_07"
  },
  "8": {
    "title": "Gộp qua mốc 10 nâng cao (12–18)",
    "shortTitle": "Gộp qua mốc 10 nâng cao (1…",
    "subtitle": "Mở rộng phép cộng qua mốc 10 lên tới 18 kết hợp so sánh nhanh kết quả!",
    "icon": "🔥",
    "file": "ngay-08.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_08"
  },
  "9": {
    "title": "Tách lùi qua mốc 10 (Break-a-Ten)",
    "shortTitle": "Tách lùi qua mốc 10 (Break…",
    "subtitle": "Thử thách trừ qua mốc 10 (12 − 4, 15 − 7): tách bớt về 10 rồi trừ tiếp cực dễ hiểu!",
    "icon": "✂️",
    "file": "ngay-09.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_09"
  },
  "10": {
    "title": "Chinh phục Giai đoạn 1 (4 lựa chọn)",
    "shortTitle": "Chinh phục Giai đoạn 1 (4…",
    "subtitle": "Từ hôm nay tăng lên 4 đáp án lựa chọn! Tổng hợp toàn bộ kỹ năng mốc 10 & phạm vi 20!",
    "icon": "🏆",
    "file": "ngay-10.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_10"
  },
  "11": {
    "title": "Cộng nhẩm siêu tốc phạm vi 20",
    "shortTitle": "Cộng nhẩm siêu tốc phạm vi…",
    "subtitle": "Bỏ hẳn hình đếm từng quả — Su Chin nhìn phép tính và nhẩm ngay trong đầu phạm vi 20!",
    "icon": "⚡",
    "file": "ngay-11.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_11"
  },
  "12": {
    "title": "Trừ nhẩm siêu tốc phạm vi 20",
    "shortTitle": "Trừ nhẩm siêu tốc phạm vi 20",
    "subtitle": "Rèn phản xạ trừ nhẩm trực tiếp không cần hình vẽ với các số từ 11 đến 20!",
    "icon": "🎯",
    "file": "ngay-12.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_12"
  },
  "13": {
    "title": "Tìm số bí ẩn ? + b = c",
    "shortTitle": "Tìm số bí ẩn ? + b = c",
    "subtitle": "Nâng cấp tư duy đại số sớm: dấu hỏi chấm nhảy lên đứng ĐẦU phép cộng!",
    "icon": "🧩",
    "file": "ngay-13.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_13"
  },
  "14": {
    "title": "Tìm số bí ẩn a − ? = c",
    "shortTitle": "Tìm số bí ẩn a − ? = c",
    "subtitle": "Thử thách tư duy ngược với phép trừ: có a quả, bớt mấy quả để còn c quả?",
    "icon": "🕵️‍♀️",
    "file": "ngay-14.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_14"
  },
  "15": {
    "title": "Số Chẵn – Số Lẻ & Đếm nhảy +2",
    "shortTitle": "Số Chẵn – Số Lẻ & Đếm nhảy…",
    "subtitle": "Phân biệt nhanh số chẵn/lẻ phạm vi 20 và thu âm đếm nhảy 2–4–6...–20!",
    "icon": "👯‍♀️",
    "file": "ngay-15.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_15"
  },
  "16": {
    "title": "Siêu nhẩm cộng 3 số (a + b + c)",
    "shortTitle": "Siêu nhẩm cộng 3 số (a + b…",
    "subtitle": "Bước nhảy tư duy: giữ kết quả bước 1 trong trí nhớ rồi cộng tiếp số thứ 3!",
    "icon": "🚂",
    "file": "ngay-16.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_16"
  },
  "17": {
    "title": "Trừ liên tiếp (a − b − c)",
    "shortTitle": "Trừ liên tiếp (a − b − c)",
    "subtitle": "Rèn trí nhớ làm việc (Working Memory) với chuỗi trừ 2 bước liên tiếp trong phạm vi 20!",
    "icon": "🎢",
    "file": "ngay-17.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_17"
  },
  "18": {
    "title": "So sánh biểu thức (a + b) với c",
    "shortTitle": "So sánh biểu thức (a + b)…",
    "subtitle": "Không còn so sánh số đơn lẻ — bé phải tính nhẩm vế trái trước rồi mới đặt dấu >, <, =!",
    "icon": "⚖️",
    "file": "ngay-18.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_18"
  },
  "19": {
    "title": "Phá mã dãy số quy luật tăng & giảm",
    "shortTitle": "Phá mã dãy số quy luật tăn…",
    "subtitle": "Quan sát 3 số đầu, tự phát hiện bước nhảy +2, +3 hoặc −2, −3 để điền số thứ 4!",
    "icon": "🔐",
    "file": "ngay-19.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_19"
  },
  "20": {
    "title": "Chiến binh nhẩm nhanh phạm vi 20",
    "shortTitle": "Chiến binh nhẩm nhanh phạm…",
    "subtitle": "Hoàn tất 1/3 hành trình! Thử thách tổng hợp mọi phép toán, số ẩn, 3 số và quy luật phạm vi 20!",
    "icon": "👑",
    "file": "ngay-20.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_20"
  },
  "21": {
    "title": "Bó chục thần kỳ (Chục & Đơn vị 11–30)",
    "shortTitle": "Bó chục thần kỳ (Chục & Đơ…",
    "subtitle": "Bước sang hệ thập phân! Đếm nhanh bằng bó 10 quả + quả lẻ thay vì đếm từng quả một!",
    "icon": "🧺",
    "file": "ngay-21.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_21"
  },
  "22": {
    "title": "Nhảy tiến +1 và lùi −1 phạm vi 20–40",
    "shortTitle": "Nhảy tiến +1 và lùi −1 phạ…",
    "subtitle": "Mở rộng trục số vượt mốc 20, 30, 40 — đặc biệt chú ý các mốc chuyển chục 29→30, 30→29!",
    "icon": "🧭",
    "file": "ngay-22.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_22"
  },
  "23": {
    "title": "Đếm chục & Cộng tròn chục đến 50",
    "shortTitle": "Đếm chục & Cộng tròn chục…",
    "subtitle": "Gộp các bó chục: 10 + 20 = 30, 20 + 30 = 50 — cộng số lớn dễ như cộng 1 + 2!",
    "icon": "🔟",
    "file": "ngay-23.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_23"
  },
  "24": {
    "title": "Trừ tròn chục & So sánh đến 50",
    "shortTitle": "Trừ tròn chục & So sánh đế…",
    "subtitle": "Bớt từng bó chục (50 − 20, 40 − 10) và so sánh số 2 chữ số tới 50!",
    "icon": "➖",
    "file": "ngay-24.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_24"
  },
  "25": {
    "title": "Cộng số 2 chữ số với 1 chữ số (≤40)",
    "shortTitle": "Cộng số 2 chữ số với 1 chữ…",
    "subtitle": "Giữ nguyên hàng chục, cộng nhanh hàng đơn vị: 23 + 4 = 27, 32 + 6 = 38!",
    "icon": "➕",
    "file": "ngay-25.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_25"
  },
  "26": {
    "title": "Trừ số 2 chữ số với 1 chữ số (≤49)",
    "shortTitle": "Trừ số 2 chữ số với 1 chữ…",
    "subtitle": "Giữ nguyên hàng chục, trừ nhanh hàng đơn vị: 28 − 5 = 23, 39 − 4 = 35!",
    "icon": "⚡",
    "file": "ngay-26.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_26"
  },
  "27": {
    "title": "Bàn tay kỳ diệu — Đếm nhảy +5 đến 50",
    "shortTitle": "Bàn tay kỳ diệu — Đếm nhảy…",
    "subtitle": "Đếm nhảy theo bàn tay 5 ngón: 5 – 10 – 15 – 20 ... – 50 (nền tảng xem đồng hồ & nhân 5)!",
    "icon": "🖐️",
    "file": "ngay-27.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_27"
  },
  "28": {
    "title": "Cộng số 2 chữ số với tròn chục (≤50)",
    "shortTitle": "Cộng số 2 chữ số với tròn…",
    "subtitle": "Giữ nguyên hàng đơn vị, tăng hàng chục: 24 + 10 = 34, 27 + 20 = 47!",
    "icon": "🚀",
    "file": "ngay-28.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_28"
  },
  "29": {
    "title": "Trừ số 2 chữ số với tròn chục (≤50)",
    "shortTitle": "Trừ số 2 chữ số với tròn c…",
    "subtitle": "Giữ nguyên hàng đơn vị, giảm hàng chục: 46 − 10 = 36, 48 − 20 = 28!",
    "icon": "🪂",
    "file": "ngay-29.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_29"
  },
  "30": {
    "title": "Chinh phục Vương quốc số 50",
    "shortTitle": "Chinh phục Vương quốc số 50",
    "subtitle": "Nửa chặng đường 60 ngày! Tổng hợp toàn bộ bó chục, đếm nhảy +5/+10 và cộng trừ phạm vi 50!",
    "icon": "🏰",
    "file": "ngay-30.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_30"
  },
  "31": {
    "title": "Đếm cạnh & góc hình phẳng (3–6 cạnh)",
    "shortTitle": "Đếm cạnh & góc hình phẳng…",
    "subtitle": "Khám phá hình Tam giác, Tứ giác, Ngũ giác, Lục giác qua số cạnh và góc!",
    "icon": "🔷",
    "file": "ngay-31.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_31"
  },
  "32": {
    "title": "Đếm khối lập phương 3D xếp chồng",
    "shortTitle": "Đếm khối lập phương 3D xếp…",
    "subtitle": "Luyện tư duy không gian giống bài thi Toán Quốc tế Kangaroo: đếm từng cột khối gỗ 3D!",
    "icon": "🧊",
    "file": "ngay-32.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_32"
  },
  "33": {
    "title": "Bí mật Đối xứng & Ghép hình",
    "shortTitle": "Bí mật Đối xứng & Ghép hình",
    "subtitle": "Cắt đôi, gấp đôi và ghép các hình cơ bản để khám phá tính đối xứng!",
    "icon": "🦋",
    "file": "ngay-33.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_33"
  },
  "34": {
    "title": "Thước đo thần kỳ & Cộng đoạn thẳng (cm)",
    "shortTitle": "Thước đo thần kỳ & Cộng đo…",
    "subtitle": "Làm quen đơn vị xăng-ti-mét (cm) và cộng độ dài hai băng giấy nối tiếp!",
    "icon": "📏",
    "file": "ngay-34.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_34"
  },
  "35": {
    "title": "Cân thăng bằng & Suy luận bắc cầu",
    "shortTitle": "Cân thăng bằng & Suy luận…",
    "subtitle": "Tư duy bắc cầu: A nặng hơn B, B nặng hơn C → suy ra ai nặng nhất, nhẹ nhất!",
    "icon": "⚖️",
    "file": "ngay-35.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_35"
  },
  "36": {
    "title": "Xem đồng hồ giờ đúng & Hơn 1 giờ",
    "shortTitle": "Xem đồng hồ giờ đúng & Hơn…",
    "subtitle": "Nhận biết kim ngắn chỉ giờ, kim dài chỉ số 12 và tính thời gian sau 1 giờ nữa!",
    "icon": "🕐",
    "file": "ngay-36.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_36"
  },
  "37": {
    "title": "Xem đồng hồ giờ rưỡi (X:30)",
    "shortTitle": "Xem đồng hồ giờ rưỡi (X:30)",
    "subtitle": "Nâng cấp kỹ năng xem đồng hồ: kim dài chỉ số 6 là 30 phút (giờ rưỡi)!",
    "icon": "🕜",
    "file": "ngay-37.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_37"
  },
  "38": {
    "title": "Siêu thị Táo 3D — Tính tổng tiền (k)",
    "shortTitle": "Siêu thị Táo 3D — Tính tổn…",
    "subtitle": "Ứng dụng phép cộng vào mua sắm thực tế: cộng giá 2 món đồ bé thích!",
    "icon": "🛒",
    "file": "ngay-38.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_38"
  },
  "39": {
    "title": "Siêu thị Táo 3D — Tính tiền thối lại",
    "shortTitle": "Siêu thị Táo 3D — Tính tiề…",
    "subtitle": "Thử thách thu ngân siêu đỉnh: đưa 10k hoặc 20k, tính nhanh số tiền thối lại!",
    "icon": "💵",
    "file": "ngay-39.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_39"
  },
  "40": {
    "title": "Nhà thám hiểm Hình học, Đồng hồ & Siêu thị",
    "shortTitle": "Nhà thám hiểm Hình học, Đồ…",
    "subtitle": "Tổng hợp toàn bộ Toán ứng dụng đời sống của Giai đoạn 4!",
    "icon": "🧭",
    "file": "ngay-40.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_40"
  },
  "41": {
    "title": "Chinh phục hệ chục 50–100",
    "shortTitle": "Chinh phục hệ chục 50–100",
    "subtitle": "Mở rộng bản đồ số lên 100! Đếm bó chục và so sánh các số 2 chữ số tới 100!",
    "icon": "💯",
    "file": "ngay-41.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_41"
  },
  "42": {
    "title": "Cộng & Trừ tròn chục phạm vi 100",
    "shortTitle": "Cộng & Trừ tròn chục phạm…",
    "subtitle": "Tính nhẩm nhanh 40 + 30 = 70, 90 − 40 = 50, 60 + 40 = 100!",
    "icon": "🎈",
    "file": "ngay-42.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_42"
  },
  "43": {
    "title": "Cộng 2 số có 2 chữ số (không nhớ)",
    "shortTitle": "Cộng 2 số có 2 chữ số (khô…",
    "subtitle": "Bước tiến lớn! Cộng chục với chục, đơn vị với đơn vị: 34 + 12 = 46, 45 + 23 = 68!",
    "icon": "🏗️",
    "file": "ngay-43.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_43"
  },
  "44": {
    "title": "Trừ 2 số có 2 chữ số (không nhớ)",
    "shortTitle": "Trừ 2 số có 2 chữ số (khôn…",
    "subtitle": "Trừ chục với chục, đơn vị với đơn vị: 68 − 23 = 45, 75 − 31 = 44!",
    "icon": "✈️",
    "file": "ngay-44.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_44"
  },
  "45": {
    "title": "Phép Gấp Đôi (Doubles đến 15 + 15)",
    "shortTitle": "Phép Gấp Đôi (Doubles đến…",
    "subtitle": "Thuộc lòng các phép gấp đôi (6+6, 7+7, 8+8, 12+12, 15+15) — chìa khóa nhân 2!",
    "icon": "🪞",
    "file": "ngay-45.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_45"
  },
  "46": {
    "title": "Chia đôi công bằng (Halves đến 20)",
    "shortTitle": "Chia đôi công bằng (Halves…",
    "subtitle": "Tư duy ngược của Gấp đôi: chia đều 8, 12, 16, 20 quả táo cho 2 bạn!",
    "icon": "⚖️",
    "file": "ngay-46.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_46"
  },
  "47": {
    "title": "Đếm theo nhóm đều 2 & 3 (Tiền nhân)",
    "shortTitle": "Đếm theo nhóm đều 2 & 3 (T…",
    "subtitle": "Làm quen ý nghĩa phép nhân qua giỏ táo: 4 giỏ × 3 quả = 12 quả!",
    "icon": "🧺",
    "file": "ngay-47.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_47"
  },
  "48": {
    "title": "Đếm theo nhóm đều 5 & 10 (Tiền nhân)",
    "shortTitle": "Đếm theo nhóm đều 5 & 10 (…",
    "subtitle": "Gộp nhanh nhóm 5 và nhóm 10: 4 giỏ × 5 quả = 20, 5 giỏ × 10 = 50!",
    "icon": "🌟",
    "file": "ngay-48.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_48"
  },
  "49": {
    "title": "Chia đều cho 3 hoặc 4 bạn (Tiền chia)",
    "shortTitle": "Chia đều cho 3 hoặc 4 bạn…",
    "subtitle": "Mở rộng chia đều: chia 12 quả cho 3 bạn, 16 quả cho 4 bạn, 15 quả cho 3 bạn!",
    "icon": "🍰",
    "file": "ngay-49.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_49"
  },
  "50": {
    "title": "Bậc thầy phạm vi 100 & Nhóm đều",
    "shortTitle": "Bậc thầy phạm vi 100 & Nhó…",
    "subtitle": "Hoàn thành 50 ngày! Tổng hợp cộng trừ 2 chữ số tới 100 và nhân chia nhóm đều!",
    "icon": "🏅",
    "file": "ngay-50.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_50"
  },
  "51": {
    "title": "Giải toán có lời văn (Thêm / Bớt ≤30)",
    "shortTitle": "Giải toán có lời văn (Thêm…",
    "subtitle": "Đọc hiểu câu chuyện thực tế của Thỏ Bông & Gấu Nâu, tự chọn phép cộng hay trừ để giải!",
    "icon": "📖",
    "file": "ngay-51.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_51"
  },
  "52": {
    "title": "Toán lời văn Nhiều hơn – Ít hơn",
    "shortTitle": "Toán lời văn Nhiều hơn – Í…",
    "subtitle": "Phân biệt cực chuẩn từ khóa 'nhiều hơn' (cộng thêm) và 'ít hơn' (bớt đi)!",
    "icon": "📊",
    "file": "ngay-52.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_52"
  },
  "53": {
    "title": "Giải toán 2 bước liên tiếp",
    "shortTitle": "Giải toán 2 bước liên tiếp",
    "subtitle": "Thử thách tư duy đỉnh cao: vừa bớt đi rồi lại thêm vào trong cùng một câu chuyện!",
    "icon": "🧠",
    "file": "ngay-53.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_53"
  },
  "54": {
    "title": "Phá mã dãy số bước nhảy lớn (+4, +5, −3, −5)",
    "shortTitle": "Phá mã dãy số bước nhảy lớ…",
    "subtitle": "Nâng cấp quy luật dãy số lên phạm vi 60 với các bước nhảy lớn cả xuôi lẫn ngược!",
    "icon": "🌀",
    "file": "ngay-54.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_54"
  },
  "55": {
    "title": "Tìm số bí ẩn nâng cao (? + 12 = 25)",
    "shortTitle": "Tìm số bí ẩn nâng cao (? +…",
    "subtitle": "Giải phương trình bậc nhất phiên bản nhí trong phạm vi 35!",
    "icon": "🗝️",
    "file": "ngay-55.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_55"
  },
  "56": {
    "title": "Cân bằng 2 vế (a + b = c + ?)",
    "shortTitle": "Cân bằng 2 vế (a + b = c +…",
    "subtitle": "Dạng toán tư duy nổi tiếng của Toán Singapore & TIMO: làm hai vế phương trình bằng nhau!",
    "icon": "⚖️",
    "file": "ngay-56.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_56"
  },
  "57": {
    "title": "Nhà thống kê nhí — Đọc Biểu đồ cột",
    "shortTitle": "Nhà thống kê nhí — Đọc Biể…",
    "subtitle": "Quan sát biểu đồ cột của Thỏ, Gấu, Sóc để tính độ chênh lệch giữa nhiều nhất và ít nhất!",
    "icon": "📈",
    "file": "ngay-57.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_57"
  },
  "58": {
    "title": "Thử thách Logic, Xếp hàng & Sudoku 3×3",
    "shortTitle": "Thử thách Logic, Xếp hàng…",
    "subtitle": "Rèn tư duy suy luận loại trừ như đề thi Toán tư duy quốc tế!",
    "icon": "♟️",
    "file": "ngay-58.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_58"
  },
  "59": {
    "title": "Đấu trường Tổng ôn 12 dạng Toán (1–100)",
    "shortTitle": "Đấu trường Tổng ôn 12 dạng…",
    "subtitle": "Chạy đà trước ngày tốt nghiệp! Kết hợp toàn bộ cộng trừ 100, nhân chia, đồng hồ, siêu thị, cân bằng!",
    "icon": "🚀",
    "file": "ngay-59.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_59"
  },
  "60": {
    "title": "LỄ TỐT NGHIỆP SIÊU NHÍ TOÁN HỌC SU CHIN",
    "shortTitle": "LỄ TỐT NGHIỆP SIÊU NHÍ TOÁ…",
    "subtitle": "Đỉnh cao hành trình 60 ngày tăng tốc! Chinh phục thử thách cuối cùng để nhận Cúp Vàng Danh Dự!",
    "icon": "👑",
    "file": "ngay-60.html",
    "ready": true,
    "totalStages": 3,
    "storageKey": "vuon_toan_su_chin_ngay_60"
  }
}
};
