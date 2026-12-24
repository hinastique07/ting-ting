// Diễn biến ván chơi: trang đầu, từng tuần, cao trào, kết cục. Màn hình của các app nằm ở apps.js.

const screenEl = document.getElementById("screen");
const clockEl = document.getElementById("clock");
const toastEl = document.getElementById("toast");
const powerEl = document.getElementById("power");
const { dayOne, dayTwo, dayThree, climax: scene, endings, file } = CONTENT;
const SAVED_LATER = 2000000; // bản 5 phút: tiền để dành thêm được trong tám tháng

let run = null; // cả ván đang chơi, xem newRun()
let view = {}; // khung chat đang mở
let onPowerOff = null; // việc sẽ làm khi người chơi giữ nút nguồn
let callTimer; // hẹn giờ cho cuộc gọi ở cao trào
let hasCalled = false;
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
const settings = { sound: true, vibrate: true, bigText: false, ...store.get("ting-ting-cai-dat") };
document.documentElement.classList.toggle("big", settings.bigText);

const save = () => run?.game.mode === "long" && store.set(SAVE, run.over ? null : run);

// ---------- Màn hình, âm thanh ----------

function show(html, time) {
  view = {};
  screenEl.innerHTML = html;
  screenEl.scrollTop = 0;
  if (time) clockEl.textContent = time;
  document.body.classList.toggle("with-nav", !!screenEl.querySelector(".app, .home"));
  screenEl.querySelector("h1")?.focus({ preventScroll: true });
}

function toast(text) {
  toastEl.textContent = text;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (toastEl.textContent = ""), 3500);
}

let audio;
function beep(notes) {
  if (!settings.sound) return;
  try {
    audio ??= new AudioContext();
    notes.forEach((hz, i) => {
      const at = audio.currentTime + i * 0.16;
      const osc = audio.createOscillator();
      const vol = audio.createGain();
      osc.frequency.value = hz;
      vol.gain.setValueAtTime(0.15, at);
      vol.gain.exponentialRampToValueAtTime(0.001, at + 0.4);
      osc.connect(vol).connect(audio.destination);
      osc.start(at);
      osc.stop(at + 0.4);
    });
  } catch {
    // Máy không phát được âm thanh thì vẫn chơi bình thường
  }
}
const tingTing = () => beep([1568, 2093]);
const newMessage = () => beep([880]);
const vibrate = () => settings.vibrate && navigator.vibrate?.([400, 200, 400]);

// ---------- Bắt đầu ván ----------

function newRun(game) {
  return {
    game,
    seen: [], // mọi lời nhờ đã tới
    chats: {}, unread: [], daily: {}, feed: [...CONTENT.posts.slice(0, 2)], portal: [],
    news: [], myNotes: "", momReady: false, momCount: 0, dailyCount: 0, postCount: 2,
    goneTold: [], drifted: [], billDue: false, ending: null, over: false,
  };
}

const monthOf = (week) => Math.ceil(week / 4);
const weekName = (g) => `Tháng ${monthOf(g.week)}, tuần ${((g.week - 1) % 4) + 1}`;

