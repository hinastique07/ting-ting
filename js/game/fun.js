// Phần lầy: câu chữ nằm ở hai.js, file này lo lúc nào thì hiện ra.
// Không đụng tới luật chơi: tắt hết phần này đi thì game vẫn chạy đủ. Riêng ổ bánh mì có trừ tiền thật.

const Fun = (() => {
  const murmurEl = document.getElementById("murmur");
  const PRICE = 15000; // một ổ bánh mì
  const any = (list) => list[Math.floor(Math.random() * list.length)];
  const chance = (p) => Math.random() < p;

  // ---------- Câu nói chen ngang ở dưới màn hình ----------

  // who để trống thì là bạn đang nghĩ thầm
  function murmur(text, who) {
    if (!text) return;
    clearTimeout(murmur.timer);
    const name = CONTENT.people[who]?.name ?? CONTENT.xom.names[who];
    murmurEl.innerHTML = name ? `<img src="${portrait(who)}" alt=""><p><b>${name}</b>${text}</p>` : `<p>${text}</p>`;
    murmurEl.className = name ? "voice" : "";
    murmurEl.hidden = false;
    if (name) Sound.speak(who, text);
    murmur.timer = setTimeout(() => (murmurEl.hidden = true), 2200 + text.length * 45);
  }

  // Đọc lần lượt từng câu. Hết thì quay lại từ đầu, hoặc dừng ở câu cuối nếu stay = true.
  const turns = {};
  function next(name, list, stay = false) {
    const i = (turns[name] = (turns[name] ?? -1) + 1);
    return list[stay ? Math.min(i, list.length - 1) : i % list.length];
  }
  // Người đã cắt liên lạc thì thôi không chọc nhau nữa
  const line = (l) => {
    if (typeof l === "string") return murmur(l);
    if (!run.game.gone.includes(l.who)) murmur(l.text, l.who);
  };

  // ---------- Danh hiệu ----------

  const SAVE_AS = "ting-ting-danh-hieu";
  let saved; // danh hiệu của mọi ván trước, đọc từ máy khi cần lần đầu
  const won = () => (saved ??= store.get(SAVE_AS) ?? []);
  // Đếm tới mốc nào thì được danh hiệu nào
  const GOALS = { te: { 1: "te_1", 5: "te_5" }, da: { 20: "da_20" }, cho: { 20: "vuot_cho_20" }, cua: { 3: "go_cua_het" }, vit: { 10: "vit_10" }, phasai: { 3: "pha_sai_3" }, matly: { 1: "dua_ly_khong_tien" }, nghioan: { 3: "nghi_oan_3" }, cakhia: { 3: "ca_khia_5" }, ban: { 7: "ban_7", 10: "ban_10" }, bien: { [HAI.signs.length]: "doc_het_bien" }, nguon: { 12: "bam_nguon_lien_tuc" }, xe: { 1: "xe_1" }, gau: { 1: "gau_1" }, an: { 8: "an_8" }, hoc: { 1: "hoc_1", 20: "hoc_20" } };

  // quiet: chỉ ghi lại, không hiện lên (dùng lúc tổng kết)
  function award(when, quiet) {
    const title = HAI.titles.find((t) => t.when === when);
    if (!title || !run || run.awards.includes(when)) return;
    run.awards.push(when);
    if (!won().includes(when)) {
      won().push(when);
      store.set(SAVE_AS, won());
    }
    if (quiet) return;
    Sound.play("badum");
    // Đợi câu đùa trước đó đọc xong rồi mới khoe
    setTimeout(() => {
      murmur(`<b>Danh hiệu mới: ${title.name}</b>${title.text}`);
      murmurEl.className = "award";
    }, 1600);
  }
  function count(what) {
    if (!run) return;
    const n = (run.fun[what] = (run.fun[what] ?? 0) + 1);
    if (GOALS[what]?.[n]) award(GOALS[what][n]);
  }

  // Trang xem danh hiệu ở màn hình đầu
  function awardsPage() {
    show(`<section class="page"><h1 tabindex="-1">Danh hiệu, ${won().length} trên ${HAI.titles.length}</h1>
      <ul class="awards">${HAI.titles.map((t) => (won().includes(t.when) ? `<li class="got"><b>${t.name}</b>${t.text}</li>` : `<li>${t.name}</li>`)).join("")}</ul>
      <p class="small">Khung nét đứt là chưa lấy được. Làm sao để lấy thì cứ nghịch, xóm này chịu được.</p>
      ${button("title", "Về trang đầu", "", "main")}</section>`);
  }

  // ---------- Trò trong thế giới 3D ----------

  // Bị xe quệt: tài xế xin lỗi trước, rồi nhắc nhau cách qua đường
  function driver() {
    const [sorry, tip] = [next("xinloi", HAI.bump.sorry), next("nhacxe", HAI.bump.tip)];
    setTimeout(() => (murmur(`<b>Bác tài</b>${sorry}`), Sound.speak("khach3", sorry)), 1500);
    setTimeout(() => run && murmur(tip), 5600);
  }
  const KICKS = ["ghe", "dep", "lon", "bong"];
  function onGag(kind) {
    if (!run) return;
    if (kind === "slip") return count("te"), line(next("slip", HAI.slip));
    if (kind === "bump") return count("xe"), driver();
    if (kind === "duck") return count("vit"), line(next("duck", HAI.duck));
    if (kind === "rooster") return line(next("rooster", HAI.rooster));
    if (kind === "fetch") return Sound.play("bark"), World.dogTrick("moi", 3), closer(2), count("nhatbong"), line(next("fetch", HAI.abi.fetch));
    if (kind === "edge") return line(next("edge", HAI.edge));
    if (kind === "steal") return line(next("steal", HAI.steal));
    if (kind === "alarm") return line(next("alarm", HAI.alarm));
    if (kind === "goal") {
      Sound.play("win");
      count("ban");
      return line(HAI.goal[(run.fun.ban - 1) % HAI.goal.length]);
    }
    if (KICKS.includes(kind)) {
      count("da");
      if (murmurEl.hidden && chance(0.45)) line(next("kick", HAI.kick));
    }
  }

  // Chỗ dán từng tấm biển (at trong hai.js): x, y, z, hướng mặt biển, rộng, cao, kiểu giấy
  const FACING = { E: Math.PI / 2, W: -Math.PI / 2, N: 0, S: Math.PI };
  const PAPER = {
    giay: { bg: "#f8f3e2", fg: "#26323a" }, vang: { bg: "#ffe37a", fg: "#4a2a10" }, hong: { bg: "#ffc9d4", fg: "#7a1f3a" }, cacton: { bg: "#c89b62", fg: "#3a2010" },
    do: { bg: "#c32f35", fg: "#fff2c4" }, xanh: { bg: "#1f5f88", fg: "#ffffff" }, son: { bg: "transparent", fg: "#a3231f" }, phan: { bg: "transparent", fg: "#f7f4ea" },
  };
  function hangSigns(ready) {
    HAI.signs.forEach(({ lines, look, at: [x, y, z, facing, w, h, paper] }, i) => {
      World.sign(lines.map((l) => [l, 1]), x, y, z, w, h, FACING[facing], { ...PAPER[paper], lit: false, hand: true, tilt: ((i * 7) % 5 - 2) * 0.022, weight: 800 });
      const flat = facing === "E" || facing === "W";
      World.thing("Đọc", [x, y - h / 2, z], flat ? [0.2, h, w] : [w, h, 0.2], "readSign", i, ready);
    });
  }

  function setUp() {
    if (!World.ok) return;
    World.onGag(onGag);
    const ready = () => !!run && !run.intro && !run.scene && !Shift.on;
    hangSigns(ready);
    World.sign([["T1", 2.4], ["PHÒNG 04 ỦNG HỘ", 0.7, "#ffffff"]], -7.17, 1.95, 19.55, 0.6, 0.8, FACING.E, { bg: "#17181d", fg: "#e0313b", lit: false, frame: false });
    // Mật mã của game đời cũ
    const CODE = "ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight".split(" ");
    let typed = 0;
    addEventListener("keydown", (e) => {
      typed = e.code === CODE[typed] ? typed + 1 : Number(e.code === CODE[0]);
      if (typed < CODE.length || !run) return;
      typed = 0;
      World.gags.befriend();
      Sound.play("rooster");
      murmur(HAI.ma_cu);
      award("ma_cu");
    });
    [["01", 11.2], ["02", 13.4], ["03", 15.6]].forEach(([room, z]) => World.thing(`Gõ cửa phòng ${room}`, [-2.32, 0.5, z], [0.24, 1.5, 0.95], "knockDoor", room, ready));
    const stare = (label, at, size, id) => World.thing(label, at, size, "stare", id, ready);
    stare("Mở nồi cơm", [-5.98, 0.7, 22.6], [0.4, 0.35, 0.4], "noicom");
    stare("Mở tủ quần áo", [-6.55, 0.2, 21.55], [1, 1.4, 0.7], "tuquanao");
    stare("Mở laptop", [-4.78, 0.74, 17.5], [0.45, 0.32, 0.35], "laptop");
    stare("Nhìn thùng rác", [1.98, 0, 36.2], [0.55, 0.9, 0.6], "thungrac");
    stare("Nhìn góc thờ nhỏ", [8, 0, 14.55], [0.5, 0.6, 0.55], "banthogoc");
    stare("Hỏi chú xe ôm", [5.1, 0.3, 40.2], [0.8, 1.5, 0.8], "xeom");
    stare("Hỏi chú câu cá", [1.6, 0, -4.15], [0.8, 1.5, 0.8], "cauca");
    stare("Nhìn xuống kênh", [-1.6, 0.2, -5], [2.6, 1, 0.5], "kenh");
    stare("Coi giờ xe buýt", [9, 0.5, 50.9], [2.6, 1.7, 0.3], "xebuyt");
    stare("Ngó nồi hủ tiếu", [18.4, 0.5, 49.9], [1.6, 1.4, 0.8], "hutieu");
    stare("Đọc chữ khắc trên cây", [-4.2, 0.4, 60.5], [0.5, 1.8, 0.5], "cayphuong");
    for (const [x, z] of [[1.72, 15.85], [1.62, 20.35], [-1.78, 31.5], [-1.76, 33.3]]) stare("Soi gương xe", [x, 0.85, z + 0.4], [0.7, 0.55, 0.5], "guong_xemay");
    World.movingThing("Bắt con gà", World.cock, 0.75, 0.75, "catchCock", "", ready);
    World.movingThing("Chơi với Abi", World.dog, 0.8, 0.85, "abi", "", ready);
    World.movingThing("Hỏi mua bánh mì", World.vendor, 1.0, 1.75, "askBread", "", ready);
  }

  // ---------- Nói chuyện ----------

  // Trò đùa kéo dài chín tháng: mỗi tháng mỗi người một câu, nói lần đầu gặp trong tháng
  function gag(who) {
    const g = run.game;
    if (g.mode !== "long") return null;
    const month = monthOf(g.week);
    const mine = HAI.gag.filter((x) => x.ai === who && !run.gags.includes(`${x.id}-${month}`));
    if (!mine.length) return null;
    run.gags.push(`${mine[0].id}-${month}`);
    return mine[0].months[month] ?? null;
  }
  const bye = (who) => (HAI.reply[who] ? any(HAI.reply[who]) : "Chào nha, mình đi đây");

  function met(who) {
    run.fun.gap ??= [];
    if (!run.fun.gap.includes(who)) run.fun.gap.push(who);
    if (["linh", "khang", "vy", "quan", "bac", "co"].every((p) => run.fun.gap.includes(p))) award("noi_voi_moi_nguoi");
  }

  // ---------- Cà khịa kẻ lừa ----------

  // Chỉ khi đã biết chắc là giả, và người nhắn đúng là kẻ lừa chứ không phải bạn mình đang bị lừa
  const canTroll = (d) => !d.real && d.kind !== "victim" && run.game.cases[d.id].known && !run.game.cases[d.id].trolled;
  const trollNow = (key) => run.seen.find((d) => threadOf(d) === key && run.game.cases[d.id].troll);

  function trollPanel(d) {
    const { script, round } = run.game.cases[d.id].troll;
    const { me } = scriptOf(d, script).rounds[round];
    return `<p class="hint wide">Hiệp ${round + 1} trên 3. Trả lời sao cho hắn tốn thời gian nhất.</p>${me.map((text, i) => button("trollSay", text, `${d.id}:${i}`, "wide")).join("")}`;
  }
  const scriptOf = (d, i) => {
    const { scripts } = HAI.troll.find((t) => t.khuon === d.tpl);
    return scripts[i % scripts.length];
  };
  function trollStart(id) {
    const d = caseById(id);
    const c = run.game.cases[id];
    run.fun.kich = (run.fun.kich ?? 0) + 1;
    c.troll = { script: run.fun.kich - 1, round: 0 };
    replyIn(threadOf(d), scriptOf(d, c.troll.script).open);
  }
  function trollSay(arg) {
    const [id, pick] = arg.split(":");
    const d = caseById(id);
    const c = run.game.cases[id];
    const key = threadOf(d);
    const script = scriptOf(d, c.troll.script);
    const { me, them } = script.rounds[c.troll.round];
    say(key, "me", me[pick]);
    c.troll.round += 1;
    if (c.troll.round < script.rounds.length) return replyIn(key, them[pick]);
    say(key, "them", them[pick]);
    say(key, "them", script.end);
    say(key, "note", script.system);
    run.unread = run.unread.filter((k) => k !== key);
    delete c.troll;
    c.trolled = true;
    if (isWaiting(run.game, d)) refuse(run.game, d);
    count("cakhia");
    threadApp(key);
    murmur(next("after", HAI.after));
  }

  // ---------- Rác trong điện thoại ----------

  // Mỗi tuần thêm một thông báo vô tri, ba tuần thì nhóm xóm trọ rộn lên một lần
  function weekly() {
    const g = run.game;
    if (g.mode !== "long") return;
    const note = HAI.notify[(g.week * 5 + g.seed) % HAI.notify.length];
    if (g.week % 2 === 0) {
      const p = HAI.posts[(g.week / 2 + g.seed) % HAI.posts.length];
      run.feed.unshift([p.who, p.text, p.comments]);
    } else run.news.push(["settings", note.app, note.text, "home", ""]);
    if (g.week % 4 === 2) {
      run.chats.nhom = (run.chats.nhom ?? []).slice(-60);
      for (const { who, text } of HAI.group[Math.floor(g.week / 4) % HAI.group.length]) say("nhom", "other", text, CONTENT.people[who]?.name ?? CONTENT.xom.names[who] ?? who);
      if (!run.unread.includes("nhom")) run.unread.push("nhom");
    }
    run.adDue = chance(0.4);
  }
  // Quảng cáo bật lên, nút tắt chạy trốn hai lần rồi mới chịu thua
  function maybeAd() {
    if (!run?.adDue) return;
    run.adDue = false;
    const ad = HAI.ads[Math.floor(Math.random() * HAI.ads.length)];
    screenEl.insertAdjacentHTML("beforeend", `<div class="ad" role="dialog" aria-label="Quảng cáo"><span class="tag">Quảng cáo</span><b>${ad.from}</b><p>${ad.text}</p><button class="close-ad" data-act="closeAd" data-arg="0">${ad.close}</button></div>`);
  }

  // ---------- Abi ----------

  const trust = () => run.fun.than ?? 0; // Abi thân với bạn tới đâu
  const closer = (n) => (run.fun.than = Math.min(20, trust() + n));
  function abiMenu(text) {
    const { tricks } = HAI.abi;
    talk("", text, [
      ["abiPet", "Vuốt đầu"],
      ...(run.fun.bread ? [["abiFeed", "Cho ăn bánh mì"]] : []),
      ...tricks.map((x) => ["abiTrick", x.name, x.id]),
      ["abiBall", "Ném bóng"], ["abiSniff", "Đánh hơi đi"], ["abiWalk", World.dogFollows ? "Ở lại đây nha" : "Đi theo mình"], ["endTalk", "Thôi, chào Abi"],
    ], moodOf());
    talkEl.classList.add("abi");
    talkEl.querySelector("h2").insertAdjacentHTML("afterend", `<div class="love"><i></i></div>`);
    if (!run.fun.xoa) talkEl.querySelector(".line").insertAdjacentHTML("afterend", `<p class="hint">${HAI.abi.rub[Number(isTouch)]}</p>`);
    showLove();
    World.face("abi");
  }

  // Xoa trực tiếp lên Abi: giữ chuột (hoặc ngón tay) rồi kéo qua người nó. Thanh tim đầy thì thân thêm một bậc.
  // Mỗi tuần nó ngứa một chỗ khác. Gãi trúng chỗ thì tim đầy nhanh gấp ba.
  const ITCHY = ["tai", "cam", "lung", "dau"];
  let love = 0, hand = null, lastZone = "", nextRub = 0, nextHeart = 0, said = 0;
  const playing = () => !!run && !talkEl.hidden && talkEl.classList.contains("abi");
  const showLove = () => talkEl.querySelector(".love i")?.style.setProperty("width", love * 100 + "%");
  const sayAbi = (text) => { const el = talkEl.querySelector(".line"); if (el) (el.textContent = text), (said = performance.now()); };
  function rubAbi(e, first) {
    const zone = World.petDog(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2));
    const moved = hand ? Math.min(60, Math.hypot(e.clientX - hand.x, e.clientY - hand.y)) : 0, now = performance.now();
    hand = { x: e.clientX, y: e.clientY };
    if (!zone) return;
    const { pet, itch, belly } = HAI.abi, scratch = zone === ITCHY[run.game.week % ITCHY.length];
    if (first && zone === "mui") return Sound.play("sniff"), World.dogPuff("a"), World.dogTrick("run", 1), sayAbi(next("petmui", pet.mui));
    if (first && zone === "chan") return trust() < 2 ? sayAbi(next("petchan", pet.chan)) : act("abiTrick", "battay");
    if (zone !== lastZone && (now - said > 1600 || !lastZone) && pet[zone]) sayAbi(next("pet" + zone, pet[zone]));
    lastZone = zone;
    if (zone === "duoi" || !moved) return;
    if (now > nextRub) (nextRub = now + 190), Sound.play("rub");
    if (now > nextHeart) (nextHeart = now + (scratch ? 130 : 320)), World.dogPuff("tim");
    love += (moved / 2600) * (scratch ? 3 : zone === "bung" ? 2 : 1);
    if (love >= 1) {
      love = 0;
      count("cho");
      closer(scratch ? 2 : 1);
      Sound.play("whine");
      World.dogPuff("tim", 7);
      run.fun.xoa = true;
      talkEl.querySelector(".hint")?.remove();
      talkEl.querySelector("h2").textContent = moodOf();
      if (zone !== "bung" && trust() >= 3 && !scratch) World.dogTrick("lan", 9), sayAbi(belly);
      else sayAbi(scratch ? itch : next("dog", HAI.dog));
    }
    showLove();
  }
  const moodOf = () => `Abi, ${HAI.abi.mood[Math.min(HAI.abi.mood.length - 1, Math.floor(trust() / 5))]}`;
  // Màn hình đầu cũng chọc Abi được: bấm một cái nó làm một trò
  worldEl.addEventListener("pointerdown", (e) => {
    if (run || !World.ok || !World.petDog(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2))) return;
    World.dogPuff("tim", 4);
    World.dogTrick(next("daugame", ["battay", "xoay", "sua", "lan", "moi", "xin"]), 3);
    Sound.play("bark");
  });
  worldEl.addEventListener("pointerdown", (e) => playing() && e.button === 0 && (worldEl.setPointerCapture(e.pointerId), (hand = null), (lastZone = ""), rubAbi(e, true)));
  worldEl.addEventListener("pointermove", (e) => playing() && hand && rubAbi(e, false));
  for (const kind of ["pointerup", "pointercancel"]) worldEl.addEventListener(kind, () => (hand = null));

  const actions = {
    awards: awardsPage,
    readSign(i) {
      const { look, lines } = HAI.signs[i];
      murmur(look ?? lines.join(" "));
      run.fun.doc ??= [];
      if (!run.fun.doc.includes(i)) run.fun.doc.push(i), count("bien");
    },
    knockDoor(room) {
      Sound.play("knock");
      const lines = HAI.knock[room];
      const text = next("cua" + room, lines, true);
      setTimeout(() => murmur(`<b>Phòng ${room}</b>${text}`), 750);
      if (turns["cua" + room] === lines.length - 1) count("cua");
    },
    stare(id) {
      if (id === "tuquanao" || id === "noicom") Sound.play("click");
      murmur(next(id, HAI.look[id]));
    },
    catchCock() {
      World.gags.cock.panic = 0;
      World.gags.scare();
      murmur(next("ganong", HAI.look.ganong));
    },
    abi: () => abiMenu(next("abi", HAI.abi.hello)),
    // Huýt sáo một cái, đang ở đâu nó cũng chạy tới
    callAbi() {
      if (!canWalk() || !World.ok || run.intro || run.scene || Shift.on) return;
      Sound.play("whistle");
      const from = World.dog.position.distanceTo(new THREE.Vector3(World.me.x, 0, World.me.z));
      const ok = World.callDog(() => {
        const far = World.dog.position.distanceTo(new THREE.Vector3(World.me.x, 0, World.me.z)) > 2.2;
        if (far) return murmur(HAI.abi.far);
        Sound.play("bark");
        if (from > 4) murmur(next("goi", HAI.abi.call));
      });
      if (!ok) murmur(HAI.abi.busy);
    },
    abiPet() {
      count("cho");
      closer(1);
      Sound.play("bark");
      const text = next("dog", HAI.dog);
      World.dogTrick(turns.dog % HAI.dog.length ? "ngoi" : "lan", 5);
      abiMenu(text);
    },
    abiFeed() {
      run.fun.bread = false;
      World.dogBeg(false);
      closer(3);
      World.dogPuff("tim", 4);
      World.dogTrick("an", 4);
      Sound.play("munch");
      abiMenu(next("chobanhmi", HAI.feed));
    },
    // Chưa đủ thân thì nó giả bộ không hiểu
    abiTrick(id) {
      const trick = HAI.abi.tricks.find((x) => x.id === id);
      if (trust() < trick.need) {
        World.dogTrick(next("abiche", ["ngoi", "duoi", "gai"]), 3);
        World.dogHuh();
        return abiMenu(next("no" + id, trick.no));
      }
      World.dogTrick(id, id === "xoay" ? 2.4 : 5);
      if (id === "sua" || id === "xoay") Sound.play("bark");
      run.fun.mon ??= [];
      if (!run.fun.mon.includes(id)) run.fun.mon.push(id), closer(1), World.dogPuff("tim", 3);
      if (run.fun.mon.length === HAI.abi.tricks.length) award("abi_du_mon");
      abiMenu(next("yes" + id, trick.yes));
    },
    abiBall() {
      endTalk();
      if (["phong", "quan", "tiem"].includes(place)) return murmur(HAI.abi.indoor);
      if (!World.gags.throwBall()) return murmur(HAI.abi.busy);
      World.look(0, 0);
      Sound.play("boing");
    },
    // Hôm nay trong hẻm có món gì lạ thì Abi dắt tới, không thì nó dắt đi coi kho dép
    abiSniff() {
      endTalk();
      const odd = World.ODDS[oddNow(run.game)];
      const [x, , z] = odd && run.game.slots ? odd.at : [1.2, 0, 35];
      Sound.play("sniff");
      murmur(HAI.abi.sniff);
      World.dogGo(Math.max(-1.7, Math.min(1.7, x)), z, () => {
        Sound.play("bark");
        World.dogTrick("ngoi", 12);
        murmur(odd ? HAI.abi.found : next("kho", HAI.abi.stash));
      });
    },
    abiWalk() {
      const stay = World.dogFollows;
      endTalk();
      World.dogFollow(stay ? 0 : 600);
      if (stay) World.dogTrick("ngoi", 6);
      Sound.play("bark");
      murmur(stay ? HAI.abi.stay : next("dao", HAI.abi.walk));
    },
    askBread() {
      met("co");
      talk("co", gag("co") ?? next("co", HAI.small.co), [["buyBread", `Mua một ổ, ${vnd(PRICE)}`], ["endTalk", bye("co")]]);
    },
    buyBread() {
      if (run.game.money < PRICE) return talk("co", HAI.noMoney, [["endTalk", "Dạ, con đi làm đã"]]);
      move(run.game, -PRICE, "Bánh mì");
      Sound.play("coin");
      World.dogBeg(true);
      run.fun.bread = true;
      count("banhmi");
      talk("co", next("banhmi", HAI.bread), [["endTalk", "Con cảm ơn cô"]]);
      syncWorld();
    },
    troll: trollStart,
    trollSay,
    closeAd(times) {
      const ad = screenEl.querySelector(".ad");
      if (Number(times) >= 2) return ad.remove();
      Sound.play("squeak");
      const el = ad.querySelector(".close-ad");
      el.dataset.arg = Number(times) + 1;
      el.dataset.spot = Number(times) + 1;
    },
  };

  // Bỏ ngang giữa chừng thì không được nói chuyện cuối năm
  const early = () => run.game.mode === "long" && run.game.week < RULES.climaxWeek;
  // Bảng thành tích cuối năm: vài dòng hợp với ván này nhất, rồi tới danh hiệu vừa lấy được
  function summary() {
    const g = run.game;
    const { fun } = run;
    const sum = (fn) => run.seen.reduce((n, d) => n + fn(d, g.cases[d.id]), 0);
    const falls = sum((d, c) => Number(!d.real && c.paid > 0));
    // Trả về số để điền vào chỗ {n}, hoặc 0 là không hợp
    const fits = {
      cakhia: fun.cakhia, ban: fun.ban >= 3 && fun.ban, te: fun.te >= 3 && fun.te, phasai: fun.phasai >= 5 && fun.phasai, banhmi: fun.banhmi >= 5 && fun.banhmi,
      nghioan: fun.nghioan >= 2 && fun.nghioan, da: fun.da >= 10 && fun.da, ca: fun.ca >= 50, me: fun.me >= 9, hoilai: sum((d, c) => c.checked.length) >= 15 && sum((d, c) => c.checked.length),
      nhactin: falls > 0 && g.warned.length, sach: g.mode === "long" && !falls && run.ending !== "lost", baotin: g.warned.length >= 3, giau: g.money >= 3000000, ngheo: g.money >= 15000 && g.money < 100000,
      khang: g.points?.khang >= 80, quan: g.points?.quan >= 80, dongdu: g.mode === "long" && !g.gone.length, dep: true,
    };
    const lines = Object.keys(fits).filter((id) => fits[id]).map((id) => HAI.endings.find((x) => x.id === id).text.replaceAll("{n}", fits[id])).filter((t) => !early() || !/năm/.test(t));
    return `${lines.length ? `<h2>Xóm trọ tổng kết về bạn</h2><ul class="rows plain">${[...lines.slice(0, -1).slice(0, 4), lines.at(-1)].map((t) => `<li>${t}</li>`).join("")}</ul>` : ""}
      ${gotAwards()}`;
  }
  function gotAwards() {
    const got = run.awards.map((when) => HAI.titles.find((t) => t.when === when)).filter(Boolean);
    return got.length ? `<h2>Danh hiệu trong ván này</h2><ul class="awards">${got.map((t) => `<li class="got"><b>${t.name}</b>${t.text}</li>`).join("")}</ul>` : "";
  }
  // Chấm danh hiệu theo cả ván, gọi khi tới kết cục
  function judge(kind) {
    const g = run.game;
    const falls = run.seen.filter((d) => !d.real && g.cases[d.id].paid).length;
    if (falls >= 3) award("bi_lua_3", true);
    if (run.ending === "asked") award("hoi_nguoc", true);
    if (Story.readRight() >= 3) award("doc_vi", true);
    const judged = run.seen.filter((d) => g.cases[d.id].outcome);
    if (kind === "quick" && judged.length && judged.every((d) => (g.cases[d.id].outcome === "helped") === d.real)) award("dung_ca_ba", true);
    if (!falls && !early() && run.ending !== "lost" && g.mode === "long") award("khong_bi_lua", true);
    if (g.secretsUsed.includes("me")) award("xac_minh_ca_me", true);
    if (kind === "broke" || !g.money) award("het_tien", true);
    if (g.money >= 5000000) award("giau_nhat", true);
    if (World.ok && g.mode === "long" && !run.fun.gap?.length) award("khong_noi_voi_ai", true);
  }

  return {
    actions, setUp, murmur, count, award, gag, bye, met, canTroll, trollNow, trollPanel, weekly, maybeAd, summary, gotAwards, judge,
    hush: () => (murmurEl.hidden = true),
    loading: () => any(HAI.loading),
    momExtra: () => HAI.mom[(run.game.week + run.game.seed) % HAI.mom.length],
    relief: () => any(HAI.climaxAfter.filter((t) => !run.game.gone.some((p) => t.startsWith(people[p].name)))) ?? "",
    small: (who) => HAI.small[who] && next("small" + who, HAI.small[who]),
    boss: () => any(HAI.vyBoss),
    lookAgain: (id) => next(id, HAI.look[id.toLowerCase()]),
    awardsLabel: () => `Danh hiệu, ${won().length} trên ${HAI.titles.length}`,
  };
})();
Fun.setUp();
