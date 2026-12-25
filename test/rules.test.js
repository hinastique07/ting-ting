// Tự kiểm tra luật chơi. Chạy: node test/rules.test.js
const assert = require("node:assert");
const content = require("../js/content/content.js");
const templates = require("../js/content/cases.js");
const r = require("../js/game/rules.js");
const { HISTORY, OLD_GROUP, digHistory } = require("../js/content/history.js");

function start(s, slot) {
  const d = r.buildCase(slot, templates, content);
  r.openCase(s, d);
  return d;
}

// ---------- Bản 5 phút ----------
{
  const s = r.newQuickGame();
  const [linh, di, khang] = s.plan.map((slot) => start(s, slot));
  r.help(s, linh); // giả: mất hết 1 triệu
  assert.equal(s.money, 0);
  r.help(s, di); // hết tiền thì không giúp được nữa
  assert.equal(s.cases[di.id].outcome, null);
  r.refuse(s, di);
  assert.equal(s.points.me, 20);
  assert.equal(r.whoCalls(s), "linh");
  r.help(s, khang); // nhận việc, rồi bị đòi cọc ngay trong tuần
  assert.equal(s.money, 100000);
  assert.ok(r.isWaiting(s, khang));
  r.help(s, khang);
  assert.equal(s.lastTrap, "viec");
}
{
  const s = r.newQuickGame();
  const [linh, di] = s.plan.map((slot) => start(s, slot));
  r.postpone(s, di);
  r.help(s, di);
  assert.equal(s.points.me, 70);
  r.check(s, linh, "khang");
  assert.equal(r.canWarn(s, linh), false); // hỏi Khang chưa đủ kết luận
  r.check(s, linh, "linh");
  r.warn(s, linh);
  assert.equal(s.points.linh, 75);
  assert.equal(s.slots, 0);
  assert.equal(r.check(s, linh, "me"), false);
  r.endWeek(s);
  assert.equal(s.money, 1000000); // vụ thật được trả lại
}

// ---------- Mọi lời nhờ: công bằng và đủ chữ ----------
for (const [tpl, t] of Object.entries(templates)) {
  t.variants.forEach((v, i) => {
    for (const real of [true, false]) for (const hard of [true, false]) for (const offline of [true, false]) {
      const d = r.buildCase({ id: "x", tpl, v: i, real, hard, offline, urged: true }, templates, content);
      const name = `${tpl} ${i} ${real ? "thật" : "giả"} ${hard ? "khó" : "dễ"}`;
      assert.ok(Object.values(d.checks).some((c) => c.solid), name + ": phải có cách xác minh");
      for (const text of [...d.open, d.later, d.secret, d.receiver, d.warnReply, d.paid, d.refused, ...d.news, ...d.clues, ...d.post, d.why, d.call, d.account, d.honest]) assert.ok(text, name + ": thiếu chữ");
      // Hỏi lại chuyện cũ: người thật và kẻ đọc trộm được tin cũ thì nói đúng, kẻ giả vụng thì nói sai, số lạ thì né
      assert.equal(d.recall, real || v.kind === "victim" ? "right" : !hard ? "wrong" : v.unknown ? "vague" : "right", name);
      assert.ok(typeof d.proof === "string" || (d.proof.image && d.proof.caption), name + ": thiếu bằng chứng");
      if (d.trial) assert.ok(d.trialReply && d.deposit, name);
      for (const [who, c] of Object.entries(d.checks)) assert.ok(c.reply && (who === "portal" || content.people[who] || content.places[who]), name + " " + who);
    }
  });
}

