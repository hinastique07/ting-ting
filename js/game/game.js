// Diễn biến ván chơi: trang đầu, từng tuần, cao trào, kết cục.
// Màn hình điện thoại nằm ở apps.js, việc đi lại và nói chuyện trong xóm nằm ở play.js.

const screenEl = document.getElementById("screen");
const clockEl = document.getElementById("clock");
const toastEl = document.getElementById("toast");
const powerEl = document.getElementById("power");
const { dayOne, dayTwo, dayThree, climax: scene, endings, file } = CONTENT;
const SAVED_LATER = 2000000; // bản 5 phút: tiền để dành thêm được trong tám tháng

let view = {}; // khung chat đang mở
let onPowerOff = null; // việc sẽ làm khi người chơi giữ nút nguồn
let callTimer; // hẹn giờ cho cuộc gọi ở cao trào
let hasCalled = false;
let pressure; // nhịp tim và đồng hồ đếm ngược ở cao trào
let deadline = 0; // số giây còn lại mà hắn dọa
let installPrompt = null;

// ---------- Lưu trên máy ----------

const store = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* máy chặn lưu thì vẫn chơi được */ }
  },
};
const SAVE = "ting-ting-van-1"; // đổi số khi sửa cấu trúc dữ liệu, để không đọc nhầm ván cũ
const settings = { sound: true, volume: 1, musicVol: 1, voiceVol: 1, effectVol: 1, airVol: 1, vibrate: true, bigText: false, guide: true, lesson: 0, speed: 1, quality: 1, ...store.get("ting-ting-cai-dat") };
if (settings.music === false) settings.musicVol = 0; // bản cũ chỉ có nút bật tắt nhạc
delete settings.music;
document.documentElement.classList.toggle("big", settings.bigText);

const save = () => run?.game.mode === "long" && store.set(SAVE, run.over ? null : run);

// ---------- Màn hình, âm thanh ----------

function show(html, time) {
  view = {};
  screenEl.innerHTML = html;
  screenEl.scrollTop = 0;
  if (time) clockEl.textContent = time;
  // mode quyết định khung bên ngoài: trang đầu, tờ giấy kể chuyện, hay điện thoại
  document.body.dataset.mode = screenEl.querySelector(".title") ? "title" : screenEl.querySelector(".page") ? "page" : "phone";
  document.body.classList.toggle("with-nav", !!screenEl.querySelector(".app, .home"));
  openPhone();
  screenEl.querySelector("h1")?.focus({ preventScroll: true });
}

function toast(text) {
  toastEl.textContent = text;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (toastEl.textContent = ""), 3500);
}

const tingTing = () => Sound.play("ting");
const newMessage = () => Sound.play("message");
const ring = () => Sound.play("ring");
const vibrate = () => settings.vibrate && navigator.vibrate?.([400, 200, 400]);

// ---------- Bắt đầu ván ----------

function newRun(game) {
  // Ván 9 tháng thì cùng mã ra cùng tin cũ. Ván nhanh lần nào cũng khác
  const { chats, recall } = digHistory(game.traits, game.mode === "long" ? makeRandom(game.seed + 31) : Math.random);
  return {
    game,
    seen: [], // mọi lời nhờ đã tới
    chats, recall, // tin nhắn, và những chuyện cũ hỏi lại được
    days: {}, pins: [], chatted: {}, // tuần nào đã ghi ngày trong khung chat, tin đã ghim, tuần này đã hỏi thăm câu nào
    unread: [], daily: {}, feed: [...CONTENT.posts.slice(0, 2)], portal: [],
    news: [], myNotes: "", momReady: false, momCount: 0, dailyCount: 0, postCount: 2,
    mood: {}, lastLine: {}, // chuyện mới xảy ra với từng người, và câu họ vừa nói
    awards: [], fun: {}, gags: [], // danh hiệu trong ván này, các bộ đếm trò lầy, trò đùa đã nói (xem fun.js)
    usedPhone: false, started: false, // đã biết mở điện thoại chưa, đã qua phần mở đầu chưa
    intro: true, scene: false, goneTold: [], drifted: [], billDue: false, ending: null, over: false,
  };
}

// Đọc ván đã lưu. Ván từ bản cũ thiếu gì thì lấy giá trị ban đầu.
function loadRun(saved) {
  const game = fillGame(saved.game);
  const fresh = newRun(game), old = { ...fresh, started: true, ...saved, game, scene: false };
  // Ván lưu từ hồi chưa có tin cũ: đặt tin cũ lên trước những gì đã nhắn
  if (!saved.recall) for (const key in fresh.chats) old.chats[key] = [...fresh.chats[key], ...(saved.chats[key] ?? [])];
  return old;
}

const monthOf = (week) => Math.ceil(week / 4);
// Năm học bắt đầu từ tháng 9: tháng thứ 1 của game là tháng 9, thứ 5 là tháng 1 (Tết), thứ 9 là tháng 5
const calendarMonth = (month) => ((month + 7) % 12) + 1;
const weekName = (g) => `Tháng ${calendarMonth(monthOf(g.week))}, tuần ${((g.week - 1) % 4) + 1}`;

function titleScreen() {
  save();
  if (Shift.on) Shift.quit();
  run = null;
  pauseEl.close();
  onPowerOff = null;
  talkEl.hidden = true;
  hasCalled = false;
  clearTimeout(callTimer);
  clearInterval(pressure);
  if (World.ok) {
    clearTimeout(fade.timer);
    fadeEl.classList.remove("on");
    speakUp(null);
    sendHome("khang");
    World.cast.khang.g.visible = true;
    World.deskPhone.visible = false;
    World.odd(null);
    World.mark([]);
    World.setRain(false);
    World.setTime("chieu");
    World.setDoor(true);
    World.startTour();
  }
  document.body.classList.remove("dark");
  const saved = store.get(SAVE);
  const isIphone = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  show(
    `<section class="title">
      <div class="top"><h1 tabindex="-1" aria-label="À lố">${WORDMARK}</h1>
      <p class="lead">Ai cũng cần bạn giúp, nhưng không phải ai cũng là người bạn nghĩ.</p>${Lang.picks()}</div>
      <div class="menu">
      ${saved ? button("resume", `Chơi tiếp, ${weekName(saved.game).toLowerCase()}`, "", "main") : ""}
      ${button("startQuick", "Chơi nhanh <span>khoảng 5 phút</span>", "", saved ? "" : "main")}
      ${button("startLong", saved ? "Ván 9 tháng mới <span>xóa ván đang lưu</span>" : "Chơi 9 tháng <span>khoảng 25 phút</span>")}
      <details><summary>Nhập mã ván</summary><input id="seed" inputmode="numeric" maxlength="6" aria-label="Mã ván" placeholder="Để trống thì ra ván ngẫu nhiên"></details>
      ${button("startQuiz", "Bài đo trước và sau")}
      ${button("awards", Fun.awardsLabel())}
      ${button("quit", "Thoát game")}
      ${installPrompt ? button("install", "Cài lên máy") : ""}
      ${isIphone ? `<p class="small">Muốn cài lên iPhone: bấm nút Chia sẻ của Safari, rồi chọn "Thêm vào MH chính".</p>` : ""}
      ${World.ok && !isTouch ? `<div class="legend">${Guide.legend()}</div>` : `<p class="small">${World.ok ? "Ngón trái để đi, ngón phải để nhìn, chạm vào người hay đồ vật để bấm." : "Máy này không chạy được 3D nên game chơi trên điện thoại."}</p>`}
      <p class="small">"Ting ting" là tiếng báo có tiền về tài khoản. Game có cảnh giả danh công an và ép chuyển tiền, đoạn đó có nút bỏ qua.</p></div>
    </section>`,
    "21:00"
  );
}

