// Tám app trong điện thoại. Mỗi app là một hàm vẽ màn hình, đọc dữ liệu từ biến run (xem game.js).

const { people, places } = CONTENT;

// ---------- Mảnh ghép dùng chung ----------

const ICONS = {
  messages: "M4 5h16v11H10l-5 4v-4H4z",
  phone: "M6 3h4l2 5-2.5 1.5a11 11 0 0 0 5 5L16 12l5 2v4a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3",
  bank: "M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18",
  contacts: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-5 4-7 8-7s8 2 8 7",
  feed: "M4 5h16M4 10h16M4 15h10M4 20h6",
  portal: "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5",
  notes: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  picture: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 9h.01",
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;

const vnd = (n) => n.toLocaleString("vi-VN") + "đ";
const button = (act, label, arg = "", cls = "", off = false) =>
  `<button class="btn ${cls}" data-act="${act}" data-arg="${arg}" ${off ? "disabled" : ""}>${label}</button>`;
const avatar = (id, letter = "?") => `<span class="avatar a-${people[id] ? id : "other"}" aria-hidden="true">${people[id]?.sign[0] ?? (places[id] ? places[id].name[0] : letter)}</span>`;

// Dãy nhà phía cuối màn hình. Mỗi người quen là một ô cửa sổ sáng, cắt liên lạc thì tắt đèn.
function houses(gone = [], fading = false) {
  const heights = [62, 84, 72, 92, 66, 78];
  const body = PEOPLE_IDS.map((p, i) => {
    const h = heights[i];
    const x = i * 60;
    const on = !gone.includes(p);
    return `<g><rect class="wall w${i % 3}" x="${x}" y="${120 - h}" width="60" height="${h}"/>
      <rect class="roof" x="${x}" y="${116 - h}" width="60" height="5"/>
      <rect class="window ${on ? "on" : ""} ${fading && on ? "fading" : ""}" style="animation-delay:${i * 0.5}s" x="${x + 18}" y="${130 - h}" width="24" height="20"/>
      <text class="${on ? "" : "gone"}" x="${x + 30}" y="${168 - h}">${people[p].sign}</text></g>`;
  }).join("");
  return `<svg class="houses" viewBox="0 0 360 120" role="img" aria-label="${6 - gone.length} trong 6 người còn liên lạc">${body}</svg>`;
}

function app(title, body, { back = "home", arg = "", cls = "", side = "" } = {}) {
  show(
    `<section class="app ${cls}">
      <div class="head"><button class="back" data-act="${back}" data-arg="${arg}" aria-label="Quay lại">‹</button>
      <h1 tabindex="-1">${title}</h1>${side}</div>
      ${body}
    </section>`
  );
}

const slotsText = () => `Còn ${run.game.slots} buổi trống trong tuần`;

// ---------- Dữ liệu tin nhắn ----------

const threadOf = (d) => (d.unknown ? d.id : d.from);
const caseById = (id) => run.seen.find((d) => d.id === id);
const waiting = () => run.seen.filter((d) => isWaiting(run.game, d));
const askable = () => run.seen.filter((d) => !run.game.cases[d.id].outcome); // gồm cả việc đang chờ tuần sau
const threadName = (key) => people[key]?.name ?? "Số lạ";

function say(key, from, text, who = "") {
  (run.chats[key] ??= []).push({ from, who, ...(typeof text === "string" ? { text } : text) });
  if (from === "them" && !run.unread.includes(key)) run.unread.push(key);
}

// ---------- 1. Tin nhắn ----------

let typing = null; // đang chờ câu trả lời hiện ra trong khung chat nào

function messagesApp() {
  const busy = waiting().map(threadOf);
  const keys = Object.keys(run.chats).sort((a, b) => busy.includes(b) - busy.includes(a) || run.unread.includes(b) - run.unread.includes(a));
  const rows = keys
    .map((key) => {
      const last = run.chats[key].at(-1);
      const tag = busy.includes(key) ? "Chờ bạn" : run.unread.includes(key) ? "Mới" : "";
      return `<li><button class="row" data-act="thread" data-arg="${key}">${avatar(key)}
        <span class="grow"><b>${threadName(key)}</b><span class="cut">${last.text ?? last.image}</span></span>
        ${tag ? `<span class="tag">${tag}</span>` : ""}</button></li>`;
    })
    .join("");
  app("Tin nhắn", rows ? `<ul class="list">${rows}</ul>` : `<p class="empty">Chưa có tin nào. Kết thúc tuần để xem ai nhắn tới.</p>`);
}

function bubble(m) {
  if (m.image) return `<div class="msg ${m.from} photo">${icon("picture")}<span><b>${m.image}</b>${m.caption}</span></div>`;
  return `<div class="msg ${m.from}">${m.who ? `<b>${m.who}</b>` : ""}${m.text}</div>`;
}

function threadApp(key) {
  const g = run.game;
  run.unread = run.unread.filter((k) => k !== key);
  const all = run.chats[key] ?? [];
  const isTyping = typing === key;
  const log = (isTyping ? all.slice(0, -1) : all).map(bubble).join("") + (isTyping ? `<div class="msg them dots" aria-label="Đang nhắn"><i></i><i></i><i></i></div>` : "");

  const mine = run.seen.filter((d) => threadOf(d) === key);
  const d = mine.find((x) => isWaiting(g, x));
  const warnable = mine.find((x) => canWarn(g, x));
  let panel = "";
  if (d) {
    const c = g.cases[d.id];
    const trial = d.trial && !c.accepted;
    const broke = !trial && g.money === 0;
    const secretUsed = g.secretsUsed.includes(d.from);
    panel = `<div class="chips">
        ${c.postponed ? "" : button("postpone", "Để mình xem đã", d.id, "chip")}
        ${c.proofAsked ? "" : button("proof", "Xin bằng chứng", d.id, "chip")}
        ${secretUsed ? "" : button("secret", "Hỏi chuyện riêng", d.id, "chip")}
        ${button("phoneAbout", "Gọi hỏi ai đó", d.id, "chip")}
      </div>
      ${button("refuse", "Từ chối", d.id)}
      ${button("help", broke ? "Ví hết tiền" : trial ? "Nhận việc" : d.help, d.id, "main", broke)}`;
  } else if (run.daily[key]) {
    panel = button("daily", run.daily[key].say, key, "wide");
  }
  if (warnable) panel += button("warn", `Báo tin cho ${people[warnable.person].name}, mất một buổi`, warnable.id, "wide");
  if (!panel) panel = `<p class="small wide">Không có gì cần trả lời.</p>`;

  const role = people[key]?.role ?? "Chưa có trong danh bạ";
  show(
    `<section class="app chat">
      <div class="head"><button class="back" data-act="messages" aria-label="Về danh sách tin">‹</button>${avatar(key)}
        <div class="grow"><h1 tabindex="-1">${threadName(key)}</h1><p class="small">${role}</p></div>
        ${people[key] ? `<button class="round" data-act="person" data-arg="${key}" aria-label="Xem danh bạ">${icon("contacts")}</button>` : ""}
      </div>
      <div class="log" role="log">${log}</div>
      <div class="panel">${panel}</div>
    </section>`
  );
  view = { act: "thread", arg: key };
  const box = screenEl.querySelector(".log");
  box.scrollTop = box.scrollHeight;
}

// Người kia gõ một lúc rồi mới trả lời
function replyIn(key, text) {
  say(key, "them", text);
  typing = key;
  threadApp(key);
  clearTimeout(replyIn.timer);
  replyIn.timer = setTimeout(() => {
    typing = null;
    if (view.act === "thread" && view.arg === key) {
      newMessage();
      threadApp(key);
    }
  }, 1100);
}

// ---------- 2. Điện thoại ----------

function phoneApp(caseId = "") {
  const about = caseId && caseById(caseId);
  const row = (id, name, role) =>
    `<li><button class="row" data-act="dial" data-arg="${id}:${caseId}" ${run.game.gone.includes(id) ? "disabled" : ""}>${avatar(id)}
      <span class="grow"><b>${name}</b><span class="cut">${run.game.gone.includes(id) ? "Đã cắt liên lạc" : role}</span></span>${icon("phone")}</button></li>`;
  app(
    "Điện thoại",
    `${run.momReady ? `<div class="card call-card">${avatar("me")}<span class="grow"><b>Mẹ</b><br>Gọi lúc 9 giờ tối</span>${button("mom", "Nghe máy", "", "main")}</div>` : ""}
     <p class="small">${about ? `Hỏi về chuyện của ${threadName(threadOf(about))}. ` : ""}Mỗi cuộc gọi hỏi chuyện mất một buổi. ${slotsText()}.</p>
     <h2>Người quen</h2><ul class="list">${PEOPLE_IDS.map((p) => row(p, people[p].name, people[p].role)).join("")}</ul>
     <h2>Nơi khác</h2><ul class="list">${Object.entries(places).map(([id, p]) => row(id, p.name, p.role)).join("")}</ul>`,
    caseId ? { back: "thread", arg: threadOf(about) } : {}
  );
}

function chooseTopic(who) {
  const list = askable().map((d) => button("dial", `Chuyện của ${threadName(threadOf(d))}`, `${who}:${d.id}`)).join("");
  app(people[who]?.name ?? places[who].name, `<p>Bạn muốn hỏi về chuyện nào?</p>${list}`, { back: "phone" });
}

function callScreen(id, note, body, name = people[id]?.name ?? places[id]?.name ?? "Số không lưu") {
  show(
    `<section class="call"><p class="note">${note}</p><h1 tabindex="-1">${name}</h1>${avatar(id)}
      <div class="talk">${body}</div></section>`
  );
}

// ---------- 3. Ngân hàng ----------

function bankApp() {
  const g = run.game;
  const debt = total(g.loans);
  const bill =
    g.mode === "long"
      ? `<ul class="rows"><li><span>Tiền phòng, ăn, đi lại</span><span>${vnd(RULES.monthCost)}</span></li>
          ${g.prepaid ? `<li><span>Khoản đã đóng trước</span><span>-${vnd(g.prepaid)}</span></li>` : ""}
          ${debt ? `<li><span>Trả nợ ${g.loans.map((l) => people[l.person].name).join(", ")}</span><span>${vnd(debt)}</span></li>` : ""}
          <li class="sum"><span>Cần trả cuối tháng</span><span>${vnd(monthDue(g))}</span></li></ul>`
      : "";
  const back = g.owed.length ? `<p class="small">Đang chờ người quen trả lại ${vnd(total(g.owed))}.</p>` : "";
  const list = g.tx
    .map((t) => `<li><span>${t.note}<br><span class="small">Tuần ${t.week}</span></span><span class="${t.amount > 0 ? "plus" : ""}">${t.amount > 0 ? "+" : ""}${vnd(t.amount)}</span></li>`)
    .join("");
  app("Ngân hàng", `<div class="balance"><p>Số dư</p><p class="big">${vnd(g.money)}</p></div>${bill}${back}
    <h2>Giao dịch</h2>${list ? `<ul class="rows">${list}</ul>` : `<p class="empty">Chưa có giao dịch nào.</p>`}`, { cls: "bank" });
}

function transferApp(d) {
  const g = run.game;
  const amount = Math.min(g.money, d.ask);
  app(
    "Chuyển tiền",
    `<div class="balance"><p>Số dư</p><p class="big">${vnd(g.money)}</p></div>
     <ul class="rows"><li><span>Người nhận</span><b>${d.receiver}</b></li><li><span>Số tiền</span><b>${vnd(amount)}</b></li>
     <li><span>Theo lời nhờ của</span><span>${threadName(threadOf(d))}</span></li></ul>
     ${amount < d.ask ? `<p>Bạn không đủ ${vnd(d.ask)} nên sẽ chuyển hết số đang có.</p>` : ""}
     <p class="small">Tiền đã chuyển thì không tự lấy lại được.</p>
     <div class="two">${button("thread", "Khoan đã", threadOf(d))}${button("pay", "Xác nhận chuyển", d.id, "main")}</div>`,
    { back: "thread", arg: threadOf(d), cls: "bank" }
  );
}

// ---------- 4. Danh bạ ----------

const closeness = (n) => (n >= 80 ? "Rất thân" : n >= RULES.trust ? "Thân" : n >= 40 ? "Bình thường" : "Sắp xa nhau");
const meter = (p) => `<span class="meter" role="img" aria-label="${run.game.points[p]} trên 100 điểm"><i style="width:${run.game.points[p]}%"></i></span>`;

function contactsApp() {
  const g = run.game;
  const rows = PEOPLE_IDS.map((p) => {
    const gone = g.gone.includes(p);
    return `<li><button class="row" data-act="person" data-arg="${p}">${avatar(p)}
      <span class="grow"><b>${people[p].name}</b><span class="cut">${gone ? "Đã cắt liên lạc" : closeness(g.points[p])}</span>${gone ? "" : meter(p)}</span>
      ${g.mode === "long" && !gone && g.met.includes(p) ? `<span class="tag calm">Đã gặp</span>` : ""}</button></li>`;
  }).join("");
  app("Danh bạ", `${g.mode === "long" ? `<p class="small">Ai cả tháng không gặp thì bớt thân. Với mẹ, chỉ cần nghe máy lúc 9 giờ tối. ${slotsText()}.</p>` : ""}<ul class="list">${rows}</ul>`);
}

function personApp(p) {
  const g = run.game;
  const x = people[p];
  const gone = g.gone.includes(p);
  const canMeet = g.mode === "long" && x.meet && !gone;
  app(
    x.name,
    `<div class="profile">${avatar(p)}<p>${x.role}</p>${gone ? `<p><b>Đã cắt liên lạc với bạn.</b></p>` : `${meter(p)}<p class="small">${closeness(g.points[p])}, ${g.points[p]} trên 100</p>`}</div>
     <ul class="rows plain"><li>${x.traits[g.traits[p]]}</li><li>${x.habit}</li><li>Chuyện chỉ hai người biết: ${x.fact}</li></ul>
     <div class="two">${button("thread", "Nhắn tin", p)}${button("dial", "Gọi hỏi chuyện", p + ":", "", gone)}</div>
     ${canMeet ? button("meet", g.met.includes(p) ? "Tháng này đã gặp" : "Hẹn gặp, mất một buổi", p, "main", g.met.includes(p) || g.slots === 0) : ""}`,
    { back: "contacts" }
  );
}

// ---------- 5. Bảng tin, 6. Cổng trường ----------

function feedApp() {
  const posts = run.feed.map(([who, text]) => `<li class="post">${avatar(who, who[0])}<div><b>${people[who]?.name ?? who}</b><p>${text}</p></div></li>`).join("");
  app("Bảng tin", `<ul class="list">${posts}</ul>`);
}

function portalApp() {
  const news = [...run.portal, ...CONTENT.portal].map(([t, x]) => `<li><b>${t}</b><p>${x}</p></li>`).join("");
  const d = askable().find((x) => x.checks.portal && !run.game.cases[x.id].checked.includes("portal"));
  app(
    "Cổng trường",
    `<p>Trường Đại học Ven Sông</p>
     ${d ? button("lookup", "Tra khoản thu đang được hỏi, mất một buổi", d.id, "main", run.game.slots === 0) : ""}
     <ul class="rows plain">${news}</ul>`
  );
}

// ---------- 7. Ghi chú, 8. Cài đặt ----------

function notesApp() {
  const facts = PEOPLE_IDS.map((p) => `<li><b>${people[p].name}.</b> ${people[p].fact}</li>`).join("");
  app(
    "Ghi chú",
    `<h2>Chuyện chỉ hai người biết</h2><ul class="rows plain">${facts}</ul>
     <h2>Nhớ khi có người nhờ</h2>
     <ul class="rows plain"><li>Có đúng người không? Chuyện có thật không? Hai câu này khác nhau.</li>
       <li>Mỗi người chỉ hỏi chuyện riêng được một lần.</li>
       <li>Gọi hỏi ai đó mất một buổi, tức là bớt một ca làm.</li>
       <li>Từ chối nhầm người cần thật thì có thể mất họ.</li></ul>
     <h2><label for="my-notes">Ghi chú của bạn</label></h2>
     <textarea id="my-notes" rows="5" placeholder="Viết lại điều bạn thấy lạ"></textarea>`
  );
  screenEl.querySelector("#my-notes").value = run.myNotes;
}

function settingsApp() {
  const toggle = (key, label) => `<li><span>${label}</span><button class="switch" role="switch" aria-checked="${settings[key]}" aria-label="${label}" data-act="toggle" data-arg="${key}"><i></i></button></li>`;
  app(
    "Cài đặt",
    `<ul class="rows">${toggle("sound", "Âm thanh")}${toggle("vibrate", "Rung")}${toggle("bigText", "Chữ lớn")}</ul>
     ${run.game.mode === "long" ? `<p>Mã ván này: <b>${run.game.seed}</b></p><p class="small">Nhập lại mã ở trang đầu thì gặp đúng những lời nhờ này.</p>` : ""}
     ${button("title", "Về trang đầu")}
     ${run.game.mode === "long" ? `<p class="small">Ván 9 tháng được lưu tự động, quay lại chơi tiếp lúc nào cũng được.</p>` : ""}`
  );
}
