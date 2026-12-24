// Những thứ bấm được ngoài phố, chợ, công viên và tiệm 11/7: trò chơi, đồ mua được, và người bán hàng.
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
  function pay(price, note) {
    if (run.game.money < price) return Sound.play("wrong"), false;
    move(run.game, -price, note);
    Sound.play("coin");
    syncWorld();
    return true;
  }
  const broke = "Không đủ tiền rồi. Để bữa khác, có lương rồi mua.";
  function buy(id) {
    const [price, note, lines] = GOODS[id];
    if (!pay(price, note)) return say(broke), false;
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
    tam: { lines: ["Rau hái hồi sáng, còn dính sương nè con.", "Con ở phòng trọ thì mua rau muống, luộc hay xào gì cũng được.", "Mấy cái cân điện tử nhìn số cho kỹ. Cô bán đúng ký, mà con cứ nhìn, tập cho quen.", "Cà chua đỏ bên trái, ớt cay bên phải. Đừng lộn, bữa trước Khang lộn rồi."], bye: "Dạ, con cảm ơn cô" },
    bay: { lines: ["Cá lóc mới về, còn quẫy đùng đùng.", "Coi cá thì coi mắt nó. Mắt trong là cá tươi.", "Hai cái hồ kia là cá kiểng, chú nuôi chứ không bán. Con nào cũng có tên hết.", "Con đứng xích ra chút, con này hay quẫy nước lắm."], bye: "Dạ, con coi cá chút thôi" },
    sau: { lines: ["Áo thun, áo sơ mi, đồ bộ, có đủ hết. Đồ cho chó cũng có luôn.", "Con Abi mặc đồ ra dáng lắm. Bà may theo số đo của nó đó.", "Vải này giặt không phai đâu con. Phơi trong mát là bền."], wears: true, bye: "Dạ, con coi thêm đã" },
    mai: { lines: ["Hoa hôm nay có cúc, hồng với cẩm chướng. Em thích màu nào?", "Cắt xéo cuống rồi thay nước mỗi ngày thì hoa tươi được cả tuần.", "Mua tặng ai hay tặng mình cũng gói đẹp như nhau nha."], buys: ["hoa"], bye: "Hoa đẹp quá, em cảm ơn chị" },
    tu: { lines: ["Ngồi xuống đi con, ăn ly chè cho mát.", "Đậu dì nấu từ khuya, bở mà không nát.", "Ăn xong để ly đó dì dọn, khỏi mắc công."], buys: ["che"], bye: "Dạ, để con quay lại sau" },
    hung: { lines: ["Bánh tráng nướng đây! Đứng xa lò chút nha, than nóng lắm.", "Bí quyết là xoay đều tay. Xoay lệch thì nó thành cái nón.", "Ăn cay được không? Không cay thì mình khỏi bỏ ớt."], buys: ["banhtrang"], bye: "Thơm quá, lát mình ghé" },
    loc: { lines: ["Giày dép đủ đôi, đủ số. Con đi thử thoải mái.", "Kệ cuối toàn chiếc phải. Người ta mất chiếc trái thì ghé chú mua lẻ, xóm con ghé đông lắm.", "Đi học thì lấy đôi có quai hậu, chạy khỏi tuột."], bye: "Dạ, con cảm ơn chú" },
    chay: { lines: ["Mình chạy năm vòng rồi. Vòng đầu tính là khởi động.", "Chạy chung không? Chậm cũng được, miễn đều.", "Uống nước từng ngụm nhỏ thôi, đừng tu một hơi."], bye: "Bạn chạy tiếp đi, cố lên" },
    ut: { lines: ["Em đu cao tới trời luôn á!", "Anh chị đẩy em đi! Mà nhẹ thôi nha.", "Con chó đó tên Abi đúng không? Nó cho em sờ tai rồi."], extra: ["pushKid", "Đẩy xích đu cho bé"], bye: "Bám chắc nha" },
    ti: { lines: ["Em là khủng long! Khủng long chạy nhanh lắm!", "Qua đường phải nhìn bên trái, bên phải, rồi bên trái nữa. Cô giáo em dạy đó.", "Em có ba cái răng sữa trong hộp. Nha sĩ khen em luôn."], bye: "Chào khủng long" },
  };
  const WEARS = [["khan", "Khăn đỏ cho Abi", 25000], ["nonla", "Nón lá cho Abi", 30000], ["kinh", "Kính mát cho Abi", 35000]];

  function chat(who, text) {
    const f = FOLKS[who];
    const options = (f.buys ?? []).map((id) => ["buyFrom", `${GOODS[id][1]}, ${vnd(GOODS[id][0])}`, `${who}:${id}`]);
    if (f.wears) {
      for (const [id, name, price] of WEARS) options.push((run.fun.tuDo ?? []).includes(id) ? ["wearAbi", run.fun.abiDo === id ? `${name}: cởi ra` : `${name}: mặc vô`, id] : ["wearAbi", `${name}, ${vnd(price)}`, id]);
    }
    if (f.extra) options.push(f.extra);
    talk(who, text ?? next(who, f.lines), [...options, ["endTalk", f.bye]]);
  }

  // ---------- Đồ vật ----------

  const LINES = {
    dua: ["Bộp bộp. Tiếng trầm, dưa chín rồi.", "Cộp cộp. Tiếng đanh, trái này còn non.", "Vỗ đều tay thì thành bài trống. Trái dưa có vẻ thích."],
    ca: ["Con cam bơi theo ngón tay mình. Con xám thì không quan tâm.", "Hai con cá nhìn nhau. Mình nhìn hai con cá. Hai bên cùng chớp mắt, trừ hai con cá.", "Hồ có gắn bảng tên từng con. Con cam tên Quýt."],
    chongchong: ["Phù! Mấy cái chong chóng quay tít.", "Thổi mạnh quá, hơi chóng mặt. Chong chóng thì không sao."],
    chuongxe: ["Kính coong! Cả chợ quay lại nhìn.", "Kính coong. Tiếng chuông hiền ghê."],
    choca: ["Mấy con cá ùa tới giành vụn bánh mì.", "Con cá to nhất lúc nào cũng tới sau cùng. Vậy mà ăn nhiều nhất.", "Rắc từ từ thôi, cho con nhỏ ăn với."],
    uoc: ["Tõm! Mình ước cả nhà khỏe mạnh.", "Tõm! Mình ước qua môn. Đồng xu chìm hơi nhanh.", "Tõm! Mình ước cho Abi. Nó đang ước ổ bánh mì."],
    bapbenh: ["Một mình thì bập bênh chỉ có bập.", "Nhún cái nữa là lên. Lên rồi lại xuống."],
    ngua: ["Lò xo kêu cót két. Ngựa này không cần ăn cỏ.", "Lắc lư, lắc lư. Con ngựa tím nhanh hơn con ngựa xanh một chút."],
    ruatay: ["Rửa đủ hai mươi giây, kể cả kẽ ngón tay. Sạch bong.", "Nước mát. Khóa vòi lại cho khỏi phí."],
    co: ["Bên đỏ đi thêm hai nước là thắng. Mình nghĩ vậy.", "Quân mã đứng chỗ hiểm quá. Người đi nước này chắc đang đắc ý."],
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
    batquat: [["Bật quạt. Mát.", "Quạt quay lại rồi. Giấy tờ trên bàn bay lên chào."], ["Tắt quạt. Im ru.", "Quạt dừng. Nghe được cả tiếng thạch sùng."]],
  };
  const SOUNDS = { dua: "dua", ca: "pour", chongchong: "whoosh", chuongxe: "belling", choca: "pour", bapbenh: "boing", ngua: "squeak", ruatay: "pour", tumat: "whoosh", trong: "trong", thungrac: "clack", hopthu: "clack", trada: "pour", sach: "paper", bao: "paper", meo: "meo", bocau: "flap", mi: "clack", co: "clack" };
  const DOES = {
    chongchong: () => (town.wind = 1),
    choca: () => (town.fed = 7),
    bapbenh: () => (town.side = -(town.side ?? 1)),
    ngua: () => (town.rock = 1),
    ruatay: () => (town.tap = 3),
    bocau: () => (town.scare = true),
  };
  let gripping = false;

  const actions = {
    toy(kind) {
      if (kind.startsWith("vong:")) {
        World.ride("vong", +kind.slice(5)), Fun.count("choi"), Sound.play("squeak");
        return say(next("vong", [isTouch ? "Kéo cần lái để đưa võng, bấm Nhảy để ngồi dậy." : "Giữ W để đưa võng. Bấm phím cách để ngồi dậy.", "Cót két, cót két. Trời xanh ghê.", "Nằm xuống là quên mất định đi đâu."]));
      }
      if (kind === "xichdu" || kind === "cautruot") return World.ride(kind), Fun.count("choi"), kind === "xichdu" && !run.fun.biet && ((run.fun.biet = true), say(isTouch ? "Kéo cần lái lên để đu cao hơn, bấm Nhảy để xuống." : "Giữ W để đu cao hơn. Bấm phím cách để xuống."));
      if (kind === "kem" || kind === "daxay") { const text = buy(kind); return text && say(text); }
      if (kind === "maynuoc") { const text = buy("lon"); return text && (setTimeout(() => Sound.play("clack"), 350), say(text)); }
      if (kind === "gapthu") return actions.claw();
      if (kind === "uoc") {
        if (!pay(1000, "Đồng xu ước")) return say(broke);
        setTimeout(() => Sound.play("pour"), 350);
        return say(next(kind, LINES.uoc));
      }
      DOES[kind]?.();
      if (SOUNDS[kind]) Sound.play(SOUNDS[kind]);
      say(next(kind, LINES[kind]));
    },
    // Máy gắp thú: cái kẹp chạy qua, hạ xuống, rồi mới biết trúng hay trật
    claw() {
      if (gripping) return;
      if (!pay(5000, "Gắp thú")) return say(broke);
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
    chatWith: (who) => chat(who),
    buyFrom(arg) {
      const [who, id] = arg.split(":");
      chat(who, buy(id) || "Chưa đủ tiền hả? Không sao, bữa khác ghé.");
    },
    thumbUp() {
      World.cast.habibo.doing = "thumb";
      Sound.play("tingshort");
      chat("habibo", next("ngoncai", ["Ngón cái đối ngón cái. Bữa nay chắc bán đắt hàng.", "Chuẩn luôn! Habibo giơ lại một cái, thẳng tắp.", "Giơ hoài mỏi tay mà vui. Khách nào cũng cười."]));
    },
    pushKid() {
      endTalk();
      town.moving.swings[1].push = 0.75;
      Sound.play("whoosh");
      Fun.murmur("Cao quá! Cao nữa đi!", "ut");
    },
    // Mua một lần, sau đó mặc hay cởi tùy ý
    wearAbi(id) {
      const [, name, price] = WEARS.find((w) => w[0] === id), own = (run.fun.tuDo ??= []);
      if (!own.includes(id)) {
        if (!pay(price, name)) return chat("sau", "Chưa đủ tiền thì bà để dành cho. Không ai mua mất đâu.");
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
    for (const { label, at, size, arg } of town.things) World.thing(label, at, size, "toy", arg, ready);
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