function titleScreen() {
  save();
  run = null;
  onPowerOff = null;
  hasCalled = false;
  clearTimeout(callTimer);
  document.body.classList.remove("dark");
  const saved = store.get(SAVE);
  const isIphone = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  show(
    `<section class="title">
      <h1 tabindex="-1">Ting Ting</h1>
      <p class="lead">Ai cũng cần bạn giúp, nhưng không phải ai cũng là người bạn nghĩ.</p>
      ${saved ? button("resume", `Chơi tiếp, ${weekName(saved.game).toLowerCase()}`, "", "main") : ""}
      ${button("startQuick", "Chơi nhanh 5 phút", "", saved ? "" : "main")}
      ${button("startLong", saved ? "Ván 9 tháng mới, xóa ván đang lưu" : "Chơi 9 tháng, khoảng 25 phút")}
      <details><summary>Nhập mã ván</summary><input id="seed" inputmode="numeric" maxlength="6" aria-label="Mã ván" placeholder="Để trống thì ra ván ngẫu nhiên"></details>
      ${installPrompt ? button("install", "Cài lên máy") : ""}
      ${isIphone ? `<p class="small">Muốn cài lên iPhone: bấm nút Chia sẻ của Safari, rồi chọn "Thêm vào MH chính".</p>` : ""}
      <p class="small">"Ting ting" là tiếng báo có tiền về tài khoản. Game có cảnh giả danh công an và ép chuyển tiền, đoạn đó có nút bỏ qua.</p>
      ${houses()}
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
    run.feed.length = Math.min(run.feed.length, 20);
  }
  if (run.unread.length) newMessage();
}

function dailyMessage() {
  const order = shuffle(CONTENT.daily.map((_, i) => i), makeRandom(run.game.seed));
  const m = CONTENT.daily[order[run.dailyCount++ % order.length]];
  if (run.game.gone.includes(m.from)) return;
  m.text.forEach((t) => say(m.from, "them", t));
  run.daily[m.from] = { say: m.say, back: m.back };
}

function homeScreen() {
  const g = run.game;
  if (g.mode === "long" && lostPeople(g)) return endGame("alone");
  if (run.billDue) return monthScreen();
  const wait = waiting().length;
  const shifts = shiftsLeft(g);
  const next = g.mode === "long" && !wait ? nextToMeet(g) : undefined;
  const notices = [
    ...(run.momReady ? [["phone", "Mẹ", "Gọi lúc 9 giờ tối", "phone", ""]] : []),
    ...run.unread.map((k) => ["messages", threadName(k), run.chats[k].at(-1).text, "thread", k]),
    ...run.news,
  ];
  const badge = { messages: run.unread.length, phone: run.momReady ? 1 : 0 };
  const names = { messages: "Tin nhắn", phone: "Điện thoại", bank: "Ngân hàng", contacts: "Danh bạ", feed: "Bảng tin", portal: "Cổng trường", notes: "Ghi chú", settings: "Cài đặt" };
  const grid = Object.entries(names)
    .map(([id, name]) => `<button class="tile" data-act="${id}"><span class="tile-icon t-${id}">${icon(id)}${badge[id] ? `<em>${badge[id]}</em>` : ""}</span>${name}</button>`)
    .join("");
  show(
    `<section class="home">
      <div class="widget">
        <div class="between"><h1 tabindex="-1">${g.mode === "long" ? weekName(g) : "Một tuần dồn dập"}</h1><b class="money">${vnd(g.money)}</b></div>
        <ul class="slots" aria-label="${slotsText()}">${[0, 1, 2].map((i) => `<li class="${i < shifts ? "work" : i < g.slots ? "rest" : "used"}">${i < shifts ? "Đi làm" : i < g.slots ? "Nghỉ" : "Đã dùng"}</li>`).join("")}</ul>
        ${wait ? button("messages", `Còn ${wait} tin nhờ chờ bạn trả lời`, "", "main") : button("endWeek", "Kết thúc tuần", "", "main")}
        ${next ? button("meetAndEnd", `Gặp ${people[next].name} rồi kết thúc tuần`, next) : ""}
      </div>
      <ul class="notices">${notices.slice(0, 6).map(([ic, t, x, act, arg]) => `<li><button class="notice" data-act="${act}" data-arg="${arg}">${icon(ic)}<span class="grow"><b>${t}</b><span class="${act === "home" ? "" : "cut"}">${x}</span></span></button></li>`).join("")}</ul>
      <div class="grid">${grid}</div>
      ${houses(g.gone)}
    </section>`,
    "18:30"
  );
}

function finishWeek() {
  const g = run.game;
  const { shifts, wage, repaid } = endWeek(g);
  run.news = [];
  if (wage) run.news.push(["bank", "Ngân hàng", `Ting ting! Lương ${shifts} ca: +${vnd(wage)}`, "bank", ""]);
  for (const o of repaid) run.news.push(["bank", "Ngân hàng", `Ting ting! ${people[o.person].name} trả lại ${vnd(o.amount)}`, "bank", ""]);
  for (const d of run.seen) {
    const c = g.cases[d.id];
    if (!c.outcome || c.told) continue;
    c.told = true;
    run.news.push(["feed", d.unknown ? "Chuyện của dì Thảo" : `Chuyện của ${people[d.from].name}`, d.news[c.outcome === "helped" ? 0 : 1], "home", ""]);
  }
  if (wage || repaid.length) tingTing();

  if ((g.week - 1) % 4 === 0) {
    run.momReady = false;
    run.drifted = endMonth(g);
    run.billDue = true;
  } else {
    startWeek();
  }
  tellGone();
  homeScreen();
}

function tellGone() {
  for (const p of run.game.gone) {
    if (run.goneTold.includes(p)) continue;
    run.goneTold.push(p);
    run.news.unshift(["contacts", people[p].name, "Đã cắt liên lạc với bạn.", "person", p]);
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
  const money = `<ul class="rows"><li><span>Trong ví</span><span>${vnd(g.money)}</span></li>
    <li><span>Tiền phòng, ăn, đi lại</span><span>-${vnd(RULES.monthCost)}</span></li>
    ${g.prepaid ? `<li><span>Khoản đã đóng trước</span><span>+${vnd(g.prepaid)}</span></li>` : ""}
    ${debt ? `<li><span>Trả nợ ${g.loans.map((l) => people[l.person].name).join(", ")}</span><span>-${vnd(debt)}</span></li>` : ""}
    <li class="sum"><span>${short > 0 ? "Còn thiếu" : "Còn lại"}</span><span>${vnd(Math.abs(short))}</span></li></ul>`;
  const drift = run.drifted.length ? `<p>Cả tháng bạn chưa gặp ${run.drifted.map((p) => people[p].name).join(", ")}. Mọi người bớt thân với bạn một chút.</p>` : `<p>Tháng này bạn gặp đủ mọi người.</p>`;
  const ask = who.length
    ? `<p>${robbed ? "Muốn vay, bạn phải kể lại chuyện vừa xảy ra." : "Bạn có thể hỏi vay người đủ thân. Mỗi người chỉ cho vay một lần, tháng sau trả."}</p>
       ${who.map((p) => button("borrow", robbed ? `Kể cho ${people[p].name} nghe và hỏi vay` : `Hỏi vay ${people[p].name}`, p)).join("")}`
    : `<p>Không còn ai đủ thân để hỏi vay.</p>${button("broke", "Trả phòng", "", "main")}`;
  show(
    `<section class="page"><h1 tabindex="-1">Hết tháng ${month}</h1>${money}${drift}
      ${short > 0 ? ask : button("payMonth", month === 9 ? "Trả tiền và khép lại năm nhất" : "Trả tiền, sang tháng mới", "", "main")}</section>`,
    "20:15"
  );
}

function afterMonth() {
  const g = run.game;
  const month = monthOf(g.week - 1);
  if (month === 9) return endGame(ending(g));
  startWeek();
  if (month === 3 || month === 6) {
    return show(
      `<section class="page"><h1 tabindex="-1">Ở đâu đó, có người đang ghi chép về bạn</h1>
        ${dossier()}<p>Hắn chọn chiêu tiếp theo dựa trên những gì bạn đã làm.</p>${button("home", "Sang tháng mới", "", "main")}</section>`
    );
  }
  homeScreen();
}

// ---------- Cao trào ----------

const skipButton = () => button("skip", "Bỏ qua đoạn này, không mất tiền", "", "skip");

function ringClimax() {
  vibrate();
  const g = run.game;
  const when = g.mode === "long" ? "Tháng 9, tuần 3, 8 giờ tối" : "Tám tháng sau, 8 giờ tối";
  callScreen("", when, `<p>Bạn đang có ${vnd(g.money)} trong tài khoản.</p>${button("scene", "Nghe máy", 0, "main")}`);
  clockEl.textContent = "20:00";
}

function sceneScreen(step) {
  const g = run.game;
  document.body.classList.add("dark");
  clearTimeout(callTimer);
  onPowerOff = () => endScene("power");

  const tookTrial = run.seen.some((d) => !d.real && g.cases[d.id].accepted);
  const next = button("scene", "Nghe tiếp", step + 1, "main");
  const body = [
    `<p class="say">${scene.intro}</p><p class="say">${scene.openings[g.lastTrap ?? "none"]}</p>${tookTrial ? `<p class="say">${scene.trialMoney}</p>` : ""}${next}`,
    `${houses(g.gone, true)}<p class="say">${scene.secret}</p>${next}`,
    `${houses(PEOPLE_IDS)}<p class="say">${scene.isolate}</p>${button("", "Gọi mẹ", "", "", true)}${next}`,
    `<p class="say">${scene.demand}</p>${button("transfer", `Chuyển ${vnd(g.money)}`, "", "danger")}`,
  ][step];
  callScreen("", "Cuộc gọi đang diễn ra", body + skipButton());
  clockEl.textContent = step === 3 ? "21:00" : "20:00";
  if (step === 3 && !hasCalled && whoCalls(g)) callTimer = setTimeout(incomingCall, 6000);
}

function incomingCall() {
  clearTimeout(callTimer);
  hasCalled = true;
  vibrate();
  const who = whoCalls(run.game);
  const call = scene.calls[who];
  callScreen(
    who,
    `9 giờ tối, có cuộc gọi chen vào${who === "me" ? "" : `. Mẹ đã lâu không gọi, tối nay là ${people[who].name}`}`,
    `<p class="say">${call.ask}</p><p class="order">Đầu dây kia ra lệnh: "${scene.order}"</p>
     ${button("truth", call.truth, "", "main")}${button("lie", call.lie, "", "main")}${skipButton()}`
  );
  clockEl.textContent = "21:00";
}

function endScene(result) {
  clearTimeout(callTimer);
  onPowerOff = null;
  run.ending = result;
  if (result === "lost" && run.game.money) move(run.game, -run.game.money, "Tài khoản tạm giữ");
  if (result === "truth" || result === "power") blackScreen("after", "Một lúc sau");
  else actions.after();
}

// ---------- Kết cục và hồ sơ ----------

function endGame(kind) {
  const g = run.game;
  run.over = true;
  const [heading, text] = endings[kind];
  show(
    `<section class="page"><h1 tabindex="-1">${heading}</h1><p class="lead">${text}</p>
      ${g.warned.length >= 3 ? `<p class="lesson">${endings.warner}</p>` : ""}
      <ul class="rows"><li><span>Tiền còn lại sau khi trừ nợ</span><span>${vnd(g.money - total(g.loans))}</span></li>
      <li><span>Người còn liên lạc</span><span>${6 - g.gone.length} trên 6</span></li></ul>
      ${houses(g.gone)}${button("file", "Xem hồ sơ hắn viết về bạn", "", "main")}</section>`
  );
}

function dossier() {
  const g = run.game;
  const traps = [...new Set(g.traps)];
  const calls = run.seen.reduce((n, d) => n + g.cases[d.id].checked.length, 0);
  const lines = [
    ...(traps.length ? traps.map((t) => file.trap[t]) : [file.noTrap]),
    calls ? `Có kiểm tra lại ${calls} lần. Loại này phiền.` : "Chưa kiểm tra lại lần nào.",
    ...(g.warned.length ? [`Còn đi báo cho ${g.warned.map((p) => people[p].name).join(", ")}.`] : []),
    ...(run.ending ? [file.climax[run.ending]] : []),
  ];
  return `<div class="dossier"><b>Mục tiêu số 0417</b><ul>${lines.map((l) => `<li>${l}</li>`).join("")}</ul></div>`;
}

function fileScreen() {
  const g = run.game;
  const long = g.mode === "long";
  const judged = run.seen.filter((d) => g.cases[d.id].outcome).map((d) => ({ d, right: (g.cases[d.id].outcome === "helped") === d.real }));
  const shown = long ? judged.filter((x) => !x.right) : judged;
  const review = shown
    .map(({ d, right }) => `<li><b>${d.unknown ? "Số lạ, xưng dì Thảo" : people[d.from].name}: ${d.real ? "chuyện thật" : "chuyện giả"}, bạn quyết định ${right ? "đúng" : "sai"}</b>
      <p class="small">"${d.open.at(-1)}"</p><ul>${d.clues.map((c) => `<li>${c}</li>`).join("")}</ul></li>`)
    .join("");
  show(
    `<section class="page"><h1 tabindex="-1">Hồ sơ của kẻ lừa đảo</h1>${dossier()}
      ${run.ending ? `<h2>Vì sao hắn mở đầu cuộc gọi như vậy?</h2><p>${file.why[g.lastTrap ?? "none"]}</p>` : ""}
      <h2>${long ? `Bạn quyết định đúng ${judged.length - shown.length} trên ${judged.length} vụ` : "Xem lại từng vụ"}</h2>
      ${review ? `<ul class="results">${review}</ul>` : "<p>Không có vụ nào sai.</p>"}
      <p class="last-line">${file.last}</p>
      ${long ? `<p class="small">Mã ván: ${g.seed}</p>` : button("startLong", "Chơi trọn 9 tháng", "", "main")}
      ${button("title", "Về trang đầu", "", long ? "main" : "")}</section>`
  );
}

// ---------- Mọi nút bấm ----------

const withCase = (fn) => (id) => fn(caseById(id), threadOf(caseById(id)));

const actions = {
  title: titleScreen,
  home: homeScreen,
  messages: messagesApp,
  thread: threadApp,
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
    settingsApp();
  },

  // Mở đầu
  startQuick() {
    run = newRun(newQuickGame());
    actions.dayOne();
  },
  startLong() {
    const typed = Number(screenEl.querySelector("#seed")?.value);
    run = newRun(newLongGame(typed > 0 ? Math.floor(typed) : 1 + Math.floor(Math.random() * 999999), TEMPLATES));
    actions.dayOne();
  },
  resume() {
    run = store.get(SAVE);
    homeScreen();
  },
  dayOne() {
    hasCalled = false;
    document.body.classList.remove("dark");
    vibrate();
    callScreen("me", "Ngày đầu tiên ở trọ, 9 giờ tối", button("answerMom", "Nghe máy", "", "main"));
  },
  answerMom() {
    callScreen("me", "Đang nói chuyện", `<p class="say">${dayOne.hello}</p>${dayOne.answers.map((a, i) => button("talkMom", a.say, i)).join("")}`);
  },
  talkMom(i) {
    callScreen("me", "Đang nói chuyện", `<p class="say">${dayOne.answers[i].reply}</p><p class="say">${dayOne.bye}</p><p class="hint">Giữ nút nguồn màu vàng ở góc trên bên phải trong một giây.</p>`);
    onPowerOff = () => blackScreen(run.game.mode === "long" ? "dayTwo" : "begin", "Sáng hôm sau");
  },
  dayTwo() {
    callScreen(dayTwo.who, dayTwo.note, `${dayTwo.lines.map((l, i) => `<p class="${i ? "hint" : "say"}">${l}</p>`).join("")}${button("dayThree", dayTwo.button, "", "main")}`);
  },
  dayThree() {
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
    startWeek();
    homeScreen();
  },

  // Trong khung chat
  help: withCase((d, key) => {
    if (!d.trial || run.game.cases[d.id].accepted) return transferApp(d);
    help(run.game, d);
    say(key, "me", "Ok, cho mình thử một buổi");
    say(key, "note", `Ting ting! Tài khoản nhận được ${vnd(d.trial)}`);
    tingTing();
    replyIn(key, d.trialReply + (isWaiting(run.game, d) ? ". " + d.deposit : ""));
  }),
  pay: withCase((d, key) => {
    help(run.game, d);
    say(key, "note", `Bạn đã chuyển ${vnd(run.game.cases[d.id].paid)} cho ${d.receiver}`);
    replyIn(key, d.paid);
  }),
  refuse: withCase((d, key) => {
    refuse(run.game, d);
    say(key, "me", "Xin lỗi, lần này mình không giúp được");
    tellGone();
    replyIn(key, d.refused);
  }),
  postpone: withCase((d, key) => {
    postpone(run.game, d);
    say(key, "me", "Để mình xem rồi nhắn lại sau");
    replyIn(key, d.later);
  }),
  proof: withCase((d, key) => {
    run.game.cases[d.id].proofAsked = true;
    say(key, "me", "Có hình hay giấy tờ gì cho mình xem với");
    replyIn(key, d.proof);
  }),
  secret: withCase((d, key) => {
    run.game.secretsUsed.push(d.from);
    say(key, "me", people[d.from].secret.ask);
    replyIn(key, d.secret);
  }),
  warn: withCase((d, key) => {
    warn(run.game, d);
    say(key, "note", "Bạn dùng một buổi để báo tin");
    say(key, "other", d.warnReply, people[d.person].name + ", qua điện thoại");
    threadApp(key);
  }),
  daily(key) {
    const { say: mine, back } = run.daily[key];
    delete run.daily[key];
    say(key, "me", mine);
    replyIn(key, back);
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
    callScreen("me", "Đang nói chuyện", `<p class="say">${CONTENT.momCalls[monthOf(run.game.week) - 1]}</p>${button("home", "Chào mẹ, con ngủ đây", "", "main")}`);
  },
  meet(p) {
    if (!meet(run.game, p)) return;
    personApp(p);
    toast(people[p].meet[run.game.week % people[p].meet.length]);
  },

  // Hết tuần, hết tháng
  endWeek() {
    const g = run.game;
    if (g.mode === "quick") return actions.quickSummary();
    if (g.week === RULES.climaxWeek && !run.ending) return ringClimax();
    finishWeek();
  },
  meetAndEnd(p) {
    meet(run.game, p);
    actions.endWeek();
  },
  quickSummary() {
    const g = run.game;
    const { wage } = endWeek(g);
    if (wage) tingTing();
    const results = run.seen
      .map((d) => `<li><b>${d.unknown ? "Dì Thảo" : people[d.from].name}</b><p>${d.news[g.cases[d.id].outcome === "helped" ? 0 : 1]}</p>${g.cases[d.id].warned ? `<p class="good">Bạn đã báo tin kịp lúc.</p>` : ""}</li>`)
      .join("");
    show(`<section class="page"><h1 tabindex="-1">Cuối tuần</h1><ul class="results">${results}</ul><p>Lương ${vnd(wage)}, trong ví còn <b>${vnd(g.money)}</b></p>${button("eightMonths", "Tám tháng sau", "", "main")}</section>`, "20:15");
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
    callScreen(who, "Đang nói chuyện", `<p class="say">${scene.calls[who].rescue}</p>${skipButton()}`);
    onPowerOff = () => endScene("truth");
  },
  lie: () => sceneScreen(3),
  skip: () => endScene("skipped"),
  after() {
    document.body.classList.remove("dark");
    const [heading, text] = scene.after[run.ending];
    const long = run.game.mode === "long";
    show(
      `<section class="page"><h1 tabindex="-1">${heading}</h1><p>${text}</p><p class="lesson">${scene.lesson}</p>
        ${long ? button("finishWeek", "Sống tiếp tuần này", "", "main") : button("file", "Xem hồ sơ hắn viết về bạn", "", "main")}</section>`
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
  holdTimer = setTimeout(() => {
    stopHold();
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

// ---------- Khởi động ----------

document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-act]");
  if (!target || !actions[target.dataset.act]) return;
  actions[target.dataset.act](target.dataset.arg);
  save();
});

document.addEventListener("input", (e) => {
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

titleScreen();
