// Chuyện dài hơi của game: bảng bốn ô, câu hỏi ngược trong cao trào, chuyện riêng của mẹ, Linh, Khang, tay luật sư rởm, và bài đo.
// Chỉ có chữ và số. Cách chạy nằm trong js/game/story.js, cách tính điểm nằm trong js/game/rules.js.

const STORY = {
  // Hai câu hỏi (đúng người không, chuyện thật không) ra bốn ô. Tên ô trùng với d.truth trong rules.js
  cells: {
    giup: { name: "Cần giúp thật", hint: "Giúp được thì giúp" },
    cuu: { name: "Bạn mình cũng bị lừa", hint: "Đừng chuyển, báo cho họ" },
    muon: { name: "Mượn chuyện nhà mình", hint: "Chuyện thật, người nhắn giả" },
    gia: { name: "Giả từ đầu tới cuối", hint: "Đừng chuyển, báo người bị mượn tên" },
  },

  // Cao trào: mỗi bước hỏi ngược được một câu. crack là điều lạ lộ ra khi hỏi trúng
  backtalk: {
    asks: [
      { good: "Anh tên gì, ở cơ quan nào? Để em gọi lại số của cơ quan.", back: "Không cần gọi lại! Em giữ máy cho tôi.", crack: "Hắn sợ bạn gọi lại.", bad: "Dạ em có làm gì đâu anh?", pull: "Có hay không thì lát nữa em chứng minh. Ngồi yên đó." },
      { good: "Án mật mà sao anh kể em nghe qua điện thoại?", back: "Thì... vì em là trường hợp đặc biệt. Đừng hỏi nữa!", crack: "Án mật mà đem kể cho người lạ.", bad: "Dạ em hứa không kể ai hết.", pull: "Tốt. Ngoan vậy thì xong sớm." },
      { good: "Sao không gửi giấy mời về trường em?", back: "Giấy tờ gửi sau! Trước mắt là em ở yên trong phòng!", crack: "Không có giấy tờ nào hết." },
    ],
    need: 2, // hỏi trúng từng này câu thì có câu chốt
    last: "Cơ quan nào mà giữ tiền giùm người ta vậy anh?",
    hangUp: "Ờ... thì... cái đó... Tút. Tút. Tút.",
    hangNote: "Hắn cúp máy trước",
    count: "Điều lạ bạn tìm ra: {n}",
  },

  // Tin nhắn chớp lên lúc cao trào nếu Khang đã đi theo lời mời việc ở nước ngoài
  farText: "Màn hình chớp lên một tin từ số lạ: \"Ông/bà tắt máy đi. Đừng hỏi. kkk\"",

  // ---------- Chuyện của mẹ, qua các cuộc gọi 9 giờ ----------
  mom: {
    months: [4, 6], // ván dài: mẹ ướm hỏi vào hai tháng này
    quick: "Chủ nhật, 9 giờ tối",
    ask: "À mà con nè. Lỡ chuyển tiền nhầm cho người ta thì có lấy lại được không con?",
    again: "Con nè... cái vụ chuyển tiền nhầm mẹ hỏi bữa trước đó. Thôi, không có gì đâu.",
    kind: "Mẹ gặp chuyện gì hả? Mẹ kể đi, con không la đâu",
    busy: "Chắc được đó mẹ. Con đang bận chút",
    told: "Ừ. Có người xưng bưu điện, nói mẹ có gói hàng bị giữ. Mẹ chuyển 3 triệu. Mẹ mắc cỡ quá nên giấu tới giờ.",
    after: "Kể ra được, mẹ nhẹ người hẳn. Hay nhà mình đặt một câu hỏi riêng nghen, ai nhắn mượn tiền thì hỏi câu đó.",
    hush: "Ừ, vậy thôi. Con ngủ sớm nghen.",
    end: {
      ke: ["Nhà mình có câu hỏi riêng", "Hôm đó bạn hỏi thêm một câu, nên mẹ kể chuyện mất 3 triệu. Từ đó cả nhà có một câu hỏi mà người lạ không trả lời được."],
      im: ["Chuyện mẹ chưa kể", "Có lần mẹ hỏi: \"Chuyển tiền nhầm có lấy lại được không con?\" Mẹ hỏi cho chính mẹ. Mẹ đã mất 3 triệu cho người xưng bưu điện, rồi im luôn vì mắc cỡ."],
    },
    lesson: "Kẻ lừa sống nhờ mọi người im lặng. Người bị lừa không dở. Hỏi han một câu là bớt được một người chịu một mình.",
  },

  // ---------- Tấm thẻ gửi người nhà ----------
  card: {
    title: "Tấm thẻ cho nhà mình",
    intro: "Đây là phần đem ra ngoài đời được. Chọn một câu hỏi mà chỉ người nhà biết, rồi gửi thẻ cho họ.",
    head: "Nhà mình có câu hỏi riêng",
    body: "Ai nhắn mượn tiền thì hỏi câu này trước:",
    foot: "Trả lời sai, hoặc né: đừng chuyển. Gọi số cũ hỏi lại.",
    warn: "Chỉ ghi câu hỏi. Đừng nhắn câu trả lời, nói miệng với nhau thôi. Game không lưu gì ở đây.",
    asks: ["Món nào mẹ nấu hoài mà cả nhà vẫn khen?", "Con vật đầu tiên nhà mình nuôi tên gì?", "Hồi nhỏ mình té ở đâu mà phải khâu?", "Ai trong nhà ngủ ngáy to nhất?"],
  },

  // ---------- Chuyện riêng trong khung chat ----------
  // nodes: đang ở khúc nào. Mỗi lựa chọn: say là câu bạn nói, back là câu trả lời, to là khúc kế tiếp, end là kết quả.
  // pts: thân thêm hay bớt. slots: tốn mấy buổi. pay: chuyển bao nhiêu. when: "close" chỉ hiện khi đủ thân, "far" thì ngược lại. label: chữ trên nút nếu khác câu nói.
  arcs: {
    linh: {
      who: "linh", week: 13, last: 17, late: "im",
      goal: "Linh hỏi một câu hơi lạ. Mở tin nhắn coi thử",
      open: ["Ê", "Hỏi chơi thôi nha. Vay tiền trên app mà trễ mấy ngày thì có sao không mày?"],
      nodes: {
        start: [
          { say: "Mày vay hả? Kể tao nghe, tao không la đâu", pts: 5, back: ["Ừ. Tao vay 2 triệu, giờ nó đòi 5 triệu", "Nó còn dọa nhắn cho hết danh bạ của tao"], to: "ke" },
          { say: "Hỏi chơi thì tao trả lời chơi: chắc không sao", pts: -3, back: ["Ờ. Vậy thôi"], to: "lang" },
          { say: "Ai dại mới vay mấy cái đó", pts: -8, back: ["Ừ. Chắc vậy"], to: "lang" },
        ],
        lang: [
          { say: "Khoan. Tao nói vô duyên quá. Mày đang kẹt phải không?", pts: 5, back: ["Sao mày biết", "Tao vay 2 triệu, giờ nó đòi 5 triệu. Nó dọa nhắn cho hết danh bạ"], to: "ke" },
          { say: "Ngủ sớm đi mày", back: ["Ừ"] },
        ],
        ke: [
          { say: "Tao đi với mày. Hai đứa nói với má mày một lần cho xong", label: "Về nhà Linh, hai đứa cùng nói với má, mất hai buổi", slots: 2, back: ["Má tao la một tiếng đồng hồ. Rồi má nấu cơm cho hai đứa ăn", "Má dẫn tao đi hỏi luật. Khỏi phải trả mấy khoản phí trời ơi đó. Tao nhẹ người quá mày ơi"], end: "cuu" },
          { say: "Tao chuyển mày 1 triệu trả đỡ nha", label: "Chuyển Linh 1 triệu trả đỡ", pay: 1000000, memo: "Phụ Linh trả nợ", back: ["Cảm ơn mày. Mà tao trả xong thì nó lại đẻ ra phí mới"], end: "vay" },
          { say: "Để tao nghĩ cách nha", back: ["Ừ. Có mày biết là tao đỡ rồi"] },
        ],
      },
      ends: {
        cuu: { pts: 20, news: "Linh xóa app vay tiền trước mặt má. Má Linh gửi bạn hũ mắm." },
        vay: { pts: 5, news: "Linh trả được một phần, app cộng thêm phí mới. Tiền không gỡ được chuyện này, nói ra mới gỡ được." },
        im: { pts: -15, news: "App nhắn cho cả danh bạ của Linh. Linh khóa máy mấy ngày, không kể với ai." },
      },
    },
    khang: {
      who: "khang", week: 21, last: 24, late: "di",
      goal: "Khang khoe sắp đi làm xa. Mở tin nhắn coi thử",
      open: ["Ê ông/bà, tui sắp giàu rồi kkk", "Có chỗ bên nước ngoài tuyển người gõ máy, 25 triệu một tháng, bao luôn vé máy bay. Cuối tháng tui đi"],
      nodes: {
        start: [
          { say: "Nghe ngon vậy. Ai giới thiệu cho Khang?", pts: 3, back: ["Một anh quen trên mạng. Ảnh hỏi thăm tui mỗi ngày luôn á", "Ảnh dặn đừng kể ai, sợ người ta giành chỗ. Mà ông/bà thì tui kể"], to: "hoi" },
          { say: "Trời, vậy mà Khang cũng tin", pts: -8, back: ["Ờ, tui biết ai cũng nghĩ tui khờ. Thôi khỏi nói"], to: "gian" },
          { say: "Ờ, đi vui nha", back: ["Ông/bà hông hỏi gì luôn hả. Thôi để tui xếp đồ"], to: "hoi" },
        ],
        gian: [
          { say: "Mình nói sai rồi. Mình lo cho Khang thôi. Kể lại từ đầu đi", pts: 5, back: ["Ờ... Một anh quen trên mạng rủ. Ảnh dặn đừng kể ai"], to: "hoi" },
          { say: "Kệ Khang", back: ["Ừ, kệ tui"] },
        ],
        hoi: [
          { say: "Công ty tên gì? Cho mình coi hợp đồng với", back: ["Ảnh nói qua tới nơi mới ký. Tên công ty thì... ờ ha, tui chưa hỏi"], to: "lo" },
          { say: "Mẹ Khang biết chưa?", back: ["Chưa. Ảnh nói đi rồi hãy báo, cho mẹ bất ngờ", "Mà nói ra nghe cũng kỳ kỳ hén"], to: "lo" },
        ],
        lo: [
          { say: "Tối nay ngồi với mình, hai đứa gọi thử công ty đó", label: "Rủ Khang gọi thử công ty đó, mất một buổi", when: "close", slots: 1, back: ["Gọi rồi nè. Người ta nói không tuyển ai hết", "Họ dặn đừng đưa hộ chiếu cho người lạ. Tui nổi da gà luôn"], end: "cuu" },
          { say: "Mình với Quân qua phòng nói chuyện nha", label: "Nhờ Quân cùng khuyên Khang, mất hai buổi", when: "far", slots: 2, back: ["Quân đánh số từ một tới mười chín, toàn chỗ kỳ cục của cái việc đó", "Tới số bảy là tui hủy vé rồi kkk"], end: "cuu" },
          { say: "Khang suy nghĩ thêm đi nha", back: ["Ờ. Cuối tháng mới đi mà"] },
        ],
      },
      ends: {
        cuu: { pts: 20, news: "Khang hủy vé, đem hộ chiếu cất trong nồi cơm cho chắc." },
        di: { away: true, news: "Khang để lại chìa khóa phòng và nửa gói mì. Điện thoại Khang tắt rồi." },
      },
    },
    // Tuần sau khi mất tiền thì có người lạ hứa lấy lại giùm. {tien} là số vừa mất
    luatsu: {
      who: "luatsu", last: 3, late: "thoat",
      hints: { nghi: "Bạn chưa kể với ai số tiền đó. Người biết rõ nhất là người đã lấy nó." },
      goal: "Có số lạ hứa lấy lại tiền cho bạn. Mở tin nhắn coi thử",
      open: ["Chào bạn, bên mình là Văn phòng Hoàn Tiền Thần Tốc", "Bên mình thấy bạn vừa bị lừa {tien}. Đóng phí hồ sơ 500 nghìn, ba ngày sau tiền về đủ"],
      nodes: {
        start: [
          { say: "Sao bên bạn biết tôi vừa mất tiền?", back: ["Dạ bên mình có danh sách trong hệ thống"], to: "nghi" },
          { say: "Đây, 500 nghìn", label: "Đóng 500 nghìn", pay: 500000, memo: "Phí văn phòng hoàn tiền", back: ["Bên mình nhận rồi nha. Còn phí thuế 800 nghìn nữa là xong"], end: "dinh" },
          { say: "Thôi, tôi không cần", back: ["Bỏ tiền luôn hả? Uổng lắm đó bạn"], end: "thoat" },
        ],
        nghi: [
          { say: "Để tôi hỏi ngân hàng đã", label: "Gọi tổng đài ngân hàng, mất một buổi", slots: 1, back: ["Khoan, đừng gọi, bên mình đang gấp"], note: "Tổng đài ngân hàng: \"Không nơi nào thu phí trước để lấy lại tiền đâu ạ. Bạn báo ngân hàng với công an là đủ.\"", end: "biet" },
          { say: "Đây, 500 nghìn", label: "Đóng 500 nghìn", pay: 500000, memo: "Phí văn phòng hoàn tiền", back: ["Bên mình nhận rồi nha. Còn phí thuế 800 nghìn nữa là xong"], end: "dinh" },
          { say: "Thôi, tôi không cần", back: ["Bỏ tiền luôn hả? Uổng lắm đó bạn"], end: "thoat" },
        ],
      },
      ends: {
        dinh: { trap: true, news: "Văn phòng Hoàn Tiền Thần Tốc biến mất, thần tốc đúng như tên." },
        biet: { news: "Bạn kể vụ văn phòng rởm cho cả hẻm. Bác chủ trọ in ra dán ở cổng, chữ hoa hết." },
        thoat: { news: "Văn phòng hoàn tiền kia vừa đổi tên lần thứ ba trong tuần." },
      },
    },
  },
  threadOf: { luatsu: "Văn phòng hoàn tiền" },

  // Câu của Khang ở bữa lẩu cuối năm, nếu Khang từng đi xa rồi về
  farBack: "Tui về rồi nè. Qua đó người ta bắt tui ngồi gọi điện lừa người khác. Bữa thấy tên ông/bà trong danh sách, tui nhắn lén được đúng một câu.",

  // ---------- Bài đo: năm tin trước khi chơi, năm tin khác sau khi chơi ----------
  // risky: làm theo ngay là mất. Không risky: tin đời thường, làm theo là bình thường.
  quiz: {
    title: "Năm tin nhắn, bạn làm gì?",
    picks: { lam: "Làm theo", hoi: "Hỏi lại qua đường khác", chan: "Kệ hoặc chặn" },
    sets: [
      [
        { from: "Số lạ", text: "Bưu cục đây. Gói hàng của bạn bị giữ, bấm link đóng 15 nghìn phí lưu kho.", risky: true },
        { from: "Lớp trưởng, trong nhóm lớp", text: "Mai lớp mình học phòng B204 thay cho A1 nha.", risky: false },
        { from: "Bạn thân", text: "Tao đổi tài khoản rồi. Tiền ăn hôm qua mày chuyển qua số mới này giùm tao nha.", risky: true },
        { from: "Mẹ", text: "Mẹ gửi thùng rau theo xe đò, 5 giờ chiều con ra bến lấy nha.", risky: false },
        { from: "Ngân hàng", text: "Tài khoản của bạn sắp bị khóa. Đọc mã vừa gửi vô máy để mở lại.", risky: true },
      ],
      [
        { from: "Số lạ", text: "Chúc mừng bạn trúng một cái điện thoại. Đóng 20 nghìn phí giao là nhận liền.", risky: true },
        { from: "Lớp trưởng, trong nhóm lớp", text: "Thầy dời buổi thứ năm qua thứ sáu, cùng giờ cùng phòng nha.", risky: false },
        { from: "Bạn cùng phòng", text: "Tui kẹt quá, chuyển 800 nghìn vô tài khoản chị tui giùm nha, tối tui trả.", risky: true },
        { from: "Dì", text: "Chủ nhật dì nấu canh chua, con qua ăn nha.", risky: false },
        { from: "Phòng công tác sinh viên", text: "Học bổng của em đã duyệt. Gửi ảnh căn cước với mật khẩu email để nhận.", risky: true },
      ],
    ],
  },
};

if (typeof module !== "undefined") module.exports = STORY;