// ---------- Tin nhắn cũ ----------
{
  const secrets = /muối mè|muoi me|bánh tráng|nồi cơm cháy|cháy nồi|trễ 15|đi nhầm hẻm|điểm danh hộ|200 nghìn/i; // chuyện chỉ hai người biết thì không được để lộ trong tin cũ
  for (const [who, h] of Object.entries({ ...HISTORY, nhom: OLD_GROUP })) {
    for (const x of [...h.core, ...h.pool]) {
      assert.ok(x.at && x.day && x.chat, who);
      assert.ok(!secrets.test(x.chat + x.ask + x.right), `${who}: ${x.day} lộ chuyện riêng`);
      if (x.ask) assert.ok(x.right && x.wrong && x.right !== x.wrong, who + ": " + x.ask);
    }
    assert.ok(h.chitchat.length >= 5 && h.chitchat.every(([a, b]) => a && b), who);
  }
  const names = JSON.stringify(digHistory({}, r.makeRandom(1)).chats);
  for (const name of ["LE MINH QUAN", "TRAN DUY KHANG", "NGUYEN THI THAO", "Tam Duc", "Minh Tâm"]) assert.ok(names.includes(name), name + " phải có trong tin cũ để so");
  const seen = new Set();
  for (let seed = 1; seed <= 300; seed++) for (const trait of [0, 1]) {
    const traits = Object.fromEntries(r.PEOPLE_IDS.map((p) => [p, trait]));
    const { chats, recall } = digHistory(traits, r.makeRandom(seed));
    for (const p of r.PEOPLE_IDS) {
      assert.ok(chats[p].length >= 12 && recall[p].length >= 2, `${p} mã ${seed}`);
      assert.ok(chats[p].every((m) => m.text || (m.image && m.caption)), p);
      assert.equal(chats[p][0].from, "day");
    }
    seen.add(JSON.stringify(chats));
  }
  assert.ok(seen.size > 500); // ván nào cũng khác
  assert.deepEqual(digHistory({}, r.makeRandom(7)), digHistory({}, r.makeRandom(7)));
}

// Nói thật lý do thì đỡ mất lòng, giúp một nửa thì được một nửa, hỏi thăm mỗi tuần tính một lần
{
  const slot = { id: "a", tpl: "muon", v: 0, real: true, hard: true };
  const after = (fn) => { const s = r.newQuickGame(), d = start(s, slot); fn(s, d); return s; };
  assert.deepEqual(["honest", "plain", "cold"].map((tone) => after((s, d) => r.refuse(s, d, tone)).points.linh), [32, 20, 10]);
  const half = after((s, d) => r.help(s, d, 0.5));
  assert.equal(half.money, 250000);
  assert.equal(half.owed[0].amount, 750000);
  assert.equal(half.points.linh, 68);
  const s = r.newLongGame(1, templates), was = s.points.vy;
  assert.ok(r.greet(s, "vy"));
  assert.equal(r.greet(s, "vy"), false);
  assert.equal(s.points.vy, was + 1);
}

// ---------- Ván 9 tháng: thử 2.000 mã ván ----------
for (let seed = 1; seed <= 2000; seed++) {
  const s = r.newLongGame(seed, templates);
  assert.equal(s.plan.length, 12);
  assert.equal(s.plan.filter((p) => p.real).length, 6);
  const byWeek = {};
  for (const p of s.plan) {
    assert.ok(p.week >= 2 && p.week <= 32);
    (byWeek[p.week] ??= []).push(templates[p.tpl].variants[p.v].from);
  }
  for (const froms of Object.values(byWeek)) {
    assert.ok(froms.length <= 3);
    assert.equal(new Set(froms).size, froms.length);
  }
  // Kẻ lừa đảo học xong thì số thật và giả vẫn bằng nhau
  s.week = 5;
  r.learn(s, "muon");
  r.learn(s, "viec");
  assert.equal(s.plan.filter((p) => p.real).length, 6);
}
assert.deepEqual(r.newLongGame(417, templates), r.newLongGame(417, templates)); // cùng mã, cùng ván

// Cắt liên lạc, chi phí tháng, vay và trả nợ
{
  const s = r.newLongGame(1, templates);
  const d = start(s, { id: "t", tpl: "truong", v: 0, real: true, hard: true });
  s.points.quan = 59;
  r.refuse(s, d);
  assert.deepEqual(s.gone, ["quan"]);
  assert.equal(r.meet(s, "quan"), false);

  const paid = start(s, { id: "p", tpl: "truong", v: 1, real: true, hard: true });
  r.help(s, paid);
  assert.equal(r.monthDue(s), 3400000); // khoản thật đã đóng thì trừ khỏi chi phí tháng

  s.money = 1000000;
  s.points.linh = 80;
  s.points.me = 80;
  assert.equal(r.payMonth(s), false);
  assert.equal(r.borrow(s, "linh"), 2000000);
  assert.equal(r.borrow(s, "linh"), 0); // mỗi người một lần
  assert.equal(r.borrow(s, "me"), 400000);
  assert.ok(r.payMonth(s));
  assert.equal(s.money, 3600000); // trả xong thì mẹ gửi tiền tháng mới
  assert.equal(r.monthDue(s), 6800000);
  s.money = 5000000;
  assert.equal(r.ending(s), "warm"); // còn nợ 2,4 triệu nên chưa đủ 3 triệu
}

