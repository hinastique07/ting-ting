// Kiểm tra bản tiếng Anh: mọi chuỗi hiện ra trong ván nhanh đều phải dịch được. Chạy: node test/en.test.js
// Cách làm: gom chuỗi từ dữ liệu mà ván nhanh đụng tới, cộng với mọi chữ Việt viết thẳng trong mã, rồi hỏi en.js từng chuỗi một.
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const CONTENT = require("../js/content/content.js");
const HAI = require("../js/content/hai.js");
const TEMPLATES = require("../js/content/cases.js");
const STORY = require("../js/content/story.js");
const { HISTORY, OLD_GROUP, digHistory } = require("../js/content/history.js");
const r = require("../js/game/rules.js");

const isVi = (s) => /[à-ỹđ]/i.test(s);
// Lấy mọi chuỗi nằm trong một mớ dữ liệu
const flat = (x) => (typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(flat) : []);
const hole = (s) => s.replace(/\{[^{}]*\}/g, "{}").trim();

// ---------- Dữ liệu ván nhanh đụng tới ----------

function quickData() {
  const s = r.newQuickGame(), cases = s.plan.map((slot) => r.buildCase(slot, TEMPLATES, CONTENT));
  const C = CONTENT, X = C.xom, { people } = C;
  const out = [];
  const add = (...list) => out.push(...flat(list));

  // Tin nhắn: 3 lời nhờ, mọi tin cũ có thể bốc trúng, và câu hỏi thăm
  for (const d of cases) {
    const { id, tpl, from, person, kind, tone, honest, refused, ...rest } = d;
    add(rest, refused, honest);
  }
  for (let seed = 1; seed <= 300; seed++) { // bốc 300 ván thì mẩu tin cũ nào cũng gặp
    const { chats, recall } = digHistory(s.traits, r.makeRandom(seed));
    add(chats, Object.values(recall).flat().map(({ ask, right }) => [ask, right]));
  }
  for (const h of [...Object.values(HISTORY), OLD_GROUP]) add(h.chitchat);
  // Danh bạ, ghi chú, bảng tin, cổng trường
  for (const p of Object.values(people)) add(p.name, p.sign, p.role, p.habit, p.fact, p.traits[0], p.unknown, p.secret.ask);
  add(C.places, C.posts.slice(0, 2), C.portal, C.offline, C.dayOne);
  // Cao trào và hồ sơ. Ván nhanh chỉ có thể sập bẫy "muon" và "viec"
  const { openings, ...climax } = C.climax;
  add(climax, openings.muon, openings.viec, openings.none);
  add(C.file.trap.muon, C.file.trap.viec, C.file.noTrap, C.file.climax, C.file.why.muon, C.file.why.viec, C.file.why.none, C.file.last);
  add(STORY, C.file.trap.luatsu, C.file.why.luatsu, openings.luatsu); // chuyện riêng thì dịch trọn, kể cả phần chỉ có trong ván dài
  // Trong xóm: tuần đầu trời nắng, đang mùa nhập học, vật lạ luôn là "quatang"
  add(X.names, X.where, X.ponder, X.look, X.keeps.me);
  for (const { cool, any, sang, toi, khuya, nhaphoc, warm, warned } of Object.values(X.chat)) add([cool, any, sang, toi, khuya, nhaphoc, warm, warned].filter(Boolean));
  add(X.cues.linh.impostor, X.cues.khang.victim);
  const { quatang } = X.odds;
  add(quatang.texts[0], quatang.right[0], quatang.wrong, quatang.choices.map((c) => c[1]), X.odds.gone);
  const { wages, ...shift } = X.shift;
  add(shift.drinks.map((d) => [d.name, d.say]), { ...shift, drinks: [] }, wages.ask);
  // Phần vui mà ván nhanh nào cũng gặp: màn chờ, câu an ủi, danh hiệu, khách trong quán, Abi, câu giờ kẻ lừa
  const { id, ...guests } = HAI.guests;
  add(HAI.loading, HAI.climaxAfter, HAI.titles.map((t) => [t.name, t.text]), guests.wait, guests.wrong, guests.thanks, guests.fake, HAI.vyBoss, HAI.after);
  const { tricks, ...abi } = HAI.abi;
  add(abi, tricks.map((t) => [t.name, t.yes, t.no]), HAI.dog, HAI.notify, HAI.feed, HAI.bread, HAI.noMoney);
  add(HAI.troll.find((t) => t.khuon === "muon").scripts[0]);
  return out;
}
// Phần lầy còn lại (biển, nghĩ thầm, chuyện phiếm). Đợt này chỉ cần có một câu tiếng Anh đỡ, chưa cần dịch riêng
const quickJokes = () => [HAI.signs.map((s) => s.look), ...["edge", "bump", "knock", "look", "slip", "kick", "duck", "rooster", "goal", "ma_cu", "steal", "alarm", "small", "reply"].map((k) => HAI[k])]
  .flatMap(flat).filter(isVi);

// ---------- Chữ viết thẳng trong mã ----------

