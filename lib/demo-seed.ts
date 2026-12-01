import { DEFAULT_INVITATION_CONFIG } from "@/lib/invitation-templates";

export const demoSeed = {
  couple: 'Nam & An',
  date: '2027-02-14',
  region: 'Miền Bắc',
  inviteCode: 'K7Q2MX',
  doneCount: 2,
  totalTasks: 10,
  authUser: null as { email: string; name: string } | null,
  plan: 'free' as 'free' | 'pro',
  invitation: DEFAULT_INVITATION_CONFIG,
  bankInfo: {
    bankId: 'MB', // MBBank
    bankName: 'MBBank (Ngân hàng Quân Đội)',
    accountNumber: '0987654321',
    accountName: 'NGUYEN VAN NAM',
    qrTemplate: 'compact2'
  },
  venue: {
    name: 'Trung tâm Tiệc cưới Trống Đồng Palace',
    address: 'Số 72 Quán Sứ, Hoàn Kiếm, Hà Nội',
    time: '11:30 Chủ Nhật',
    mapLink: 'https://maps.google.com'
  },
  tasks: [
    { id: 't1', title: 'Xem ngày, giờ ăn hỏi & đón dâu', group: 'Phong tục & Nghi lễ', date: '2026-09-12', status: 'Đã chốt', done: true },
    { id: 't2', title: 'Đặt tráp ăn hỏi (7 lễ truyền thống)', group: 'Lễ ăn hỏi', date: '2026-09-18', status: 'Đang chuẩn bị', done: false },
    { id: 't3', title: 'Chốt danh sách đội bê tráp nam & nữ', group: 'Lễ ăn hỏi', date: '2026-10-05', status: 'Đang chuẩn bị', done: false },
    { id: 't4', title: 'Mua & chuẩn bị trang phục, phong bì duyên cho đội bê tráp', group: 'Lễ ăn hỏi', date: '2026-10-14', status: 'Đang chuẩn bị', done: false },
    { id: 't5', title: 'Chọn studio, xem album mẫu pre-wedding', group: 'Hình ảnh & Kỷ niệm', date: '2026-08-20', status: 'Dự kiến', done: true },
    { id: 't6', title: 'Đặt cọc gói chụp ảnh cưới studio', group: 'Hình ảnh & Kỷ niệm', date: '2026-10-15', status: 'Sắp đến hạn', done: false },
    { id: 't7', title: 'Thử váy cưới và áo dài đón dâu', group: 'Trang phục', date: '2026-11-02', status: 'Đang chuẩn bị', done: false },
    { id: 't8', title: 'Chốt thực đơn cỗ cưới với nhà hàng', group: 'Tiệc cưới', date: '2026-12-05', status: 'Chưa bắt đầu', done: false },
    { id: 't9', title: 'Gửi thiệp mời hai bên gia đình & link RSVP', group: 'Khách mời', date: '2027-01-03', status: 'Chưa bắt đầu', done: false },
    { id: 't10', title: 'Xác nhận số bàn & mâm dự phòng với nhà hàng', group: 'Tiệc cưới', date: '2027-02-07', status: 'Chưa bắt đầu', done: false }
  ],
  expenses: [
    { id: 'e1', title: 'Tiệc cưới nhà gái', vendor: 'Nhà hàng Hoa Sen', payer: 'Nhà gái', amount: 120000000, paid: 60000000, due: '2027-01-10' },
    { id: 'e2', title: 'Váy cưới & áo dài', vendor: 'Lụa Bridal', payer: 'Hai bạn', amount: 18000000, paid: 9000000, due: '2026-12-01' },
    { id: 'e3', title: 'Tráp ăn hỏi', vendor: 'Cưới hỏi Hồng Phúc', payer: 'Nhà trai', amount: 12500000, paid: 5000000, due: '2026-09-10' },
    { id: 'e4', title: 'Xe cưới', vendor: 'Chưa chốt', payer: 'Nhà trai', amount: 6000000, paid: 0, due: '2027-02-12' },
    { id: 'e5', title: 'Đặt cọc studio', vendor: 'Mộc Studio', payer: 'Hai bạn', amount: 5000000, paid: 5000000, due: '2026-10-15' }
  ],
  guests: [
    { id: 'g1', name: 'Ông bà nội', side: 'Nhà trai', group: 'Họ hàng', status: 'Sẽ đến', tables: 2, phone: '0912345678', note: 'Đại biểu VIP nhà trai' },
    { id: 'g2', name: 'Cô Mai và gia đình', side: 'Nhà gái', group: 'Họ hàng', status: 'Chờ phản hồi', tables: 1, phone: '0988776655', note: 'Đi 4 người' },
    { id: 'g3', name: 'Phương Anh', side: 'Nhà gái', group: 'Bạn bè', status: 'Sẽ đến', tables: 0, phone: '0901234567', note: 'Bạn thân cô dâu' },
    { id: 'g4', name: 'Minh Hoàng', side: 'Nhà trai', group: 'Bạn bè', status: 'Sẽ đến', tables: 0, phone: '0933445566', note: 'Bạn đại học chú rể' },
    { id: 'g5', name: 'Chú Hùng (Cơ quan)', side: 'Nhà trai', group: 'Đồng nghiệp', status: 'Chưa mời', tables: 0, phone: '0945678901', note: 'Cần gửi thiệp giấy' },
    { id: 'g6', name: 'Bác Tuấn & Bác Lan', side: 'Nhà gái', group: 'Họ hàng', status: 'Sẽ đến', tables: 1, phone: '0977889900', note: 'Bên ngoại cô dâu' },
    { id: 'g7', name: 'Hội bạn thân Cấp 3', side: 'Nhà gái', group: 'Bạn bè', status: 'Chờ phản hồi', tables: 0, phone: '0966554433', note: 'Dự kiến 6 người' },
    { id: 'g8', name: 'CLB Bóng đá cuối tuần', side: 'Nhà trai', group: 'Bạn bè', status: 'Chưa mời', tables: 0, phone: '0922334455', note: 'Mời chung nhóm' }
  ],
  gifts: [
    { id: 'm1', guest: 'Ông bà nội', kind: 'Phong bì', amount: 5000000, event: 'Tiệc nhà trai', note: 'Trao tận tay' },
    { id: 'm2', guest: 'Cô Mai và gia đình', kind: 'Phong bì', amount: 3000000, event: 'Tiệc nhà gái', note: 'Chúc hai cháu trăm năm hạnh phúc' },
    { id: 'm3', guest: 'Phương Anh', kind: 'Vàng', amount: 0, event: 'Tiệc nhà gái', note: '1 chỉ vàng 9999' },
    { id: 'm4', guest: 'Minh Hoàng', kind: 'Phong bì', amount: 2000000, event: 'Tiệc nhà trai', note: 'Chuyển khoản VietQR' },
    { id: 'm5', guest: 'Bác Tuấn & Bác Lan', kind: 'Quà', amount: 0, event: 'Tiệc nhà gái', note: 'Bộ ấm chén Bát Tràng cao cấp' }
  ],
  wishes: [
    { id: 'w1', name: 'Bác Thành (Nhà trai)', message: 'Chúc hai cháu trăm năm tình viên mãn, bạc đầu nghĩa phu thê! Luôn yêu thương và nhường nhịn nhau.', time: 'Hôm qua' },
    { id: 'w2', name: 'Phương Anh & Gia đình', message: 'Mừng cô bạn thân xinh đẹp nhất tìm được bến đỗ bình yên. Chúc hai bạn sớm đón thêm thiên thần nhỏ!', time: 'Hôm nay' },
    { id: 'w3', name: 'Minh Hoàng & Hội bạn đại học', message: 'Chúc người anh em Nam chính thức bước vào hội những người đàn ông có gia đình hạnh phúc! Hẹn bùng cháy ở tiệc cưới.', time: '2 giờ trước' }
  ]
};