function blackScreen(nextAct, label) {
  onPowerOff = null;
  show(`<section class="off"><h1 tabindex="-1">Máy đã tắt</h1>${button(nextAct, label)}</section>`);
}

// ---------- Từng tuần ----------

function startWeek() {
  const g = run.game;
  const long = g.mode === "long";
  const slots = arrivals(g, TEMPLATES);
  for (const slot of slots) {
    const d = buildCase(slot, TEMPLATES, CONTENT);
    openCase(g, d);
    run.seen.push(d);
    delete run.daily[threadOf(d)];
    if (takeTip(g, d)) say(threadOf(d), "note", `${people[d.from].name} từng dặn bạn: dạo này có người hay lấy tên quen để hỏi tiền, nhớ kiểm tra lại.`);
    d.open.forEach((text) => say(threadOf(d), "them", text));
    run.feed.unshift(d.post);
  }
  const deposits = run.seen.filter((d) => isWaiting(g, d) && g.cases[d.id].accepted);
  for (const d of deposits) say(threadOf(d), "them", d.deposit);

  if (long) {
    if ((g.week - 1) % 4 === 0 && !g.gone.includes("me")) run.momReady = true;
    if (!slots.length && !deposits.length && g.week % 2 === 0) dailyMessage();
    if (g.week % 3 === 0) run.feed.unshift(CONTENT.posts[run.postCount++ % CONTENT.posts.length]);
    Fun.weekly();
    Story.weekly();
    run.feed.length = Math.min(run.feed.length, 20);
  }
}

function dailyMessage() {
  const order = shuffle(CONTENT.daily.map((_, i) => i), makeRandom(run.game.seed));
  const m = CONTENT.daily[order[run.dailyCount++ % order.length]];
  if (run.game.gone.includes(m.from)) return;
  m.text.forEach((t) => say(m.from, "them", t));
  run.daily[m.from] = { say: m.say, back: m.back, more: m.more };
}

// Báo trên màn hình khóa: mẹ gọi, tin mới, chuyện xảy ra tuần trước
function notices() {
  const list = [...run.unread.map((k) => ["messages", threadName(k), run.chats[k].at(-1).text ?? "Đã gửi một ảnh", "thread", k]), ...run.news];
  if (run.momReady) list.unshift(["phone", "Mẹ", "Gọi lúc 9 giờ tối", "phone", ""]);
  return list;
}
const noticeRow = ([ic, title, text, act, arg]) =>
  `<li><button class="notice" data-act="${act}" data-arg="${arg}"><span class="tile-icon t-${ic}">${icon(ic)}</span><span class="grow"><b>${title}</b><span class="${act === "home" ? "" : "cut"}">${text}</span></span></button></li>`;

function homeScreen() {
  const g = run.game;
  if (g.mode === "long" && lostPeople(g)) return endGame("alone");
  if (run.billDue) return monthScreen();
  const wait = waiting().length, time = timeOf(g), news = notices();
  const next = g.mode === "long" && !wait ? nextToMeet(g) : undefined;
  const badge = { messages: run.unread.length, phone: run.momReady ? 1 : 0 };
  const names = { messages: "Tin nhắn", phone: "Điện thoại", bank: "Ngân hàng", contacts: "Danh bạ", feed: "Bảng tin", portal: "Cổng trường", notes: "Ghi chú", settings: "Cài đặt" };
  const grid = Object.entries(names)
    .map(([id, name]) => `<button class="tile" data-act="${id}"><span class="tile-icon t-${id}">${icon(id)}${badge[id] ? `<em>${badge[id]}</em>` : ""}</span>${name}</button>`)
    .join("");
  show(
    `<section class="home at-${time}">
      ${wallpaper(time)}
      <div class="widget">
        <div class="when"><div><h1 tabindex="-1">${g.mode === "long" ? weekName(g) : "Một tuần dồn dập"}</h1><p class="small">${now()}</p></div><p class="money">${vnd(g.money)}<span class="small">Tiêu vặt còn ${vnd(pocketLeft(g))}</span></p></div>
        ${slotsBar(true)}
        ${slotsNote()}
        ${wait ? button("messages", `${wait} người đang chờ bạn trả lời`, "", "main") : g.classes ? button("goClass", "Đi học buổi này", "", "main") : ""}
        <div class="ends">${wait ? "" : button("endWeek", g.classes ? "Tua tới hết tuần" : "Kết thúc tuần", "", g.classes ? "" : "main")}
        ${next ? button("meetAndEnd", `Gặp ${people[next].name} rồi hết tuần`, next) : ""}</div>
      </div>
      ${news.length ? `<div class="notices"><ul class="notices">${news.slice(0, 2).map(noticeRow).join("")}</ul>${news.length > 2 ? `<details class="more"><summary>Xem thêm ${news.length - 2} tin báo</summary><ul class="notices">${news.slice(2, 8).map(noticeRow).join("")}</ul></details>` : ""}</div>` : ""}
      <div class="grid">${grid}</div>
    </section>`,
    hhmm(clockOf(g))
  );
  Fun.maybeAd();
}

// Sang tuần mới: thức dậy trong phòng trọ
function wake(text = `${weekName(run.game)}`) {
  if ((run.game.mode === "long" && lostPeople(run.game)) || run.billDue || !World.ok) return homeScreen();
  fade(text, () => {
    World.setDoor(true);
    World.goTo("phong");
    closePhone();
    if (run.unread.length) newMessage();
  }, Fun.loading());
}

function finishWeek() {
  const g = run.game;
  const { shifts, wage, repaid } = endWeek(g);
  for (let i = 0; i < shifts; i++) Fun.count("ca");
  run.news = [];
  const { paid, early, book } = CONTENT.xom.shift.wages;
  if (wage) {
    run.news.push(["bank", "Ngân hàng", `Ting ting! Lương chị Vy trả: +${vnd(wage)}`, "bank", ""]);
    if (!g.gone.includes("vy")) say("vy", "them", ((g.week - 1) % 4 ? early : paid).replace("{tiền}", vnd(wage)));
  } else if (shifts) run.news.push(["contacts", people.vy.name, book.replace("{ca}", shifts).replace("{tiền}", vnd(g.wages)), "bank", ""]);
  run.wage = wage;
  for (const o of repaid) run.news.push(["bank", "Ngân hàng", `Ting ting! ${people[o.person].name} trả lại ${vnd(o.amount)}`, "bank", ""]);
  for (const d of run.seen) {
    const c = g.cases[d.id];
    if (!c.outcome || c.told) continue;
    c.told = true;
    // Lần tới gặp nhau, người trong hẻm sẽ nhắc chuyện này
    if (d.real) run.mood[d.person] = c.outcome;
    else if (c.outcome === "helped") NEIGHBOURS.forEach((p) => (run.mood[p] = "fell"));
    run.news.push(["feed", d.unknown ? "Chuyện của dì Thảo" : `Chuyện của ${people[d.from].name}`, d.news[c.outcome === "helped" ? 0 : 1], "home", ""]);
  }
  Story.close();
  if (wage || repaid.length) tingTing();

  if ((g.week - 1) % 4 === 0) {
    run.momReady = false;
    run.drifted = endMonth(g);
    run.billDue = true;
  } else {
    startWeek();
  }
  tellGone();
  wake();
}

// Năm loại vật lạ xoay vòng mỗi năm tuần. Gặp lại thì kẻ lừa đã đổi cách viết.
const oddRound = () => Math.floor(run.game.week / 5) % 3;

// Ghi vào khung chat, nên chơi không có 3D vẫn xem lại được mình đã được tặng gì
const noteKeep = (p) => say(p, "note", CONTENT.xom.keeps[p].give);

