// Mô phỏng ván 9 tháng để xem luật có cân bằng không. Chạy: node test/simulate.js [số ván]
//
// Giả định: người chơi giữ đủ 8 ca làm mỗi tháng, buổi dư mới dùng để báo tin và gặp người ít thân nhất.
// Hai dòng "có thêm": tự đứng quầy mọi ca (tip khoảng 10.000đ một ca) và tuần nào cũng đụng vật lạ.
// Người tin tất cả thì tin luôn vật lạ, người xác minh thì xử lý đúng. Những dòng khác không dùng.
// Ở cao trào, 80% nói thật khi có người gọi, và một nửa nhớ ra nút nguồn.
const content = require("../js/content/content.js");
const templates = require("../js/content/cases.js");
const r = require("../js/game/rules.js");

const RUNS = Number(process.argv[2]) || 3000;

// Mỗi cách chơi trả lời: có giúp không? (true, false)
const players = {
  "Tin tất cả": () => true,
  "Từ chối tất cả": () => false,
  "Đoán bừa": (s, d, random) => random() < 0.5,
  "Xác minh, đúng 75%": (s, d, random) => verify(s, d, random, 0.75),
  "Xác minh, đúng 90%": (s, d, random) => verify(s, d, random, 0.9),
};

function verify(s, d, random, skill) {
  const c = s.cases[d.id];
  if (!c.known && s.slots > 0) r.check(s, d, Object.keys(d.checks).find((w) => d.checks[w].solid));
  const right = random() < (c.known ? skill : 0.5);
  const helpIt = right ? d.real : !d.real;
  if (!helpIt && spareSlots(s) > 0) r.warn(s, d);
  return helpIt;
}

// Số buổi còn dư trong tháng sau khi để dành đủ ca làm
function spareSlots(s) {
  const weeksLeft = 3 - ((s.week - 1) % 4);
  return s.slots + weeksLeft * r.RULES.slotsPerWeek - (r.RULES.maxShifts - s.worked);
}

function play(seed, decide, extra) {
  const s = r.newLongGame(seed, templates);
  const random = r.makeRandom(seed + 1e6);
  const open = [];
  while (s.week <= r.RULES.weeks) {
    for (const slot of r.arrivals(s, templates)) {
      const d = r.buildCase(slot, templates, content);
      r.openCase(s, d);
      open.push(d);
    }
    for (const d of open) {
      if (!r.isWaiting(s, d)) continue;
      if (decide(s, d, random)) {
        if (!d.trial || s.cases[d.id].accepted) r.advance(s, d.ask - s.money); // thiếu tiền thì xin ứng lương cho đủ
        r.help(s, d);
      }
      if (r.isWaiting(s, d)) r.refuse(s, d); // không giúp, hoặc hết tiền
    }
    if (r.lostPeople(s)) return "Mất người";

    r.meet(s, "me") && (s.slots += 1); // nghe máy lúc 9 giờ không tốn buổi
    const toMeet = r.PEOPLE_IDS.filter((p) => !s.met.includes(p) && !s.gone.includes(p)).sort((a, b) => s.points[a] - s.points[b]);
    const keep = (s.week - 1) % 4 === 3 ? 0 : 2; // chừa hai buổi phòng khi phải xác minh
    for (const p of toMeet) if (spareSlots(s) > keep) r.meet(s, p);

    if (s.week === r.RULES.climaxWeek) {
      const saved = (r.whoCalls(s) && random() < 0.8) || random() < 0.5;
      if (!saved) {
        s.money = 0;
        s.robbed = true;
      }
    }
    if (extra) {
      r.handleOdd(s, extra === "đúng");
      while (r.work(s, 0, 10000));
    }
    r.endWeek(s);
    if ((s.week - 1) % 4 === 0) {
      r.endMonth(s);
      if (r.lostPeople(s)) return "Mất người";
      while (!r.payMonth(s)) {
        const [p] = r.lenders(s);
        if (!p) return s.robbed ? "Cao trào" : "Hết tiền";
        r.borrow(s, p);
      }
    }
  }
  return r.ending(s) === "full" ? "Kết đẹp nhất" : "Qua được";
}

const table = {};
const rows = [
  ...Object.entries(players),
  ["Tin tất cả, có thêm", players["Tin tất cả"], "sai"],
  ["Xác minh, đúng 90%, có thêm", players["Xác minh, đúng 90%"], "đúng"],
];
for (const [name, decide, extra] of rows) {
  const count = { "Kết đẹp nhất": 0, "Qua được": 0, "Hết tiền": 0, "Mất người": 0, "Cao trào": 0 };
  for (let i = 1; i <= RUNS; i++) count[play(i, decide, extra)] += 1;
  const pct = (n) => Math.round((n / RUNS) * 100) + "%";
  table[name] = { "Thắng": pct(count["Kết đẹp nhất"] + count["Qua được"]), ...Object.fromEntries(Object.entries(count).map(([k, n]) => [k, pct(n)])) };
}
console.log(`Mỗi cách chơi ${RUNS} ván`);
console.table(table);
