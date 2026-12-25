// Nối người chơi với xóm trọ: bàn phím, chuột, màn cảm ứng, khung nói chuyện, và dòng chữ trên màn hình.

const hudEl = document.getElementById("hud");
const statusEl = document.getElementById("status");
const goalEl = document.getElementById("goal");
const bannersEl = document.getElementById("banners");
const useEl = document.getElementById("use");
const talkEl = document.getElementById("talk");
const fadeEl = document.getElementById("fade");
const stickEl = document.getElementById("stick");
const worldEl = document.getElementById("world");
const isTouch = matchMedia("(pointer: coarse)").matches;
let place = "phong"; // người chơi đang ở phong, quan hay hem

// Đưa một người về chỗ quen thuộc sau khi kéo họ đi chỗ khác
function sendHome(id) {
  const p = World.cast[id];
  p.g.position.set(p.home.x, 0, p.home.z);
  p.g.rotation.y = p.home.turn;
  Object.assign(p, { doing: p.home.doing, goal: null, walking: false });
}

// ---------- Cầm và cất điện thoại ----------

const phoneIsOn = () => document.body.classList.contains("phone-on");
const isTalking = () => !talkEl.hidden;
const canWalk = () => !!run && !isPaused() && !phoneIsOn() && !isTalking() && !fadeEl.classList.contains("on");

function openPhone() {
  if (!phoneIsOn()) Fun.hush(); // mở máy lên thì cất câu đang nói dở, khỏi che màn hình
  document.body.classList.add("phone-on");
  if (document.pointerLockElement) document.exitPointerLock();
}

// Chỉ cất được khi đang ở app hay màn hình chính, không cất giữa cuộc gọi
const canClose = () => World.ok && !!screenEl.querySelector(".app, .home");
function closePhone() {
  if (!World.ok) return homeScreen();
  if (run.game.mode === "long" && !run.over && lostPeople(run.game)) return endGame("alone");
  document.body.classList.remove("phone-on");
  view = {};
}
// Xin chuột thô (unadjustedMovement) để Windows khỏi tăng tốc chuột làm camera giật. Máy không có thì xin kiểu thường.
function lockMouse(again = true) {
  if (isTouch || !canWalk() || document.pointerLockElement) return;
  worldEl.requestPointerLock?.({ unadjustedMovement: true })?.catch?.((e) => {
    if (e.name === "NotSupportedError") worldEl.requestPointerLock()?.catch?.(() => {});
    else if (again) setTimeout(lockMouse, 1300, false); // vừa bấm Esc xong thì Chrome bắt chờ hơn một giây
  });
}

// ---------- Tạm dừng ----------