function tellGone() {
  for (const p of run.game.gone) {
    if (run.goneTold.includes(p)) continue;
    run.goneTold.push(p);
    run.news.unshift(["contacts", people[p].name, goneText(p), "person", p]);
  }
}

function monthScreen() {
  const g = run.game;
  const month = monthOf(g.week - 1);
  const due = monthDue(g);
  const short = due - g.money;
  const who = lenders(g);
  const robbed = month === 9 && run.ending === "lost";
  const debt = total(g.loans);
  // Tách lương với tiền mới vay ra khỏi ví, để thấy tháng này sống bằng cái gì
  const wage = run.wage ?? 0, borrowed = total(g.newLoans);
  const money = `<ul class="rows"><li><span>Trong ví trước ngày lương</span><span>${vnd(g.money - wage - borrowed)}</span></li>
    ${wage ? `<li><span>Lương chị Vy trả</span><span class="plus">+${vnd(wage)}</span></li>` : ""}
    ${borrowed ? `<li><span>Mới vay ${g.newLoans.map((l) => people[l.person].name).join(", ")}</span><span class="plus">+${vnd(borrowed)}</span></li>` : ""}
    <li><span>Tiền phòng, ăn, đi lại</span><span>-${vnd(RULES.monthCost)}</span></li>
    ${g.retake ? `<li><span>Học lại một môn vì cúp quá nhiều</span><span>-${vnd(g.retake)}</span></li>` : ""}
    ${g.prepaid ? `<li><span>Khoản đã đóng trước</span><span>+${vnd(g.prepaid)}</span></li>` : ""}
    ${debt ? `<li><span>Trả nợ ${g.loans.map((l) => people[l.person].name).join(", ")}</span><span>-${vnd(debt)}</span></li>` : ""}
    <li class="sum"><span>${short > 0 ? "Còn thiếu" : "Còn lại"}</span><span>${vnd(Math.abs(short))}</span></li></ul>`;
  const drift = run.drifted.length ? `<p>Cả tháng bạn chưa gặp ${run.drifted.map((p) => people[p].name).join(", ")}. Mọi người bớt thân với bạn một chút.</p>` : `<p>Tháng này bạn gặp đủ mọi người.</p>`;
  const ask = who.length
    ? `<p>${robbed ? "Muốn vay, bạn phải kể lại chuyện vừa xảy ra." : "Bạn có thể hỏi vay người đủ thân. Mỗi người chỉ cho vay một lần, tháng sau trả."}</p>
       ${who.map((p) => button("borrow", robbed ? `Kể cho ${people[p].name} nghe và hỏi vay` : `Hỏi vay ${people[p].name}`, p)).join("")}`
    : `<p>Không còn ai đủ thân để hỏi vay.</p>${button("broke", "Trả phòng", "", "main")}`;
  show(
    `<section class="page month"><h1 tabindex="-1">Hết tháng <b>${calendarMonth(month)}</b></h1>${money}${drift}
      ${short > 0 ? ask : button("payMonth", month === 9 ? "Trả tiền và khép lại năm nhất" : "Trả tiền, sang tháng mới", "", "main")}</section>`,
    "20:15"
  );
}

// Đầu tháng mẹ gửi tiền. Báo như ngân hàng báo, để thấy tiền sống từ đâu ra
const momMoney = () => run.news.unshift(["bank", "Ngân hàng", `Ting ting! Mẹ gửi tiền tháng này: +${vnd(RULES.allowance)}`, "bank", ""]);

function afterMonth() {
  const g = run.game;
  const month = monthOf(g.week - 1);
  if (month === 9) return endGame(ending(g));
  startWeek();
  momMoney();
  if (month === 3 || month === 6) {
    return show(
      `<section class="page file"><h1 tabindex="-1">Ở đâu đó, có người đang ghi chép về bạn</h1>
        ${dossier()}<p>Hắn chọn chiêu tiếp theo dựa trên những gì bạn đã làm.</p>${button("wake", "Sang tháng mới", "", "main")}</section>`
    );
  }
  wake();
}

// ---------- Cao trào ----------

const skipButton = () => button("skip", "Bỏ qua, không mất tiền", "", "skip");

function ringClimax() {
  run.scene = true;
  run.asked = {};
  deadline = 90;
  onPowerOff = () => endScene("power");
  vibrate();
  ring();
  Sound.scene({ time: "khuya", rain: true, place: "phong", mood: "cang" });
  if (World.ok) {
    World.odd(null);
    World.mark([]);
    World.setRain(true);
    World.setTime("khuya");
    World.goTo("ban");
    World.cast.khang.g.visible = false; // Khang đi vắng, lát nữa mới về
  }
  const g = run.game;
  const when = g.mode === "long" ? `${weekName(g)}, 8 giờ tối` : "Tám tháng sau, 8 giờ tối";
  const saved = g.mode === "long" ? "" : `Tám tháng qua bạn để dành thêm ${vnd(SAVED_LATER)}. `;
  callScreen("", when, `<p>${saved}Bạn đang có ${vnd(g.money)} trong tài khoản.</p><div class="acts">${button("scene", "Nghe máy", 0, "main")}</div>`);
  clockEl.textContent = "20:00";
}

// Vụ lừa gần nhất bạn dính, để hắn nhắc lại đúng tên và đúng số tiền
const lastFall = () => run.seen.filter((d) => !d.real && d.tpl === run.game.lastTrap && run.game.cases[d.id].paid).at(-1);

function openingLine() {
  if (run.game.lastTrap === "luatsu") return scene.openings.luatsu;
  const d = lastFall();
  if (!d) return scene.openings.none;
  return scene.openings[d.tpl].replaceAll("{ten}", people[d.from].name).replaceAll("{tien}", vnd(run.game.cases[d.id].paid));
}
function needleLine() {
  const g = run.game;
  const who = g.gone[0] ?? g.warned.at(-1);
  const kind = g.gone.length ? "gone" : g.warned.length ? "warned" : run.seen.some((d) => g.cases[d.id].checked.length) ? "checked" : "none";
  return scene.needle[kind].replaceAll("{ten}", people[who]?.name);
}

// Đồng hồ của hắn chỉ để dọa: về 0 thì không có gì xảy ra
const deadlineText = () => (deadline > 0 ? `${scene.deadline} ${Math.floor(deadline / 60)}:${String(deadline % 60).padStart(2, "0")}` : scene.deadlineOver);
function startPressure(step) {
  clearInterval(pressure);
  if (step === 0) return;
  Sound.play(step === 2 ? "knock" : "thunder");
  pressure = setInterval(() => {
    if (isPaused()) return;
    deadline = Math.max(0, deadline - 1);
    if (step === 3 || deadline % 2) Sound.play("heartbeat");
    if (deadline % 23 === 0 && deadline) Sound.play("thunder");
    const el = document.getElementById("deadline");
    if (el) el.textContent = deadlineText();
  }, 1000);
}

