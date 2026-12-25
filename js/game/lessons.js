// Đi học: mỗi tuần ba buổi. Vô lớp nghe thầy hỏi một câu, trả lời xong thì tua tới lúc tan học.
// Luật (vắng mấy buổi thì học lại, mấy điểm cộng thì có học bổng) nằm trong rules.js. File này lo câu hỏi và những gì hiện ra.

const Lessons = (() => {
  // Bài nào: tên môn, chữ trên bảng, câu hỏi, các câu trả lời (câu đầu là câu đúng, lúc hỏi mới xáo), thầy nói gì khi đúng và khi sai
  const LESSONS = [
    ["Xác suất thống kê", ["Tung đồng xu 5 lần", "Cả 5 lần đều ngửa"], "Đồng xu này không bị làm giả. Lần thứ sáu, khả năng ra ngửa là bao nhiêu?",
      ["Vẫn một nửa", "Gần như chắc chắn ngửa", "Phải tới lượt sấp chứ thầy"], "Đúng. Đồng xu không có trí nhớ. Người thì có, nên người mới hay thua.", "Vẫn một nửa em ơi. Đồng xu đâu có nhớ mấy lần trước."],
    ["Tin học đại cương", ["Mật khẩu nào khó đoán nhất?", "Dài thắng ngắn"], "Ba mật khẩu này, cái nào khó dò ra nhất?",
      ["meo-cam-an-bay-trai-xoai", "Abc@123", "Ngày sinh của em, viết ngược"], "Đúng. Càng dài càng khó dò, mà con mèo cam thì dễ nhớ.", "Cái dài nhất mới khó. Mấy cái kia máy thử vài giây là ra."],
    ["Kinh tế vi mô", ["Lãi 2% một ngày", "Vay 1 triệu, 30 ngày"], "App cho vay ghi nhỏ xíu: lãi 2% một ngày. Vay một triệu thì sau 30 ngày trả bao nhiêu tiền lãi?",
      ["600 nghìn", "20 nghìn", "60 nghìn"], "Đúng. Mà đó là chưa tính lãi đẻ ra lãi. Con số nhỏ, thời gian ngắn, cộng lại thì to.", "Hai phần trăm là 20 nghìn, nhân 30 ngày thành 600 nghìn. Chữ \"một ngày\" mới là chữ đắt nhất."],
    ["Tâm lý học", ["\"Chỉ còn 5 phút!\"", "Vì sao họ giục?"], "Người ta hay bắt mình quyết định trong năm phút. Để làm gì?",
      ["Để mình không kịp hỏi ai", "Vì họ bận thật", "Để rèn phản xạ cho mình"], "Đúng. Chuyện thật thì đợi được. Chuyện nào không đợi được, em càng nên gọi lại hỏi.", "Họ giục để mình không kịp hỏi lại ai hết. Nhớ câu này là đủ vốn môn thầy rồi."],
    ["Pháp luật đại cương", ["Cho thuê tài khoản ngân hàng", "\"Nằm không cũng có tiền\""], "Có người trả 500 nghìn để thuê tài khoản ngân hàng của em. Em làm sao?",
      ["Từ chối, việc đó phạm luật", "Cho thuê một tháng thôi", "Đòi một triệu"], "Đúng. Tiền bẩn chạy qua tên em thì người ta tìm em trước.", "Cho thuê tài khoản là phạm luật. Tiền lừa chạy qua đó, tên trên giấy tờ là tên em."],
    ["Phương pháp nghiên cứu", ["\"9 trên 10 người hài lòng\"", "Hỏi ai? Hỏi mấy người?"], "Quảng cáo ghi chín trên mười người dùng hài lòng. Câu nên hỏi đầu tiên là gì?",
      ["Mười người đó ai chọn?", "Người thứ mười tên gì?", "Mua ở đâu vậy?"], "Đúng. Mười người đó có khi ngồi cùng một bàn tiệc cưới.", "Hỏi xem ai chọn mười người đó. Có khi toàn là anh em trong nhà."],
    ["Vật lý quanh ta", ["Nồi lẩu đang sôi", "Vặn lửa lớn hết cỡ"], "Nước lẩu đang sôi, mình vặn lửa to thêm. Nước có nóng hơn không?",
      ["Không, chỉ cạn nhanh hơn", "Có, nóng gấp đôi", "Có, nên rau chín liền"], "Đúng. Nước sôi rồi thì nhiệt độ gần như đứng yên. Vặn to chỉ tốn ga.", "Sôi rồi thì nước chỉ cạn nhanh hơn thôi. Bạn nào hay vặn lửa thì trả tiền ga."],
    ["Sinh học", ["Con chó làm mát kiểu gì?", "Mời Abi làm mẫu"], "Trời nóng, con chó hạ nhiệt chủ yếu bằng cách nào?",
      ["Thè lưỡi thở", "Đổ mồ hôi khắp lưng", "Bật quạt"], "Đúng. Chó chỉ có chút mồ hôi ở đệm chân, còn lại nhờ thở. Trời nóng nhớ để sẵn nước cho nó.", "Nó thè lưỡi thở. Bật quạt thì cũng mát, mà nó không biết bấm."],
    ["Kỹ năng mềm", ["Bài nhóm 5 người", "Mai nộp"], "Nhóm năm người, lần nào cũng một người làm hết. Lần sau nên làm sao?",
      ["Chia việc, ghi tên từng phần từ đầu", "Người đó làm tiếp cho quen", "Đổi tên nhóm"], "Đúng. Ghi tên ngay từ đầu thì khỏi ai giả bộ mất mạng.", "Chia việc và ghi tên từ đầu. Còn đổi tên nhóm thì thầy vẫn nhận ra."],
    ["Toán cao cấp", ["Giảm 50%", "Rồi giảm thêm 50%"], "Cái áo giảm 50%, tới quầy giảm thêm 50% nữa. Mình trả mấy phần giá gốc?",
      ["Một phần tư", "Được cho không", "Một nửa"], "Đúng. Còn lại 25%. Ai tưởng được cho không thì ra quầy sẽ hơi quê.", "Một nửa của một nửa là một phần tư. Áo cho không thì chưa có đâu."],
    ["Truyền thông", ["Ảnh chụp \"đã chuyển khoản\"", "Có phải là tiền?"], "Bán đồ trên mạng, khách gửi ảnh chụp màn hình đã chuyển tiền. Khi nào mới giao hàng?",
      ["Khi app của mình báo có tiền", "Khi thấy ảnh rõ nét", "Khi khách nói cảm ơn"], "Đúng. Ảnh chụp thì sửa được. Số dư trong app của mình thì họ không sửa được.", "Mở app của mình coi tiền vô chưa. Ảnh đẹp mấy cũng không đem đi chợ được."],
    ["Nhập môn trí tuệ nhân tạo", ["Giọng nói giả, mặt giả", "Làm sao biết người quen?"], "Người quen gọi video mượn tiền, hình giật giật. Cách nào chắc nhất?",
      ["Cúp máy, gọi lại số mình đã lưu", "Kêu họ cười một cái", "Tăng độ sáng màn hình"], "Đúng. Mặt giả được, giọng giả được. Số cũ trong danh bạ của em thì họ không cầm.", "Cúp máy rồi tự gọi lại số đã lưu. Máy bây giờ giả cười còn duyên hơn thầy."],
    ["Địa lý", ["Mùa nước nổi", "Nước sông đỏ quạch"], "Mùa lũ, nước sông miền Tây đỏ quạch là vì cái gì?",
      ["Phù sa", "Trời nóng", "Ai đổ trà"], "Đúng. Phù sa bồi cho ruộng. Nước đỏ mà quý.", "Phù sa đó em. Đổ trà cỡ đó thì cả nước thức trắng đêm."],
    ["Ngữ văn", ["\"Trúng thưởng xe máy\"", "\"đóng phí nhận giải 800K\""], "Tin nhắn báo em trúng xe máy, đóng 800 nghìn phí nhận giải. Câu này sai ở đâu?",
      ["Trúng thưởng mà phải trả tiền", "Thiếu dấu chấm câu", "Xe máy viết hoa chữ X"], "Đúng. Quà mà phải trả tiền trước thì gọi là bán hàng. Còn không có hàng thì em biết gọi là gì rồi đó.", "Dấu câu thầy trừ nửa điểm. Lỗi nặng là nhận quà mà phải trả tiền trước."],
  ];
  const DAYS = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"];
  const day = () => DAYS[stepOf(run.game)];
  const THAY = "Thầy Nghĩa";
  const left = () => run.game.classes;
  const canGo = () => !!run && !run.intro && !run.scene && !run.billDue && !Shift.on && left() > 0;

  // Tháng này đi học tới đâu, nói một câu cho gọn
  const report = () => {
    const { absent, marks } = run.game, { maxAbsent, goodMarks, retakeFee, scholarship } = RULES;
    const risk = absent > maxAbsent ? `Tháng này cúp ${absent} buổi, quá mức rồi: cuối tháng đóng ${vnd(retakeFee)} học lại.` : absent ? `Tháng này cúp ${absent} buổi. Quá ${maxAbsent} buổi là đóng ${vnd(retakeFee)} học lại.` : "Tháng này chưa cúp buổi nào.";
    return `${risk} ${absent ? `Điểm cộng: ${marks}.` : marks >= goodMarks ? `Đủ ${marks} điểm cộng, giữ vậy là có học bổng ${vnd(scholarship)}.` : `Điểm cộng ${marks} trên ${goodMarks}, đủ thì có học bổng ${vnd(scholarship)}.`}`;
  };

  // Có 3D thì thầy đứng nói, không thì hiện trong Cổng trường
  function page(who, text, options, name) {
    if (World.ok) return talk(who, text, options, name);
    app("Lớp A1", `<div class="lesson"><p>${text}</p>${options.map(([a, label, arg], i) => button(a, label, arg, options.length < 2 ? "main" : "")).join("")}</div>`, { back: "portal", cls: "portal" });
  }
  const out = ["endLesson", "Để sau"];
  function info() {
    if (!run || run.intro) return;
    if (!left()) return page("", `Tuần này học đủ ba buổi rồi. ${report()}`, [["endLesson", "Đứng dậy"]], "Lớp A1");
    page("", `${day()}. Tuần này còn ${left()} buổi học, mỗi buổi bốn tiếng.<br>${report()}`, [
      ["goClass", "Vô học buổi này"],
      ...(left() > 1 ? [["allClass", `Học liền ${left()} buổi, tua cho nhanh`]] : []),
      ["cutClass", "Cúp một buổi, lấy giờ làm chuyện khác"],
      out,
    ], "Lớp A1");
  }

  let now = null; // bài đang học
  function start() {
    if (!canGo()) return;
    if (World.ok) closePhone(), (talkEl.hidden = true);
    const n = (run.lesson = (run.lesson ?? Math.floor(Math.random() * LESSONS.length)) + 1) % LESSONS.length;
    const [title, board, ask, answers] = LESSONS[n];
    now = { n, at: run.game };
    const order = answers.map((a, i) => [Math.random(), a, i]).sort((a, b) => a[0] - b[0]);
    fade(`${day()}. ${title}`, () => {
      if (World.ok) World.goTo("lop"), World.street.campus.write(Lang.t(title), board.map(Lang.t));
      page("thay", ask, order.map(([, a, i]) => ["answerClass", a, i]));
    }, next(["Chỗ ngồi đẹp nhất lớp: không quá gần thầy, không quá gần quạt.", "Bạn bàn trên mượn cây viết. Cây viết đó sẽ không về nữa.", "Tiếng phấn, tiếng quạt, và tiếng ai đó mở bịch bánh tráng."]));
  }
  let turn = -1;
  const next = (list) => list[(turn = turn + 1) % list.length];

  function answer(i) {
    if (!now || now.at !== run.game) return;
    const right = +i === 0, lesson = LESSONS[now.n];
    now = null;
    if (!attend(run.game, right)) return;
    Sound.play(right ? "win" : "wrong");
    Fun.count("hoc");
    page("thay", `${lesson[right ? 4 : 5]}${right ? "<br><b>Được một điểm cộng.</b>" : ""}`, [["classOver", left() ? "Học tới hết giờ" : "Học tới hết giờ, xong tuần này"]]);
  }
  const over = () => fade("Bốn tiếng sau", () => { if (World.ok) World.goTo("tanhoc"), endTalk(); else portalApp(); toast(left() ? `Tan học. Tuần này còn ${left()} buổi.` : "Tan học. Tuần này học đủ rồi."); }, next(["Trống đánh cái là lớp trống trơn. Thầy còn chưa nói hết câu.", "Vở ghi được hai dòng, một dòng là tên quán bún.", "Học xong đói bụng. Kiến thức nặng thiệt."]));

  // Học liền cho hết tuần: đủ buổi, mà ngồi cho có nên không có điểm cộng
  function all() {
    if (!canGo()) return;
    const n = left();
    if (World.ok) closePhone(), (talkEl.hidden = true);
    fade(`${n} buổi học trôi qua`, () => {
      while (attend(run.game)) Fun.count("hoc");
      if (World.ok) World.goTo("tanhoc"), endTalk(); else portalApp();
      toast("Đi học đủ tuần này rồi. Ngồi nghe thôi nên không có điểm cộng.");
    }, "Chép bài, ăn vặt, chép bài. Lặp lại cho đủ số buổi.");
  }
  function cut() {
    if (!canGo()) return;
    const { absent } = run.game, { maxAbsent, retakeFee } = RULES;
    page("", `Cúp buổi này thì có thêm một buổi trống. Tháng này bạn đã cúp ${absent}, quá ${maxAbsent} buổi là cuối tháng đóng ${vnd(retakeFee)} học lại. Học bổng tháng này cũng thôi luôn.`, [["cutClassSure", "Cúp luôn"], ["classInfo", "Thôi, đi học"]], "Cúp học?");
  }
  function cutSure() {
    if (!canGo() || !skipClass(run.game)) return;
    if (World.ok) endTalk(), syncWorld(); else portalApp();
    toast(`Có thêm một buổi trống. Tháng này đã cúp ${run.game.absent} buổi.`);
  }

  // Khúc trong Cổng trường: lịch tuần, chuyên cần, và nút đi học
  function card() {
    const g = run.game, { maxAbsent, goodMarks } = RULES;
    const dots = (n, max, cls) => `<span class="ticks ${cls}" aria-hidden="true">${Array.from({ length: Math.max(n, max) }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`;
    return `<div class="study"><p class="study-day"><b>${day()}</b><span>${left() ? `Còn ${left()} buổi học tuần này` : "Tuần này học đủ rồi"}</span></p>
      <dl><div><dt>Buổi cúp</dt><dd>${dots(g.absent, maxAbsent + 1, "bad")}${g.absent}, quá ${maxAbsent} là học lại</dd></div><div><dt>Điểm cộng</dt><dd>${dots(g.marks, goodMarks, "good")}${g.marks} trên ${goodMarks}, đủ thì có học bổng</dd></div></dl>
      ${left() ? `${button("goClass", "Đi học buổi này", "", "main")}<div class="two">${button("allClass", left() > 1 ? `Tua hết ${left()} buổi` : "Tua hết buổi")}${button("cutClass", "Cúp một buổi")}</div>` : ""}</div>`;
  }

  const actions = {
    classInfo: info, goClass: start, answerClass: answer, classOver: over, allClass: all,
    cutClass() { if (World.ok && canGo()) closePhone(); cut(); },
    cutClassSure: cutSure,
    endLesson: () => (World.ok ? endTalk() : portalApp()),
  };
  return { actions, card, day, LESSONS };
})();
