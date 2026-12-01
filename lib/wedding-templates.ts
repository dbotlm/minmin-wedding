export interface WeddingTemplateTask {
  title: string;
  group: string;
  stage: string;
  timeline: string;
  suggestedDueOffsetDays: number; // offset relative to wedding date (e.g. -180 = 6 months before)
  note?: string;
}

export const VIETNAM_WEDDING_CHECKLIST: WeddingTemplateTask[] = [
  // Giai đoạn 1: Chuẩn bị sớm (Trước 6 - 9 tháng)
  {
    title: "Xem ngày lành tháng tốt (Dạm ngõ, Ăn hỏi, Đón dâu)",
    group: "Phong tục & Nghi lễ",
    stage: "Trước 6 - 9 tháng",
    timeline: "6 - 9 tháng trước",
    suggestedDueOffsetDays: -240,
    note: "Hai bên gia đình thống nhất ngày giờ hoàng đạo cho các nghi thức cưới.",
  },
  {
    title: "Gặp gỡ hai bên gia đình (Lễ chạm ngõ)",
    group: "Phong tục & Nghi lễ",
    stage: "Trước 6 - 9 tháng",
    timeline: "6 - 9 tháng trước",
    suggestedDueOffsetDays: -210,
    note: "Buổi gặp mặt chính thức đầu tiên giữa hai họ để bàn chuyện hôn sự.",
  },
  {
    title: "Dự trù ngân sách và phân chia tài chính hai bên",
    group: "Ngân sách",
    stage: "Trước 6 - 9 tháng",
    timeline: "6 - 9 tháng trước",
    suggestedDueOffsetDays: -200,
    note: "Thống nhất các khoản chi: bên nào phụ trách tiệc, tráp lễ, nhẫn cưới.",
  },
  {
    title: "Khảo sát và đặt cọc trung tâm tiệc cưới / nhà hàng",
    group: "Tiệc cưới",
    stage: "Trước 6 - 9 tháng",
    timeline: "6 - 9 tháng trước",
    suggestedDueOffsetDays: -180,
    note: "Đặt sớm để giữ sảnh tiệc đẹp vào các ngày cuối tuần cao điểm.",
  },

  // Giai đoạn 2: Chuẩn bị trang phục & hình ảnh (Trước 3 - 5 tháng)
  {
    title: "Chọn studio & chụp ảnh cưới pre-wedding",
    group: "Hình ảnh & Kỷ niệm",
    stage: "Trước 3 - 5 tháng",
    timeline: "3 - 5 tháng trước",
    suggestedDueOffsetDays: -120,
    note: "Chụp ảnh sớm để có thời gian chỉnh sửa ảnh phóng và album.",
  },
  {
    title: "Chọn và đặt may / thuê áo dài ăn hỏi và váy cưới",
    group: "Trang phục",
    stage: "Trước 3 - 5 tháng",
    timeline: "3 - 5 tháng trước",
    suggestedDueOffsetDays: -100,
    note: "Áo dài truyền thống cho lễ gia tiên và váy cưới cho tiệc chính.",
  },
  {
    title: "Chọn mua nhẫn cưới & trang sức cưới hồi môn",
    group: "Trang phục",
    stage: "Trước 3 - 5 tháng",
    timeline: "3 - 5 tháng trước",
    suggestedDueOffsetDays: -90,
    note: "Thử size nhẫn, khắc tên kỷ niệm bên trong nhẫn cưới.",
  },
  {
    title: "Lập danh sách khách mời sơ bộ của 2 bên gia đình",
    group: "Khách mời",
    stage: "Trước 3 - 5 tháng",
    timeline: "3 - 5 tháng trước",
    suggestedDueOffsetDays: -80,
    note: "Tập hợp danh sách họ hàng bên nội, ngoại và bạn bè cô dâu, chú rể.",
  },

  // Giai đoạn 3: Nghi thức & Lễ vật (Trước 1 - 2 tháng)
  {
    title: "Đặt tráp lễ ăn hỏi (Tráp truyền thống / Tráp rồng phượng)",
    group: "Lễ ăn hỏi",
    stage: "Trước 1 - 2 tháng",
    timeline: "1 - 2 tháng trước",
    suggestedDueOffsetDays: -50,
    note: "Miền Bắc thường là số tráp lẻ (5, 7, 9 tráp); miền Nam là số chẵn (6, 8 tráp).",
  },
  {
    title: "Chốt đội bê tráp nam nữ và chuẩn bị trang phục & phong bì duyên",
    group: "Lễ ăn hỏi",
    stage: "Trước 1 - 2 tháng",
    timeline: "1 - 2 tháng trước",
    suggestedDueOffsetDays: -40,
    note: "Chuẩn bị tiền lì xì may mắn trao duyên cho đội bê tráp.",
  },
  {
    title: "Thiết kế và in thiệp cưới (kèm tạo thiệp điện tử RSVP)",
    group: "Khách mời",
    stage: "Trước 1 - 2 tháng",
    timeline: "1 - 2 tháng trước",
    suggestedDueOffsetDays: -35,
    note: "In thiệp giấy trang trọng và chuẩn bị link thiệp online kèm mã VietQR.",
  },
  {
    title: "Thuê xe hoa rước dâu và xe chở đoàn đại biểu hai họ",
    group: "Phương tiện & Hậu cần",
    stage: "Trước 1 - 2 tháng",
    timeline: "1 - 2 tháng trước",
    suggestedDueOffsetDays: -30,
    note: "Chọn xe hoa chú rể và xe 16/29 chỗ cho họ hàng hai bên.",
  },
  {
    title: "Đặt thợ quay phim, chụp ảnh phóng sự cưới & MC",
    group: "Hình ảnh & Kỷ niệm",
    stage: "Trước 1 - 2 tháng",
    timeline: "1 - 2 tháng trước",
    suggestedDueOffsetDays: -25,
    note: "Thống nhất kịch bản MC và các khoảnh khắc cần quay chụp.",
  },

  // Giai đoạn 4: Hoàn tất & Nước rút (Trước 1 - 2 tuần)
  {
    title: "Gửi thiệp cưới tận tay hoặc qua thiệp điện tử",
    group: "Khách mời",
    stage: "Trước 1 - 2 tuần",
    timeline: "1 - 2 tuần trước",
    suggestedDueOffsetDays: -14,
    note: "Gửi trước 1 - 2 tuần để khách tiện sắp xếp công việc tham dự.",
  },
  {
    title: "Chốt số lượng mâm cỗ chính thức & mâm dự phòng với nhà hàng",
    group: "Tiệc cưới",
    stage: "Trước 1 - 2 tuần",
    timeline: "1 - 2 tuần trước",
    suggestedDueOffsetDays: -7,
    note: "Căn cứ vào danh sách khách phản hồi RSVP để chốt số bàn ăn.",
  },
  {
    title: "Sắp xếp sơ đồ chỗ ngồi và chia bàn tiệc cho từng nhóm",
    group: "Tiệc cưới",
    stage: "Trước 1 - 2 tuần",
    timeline: "1 - 2 tuần trước",
    suggestedDueOffsetDays: -5,
    note: "Phân biệt bàn đại biểu VIP hai họ, bạn bè, cơ quan đồng nghiệp.",
  },
  {
    title: "Chuẩn bị lễ gia tiên, bao lì xì dằn túi và quà cảm ơn",
    group: "Phong tục & Nghi lễ",
    stage: "Trước 1 - 2 tuần",
    timeline: "1 - 2 tuần trước",
    suggestedDueOffsetDays: -3,
    note: "Bàn thờ gia tiên trang nghiêm, hoa quả tươi, cau trầu.",
  },

  // Giai đoạn 5: Ngày cưới & Hậu hôn lễ
  {
    title: "Tổ chức Lễ Ăn hỏi & Lễ Rước dâu gia tiên",
    group: "Phong tục & Nghi lễ",
    stage: "Ngày trọng đại",
    timeline: "Ngày cưới",
    suggestedDueOffsetDays: 0,
    note: "Thực hiện đúng nghi lễ đón dâu, bái lạy tổ tiên và nhận lời chúc từ hai họ.",
  },
  {
    title: "Tổ chức Tiệc cưới và đón tiếp quan khách",
    group: "Tiệc cưới",
    stage: "Ngày trọng đại",
    timeline: "Ngày cưới",
    suggestedDueOffsetDays: 0,
    note: "Rót rượu mừng, cắt bánh, nâng ly chúc mừng cùng các khách mời.",
  },
  {
    title: "Kiểm đếm sổ tiền mừng cưới và gửi lời cảm ơn khách mời",
    group: "Sổ mừng & Sau cưới",
    stage: "Sau ngày cưới",
    timeline: "1 - 3 ngày sau cưới",
    suggestedDueOffsetDays: 2,
    note: "Đối chiếu phong bì, ghi vào sổ mừng cưới và nhắn tin cảm ơn khách tham dự.",
  },
];