const pauseEl = document.getElementById("pause");
const isPaused = () => pauseEl.open;
function pause() {
  if (!run || isPaused()) return;
  World.input?.keys.clear();
  pauseEl.showModal();
  document.body.classList.add("paused");
  pauseMenu();
  if (document.pointerLockElement) document.exitPointerLock();
}
const LOOKS_LIKE = [["Đẹp", 1], ["Vừa", 0.8], ["Nhẹ", 0.6]];
function pauseMenu() {
  const focus = document.activeElement?.closest?.("#pause [data-act]")?.dataset;
  const toggle = (key, label) => `<li><span>${label}</span><button class="switch" role="switch" aria-checked="${settings[key]}" aria-label="${label}" data-act="toggle" data-arg="${key}"><i></i></button></li>`;
  pauseEl.innerHTML = `<h2>Tạm dừng</h2>
    <p class="small">${run.game.mode === "long" ? "Ván này tự lưu, thoát ra vẫn chơi tiếp được." : "Ván chơi nhanh không lưu, thoát ra là chơi lại từ đầu."}</p>
    ${button("unpause", "Chơi tiếp", "", "main")}
    <ul>${toggle("guide", "Hướng dẫn trên màn hình")}${learnRow()}${toggle("sound", "Âm thanh")}${volumeRows()}${ringRow()}
    ${World.ok ? `<li><label for="speed">${isTouch ? "Tốc độ xoay" : "Độ nhạy chuột"}</label><input id="speed" type="range" min="0.3" max="2.5" step="0.1" value="${settings.speed}"></li>
    <li><span>Hình ảnh</span><span class="picks">${LOOKS_LIKE.map(([label, value]) => `<button data-act="quality" data-arg="${value}" aria-pressed="${settings.quality === value}">${label}</button>`).join("")}</span></li>` : ""}</ul>
    <div class="out">${button("title", "Về trang đầu")}${button("quit", "Thoát game")}</div>`;
  pauseEl.querySelector(focus ? `[data-act="${focus.act}"][data-arg="${focus.arg}"]` : ".main")?.focus();
}
// Bấm Esc trong hộp, bấm Chơi tiếp hay về trang đầu đều đi qua đây
pauseEl.addEventListener("close", () => {
  document.body.classList.remove("paused");
  lockMouse();
});
// Đang khóa chuột mà bấm Esc thì trình duyệt giữ phím đó, chỉ báo là chuột vừa được thả
// Chụp màn hình (Win + Shift + S) hay chuyển cửa sổ cũng thả chuột ra. Lúc đó thì không bật bảng tạm dừng, để ảnh chụp ra đúng cảnh đang nhìn.
document.addEventListener("pointerlockchange", () => {
  document.body.classList.remove("freed");
  if (document.pointerLockElement) return void (freed = false);
  if (!canWalk()) return; // game tự thả chuột để mở điện thoại hay nói chuyện
  setTimeout(() => {
    if (document.pointerLockElement || !canWalk()) return;
    if (!freed && document.hasFocus()) return pause();
    freed = true;
    document.body.classList.add("freed");
  }, 80); // đợi trình duyệt kịp báo là cửa sổ khác đang đứng trước
});
// Chuột giữa: thả con trỏ ra mà không dừng game, bấm lần nữa thì nhìn tiếp
let freed = false;
addEventListener("mousedown", (e) => {
  if (e.button !== 1 || !run) return;
  e.preventDefault(); // không thì trình duyệt bật kiểu cuộn trang bằng chuột giữa
  if (!canWalk() || isPaused()) return;
  if (!document.pointerLockElement) return lockMouse();
  freed = true;
  document.exitPointerLock();
});

// ---------- Mất hình ----------

const bootEl = document.getElementById("boot");
if (World.ok) World.onLost((gone) => {
  clearTimeout(bootEl.timer);
  bootEl.hidden = !gone;
  if (!gone) return;
  if (isPaused()) pauseEl.close();
  bootEl.innerHTML = "<p>Card đồ họa vừa nghỉ giữa hiệp</p><small>Đang mở hình lại</small><i></i>";
  bootEl.timer = setTimeout(() => {
    bootEl.innerHTML = `<p>Hình chưa chịu lên</p><small>${run?.game.mode === "long" ? "Ván đã lưu. " : ""}Tải lại trang là có hình.</small><button class="btn" onclick="location.reload()">Tải lại</button>`;
  }, 4000);
});

// ---------- Nói chuyện ----------

// options: danh sách [hành động, chữ trên nút, dữ liệu kèm theo]
function talk(who, text, options, name = people[who]?.name ?? CONTENT.xom.names[who] ?? "") {
  talkEl.classList.remove("abi");
  talkEl.hidden = false;
  talkEl.innerHTML = `${LOOKS[who] ? `<img src="${portrait(who)}" alt="">` : ""}
    <div><h2 tabindex="-1">${name}</h2><div class="line">${text}</div>
    <div class="answers">${options.map(([act, label, arg = ""]) => button(act, label, arg)).join("")}</div></div>`;
  if (document.pointerLockElement) document.exitPointerLock();
  talkEl.querySelector("h2").focus({ preventScroll: true });
  if (name && who) Sound.speak(who, text);
  else Sound.hush();
  if (World.ok) speakUp(who, text);
}
function endTalk() {
  Sound.hush();
  talkEl.hidden = true;
  if (World.ok) speakUp(null);
  if (Shift.on) World.goTo("quay"); // nhìn xuống quầy lại để lấy đồ
  lockMouse();
}

// Người đang nói cử động tay miệng một lúc. Đứng gần thì máy quay nhìn về phía họ.
function speakUp(who, text = "") {
  clearTimeout(speakUp.timer);
  for (const p of Object.values(World.cast)) p.talking = false;
  const p = World.cast[who];
  const near = p?.g.visible && Math.hypot(p.g.position.x - World.me.x, p.g.position.z - World.me.z) < 4;
  if (!run?.over) World.face(near ? who : null); // bữa lẩu cuối năm thì máy quay tự trôi
  if (!p) return;
  p.talking = true;
  speakUp.timer = setTimeout(() => (p.talking = false), 600 + text.length * 45);
}

