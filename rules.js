// Luật chơi: chỉ tính toán, không đụng tới màn hình.
// s là trạng thái ván chơi, def là một vụ trong CONTENT.cases.

const SHIFT_PAY = 625000;
const CALL_POINTS = 60; // từ mức này trở lên thì người đó gọi cho bạn ở cao trào

function newGame(cases) {
  const s = { money: 1000000, shifts: 3, points: { me: 60, linh: 60, khang: 60 }, lastTrap: null, cases: {} };
  for (const def of cases) {
    s.cases[def.id] = { outcome: null, paid: 0, accepted: false, postponed: false, asked: false, checked: [], known: false, warned: false };
  }
  return s;
}

function addPoints(s, person, n) {
  s.points[person] = Math.max(0, Math.min(100, s.points[person] + n));
}

function help(s, def) {
  const c = s.cases[def.id];
  if (c.outcome) return;
  if (def.trialPay && !c.accepted) {
    c.accepted = true;
    s.money += def.trialPay;
    return;
  }
  if (s.money === 0) return;
  c.paid = Math.min(s.money, def.ask); // không đủ thì chuyển hết số đang có
  s.money -= c.paid;
  c.outcome = "helped";
  if (def.real) addPoints(s, def.person, 15);
  else s.lastTrap = def.id;
}

function refuse(s, def) {
  const c = s.cases[def.id];
  if (c.outcome) return;
  c.outcome = "refused";
  if (def.real) addPoints(s, def.person, -40);
}

function postpone(s, def) {
  const c = s.cases[def.id];
  if (c.outcome || c.postponed) return;
  c.postponed = true;
  if (def.postponeCost) addPoints(s, def.person, -def.postponeCost);
}

function check(s, def, i) {
  const c = s.cases[def.id];
  if (c.outcome || s.shifts === 0 || c.checked.includes(i)) return;
  s.shifts -= 1;
  c.checked.push(i);
  if (def.checks[i].solid) c.known = true;
}

function canWarn(s, def) {
  const c = s.cases[def.id];
  return !def.real && c.known && !c.warned && s.shifts > 0;
}

function warn(s, def) {
  if (!canWarn(s, def)) return;
  s.shifts -= 1;
  s.cases[def.id].warned = true;
  addPoints(s, def.person, 15);
}

// Cuối tuần: ca nào không dùng để xác minh thì thành ca đi làm. Vụ thật được trả lại tiền.
function endWeek(s, cases) {
  const wage = s.shifts * SHIFT_PAY;
  const repaid = cases.filter((d) => d.real).reduce((sum, d) => sum + s.cases[d.id].paid, 0);
  s.money += wage + repaid;
  s.shifts = 0;
  return { wage, repaid };
}

// Mẹ gọi nếu mẹ còn đủ thân. Không thì người thân nhất còn lại.
function whoCalls(s) {
  if (s.points.me >= CALL_POINTS) return "me";
  const best = s.points.khang > s.points.linh ? "khang" : "linh";
  return s.points[best] >= CALL_POINTS ? best : null;
}

if (typeof module !== "undefined") {
  module.exports = { newGame, help, refuse, postpone, check, canWarn, warn, endWeek, whoCalls };
}
