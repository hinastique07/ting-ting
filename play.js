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

// ---------- Cầm và cất điện thoại ----------

const phoneIsOn = () => document.body.classList.contains("phone-on");
const isTalking = () => !talkEl.hidden;
const canWalk = () => !!run && !phoneIsOn() && !isTalking() && !fadeEl.classList.contains("on");

function openPhone() {
  document.body.classList.add("phone-on");
  if (document.pointerLockElement) document.exitPointerLock();
}

// Chỉ cất được khi đang ở app hay màn hình chính, không cất giữa cuộc gọi
const canClose = () => World.ok && !!screenEl.querySelector(".app, .home");
function closePhone() {
  if (!World.ok) return homeScreen();
  if (run.game.mode === "long" && lostPeople(run.game)) return endGame("alone");
  document.body.classList.remove("phone-on");
  view = {};
}
function lockMouse() {
  if (!isTouch && canWalk()) worldEl.requestPointerLock?.()?.catch?.(() => {});
}

// ---------- Nói chuyện ----------

// options: danh sách [hành động, chữ trên nút, dữ liệu kèm theo]
function talk(who, text, options, name = people[who]?.name ?? CONTENT.xom.names[who] ?? "") {
  talkEl.hidden = false;
  talkEl.innerHTML = `${LOOKS[who] ? `<img src="${portrait(who)}" alt="">` : ""}
    <div><h2 tabindex="-1">${name}</h2><div class="line">${text}</div>
    <div class="answers">${options.map(([act, label, arg = ""]) => button(act, label, arg)).join("")}</div></div>`;
  if (document.pointerLockElement) document.exitPointerLock();
  talkEl.querySelector("h2").focus({ preventScroll: true });
}
function endTalk() {
  talkEl.hidden = true;
  lockMouse();
}

// who: người quen, hoặc "bac" (chủ trọ), "school" (phòng đào tạo)
const placeOf = { bac: "landlord" };
function talkTo(who) {
  const g = run.game;
  const key = placeOf[who] ?? who;
  const lines = CONTENT.xom.chat[who];
  const options = askable()
    .filter((d) => !hasAsked(g, d, key, true))
    .map((d) => ["askFace", `Hỏi chuyện của ${threadName(threadOf(d))}, mất một buổi`, `${who}:${d.id}`]);
  const warnable = run.seen.find((d) => d.person === who && canWarn(g, d));
  if (warnable) options.unshift(["warnFace", "Báo cho biết có người lừa, mất một buổi", warnable.id]);
  if (g.mode === "long" && people[who]?.meet && !g.met.includes(who)) options.push(["meetFace", "Rủ đi chơi, mất một buổi", who]);
  if (who === "vy" && canWork(g)) options.push(["askShift", "Xin đứng quầy một ca"]);
  if (g.slots === 0) options.length = 0;
  talk(who, lines[Math.floor(Math.random() * lines.length)], [...options, ["endTalk", "Chào nha, mình đi đây"]]);
}

// Màn đen có chữ, dùng khi qua đêm hay qua tuần
function fade(text, then) {
  if (!World.ok) return then();
  fadeEl.textContent = text;
  fadeEl.classList.add("on");
  setTimeout(() => {
    then();
    syncWorld();
    fadeEl.classList.remove("on");
  }, fade.ms);
}
fade.ms = 1300;

// ---------- Dòng chữ trên màn hình ----------

const TIME_OF = ["khuya", "toi", "chieu", "sang"]; // còn 0, 1, 2, 3 buổi
const TIME_NAME = { khuya: "Khuya", toi: "Tối", chieu: "Chiều", sang: "Sáng" };