// who: người quen, hoặc "bac" (chủ trọ), "school" (phòng đào tạo)
const placeOf = { bac: "landlord" };

// Những vụ mà người này biết chút gì đó, và bạn còn chưa rõ
function canAsk(who) {
  const g = run.game;
  const key = placeOf[who] ?? who;
  return askable().filter((d) => !g.cases[d.id].known && answerOf(d, key, true) && !hasAsked(g, d, key, true));
}
const NEIGHBOURS = ["khang", "linh", "vy", "quan", "bac"];
const isAround = (who) => World.ok && World.cast[who].g.visible;
const helpers = () => (run.game.slots ? NEIGHBOURS.filter((who) => isAround(who) && canAsk(who).length) : []);
const toWarn = (who) => run.seen.find((d) => d.person === who && canWarn(run.game, d));

// Tháng đầu của năm học là lúc nhập học, tháng thứ 5 giáp Tết, hai tháng cuối là mùa thi
const seasonOf = (week) => ({ 1: "nhaphoc", 2: "nhaphoc", 5: "tet", 8: "thi", 9: "thi" })[monthOf(week)];

// Chọn câu nói chơi: chuyện vừa xảy ra thì nhắc trước, không thì tùy giờ, trời mưa, mùa và độ thân
function smallTalk(who) {
  const lines = CONTENT.xom.chat[who];
  const g = run.game;
  const news = lines[run.mood[who]];
  delete run.mood[who];
  if (news) return news[0];
  const points = g.points[who] ?? 60;
  // Còn thân thì trò đùa của tháng này tới trước, rồi xen kẽ câu lầy với câu thường
  if (points >= 40) {
    const joke = Fun.gag(who) ?? (Math.random() < 0.55 ? Fun.small(who) : null);
    if (joke) return joke;
  }
  const pool = points < 40
    ? lines.cool
    : [lines.any, lines[timeOf(g)], isRainy(g) && lines.rain, lines[seasonOf(g.week)], points >= 80 && lines.warm].flatMap((x) => x || []);
  const fresh = pool.filter((line) => line !== run.lastLine[who]);
  return (run.lastLine[who] = fresh[Math.floor(Math.random() * fresh.length)] ?? pool[0]);
}

function talkTo(who) {
  const g = run.game;
  const options = canAsk(who).map((d) => ["askFace", d.person === who ? "Hỏi thẳng về tin nhắn mình nhận được, mất một buổi" : `Hỏi chuyện của ${threadName(threadOf(d))}, mất một buổi`, `${who}:${d.id}`]);
  const warnable = toWarn(who);
  if (warnable) options.unshift(["warnFace", "Báo cho biết có người lừa, mất một buổi", warnable.id]);
  if (Story.panel(who)) options.push(["talkArc", "Nói tiếp chuyện trong tin nhắn", who]);
  if (g.mode === "long" && people[who]?.meet && !g.met.includes(who)) options.push(["meetFace", "Rủ đi chơi, mất một buổi", who]);
  if (who === "vy" && canWork(g)) options.push(["askShift", "Xin đứng quầy một ca"]);
  if (g.slots === 0) options.length = 0;
  Fun.met(who);
  talk(who, smallTalk(who), [...options, ["endTalk", Fun.bye(who)]]);
}

// Màn đen có chữ, dùng khi qua đêm hay qua tuần
function fade(text, then, joke = "") {
  if (!World.ok) return then();
  fadeEl.innerHTML = `<p>${text}</p>${joke && `<p class="small">${joke}</p>`}`;
  fadeEl.classList.add("on");
  fade.timer = setTimeout(() => {
    try {
      then();
      syncWorld();
    } finally {
      fadeEl.classList.remove("on"); // có lỗi gì thì cũng phải mở màn đen ra
    }
  }, joke ? fade.ms * 2 : fade.ms);
}
fade.ms = 1300;

// Hết một ca: màn đen cho thấy bốn tiếng đã trôi qua, mở ra thì trời đã khác
const bookLine = () => `Ca này chị ghi sổ rồi. Sổ của em đang có ${vnd(run.game.wages)}, ${run.game.mode === "long" ? "cuối tháng" : "cuối tuần"} chị trả.`;
const shiftOver = (then) => fade("Bốn tiếng sau", then, Fun.loading());

