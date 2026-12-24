// Tự kiểm tra luật chơi. Chạy: node rules.test.js
const assert = require("node:assert");
const content = require("./content.js");
const templates = require("./cases.js");
const r = require("./rules.js");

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
      for (const text of [...d.open, d.later, d.secret, d.receiver, d.warnReply, d.paid, d.refused, ...d.news, ...d.clues, ...d.post]) assert.ok(text, name + ": thiếu chữ");
      assert.ok(typeof d.proof === "string" || (d.proof.image && d.proof.caption), name + ": thiếu bằng chứng");
      if (d.trial) assert.ok(d.trialReply && d.deposit, name);
      for (const [who, c] of Object.entries(d.checks)) assert.ok(c.reply && (who === "portal" || content.people[who] || content.places[who]), name + " " + who);
    }
  });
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
  assert.equal(r.monthDue(s), 3600000); // khoản thật đã đóng thì trừ khỏi chi phí tháng

  s.money = 1000000;
  s.points.linh = 80;
  s.points.me = 80;
  assert.equal(r.payMonth(s), false);
  assert.equal(r.borrow(s, "linh"), 2000000);
  assert.equal(r.borrow(s, "linh"), 0); // mỗi người một lần
  assert.equal(r.borrow(s, "me"), 600000);
  assert.ok(r.payMonth(s));
  assert.equal(s.money, 0);
  assert.equal(r.monthDue(s), 7200000);
  s.money = 5000000;
  assert.equal(r.ending(s), "warm"); // còn nợ 2,6 triệu nên chưa đủ 3 triệu
}

// Tự đứng quầy: lương về liền. Gọi không được thì gặp tận mặt vẫn hỏi được
{
  const s = r.newLongGame(3, templates);
  assert.ok(r.work(s, 25000));
  assert.equal(s.money, 1600000);
  assert.equal(r.endWeek(s).shifts, 2);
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
  assert.deepEqual([1, 2, 3, 4].map(() => r.endWeek(s).shifts), [3, 3, 2, 0]);
  assert.ok(r.isWaiting(s, job));
}

console.log("Luật chơi chạy đúng.");
