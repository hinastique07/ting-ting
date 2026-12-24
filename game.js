// Phần điều khiển: vẽ màn hình, nghe người chơi bấm nút, rồi gọi luật trong rules.js.

const screenEl = document.getElementById("screen");
const clockEl = document.getElementById("clock");
const toastEl = document.getElementById("toast");
const powerEl = document.getElementById("power");
const { people, dayOne, cases, climax: scene, file } = CONTENT;

let game; // trạng thái ván chơi, tạo bằng newGame()
let chats; // tin nhắn đã hiện trong từng vụ
let confirming = false; // đang hỏi lại trước khi chuyển tiền
let onPowerOff = null; // việc sẽ làm khi người chơi giữ nút nguồn
let callTimer; // hẹn giờ cho cuộc gọi ở cao trào
let hasCalled = false;
let ending = null;
let installPrompt = null;

const vnd = (n) => n.toLocaleString("vi-VN") + "đ";
const findCase = (id) => cases.find((d) => d.id === id);
const button = (act, label, arg = "", cls = "", off = false) =>
  `<button class="btn ${cls}" data-act="${act}" data-arg="${arg}" ${off ? "disabled" : ""}>${label}</button>`;

function show(html, time) {
  screenEl.innerHTML = html;
  screenEl.scrollTop = 0;
  if (time) clockEl.textContent = time;
  screenEl.querySelector("h1")?.focus();
}

function toast(text) {
  toastEl.textContent = text;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (toastEl.textContent = ""), 3500);
}

// ---------- Âm thanh ----------

