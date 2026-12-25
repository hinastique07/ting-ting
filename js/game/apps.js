// Điện thoại: màn hình chính và tám app. Mỗi app là một hàm vẽ màn hình, đọc dữ liệu từ biến run.

let run = null; // cả ván đang chơi, xem newRun() trong game.js

const { people, places } = CONTENT;

// ---------- Mảnh ghép dùng chung ----------

// Hình trong biểu tượng: phần tô đặc, rồi tới nét khoét màu nền
const ICONS = {
  messages: ["M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z", "M7 9h10M7 13h6"],
  phone: ["M6 2.5h3.5l2 5L9 9.300a11 11 0 0 0 5.700 5.700L16.500 12.500l5 2V18a3.500 3.500 0 0 1-3.500 3.500A15.500 15.500 0 0 1 2.500 6 3.500 3.500 0 0 1 6 2.500z", ""],
  bank: ["M12 2l10 5.500V10H2V7.500zM4 11.500h3V18H4zM10.500 11.500h3V18h-3zM17 11.500h3V18h-3zM2 19.500h20V22H2z", ""],
  contacts: ["M12 12a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM3.500 21c0-5 4-7.500 8.500-7.500s8.500 2.500 8.500 7.500z", ""],
  feed: ["M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "M6 8h5v5H6zM14 8h4M14 12h4M6 17h12"],
  portal: ["M12 3l11 5.500-11 5.500L1 8.500zM5.500 12.500L12 15.800l6.500-3.300V17c-3 3.300-10 3.300-13 0z", ""],
  notes: ["M5 2h14a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z", "M8 7h8M8 11h8M8 15h5"],
  settings: ["M10 2h4l.6 2.700 2 1.100 2.600-.9 2 3.400-2 1.900v2.400l2 1.900-2 3.400-2.600-.9-2 1.100L14 21h-4l-.6-2.700-2-1.100-2.600.9-2-3.400 2-1.900v-2.400l-2-1.900 2-3.400 2.600.9 2-1.100zM12 8.500a3.300 3.300 0 1 0 0 6.600 3.300 3.300 0 0 0 0-6.600z", ""],
  cup: ["M4 8h12v6.500a4.500 4.500 0 0 1-4.500 4.500h-3A4.500 4.500 0 0 1 4 14.500zM16 9.500h1.500a3 3 0 0 1 0 6H16v-1.800h1.300a1.200 1.200 0 0 0 0-2.400H16zM3 20.500h14V22H3zM7 2.500h1.600V6H7zM11.400 2.500H13V6h-1.600z", ""],
  free: ["M12 4.500a7.500 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15zm0 2.200a5.300 5.300 0 1 1 0 10.600 5.300 5.300 0 0 1 0-10.600z", ""],
  search: ["M10.500 2.500a8 8 0 1 0 4.900 14.300l4.700 4.700 2-2-4.700-4.700A8 8 0 0 0 10.500 2.500zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10z", ""],
  picture: ["M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z", "M4 17l5-5 4 4 3-3 4 4M16 9h.01"],
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${ICONS[name][0]}"/><path class="cutout" d="${ICONS[name][1]}"/></svg>`;

// Đồng xu lỗ vuông: chấm trên chữ i ở trang đầu, và dấu hiệu tiền về trong khung chat
const coin = (cls = "") => `<svg class="coin ${cls}" viewBox="-20 -20 40 40" aria-hidden="true"><circle r="19" fill="#b57a12"/><circle r="17" cy="-1.5" fill="#f6c445"/><circle r="12.5" cy="-1.5" fill="none" stroke="#c98d1c" stroke-width="2"/><path d="M-4.500-6h9v9h-9z" fill="#8a5a0c"/></svg>`;

// Logo "À lố": sợi dây điện thoại uốn thành chữ, xoắn lại rồi nối vô ống nghe
const CORD = "M158 140C150 122 132 112 110 112C81.300 112 58 141 58 177C58 213 81.300 242 110 242C140 242 162 205 162 160V112V190C162 226 176 241 200 241C258 238 306 120 296 52C288 10 254 28 252 84V186C252 222 268 242 292 241C326 239 354 222 354 177C354 141 377.300 112 406 112C434.700 112 458 141 458 177C458 213 434.700 242 406 242C377.300 242 354 213 354 177C354 141 377.300 112 406 112C446 112 452 148 500 148H556C668 148 668 316 566 316";
const HANDSET = "M-100 10C-100 -32 -58 -50 0 -50C58 -50 100 -32 100 10V28C100 38 94 43 86 43H56C48 43 44 38 43 28L42 14C41 4 34 -2 24 -4C10 -7 -10 -7 -24 -4C-34 -2 -41 4 -42 14L-43 28C-44 38 -48 43 -56 43H-86C-94 43 -100 38 -100 28Z";
// Mỗi vòng xoắn có nửa sau (tối) và nửa trước (sáng), nhìn mới ra cái lò xo
const COILS = Array.from({ length: 15 }, (_, i) => 560 - i * 21.5);
const WORDMARK = `<svg class="wordmark" viewBox="28 -14 628 418" aria-hidden="true">
    <g class="coil back">${COILS.map((x, i) => `<path style="--i:${i}" d="M${x} 338C${x - 16} 338 ${x - 16} 294 ${x - 4} 294"/>`).join("")}</g>
    <g class="coil">${COILS.map((x, i) => `<path style="--i:${i}" d="M${x + 6} 294C${x + 20} 294 ${x + 14} 338 ${x} 338"/>`).join("")}</g>
    <path class="cord deep" pathLength="1" d="${CORD}"/><path class="cord" pathLength="1" d="${CORD}"/><path class="cord shine" pathLength="1" d="${CORD}"/>
    <path class="mark" d="M84 50L130 80"/><path class="mark" d="M362 82L406 48L450 82"/><path class="mark" d="M470 42L504 6"/>
    <g transform="translate(152 340) rotate(-12) scale(1.12)"><g class="handset"><path class="under" d="${HANDSET}"/><path d="${HANDSET}"/><path class="seam" d="M-99 20H-43M43 20H99"/><path class="gleam" d="M-84 0C-78 -23 -46 -35 -8 -36"/></g></g>
  </svg>`;

// Lịch trong tuần: ngày nào làm gì rồi, còn mấy buổi học, mấy buổi trống
const DID = { hoc: ["portal", "Học"], lam: ["cup", "Làm"], hoi: ["phone", "Hỏi"], bao: ["messages", "Báo"], gap: ["contacts", "Gặp"], trong: ["free", "Trống"] };
function slotsBar(captions = false) {
  const g = run.game, left = [...Array(g.classes).fill("hoc"), ...Array(g.slots).fill("trong")];
  const items = [...g.diary.map((what) => [what, "done"]), ...left.map((what, i) => [what, i ? "" : "now"])].slice(0, 6).map(([what, when], i) => {
    const [ic, name] = DID[what] ?? DID.trong;
    return `<li class="${what} ${when}">${captions ? `<b>T${i + 2}</b>` : ""}${icon(ic)}${captions ? `<span>${name}</span>` : ""}</li>`;
  });
  return `<ul class="slots" aria-label="Còn ${g.classes} buổi học, ${g.slots} buổi trống">${items.join("")}</ul>`;
}

// Nói rõ còn mấy buổi, và cuối tuần còn dư thì sao
function slotsNote() {
  const { classes, slots } = run.game, shifts = shiftsLeft(run.game);
  if (!classes && !slots) return `<p class="small">Tuần này đã dùng hết buổi.</p>`;
  const rest = [classes && `học nốt ${classes} buổi`, shifts && `đi làm ${shifts} ca`].filter(Boolean).join(", ");
  return `<p class="small">Còn ${classes} buổi học, ${slots} buổi trống để đi hỏi hay đi làm.${rest ? ` Kết thúc tuần là tự ${rest}.` : ""}</p>`;
}

// Hình nền màn hình chính: dãy nhà ống đầu hẻm, trời theo giờ, và một con chó ngồi vỉa hè
function wallpaper(time) {
  const night = time === "toi" || time === "khuya", lit = night ? "#ffdf86" : "#dff1f4";
  const HOUSES = [[-8, 74, 150, "#e8a33d", "#c4571c"], [66, 58, 208, "#4d9aa8", "#2c6f7c"], [124, 76, 128, "#d96a5b", "#a83f3a"], [200, 52, 184, "#e9d7a6", "#c4571c"], [252, 82, 144, "#5d8f5a", "#3b6b3d"], [334, 76, 194, "#c9788f", "#8f4560"]];
  const houses = HOUSES.map(([x, w, h, wall, roof], n) => {
    const top = 330 - h, rows = Math.floor((h - 34) / 42);
    const windows = Array.from({ length: rows * 2 }, (_, k) => {
      const wx = x + w * (k % 2 ? 0.58 : 0.16), wy = top + 22 + Math.floor(k / 2) * 42, on = !night || (k * 5 + n * 3) % 4 < 2;
      return `<path d="M${wx} ${wy}h${w * 0.26}v22h-${w * 0.26}z" fill="${on ? lit : "#26304f"}"/><path d="M${wx - 2} ${wy + 23}h${w * 0.26 + 4}v3h-${w * 0.26 + 4}z" fill="${roof}"/>`;
    }).join("");
    const cap = n % 3 === 0 ? `<path d="M${x - 4} ${top}l${w / 2 + 4}-26 ${w / 2 + 4} 26z" fill="${roof}"/>` : n % 3 === 1 ? `<path d="M${x} ${top - 9}h${w}v10h-${w}z" fill="${roof}"/><path d="M${x + 10} ${top - 34}h22v25h-22zM${x + 13} ${top - 9}v-3M${x + 29} ${top - 9}v-3" fill="#b9c7cc"/>` : `<path d="M${x - 3} ${top - 6}h${w + 6}v8h-${w + 6}z" fill="${roof}"/><path d="M${x + w - 16} ${top - 6}v-26m-9 5h18m-15 7h12" stroke="#44525a" stroke-width="2.500" fill="none"/>`;
    return `<path d="M${x} ${top}h${w}v${h}h-${w}z" fill="${wall}"/>${windows}${cap}`;
  }).join("");
  const sky = time === "khuya" ? `<circle cx="322" cy="44" r="19" fill="#fff3c4"/><circle cx="313" cy="38" r="17" fill="#1b2549"/>` : time === "toi" ? `<circle cx="92" cy="112" r="30" fill="#ffd27a"/>` : `<circle cx="${time === "sang" ? 70 : 330}" cy="${time === "sang" ? 92 : 40}" r="24" fill="#ffd34d"/><path d="M236 74a16 16 0 0 1 30-6 13 13 0 0 1 22 8 9 9 0 0 1-2 18h-46a11 11 0 0 1-4-20zM128 34a11 11 0 0 1 21-4 9 9 0 0 1 15 6 6 6 0 0 1-1 12h-32a8 8 0 0 1-3-14z" fill="#fff"/>`;
  const abi = `<g transform="translate(258 304) scale(1.7)" fill="#1d1c20"><path d="M0 15c0-11 5-17 12-17s12 7 12 17z"/><path d="M4-6l1-9 6 4 7 0 5-4 1 9c0 7-4 10-10 10S4 1 4-6z"/><path d="M23 12c8 0 11-5 9-12" fill="none" stroke="#1d1c20" stroke-width="4" stroke-linecap="round"/><path d="M8-8h3m5 0h3" stroke="#c98a4a" stroke-width="2" stroke-linecap="round"/><path d="M11-1h5" stroke="#c98a4a" stroke-width="3" stroke-linecap="round"/></g>`;
  return `<svg class="street" viewBox="0 0 400 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${sky}<g opacity="${night ? 0.8 : 1}">${houses}</g>${abi}<path d="M-5 92q105 36 205 8t210-4M-5 104q110 34 208 7t207 2" fill="none" stroke="#2d3a44" stroke-width="1.600" opacity=".65"/></svg>`;
}

const vnd = (n) => n.toLocaleString("vi-VN") + "đ";
const hhmm = (minutes) => [Math.floor(minutes / 60), minutes % 60].map((n) => String(n).padStart(2, "0")).join(":");
const now = () => `${hhmm(clockOf(run.game))}, ${Lessons.day()}`;
// Thanh cho thấy đã có bao nhiêu phần. Không cần chữ bên trong vì câu ngay cạnh đã nói đủ
const bar = (part, low = false) => `<span class="meter ${low ? "low" : ""}" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, Math.round(part * 100)))}%"></i></span>`;
// Giới hạn chi tiêu: tháng này đủ tiền trả chưa, và tuần này còn được tiêu vặt bao nhiêu
function limits() {
  const g = run.game, { due, have, spare } = budget(g), left = pocketLeft(g), low = left < RULES.pocket * 0.2;
  const month = g.mode === "long" ? `<div><p><b>Tiền tháng này</b><span>${spare >= 0 ? `dư ${vnd(spare)}` : `thiếu ${vnd(-spare)}`}</span></p>${bar(have / due, spare < 0)}
    <p class="small">Có ${vnd(have)}, cuối tháng phải trả ${vnd(due)}. ${spare >= 0 ? "Cho mượn quá số dư là hụt tiền phòng." : `Muốn bù thì cần ${inShifts(-spare)}.`}</p></div>` : "";
  return `<div class="limits">${month}<div><p><b>Tiêu vặt tuần này</b><span>còn ${vnd(left)}</span></p>${bar(left / RULES.pocket, low)}
    <p class="small">Mỗi tuần tối đa ${vnd(RULES.pocket)} cho ăn hàng, trò chơi, đồ của Abi.</p></div></div>`;
}
// Số tiền này đáng mấy ca đứng quầy
function inShifts(amount) {
  const n = amount / RULES.shiftPay, whole = Math.floor(n);
  return n < 1 ? "chưa tới 1 ca làm 4 tiếng" : `${n > whole ? "hơn " : "đúng "}${whole} ca làm, mỗi ca 4 tiếng`;
}
const button = (act, label, arg = "", cls = "", off = false) =>
  `<button class="btn ${cls}" data-act="${act}" data-arg="${arg}" ${off ? "disabled" : ""}>${label}</button>`;
// Ảnh đại diện: người quen thì có mặt, nơi khác thì lấy chữ cái đầu
function avatar(id, letter = id === "nhom" ? "H" : undefined) {
  if (people[id]) return `<img class="avatar" src="${portrait(id)}" alt="">`;
  const initial = letter ?? places[id]?.name[0];
  return initial ? `<span class="avatar" aria-hidden="true">${initial}</span>` : `<img class="avatar" src="${portrait("la")}" alt="">`;
}

// Sáu người quen đứng thành hàng. Ai cắt liên lạc thì mờ đi, tới cao trào thì mờ hết.
function crowd(gone = [], fading = false) {
  const body = PEOPLE_IDS.map((p, i) => `<li class="${gone.includes(p) ? "gone" : fading ? "fading" : ""}" style="animation-delay:${i * 0.5}s"><img src="${portrait(p)}" alt=""><span>${people[p].sign}</span></li>`).join("");
  return `<ul class="crowd" aria-label="${6 - gone.length} trong 6 người còn liên lạc">${body}</ul>`;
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
const threadName = (key) => people[key]?.name ?? STORY.threadOf[key] ?? (key === "nhom" ? "Hẻm 417" : "Số lạ");
const goneText = (p) => (run.game.away.includes(p) ? "Đã đi xa, máy tắt" : "Đã cắt liên lạc");

// Tuần nào nhắn thì ghi tên tuần đó một lần, để kéo lên biết tin nào cũ tin nào mới
function say(key, from, text, who = "") {
  const list = (run.chats[key] ??= []), { week, mode } = run.game;
  if (run.days[key] !== week) {
    run.days[key] = week;
    list.push({ from: "day", text: mode === "long" ? weekName(run.game) : "Tuần này" });
  }
  list.push({ from, who, ...(typeof text === "string" ? { text } : text) });
  if (from === "them" && !run.unread.includes(key)) run.unread.push(key);
}

// Bạn xưng gì, gọi người ta là gì. Nhờ vậy một câu mẫu dùng được cho cả sáu người
const SELF = { me: "con", di: "con", linh: "tao", vy: "em" }, CALL = { me: "mẹ", di: "dì", linh: "mày", vy: "chị", quan: "Quân", khang: "Khang" };
const big = (s) => s[0].toUpperCase() + s.slice(1);
const mine = (d, text) => text.replaceAll("{tôi}", SELF[d.from] ?? "mình").replaceAll("{bạn}", CALL[d.from]).replaceAll("{Bạn}", big(CALL[d.from]));

// ---------- 1. Tin nhắn ----------

let typing = null; // đang chờ câu trả lời hiện ra trong khung chat nào

function messagesApp() {
  const busy = waiting().map(threadOf);
  const keys = Object.keys(run.chats).sort((a, b) => busy.includes(b) - busy.includes(a) || run.unread.includes(b) - run.unread.includes(a));
  const rows = keys
    .map((key) => {
      const last = run.chats[key].at(-1);
      const tag = busy.includes(key) ? "Chờ bạn" : run.unread.includes(key) ? "Mới" : "";
      return `<li class="${tag ? "fresh" : ""}"><button class="row" data-act="thread" data-arg="${key}">${avatar(key)}
        <span class="grow"><b>${threadName(key)}</b><span class="cut">${last.text ?? last.image}</span></span>
        ${tag ? `<span class="tag">${tag}</span>` : ""}</button></li>`;
    })
    .join("");
  app("Tin nhắn", rows ? `<ul class="list">${rows}</ul>` : `<p class="empty">Chưa có tin nào. Kết thúc tuần để xem ai nhắn tới.</p>`, { cls: "messages" });
}

// Dòng ghi chú về tiền hiện thành biên lai nhỏ: tiền vào có đồng xu, tiền ra có dấu đã chuyển
// Tin của người khác bấm vào thì ghim, để dành xem lại trong Ghi chú
function bubble(m, key, i) {
  if (m.from === "day") return `<p class="msg day">${m.text}</p>`;
  const money = m.from === "note" && (/^Ting ting/.test(m.text) ? "in" : /^Bạn đã chuyển/.test(m.text) ? "out" : "");
  if (money) return `<div class="msg note receipt ${money}">${money === "in" ? coin("land") : icon("bank")}<span>${m.text}</span></div>`;
  if (m.image) return `<div class="msg ${m.from} photo">${Photos.draw(m)}<span><b>${m.image}</b>${m.caption}</span></div>`;
  const body = `${m.who ? `<b>${m.who}</b>` : ""}${m.text}`;
  if (m.from !== "them" && m.from !== "other") return `<div class="msg ${m.from}">${body}</div>`;
  const pinned = isPinned(key, m.text);
  return `<button class="msg ${m.from} ${pinned ? "pinned" : ""}" data-act="pin" data-arg="${key}:${i}" aria-pressed="${pinned}" title="${pinned ? "Bỏ ghim" : "Ghim vào Ghi chú"}">${body}</button>`;
}
const isPinned = (key, text) => run.pins.some((p) => p.key === key && p.text === text);

// Tìm trong tin cũ. Bỏ hết dấu rồi mới so, vì mẹ toàn nhắn không dấu
const noTone = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
function logHtml(key) {
  const all = run.chats[key] ?? [], isTyping = typing === key, words = noTone(desk.find ?? "").trim();
  if (!words) return all.slice(0, isTyping ? -1 : undefined).map((m, i) => bubble(m, key, i)).join("") + (isTyping ? `<div class="msg them dots" aria-label="Đang nhắn"><i></i><i></i><i></i></div>` : "");
  let day = null;
  const hits = all.flatMap((m, i) => {
    if (m.from === "day") return (day = m), [];
    const parts = [m.who ?? "", ...(m.text ? [m.text] : [m.image, m.caption]), m.from === "note" ? "tiền" : ""];
    if (!noTone([...parts, ...parts.map(Lang.t)].join(" ")).includes(words)) return [];
    const out = [...(day ? [bubble(day)] : []), bubble(m, key, i)];
    day = null;
    return out;
  });
  return hits.join("") || `<p class="msg note">Không có tin nào có chữ đó.</p>`;
}

// Khung chat đang mở tới đâu. tab: hỏi thêm, kiểm chứng, hay kết luận (bảng bốn ô). find: đang tìm chữ gì (null là không tìm). refusing: đang chọn cách từ chối
let desk = { key: "", tab: "hoi", find: null, refusing: false };

// Hỏi ngay trong khung chat, không tốn buổi. Câu nào hỏi rồi thì cất đi
const QUESTIONS = { why: ["Có chuyện gì vậy?", "Có chuyện gì vậy {bạn}?"], account: ["Chuyển vô đâu?", "Chuyển vô tài khoản nào vậy {bạn}?"], call: ["Nghe máy được không?", "Nghe máy chút được không {bạn}?"] };
// Hai chuyện cũ để hỏi lại, mỗi vụ một cặp khác nhau
function oldStories(d) {
  const list = run.recall[d.from] ?? [], start = d.id.charCodeAt(d.id.length - 1);
  return list.length ? [...new Set([start, start + 1].map((n) => n % list.length))] : [];
}

function casePanel(d, key) {
  const g = run.game, c = g.cases[d.id], asked = c.asked ?? [];
  const trial = d.trial && !c.accepted, broke = !trial && g.money + canAdvance(g, d.ask) === 0;
  const chip = (act, label, arg = d.id, cls = "") => button(act, label, arg, "chip " + cls);
  if (desk.refusing) {
    return `<p class="small wide">Từ chối sao đây?</p>
      ${button("refuse", "Nói thật là mình sợ tin giả", d.id + ":honest", "wide")}
      ${button("refuse", "Xin lỗi, lần này mình không giúp được", d.id + ":plain", "wide")}
      ${button("refuse", "Không. Đừng hỏi nữa", d.id + ":cold", "wide")}
      ${button("refusing", "Khoan, để nghĩ lại", "", "wide")}`;
  }
  const tab = (id, label) => `<button class="tab" role="tab" aria-selected="${desk.tab === id}" data-act="tab" data-arg="${id}">${label}</button>`;
  const chips = desk.tab === "ket" ? [] : desk.tab === "hoi"
    ? [
        ...Object.entries(QUESTIONS).map(([id, [label]]) => (d[id] && !asked.includes(id) && !(id === "account" && trial) ? chip("ask", label, `${d.id}:${id}`) : "")),
        c.proofAsked ? "" : chip("proof", "Xin bằng chứng"),
        c.postponed ? "" : chip("postpone", "Để mình xem đã"),
      ]
    : [
        ...(d.recall ? oldStories(d) : []).map((n) => (asked.includes("cu" + n) ? "" : chip("recall", run.recall[d.from][n].ask, `${d.id}:${n}`, "wide"))),
        g.secretsUsed.includes(d.from) ? "" : chip("secret", "Hỏi chuyện riêng"),
        chip("phoneAbout", "Gọi hỏi ai đó"),
        chip("oldChat", `Đọc lại tin cũ của ${people[d.from].name}`, d.from, "wide"),
      ];
  return `<div class="tabs" role="tablist">${tab("hoi", "Hỏi thêm")}${tab("soi", "Kiểm chứng")}${tab("ket", "Kết luận")}</div>
    ${desk.tab === "ket" ? "" : `<div class="chips">${chips.join("") || `<p class="small wide">Hỏi hết rồi. Qua ô Kết luận rồi quyết.</p>`}</div>`}
    ${desk.tab !== "ket" && Fun.canTroll(d) ? button("troll", "Câu giờ hắn chút rồi chặn", d.id, "wide") : ""}
    ${button("refusing", "Từ chối", "1")}
    ${button("help", broke ? "Ví hết tiền" : trial ? "Nhận việc" : d.help, d.id, "main", broke)}`;
}

// Không ai nhờ gì thì mình chủ động hỏi thăm. Mỗi tuần ba câu mở lời khác nhau
function idlePanel(key) {
  if (run.game.gone.includes(key)) return `<p class="wide">${people[key].name} ${run.game.away.includes(key) ? "tắt máy rồi" : "không nhận tin của bạn nữa"}.</p>`;
  const daily = run.daily[key];
  if (daily) return [[daily.say], ...(daily.more ?? [])].map(([text], i) => button("daily", text, `${key}:${i}`, "wide")).join("");
  const lines = (key === "nhom" ? OLD_GROUP : HISTORY[key])?.chitchat ?? [], { week, seed } = run.game;
  const used = run.chatted[key]?.week === week ? run.chatted[key].said : [];
  const picks = shuffle(lines.map((_, i) => i), makeRandom(seed * 7 + week * 13)).slice(0, 3).filter((i) => !used.includes(i));
  return picks.map((i) => button("chat", lines[i][0], `${key}:${i}`, "wide")).join("") || `<p class="wide">${lines.length ? "Tuần này nói đủ chuyện rồi." : "Không có gì cần trả lời."}</p>`;
}

// stay: vẽ lại mà giữ nguyên chỗ đang đọc
function threadApp(key, stay = false) {
  const g = run.game;
  if (desk.key !== key) desk = { key, tab: "hoi", find: null, refusing: false };
  run.unread = run.unread.filter((k) => k !== key);
  const at = stay && screenEl.querySelector(".log")?.scrollTop;
  const list = run.seen.filter((d) => threadOf(d) === key);
  const d = list.find((x) => isWaiting(g, x));
  const warnable = list.find((x) => canWarn(g, x));
  const prank = Fun.trollNow(key); // đang câu giờ kẻ lừa
  let panel;
  if (desk.find !== null) {
    panel = `<div class="find wide"><input id="find" type="search" value="${desk.find.replaceAll('"', "&quot;")}" aria-label="Tìm trong tin cũ" placeholder="Gõ chữ cần tìm" autocomplete="off"></div>
      <div class="chips three">${["tiền", "chuyển", "gọi"].map((w) => button("find", w, Lang.t(w), "chip")).join("")}</div>
      ${button("find", "Tìm xong", "", "wide")}`;
  } else {
    panel = prank ? Fun.trollPanel(prank) : d ? casePanel(d, key) : Story.panel(key) || idlePanel(key);
    if (warnable && !desk.refusing && !(d && desk.tab === "ket")) panel += button("warn", `Báo tin cho ${people[warnable.person].name}, mất một buổi`, warnable.id, "wide");
  }

  // Nằm trong khung tin chứ không nằm trong khung nút, để màn thấp không bị đẩy mất nút
  const board = d && desk.tab === "ket" && desk.find === null && !desk.refusing && !prank; // bảng bốn ô thay chỗ dòng tin nhắn
  const cost = d && desk.find === null && !(d.trial && !g.cases[d.id].accepted) ? `<p class="cost">${vnd(d.ask)} bằng ${inShifts(d.ask)}</p>` : "";
  const role = people[key]?.role ?? (key === "nhom" ? "Nhóm của xóm, bác chủ trọ gõ chữ hoa" : "Số lạ, chưa từng nhắn cho bạn");
  show(
    `<section class="app chat">
      <div class="head"><button class="back" data-act="messages" aria-label="Về danh sách tin">‹</button>${avatar(key)}
        <div class="grow"><h1 tabindex="-1">${threadName(key)}</h1><p class="small">${role}</p></div>
        <button class="round" data-act="find" data-arg="${desk.find === null ? " " : ""}" aria-label="Tìm trong tin cũ" aria-pressed="${desk.find !== null}">${icon("search")}</button>
        ${people[key] ? `<button class="round" data-act="person" data-arg="${key}" aria-label="Xem danh bạ">${icon("contacts")}</button>` : ""}
      </div>
      ${board ? `<div class="log board">${Story.board(d)}</div>` : `<div class="log" role="log">${logHtml(key)}${cost}</div>`}
      <div class="panel">${panel}</div>
    </section>`
  );
  view = { act: "thread", arg: key };
  const box = screenEl.querySelector(".log");
  box.scrollTop = stay ? at : board ? 0 : box.scrollHeight;
}

// Người kia gõ một lúc rồi mới trả lời
function replyIn(key, text, who = "") {
  say(key, who ? "other" : "them", text, who);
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
      <span class="grow"><b>${name}</b><span class="cut">${run.game.gone.includes(id) ? goneText(id) : role}</span></span><span class="round">${icon("phone")}</span></button></li>`;
  app(
    "Điện thoại",
    `${run.momReady ? `<div class="card call-card">${avatar("me")}<span class="grow"><b>Mẹ</b><br>Gọi lúc 9 giờ tối</span>${button("mom", "Nghe máy", "", "main")}</div>` : ""}
     <p class="small">${about ? `Hỏi về chuyện của ${threadName(threadOf(about))}. ` : ""}Mỗi cuộc gọi hỏi chuyện mất một buổi. ${slotsText()}.</p>
     <h2>Người quen</h2><ul class="list">${PEOPLE_IDS.map((p) => row(p, people[p].name, people[p].role)).join("")}</ul>
     <h2>Nơi khác</h2><ul class="list">${Object.entries(places).map(([id, p]) => row(id, p.name, p.role)).join("")}</ul>`,
    caseId ? { back: "thread", arg: threadOf(about), cls: "dialer" } : { cls: "dialer" }
  );
}

function chooseTopic(who) {
  const list = askable().map((d) => button("dial", `Chuyện của ${threadName(threadOf(d))}`, `${who}:${d.id}`)).join("");
  app(people[who]?.name ?? places[who].name, `<p>Bạn muốn hỏi về chuyện nào?</p>${list}`, { back: "phone", cls: "dialer" });
}

const holdHint = () => `<p class="hint hold-hint">Giữ nút nguồn màu vàng bên phải điện thoại trong một giây.</p>`;
function callScreen(id, note, body, name = people[id]?.name ?? places[id]?.name ?? "Số không lưu") {
  show(
    `<section class="call">${run?.scene ? skipButton() : ""}<div class="face ${id ? "" : "stranger"}">${avatar(id)}</div>
      <div class="below"><h1 tabindex="-1">${name}</h1><p class="note">${note}</p>
      <div class="talk">${body}</div></div></section>`
  );
}

// ---------- 3. Ngân hàng ----------

function bankApp() {
  const g = run.game;
  const debt = total(g.loans);
  const bill =
    g.mode === "long"
      ? `<h2>Phải trả cuối tháng</h2><ul class="rows">${BILLS.map(([name, cost]) => `<li><span>${name}</span><span>${vnd(cost)}</span></li>`).join("")}
          ${g.retake ? `<li><span>Học lại một môn</span><span>${vnd(g.retake)}</span></li>` : ""}
          ${g.prepaid ? `<li><span>Khoản đã đóng trước</span><span>-${vnd(g.prepaid)}</span></li>` : ""}
          ${debt ? `<li><span>Trả nợ ${g.loans.map((l) => people[l.person].name).join(", ")}</span><span>${vnd(debt)}</span></li>` : ""}
          <li class="sum"><span>Cần trả cuối tháng</span><span>${vnd(monthDue(g))}</span></li></ul>`
      : "";
  const book = g.wages ? `<p class="payday"><span>Tiền công chị Vy đang ghi sổ<br><span class="small">${g.mode === "long" ? "Lãnh vào cuối tháng" : "Lãnh vào cuối tuần"}</span></span><b>${vnd(g.wages)}</b></p>` : "";
  const back = g.owed.length ? `<p class="small">Đang chờ người quen trả lại ${vnd(total(g.owed))}.</p>` : "";
  const list = g.tx
    .map((t) => `<li><span>${t.who ? `${people[t.who].name} trả lại tiền` : t.note}<br><span class="small">Tuần ${t.week}</span></span><span class="${t.amount > 0 ? "plus" : ""}">${t.amount > 0 ? "+" : ""}${vnd(t.amount)}</span></li>`)
    .join("");
  app("Ngân hàng", `<div class="balance"><p>Số dư</p><p class="big">${vnd(g.money)}</p></div>${limits()}${book}${bill}${back}
    <h2>Giao dịch</h2>${list ? `<ul class="rows tx">${list}</ul>` : `<p class="empty">Chưa có giao dịch nào.</p>`}`, { cls: "bank" });
}

function transferApp(d) {
  const g = run.game;
  const amount = Math.min(g.money, d.ask);
  const early = canAdvance(g, d.ask - g.money); // ví thiếu thì xin ứng được bao nhiêu
  const after = budget(g).spare - amount;
  const limit = g.mode !== "long" || !amount ? "" : `<p class="limit ${after < 0 ? "over" : ""}">${after < 0 ? `${d.billed ? "Nếu khoản này là giả thì bạn" : "Chuyển xong là"} thiếu ${vnd(-after)} tiền tháng này, bằng ${inShifts(-after)}.` : `Chuyển xong vẫn đủ tiền tháng này, còn dư ${vnd(after)}.`}</p>`;
  const half = d.ask / 2, canHalve = !d.billed && !d.trial && g.money >= half; // lệ phí với tiền cọc thì không ai nhận một nửa
  app(
    "Chuyển tiền",
    `<div class="slip"><p>Số tiền chuyển</p><p class="big">${vnd(amount)}</p>${amount ? `<p class="small">Bằng ${inShifts(amount)}</p>` : ""}
       <ul class="rows"><li><span>Người nhận</span><b>${d.receiver}</b></li><li><span>Theo lời nhờ của</span><span>${threadName(threadOf(d))}</span></li>
       <li><span>Số dư hiện có</span><span>${vnd(g.money)}</span></li><li class="sum"><span>Còn lại sau khi chuyển</span><span>${vnd(g.money - amount)}</span></li></ul></div>${limit}
     ${amount < d.ask ? `<p>Ví không đủ ${vnd(d.ask)}${amount ? ", bấm xác nhận là chuyển hết số đang có" : ""}.${early ? ` Tiền công chưa lãnh còn ${vnd(g.wages)}.` : ""}</p>` : ""}
     ${early ? button("pay", `Xin chị Vy ứng ${vnd(early)}, chuyển ${vnd(amount + early)}`, d.id + ":ung") : ""}
     <p class="think"><b>${Story.beforePay(d)}</b> Tiền đã chuyển thì không tự lấy lại được.</p>
     ${canHalve ? button("pay", `Chỉ giúp một nửa, ${vnd(half)}`, d.id + ":half") : ""}
     <div class="two">${button("board", "Khoan đã", threadOf(d))}${button("pay", "Xác nhận chuyển", d.id, "main", !amount)}</div>`,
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
      <span class="grow"><b>${people[p].name}</b><span class="cut">${gone ? goneText(p) : closeness(g.points[p])}</span>${gone ? "" : meter(p)}</span>
      ${g.mode === "long" && !gone && g.met.includes(p) ? `<span class="tag calm">Đã gặp</span>` : ""}</button></li>`;
  }).join("");
  app("Danh bạ", `${g.mode === "long" ? `<p class="small">Ai cả tháng không gặp thì bớt thân. Với mẹ, chỉ cần nghe máy lúc 9 giờ tối. ${slotsText()}.</p>` : ""}<ul class="list">${rows}</ul>`, { cls: "contacts" });
}

function personApp(p) {
  const g = run.game;
  const x = people[p];
  const gone = g.gone.includes(p);
  const canMeet = g.mode === "long" && x.meet && !gone;
  app(
    x.name,
    `<div class="profile">${avatar(p)}<p>${x.role}</p>${gone ? `<p><b>${goneText(p)}</b></p>` : `${meter(p)}<p class="small">${closeness(g.points[p])}, ${g.points[p]} trên 100</p>`}</div>
     <div class="two">${button("thread", "Nhắn tin", p)}${button("dial", "Gọi hỏi chuyện", p + ":", "", gone)}</div>
     ${canMeet ? button("meet", g.met.includes(p) ? "Tháng này đã gặp" : "Hẹn gặp, mất một buổi", p, "main", g.met.includes(p) || g.slots === 0) : ""}
     <ul class="rows plain"><li>${x.traits[g.traits[p]]}</li><li>${x.habit}</li><li>Chuyện chỉ hai người biết: ${x.fact}</li></ul>`,
    { back: "contacts", cls: "contacts person" }
  );
}

// ---------- 5. Bảng tin, 6. Cổng trường ----------

function feedApp() {
  const idOf = (name) => Object.keys(people).find((p) => people[p].name === name) ?? name;
  const posts = run.feed.map(([who, text, comments = []]) => `<li class="post">${avatar(idOf(who), who[0])}<b>${people[who]?.name ?? who}</b><p>${text}</p>${comments.map((c) => `<p class="small">${c}</p>`).join("")}</li>`).join("");
  app("Bảng tin", `<ul>${posts}</ul>`, { cls: "feed" });
}

function portalApp() {
  const news = [...run.portal, ...CONTENT.portal].map(([t, x]) => `<li><b>${t}</b><p>${x}</p></li>`).join("");
  const d = askable().find((x) => x.checks.portal && !run.game.cases[x.id].checked.includes("portal"));
  app(
    "Cổng trường",
    `<div class="crest"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3l19 6v15c0 11-8 17-19 21C13 41 5 35 5 24V9z" fill="#f6c445"/><path d="M24 7l15 5v12c0 9-6 13-15 17-9-4-15-8-15-17V12z" fill="#0d4a7c"/><path d="M12 28q3-3 6 0t6 0 6 0 6 0M15 33q3-3 6 0t6 0 6 0M24 21c-3-3-7-3-10-2v-6c3-1 7-1 10 2 3-3 7-3 10-2v6c-3-1-7-1-10 2zm0-6v6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>
       <p><b>Trường Đại học Ven Sông</b><br>Cổng thông tin sinh viên</p></div>
     ${run.intro ? "" : Lessons.card()}
     ${d ? button("lookup", "Tra khoản thu đang được hỏi, mất một buổi", d.id, "main", run.game.slots === 0) : ""}
     <h2>Thông báo</h2><ul class="rows plain">${news}</ul>`,
    { cls: "portal" }
  );
}

// ---------- 7. Ghi chú, 8. Cài đặt ----------

function notesApp() {
  const facts = PEOPLE_IDS.map((p) => `<li><b>${people[p].name}.</b> ${people[p].fact}</li>`).join("");
  app(
    "Ghi chú",
    `${run.pins.length ? `<h2>Tin đã ghim</h2><ul class="rows plain pins">${run.pins.map((p, i) => `<li><span><b>${threadName(p.key)}.</b> ${p.text}</span><button data-act="unpin" data-arg="${i}">Bỏ</button></li>`).join("")}</ul>` : ""}
     <h2>Chuyện chỉ hai người biết</h2><ul class="rows plain">${facts}</ul>
     <h2>Nhớ khi có người nhờ</h2>
     <ul class="rows plain"><li>Có đúng người không? Chuyện có thật không? Hai câu này khác nhau.</li>
       <li>Kẻ lấy được tài khoản thì đọc được hết tin cũ. Trả lời đúng chuyện cũ chưa chắc là người thật.</li>
       <li>Bấm vào một tin để ghim nó vào đây.</li>
       <li>Mỗi người chỉ hỏi chuyện riêng được một lần.</li>
       <li>Gọi hỏi ai đó mất một buổi, tức là bớt một ca làm.</li>
       <li>Từ chối nhầm người cần thật thì có thể mất họ.</li></ul>
     <h2><label for="my-notes">Ghi chú của bạn</label></h2>
     <textarea id="my-notes" rows="5" placeholder="Viết lại điều bạn thấy lạ"></textarea>`,
    { cls: "notes" }
  );
  screenEl.querySelector("#my-notes").value = run.myNotes;
}

// Các thanh âm lượng, dùng chung cho app Cài đặt và bảng tạm dừng
const VOLUMES = [["volume", "Âm lượng chung"], ["musicVol", "Nhạc nền"], ["voiceVol", "Hội thoại"], ["effectVol", "Hiệu ứng"], ["airVol", "Tiếng xóm"]];
const volumeRows = () => VOLUMES.map(([key, label]) => `<li class="vol"><label><span>${label}</span><input type="range" min="0" max="100" step="5" value="${Math.round(settings[key] * 100)}" data-vol="${key}"><output>${Math.round(settings[key] * 100)}</output></label></li>`).join("");

const ringRow = () => `<li><span>Nhạc chuông</span><span class="picks">${Sound.hasOwnRing() ? `<button data-act="dropRing">Bỏ</button>` : ""}<button data-act="pickRing">${Sound.hasOwnRing() ? "Đổi bài" : "Chọn từ máy"}</button></span></li>`;

const learnRow = () => `<li><span>Học lại cách chơi</span><span class="picks"><button data-act="learnAgain">Chỉ lại từ đầu</button></span></li>`;

function settingsApp() {
  const toggle = (key, label) => `<li><span>${label}</span><button class="switch" role="switch" aria-checked="${settings[key]}" aria-label="${label}" data-act="toggle" data-arg="${key}"><i></i></button></li>`;
  app(
    "Cài đặt",
    `<ul class="rows">${toggle("sound", "Âm thanh")}${volumeRows()}${ringRow()}${toggle("guide", "Hướng dẫn trên màn hình")}${learnRow()}${toggle("vibrate", "Rung")}${toggle("bigText", "Chữ lớn")}<li><span>Ngôn ngữ</span>${Lang.picks()}</li></ul>
     ${run.game.mode === "long" ? `<p>Mã ván này: <b>${run.game.seed}</b></p><p class="small">Nhập lại mã ở trang đầu thì gặp đúng những lời nhờ này.</p>` : ""}
     ${button("title", "Về trang đầu")}
     ${run.game.mode === "long" ? `<p class="small">Ván 9 tháng được lưu tự động, quay lại chơi tiếp lúc nào cũng được.</p>` : ""}`,
    { cls: "settings" }
  );
}
