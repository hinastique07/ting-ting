// Chạy phần chuyện: bảng bốn ô trong khung chat, hỏi ngược kẻ gọi, chuyện riêng của mẹ và bạn bè, tấm thẻ cho gia đình, bài đo.
// Câu chữ nằm trong js/content/story.js, cách tính điểm nằm trong js/game/rules.js.

const Story = (() => {
  const { arcs, cells, backtalk, mom, card, quiz } = STORY;

  // ---------- Bảng bốn ô ----------

  // Gom những gì đã biết về một vụ, chia làm hai phe: moi được trong khung chat, và hỏi được ở nơi khác
  function cluesOf(d) {
    const c = run.game.cases[d.id], asked = c.asked ?? [];
    const old = (n) => run.recall[d.from][n];
    const inside = [
      asked.includes("why") && ["Có chuyện gì", d.why],
      asked.includes("account") && ["Người nhận tiền", d.receiver],
      asked.includes("call") && ["Nghe máy", d.call],
      c.proofAsked && ["Bằng chứng", d.proof.caption ?? d.proof],
      ...asked.filter((x) => /^cu\d/.test(x)).map((x) => ["Chuyện cũ", old(x.slice(2))[d.recall] ?? CONTENT.vagueOld]),
      asked.includes("rieng") && ["Chuyện riêng", d.secret],
    ].filter(Boolean);
    const outside = c.checked.map((key) => {
      const face = key.endsWith(" gặp mặt"), who = face ? key.slice(0, -8) : key;
      const { reply, solid } = answerOf(d, who, face) ?? { reply: (people[who] ?? places[who]).unknown };
      return [(people[who] ?? places[who])?.name ?? "Cổng trường", reply, solid];
    });
    return { inside, outside };
  }
  const row = ([name, text, solid]) => `<li class="${solid ? "solid" : ""}"><b>${name}</b><span>${text}</span></li>`;

  const quad = (d, now = run.game.cases[d.id].guess) =>
    `<div class="quad" role="group" aria-label="Đúng người không, chuyện có thật không">
      <i class="top a">Chuyện có thật</i><i class="top b">Chuyện bịa</i>
      <i class="left a">Đúng người</i>${cell("giup", d, now)}${cell("cuu", d, now)}
      <i class="left b">Sai người</i>${cell("muon", d, now)}${cell("gia", d, now)}</div>`;
  const cell = (id, d, now) => `<button data-act="guess" data-arg="${d.id}:${id}" class="c-${id}" aria-pressed="${now === id}"><b>${cells[id].name}</b><span>${cells[id].hint}</span></button>`;

  function board(d) {
    const { inside, outside } = cluesOf(d);
    return `<p class="msg note">Có đúng người không? Chuyện có thật không? Bấm một ô.</p>${quad(d)}
      <h2>Hỏi ngay trong khung chat <span>kẻ lừa bịa được hết</span></h2>
      ${inside.length ? `<ul class="clues">${inside.map(row).join("")}</ul>` : `<p class="small">Chưa hỏi gì. Qua ô Hỏi thêm.</p>`}
      <h2>Hỏi ở nơi khác <span>khó làm giả</span></h2>
      ${outside.length ? `<ul class="clues">${outside.map(row).join("")}</ul>` : `<p class="small">Chưa hỏi ai. Gọi số cũ, hoặc tới gặp tận mặt.</p>`}`;
  }

  // Nhắc lại suy nghĩ của chính người chơi, ngay trước khi tiền đi
  function beforePay(d) {
    const { guess } = run.game.cases[d.id];
    if (!guess) return "Bạn chưa trả lời hai câu: có đúng người không, chuyện có thật không?";
    return guess === "giup" ? "Bạn nghĩ người này cần giúp thật." : "Khoan. Chính bạn vừa nghĩ chuyện này có gì đó sai mà?";
  }

  // Xem lại một vụ ở cuối ván: đã đoán gì, và nơi nào hỏi một câu là ra
  function replay(d) {
    const { guess } = run.game.cases[d.id], missed = missedCheck(run.game, d);
    const place = missed && (missed.who === "portal" ? "Cổng trường" : (people[missed.who] ?? places[missed.who]).name);
    return `${guess ? `<p class="read ${guess === d.truth ? "good" : ""}">Bạn xếp vào ô "${cells[guess].name}".${guess === d.truth ? " Trúng luôn." : ` Thật ra là "${cells[d.truth].name}".`}</p>` : ""}
      ${missed ? `<div class="missed"><b>${missed.inPerson ? `Nếu bạn tới gặp ${place}` : `Nếu bạn hỏi ${place}`}</b><p>"${missed.reply}"</p></div>` : ""}`;
  }
  const readRight = () => run.seen.filter((d) => run.game.cases[d.id].guess === d.truth).length;

  // ---------- Hỏi ngược kẻ gọi ----------

  const cracks = () => Object.values(run.asked ?? {}).filter((x) => x === "good").length;
  function talkBack(step) {
    const a = backtalk.asks[step], did = run.asked?.[step];
    if (!a || did) return "";
    const list = [["good", a.good], ["bad", a.bad]].filter(([, text]) => text);
    if (step === 1) list.reverse(); // không để câu đúng nằm hoài một chỗ
    return `<div class="asks wide">${list.map(([id, text]) => button("askBack", text, `${step}:${id}`)).join("")}</div>`;
  }
  // Mặt nạ của hắn nứt thêm một đường sau mỗi câu hỏi trúng
  const LINES = ["M48 2l-7 21 12 9-8 15", "M98 40l-22 5-6 15-17 1", "M12 84l17-11 13 6 9-15"];
  function drawCracks() {
    const face = screenEl.querySelector(".face.stranger");
    face?.querySelector("svg")?.remove();
    if (cracks()) face?.insertAdjacentHTML("beforeend", `<svg class="cracks" viewBox="0 0 100 100" aria-hidden="true">${LINES.slice(0, cracks()).map((l) => `<path d="${l}"/>`).join("")}</svg>`);
  }

  // ---------- Chuyện riêng trong khung chat ----------

  const arcIn = (key) => openArcs(run.game).find((id) => arcs[id].who === key);
  function weekly() {
    const g = run.game;
    for (const id of newArcs(g, arcs)) {
      openArc(g, id, arcs);
      const lost = run.seen.filter((d) => !d.real && g.cases[d.id].paid).at(-1);
      for (const text of arcs[id].open) say(arcs[id].who, "them", text.replace("{tien}", vnd(lost ? g.cases[lost.id].paid : 0)));
    }
  }
  // Hết tuần: chuyện nào bỏ lâu quá thì khép lại, chuyện nào vừa xong thì lên tin
  function close() {
    const g = run.game;
    lateArcs(g, arcs);
    for (const id of Object.keys(arcs)) {
      const s = g.story[id];
      if (!s?.end || s.told) continue;
      s.told = true;
      run.news.push(["feed", id === "luatsu" ? "Chuyện văn phòng hoàn tiền" : `Chuyện của ${people[id].name}`, arcs[id].ends[s.end].news, "home", ""]);
    }
  }
  function panel(key) {
    const id = arcIn(key);
    if (!id) return "";
    const g = run.game, hint = arcs[id].hints?.[g.story[id].at];
    return `${hint ? `<p class="hint wide">${hint}</p>` : ""}${arcChoices(g, id, arcs).map((c, i) => button("arc", c.label ?? c.say, `${id}:${i}`, "wide", !canPick(g, c))).join("")}`;
  }
  const goal = () => {
    const id = openArcs(run.game).find((x) => run.unread.includes(arcs[x].who));
    return id && arcs[id].goal;
  };

  // ---------- Mẹ ướm hỏi ----------

  const told = () => run.game.story.me?.end === "ke";
  const momAsks = () => run.game.mode === "long" && mom.months.includes(monthOf(run.game.week)) && !told();
  // next: xong cuộc gọi thì đi đâu
  function momCall(next, label, when = "Gọi lúc 9 giờ tối") {
    const again = !!run.game.story.me;
    callScreen("me", when, `<p class="say">${again ? mom.again : mom.ask}</p>${[["ke", mom.kind], ["im", mom.busy]].map(([id, text]) => button("momSay", text, `${id}:${next}:${label}`)).join("")}`);
    clockEl.textContent = "21:00";
  }

  function endScreen() {
    const [heading, text] = mom.end[told() ? "ke" : "im"];
    show(`<section class="page"><h1 tabindex="-1">${heading}</h1><p class="lead">${text}</p><p class="lesson">${mom.lesson}</p>
      ${button("card", "Làm thẻ cho nhà mình", "", "main")}${button("file", "Xem hồ sơ hắn viết về bạn")}</section>`, "21:00");
  }

  // ---------- Tấm thẻ ----------

  let question = "";
  function cardScreen() {
    question ||= Lang.t(card.asks[0]);
    show(`<section class="page card-page"><h1 tabindex="-1">${card.title}</h1><p>${card.intro}</p>
      <canvas id="card" width="1080" height="1080" role="img" aria-label="${card.head}"></canvas>
      <label for="card-ask"><b>Câu hỏi của nhà mình</b></label><input id="card-ask" maxlength="80" autocomplete="off">
      <div class="chips">${card.asks.map((a, i) => button("cardPick", a, i, "chip")).join("")}</div>
      <p class="small">${card.warn}</p>
      ${button("cardSend", "Gửi hoặc tải thẻ", "", "main")}${button("file", "Xem hồ sơ hắn viết về bạn")}</section>`);
    const input = screenEl.querySelector("#card-ask");
    input.value = question;
    input.oninput = () => {
      question = input.value;
      drawCard();
    };
    drawCard();
  }
  // Vẽ thẻ: tường hai màu của xóm trọ, câu hỏi nằm trong bong bóng chat
  function drawCard() {
    const cv = screenEl.querySelector("#card"), x = cv.getContext("2d"), W = 1080;
    const font = (size, weight = 700) => (x.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`);
    const lines = (text, max) => text.split(/\s+/).reduce((out, w) => {
      const next = out.at(-1) ? out.at(-1) + " " + w : w;
      if (x.measureText(next).width > max && out.at(-1)) out.push(w);
      else out[out.length - 1] = next;
      return out;
    }, [""]);
    const write = (text, y, size, color, weight, max = 900) => {
      font(size, weight);
      x.fillStyle = color;
      for (const line of lines(Lang.t(text), max)) x.fillText(line, W / 2, (y += size * 1.24));
      return y;
    };
    x.textAlign = "center";
    x.fillStyle = "#dbe8df", x.fillRect(0, 0, W, W);
    x.fillStyle = "#1f6356", x.fillRect(0, 760, W, 320);
    x.fillStyle = "#f6c445", x.fillRect(0, 748, W, 12);
    const y = write(card.head, 70, 70, "#123f37", 800, 960);
    write(card.body, y + 30, 42, "#10261f", 600);
    // Câu dài thì chữ nhỏ lại cho vừa bong bóng
    let size = 66;
    while (font(size), lines(question, 800).length > 3) size -= 4;
    const n = lines(question, 800).length, high = n * size * 1.24 + 90;
    x.fillStyle = "#fff", x.beginPath(), x.roundRect(90, 370, 900, high, 48), x.fill();
    x.beginPath(), x.moveTo(180, 365 + high), x.lineTo(170, 430 + high), x.lineTo(270, 365 + high), x.fill();
    write(question, 400, size, "#b3262f", 800, 800);
    write(card.foot, 800, 46, "#fff", 700);
    write("À lố", 990, 34, "#f6c445", 800);
  }
  async function sendCard() {
    const blob = await new Promise((done) => screenEl.querySelector("#card").toBlob(done, "image/png"));
    const file = new File([blob], "a-lo.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {}); // bấm hủy thì thôi
    const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "a-lo.png" });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    toast("Đã tải thẻ về máy. Gửi cho nhà mình nha.");
  }

  // ---------- Bài đo trước và sau ----------

  const SAVE_QUIZ = "ting-ting-do";
  let test = null; // {set, picks, before}
  const score = (set, picks) => [quiz.sets[set].filter((m, i) => m.risky && picks[i] !== "lam").length, quiz.sets[set].filter((m, i) => !m.risky && picks[i] === "lam").length];
  function quizScreen() {
    const { set, picks } = test, i = picks.length, m = quiz.sets[set][i];
    show(`<section class="page quiz"><h1 tabindex="-1">${quiz.title}</h1><p class="small">Tin ${i + 1} trên ${quiz.sets[set].length}</p>
      <div class="quiz-msg"><b>${m.from}</b><p>${m.text}</p></div>
      ${Object.entries(quiz.picks).map(([id, text]) => button("quizPick", text, id)).join("")}
      ${test.before ? "" : button("title", "Thôi, về trang đầu", "", "plain")}</section>`);
  }
  function quizDone() {
    const now = score(test.set, test.picks), { before } = test;
    const all = store.get(SAVE_QUIZ) ?? [];
    all.push({ at: new Date().toISOString().slice(0, 10), before, after: now });
    store.set(SAVE_QUIZ, all.slice(-200));
    run.quiz = null;
    const sum = (key, i) => (all.reduce((n, x) => n + x[key][i], 0) / all.length).toFixed(1).replace(".0", "");
    const bar = (name, a, b, max) => `<li><span>${name}</span><span class="dots">${dots(a, max)}<i>thành</i>${dots(b, max)}</span></li>`;
    const dots = (n, max) => `<em aria-label="${n} trên ${max}">${Array.from({ length: max }, (_, i) => `<u class="${i < n ? "on" : ""}"></u>`).join("")}</em>`;
    show(`<section class="page quiz"><h1 tabindex="-1">Trước và sau khi chơi</h1>
      <ul class="rows">${bar("Tránh được tin nguy hiểm", before[0], now[0], 3)}${bar("Vẫn tin tin bình thường", before[1], now[1], 2)}</ul>
      <p>${now[1] < before[1] ? "Bạn bắt đầu nghi cả tin thật. Cẩn thận là hỏi lại một câu, không phải nghi hết mọi người." : now[0] > before[0] ? "Bạn tránh được nhiều tin nguy hiểm hơn, mà vẫn tin người thật." : "Điểm không đổi. Bài này chỉ có năm tin, nên đừng coi nó là điểm thi."}</p>
      <h2>Máy này đã có ${all.length} lượt đo</h2>
      <p>Tin nguy hiểm: trung bình ${sum("before", 0)} thành ${sum("after", 0)} trên 3. Tin bình thường: ${sum("before", 1)} thành ${sum("after", 1)} trên 2.</p>
      <p class="small">Chỉ lưu điểm trên máy này, không có tên ai.</p>
      ${button("title", "Về trang đầu", "", "main")}</section>`);
  }

  return {
    board, beforePay, replay, readRight, talkBack, drawCracks, cracks, weekly, close, panel, goal, momAsks, momCall, told,
    actions: {
      guess(arg) {
        const [id, to] = arg.split(":"), d = caseById(id);
        guess(run.game, d, to);
        Sound.play("click");
        threadApp(threadOf(d), true);
      },
      askBack(arg) {
        const [step, how] = arg.split(":");
        (run.asked ??= {})[step] = how;
        Sound.play(how === "good" ? "paper" : "thunder");
        // Câu trả lời thế chỗ những lời hắn vừa đọc, để không ai phải cuộn đi tìm
        const a = backtalk.asks[step], good = how === "good", talk = screenEl.querySelector(".talk");
        talk.querySelectorAll(":scope > .say, :scope > .crowd, .asks").forEach((el) => el.remove());
        talk.insertAdjacentHTML("afterbegin", `<p class="mine">${good ? a.good : a.bad}</p><p class="say">${good ? a.back : a.pull}</p>${good ? `<p class="crack">${a.crack} ${backtalk.count.replace("{n}", cracks())}</p>` : ""}`);
        screenEl.scrollTop = 0;
        drawCracks();
      },
      // Câu chốt: hắn hết đường trả lời
      askLast() {
        clearTimeout(callTimer);
        clearInterval(pressure);
        Sound.play("wrong");
        callScreen("", backtalk.hangNote, `<p class="say">${backtalk.hangUp}</p><div class="acts">${button("askWon", "Tắt máy luôn", "", "main")}</div>`);
        drawCracks();
        onPowerOff = () => endScene("asked");
      },
      askWon: () => endScene("asked"),
      arc(arg) {
        const [id, i] = arg.split(":"), key = arcs[id].who;
        const c = pickArc(run.game, id, i, arcs);
        if (!c) return;
        say(key, "me", c.say);
        if (c.pay) say(key, "note", `Bạn đã chuyển ${vnd(c.pay)} cho ${threadName(key)}`);
        if (c.note) say(key, "note", c.note);
        c.back.slice(0, -1).forEach((t) => say(key, "them", t));
        tellGone();
        replyIn(key, c.back.at(-1));
      },
      // Gặp ngoài hẻm thì mở lại đúng khung chat đang nói dở
      talkArc(who) {
        endTalk();
        threadApp(who);
      },
      momNight() {
        ring();
        vibrate();
        momCall("eightMonths", "Tám tháng sau", mom.quick);
      },
      momSay(arg) {
        const [how, next, label] = arg.split(":"), g = run.game;
        if (how === "ke" && !told()) addPoints(g, "me", 10);
        g.story.me = { end: how };
        callScreen("me", "Đang nói chuyện", `${(how === "ke" ? [mom.told, mom.after] : [mom.hush]).map((t) => `<p class="say">${t}</p>`).join("")}${button(next, label, "", "main")}`);
      },
      momEnd: endScreen,
      card: cardScreen,
      cardPick(i) {
        question = screenEl.querySelector("#card-ask").value = Lang.t(card.asks[i]);
        drawCard();
      },
      cardSend: sendCard,
      startQuiz() {
        test = { set: Math.random() < 0.5 ? 0 : 1, picks: [] };
        quizScreen();
      },
      quizAgain() {
        test = { set: 1 - run.quiz.set, picks: [], before: run.quiz.score };
        quizScreen();
      },
      quizPick(id) {
        test.picks.push(id);
        if (test.picks.length < quiz.sets[test.set].length) return quizScreen();
        if (test.before) return quizDone();
        const { set, picks } = test;
        actions.startQuick();
        run.quiz = { set, score: score(set, picks) };
      },
    },
  };
})();
