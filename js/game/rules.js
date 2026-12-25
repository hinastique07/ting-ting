// Luật chơi: chỉ tính toán, không đụng tới màn hình.
// s là trạng thái ván chơi (lưu được thành chữ), d là một lời nhờ do buildCase tạo ra.

const RULES = {
  startMoney: 1000000,
  shiftPay: 160000, // một ca bốn tiếng, 40 nghìn một tiếng
  allowance: 3600000, // tiền mẹ gửi đầu mỗi tháng
  pocket: 100000, // tiền tiêu vặt tối đa mỗi tuần
  freeMinutes: 90, // mỗi buổi có chừng này phút rảnh trước khi vào việc chính
  slotsPerWeek: 3,
  classesPerWeek: 3, // số buổi phải lên lớp mỗi tuần, tính riêng với buổi trống
  maxAbsent: 2, // cả tháng cúp quá số này là phải học lại
  retakeFee: 900000,
  goodMarks: 4, // không cúp buổi nào và đủ từng này điểm cộng thì có học bổng
  scholarship: 300000,
  maxShifts: 8, // số ca làm tối đa mỗi tháng
  monthCost: 4400000, // bằng tổng ba khoản trong BILLS
  maxLoan: 2000000,
  trust: 60, // từ mức này: cho vay, và gọi cho bạn ở cao trào
  cutOff: 20, // dưới mức này: cắt liên lạc
  weeks: 36,
  climaxWeek: 35,
  goodMoney: 3000000,
  tip: 1000, // khách cho thêm khi ly đúng món
  bestTip: 3000, // ly đúng thứ tự và đưa sớm
};
// Tháng nào cũng phải trả ba khoản này
const BILLS = [["Tiền phòng", 1500000], ["Ăn uống", 2200000], ["Điện nước, đi lại", 700000]];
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

// Xúc xắc của riêng một tuần. salt khác nhau thì ra dãy số khác nhau, và không đụng tới các lời nhờ.
const dice = (s, salt) => makeRandom(s.seed * 1000 + s.week * 10 + salt);

// ---------- Tạo ván ----------

function baseGame(mode, seed) {
  return {
    mode, seed, week: 1, money: RULES.startMoney, slots: RULES.slotsPerWeek, worked: 0,
    points: Object.fromEntries(PEOPLE_IDS.map((p) => [p, 60])),
    traits: Object.fromEntries(PEOPLE_IDS.map((p) => [p, 0])),
    gone: [], met: [], secretsUsed: [], tips: [], warned: [],
    owed: [], loans: [], newLoans: [], lent: [], prepaid: 0,
    wages: 0, // tiền công chị Vy đã ghi sổ, tới cuối tháng mới lãnh
    traps: [], falls: 0, lastTrap: null, plan: [], cases: {}, tx: [],
    keeps: [], oddDone: 0, // người đã tặng kỷ vật, và tuần gần nhất đã xử lý vật lạ
    greeted: {}, // tuần gần nhất bạn nhắn hỏi thăm từng người
    classes: RULES.classesPerWeek, // tuần này còn mấy buổi học chưa đi
    absent: 0, marks: 0, retake: 0, // tháng này đã cúp mấy buổi, được mấy điểm cộng, tiền học lại phải đóng
    story: {}, away: [], // các chuyện riêng đang tới đâu (xem js/content/story.js), và ai đã đi xa
    spent: 0, minutes: 0, // tuần này đã tiêu vặt bao nhiêu, buổi này đã rong chơi mấy phút
    diary: [], // tuần này đã làm gì, theo thứ tự: hoc, lam, hoi, bao, gap
  };
}

