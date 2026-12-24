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
    "Sắp hết năm rồi con. Về mẹ nấu cho ăn.",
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
    // Câu mở đầu đổi theo chiêu người chơi vừa sập
    openings: {
      muon: "Người mượn tiền em cũng đang bị điều tra. Muốn giúp bạn thì em hợp tác.",
      vien: "Khoản viện phí em chuyển đã vào tài khoản của đường dây. Em chỉ còn tối nay để giải trình.",
      truong: "Khoản lệ phí em nộp vào tài khoản cá nhân đang bị phong tỏa. Nhà trường đã cung cấp tên em.",
      viec: "Khoản em chuyển cho chỗ làm thêm là tiền bẩn.",
      none: "Hồ sơ số 2047. Em là sinh viên năm nhất Đại học Ven Sông, đúng không?",
    },
    trialMoney: "Em còn nhận 100 nghìn từ nhóm đó. Đây là bằng chứng.",
    secret: "Đây là vụ án mật. Kể cho ai là người đó cũng bị liên đới.",
    isolate: "Em thuê phòng ở một mình, giữ máy liên tục. Không được tắt.",
    demand: "Chuyển toàn bộ tiền vào tài khoản tạm giữ để chứng minh em trong sạch.",
    order: "Nói là em ổn.",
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
      power: ["Bạn tự tắt máy", "Bạn nhớ ra cái nút từ ngày đầu tiên. Máy tắt, và bạn giữ được toàn bộ tiền."],
      lost: ["Tiền đã đi hết", "Số máy kia không liên lạc được nữa. Muốn có người giúp tiền phòng, bạn sẽ phải kể lại chuyện này. Người thương bạn sẽ không trách bạn."],
      skipped: ["Bạn đã bỏ qua đoạn này", "Bạn không mất tiền. Trong đoạn đó, một người giả danh công an gọi điện và ép bạn chuyển tiền."],
    },
    lesson: "Ai tự xưng công an mà gọi điện đòi chuyển tiền, cài phần mềm hay bắt thuê phòng ở một mình thì đó là dấu hiệu lừa đảo. Cúp máy, rồi kể cho một người bạn tin.",
  },

  // Chuyện trong xóm: nói chơi, đồ vật để xem, ca làm ở quán
  xom: {
    names: { bac: "Bác chủ trọ", school: "Phòng đào tạo", khach: "Khách", khach2: "Khách", me: "Mẹ" },
    chat: {
      khang: ["Ê, nồi cơm mới nè. Lần này tui canh lửa đàng hoàng kkk.", "Tui mới thấy quảng cáo việc nhẹ lương cao. Nghe đã ghê.", "Quạt kêu cót két vậy mà tui ngủ ngon lắm nha.", "Tiền điện tui dán trên tủ lạnh rồi đó."],
      vy: ["Khách chuyển khoản thì đợi tiếng ting ting rồi hãy đưa ly.", "Hôm nay em ăn gì chưa? Có bánh mì trên kệ.", "Chuyện tiền bạc chị luôn nói trong nhóm. Em nhớ vậy là được."],
      quan: ["Khoản thu nào của trường cũng có trên cổng thông tin. Bạn tra giúp mình nhé.", "Mình đang chờ bảo vệ mở cổng. Bạn tới sớm vậy.", "Bảng thông báo mới dán lịch thi. Bạn xem thử nhé."],
      linh: ["Ngồi đi mày, trà đá ba nghìn một ly.", "Bữa giờ nhiều đứa mất tài khoản lắm. Mày đặt mật khẩu cho kỹ vô.", "Nhớ bánh tráng năm lớp 11 ghê."],
      bac: ["Ở trọ thì nhớ khóa cửa nghen con. Xóm này hiền, mà người lạ thì nhiều.", "Bác đóng tiền điện ngoài bưu điện cho chắc. Ai gọi đòi là bác cúp máy.", "Con Mực nó hiền lắm. Xoa đầu nó đi.", "Bữa trước có người xưng công an gọi bác. Bác nói: có gì ra phường gặp."],
      school: ["Em cần hỏi gì? Khoản thu nào của trường cũng có tên trên cổng thông tin."],
    },
    look: {
      tuLanh: ["Tủ lạnh", "Hóa đơn tiền điện Khang dán lên: 120 nghìn một người, có chữ ký bác chủ trọ."],
      muoiMe: ["Hũ muối mè", "Mẹ nhét vào ba lô hôm bạn lên trường. Trên nắp dán miếng băng keo ghi: an voi com nong."],
      lich: ["Lịch treo tường", "Có người khoanh đỏ mỗi tối: 9 giờ, gọi về nhà."],
      bang: ["Bảng thông báo", "Nhà trường không thu tiền qua tài khoản cá nhân, ngoài các khoản lớp trưởng gom có danh sách."],
      cho: ["Mực", "Mực vẫy đuôi lia lịa. Nó không hỏi mượn tiền ai bao giờ."],
    },
    absent: "Hôm nay không thấy ngoài hẻm.",
    shift: {
      invite: "Quán đang đông. Em đứng quầy giúp chị một ca nhé?",
      firstTime: "Khách gọi món nào thì bấm đúng nguyên liệu, rồi đưa ly. Ai chuyển khoản thì đợi loa kêu ting ting. Ảnh chụp màn hình không tính là tiền.",
      wrong: "Khách nhìn ly: \"Ủa, mình đâu có gọi món này.\" Làm lại ly khác nhé.",
      claim: ["Mình chuyển khoản rồi nha, hình đây nè.", "Chuyển rồi đó, đưa ly giùm mình, mình trễ giờ rồi.", "Quét mã rồi nha bạn. Thấy không, có dấu tích xanh luôn."],
      paid: "Loa trên quầy: ting ting, đã nhận tiền.",
      fakeCaught: ["Ủa chưa vô hả? Vậy để mình trả tiền mặt.", "Ờ... chắc mạng lỗi. Thôi mình khỏi lấy nữa."],
      thanks: ["Cảm ơn nha.", "Thơm quá. Mai mình ghé nữa."],
      stolen: "Khách đi mất rồi mà loa không kêu. Hình chuyển khoản đó là giả. Ly này chị trừ vào ca của em, lần sau cứ đợi tiếng ting ting.",
      done: "Hết ca rồi. Em làm tốt lắm.",
    },
  },

  endings: {
    full: ["Lên năm 2, đủ người", "Bạn khóa cửa phòng trọ, điện thoại rung liên tục. Ai cũng hỏi khi nào bạn về."],
    lonely: ["Đủ tiền, thiếu người", "Bạn tự thưởng một bữa ngon. Bàn bốn ghế, bạn ngồi một ghế."],
    warm: ["Rỗng túi, không một mình", "Ví gần như trống. Tối đó cả nhóm góp nhau nấu một nồi lẩu trong phòng bạn."],
    passed: ["Qua được", "Bạn qua được năm nhất. Sít sao, nhưng qua được."],
    broke: ["Chuyến xe về quê", "Hết tiền phòng. Bạn xếp đồ vào đúng cái ba lô ngày đầu, hũ muối mè đã cạn."],
    alone: ["Không còn ai gọi", "9 giờ tối. Bạn nhìn điện thoại một lúc. Nó không reo."],
    warner: "Bạn còn là người báo tin: từ ba người trở lên đã tránh được một cú lừa vì bạn chịu nói.",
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