// Tự đứng quầy: tiền công ghi sổ, cuối tháng mới lãnh. Gọi không được thì gặp tận mặt vẫn hỏi được
{
  const s = r.newLongGame(3, templates);
  assert.ok(r.work(s, 25000));
  assert.equal(s.money, 4600000);
  assert.equal(s.wages, 135000);
  assert.deepEqual([r.endWeek(s), s.money, s.wages], [{ shifts: 2, wage: 0, repaid: [] }, 4600000, 455000]);
  assert.equal(r.advance(s, 100000), 100000); // ứng trước thì sổ bớt đi, tổng không đổi
  assert.deepEqual([s.money, s.wages], [4700000, 355000]);
  assert.equal(r.advance(s, 9e6), 355000);
  assert.equal(r.advance(s, 9e6), 0);
  s.wages = 1000;
  s.gone = ["vy"];
  assert.equal(r.advance(s, 9e6), 0); // mất chị Vy thì không ai cho ứng
  s.gone = [];
  s.worked = 8;
  assert.equal(r.work(s), false);

  const d = start(s, { id: "o", tpl: "muon", v: 0, real: false, hard: true, offline: true });
  r.check(s, d, "linh");
  assert.equal(s.cases.o.known, false);
  assert.ok(r.check(s, d, "linh", true));
  assert.ok(s.cases.o.known);
  assert.equal(r.check(s, d, "linh", true), false);
}

// Tối đa 8 ca mỗi tháng, việc giả tuần sau mới đòi cọc
{
  const s = r.newLongGame(2, templates);
  const job = start(s, { id: "j", tpl: "viec", v: 0, real: false, hard: true });
  r.help(s, job);
  assert.equal(r.isWaiting(s, job), false);
  const money = s.money;
  assert.deepEqual([1, 2, 3, 4].map(() => r.endWeek(s)).map((w) => [w.shifts, w.wage]), [[3, 0], [3, 0], [2, 0], [0, 1280000]]);
  assert.equal(s.money, money + 1280000);
  assert.ok(r.isWaiting(s, job));
}

// Ván lưu từ bản cũ thiếu ô mới thì được thêm vào, ô cũ giữ nguyên
{
  const old = r.newLongGame(9, templates);
  old.money = 123;
  delete old.keeps;
  delete old.oddDone;
  delete old.wages;
  const s = r.fillGame(JSON.parse(JSON.stringify(old)));
  assert.equal(s.money, 123);
  assert.ok(r.meet(s, "linh"));
  assert.deepEqual(s.keeps, ["linh"]);
  s.met = []; // qua tháng mới gặp lại thì không tặng thêm
  r.meet(s, "linh");
  assert.deepEqual(s.keeps, ["linh"]);
}

// Mưa và vật lạ: cùng mã ván thì giống nhau, xử lý mỗi tuần một lần
{
  let rainy = 0, odd = 0, weeks = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const s = r.newLongGame(seed, templates);
    let last = null;
    for (s.week = 1; s.week <= 36; s.week++) {
      const kind = r.oddOf(s);
      assert.equal(kind, r.oddOf(s));
      if (kind) assert.notEqual(kind, last);
      last = kind;
      weeks += 1;
      odd += kind ? 1 : 0;
      rainy += r.isRainy(s) ? 1 : 0;
      if (s.week === 1) assert.equal(r.isRainy(s), false);
      if (s.week === 35) assert.ok(r.isRainy(s));
    }
  }
  assert.ok(rainy / weeks > 0.28 && rainy / weeks < 0.4, "mưa " + rainy / weeks);
  assert.ok(odd / weeks > 0.6 && odd / weeks < 0.8, "vật lạ " + odd / weeks);

  for (const [kind, { who, money = 0, points = 0 }] of Object.entries(r.ODD_RULES)) {
    assert.ok(money <= 50000 && points <= 3);
    const at = () => {
      const s = r.newLongGame(5, templates);
      while (r.oddOf(s) !== kind) s.week += 1;
      return s;
    };
    const good = at(), bad = at(), poor = at(), before = good.points[who];
    assert.equal(r.handleOdd(good, true), 0);
    assert.equal(good.points[who], before + 5);
    assert.equal(r.handleOdd(good, true), null);
    assert.equal(r.oddNow(good), null);
    assert.equal(r.handleOdd(bad, false), money);
    assert.equal(bad.money, 4600000 - money);
    assert.equal(bad.points[who], before - points);
    poor.money = 0; // ví trống thì không bị âm tiền
    assert.equal(r.handleOdd(poor, false), 0);
    assert.equal(poor.money, 0);
    assert.ok(content.xom.odds[kind].choices.some(([k]) => k === "right") && content.xom.odds[kind].texts.length === 3 && content.xom.odds[kind].right.length === 3 && content.xom.odds[kind].wrong, kind);
  }
}

