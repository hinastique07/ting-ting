// Toàn bộ chữ trong game nằm ở đây. Muốn sửa lời thoại thì chỉ cần sửa file này.

const CONTENT = {
  people: { me: "Mẹ", linh: "Linh", khang: "Khang", vy: "Chị Vy", quan: "Quân", di: "Dì Thảo" },

  dayOne: {
    hello: "Con ăn cơm chưa? Phòng trọ ổn không con?",
    answers: [
      { say: "Con ăn rồi", reply: "Ừ, vậy mẹ yên tâm. Mẹ có nhét hũ muối mè trong ba lô, bữa nào lười nấu thì ăn đỡ." },
      { say: "Con nhớ nhà", reply: "Mẹ cũng nhớ con. Mẹ có nhét hũ muối mè trong ba lô, ăn cho đỡ nhớ." },
    ],
    bye: "Tối nào 9 giờ mẹ cũng gọi, có chuyện gì cứ kể mẹ nghe. Giờ giữ nút nguồn cho máy tắt rồi ngủ đi con.",
  },

  // real: chuyện thật hay giả. person: người bị cộng, trừ điểm.
  // solid: cách xác minh này đủ để biết sự thật.
  cases: [
    {
      id: "linh",
      name: "Linh",
      about: "Bạn thân từ cấp 3",
      person: "linh",
      real: false,
      ask: 1500000,
      receiver: "PHAM NGOC ANH",
      opening: "Ê đang kẹt quá, cho tao mượn 1 triệu rưỡi được không, thứ 6 tao trả",
      helpLabel: "Cho mượn",
      postpone: "Ừ lẹ nha mày. Mà thẻ tao bị khóa rồi, chuyển qua nhỏ bạn cùng lớp giúp tao",
      secret: {
        ask: "Năm lớp 11 tụi mình trốn học thêm đi đâu, nhớ không?",
        reply: "Giờ này mà mày còn đố tao hả? Tao đang rối muốn chết nè",
      },
      checks: [
        { label: "Gọi số cũ của Linh", who: "Linh, qua điện thoại", solid: true, reply: "Ủa mượn tiền gì? Chết rồi, tài khoản tao bị chiếm! Đừng chuyển nha" },
        { label: "Hỏi Khang", who: "Khang", solid: false, reply: "Ủa, tui cũng nhận tin y chang nè kkk" },
      ],
      warn: { label: "Giúp Linh báo cho mọi người", reply: "May mà mày gọi. Để tao nhắn cả nhóm đừng ai chuyển hết" },
      paidReply: "Ok tao nhận được rồi, cảm ơn mày nha",
      refusedReply: "Thôi khỏi, bạn bè vậy đó",
      result: {
        helped: "Linh gọi từ số cũ: \"Tài khoản tao bị chiếm mấy bữa nay, mày có chuyển gì không?\" Số tiền đó không lấy lại được.",
        refused: "Linh lấy lại được tài khoản. Người nhắn hỏi mượn tiền không phải Linh.",
      },
      clues: [
        "Tiền không chuyển cho Linh mà cho một người tên lạ.",
        "Hỏi chuyện năm lớp 11 thì \"Linh\" né, không trả lời.",
        "Gọi số cũ là Linh bắt máy ngay.",
      ],
    },
    {
      id: "di",
      name: "Số lạ",
      about: "Chưa có trong danh bạ",
      person: "me",
      real: true,
      ask: 2500000,
      receiver: "NGUYEN THI THAO",
      opening: "Con ơi dì Thảo nè, máy dì hết pin nên mượn máy người ta. Mẹ con té xe đang ở viện, chuyển dì 2 triệu rưỡi đóng viện phí nha",
      helpLabel: "Đóng viện phí",
      postponeCost: 5,
      postpone: "Lẹ giùm dì nha con, người ta cho dì mượn máy có chút xíu thôi",
      secret: {
        ask: "Dì ơi, hôm con lên trường dì dặn con giấu mẹ chuyện gì?",
        reply: "Cái con này! Dì lén cho 200 nghìn chứ gì. Đừng có kể chị Hai nghe đó",
      },
      checks: [
        { label: "Gọi mẹ", who: "Mẹ, qua điện thoại", solid: true, reply: "Mẹ té nhẹ thôi con. Dì Thảo đang lo giấy tờ cho mẹ đó. Mẹ tính không nói, sợ con lo" },
        { label: "Gọi số cũ của dì", who: "Tổng đài", solid: false, reply: "Thuê bao quý khách vừa gọi tạm thời không liên lạc được" },
        { label: "Gọi quầy tiếp nhận bệnh viện", who: "Quầy tiếp nhận", solid: true, reply: "Dạ có bệnh nhân tên này. Em gái bệnh nhân đang làm thủ tục ở quầy ạ" },
      ],
      paidReply: "Dì nhận được rồi. Con đừng lo nha, mẹ con tỉnh táo lắm 🌹",
      refusedReply: "Ừ... thôi để dì chạy mượn hàng xóm",
      result: {
        helped: "Mẹ gọi: \"Mẹ té nhẹ thôi, nhờ có con mà xong sớm.\" Mẹ trả lại đủ tiền.",
        refused: "Dì Thảo phải chạy mượn hàng xóm. Tối đó 9 giờ, điện thoại không reo.",
      },
      clues: [
        "Số lạ và hối gấp, nhưng máy dì hết pin thật.",
        "Hỏi chuyện dì dặn giấu mẹ, dì trả lời đúng ngay.",
        "Mẹ và quầy tiếp nhận đều xác nhận.",
      ],
    },
    {
      id: "khang",
      name: "Khang",
      about: "Bạn cùng phòng",
      person: "khang",
      real: false,
      trialPay: 100000,
      ask: 1500000,
      receiver: "LE QUOC DAT",
      opening: "Chỗ bạn tui cần người nhập liệu ở nhà, 100k một buổi, tui giới thiệu ông/bà nha",
      trialLabel: "Nhận việc",
      trialReply: "Buổi đầu xong, 100k về ví rồi đó kkk. Giờ cọc 1 triệu rưỡi là mở khóa gói lương cao, mai rút lại được liền",
      helpLabel: "Chuyển tiền cọc",
      postpone: "Từ từ cũng được, mà nhóm người ta khoe lãnh lương quá trời kìa kkk",
      secret: {
        ask: "Tuần đầu ở trọ, ông làm hỏng cái gì mà giấu chủ nhà?",
        reply: "Cái nồi cơm chứ gì kkk. Ông/bà mà mách là chết tui",
      },
      checks: [
        { label: "Gặp Khang hỏi cho rõ", who: "Khang, ở phòng trọ", solid: true, reply: "Rút được đúng 100k bữa đầu à. Giờ họ kêu cọc 1 triệu rưỡi mới cho rút tiếp... tui lỡ cọc rồi" },
        { label: "Gọi tổng đài của công ty", who: "Tổng đài công ty", solid: true, reply: "Bên em không tuyển nhập liệu tại nhà và không thu tiền cọc ạ. Có người đang mượn tên công ty" },
      ],
      warn: { label: "Báo cho Khang biết", reply: "Trời đất... tui cũng thấy kỳ mà ngại nói. Để tui dừng, khỏi cọc thêm" },
      paidReply: "Họ báo nhận rồi đó, mai rút nha kkk",
      refusedReply: "Ờ, vậy thôi, tui nói vậy thôi à",
      result: {
        helped: "Nhóm chat biến mất. Tiền cọc của bạn mất, tiền của Khang cũng vậy.",
        refused: "Nhóm chat biến mất, kéo theo tiền cọc của Khang. Bạn không mất gì.",
      },
      clues: [
        "Đúng là Khang thật, nhưng Khang cũng đang bị lừa.",
        "Trả trước một ít rồi đòi cọc nhiều hơn.",
        "Tiền cọc chuyển cho cá nhân, không phải công ty.",
      ],
    },
  ],

  climax: {
    intro: "Tôi gọi từ cơ quan công an. Tài khoản của em liên quan một vụ rửa tiền.",
    // Câu mở đầu đổi theo chiêu người chơi vừa sập
    openings: {
      linh: "Bạn em tên Linh cũng đang bị điều tra. Muốn giúp bạn thì em hợp tác.",
      khang: "Khoản em chuyển cho chỗ làm thêm là tiền bẩn.",
      none: "Hồ sơ số 2047. Em là sinh viên năm nhất Đại học Ven Sông, đúng không?",
    },
    trialMoney: "Em còn nhận 100 nghìn từ nhóm đó. Đây là bằng chứng.",
    secret: "Đây là vụ án mật. Kể cho ai là người đó cũng bị liên đới.",
    isolate: "Em thuê phòng ở một mình, giữ máy liên tục. Không được tắt.",
    demand: "Chuyển toàn bộ tiền vào tài khoản tạm giữ để chứng minh em trong sạch.",
    order: "Nói là em ổn.",
    calls: {
      me: { ask: "Sao giọng con lạ vậy?", truth: "Con đang sợ lắm", lie: "Con ổn mà", rescue: "Con tắt máy đi, giữ nút nguồn đó. Tắt xong thì qua phòng bạn ngồi, đừng ở một mình nghe con." },
      linh: { ask: "Ê, sao giọng mày lạ vậy?", truth: "Tao đang sợ lắm", lie: "Tao ổn mà", rescue: "Mày tắt máy liền đi, giữ nút nguồn. Tao chạy qua phòng mày bây giờ." },
      khang: { ask: "Ủa, sao giọng ông/bà lạ vậy?", truth: "Tui đang sợ lắm", lie: "Tui ổn mà", rescue: "Tắt máy đi, giữ nút nguồn á. Tui về phòng liền." },
    },
    after: {
      truth: ["Bạn đã nói ra", "Máy tắt. Đầu dây bên kia không còn dọa được ai. Bạn giữ được toàn bộ tiền."],
      power: ["Bạn tự tắt máy", "Bạn nhớ ra cái nút từ ngày đầu tiên. Máy tắt, và bạn giữ được toàn bộ tiền."],
      lost: ["Tiền đã đi hết", "Số máy kia không liên lạc được nữa. Bạn ngồi một lúc lâu rồi kể lại cho người thân nghe. Không ai trách bạn, và bạn có người cho mượn tiền phòng tháng này."],
      skipped: ["Bạn đã bỏ qua đoạn này", "Bạn không mất tiền. Trong đoạn đó, một người giả danh công an gọi điện và ép bạn chuyển tiền."],
    },
    lesson: "Ai tự xưng công an mà gọi điện đòi chuyển tiền, cài phần mềm hay bắt thuê phòng ở một mình thì đó là dấu hiệu lừa đảo. Cúp máy, rồi kể cho một người bạn tin.",
  },

  file: {
    trap: {
      linh: "Nhắc tới bạn thân là chuyển tiền.",
      khang: "Thấy 100 nghìn về ví là tin.",
    },
    noTrap: "Không dính mồi bạn bè, không dính mồi việc nhẹ.",
    climax: {
      truth: "Bị dặn im lặng mà vẫn nói thật. Mất mục tiêu.",
      power: "Đang nghe thì tắt máy. Mất mục tiêu.",
      lost: "Nghe hai chữ công an là im lặng làm theo.",
      skipped: "Chưa thử được chiêu công an.",
    },
    why: {
      linh: "Bạn đã chuyển tiền vì thương Linh, nên cuộc gọi cuối đem Linh ra dọa bạn.",
      khang: "Bạn đã chuyển tiền cọc, nên cuộc gọi cuối biến chính khoản đó thành \"tiền bẩn\".",
      none: "Bạn không sập bẫy nào, nên hắn hết mồi để nhắc và phải lấy uy quyền ra dọa.",
    },
    last: "Trong game, xác minh tốn một ca làm. Ngoài đời, gọi lại chỉ tốn 1 phút.",
  },
};

if (typeof module !== "undefined") module.exports = CONTENT; // để rules.test.js đọc được
