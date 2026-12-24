// Luật chơi: chỉ tính toán, không đụng tới màn hình.
// s là trạng thái ván chơi (lưu được thành chữ), d là một lời nhờ do buildCase tạo ra.

const RULES = {
  startMoney: 1000000,
  shiftPay: 625000,
  slotsPerWeek: 3,
  maxShifts: 8, // số ca làm tối đa mỗi tháng
  monthCost: 4600000,
  maxLoan: 2000000,
  trust: 60, // từ mức này: cho vay, và gọi cho bạn ở cao trào
  cutOff: 20, // dưới mức này: cắt liên lạc
  weeks: 36,
  climaxWeek: 35,
  goodMoney: 3000000,
};
const PEOPLE_IDS = ["me", "linh", "khang", "vy", "quan", "di"];

// ---------- Ngẫu nhiên theo mã ván: cùng mã thì ra cùng ván ----------

function makeRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Tạo ván ----------

function baseGame(mode, seed) {
  return {
    mode, seed, week: 1, money: RULES.startMoney, slots: RULES.slotsPerWeek, worked: 0,
    points: Object.fromEntries(PEOPLE_IDS.map((p) => [p, 60])),
    traits: Object.fromEntries(PEOPLE_IDS.map((p) => [p, 0])),
    gone: [], met: [], secretsUsed: [], tips: [], warned: [],
    owed: [], loans: [], newLoans: [], lent: [], prepaid: 0,
    traps: [], falls: 0, lastTrap: null, plan: [], cases: {}, tx: [],
  };
}

function newQuickGame() {
  const s = baseGame("quick", 0);
  const fixed = { hard: true, urged: false, offline: false, week: 1 };
  s.plan = [
    { id: "q0", tpl: "muon", v: 0, real: false, ...fixed },
    { id: "q1", tpl: "vien", v: 0, real: true, ...fixed },
    { id: "q2", tpl: "viec", v: 0, real: false, ...fixed },
  ];
  return s;
}

function newLongGame(seed, templates) {
  const random = makeRandom(seed);
  const s = baseGame("long", seed);
  for (const p of PEOPLE_IDS) {
    s.points[p] = 50 + Math.floor(random() * 21);
    s.traits[p] = random() < 0.5 ? 0 : 1;
  }

  // 12 lời nhờ chia vào 8 đợt, đợt đầu chỉ có một vụ
  const sizes = shuffle([1, 1, 1, 1, 1, 2, 2, 3], random);
  const one = sizes.indexOf(1);
  [sizes[0], sizes[one]] = [sizes[one], sizes[0]];
  const weekOf = sizes.flatMap((n, i) => Array(n).fill(2 + i * 4 + Math.floor(random() * 3)));

  // Cùng một tuần không trùng khuôn, không trùng người nhắn
  const kinds = Object.keys(templates).flatMap((k) => [k, k, k]);
  let order;
  do {
    const seen = {};
    order = shuffle(kinds, random).map((tpl) => ({ tpl, v: (seen[tpl] = (seen[tpl] ?? -1) + 1) }));
  } while (
    order.some((a, i) =>
      order.some((b, j) => i < j && weekOf[i] === weekOf[j] &&
        (a.tpl === b.tpl || templates[a.tpl].variants[a.v].from === templates[b.tpl].variants[b.v].from)))
  );

  const truth = shuffle([true, true, true, true, true, true, false, false, false, false, false, false], random);
  s.plan = order.map((o, i) => {
    const hard = i >= 3; // ba vụ đầu dùng manh mối dễ
    const real = truth[i];
    return { id: "c" + i, ...o, real, hard, week: weekOf[i], urged: random() < (real ? 0.4 : 0.6), offline: hard && random() < 0.4 };
  });
  return s;
}

// Ghép khuôn với sự thật của ván này thành một lời nhờ hoàn chỉnh
function buildCase(slot, templates, content) {
  const t = templates[slot.tpl];
  const v = t.variants[slot.v];
  const voice = content.people[v.from];
  const which = slot.real ? 0 : slot.hard ? 2 : 1;
  const odd = which === 1;

  const checks = {};
  for (const [who, c] of Object.entries(v.checks)) {
    checks[who] = { solid: !!c.solid, reply: slot.real ? c.real : (slot.hard && c.hard) || c.fake };
  }
  // Có lúc người nhắn không bắt máy, ở cả vụ thật lẫn vụ giả
  // Có lúc gọi không được. Khi đó tới gặp tận mặt (face) thì vẫn hỏi được.
  let face = null;
  if (slot.offline && checks[v.from]) {
    face = { who: v.from, ...checks[v.from] };
    checks[v.from] = { solid: false, reply: content.offline };
  }

  const isThem = slot.real || v.kind === "victim";
  return {
    id: slot.id, tpl: slot.tpl, from: v.from, person: v.person, real: slot.real, unknown: !!v.unknown,
    ask: t.ask, help: t.help, billed: !!t.billed, repayIn: v.repayIn ?? t.repayIn ?? 0,
    trial: t.trial ?? 0, trialReply: v.trialReply, deposit: v.deposit,
    postponeCost: slot.real ? t.postponeCost ?? 0 : 0,
    open: v.open, receiver: odd ? v.to.odd : v.to.ok,
    later: v.later[which] + (slot.urged ? ". " + voice.urge : ""),
    proof: v.proof[which],
    secret: isThem ? voice.secret.reply : odd ? content.easySecret : voice.secret.dodge,
    checks, face, post: v.post[slot.real ? 0 : 1], warnReply: v.warn, paid: v.paid, refused: v.refused,
    news: v.news[slot.real ? "real" : "fake"], clues: v.clues[slot.real ? "real" : "fake"],
  };
}