// ---------- Dòng chữ trên màn hình ----------

const TIME_NAME = { khuya: "Khuya", toi: "Tối", chieu: "Chiều", sang: "Sáng" };

// Đêm đầu tiên: điện thoại trên bàn cứ reo cho tới khi có người nghe
setInterval(() => World.ok && run?.intro && canWalk() && Sound.play("ring"), 4200);

// Luôn chỉ một việc hợp lý kế tiếp, gọi tên người và chỗ
function goalText() {
  const g = run.game;
  if (Shift.on) return Shift.goal;
  if (run.intro) return `Điện thoại trên bàn đang reo. Lại gần ${isTouch ? "rồi chạm vào nó" : "nó rồi bấm E"}`;
  const { where } = CONTENT.xom;
  const how = run.usedPhone ? "" : isTouch ? " (nút tròn góc phải)" : " (phím F)";
  const wait = waiting();
  if (wait.length) {
    const unread = wait.filter((d) => run.unread.includes(threadOf(d)));
    if (unread.length) return `${[...new Set(unread.map((d) => threadName(threadOf(d))))].join(", ")} nhắn nhờ bạn. Mở điện thoại đọc tin${how}`;
    const sure = wait.find((d) => g.cases[d.id].known);
    if (sure) return `Bạn đã rõ chuyện của ${threadName(threadOf(sure))}. Mở điện thoại trả lời`;
    const name = threadName(threadOf(wait[0]));
    const about = helpers().filter((p) => canAsk(p).includes(wait[0]));
    const who = about.includes(wait[0].from) ? wait[0].from : about[0]; // có chính người nhắn thì hỏi thẳng họ
    if (who) return `Chuyện của ${name}: hỏi thử ${nameIn(who)} ${where[who]}, hoặc trả lời luôn trong điện thoại`;
    return g.slots ? `Chuyện của ${name}: mở điện thoại, gọi hỏi ai đó rồi trả lời` : `Hết buổi để đi hỏi rồi. Mở điện thoại trả lời ${name}, rồi về giường ngủ`;
  }
  if (Story.goal()) return Story.goal() + how;
  if (run.momReady) return `Mẹ gọi. Mở điện thoại nghe máy${how}`;
  if (g.classes) return `Tuần này còn ${g.classes} buổi học. Qua trường, vô phòng A1 ngồi vào chỗ. Muốn lẹ thì mở điện thoại, vào Cổng trường`;
  if (g.slots === 0) return "Hết buổi rồi. Về phòng, tới giường ngủ qua tuần";
  const warnable = NEIGHBOURS.find((p) => people[p] && isAround(p) && toWarn(p));
  if (warnable) return `Có người lấy tên ${people[warnable].name} đi lừa. Tới ${where[warnable]} báo một tiếng`;
  if (canWork(g)) return "Ra quán cà phê của chị Vy đứng quầy một ca (mất một buổi), hoặc về giường ngủ qua tuần";
  const friend = g.mode === "long" && NEIGHBOURS.find((p) => people[p] && isAround(p) && !g.met.includes(p));
  return friend ? `Tháng này làm đủ ca rồi. Rủ ${people[friend].name} ${where[friend]} đi chơi, hoặc về giường ngủ` : "Tháng này làm đủ ca rồi. Về giường ngủ qua tuần";
}
const nameIn = (who) => people[who]?.name ?? CONTENT.xom.names[who].toLowerCase();

// Âm thanh nền ngày thường, theo giờ, mưa và chỗ đứng. Chạy cả khi chơi không có 3D.
// Cao trào và kết cục tự chọn âm thanh riêng (run.scene).
function setMood() {
  const g = run?.game;
  Sound.scene({ time: World.time ?? (g ? timeOf(g) : "chieu"), rain: !!g && isRainy(g), place: run ? place : "title", mood: "binh" });
}

