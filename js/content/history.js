// Tin nhắn cũ, có từ trước khi vào game. Kéo lên đọc lại để so giọng, so tên tài khoản, và hỏi lại chuyện cũ.
//
// core: ván nào cũng có. Đây là thói quen và tên tài khoản của người đó.
// pool: mỗi ván bốc ngẫu nhiên 3 chuyện, nên không ai học thuộc được.
// at: tháng (để xếp thứ tự), day: dòng ngày hiện trong khung chat. trait: chỉ dùng khi tính cách của ván này đúng số đó.
// chat: mỗi dòng một tin. ">" là bạn nhắn, "$" là biên lai, "~" là dòng ngày, "#" là ảnh (tên ảnh | chú thích), "@" là người trong nhóm.
// ask, right, wrong: câu hỏi lại chuyện cũ, người nhớ thì trả lời right, người lạ đoán mò thì ra wrong.
//
// Chuyện "chỉ hai người biết" không được nằm ở đây: ai đọc trộm được tin cũ là biết hết những gì viết trong này.

const HISTORY = {
  linh: {
    core: [
      {
        at: 6.2, day: "Tháng 6, trước ngày thi", trait: 0,
        chat: `Ê
Cho tao mượn 200k mua máy tính cầm tay, cái cũ bấm 2 cộng 2 ra 5
> Trời, vậy mà mày xài nó cả năm
Hèn chi điểm toán tao vậy đó
> Đọc số tài khoản đi
DANG KHANH LINH, thứ sáu tao trả
$ Bạn đã chuyển 200.000đ cho DANG KHANH LINH
~ Thứ sáu
Ê
Trả nè, đúng thứ sáu nha
$ Ting ting! DANG KHANH LINH gửi bạn 200.000đ`,
        ask: "Hồi tháng 6 mày mượn tao bao nhiêu, mua cái gì?", right: "200k, mua máy tính bấm 2 cộng 2 ra 5 chứ gì. Tao trả đúng thứ sáu nha", wrong: "Chắc cỡ 500k, mua đồ lặt vặt thôi. Lâu quá mình quên rồi",
      },
      {
        at: 6.2, day: "Tháng 6, trước ngày thi", trait: 1,
        chat: `Ê
Cho tao mượn 200k mua máy tính cầm tay, cái cũ bấm 2 cộng 2 ra 5
> Trời, vậy mà mày xài nó cả năm
Hèn chi điểm toán tao vậy đó
> Đọc số tài khoản đi
DANG KHANH LINH, thứ sáu tao trả
$ Bạn đã chuyển 200.000đ cho DANG KHANH LINH
~ Thứ hai tuần sau
> Ê, thứ sáu của mày là thứ sáu nào vậy
Chết, tao quên. Chuyển liền nè, đừng méc má tao
$ Ting ting! DANG KHANH LINH gửi bạn 200.000đ`,
        ask: "Hồi tháng 6 mày mượn tao bao nhiêu, mua cái gì?", right: "200k, mua máy tính bấm 2 cộng 2 ra 5 chứ gì. Tao trả trễ có ba ngày mà nhắc hoài", wrong: "Chắc cỡ 500k, mua đồ lặt vặt thôi. Lâu quá mình quên rồi",
      },
    ],
    pool: [
      {
        at: 7.1, day: "Tháng 7, đi coi trường",
        chat: `Ê mai 5 giờ sáng xe chạy đó
Tao đặt hai vé rồi, vé mày 95k
$ Bạn đã chuyển 95.000đ cho DANG KHANH LINH
> Mày dậy nổi không
Tao thức luôn cho chắc
~ 5 giờ 40 sáng
> Linh ơi
> LINH
Tao mới dậy, kêu bác tài chờ tao đánh răng`,
        ask: "Vé xe hồi tháng 7 đi coi trường bao nhiêu một vé?", right: "95k. Mà tao ngủ quên nên bác tài chửi cả hai đứa", wrong: "Khoảng 200k đó, lâu rồi ai mà nhớ",
      },
      {
        at: 5.5, day: "Tháng 5, con mèo",
        chat: `Ê coi nè
# Ảnh con mèo | Con mèo vàng ngồi trong nồi cơm điện, mặt rất nghiêm trọng
Đặt tên cho nó đi mày
> Ba Xu, mặt nó như bị ai thiếu nợ
Duyệt
Ba Xu vừa ị lên vở hóa của tao
> Nó chấm bài đó`,
        ask: "Con mèo nhà mày tên gì, ai đặt?", right: "Ba Xu, mày đặt chứ ai. Giờ nó vẫn cái mặt thiếu nợ", wrong: "Tên Miu, mình đặt mà",
      },
      {
        at: 6.6, day: "Tháng 6, thi xong",
        chat: `Ê thi xong rồiiii
> Làm được không
Được. Mà tao để quên áo khoác trong phòng thi
Quay lại lấy thì thầy giám thị đang mặc
> Rồi sao
Thầy nói phòng lạnh. Tao kêu dạ thầy mặc đi
Giờ tao không còn áo khoác`,
        ask: "Hôm thi xong mày mất cái gì?", right: "Cái áo khoác, thầy giám thị mặc luôn. Tao còn thấy thầy mặc đi chợ", wrong: "Mất cây viết thì phải, chuyện nhỏ mà",
      },
      {
        at: 7.6, day: "Tháng 7, đi làm thêm",
        chat: `Ê tao xin được chân phụ quán chè rồi
Ngày đầu làm bể 4 cái ly
> Bị trừ lương không
Cô chủ nói thôi con về nghỉ cho cô nhờ
> Làm được mấy ngày
Nửa ngày`,
        ask: "Hồi hè mày phụ quán chè được bao lâu?", right: "Nửa ngày, bể 4 cái ly. Nhắc chi đau lòng vậy trời", wrong: "Hai tháng hè luôn đó, mệt ghê",
      },
      {
        at: 8.1, day: "Tháng 8, tìm phòng",
        chat: `Ê tao tìm được phòng rồi, kế bên hẻm mày luôn
Ba bước là tới
> Bước của ai
Của người khổng lồ
> Vậy tối qua ăn chè nha
Mày bao thì qua`,
      },
      {
        at: 5.2, day: "Tháng 5, giờ ra chơi",
        chat: `Ê mày làm bài văn chưa
> Rồi, 4 trang
Tao viết được tên với lớp
> Vậy là hơn nửa rồi đó
Cảm ơn mày, bạn tốt ghê
Cho tao coi 4 trang kia đi`,
      },
      {
        at: 8.5, day: "Tháng 8, cắt tóc",
        chat: `Tao mới cắt tóc
Xấu tới mức chú thợ tự giảm giá
> Giảm nhiêu
Còn 20k. Chú kêu lần sau qua chú đền
> Gửi hình coi
Không. Hình này mà lộ ra là hết tình bạn`,
        ask: "Bữa mày cắt tóc hết bao nhiêu tiền?", right: "20k, xấu quá nên chú thợ tự giảm. Cấm kể ai nghe", wrong: "Chắc 100k, tiệm nào chẳng vậy",
      },
    ],
    chitchat: [
      ["Ê, đang làm gì đó?", "Đang nhìn trần nhà. Nó cũng đang nhìn tao"],
      ["Ba Xu sao rồi mày?", "Nó mới giành cái gối của tao. Giờ tao nằm dép"],
      ["Lớp mới vui không?", "Vui. Tao ngồi cạnh một đứa cũng quên đem bút, hai đứa nhìn nhau cười"],
      ["Bữa nay ăn gì?", "Mì. Hôm qua cũng mì. Hôm kia mì có trứng, hôm kia giàu"],
      ["Nhớ nhà không mày?", "Nhớ. Mà đừng nói má tao biết, má bay lên liền đó"],
      ["Mày đổi mật khẩu chưa?", "Đổi rồi, khó tới mức tao cũng vô không được"],
    ],
  },

  khang: {
    core: [
      {
        at: 8.6, day: "Cuối tháng 8, xin ở ghép",
        chat: `Chào ông/bà, tui thấy tin tìm người ở ghép phòng hẻm 417
> Phòng còn một chỗ nè, bạn ở không
Ở chớ. Tui tên Khang, sạch sẽ, vui tính, có ngáy nhẹ kkk
> Nhẹ cỡ nào
Hàng xóm cũ nói giống xe máy nổ xa xa
Tui đưa cọc cho bác chủ rồi nha, có giấy đàng hoàng
# Ảnh biên nhận | Giấy nhận cọc phòng, có chữ ký bác chủ trọ`,
        ask: "Hồi xin ở ghép, Khang tự khai mình có tật gì?", right: "Ngáy nhẹ kkk. Giống xe máy nổ xa xa thôi à", wrong: "Mình có tật gì đâu bạn",
      },
      {
        at: 9, day: "Tháng 9, hôm dọn vô",
        chat: `Tui mua đồ chung rồi nè, quạt 180k, xô với chậu 60k, móc áo 20k
# Ảnh hóa đơn | Hóa đơn đồ dùng, tổng 260.000đ, có đóng dấu tiệm
Chia đôi nha
> 130k đúng không, tài khoản nào
TRAN DUY KHANG á
$ Bạn đã chuyển 130.000đ cho TRAN DUY KHANG
Okela kkk. Tiền bạc là phải có hóa đơn, má tui dặn vậy`,
        ask: "Bữa mua đồ chung, mỗi đứa hết bao nhiêu?", right: "130k, tui có chụp hóa đơn luôn mà. Má tui dặn phải chụp kkk", wrong: "Hình như 200k, mình không nhớ rõ",
      },
    ],
    pool: [
      {
        at: 8.7, day: "Cuối tháng 8, trúng thưởng",
        chat: `Ê có số lạ kêu tui trúng điện thoại, đóng 50k phí ship là gửi liền
> Đừng đóng nha
Tui đóng rồi kkk
> Trời ơi
~ Ba ngày sau
> Rồi có điện thoại không
Có gửi á
Gửi cái ốp lưng`,
        ask: "Vụ trúng điện thoại, cuối cùng Khang nhận được cái gì?", right: "Cái ốp lưng. Còn không vừa máy tui nữa chớ kkk", wrong: "Thì nhận được điện thoại chứ gì bạn",
      },
      {
        at: 9.01, day: "Tháng 9, chia giường",
        chat: `Ai nằm gần cửa sổ đây
> Oẳn tù tì đi, một hai ba
> Bao
Búa
> Lại nha. Bao
Búa
> Khang ơi
Búa
Ủa sao tui thua hoài vậy kkk`,
        ask: "Tụi mình chia giường bằng cách nào?", right: "Oẳn tù tì, tui ra búa ba lần. Lần sau tui cũng ra búa kkk", wrong: "Bốc thăm, mình nhớ mà",
      },
      {
        at: 9.02, day: "Tháng 9, mất chìa khóa",
        chat: `Ông/bà thấy chìa khóa của tui đâu hông
> Coi trong túi quần chưa
Coi rồi
> Trên cửa?
Ờ nó cắm trên cửa từ hồi sáng kkk
> Vậy cả ngày nay phòng mình mở à
Mở hé thôi`,
        ask: "Bữa mất chìa khóa, cuối cùng nó nằm ở đâu?", right: "Cắm trên cửa cả ngày luôn kkk. Bác chủ mà biết là tui dọn ra ngoài ngủ", wrong: "Trong túi quần chứ đâu bạn",
      },
      {
        at: 8.8, day: "Cuối tháng 8, đem gì theo",
        chat: `Tui đem theo cây đàn được hông
> Bạn biết đàn hả
Hông, mà để đó nhìn cho nó nghệ
> Rồi còn đem gì nữa
Một thùng mì, hai cái gối, với niềm tin`,
        ask: "Lúc dọn vô Khang đem theo cái gì mà không biết xài?", right: "Cây đàn á kkk. Để nhìn cho nó nghệ thôi", wrong: "Mình cái gì chẳng biết xài bạn ơi",
      },
      {
        at: 9.03, day: "Tháng 9, 1 giờ sáng",
        chat: `Ngủ chưa
> Chưa
Tui cũng chưa
> Mình nằm cách nhau có hai mét, sao phải nhắn
Tui sợ làm ồn kkk`,
      },
      {
        at: 8.9, day: "Cuối tháng 8, hỏi giờ giấc",
        chat: `Ông/bà ngủ mấy giờ
> 11 giờ
Tui cũng 11 giờ
Mà 11 giờ trưa kkk
> …
Giỡn thôi, tui ngủ lúc nào mệt`,
      },
    ],
    chitchat: [
      ["Khang ăn cơm chưa?", "Rồi. Mà nếu ông/bà nấu thì tui chưa kkk"],
      ["Bữa giờ có ai lạ nhắn không?", "Có, kêu tui trúng xe hơi. Tui hỏi xe chạy xăng hay chạy bằng niềm tin, họ chặn tui luôn"],
      ["Tối nay ai rửa chén?", "Oẳn tù tì đi. Tui ra búa đó, nói trước cho công bằng"],
      ["Học hành sao rồi?", "Tui đi học đủ hết. Hiểu thì chưa đủ kkk"],
      ["Bên phòng mình còn mì không?", "Còn một gói. Tui viết tên tui lên rồi, mà viết bằng bút chì á"],
      ["Cuối tuần Khang làm gì?", "Ngủ bù. Tui còn thiếu cỡ hai tháng"],
    ],
  },

  vy: {
    core: [
      {
        at: 8.6, day: "Cuối tháng 8, nhận việc",
        chat: `Em được nhận. Tuần sau bắt đầu.
Lương 160 nghìn một ca. Cuối tháng chị trả một lần, qua tài khoản.
> Dạ, em cảm ơn chị
Chuyện tiền bạc chị luôn nói trong nhóm làm việc trước, rồi mới nhắn riêng.
Ai nhắn tên chị mà trong nhóm không có gì thì em hỏi lại.
> Dạ em nhớ`,
        ask: "Chị ơi, lương của em chị trả khi nào ha?", right: "Cuối tháng, một lần. Hôm nhận việc chị nói rồi.", wrong: "Cuối tuần mình trả bạn nhé 😊",
      },
      {
        at: 9, day: "Tháng 9, nhận hàng",
        chat: `Sáng mai cửa hàng Minh Tâm giao ly mới. Em nhận giúp chị, 24 cái.
Chị chỉ mua đồ ở đó, từ hồi mở quán tới giờ.
~ Sáng hôm sau
> Chị ơi em đếm có 23 cái
Em nhìn lại tay em đang cầm gì.
> Dạ đủ 24`,
        ask: "Đợt ly mới mình lấy ở đâu, bao nhiêu cái chị nhớ không?", right: "24 cái, ở Minh Tâm. Cái thứ 24 lúc đó nằm trên tay em.", wrong: "50 cái, chỗ quen của mình thôi bạn",
      },
    ],
    pool: [
      {
        at: 8.2, day: "Tháng 8, hẹn phỏng vấn",
        chat: `Chào em. Chị là Vy, chủ quán cà phê trong hẻm 417. Chị nhận được đơn của em.
15 giờ chiều mai em tới quán được không?
> Dạ được chị
Em mang theo giấy tờ tùy thân. Quán không thu khoản phí nào.
> Dạ em cảm ơn chị`,
        ask: "Hôm hẹn phỏng vấn, chị dặn em mang theo gì?", right: "Giấy tờ tùy thân. Chị cũng nói rõ là không thu phí.", wrong: "Mang tiền đồng phục đó bạn 😊",
      },
      {
        at: 9.01, day: "Tháng 9, ca đầu tiên",
        chat: `Em uống được cà phê không?
> Dạ được, mà uống vô là em run tay
Vậy em uống ca cao.
Chị không muốn em run tay khi đang cầm ly của chị.`,
        ask: "Sao chị không cho em uống cà phê vậy?", right: "Em uống vô là run tay. Chị tiếc ly.", wrong: "Cà phê đắt lắm bạn ơi, tiết kiệm nhé 😅",
      },
      {
        at: 9.02, day: "Tháng 9, mật khẩu wifi",
        chat: `Khách hỏi mật khẩu wifi thì em nói gì?
> Dạ: uongnuocdi
Đúng. Uống nước xong mới có mạng.
> Có khách hỏi mật khẩu khác được không
Được. Mật khẩu là gọi thêm bánh.`,
        ask: "Mật khẩu wifi của quán mình là gì chị ơi?", right: "uongnuocdi. Em quên thì nhìn lên bảng.", wrong: "Để mình hỏi lại rồi báo bạn nhé",
      },
      {
        at: 8.8, day: "Cuối tháng 8, xếp ca",
        chat: `Tháng này em học buổi nào?
> Dạ thứ hai tới thứ năm
Vậy chị xếp tối đa tám ca một tháng. Hơn nữa thì em gục.
> Em khỏe mà chị
Ai cũng nói vậy.`,
        ask: "Một tháng chị cho em làm nhiều nhất mấy ca?", right: "Tám ca. Nhiều hơn thì em gục, chị không chịu.", wrong: "Bao nhiêu cũng được bạn ơi, càng nhiều càng tốt",
      },
      {
        at: 9.03, day: "Tháng 9, xếp ly", trait: 0,
        chat: `Ly ở hàng thứ hai em xếp lệch.
> Dạ lệch nhiều không chị
Nửa đốt ngón tay. Chị xếp lại rồi.`,
      },
      {
        at: 9.03, day: "Tháng 9, ổ bánh cuối", trait: 1,
        chat: `Trên kệ còn một ổ bánh mì. Chị để phần em.
> Chị ơi sao trên đó ghi tên em luôn vậy
Để mấy bạn kia khỏi hỏi.`,
      },
    ],
    chitchat: [
      ["Chị ơi, hôm nay quán đông không?", "Vừa đủ để chị quên ăn trưa."],
      ["Chị ăn gì chưa?", "Chưa. Em hỏi làm chị mới nhớ. Cảm ơn em."],
      ["Chị ơi, có khách nào kỳ không?", "Có. Gọi cà phê không đường, rồi xin thêm đường."],
      ["Em cần học thêm món nào không chị?", "Em học cười trước đi. Món nào cũng cần."],
      ["Tuần này chị mệt không?", "Hơi mệt. Nhưng loa kêu ting ting thì đỡ."],
      ["Chị thích khách kiểu gì?", "Kiểu trả ly về đúng chỗ."],
    ],
  },

  quan: {
    core: [
      {
        at: 8.7, day: "Cuối tháng 8, quỹ lớp",
        chat: `1. Quỹ lớp học kỳ này 50 nghìn một bạn.
2. Danh sách ai đã nộp mình ghim trong nhóm lớp.
3. Tài khoản: LE MINH QUAN.
$ Bạn đã chuyển 50.000đ cho LE MINH QUAN
> Mình chuyển rồi nha Quân
Mình đã đánh dấu tên bạn, số thứ tự 12. Cảm ơn bạn.`,
        ask: "Quỹ lớp mình đóng bao nhiêu, số thứ tự mấy vậy Quân?", right: "50 nghìn, bạn số 12. Danh sách mình vẫn ghim trong nhóm lớp.", wrong: "100 nghìn thì phải, số thứ tự để mình coi lại sau nha b",
      },
      {
        at: 9, day: "Tháng 9, hỏi phòng học", trait: 0,
        chat: `> Quân ơi mai học phòng nào
B204.
> Nhanh dữ
Mình đang cầm máy sẵn.
> Lỡ mình hỏi lúc 3 giờ sáng thì sao
Thì 3 giờ 01 mình trả lời.`,
      },
      {
        at: 9, day: "Tháng 9, hỏi phòng học", trait: 1,
        chat: `> Quân ơi mai học phòng nào
~ Tối hôm sau
B204. Xin lỗi bạn, giờ mình mới đọc tin.
> Mình học xong luôn rồi
Vậy bạn cho mình hỏi: hôm nay học phòng nào?`,
      },
    ],
    pool: [
      {
        at: 8.8, day: "Cuối tháng 8, áo lớp",
        chat: `Kết quả bình chọn màu áo lớp:
1. Xanh rêu: 14 phiếu.
2. Hồng cánh sen: 17 phiếu.
> Ai bầu hồng cánh sen vậy trời
Mình.`,
        ask: "Áo lớp mình màu gì, ai bầu vậy?", right: "Hồng cánh sen. Có một phiếu của mình, mình không hối hận.", wrong: "Xanh dương, cả lớp chọn mà b",
      },
      {
        at: 9.01, day: "Tháng 9, nhầm giáo trình",
        chat: `Bạn đang cầm nhầm giáo trình của mình. Của mình có ghi tên ở trang 17.
> Đúng rồi nè. Mà sao lại trang 17
Trang 1 thì ai cũng xé được.`,
        ask: "Giáo trình của Quân ghi tên ở trang mấy?", right: "Trang 17. Trang 1 thì ai cũng xé được.", wrong: "Trang đầu chứ trang nào b",
      },
      {
        at: 8.75, day: "Cuối tháng 8, sinh hoạt đầu khóa",
        chat: `Bạn đang ở đâu? Hội trường điểm danh rồi.
> Mình đang ở nhà xe
Hội trường ở hướng ngược lại.
1. Bạn quay lưng.
2. Đi thẳng.
3. Đừng hỏi bác bảo vệ, bác cũng mới.`,
        ask: "Hôm sinh hoạt đầu khóa mình đi lạc ra đâu, Quân nhớ không?", right: "Nhà xe. Mình phải chỉ đường ba bước.", wrong: "Căng tin đúng hông b",
      },
      {
        at: 9.02, day: "Tháng 9, trước tiết thể dục",
        chat: `Bạn nhớ mang giày thể thao nhé.
> Quân mang chưa
Mình mang rồi. Hai chiếc bên trái.
> Rồi sao chạy
Mình xin làm trọng tài.`,
        ask: "Bữa thể dục Quân mang giày gì?", right: "Hai chiếc bên trái. Mình đã kiểm điểm bản thân.", wrong: "Giày thể thao bình thường thui b",
      },
      {
        at: 8.95, day: "Cuối tháng 8, nhắc trước",
        chat: `Mình mới nhận làm lớp trưởng nên nói trước với bạn:
1. Thông báo nào cũng lên nhóm lớp trước.
2. Mình nhắn riêng chỉ để nhắc lại.
3. Mình không giỏi đùa.
> Cái số 3 là đùa hả
Không.`,
      },
    ],
    chitchat: [
      ["Quân ơi, hôm nay có gì mới không?", "Có hai việc. Một là không có gì mới. Hai là mình vừa báo bạn việc đó."],
      ["Quân học bài chưa?", "Mình học rồi. Giờ mình học lại, vì quên."],
      ["Cuối tuần Quân làm gì?", "Mình đá bóng. Vị trí của mình là ngồi ghi tỉ số."],
      ["Làm lớp trưởng mệt không Quân?", "Mệt vừa. Khi có người hỏi thăm thì mình đỡ mệt, như bây giờ."],
      ["Quân có hay đùa không?", "Mình có đùa một lần, hồi tháng 3."],
      ["Lớp mình dạo này sao?", "Ổn. Có ba bạn đi trễ, trong đó có mình."],
    ],
  },

  di: {
    core: [
      {
        at: 7.3, day: "Tháng 7, đôi dép",
        chat: `Con ơi cho dì xin số tài khoản 🌹
> Chi vậy dì
Dì gửi tiền mua dép. Chị Hai nói con mang đôi dép đứt quai đi khắp xóm
$ Ting ting! NGUYEN THI THAO gửi bạn 150.000đ
> Con cảm ơn dì
Mua đôi nào chắc chắc nha con 🌹🌹`,
        ask: "Hồi tháng 7 dì gửi tiền cho con mua gì vậy dì?", right: "Mua dép chứ gì 🌹 Con mang đôi dép đứt quai đi khắp xóm mà", wrong: "Mua sách vở đúng không bạn, mình nhớ mà",
      },
      {
        at: 8.3, day: "Tháng 8, bình chọn cho bé Na",
        chat: `Con vô bình chọn cho bé Na với, bấm link là được 🌹
> Dì ơi link này lạ lắm, ai gửi dì vậy
Cô Bảy gửi. Cô Bảy nói người ta gửi cô Bảy
> Người ta là ai dì
Ừ ha
> Dì đừng bấm nha, mất tài khoản đó
Dì lỡ bấm một chút xíu rồi. Để dì xóa 🌹`,
        ask: "Link bình chọn hồi tháng 8 là ai gửi cho dì?", right: "Cô Bảy đó con. Dì xóa rồi, dì sợ rồi 🌹", wrong: "Bạn mình gửi thôi, có gì đâu mà hỏi",
      },
    ],
    pool: [
      {
        at: 6.4, day: "Tháng 6, cây trầu bà",
        chat: `Cây trầu bà của dì chết rồi con ơi 🌹
> Dì tưới nhiều quá hả
Đâu có, dì tưới trà nóng cho nó ấm bụng
> …
Nó đi thanh thản lắm con`,
        ask: "Cây trầu bà của dì sao mà chết vậy dì?", right: "Thì dì tưới trà nóng cho nó ấm bụng đó con 🌹", wrong: "Chắc tại nắng quá đó bạn",
      },
      {
        at: 7.6, day: "Tháng 7, bé Na vẽ dượng",
        chat: `Con coi bé Na vẽ dượng nè 🌹
# Ảnh bức tranh | Dượng có sáu ngón tay, cầm cây vợt muỗi, cười rất tươi
> Đẹp quá, mà sao sáu ngón vậy dì
Nó nói vẽ dư cho dượng xài`,
        ask: "Bé Na vẽ dượng cầm cái gì vậy dì?", right: "Cây vợt muỗi, với sáu ngón tay 🌹 Dượng con dán lên tủ lạnh luôn", wrong: "Cầm bông hoa đúng không bạn",
      },
      {
        at: 6.8, day: "Tháng 6, nồi chè",
        chat: `Bữa nay dì nấu chè đậu đỏ mà bỏ lộn muối con ơi
> Rồi cả nhà có ăn không
Ăn hết con. Không ai dám nói 🌹
> Dượng sao dì
Dượng con xin chén thứ hai, vừa ăn vừa chảy nước mắt. Dì tưởng dượng cảm động`,
        ask: "Nồi chè hồi tháng 6 dì bỏ lộn cái gì?", right: "Muối! Dượng con ăn hai chén mà không dám than 🌹", wrong: "Bỏ nhiều đường quá chứ gì",
      },
      {
        at: 8.5, day: "Tháng 8, chỗ ở của dì", trait: 0,
        chat: `Lên tới nơi thì nhớ dì ở bên kia cầu nha con, chạy qua có 20 phút 🌹
> Dạ, cuối tuần con qua
Dì nấu sẵn. Con mà không qua là dì gửi nguyên nồi qua đó`,
      },
      {
        at: 8.5, day: "Tháng 8, chỗ ở của dì", trait: 1,
        chat: `Con lên đó học, có gì thì gọi, dì ở quê sát bên chị Hai nè 🌹
> Dạ dì
Chị Hai mà khóc là dì chạy qua khóc chung cho vui`,
      },
      {
        at: 8.15, day: "Tháng 8, chúc ngày mới",
        chat: `Chúc con ngày mới tràn đầy năng lượng 🌹🌹🌹
> Dì ơi giờ là 9 giờ tối
Dì chúc trước cho ngày mai 🌹`,
      },
    ],
    chitchat: [
      ["Dì ơi, dì khỏe không?", "Khỏe con 🌹 Có cái lưng nó khỏe ít hơn chút"],
      ["Bé Na dạo này sao rồi dì?", "Nó đòi làm họa sĩ. Tường nhà dì giờ là bảo tàng rồi con 🌹"],
      ["Dượng sao rồi dì?", "Dượng con đang rình con muỗi. Hai bên ngang tài ngang sức"],
      ["Dì có bấm link lạ nữa không đó?", "Hết rồi con. Giờ ai gửi link là dì gửi lại cho họ một bó hoa thôi 🌹"],
      ["Dì ơi, dì nấu gì đó?", "Canh chua. Lần này dì đọc nhãn kỹ rồi mới bỏ đường 🌹"],
      ["Con nhớ đồ ăn dì nấu ghê", "Trời ơi nghe thương quá 🌹🌹 Về dì nấu cho ăn tới khi hết nhớ"],
    ],
  },

  me: {
    core: [
      {
        at: 8.2, day: "Tháng 8, học phí",
        chat: `Hoc phi me dong roi nha con
> Mẹ chuyển hồi nào sao không nhắn con
Chuyen tien ai ma nhan. Me ra tan truong dong, roi goi con ma con khong bat may
> Lúc đó con đang ngủ
Me biet. 11 gio trua`,
        ask: "Học phí hồi tháng 8 mẹ đóng bằng cách nào vậy mẹ?", right: "Me ra tan truong dong chu dau. Goi con ma con ngu toi 11 gio trua", wrong: "Mẹ chuyển khoản như mọi khi thôi con yêu",
      },
      {
        at: 8.4, day: "Tháng 8, thuốc bao tử",
        chat: `> Mẹ hết đau bao tử chưa
Do roi. Me mua thuoc o nha thuoc Tam Duc dau cho, co ban quen me hai muoi nam nay
> Có chuyện gì thì mẹ gọi con nha
U. Me goi chu nhan tin lam gi, go chu met lam`,
        ask: "Mẹ hay mua thuốc ở tiệm nào vậy mẹ?", right: "Tam Duc dau cho chu dau con", wrong: "Tiệm gần nhà mình đó con yêu",
      },
      {
        at: 7.2, day: "Tháng 7, bán hàng", trait: 0,
        chat: `Nay ban duoc ba thung mi
Co nguoi dua to 500 gia, me dua lai lien
> Mẹ sao biết giả
To tien no tron nhu con hoi nho noi xao`,
      },
      {
        at: 7.2, day: "Tháng 7, tăng ca", trait: 1,
        chat: `Nay me tang ca toi 8 gio, may xong hai tram cai co ao
> Mẹ nghỉ đi
Dem qua me nam mo thay co ao no ruot me`,
      },
    ],
    pool: [
      {
        at: 5.4, day: "Tháng 5, con gà",
        chat: `Dat ten cho con ga trong di con
> Bảy Giờ đi mẹ, nó toàn gáy trễ
~ Sáng hôm sau
Bay Gio gay luc 7 gio 15
> Vậy là nó còn trễ hơn cái tên`,
        ask: "Con gà trống nhà mình tên gì mẹ nhớ không?", right: "Bay Gio. No van gay tre con oi", wrong: "Mẹ quên rồi, hỏi chi vậy con yêu",
      },
      {
        at: 8.8, day: "Cuối tháng 8, bỏ quên đồ",
        chat: `Con de quen ao mua o nha
> Còn cái nào khác không mẹ
Con cai mau hong co tai tho hoi con hoc lop 4
> Thôi con mua cái mới
Tiec vay. Cai do con tot lam`,
        ask: "Cái áo mưa cũ của con hình gì mẹ còn nhớ không?", right: "Mau hong co hai cai tai tho, hoi lop 4. Me con treo sau cua", wrong: "Áo mưa xanh đúng không con yêu",
      },
      {
        at: 6.3, day: "Tháng 6, mặt cười",
        chat: `Con thi tot nha 😡
> Mẹ giận con hả
Dau co. Me tuong no dang cuoi
> Nó đang nổi điên đó mẹ
Troi. Sang gio me gui cho ca ho`,
        ask: "Hôm con đi thi mẹ gửi nhầm mặt gì?", right: "Mat do. Me tuong no dang cuoi. Gui ca ho luon con oi", wrong: "Mặt cười chứ mặt gì con 😊",
      },
      {
        at: 7.7, day: "Tháng 7, học gửi hình",
        chat: `Me hoc gui hinh ne con
# Ảnh mẹ chụp | Toàn ngón tay cái, góc phải có một chút xíu nồi canh
> Mẹ ơi con thấy ngón tay không à
Canh kho qua do con. Ngon tay la cua me`,
        ask: "Tấm hình đầu tiên mẹ gửi con chụp cái gì vậy mẹ?", right: "Noi canh kho qua. Ma con noi chi thay ngon tay", wrong: "Mẹ chụp nhiều lắm, sao nhớ hết được con",
      },
      {
        at: 6.9, day: "Tháng 6, nhắn dài",
        chat: `Con
> Dạ mẹ
Khong co gi. Me coi con co do khong`,
      },
    ],
    chitchat: [
      ["Mẹ ơi, mẹ ăn cơm chưa?", "An roi. Con hoi vay me no them chut"],
      ["Nhà mình sao rồi mẹ?", "Binh thuong. Bay Gio nay gay luc 7 gio 40"],
      ["Mẹ đang làm gì đó?", "Me dang tim cai kieng. No o tren dau me"],
      ["Con nhớ mẹ", "Me cung vay. Di ngu som di con"],
      ["Trời ở nhà có mưa không mẹ?", "Mua. Me thu do vo roi, co cai ao cua con hoi lop 9 nua"],
      ["Mẹ giữ sức khỏe nha", "U. Con lo cho con di. An com nhieu vo"],
    ],
  },
};

