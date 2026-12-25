// 12 lời nhờ của game: 4 khuôn, mỗi khuôn 3 lần nhắn.
//
// Mỗi lời nhờ có ba bản: THẬT, GIẢ DỄ, GIẢ KHÓ. Tin mở đầu (open) giống hệt nhau ở cả ba bản.
// later, proof, why (hỏi có chuyện gì): [thật, giả dễ, giả khó]. call: hỏi có nghe máy được không, thiếu thì lấy câu chung trong content.js
// note: giải thích tên tài khoản. oddNote: cũng vậy, nhưng khi tên trên thông báo giả là tên lạ
// checks: hỏi ai thì được trả lời gì. solid = câu trả lời đủ để biết sự thật.
//         hard = câu trả lời riêng cho bản giả khó (không có thì dùng fake).
// kind: "impostor" là sai người, "victim" là đúng người nhưng họ cũng đang bị lừa.
// post: bài đăng xuất hiện cùng tuần trên Bảng tin, [thật, giả]. Chỉ là manh mối, không đủ kết luận.

const TEMPLATES = {
  // ---------- Khuôn 1. Mượn tiền gấp (đánh vào tình cảm) ----------
  muon: {
    ask: 1500000,
    help: "Cho mượn",
    repayIn: 2,
    variants: [
      {
        from: "linh", person: "linh", kind: "impostor",
        open: ["Ê", "Đang kẹt quá, cho tao mượn 1 triệu rưỡi được không, thứ 6 tao trả"],
        to: { ok: "PHAM NGOC ANH", odd: "TRAN VAN HUNG" },
        why: [
          "Tao lỡ làm hư đồ của người ta, giờ phải đền. Quê muốn chết, bữa nào gặp tao kể",
          "Chuyện riêng thôi bạn, chuyển đi rồi mình kể sau",
          "Tao xài lố tiền phòng, má tao biết là tao chết. Đừng kể ai nha",
        ],
        note: "Nhỏ bạn cùng lớp đó",
        later: [
          "Ừ. Mà mày chuyển thẳng cho nhỏ bạn cùng lớp giúp tao nha, đừng hỏi, tao đang quê muốn chết",
          "Bạn chuyển giúp mình luôn nha, mình cần gấp lắm",
          "Ừ mà lẹ nha mày. Thẻ tao bị khóa rồi, chuyển qua nhỏ bạn cùng lớp giúp tao",
        ],
        proof: [
          "Bằng chứng gì trời? Tao mượn mày bao nhiêu lần rồi",
          "Bạn không tin mình hả? Mình buồn đó nha",
          { image: "Ảnh chụp màn hình", caption: "Thẻ của bạn đang tạm khóa. Tên chủ thẻ: Linh" },
        ],
        checks: {
          linh: { solid: true, real: "Ừ tao nè. Tao làm rớt laptop của nhỏ bạn, giờ phải đền. Quê quá nên không dám gọi", fake: "Ủa mượn tiền gì? Chết rồi, tài khoản tao bị chiếm! Đừng chuyển nha" },
          me: { solid: true, real: "Linh nó có kể mẹ vụ làm hư máy tính người ta đó con", fake: "Má Linh mới gọi mẹ, nói nó bị mất tài khoản, ai hỏi tiền thì đừng đưa" },
          khang: { real: "Hông, Linh có nhắn gì tui đâu", fake: "Ủa, tui cũng nhận tin y chang nè kkk. Chắc nó kẹt thiệt" },
        },
        post: [["linh", "Có những ngày chỉ muốn chui xuống đất."], ["linh", "Điện thoại cứ tự thoát tài khoản hoài, ai rành chỉ với."]],
        warn: "May mà mày gọi. Để tao nhắn cả nhóm đừng ai chuyển hết",
        paid: "Ok tao nhận được rồi, cảm ơn mày nha",
        refused: "Thôi khỏi, bạn bè vậy đó",
        news: {
          real: ["Linh đền xong cái máy, nhắn cảm ơn bạn.", "Linh phải mượn chỗ khác để đền máy tính. Từ hôm đó Linh ít nhắn bạn hẳn."],
          fake: ["Linh gọi từ số cũ: \"Tài khoản tao bị chiếm, mày có chuyển gì không?\" Tiền không lấy lại được.", "Linh lấy lại được tài khoản. Người hỏi mượn tiền không phải Linh."],
        },
        clues: {
          real: ["Linh nhờ chuyển cho người khác vì phải đền máy, không phải vì bị giả danh."],
          fake: ["Đọc hết tin cũ nên kẻ giả vẫn nói được giọng Linh.", "Hỏi chuyện riêng thì né."],
        },
      },
      {
        from: "di", person: "di", kind: "impostor",
        open: ["Con ơi 🌹", "Dì đang cần gấp 1 triệu rưỡi, con cho dì mượn đỡ, cuối tuần sau dì gửi lại nha con"],
        to: { ok: "NGUYEN THI THAO", odd: "CONG TY TNHH AN PHU" },
        why: [
          "Tủ lạnh ngoài tiệm nó hư con ơi, thợ sửa xong là đòi tiền liền. Dì quê với chị Hai nên mới nhắn con 🌹",
          "Bạn hỏi nhiều quá, mình cần xoay vốn thôi",
          "Dì kẹt tiền hàng con ơi, người ta đòi gấp quá. Cuối tuần sau dì gửi lại liền 🌹",
        ],
        note: "Tài khoản dì đó con",
        later: [
          "Ừ con coi rồi trả lời dì sớm nha, người ta đứng chờ ngoài cửa nè",
          "Bạn chuyển liền giúp mình nha, chậm là không kịp",
          "Dì ngại nói với mẹ con lắm, con đừng kể chị Hai nghe nha 🌹",
        ],
        proof: [
          { image: "Ảnh hơi mờ", caption: "Một cái tủ lạnh cũ mở toang, nước chảy đầy sàn" },
          "Giờ mình bận lắm, chuyển trước đi rồi mình gửi",
          { image: "Ảnh hóa đơn", caption: "Hóa đơn sửa chữa 1.500.000đ, không thấy tên cửa hàng" },
        ],
        checks: {
          di: { solid: true, real: "Dì nè con. Tủ lạnh ngoài tiệm hư, thợ đang đứng chờ lấy tiền", fake: "Dì có mượn gì đâu con! Bữa giờ điện thoại dì cứ tự thoát ra hoài" },
          me: { solid: true, real: "Ừ, dì con có than cái tủ lạnh ngoài tiệm. Dì ngại hỏi mẹ đó", fake: "Dì con đang ngồi đây với mẹ nè, có nhắn gì ai đâu" },
        },
        post: [["di", "Bán buôn dạo này cực quá bà con ơi 🌹"], ["di", "Mọi người vô bình chọn cho bé Na với, bấm link là được 🌹🌹"]],
        warn: "Trời, may có con. Để dì nhờ người ta khóa tài khoản lại liền",
        paid: "Dì nhận được rồi, cảm ơn con nhiều nha 🌹",
        refused: "Ừ, không sao, để dì tính cách khác",
        news: {
          real: ["Dì Thảo sửa xong tủ lạnh, gửi bạn một bó hoa hồng ảo.", "Dì Thảo phải bỏ cả tủ hàng hư. Dì không nhắc lại chuyện đó nữa."],
          fake: ["Dì Thảo gọi: \"Ai lấy tên dì mượn tiền con vậy?\" Tiền đã đi mất.", "Tài khoản của dì Thảo bị chiếm từ hôm bấm link lạ. Bạn không mất gì."],
        },
        clues: {
          real: ["Dì ngại nên không gọi, nhưng mẹ có biết chuyện cái tủ lạnh."],
          fake: ["Dặn bạn giấu mẹ là để bạn không hỏi lại ai."],
        },
      },
      {
        from: "vy", person: "vy", kind: "impostor",
        open: ["Em ơi, chị cần 1 triệu rưỡi mua đồ gấp cho chỗ làm. Em ứng giúp chị, cuối tuần chị trả lại."],
        to: { ok: "CUA HANG MINH TAM", odd: "LUONG VAN PHUC" },
        why: [
          "Ly vỡ gần hết sau hôm đông khách. Chị phải mua bộ mới trong hôm nay.",
          "Mua đồ cho công ty thôi bạn ơi, hỏi chi nhiều 😅",
          "Đồ dùng cho quầy. Lát họp xong chị gửi danh sách.",
        ],
        note: "Cửa hàng chị hay mua đồ.",
        repayIn: 1,
        later: [
          "Ừ em. Chị đang họp nên không nghe máy được.",
          "Bạn ơi nhanh nhé, mình đang chờ!!! 😘",
          "Chị đang họp với khách, không tiện nghe máy. Em làm trước giúp chị.",
        ],
        proof: [
          "Chiều chị gửi hóa đơn. Giờ chị đang đứng ở quầy.",
          "Bạn làm việc với mình mà không tin mình à 😢",
          { image: "Ảnh báo giá", caption: "Báo giá có tên chỗ làm, tổng 1.500.000đ" },
        ],
        checks: {
          vy: { solid: true, real: "Chị đây. Đúng rồi em, chị hết hạn mức chuyển trong ngày. Chị nhắn trong nhóm rồi.", fake: "Chị không nhờ ai ứng tiền cả. Em chụp lại tin đó gửi chị." },
          work: { solid: true, real: "Chị Vy ghim trong nhóm từ trưa: hôm nay mua đồ, ai ứng được thì cuối tuần chị hoàn.", fake: "Không có tin nào của chị Vy về chuyện mua đồ. Một bạn nữa cũng vừa bị hỏi ứng tiền." },
          khang: { real: "Hồi tui làm, chị Vy cũng có nhờ ứng một lần, trả đủ à", fake: "Hồi tui làm, chị Vy cũng có nhờ ứng một lần. Mà chị nói trong nhóm trước" },
        },
        post: [["vy", "Hôm nay quán nghỉ sớm để sắp xếp lại đồ."], ["vy", "Tuần này nhiều khách. Cảm ơn cả nhóm."]],
        warn: "Cảm ơn em. Chị báo cả nhóm ngay.",
        paid: "Chị nhận được rồi. Cảm ơn em.",
        refused: "Vậy để chị hỏi bạn khác.",
        news: {
          real: ["Chị Vy mua kịp đồ và nhắc tên bạn trong nhóm.", "Chị Vy phải hoãn việc của cả nhóm một ngày. Chị nói chuyện với bạn ngắn hơn trước."],
          fake: ["Chị Vy hỏi trong nhóm: \"Có ai nhận tin nhờ ứng tiền từ chị không?\" Bạn đã chuyển rồi.", "Có người lấy tên chị Vy hỏi ứng tiền cả nhóm. Bạn không mất gì."],
        },
        clues: {
          real: ["Chuyện tiền bạc chị Vy luôn nói trong nhóm làm việc, lần này cũng vậy."],
          fake: ["Chuyện tiền bạc mà nhóm làm việc không ai biết."],
        },
      },
    ],
  },

  // ---------- Khuôn 2. Người nhà nhập viện (đánh vào gấp gáp) ----------
  vien: {
    ask: 2500000,
    help: "Đóng viện phí",
    repayIn: 1,
    postponeCost: 5,
    variants: [
      {
        from: "di", person: "me", kind: "impostor", unknown: true,
        open: ["Con ơi dì Thảo nè, máy dì hết pin nên mượn máy người ta", "Mẹ con té xe đang ở viện, chuyển dì 2 triệu rưỡi đóng viện phí nha"],
        to: { ok: "NGUYEN THI THAO", odd: "VO MINH KHOA" },
        why: [
          "Mẹ con đi chợ về trượt bánh xe, trầy tay với sưng chân. Dì đang đứng ngay quầy đóng tiền nè",
          "Xe tông nặng lắm, chuyển liền đi, hỏi hoài",
          "Té ngay ngã tư đó con, bác sĩ biểu chụp phim. Dì rối quá, nói không rành",
        ],
        note: "Tài khoản dì đó con, dì nhớ số thuộc lòng",
        call: ["Máy này của người ta, gọi vô là người ta nghe đó con. Dì sắp phải trả rồi", "Đừng có gọi, máy sắp hết pin", "Máy người ta cho mượn nhắn tin thôi, gọi tốn tiền người ta con ơi"],
        later: [
          "Lẹ giùm dì nha con, người ta cho dì mượn máy có chút xíu thôi",
          "Đừng gọi lại số này. Mẹ mày đang chờ mổ, chuyển lẹ đi",
          "Lẹ giùm dì nha con. Chị Hai đang nằm chờ, dì rối quá",
        ],
        proof: [
          "Dì đang mượn máy người ta mà con, chụp choẹt gì được",
          "Giờ này mà còn đòi hình hả",
          { image: "Ảnh giấy tạm ứng", caption: "Phiếu tạm ứng viện phí 2.500.000đ, họ tên mẹ bạn viết đúng" },
        ],
        checks: {
          me: {
            solid: true,
            real: "Mẹ té nhẹ thôi con. Dì Thảo đang lo giấy tờ cho mẹ đó. Mẹ tính không nói, sợ con lo",
            fake: "Té xe gì? Mẹ đang nấu cơm nè. Ai nói con vậy?",
            hard: "Ừ mẹ có té, mà nhẹ thôi, mẹ đóng tiền xong rồi. Dì con còn đang trên xe chạy vô, ai nhắn con đó?",
          },
          di: { real: "Thuê bao quý khách vừa gọi tạm thời không liên lạc được", fake: "Thuê bao quý khách vừa gọi tạm thời không liên lạc được" },
          hospital: {
            solid: true,
            real: "Dạ có bệnh nhân tên này. Em gái bệnh nhân đang làm thủ tục ở quầy ạ",
            fake: "Dạ bên em không có bệnh nhân nào tên như vậy ạ",
            hard: "Dạ có bệnh nhân này ạ. Mà viện phí bệnh nhân tự đóng xong rồi, không còn thiếu khoản nào",
          },
        },
        post: [["di", "Cầu mong mọi chuyện bình an 🌹"], ["di", "Cầu mong mọi chuyện bình an 🌹"]],
        warn: "Trời đất, vậy mà cũng nghĩ ra được. Để mẹ nhắn cả nhà coi chừng",
        paid: "Dì nhận được rồi. Con đừng lo nha",
        refused: "Ừ... thôi để dì chạy mượn hàng xóm",
        news: {
          real: ["Mẹ gọi: \"Mẹ té nhẹ thôi, nhờ có con mà xong sớm.\"", "Dì Thảo phải chạy mượn hàng xóm. Tối đó 9 giờ, điện thoại không reo."],
          fake: ["Dì Thảo gọi bằng số cũ: \"Máy dì hết pin từ sáng, dì có nhắn gì con đâu?\"", "Người nhắn không phải dì Thảo. Mẹ nghe kể lại, khen bạn tỉnh táo."],
        },
        clues: {
          real: ["Số lạ và hối gấp, nhưng máy dì hết pin thật."],
          fake: ["Biết tên mẹ, tên dì chưa chắc là người nhà. Có khi mẹ té thật mà người nhắn vẫn là kẻ khác.", "Gọi thẳng cho mẹ là biết ai đang đóng tiền."],
        },
      },
      {
        from: "me", person: "me", kind: "impostor",
        open: ["Con oi", "Chieu nay me can dong tien thuoc 2 trieu ruoi, con chuyen giup me nha"],
        to: { ok: "NHA THUOC TAM DUC", odd: "DANG QUOC BAO" },
        why: [
          "Me dau bao tu may bua nay nen di kham. Bac si cho nhieu thuoc qua con",
          "Mẹ mua thuốc bổ, con chuyển nhanh nhé",
          "Me kham tong quat thoi, bac si ke nhieu thuoc. Con dung lo",
        ],
        note: "Nha thuoc dau cho do con",
        later: [
          "U con coi di. Me ngoi cho lay thuoc, on qua",
          "Bạn chuyển nhanh giúp mẹ nhé, mẹ đang cần",
          "Dung goi nha con, me dang trong phong kham",
        ],
        proof: [
          "Me khong biet chup gui sao con oi",
          "Mẹ gửi sau nhé con yêu",
          { image: "Ảnh toa thuốc", caption: "Toa thuốc ghi năm loại, chữ bác sĩ không đọc được" },
        ],
        checks: {
          me: { solid: true, real: "Ừ mẹ nhắn đó. Mẹ đi khám bao tử, ngồi chờ lấy thuốc ồn quá nên không gọi", fake: "Mẹ có nhắn gì đâu con. Bữa giờ điện thoại mẹ lạ lắm, để mẹ nhờ người coi" },
          di: { solid: true, real: "Ừ, mẹ con đi khám từ sáng, dì chở đi mà. Bác sĩ nói uống thuốc là đỡ", fake: "Mẹ con đang ở nhà mà, dì mới ghé xong. Có đau bệnh gì đâu" },
          linh: { real: "Tao ở xa mà, sao biết được. Gọi mẹ mày đi", fake: "Tao ở xa mà, sao biết được. Gọi mẹ mày đi" },
        },
        post: [["di", "Sức khỏe là vàng bà con ơi 🌹"], ["di", "Sáng nay ghé nhà chị Hai ăn bánh xèo 🌹"]],
        warn: "Trời ơi, may mà con gọi. Mẹ không bấm link lung tung nữa đâu",
        paid: "Me nhan duoc roi. Con an com chua",
        refused: "U thoi de me tinh",
        news: {
          real: ["Mẹ lấy thuốc xong, gửi trả bạn tiền kèm lời dặn ăn uống đầy đủ.", "Mẹ mua trước nửa toa thuốc. Mẹ không kể, dì Thảo kể."],
          fake: ["Mẹ gọi lúc 9 giờ: \"Mẹ có nhờ con chuyển tiền gì đâu?\"", "Tài khoản của mẹ bị người khác dùng. Bạn không mất gì."],
        },
        clues: {
          real: ["Mẹ ít khi nhắn chuyện tiền, nhưng lần này phòng khám ồn quá."],
          fake: ["Có chuyện tiền bạc mẹ luôn gọi. Lần này lại dặn đừng gọi."],
        },
      },
      {
        from: "di", person: "di", kind: "impostor",
        open: ["Con ơi dượng con mổ ruột thừa, dì đang ở bệnh viện", "Dì còn thiếu 2 triệu rưỡi, con phụ dì với"],
        to: { ok: "NGUYEN THI THAO", odd: "HOANG GIA LINH" },
        why: [
          "Dượng đau bụng từ tối qua, vô đây bác sĩ nói ruột thừa, phải mổ liền. Dì chạy không kịp xoay",
          "Đau ruột đó bạn, mổ gấp, chuyển nhanh giúp mình",
          "Dượng ôm bụng từ hồi khuya, vô tới nơi là người ta đẩy đi mổ. Dì run quá con ơi",
        ],
        note: "Tài khoản dì đó con",
        later: [
          "Con hỏi mẹ cũng được, mà mẹ con đang đi chợ chắc không nghe máy đâu",
          "Bạn ơi bác sĩ hối rồi, chuyển liền giúp nha",
          "Dì có gọi chị Hai mà không ai bắt máy. Con giúp dì trước đi con",
        ],
        proof: [
          { image: "Ảnh hành lang", caption: "Hành lang bệnh viện, dượng nằm trên băng ca, chụp vội" },
          "Bệnh viện không cho chụp hình",
          { image: "Ảnh phòng bệnh", caption: "Một người đàn ông nằm quay lưng, không thấy mặt" },
        ],
        checks: {
          di: { solid: true, real: "Dì nè con. Dượng mới vô phòng mổ, dì run quá", fake: "Dượng con đang ngồi coi đá banh nè, mổ xẻ gì đâu con" },
          me: { solid: true, real: "Ừ, dì con mới gọi mẹ, dượng đau từ tối qua", fake: "Dượng mới chở mẹ đi chợ hồi sáng mà, có đau gì đâu" },
          hospital: { solid: true, real: "Dạ có ca mổ ruột thừa tên này, người nhà đang bổ sung tạm ứng ạ", fake: "Dạ hôm nay bên em không có ca nào tên như vậy ạ" },
        },
        post: [["di", "Thương ai thì nói liền đi, đừng để trễ 🌹"], ["di", "Cuối tuần gia đình quây quần 🌹🌹"]],
        warn: "Trời ơi ai mà ác vậy con. Để dì báo cả dòng họ",
        paid: "Dì đóng rồi nha con, dượng vô phòng mổ rồi",
        refused: "Dì hiểu mà, con còn đi học",
        news: {
          real: ["Dượng mổ xong, dì gửi lại tiền và một tràng hoa hồng.", "Dì Thảo phải bán chỉ vàng cho kịp giờ mổ. Dì không trách, nhưng dì cũng không nhắn nữa."],
          fake: ["Dượng nghe điện thoại: \"Dượng khỏe re, mổ hồi nào?\" Tiền đã đi mất.", "Dượng vẫn khỏe. Bạn không mất gì."],
        },
        clues: {
          real: ["Hối gấp thật, vì đúng là đang gấp."],
          fake: ["Chặn trước đường hỏi lại: \"gọi chị Hai mà không ai bắt máy\"."],
        },
      },
    ],
  },

  // ---------- Khuôn 4. Khoản thu của trường (đánh vào uy quyền) ----------
  // billed: khoản thật nằm sẵn trong chi phí tháng, đóng rồi thì cuối tháng được trừ ra
  truong: {
    ask: 1000000,
    help: "Đóng tiền",
    billed: true,
    variants: [
      {
        from: "quan", person: "quan", kind: "victim",
        open: ["1. Phòng đào tạo báo lớp mình còn thiếu lệ phí 1 triệu.\n2. Bạn chuyển trước 17 giờ hôm nay giúp mình nhé."],
        to: { ok: "LE MINH QUAN", odd: "PHAN THI MY DUYEN" },
        why: [
          "Đây là lệ phí học kỳ, phòng đào tạo nhờ lớp trưởng gom. Mình có danh sách ai đã nộp.",
          "Mình cũng không rõ lắm. Thông báo chỉ ghi là lệ phí bổ sung.",
          "Thông báo ghi là lệ phí hồ sơ sinh viên năm nhất. Mình nhận được trong nhóm cán bộ lớp sáng nay.",
        ],
        note: "Tài khoản của mình, mình gom rồi nộp một lần.",
        oddNote: "Trên thông báo ghi vậy, chắc là người của phòng. Mình cũng chưa gặp.",
        later: [
          "Bạn xem sớm nhé, mình đang gom cho cả lớp. Còn thiếu bốn bạn.",
          "Mình chỉ chuyển tiếp thông báo thôi. Trên đó ghi trễ là bị cấm thi.",
          "Thông báo có mã sinh viên của từng bạn nên mình nghĩ là đúng. Bạn đóng sớm giúp mình nhé.",
        ],
        proof: [
          { image: "Ảnh danh sách", caption: "Danh sách lớp, 31 bạn đã đánh dấu nộp" },
          { image: "Ảnh thông báo", caption: "\"Trường Đại học Ven Sôngg\", không có danh sách ai đã nộp" },
          { image: "Ảnh thông báo", caption: "Có dấu đỏ, có đúng mã sinh viên của bạn" },
        ],
        checks: {
          school: { solid: true, real: "Đúng rồi em, lệ phí kỳ này 1 triệu, lớp trưởng gom rồi nộp một lần.", fake: "Phòng không thu khoản nào kỳ này. Có người đang giả thông báo của trường, em nhắn lớp giúp nhé." },
          portal: { solid: true, real: "Thông báo số 18: thu lệ phí học kỳ 1.000.000đ, hạn 17 giờ hôm nay.", fake: "Không có khoản thu nào trong tháng này." },
          quan: { real: "Mình nhận từ nhóm cán bộ lớp. Có dấu đỏ của trường bạn nhé.", fake: "Mình nhận từ nhóm cán bộ lớp. Có dấu đỏ của trường bạn nhé." },
          khang: { real: "Lớp tui cũng mới đóng hôm qua á", fake: "Lớp tui chưa nghe gì hết, chắc tùy lớp" },
        },
        post: [["quan", "Lớp mình nhớ xem nhóm trước 17 giờ nhé."], ["quan", "Lớp mình nhớ xem nhóm trước 17 giờ nhé."]],
        warn: "Mình chủ quan quá. Mình sẽ báo cả lớp ngừng chuyển ngay. Cảm ơn bạn.",
        paid: "Mình đã đánh dấu tên bạn. Cảm ơn bạn.",
        refused: "Vậy mình ghi là bạn chưa nộp nhé.",
        news: {
          real: ["Lớp nộp đủ. Quân được phòng đào tạo khen.", "Lớp thiếu một phần, Quân bị nhắc trước khoa. Bạn vẫn phải tự đi nộp sau."],
          fake: ["Phòng đào tạo báo không hề thu khoản này. Quân xin lỗi cả lớp, tiền đã đi mất.", "Thông báo Quân chuyển tiếp là giả. Mười hai bạn trong lớp đã mất tiền."],
        },
        clues: {
          real: ["Có danh sách ai đã nộp, đúng thói quen của Quân."],
          fake: ["Quân là thật nhưng thông báo là giả. Dấu đỏ và mã sinh viên đều làm giả được."],
        },
      },
      {
        from: "quan", person: "quan", kind: "impostor",
        open: ["1. Khoa mở đợt thi chứng chỉ tiếng Anh đầu ra.\n2. Lệ phí 1 triệu, chốt danh sách 17 giờ hôm nay.\n3. Bạn chuyển để mình đăng ký chung cho lớp nhé."],
        to: { ok: "LE MINH QUAN", odd: "NGUYEN HUU TAI" },
        why: [
          "Chứng chỉ này ra trường mới cần, nhưng đăng ký theo lớp thì đỡ phải xếp hàng.",
          "thi thui b, hỏi chi nhìu",
          "Đây là chứng chỉ đầu ra. Đợt này khoa chỉ nhận đăng ký theo lớp.",
        ],
        note: "Tài khoản của mình bạn nhé.",
        later: [
          "Không gấp quá đâu, nhưng qua 17 giờ là mình không thêm tên được nữa.",
          "nhanh nha b ơi còn 2 suất thui",
          "Còn hai suất cuối. Bạn chuyển trước rồi mình gửi biên nhận sau nhé.",
        ],
        proof: [
          { image: "Ảnh danh sách", caption: "Bảng tên 26 bạn đăng ký, có số thứ tự" },
          "b k tin mình thì thui",
          { image: "Ảnh danh sách", caption: "Bảng tên lớp bạn, có dấu tích nhưng thiếu số thứ tự" },
        ],
        checks: {
          quan: { solid: true, real: "Đúng rồi bạn. Mình đăng trong nhóm lớp từ sáng, bạn kéo lên là thấy.", fake: "Mình không nhắn tin đó. Từ hôm qua mình không vào được tài khoản." },
          portal: { solid: true, real: "Khoa Ngoại ngữ: đăng ký thi chứng chỉ, lệ phí 1.000.000đ, đăng ký theo lớp.", fake: "Kỳ thi chứng chỉ đầu ra: chưa mở đăng ký." },
          school: { solid: true, real: "Đúng em, đợt này đăng ký theo lớp, lệ phí 1 triệu.", fake: "Đợt thi chưa mở đăng ký em nhé. Em đừng chuyển tiền cho ai." },
          khang: { real: "Tui thi rồi, lệ phí cũng cỡ đó", fake: "Tui thi rồi, lệ phí cũng cỡ đó" },
        },
        post: [["quan", "Chiều nay đá bóng lúc 17 giờ 30, bạn nào đi thì báo mình."], ["quan", "Mình đổi điện thoại, bạn nào nhắn mà chưa thấy trả lời thì thông cảm nhé."]],
        warn: "Cảm ơn bạn. Mình nhờ thầy chủ nhiệm báo cả lớp ngay.",
        paid: "Mình đã thêm tên bạn. Cảm ơn bạn.",
        refused: "Vậy mình để trống tên bạn nhé.",
        news: {
          real: ["Bạn có tên trong danh sách thi. Quân gửi biên nhận cho cả lớp.", "Bạn lỡ đợt đăng ký chung, Quân phải làm lại danh sách và bị khoa nhắc."],
          fake: ["Quân lấy lại được tài khoản: \"Ai đã chuyển tiền thì báo mình.\" Có tên bạn.", "Tài khoản của Quân bị chiếm hai ngày. Bạn không mất gì."],
        },
        clues: {
          real: ["Quân luôn đăng ở nhóm lớp trước rồi mới nhắn riêng."],
          fake: ["\"Chỉ còn hai suất\" là để bạn không kịp kiểm tra."],
        },
      },
      {
        from: "khang", person: "khang", kind: "victim",
        open: ["Ê phòng mình phải đóng phí quản lý với làm tạm trú cả năm, 1 triệu một người", "Tui gom nộp trước 17 giờ nay nha"],
        to: { ok: "TRAN DUY KHANG", odd: "PHUONG 7 THU PHI" },
        why: [
          "Thì phí quản lý với giấy tạm trú đó, bác chủ dán giấy ngoài cổng á. Tui gom giùm bác cho lẹ",
          "Phường gọi tui nói vậy á, nghe ghê lắm nên tui đóng luôn",
          "Có giấy báo gửi tới luôn á, ghi đúng số phòng mình. Chắc phường làm đợt mới",
        ],
        note: "Tài khoản tui á, tui gom",
        oddNote: "Người ta đọc cho tui ghi vậy á. Nhìn cũng giống tên cơ quan mà kkk",
        later: [
          "Lẹ lẹ nha, tui ứng phần tui rồi á kkk",
          "Người ta nói trễ là phạt gấp đôi đó, ghê hông",
          "Người ta có gửi giấy đàng hoàng, tui chuyển phần tui rồi kkk",
        ],
        proof: [
          { image: "Ảnh tờ giấy", caption: "Giấy viết tay dán ở cổng trọ, ghi số tiền từng phòng" },
          "Người ta gọi điện nói vậy chứ giấy tờ gì",
          { image: "Ảnh giấy báo", caption: "Giấy báo có quốc huy, đúng địa chỉ phòng trọ của bạn" },
        ],
        checks: {
          landlord: { solid: true, real: "Ừ đúng rồi con, phí quản lý cả năm đó, bác dán ở cổng rồi. Khang nó gom giùm bác", fake: "Bác có thu gì đâu con. Tạm trú bác làm cho tụi con từ đầu năm rồi mà" },
          khang: { real: "Bác chủ dán giấy ngoài cổng kìa, ông/bà không thấy hả", fake: "Có số lạ nhắn tui, xưng cán bộ phường. Nghe cũng ghê nên tui đóng luôn" },
          quan: { real: "Mình ở nhà nên không rõ. Bạn hỏi chủ trọ thử nhé.", fake: "Mình ở nhà nên không rõ. Bạn hỏi chủ trọ thử nhé." },
        },
        post: [["khang", "Tháng này đóng đủ thứ tiền luôn á trời kkk"], ["khang", "Tháng này đóng đủ thứ tiền luôn á trời kkk"]],
        warn: "Trời, tui chuyển phần tui rồi... Để tui nói mấy phòng kia đừng đóng",
        paid: "Ok đủ rồi, tui nộp luôn nha kkk",
        refused: "Vậy ông/bà tự nộp nha, tui không gánh nổi đâu",
        news: {
          real: ["Khang nộp đủ cho bác chủ trọ, đem biên lai về dán tủ lạnh.", "Khang phải ứng luôn phần của bạn cho bác chủ trọ. Phòng trọ hôm đó im re."],
          fake: ["Bác chủ trọ nói không thu khoản nào. Bạn và Khang cùng mất tiền.", "Khang mất 1 triệu vì tin \"cán bộ phường\" nhắn tin."],
        },
        clues: {
          real: ["Giấy dán ở cổng và bác chủ trọ đều khớp."],
          fake: ["Khang đáng tin, nhưng Khang cũng chỉ nghe từ một số lạ."],
        },
      },
    ],
  },

  // ---------- Khuôn 5. Việc làm thêm quá ngon (đánh vào lòng tham) ----------
  // trial: buổi đầu trả 100 nghìn thật ở mọi bản. Bản giả tuần sau mới đòi cọc.
  viec: {
    ask: 1500000,
    help: "Chuyển tiền cọc",
    trial: 100000,
    variants: [
      {
        from: "khang", person: "khang", kind: "victim",
        open: ["Chỗ bạn tui cần người nhập liệu ở nhà, 100k một buổi, tui giới thiệu ông/bà nha"],
        to: { ok: "LE QUOC DAT", odd: "LE QUOC DAT" },
        why: [
          "Nhập đơn hàng á, ngồi gõ hai tiếng là xong. Bạn tui làm quản lý bên đó",
          "Thì bấm bấm mấy cái đơn thôi, tui cũng hông rõ nữa kkk",
          "Nhập liệu cho công ty, có hợp đồng luôn á. Người ta nhắn trong nhóm chớ tui chưa gặp mặt",
        ],
        note: "Anh quản lý bên đó á",
        trialReply: "Buổi đầu xong rồi đó, 100k về ví luôn kkk",
        deposit: "Ê, giờ cọc 1 triệu rưỡi là mở khóa gói lương cao á. Tui cọc rồi, mai rút lại được liền",
        later: [
          "Từ từ cũng được, mà nhóm đang thiếu người đó",
          "Từ từ cũng được, mà nhóm người ta khoe lãnh lương quá trời kìa kkk",
          "Từ từ cũng được. Có hợp đồng đàng hoàng nha, không phải dỏm đâu",
        ],
        proof: [
          { image: "Ảnh chuyển khoản", caption: "Ba lần nhận 100.000đ, tên người gửi là tên công ty" },
          { image: "Ảnh nhóm chat", caption: "Toàn ảnh khoe tiền, không ai nói làm việc gì" },
          { image: "Ảnh hợp đồng", caption: "Hợp đồng có tên công ty thật, người ký tên lạ" },
        ],
        checks: {
          khang: { solid: true, real: "Tui làm ba buổi rồi, rút đủ hết. Có cọc kiếc gì đâu", fake: "Tui rút được đúng 100k bữa đầu à. Giờ họ kêu cọc 1 triệu rưỡi mới cho rút tiếp... tui lỡ cọc rồi" },
          company: { solid: true, real: "Dạ bên em có tuyển nhập liệu theo buổi, trả trong ngày và không thu cọc ạ", fake: "Bên em không tuyển nhập liệu tại nhà ạ. Có người đang mượn tên công ty để thu tiền cọc" },
          vy: { real: "Chị không biết chỗ đó. Việc nào bắt đóng tiền trước thì em đừng làm.", fake: "Chị không biết chỗ đó. Việc nào bắt đóng tiền trước thì em đừng làm." },
        },
        post: [["khang", "Có việc làm thêm rồi nha, sắp giàu kkk"], ["khang", "Có việc làm thêm rồi nha, sắp giàu kkk"]],
        warn: "Trời đất... tui cũng thấy kỳ mà ngại nói. Để tui dừng, khỏi cọc thêm",
        paid: "Họ báo nhận rồi đó, mai rút nha kkk",
        refused: "Ờ, vậy thôi, tui nói vậy thôi à",
        news: {
          real: ["Chỗ nhập liệu trả tiền đúng hẹn. Khang nở mũi với bạn mình.", "Khang lỡ hứa có người làm. Khang mất mặt với bạn mình."],
          fake: ["Nhóm chat biến mất. Tiền cọc của bạn mất, tiền của Khang cũng vậy.", "Nhóm chat biến mất, kéo theo tiền cọc của Khang."],
        },
        clues: {
          real: ["Việc thật trả đủ và không đòi cọc."],
          fake: ["Trả trước một ít rồi đòi cọc nhiều hơn.", "Đúng là Khang thật, nhưng Khang cũng đang bị lừa."],
        },
      },
      {
        from: "linh", person: "linh", kind: "victim",
        open: ["Ê", "Có chỗ tuyển người đánh giá sản phẩm online nè, 100k một buổi, tao giới thiệu mày nha"],
        to: { ok: "MAI THI HONG", odd: "MAI THI HONG" },
        why: [
          "Tiệm trà mướn người uống thử rồi viết nhận xét. Tao uống hai tuần nay, mất ngủ luôn",
          "Bấm năm sao rồi chụp hình gửi lên app là có tiền, dễ ẹc",
          "Đánh giá sản phẩm trên trang của người ta á. Tao chưa gặp ai ngoài đời, toàn nhắn qua nhóm",
        ],
        note: "Chị quản lý bên đó, tao biết có cái tên",
        trialReply: "Thấy chưa, 100k vô liền nha mày",
        deposit: "Ê giờ nạp 1 triệu rưỡi là lên hạng, mỗi buổi 400k luôn. Tao nạp rồi nè, lẹ đi mày",
        later: [
          "Ừ coi đi rồi nói tao, tao phải báo người ta",
          "Lẹ đi mày, người ta nói còn vài chỗ à",
          "Ừ coi đi. Tao cũng nghi mà rút được tiền thiệt đó",
        ],
        proof: [
          { image: "Ảnh lịch làm", caption: "Lịch chia buổi, có tên cửa hàng và tên Linh" },
          { image: "Ảnh nhóm chat", caption: "Người lạ khoe rút 5 triệu một ngày" },
          { image: "Ảnh ví", caption: "Số dư của Linh 2.300.000đ, nút Rút tiền màu xám" },
        ],
        checks: {
          linh: { solid: true, real: "Tao làm hai tuần rồi, trả đủ. Không ai bắt nạp gì hết", fake: "Tao rút được lần đầu à. Giờ nó báo phải nạp thêm mới rút được... tao hơi rén" },
          company: { solid: true, real: "Dạ cửa hàng có thuê người viết đánh giá sau khi dùng thử, trả theo buổi ạ", fake: "Cửa hàng không tuyển qua nhóm chat và không thu tiền nạp ạ" },
          khang: { real: "Nghe ngon mà, tui cũng muốn làm kkk", fake: "Nghe ngon mà, tui cũng muốn làm kkk" },
        },
        post: [["linh", "Cuối cùng cũng tự mua được đôi giày."], ["linh", "Sắp tự mua được đôi giày rồi, ráng thêm vài buổi."]],
        warn: "Ừ... tao cũng thấy sai sai mà tiếc tiền. Cảm ơn mày nha",
        paid: "Ok nó báo lên hạng rồi đó",
        refused: "Ừ thôi, để tao hỏi đứa khác",
        news: {
          real: ["Cửa hàng trả lương đều. Linh rủ bạn đi ăn bánh tráng.", "Linh lỡ hứa với cửa hàng, giờ phải xin lỗi người ta."],
          fake: ["Trang web không mở được nữa. Bạn và Linh cùng mất tiền nạp.", "Trang web không mở được nữa. Linh mất tiền nạp."],
        },
        clues: {
          real: ["Có tên cửa hàng thật, không ai bắt nạp tiền."],
          fake: ["Số dư trên màn hình không phải tiền, nếu không rút ra được."],
        },
      },
      {
        from: "vy", person: "vy", kind: "impostor",
        open: ["Em, chỗ quen của chị cần người trực tin nhắn buổi tối, 100 nghìn một buổi. Chị giới thiệu em nhé."],
        to: { ok: "DO THANH TRUC", odd: "DO THANH TRUC" },
        why: [
          "Trả lời khách cho tiệm của người quen chị, từ 19 giờ tới 22 giờ.",
          "Việc nhẹ thôi bạn, ngồi nhà cũng có tiền 😍",
          "Trực tin nhắn buổi tối cho chỗ quen của chị. Chi tiết thì bên đó nói với em sau.",
        ],
        note: "Người quen của chị.",
        trialReply: "Tốt. Buổi đầu 100 nghìn đã trả em.",
        deposit: "Em làm tốt. Bên đó cần em cọc 1 triệu rưỡi giữ tài khoản làm việc, nghỉ thì hoàn lại.",
        later: [
          "Được em. Mai trả lời chị cũng được.",
          "Bạn quyết nhanh nhé, nhiều người xin lắm 😍",
          "Được em. Nhưng chị đã nói tốt về em với bên đó rồi.",
        ],
        proof: [
          { image: "Ảnh danh thiếp", caption: "Danh thiếp quản lý, có địa chỉ cửa hàng" },
          "Vào làm rồi bạn sẽ biết nhé 😍",
          { image: "Ảnh bảng phân ca", caption: "Bảng phân ca có tên bạn, không có tên cửa hàng" },
        ],
        checks: {
          vy: { solid: true, real: "Đúng, chị giới thiệu. Chỗ đó trả đủ, không thu tiền gì của em.", fake: "Chị không giới thiệu việc gì cả. Tài khoản chị bị người khác dùng từ đầu tuần." },
          work: { solid: true, real: "Hai bạn trong nhóm từng làm chỗ đó, nói trả đủ và không thu cọc.", fake: "Hôm qua chị Vy dán giấy ở chỗ làm: tài khoản của chị bị chiếm, đừng tin tin nhắn." },
          khang: { real: "Chị Vy giới thiệu thì chắc ổn á", fake: "Chị Vy giới thiệu thì chắc ổn á" },
        },
        post: [["vy", "Nhóm mình đang đủ người. Cảm ơn các em."], ["vy", "Chị sẽ ít xem tin nhắn trong tuần này."]],
        warn: "Cảm ơn em. Chị đổi mật khẩu và dán thông báo rồi.",
        paid: "Bên đó nhận rồi. Cảm ơn em.",
        refused: "Vậy để chị báo lại bên đó.",
        news: {
          real: ["Chỗ trực tin nhắn trả đủ. Chị Vy nói bạn làm việc có trách nhiệm.", "Chị Vy đã lỡ nói tốt về bạn, giờ phải xin lỗi người quen."],
          fake: ["Chị Vy nói chưa từng giới thiệu việc này. Tiền cọc không ai hoàn lại.", "Kẻ dùng tài khoản của chị Vy đã nhắn cả nhóm. Bạn không mất gì."],
        },
        clues: {
          real: ["Người trong nhóm từng làm chỗ đó và được trả đủ."],
          fake: ["Đi làm là để nhận tiền. Bắt đưa tiền trước là lạ."],
        },
      },
    ],
  },
};

if (typeof module !== "undefined") module.exports = TEMPLATES;
