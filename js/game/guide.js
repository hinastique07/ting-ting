// Hướng dẫn chơi: bảng phím ở góc trái, và mấy tấm thẻ dạy từng bước cho người mới.
// Mỗi bước tự canh xem người chơi làm được chưa. Làm được thì đánh dấu xong rồi sang bước sau, không cần bấm Tiếp.

const Guide = (() => {
  const keysEl = document.getElementById("keys"), cardEl = document.getElementById("guide");

  // ---------- Hình phím bấm ----------

  // Một phím như trên bàn phím thật. code: mã phím, để lúc bấm thì đúng phím đó lún xuống
  const cap = (face, code, size = "") => `<kbd class="cap ${size}" data-key="${code}">${face}</kbd>`;
  const WASD = `<span class="wasd">${cap("W", "KeyW")}${cap("A", "KeyA")}${cap("S", "KeyS")}${cap("D", "KeyD")}</span>`;
  const SPACE = cap(`<svg viewBox="0 0 40 10" aria-label="Phím cách"><path d="M3 2v5h34V2"/></svg>`, "Space", "space");
  const SHIFT = cap("⇧ Shift", "ShiftLeft", "wide"), CTRL = cap("Ctrl", "ControlLeft", "wide");
  // Con chuột. what: move (rê qua lại) hay click (nút trái sáng lên)
  const mouse = (what) =>
    `<svg class="mouse ${what}" viewBox="0 0 64 48" aria-hidden="true"><path class="side" d="M10 17l-7 7 7 7M54 17l7 7-7 7"/><rect x="19" y="3" width="26" height="41" rx="13"/><path class="left" d="M32 3a13 13 0 0 0-13 13v4h13z"/><path class="split" d="M32 3v17M19 20h26"/><rect class="wheel" x="30" y="8" width="4" height="8" rx="2"/></svg>`;
  // Màn cảm ứng: vòng tròn cần gạt, nút tròn có chữ, ngón tay vuốt
  const round = (label) => `<i class="tap">${label}</i>`;
  const STICK = `<i class="tap stick"><i></i></i>`, SWIPE = `<i class="tap swipe">↔</i>`;

  const item = (art, label) => `<span class="k">${art}<b>${label}</b></span>`;
  const legend = () => `${item(WASD, "đi")}<span class="col">${item(SPACE, "nhảy")}${item(CTRL, "ngồi")}</span><span class="col">${item(cap("E", "KeyE"), "bấm")}${item(cap("Q", "KeyQ"), "gọi Abi")}</span><span class="col">${item(SHIFT, "chạy")}${item(cap("Esc", "Escape"), "dừng")}</span>`;

  // ---------- Từng bước ----------

  const moved = (s) => Math.hypot(World.me.x - s.x, World.me.z - s.z);
  const opened = () => phoneIsOn() && !!screenEl.querySelector(".app, .home");
  const touched = (d) => { const c = run.game.cases[d.id]; return c.outcome || c.accepted || c.guess || c.proofAsked || c.postponed || c.asked || c.checked?.length; };
  // skip: chuyện đã qua rồi thì khỏi dạy. hold: chưa tới lúc thì đợi. later: chỉ hiện sau đêm đầu tiên. last: hiện chừng đó giây rồi tự cất
  const STEPS = [
    { name: "Nhìn quanh phòng", art: isTouch ? SWIPE : mouse("move"), text: () => (isTouch ? "Vuốt nửa phải màn hình." : document.pointerLockElement ? "Rê chuột qua lại." : "Bấm vào màn hình một cái, rồi rê chuột."), done: (s) => s.turn > 0.6 },
    { name: "Đi vài bước", art: isTouch ? STICK : WASD, text: () => (isTouch ? "Kéo vòng tròn ở góc trái." : "Giữ thêm Shift thì chạy."), done: (s) => moved(s) > 0.8 },
    { name: "Nhảy một cái", art: isTouch ? round("Nhảy") : SPACE, text: () => (isTouch ? "Chạm nút Nhảy." : "Bấm phím cách, phím dài nhất bàn phím."), done: () => seen === "jump" },
    { name: "Ngồi xuống", art: isTouch ? round("Ngồi") : CTRL, text: () => (isTouch ? "Chạm nút Ngồi, chạm lần nữa là đứng dậy." : "Bấm Ctrl hoặc C, bấm lần nữa là đứng dậy."), done: () => World.sitting },
    { name: "Nghe điện thoại", art: isTouch ? round("Chạm") : `${cap("E", "KeyE")}${mouse("click")}`, text: () => (isTouch ? "Máy đang reo trên bàn. Lại gần rồi chạm vào nó." : "Máy đang reo trên bàn. Lại gần, nhìn vào nó rồi bấm E hoặc chuột trái."), skip: () => !run.intro, done: () => !run.intro },
    { later: true, name: "Mở điện thoại", art: isTouch ? round("Máy") : cap("F", "KeyF"), text: () => (isTouch ? "Chạm cái điện thoại ở góc phải." : "Bấm F để mở, bấm lần nữa là cất."), done: opened },
    { later: true, name: "Gọi Abi lại chơi", art: isTouch ? round(document.querySelector("#call").innerHTML) : cap("Q", "KeyQ"), text: () => (opened() ? `Cất điện thoại${isTouch ? "" : " bằng phím F"} đã, rồi gọi con chó.` : isTouch ? "Chạm nút dấu chân." : "Bấm Q ở đâu nó cũng nghe."), done: () => seen === "callAbi" },
    { later: true, name: "Đọc tin nhắn", art: icon("messages"), text: () => (opened() ? "Vào Tin nhắn, chọn người đang chờ bạn." : `Mở điện thoại lên lại${isTouch ? "" : " bằng phím F"}, vào Tin nhắn.`), hold: () => !waiting().length, done: () => !!screenEl.querySelector(".log") },
    { later: true, name: "Tự hỏi hai câu trước khi trả lời", art: `<i class="ask">?</i>`, text: () => "Có đúng là người đó không? Chuyện có thật không? Nghĩ xong thì bấm ô Kết luận. Chưa chắc thì xin bằng chứng, hoặc đi hỏi người khác.", done: () => run.seen.some(touched) },
    { later: true, last: 11, name: "Vậy là đủ nghề rồi", art: isTouch ? round("Ngủ") : cap("H", "KeyH"), text: () => `Hết buổi thì về giường ngủ qua tuần.${isTouch ? "" : " Quên phím nào thì coi góc trái, bấm H để ẩn hiện."}` },
  ];

  let at = null; // số liệu lúc bắt đầu bước đang học
  let seen = ""; // việc người chơi vừa làm trong bước này
  const step = () => STEPS[settings.lesson];
  const keep = () => store.set("ting-ting-cai-dat", settings);
  function next() {
    settings.lesson++;
    at = null;
    seen = "";
    keep();
    draw();
  }
  function ready() {
    if (!World.ok || !settings.guide || !run || run.over || run.scene || Shift.on || isTalking() || isPaused() || fadeEl.classList.contains("on") || !step()) return false;
    if (settings.lesson < 4 && phoneIsOn()) return false; // đang cầm điện thoại thì khoan dạy đi, nhảy, ngồi
    return run.intro ? !step().later && !phoneIsOn() : run.started && !step().hold?.();
  }

  // Nhìn lại mỗi 0,2 giây xem người chơi làm được bước này chưa
  function tick() {
    if (run && settings.guide && step() && !run.intro && run.started && step().skip?.()) return next();
    if (!ready()) return draw();
    const { me } = World;
    at ??= { x: me.x, z: me.z, yaw: me.yaw, pitch: me.pitch, turn: 0, since: performance.now() };
    at.turn += Math.abs(me.yaw - at.yaw) + Math.abs(me.pitch - at.pitch);
    Object.assign(at, { yaw: me.yaw, pitch: me.pitch });
    draw();
    const { done, last } = step();
    if (at.ok || !(done ? done(at) : performance.now() - at.since > last * 1000)) return;
    at.ok = true;
    cardEl.classList.add("ok");
    if (done) Sound.play("click");
    const now = settings.lesson;
    setTimeout(() => settings.lesson === now && next(), done ? 750 : 0);
  }

  function draw() {
    const on = ready(), s = step();
    document.body.classList.toggle("guiding", on);
    document.body.classList.toggle("no-guide", !settings.guide);
    cardEl.hidden = !on;
    const key = on ? settings.lesson + s.text() : "";
    if (key === draw.key) return; // chữ còn y vậy thì khỏi vẽ lại, để hình không giật
    draw.key = key;
    if (!on) return;
    cardEl.classList.remove("ok");
    cardEl.innerHTML = `<span class="art">${s.art}</span><div><h2>${s.name}</h2><p>${s.text()}</p></div>
      <ol aria-label="Bước ${settings.lesson + 1} trên ${STEPS.length}">${STEPS.map((_, i) => `<li class="${i < settings.lesson ? "past" : i === settings.lesson ? "now" : ""}"></li>`).join("")}</ol>
      <button data-act="toggle" data-arg="guide">${isTouch ? "Tắt" : `${cap("H", "KeyH")}<span>tắt</span>`}</button>`;
  }

  // Bấm phím nào thì phím đó trên màn hình lún xuống
  const press = (code, on) => { for (const el of document.querySelectorAll(`.cap[data-key="${code.replace("Right", "Left")}"]`)) el.classList.toggle("down", on); };
  addEventListener("keydown", (e) => press(e.code, true));
  addEventListener("keyup", (e) => press(e.code, false));
  addEventListener("blur", () => { for (const el of document.querySelectorAll(".cap.down")) el.classList.remove("down"); });

  keysEl.innerHTML = `<span class="all">${legend()}</span><button data-act="toggle" data-arg="guide">${cap("H", "KeyH")}<b class="hide">ẩn</b><b class="show">hướng dẫn</b></button>`;
  addEventListener("load", () => setInterval(tick, 200)); // đợi game.js nạp xong mới có settings

  return {
    legend, draw,
    saw(name) { seen = name; },
    // Học lại từ đầu. Ván đang chơi dở thì bỏ qua bước nghe máy trên bàn
    again() { settings.lesson = 0; settings.guide = true; at = null; keep(); draw(); },
  };
})();