// Nhóm của xóm: ván nào cũng có mẩu đầu, rồi bốc thêm một mẩu
const OLD_GROUP = {
  chitchat: [
    ["Dạ con đọc rồi bác", "TỐT. BÁC ĐANG TẬP GÕ NHỎ LẠI, CHƯA ĐƯỢC", "Bác chủ trọ"],
    ["Cả xóm ăn sáng chưa ạ?", "Chưa ăn thì xuống đây, còn ba ổ. Ổ thứ tư Abi giữ rồi", "Cô bánh mì"],
    ["Có ai thấy Abi không ạ?", "Nó đang ngồi coi tui nấu mì á, nhìn là biết muốn góp ý kkk", "Khang"],
    ["Tối nay ai đổ rác vậy ạ?", "Tui đổ rồi nha. Đổ luôn chiếc dép của ai để kế bên", "Khang"],
    ["Bác ơi vòi nước tầng hai bị rỉ", "BÁC BIẾT RỒI. ĐỂ BÁC LÊN NHÌN NÓ", "Bác chủ trọ"],
  ],
  core: [
    {
      at: 9, day: "Tháng 9, bác chủ trọ dặn",
      chat: `@Bác chủ trọ: BÀ CON CHÚ Ý. BÁC THU KHOẢN GÌ THÌ DÁN GIẤY NGOÀI CỔNG, CÓ CHỮ KÝ
@Bác chủ trọ: BÁC KHÔNG BAO GIỜ GỌI ĐIỆN ĐÒI TIỀN
@Cô bánh mì: Anh tắt chữ hoa giùm, tui giật mình rớt ổ bánh
@Bác chủ trọ: TÔI KHÔNG LA. TÔI KHÔNG BIẾT TẮT`,
    },
  ],
  pool: [
    {
      at: 8.7, day: "Cuối tháng 8, chiếc dép",
      chat: `@Bác chủ trọ: AI MẤT CHIẾC DÉP PHẢI MÀU XANH RA NHẬN
@Khang: Dạ con mất chiếc trái bác ơi
@Bác chủ trọ: VẬY TRONG XÓM CÓ HAI NGƯỜI MẤT DÉP`,
    },
    {
      at: 8.8, day: "Cuối tháng 8, cúp nước",
      chat: `@Bác chủ trọ: CHIỀU NAY CÚP NƯỚC. BÀ CON HỨNG SẴN
@Khang: Con đang gội đầu dở bác ơi
@Cô bánh mì: Qua đây cô có nước lèo`,
    },
    {
      at: 8.9, day: "Cuối tháng 8, con chó",
      chat: `@Cô bánh mì: Abi mới tha của tui ổ bánh mì
@Bác chủ trọ: NÓ CÓ TRẢ TIỀN KHÔNG
@Cô bánh mì: Nó trả chiếc dép`,
    },
  ],
};

