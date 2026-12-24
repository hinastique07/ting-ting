// Nhân vật, cao trào, kết cục và các tin nhắn đời thường.
// 12 lời nhờ nằm riêng trong cases.js.

const CONTENT = {
  // secret: chuyện chỉ hai người biết. reply là người thật trả lời, dodge là kẻ giả né.
  people: {
    me: {
      name: "Mẹ", sign: "Mẹ", role: "Gọi lúc 9 giờ tối",
      habit: "Nhắn ngắn, hay viết không dấu. Hiếm khi nhắn chuyện tiền bạc, có gì cũng gọi.",
      fact: "Hôm lên trường, mẹ nhét hũ muối mè vào ba lô.",
      traits: ["Mẹ bán tạp hóa ở đầu chợ.", "Mẹ làm công nhân may, hay tăng ca."],
      secret: { ask: "Hôm con lên trường mẹ nhét gì vào ba lô, mẹ nhớ không?", reply: "Hu muoi me chu gi. An het chua con", dodge: "Me dang ban, hoi chi chuyen do" },
      urge: "Nhanh nha con",
      unknown: "Vụ đó mẹ không biết đâu con. Mà con ăn cơm chưa?",
      lend: "Mẹ gửi con. Lần sau có chuyện thì kể mẹ sớm hơn nghen.",
    },
    linh: {
      name: "Linh", sign: "Linh", role: "Bạn thân từ cấp 3",
      habit: "Xưng mày - tao, hay mở đầu bằng \"Ê\", gửi nhiều tin ngắn liên tiếp.",
      fact: "Năm lớp 11 hai đứa trốn học thêm đi ăn bánh tráng, bị mẹ bạn bắt gặp.",
      traits: ["Trọ ở xóm kế bên. Mượn tiền luôn trả đúng hẹn.", "Trọ ở xóm kế bên. Mượn tiền hay trả trễ vài ngày."],
      secret: { ask: "Năm lớp 11 tụi mình trốn học thêm rồi sao nữa, nhớ không?", reply: "Trời, giờ này còn nhắc. Đang ăn bánh tráng thì mẹ mày đứng ngay sau lưng chứ gì", dodge: "Giờ này mà mày còn đố tao hả? Tao đang rối muốn chết nè" },
      urge: "Lẹ nha mày, tao đang cần",
      unknown: "Vụ đó tao không biết. Mà mày coi chừng nha",
      meet: ["Hai đứa ngồi trà đá tới khuya, nói đủ chuyện.", "Linh kể chuyện lớp mới, cười đau bụng."],
      lend: "Cầm đi, đừng ngại. Mà kể tao nghe coi có chuyện gì.",
    },
    khang: {
      name: "Khang", sign: "Khang", role: "Bạn cùng phòng",
      habit: "Xưng tui, hay thả \"kkk\", nhắn lúc khuya. Gom tiền là luôn chụp hóa đơn. Hơi cả tin.",
      fact: "Tuần đầu ở trọ, Khang làm cháy nồi cơm và giấu chủ trọ.",
      traits: ["Quê gần, cuối tuần hay về.", "Quê xa, cả năm về một lần."],
      secret: { ask: "Tuần đầu ở trọ, ông làm hỏng cái gì mà giấu chủ nhà?", reply: "Cái nồi cơm chứ gì kkk. Ông/bà mà mách là chết tui", dodge: "Hỏi chi vậy, lo vụ này trước đi kkk" },
      urge: "Lẹ nha, người ta đang chờ á",
      unknown: "Tui hông biết vụ đó nữa. Nghe cũng bình thường mà",
      meet: ["Khang nấu mì cho hai đứa, lần này không cháy nồi.", "Khang rủ xem đá banh, tới hiệp hai thì ngủ gục."],
      lend: "Tui còn nhiêu đây, lấy xài đỡ đi. Có gì phải nói chứ.",
    },
    vy: {
      name: "Chị Vy", sign: "Vy", role: "Sếp chỗ làm thêm",
      habit: "Ngắn, rõ, không dùng biểu tượng cảm xúc. Việc liên quan tới tiền luôn nói trong nhóm làm việc trước.",
      fact: "Buổi phỏng vấn, bạn đến trễ 15 phút vì đi nhầm hẻm.",
      traits: ["Chủ quán cà phê trong hẻm. Kỹ tính, nói ít.", "Chủ quán cà phê trong hẻm. Nghiêm nhưng hay để dành bánh cho bạn."],
      secret: { ask: "Hôm phỏng vấn em bị sao, chị còn nhớ không?", reply: "Em đến trễ 15 phút vì đi nhầm hẻm. Sao em hỏi vậy?", dodge: "Chị đang bận. Em làm giúp chị việc này trước đã." },
      urge: "Em làm sớm giúp chị.",
      unknown: "Chị không rõ việc đó. Em kiểm tra kỹ rồi hãy làm.",
      meet: ["Chị Vy mời nước, hỏi chuyện học của bạn.", "Chị Vy chỉ bạn cách xếp lịch cho đỡ mệt."],
      lend: "Chị ứng trước cho em. Kể chị nghe chuyện gì đã.",
    },
    quan: {
      name: "Quân", sign: "Quân", role: "Lớp trưởng",
      habit: "Viết đủ dấu, đánh số từng ý như thông báo. Đăng ở nhóm lớp trước, nhắn riêng sau.",
      fact: "Bạn từng điểm danh hộ Quân đúng một lần.",
      traits: ["Trả lời tin nhắn gần như ngay lập tức.", "Có khi cả ngày mới đọc tin."],
      secret: { ask: "Có lần mình giúp Quân chuyện gì trên lớp, Quân nhớ không?", reply: "Bạn điểm danh hộ mình đúng một lần. Mình vẫn nhớ, cảm ơn bạn.", dodge: "Mình đang tổng hợp danh sách, bạn chuyển trước giúp mình nhé." },
      urge: "Bạn giúp mình sớm nhé, sắp hết hạn rồi.",
      unknown: "Mình không rõ việc này. Bạn hỏi đúng nơi phụ trách thử nhé.",
      meet: ["Quân cho bạn mượn vở, chữ đẹp như in.", "Hai người ngồi ôn bài ở thư viện tới lúc đóng cửa."],
      lend: "Bạn cứ cầm trước. Nếu có chuyện gì thì nói với mình nhé.",
    },
    di: {
      name: "Dì Thảo", sign: "Dì", role: "Em gái mẹ",
      habit: "Gọi mẹ bạn là \"chị Hai\". Thích gửi hoa hồng, hay chia sẻ link mà chưa kiểm tra.",
      fact: "Dì lén cho bạn 200 nghìn hôm lên trường, dặn đừng kể mẹ.",
      traits: ["Ở cùng thành phố với bạn.", "Ở quê, gần nhà mẹ."],
      secret: { ask: "Hôm con lên trường, dì dặn con giấu mẹ chuyện gì?", reply: "Cái con này! Dì lén cho 200 nghìn chứ gì. Đừng có kể chị Hai nghe đó", dodge: "Trời ơi giờ này con còn hỏi chuyện đó, dì đang rối đây nè" },
      urge: "Lẹ giùm dì nha con",
      unknown: "Dì đâu có biết vụ đó. Để dì hỏi thử coi 🌹",
      meet: ["Dì Thảo nấu nguyên nồi canh chua, bắt bạn ăn ba chén.", "Dì gọi video khoe bé Na mới biết vẽ."],
      lend: "Dì chuyển rồi đó con. Có chuyện gì thì phải nói nha con.",
    },
  },

  // Những nơi gọi hỏi được mà không phải người quen
  places: {
    work: { name: "Nhóm làm việc", role: "Hỏi mọi người ở chỗ làm", unknown: "Mọi người trong nhóm không ai biết chuyện này." },
    school: { name: "Phòng đào tạo", role: "Số in trên trang của trường", unknown: "Việc này không thuộc phòng đào tạo em nhé." },
    hospital: { name: "Bệnh viện", role: "Quầy tiếp nhận", unknown: "Dạ bên em không có thông tin về việc này ạ." },
    company: { name: "Nơi tuyển dụng", role: "Số tổng đài công khai", unknown: "Dạ bên em không có thông tin về việc này ạ." },
    landlord: { name: "Bác chủ trọ", role: "Nhà ngay tầng trệt", unknown: "Bác đâu có biết chuyện đó con." },
  },
  offline: "Thuê bao quý khách vừa gọi tạm thời không liên lạc được",
  easySecret: "Mình nhớ chứ, mà để sau đi, giờ mình đang gấp",

  // Tin nhắn đời thường. Đọc nhiều thì quen giọng từng người.
  daily: [
    { from: "linh", text: ["Ê", "Coi con mèo nhà tao nè, nó ngủ trong nồi cơm"], say: "Trời ơi dễ thương", back: "Nó cào tao rách tay mà mày nói dễ thương" },
    { from: "linh", text: ["Ê", "Nay tao ngủ quên, vô lớp thầy đang điểm danh"], say: "Rồi có kịp không?", back: "Kịp, mà đi nhầm lớp" },
    { from: "linh", text: ["Ê mày", "Bữa nào về đi ăn bánh tráng lại đi"], say: "Đi chứ, canh mẹ tao trước", back: "Kkk nhắc tới còn sợ" },
    { from: "khang", text: ["Ông/bà ngủ chưa, có mì hông kkk"], say: "Còn hai gói trong tủ", back: "Tui ăn hai gói luôn nha, mai mua trả" },
    { from: "khang", text: ["Tiền điện tháng này 120k một người nha, tui chụp hóa đơn dán tủ lạnh rồi á"], say: "Ok, để mình đưa tiền mặt", back: "Okela kkk" },
    { from: "khang", text: ["Nay tui thấy quảng cáo bán điện thoại 500k, ngon ghê"], say: "Coi chừng lừa đó", back: "Ờ ha, tui tính mua hai cái kkk" },
    { from: "quan", text: ["1. Thứ hai lớp mình học phòng B204.\n2. Bạn nhớ mang giáo trình nhé."], say: "Cảm ơn Quân nha", back: "Không có gì. Hẹn gặp bạn." },
    { from: "quan", text: ["Mình đã đăng lịch thi ở nhóm lớp. Bạn xem và báo lại nếu bị trùng nhé."], say: "Mình xem rồi, không trùng", back: "Cảm ơn bạn đã báo." },
    { from: "vy", text: ["Tuần sau em làm ca tối thứ năm được không?"], say: "Dạ được chị", back: "Tốt. Chị cập nhật lịch trong nhóm." },
    { from: "vy", text: ["Lương tuần này chị gửi rồi. Em kiểm tra giúp chị."], say: "Em nhận đủ rồi, cảm ơn chị", back: "Ừ." },
    { from: "di", text: ["Chúc con ngày mới an lành 🌹🌹🌹"], say: "Con cảm ơn dì", back: "Giỏi quá con dì 🌹" },
    { from: "di", text: ["Con ơi uống nước chanh ấm mỗi sáng hết bệnh nha con, dì coi trên mạng"], say: "Dạ để con hỏi bác sĩ nha dì", back: "Ừ hỏi đi con, dì thấy người ta chia sẻ nhiều lắm" },
    { from: "me", text: ["Con an com chua", "Troi lanh nho mac ao am"], say: "Con ăn rồi, mẹ ngủ sớm nha", back: "U" },
    { from: "me", text: ["Me gui xe do cho con it ca kho, chieu ra ben lay nha"], say: "Dạ con ra lấy liền", back: "An voi com nong nha con" },
  ],

  // Bảng tin: bài chung, xen với bài của người quen
  posts: [
    ["Trường Đại học Ven Sông", "Mọi khoản thu đều có trên cổng thông tin. Sinh viên tra trước khi nộp."],
    ["Hội sinh viên xa nhà", "Ai có nồi cơm điện cũ cho mình xin với, phòng mình vừa cháy một cái."],
    ["Tin khu phố", "Có người đi từng phòng trọ bán bảo hiểm, bà con nhớ hỏi giấy tờ."],
    ["Hội sinh viên xa nhà", "Bạn mình mất tài khoản vì bấm link bình chọn. Mọi người nhắn hỏi mượn tiền thì gọi lại đã nhé."],
    ["Trường Đại học Ven Sông", "Thư viện mở tới 22 giờ trong mùa thi."],
    ["Hội sinh viên xa nhà", "Mới bị bạn thân giận vì không cho mượn tiền, tưởng tin giả. Hóa ra nó kẹt thật."],
    ["Tin khu phố", "Cúp nước từ 13 giờ tới 17 giờ thứ bảy."],
    ["Hội sinh viên xa nhà", "Làm thêm mà bắt đóng cọc thì nghỉ đi mọi người ơi."],
    ["Tin khu phố", "Công an phường nhắc: cơ quan nhà nước không làm việc qua cuộc gọi video."],
    ["Hội sinh viên xa nhà", "Gọi về nhà chưa mọi người? Mình vừa gọi, mẹ mình khóc."],
  ],
  portal: [
    ["Lịch học", "Học kỳ này học từ thứ hai tới thứ năm, nghỉ chiều thứ sáu."],
    ["Học phí", "Bạn đã hoàn thành học phí học kỳ này."],
    ["Nhắc nhở", "Nhà trường không thu tiền qua tài khoản cá nhân ngoài các khoản lớp trưởng gom có danh sách."],
  ],

  // Cuộc gọi 9 giờ tối, mỗi tháng một lần
  momCalls: [
    "Con ăn cơm chưa? Hồi chiều mẹ nấu canh khổ qua, nhớ con hay nhăn mặt.",
    "Trời bên đó mưa không con? Nhớ đóng cửa sổ.",
    "Mẹ mới trồng thêm giàn mướp, bữa nào về hái ăn.",
    "Dì Thảo hỏi thăm con hoài. Con khỏe là mẹ mừng.",
    "Có mệt thì nghỉ một bữa, đừng ráng quá nghen.",
    "Hàng xóm khen con ngoan, mẹ cười cả buổi.",
    "Tiền nong có thiếu thì nói mẹ, đừng nhịn ăn.",
    "Mẹ gọi chút xíu thôi, nghe giọng con là được rồi.",
    "Sắp hết năm học rồi con. Về mẹ nấu cho ăn.",
  ],

  dayOne: {
    hello: "Con ăn cơm chưa? Phòng trọ ổn không con?",
    answers: [
      { say: "Con ăn rồi", reply: "Ừ, vậy mẹ yên tâm. Mẹ có nhét hũ muối mè trong ba lô, bữa nào lười nấu thì ăn đỡ." },
      { say: "Con nhớ nhà", reply: "Mẹ cũng nhớ con. Mẹ có nhét hũ muối mè trong ba lô, ăn cho đỡ nhớ." },
    ],
    bye: "Tối nào 9 giờ mẹ cũng gọi, có chuyện gì cứ kể mẹ nghe. Giờ giữ nút nguồn cho máy tắt rồi ngủ đi con.",
  },
  // Hai ngày làm quen thêm, chỉ có trong ván 9 tháng
  dayTwo: { who: "linh", note: "Ngày thứ hai, cà phê với Linh", lines: ["Nhớ năm lớp 11 trốn học thêm đi ăn bánh tráng, bị mẹ mày bắt gặp không? Tao kể ai cũng không tin.", "Chuyện riêng kiểu này được lưu trong app Ghi chú. Khi nghi ngờ ai đó, bạn có thể hỏi lại chuyện chỉ hai người biết."], button: "Cười muốn xỉu" },
  dayThree: {
    who: "linh", note: "Ngày thứ ba, Linh nhắn mượn 50 nghìn", ask: "Ê cho tao mượn 50k đổ xăng, chiều trả",
    call: "Gọi số cũ của Linh", answer: "Tao nè, tao nhắn đó. Xe chết máy giữa đường, quê quá", pay: "Chuyển 50.000đ", back: "Buổi chiều, ting ting! Linh trả lại 50.000đ. Vậy là bạn đã biết cách kiểm tra trước khi chuyển.",
  },

  climax: {
    intro: "Tôi gọi từ cơ quan công an. Tài khoản của em liên quan một vụ rửa tiền.",
    // Câu mở đầu đổi theo chiêu người chơi vừa sập. {ten} và {tien} lấy từ chính vụ đó
    openings: {
      muon: "Em từng chuyển {tien} vì tin nhắn mang tên {ten}, đúng không? {ten} cũng đang bị điều tra. Muốn giúp {ten} thì em hợp tác.",
      vien: "{tien} viện phí em chuyển hôm trước đã vào tài khoản của đường dây. Tên {ten} cũng nằm trong hồ sơ. Em chỉ còn tối nay để giải trình.",
      truong: "Khoản lệ phí {tien} em nộp đang bị phong tỏa. Nhà trường đã cung cấp tên em, và tên {ten}.",
      viec: "{tien} tiền cọc em chuyển cho chỗ làm thêm là tiền bẩn. {ten} khai ra em rồi.",
      none: "Hồ sơ số 2047. Em là sinh viên năm nhất Đại học Ven Sông, đúng không?",
    },
    trialMoney: "Em còn nhận 100 nghìn từ nhóm đó. Đây là bằng chứng.",
    secret: "Đây là vụ án mật. Kể cho ai là người đó cũng bị liên đới.",
    // Hắn chọc đúng chỗ bạn đau, dựa trên những gì bạn đã làm
    needle: {
      gone: "Em thử nghĩ coi, {ten} còn không nhìn mặt em nữa. Giờ em kể thì ai tin?",
      warned: "Tôi biết em hay đi báo tin cho người khác. Lần này mà báo cho {ten} thì {ten} cũng bị bắt.",
      checked: "Tôi biết em có thói quen gọi lại để hỏi. Cuộc gọi này đang ghi âm, em đừng dại.",
      none: "Tôi biết em ở phòng trọ trong hẻm 417, tối nay có một mình.",
    },
    isolate: "Em thuê phòng ở một mình, giữ máy liên tục. Không được tắt.",
    demand: "Chuyển toàn bộ tiền vào tài khoản tạm giữ để chứng minh em trong sạch.",
    order: "Nói là em ổn.",
    deadline: "Hồ sơ đóng sau",
    deadlineOver: "Hết giờ rồi. Ngoài tiếng mưa ra, không có chuyện gì xảy ra cả.",
    knock: "Cốc cốc cốc. Tiếng Khang ngoài cửa: \"Ê, ngủ chưa? Tui quên chìa khóa!\"",
    door: { note: "Khang đứng ở cửa, áo ướt nhẹp", ask: "Ủa, sao mặt ông/bà trắng bệch vậy? Ai gọi đó?", truth: "Có người xưng công an, tui sợ lắm", lie: "Không có gì đâu", rescue: "Công an gì mà gọi điện đòi tiền giờ này. Tắt máy đi, giữ nút nguồn á. Tui ngồi đây với ông/bà, không đi đâu hết." },
    calls: {
      me: { ask: "Sao giọng con lạ vậy?", truth: "Con đang sợ lắm", lie: "Con ổn mà", rescue: "Con tắt máy đi, giữ nút nguồn đó. Tắt xong thì qua phòng bạn ngồi, đừng ở một mình nghe con." },
      linh: { ask: "Ê, sao giọng mày lạ vậy?", truth: "Tao đang sợ lắm", lie: "Tao ổn mà", rescue: "Mày tắt máy liền đi, giữ nút nguồn. Rồi chạy ra chỗ đông người, tao gọi người quen qua liền." },
      khang: { ask: "Ủa, sao giọng ông/bà lạ vậy?", truth: "Tui đang sợ lắm", lie: "Tui ổn mà", rescue: "Tắt máy đi, giữ nút nguồn á. Tui về phòng liền." },
      vy: { ask: "Em đang ở đâu? Nghe giọng em không ổn.", truth: "Em đang sợ lắm", lie: "Em ổn mà", rescue: "Em tắt máy ngay, giữ nút nguồn. Ra quán với chị." },
      quan: { ask: "Bạn có sao không? Giọng bạn lạ quá.", truth: "Mình đang sợ lắm", lie: "Mình ổn mà", rescue: "Bạn giữ nút nguồn để tắt máy nhé. Mình qua phòng bạn ngay." },
      di: { ask: "Con ơi, sao giọng con run vậy?", truth: "Con đang sợ lắm", lie: "Con ổn mà", rescue: "Tắt máy liền đi con, giữ nút nguồn. Không ai làm gì được con đâu." },
    },
    after: {
      truth: ["Bạn đã nói ra", "Máy tắt. Đầu dây bên kia không còn dọa được ai. Bạn giữ được toàn bộ tiền."],
      door: ["Bạn đã mở cửa", "Máy tắt. Khang lấy khăn lau tóc, nấu hai gói mì, rồi ngồi nghe bạn kể từ đầu tới cuối. Bạn giữ được toàn bộ tiền."],
      power: ["Bạn tự tắt máy", "Bạn nhớ ra cái nút từ ngày đầu tiên. Máy tắt, và bạn giữ được toàn bộ tiền."],
      lost: ["Tiền đã đi hết", "Số máy kia không liên lạc được nữa. Muốn có người giúp tiền phòng, bạn sẽ phải kể lại chuyện này. Người thương bạn sẽ không trách bạn."],
      skipped: ["Bạn đã bỏ qua đoạn này", "Bạn không mất tiền. Trong đoạn đó, một người giả danh công an gọi điện và ép bạn chuyển tiền."],
    },
    lesson: "Ai tự xưng công an mà gọi điện đòi chuyển tiền, cài phần mềm hay bắt thuê phòng ở một mình thì đó là dấu hiệu lừa đảo. Cúp máy, rồi kể cho một người bạn tin.",
  },

  // Chuyện trong xóm: nói chơi, đồ vật để xem, ca làm ở quán
  xom: {
    names: { bac: "Bác chủ trọ", co: "Cô bánh mì", school: "Phòng đào tạo", khach: "Anh Phúc", khach2: "Bạn Hòa", khach3: "Anh Lâm", khach4: "Chị Trúc", me: "Mẹ", habibo: "Habibo", tam: "Cô Tám rau", bay: "Chú Bảy cá", sau: "Bà Sáu áo quần", mai: "Chị Mai hoa", tu: "Dì Tư chè", hung: "Anh Hưng bánh tráng", loc: "Chú Lộc giày dép", chay: "Anh Dũng chạy bộ", ut: "Bé Na", ti: "Cu Tí" },
    // Đứng ở đâu, dùng cho dòng chỉ việc trên màn hình
    where: { khang: "trong phòng trọ", vy: "ở quán cà phê", quan: "ở trường bên kia đường", linh: "ở bàn trà đá", bac: "trước nhà trọ" },

    // any: lúc nào cũng nói được. sang, toi, khuya, rain: theo giờ và thời tiết. nhaphoc, tet, thi: theo tháng.
    // cool: khi dưới 40 điểm. warm: khi trên 80 điểm.
    // refused, helped, warned, fell: nhắc chuyện vừa xảy ra, chỉ nói một lần.
    chat: {
      khang: {
        any: [
          "Ê, nồi cơm mới nè. Lần này tui canh lửa đàng hoàng kkk.",
          "Tui mới thấy quảng cáo việc nhẹ lương cao. Nghe đã ghê. Mà thôi, nghe cho vui vậy hà.",
          "Quạt kêu cót két vậy mà tui ngủ ngon lắm nha.",
          "Tiền điện tui dán trên tủ lạnh rồi đó. Có hóa đơn, có chữ ký đàng hoàng.",
          "Ông/bà có thấy chiếc dép trái của tui đâu hông? Chiếc phải thì tui còn.",
        ],
        sang: ["Sáng rồi hả? Tui tưởng còn tối nên chưa ngủ kkk."],
        toi: ["Tối nay ăn mì hông? Còn đúng một trứng, chia đôi nha."],
        khuya: ["Nhỏ nhỏ thôi. Bác chủ trọ mới đi ngang, tui giả bộ ngủ nãy giờ."],
        rain: ["Mưa dột ngay chỗ tui nằm. Tui hứng được nửa thau rồi, đủ nấu mì kkk."],
        nhaphoc: ["Bữa đầu đi học tui vô lộn phòng, ngồi nghe hết một tiết mới biết."],
        tet: ["Tui đang canh vé xe về Tết. Chỗ nào cũng kêu chuyển khoản trước, thôi để tui ra bến mua cho chắc."],
        thi: ["Mai thi mà tui mới mở trang một. Ông/bà cầu cho tui đi kkk."],
        cool: ["Ờ, có gì hông? Tui đang bận chút."],
        warm: ["Có ông/bà ở chung, tui bớt nhớ nhà hẳn. Đừng kể ai nghe nha, quê lắm kkk."],
        refused: ["Bữa đó bị từ chối, tui buồn thiệt. Thôi bỏ qua đi, lần sau kể tui nghe lý do là được."],
        helped: ["Bữa đó không có ông/bà chắc tui tiêu. Mì trong tủ, cứ lấy ăn thoải mái."],
        warned: ["Nhờ ông/bà báo mà tui dừng kịp. Từ rày có gì tui hỏi ông/bà trước."],
        fell: ["Tui nghe chuyện ông/bà bị lừa rồi. Hông sao hết, tui cũng từng suýt. Ăn mì hông, tui nấu."],
      },
      vy: {
        any: [
          "Khách chuyển khoản thì đợi loa kêu, nghe đúng số tiền rồi hãy đưa ly.",
          "Hôm nay em ăn gì chưa? Có bánh mì trên kệ.",
          "Chuyện tiền bạc chị luôn nói trong nhóm. Em nhớ vậy là được.",
          "Ly nứt thì bỏ ra riêng. Đứt tay khách là mệt lắm.",
          "Hồi mới mở quán, một tuần chị bị ba khách đưa hình giả. Giờ chị chỉ nghe cái loa.",
        ],
        sang: ["Em tới sớm vậy. Phin đầu tiên chị để phần em."],
        toi: ["Tối quán vắng, em ngồi học cũng được. Đèn bàn trong góc sáng hơn."],
        khuya: ["Chị đang kết sổ. Em về cẩn thận, khóa cửa phòng nhé."],
        rain: ["Mưa thì khách ngồi lâu. Em lau giúp chị cái bậc cửa, trơn lắm."],
        nhaphoc: ["Tháng đầu lịch học còn đổi hoài. Bữa nào kẹt em nói chị, đừng nghỉ ngang."],
        tet: ["Quán nghỉ Tết sáu ngày. Lương chị trả trước, em mua vé về sớm đi."],
        thi: ["Mùa thi thì học trước, làm sau. Chị xếp người thay được."],
        cool: ["Em cần gì thì nói. Chị đang làm việc."],
        warm: ["Chị để dành cho em ổ bánh cuối. Đừng nói mấy bạn kia."],
        refused: ["Việc hôm trước chị xoay xong rồi. Lần sau em ngại điều gì thì nói thẳng với chị."],
        helped: ["Hôm trước em giúp đúng lúc lắm. Chị ghi nhớ."],
        warned: ["Em báo tin nhanh nên cả nhóm không ai mất tiền. Cảm ơn em."],
        fell: ["Chị nghe em bị lừa. Chị cũng từng vậy. Ngồi xuống uống ly nước đã, rồi mình tính."],
      },
      quan: {
        any: [
          "Khoản thu nào của trường cũng có trên cổng thông tin. Bạn tra giúp mình nhé.",
          "Mình đang chờ bảo vệ mở cổng. Bạn tới sớm vậy.",
          "Bảng thông báo mới dán lịch thi. Bạn xem thử nhé.",
          "Hôm nay có ba việc: một là nộp bài, hai là trả sách, ba là mình quên mất rồi.",
          "Mình lập danh sách ai hay đi trễ. Bạn đứng thứ hai, mình thứ nhất.",
        ],
        sang: ["Chào bạn. Tiết đầu ở phòng B204, còn mười lăm phút nữa."],
        toi: ["Thư viện đóng cửa lúc 22 giờ. Bạn cần chỗ ngồi thì mình giữ giúp."],
        khuya: ["Khuya rồi, mình ra lấy cái áo mưa để quên. Bạn cũng về nghỉ sớm nhé."],
        rain: ["Mưa lớn thì lối cổng sau ngập. Bạn đi cổng trước nhé."],
        nhaphoc: ["Mới nhập học nên ai cũng lạ. Bạn cứ hỏi, mình không biết thì mình đi hỏi tiếp."],
        tet: ["Lớp nghỉ Tết hai tuần. Mình đã đăng lịch, bạn nhớ đối chiếu trước khi mua vé."],
        thi: ["Mình tóm tắt được bảy trang. Bạn muốn mượn không, chữ mình dễ đọc lắm."],
        cool: ["Bạn cần gì ạ? Mình đang phải nộp danh sách."],
        warm: ["Mình ít khi kể chuyện riêng, nhưng nói với bạn thì mình thấy nhẹ người."],
        refused: ["Chuyện hôm trước mình có hơi buồn, nhưng mình hiểu bạn phải cẩn thận."],
        helped: ["Cảm ơn bạn đã giúp lớp. Mình có ghi lại, đánh số một."],
        warned: ["Mình đã thêm một dòng vào nội quy lớp: hỏi phòng đào tạo trước khi chuyển tiền. Ý đó của bạn."],
        fell: ["Mình nghe chuyện của bạn rồi. Bạn không có lỗi. Nếu cần đi trình báo thì mình đi cùng."],
      },
      linh: {
        any: [
          "Ngồi đi mày, trà đá ba nghìn một ly. Tao bao ly đầu, ly sau mày trả hai ly.",
          "Bữa giờ nhiều đứa mất tài khoản lắm. Mày đặt mật khẩu cho kỹ vô.",
          "Nhớ bánh tráng năm lớp 11 ghê. Ở đây cũng có mà ăn không giống.",
          "Ê, mày cầm điện thoại suốt vậy? Ngồi đây nói chuyện với tao nè.",
          "Con mèo nhà tao vừa đẻ trong hộc tủ, ngay trên đống áo đi học.",
        ],
        sang: ["Ê, dậy sớm dữ. Hay là chưa ngủ? Coi quầng mắt mày kìa."],
        toi: ["Giờ này mẹ mày sắp gọi đó. Nghe máy đi, đừng để mẹ chờ."],
        khuya: ["Khuya rồi mà còn ra đây. Có chuyện gì hả? Kể đi, tao nghe."],
        rain: ["Mưa vầy ngồi trà đá mới đã. Xích vô đây, chỗ đó dột."],
        nhaphoc: ["Mới lên có mấy bữa mà tao nhớ nhà muốn xỉu. Mày cũng vậy hả?"],
        tet: ["Về Tết chung xe với tao nha. Tao ngồi cửa sổ, mày ngồi ôm đồ."],
        thi: ["Thi xong đi ăn một bữa cho hoành tráng. Rớt cũng ăn, ăn cho đỡ buồn."],
        cool: ["Ờ. Tao đang bận, có gì nhắn đi."],
        warm: ["Nói thiệt nha, có mày ở gần tao đỡ sợ cái thành phố này hẳn."],
        refused: ["Bữa đó tao giận mày thiệt. Mà nghĩ lại, mày gọi hỏi tao một câu là xong rồi. Lần sau gọi nha."],
        helped: ["Vụ bữa trước, tao chưa cảm ơn đàng hoàng. Cảm ơn mày. Rồi, uống trà đi."],
        warned: ["May mà mày gọi. Mấy đứa kia tưởng tin thiệt, sắp chuyển tới nơi rồi."],
        fell: ["Tao nghe rồi. Đừng có trách mình nữa, tụi nó làm nghề đó mà. Qua đây ngồi với tao."],
      },
      bac: {
        any: [
          "Ở trọ thì nhớ khóa cửa nghen con. Xóm này hiền, mà người lạ thì nhiều.",
          "Bác đóng tiền điện ngoài bưu điện cho chắc. Ai gọi đòi là bác cúp máy.",
          "Con Abi nó hiền lắm. Xoa đầu nó đi.",
          "Bữa trước có người xưng công an gọi bác. Bác nói: có gì ra phường gặp.",
          "Cái nồi cơm phòng tụi con sao bữa đó khét dữ vậy? Thôi, bác hỏi vậy chớ bác biết rồi.",
        ],
        sang: ["Sáng nào bác cũng quét từ đầu hẻm tới cuối hẻm. Coi như tập thể dục."],
        toi: ["Tối mát, ngồi quạt cái là hết ngày. Con ăn cơm chưa?"],
        khuya: ["Già rồi khó ngủ. Còn con còn trẻ, thức chi mà thức dữ vậy?"],
        rain: ["Mưa lớn là hẻm mình ngập tới mắt cá. Con xách dép mà đi cho lẹ."],
        nhaphoc: ["Mới lên hả con? Có gì cứ kêu bác. Bác ở tầng trệt, lãng tai mà kêu lớn là nghe."],
        tet: ["Tết này phòng nào ở lại thì qua ăn bánh tét với bác. Nhớ báo trước để bác gói thêm."],
        thi: ["Mùa thi, bác dặn cả xóm hát nhỏ lại. Được bữa nào hay bữa đó."],
        fell: ["Bác nghe tụi nó kể rồi. Mất tiền thì xót, mà người còn đây là được. Rảnh qua uống trà với bác."],
      },
      school: { any: ["Em cần hỏi gì? Khoản thu nào của trường cũng có tên trên cổng thông tin.", "Em cứ hỏi. Hỏi trước khi nộp thì tụi cô đỡ phải giải quyết sau khi mất."] },
    },

    // Điều chỉ thấy được khi gặp tận mặt. real: chuyện thật, victim: họ cũng đang bị lừa, impostor: họ không hề nhắn.
    cues: {
      linh: { real: "Linh nhìn thẳng vô mắt bạn, hai vành tai đỏ lên vì ngại.", victim: "Linh chìa điện thoại cho bạn coi, ngón tay bấm hoài một cái nút màu xám.", impostor: "Linh bật dậy, móc điện thoại ra coi liền." },
      khang: { real: "Khang cười toe, mắt không né đi đâu hết.", victim: "Khang gãi đầu, cười gượng, mắt cứ nhìn xuống chân.", impostor: "Khang há hốc miệng, quên luôn đôi đũa đang cầm." },
      vy: { real: "Chị Vy lau tay, kéo bạn ra góc quán, giọng nhỏ lại vì ngại.", victim: "Chị Vy im một lúc lâu hơn mọi khi.", impostor: "Chị Vy nhíu mày, đặt cái khăn xuống quầy." },
      quan: { real: "Quân đẩy gọng kính, mở sẵn nhóm lớp cho bạn xem.", victim: "Quân đọc lại thông báo, đọc tới dòng cuối thì chậm hẳn.", impostor: "Quân khựng lại, lục túi tìm điện thoại." },
    },
    // Câu trả lời chưa đủ để kết luận thì chỉ tả người ta đang nghĩ
    ponder: {
      khang: "Khang chống cằm nghĩ một hồi.",
      vy: "Chị Vy dừng tay lau ly.",
      quan: "Quân lật cuốn sổ ra coi lại.",
      linh: "Linh khuấy ly trà đá, nghĩ nghĩ.",
      bac: "Bác ngừng quạt, kéo ghế cho bạn ngồi.",
      school: "Cô trực phòng gõ vào máy, đọc kỹ từng dòng.",
    },

    look: {
      tuLanh: ["Tủ lạnh", "Hóa đơn tiền điện Khang dán lên: 120 nghìn một người, có chữ ký bác chủ trọ."],
      lich: ["Lịch treo tường", "Có người khoanh đỏ mỗi tối: 9 giờ, gọi về nhà."],
      bang: ["Bảng thông báo", "Nhà trường không thu tiền qua tài khoản cá nhân, ngoài các khoản lớp trưởng gom có danh sách."],
    },

    // Kỷ vật. give: lúc được tặng, look: lúc xem lại trong phòng (game nối thêm chuyện riêng của hai người)
    keeps: {
      linh: { give: "Linh dúi cho bạn một tấm hình: hai đứa ôm chung bịch bánh tráng. \"Tao rửa hai tấm. Mày treo lên cho tao.\"", look: "Hai đứa cười không thấy mắt, tay ôm chung một bịch bánh tráng." },
      khang: { give: "Khang đưa bạn cái nồi cơm nhỏ xíu, đáy cháy đen. \"Kỷ niệm tuần đầu đó. Giấu kỹ kỹ, bác chủ trọ thấy là chết tui kkk.\"", look: "Cái nồi cháy đen, cọ mười lần cũng không sạch." },
      vy: { give: "Chị Vy đưa bạn một cái ly có viết tên bạn. \"Ly này của em. Không bán cho khách.\"", look: "Trên ly có tên bạn, nét chữ gọn và thẳng của chị Vy." },
      quan: { give: "Quân đưa bạn cuốn vở chép bài. \"1. Tặng bạn. 2. Đừng làm rơi vào nước mắm.\"", look: "Trang nào cũng đánh số. Trang cuối ghi: bạn là người đáng tin." },
      di: { give: "Dì Thảo gửi cho bạn bức tranh bé Na vẽ cả nhà. \"Con là người cao nhất đó, dì nói nó vẽ vậy 🌹\"", look: "Bé Na vẽ cả nhà nắm tay nhau. Ai cũng có tám ngón." },
      me: { look: "Trên nắp dán miếng băng keo, chữ mẹ viết: an voi com nong." },
    },

    // Vật lạ. texts và right có ba bản, gặp lại thì đổi bản khác. choices: right là cách đúng, wrong là sập bẫy, later là để đó. gone: khi người kia đã cắt liên lạc.
    odds: {
      qr: {
        texts: [
          "Trên bảng mã của quán có một miếng giấy dán đè, mép còn dính keo. Trên đó ghi N.V.TÈO, đâu phải quán chị Vy.",
          "Bảng mã của quán hôm nay dày hơn mọi khi. Sờ thử thì có hai lớp giấy. Lớp trên ghi N.V.TÈO, lớp dưới mới là CÀ PHÊ VY.",
          "Lại một miếng dán N.V.TÈO trên bảng mã, lần này có thêm nét bút bi: \"giảm 20% khi quét mã này\".",
        ],
        choices: [["wrong", "Quét thử 20.000đ coi tiền đi đâu"], ["right", "Gỡ ra, đưa chị Vy coi"], ["later", "Để sau"]],
        right: [
          "Trời đất, ai dán lúc nào chị không hay. Từ giờ sáng nào mở quán chị cũng coi lại cái mã. Cảm ơn em.",
          "Lại nữa. Chị đổi sang bảng nhựa ép rồi mà vẫn dán lên được. Mắt em tốt thật.",
          "Quán chị có giảm giá bao giờ đâu. Để chị viết tên chị thật to dưới cái mã cho khách dễ nhìn.",
        ],
        wrong: "Tiền đi thẳng vào tài khoản của người lạ. Mã dán ở đâu cũng có thể bị dán đè. Đọc tên người nhận trước khi bấm chuyển.",
      },
      toroi: {
        texts: [
          "Tờ rơi dán trên cột điện: \"VAY NÓNG, 0% LÃI, chỉ cần CCCD\". Không có tên công ty, chỉ có một số di động.",
          "Lại tờ \"VAY NÓNG, 0% LÃI\", giấy bóng hơn. Lật mặt sau mới thấy chữ nhỏ xíu: phí hồ sơ, phí gia hạn, phí phạt.",
          "Tờ \"VAY NÓNG, 0% LÃI\" lần này có thêm dòng viết tay cho giống người thật: \"Chị giúp em qua cơn ngặt, chỉ xin chụp CCCD với danh bạ\".",
        ],
        choices: [["right", "Xé xuống, kể cho Linh nghe"], ["wrong", "Nhắn thử hỏi cho biết"], ["later", "Đi tiếp"]],
        right: [
          "Xé là phải. Nhỏ cùng dãy trọ tao vay có hai triệu, tụi nó gọi chửi cả nhà luôn đó.",
          "Tháng đầu không lãi, tháng sau ngồi khóc. Mày xé hết chưa, để tao đi xé phụ.",
          "Trời, xin chụp danh bạ là để sau này gọi từng đứa mà đòi. Kẹt tiền thì nói tao, nghe chưa.",
        ],
        wrong: "Chưa vay đồng nào mà số lạ đã gọi liên tục, gọi luôn cho Linh. Chỉ một tin nhắn là họ có số của bạn, rồi mò ra người quen.",
      },
      goihang: {
        texts: [
          "Trước cửa phòng có một gói hàng: \"THU HỘ 99K\", ghi đúng tên bạn. Người giao đứng chờ. Bạn không nhớ mình có đặt món gì.",
          "Lại một gói \"THU HỘ 99K\". Lần này ghi tên bạn và số phòng, thêm dòng: quà tri ân, chỉ thu phí vận chuyển.",
          "Gói hàng \"THU HỘ 99K\" nhẹ hều, lắc không nghe tiếng gì. Người giao nói bạn cùng phòng đặt giùm, trả trước đi rồi tính.",
        ],
        choices: [["wrong", "Trả tiền cho xong, chắc quên"], ["later", "Nhờ chờ một chút"], ["right", "Không đặt thì không nhận"]],
        right: [
          "Ủa của ông/bà hả? Tui cũng hông có đặt. May là chưa trả, bữa trước tui trả 99K mua được cục gạch kkk.",
          "Quà gì mà bắt trả tiền. Tui tặng ông/bà cái nồi cháy còn hông lấy phí ship kkk.",
          "Tui có đặt gì đâu! Người ta mượn tên tui luôn ghê chưa. Từ rày có đặt là tui nhắn ông/bà trước.",
        ],
        wrong: "Khang tưởng hai đứa đặt chung nên hùn một nửa. Mở ra là một cục giấy vụn. Hàng không đặt thì cứ từ chối, người giao mang về được.",
      },
      thongbao: {
        texts: [
          "Tờ thông báo mới dán: nộp gấp phí thẻ 350K vào tài khoản cá nhân trước 17 giờ. Con dấu bị nhòe, không có số văn bản. Ai chưa đủ thì cọc trước 50.000đ.",
          "Lại thông báo gấp, phí thẻ 350K, cọc trước 50.000đ. Chữ ký rất đẹp, nhưng cuối trang tên trường viết thành \"Đại Học Vên Sông\".",
          "Thông báo phí thẻ 350K lần này có dấu đỏ rõ nét, có cả số văn bản, cọc trước 50.000đ. Tài khoản nhận tiền vẫn là tên một người bạn chưa nghe bao giờ.",
        ],
        choices: [["right", "Chụp lại, hỏi Quân"], ["wrong", "Cọc trước 50.000đ cho yên tâm"], ["later", "Để đó"]],
        right: [
          "Mình hỏi phòng đào tạo rồi, trường không có khoản này. Mình gỡ xuống và nhắn cả lớp ngay. Cảm ơn bạn.",
          "Mình đọc ba lần mới thấy chữ \"Vên\". Bạn đọc một lần là thấy. Mình phục thật.",
          "Mình tra số văn bản rồi, số đó là lịch cúp nước. Còn thẻ thì trường phát, đâu có thu tiền.",
        ],
        wrong: "Phòng đào tạo không có khoản nào như vậy. Số tiền nhỏ là để bạn ngại hỏi. Lần sau hỏi Quân hoặc tra cổng trường trước.",
      },
      quatang: {
        texts: [
          "Tấm giấy dán bên tiệm tạp hóa: \"QUÉT MÃ NHẬN 500K, CHỈ HÔM NAY\". Trong hình có vòng hoa hồng lấp lánh. Kiểu này dì Thảo thích lắm.",
          "Cũng chỗ đó, tấm giấy khác: \"QUÉT MÃ NHẬN 500K\", thêm dòng \"đã có 1.204 người nhận\". Không ghi ai tặng, tặng vì chuyện gì.",
          "\"QUÉT MÃ NHẬN 500K, dành cho cô bác lớn tuổi\". Bên dưới dặn nhớ chuẩn bị sẵn thẻ ngân hàng và mã xác nhận.",
        ],
        choices: [["wrong", "Quét thử, có mất gì đâu"], ["later", "Đi tiếp"], ["right", "Gọi dặn dì Thảo đừng quét"]],
        right: [
          "Trời, sáng giờ dì thấy ba người gửi cái đó trong nhóm. May con gọi, dì đang tính bấm nè 🌹",
          "Một ngàn mấy người nhận mà dì hỏi cả chợ không ai có. Con nói đúng rồi đó 🌹",
          "Lớn tuổi thì sao, lớn tuổi mới khôn chớ. Dì xé luôn tờ ngoài chợ rồi nha con 🌹",
        ],
        wrong: "Trang web bắt đăng nhập rồi tự gửi tin cho cả danh bạ. Dì Thảo bấm theo vì tưởng bạn gửi. Bạn đổi mật khẩu kịp, còn dì mất cả buổi chiều đi khóa tài khoản.",
      },
      gone: "Bạn tự xử lý rồi đi tiếp. Người đáng ra vui vì chuyện này không còn nghe máy của bạn nữa.",
    },

    shift: {
      drinks: [
        { name: "Đen đá", price: 20000, need: ["phin", "duong", "da"], say: ["Cho mình một đen đá nha.", "Cho tui cái gì đắng đắng, lạnh lạnh, có đường mà đừng bỏ sữa."] },
        { name: "Sữa đá", price: 25000, need: ["sua", "phin", "da"], say: ["Một sữa đá nha bạn.", "Cà phê với sữa đặc, bỏ đá vô. Trời gì nóng dữ."] },
        { name: "Bạc xỉu", price: 28000, need: ["sua", "tuoi", "phin", "da"], say: ["Bạc xỉu nha bạn.", "Cho mình ly nhiều sữa ít cà phê, có đá. Hai thứ sữa luôn nha, uống đậm là mình thức tới sáng."] },
        { name: "Đen nóng", price: 20000, need: ["phin", "duong"], say: ["Đen nóng nha.", "Cà phê không sữa, có đường. Đừng bỏ đá, bụng mình yếu."] },
        { name: "Sữa nóng", price: 25000, need: ["sua", "phin"], say: ["Cà phê sữa nóng nha bạn.", "Như sữa đá mà đừng có đá. Mình đang đau họng."] },
      ],
      invite: "Quán đang cần người. Em đứng quầy giúp chị một ca nhé?",
      // Lời dặn đầu ca, theo chuyện trong ngày. Mã bị dán đè thì chị Vy chưa biết nên nói như ngày thường.
      hello: {
        none: "Hôm nay bình thường. Nghe kỹ khách gọi món gì, và nghe kỹ cái loa.",
        dan: "Hôm nay bình thường. Nghe kỹ khách gọi món gì, và nghe kỹ cái loa.",
        pin: "Cái loa hết pin rồi, chị đang sạc. Tiền vô thì em coi trong máy tính bảng trên quầy, nhìn cả tên, số tiền lẫn giờ.",
        dong: "Giờ này khách đông, ai cũng vội. Em nhanh tay, nhưng tiền thì đừng vội.",
        first: "Ca đầu chị đứng cạnh em. Chỉ hai khách thôi, không ai hối. Công thức dán trên quầy, em lấy đồ theo đúng thứ tự.",
      },
      teachPay: "Khoan đưa. Hình trong máy khách ai cũng làm giả được. Em đợi loa đọc đúng số tiền đã.",
      claim: ["Mình chuyển khoản rồi nha, hình đây nè.", "Chuyển rồi đó bạn.", "Quét mã rồi nha. Đây, có dấu tích xanh luôn."],
      cashPay: "Mình trả tiền mặt nha.",
      calm: "Bạn đợi mình coi tiền vô chưa nha",
      doubt: "Hình như tiền chưa đủ, bạn coi lại giúp mình",
      calmed: { real: "Ừ, không sao. Mạng chỗ này chậm thiệt, mình đợi được.", fake: "Ờ... đợi thì đợi. Mà lẹ lẹ nha, mình trễ giờ rồi.", lost: "Ủa, mình chuyển rồi mà. Hình ghi người nhận N.V.TÈO đây nè." },
      hurt: { early: "Mình chuyển thiệt mà. Bạn nói vậy mình hơi buồn đó.", paid: "Mình chuyển đủ rồi mà, bạn coi lại đi.", lost: "Mình chuyển thiệt mà, mã trên quầy bạn chứ đâu. Người nhận N.V.TÈO, đúng không?" },
      treated: "Trời, ghê vậy. Cảm ơn quán nha, để mình gọi ngân hàng báo liền.",
      topUp: "Chết, mình bấm thiếu một số 0! Mình chuyển thêm liền, xin lỗi bạn nha.",
      caught: { cash: "Ủa chưa vô hả? Vậy... để mình trả tiền mặt.", leave: "Ờ... chắc mạng lỗi. Thôi mình khỏi lấy nữa." },
      thanks: ["Cảm ơn nha.", "Thơm quá. Mai mình ghé nữa.", "Ngon. Quán này đứng quầy có tâm ghê."],
      thanksHurt: "Ừ, cảm ơn.",
      wrong: "Ủa, mình đâu có gọi ly này.",
      hasty: "Hên cho em, tiền khách này tới sau thật. Nhưng lần tới thì đợi loa đã nhé.",
      stolen: "Khách đi mất rồi mà tiền không vô. Hình chuyển khoản đó là giả. Ly này trừ vào ca của em.",
      stolenShort: "Em coi lại giúp chị, khách này chuyển thiếu một số 0. Phần thiếu trừ vào ca của em.",
      stolenSticker: "Tiền ly này chưa về quán. Khách nhìn hiền mà, lạ thật. Em coi kỹ cái bảng mã trên quầy giúp chị.",
      left: { order: "Khách đợi lâu quá nên đi quán khác rồi.", real: "Khách trả tiền rồi mà đợi lâu quá nên bỏ đi. Chị chạy theo đưa ly giúp em rồi.", lost: "Khách bực mình bỏ đi, còn nói đã chuyển tiền rồi. Em coi lại cái bảng mã trên quầy thử.", fake: "Khách nói mạng lỗi rồi đi luôn. Ly còn đây, quán không mất gì. Em đợi vậy là đúng." },
      sticker: "Có miếng giấy dán đè lên mã của quán. Trên đó ghi N.V.TÈO, không phải CÀ PHÊ VY.",
      noSticker: "Mã của quán, dán phẳng phiu. Trên đó ghi CÀ PHÊ VY.",
      peeled: "Trời, ai dán đè lên vậy? Hèn gì tiền không về. Khách đang đợi thì chị mời ly này, lỗi là của quán. May có em để ý.",
      advice: {
        good: "Em làm chắc tay lắm, không sai chỗ nào.",
        fake: "Có ly đưa đi mà tiền chưa vô. Nhớ giúp chị: hình trong máy khách không phải là tiền, loa kêu mới là tiền.",
        short: "Có ly khách chuyển thiếu một số 0. Loa đọc bao nhiêu, em nghe hết câu rồi hãy đưa.",
        sticker: "Mấy khách trả thật mà tiền không về thì coi lại phía mình trước. Bảng mã trên quầy bị dán đè được đó em.",
        hasty: "Có ly em đưa khi tiền chưa tới. Lần này may, lần sau đợi thêm vài giây là chắc.",
        hurt: "Có khách trả thật mà bị hỏi sớm quá, người ta buồn. Nhờ khách đợi một chút trước, rồi hãy hỏi lại.",
        wrong: "Pha nhầm thì đổ đi làm lại, không sao. Coi công thức trên quầy trước khi lấy đồ cho đỡ phí.",
        slow: "Có khách đợi lâu quá nên đi mất. Khách sốt ruột thì em cứ nói một câu, người ta chờ được.",
      },
    },
  },

  endings: {
    full: ["Lên năm 2, đủ người", "Bạn khóa cửa phòng trọ, điện thoại rung liên tục. Ai cũng hỏi khi nào bạn về."],
    lonely: ["Đủ tiền, thiếu người", "Bạn tự thưởng một bữa ngon. Bàn bốn ghế, bạn ngồi một ghế."],
    warm: ["Rỗng túi, không một mình", "Ví gần như trống. Tối đó cả nhóm góp nhau nấu một nồi lẩu trong phòng bạn."],
    passed: ["Qua được", "Bạn qua được năm nhất. Sít sao, nhưng qua được."],
    broke: ["Chuyến xe về quê", "Hết tiền phòng. Bạn xếp đồ vào đúng cái ba lô ngày đầu, hũ muối mè đã cạn."],
    alone: ["Không còn ai gọi", "9 giờ tối. Bạn nhìn điện thoại một lúc. Nó không reo."],
    // Kết buồn có một cảnh lặng trong phòng trước trang cuối
    quiet: {
      lonely: "9 giờ tối. Ví đầy. Điện thoại nằm trên bàn, không ai gọi. Bạn nghĩ xem nên gọi cho ai trước.",
      alone: "9 giờ tối. Điện thoại nằm trên bàn, không reo. Ngoài hẻm có tiếng ai cười, rồi tiếng đóng cửa.",
      button: "Ngồi thêm một lúc",
    },
    warner: "Bạn còn là người báo tin: từ ba người trở lên đã tránh được một cú lừa vì bạn chịu nói.",
  },

  // Bữa lẩu cuối năm. Mỗi người nói một câu, tùy chuyện đã xảy ra giữa hai người trong ván này.
  gather: {
    title: "Tối cuối năm, bàn trà đá của Linh",
    next: "Rót thêm nước",
    last: "Nâng ly nào",
    // Mẹ, hoặc Khang nếu bạn đã mở cửa, nhắc lại cuộc gọi cuối năm học
    climax: {
      truth: "Bữa đó con chịu nói con đang sợ, mẹ mừng lắm. Sau này cũng vậy nghe con.",
      power: "Con tự tắt máy được là giỏi rồi. Mà có sợ thì cứ gọi mẹ, đừng gồng một mình.",
      lost: "Tiền mất thì mình làm lại. Bữa đó con kể cho mọi người nghe được là mẹ yên tâm rồi.",
      skipped: "Mẹ nghe nói dạo này có người giả công an. Có ai gọi vậy thì con tắt máy rồi gọi mẹ nghen.",
      door: "Bữa đó con mở cửa cho thằng Khang là đúng. Mẹ gửi nó hũ muối mè riêng rồi đó.",
    },
    khang: {
      warned: "Nhờ ông/bà cản mà tui còn tiền mua thịt bò cho nồi lẩu này nè kkk.",
      helped: "Tui kể ai cũng khoe, bạn cùng phòng tui là người giúp tui bữa đó.",
      refused: "Hồi đó tui giận ông/bà hết hai ngày. Ngày thứ ba hết mì nên hết giận kkk.",
      plain: "Tui xin tuyên bố: nồi lẩu này hông phải tui nấu, mọi người yên tâm ăn kkk.",
    },
    vy: {
      warned: "Em báo tin nên cả quán không ai mất đồng nào. Hôm nay nước uống chị lo.",
      helped: "Việc em giúp chị, chị vẫn nhớ. Sang năm lịch làm em chọn trước.",
      refused: "Có lần em từ chối chị. Chị nghĩ lại rồi, em cẩn thận vậy cũng phải.",
      plain: "Năm sau em còn làm thì chị dạy em rang cà phê. Khó đó, nhưng em làm được.",
    },
    quan: {
      warned: "Mình có ba điều muốn nói. Một, cảm ơn bạn đã báo cho lớp. Hai với ba cũng vậy.",
      helped: "Lần bạn tin mình, mình có ghi vào sổ. Trang đầu.",
      refused: "Mình từng buồn bạn một tuần. Rồi mình thấy bạn hỏi kỹ như vậy là đúng.",
      plain: "Mình đã lập danh sách ai ăn mấy viên cá viên. Mời mọi người cứ tự nhiên.",
    },
    linh: {
      warned: "Không có cuộc gọi của mày là tao đi xin lỗi hết cái danh bạ rồi. Nâng ly!",
      helped: "Tao mượn tiền mày mà mày không hỏi câu nào khó nghe. Tao nhớ hoài đó.",
      refused: "Bữa đó tao nói bạn bè vậy đó. Tao rút lại nha. Ăn miếng thịt nè.",
      plain: "Từ lớp 11 tới giờ, vẫn là tao với mày. Mai mốt già cũng vậy nha.",
    },
    di: {
      warned: "Nhờ con dặn mà dì hết bấm link bậy. Dì còn dạy lại mấy bà trong chợ nữa đó 🌹",
      helped: "Lúc dì kẹt nhất là có con. Dì nói với cả chợ, cháu tui đó 🌹",
      refused: "Hồi đó dì có buồn. Mà dì nghĩ, con cẩn thận vậy thì sau này không ai gạt được con 🌹",
      plain: "Dì đem hoa tới góp với nồi lẩu nè. Hoa hồng thiệt nha con, không phải hình đâu 🌹",
    },
    me: {
      warned: "Con gọi báo mẹ hoài, giờ hàng xóm có tin gì lạ cũng qua hỏi mẹ.",
      helped: "Bữa mẹ kẹt, con giúp liền. Mẹ chưa nói cảm ơn. Giờ mẹ nói nè.",
      refused: "Chuyện cũ thôi con. Mẹ không để bụng đâu. Ăn đi, ốm quá.",
      plain: "Ăn nhiều vô con. Mẹ ngồi nhìn tụi con ăn là no rồi.",
    },
  },

  file: {
    trap: {
      muon: "Nhắc tới bạn thân là chuyển tiền.",
      vien: "Nghe hai chữ bệnh viện là không kịp nghĩ.",
      truong: "Thấy dấu đỏ là làm theo.",
      viec: "Thấy 100 nghìn về ví là tin.",
    },
    noTrap: "Chưa dính mồi nào. Khó chịu thật.",
    climax: {
      truth: "Bị dặn im lặng mà vẫn nói thật. Mất mục tiêu.",
      door: "Bạn cùng phòng quên chìa khóa. Mất mục tiêu. Bực thật.",
      power: "Đang nghe thì tắt máy. Mất mục tiêu.",
      lost: "Nghe hai chữ công an là im lặng làm theo.",
      skipped: "Chưa thử được chiêu công an.",
    },
    why: {
      muon: "Bạn đã chuyển tiền vì thương người quen, nên cuộc gọi cuối đem chính người đó ra dọa bạn.",
      vien: "Bạn đã chuyển tiền vì sợ trễ, nên cuộc gọi cuối chỉ cho bạn đúng một buổi tối.",
      truong: "Bạn đã chuyển tiền vì tin giấy tờ có dấu, nên cuộc gọi cuối nhắc tới nhà trường.",
      viec: "Bạn đã chuyển tiền cọc, nên cuộc gọi cuối biến chính khoản đó thành \"tiền bẩn\".",
      none: "Bạn không sập bẫy nào, nên hắn hết mồi để nhắc và phải lấy uy quyền ra dọa.",
    },
    last: "Trong game, xác minh tốn một buổi làm. Ngoài đời, gọi lại chỉ tốn 1 phút.",
  },
};

if (typeof module !== "undefined") module.exports = CONTENT;