// Ca đứng quầy: kịch bản cố định theo mã ván, đủ loại rắc rối, đủ kiểu trả tiền
{
  const { drinks } = content.xom.shift;
  const seen = new Set();
  for (let seed = 1; seed <= 200; seed++) {
    const s = r.newLongGame(seed, templates);
    s.week = 1 + (seed % 36);
    const plan = r.planShift(s, drinks);
    assert.deepEqual(plan, r.planShift(s, drinks));
    seen.add(plan.trouble);
    assert.equal(plan.guests.length, 5);
    plan.guests.forEach((g, i) => assert.ok(g.order && g.who !== plan.guests[i + 1]?.who));
    const pays = plan.guests.map((g) => g.pay);
    for (const pay of ["real", "slow", "fake", "short"]) assert.ok(pays.includes(pay));
    if (plan.trouble === "dan") assert.equal(pays[0], "real");
    if (r.oddNow(s) === "qr") {
      assert.equal(plan.trouble, "dan");
      r.peelSticker(s);
      assert.equal(r.oddNow(s), null);
      assert.notEqual(r.planShift(s, drinks).trouble, "dan");
    }
  }
  assert.deepEqual([...seen].sort(), ["dan", "dong", "none", "pin"]);
  const first = r.planShift(r.newQuickGame(), drinks, true);
  assert.equal(first.trouble, "none");
  assert.deepEqual(first.guests.map((g) => g.pay), ["real", "fake"]);

  assert.equal(r.moneyIn("short", 25000), 2500);
  assert.equal(r.moneyIn("fake", 25000), 0);
  assert.equal(r.judgeCup(["phin", "sua", "da"], ["sua", "phin", "da"]), "ok");
  assert.equal(r.judgeCup(["sua", "phin", "da"], ["sua", "phin", "da"]), "best");
  assert.equal(r.judgeCup(["sua", "phin"], ["sua", "phin", "da"]), "wrong");
  assert.equal(r.tipFor("best", 80), r.RULES.bestTip);
  assert.equal(r.tipFor("best", 10), r.RULES.tip);
  assert.equal(r.shiftAdvice({}), "good");
  assert.equal(r.shiftAdvice({ wrong: 3, fake: 1 }), "fake");
  for (const m of ["good", "fake", "short", "sticker", "hasty", "hurt", "wrong", "slow"]) assert.ok(content.xom.shift.advice[m], m);

  const s = r.newLongGame(4, templates);
  assert.ok(r.work(s, 22500, 12000));
  assert.equal(s.money, 4600000 + 12000);
  assert.equal(s.wages, 160000 - 22500);
  // Ngay trước tuần cao trào chị Vy trả lương sớm
  s.week = r.RULES.climaxWeek - 1;
  s.slots = 0;
  assert.equal(r.endWeek(s).wage, 137500);
}