// ---------- Bốc tin cũ cho một ván ----------

// Đổi một mẩu chuyện thành danh sách tin nhắn đúng kiểu khung chat đang dùng
function oldLines({ day, chat }) {
  const lines = chat.split(/\n(?!\d\. )/).map((line) => { // dòng "2. ..." là phần tiếp của tin đánh số, không tách ra
    const [, mark, text] = line.match(/^([>$~#@])? ?([^]*)$/);
    if (mark === "#") return { from: "them", image: text.split(" | ")[0], caption: text.split(" | ")[1] };
    if (mark === "@") return { from: "other", who: text.slice(0, text.indexOf(": ")), text: text.slice(text.indexOf(": ") + 2) };
    return { from: { ">": "me", $: "note", "~": "day" }[mark] ?? "them", text };
  });
  return [{ from: "day", text: day }, ...lines];
}

const pickOld = ({ core, pool }, trait, n, random) => {
  const fits = (list) => list.filter((x) => (x.trait ?? trait) === trait);
  return [...fits(core), ...shuffleOld(fits(pool), random).slice(0, n)].sort((a, b) => a.at - b.at);
};
const shuffleOld = (list, random) => list.map((x) => [random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);

// chats: tin cũ của từng khung chat. recall: những chuyện hỏi lại được, vì ván này có trong tin cũ
function digHistory(traits, random) {
  const chats = { nhom: pickOld(OLD_GROUP, 0, 1, random).flatMap(oldLines) }, recall = {};
  for (const [who, h] of Object.entries(HISTORY)) {
    const picked = pickOld(h, traits[who] ?? 0, 3, random);
    chats[who] = picked.flatMap(oldLines);
    recall[who] = picked.filter((x) => x.ask).map(({ ask, right, wrong }) => ({ ask, right, wrong }));
  }
  return { chats, recall };
}

if (typeof module !== "undefined") module.exports = { HISTORY, OLD_GROUP, digHistory };