// Những lời nhờ tới trong tuần này (bỏ qua người đã cắt liên lạc)
function arrivals(s, templates) {
  return s.plan.filter((slot) => {
    const v = templates[slot.tpl].variants[slot.v];
    return slot.week === s.week && !s.cases[slot.id] && !s.gone.includes(v.from) && !s.gone.includes(v.person);
  });
}

function openCase(s, d) {
  s.cases[d.id] = { outcome: null, paid: 0, accepted: false, reopens: 0, postponed: false, proofAsked: false, checked: [], known: false, warned: false };
}

// Vụ này còn chờ bạn trả lời trong tuần này không?
function isWaiting(s, d) {
  const c = s.cases[d.id];
  return !!c && !c.outcome && c.reopens <= s.week;
}

// ---------- Tiền và điểm ----------

function move(s, amount, note) {
  s.money += amount;
  s.tx.unshift({ week: s.week, amount, note });
  s.tx.length = Math.min(s.tx.length, 40);
}

function addPoints(s, person, n) {
  s.points[person] = Math.max(0, Math.min(100, s.points[person] + n));
  if (s.mode === "long" && s.points[person] < RULES.cutOff && !s.gone.includes(person)) s.gone.push(person);
}

// ---------- Hành động với một lời nhờ ----------

function help(s, d) {
  const c = s.cases[d.id];
  if (c.outcome) return;
  if (d.trial && !c.accepted) {
    c.accepted = true;
    move(s, d.trial, "Tiền công buổi đầu");
    if (d.real) {
      c.outcome = "helped";
      addPoints(s, d.person, 15);
    } else {
      c.reopens = s.week + (s.mode === "long" ? 1 : 0); // ván dài: tuần sau mới đòi cọc
    }
    return;
  }
  if (s.money === 0) return;
  c.paid = Math.min(s.money, d.ask); // không đủ thì chuyển hết số đang có
  move(s, -c.paid, "Chuyển cho " + d.receiver);
  c.outcome = "helped";
  if (d.real) {
    addPoints(s, d.person, 15);
    if (d.billed) s.prepaid += c.paid;
    else s.owed.push({ week: s.week + d.repayIn + (d.from === "linh" ? s.traits.linh : 0), amount: c.paid, person: d.person });
  } else {
    s.lastTrap = d.tpl;
    s.traps.push(d.tpl);
    learn(s, d.tpl);
  }
}

function refuse(s, d) {
  const c = s.cases[d.id];
  if (c.outcome) return;
  c.outcome = "refused";
  if (d.real) addPoints(s, d.person, -40);
  else s.falls = 0;
}

function postpone(s, d) {
  const c = s.cases[d.id];
  if (c.outcome || c.postponed) return;
  c.postponed = true;
  if (d.postponeCost) addPoints(s, d.person, -d.postponeCost);
}

// Câu trả lời của một người về vụ này. inPerson: hỏi tận mặt, không qua điện thoại
const answerOf = (d, who, inPerson = false) => (inPerson && d.face?.who === who ? d.face : d.checks[who]);
const checkKey = (d, who, inPerson) => (inPerson && d.face?.who === who ? who + " gặp mặt" : who);
const hasAsked = (s, d, who, inPerson = false) => s.cases[d.id].checked.includes(checkKey(d, who, inPerson));

// Hỏi một người về vụ này, tốn một buổi. Trả về false nếu không hỏi được.
function check(s, d, who, inPerson = false) {
  const c = s.cases[d.id];
  if (s.slots === 0 || hasAsked(s, d, who, inPerson)) return false;
  s.slots -= 1;
  c.checked.push(checkKey(d, who, inPerson));
  if (answerOf(d, who, inPerson)?.solid) c.known = true;
  return true;
}

function canWarn(s, d) {
  const c = s.cases[d.id];
  return !d.real && c.known && !c.warned && s.slots > 0 && !s.gone.includes(d.person);
}

function warn(s, d) {
  if (!canWarn(s, d)) return;
  s.slots -= 1;
  s.cases[d.id].warned = true;
  addPoints(s, d.person, 15);
  if (!s.warned.includes(d.person)) s.warned.push(d.person);
  if (!s.tips.includes(d.from)) s.tips.push(d.from);
}

// Người từng được bạn báo tin sẽ nhắc trước, đúng một lần
function takeTip(s, d) {
  if (d.real || !s.tips.includes(d.from)) return false;
  s.tips = s.tips.filter((p) => p !== d.from);
  return true;
}