// Tiền vừa đổi thì con số chạy một nhịp, tiền vào thì có thêm đồng xu rơi
let shownMoney = null;
function countMoney(from, to) {
  if (from === null || from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = statusEl.querySelector(".cash b");
  const start = performance.now();
  if (to > from) statusEl.querySelector(".cash").insertAdjacentHTML("beforeend", `${coin("land")}<span class="led">+${vnd(to - from)}</span>`);
  const tick = (now) => {
    const left = Math.max(0, 1 - (now - start) / 800);
    el.textContent = vnd(to - Math.round(((to - from) * left ** 3) / 1000) * 1000);
    if (left && el.isConnected) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// Gọi sau mỗi hành động: đổi giờ trong ngày, ai có mặt trong xóm, và chữ trên màn hình
function syncWorld() {
  if (!run?.scene) setMood();
  if (!World.ok) return;
  hudEl.hidden = !run || run.over;
  if (!run) return void (shownMoney = null);
  const g = run.game;
  if (!run.scene) {
    const time = run.intro ? "khuya" : timeOf(g);
    if (World.time !== time) World.setTime(time);
    const away = run.seen.filter((d) => d.face && !g.cases[d.id].outcome).map((d) => d.face.who);
    for (const p of ["khang", "vy", "quan", "linh"]) World.cast[p].g.visible = !g.gone.includes(p) && !(p === "linh" && away.includes("linh"));
    World.deskPhone.visible = !!run.intro;
    World.setRain(isRainy(g));
    World.nest.showTime(clockOf(g));
    World.odd(Shift.on ? (Shift.sticker ? "qr" : null) : oddNow(g));
    World.keepsakes(g.keeps);
    World.dogWear(run.fun.abiDo ?? "");
    World.wardrobe(g.week ?? 0);
    World.mark(Shift.on || run.intro ? [] : helpers());
  }
  const unread = run.unread.length + (run.momReady ? 1 : 0);
  document.getElementById("take").hidden = run.intro; // đêm đầu điện thoại còn nằm trên bàn
  statusEl.innerHTML = `<b>${g.mode === "long" ? weekName(g) : "Một tuần dồn dập"}</b><div class="when">${slotsBar()}<span>${run.intro ? "9 giờ tối" : Shift.on ? `${Shift.clock}, đang trong ca` : now()}</span></div><p class="cash"><b>${vnd(g.money)}</b></p>${run.intro ? "" : `<p class="pocket ${pocketLeft(g) < 20000 ? "low" : ""}">Tiêu vặt tuần này còn ${vnd(pocketLeft(g))}</p>`}`;
  if (!phoneIsOn()) {
    countMoney(shownMoney, g.money);
    shownMoney = g.money;
  }
  goalEl.textContent = goalText();
  const banners = run.intro || Shift.on ? "" : notices().slice(0, 3).map(noticeRow).join("");
  if (banners !== syncWorld.banners) bannersEl.innerHTML = syncWorld.banners = banners; // vẽ lại khi có tin mới thôi, để thông báo không rơi xuống hoài
  document.getElementById("take").dataset.count = unread || "";
}

// ---------- Bấm vào đồ vật trong xóm ----------

let aimed = null;
function setAim(thing) {
  aimed = thing;
  useEl.hidden = !thing;
  if (thing) useEl.innerHTML = `${isTouch ? "" : "<kbd>E</kbd>"}${typeof thing.label === "function" ? thing.label() : thing.label}`;
}
function use(thing = aimed) {
  if (thing && canWalk()) act(thing.act, thing.arg);
}

if (World.ok) {
  const idle = () => !run.intro && !Shift.on;
  const here = (p) => () => idle() && World.cast[p].g.visible;
  World.thing("Nghe điện thoại", [-4.42, 0.7, 17.68], [0.7, 0.5, 0.7], "dayOneCall", "", () => !!run.intro);
  World.thing("Nói chuyện với Khang", [-6.2, 0, 20.9], [0.7, 1.4, 0.8], "talkTo", "khang", here("khang"));
  World.thing("Nói chuyện với chị Vy", [7.2, 0, 13.2], [0.8, 1.8, 0.8], "talkTo", "vy", here("vy"));
  World.thing("Nói chuyện với Quân", [-12.1, 0, 50.5], [0.7, 1.8, 0.7], "talkTo", "quan", here("quan"));
  World.thing("Nói chuyện với Linh", [1.35, 0, 28.5], [0.7, 1.4, 0.7], "talkTo", "linh", here("linh"));
  World.thing("Nói chuyện với bác chủ trọ", [-1.75, 0, 25.8], [0.7, 1.4, 0.7], "talkTo", "bac", idle);
  World.thing("Hỏi phòng đào tạo", [-5.05, 0.9, 51.4], [1.4, 1.3, 0.7], "talkTo", "school", idle);
  World.thing(`Đứng quầy một ca, 4 tiếng, ${vnd(RULES.shiftPay)}`, [5.6, 0, 10.9], [0.8, 1.35, 3.4], "askShift", "", () => idle() && canWork(run.game));
  World.thing("Ngủ, hết tuần", [-6.55, 0.3, 18.2], [1.1, 0.6, 2.1], "sleep", "", idle);
  World.thing("Xem hóa đơn trên tủ lạnh", [-6.85, 0, 22.55], [0.6, 1.3, 0.6], "lookAt", "tuLanh", idle);
  World.thing("Xem lịch", [-5.6, 1.4, 17.1], [0.5, 0.7, 0.1], "lookAt", "lich", idle);
  World.thing("Đọc bảng thông báo", [-13.6, 0.9, 51.35], [1.7, 1.2, 0.3], "board", "", idle);
  World.thing(() => (World.door ? "Đóng cửa" : "Mở cửa"), [-2.9, 0.6, 22.15], [1, 1.1, 0.3], "door", "", () => idle() && World.door);
  World.thing(() => (World.door ? "Đóng cửa" : "Mở cửa"), [-2.4, 0, 21.8], [0.25, 2.1, 1], "door", "", () => idle() && !World.door);
  for (const [kind, o] of Object.entries(World.ODDS)) World.thing(o.label, o.at, o.size, "lookOdd", kind, () => idle() && oddNow(run.game) === kind);
  for (const [p, o] of Object.entries(World.KEEPSAKES)) World.thing(o.label, o.at, o.size, "lookKeep", p, () => idle() && (p === "me" || run.game.keeps.includes(p)));
  Shift.things();
}

// ---------- Bàn phím và chuột ----------

// Unikey, EVKey bật kiểu Telex thì phím W tới đây thành chữ "ư" không kèm mã phím. Nhìn dấu để đoán lại phím đã bấm.
const guessed = new Map(); // phím đoán được, và lúc đoán
function keyOf(e) {
  if (e.code) return e.code;
  const [letter, ...marks] = e.key.toLowerCase().normalize("NFD");
  if (!letter || e.key.length > 1) return "";
  if (!keyOf.told) toast("Bộ gõ tiếng Việt đang bật nên phím đi có thể bị khựng. Tắt nó (thường là Ctrl + Shift), hoặc đi bằng phím mũi tên.");
  keyOf.told = true;
  const code = marks.includes("\u0301") ? "KeyS" : marks.includes("\u0300") ? "KeyF" : marks.includes("\u031b") || marks.includes("\u0306") ? "KeyW" : letter === "đ" ? "KeyD" : "Key" + letter.toUpperCase();
  guessed.set(code, e.timeStamp);
  return code;
}
// Nhả phím thì mã phím luôn đúng. Đoán sai, hoặc một lần bấm ra nhiều chữ, thì bỏ luôn những phím đoán kèm để khỏi bị đi hoài.
function releaseKey(e) {
  const { keys } = World.input;
  const at = guessed.get(e.code), wrong = at === undefined && !keys.has(e.code);
  keys.delete(e.code);
  for (const [code, time] of guessed) if (wrong || Math.abs(time - at) < 40) keys.delete(code), guessed.delete(code);
}

const hop = () => (World.jump(), Guide.saw("jump"));
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && run && !isPaused()) {
    e.preventDefault(); // không thì chính phím Esc này đóng luôn hộp vừa mở
    return pause();
  }
  if (!run || isPaused() || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (isTalking()) {
    const choice = talkEl.querySelectorAll("button")[Number(e.key) - 1];
    if (choice) choice.click();
    return;
  }
  const code = keyOf(e);
  // Đang giữ Ctrl để ngồi mà bấm phím đi thì đừng để trình duyệt hiểu là lưu trang, đánh dấu trang
  if (e.ctrlKey && canWalk() && /^(Key[WASDEFQC]|Space)$/.test(code)) e.preventDefault();
  if (code === "KeyF" && !e.repeat) return act("togglePhone");
  if (code === "KeyH" && !e.repeat) return act("toggle", "guide");
  if (!canWalk()) return;
  if (code === "KeyE" && !e.repeat) return use();
  if (code === "KeyQ" && !e.repeat) return act("callAbi");
  if ((e.key === "Control" || code === "KeyC") && !e.repeat) return (sat = { at: e.timeStamp, was: World.sitting }), World.sit();
  if (code === "Space") {
    e.preventDefault(); // không thì phím cách bấm luôn cái nút vừa bấm lúc nãy
    return hop();
  }
  if (code.startsWith("Arrow")) e.preventDefault();
  if (code) World.input.keys.add(code);
});
addEventListener("keyup", (e) => {
  if (e.code && World.input) releaseKey(e);
  if (e.key !== "Control" && e.code !== "KeyC") return;
  // Bấm nhanh một cái thì ngồi luôn, bấm cái nữa mới đứng. Giữ phím thì buông ra là đứng.
  if (sat && !sat.was && e.timeStamp - sat.at > 350) World.sit(false);
  sat = null;
});
let sat = null; // đang giữ phím ngồi
// Ctrl + W là phím tắt đóng trang, game không chặn được. Đang giữ Ctrl để ngồi thì nhờ trình duyệt hỏi lại một câu trước khi đóng.
addEventListener("beforeunload", (e) => sat && run && e.preventDefault());
addEventListener("blur", () => (World.input?.keys.clear(), setTimeout(() => (sat = null), 500)));

worldEl.addEventListener("click", (e) => {
  if (isTouch || !canWalk()) return;
  if (document.pointerLockElement) return use();
  // Đang có con trỏ thì bấm thẳng vào người hay đồ vật được luôn, bấm chỗ trống thì nhìn tiếp
  const thing = freed && World.pick(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2));
  if (thing) use(thing);
  else lockMouse();
});
let lastMove = 0;
addEventListener("mousemove", (e) => {
  // Chrome thỉnh thoảng báo chuột nhảy vọt một phát. Tay người thì nhanh dần, nên cú vọt lẻ loi là hàng giả.
  const size = Math.hypot(e.movementX, e.movementY), jump = size > 150 && size > lastMove * 6;
  lastMove = size;
  if (jump) return;
  if (canWalk() && (document.pointerLockElement === worldEl || (e.buttons && e.target === worldEl && !isTouch))) World.look(e.movementX * 0.0024 * settings.speed, e.movementY * 0.0024 * settings.speed);
});
useEl.addEventListener("click", () => use());
document.getElementById("jump").addEventListener("pointerdown", () => canWalk() && hop());
document.getElementById("sit").addEventListener("pointerdown", () => canWalk() && World.sit());

