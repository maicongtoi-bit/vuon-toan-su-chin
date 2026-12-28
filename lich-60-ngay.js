// ============================================================================
// CẤU HÌNH LỘ TRÌNH 60 NGÀY VƯỜN TOÁN CỦA BÉ SU CHIN
// Ngày 1 bắt đầu: Thứ Hai, 28/12/2026  -->  Ngày 60 kết thúc: Thứ Năm, 25/02/2027
//
// HƯỚNG DẪN THÊM BÀI HỌC CHO CÁC NGÀY TIẾP THEO (NGÀY 2 -> NGÀY 60):
// - Đặt tên file theo mẫu: ngay-02.html, ngay-03.html, ..., ngay-60.html
// - Cách 1 (Nhanh nhất): chạy file dua-len-github.bat (hoặc python cap-nhat-github.py),
//   công cụ sẽ tự động nhận diện file mới, cập nhật danh sách dưới đây và đẩy lên GitHub!
// - Cách 2 (Tải trực tiếp lên web GitHub): trang chủ index.html cũng tự động dò tìm
//   file ngay-XX.html trên GitHub Pages để bật nút "Vào học ngay" mà không cần sửa code.
// - Nếu muốn đặt tên bài học & biểu tượng riêng thật đẹp, khai báo trong baiHocTheoNgay.
// ============================================================================

window.CAUHINH_60_NGAY = {
  ngayBatDau: '2026-12-28', // Ngày 1 = 28/12/2026 (YYYY-MM-DD)
  tongSoNgay: 60,
  tenBeMacDinh: 'Su Chin',

  // 6 Chặng hành trình (mỗi chặng 10 ngày)
  cacChangLon: [
    {
      id: 1,
      tuNgay: 1,
      denNgay: 10,
      ten: 'Chặng 1 • Khu Vườn Táo Đỏ',
      moTa: 'Khởi động đếm số, so sánh, tách – gộp và làm quen tia số cùng Thỏ Bông',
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
      moTa: 'Vui học phép cộng – trừ trong phạm vi 10, nhận biết hình khối quanh bé',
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
      moTa: 'Khám phá chục và đơn vị, đếm nhanh tới 20 và giải toán có lời văn bằng tranh',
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
      moTa: 'Phép cộng – trừ phạm vi 20, quy luật dãy hình và tư duy logic vui nhộn',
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
      moTa: 'Đo độ dài, xem đồng hồ, ngày tháng và bài toán thực tế cùng bạn thú rừng',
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
      moTa: 'Tổng hợp phản xạ nhanh, thử thách trí tuệ và lễ trao Cúp Vàng 60 Ngày!',
      icon: '👑',
      gradient: 'from-pink-500 to-rose-600',
      border: 'border-rose-700',
      badgeBg: 'bg-pink-100 text-pink-800 border-pink-300'
    }
  ],

  // Biểu tượng luân phiên sinh động cho các ngày chưa khai báo riêng
  iconsMacDinh: [
    '🍎', '🍓', '🐰', '🐊', '🐻', '🐿️', '🦋', '🐼', '🦊', '🌟',
    '🌼', '🍊', '🐥', '🐢', '🐝', '🎈', '🍉', '🦄', '🍭', '🏆'
  ],

  // Danh sách chi tiết bài học từng ngày (1 -> 60)
  baiHocTheoNgay: {
    1: {
      title: 'Thỏ Bông Phiêu Lưu Vườn Táo',
      shortTitle: 'Phiêu Lưu Vườn Táo',
      subtitle: '10 Chặng vui học & Buổi học 35 phút: Đếm 1–20, Thu âm, Cá Sấu So Sánh, Tách – Gộp & Nhảy Tia Số',
      icon: '🍎',
      file: 'ngay-01.html',
      ready: true,
      totalStages: 10,
      storageKey: 'vuon_toan_su_chin_v1'
    }
    // Ví dụ khi thêm Ngày 2 (29/12/2026):
    // 2: {
    //   title: 'Thỏ Bông & Giỏ Dâu Tây Ngọt',
    //   shortTitle: 'Giỏ Dâu Tây Ngọt',
    //   subtitle: 'Ôn đếm nhanh và so sánh nhiều hơn – ít hơn',
    //   icon: '🍓',
    //   file: 'ngay-02.html',
    //   ready: true
    // }
  }
};