// Đọc một file mã, trả về mọi chuỗi trong đó. Chỗ chèn ${...} thành {}, chuỗi nằm trong chỗ chèn thì tính riêng.
function literals(src) {
  const out = [];
  let i = 0;
  const code = (end) => {
    let last = "";
    while (i < src.length && src[i] !== end) {
      const c = src[i];
      if (src.startsWith("//", i)) i = (src.indexOf("\n", i) + 1 || src.length + 1) - 1;
      else if (src.startsWith("/*", i)) i = src.indexOf("*/", i) + 2;
      else if (c === '"' || c === "'") {
        let s = "";
        for (i++; src[i] !== c; i++) s += src[i] === "\\" ? { n: "\n" }[src[++i]] ?? src[i] : src[i];
        i++, out.push(s), (last = c);
      } else if (c === "`") i++, template(), (last = c);
      else if (c === "/" && (!last || "(,=:[!&|?{};>".includes(last))) {
        for (let set = false, n = i++; i > n && (src[i] !== "/" || set); i++) src[i] === "\\" ? i++ : src[i] === "[" ? (set = true) : src[i] === "]" && (set = false);
        i++, (last = "/");
      } else if (c === "{") i++, code("}"), i++, (last = "}");
      else {
        if (/\S/.test(c)) last = c;
        i++;
      }
    }
  };
  const template = () => {
    let s = "";
    while (src[i] !== "`") {
      if (src[i] === "\\") (s += src[i + 1]), (i += 2);
      else if (src.startsWith("${", i)) (i += 2), code("}"), i++, (s += "{}");
      else s += src[i++];
    }
    i++;
    out.push(s);
  };
  code();
  return out;
}
// Bỏ các hàm chỉ chạy trong ván 9 tháng
const LONG_FUNCTIONS = ["dailyMessage", "finishWeek", "monthScreen", "afterMonth", "endGame", "partyLine", "partyTalk", "endPage", "weekly", "maybeAd", "summary"];
const LONG_ACTIONS = ["dayTwo", "dayTwoNote", "dayThree", "dayThreeCall", "dayThreePay", "mom", "meetFace"];
function withoutLong(src) {
  for (const f of LONG_FUNCTIONS) src = src.replace(new RegExp(`\\n( *)(async )?function ${f}\\([^]*?\\n\\1\\}`), "");
  for (const f of LONG_ACTIONS) src = src.replace(new RegExp(`\\n  ${f}(\\([^)]*\\) \\{[^]*?\\n  \\},|: \\(.*)`), "");
  return src;
}
// Một thẻ HTML hiện ra nhiều mẩu chữ rời: tách theo thẻ, và lấy thêm chữ trong aria-label, placeholder, title
const pieces = (s) => [...s.matchAll(/(?:aria-label|placeholder|title)="([^"]*)"/g)].map((m) => m[1]).concat(s.split(/<[^>]*>/)).map(hole).filter(isVi);