// Ván lưu từ bản cũ thiếu vài ô: ô nào thiếu thì lấy giá trị ban đầu
function fillGame(saved) {
  const s = { ...baseGame(saved.mode, saved.seed), ...saved };
  // Ván lưu từ hồi mẹ chưa gửi tiền mỗi tháng thì nhận bù tháng đang chơi
  if (s.mode === "long" && saved.spent === undefined) s.money += RULES.allowance;
  return s;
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
  move(s, RULES.allowance, "Mẹ gửi tiền tháng này");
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
  // Hai câu hỏi ra bốn ô: đúng người chưa, chuyện có thật không. Kẻ giả danh cũng có khi mượn một chuyện có thật.
  const truth = slot.real ? "giup" : isThem ? "cuu" : slot.hard && Object.values(v.checks).some((c) => c.hard) ? "muon" : "gia";
  const call = v.call?.[which] ?? (isThem ? voice.call[slot.offline ? 1 : 0] : odd ? content.easyCall : voice.call[2]);
  return {
    id: slot.id, tpl: slot.tpl, from: v.from, person: v.person, real: slot.real, truth, kind: v.kind, unknown: !!v.unknown,
    ask: t.ask, help: t.help, billed: !!t.billed, repayIn: v.repayIn ?? t.repayIn ?? 0,
    trial: t.trial ?? 0, trialReply: v.trialReply, deposit: v.deposit,
    postponeCost: slot.real ? t.postponeCost ?? 0 : 0,
    open: v.open, receiver: odd ? v.to.odd : v.to.ok,
    later: v.later[which] + (slot.urged ? ". " + voice.urge : ""),
    proof: v.proof[which],
    secret: isThem ? voice.secret.reply : odd ? content.easySecret : voice.secret.dodge,
    why: v.why[which], call,
    account: odd && !isThem ? content.easyAcc : (odd && v.oddNote) || v.note,
    // Hỏi lại chuyện có trong tin cũ: kẻ chiếm được tài khoản thì đọc tin cũ mà trả lời, kẻ nhắn từ số lạ thì chịu
    recall: isThem ? "right" : odd ? "wrong" : v.unknown ? "vague" : "right",
    honest: isThem ? voice.honest : v.refused,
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

function move(s, amount, note, who) {
  s.money += amount;
  s.tx.unshift({ week: s.week, amount, note, who });
  s.tx.length = Math.min(s.tx.length, 40);
}

function addPoints(s, person, n) {
  s.points[person] = Math.max(0, Math.min(100, s.points[person] + n));
  if (s.mode === "long" && s.points[person] < RULES.cutOff && !s.gone.includes(person)) s.gone.push(person);
}

// ---------- Hành động với một lời nhờ ----------

// share: giúp mấy phần. Giúp một nửa thì mất một nửa rủi ro, và cũng chỉ được một nửa tình cảm
function help(s, d, share = 1) {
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
  c.paid = Math.min(s.money, d.ask * share); // không đủ thì chuyển hết số đang có
  move(s, -c.paid, "Chuyển cho " + d.receiver);
  c.outcome = "helped";
  if (d.real) {
    addPoints(s, d.person, Math.round(15 * share));
    if (d.billed) s.prepaid += c.paid;
    else s.owed.push({ week: s.week + d.repayIn + (d.from === "linh" ? s.traits.linh : 0), amount: c.paid, person: d.person });
  } else {
    s.lastTrap = d.tpl;
    s.traps.push(d.tpl);
    learn(s, d.tpl);
  }
}

// Cùng là từ chối, nhưng nói thật lý do thì người ta đỡ buồn hơn, còn nói cụt ngủn thì đau hơn
const REFUSALS = { plain: 40, honest: 28, cold: 50 };
function refuse(s, d, tone = "plain") {
  const c = s.cases[d.id];
  if (c.outcome) return;
  c.outcome = "refused";
  if (d.real) addPoints(s, d.person, -REFUSALS[tone]);
  else s.falls = 0;
}

// Bạn nghĩ vụ này rơi vào ô nào. Đổi ý bao nhiêu lần cũng được, tới khi trả lời xong thì chốt
function guess(s, d, cell) {
  const c = s.cases[d.id];
  if (!c.outcome) c.guess = c.guess === cell ? null : cell;
}
// Nơi hỏi là biết chắc mà bạn chưa hỏi. Dùng để chỉ lại ở cuối ván
function missedCheck(s, d) {
  const { checked, known } = s.cases[d.id];
  if (known) return null;
  if (d.face?.solid) return { who: d.face.who, reply: d.face.reply, inPerson: true };
  const who = Object.keys(d.checks).find((w) => d.checks[w].solid && !checked.includes(w));
  return who ? { who, reply: d.checks[who].reply, inPerson: false } : null;
}

function postpone(s, d) {
  const c = s.cases[d.id];
  if (c.outcome || c.postponed) return;
  c.postponed = true;
  if (d.postponeCost) addPoints(s, d.person, -d.postponeCost);
}

// ---------- Lịch trong tuần ----------

// Mỗi tuần có sáu buổi, thứ hai tới thứ bảy: ba buổi học, ba buổi trống
const stepOf = (s) => Math.max(0, Math.min(6, RULES.slotsPerWeek + RULES.classesPerWeek - s.slots - s.classes));
const timeOf = (s) => (s.slots + s.classes === 0 ? "khuya" : ["sang", "chieu", "toi"][stepOf(s) % 3]);
// Mấy giờ rồi, tính bằng phút từ nửa đêm. Vào buổi lúc mấy giờ, cộng thêm số phút đã rong chơi
const STARTS = { sang: 450, chieu: 810, toi: 1110, khuya: 1320 };
const clockOf = (s) => STARTS[timeOf(s)] + s.minutes;
// Đi chơi, đi ăn thì tốn phút rảnh. Hết phút rảnh thì phải vào việc chính của buổi đó
const freeLeft = (s) => RULES.freeMinutes - s.minutes;
function pass(s, minutes) {
  if (minutes > freeLeft(s)) return false;
  s.minutes += minutes;
  return true;
}
// Mua đồ lặt vặt. Trả về "" nếu mua được, không thì nói vướng cái gì: phút rảnh, tiền tiêu vặt, hay ví
const pocketLeft = (s) => RULES.pocket - s.spent;
function buySmall(s, price, minutes, note) {
  if (minutes > freeLeft(s)) return "gio";
  if (price > pocketLeft(s)) return "vat";
  if (price > s.money) return "vi";
  s.spent += price;
  move(s, -price, note);
  pass(s, minutes);
  return "";
}
// Tháng này cần bao nhiêu, đã có bao nhiêu (tính cả tiền công đang ghi sổ), còn dư bao nhiêu. Dư âm là đang thiếu
function budget(s) {
  const due = monthDue(s), have = s.money + s.wages;
  return { due, have, spare: have - due };
}

// Dùng một buổi trống
function spend(s, what) {
  s.minutes = 0;
  s.slots -= 1;
  s.diary.push(what);
}

// Đi học một buổi. right: trả lời đúng câu thầy hỏi thì được điểm cộng
function attend(s, right = false) {
  if (!s.classes) return false;
  s.classes -= 1;
  s.minutes = 0;
  s.diary.push("hoc");
  if (right) s.marks += 1;
  return true;
}
// Cúp học: buổi học đó thành buổi trống, đổi lại một lần vắng
function skipClass(s) {
  if (!s.classes) return false;
  s.classes -= 1;
  s.slots += 1;
  s.absent += 1;
  return true;
}

// Câu trả lời của một người về vụ này. inPerson: hỏi tận mặt, không qua điện thoại
const answerOf = (d, who, inPerson = false) => (inPerson && d.face?.who === who ? d.face : d.checks[who]);
const checkKey = (d, who, inPerson) => (inPerson && d.face?.who === who ? who + " gặp mặt" : who);
const hasAsked = (s, d, who, inPerson = false) => s.cases[d.id].checked.includes(checkKey(d, who, inPerson));

// Hỏi một người về vụ này, tốn một buổi. Trả về false nếu không hỏi được.
function check(s, d, who, inPerson = false) {
  const c = s.cases[d.id];
  if (s.slots === 0 || hasAsked(s, d, who, inPerson)) return false;
  spend(s, "hoi");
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
  spend(s, "bao");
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
  spend(s, "gap");
  s.met.push(person);
  if (!s.keeps.includes(person)) s.keeps.push(person); // lần đầu gặp thì được tặng kỷ vật
  return true;
}

// Nhắn hỏi thăm: mỗi người mỗi tuần chỉ tính một lần, nên không thay được việc gặp nhau
function greet(s, person, n = 1) {
  if (s.greeted[person] === s.week || s.gone.includes(person)) return false;
  s.greeted[person] = s.week;
  addPoints(s, person, n);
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

// ---------- Mưa và vật lạ trong xóm ----------

// Khoảng một phần ba số tuần có mưa. Tuần đầu luôn nắng, tuần cao trào luôn mưa.
function isRainy(s) {
  if (s.week === 1) return false;
  return (s.mode === "long" && s.week === RULES.climaxWeek) || dice(s, 0)() < 1 / 3;
}

// Vật lạ: ai vui khi bạn xử lý đúng, và cái giá nhỏ khi xử lý sai (tiền hoặc điểm thân)
const ODD_RULES = {
  qr: { who: "vy", money: 20000 },
  toroi: { who: "linh", points: 3 },
  goihang: { who: "khang", money: 49500 },
  thongbao: { who: "quan", money: 50000 },
  quatang: { who: "di", points: 3 },
};

// Vật lạ của tuần này, hoặc null. Năm loại xoay vòng nên hai tuần liền không trùng nhau.
function oddOf(s) {
  if (s.mode === "quick") return "quatang";
  if (dice(s, 1)() > 0.7) return null; // khoảng ba phần mười số tuần thì xóm yên
  const order = shuffle(Object.keys(ODD_RULES), makeRandom(s.seed + 77));
  return order[s.week % order.length];
}
const oddNow = (s) => (s.oddDone === s.week ? null : oddOf(s));

// Trả về số tiền mất (0 nếu không mất), hoặc null nếu tuần này không còn gì để xử lý
function handleOdd(s, right) {
  const kind = oddNow(s);
  if (!kind) return null;
  const { who, money = 0, points = 0 } = ODD_RULES[kind];
  s.oddDone = s.week;
  if (!s.gone.includes(who)) addPoints(s, who, right ? 5 : -points);
  const lost = right ? 0 : Math.min(s.money, money);
  if (lost) move(s, -lost, "Mất vì tin vật lạ trong xóm");
  return lost;
}

// Gỡ mã bị dán đè ngay trong ca. Nếu đó là vật lạ của tuần này thì tính luôn là đã xử lý.
function peelSticker(s) {
  if (oddNow(s) === "qr") handleOdd(s, true);
  else if (!s.gone.includes("vy")) addPoints(s, "vy", 2);
}

// ---------- Ca đứng quầy ----------

// Lên kịch bản một ca: chuyện rắc rối trong ngày và từng người khách.
// pay: real (tiền tới sớm), slow (mạng chậm), fake (hình giả), short (chuyển thiếu), cash (tiền mặt)
function planShift(s, drinks, first = false) {
  const random = dice(s, 3 + s.slots); // mỗi ca trong tuần còn một số buổi khác nhau
  const guests = shuffle(["khach", "khach2", "khach3", "khach4"], random);
  let trouble = "none";
  let pays = ["real", "fake"];
  let menu = drinks;
  if (!first) {
    // Mã của quán đang bị dán đè ngoài kia thì vào ca cũng gặp. Đã gỡ rồi thì tuần này không bị nữa.
    const troubles = ["none", "pin", "dong", ...(oddOf(s) === "qr" ? [] : ["dan"])];
    trouble = oddNow(s) === "qr" ? "dan" : troubles[Math.floor(random() * troubles.length)];
    pays = shuffle(["slow", "fake", "short", random() < 0.5 ? "cash" : "real"], random);
    pays.splice(trouble === "dan" ? 0 : Math.floor(random() * 5), 0, "real"); // mã dán đè: khách đầu trả thật để thấy tiền đi lạc
    menu = shuffle(drinks, random);
  }
  return {
    trouble, first,
    guests: pays.map((pay, i) => {
      const drink = menu[i % menu.length];
      return {
        who: guests[i % guests.length], pay, drink,
        order: drink.say[first ? 0 : Math.floor(random() * drink.say.length)],
        delay: (pay === "slow" ? 9 : 2) + random() * 2.5, // bao nhiêu giây thì tiền tới
        bait: random() < 0.5 ? "old" : "amount", // dòng dễ nhầm trong danh sách giao dịch khi khách đưa hình giả
        cash: random() < 0.5, // bị hỏi lại thì trả tiền mặt, hay bỏ đi
      };
    }),
  };
}

// Số tiền thật sự tới tài khoản của quán
const moneyIn = (pay, price) => ({ real: price, slow: price, cash: price, short: price / 10, fake: 0 })[pay];

// So ly đã pha với công thức: "wrong" thiếu hoặc thừa, "ok" đủ món, "best" đúng cả thứ tự
function judgeCup(cup, need) {
  if (cup.length !== need.length || !need.every((id) => cup.includes(id))) return "wrong";
  return cup.every((id, i) => id === need[i]) ? "best" : "ok";
}
// patience chạy từ 100 xuống 0
const tipFor = (cup, patience) => (cup === "best" && patience > 40 ? RULES.bestTip : RULES.tip);

// Chị Vy chỉ nhắc một điều, điều nào đáng tiền nhất thì nhắc trước
const shiftAdvice = (mistakes) => ["fake", "short", "sticker", "hasty", "hurt", "wrong", "slow"].find((m) => mistakes[m]) ?? "good";

// ---------- Hết tuần, hết tháng ----------

// Tự đứng quầy một ca: mất một buổi. Tiền tip cầm liền, tiền công thì ghi sổ, trừ những ly bị quỵt
const canWork = (s) => shiftsLeft(s) > 0;
function work(s, lost = 0, tips = 0) {
  if (!canWork(s)) return false;
  spend(s, "lam");
  s.worked += 1;
  s.wages += RULES.shiftPay - lost;
  if (tips) move(s, tips, "Tiền tip của khách");
  return true;
}

// Số ca sẽ đi làm nếu kết thúc tuần ngay bây giờ
const shiftsLeft = (s) => Math.min(s.slots, RULES.maxShifts - s.worked);

// Lãnh hết số tiền công đang ghi sổ
function payWages(s) {
  const wage = s.wages;
  s.wages = 0;
  if (wage) move(s, wage, "Lương chị Vy trả");
  return wage;
}

// Xin ứng lương trước ngày trả. Ví đang cạn thì đây là chỗ kẻ lừa còn móc thêm được.
const canAdvance = (s, need) => (s.gone.includes("vy") ? 0 : Math.max(0, Math.min(need, s.wages)));
function advance(s, need) {
  const amount = canAdvance(s, need);
  s.wages -= amount;
  if (amount) move(s, amount, "Ứng lương trước");
  return amount;
}

// Qua tuần. Buổi nào còn dư thì đi làm, buổi học chưa đi thì đi cho đủ. wage là lương vừa lãnh, tuần không có lương thì bằng 0.
function endWeek(s) {
  const shifts = shiftsLeft(s);
  s.wages += shifts * RULES.shiftPay;
  const isBack = (o) => s.mode === "quick" || o.week <= s.week;
  const repaid = s.owed.filter(isBack);
  for (const o of repaid) move(s, o.amount, "Được trả lại tiền", o.person);
  s.owed = s.owed.filter((o) => !isBack(o));
  s.worked += shifts;
  s.week += 1;
  s.slots = RULES.slotsPerWeek;
  s.classes = RULES.classesPerWeek;
  s.diary = [];
  s.spent = s.minutes = 0;
  // Lãnh lúc hết tháng. Ngay trước cao trào chị Vy trả sớm: kẻ lừa rất thích ngày người ta có lương.
  const payday = s.mode === "quick" || (s.week - 1) % 4 === 0 || s.week === RULES.climaxWeek;
  return { shifts, wage: payday ? payWages(s) : 0, repaid };
}

// Ai cả tháng không gặp thì xa dần. Cúp học nhiều thì đóng tiền học lại, chăm thì có học bổng.
function endMonth(s) {
  const drifted = PEOPLE_IDS.filter((p) => !s.gone.includes(p) && !s.met.includes(p));
  for (const p of drifted) addPoints(s, p, -8);
  s.met = [];
  s.worked = 0;
  s.retake = s.absent > RULES.maxAbsent ? RULES.retakeFee : 0;
  if (!s.absent && s.marks >= RULES.goodMarks) move(s, RULES.scholarship, "Học bổng chuyên cần");
  s.absent = s.marks = 0;
  return drifted;
}

const total = (loans) => loans.reduce((sum, l) => sum + l.amount, 0);
const monthDue = (s) => RULES.monthCost + s.retake - s.prepaid + total(s.loans);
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
  s.prepaid = s.retake = 0;
  s.loans = s.newLoans;
  s.newLoans = [];
  if (s.week <= RULES.weeks) move(s, RULES.allowance, "Mẹ gửi tiền tháng này");
  return true;
}

// ---------- Chuyện riêng của từng người ----------

// Tuần này có chuyện nào bắt đầu không. Luật sư rởm tới sau khi bạn vừa mất tiền
function newArcs(s, arcs) {
  if (s.mode !== "long" || s.week >= RULES.climaxWeek) return [];
  return Object.keys(arcs).filter((id) => {
    const { who, week } = arcs[id];
    if (s.story[id] || s.gone.includes(who)) return false;
    return week ? s.week === week : s.traps.length > 0;
  });
}
function openArc(s, id, arcs) {
  s.story[id] = { at: "start", end: null, last: arcs[id].week ? arcs[id].last : s.week + arcs[id].last };
}
const openArcs = (s) => Object.keys(s.story).filter((id) => s.story[id].at && !s.story[id].end);

// Những câu nói được lúc này. Đủ thân thì Khang nghe một mình bạn, chưa đủ thân thì phải nhờ thêm người
function arcChoices(s, id, arcs) {
  const { who, nodes } = arcs[id];
  const close = (s.points[who] ?? 0) >= RULES.trust;
  return nodes[s.story[id].at].filter(({ when }) => !when || (when === "close") === close);
}
const canPick = (s, { slots = 0, pay = 0 }) => s.slots >= slots && s.money >= pay;

function pickArc(s, id, i, arcs) {
  const c = arcChoices(s, id, arcs)[i], { who } = arcs[id];
  if (!c || s.story[id].end || !canPick(s, c)) return null;
  for (let n = 0; n < (c.slots ?? 0); n++) spend(s, "gap");
  if (c.pay) move(s, -c.pay, c.memo);
  if (c.pts && s.points[who] !== undefined) addPoints(s, who, c.pts);
  if (c.to) s.story[id].at = c.to;
  if (c.end) endArc(s, id, c.end, arcs);
  return c;
}
function endArc(s, id, end, arcs) {
  const { who, ends } = arcs[id], { pts = 0, away, trap } = ends[end];
  s.story[id].end = end;
  if (pts) addPoints(s, who, pts);
  if (trap) {
    s.traps.push(id);
    s.lastTrap = id;
  }
  if (away && !s.gone.includes(who)) {
    s.away.push(who);
    s.gone.push(who); // đi xa thì cũng như mất liên lạc: không giúp, không gõ cửa được
  }
}
// Để quá lâu không nói gì thì chuyện tự kết thúc. Trả về những chuyện vừa khép lại
function lateArcs(s, arcs) {
  const late = openArcs(s).filter((id) => s.week > s.story[id].last);
  for (const id of late) endArc(s, id, arcs[id].late, arcs);
  return late;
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
    RULES, BILLS, clockOf, freeLeft, pass, pocketLeft, buySmall, budget, PEOPLE_IDS, ODD_RULES, makeRandom, shuffle, newQuickGame, newLongGame, fillGame, buildCase, arrivals, openCase, isWaiting, help, refuse, guess, missedCheck, newArcs, openArc, openArcs, arcChoices, canPick, pickArc, endArc, lateArcs, REFUSALS, greet, postpone,
    stepOf, timeOf, attend, skipClass, check, answerOf, hasAsked, canWork, work, canWarn, warn, takeTip, meet, nextToMeet, learn, isRainy, oddOf, oddNow, handleOdd, peelSticker, planShift, moneyIn, judgeCup, tipFor, shiftAdvice,
    shiftsLeft, payWages, canAdvance, advance, endWeek, endMonth, monthDue, lenders, borrow, payMonth, whoCalls, lostPeople, ending, total,
  };
}