let audio;
function beep(notes) {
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
const vibrate = () => navigator.vibrate?.([400, 200, 400]);

// ---------- Mở đầu và ngày đầu tiên ----------

function titleScreen() {
  game = newGame(cases);
  chats = Object.fromEntries(cases.map((d) => [d.id, [{ from: "them", text: d.opening }]]));
  confirming = false;
  onPowerOff = null;
  hasCalled = false;
  ending = null;
  document.body.classList.remove("dark");

  const isIphone = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  show(
    `<section class="title">
      <h1 tabindex="-1">Ting Ting</h1>
      <p class="lead">Ai cũng cần bạn giúp, nhưng không phải ai cũng là người bạn nghĩ.</p>
      <p>Bạn là sinh viên năm nhất, có một chiếc điện thoại và 1 triệu đồng.</p>
      ${button("dayOne", "Chơi nhanh 5 phút", "", "main")}
      ${installPrompt ? button("install", "Cài lên máy") : ""}
      ${isIphone ? `<p class="small">Muốn cài lên iPhone: bấm nút Chia sẻ của Safari, rồi chọn "Thêm vào MH chính".</p>` : ""}
      <p class="small">"Ting ting" là tiếng báo có tiền về tài khoản. Game có cảnh giả danh công an và ép chuyển tiền, đoạn đó có nút bỏ qua.</p>
    </section>`,
    "21:00"
  );
}

function callScreen(name, note, body) {
  return `<section class="call">
    <h1 tabindex="-1">${name}</h1>
    <p class="note">${note}</p>
    ${body}
  </section>`;
}

const actions = {
  title: titleScreen,

  async install() {
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    titleScreen();
  },

  dayOne() {
    vibrate();
    show(callScreen(people.me, "Đang gọi. Ngày đầu tiên ở trọ, 9 giờ tối", button("answerMom", "Nghe máy", "", "main")));
  },

  answerMom() {
    const choices = dayOne.answers.map((a, i) => button("talkMom", a.say, i)).join("");
    show(callScreen(people.me, "Đang nói chuyện", `<p class="say">${dayOne.hello}</p>${choices}`));
  },

  talkMom(i) {
    onPowerOff = () => blackScreen("week", "Sáng hôm sau");
    show(
      callScreen(
        people.me,
        "Đang nói chuyện",
        `<p class="say">${dayOne.answers[i].reply}</p><p class="say">${dayOne.bye}</p>
         <p class="hint">Giữ nút nguồn màu vàng ở góc trên bên phải trong một giây.</p>`
      )
    );
  },

  // ---------- Tuần dồn dập ----------

  week() {
    confirming = false;
    const allDone = cases.every((d) => game.cases[d.id].outcome);
    const shifts = [0, 1, 2].map((i) => `<li class="${i < game.shifts ? "" : "used"}">${i < game.shifts ? "Đi làm" : "Đã dùng"}</li>`).join("");
    const threads = cases
      .map((d) => {
        const c = game.cases[d.id];
        const last = chats[d.id].at(-1).text;
        return `<li><button class="thread ${c.outcome ? "done" : ""}" data-act="open" data-arg="${d.id}">
          <b>${d.name}</b><span class="last">${last}</span>
          <span class="state">${c.outcome ? "Đã trả lời" : "Đang chờ bạn"}</span></button></li>`;
      })
      .join("");
    show(
      `<section class="week">
        <h1 tabindex="-1">Một tuần dồn dập</h1>
        <p class="wallet">Trong ví <b>${vnd(game.money)}</b></p>
        <ul class="shifts" aria-label="Ba ca trong tuần">${shifts}</ul>
        <p class="small">Mỗi ca đi làm được 625 nghìn, cuối tuần nhận lương. Mỗi lần xác minh mất một ca.</p>
        <ul class="threads">${threads}</ul>
        <p class="small">Trước khi quyết định, hãy tự hỏi: có đúng người không, và chuyện có thật không?</p>
        ${button("endWeek", allDone ? "Kết thúc tuần" : "Trả lời cả ba tin để kết thúc tuần", "", "main", !allDone)}
      </section>`,
      "18:30"
    );
  },

  open(id) {
    confirming = false;
    chatScreen(findCase(id));
  },

  help(id) {
    const d = findCase(id);
    const isTrial = d.trialPay && !game.cases[id].accepted;
    if (!isTrial) {
      confirming = true;
      return chatScreen(d);
    }
    help(game, d);
    say(d, "me", "Ok, cho mình thử một buổi");
    say(d, "note", `Ting ting! Tài khoản nhận được ${vnd(d.trialPay)}`);
    say(d, "them", d.trialReply);
    tingTing();
    chatScreen(d);
  },

  cancelPay(id) {
    confirming = false;
    chatScreen(findCase(id));
  },

  pay(id) {
    const d = findCase(id);
    help(game, d);
    confirming = false;
    say(d, "note", `Bạn đã chuyển ${vnd(game.cases[id].paid)}`);
    say(d, "them", d.paidReply);
    newMessage();
    chatScreen(d);
  },

  refuse(id) {
    const d = findCase(id);
    refuse(game, d);
    say(d, "me", "Xin lỗi, lần này mình không giúp được");
    say(d, "them", d.refusedReply);
    chatScreen(d);
  },

  postpone(id) {
    const d = findCase(id);
    postpone(game, d);
    say(d, "me", "Để mình xem rồi nhắn lại sau");
    say(d, "them", d.postpone);
    newMessage();
    chatScreen(d);
  },

  secret(id) {
    const d = findCase(id);
    game.cases[id].asked = true;
    say(d, "me", d.secret.ask);
    say(d, "them", d.secret.reply);
    newMessage();
    chatScreen(d);
  },

  check(arg) {
    const [id, i] = arg.split(":");
    const d = findCase(id);
    const way = d.checks[i];
    check(game, d, Number(i));
    say(d, "note", `Bạn dùng một ca để xác minh: ${way.label}`);
    say(d, "other", way.reply, way.who);
    chatScreen(d);
  },

  warn(id) {
    const d = findCase(id);
    warn(game, d);
    say(d, "note", "Bạn dùng một ca để báo tin");
    say(d, "other", d.warn.reply, people[d.person]);
    chatScreen(d);
  },

  endWeek() {
    const { wage, repaid } = endWeek(game, cases);
    if (wage + repaid > 0) tingTing();
    const results = cases
      .map((d) => {
        const c = game.cases[d.id];
        return `<li><b>${d.id === "di" ? people.di : d.name}</b><p>${d.result[c.outcome]}</p>
          ${c.warned ? `<p class="good">Bạn đã báo tin kịp lúc.</p>` : ""}</li>`;
      })
      .join("");
    show(
      `<section class="week">
        <h1 tabindex="-1">Cuối tuần</h1>
        <ul class="results">${results}</ul>
        <p class="wallet">Lương ${vnd(wage)}, trong ví còn <b>${vnd(game.money)}</b></p>
        ${button("eightMonths", "Tám tháng sau", "", "main")}
      </section>`,
      "20:15"
    );
  },

  // ---------- Cao trào ----------

  eightMonths() {
    game.money += SAVED_LATER;
    show(callScreen("Số không lưu", `Tám tháng sau, 8 giờ tối. Bạn đi làm đều, trong ví có ${vnd(game.money)}`, button("scene", "Nghe máy", 0, "main")), "20:00");
  },

  scene(step) {
    sceneScreen(Number(step));
  },

  transfer() {
    // Người thân luôn kịp gọi trước khi tiền đi
    if (!hasCalled && whoCalls(game)) return incomingCall();
    endScene("lost");
  },

  truth() {
    const call = scene.calls[whoCalls(game)];
    onPowerOff = () => endScene("truth");
    show(callScreen(people[whoCalls(game)], "Đang nói chuyện", `<p class="say">${call.rescue}</p>${skipButton()}`));
  },

  lie() {
    sceneScreen(3);
  },

  skip() {
    endScene("skipped");
  },

  after() {
    document.body.classList.remove("dark");
    const [heading, text] = scene.after[ending];
    show(
      `<section class="week">
        <h1 tabindex="-1">${heading}</h1>
        <p>${text}</p>
        <p class="lesson">${scene.lesson}</p>
        ${button("file", "Xem hồ sơ hắn viết về bạn", "", "main")}
      </section>`
    );
  },

  // ---------- Hồ sơ ----------

  file() {
    const traps = cases.filter((d) => !d.real && game.cases[d.id].outcome === "helped");
    const checks = cases.reduce((n, d) => n + game.cases[d.id].checked.length, 0);
    const notes = [
      ...(traps.length ? traps.map((d) => file.trap[d.id]) : [file.noTrap]),
      checks ? `Có kiểm tra lại ${checks} lần. Loại này phiền.` : "Chưa kiểm tra lại lần nào.",
      file.climax[ending],
    ];
    const review = cases
      .map((d) => {
        const right = (game.cases[d.id].outcome === "helped") === d.real;
        return `<li><b>${d.id === "di" ? people.di : d.name}: ${d.real ? "chuyện thật" : "chuyện giả"}, bạn quyết định ${right ? "đúng" : "sai"}</b>
          <ul>${d.clues.map((c) => `<li>${c}</li>`).join("")}</ul></li>`;
      })
      .join("");
    show(
      `<section class="week">
        <h1 tabindex="-1">Mục tiêu số 0417</h1>
        <ul class="dossier">${notes.map((n) => `<li>${n}</li>`).join("")}</ul>
        <h2>Vì sao hắn mở đầu cuộc gọi như vậy?</h2>
        <p>${file.why[game.lastTrap ?? "none"]}</p>
        <h2>Xem lại từng vụ</h2>
        <ul class="results">${review}</ul>
        <p class="last-line">${file.last}</p>
        ${button("title", "Chơi lại", "", "main")}
      </section>`
    );
  },
};

function say(d, from, text, who = "") {
  chats[d.id].push({ from, text, who });
}

function chatScreen(d) {
  const c = game.cases[d.id];
  const isTrial = d.trialPay && !c.accepted;
  const log = chats[d.id]
    .map((m) => `<div class="msg ${m.from}">${m.who ? `<b>${m.who}</b>` : ""}${m.text}</div>`)
    .join("");

  let panel;
  if (confirming) {
    const amount = Math.min(game.money, d.ask);
    panel = `<p class="confirm">Chuyển <b>${vnd(amount)}</b> cho <b>${d.receiver}</b>?
      ${amount < d.ask ? "Bạn không đủ nên sẽ chuyển hết số đang có." : ""}</p>
      ${button("cancelPay", "Khoan đã", d.id)}${button("pay", "Chuyển tiền", d.id, "main")}`;
  } else if (!c.outcome) {
    const broke = !isTrial && game.money === 0;
    const label = isTrial ? d.trialLabel : `${d.helpLabel}`;
    const checks = d.checks
      .map((w, i) => (c.checked.includes(i) ? "" : button("check", w.label, `${d.id}:${i}`, "", game.shifts === 0)))
      .join("");
    panel = `${button("refuse", "Từ chối", d.id)}${button("help", broke ? "Ví hết tiền" : label, d.id, "main", broke)}
      ${c.postponed ? "" : button("postpone", "Hoãn, nhắn lại sau", d.id)}
      ${c.asked ? "" : button("secret", "Hỏi chuyện riêng", d.id)}
      ${checks ? `<details><summary>Xác minh, mất một ca (còn ${game.shifts})</summary>${checks}</details>` : ""}`;
  } else {
    panel = button("week", "Về danh sách tin", "", "main wide");
  }
  if (!confirming && canWarn(game, d)) panel += button("warn", `${d.warn.label}, mất một ca`, d.id, "wide");

  show(
    `<section class="chat">
      <div class="chat-head">
        <button class="back" data-act="week" aria-label="Về danh sách tin">‹</button>
        <div><h1 tabindex="-1">${d.name}</h1><p class="small">${d.about}</p></div>
        <p class="wallet"><b>${vnd(game.money)}</b></p>
      </div>
      <div class="log" role="log">${log}</div>
      <div class="panel">${panel}</div>
    </section>`
  );
  screenEl.querySelector(".log").lastElementChild.scrollIntoView({ block: "nearest" });
}

const SAVED_LATER = 2000000; // tiền để dành thêm được trong tám tháng
const skipButton = () => button("skip", "Bỏ qua đoạn này, không mất tiền", "", "skip");

function sceneScreen(step) {
  document.body.classList.add("dark");
  clearTimeout(callTimer);
  onPowerOff = () => endScene("power");

  const trialMoney = game.cases.khang.accepted ? `<p class="say">${scene.trialMoney}</p>` : "";
  const contacts = Object.values(people)
    .map((name, i) => `<li class="${step === 1 ? "fading" : ""}" style="animation-delay:${i * 0.5}s">${name}</li>`)
    .join("");
  const next = button("scene", "Nghe tiếp", step + 1, "main");
  const body = [
    `<p class="say">${scene.intro}</p><p class="say">${scene.openings[game.lastTrap ?? "none"]}</p>${trialMoney}${next}`,
    `<p class="say">${scene.secret}</p><ul class="contacts">${contacts}</ul>${next}`,
    `<p class="say">${scene.isolate}</p><ul class="contacts gone">${contacts}</ul>${button("", "Gọi mẹ", "", "", true)}${next}`,
    `<p class="say">${scene.demand}</p>${button("transfer", `Chuyển ${vnd(game.money)}`, "", "danger")}`,
  ][step];
  show(callScreen("Số không lưu", "Cuộc gọi đang diễn ra", body + skipButton()), step === 3 ? "21:00" : "20:00");

  if (step === 3 && !hasCalled && whoCalls(game)) callTimer = setTimeout(incomingCall, 6000);
}

function incomingCall() {
  clearTimeout(callTimer);
  hasCalled = true;
  vibrate();
  const who = whoCalls(game);
  const call = scene.calls[who];
  const noMom = who === "me" ? "" : `. Mẹ đã lâu không gọi, tối nay là ${people[who]}`;
  show(
    callScreen(
      people[who],
      `9 giờ tối, có cuộc gọi chen vào${noMom}`,
      `<p class="say">${call.ask}</p><p class="order">Đầu dây kia ra lệnh: "${scene.order}"</p>
       ${button("truth", call.truth, "", "main")}${button("lie", call.lie, "", "main")}${skipButton()}`
    ),
    "21:00"
  );
}

function endScene(result) {
  clearTimeout(callTimer);
  onPowerOff = null;
  ending = result;
  if (result === "lost") game.money = 0;
  if (result === "truth" || result === "power") blackScreen("after", "Một lúc sau");
  else actions.after();
}

// ---------- Nút nguồn ----------

function blackScreen(nextAct, label) {
  onPowerOff = null;
  show(`<section class="off"><h1 tabindex="-1">Máy đã tắt</h1>${button(nextAct, label)}</section>`);
}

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
  if (target) actions[target.dataset.act]?.(target.dataset.arg);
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
