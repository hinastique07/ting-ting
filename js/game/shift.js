// Ca đứng quầy ở quán chị Vy. Kịch bản từng ca (khách nào, trả kiểu gì, quán gặp chuyện gì) do planShift trong rules.js lập.
// Người chơi nghe khách gọi món, pha ly, rồi xem tiền đã vô chưa bằng cái loa, danh sách giao dịch và bảng mã.

// Nguyên liệu trên quầy: tên, màu lớp nước trong ly, vị trí dọc quầy
const STUFF = {
  sua: { name: "sữa đặc", color: "#f0dfae", z: 12.75 },
  tuoi: { name: "sữa tươi", color: "#fbfaf5", z: 12.3 },
  phin: { name: "cà phê phin", color: "#3a1f12", z: 11.85 },
  duong: { name: "đường", color: "#ded2b6", z: 10.75 },
  da: { name: "đá", color: "#cfe8ee", z: 10.25 },
};

const Shift = (() => {
  if (!World.ok) return { on: false };
  const lines = CONTENT.xom.shift;
  const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
  const GUESTS = ["khach", "khach2", "khach3", "khach4"];
  const STEP = 0.25; // đồng hồ của ca chạy mỗi 1/4 giây

  // s là ca đang làm: { plan, i, guest, stage, cup, patience, got, tips, lost, mistakes, ... }
  // stage: "walk" khách đang vào, "order" chờ ly, "pay" chờ xác nhận tiền, "done" xong với khách này
  let s = null;
  let ticker;

  // ---------- Đồ trên quầy ----------

  const top = 1.05;
  const mesh = (geometry, color, x, y, z, extra) => {
    const m = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color, ...extra }));
    m.position.set(x, y, z);
    World.scene.add(m);
    return m;
  };
  const can = (r1, r2, h) => new THREE.CylinderGeometry(r1, r2, h, 20);
  const block = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  mesh(can(0.055, 0.055, 0.12), "#2c62b3", 5.75, top + 0.06, STUFF.sua.z);
  mesh(can(0.057, 0.057, 0.04), "#f1efe8", 5.75, top + 0.07, STUFF.sua.z);
  mesh(block(0.1, 0.22, 0.1), "#f1efe8", 5.75, top + 0.11, STUFF.tuoi.z);
  mesh(block(0.102, 0.07, 0.102), "#4c8a44", 5.75, top + 0.09, STUFF.tuoi.z);
  mesh(can(0.05, 0.035, 0.09), "#dfeef0", 5.75, top + 0.045, STUFF.phin.z);
  mesh(can(0.08, 0.08, 0.012), "#aab2b5", 5.75, top + 0.097, STUFF.phin.z);
  mesh(can(0.055, 0.05, 0.08), "#c6cdd0", 5.75, top + 0.14, STUFF.phin.z);
  mesh(can(0.06, 0.06, 0.14), "#cfe0e2", 5.75, top + 0.07, STUFF.duong.z);
  mesh(can(0.063, 0.063, 0.03), "#b8323a", 5.75, top + 0.15, STUFF.duong.z);
  mesh(block(0.26, 0.16, 0.26), "#2c62b3", 5.72, top + 0.08, STUFF.da.z);
  for (let i = 0; i < 9; i++) {
    const cube = mesh(block(0.06, 0.06, 0.06), "#e3f4f8", 5.64 + (i % 3) * 0.08, top + 0.17, STUFF.da.z - 0.08 + Math.floor(i / 3) * 0.08);
    cube.rotation.set(i, i * 2, 0);
  }

  // Màn hình nhỏ vẽ chữ: mặt loa, máy tính bảng, giấy công thức. Quay mặt về phía người đứng quầy.
  function screen(w, h, x, y, z, tilt) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = Math.round((256 * h) / w);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));
    m.position.set(x, y, z);
    m.rotation.set(0, Math.PI / 2, 0);
    m.rotateX(-tilt);
    World.scene.add(m);
    return (rows, bg, ink, size) => {
      const c = canvas.getContext("2d");
      c.fillStyle = bg;
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.fillStyle = ink;
      c.font = `700 ${size}px "Segoe UI", system-ui, sans-serif`;
      c.textBaseline = "middle";
      rows.forEach((row, i) => c.fillText(Lang.t(row), 14, (canvas.height * (i + 0.5)) / rows.length, 228));
      map.needsUpdate = true;
    };
  }
  mesh(block(0.13, 0.19, 0.24), "#25272a", 5.3, top + 0.095, 12.08);
  const speaker = screen(0.2, 0.09, 5.367, top + 0.125, 12.08, 0);
  const lamp = mesh(block(0.012, 0.025, 0.16), "#24402c", 5.366, top + 0.045, 12.08, { emissive: "#3dff7c", emissiveIntensity: 0 });
  const stand = mesh(block(0.02, 0.17, 0.25), "#1d1f22", 5.3, top + 0.085, 10.9);
  stand.rotation.z = 0.45;
  const tablet = screen(0.23, 0.15, 5.315, top + 0.092, 10.9, 0.45);
  const recipe = screen(0.3, 0.2, 5.9, top + 0.004, 12.05, Math.PI / 2);
  const drawRecipe = () => recipe(["Công thức", ...lines.drinks.map((d) => `${Lang.t(d.name)}: ${d.need.map((id) => Lang.t(STUFF[id].name).replace(/cà phê | coffee/, "")).join(", ")}`)], "#f6efdc", "#3a2a20", 15);
  drawRecipe();

  // Cột kiên nhẫn đứng cạnh khách, cạn dần từ trên xuống
  const bar = new THREE.Group();
  const barBack = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.46), new THREE.MeshBasicMaterial({ color: "#1c2622" }));
  const barFill = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.43), new THREE.MeshBasicMaterial({ color: "#6fce7f" }));
  barFill.position.z = 0.004;
  bar.add(barBack, barFill);
  bar.position.set(4.6, 1.42, 11.03);
  bar.rotation.y = Math.PI / 2;
  bar.visible = false;
  World.scene.add(bar);

  // Ly đang pha
  const cup = new THREE.Group();
  cup.position.set(5.82, top, 11.35);
  World.scene.add(cup);
  const glass = new THREE.Mesh(can(0.07, 0.055, 0.2), new THREE.MeshLambertMaterial({ color: "#dff1f4", transparent: true, opacity: 0.18 }));
  glass.position.y = 0.1;

  function drawCup() {
    cup.clear();
    cup.visible = !!s;
    if (!s) return;
    cup.add(glass);
    s.cup.forEach((id, i) => {
      const layer = new THREE.Mesh(id === "da" ? block(0.075, 0.05, 0.075) : can(0.056, 0.053, 0.044), new THREE.MeshLambertMaterial({ color: STUFF[id].color }));
      layer.position.y = 0.026 + i * 0.045;
      layer.rotation.y = i;
      cup.add(layer);
    });
  }

  function drawBar() {
    bar.visible = !!s && !s.plan.first && (s.stage === "order" || s.stage === "pay");
    if (!bar.visible) return;
    barFill.scale.y = Math.max(0.01, s.patience / 100);
    barFill.position.y = -0.215 * (1 - barFill.scale.y);
    barFill.material.color.set(s.patience > 55 ? "#6fce7f" : s.patience > 25 ? "#f0b93f" : "#e5594b");
  }

  // ---------- Tiền vô ----------

  const time = (minutes) => [Math.floor(minutes / 60), Math.floor(minutes % 60)].map((n) => String(n).padStart(2, "0")).join(":");
  const nameOf = (who) => CONTENT.xom.names[who].split(" ").at(-1);
  const isPin = () => s.plan.trouble === "pin";
  const isTransfer = (pay) => pay !== "cash" && pay !== "fake";

  function drawScreens() {
    s.tx.sort((a, b) => b.time.localeCompare(a.time)); // mới nhất nằm trên
    speaker([isPin() ? "HẾT PIN" : s.heard ? vnd(s.heard) : "Đang nghe"], "#101513", isPin() ? "#e5594b" : s.heard ? "#6dff9c" : "#7f978b", 50);
    tablet(["Giao dịch của quán", ...s.tx.slice(0, 4).map((t) => `${t.time}  ${t.name}  +${vnd(t.amount)}`)], "#eef4f0", "#1b2d26", 19);
  }

  function arrive(amount) {
    s.got += amount;
    s.tx.unshift({ time: time(s.clock), name: nameOf(s.guest.who), amount });
    if (!isPin()) {
      s.heard = amount;
      Sound.play(amount < s.guest.drink.price / 2 ? "tingshort" : "ting");
      lamp.material.emissiveIntensity = 1.6;
      setTimeout(() => (lamp.material.emissiveIntensity = 0), 2500);
    }
    drawScreens();
    // Đang đứng nói chuyện với khách thì câu của loa hiện ngay trong khung
    if (!isPin() && isTalking() && s.atGuest) atGuest(heardText());
    syncWorld();
  }
  const heardAmount = () => vnd(s.heard) + (s.got > s.heard ? `, cộng lại là ${vnd(s.got)}` : "");
  const heardText = () => `Loa trên quầy: "Ting ting. Quán đã nhận ${heardAmount()}."`;

  // ---------- Khách vào, khách ra ----------

  async function enter(who) {
    const { g } = World.cast[who];
    g.position.set(1.2, 0, 7.6);
    g.visible = true;
    await World.walkTo(who, 1.2, 11.4);
    await World.walkTo(who, 4.55, 11.4);
  }
  async function leave(who) {
    World.cast[who].doing = "stand";
    await World.walkTo(who, 1.2, 12.3);
    // Khách này có thể đã quay lại mua ly khác trong lúc đi ra
    if (!s || s.guest.who !== who || s.stage === "done") World.cast[who].g.visible = false;
  }

  async function nextGuest() {
    endTalk();
    const mine = s;
    if (s.guest && s.stage === "done") leave(s.guest.who);
    s.i += 1;
    if (s.i === s.plan.guests.length) return finish();
    const guest = s.plan.guests[s.i];
    Object.assign(s, { guest, stage: "walk", cup: [], patience: 100, got: 0, wait: 0, heard: 0, calmed: false, hurt: false, grumbled: false, topUp: 0, said: "", atGuest: false });
    if (s.i) s.clock += s.step;
    drawCup();
    drawScreens();
    await enter(guest.who);
    if (s !== mine || s.guest !== guest) return; // đã bỏ ca giữa chừng
    World.cast[guest.who].g.rotation.y = Math.PI / 2;
    s.stage = "order";
    talk(guest.who, `"${guest.order}"`, [["endTalk", "Có liền"], ["recipes", "Món đó pha sao ta?"]]);
    syncWorld();
  }

  function finish() {
    const { lost, tips, mistakes, plan } = s;
    const advice = lines.advice[shiftAdvice(mistakes)];
    close();
    store.set("ting-ting-da-lam", true);
    work(run.game, lost, tips);
    Fun.count("ca");
    Sound.play("ting");
    const bill = [tips && `Khách cho thêm ${vnd(tips)}, em cầm luôn.`, lost && `Trừ ${vnd(lost)} tiền ly.`, bookLine()].filter(Boolean).join(" ");
    shiftOver(() => {
      World.goTo("quan");
      talk("vy", `Hết ca rồi. ${bill}<br>${plan.first ? "Vậy là em biết việc rồi đó. " : ""}${advice}<br>${Fun.boss()}`, [["endTalk", "Dạ, em cảm ơn chị"]]);
    });
  }

  function close() {
    clearInterval(ticker);
    s = null;
    drawCup();
    drawBar();
    for (const id of GUESTS) World.cast[id].g.visible = false;
  }

  // ---------- Đồng hồ: kiên nhẫn giảm dần, tiền tới sau một lúc ----------

  function tick() {
    if (isPaused()) return;
    if (s.stage !== "order" && s.stage !== "pay") return drawBar();
    if (s.stage === "pay") {
      s.wait += STEP;
      const { pay, drink, delay } = s.guest;
      const lost = s.sticker && isTransfer(pay); // mã dán đè: tiền đi vào túi người khác
      if (!s.got && isTransfer(pay) && !lost && s.wait >= delay) arrive(moneyIn(pay, drink.price));
      if (s.topUp && s.wait >= s.topUp) {
        s.topUp = 0;
        arrive(drink.price - s.got);
      }
    }
    if (!s.plan.first) {
      const seconds = s.stage === "order" ? 70 : 45;
      s.patience -= ((100 * STEP) / seconds) * (s.plan.trouble === "dong" ? 1.5 : 1);
    }
    drawBar();
    if (s.patience < 40 && !s.grumbled && !isTalking()) {
      s.grumbled = true;
      Fun.murmur(pickOne(HAI.guests.wait), s.guest.who);
    }
    if (s.patience <= 0) giveUp();
  }

  function giveUp() {
    const { pay, drink } = s.guest;
    const paid = s.got >= drink.price;
    const why = s.stage === "order" ? "order" : paid ? "real" : s.sticker && isTransfer(pay) ? "lost" : "fake";
    if (why !== "fake") blame("slow");
    done("vy", lines.left[why]);
  }

  // Lỗi nào cũng được xóm phong danh hiệu
  const FAME = { wrong: "phasai", hurt: "nghioan", fake: "matly", short: "matly", sticker: "matly" };
  function blame(mistake) {
    s.mistakes[mistake] = (s.mistakes[mistake] ?? 0) + 1;
    if (FAME[mistake]) Fun.count(FAME[mistake]);
  }

  // Xong với khách này: nghe câu cuối rồi mời khách sau
  function done(who, text) {
    s.stage = "done";
    s.atGuest = false;
    drawBar();
    talk(who, text, [["nextGuest", s.i + 1 < s.plan.guests.length ? "Mời khách tiếp theo" : "Hết khách rồi"]]);
    syncWorld();
  }

  // ---------- Nói chuyện tiền bạc ----------

  function atGuest(text = s.said) {
    s.said = text;
    if (s.guest.pay === "cash" || s.paidCash) return talk(s.guest.who, text, [["giveCup", "Nhận tiền, đưa ly"]]);
    talk(s.guest.who, s.plan.first && !s.got ? `${text}<br>Chị Vy nói nhỏ: "${lines.teachPay}"` : text, [
      ["giveCup", "Đưa ly"],
      ...(s.calmed || s.heard ? [] : [["calmGuest", lines.calm]]),
      ["doubtGuest", lines.doubt],
      ["lookCounter", "Nhìn lại trên quầy"],
    ]);
    s.atGuest = true;
  }

  function claimText() {
    const { drink, pay } = s.guest;
    if (pay === "cash") return `"${lines.cashPay} ${vnd(drink.price)} đây."`;
    return `"${lines.claim[s.i % lines.claim.length]}${isPin() ? ` Mình tên ${nameOf(s.guest.who)}, chuyển ${vnd(drink.price)}.` : ""}"`;
  }

  // Khách đưa hình giả: trong danh sách có sẵn một dòng na ná, nhìn vội là nhầm
  function addBait() {
    const { drink, bait, who } = s.guest;
    const old = bait === "old";
    s.tx.unshift({ time: time(s.clock - (old ? 50 : 3)), name: nameOf(who), amount: old ? drink.price : drink.price - 15000 });
  }

  return {
    get on() { return !!s; },
    get sticker() { return !!s?.sticker; },
    // Dòng chữ chỉ việc trên màn hình
    get clock() {
      return s && time(s.clock);
    },
    get goal() {
      const { guest, stage, plan } = s;
      if (stage === "walk") return "Khách đang vào quán";
      if (stage === "done") return "Xong ly này rồi";
      if (stage === "order") {
        const made = s.cup.length ? ` Trong ly: ${s.cup.map((id) => STUFF[id].name).join(", ")}` : "";
        const how = plan.first ? ` ${guest.drink.name} gồm ${guest.drink.need.map((id) => STUFF[id].name).join(", ")}, xong thì đưa cho khách.` : "";
        return `Khách: "${guest.order}"${how}${made}`;
      }
      if (guest.pay === "cash" || s.paidCash) return "Khách trả tiền mặt";
      const heard = isPin() ? "Loa hết pin, coi máy tính bảng" : s.heard ? `Loa vừa báo ${heardAmount()}` : "Loa chưa báo gì";
      return `${guest.drink.name}, giá ${vnd(guest.drink.price)}. ${heard}`;
    },
    start() {
      const plan = planShift(run.game, lines.drinks, !store.get("ting-ting-da-lam"));
      // Ca bốn tiếng, vô ca lúc nào tùy hôm nay còn mấy buổi. Mỗi khách trôi qua một khúc giờ.
      const clock = { sang: 7.5, chieu: 13, toi: 18, khuya: 18 }[timeOf(run.game)] * 60;
      const before = (ago, name, amount) => ({ time: time(clock - ago), name, amount });
      s = { plan, i: -1, guest: null, stage: "walk", cup: [], tips: 0, lost: 0, mistakes: {}, clock, step: Math.round(240 / plan.guests.length), heard: 0, sticker: plan.trouble === "dan", patience: 100 };
      s.tx = [before(18, "Bảo", 28000), before(33, "Nga", 25000), before(65, "Tín", 20000)];
      World.goTo("quay");
      drawCup();
      drawScreens();
      drawRecipe(); // người chơi có thể vừa đổi ngôn ngữ
      ticker = setInterval(tick, STEP * 1000);
      talk("vy", lines.hello[plan.first ? "first" : plan.trouble], [["nextGuest", "Dạ, em sẵn sàng"]]);
    },
    // Về trang đầu giữa chừng thì bỏ ca này, chưa mất buổi nào
    quit: () => s && close(),

    pour(id) {
      if (s.cup.includes(id)) return toast(`Ly đã có ${STUFF[id].name} rồi.`);
      s.cup.push(id);
      Sound.play({ da: "ice", duong: "spoon" }[id] ?? "pour");
      drawCup();
    },
    spill() {
      s.cup = [];
      drawCup();
    },
    serve() {
      const quality = judgeCup(s.cup, s.guest.drink.need);
      if (quality === "wrong") {
        blame("wrong");
        this.spill();
        Sound.play("wrong");
        if (!s.plan.first) s.patience = Math.max(5, s.patience - 12);
        return talk(s.guest.who, `"${pickOne(HAI.guests.wrong)} ${s.guest.order}"`, [["endTalk", "Xin lỗi, mình làm lại liền"], ["recipes", "Coi công thức"]]);
      }
      Object.assign(s, { stage: "pay", quality, patience: Math.min(100, s.patience + 45), wait: 0, paidCash: false });
      if (s.guest.pay === "fake") addBait();
      if (s.guest.pay !== "cash") World.cast[s.guest.who].doing = "show";
      drawScreens();
      atGuest(claimText());
    },
    give() {
      const { pay, drink, who } = s.guest;
      const gone = s.sticker && isTransfer(pay);
      if (pay === "cash" || s.paidCash || s.got >= drink.price) {
        if (pay === "cash" || s.paidCash) Sound.play("coin");
        if (s.hurt) return done(who, `"${lines.thanksHurt}"`);
        s.tips += tipFor(s.quality, s.patience);
        return done(who, `"${pickOne([...lines.thanks, ...HAI.guests.thanks])}"`);
      }
      Sound.play("wrong");
      if ((pay === "real" || pay === "slow") && !gone) {
        blame("hasty"); // tiền vẫn tới, chỉ là may
        s.tx.unshift({ time: time(s.clock), name: nameOf(who), amount: drink.price });
        return done("vy", lines.hasty);
      }
      s.lost += drink.price - (gone ? 0 : moneyIn(pay, drink.price));
      blame(gone ? "sticker" : pay);
      done("vy", gone ? lines.stolenSticker : pay === "short" ? lines.stolenShort : lines.stolen);
    },
    calm() {
      s.calmed = true;
      s.patience = Math.min(100, s.patience + 35);
      const { pay } = s.guest;
      atGuest(`"${lines.calmed[pay === "fake" ? "fake" : s.sticker ? "lost" : "real"]}"`);
    },
    doubt() {
      const { pay, drink, who, cash } = s.guest;
      if (pay === "fake") {
        if (!cash) return done(who, `"${pickOne(HAI.guests.fake)}"<br>"${lines.caught.leave}"`);
        s.paidCash = true;
        return atGuest(`"${lines.caught.cash}"`);
      }
      if (pay === "short" && s.got && s.got < drink.price) {
        if (!s.topUp) s.topUp = s.wait + 2.5;
        return atGuest(`"${lines.topUp}"`);
      }
      s.hurt = true;
      if (!s.sticker) blame("hurt");
      atGuest(`"${lines.hurt[s.got ? "paid" : s.sticker ? "lost" : "early"]}"`);
    },
    look() {
      endTalk();
      s.atGuest = false;
    },
    // Quay lại nói tiếp với khách
    back() {
      if (s.stage === "pay") return atGuest(!isPin() && s.heard ? heardText() : s.said);
      endTalk();
    },
    recipes() {
      const list = lines.drinks.map((d) => `${d.name}: ${d.need.map((id) => STUFF[id].name).join(", ")}`).join("<br>");
      s.atGuest = false;
      talk("", list, [["backToGuest", "Nhớ rồi"]], "Công thức dán trên quầy");
    },
    tablet() {
      const list = s.tx.slice(0, 6).map((t) => `${t.time}, ${t.name}: +${vnd(t.amount)}`).join("<br>");
      s.atGuest = false;
      talk("", list, [["backToGuest", "Đặt máy xuống"]], `Giao dịch của quán, bây giờ là ${time(s.clock)}`);
    },
    code() {
      s.atGuest = false;
      const peel = s.sticker ? [["peelQr", "Gỡ miếng dán ra"]] : [];
      talk("", s.sticker ? lines.sticker : lines.noSticker, [...peel, ["backToGuest", "Quay lại với khách"]], "Bảng mã trên quầy");
    },
    peel() {
      s.sticker = false;
      Sound.play("paper");
      peelSticker(run.game);
      // Khách đang đợi đã trả tiền vào mã giả: quán mời ly này. Khách đưa hình giả thì vẫn chưa trả gì.
      if (s.stage === "pay" && isTransfer(s.guest.pay)) {
        s.got = s.guest.drink.price;
        s.said = `"${lines.treated}"`;
      }
      talk("vy", lines.peeled, [["backToGuest", "Dạ, để em làm tiếp"]]);
    },
    next: nextGuest,

    // Các món bấm được khi đang đứng quầy
    things() {
      const at = (stage) => () => s?.stage === stage;
      const busy = () => s?.stage === "order" || s?.stage === "pay";
      for (const [id, x] of Object.entries(STUFF)) World.thing("Lấy " + x.name, [5.75, top - 0.02, x.z], [0.28, 0.3, 0.3], "pour", id, at("order"));
      World.thing("Đổ đi, làm lại", [5.82, top - 0.02, 11.35], [0.2, 0.26, 0.36], "spill", "", () => s?.stage === "order" && s.cup.length > 0);
      World.thing("Đưa ly cho khách", [4.55, 0.6, 11.4], [0.6, 1.2, 0.9], "serve", "", () => s?.stage === "order" && s.cup.length > 0);
      World.thing("Nói chuyện với khách", [4.55, 0.6, 11.4], [0.6, 1.2, 0.9], "backToGuest", "", at("pay"));
      World.thing("Xem giao dịch trên máy tính bảng", [5.32, top - 0.02, 10.9], [0.2, 0.24, 0.34], "tablet", "", busy);
      World.thing("Xem bảng mã của quán", [5.35, top - 0.02, 12.95], [0.26, 0.4, 0.34], "qrStand", "", busy);
      World.thing("Xem giấy công thức", [5.9, top - 0.02, 12.05], [0.14, 0.06, 0.2], "recipes", "", busy);
    },
  };
})();