const UI = ["index.html", ...["game", "apps", "story", "play", "guide", "fun", "shift", "lessons", "rules", "photos"].map((f) => `js/game/${f}.js`), ...["toys", "town", "props", "nest", "alley", "world", "campus", "rooms"].map((f) => `js/world/${f}.js`)];
// Chữ vẽ lên bảng hiệu 3D thì để nguyên tiếng Việt, nên mấy file dựng cảnh chỉ lấy chữ trên nút bấm
const SCENE = ["town", "props", "nest", "alley", "world", "campus", "rooms"].map((f) => `js/world/${f}.js`);
const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8").replaceAll("\r\n", "\n");
function codeStrings(file, captions) {
  let src = read(file).replace(/ " \+ [\w.[\]]+/g, ' {}"'); // "Lấy " + x.name cũng là một chỗ trống
  if (file === "index.html") return pieces(src.replace(/<!--[^]*?-->|<script[^]*?<\/script>|<head>[^]*?<\/head>/g, ""));
  if (SCENE.includes(file)) return [...src.matchAll(/(?:\bthing\((?:F, )?|\blabel: )(["`][^]*?["`]),/g)].flatMap((m) => literals(m[1])).flatMap(pieces);
  // Ảnh trong tin nhắn: chỉ lấy những ảnh mà ván nhanh gửi
  if (file === "js/game/photos.js") src = [...src.matchAll(/^ {4}\[(\/.*?\/i?), (.*)\],$/gm)].filter(([, key]) => captions.some((c) => eval(key).test(c))).map((m) => m[2]).join("\n");
  return literals(withoutLong(src)).flatMap(pieces);
}

// ---------- Kiểm tra ----------

const { EN, Lang } = require("../js/content/en.js");

// Câu mới thêm mà chưa dịch thì phải hiện nguyên tiếng Việt, không được ra "undefined"
HAI.look.thu = ["Món mới chưa dịch."];
Lang.set("en");
assert.equal(Lang.t("Món mới chưa dịch."), "Món mới chưa dịch.");
delete HAI.look.thu;
const data = quickData();
const code = UI.flatMap((file) => codeStrings(file, data).map((s) => [file, s]));

// Bản tiếng Việt: không đụng tới chữ nào
Lang.set("vi");
for (const s of data) assert.equal(Lang.t(s), s);

Lang.set("en");
// Dịch trọn: có trong từ điển, hoặc ghép được từ các mẩu trong từ điển. Tên riêng thì được giữ dấu.
const NAMES = /[Cc]afé|Quân|[Tt]hảo|Bảy|Tư(?!ờ)|Sáu|Phúc|Hòa|Lâm|Trúc|Hưng|Dũng|Bảo|Tín|Tí|Nga|Nam|Ngân|Nhân|Nghĩa|Nước|CÀ PHÊ VY|N\.V\.TÈO|bánh mì|Bánh mì|Minh Tâm|À lố|Ngô Bá Lạ|Ánh Sao|đồng|(?<=\d)đ|\(đ\)|Tiếng Việt|^đ$/g;
const isLeft = (s) => isVi(Lang.t(s).replace(NAMES, ""));
const missing = [...new Set([...data.map((s) => ["dữ liệu", hole(s)]), ...code, ...quickJokes().map((s) => ["hai.js", s])].filter(([, s]) => isLeft(s)).map((x) => x.join(": ")))];
assert.deepEqual(missing, [], "Còn câu của ván nhanh chưa có tiếng Anh, thêm vào EN trong en.js");
for (const [vi, en] of Object.entries(EN)) {
  assert(en || !vi, `Câu này để trống bản tiếng Anh: ${vi}`);
  const holes = (s) => (s.match(/\{\d?\}/g) ?? []).length;
  assert(holes(en) <= holes(vi), `Bản tiếng Anh có nhiều chỗ trống hơn: ${vi}`);
}

// Câu ghép từ nhiều mẩu, đúng kiểu mà game hiện ra
for (const [vi, en] of [
  ["Bạn đã chuyển 1.500.000đ cho DANG KHANH LINH", "You sent 1,500,000đ to DANG KHANH LINH"],
  ["1.500.000đ bằng hơn 2 ca làm, mỗi ca 4 tiếng", "1,500,000đ is over 2 shifts of work, 4 hours each"],
  ["Chuyện của Linh: hỏi thử bác chủ trọ trước nhà trọ, hoặc trả lời luôn trong điện thoại", "About Linh: ask the landlord outside the house, or just answer on your phone"],
  ["Nói thật là dạo này nhiều tin giả quá, tao sợ nên chưa dám chuyển. Mày đừng buồn nha", "Honestly, there are so many fake messages lately that I'm scared to send anything. Please don't be upset"],
  ["Chơi tiếp, tháng 9, tuần 1", "Continue, September, week 1"],
  ['"Chuyển rồi đó bạn. Mình tên Trúc, chuyển 25.000đ."', '"All paid. My name\'s Trúc, I sent 25,000đ."'],
  ["Mẹ.", "Mum."],
  ['"Để sau chị ơi"', '"Later, Vy"'],
  ["Đen đá: cà phê phin, đường, đá", "Iced black coffee: drip coffee, sugar, ice"],
  ["Tua tới cuối tuần, bạn sẽ đi học nốt 1 buổi (không có điểm cộng), rồi đi làm 2 ca, mỗi ca bốn tiếng.", "Skip to the weekend and you'll go to 1 more class (no bonus points), then work 2 shifts, four hours each."],
  ["Còn 3 buổi học, 3 buổi trống để đi hỏi hay đi làm. Kết thúc tuần là tự học nốt 3 buổi, đi làm 2 ca.", "3 classes left, 3 free half-days for checking or working. Ending the week means you go to 3 classes and work 2 shifts."],
  ["Tháng này cúp 1 buổi. Quá 2 buổi là đóng 900.000đ học lại. Điểm cộng: 1.", "You've skipped 1 class this month. More than 2 and you pay 900,000đ to retake. Bonus points: 1."],
  ["Sáng thứ hai", "Monday morning"],
  ["Khuya thứ bảy", "Late Saturday"],
  ["Thứ Hai. Tuần này còn 3 buổi học, mỗi buổi bốn tiếng.", "Monday. 3 classes left this week, four hours each."],
  ["Còn 1 buổi trống trong tuần", "Free half-days left this week: 1"],
]) assert.equal(Lang.t(vi), en);
Lang.set("vi");

// Đợt 2: ước lượng phần chưa dịch (ván 9 tháng, biển trong hẻm, thoại lầy)
const all = new Set([CONTENT, HAI, TEMPLATES, HISTORY].flatMap(flat).filter((s) => isVi(s) && /\s/.test(s)));
const done = new Set(Object.keys(EN));
const left = [...all].filter((s) => !done.has(hole(s)));
console.log(`Ván nhanh đủ tiếng Anh: ${new Set(data).size} câu dữ liệu, ${code.length} câu trên nút và khung. Từ điển có ${done.size} câu.`);
console.log(`Đợt 2 còn khoảng ${left.length} câu, ${left.join("").length} chữ cái.`);
