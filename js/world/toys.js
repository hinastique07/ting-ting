// Những thứ bấm được ngoài phố, bờ kênh và trong tiệm 11/7: trò chơi, đồ mua được, và người bán hàng.
// Hình dạng nằm bên town.js. File này lo lúc bấm vào thì chuyện gì xảy ra.

const Toys = (() => {
  const town = World.ok ? World.street.town.out : null;
  const turns = {};
  const next = (name, list) => list[(turns[name] = (turns[name] ?? -1) + 1) % list.length];
  const ready = () => !!run && !run.intro && !run.scene && !Shift.on;
  const say = (text) => Fun.murmur(text);

  // Món bán được: giá, tên ghi trong sổ, nghĩ gì sau khi ăn
  const GOODS = {
    kem: [8000, "Kem cây", ["Kem dừa mát lạnh. Chảy xuống tay một giọt, Abi xử lý giùm.", "Kem dâu. Ngon từ que ngon ra.", "Kem sô cô la. Cô bán kem khen mình ăn gọn, trên mặt dính có chút xíu."]],
    lon: [10000, "Nước lon", ["Cạch. Lon nước lăn ra, mát rượi.", "Máy nhả đúng món mình chọn. Đỉnh cao công nghệ.", "Nước cam. Uống xong nhớ bỏ lon vô thùng rác."]],
    daxay: [12000, "Đá xay", ["Rót đầy ly, vừa tới miệng, không tràn. Tay nghề quầy cà phê có khác.", "Uống nhanh quá nên buốt lên tới trán. Chờ chút là hết."]],
    che: [12000, "Chè ba màu", ["Đậu đỏ, đậu xanh, nước cốt dừa. Múc một muỗng là đủ ba tầng.", "Dì Tư thêm dừa, không tính tiền."]],
    banhtrang: [15000, "Bánh tráng nướng", ["Giòn rụm. Trứng, hành, khô bò, đủ hết.", "Nóng! Thổi đã rồi hãy cắn."]],
    hoa: [20000, "Bó hoa", ["Một bó hoa nhỏ. Cắm vô ly nước trên bàn học là đẹp.", "Hoa thơm quá. Để tối gọi khoe mẹ."]],
    banhbao: [18000, "Bánh bao trứng muối", ["Bánh bao nóng hổi, trứng muối chảy ra. Tuyệt.", "Habibo chọn cho cái to nhất. Nói cái nào cũng to nhất."]],
    nuoc: [6000, "Nước suối", ["Nước lạnh. Đi bộ nãy giờ, uống vô tỉnh hẳn."]],
    mi: [9000, "Mì ly", ["Đổ nước sôi, đợi ba phút. Phút thứ hai là mở nắp rồi.", "Mì ly ăn ở quầy nhìn ra đường. Coi như đi nhà hàng."]],
  };
  // Mỗi thứ tốn mấy phút rảnh. Không có tên trong đây thì không tốn
  const MINUTES = { kem: 10, lon: 5, daxay: 10, che: 15, banhtrang: 15, hoa: 10, banhbao: 10, nuoc: 5, hutieuto: 20, comtam: 20, trasua: 15, banhsu: 10, photo: 10, muasach: 10, kemchuoi: 10, keodua: 5, denlong: 10, bongden: 5, mitrung: 20,
    gapthu: 5, maynuoc: 5, vong: 20, sachcu: 10, sach: 10, thuvien: 20, choinet: 30, bongban: 20, khan: 10, nonla: 10, kinh: 10, loco: 5, coituong: 10, xoayvai: 5, dan: 10 };
  const LATE = "Hết giờ rảnh rồi. Vô việc chính của buổi này trước: đi học, đi làm, hay đi gặp ai đó.";
  const STUCK = { gio: LATE, vat: "Tuần này hết tiền tiêu vặt rồi. Thứ Hai tới lại có.", vi: "Trong ví không đủ tiền. Để bữa khác." };
  let stuck = ""; // vì sao vừa rồi không mua được
  function pay(price, note, id) {
    stuck = STUCK[buySmall(run.game, price, MINUTES[id] ?? 0, note)] ?? "";
    Sound.play(stuck ? "wrong" : "coin");
    syncWorld();
    return !stuck;
  }
  // Món bán trong mấy tiệm trên phố
  Object.assign(GOODS, {
    hutieuto: [35000, "Tô hủ tiếu", ["Nước trong, ngọt xương. Húp miếng cuối cùng mới nhớ là chưa chụp hình.", "Dì Sáu cho thêm miếng xương. Gặm nó mất nửa buổi, mà vui."]],
    comtam: [35000, "Dĩa cơm tấm", ["Trong bếp vọng ra: có liền! Sườn thơm từ đầu phố.", "Miếng sườn to hơn cái dĩa. Mỡ hành thì không ai chê bao giờ."]],
    trasua: [25000, "Trà sữa", ["Trân châu dai dai. Uống được nửa ly thì ống hút bị nghẹt.", "Ít đường, nhiều đá. Uống xong tỉnh ngủ tới tối, tối thì hối hận."]],
    banhsu: [15000, "Bánh su kem", ["Cắn bên này, kem chạy ra bên kia. Lần nào cũng thua.", "Vỏ giòn, kem mát. Ăn một cái, cái thứ hai tự có lý do."]],
    photo: [9000, "Photo bài giảng", ["Ba mươi trang, hai mặt, còn ấm. Ôm vô người thấy mình học giỏi liền.", "Trang 12 bị lệch, mất đúng cái công thức quan trọng."]],
    muasach: [20000, "Sách cũ", ["Trang đầu có dòng chữ tay: \"Tặng Lan, đọc xong nhớ trả\". Lan chưa trả.", "Cuốn dạy tiết kiệm, giá 20K. Bài học đầu tiên bắt đầu ngay quầy tính tiền."]],
    kemchuoi: [8000, "Kem chuối", ["Đậu phộng, nước cốt dừa, chuối. Cứng quá, phải đợi nó thương mình.", "Cắn một cái buốt tới chân mày. Đáng."]],
    keodua: [5000, "Kẹo dừa", ["Dính răng. Muốn nói gì cũng phải đợi nó tan.", "Chú Ba thối tiền lẻ bằng một viên kẹo nữa."]],
    denlong: [15000, "Đèn lồng giấy", ["Cái đèn lồng ông sao nhỏ. Treo đầu giường, tối Khang tưởng có ai thức."]],
    bongden: [25000, "Bóng đèn", ["Bóng đèn mới. Thay xong phòng trọ sáng tới mức thấy luôn bụi."]],
    mitrung: [15000, "Mì trứng căn tin", ["Mì căn tin, trứng lòng đào. Ngon nhất lúc còn năm phút là vô lớp.", "Cô căn tin nhớ mặt mình rồi. Khỏi gọi, cứ ngồi là có mì."]],
  });
  function buy(id) {
    const [price, note, lines] = GOODS[id];
    if (!pay(price, note, id)) return say(stuck), false;
    setTimeout(() => Sound.play("munch"), 700);
    Fun.count("an");
    return next(id, lines);
  }

  // ---------- Người bán hàng và người trong khu mới ----------

  // Mỗi người vài câu, đọc lần lượt. buys: bán món gì. wears: có bán đồ cho Abi
  const FOLKS = {
    habibo: {
      lines: ["Chào mừng tới 11/7! Mình là Habibo. Cần gì cứ hỏi, mình chỉ tận kệ.", "Bánh bao mới hấp xong đó. Nước mát thì ở dãy tủ phía sau.", "Bạn nhớ xem hạn sử dụng trên bao bì nha, chỗ nào mua cũng vậy.", "Tiệm mở 11 tiếng, bán 7 ngày. Tên tiệm từ đó mà ra, không phải gõ nhầm đâu.", "Sáng mình đi giao hàng, trưa vô đứng quầy. Cái nón bảo hiểm để sẵn đây cho tiện.", "Cửa tự động đó. Bạn đi chậm chút là nó mở kịp."],
      buys: ["banhbao", "mi", "nuoc"], extra: ["thumbUp", "Giơ ngón cái với Habibo"], bye: "Cảm ơn Habibo",
    },
    sau: { lines: ["Áo thun, áo sơ mi, đồ bộ, có đủ hết. Đồ cho chó cũng có luôn.", "Con Abi mặc đồ ra dáng lắm. Bà may theo số đo của nó đó.", "Vải này giặt không phai đâu con. Phơi trong mát là bền."], wears: true, bye: "Dạ, con coi thêm đã" },
    mai: { lines: ["Hoa hôm nay có cúc, hồng với cẩm chướng. Em thích màu nào?", "Cắt xéo cuống rồi thay nước mỗi ngày thì hoa tươi được cả tuần.", "Mua tặng ai hay tặng mình cũng gói đẹp như nhau nha."], buys: ["hoa"], bye: "Hoa đẹp quá, em cảm ơn chị" },
    tu: { lines: ["Ngồi xuống đi con, ăn ly chè cho mát.", "Đậu dì nấu từ khuya, bở mà không nát.", "Ăn xong để ly đó dì dọn, khỏi mắc công."], buys: ["che"], bye: "Dạ, để con quay lại sau" },
    hung: { lines: ["Bánh tráng nướng đây! Đứng xa lò chút nha, than nóng lắm.", "Bí quyết là xoay đều tay. Xoay lệch thì nó thành cái nón.", "Ăn cay được không? Không cay thì mình khỏi bỏ ớt."], buys: ["banhtrang"], bye: "Thơm quá, lát mình ghé" },
    thay: { lines: ["Vô sớm vậy em? Ngồi đi, ghế nào cũng cứng như nhau.", "Bài khó thì hỏi. Hỏi rồi vẫn khó thì hỏi tiếp, thầy lãnh lương cho việc đó.", "Ai nhắn đòi tiền mà cấm em kể với thầy cô, em kể liền cho thầy."], bye: "Dạ em cảm ơn thầy" },
    ti: { lines: ["Ngồi đi em, cắt gì? Tóc em nhìn là anh có ý tưởng rồi.", "Khách nói \"cắt chút xíu thôi\". Chút xíu của khách với của anh là hai số khác nhau.", "Tạo kiểu miễn phí cho sinh viên năm nhất. Năm hai thì phải tự lo."], bye: "Để em suy nghĩ thêm" },
    disau: { lines: ["Ngồi bàn quạt mát đó con. Khô hay nước?", "Bí quyết nước lèo hả? Dì nói rồi mà có ai tin đâu: thức sớm.", "Có người gọi kêu dì đóng phí vệ sinh qua mạng. Dì kêu ra quán đóng, ổng cúp máy."], buys: ["hutieuto"], bye: "Dạ con ngồi chơi chút" },
    miu: { lines: ["Dạ mèo lười xin chào. Mình nói chậm là theo phong cách quán nha.", "Topping hôm nay có trân châu, thạch, với sự kiên nhẫn.", "Bạn muốn mấy phần trăm đường? Sáng giờ ai cũng nói 30 rồi xin thêm."], buys: ["trasua"], bye: "Mình coi menu thêm" },
    nga: { lines: ["Bánh mới ra lò đó em. Đứng gần là ấm luôn.", "Bánh kem ghi chữ gì chị cũng ghi. Hôm qua có người ghi \"Xin lỗi, anh quên\".", "Chị nhận cọc phải thấy tiền vô app mới đánh trứng. Ảnh chụp chị không nướng được."], buys: ["banhsu"], bye: "Thơm quá, để em nghĩ" },
    ongsach: { lines: ["Đọc thử thoải mái. Ngủ quên trên ghế này thì phải nhường ông.", "Cuốn nào có gạch chân là đã có người học giùm cháu một nửa.", "Sách cũ như bạn cũ, mở ra là nhớ."], buys: ["muasach"], bye: "Dạ cháu xem thêm" },
    ba: { lines: ["Cần gì cứ hỏi, chú biết nó nằm đâu. Thường là phía sau.", "Mua thiếu được, mà phải ghi tên thật. Tháng trước có người ký là \"Người Dơi\".", "Có thằng dán đè mã QR lên bảng của chú. Chú lột ra gói xôi rồi."], buys: ["keodua", "nuoc"], bye: "Dạ con đi vòng vòng coi" },
    chay: { lines: ["Mình chạy năm vòng rồi. Vòng đầu tính là khởi động.", "Chạy chung không? Chậm cũng được, miễn đều.", "Uống nước từng ngụm nhỏ thôi, đừng tu một hơi."], bye: "Bạn chạy tiếp đi, cố lên" },
  };
  const WEARS = [["khan", "Khăn đỏ cho Abi", 25000], ["nonla", "Nón lá cho Abi", 30000], ["kinh", "Kính mát cho Abi", 35000]];

  function chat(who, text) {
    const f = FOLKS[who];
    const options = (f.buys ?? []).map((id) => ["buyFrom", `${GOODS[id][1]}, ${vnd(GOODS[id][0])}, ${MINUTES[id]} phút`, `${who}:${id}`]);
    if (f.wears) {
      for (const [id, name, price] of WEARS) options.push((run.fun.tuDo ?? []).includes(id) ? ["wearAbi", run.fun.abiDo === id ? `${name}: cởi ra` : `${name}: mặc vô`, id] : ["wearAbi", `${name}, ${vnd(price)}, ${MINUTES[id]} phút`, id]);
    }
    if (f.extra) options.push(f.extra);
    talk(who, text ?? next(who, f.lines), [...options, ["endTalk", f.bye]]);
  }

  // ---------- Đồ vật ----------

  const LINES = {
    dan: ["Tưng... Dây số ba lạc giọng. Khang nói nghe vậy mới có hồn.", "Đánh được đúng một bài, mà bài đó cả dãy trọ thuộc giùm.", "Hợp âm Đô. Ngón tay kêu cứu, cây đàn thì không."],
    thutro: ["Hộp số 04 có đúng một tờ rơi: thông cống. Hộp nào cũng vậy.", "Thư gửi bác chủ trọ, đóng dấu tay, ghi tên người gửi đàng hoàng. Đỡ hồi hộp hơn tin nhắn."],
    chim: ["Chim của bác chủ trọ. Nó hót theo tiếng chuông điện thoại, làm cả xóm móc túi ra coi.", "Con chim nghiêng đầu nhìn lại. Hình như nó mới là người đi coi mình."],
    loco: ["Nhảy một chân tới ô số 5 thì chạm vạch. Bé Na nói tính lại từ đầu.", "Tới được ô TRỜI. Nhìn quanh coi có ai thấy không.", "Lò cò xong chân mỏi, mà đầu thì tỉnh."],
    coituong: ["Bên đỏ còn hai nước là thua. Người đánh bên đỏ đi mua nước, đi hơi lâu.", "Bàn cờ để đó từ sáng. Không ai chịu nói tới lượt ai."],
    xoayvai: ["Xoay vai mười vòng. Nghe rắc một tiếng, hy vọng là của cái máy.", "Ngồi bấm điện thoại cả buổi, giờ cái vai mới được đi chơi."],
    heodat: ["Lắc nghe leng keng. Mười hai đồng tiền lẻ, giàu theo kiểu ồn ào.", "Con heo nhìn mình. Mình nhìn con heo. Cuối tháng tính tiếp.", "Có tờ giấy dán dưới bụng: chỉ đập khi thật sự cần, trà sữa không tính."],
    tuoicay: ["Tưới một chút thôi. Lần trước tưới nhiều quá, nó bơi.", "Có một lá mới mọc. Cả phòng họp lại coi.", "Cây xương rồng nhà người ta bảy năm không chết. Cây này cần động viên."],
    binhnuoc: ["Nước mát. Bình này hai đứa thay phiên vác, tháng này tới lượt Khang.", "Uống nước đi. Cà phê không tính là nước."],
    dongho: ["Đồng hồ chạy đúng giờ, chỉ có mình là hay trễ.", "Đi học, đi làm hay đi gặp ai đều mất bốn tiếng. Đi ăn thì vài phút."],
    chuongxe: ["Kính coong! Cả phố quay lại nhìn.", "Kính coong. Tiếng chuông hiền ghê."],
    choca: ["Mấy con cá ùa tới giành vụn bánh mì.", "Con cá to nhất lúc nào cũng tới sau cùng. Vậy mà ăn nhiều nhất.", "Rắc từ từ thôi, cho con nhỏ ăn với."],
    bocau: ["Bầy bồ câu bay vù lên, lượn một vòng rồi đáp xuống chỗ khác."],
    tumat: ["Hơi lạnh phả ra. Đứng đây thêm chút nữa được không ta.", "Sữa, trà, nước trái cây xếp ngay hàng thẳng lối. Habibo sắp theo màu cầu vồng.", "Coi hạn sử dụng: còn sáu tháng. Yên tâm."],
    mi: ["Hình trên bao có tôm, thịt, trứng. Dòng chữ nhỏ ghi: hình chỉ để minh họa.", "Bao này ghi vị sườn hầm sáu tiếng. Nấu ba phút.", "Thành phần: bột mì, muối, và một gói dầu hay bị bỏ quên."],
    trong: ["Tùng! Tùng! Tùng! Cả sân trường ngẩng lên.", "Bác bảo vệ ló đầu ra. Trống này để báo giờ học, mình gõ nhẹ một cái thôi."],
    thungrac: ["Bỏ đúng thùng. Ba thùng ba màu, bảy phần tự hào.", "Vỏ lon vô thùng tái chế. Nó sắp có cuộc đời mới, mình thì còn bài tập.", "Lục túi quần: một hóa đơn, một viên kẹo. Hóa đơn bỏ thùng, viên kẹo thì để suy nghĩ thêm."],
    ngutrua: ["Khò... khò... Nón lá úp mặt, ngủ có nghề.", "Ly cà phê trên bàn tan hết đá. Người này uống cà phê để ngủ.", "Mình đi nhẹ thôi. Giấc trưa của người ta mà."],
    hopthu: ["Có một lá thư gửi \"người tới sau\". Trong ghi: nhớ uống nước.", "Thùng thư trống. Thời này ai cũng nhắn tin, cái thùng rảnh nhất phố.", "Một tờ quảng cáo thùng thư, nằm trong thùng thư."],
    trada: ["Trà đá mát lạnh, miễn phí thiệt. Uống xong mình úp ly lại.", "Ly thứ hai. Không ai đếm, mà mình tự ngại.", "Có tờ giấy dán: \"Ai uống cũng được, khỏi xin.\" Dễ thương ghê."],
    sach: ["Sách dạy nấu ăn, trang 12: kho quẹt. Đọc xong thấy đói.", "Truyện trinh thám, có ai ghi sẵn thủ phạm ở trang đầu. Ác thiệt.", "Có tờ giấy kẹp trong sách: \"Đọc tới đây thì nghỉ mắt một chút nha.\""],
    bao: ["Trang nhất: \"Hôm nay trời nắng\". Trang hai: \"Chi tiết ở trang nhất\".", "Mục rao vặt: tìm một chiếc dép trái, có thưởng chiếc còn lại.", "Một góc nhỏ ghi: gặp chuyện gấp về tiền thì gọi lại số quen, hỏi cho chắc. Đáng cắt ra dán tủ."],
    meo: ["Grừ... grừ... Con mèo mở một mắt, chấm mình bảy điểm.", "Lông mềm xèo. Nó xoay qua cho gãi bên kia.", "Vuốt ba cái là hết suất hôm nay. Con mèo ngủ tiếp."],
    guongtoc: ["Trong gương có người đẹp. Đợi mãi không thấy ai khác vô.", "Vuốt tóc qua trái. Vuốt lại qua phải. Thôi để như cũ."],
    chiakhoa: ["Bấm chuông. Có tiếng vọng ra: thợ đi mở khóa giùm người ta, tự khóa mình ở ngoài.", "Tấm giấy trên quầy: chìa làm mười phút, chờ thợ thì tùy duyên."],
    okhoa: ["Kéo thử. Không nhúc nhích. Đúng là ổ khóa.", "Dò số 1-2-3-4. Không phải. Ít ra cũng có người đặt mật khẩu đàng hoàng."],
    sachcu: ["Lật ra một cuốn dạy nấu ăn, có dính nước mắm ở trang cá kho. Hàng thật.", "Trong sách kẹp cái vé xe năm nào. Chuyến đó chắc vui."],
    choinet: ["Ván đầu thua. Ván hai thua. Máy hỏi: chơi tiếp không? Mình hỏi lại: để làm gì.", "Màn hình hiện: bạn là người thứ một triệu, bấm nhận quà. Mình bấm tắt. Quà là sự bình yên."],
    noiquy: ["\"Ngủ thì đừng ngáy.\" Nội quy viết bằng kinh nghiệm thật."],
    thuvien: ["Ngồi đọc mười phút. Đọc được hai trang, chép được một câu hay.", "Bàn này có khắc chữ: \"Ngồi đây là đậu\". Bên dưới có người ghi: \"đậu phộng\"."],
    bongban: ["Đánh qua. Không ai đánh lại. Mình thắng, tỉ số một không.", "Giao bóng xoáy. Trái bóng xoáy thiệt, xoáy ra tới sân banh."],
    batquat: [["Bật quạt. Mát.", "Quạt quay lại rồi. Giấy tờ trên bàn bay lên chào."], ["Tắt quạt. Im ru.", "Quạt dừng. Nghe được cả tiếng thạch sùng."]],
  };
  const SOUNDS = { thutro: "paper", loco: "jump", coituong: "clack", xoayvai: "squeak", dan: "dan", heodat: "coin", tuoicay: "pour", binhnuoc: "pour", dongho: "click", chuongxe: "belling", chiakhoa: "belling", okhoa: "clack", sachcu: "paper", noiquy: "paper", thuvien: "paper", choinet: "slip", bongban: "bonk", choca: "pour", tumat: "whoosh", trong: "trong", thungrac: "clack", hopthu: "clack", trada: "pour", sach: "paper", bao: "paper", meo: "meo", bocau: "flap", mi: "clack" };
  const DOES = {
    choca: () => (town.fed = 7),
    xoayvai: () => town.moving.wheels.forEach((w) => (w.spin = 7)),
    bocau: () => (town.scare = true),
  };
  let gripping = false;

  const actions = {
    toy(kind) {
      const free = !GOODS[kind] && !["maynuoc", "gapthu"].includes(kind);
      if (free && !pass(run.game, MINUTES[kind.split(":")[0]] ?? 0)) return say(LATE);
      if (free) syncWorld();
      if (kind.startsWith("vong:")) {
        World.ride("vong", +kind.slice(5)), Fun.count("choi"), Sound.play("squeak");
        return say(next("vong", [isTouch ? "Kéo cần lái để đưa võng, bấm Nhảy để ngồi dậy." : "Giữ W để đưa võng. Bấm phím cách để ngồi dậy.", "Cót két, cót két. Trời xanh ghê.", "Nằm xuống là quên mất định đi đâu."]));
      }
      if (GOODS[kind] && kind !== "mi") { const text = buy(kind); return text && say(text); }
      if (kind === "maynuoc") { const text = buy("lon"); return text && (setTimeout(() => Sound.play("clack"), 350), say(text)); }
      if (kind === "gapthu") return actions.claw();
      DOES[kind]?.();
      if (SOUNDS[kind]) Sound.play(SOUNDS[kind]);
      say(next(kind, LINES[kind]));
    },
    // Máy gắp thú: cái kẹp chạy qua, hạ xuống, rồi mới biết trúng hay trật
    claw() {
      if (gripping) return;
      if (!pay(5000, "Gắp thú", "gapthu")) return say(stuck);
      gripping = true;
      town.claw = 3;
      say("Cái kẹp chạy ra... hạ xuống...");
      setTimeout(() => {
        gripping = false;
        if (!run) return;
        if (Math.random() > 0.36) return Sound.play("slip"), say(next("truot", ["Kẹp trúng cái tai, kéo lên được nửa đường thì con gấu đổi ý.", "Hụt. Cái kẹp giơ lên như đang xin lỗi.", "Gần được! Con gấu nhích qua một phân, coi như có tiến bộ."]));
        Sound.play("win");
        Fun.count("gau");
        say(next("trung", ["Trúng rồi! Một con gấu bông cam, mập ú.", "Trúng nữa! Con thỏ tím này để dành tặng bé Na."]));
      }, 3100);
    },
    batQuat() {
      Sound.play("click");
      const on = World.fan();
      say(next("quat" + on, LINES.batquat[on ? 0 : 1]));
    },
    // Bảng chi tiêu trong phòng: mở luôn app Ngân hàng, chỗ có đủ số
    budgetBoard: () => (phoneIsOn() || act("togglePhone"), act("bank")),
    chatWith: (who) => chat(who),
    buyFrom(arg) {
      const [who, id] = arg.split(":");
      chat(who, buy(id) || stuck);
    },
    thumbUp() {
      World.cast.habibo.doing = "thumb";
      Sound.play("tingshort");
      chat("habibo", next("ngoncai", ["Ngón cái đối ngón cái. Bữa nay chắc bán đắt hàng.", "Chuẩn luôn! Habibo giơ lại một cái, thẳng tắp.", "Giơ hoài mỏi tay mà vui. Khách nào cũng cười."]));
    },
    // Mua một lần, sau đó mặc hay cởi tùy ý
    wearAbi(id) {
      const [, name, price] = WEARS.find((w) => w[0] === id), own = (run.fun.tuDo ??= []);
      if (!own.includes(id)) {
        if (!pay(price, name, id)) return chat("sau", stuck);
        own.push(id);
      } else if (run.fun.abiDo === id) {
        run.fun.abiDo = "";
        World.dogWear("");
        return chat("sau", "Cởi ra cho nó mát cũng được. Đồ bà xếp lại cho con.");
      }
      run.fun.abiDo = id;
      World.dogWear(id);
      World.dogFollow(600);
      chat("sau", { khan: "Khăn đỏ hợp lông đen lắm. Lát con gọi nó lại mà coi.", nonla: "Nón lá nhỏ xíu, bà chằm riêng cho nó đó.", kinh: "Đeo kính vô nhìn ngầu ghê. Nó đi ngang gương xe là đứng lại coi." }[id]);
    },
  };

  if (World.ok) {
    for (const { label, at, size, arg, act = "toy" } of [...town.things, ...World.nest.things]) World.thing(act === "toy" && MINUTES[arg.split(":")[0]] && arg !== "mi" ? `${label}, ${MINUTES[arg.split(":")[0]]} phút` : label, at, size, act, arg, ready);
    World.movingThing("Lại gần bầy bồ câu", town.moving.birds[0].g, 1.4, 0.5, "toy", "bocau", ready);
    World.thing("Đánh trống trường", [-12.4, 0.5, 53.4], [0.9, 1.1, 0.9], "toy", "trong", ready);
    World.thing("Bật tắt quạt", [-3, 0.7, 20.3], [0.45, 0.7, 0.45], "batQuat", "", ready);
    for (const who of Object.keys(FOLKS)) {
      const p = World.cast[who], high = 1.75 * p.g.scale.y, name = CONTENT.xom.names[who];
      World.movingThing(`Nói chuyện với ${name[0].toLowerCase() + name.slice(1)}`.replace("habibo", "Habibo"), p.g, 0.75, high, "chatWith", who, () => ready() && World.isUp(who));
    }
  }
  return { actions, FOLKS };
})();