function meet(s, person) {
  if (s.slots === 0 || s.met.includes(person) || s.gone.includes(person)) return false;
  s.slots -= 1;
  s.met.push(person);
  return true;
}

// Người ít thân nhất mà tháng này chưa gặp
function nextToMeet(s) {
  const list = PEOPLE_IDS.filter((p) => p !== "me" && !s.met.includes(p) && !s.gone.includes(p));
  return s.slots ? list.sort((a, b) => s.points[a] - s.points[b])[0] : undefined;
}

// Kẻ lừa đảo học: sập chiêu nào thì một vụ thật cùng chiêu, chưa gửi, đổi thành giả.
// Một vụ giả thuộc chiêu khác đổi thành thật, nên tổng số thật và giả không đổi.
function learn(s, tpl) {
  const later = s.plan.filter((p) => p.week > s.week);
  const toFake = later.find((p) => p.tpl === tpl && p.real);
  const toReal = later.find((p) => p.tpl !== tpl && !p.real);
  if (toFake && toReal) {
    toFake.real = false;
    toReal.real = true;
  }
  s.falls += 1;
  if (s.falls >= 2) {
    const next = later.find((p) => !p.real);
    if (next) next.hard = false; // sập hai lần liền thì vụ giả kế tiếp dễ hơn
    s.falls = 0;
  }
}

// ---------- Hết tuần, hết tháng ----------

// Tự đứng quầy một ca: nhận lương liền, trừ những ly bị quỵt tiền
const canWork = (s) => shiftsLeft(s) > 0;
function work(s, lost = 0) {
  if (!canWork(s)) return false;
  s.slots -= 1;
  s.worked += 1;
  move(s, RULES.shiftPay - lost, lost ? "Lương một ca, trừ ly chưa trả tiền" : "Lương một ca");
  return true;
}

// Số ca sẽ đi làm nếu kết thúc tuần ngay bây giờ
const shiftsLeft = (s) => Math.min(s.slots, RULES.maxShifts - s.worked);

function endWeek(s) {
  const shifts = shiftsLeft(s);
  const wage = shifts * RULES.shiftPay;
  if (wage) move(s, wage, `Lương ${shifts} ca`);
  const isBack = (o) => s.mode === "quick" || o.week <= s.week;
  const repaid = s.owed.filter(isBack);
  for (const o of repaid) move(s, o.amount, "Được trả lại tiền");
  s.owed = s.owed.filter((o) => !isBack(o));
  s.worked += shifts;
  s.week += 1;
  s.slots = RULES.slotsPerWeek;
  return { shifts, wage, repaid };
}

// Ai cả tháng không gặp thì xa dần
function endMonth(s) {
  const drifted = PEOPLE_IDS.filter((p) => !s.gone.includes(p) && !s.met.includes(p));
  for (const p of drifted) addPoints(s, p, -8);
  s.met = [];
  s.worked = 0;
  return drifted;
}

const total = (loans) => loans.reduce((sum, l) => sum + l.amount, 0);
const monthDue = (s) => RULES.monthCost - s.prepaid + total(s.loans);
const lenders = (s) => PEOPLE_IDS.filter((p) => s.points[p] >= RULES.trust && !s.lent.includes(p) && !s.gone.includes(p));

function borrow(s, person) {
  const amount = Math.min(RULES.maxLoan, monthDue(s) - s.money);
  if (amount <= 0 || !lenders(s).includes(person)) return 0;
  move(s, amount, "Vay tiền phòng");
  s.lent.push(person);
  s.newLoans.push({ person, amount });
  return amount;
}

function payMonth(s) {
  if (s.money < monthDue(s)) return false;
  move(s, -monthDue(s), s.loans.length ? "Chi phí tháng và trả nợ" : "Chi phí tháng");
  s.prepaid = 0;
  s.loans = s.newLoans;
  s.newLoans = [];
  return true;
}

// ---------- Cao trào và kết cục ----------

// Mẹ gọi nếu mẹ còn đủ thân. Không thì người thân nhất còn lại.
function whoCalls(s) {
  const close = PEOPLE_IDS.filter((p) => s.points[p] >= RULES.trust && !s.gone.includes(p));
  if (close.includes("me")) return "me";
  return close.reduce((best, p) => (best === null || s.points[p] > s.points[best] ? p : best), null);
}

const lostPeople = (s) => s.gone.length >= 3;

function ending(s) {
  const rich = s.money - total(s.loans) >= RULES.goodMoney; // nợ tháng 9 bị trừ trước khi xét
  const together = s.gone.length <= 1;
  return rich ? (together ? "full" : "lonely") : together ? "warm" : "passed";
}

if (typeof module !== "undefined") {
  module.exports = {
    RULES, PEOPLE_IDS, makeRandom, newQuickGame, newLongGame, buildCase, arrivals, openCase, isWaiting, help, refuse, postpone,
    check, answerOf, hasAsked, canWork, work, canWarn, warn, takeTip, meet, nextToMeet, learn, shiftsLeft, endWeek, endMonth, monthDue, lenders, borrow, payMonth, whoCalls, lostPeople, ending, total,
  };
}