// ---------- Màn cảm ứng: ngón trái đi, ngón phải nhìn, chạm vào đồ vật để bấm ----------

const fingers = new Map();
worldEl.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch" || !canWalk()) return;
  const moving = e.clientX < innerWidth * 0.5 && e.clientY > innerHeight * 0.45 && ![...fingers.values()].some((f) => f.moving);
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, at: e.timeStamp, moving });
  if (moving) {
    stickEl.style.left = e.clientX + "px";
    stickEl.style.top = e.clientY + "px";
    stickEl.classList.add("on");
  }
});
worldEl.addEventListener("pointermove", (e) => {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  if (f.moving) {
    const dx = e.clientX - f.x0, dy = e.clientY - f.y0;
    const k = Math.max(1, Math.hypot(dx, dy) / 48);
    World.input.stick = [dx / k / 48, dy / k / 48];
    stickEl.firstElementChild.style.transform = `translate(${dx / k}px, ${dy / k}px)`;
  } else if (canWalk()) {
    World.look((e.clientX - f.x) * 0.0052 * settings.speed, (e.clientY - f.y) * 0.0052 * settings.speed);
  }
  f.x = e.clientX;
  f.y = e.clientY;
});
function liftFinger(e) {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  fingers.delete(e.pointerId);
  if (f.moving) {
    World.input.stick = [0, 0];
    stickEl.classList.remove("on");
    stickEl.style.left = stickEl.style.top = ""; // về chỗ nghỉ ở góc trái
    stickEl.firstElementChild.style.transform = "";
  }
  const tapped = e.type === "pointerup" && e.timeStamp - f.at < 300 && Math.hypot(e.clientX - f.x0, e.clientY - f.y0) < 12;
  if (tapped) use(World.pick(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)));
}
worldEl.addEventListener("pointerup", liftFinger);
worldEl.addEventListener("pointercancel", liftFinger);