function goalText() {
  const g = run.game;
  if (Shift.on) return `Khách gọi ${Shift.order}`;
  if (run.intro) return "Điện thoại trên bàn đang reo";
  const wait = waiting().length;
  if (wait) return `${wait} người đang nhờ bạn. Đọc tin, rồi đi hỏi cho ra chuyện`;
  if (run.momReady) return "Mẹ gọi. Mở điện thoại để nghe máy";
  if (g.slots === 0) return "Hết buổi rồi. Về giường ngủ";
  return canWork(g) ? "Rảnh tay. Ra quán làm một ca, đi gặp ai đó, hoặc ngủ qua tuần" : "Tháng này làm đủ ca rồi. Đi gặp ai đó, hoặc ngủ qua tuần";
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
  if (!World.ok) return;
  hudEl.hidden = !run;
  if (!run) return void (shownMoney = null);
  const g = run.game;
  if (!run.scene) {
    const time = run.intro ? "khuya" : TIME_OF[g.slots];
    if (World.time !== time) World.setTime(time);
    const away = run.seen.filter((d) => d.face && !g.cases[d.id].outcome).map((d) => d.face.who);
    for (const p of ["khang", "vy", "quan", "linh"]) World.cast[p].g.visible = !g.gone.includes(p) && !(p === "linh" && away.includes("linh"));
    World.deskPhone.visible = !!run.intro;
  }
  const unread = run.unread.length + (run.momReady ? 1 : 0);
  statusEl.innerHTML = `<b>${g.mode === "long" ? weekName(g) : "Một tuần dồn dập"}</b><div class="when">${slotsBar()}<span>${TIME_NAME[TIME_OF[g.slots]]}, còn ${g.slots} buổi</span></div><p class="cash"><b>${vnd(g.money)}</b></p>`;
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
  World.thing("Nói chuyện với Quân", [-1.3, 0, 4.6], [0.7, 1.8, 0.7], "talkTo", "quan", here("quan"));
  World.thing("Nói chuyện với Linh", [1.35, 0, 28.5], [0.7, 1.4, 0.7], "talkTo", "linh", here("linh"));
  World.thing("Nói chuyện với bác chủ trọ", [-1.75, 0, 25.8], [0.7, 1.4, 0.7], "talkTo", "bac", idle);
  World.thing("Hỏi phòng đào tạo", [1.95, 0.9, 2.9], [0.7, 1.3, 1], "talkTo", "school", idle);
  World.thing("Đứng quầy một ca, mất một buổi", [5.6, 0, 11.4], [0.8, 1.35, 4.4], "askShift", "", () => idle() && canWork(run.game));
  World.thing("Ngủ, hết tuần", [-6.55, 0.3, 18.2], [1.1, 0.6, 2.1], "sleep", "", idle);
  World.thing("Xem hóa đơn trên tủ lạnh", [-6.85, 0, 22.55], [0.6, 1.3, 0.6], "lookAt", "tuLanh", idle);
  World.thing("Xem hũ muối mè", [-4.1, 0.74, 17.35], [0.22, 0.26, 0.25], "lookAt", "muoiMe", idle);
  World.thing("Xem lịch", [-5.6, 1.4, 17.1], [0.5, 0.7, 0.1], "lookAt", "lich", idle);
  World.thing("Đọc bảng thông báo", [-2.25, 0.9, 3.75], [0.3, 1.2, 1.3], "board", "", idle);
  World.thing("Xoa đầu Mực", [-0.6, 0, 24.8], [0.6, 0.8, 0.8], "lookAt", "cho", idle);
  World.thing(() => (World.door ? "Đóng cửa" : "Mở cửa"), [-2.9, 0.6, 22.15], [1, 1.1, 0.3], "door", "", () => idle() && World.door);
  World.thing(() => (World.door ? "Đóng cửa" : "Mở cửa"), [-2.4, 0, 21.8], [0.25, 2.1, 1], "door", "", () => idle() && !World.door);
  Shift.things();
}

// ---------- Bàn phím và chuột ----------

addEventListener("keydown", (e) => {
  if (!run || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (isTalking()) {
    const choice = talkEl.querySelectorAll("button")[Number(e.key) - 1];
    if (choice) choice.click();
    return;
  }
  if (e.code === "KeyF" && !e.repeat) return act("togglePhone");
  if (!canWalk()) return;
  if (e.code === "KeyE" && !e.repeat) return use();
  if (e.code.startsWith("Arrow")) e.preventDefault();
  World.input.keys.add(e.code);
});
addEventListener("keyup", (e) => World.input?.keys.delete(e.code));
addEventListener("blur", () => World.input?.keys.clear());

worldEl.addEventListener("click", () => {
  if (isTouch || !canWalk()) return;
  if (document.pointerLockElement) use();
  else lockMouse();
});
addEventListener("mousemove", (e) => {
  if (canWalk() && (document.pointerLockElement === worldEl || (e.buttons && e.target === worldEl && !isTouch))) World.look(e.movementX * 0.0024, e.movementY * 0.0024);
});
useEl.addEventListener("click", () => use());

// ---------- Màn cảm ứng: ngón trái đi, ngón phải nhìn, chạm vào đồ vật để bấm ----------

const fingers = new Map();
worldEl.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "touch" || !canWalk()) return;
  const moving = e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.45 && ![...fingers.values()].some((f) => f.moving);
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
    World.look((e.clientX - f.x) * 0.0052, (e.clientY - f.y) * 0.0052);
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
    stickEl.firstElementChild.style.transform = "";
  }
  const tapped = e.type === "pointerup" && e.timeStamp - f.at < 300 && Math.hypot(e.clientX - f.x0, e.clientY - f.y0) < 12;
  if (tapped) use(World.pick(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)));
}
worldEl.addEventListener("pointerup", liftFinger);
worldEl.addEventListener("pointercancel", liftFinger);