function sceneScreen(step) {
  const g = run.game;
  document.body.classList.add("dark");
  startPressure(step);
  clearTimeout(callTimer);
  onPowerOff = () => endScene("power");
  if (World.ok) {
    World.lightsOut(step);
    if (step >= 2) World.setDoor(false);
  }

  const tookTrial = run.seen.some((d) => !d.real && g.cases[d.id].accepted);
  const next = button("scene", "Nghe tiếp", step + 1, "main");
  const clock = `<p class="order" id="deadline">${deadlineText()}</p>`;
  const canOpen = !g.gone.includes("khang"); // Khang còn chơi với bạn thì mới tới gõ cửa
  const acts = (html) => `<div class="acts">${html}</div>`;
  const body = [
    `<p class="say">${scene.intro}</p><p class="say">${openingLine()}</p>${tookTrial ? `<p class="say">${scene.trialMoney}</p>` : ""}${acts(Story.talkBack(0) + next)}`,
    `${crowd(g.gone, true)}<p class="say">${scene.secret}</p><p class="say">${needleLine()}</p>${clock}${acts(Story.talkBack(1) + next)}`,
    `${crowd(PEOPLE_IDS)}<p class="say">${scene.isolate}</p>${canOpen ? `<p class="hint">${scene.knock}</p>` : g.away.includes("khang") ? `<p class="hint">${STORY.farText}</p>` : ""}${clock}${acts(`${Story.talkBack(2)}<div class="two">${button("", "Gọi mẹ", "", canOpen ? "" : "wide", true)}${canOpen ? button("openDoor", "Mở cửa", "", "main") : ""}</div>${next}`)}`,
    `<p class="say">${scene.demand}</p>${clock}${acts((Story.cracks() >= STORY.backtalk.need ? button("askLast", STORY.backtalk.last, "", "main") : "") + button("transfer", `Chuyển ${vnd(g.money)}`, "", "danger"))}`,
  ][step];
  callScreen("", "Cuộc gọi đang diễn ra", body);
  Story.drawCracks();
  clockEl.textContent = step === 3 ? "21:00" : "20:00";
  if (step === 3 && !hasCalled && whoCalls(g)) callTimer = setTimeout(incomingCall, 6000);
}

function incomingCall() {
  clearTimeout(callTimer);
  if (isPaused()) return void (callTimer = setTimeout(incomingCall, 500));
  hasCalled = true;
  vibrate();
  ring();
  const who = whoCalls(run.game);
  const call = scene.calls[who];
  callScreen(
    who,
    `9 giờ tối, có cuộc gọi chen vào${who === "me" ? "" : `. Mẹ đã lâu không gọi, tối nay là ${people[who].name}`}`,
    `<p class="say">${call.ask}</p><p class="order">Đầu dây kia ra lệnh: "${scene.order}"</p>
     <div class="acts">${button("truth", call.truth, "", "main")}${button("lie", call.lie, "", "main")}</div>`
  );
  clockEl.textContent = "21:00";
}

function endScene(result) {
  clearTimeout(callTimer);
  clearInterval(pressure);
  Sound.scene({ mood: "im" });
  onPowerOff = null;
  run.ending = result;
  if (result === "lost" && run.game.money) move(run.game, -run.game.money, "Tài khoản tạm giữ");
  if (["truth", "power", "door"].includes(result)) blackScreen("after", "Một lúc sau");
  else actions.after();
}

// ---------- Kết cục và hồ sơ ----------

const GOOD_ENDINGS = ["full", "warm", "passed"];

// Kết cục diễn ra trong xóm trước, rồi mới tới trang cuối
function endGame(kind) {
  run.over = run.scene = true;
  const good = GOOD_ENDINGS.includes(kind);
  Sound.scene({ time: "toi", rain: false, place: good ? "hem" : "phong", mood: good ? "am" : "im" });
  if (!World.ok || (!good && !endings.quiet[kind])) return endPage(kind);
  document.body.classList.remove("phone-on");
  World.odd(null);
  World.mark([]);
  World.setRain(false);
  if (good) {
    const guests = ["linh", "khang", "quan", "vy", "di", "me"].filter((p) => !run.game.gone.includes(p) || run.game.away.includes(p));
    run.party = { kind, guests };
    return fade(CONTENT.gather.title, () => {
      World.gather(guests);
      partyTalk(0);
    });
  }
  fade("9 giờ tối", () => {
    World.setTime("toi");
    World.goTo("ban");
    World.deskPhone.visible = true;
    talk("", endings.quiet[kind], [["endPage", endings.quiet.button, kind]], "Phòng trọ");
  });
}

// Mỗi người nói một câu, tùy chuyện đã xảy ra giữa hai người trong ván này
function partyLine(p) {
  const g = run.game;
  if (p === "me" && run.ending) return CONTENT.gather.climax[run.ending];
  if (g.away.includes(p)) return STORY.farBack;
  const last = run.seen.filter((d) => d.real && d.person === p && g.cases[d.id].outcome).at(-1);
  return CONTENT.gather[p][g.warned.includes(p) ? "warned" : last ? g.cases[last.id].outcome : "plain"];
}
function partyTalk(i) {
  const { kind, guests } = run.party;
  if (i >= guests.length) return endPage(kind);
  const { next, last } = CONTENT.gather;
  talk(guests[i], partyLine(guests[i]), [["partyTalk", i + 1 < guests.length ? next : last, i + 1]]);
}

function endPage(kind) {
  const g = run.game;
  talkEl.hidden = true;
  if (GOOD_ENDINGS.includes(kind)) Sound.play("win");
  Fun.judge(kind);
  const [heading, text] = endings[kind];
  show(
    `<section class="page end"><h1 tabindex="-1">${heading}</h1><p class="lead">${text}</p>
      ${g.warned.length >= 3 ? `<p class="lesson">${endings.warner}</p>` : ""}
      <ul class="rows"><li><span>Tiền còn lại sau khi trừ nợ</span><span>${vnd(g.money - total(g.loans))}</span></li>
      <li><span>Người còn liên lạc</span><span>${6 - g.gone.length} trên 6</span></li></ul>
      ${Fun.summary()}
      ${crowd(g.gone)}${g.gone.includes("me") ? button("file", "Xem hồ sơ hắn viết về bạn", "", "main") : button("momEnd", "Còn một chuyện của mẹ", "", "main")}</section>`
  );
}

// Gọi hỏi, gặp, xin bằng chứng, xin nghe máy, hỏi lại chuyện cũ: cái nào cũng là kiểm tra lại
const timesChecked = (c) => c.checked.length + (c.proofAsked ? 1 : 0) + (c.asked ?? []).filter((what) => what === "call" || what.startsWith("cu")).length;
function dossier() {
  const g = run.game;
  const traps = [...new Set(g.traps)];
  const calls = run.seen.reduce((n, d) => n + timesChecked(g.cases[d.id]), g.secretsUsed.length);
  const lines = [
    ...(traps.length ? traps.map((t) => file.trap[t]) : [file.noTrap]),
    calls ? `Có kiểm tra lại ${calls} lần. Loại này phiền.` : "Chưa kiểm tra lại lần nào.",
    ...(g.warned.length ? [`Còn đi báo cho ${g.warned.map((p) => people[p].name).join(", ")}.`] : []),
    ...(run.ending ? [file.climax[run.ending]] : []),
  ];
  return `<div class="dossier"><img src="${portrait("la")}" alt=""><b>Mục tiêu số 0417</b><ul>${lines.map((l) => `<li>${l}</li>`).join("")}</ul></div>`;
}