// Giới hạn tiêu vặt và giờ rảnh: hết cái nào thì bị chặn vì đúng cái đó, và cả hai đều được làm mới
{
  const s = r.newLongGame(5, templates), { RULES } = r;
  assert.equal(r.BILLS.reduce((sum, [, cost]) => sum + cost, 0), RULES.monthCost);
  assert.ok(RULES.allowance + RULES.maxShifts * RULES.shiftPay - RULES.monthCost > 4 * RULES.pocket); // tiêu hết tiền vặt vẫn đủ sống
  assert.deepEqual(r.budget(s), { due: 4400000, have: 4600000, spare: 200000 });
  assert.equal(r.clockOf(s), 450);
  assert.equal(r.buySmall(s, 60000, 80, "Ăn"), "");
  assert.deepEqual([r.clockOf(s), r.pocketLeft(s), r.freeLeft(s), s.money], [530, 40000, 10, 4540000]);
  assert.equal(r.buySmall(s, 5000, 15, "Ăn"), "gio");
  assert.equal(r.pass(s, 15), false);
  r.work(s); // vào việc chính thì buổi sau có giờ rảnh mới, còn tiền vặt thì chưa
  assert.deepEqual([r.freeLeft(s), r.pocketLeft(s)], [90, 40000]);
  assert.equal(r.buySmall(s, 50000, 5, "Ăn"), "vat");
  r.endWeek(s);
  assert.equal(r.pocketLeft(s), RULES.pocket);
  s.money = 10000;
  assert.equal(r.buySmall(s, 50000, 5, "Ăn"), "vi");
  // Ván lưu từ bản cũ chưa có tiền mẹ gửi thì nhận bù đúng một lần
  const { spent, ...old } = r.newLongGame(5, templates);
  const filled = r.fillGame(old);
  assert.equal(filled.money, old.money + RULES.allowance);
  assert.equal(r.fillGame(filled).money, filled.money);
}

// Tiền ai trả lại thì sổ phải ghi đúng người đó, để cuối tuần còn nói cho người chơi biết
{
  const s = r.newQuickGame(1);
  const before = s.money;
  s.owed.push({ person: "me", amount: 1000000, back: s.week });
  const { wage, repaid } = r.endWeek(s);
  assert.equal(repaid.length, 1);
  assert.equal(s.money, before + wage + 1000000);
  assert.ok(s.tx.some((t) => t.who === "me" && t.amount === 1000000));
}

// Đi học: ba buổi mỗi tuần, tính riêng với buổi trống
{
  const s = r.newLongGame(5, templates), cost = r.monthDue(s);
  assert.deepEqual([r.timeOf(s), r.stepOf(s)], ["sang", 0]);
  assert.ok(r.attend(s, true) && s.slots === 3 && s.classes === 2 && s.marks === 1);
  assert.deepEqual([r.timeOf(s), r.stepOf(s)], ["chieu", 1]);
  assert.ok(r.skipClass(s) && s.slots === 4 && s.classes === 1 && s.absent === 1);
  assert.equal(r.stepOf(s), 1); // cúp thì có thêm giờ chứ ngày không trôi
  while (r.work(s));
  r.attend(s);
  assert.ok(!r.attend(s) && !r.skipClass(s));
  assert.deepEqual([r.timeOf(s), r.stepOf(s), s.diary], ["khuya", 6, ["hoc", "lam", "lam", "lam", "lam", "hoc"]]);
  r.endWeek(s);
  assert.deepEqual([s.slots, s.classes, s.diary.length], [3, 3, 0]);
  // Cúp hai buổi thì chưa sao, buổi thứ ba là đóng tiền học lại
  r.skipClass(s), r.endMonth(s);
  assert.equal(r.monthDue(s), cost);
  s.classes = 3;
  for (let i = 0; i < 3; i++) r.skipClass(s);
  r.endMonth(s);
  assert.equal(r.monthDue(s), cost + r.RULES.retakeFee);
  s.money = 9e6, r.payMonth(s);
  assert.equal(r.monthDue(s), cost);
  // Chăm học thì có học bổng, tiền có ghi sổ
  s.marks = 4;
  const had = s.money;
  r.endMonth(s);
  assert.equal(s.money, had + r.RULES.scholarship);
  // Ván lưu từ hồi chưa có lớp học
  const { classes, diary, retake, absent, marks, ...old } = r.newLongGame(5, templates);
  assert.equal(r.fillGame(old).classes, 3);
  assert.equal(r.monthDue(r.fillGame(old)), cost);
}

