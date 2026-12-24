// Tự kiểm tra luật chơi. Chạy: node rules.test.js
const assert = require("node:assert");
const { cases } = require("./content.js");
const r = require("./rules.js");
const [linh, di, khang] = cases;

// Chuyển cho Linh giả: mất hết 1 triệu, hết tiền thì không giúp ai được nữa
let s = r.newGame(cases);
r.help(s, linh);
assert.equal(s.money, 0);
assert.equal(s.lastTrap, "linh");
r.help(s, di);
assert.equal(s.cases.di.outcome, null);

// Từ chối mẹ thật: mẹ không gọi nữa, người khác gọi thay
r.refuse(s, di);
assert.equal(s.points.me, 20);
assert.equal(r.whoCalls(s), "linh");

// Khang: nhận việc được 100 nghìn, sập cả hai thì nhớ vụ sau cùng
r.help(s, khang);
assert.equal(s.money, 100000);
assert.equal(s.lastTrap, "linh");
r.help(s, khang);
assert.equal(s.money, 0);
assert.equal(s.lastTrap, "khang");

// Giúp mẹ thật: được trả lại tiền, ca không dùng thành lương
s = r.newGame(cases);
r.postpone(s, di);
r.help(s, di);
assert.equal(s.points.me, 70);
assert.deepEqual(r.endWeek(s, cases), { wage: 1875000, repaid: 1000000 });
assert.equal(s.money, 2875000);
assert.equal(r.whoCalls(s), "me");

// Xác minh và báo tin tốn ca, hết ca thì không làm được nữa
s = r.newGame(cases);
r.check(s, linh, 1);
assert.equal(r.canWarn(s, linh), false); // hỏi Khang chưa đủ để kết luận
r.check(s, linh, 0);
r.check(s, linh, 0); // bấm lại không mất thêm ca
assert.equal(s.shifts, 1);
r.warn(s, linh);
assert.equal(s.points.linh, 75);
r.check(s, khang, 0);
assert.equal(s.cases.khang.known, false);
assert.equal(s.shifts, 0);

// Cam kết công bằng: vụ nào cũng có ít nhất một cách ra sự thật
for (const def of cases) assert.ok(def.checks.some((c) => c.solid), def.id);

console.log("Luật chơi chạy đúng.");