function fileScreen() {
  const g = run.game;
  if (g.mode === "quick") Fun.judge("quick");
  const long = g.mode === "long";
  const judged = run.seen.filter((d) => g.cases[d.id].outcome).map((d) => ({ d, right: (g.cases[d.id].outcome === "helped") === d.real }));
  const shown = long ? judged.filter((x) => !x.right) : judged;
  const review = shown
    .map(({ d, right }) => `<li class="${right ? "right" : "wrong"}"><b>${d.unknown ? "Số lạ, xưng dì Thảo" : people[d.from].name}: ${d.real ? "chuyện thật" : "chuyện giả"}, bạn quyết định ${right ? "đúng" : "sai"}</b>
      <p class="small">"${d.open.at(-1)}"</p>${Story.replay(d)}<ul>${d.clues.map((c) => `<li>${c}</li>`).join("")}</ul></li>`)
    .join("");
  show(
    `<section class="page file"><h1 tabindex="-1">Hồ sơ của kẻ lừa đảo</h1>${dossier()}
      ${run.ending ? `<h2>Vì sao hắn mở đầu cuộc gọi như vậy?</h2><p>${file.why[g.lastTrap ?? "none"]}</p>` : ""}
      <h2>${long ? `Bạn quyết định đúng ${judged.length - shown.length} trên ${judged.length} vụ` : "Xem lại từng vụ"}</h2>
      ${Story.readRight() ? `<p>Bảng bốn ô: bạn xếp trúng ${Story.readRight()} trên ${judged.length} vụ.</p>` : ""}
      ${review ? `<ul class="results">${review}</ul>` : "<p>Không có vụ nào sai.</p>"}
      ${long ? "" : Fun.gotAwards()}
      <p class="last-line">${file.last}</p>
      ${long ? `<p class="small">Mã ván: ${g.seed}</p>` : (run.quiz ? button("quizAgain", "Làm lại năm tin nhắn", "", "main") : "") + button("startLong", "Chơi trọn 9 tháng", "", run.quiz ? "" : "main")}
      ${button("card", "Làm thẻ cho nhà mình")}${button("title", "Về trang đầu", "", long ? "main" : "")}</section>`
  );
}

// ---------- Mọi nút bấm ----------

// Nút trong khung chat gửi "mã vụ" hoặc "mã vụ:chi tiết"
const withCase = (fn) => (arg) => {
  const [id, extra] = arg.split(":"), d = caseById(id);
  return fn(d, threadOf(d), extra);
};
const markAsked = (d, what) => (run.game.cases[d.id].asked ??= []).push(what);

