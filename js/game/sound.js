// Âm thanh của cả game. Không có file nhạc nào: mọi tiếng đều do máy tự tạo ra bằng WebAudio.
// Cách dùng: Sound.play("ting"), Sound.speak("linh", "Ê, ngồi đi"), Sound.scene({ time: "toi", rain: true }), Sound.refresh().
//
// Tiếng chạy qua các "ống" (bus) giống nước chảy ra vòi:
//   hiệu ứng ──┐
//   nền xóm  ──┤
//   giọng nói ─┼─> chặn tiếng quá to ─> loa
//   nhạc     ──┘
// Mỗi ống có một vòi riêng, thanh kéo trong Cài đặt vặn đúng cái vòi đó.

const Sound = (() => {
  const FADE = 1.5; // giây, để tiếng nền và nhạc đổi êm khi đổi cảnh
  const AHEAD = 1; // xếp nốt trước chừng này giây, máy có khựng một chút thì nhạc vẫn không vấp

  let ctx = null; // bàn trộn tiếng của trình duyệt, chỉ mở được sau cú chạm đầu tiên
  let bus; // các ống tiếng
  let noise, drops, drift; // ba đoạn tiếng có sẵn để dùng đi dùng lại
  let bauWave; // hình sóng của đàn bầu
  let strings; // dây đàn tranh đã làm rồi, theo cao độ
  let layers; // các lớp tiếng nền
  let random; // may rủi của nhạc, có mã sẵn nên bài nào cũng đã được nghe thử
  let piece = null; // bản nhạc đang chơi: { name, out, at, bars }
  const scene = { time: "chieu", rain: false, place: "title", mood: "binh" };

  const between = (a, b) => a + Math.random() * (b - a);
  const hzOf = (midi) => 440 * 2 ** ((midi - 69) / 12); // số phím đàn -> tần số

  function setting(key) {
    // Lúc game.js chưa chạy tới thì settings chưa có: coi như đang bật.
    try { return settings[key] !== false; } catch { return true; }
  }

  // Thanh kéo chạy từ 0 tới 1. Tai người nghe theo cấp số nhân, nên bình phương lên thì kéo tới đâu nghe đổi đều tới đó.
  function volume(key) {
    try { return Math.min(1, Math.max(0, settings[key] ?? 1)) ** 2; } catch { return 1; }
  }

  // ---------- Đồ nghề ----------

  // Nối dây lần lượt: a -> b -> c.
  const chain = (...nodes) => nodes.reduce((a, b) => a.connect(b));
  const filter = (type, hz, q = 0.7) => new BiquadFilterNode(ctx, { type, frequency: hz, Q: q });

  // Hẹn giờ chạy và tắt. Tắt xong thì gỡ dây ngay, chơi lâu máy vẫn nhẹ.
  function live(source, at, end, nodes, skip = 0) {
    source.start(at, skip);
    source.stop(end);
    source.onended = () => nodes.forEach((n) => n.disconnect());
  }

  // Một tiếng đơn: to lên trong attack giây, giữ hold giây, rồi nhỏ dần cho tới hết decay giây.
  function voice(out, source, filters, { at, vol, attack = 0.002, hold = 0, decay, pan = 0, skip }) {
    const level = new GainNode(ctx, { gain: 0 });
    const side = new StereoPannerNode(ctx, { pan });
    const end = at + attack + hold + decay;
    level.gain.setValueAtTime(0, at);
    level.gain.linearRampToValueAtTime(vol, at + attack);
    level.gain.setValueAtTime(vol, at + attack + hold);
    level.gain.exponentialRampToValueAtTime(vol / 1000, end);
    chain(source, ...filters, level, side, out);
    live(source, at, end, [source, ...filters, level, side], skip);
    return end;
  }

  // Tiếng có cao độ, trượt từ hz tới to.
  function tone(out, { hz, to = hz, type = "sine", filters = [], ...how }) {
    const source = new OscillatorNode(ctx, { type, frequency: hz });
    const end = voice(out, source, filters, how);
    source.frequency.setValueAtTime(hz, how.at);
    source.frequency.exponentialRampToValueAtTime(to, how.at + (end - how.at) * 0.6);
  }

  // Tiếng xè: gió, nước, giấy, đế dép... khác nhau ở chỗ lọc lấy khúc nào.
  function hiss(out, { hz, to = hz, q = 0.7, type = "bandpass", ...how }) {
    const source = new AudioBufferSourceNode(ctx, { buffer: noise, loop: true });
    const sieve = filter(type, hz, q);
    const end = voice(out, source, [sieve], { ...how, skip: between(0, 2) }); // mỗi lần lấy một khúc khác
    sieve.frequency.setValueAtTime(hz, how.at);
    sieve.frequency.exponentialRampToValueAtTime(to, end);
  }

  // Tự viết một đoạn tiếng: fill(d, rate) ghi từng con số vào mảng d.
  function makeBuffer(seconds, fill, rate = ctx.sampleRate, channels = 1) {
    const buffer = new AudioBuffer({ length: Math.ceil(seconds * rate), sampleRate: rate, numberOfChannels: channels });
    for (let c = 0; c < channels; c++) fill(buffer.getChannelData(c), rate);
    return buffer;
  }

  function fillNoise(d) {
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  // Giọt mưa: im lặng, lâu lâu có một cú gõ mạnh nhẹ khác nhau.
  function fillDrops(d, rate) {
    for (let n = (d.length / rate) * 70; n > 0; n--) d[Math.floor(Math.random() * d.length)] = Math.random() ** 3 * (Math.random() < 0.5 ? -1 : 1);
  }

  // Đường cong lên xuống ngẫu nhiên thật chậm, đầu khớp với đuôi để lặp không bị giật.
  function fillDrift(d, rate) {
    const gap = rate / 4;
    const points = Array.from({ length: d.length / gap }, () => Math.random() * 2 - 1);
    for (let i = 0; i < d.length; i++) {
      const p = Math.floor(i / gap);
      const mix = (1 - Math.cos(Math.PI * (i / gap - p))) / 2;
      d[i] = points[p] * (1 - mix) + points[(p + 1) % points.length] * mix;
    }
  }

  // Tiếng vọng của con hẻm: tiếng xè tắt dần, càng về sau càng đục.
  function fillEcho(d, rate) {
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / rate;
      last += (Math.random() * 2 - 1 - last) * (0.75 - 0.35 * t);
      d[i] = last * 10 ** (-1.7 * t);
    }
  }

  function buildBuses() {
    const gain = (value, ...to) => {
      const node = new GainNode(ctx, { gain: value });
      to.forEach((t) => node.connect(t));
      return node;
    };
    const guard = new DynamicsCompressorNode(ctx, { threshold: -9, knee: 6, ratio: 16, attack: 0.002, release: 0.2 });
    // Bộ chặn tự nâng tiếng lên sau khi chặn, nên hạ lại một chút cho khỏi vỡ tiếng.
    const master = gain(0.6, ctx.destination);
    guard.connect(master);
    const echo = new ConvolverNode(ctx, { buffer: makeBuffer(1.8, fillEcho, ctx.sampleRate, 2) });
    echo.connect(guard);

    const effects = gain(1, guard);
    const ambience = gain(0.4, guard); // thấp hơn nhạc, nghe hàng giờ không mệt
    const outside = filter("lowpass", 16000); // ở trong phòng thì tiếng ngoài hẻm bị vách chặn, nghe đục đi
    outside.connect(ambience);
    const music = gain(0.8, guard, gain(0.35, echo));
    // Băng cát xét cũ: bớt sáng, và cao độ chao nhẹ vì đoạn trễ dài ngắn thất thường.
    const tape = filter("lowpass", 4200);
    const slack = new DelayNode(ctx, { delayTime: 0.02 });
    chain(tape, slack, music);
    wander(slack.delayTime, 0.0012, 0.3);

    const voices = gain(1, guard, gain(0.12, echo));

    bus = { master, voices, ambience, effects, bell: gain(1, effects, gain(0.3, echo)), inside: ambience, outside, music, tape };
  }

  // ---------- Hiệu ứng ----------

  // Chuông: nhiều tiếng trong vang cùng lúc, tiếng càng cao tắt càng nhanh. shine là độ sáng.
  function bell(at, hz, vol, ring, shine) {
    const parts = [[0.5, 0.14, 0.8], [1, 1, 1], [1.003, 0.4, 0.9], [2, 0.34 * shine, 0.55], [2.76, 0.2 * shine, 0.32], [5.4, 0.1 * shine, 0.08]];
    for (const [times, loud, long] of parts) tone(bus.bell, { at, hz: hz * times, vol: vol * loud, decay: ring * long });
  }

  // Đồ kim loại bị gõ: các tiếng trong không ăn khớp nhau nên nghe ra thiếc, ra sắt chứ không ra nhạc.
  function clang(at, hz, vol, decay) {
    for (const times of [1, 1.51, 2.32, 3.87]) tone(bus.bell, { at, hz: hz * times * between(0.99, 1.01), vol: vol / times, decay: decay / Math.sqrt(times) });
  }

  function marimba(at, midi, vol) {
    tone(bus.bell, { at, hz: hzOf(midi), vol, decay: 0.6 });
    tone(bus.bell, { at, hz: hzOf(midi) * 4, vol: vol * 0.25, decay: 0.09 });
  }

  const EFFECTS = {
    // Nốt sol rồi nốt đô. Bài nhạc chính trong game cũng mở đầu bằng hai nốt này.
    ting(at) {
      bell(at, 1568, 0.3, 1.4, 1);
      bell(at + 0.14, 2093, 0.36, 2.2, 1);
    },
    // Chuyển thiếu tiền: cũng cái chuông đó, nhưng thấp hơn, nốt sau lên không tới và tắt sớm. Ai để ý sẽ nhận ra.
    tingshort(at) {
      bell(at, 1440, 0.22, 0.9, 0.55);
      bell(at + 0.14, 1760, 0.24, 1, 0.45);
    },
    message(at) {
      tone(bus.bell, { at, hz: 420, to: 1000, vol: 0.55, decay: 0.11 });
      tone(bus.bell, { at: at + 0.09, hz: 640, to: 1400, vol: 0.4, decay: 0.12 });
    },
    ring(at) {
      if (ringing?.end > at) return; // đang reo dở thì để reo cho hết
      stopRing();
      const out = new GainNode(ctx, { gain: 1 });
      out.connect(bus.effects);
      ringing = { out, end: at + (ownRing ? ownRing.duration : singRing(out, at)) };
      if (!ownRing) return;
      const source = new AudioBufferSourceNode(ctx, { buffer: ownRing });
      source.connect(out);
      live(source, at, ringing.end, [source, out]);
    },
    // Gót chạm đất trước, miếng dép vỗ theo sau một chút. Mỗi bước mỗi khác.
    step(at) {
      const heavy = between(0.65, 1);
      const pan = between(-0.15, 0.15);
      tone(bus.effects, { at, hz: between(140, 175), to: 75, vol: 0.24 * heavy, attack: 0.004, decay: 0.09, pan });
      hiss(bus.effects, { at, type: "lowpass", hz: between(350, 550), vol: 0.4 * heavy, attack: 0.004, decay: between(0.08, 0.12), pan });
      hiss(bus.effects, { at: at + between(0.03, 0.06), hz: between(1000, 2200), vol: 0.18 * heavy, attack: 0.012, decay: between(0.08, 0.16), pan });
    },
    jump(at) {
      hiss(bus.effects, { at, type: "bandpass", hz: 900, vol: 0.12, attack: 0.02, decay: 0.12 });
    },
    // Nước vào ly: ly càng đầy tiếng càng cao, kèm bọt lụp bụp.
    pour(at) {
      hiss(bus.effects, { at, hz: 480, to: 1300, q: 2.5, vol: 0.45, attack: 0.1, hold: 0.7, decay: 0.35 });
      for (let i = 0; i < 16; i++) {
        const hz = 380 + i * 35 + between(-90, 90);
        tone(bus.effects, { at: at + 0.08 + i * 0.055 + between(0, 0.03), hz, to: hz * 1.6, vol: between(0.05, 0.17), attack: 0.006, decay: 0.07 });
      }
    },
    ice(at) {
      for (const wait of [0, between(0.06, 0.09), between(0.15, 0.2), between(0.3, 0.36)]) {
        const hz = between(2500, 3900);
        const loud = 1 - wait * 1.8;
        tone(bus.bell, { at: at + wait, hz, vol: 0.2 * loud, decay: 0.2 });
        tone(bus.bell, { at: at + wait, hz: hz * 1.73, vol: 0.11 * loud, decay: 0.1 });
      }
    },
    spoon(at) {
      for (let i = 0; i < 6; i++) {
        const hz = (i % 2 ? 3050 : 3480) * between(0.98, 1.02);
        tone(bus.bell, { at: at + i * 0.13 + between(0, 0.02), hz, vol: between(0.09, 0.15), decay: 0.24 });
        hiss(bus.effects, { at: at + i * 0.13, hz: 2400, vol: 0.03, attack: 0.03, decay: 0.1 });
      }
    },
    // Cửa sắt: bản lề rít, cánh cửa rung, rồi cái chốt sập vào.
    door(at) {
      tone(bus.bell, { at, hz: 310, to: 470, type: "sawtooth", filters: [filter("bandpass", 1500, 5)], vol: 0.1, attack: 0.08, hold: 0.1, decay: 0.25 });
      hiss(bus.effects, { at: at + 0.36, type: "lowpass", hz: 380, vol: 0.6, decay: 0.2 });
      clang(at + 0.36, 172, 0.26, 0.9);
      clang(at + 0.47, 610, 0.08, 0.2);
    },
    paper(at) {
      for (let i = 0; i < 9; i++) hiss(bus.effects, { at: at + i * 0.04 + between(0, 0.025), hz: between(2200, 6000), vol: between(0.08, 0.3), attack: 0.008, decay: between(0.04, 0.1) });
    },
    // Con chó nhỏ sủa hai tiếng.
    bark(at) {
      for (const wait of [0, 0.27]) {
        const hz = between(640, 720);
        tone(bus.bell, { at: at + wait, hz, to: hz * 0.5, type: "sawtooth", filters: [filter("bandpass", 1150, 1.6)], vol: 0.55, attack: 0.012, hold: 0.03, decay: 0.16 });
        hiss(bus.bell, { at: at + wait, hz: 1500, to: 800, q: 1.2, vol: 0.18, attack: 0.008, decay: 0.12 });
      }
    },
    // Tàu chạy ngang: ì ầm từ xa lại gần, bánh sắt gõ mối ray từng cặp
    train(at) {
      hiss(bus.effects, { at, type: "lowpass", hz: 210, to: 320, vol: 0.5, attack: 2, hold: 1.8, decay: 2.4 });
      for (let i = 0; i < 9; i++) for (const w of [0, 0.13]) tone(bus.effects, { at: at + 0.9 + i * 0.52 + w, hz: 105, to: 60, vol: 0.2 * Math.sin(((i + 1) / 10) * Math.PI), decay: 0.09 });
      tone(bus.bell, { at: at + 0.4, hz: 392, vol: 0.09, attack: 0.05, hold: 0.7, decay: 0.25 });
      tone(bus.bell, { at: at + 0.4, hz: 494, vol: 0.08, attack: 0.05, hold: 0.7, decay: 0.25 });
    },
    meo(at) {
      tone(bus.bell, { at, hz: between(560, 640), to: 880, type: "sawtooth", filters: [filter("bandpass", 1300, 2.2)], vol: 0.16, attack: 0.05, hold: 0.06, decay: 0.12 });
      tone(bus.bell, { at: at + 0.16, hz: 870, to: 520, type: "sawtooth", filters: [filter("bandpass", 1100, 2)], vol: 0.18, attack: 0.02, hold: 0.1, decay: 0.24 });
      for (let i = 0; i < 16; i++) hiss(bus.effects, { at: at + 0.7 + i * 0.07, type: "lowpass", hz: 230, vol: i % 8 < 5 ? 0.16 : 0.07, attack: 0.012, decay: 0.045 });
    },
    // Huýt sáo gọi Abi
    whistle(at) {
      tone(bus.effects, { at, hz: 1250, to: 2150, vol: 0.2, attack: 0.03, hold: 0.09, decay: 0.09 });
      tone(bus.effects, { at: at + 0.27, hz: 2050, to: 1350, vol: 0.2, attack: 0.03, hold: 0.13, decay: 0.14 });
    },
    // Ư ử sung sướng, lúc được vuốt trúng chỗ
    whine(at) {
      tone(bus.bell, { at, hz: between(560, 640), to: 820, vol: 0.13, attack: 0.06, hold: 0.12, decay: 0.2 });
    },
    // Tay xoa trên lông
    rub(at) {
      hiss(bus.effects, { at, hz: between(1500, 2300), to: 1100, q: 0.7, vol: 0.09, attack: 0.03, decay: 0.12 });
    },
    // Hít hít đánh hơi
    sniff(at) {
      for (const wait of [0, 0.13, 0.26, 0.5, 0.63]) hiss(bus.effects, { at: at + wait, hz: 2600, to: 1700, q: 1.4, vol: 0.3, attack: 0.02, decay: 0.07 });
    },
    // Nhai bánh mì giòn
    munch(at) {
      for (let i = 0; i < 9; i++) hiss(bus.effects, { at: at + i * 0.27 + between(0, 0.05), hz: between(1500, 3200), q: 0.9, vol: 0.34, attack: 0.004, decay: 0.09 });
    },
    wrong(at) {
      tone(bus.bell, { at, hz: 311, type: "triangle", vol: 0.26, attack: 0.008, hold: 0.06, decay: 0.2 });
      tone(bus.bell, { at: at + 0.17, hz: 233, to: 220, type: "triangle", vol: 0.28, attack: 0.008, hold: 0.1, decay: 0.35 });
    },
    // Đồng xu rớt xuống bàn, nảy mỗi lúc một nhanh.
    coin(at) {
      [0, 0.16, 0.27, 0.34, 0.385].forEach((wait, i) => {
        for (const hz of [3720, 5130, 7240]) tone(bus.bell, { at: at + wait, hz: hz * between(0.99, 1.01), vol: 0.13 * 0.72 ** i, decay: 0.3 });
      });
    },
    // Gõ cửa tôn ba cái.
    knock(at) {
      for (const wait of [0, 0.23, 0.47]) {
        const t = at + wait + between(0, 0.015);
        tone(bus.bell, { at: t, hz: 175, to: 105, vol: 0.5, decay: 0.13 });
        clang(t, 415, 0.17, 0.22);
        hiss(bus.effects, { at: t, hz: 1900, vol: 0.12, decay: 0.07 });
      }
    },
    // Sấm: tiếng nứt đầu tiên rồi nhiều đợt ầm ì đè lên nhau, càng về sau càng trầm.
    thunder(at) {
      hiss(bus.bell, { at, hz: 700, to: 180, vol: 0.5, attack: 0.03, decay: 0.7 });
      for (let i = 0; i < 6; i++) {
        hiss(bus.bell, { at: at + i * between(0.35, 0.5), type: "lowpass", hz: between(170, 260), to: 55, vol: 2.4 * 0.8 ** i, attack: between(0.08, 0.3), decay: between(1.8, 2.8), pan: between(-0.5, 0.5) });
      }
    },
    // Loa điện thoại không phát nổi tiếng quá trầm, nên có thêm một tiếng cao gấp đôi đi kèm.
    heartbeat(at) {
      for (const [wait, loud] of [[0, 1], [0.21, 0.7]]) {
        tone(bus.effects, { at: at + wait, hz: 78, to: 44, vol: 0.65 * loud, attack: 0.012, decay: 0.26 });
        tone(bus.effects, { at: at + wait, hz: 156, to: 90, type: "triangle", vol: 0.2 * loud, attack: 0.012, decay: 0.16 });
      }
    },
    click(at) {
      tone(bus.effects, { at, hz: 1900, to: 1300, vol: 0.18, decay: 0.045 });
    },
    // Vuốt một đường đàn tranh đi lên, kết bằng đúng tiếng ting ting.
    win(at) {
      for (let i = 0; i < 11; i++) pluck(bus.bell, at + i * 0.055, note(i), 0.2 + i * 0.02);
      marimba(at + 0.68, 91, 0.26);
      bell(at + 0.82, 2093, 0.2, 1.8, 0.8);
    },

    // ---------- Tiếng cho mấy trò lầy ----------

    // Trượt vỏ chuối: huýt sáo tuột từ trên cao xuống.
    slip(at) {
      tone(bus.bell, { at, hz: 1500, to: 260, vol: 0.4, attack: 0.02, hold: 0.12, decay: 0.42 });
      hiss(bus.effects, { at, hz: 1800, to: 500, vol: 0.25, attack: 0.01, decay: 0.16 });
    },
    // Đầu chạm đất: bịch, rồi "boong" như gõ xoong.
    bonk(at) {
      tone(bus.effects, { at, hz: 130, to: 48, vol: 0.9, decay: 0.24 });
      clang(at + 0.01, 340, 0.3, 0.6);
      tone(bus.bell, { at: at + 0.02, hz: 690, to: 660, type: "triangle", vol: 0.24, decay: 0.5 });
      for (let i = 0; i < 5; i++) tone(bus.bell, { at: at + 0.5 + i * 0.11, hz: 2300 + (i % 2) * 500, to: 2900 + (i % 2) * 400, vol: 0.09, attack: 0.01, decay: 0.09 }); // chim bay quanh đầu
    },
    // Ghế nhựa, dép, lon va vào đâu đó.
    clack(at) {
      const hz = between(420, 640);
      tone(bus.bell, { at, hz, to: hz * 0.72, type: "triangle", vol: 0.4, decay: 0.07 });
      hiss(bus.effects, { at, hz: between(1300, 2300), vol: 0.34, decay: 0.05 });
      tone(bus.bell, { at: at + between(0.05, 0.08), hz: hz * 1.2, to: hz, type: "triangle", vol: 0.16, decay: 0.05 });
    },
    boing(at) {
      tone(bus.bell, { at, hz: 165, to: 330, vol: 0.5, attack: 0.004, decay: 0.2 });
      hiss(bus.effects, { at, type: "lowpass", hz: 700, vol: 0.3, decay: 0.06 });
    },
    // Vịt cao su: bóp vô kêu chíp, nhả ra kêu chíp ngược lại.
    squeak(at) {
      tone(bus.bell, { at, hz: 900, to: 1750, type: "square", filters: [filter("bandpass", 1700, 2)], vol: 0.3, attack: 0.012, decay: 0.12 });
      tone(bus.bell, { at: at + 0.17, hz: 1500, to: 800, type: "square", filters: [filter("bandpass", 1500, 2)], vol: 0.2, attack: 0.012, decay: 0.13 });
    },
    // Ò ó o ò: nốt áp chót kéo dài, hơi lạc giọng.
    rooster(at) {
      for (const [wait, hz, to, hold, vol] of [[0, 520, 640, 0.06, 0.26], [0.22, 660, 780, 0.08, 0.3], [0.47, 760, 1010, 0.42, 0.42], [1.14, 900, 470, 0.2, 0.32]])
        for (const [times, loud] of [[1, 1], [2.01, 0.45]]) tone(bus.bell, { at: at + wait, hz: hz * times, to: to * times, type: "sawtooth", filters: [filter("bandpass", 1350 * times, 1.3)], vol: vol * loud, attack: 0.03, hold, decay: 0.2, pan: 0.2 });
    },
    // Gà hoảng: cục ta cục tác.
    cluck(at) {
      [0, 0.1, 0.19, 0.31, 0.46].forEach((wait, i) => {
        const hz = i === 4 ? 980 : between(520, 640);
        tone(bus.bell, { at: at + wait, hz, to: hz * (i === 4 ? 0.8 : 1.25), type: "sawtooth", filters: [filter("bandpass", 1500, 2)], vol: i === 4 ? 0.42 : 0.26, attack: 0.008, hold: i === 4 ? 0.12 : 0, decay: 0.07 });
      });
      for (let i = 0; i < 6; i++) hiss(bus.effects, { at: at + 0.05 + i * 0.075, hz: 900, vol: 0.12, attack: 0.015, decay: 0.05 }); // đập cánh
    },
    // Tin tin: còi xe ngoài phố
    horn(at) {
      for (const wait of [0, 0.17]) for (const hz of [415, 523]) tone(bus.bell, { at: at + wait, hz, type: "square", filters: [filter("lowpass", 1900)], vol: 0.09, attack: 0.008, hold: 0.07, decay: 0.05 });
    },
    // Xe chạy ngang qua
    pass(at) {
      hiss(bus.effects, { at, hz: 520, q: 0.6, vol: 0.12, attack: 0.55, decay: 1 });
      tone(bus.effects, { at, hz: 104, to: 78, type: "sawtooth", filters: [filter("lowpass", 380)], vol: 0.07, attack: 0.5, hold: 0.1, decay: 1 });
    },
    // Còi chống trộm xe máy.
    alarm(at) {
      for (let i = 0; i < 9; i++) tone(bus.bell, { at: at + i * 0.36, hz: i % 2 ? 1180 : 920, type: "square", filters: [filter("lowpass", 2600)], vol: 0.15, attack: 0.008, hold: 0.2, decay: 0.08 });
    },
    // Trống chốt câu đùa: tùng, tùng, xèng.
    badum(at) {
      tone(bus.effects, { at, hz: 190, to: 95, vol: 0.6, decay: 0.16 });
      tone(bus.effects, { at: at + 0.15, hz: 140, to: 70, vol: 0.65, decay: 0.2 });
      hiss(bus.effects, { at: at + 0.42, type: "highpass", hz: 5200, vol: 0.3, decay: 0.7 });
      tone(bus.effects, { at: at + 0.42, hz: 95, to: 45, vol: 0.5, decay: 0.2 });
    },
    // Cửa tự động của tiệm 11/7: ba nốt đi lên
    dingdong(at) {
      [[0, 659], [0.17, 784], [0.36, 1047]].forEach(([wait, hz]) => tone(bus.bell, { at: at + wait, hz, type: "triangle", vol: 0.2, attack: 0.006, hold: 0.05, decay: 0.5 }));
    },
    // Vỗ trái dưa hấu
    dua(at) {
      for (const wait of [0, 0.19]) tone(bus.effects, { at: at + wait, hz: 150, to: 88, vol: 0.7, decay: 0.15 });
    },
    // Trống trường
    trong(at) {
      for (const [wait, loud] of [[0, 1], [0.42, 0.85], [0.72, 0.7]]) tone(bus.effects, { at: at + wait, hz: 118, to: 62, vol: 0.9 * loud, decay: 0.5 }), hiss(bus.effects, { at: at + wait, hz: 420, vol: 0.3 * loud, decay: 0.07 });
    },
    // Gảy một hợp âm đàn: sáu dây kêu nối nhau
    dan(at) {
      [130.8, 164.8, 196, 261.6, 329.6, 392].forEach((hz, i) => { for (const k of [1, 2, 3]) tone(bus.bell, { at: at + i * 0.035, hz: hz * k, type: "triangle", vol: 0.14 / k ** 1.5, attack: 0.003, decay: 1.3 / k }); });
    },
    // Chuông xe đạp: kính coong
    belling(at) {
      for (const [wait, hz] of [[0, 2350], [0.07, 2350], [0.3, 1980], [0.37, 1980]]) for (const k of [1, 2.76]) tone(bus.bell, { at: at + wait, hz: hz * k, vol: 0.12 / k, decay: 0.55 });
    },
    pour(at) {
      for (let i = 0; i < 12; i++) tone(bus.effects, { at: at + i * 0.055 + between(0, 0.03), hz: between(520, 900), to: between(900, 1500), vol: 0.09, attack: 0.006, decay: 0.07 });
      hiss(bus.effects, { at, hz: 1400, q: 0.7, vol: 0.12, attack: 0.05, decay: 0.7 });
    },
    whoosh(at) {
      hiss(bus.effects, { at, hz: 380, to: 1500, q: 0.8, vol: 0.34, attack: 0.16, decay: 0.45 });
    },
    // Bồ câu vỗ cánh
    flap(at) {
      for (let i = 0; i < 16; i++) hiss(bus.effects, { at: at + i * 0.062 + between(0, 0.02), hz: between(700, 1100), vol: 0.2 * (1 - i / 18), attack: 0.012, decay: 0.045 });
    },
    // Kèn xịt, lúc thua mà vẫn phải cười.
    fail(at) {
      [[0, 311], [0.3, 294], [0.6, 277]].forEach(([wait, hz]) => tone(bus.bell, { at: at + wait, hz, type: "sawtooth", filters: [filter("lowpass", 950, 3)], vol: 0.26, attack: 0.03, hold: 0.14, decay: 0.1 }));
      tone(bus.bell, { at: at + 0.9, hz: 262, to: 196, type: "sawtooth", filters: [filter("lowpass", 900, 3)], vol: 0.3, attack: 0.03, hold: 0.5, decay: 0.5 });
    },
  };

  // ---------- Chuông điện thoại ----------

  let ringing = null; // hồi chuông đang reo: { out, end }
  let ownRing = null; // nhạc chuông người chơi tự chọn từ máy
  const RING_KEY = "ting-ting-chuong", RING_RATE = 22050, RING_LONG = 10;

  function stopRing() {
    if (!ringing) return;
    const { out } = ringing;
    ringing = null;
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
    setTimeout(() => out.disconnect(), 400);
  }

  // Chuông có sẵn: một giọng hát "à lố" qua autotune, tức là nhảy thẳng tới đúng nốt chứ không lượn.
  // Mỗi nốt: [phách bắt đầu, cao độ, dài mấy phách, miệng]. Một phách ở đây là nửa phách nhạc.
  const RING_TUNE = [
    [0, 62, 1, "a"], [1, 69, 2.5, "ô"], [4, 62, 1, "a"], [5, 72, 2.5, "ô"],
    [8, 62, 1, "a"], [9, 74, 1, "ô"], [10, 72, 0.5, "ô"], [10.5, 69, 0.5, "ô"], [11, 67, 1, "ô"], [12, 69, 0.5, "ô"], [12.5, 67, 0.5, "ô"], [13, 65, 0.5, "ô"], [13.5, 62, 1.8, "ô"],
  ];
  const RING_BASS = [38, 34, 41, 36];
  function singRing(out, at) {
    const step = 60 / 118 / 2;
    const throat = new BiquadFilterNode(ctx, { type: "lowpass", frequency: 3600 }); // gọt bớt chỗ chói
    throat.connect(out);
    for (const [when, midi, long, mouth] of RING_TUNE) {
      const t = at + when * step, end = t + long * step;
      // Ba giọng hơi lệch nhau và một giọng bè cao, nghe dày như thu nhiều lớp
      for (const [times, loud, late] of [[1, 0.3, 0], [1.006, 0.14, 0.012], [0.994, 0.14, 0.019], [2, 0.05, 0]]) {
        const source = new AudioBufferSourceNode(ctx, { buffer: samples[mouth], loop: true, playbackRate: (hzOf(midi) * times) / SAMPLE });
        const level = new GainNode(ctx, { gain: 0 });
        chain(source, level, throat);
        level.gain.setValueAtTime(0, t + late);
        level.gain.linearRampToValueAtTime(loud, t + late + 0.02);
        level.gain.setValueAtTime(loud, end - 0.05);
        level.gain.linearRampToValueAtTime(0, end);
        live(source, t + late, end + 0.01, [source, level]);
      }
    }
    for (let i = 0; i < 16; i++) {
      const t = at + i * step, root = RING_BASS[i >> 2];
      tone(out, { at: t, hz: hzOf(root + (i % 2 ? 12 : 0)), type: "triangle", vol: 0.22, attack: 0.005, decay: 0.2 });
      if (i % 4 === 0) tone(out, { at: t, hz: 150, to: 48, vol: 0.5, decay: 0.18 });
      if (i % 4 === 2) hiss(out, { at: t, hz: 1900, vol: 0.28, decay: 0.12 });
      if (i % 2) hiss(out, { at: t, type: "highpass", hz: 7000, vol: 0.07, decay: 0.04 });
    }
    return 16 * step;
  }

  // Nhạc chuông riêng: chỉ nằm trong máy người chọn, game không gửi file đi đâu.
  function loadRing(text) {
    if (!text) return void (ownRing = null);
    const bytes = Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
    const wave = Float32Array.from(new Int16Array(bytes.buffer), (v) => v / 32768);
    ownRing = new AudioBuffer({ length: wave.length, sampleRate: RING_RATE });
    ownRing.copyToChannel(wave, 0);
  }
  // Bài dài thì lấy 10 giây to đều nhất, thường là điệp khúc. Trả về false nếu máy không đọc được file.
  async function setRing(file) {
    stopRing();
    if (!file) return localStorage.removeItem(RING_KEY), loadRing(), true;
    try {
      const song = await ctx.decodeAudioData(await file.arrayBuffer());
      const small = new OfflineAudioContext(1, Math.ceil(song.duration * RING_RATE), RING_RATE);
      const source = new AudioBufferSourceNode(small, { buffer: song });
      source.connect(small.destination);
      source.start();
      const wave = (await small.startRendering()).getChannelData(0);
      const size = Math.min(wave.length, RING_LONG * RING_RATE), hop = RING_RATE >> 1;
      const power = (from, long) => wave.subarray(from, from + long).reduce((sum, v) => sum + v * v, 0);
      // Chấm điểm từng nửa giây rồi lấy căn, để một tiếng nổ lẻ không ăn đứt cả đoạn to đều
      const blocks = Array.from({ length: Math.ceil(wave.length / hop) }, (_, i) => power(i * hop, hop) ** 0.25);
      const loud = (from) => blocks.slice(from / hop, (from + size) / hop).reduce((a, b) => a + b, 0);
      let start = 0, best = loud(0);
      for (let from = hop; from + size <= wave.length; from += hop) {
        const now = loud(from);
        if (now > best) [start, best] = [from, now];
      }
      if (!best) return false;
      const level = Math.min(4, 0.16 / Math.sqrt(power(start, size) / size)); // bài to bài nhỏ gì cũng về một cỡ
      const cut = Int16Array.from(wave.subarray(start, start + size), (v, i) => {
        const edge = Math.min(1, i / (RING_RATE * 0.03), (size - i) / (RING_RATE * 0.5));
        return Math.max(-1, Math.min(1, v * level * edge)) * 32767;
      });
      let text = "";
      const bytes = new Uint8Array(cut.buffer);
      for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
      text = btoa(text);
      loadRing(text);
      try { localStorage.setItem(RING_KEY, text); } catch { /* máy chặn lưu thì chuông chỉ dùng được trong lần này */ }
      return true;
    } catch {
      return false;
    }
  }

  // ---------- Giọng nói ----------

  // Giọng kiểu thú nói: mỗi nhịp là một âm tiết thật cắt thật ngắn, đọc đều như máy may, rồi tua nhanh cho cao và tròn.
  // Không thu ai hết. Từng âm tiết được nặn ra từ hai thứ như người thật: dây thanh rung, và khoang miệng đổi dáng.
  const VOICES = { linh: 262, vy: 236, me: 214, di: 222, co: 204, khang: 142, quan: 158, bac: 108, school: 186, khach: 134, khach2: 192, khach3: 122, khach4: 244, habibo: 136, sau: 184, mai: 252, tu: 198, hung: 150, chay: 162, thay: 126, ti: 166, disau: 194, miu: 258, nga: 226, ongsach: 112, ba: 130 };
  // Dấu: [cao độ lúc đầu, lúc cuối]
  const TONES = { "\u0301": [1, 1.2], "\u0300": [0.94, 0.84], "\u0309": [0.95, 0.88], "\u0303": [0.96, 1.16], "\u0323": [0.92, 0.8] };
  // Miệng mở kiểu nào thì vang ở ba khúc nào [hz]
  const VOWELS = { a: [850, 1350, 2700], "ă": [780, 1500, 2700], "â": [600, 1300, 2600], e: [620, 1900, 2700], "ê": [430, 2200, 2900], i: [310, 2450, 3200], o: [560, 950, 2600], "ô": [430, 850, 2500], "ơ": [500, 1350, 2500], u: [340, 760, 2400], "ư": [350, 1450, 2500] };
  // Phụ âm đầu: dài mấy giây, dây thanh rung cỡ nào, miệng bắt đầu ở dáng nào (ba số), rồi tiếng gió: cao mấy hz, rộng bao nhiêu, to cỡ nào
  const ONSETS = {
    b: [0.02, 0.35, 220, 850, 2200, 900, 900, 0.15], "đ": [0.02, 0.35, 220, 1750, 2700, 3500, 2000, 0.2], g: [0.024, 0.35, 240, 1700, 2300, 1900, 900, 0.2], v: [0.04, 0.5, 260, 1000, 2200, 5000, 4000, 0.1], d: [0.04, 0.55, 270, 2100, 2900, 4500, 2000, 0.16], r: [0.04, 0.55, 380, 1350, 1800, 3000, 1500, 0.1],
    l: [0.04, 0.65, 350, 1250, 2700, 0, 0, 0], m: [0.045, 0.6, 260, 1000, 2200, 0, 0, 0], n: [0.045, 0.6, 260, 1650, 2600, 0, 0, 0], nh: [0.045, 0.6, 260, 2200, 2900, 0, 0, 0], ng: [0.045, 0.6, 260, 1900, 2300, 0, 0, 0],
    t: [0.014, 0, 250, 1750, 2700, 4200, 2500, 0.5], th: [0.035, 0, 300, 1750, 2700, 3800, 3500, 0.28], tr: [0.026, 0, 300, 1700, 2300, 3200, 1500, 0.5], ch: [0.03, 0, 280, 2200, 2900, 3600, 1400, 0.5], c: [0.016, 0, 250, 1800, 2300, 1900, 800, 0.6], p: [0.014, 0, 220, 800, 2200, 900, 900, 0.5],
    ph: [0.05, 0, 300, 1000, 2200, 5500, 5000, 0.2], kh: [0.05, 0, 300, 1700, 2300, 1900, 900, 0.35], h: [0.045, 0, 0, 0, 0, 0, 0, 0.2], s: [0.05, 0, 300, 1700, 2500, 4200, 1500, 0.4], x: [0.05, 0, 300, 1750, 2700, 6200, 2000, 0.34],
  };
  const DRY = 22050, PITCHES = [125, 160, 205, 265]; // số mẫu mỗi giây, và bốn cỡ dây thanh có sẵn
  // Nặn một âm tiết dài 0,2 giây. vowel để trống thì chỉ còn tiếng ngân mũi (n, m, ng cuối chữ)
  function syllable(onset, vowel, hz) {
    const target = VOWELS[vowel] ?? ONSETS[onset].slice(2, 5), [long, hum, f1, f2, f3, windHz, windWide, wind] = ONSETS[onset] ?? [0, 0, ...target, 0, 0, 0];
    const start = f1 ? [f1, f2, f3] : target, n = Math.round(DRY * 0.2), data = new Float32Array(n);
    // Cộng hưởng: tiếng đi qua thì khúc quanh f được khuếch đại, giống thổi hơi qua miệng chai
    const tube = () => { let a = 1, b = 0, c = 0, y1 = 0, y2 = 0; return { set(f, wide) { c = -Math.exp((-2 * Math.PI * wide) / DRY), b = 2 * Math.exp((-Math.PI * wide) / DRY) * Math.cos((2 * Math.PI * f) / DRY), a = 1 - b - c; }, run(x) { const y = a * x + b * y1 + c * y2; y2 = y1, y1 = y; return y; } }; };
    const mouth = [tube(), tube(), tube(), tube()], gust = tube();
    mouth[3].set(3900, 260);
    if (windHz) gust.set(windHz, windWide);
    let phase = 0, flow = 0, power = 0;
    for (let i = 0; i < n; i++) {
      const t = i / DRY, open = vowel ? Math.max(0, Math.min(1, (t - long) / 0.04)) : 0;
      if (i % 24 === 0) mouth.forEach((m, k) => k < 3 && m.set(start[k] + (target[k] - start[k]) * open * (2 - open), [90, 110, 170][k] * (t < long ? 1.7 : 1)));
      // Dây thanh: mở ra từ từ, khép lại nhanh. Cao độ hơi rơi và hơi run cho ra giọng người
      phase += (hz * (1.05 - 0.45 * t + 0.012 * Math.sin(t * 190))) / DRY;
      const p = phase % 1, was = flow;
      flow = p < 0.42 ? 0.5 - 0.5 * Math.cos((Math.PI * p) / 0.42) : p < 0.62 ? Math.cos((Math.PI * (p - 0.42)) / 0.4) ** 2 : 0;
      const voice = t < long ? hum : Math.min(1, hum + (t - long) / 0.01), air = Math.random() * 2 - 1, puff = wind * (t < long ? Math.min(1, t / 0.004) : Math.exp((long - t) / 0.006));
      const x = (flow - was) * 6 * voice + air * 0.012 * flow * voice + (windHz ? 0 : air * puff * 0.5);
      data[i] = mouth.reduce((s, m) => m.run(s), x) + (windHz ? gust.run(air) * puff * 0.5 : 0);
      if (t > long) power += data[i] ** 2;
    }
    const even = 0.2 / Math.sqrt(power / (n - long * DRY)); // âm nào cũng to bằng nhau
    const buffer = new AudioBuffer({ length: n, sampleRate: DRY });
    buffer.copyToChannel(data.map((v) => Math.max(-0.95, Math.min(0.95, v * even * (vowel ? 1 : 0.6)))), 0);
    return buffer;
  }
  const said = {}; // âm tiết nào nặn rồi thì giữ lại xài tiếp
  const sayable = (onset, vowel, size) => (said[[onset, vowel, size]] ??= syllable(onset, vowel, PITCHES[size]));

  // Một chữ thành các nhịp: phụ âm đầu dính với nguyên âm đầu, nguyên âm sau tách riêng, cuối chữ thì ngân mũi hoặc ngắt
  const DIGITS = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
  function beatsOf(word) {
    const bare = word.replace(/\d/g, (d) => DIGITS[d]).normalize("NFD").replace(/[\u0300\u0301\u0303\u0309\u0323]/g, "").normalize("NFC").replace(/y/g, "i").replace(/gi/g, "di").replace(/di(?=[aăâeêoôơuư])/g, "d");
    const beats = [];
    for (const [, head = "", open, tail = ""] of bare.matchAll(/(ngh|ng|nh|gh|kh|ph|th|tr|ch|[bcdđghklmnpqrstvx])?([aăâeêioôơuư]+)(?:(ng|nh|ch|[cmnpt])(?![aăâeêioôơuư]))?/g)) {
      [...open].slice(0, 2).forEach((vowel, i) => beats.push([i ? "" : ({ ngh: "ng", gh: "g", k: "c", q: "c" }[head] ?? head), vowel, i ? 0.058 : 0.072]));
      if (tail) beats.push(/^[mn]/.test(tail) ? [tail, "", 0.045] : null);
    }
    return beats.slice(0, 9);
  }

  // Hai khuôn miệng ngân dài cho bài chuông tự hát
  const SAMPLE = 220; // cao độ gốc lúc thu mẫu
  let samples = null;
  function record() {
    samples = {};
    const rate = ctx.sampleRate, n = Math.round(rate * 0.2);
    for (const letter of ["a", "ô"]) {
      const data = new Float32Array(n);
      for (let k = 1; k * SAMPLE < 4200; k++) {
        const hz = k * SAMPLE, loud = VOWELS[letter].reduce((sum, f, i) => sum + [1, 0.55, 0.22][i] / (1 + ((hz - f) / (70 + i * 45)) ** 2), 0.012) / k ** 0.35;
        const step = (2 * Math.PI * hz) / rate;
        for (let i = 0; i < n; i++) data[i] += Math.sin(step * i + k * k * 0.7) * loud;
      }
      let top = 0;
      for (const v of data) top = Math.max(top, Math.abs(v));
      samples[letter] = new AudioBuffer({ length: n, sampleRate: rate });
      samples[letter].copyToChannel(data.map((v) => v / top), 0);
    }
  }
  let speech = null; // câu đang nói
  function hush() {
    if (!speech) return;
    const { out } = speech;
    speech = null;
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
    setTimeout(() => out.disconnect(), 400);
  }
  function speak(who, text) {
    if (ctx?.state !== "running" || !setting("sound")) return;
    hush();
    const out = new GainNode(ctx, { gain: 1 });
    out.connect(bus.voices);
    speech = { out };
    const pitch = (VOICES[who] ?? 175) * 1.62, size = PITCHES.reduce((best, hz, i) => (Math.abs(pitch / hz - 1.42) < Math.abs(pitch / PITCHES[best] - 1.42) ? i : best), 0);
    const words = text.replace(/<[^>]*>/g, " ").toLowerCase().trim().split(/\s+/).slice(0, 24); // nói dài quá thì nghe mệt, chữ còn lại tự đọc
    let at = ctx.currentTime + 0.05;
    words.forEach((word, i) => {
      const [from, to] = TONES[word.normalize("NFD").match(/[\u0300\u0301\u0303\u0309\u0323]/)?.[0]] ?? [1, 1];
      const ends = /[.!?…,:;]$/.test(word) || i === words.length - 1, asks = /\?$/.test(word), shouts = /!$/.test(word);
      const beats = beatsOf(word);
      beats.forEach((beat, j) => {
        if (!beat) return void (at += 0.03); // chữ cụt như "một", "các" thì ngắt ngang
        const [onset, vowel, step] = beat, k = beats.length > 1 ? j / (beats.length - 1) : 0.5, last = ends && j === beats.length - 1;
        const rate = (pitch / PITCHES[size]) * (from + (to - from) * k) * between(0.955, 1.045) * (1.04 - (0.08 * i) / words.length) * (asks ? 1.1 + 0.22 * k : shouts ? 1.09 : 1);
        const long = step * (last ? 1.55 : 1.12), loud = vowel ? 0.8 : 0.55;
        const source = new AudioBufferSourceNode(ctx, { buffer: sayable(onset, vowel, size), playbackRate: rate }), level = new GainNode(ctx, { gain: 0 });
        chain(source, level, out);
        level.gain.setValueAtTime(0, at);
        level.gain.linearRampToValueAtTime(loud, at + 0.003);
        level.gain.setValueAtTime(loud, at + long * 0.7);
        level.gain.linearRampToValueAtTime(0, at + long);
        live(source, at, at + long + 0.01, [source, level]);
        at += last ? long : step;
      });
      at += /[.!?…]$/.test(word) ? 0.17 : /[,:;]$/.test(word) ? 0.09 : 0.012;
    });
  }

  function play(name) {
    // Đang chưa mở được loa thì bỏ qua, để lúc mở không bị mấy tiếng cũ kêu dồn một lượt.
    if (ctx?.state !== "running" || !setting("sound")) return;
    try {
      EFFECTS[name]?.(ctx.currentTime + 0.01);
    } catch {
      // Hụt một tiếng thì thôi, game vẫn chạy tiếp
    }
  }

  // ---------- Tiếng nền của xóm ----------

  // Đoạn tiếng lặp mãi, mỗi lần bắt đầu ở một chỗ khác.
  function loop(buffer, speed = 1) {
    const source = new AudioBufferSourceNode(ctx, { buffer, loop: true, playbackRate: speed });
    source.start(0, Math.random() * buffer.duration);
    return source;
  }

  // Cho một con số trôi lên xuống ngẫu nhiên, để tiếng nền không đều đều như cái máy.
  function wander(param, depth, speed) {
    const source = loop(drift, speed);
    const amount = new GainNode(ctx, { gain: depth });
    chain(source, amount, param);
    return [source, amount];
  }

  // Tiếng lặp đi qua bộ lọc, lúc to lúc nhỏ theo sway.
  function rush(out, buffer, vol, sway, ...filters) {
    const source = loop(buffer);
    const level = new GainNode(ctx, { gain: vol });
    chain(source, ...filters, level, out);
    return [source, ...filters, level, ...wander(level.gain, vol * sway)];
  }

  // Một người nói rì rầm ở bàn bên: nghe ra giọng nhưng không ra chữ.
  function murmur(out) {
    const hz = between(105, 230);
    const source = new OscillatorNode(ctx, { type: "sawtooth", frequency: hz });
    const mouth = filter("bandpass", between(420, 760), 1.6);
    const words = new GainNode(ctx, { gain: 0 });
    const seat = new StereoPannerNode(ctx, { pan: between(-0.8, 0.8) });
    chain(source, mouth, words, seat, out);
    source.start();
    return [source, mouth, words, seat, ...wander(source.frequency, hz * 0.14, 2), ...wander(mouth.frequency, 190, 3), ...wander(words.gain, 0.12, 2.4)];
  }

  // loop: tiếng kéo dài, trả về các node để sau này gỡ. event: tiếng lẻ, trả về số giây chờ tới lần sau.
  const LAYERS = {
    city: {
      out: "outside",
      loop: (out) => [
        ...rush(out, noise, 0.42, 0.35, filter("lowpass", 170)),
        ...rush(out, noise, 0.022, 0.5, filter("bandpass", 620, 0.5)),
      ],
      // Xe máy chạy ngang ở ngoài lộ: đi xa dần thì tiếng thấp xuống.
      event(out, at) {
        const pan = between(-0.7, 0.7);
        const hz = between(72, 96);
        for (const times of [1, 1.013, 2.02]) {
          tone(out, { at, hz: hz * times, to: hz * times * 0.72, type: "sawtooth", filters: [filter("lowpass", 420)], vol: 0.035 / times, attack: 3, hold: 0.4, decay: 7, pan });
        }
        return between(22, 60);
      },
    },
    birds: {
      out: "outside",
      event(out, at) {
        const pan = between(-0.9, 0.9);
        if (Math.random() < 0.2) {
          // Cu gáy ở xa: cúc cu, cu
          [[0, 560], [0.34, 470], [0.74, 470]].forEach(([wait, hz]) => tone(out, { at: at + wait, hz: hz * 0.93, to: hz, vol: 0.06, attack: 0.05, hold: 0.12, decay: 0.2, pan }));
          return between(4, 9);
        }
        const hz = between(3100, 4600);
        const times = Math.floor(between(2, 7));
        for (let i = 0; i < times; i++) tone(out, { at: at + i * between(0.12, 0.15), hz: hz * between(0.95, 1.1), to: hz * 0.74, vol: between(0.025, 0.075), attack: 0.012, decay: 0.09, pan });
        return between(1.5, 6);
      },
    },
    crickets: {
      out: "outside",
      event(out, at) {
        const near = Math.random() < 0.5; // hai con ở hai góc, con gần con xa
        for (let i = 0; i < 4; i++) tone(out, { at: at + i * 0.042, hz: near ? 4350 : 4720, vol: near ? 0.06 : 0.032, attack: 0.01, decay: 0.045, pan: near ? -0.5 : 0.6 });
        return Math.random() < 0.08 ? between(2, 4) : between(0.32, 0.7);
      },
    },
    // Mưa trên mái tôn: tiếng xào xạc, tiếng rần rần của cả mái, và từng giọt gõ lên tôn.
    rain: {
      out: "outside",
      loop: (out) => [
        ...rush(out, noise, 0.035, 0.35, filter("highpass", 1200), filter("lowpass", 6000)),
        ...rush(out, noise, 0.3, 0.3, filter("lowpass", 270)),
        ...[[820, 9], [1580, 13], [2650, 12]].flatMap(([hz, q]) => rush(out, drops, 2.6, 0.3, filter("bandpass", hz, q))),
      ],
    },
    // Nước vỗ bờ kè
    water: {
      out: "outside",
      loop: (out) => [...rush(out, noise, 0.1, 0.8, filter("bandpass", 420, 0.7)), ...rush(out, drops, 0.5, 0.6, filter("bandpass", 900, 3))],
    },
    cafe: {
      out: "inside",
      loop: (out) => [...rush(out, noise, 0.045, 0.4, filter("bandpass", 480, 0.6)), ...Array.from({ length: 5 }, () => murmur(out)).flat()],
      // Ly tách chạm nhau
      event(out, at) {
        const hz = between(2300, 3900);
        const pan = between(-0.8, 0.8);
        for (const wait of [0, between(0.07, 0.2)]) tone(out, { at: at + wait, hz: hz * between(0.94, 1.06), vol: between(0.025, 0.06), decay: 0.3, pan });
        return between(3, 11);
      },
    },
    fan: {
      out: "inside",
      loop(out) {
        const wind = new GainNode(ctx, { gain: 0.13 });
        const blades = new OscillatorNode(ctx, { frequency: 2.4 });
        const swing = new GainNode(ctx, { gain: 0.045 });
        const motor = new OscillatorNode(ctx, { frequency: 100 });
        const hum = new GainNode(ctx, { gain: 0.013 });
        chain(blades, swing, wind.gain);
        chain(motor, hum, out);
        wind.connect(out);
        blades.start();
        motor.start();
        return [wind, blades, swing, motor, hum, ...rush(wind, noise, 1, 0.15, filter("bandpass", 360, 0.6))];
      },
    },
  };

  // Lớp nào to bao nhiêu trong cảnh hiện tại. 0 là tắt.
  function loudness({ time, rain, place, mood }) {
    const night = time === "khuya" || time === "tat";
    const calm = { binh: 1, am: 0.8, cang: 0.35, im: 0.4 }[mood]; // lúc căng thì cả xóm như lùi ra xa
    const hiding = rain ? 0.25 : 1; // mưa thì chim với dế trốn hết
    return {
      city: calm * (night ? 0.45 : 1) * ({ pho: 1.7, kenh: 0.6 }[place] ?? 1),
      water: place === "kenh" ? calm : 0,
      birds: calm * hiding * ({ sang: 1, chieu: 0.3 }[time] ?? 0),
      crickets: calm * hiding * (night ? 1 : time === "toi" ? 0.5 : 0),
      rain: rain ? calm : 0,
      cafe: { quan: 1, tiem: 0.35 }[place] ? { quan: 1, tiem: 0.35 }[place] * calm * (night ? 0.4 : 1) : 0,
      fan: (place === "phong" || place === "tiem") && time !== "tat" ? calm : 0, // cúp điện thì quạt đứng
    };
  }

  const glide = (param, value, long = FADE) => param.setTargetAtTime(value, ctx.currentTime, long / 4);

  function applyScene() {
    const on = setting("sound");
    const want = loudness(scene);
    for (const [name, layer] of Object.entries(layers)) {
      const level = on ? want[name] : 0;
      if (layer.level && !level) layer.quietAt = ctx.currentTime + FADE * 2;
      if (!layer.level && level) layer.next = ctx.currentTime + between(0.5, 3);
      layer.level = level;
      glide(layer.gain.gain, level);
    }
    glide(bus.outside.frequency, { phong: 750, tiem: 1300, quan: 5000 }[scene.place] ?? 16000);
    glide(bus.effects.gain, on ? volume("effectVol") : 0, 0.1);
    glide(bus.voices.gain, on ? volume("voiceVol") : 0, 0.1);
    glide(bus.ambience.gain, 0.4 * volume("airVol"), 0.1);
    glide(bus.music.gain, 0.8 * volume("musicVol"), 0.1);
    glide(bus.master.gain, 0.6 * volume("volume"), 0.1);
    chooseMusic();
  }

  function runLayer(layer, soon) {
    if (layer.level) {
      layer.nodes ??= layer.loop?.(layer.gain);
      while (layer.event && layer.next < soon) {
        const at = Math.max(layer.next, ctx.currentTime);
        layer.next = at + layer.event(layer.gain, at);
      }
    } else if (layer.nodes && ctx.currentTime > layer.quietAt) {
      layer.nodes.forEach((n) => { n.stop?.(); n.disconnect(); });
      layer.nodes = null;
    }
  }

  // ---------- Nhạc cụ ----------

  // Dây đàn tranh: một cú gảy chạy vòng vòng trong dây, mỗi vòng yếu đi và mềm đi một chút.
  // Cách làm này tên là Karplus-Strong, rất nhẹ máy mà nghe ra dây kim loại thật.
  function makeString(midi) {
    const hz = hzOf(midi);
    const soft = 0.3; // mỗi vòng mềm đi bao nhiêu
    const size = Math.round(ctx.sampleRate / hz - soft);
    const keep = 10 ** (-3 / (hz * 2.8)); // ngân chừng 2,8 giây
    const buffer = makeBuffer(2.8, (d) => {
      for (let i = 0; i < size; i++) d[i] = (i < size * 0.28 ? 0.72 : -0.28) + (Math.random() - 0.5) * 0.3;
      for (let i = size + 1; i < d.length; i++) d[i] = keep * ((1 - soft) * d[i - size] + soft * d[i - size - 1]);
    });
    return { buffer, hz: ctx.sampleRate / (size + soft) };
  }

  // Cách nhấn nhá của đàn Việt. Nhấn: gảy lệch from nửa cung rồi kéo về đúng nốt. Rung: lắc nhẹ dây khi nốt ngân.
  function bend(param, base, at, long, from, shake) {
    const curve = new Float32Array(Math.ceil(long * 60));
    curve.forEach((_, i) => {
      const t = i / 60;
      const slide = from * Math.max(0, 1 - t / 0.16) ** 2;
      const wave = shake * Math.min(1, Math.max(0, t - 0.25) * 2) * Math.sin(t * 2 * Math.PI * 5.2);
      curve[i] = base * 2 ** ((slide + wave) / 12);
    });
    param.setValueCurveAtTime(curve, at, long);
  }

  function pluck(out, at, midi, vol, from = 0, shake = 0) {
    const near = Math.round(midi / 3) * 3; // ba nốt sát nhau dùng chung một dây cho đỡ tốn bộ nhớ
    strings[near] ??= makeString(near);
    const source = new AudioBufferSourceNode(ctx, { buffer: strings[near].buffer });
    bend(source.playbackRate, hzOf(midi) / strings[near].hz, at, 2.4, from, shake);
    voice(out, source, [], { at, vol, hold: 1, decay: 1.5, pan: 0.2 });
  }

  // Đàn bầu: một dây, tiếng tròn, nốt nào cũng luyến.
  function bau(out, at, midi, vol, long, from) {
    const source = new OscillatorNode(ctx, { periodicWave: bauWave });
    bend(source.frequency, hzOf(midi), at, long, from, 0.4);
    voice(out, source, [], { at, vol, attack: 0.03, hold: long * 0.2, decay: long * 0.75, pan: -0.2 });
  }

  // Đàn phím điện: một sóng lắc cao độ của sóng kia, lúc mới bấm lắc mạnh nên nghe có tiếng búa gõ.
  function keys(out, at, midi, vol, long) {
    const hz = hzOf(midi);
    const hammer = new OscillatorNode(ctx, { frequency: hz });
    const bite = new GainNode(ctx, { gain: hz * 1.2 });
    const source = new OscillatorNode(ctx, { frequency: hz });
    bite.gain.setValueAtTime(hz * 1.2, at);
    bite.gain.exponentialRampToValueAtTime(hz * 0.12, at + 0.8);
    chain(hammer, bite, source.frequency);
    live(hammer, at, at + long, [hammer, bite]);
    voice(out, source, [], { at, vol, attack: 0.008, decay: long, pan: -0.1 });
  }

  // ---------- Bản nhạc ----------

  // Năm nốt: hò xự xang xê cống (đô rê fa sol la). Bậc 5 là lại hò, cao hơn một quãng tám.
  const note = (step) => [60, 62, 65, 67, 69][step % 5] + 12 * Math.floor(step / 5);

  // Mỗi hợp âm: một nốt trầm, rồi bốn nốt giữa.
  const CHORDS = {
    F: [41, 57, 60, 64, 67], Dm: [38, 53, 57, 60, 64], Bb: [46, 57, 60, 62, 65],
    C: [48, 58, 62, 65, 67], Am: [45, 55, 60, 64, 67], Gm: [43, 53, 58, 62, 69],
  };

  // Mỗi khúc tám ô nhịp, mỗi ô tám ký tự: chữ số là bậc trong năm nốt, dấu chấm là để ngân.
  const TUNES = {
    theme: { chords: "F Dm Bb C F Am Bb F", lead: "35...43. 4..3.2.. 35...654 3....... 35...67. 6..5.4.. 2.34.3.2 1.2....." },
    alley: { chords: "Bb C Am Dm Gm C F F", lead: "6...7.6. 5.....3. 4...5.4. 3..2.... 2.3.4.6. 5....... 35...43. 2......." },
    river: { chords: "Dm Am Bb F Gm Dm C C", lead: "1..2.1.. 0....... 1.2.3..2 4....... 6..5.4.5 4..3.... 35...... 5......." },
    noon: { chords: "Gm C F Dm Gm C F F", lead: "2.3.4... 3..1.... 4.5.6... 5..4.... 6.7.6.5. 3....... 4.3.2.1. 2......." },
    rest: { chords: "F Am Bb C Dm Am Bb C", lead: "........ ......43 5....... ........ ........ ......65 3....... ........" },
  };

  // songs: các khúc của từng bài. quiet: khoảng lặng giữa hai bài, tính bằng giây.
  const STYLES = {
    binh: {
      songs: [["theme", "alley", "theme"], ["rest", "river"], ["noon", "theme"], ["alley", "rest", "noon"], ["river", "theme"], ["rest", "noon", "alley"]],
      quiet: [18, 45], drums: 0.5,
    },
    title: { songs: [["theme", "alley", "theme", "river"]], quiet: [6, 9], drums: 1, pad: 0.012 },
    am: { songs: [["theme", "alley"], ["theme", "noon"], ["river", "theme"]], quiet: [3, 5], drums: 1, pad: 0.018, duet: true },
  };

  const roll = (a, b) => a + random() * (b - a); // giống between, nhưng dùng may rủi có mã sẵn của nhạc
  const pick = (list) => list[Math.floor(random() * list.length)];

  // Hàm có dấu * chạy từng khúc: mỗi lần được gọi nó xếp xong một ô nhịp, báo ô đó dài bao nhiêu giây (yield)
  // rồi đứng chờ. tick() sẽ gọi lại khi gần tới ô kế tiếp.
  function* songs(piece, style) {
    for (let turn = 0; ; turn = (turn + Math.ceil(random() * (style.songs.length - 1))) % style.songs.length) {
      const night = scene.time === "khuya" || scene.time === "tat";
      const song = {
        style,
        // Ba giọng này đều có nốt sol và nốt đô, nên tiếng ting ting lúc nào cũng hợp với nhạc.
        key: style.pad ? 0 : pick([0, -2, -5]),
        beat: 60 / (night ? roll(58, 63) : roll(65, 71)),
        drums: !night && random() < style.drums,
        soft: night ? 0.75 : 1,
      };
      for (const name of style.songs[turn]) yield* section(piece, TUNES[name], song);
      yield roll(...style.quiet);
    }
  }

  function* section(piece, tune, song) {
    const chords = tune.chords.split(" ");
    const bars = tune.lead.split(" ");
    const how = { bau: !song.style.duet && random() < 0.35, up: random() < 0.6 ? 12 : 0, comp: Math.floor(random() * 3) };
    for (let bar = 0; bar < 8; bar++) {
      const at = piece.at;
      // Nửa phách sau tới trễ một chút (đánh lơi) và tay người không bao giờ đều tăm tắp.
      const when = (slot) => at + (Math.floor(slot / 2) + (slot % 2) * 0.58) * song.beat + random() * 0.014;
      playChord(piece.out, CHORDS[chords[bar]].map((midi) => midi + song.key), when, song, how.comp);
      if (song.drums) playDrums(piece.out, when);
      playLead(piece.out, bars[bar], when, song, how, bar);
      yield song.beat * 4;
    }
  }

  function playChord(out, [bass, ...hand], when, song, comp) {
    const long = song.beat * 4;
    const vol = 0.05 * song.soft;
    tone(out, { at: when(0), hz: hzOf(bass < 36 ? bass + 12 : bass), type: "triangle", vol: 0.13 * song.soft, attack: 0.015, hold: long * 0.4, decay: long * 0.6 });
    if (comp === 2) {
      [0, 2, 3, 5].forEach((slot, i) => keys(out, when(slot), hand[i], vol * 1.2, long * 0.8));
    } else {
      hand.forEach((midi, i) => keys(out, when(0) + i * 0.022, midi, vol, long));
      if (comp === 1) hand.slice(2).forEach((midi) => keys(out, when(5), midi, vol * 0.6, long * 0.5));
    }
    // Lớp đệm dày thêm cho trang đầu và cảnh sum họp
    if (song.style.pad) hand.forEach((midi, i) => tone(out, { at: when(0), hz: hzOf(midi) * (i % 2 ? 1.003 : 0.997), type: "triangle", vol: song.style.pad, attack: 1, hold: long * 0.5, decay: long, pan: i % 2 ? 0.6 : -0.6 }));
  }

  // Trống rất nhỏ, như có ai gõ nhẹ lên mặt bàn.
  function playDrums(out, when) {
    for (const slot of [0, 5]) tone(out, { at: when(slot), hz: 105, to: 48, vol: slot ? 0.09 : 0.14, decay: 0.24 });
    for (const slot of [2, 6]) hiss(out, { at: when(slot), hz: 1900, vol: 0.035, attack: 0.012, decay: 0.2 });
    for (const slot of [1, 3, 5, 7]) if (random() < 0.7) hiss(out, { at: when(slot), type: "highpass", hz: 5000, vol: 0.012, decay: 0.06 });
  }

  function playLead(out, bar, when, song, how, index) {
    const vol = 0.32 * song.soft;
    // Đàn tranh hay vuốt một chuỗi nốt trước khi vào câu.
    if (index === 4 && !how.bau && random() < 0.5) for (let i = 0; i < 6; i++) pluck(out, when(0) - 0.3 + i * 0.045, note(i) + song.key + how.up, vol * 0.25);
    [...bar].forEach((sign, slot) => {
      if (sign === ".") return;
      if (slot % 2 && slot > 1 && random() < 0.15) return; // lâu lâu bỏ một nốt phụ, để câu nhạc không lặp y chang
      const length = bar.slice(slot + 1).search(/\d/) + 1 || 8 - slot; // ngân tới nốt kế tiếp
      const midi = note(Number(sign)) + song.key;
      const from = random() < (length > 2 ? 0.45 : 0.12) ? -2 : 0;
      const loud = vol * (slot % 4 ? 0.8 : 1) * roll(0.85, 1);
      if (how.bau) bau(out, when(slot), midi, loud * 0.25, Math.max(1, length * song.beat * 0.6), -2);
      else pluck(out, when(slot), midi + how.up, loud, from, length > 2 ? 0.3 : 0);
      if (song.style.duet && length > 3) bau(out, when(slot) + song.beat, midi, loud * 0.18, length * song.beat * 0.6, -2);
      // Câu đang ngân dài thì thả vài nốt đáp lại, nhỏ như tiếng vọng.
      if (length > 6 && random() < 0.6) [0, 1, 2].forEach((i) => pluck(out, when(3 + i), note(Number(sign) + 2 + i) + song.key, loud * 0.35));
    });
  }

  // Lúc căng: nền trầm hai nốt sát nhau nên tiếng cứ chao, nhịp đập dồn dần, và vài nốt chỏi.
  // Nhịp chậm hơn nhịp tim để không giẫm lên hiệu ứng heartbeat mà game cho kêu cùng lúc.
  function* dread(piece) {
    let gap = 2.4;
    for (let beat = 0; ; beat++) {
      const { out, at } = piece;
      tone(out, { at, hz: 70, to: 46, vol: 0.2, attack: 0.015, decay: 0.4 });
      tone(out, { at, hz: 140, to: 92, type: "triangle", vol: 0.06, attack: 0.015, decay: 0.25 });
      if (beat % 3 === 0) {
        for (const hz of [73.4, 74.1, 110.6]) tone(out, { at, hz, type: "sawtooth", filters: [filter("lowpass", 330)], vol: 0.055, attack: 2.5, hold: 3, decay: 6, pan: between(-0.5, 0.5) });
        tone(out, { at: at + 1, hz: 311, to: pick([293.7, 329.6]), vol: 0.016, attack: 2.5, hold: 1, decay: 5, pan: 0.5 });
      }
      if (beat % 4 === 2) pluck(out, at + gap / 2, pick([50, 51, 56, 57]), 0.17, 1.5, 0.6);
      if (beat % 7 === 5) bau(out, at, pick([75, 80]), 0.03, 4, 3);
      gap = Math.max(1.7, gap - 0.02);
      yield gap;
    }
  }

  // Đổi bản nhạc khi cảnh đổi: bài cũ nhỏ dần rồi gỡ ra, bài mới lên trên một ống riêng.
  function chooseMusic() {
    let name = scene.mood === "binh" && scene.place === "title" ? "title" : scene.mood;
    if (name === "im" || !setting("sound") || !volume("musicVol")) name = null;
    if (name === (piece?.name ?? null)) return;
    if (piece) {
      const { out } = piece;
      glide(out.gain, 0);
      setTimeout(() => out.disconnect(), 15000); // chờ các nốt đã xếp kêu hết rồi mới gỡ
      piece = null;
    }
    if (!name) return;
    const out = new GainNode(ctx, { gain: 0 });
    out.connect(bus.tape);
    glide(out.gain, 1);
    piece = { name, out, at: ctx.currentTime + (name === "binh" ? 4 : 0.3) }; // bình thường thì để xóm yên một chút rồi nhạc mới vào
    piece.bars = name === "cang" ? dread(piece) : songs(piece, STYLES[name]);
  }

  // ---------- Bật máy ----------

  // Chạy đều bốn lần mỗi giây: xếp trước những tiếng sắp tới.
  function tick() {
    if (ctx.state !== "running") return;
    const soon = ctx.currentTime + AHEAD;
    Object.values(layers).forEach((layer) => runLayer(layer, soon));
    while (piece?.at < soon) {
      piece.at = Math.max(piece.at, ctx.currentTime + 0.05);
      piece.at += piece.bars.next().value;
    }
  }

  function open() {
    ctx = new AudioContext();
    noise = makeBuffer(3, fillNoise);
    record(); // thu giọng luôn từ đầu, để câu thoại đầu tiên không bị khựng
    drops = makeBuffer(6, fillDrops);
    drift = makeBuffer(20, fillDrift, 8000);
    bauWave = new PeriodicWave(ctx, { imag: [0, 1, 0.42, 0.16, 0.07, 0.03] });
    strings = {};
    random = makeRandom(417); // số nhà của con hẻm
    buildBuses();
    layers = Object.fromEntries(Object.entries(LAYERS).map(([name, layer]) => {
      const gain = new GainNode(ctx, { gain: 0 });
      gain.connect(bus[layer.out]);
      return [name, { ...layer, gain, level: 0, next: 0, nodes: null }];
    }));
    try { loadRing(localStorage.getItem(RING_KEY)); } catch { /* không đọc được thì dùng chuông có sẵn */ }
    applyScene();
    setInterval(tick, 250);
  }

  // Trình duyệt chỉ cho phát tiếng sau khi người chơi chạm hoặc bấm phím.
  // Có pointerup vì trên điện thoại, nhấc ngón tay lên mới được tính là một cú chạm.
  function wake() {
    try {
      if (!ctx) open();
      if (ctx.state !== "running" && !document.hidden) ctx.resume().catch(() => {});
    } catch {
      // Máy không có loa hoặc trình duyệt quá cũ: chơi không tiếng, khỏi thử lại
      ctx = null;
      TOUCHES.forEach((type) => removeEventListener(type, wake, true));
    }
  }
  const TOUCHES = ["pointerdown", "pointerup", "keydown"];
  TOUCHES.forEach((type) => addEventListener(type, wake, true));
  document.addEventListener("visibilitychange", () => {
    if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
  });

  return {
    play,
    speak,
    hush,
    stopRing,
    setRing,
    hasOwnRing: () => !!ownRing,
    scene(change) {
      if (Object.keys(change).every((key) => scene[key] === change[key])) return;
      Object.assign(scene, change);
      if (ctx) applyScene();
    },
    refresh() {
      if (ctx) applyScene();
    },
  };
})();