// Bảng bốn ô: đúng người chưa, chuyện có thật không. Đổi ý được tới lúc trả lời xong
{
  const s = r.newQuickGame(), d = (id) => r.buildCase(s.plan.find((p) => p.id === id), templates, content);
  assert.deepEqual(["q0", "q1", "q2"].map((id) => d(id).truth), ["gia", "giup", "cuu"]);
  assert.equal(r.buildCase({ id: "x", tpl: "vien", v: 0, real: false, hard: true }, templates, content).truth, "muon");
  const q = d("q0"), c = (r.openCase(s, q), s.cases.q0);
  r.guess(s, q, "giup"), r.guess(s, q, "gia");
  assert.equal(c.guess, "gia");
  assert.equal(r.missedCheck(s, q).who, "linh"); // chưa hỏi ai: chỉ ra người hỏi một câu là biết
  r.check(s, q, "linh");
  assert.equal(r.missedCheck(s, q), null);
  r.refuse(s, q), r.guess(s, q, "giup");
  assert.equal(c.guess, "gia"); // trả lời xong thì chốt
}

// Chuyện riêng: khúc nào cũng nối được tới khúc sau, và có hồi kết
{
  const { arcs, backtalk, mom } = require("../js/content/story.js");
  for (const [id, a] of Object.entries(arcs)) {
    assert.ok(a.nodes.start && a.ends[a.late] && a.goal && a.open.length, id);
    for (const c of Object.values(a.nodes).flat()) {
      assert.ok(c.say && c.back.length && (!c.to || a.nodes[c.to]) && (!c.end || a.ends[c.end]) && (!c.pay || c.memo), id + ": " + c.say);
    }
    for (const e of Object.values(a.ends)) assert.ok(e.news, id);
  }
  assert.ok(backtalk.need <= backtalk.asks.length && mom.months.every((m) => m < 9));
  const pick = (s, id, test) => r.pickArc(s, id, r.arcChoices(s, id, arcs).findIndex(test), arcs);

  // Khang còn thân thì một mình bạn khuyên được, không còn thân thì phải nhờ Quân và mất hai buổi
  for (const [points, slots] of [[70, 1], [50, 2]]) {
    const s = r.newLongGame(3, templates);
    s.points.khang = points, s.week = arcs.khang.week;
    assert.deepEqual(r.newArcs(s, arcs), ["khang"]);
    r.openArc(s, "khang", arcs);
    assert.deepEqual(r.newArcs(s, arcs), []);
    pick(s, "khang", (c) => c.to === "hoi"), pick(s, "khang", (c) => c.to === "lo");
    const had = s.slots;
    s.slots = 0;
    assert.equal(pick(s, "khang", (c) => c.end === "cuu"), null); // hết buổi thì không khuyên được
    s.slots = had;
    assert.ok(pick(s, "khang", (c) => c.end === "cuu"));
    assert.deepEqual([s.slots, s.story.khang.end, s.gone.includes("khang")], [had - slots, "cuu", false]);
  }
  // Bỏ mặc thì Khang đi xa: tính là vắng một người, nhưng không phải giận nhau
  const s = r.newLongGame(3, templates);
  s.week = arcs.khang.week, r.openArc(s, "khang", arcs), s.week = arcs.khang.last;
  assert.deepEqual(r.lateArcs(s, arcs), []);
  s.week += 1;
  assert.deepEqual([r.lateArcs(s, arcs), s.gone, s.away], [["khang"], ["khang"], ["khang"]]);
  // Luật sư rởm chỉ tới sau khi mất tiền, và trả phí cho hắn thì hắn đem ra dọa ở cao trào
  assert.ok(!r.newArcs(s, arcs).includes("luatsu"));
  s.traps.push("muon"), s.money = 600000;
  assert.ok(r.newArcs(s, arcs).includes("luatsu"));
  r.openArc(s, "luatsu", arcs), pick(s, "luatsu", (c) => c.pay);
  assert.deepEqual([s.money, s.lastTrap, s.story.luatsu.end], [100000, "luatsu", "dinh"]);
  assert.ok(content.climax.openings.luatsu && content.file.trap.luatsu && content.file.why.luatsu);
  for (const end of ["truth", "power", "door", "asked", "lost", "skipped"]) assert.ok(content.climax.after[end] && content.file.climax[end] && content.gather.climax[end], end);
}

// Người trong hẻm có ít nhất 8 câu nói chơi
for (const [who, lines] of Object.entries(content.xom.chat)) {
  if (who !== "school") assert.ok(Object.values(lines).flat().length >= 8, who);
}

console.log("Luật chơi chạy đúng.");