const actions = {
  ...Fun.actions,
  ...Toys.actions,
  ...Lessons.actions,
  ...Story.actions,
  title: titleScreen,
  home: homeScreen,
  wake: () => wake(),
  partyTalk: (i) => partyTalk(Number(i)),
  endPage,
  closePhone,
  togglePhone() {
    if (!phoneIsOn()) return run.intro || Shift.on || isTalking() ? toast(run.intro ? "Điện thoại đang ở trên bàn." : "Đang trong ca, cất điện thoại đã.") : actions.takePhone();
    if (canClose()) {
      closePhone();
      lockMouse();
    }
  },
  takePhone() {
    run.usedPhone = true;
    homeScreen();
  },
  messages: messagesApp,
  thread: (key) => threadApp(key),
  tab(id) {
    const swap = id === "ket" || desk.tab === "ket";
    desk.tab = id;
    threadApp(desk.key, !swap);
  },
  board(key) {
    threadApp(key);
    actions.tab("ket");
  },
  refusing(on) {
    desk.refusing = !!on;
    threadApp(desk.key, true);
  },
  // Kính lúp gửi dấu cách để mở ô tìm, chuỗi rỗng để đóng
  find(words) {
    desk.find = words === "" ? null : words.trim();
    threadApp(desk.key);
    screenEl.querySelector("#find")?.focus();
  },
  oldChat(who) {
    threadApp(who);
    desk.find = "";
    threadApp(who);
    screenEl.querySelector(".log").scrollTop = 0;
  },
  pin(arg) {
    const cut = arg.lastIndexOf(":"), key = arg.slice(0, cut), { text } = run.chats[key][arg.slice(cut + 1)];
    if (isPinned(key, text)) run.pins = run.pins.filter((p) => p.key !== key || p.text !== text);
    else run.pins = [...run.pins, { key, text }].slice(-20);
    threadApp(key, true);
    toast(isPinned(key, text) ? "Đã ghim vào Ghi chú." : "Đã bỏ ghim.");
  },
  unpin(i) {
    run.pins.splice(i, 1);
    notesApp();
  },
  phone: () => phoneApp(),
  phoneAbout: phoneApp,
  bank: bankApp,
  contacts: contactsApp,
  person: personApp,
  feed: feedApp,
  portal: portalApp,
  notes: notesApp,
  settings: settingsApp,

  async install() {
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    titleScreen();
  },
  toggle(key) {
    settings[key] = !settings[key];
    store.set("ting-ting-cai-dat", settings);
    document.documentElement.classList.toggle("big", settings.bigText);
    Sound.refresh();
    Guide.draw();
    if (isPaused()) pauseMenu();
    else if (screenEl.querySelector(".settings")) settingsApp();
  },
  lang(id) {
    Lang.set(id);
    if (!run) titleScreen();
    else settingsApp();
  },
  learnAgain() {
    Guide.again();
    if (isPaused()) pauseEl.close();
    toast("Hướng dẫn sẽ chỉ lại từ đầu.");
  },
  // Chọn một bài trong máy làm nhạc chuông, hoặc quay về chuông có sẵn
  pickRing() {
    const input = (ringInput = Object.assign(document.createElement("input"), { type: "file", accept: "audio/*" }));
    input.onchange = () => input.files[0] && changeRing(input.files[0]);
    input.click();
  },
  dropRing: () => changeRing(null),
  pause,
  unpause: () => pauseEl.close(),
  quality(value) {
    settings.quality = Number(value);
    store.set("ting-ting-cai-dat", settings);
    World.quality(settings.quality);
    pauseMenu();
  },
  // Mở như app thì đóng được cửa sổ. Mở bằng tab thì trình duyệt không cho, nên về trang đầu và nói rõ.
  quit() {
    save();
    window.close();
    setTimeout(() => {
      titleScreen();
      toast("Trình duyệt không cho game tự đóng tab. Bạn đóng tab này là thoát hẳn.");
    }, 300);
  },

  // Mở đầu
  startQuick() {
    run = newRun(newQuickGame());
    actions.dayOne();
  },
  startLong() {
    const typed = Number(screenEl.querySelector("#seed")?.value);
    run = newRun(newLongGame(typed > 0 ? Math.floor(typed) : 1 + Math.floor(Math.random() * 999999), TEMPLATES));
    momMoney();
    actions.dayOne();
  },
  resume() {
    run = loadRun(store.get(SAVE));
    if (!run.started) return actions.dayOne(); // thoát giữa phần mở đầu thì nghe mẹ gọi lại từ đầu
    if (!World.ok || run.billDue) return homeScreen();
    World.goTo("phong");
    closePhone();
  },
  // Đêm đầu tiên: đứng trong phòng trọ, điện thoại reo trên bàn
  dayOne() {
    hasCalled = false;
    run.intro = true;
    document.body.classList.remove("dark");
    if (!World.ok) return actions.dayOneCall();
    fade("Tháng 9, ngày đầu tiên ở trọ, 9 giờ tối", () => {
      World.goTo("giuong");
      closePhone();
      ring();
      vibrate();
    });
  },
  dayOneCall() {
    run.intro = false;
    callScreen("me", "Ngày đầu tiên ở trọ, 9 giờ tối", button("answerMom", "Nghe máy", "", "main"));
  },
  answerMom() {
    callScreen("me", "Đang nói chuyện", `<p class="say">${dayOne.hello}</p>${dayOne.answers.map((a, i) => button("talkMom", a.say, i)).join("")}`);
  },
  talkMom(i) {
    callScreen("me", "Đang nói chuyện", `<p class="say">${dayOne.answers[i].reply}</p><p class="say">${dayOne.bye}</p>${holdHint()}`);
    onPowerOff = () => blackScreen(run.game.mode === "long" ? "dayTwo" : "begin", "Sáng hôm sau");
  },
  dayTwo() {
    if (World.ok) return fade(dayTwo.note, () => {
      World.goTo("tradda");
      closePhone();
      talk("linh", dayTwo.lines[0], [["dayTwoNote", dayTwo.button]]);
    });
    callScreen(dayTwo.who, dayTwo.note, `${dayTwo.lines.map((l, i) => `<p class="${i ? "hint" : "say"}">${l}</p>`).join("")}${button("dayThree", dayTwo.button, "", "main")}`);
  },
  dayTwoNote: () => talk("", dayTwo.lines[1], [["dayThree", "Mình nhớ rồi"]], "Chuyện chỉ hai người biết"),
  dayThree() {
    talkEl.hidden = true;
    callScreen(dayThree.who, dayThree.note, `<p class="say">${dayThree.ask}</p>${button("dayThreeCall", dayThree.call, "", "main")}`);
  },
  dayThreeCall() {
    callScreen(dayThree.who, "Đang nói chuyện", `<p class="say">${dayThree.answer}</p>${button("dayThreePay", dayThree.pay, "", "main")}`);
  },
  dayThreePay() {
    tingTing();
    callScreen(dayThree.who, "Chiều hôm đó", `<p class="hint">${dayThree.back}</p>${button("begin", "Vào tuần đầu tiên", "", "main")}`);
  },
  begin() {
    run.intro = false;
    run.started = true;
    startWeek();
    wake(run.game.mode === "long" ? weekName(run.game) : "Một tuần dồn dập");
  },

  // Trong khung chat
  help: withCase((d, key) => {
    if (!d.trial || run.game.cases[d.id].accepted) return transferApp(d);
    help(run.game, d);
    say(key, "me", mine(d, "Ok, cho {tôi} thử một buổi"));
    say(key, "note", `Ting ting! Tài khoản nhận được ${vnd(d.trial)}`);
    tingTing();
    replyIn(key, d.trialReply + (isWaiting(run.game, d) ? ". " + d.deposit : ""));
  }),
  pay: withCase((d, key, how) => {
    if (how === "half") say(key, "me", mine(d, "Lần này {tôi} lo được một nửa thôi nha {bạn}"));
    if (how === "ung") {
      const amount = advance(run.game, d.ask - run.game.money);
      say("vy", "me", CONTENT.xom.shift.wages.ask.replace("{tiền}", vnd(amount)));
      say("vy", "note", `Ting ting! CÀ PHÊ VY gửi bạn ${vnd(amount)}`);
    }
    help(run.game, d, how === "half" ? 0.5 : 1);
    say(key, "note", `Bạn đã chuyển ${vnd(run.game.cases[d.id].paid)} cho ${d.receiver}`);
    replyIn(key, d.paid);
  }),
  refuse: withCase((d, key, tone = "plain") => {
    refuse(run.game, d, tone);
    desk.refusing = false;
    if (d.real) Fun.count("nghioan");
    say(key, "me", mine(d, {
      plain: "Xin lỗi {bạn}, lần này {tôi} không giúp được",
      honest: "Nói thật là dạo này nhiều tin giả quá, {tôi} sợ nên chưa dám chuyển. {Bạn} đừng buồn nha",
      cold: "Không. {Bạn} đừng hỏi nữa",
    }[tone]));
    tellGone();
    replyIn(key, (tone === "honest" && d.honest) || d.refused);
  }),
  ask: withCase((d, key, what) => {
    markAsked(d, what);
    say(key, "me", mine(d, QUESTIONS[what][1]));
    replyIn(key, what === "account" ? `${d.receiver}\n${d.account}` : d[what]);
  }),
  recall: withCase((d, key, n) => {
    markAsked(d, "cu" + n);
    const story = run.recall[d.from][n];
    say(key, "me", story.ask);
    replyIn(key, story[d.recall] ?? CONTENT.vagueOld);
  }),
  postpone: withCase((d, key) => {
    postpone(run.game, d);
    say(key, "me", mine(d, "Để {tôi} xem rồi nhắn lại sau nha {bạn}"));
    replyIn(key, d.later);
  }),
  proof: withCase((d, key) => {
    run.game.cases[d.id].proofAsked = true;
    say(key, "me", mine(d, "Có hình hay giấy tờ gì cho {tôi} xem với {bạn}"));
    replyIn(key, d.proof);
  }),
  secret: withCase((d, key) => {
    run.game.secretsUsed.push(d.from);
    markAsked(d, "rieng");
    say(key, "me", people[d.from].secret.ask);
    replyIn(key, d.secret);
  }),
  warn: withCase((d, key) => {
    warn(run.game, d);
    run.mood[d.person] = "warned";
    say(key, "note", "Bạn dùng một buổi để báo tin");
    say(key, "other", d.warnReply, people[d.person].name + ", qua điện thoại");
    threadApp(key);
  }),
  daily(arg) {
    const [key, i] = arg.split(":"), { say: first, back, more = [] } = run.daily[key];
    const [text, answer, points] = [[first, back, 2], ...more][i ?? 0];
    delete run.daily[key];
    if (points) greet(run.game, key, points);
    say(key, "me", text);
    replyIn(key, answer);
  },
  chat(arg) {
    const [key, i] = arg.split(":"), { week } = run.game;
    const [text, answer, who] = (key === "nhom" ? OLD_GROUP : HISTORY[key]).chitchat[i];
    if (run.chatted[key]?.week !== week) run.chatted[key] = { week, said: [] };
    run.chatted[key].said.push(Number(i));
    if (people[key]) greet(run.game, key);
    say(key, "me", text);
    replyIn(key, answer, who);
  },

  // Gọi hỏi chuyện
  dial(arg) {
    const [who, id] = arg.split(":");
    const g = run.game;
    const topics = askable();
    if (!topics.length) return toast("Tuần này chưa có chuyện gì cần hỏi.");
    if (!id && topics.length > 1) return chooseTopic(who);
    const d = id ? caseById(id) : topics[0];
    const c = g.cases[d.id];
    if (c.checked.includes(who)) return toast("Bạn đã hỏi nơi này về chuyện đó rồi.");
    if (!check(g, d, who)) return toast("Tuần này hết buổi trống rồi.");
    const place = people[who] ?? places[who];
    const reply = d.checks[who]?.reply ?? place.unknown;
    say(threadOf(d), "note", `Bạn dùng một buổi để gọi ${place.name}`);
    say(threadOf(d), "other", reply, place.name + ", qua điện thoại");
    callScreen(who, `Hỏi về chuyện của ${threadName(threadOf(d))}`, `<p class="say">${reply}</p>${button("thread", "Cúp máy", threadOf(d), "main")}`);
  },
  lookup: withCase((d, key) => {
    if (!check(run.game, d, "portal")) return;
    const { reply } = d.checks.portal;
    run.portal.unshift(["Kết quả tra cứu", reply]);
    say(key, "note", "Bạn dùng một buổi để tra cổng trường");
    say(key, "other", reply, "Cổng trường");
    portalApp();
  }),
  mom() {
    run.momReady = false;
    run.game.met.push("me");
    Fun.count("me");
    if (Story.momAsks()) return Story.momCall("home", "Chào mẹ, con ngủ đây");
    callScreen("me", "Đang nói chuyện", `<p class="say">${Fun.gag("me") ?? Fun.momExtra()}</p><p class="say">${CONTENT.momCalls[monthOf(run.game.week) - 1]}</p>${button("home", "Chào mẹ, con ngủ đây", "", "main")}`);
  },
  // Trong xóm
  talkTo,
  endTalk,
  askFace(arg) {
    const [who, id] = arg.split(":");
    const d = caseById(id);
    const key = placeOf[who] ?? who;
    if (!check(run.game, d, key, true)) return endTalk();
    const { name } = people[key] ?? places[key];
    const { reply, solid } = answerOf(d, key, true);
    const { cues, ponder } = CONTENT.xom;
    const cue = (solid && d.person === who && cues[who]?.[d.real ? "real" : d.kind]) || ponder[who];
    say(threadOf(d), "note", `Bạn dùng một buổi để tới gặp ${name}`);
    say(threadOf(d), "other", reply, name + ", nói trực tiếp");
    const next = d.person === who && canWarn(run.game, d) ? [["warnFace", "Báo cho biết có người lừa, mất một buổi", id]] : [];
    talk(who, `Bạn đưa tin nhắn ra. ${cue}<br>"${reply}"`, [...next, ["endTalk", "Cảm ơn nha"]]);
  },
  warnFace(id) {
    const d = caseById(id);
    warn(run.game, d);
    run.mood[d.person] = "warned";
    say(threadOf(d), "note", "Bạn dùng một buổi để báo tin");
    talk(d.person, d.warnReply, [["endTalk", "Có gì gọi mình liền nha"]]);
  },
  meetFace(p) {
    const isNew = !run.game.keeps.includes(p);
    if (!meet(run.game, p)) return;
    talk(p, people[p].meet[run.game.week % people[p].meet.length], [[isNew ? "takeKeep" : "endTalk", "Hôm nay vui ghê", p]], "Một buổi với " + people[p].name);
    if (isNew) noteKeep(p);
  },
  takeKeep: (p) => talk(p, CONTENT.xom.keeps[p].give, [["endTalk", "Mình đem về để trong phòng"]]),
  // Xem kỷ vật thì nhớ lại chuyện chỉ hai người biết
  lookKeep: (p) => talk("", `${CONTENT.xom.keeps[p].look}<br>${people[p].fact}`, [["endTalk", "Mình nhớ mà"]], World.KEEPSAKES[p].label),

  // Vật lạ trong xóm
  lookOdd(kind) {
    const { texts, choices } = CONTENT.xom.odds[kind];
    const mixed = shuffle(choices, dice(run.game, 2)); // đổi chỗ các nút để không bấm theo thói quen
    talk("", texts[oddRound()], mixed.map(([pick, label]) => (pick === "later" ? ["endTalk", label] : ["handleOdd", label, pick])), World.ODDS[kind].label);
  },
  handleOdd(pick) {
    const kind = oddNow(run.game);
    if (!kind) return endTalk();
    const { who } = ODD_RULES[kind];
    const { right, wrong } = CONTENT.xom.odds[kind];
    const lost = handleOdd(run.game, pick === "right");
    if (pick === "right") {
      Sound.play("paper");
      if (run.game.gone.includes(who)) return talk("", CONTENT.xom.odds.gone, [["endTalk", "Ừ"]], "Xong một việc");
      return talk(who, `"${right[oddRound()]}"`, [["endTalk", "Có gì đâu"]]);
    }
    Sound.play("wrong");
    talk("", `${wrong}<br>${ODD_RULES[kind].money ? `Bạn mất ${vnd(lost)}.` : `${people[who].name} bớt thân với bạn một chút.`}`, [["endTalk", "Mình nhớ rồi"]], "Hóa ra là bẫy");
    tellGone();
  },
  lookAt(id) {
    const [name, text] = CONTENT.xom.look[id];
    talk("", `${text}<br>${Fun.lookAgain(id)}`, [["endTalk", "Ừ"]], name);
  },
  board() {
    const [name, text] = CONTENT.xom.look.bang;
    const d = askable().find((x) => x.checks.portal && !hasAsked(run.game, x, "portal"));
    talk("", text, [...(d && run.game.slots ? [["boardLookup", "Tra khoản thu đang được hỏi, mất một buổi", d.id]] : []), ["endTalk", "Đọc xong"]], name);
  },
  boardLookup(id) {
    actions.lookup(id);
    closePhone();
    talk("", caseById(id).checks.portal.reply, [["endTalk", "Hiểu rồi"]], "Kết quả tra cứu");
  },
  door: () => World.setDoor(!World.door),
  sleep() {
    const wait = waiting().length;
    if (wait) return toast(`Còn ${wait} người chờ bạn trả lời. Mở điện thoại đọc tin đã.`);
    const left = shiftsLeft(run.game), { classes } = run.game;
    const plan = [classes && `đi học nốt ${classes} buổi (không có điểm cộng)`, left && `đi làm ${left} ca, mỗi ca bốn tiếng`].filter(Boolean);
    talk("", plan.length ? `Tua tới cuối tuần, bạn sẽ ${plan.join(", rồi ")}.` : "Tuần này đã dùng hết buổi.", [["endWeek", plan.length ? "Tua luôn" : "Ngủ thôi"], ["endTalk", "Khoan đã"]], "Giường của bạn");
  },

  // Ca làm ở quán
  askShift() {
    if (!canWork(run.game)) return talk("vy", "Tháng này em làm đủ ca rồi. Nghỉ đi em.", [["endTalk", "Dạ"]]);
    if (run.game.gone.includes("vy")) return toast("Chị Vy không muốn nói chuyện với bạn nữa.");
    talk("vy", CONTENT.xom.shift.invite, [["startShift", "Đứng quầy"], ["quickShift", "Làm nhanh cho xong ca"], ["endTalk", "Để sau chị ơi"]]);
  },
  startShift() {
    Shift.start();
  },
  quickShift() {
    if (!work(run.game)) return;
    Fun.count("ca");
    shiftOver(() => talk("vy", `Hết ca rồi. ${bookLine()}<br>${Fun.boss()}`, [["endTalk", "Em cảm ơn chị"]]));
  },
  pour: (id) => Shift.pour(id),
  spill: () => Shift.spill(),
  serve: () => Shift.serve(),
  giveCup: () => Shift.give(),
  waitTing: () => Shift.wait(),
  nextGuest: () => Shift.next(),
  calmGuest: () => Shift.calm(),
  doubtGuest: () => Shift.doubt(),
  lookCounter: () => Shift.look(),
  backToGuest: () => Shift.back(),
  recipes: () => Shift.recipes(),
  tablet: () => Shift.tablet(),
  qrStand: () => Shift.code(),
  peelQr: () => Shift.peel(),

  meet(p) {
    const isNew = !run.game.keeps.includes(p);
    if (!meet(run.game, p)) return;
    if (isNew) noteKeep(p);
    personApp(p);
    toast(`${people[p].meet[run.game.week % people[p].meet.length]}${isNew ? ` ${CONTENT.xom.keeps[p].give}` : ""}`);
  },

  // Hết tuần, hết tháng
  endWeek() {
    const g = run.game;
    talkEl.hidden = true;
    if (g.mode === "quick") return actions.quickSummary();
    if (g.week === RULES.climaxWeek && !run.ending) return ringClimax();
    finishWeek();
  },
  meetAndEnd(p) {
    if (!run.game.keeps.includes(p)) noteKeep(p);
    meet(run.game, p);
    actions.endWeek();
  },
  quickSummary() {
    const g = run.game;
    const before = g.money;
    const { shifts, wage, repaid } = endWeek(g);
    if (wage) tingTing();
    const row = (name, amount, sign = "") => `<li><span>${name}</span><span class="${sign && "plus"}">${sign}${vnd(amount)}</span></li>`;
    const money = `<ul class="rows">${row("Trong ví trước đó", before)}${repaid.map((o) => row(`${people[o.person].name} trả lại`, o.amount, "+")).join("")}
      ${wage ? row(`Lương chị Vy trả${shifts ? `, cuối tuần làm ${shifts} ca` : ""}`, wage, "+") : ""}<li class="sum"><span>Còn trong ví</span><span>${vnd(g.money)}</span></li></ul>`;
    const results = run.seen
      .map((d) => `<li class="story">${avatar(threadOf(d))}<b>${d.unknown ? "Dì Thảo" : people[d.from].name}</b><p>${d.news[g.cases[d.id].outcome === "helped" ? 0 : 1]}</p>${g.cases[d.id].warned ? `<p class="good">Bạn đã báo tin kịp lúc.</p>` : ""}</li>`)
      .join("");
    show(`<section class="page"><h1 tabindex="-1">Cuối tuần</h1><ul class="results">${results}</ul>${money}${button("momNight", "9 giờ tối, mẹ gọi", "", "main")}</section>`, "20:15");
  },
  eightMonths() {
    move(run.game, SAVED_LATER, "Để dành trong tám tháng");
    ringClimax();
  },
  borrow(p) {
    borrow(run.game, p);
    monthScreen();
    toast(`${people[p].name}: ${people[p].lend}`);
  },
  payMonth() {
    if (!payMonth(run.game)) return;
    run.billDue = false;
    afterMonth();
  },
  broke: () => endGame("broke"),

  // Cao trào
  scene: (step) => sceneScreen(Number(step)),
  transfer() {
    // Người thân luôn kịp gọi trước khi tiền đi
    if (!hasCalled && whoCalls(run.game)) return incomingCall();
    endScene("lost");
  },
  truth() {
    const who = whoCalls(run.game);
    callScreen(who, "Đang nói chuyện", `<p class="say">${scene.calls[who].rescue}</p>${holdHint()}`);
    onPowerOff = () => endScene("truth");
  },
  lie: () => sceneScreen(3),
  // Khang quên chìa khóa: mở cửa là có người ở cạnh
  openDoor() {
    clearInterval(pressure);
    if (!World.ok) Sound.play("door");
    else {
      const { khang } = World.cast;
      World.setTime("khuya"); // đèn sáng lại
      World.setDoor(true);
      khang.doing = "stand";
      khang.g.position.set(-1.6, 0, 21.8);
      khang.g.visible = true;
      World.walkTo("khang", -3.6, 21).then(() => run?.scene && World.face("khang"));
    }
    const { note, ask, truth, lie } = scene.door;
    callScreen("khang", note, `<p class="say">${ask}</p><div class="acts">${button("doorTruth", truth, "", "main")}${button("lie", lie)}</div>`);
  },
  doorTruth() {
    callScreen("khang", scene.door.note, `<p class="say">${scene.door.rescue}</p>${holdHint()}`);
    onPowerOff = () => endScene("door");
  },
  skip: () => endScene("skipped"),
  after() {
    document.body.classList.remove("dark");
    run.scene = false;
    if (World.ok) {
      World.setTime("khuya");
      World.setDoor(true);
      World.face(null);
      sendHome("khang");
    }
    const [heading, text] = scene.after[run.ending];
    const long = run.game.mode === "long";
    show(
      `<section class="page"><h1 tabindex="-1">${heading}</h1><p>${text}</p><p class="lesson">${scene.lesson}</p><p>${Fun.relief()}</p>
        ${long ? button("finishWeek", "Sống tiếp tuần này", "", "main") : button("momEnd", "Còn một chuyện của mẹ", "", "main")}</section>`
    );
  },
  finishWeek,
  file: fileScreen,
};

// ---------- Nút nguồn ----------

let holdTimer;
function startHold() {
  clearTimeout(holdTimer);
  powerEl.classList.add("holding");
  Fun.count("nguon");
  holdTimer = setTimeout(() => {
    stopHold();
    Sound.play("click");
    if (onPowerOff) onPowerOff();
    else toast("Chưa cần tắt máy lúc này.");
  }, 1000);
}
function stopHold() {
  clearTimeout(holdTimer);
  powerEl.classList.remove("holding");
}

powerEl.addEventListener("pointerdown", startHold);
for (const name of ["pointerup", "pointerleave", "pointercancel", "blur", "keyup"]) powerEl.addEventListener(name, stopHold);
powerEl.addEventListener("keydown", (e) => {
  if ((e.key === " " || e.key === "Enter") && !e.repeat) startHold();
});
powerEl.addEventListener("contextmenu", (e) => e.preventDefault());

let ringInput; // giữ ô chọn file lại, không thì trình duyệt có thể dọn mất nó trong lúc người chơi còn đang tìm bài
async function changeRing(file) {
  if (!(await Sound.setRing(file))) {
    // Bảng tạm dừng che mất toast, nên báo ngay tại dòng Nhạc chuông
    const label = document.querySelector("[data-act=pickRing]")?.closest("li").firstElementChild;
    label?.setAttribute("role", "alert");
    if (label) label.textContent = "Không đọc được file này, thử mp3 hoặc m4a";
    return;
  }
  isPaused() ? pauseMenu() : settingsApp();
  ring(); // reo thử cho nghe
}

// ---------- Khởi động ----------

function act(name, arg = "") {
  Sound.stopRing(); // bấm gì cũng coi như đã nhấc máy hoặc cúp máy
  actions[name](arg);
  Guide.saw(name);
  save();
  syncWorld();
}

document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-act]");
  if (target && actions[target.dataset.act]) act(target.dataset.act, target.dataset.arg);
});

// Thả tay khỏi thanh âm lượng thì cho nghe thử một tiếng
document.addEventListener("change", (e) => {
  const { vol } = e.target.dataset;
  if (vol === "voiceVol") Sound.speak("linh", "Ê, nghe rõ hông bạn?");
  else if (vol === "effectVol" || vol === "volume") Sound.play("ting");
});
document.addEventListener("input", (e) => {
  const { vol } = e.target.dataset;
  if (vol) {
    settings[vol] = Number(e.target.value) / 100;
    e.target.nextElementSibling.value = e.target.value;
    Sound.refresh();
    return store.set("ting-ting-cai-dat", settings);
  }
  if (e.target.id === "speed") {
    settings.speed = Number(e.target.value);
    return store.set("ting-ting-cai-dat", settings);
  }
  if (e.target.id === "find") {
    desk.find = e.target.value;
    screenEl.querySelector(".log").innerHTML = logHtml(desk.key);
    return;
  }
  if (e.target.id !== "my-notes") return;
  run.myNotes = e.target.value;
  save();
});

// Chrome và Edge báo khi trang cài được. Giữ lại để hiện nút "Cài lên máy".
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
  if (screenEl.querySelector(".title")) titleScreen();
});

// Phần chơi khi mất mạng chỉ chạy khi mở qua link web, không chạy khi bấm đúp file
if (location.protocol.startsWith("http")) navigator.serviceWorker?.register("sw.js");

// Làm hết việc nặng sau màn chờ: dịch hiệu ứng, chụp ảnh đại diện, chụp hình nền điện thoại
async function boot() {
  if (settings.quality !== 1) World.quality(settings.quality);
  await World.warm();
  // Chỉ chụp trước người có trong điện thoại. Người bán ngoài chợ thì lần đầu nói chuyện mới chụp, cho đỡ phải chờ
  for (const id of ["me", "la", ...PEOPLE_IDS]) {
    portrait(id);
    await new Promise((next) => setTimeout(next));
  }
  document.documentElement.style.setProperty("--wall", `url(${World.photo(390, 844, 64, [-0.5, 1.7, 27.5], [0.24, -0.05])})`);
  World.start(canWalk, setAim, (now) => {
    place = now;
    if (!run?.scene) setMood();
  });
}
document.body.classList.toggle("touch", isTouch);
document.body.classList.toggle("flat", !World.ok);
titleScreen();
(World.ok ? boot() : Promise.resolve()).then(() => (bootEl.hidden = true));
