// Con Abi: bộ xương, da lông và mọi cử động. File này chỉ lo "nhìn ra con chó thật",
// còn đi đâu, nghe lời ai thì world.js quyết.
//
// Cách làm: một dáng chỉ là vài chục con số (hông cao bao nhiêu, bốn bàn chân đặt ở đâu...).
// Mỗi con số gắn vào một cái lò xo, đổi dáng là lò xo kéo từ số cũ qua số mới nên cử động có đà, có nhún.
// Có chỗ đặt bàn chân rồi thì máy tự tính đầu gối gập ra sao, nhờ vậy chân không bao giờ rời khỏi thân.

const Dog = (() => {
  if (!window.THREE) return null;
  const { bake, at, pill, orb } = People;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  // Màu lông lấy theo Abi ngoài đời: lưng đen, má và chân nâu, yếm trắng
  const [FUR, TAN, CREAM, WHITE, PINK, INK] = ["#2c292b", "#b78a5e", "#dcc3a0", "#efe9df", "#e88791", "#0e0b0b"];
  const paintOf = Object.fromEntries(Object.entries({ FUR, TAN, CREAM, WHITE, DUSK: "#4a4446" }).map(([k, v]) => [k, new THREE.Color(v)]));
  const { PI } = Math;
  const mix = (a, b, k) => a + (b - a) * k;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const ease = (k) => k * k * (3 - 2 * k);
  const fade = (a, b, n) => ease(clamp((n - a) / (b - a), 0, 1)); // 0 khi n ở a, 1 khi n ở b
  const shade = new THREE.Color();
  // Pha màu: bắt đầu từ màu đen, rồi phủ từng lớp [màu, đậm bao nhiêu]
  const coat = (...layers) => { shade.copy(paintOf.FUR); for (const [name, k] of layers) shade.lerp(paintOf[name], clamp(k, 0, 1)); return shade; };

  // ---------- Dáng ----------
  // hipY hipZ: hông. cheY cheZ: ngực. nekY nekZ: đầu nằm cách ngực bao xa. nod: cúi (+) ngửa (-). tilt: nghiêng đầu.
  // roll: lật ngang cả thân. bend: uốn thân qua một bên. flat: cẳng chân sau áp xuống đất.
  // fl fr: chân trước trái, phải. hl hr: chân sau. Mỗi chân [ngang, cao, dọc]. tail: đuôi vểnh. lid: mắt nhắm. jaw: há miệng. ear: tai cụp.
  const STAND = {
    hipY: 0.3, hipZ: -0.16, cheY: 0.315, cheZ: 0.13, nekY: 0.18, nekZ: 0.115, nod: 0, tilt: 0, roll: 0, bend: 0, flat: 0, tail: 0.95, lid: 0, jaw: 0.12, ear: 0, tongue: 0,
    flX: 0.075, flY: 0, flZ: 0.155, frX: -0.075, frY: 0, frZ: 0.155, hlX: 0.078, hlY: 0, hlZ: -0.195, hrX: -0.078, hrY: 0, hrZ: -0.195,
  };
  const SIT = { hipY: 0.128, hipZ: -0.12, cheY: 0.3, cheZ: 0.035, nekY: 0.19, nekZ: 0.07, flat: 1, tail: 0.5, flX: 0.082, frX: -0.082, flZ: 0.105, frZ: 0.105, hlX: 0.165, hrX: -0.165, hlZ: 0.035, hrZ: 0.035 };
  const LIE = { hipY: 0.118, hipZ: -0.19, cheY: 0.142, cheZ: 0.12, nekY: 0.18, nekZ: 0.12, flat: 1, tail: 0.1, flX: 0.095, frX: -0.095, flZ: 0.33, frZ: 0.33, hlX: 0.17, hrX: -0.17, hlZ: -0.05, hrZ: -0.05 };
  const BACK = { hipY: 0.118, hipZ: -0.16, cheY: 0.13, cheZ: 0.13, nekY: 0.02, nekZ: 0.21, nod: -0.25, roll: PI, tail: 0.1, jaw: 0.6, tongue: 0.8, flX: 0.07, frX: -0.07, flY: -0.085, frY: -0.085, flZ: 0.2, frZ: 0.2, hlX: 0.12, hrX: -0.12, hlY: -0.1, hrY: -0.1, hlZ: -0.24, hrZ: -0.24 };
  const POSES = {
    dung: {},
    ngoi: SIT,
    battay: { ...SIT, flX: 0.085, flY: 0.19, flZ: 0.255, tilt: 0.22, roll: 0.07, jaw: 0.35, tail: 0.4 },
    nam: LIE,
    ngu: { ...LIE, nekY: -0.035, nekZ: 0.215, nod: 0.12, lid: 1, jaw: 0, ear: 0.7, bend: 0.35, tail: -0.1 },
    lan: BACK,
    chet: { hipY: 0.108, hipZ: -0.17, cheY: 0.125, cheZ: 0.13, nekY: 0.0, nekZ: 0.215, roll: PI / 2, tail: 0, lid: 1, jaw: 0.7, tongue: 1, ear: 0.6, flY: -0.13, frY: -0.13, flZ: 0.27, frZ: 0.2, hlY: -0.12, hrY: -0.12, hlZ: -0.33, hrZ: -0.26 },
    xin: { hipY: 0.13, hipZ: -0.05, cheY: 0.385, cheZ: -0.025, nekY: 0.2, nekZ: 0.05, flat: 1, tail: 0.2, tilt: 0.12, jaw: 0.35, flX: 0.075, frX: -0.075, flY: 0.27, frY: 0.27, flZ: 0.14, frZ: 0.14, hlX: 0.13, hrX: -0.13, hlZ: 0.08, hrZ: 0.08 },
    an: { cheY: 0.265, nekY: -0.095, nekZ: 0.21, nod: 0.75, tail: 0.6, flZ: 0.2, frZ: 0.13 },
    hit: { cheY: 0.26, nekY: -0.115, nekZ: 0.21, nod: 0.6, tail: 0.5, flZ: 0.21, frZ: 0.12, jaw: 0 },
    sua: { cheY: 0.33, cheZ: 0.12, nekY: 0.2, nekZ: 0.13, nod: -0.12, tail: 1.3, flX: 0.085, frX: -0.085, hlZ: -0.24, hrZ: -0.24 },
    moi: { hipY: 0.315, hipZ: -0.15, cheY: 0.15, cheZ: 0.13, nekY: 0.2, nekZ: 0.1, tail: 1.5, jaw: 0.6, tongue: 0.5, flZ: 0.33, frZ: 0.33, flX: 0.095, frX: -0.095 },
    duoi: { hipY: 0.31, hipZ: -0.17, cheY: 0.145, cheZ: 0.1, nekY: 0.17, nekZ: 0.13, nod: -0.5, tail: 1.3, jaw: 1, tongue: 0.7, lid: 0.9, ear: 0.6, flZ: 0.36, frZ: 0.36, hlZ: -0.21, hrZ: -0.21 },
    gai: { ...SIT, tilt: -0.5, nod: 0.15, bend: -0.35, lid: 0.9, hrX: -0.13, hrY: 0.3, hrZ: 0.07, roll: 0.12, jaw: 0.3 },
    xoay: { bend: 1.05, jaw: 0.5, tail: 0.5 },
    run: { lid: 0.8, ear: 0.2 },
  };
  // Con chó thật không bật từ nằm lên đứng: nó chống chân trước ngồi dậy rồi mới đứng, nằm xuống thì ngược lại.
  // LEVEL: 0 là đứng, 1 ngồi, 2 nằm, 3 lật ngửa. Đi từ mức này qua mức kia thì phải ghé mấy dáng ở giữa.
  const LEVEL = { ngoi: 1, battay: 1, gai: 1, xin: 1, nam: 2, ngu: 2, lan: 3, chet: 3 }, BETWEEN = [, "ngoi", "nam"];
  function stepsTo(from, to) {
    let a = LEVEL[from] ?? 0;
    const b = LEVEL[to] ?? 0, list = [];
    if (to === "chet") return list; // giả chết thì đổ cái rầm mới hay
    while (Math.abs(b - a) > 1) (a += Math.sign(b - a)), list.push(BETWEEN[a]);
    return list;
  }
  const KEYS = Object.keys(STAND);
  const FEET = ["fl", "fr", "hl", "hr"];

  // ---------- Bước chân ----------
  // off: mỗi chân lệch nhịp bao nhiêu. duty: bao nhiêu phần của một nhịp thì chân chạm đất. lift: nhấc cao. long: một nhịp đi được mấy mét
  const GAITS = {
    di: { off: { hl: 0, fl: 0.25, hr: 0.5, fr: 0.75 }, duty: 0.62, lift: 0.055, long: 0.46 },
    chay: { off: { hl: 0, fr: 0, hr: 0.5, fl: 0.5 }, duty: 0.46, lift: 0.085, long: 0.74 },
    phi: { off: { hl: 0, hr: 0.09, fl: 0.47, fr: 0.56 }, duty: 0.27, lift: 0.12, long: 1.4 },
  };
  function footfall(gait, foot, phase, long) {
    const p = (((phase + gait.off[foot]) % 1) + 1) % 1, reach = (gait.duty * long) / 2;
    if (p < gait.duty) return [reach * (1 - (2 * p) / gait.duty), 0]; // đang chống: chân lùi đúng bằng quãng thân đi tới, nên không trượt
    const s = (p - gait.duty) / (1 - gait.duty);
    return [reach * (2 * ease(s) - 1), gait.lift * Math.sin(PI * s)];
  }

  // ---------- Da lông: ống mềm bọc quanh xương, dựng lại mỗi khung hình ----------
  function sleeve(rings, sides, radius, paint) {
    const n = rings * sides, position = new Float32Array(n * 3), normal = new Float32Array(n * 3), color = new Float32Array(n * 3), index = [];
    const tone = new THREE.Color();
    for (let r = 0; r < rings; r++) for (let s = 0; s < sides; s++) {
      tone.set(paint(r / (rings - 1), (s / sides) * PI * 2)).toArray(color, (r * sides + s) * 3);
      if (r < rings - 1) { const a = r * sides + s, b = r * sides + ((s + 1) % sides); index.push(a, a + sides, b, b, a + sides, b + sides); }
    }
    const g = new THREE.BufferGeometry();
    for (const [k, list] of [["position", position], ["normal", normal], ["color", color]]) g.setAttribute(k, new THREE.BufferAttribute(list, 3));
    g.setIndex(index);
    const mesh = bake([]);
    mesh.geometry = g;
    mesh.frustumCulled = false;
    const [c, t, up, a, b] = [V(), V(), V(), V(), V()];
    const spline = (pts, u, out) => {
      const i = Math.min(pts.length - 2, Math.floor(u)), k = u - i;
      const [p0, p1, p2, p3] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      for (const ax of ["x", "y", "z"]) out[ax] = 0.5 * (2 * p1[ax] + (p2[ax] - p0[ax]) * k + (2 * p0[ax] - 5 * p1[ax] + 4 * p2[ax] - p3[ax]) * k * k + (3 * p1[ax] - p0[ax] - 3 * p2[ax] + p3[ax]) * k ** 3);
      return out;
    };
    // pts: các khớp xương. side: hướng ngang của thân
    mesh.wrap = (pts, side) => {
      const last = pts.length - 1;
      for (let r = 0; r < rings; r++) {
        const k = r / (rings - 1), u = k * last;
        spline(pts, u, c);
        spline(pts, Math.min(last, u + 0.05), a);
        spline(pts, Math.max(0, u - 0.05), b);
        t.subVectors(a, b).normalize();
        a.copy(side).addScaledVector(t, -side.dot(t));
        if (a.lengthSq() < 0.02) a.set(0, 1, 0).addScaledVector(t, -t.y);
        a.normalize();
        up.crossVectors(t, a);
        const [rx, ry] = radius(k);
        for (let s = 0; s < sides; s++) {
          const w = (s / sides) * PI * 2, cx = Math.cos(w), sy = Math.sin(w), i = (r * sides + s) * 3;
          for (const [q, ax] of [[0, "x"], [1, "y"], [2, "z"]]) {
            position[i + q] = c[ax] + a[ax] * cx * rx + up[ax] * sy * ry;
            normal[i + q] = a[ax] * cx + up[ax] * sy + (r === 0 ? -t[ax] * 2 : r === rings - 1 ? t[ax] * 2 : 0);
          }
          const len = Math.hypot(normal[i], normal[i + 1], normal[i + 2]);
          for (let q = 0; q < 3; q++) normal[i + q] /= len;
        }
      }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    };
    mesh.point = spline;
    return mesh;
  }
  const table = (rows) => (k) => {
    let i = 1;
    while (i < rows.length - 1 && rows[i][0] < k) i++;
    const [a, b] = [rows[i - 1], rows[i]], s = clamp((k - a[0]) / (b[0] - a[0]), 0, 1), e = ease(s);
    return [mix(a[1], b[1], e), mix(a[2] ?? a[1], b[2] ?? b[1], e)];
  };

  function make(scene) {
    const g = new THREE.Group(), all = new THREE.Group();
    g.add(all);
    scene.add(g);

    // Thân: mông, hông, bụng, ngực, cổ, gáy
    const body = sleeve(40, 30, table([[0, 0.012], [0.03, 0.05], [0.09, 0.095, 0.1], [0.2, 0.118, 0.12], [0.42, 0.117, 0.116], [0.6, 0.124, 0.134], [0.75, 0.104, 0.112], [0.88, 0.088, 0.09], [0.94, 0.08, 0.08], [1, 0.045, 0.045]]), (k, w) => {
      const low = -Math.sin(w), rough = Math.sin(k * 55 + w * 3) * 0.05; // low: 1 là bụng, -1 là lưng
      return coat(["TAN", fade(0.3, 0.5, low + rough) * fade(0.5, 0.58, k) * fade(0.78, 0.7, k)], ["CREAM", fade(0.62, 0.9, low) * fade(0.86, 0.95, k)], ["TAN", fade(0.62, 0.85, low + rough) * fade(0.08, 0.16, k)], ["CREAM", fade(0.78, 0.96, low) * fade(0.18, 0.3, k)], ["WHITE", fade(0.93 - 0.2 * fade(0.95, 0.7, k), 1.0 - 0.14 * fade(0.95, 0.7, k), low + rough) * fade(0.52, 0.6, k)]);
    });
    const legs = FEET.map((f, i) => sleeve(18, 16, f[0] === "f" ? table([[0, 0.02], [0.1, 0.055, 0.062], [0.33, 0.045, 0.05], [0.62, 0.034], [0.9, 0.031], [1, 0.03]]) : table([[0, 0.02], [0.1, 0.066, 0.088], [0.32, 0.056, 0.07], [0.6, 0.034, 0.038], [0.9, 0.03], [1, 0.03]]),
      // Mặt ngoài chân đen tới khuỷu, mặt trong và cẳng chân nâu
      (k, w) => coat(["TAN", fade(0.5, 0.68, k + (i % 2 ? 1 : -1) * Math.cos(w) * 0.2 + 0.04)])));
    const tail = sleeve(14, 12, table([[0, 0.034], [0.35, 0.04], [0.75, 0.036], [0.93, 0.02], [1, 0.004]]), () => paintOf.FUR);
    all.add(body, ...legs, tail);
    const paws = FEET.map(() => {
      const p = bake([[orb(0.038, 18), TAN, at(0, 0, 0.01, { sy: 0.72, sz: 1.25 })], ...[-1.5, -0.5, 0.5, 1.5].flatMap((s) => [
        [orb(0.0155, 12), CREAM, at(s * 0.0165, -0.006, 0.05 - Math.abs(s) * 0.006, { sy: 0.95, sz: 1.15 })],
        [orb(0.0045, 6), INK, at(s * 0.0165, -0.012, 0.067 - Math.abs(s) * 0.006, { sz: 1.6 })],
      ])]);
      all.add(p);
      return p;
    });

    // Đầu. Gốc nằm ở giữa sọ, mặt quay về +z
    const head = new THREE.Group(), jaw = new THREE.Group(), tongue = new THREE.Group();
    all.add(head);
    const lump = (r, color, x, y, z, s = {}) => [orb(r, 20), color, at(x, y, z, s)];
    // Nặn đầu: mỗi quả trứng [x, y, z, rx, ry, rz] là một cục đất, blend trộn chúng dính liền nhau.
    // Từ giữa đầu bắn tia ra mọi hướng, chạm mặt đất sét ở đâu thì đặt một điểm ở đó.
    const egg = ([x, y, z, a, b, c], p) => { const u = (p.x - x) / a, v = (p.y - y) / b, w = (p.z - z) / c, k = Math.hypot(u, v, w); return (k * (k - 1)) / (Math.hypot(u / a, v / b, w / c) || 1); };
    const blend = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return mix(b, a, h) - k * h * (1 - h); };
    const CLAY = [[0, 0.018, -0.008, 0.113, 0.099, 0.107], [0.05, -0.022, 0.018, 0.058, 0.052, 0.062], [-0.05, -0.022, 0.018, 0.058, 0.052, 0.062], [0, -0.02, 0.1, 0.045, 0.034, 0.064], [0, 0.006, 0.08, 0.032, 0.027, 0.06]];
    const clay = (p) => CLAY.map((e) => egg(e, p)).reduce((a, b) => blend(a, b, 0.032));
    // Mép miệng: đi từ giữa mõm vòng ra tới má và cong lên, nên ngậm miệng cũng thấy cười. turn: quay ngang bao nhiêu, WIDE là khóe miệng
    const WIDE = 0.86, lipAt = (turn) => { const k = Math.min(1, Math.abs(turn) / WIDE); return -0.25 - 0.06 * Math.sin(k * PI * 0.8) + 0.17 * k ** 3; };
    const [ray, probe] = [V(), V()];
    // Điểm trên mặt đất sét khi nhìn từ giữa đầu theo hướng (turn, lift), nhô ra thêm out
    function onFace(turn, lift, out = 0) {
      ray.set(Math.sin(turn) * Math.cos(lift), Math.sin(lift), Math.cos(turn) * Math.cos(lift));
      let [near, far] = [0, 0.3];
      for (let n = 0; n < 18; n++) { const half = (near + far) / 2; clay(probe.copy(ray).multiplyScalar(half)) < 0 ? (near = half) : (far = half); }
      return V().copy(ray).multiplyScalar(near + out);
    }
    // Da mặt là một tấm lưới liền, chỉ rạch đúng một đường ở miệng. Há miệng thì phần da dưới đường rạch xoay xuống quanh khớp hàm (HINGE),
    // càng gần khóe miệng và cổ họng càng xoay ít, nên da giãn ra chứ không hở mối nối.
    const HINGE = V(0, -0.02, 0.028), OPEN = 0.48, MOUTH_COLS = 56, COLS = 128, UP = 46, DOWN = 34;
    const pull = (q) => fade(WIDE, WIDE * 0.45, Math.abs(Math.atan2(q.x, q.z))) * fade(-0.005, 0.045, q.z);
    const drop = (q, k) => q.sub(HINGE).applyAxisAngle(V(1, 0, 0), OPEN * k).add(HINGE);
    const columns = Array.from({ length: COLS }, (_, i) => (i <= MOUTH_COLS ? ((i / MOUTH_COLS) * 2 - 1) * WIDE : WIDE + ((i - MOUTH_COLS) / (COLS - MOUTH_COLS)) * 2 * (PI - WIDE)));
    const slit = (turn) => lipAt(Math.min(WIDE, Math.abs(turn > PI ? turn - 2 * PI : turn)));
    const shape = (pos, idx) => { const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos.flatMap((q) => [q.x, q.y, q.z]), 3)).setIndex(idx); g.computeVertexNormals(); return g; };
    function skin(k) { // k: há bao nhiêu
      const pos = [], idx = [], row = (r, c) => (r === UP + 1 && !(c % COLS > 0 && c % COLS < MOUTH_COLS) ? UP : r) * COLS + (c % COLS);
      for (let r = 0; r <= UP + 1 + DOWN; r++) for (const turn of columns) {
        const low = r > UP, v = low ? ((r - UP - 1) / DOWN) ** 1.5 : ((UP - r) / UP) ** 1.4, q = onFace(turn, mix(slit(turn), low ? -PI / 2 : PI / 2, v));
        pos.push(low && k ? drop(q, k * pull(q)) : q);
      }
      for (let r = 0; r < UP + 1 + DOWN; r++) if (r !== UP) for (let c = 0; c < COLS; c++) idx.push(row(r, c), row(r + 1, c), row(r, c + 1), row(r, c + 1), row(r + 1, c), row(r + 1, c + 1));
      return shape(pos, idx);
    }
    const edge = (k, out = 0, up = 0) => columns.slice(0, MOUTH_COLS + 1).map((turn) => { const q = onFace(turn, lipAt(turn) + up, out); return k ? drop(q, k * pull(q)) : q; });
    function throat(k) { // lòng miệng: cái túi may dính vô hai mép
      const [top, low] = [edge(0), edge(k)], rows = 12, pos = [], idx = [], n = MOUTH_COLS + 1, deep = V(0, -0.024, 0.036);
      for (let r = 0; r <= rows; r++) for (let c = 0; c < n; c++) pos.push(top[c].clone().lerp(low[c], r / rows).lerp(deep, 0.72 * Math.sin((r / rows) * PI) ** 0.7 * fade(0, 0.25, 1 - Math.abs((c / MOUTH_COLS) * 2 - 1))));
      for (let r = 0; r < rows; r++) for (let c = 0; c < n - 1; c++) idx.push(r * n + c, r * n + c + 1, (r + 1) * n + c, (r + 1) * n + c, r * n + c + 1, (r + 1) * n + c + 1);
      return shape(pos, idx);
    }
    function lip(k, r) { // viền môi đen, nhỏ dần về hai khóe
      const line = new THREE.CatmullRomCurve3(edge(k, -0.0008)), g = new THREE.TubeGeometry(line, 80, r, 8), P = g.attributes.position, mid = V(), q = V();
      for (let i = 0; i < P.count; i++) { const u = Math.floor(i / 9) / 80; q.fromBufferAttribute(P, i).lerp(line.getPointAt(u, mid), 1 - Math.min(1, Math.sin(u * PI) * 2.6 + 0.12)); P.setXYZ(i, q.x, q.y, q.z); }
      return g;
    }
    // Nặn hai lần, lúc ngậm và lúc há, rồi để card đồ họa pha giữa hai bản
    function flesh(make) {
      const [shut, wide] = [bake(make(0)), bake(make(1)).geometry.attributes];
      shut.geometry.morphAttributes = { position: [wide.position], normal: [wide.normal] };
      shut.updateMorphTargets();
      return shut;
    }
    const face = (x, y, z) => {
      const side = Math.abs(x);
      // Má nâu: từ mép miệng vồng lên cạnh ngoài mắt, vòng xuống dưới tai
      const top = -0.02 + 0.042 * fade(0.055, 0.1, side) * fade(-0.06, 0.03, z);
      const cheek = fade(top + 0.009, top - 0.009, y) * fade(0.03, 0.05, side) * fade(-0.07, -0.03, z) * fade(0.125, 0.095, z);
      const brow = fade(0.0155, 0.0105, Math.hypot(side - 0.036 - (y - 0.07) * 0.35, (y - 0.072) * 0.9));
      const color = coat(["DUSK", fade(0.07, 0.12, z) * 0.55], ["TAN", cheek], ["CREAM", fade(-0.045, -0.075, y) * fade(-0.03, 0.02, z)], ["WHITE", fade(-0.07, -0.088, y) * fade(-0.03, 0.0, z)], ["TAN", brow * fade(0.03, 0.05, z)]);
      // Hàm dưới: giữa cằm kem, hai bên nâu
      const turn = Math.abs(Math.atan2(x, z)), chin = fade(0.012, -0.012, Math.atan2(y, Math.hypot(x, z)) - slit(turn)) * fade(WIDE, WIDE * 0.8, turn);
      return color.lerp(paintOf.TAN, chin * fade(-0.085, -0.06, y)).lerp(paintOf.CREAM, chin * fade(0.045, 0.02, side));
    };
    const jawSkin = flesh((k) => [[skin(k), face], [throat(k), "#6b1f2e"], [lip(0, 0.0026), INK], [lip(k, 0.003), INK]]);
    head.add(jawSkin, bake([
      lump(0.0205, INK, 0, 0.003, 0.159, { sx: 1.18, sy: 0.82, sz: 0.72 }),
      ...[-1, 1].map((s) => lump(0.0048, "#000000", s * 0.009, 0, 0.173, { sy: 0.75, sz: 0.5 })),
      [orb(0.0055, 8), "#ffffff", at(-0.006, 0.0135, 0.1675, { sx: 1.6, sy: 0.6, sz: 0.6 })],
      [new THREE.CapsuleGeometry(0.0017, 0.013, 3, 6), INK, at(0, -0.0235, 0.1625, { rx: 0.12 })],
    ]));
    // Lưỡi: một dải mềm. Lúc thở thì vắt qua môi dưới rồi rũ xuống, lúc thôi thì rút vô nằm trong hàm
    const lick = (pts) => {
      const line = new THREE.CatmullRomCurve3(pts.map(([y, z]) => V(0, y, z))), pos = [], idx = [], [ns, nr] = [26, 16], dir = V(), mid = V();
      for (let i = 0; i <= ns; i++) {
        const u = i / ns, wide = 0.0235 * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.72) / 0.28) ** 2)) * mix(0.55, 1, fade(0.15, 0.7, u));
        line.getPoint(u, mid); line.getTangent(u, dir);
        for (let r = 0; r < nr; r++) { const a = (r / nr) * PI * 2, side = Math.cos(a), up = Math.sin(a) * 0.0052 * (wide > 0.004 ? 1 : 0.3) - (Math.sin(a) > 0 ? 0.0022 * (1 - side * side) ** 6 : 0); pos.push(V(side * wide, mid.y + dir.z * up, mid.z - dir.y * up)); }
      }
      for (let i = 0; i < ns; i++) for (let r = 0; r < nr; r++) { const a = i * nr + r, b = i * nr + ((r + 1) % nr); idx.push(a, a + nr, b, b, a + nr, b + nr); }
      return shape(pos, idx);
    };
    jaw.position.copy(HINGE);
    tongue.add(flesh((k) => [[lick(k ? [[-0.024, 0.03], [-0.016, 0.07], [-0.0095, 0.108], [-0.012, 0.132], [-0.034, 0.1445], [-0.055, 0.143]] : [[-0.024, 0.03], [-0.022, 0.046], [-0.021, 0.06], [-0.021, 0.074], [-0.021, 0.086], [-0.021, 0.096]]), (x) => shade.set(PINK).multiplyScalar(mix(0.8, 1, fade(0.001, 0.004, Math.abs(x))))]]));
    jaw.add(tongue);
    head.add(jaw);
    // Mắt nằm trên mặt đất sét. Nhắm lại thì thành nét cong như đang cười chứ không sụp mí, để khỏi trông như đang giận
    // Tròng mắt sơn thẳng lên một quả cầu: con ngươi, vòng nâu (dưới sáng hơn trên), rồi viền đen
    const BROWN = new THREE.Color("#8a5426"), DARK = new THREE.Color(INK);
    const iris = (x, y, z) => { const a = Math.acos(clamp(z / 0.0255, -1, 1)); return shade.copy(DARK).lerp(BROWN, fade(0.6, 0.68, a) * fade(1.02, 0.92, a) * mix(0.35, 1, fade(0.012, -0.014, y))); };
    const eyes = [-1, 1].map((s) => {
      const eye = new THREE.Group(), ball = new THREE.Group(), smile = bake([[new THREE.TorusGeometry(0.019, 0.0034, 8, 18, PI * 0.8), "#b59d90", at(0, -0.008, 0.012, { rz: PI * 0.1 })]]);
      eye.position.copy(onFace(s * 0.55, 0.27, -0.0115));
      eye.rotation.set(-0.1, s * 0.36, 0);
      ball.add(bake([[new THREE.SphereGeometry(0.0255, 40, 40).rotateX(PI / 2), iris, at(0, 0, 0, { sy: 1.05 })], [orb(0.0066, 10), "#ffffff", at(-0.007, 0.01, 0.0222)], [orb(0.0032, 8), "#ffffff", at(0.0075, -0.0075, 0.0233)]]));
      smile.visible = false;
      eye.add(ball, smile);
      head.add(eye);
      return { ball, smile };
    });
    // Tai to, mỏng. Tai trái dựng đứng, tai phải xòe ngang: y chang Abi ngoài đời.
    // Mỗi tai là hai lớp vải (trong hồng, ngoài đen), uốn lại mỗi khung hình.
    const EU = 7, EV = 9;
    const ears = [1, -1].map((s) => {
      const ear = new THREE.Group(), n = EU * EV, pos = new Float32Array(n * 6), col = new Float32Array(n * 6), idx = [];
      for (let layer = 0; layer < 2; layer++) for (let v = 0; v < EV; v++) for (let u = 0; u < EU; u++) {
        const i = layer * n + v * EU + u, rim = Math.max(Math.abs((u / (EU - 1)) * 2 - 1), v / (EV - 1));
        (layer ? paintOf.FUR : shade.set("#b98f82").lerp(paintOf.FUR, fade(0.72, 0.98, rim))).toArray(col, i * 3);
        if (u < EU - 1 && v < EV - 1) { const [a, b, c, e] = [i, i + 1, i + EU, i + EU + 1]; layer ? idx.push(a, c, b, b, c, e) : idx.push(a, b, c, b, e, c); }
      }
      const shape = new THREE.BufferGeometry(), mesh = bake([]);
      shape.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      shape.setAttribute("color", new THREE.BufferAttribute(col, 3));
      shape.setIndex(idx);
      mesh.geometry = shape;
      mesh.frustumCulled = false;
      ear.position.set(s * 0.064, 0.076, -0.008);
      ear.add(mesh);
      head.add(ear);
      // curl: chóp tai gập ra sau bao nhiêu
      const bendEar = (curl) => {
        for (let v = 0, y = 0, z = 0; v < EV; v++) {
          const k = v / (EV - 1), a = curl * k * k * 1.4, w = 0.047 * (1 - k ** 1.5) * (1 + 0.35 * k) + 0.0004;
          if (v) (y += Math.cos(a) * 0.0165), (z -= Math.sin(a) * 0.0165);
          for (let u = 0; u < EU; u++) {
            const q = (u / (EU - 1)) * 2 - 1, cup = 0.026 * (q * q - 0.6) * (1 - k * 0.6);
            for (let layer = 0; layer < 2; layer++) { const i = (layer * n + v * EU + u) * 3; (pos[i] = q * w), (pos[i + 1] = y), (pos[i + 2] = z + cup - layer * 0.006 * (1 - q * q) * (1 - k)); }
          }
        }
        shape.attributes.position.needsUpdate = true;
        shape.computeVertexNormals();
      };
      bendEar(0);
      return { ear, bendEar, s, a: 0, v: 0 };
    });
    const mouth = new THREE.Group(); // chỗ ngậm bóng, ngậm dép
    head.add(mouth);

    // Đồ mua ở chợ: kính mát, nón lá, khăn đỏ. Mỗi lúc mặc một món
    const wears = { kinh: new THREE.Group(), nonla: new THREE.Group(), khan: new THREE.Group() };
    for (const s of [-1, 1]) {
      const lens = bake([[new THREE.CylinderGeometry(0.032, 0.032, 0.006, 24), "#15171c", at(0, 0, 0, { rx: PI / 2 })], [new THREE.TorusGeometry(0.032, 0.0042, 8, 26), "#e0a02c", at(0, 0, 0)], [orb(0.006, 8), "#cfe3f2", at(-0.011, 0.012, 0.004, { sz: 0.3 })]]);
      lens.position.copy(onFace(s * 0.55, 0.27, 0.014)), lens.rotation.set(-0.1, s * 0.36, 0);
      const arm = new THREE.CatmullRomCurve3([onFace(s * 0.95, 0.3, 0.012), onFace(s * 1.4, 0.36, 0.008), onFace(s * 1.75, 0.42, 0.004)]);
      wears.kinh.add(lens, bake([[new THREE.TubeGeometry(arm, 10, 0.0036, 6), "#e0a02c", at(0, 0, 0)]]));
    }
    wears.kinh.add(bake([[new THREE.CapsuleGeometry(0.0036, 0.016, 3, 6), "#e0a02c", at(...onFace(0, 0.36, 0.008).toArray(), { rz: PI / 2 })]]));
    wears.nonla.add(bake([[new THREE.ConeGeometry(0.125, 0.082, 30, 1, true), "#e6d3a0", at(0, 0.142, -0.012, { rx: -0.1 })], [new THREE.TorusGeometry(0.125, 0.004, 6, 34), "#c9a862", at(0, 0.101, -0.008, { rx: PI / 2 - 0.1 })]]));
    wears.nonla.children[0].material = wears.nonla.children[0].material.clone(), (wears.nonla.children[0].material.side = THREE.DoubleSide);
    wears.khan.add(bake([[new THREE.TorusGeometry(0.088, 0.02, 10, 30).scale(1, 1.02, 1), "#d8322f", at(0, 0, 0)], [new THREE.SphereGeometry(0.075, 16, 12).scale(0.95, 1.05, 0.3), "#d8322f", at(0, -0.075, 0.035, { rx: -0.5 })], ...[[-0.03, -0.07], [0.02, -0.1], [0.035, -0.055]].map(([x, y]) => [orb(0.008, 8), "#ffffff", at(x, y, 0.062, { sz: 0.4 })])]));
    head.add(wears.kinh, wears.nonla), all.add(wears.khan);
    const wear = (kind) => { for (const [k, o] of Object.entries(wears)) o.visible = k === kind; };
    wear("");

    // Tim bay, chữ z lúc ngủ, dấu chấm than
    const icon = (draw) => { const cv = document.createElement("canvas"); cv.width = cv.height = 64; draw(cv.getContext("2d")); const m = new THREE.CanvasTexture(cv); m.colorSpace = THREE.SRGBColorSpace; return m; };
    const heart = icon((c) => { c.fillStyle = "#ff4f6d"; c.strokeStyle = "#fff"; c.lineWidth = 5; c.beginPath(); c.moveTo(32, 56); c.bezierCurveTo(-6, 28, 12, 2, 32, 20); c.bezierCurveTo(52, 2, 70, 28, 32, 56); c.stroke(); c.fill(); });
    const word = (text, color) => icon((c) => { c.font = "900 52px system-ui, sans-serif"; c.textAlign = "center"; c.lineWidth = 8; c.strokeStyle = "#10261f"; c.strokeText(text, 32, 50); c.fillStyle = color; c.fillText(text, 32, 50); });
    const icons = { tim: heart, ngu: word("z", "#ffffff"), hoi: word("?", "#ffd23f"), a: word("!", "#ffd23f") };
    const bits = Array.from({ length: 18 }, () => {
      const it = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false }));
      it.visible = false;
      scene.add(it);
      return it;
    });
    let nextBit = 0;
    const tmp = V();
    function puff(kind, n = 1) {
      for (let i = 0; i < n; i++) {
        const it = bits[nextBit++ % bits.length], r = () => Math.random() - 0.5;
        head.getWorldPosition(it.position).add(tmp.set(r() * 0.24, 0.13 + Math.random() * 0.06, r() * 0.24));
        it.material.map = icons[kind];
        it.material.needsUpdate = true;
        Object.assign(it.userData, { age: -i * 0.09, vx: r() * 0.25, vy: 0.36 + Math.random() * 0.2, big: kind === "tim" ? 0.035 + Math.random() * 0.03 : 0.08, wave: Math.random() * 6 });
        it.visible = true;
        it.material.opacity = 0;
      }
    }

    // ---------- Lò xo ----------
    const q = { ...STAND }, vel = Object.fromEntries(KEYS.map((k) => [k, 0]));
    const me = { g, all, head, mouth, trick: "", left: 0, happy: 0, phase: 0, moving: 0, age: 0, turns: 0, hop: 0, hopV: 0, yaw: 0, pitch: 0, wag: 0, blink: 2, petZone: "", pet: 0, thump: 0, lastTrick: "", snore: 0, speed: 0, puff };
    me.wear = wear;
    me.jump = (power = 1.9) => { if (!me.hop && !me.squat && me.ready()) (me.leap = power), (me.squat = 0.13); }; // nhún xuống trước rồi mới bật
    me.path = [], me.asked = "", me.squat = 0, me.leap = 1;
    me.ready = () => !me.path.length && q.hipY > 0.25 && q.cheY > 0.25; // đã đứng hẳn dậy chưa, chưa đứng thì đừng bước

    const side = V(), P = Object.fromEntries("rump hip mid chest neck top".split(" ").map((k) => [k, V()]));
    const leg = FEET.map(() => [V(), V(), V(), V()]), tailPts = Array.from({ length: 5 }, () => V());
    const pole = V(), dir = V(), quat = new THREE.Quaternion(), quat2 = new THREE.Quaternion(), eul = new THREE.Euler(0, 0, 0, "YXZ"), look = V(), FRONT = V(0, 0, 1);

    // Hai khúc xương dài a và b nối A với C: tìm chỗ đặt khớp giữa, gập về phía pole
    function bendJoint(A, C, a, b, out) {
      dir.subVectors(C, A);
      let d = dir.length();
      dir.divideScalar(d || 1);
      const most = (a + b) * 0.995;
      if (d > most) (C.copy(A).addScaledVector(dir, most)), (d = most);
      d = Math.max(d, Math.abs(a - b) + 0.01);
      const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
      out.copy(pole).addScaledVector(dir, -pole.dot(dir)).normalize();
      return out.multiplyScalar(h).add(A).addScaledVector(dir, x);
    }

    // speed: đang chạy nhanh cỡ nào, spin: đang xoay nhanh cỡ nào, eye: điểm đang nhìn, idle: dáng lúc rảnh
    me.tick = (dt, t, { speed = 0, spin = 0, eye = null, idle = "dung", turning = false } = {}) => {
      if (!dt) return;
      const asked = speed > 0.15 || turning || me.hop || me.squat ? "dung" : me.trick || idle;
      if (asked !== me.asked) (me.path = stepsTo(me.lastTrick || "dung", asked)), (me.pause = 0.32), (me.asked = asked);
      if (me.path.length && (me.pause -= dt) < 0) me.path.shift(), (me.pause = 0.32);
      const name = me.path[0] ?? asked;
      if (name !== me.lastTrick) {
        if (me.lastTrick === "lan") me.turns++; // lăn xong thì lật tiếp cho trọn vòng, không lật ngược lại
        me.from = me.lastTrick;
        me.lastTrick = name;
        me.age = 0;
      }
      me.age += dt;
      const age = me.age, joy = me.happy > 0 ? 1 : 0, petting = me.pet;
      // Giả chết: loạng choạng nửa giây rồi mới ngã
      const pose = name === "chet" && age < 0.55 ? { ...(LEVEL[me.from] === 1 ? SIT : {}), roll: Math.sin(age * 11) * 0.16, tilt: 0.3, lid: 0.5 } : POSES[name] ?? {};
      const slow = name === "duoi" || name === "ngu" ? 0.4 : 1, stiff = 150 * slow, damp = 18.5 * Math.sqrt(slow);
      for (let left = dt; left > 0; left -= 0.012) {
        const h = Math.min(left, 0.012);
        for (const k of KEYS) {
          const goal = (pose[k] ?? STAND[k]) + (k === "roll" ? me.turns * PI * 2 : 0), soft = k === "roll" ? 0.42 : 1;
          vel[k] += ((goal - q[k]) * stiff * soft - vel[k] * damp * Math.sqrt(soft)) * h;
          q[k] += vel[k] * h;
        }
      }
      if (me.turns && Math.abs(q.roll - me.turns * PI * 2) < 0.05) (q.roll -= me.turns * PI * 2), (me.turns = 0);

      // Nhịp chân. Xoay tại chỗ cũng phải bước
      const pace = name === "xoay" ? 1.25 : Math.max(speed, Math.abs(spin) * 0.13);
      me.moving += ((pace > 0.12 && (speed > 0.15 || name === "dung" || name === "xoay") ? 1 : 0) - me.moving) * Math.min(1, dt * 12);
      const run = clamp((pace - 2.7) / 0.9, 0, 1), trot = clamp((pace - 0.9) / 0.6, 0, 1) * (1 - run), walk = 1 - run - trot;
      const long = GAITS.di.long * walk + GAITS.chay.long * trot + GAITS.phi.long * run;
      me.phase += (pace * dt) / long;
      const beat = me.phase * PI * 2, m = me.moving, wild = m * run;
      const breath = Math.sin(t * (name === "ngu" ? 1.7 : joy ? 9 : 3)) * (name === "ngu" ? 0.007 : 0.0035);

      // Chuyện riêng của từng dáng
      const s = { hipY: 0, cheY: breath, hipX: 0, cheX: 0, roll: 0, headX: 0, headY: 0, nod: 0, tilt: 0, yaw: 0, jaw: 0, lid: 0 };
      s.hipY += m * (trot * Math.cos(beat * 2) * 0.011 + walk * Math.cos(beat * 2) * 0.005) + wild * (0.03 + Math.sin(beat - 0.5) * 0.035);
      s.cheY += m * (trot * Math.cos(beat * 2 + 0.6) * 0.011 + walk * Math.cos(beat * 2 + PI) * 0.006) + wild * (0.03 - Math.sin(beat - 0.5) * 0.035);
      s.hipX += m * walk * Math.sin(beat) * 0.008;
      const spring = wild * Math.sin(beat + 0.9) * 0.035; // phi nước đại: lưng co vào, duỗi ra
      s.nod += m * (walk * Math.sin(beat * 2) * 0.05 + trot * Math.sin(beat * 2 + 1) * 0.03) + wild * Math.sin(beat + 0.6) * 0.1;
      if (joy && !m && q.roll < 1) s.hipX += Math.sin(t * 12) * 0.013 * clamp(q.tail + 0.2, 0, 1); // mừng quá lắc luôn cái mông
      if (name === "lan" && age > 0.5) (s.roll += Math.sin(age * 4.4) * 0.24), (s.cheX += Math.sin(age * 4.4 + 1) * 0.02), (s.hipX -= Math.sin(age * 4.4 + 1) * 0.025);
      if (name === "an") (s.jaw += (Math.sin(t * 11) + 1) * 0.35), (s.nod += Math.sin(t * 5.5) * 0.08), (s.headY += Math.sin(t * 5.5) * 0.01);
      if (name === "hit") (s.headX += Math.sin(t * 2.3) * 0.05), (s.yaw += Math.sin(t * 2.3) * 0.3), (s.headY += Math.sin(t * 13) * 0.006);
      if (name === "duoi") s.jaw += Math.sin(clamp(age / 1.8, 0, 1) * PI) * 0.35;
      if (name === "sua") {
        const k = age % 0.95, hit = k < 0.54 ? Math.max(0, Math.sin(((k % 0.27) / 0.27) * PI)) : 0; // gâu gâu, nghỉ
        (s.jaw += hit * 0.95), (s.headY += hit * 0.02), (s.nod -= hit * 0.28), (s.cheY += hit * 0.022), (s.hipY += hit * 0.008);
      }
      if (name === "run") {
        const k = Math.sin(clamp(age / 1.1, 0, 1) * PI); // giũ lông: rung từ đầu ra tới đuôi
        (s.roll += Math.sin(age * 31) * 0.2 * k), (s.tilt += Math.sin(age * 31 + 0.9) * 0.42 * k), (s.hipX += Math.sin(age * 31 - 1) * 0.012 * k);
      }
      if (name === "moi") (s.hipX += Math.sin(t * 11) * 0.02), (s.cheY += Math.abs(Math.sin(t * 3.6)) * 0.012);
      if (name === "chet" && age > 0.9) (s.jaw = 0), (s.lid -= age % 2.6 > 2.2 ? 0.75 : 0); // hé một mắt coi khán giả còn đó không
      // Được vuốt: rướn vô tay, lim dim, đã quá thì chân sau tự đạp
      const zone = me.petZone;
      if (petting > 0.02) {
        s.lid += zone !== "duoi" && petting > 0.45 ? 1 : 0;
        if (zone === "dau" || zone === "tai") (s.nod -= petting * 0.16), (s.headY += petting * 0.018), (s.tilt += petting * (me.petSide ?? 0) * (zone === "tai" ? 0.5 : 0.22));
        if (zone === "cam") (s.nod -= petting * 0.5), (s.headY += petting * 0.02), (s.jaw += petting * 0.2);
        if (zone === "lung") (s.hipY += petting * 0.02), (s.cheY -= petting * 0.012), (s.nod -= petting * 0.2);
        if (zone === "duoi") s.yaw += petting * 1.25;
      }
      const thump = me.thump = clamp(me.thump + ((petting > 0.5 && (zone === "tai" || zone === "bung") ? 1 : 0) - me.thump) * Math.min(1, dt * 6), 0, 1);

      // Nhảy cẫng: nhún xuống lấy đà, bật lên thì đầu đi trước, co chân lại, rồi hai chân trước chạm đất trước
      if (me.squat > 0) {
        me.squat = Math.max(0, me.squat - dt);
        (s.hipY -= 0.05), (s.cheY -= 0.035);
        if (!me.squat) (me.hopV = me.leap), (me.hop = 0.001);
      }
      const rising = me.hop ? clamp(me.hopV / me.leap, -1, 1) : 0, tuck = me.hop ? 1 - Math.abs(rising) : 0;
      (s.cheY += rising * 0.035), (s.hipY -= rising * 0.03), (s.nod -= rising * 0.12);
      if (me.hop > 0) {
        me.hopV -= 9.8 * dt;
        me.hop += me.hopV * dt;
        if (me.hop <= 0) (me.hop = 0), (vel.cheY -= 0.9), (vel.hipY -= 0.9); // chạm đất thì nhún
      }
      all.position.y = me.hop;

      // ---------- Đặt xương ----------
      const roll = q.roll + s.roll, [cr, sr] = [Math.cos(roll), Math.sin(roll)];
      const hipY = q.hipY + s.hipY, cheY = q.cheY + s.cheY, mid = mix(hipY, cheY, 0.55);
      // Dựng theo dáng đứng thẳng rồi lật cả con quanh trục dọc của thân. Lật nằm thì trục hạ sát đất
      const place = (out, x, y, z) => out.set(x * cr - (y - mid) * sr, mid + x * sr + (y - mid) * cr, z);
      const bendX = (z) => q.bend * (z > 0 ? z * z * 2.2 : z * z * 1.4); // uốn cong qua bên
      const hipZ = q.hipZ + spring, cheZ = q.cheZ + spring;
      const topX = s.cheX + s.headX + bendX(cheZ + q.nekZ) + q.bend * 0.05, topY = cheY + q.nekY + s.headY, topZ = cheZ + q.nekZ;
      const slope = clamp((cheY - hipY) / 0.3, -1, 1);
      place(P.rump, s.hipX + bendX(hipZ - 0.09), hipY - slope * 0.075 + 0.004, hipZ - 0.092 * Math.sqrt(1 - slope * slope * 0.6));
      place(P.hip, s.hipX + bendX(hipZ), hipY, hipZ);
      place(P.mid, mix(s.hipX, s.cheX, 0.5) + 0, mix(hipY, cheY, 0.5) + 0.012 - spring * 0.5, mix(hipZ, cheZ, 0.5));
      place(P.chest, s.cheX + bendX(cheZ), cheY, cheZ);
      place(P.neck, mix(s.cheX + bendX(cheZ), topX, 0.55), mix(cheY, topY, 0.5), mix(cheZ, topZ, 0.62));
      place(P.top, topX, topY - 0.012, topZ - 0.022);
      side.set(cr, sr, 0);
      const spine = [P.rump, P.hip, P.mid, P.chest, P.neck, P.top];
      body.wrap(spine, side);

      // Bốn chân
      FEET.forEach((f, i) => {
        const front = i < 2, sx = i % 2 ? -1 : 1, [A, K, H, F] = leg[i];
        const px = front ? s.cheX + bendX(cheZ) : s.hipX + bendX(hipZ), wide = front ? 0.07 : 0.074;
        place(A, px + sx * wide, (front ? cheY : hipY) - 0.035, front ? cheZ + 0.012 : hipZ + 0.005);
        let [x, y, z] = [q[f + "X"], q[f + "Y"], q[f + "Z"]], up = 0;
        const slide = Math.hypot(vel[f + "Z"], vel[f + "X"]);
        if (y > -0.01 && y < 0.05) y += Math.min(0.05, slide * 0.055); // đổi dáng thì nhấc chân lên mà đặt lại, không lê
        if (m > 0.01) {
          let gz = 0, gy = 0;
          for (const [gait, w] of [[GAITS.di, walk], [GAITS.chay, trot], [GAITS.phi, run]]) if (w > 0) { const [a, b] = footfall(gait, f, me.phase, long); (gz += a * w), (gy += b * w); }
          const home = front ? 0.145 : -0.185;
          (z = mix(z, home + gz + (front ? 0.01 : 0) * run, m)), (y = mix(y, gy, m)), (x = mix(x, sx * mix(0.072, 0.05, run) + (name === "xoay" ? bendX(z) : 0), m));
          up = gy * m;
        }
        if (me.hop) (y += tuck * (front ? 0.06 : 0.045)), (z += front ? 0.03 + tuck * 0.02 : -rising * 0.06);
        if (name === "battay" && f === "fl") (y += Math.sin(t * 8) * 0.03), (z += Math.cos(t * 8) * 0.008);
        if (name === "xin" && front) y += Math.sin(t * 9 + i) * 0.02;
        if (name === "gai" && f === "hr") { const go = age % 1.7 < 1.15 ? 1 : 0.1; (y += Math.sin(t * 25) * 0.04 * go), (z += Math.cos(t * 25) * 0.018 * go); } // gãi một hồi, nghỉ một chút
        if (name === "lan" && age > 0.5) (y += Math.sin(age * 5.5 + i * 1.9) * 0.03), (z += Math.cos(age * 5.5 + i * 1.9) * 0.035);
        if (!front && thump > 0.02 && (zone === "bung" || i === 3)) y += (zone === "bung" ? -1 : 1) * thump * (0.03 + Math.sin(t * 23 + i) * 0.033);
        place(F, x, y + 0.027, z);
        const low = 0.026 + (Math.abs(sr) > 0.5 ? 0.005 : 0);
        if (F.y < low) F.y = low;
        pole.set(0, front ? 0.1 : 0.35, front ? -1 : 1);
        if (Math.abs(roll) > 0.6) pole.set(-sr * 0.4, cr * 0.4, front ? -1 : 1);
        if (front) {
          H.copy(F).add(place(tmp, 0, 0.026, -0.004).sub(place(dir, 0, 0, 0))); // cổ chân
          bendJoint(A, H, 0.119, 0.117, K);
        } else {
          // Cẳng chân sau: đứng thì dựng lên, ngồi thì áp xuống đất
          const lay = q.flat * (1 - m), tip = up * 5;
          const hy = mix(0.095 * Math.cos(tip), 0.014, lay), hz = -mix(0.035 + Math.sin(tip) * 0.08, 0.1, lay);
          H.copy(F).add(place(tmp, 0, hy, hz).sub(place(dir, 0, 0, 0)));
          bendJoint(A, H, 0.115, 0.112, K);
        }
        if (K.y < 0.03) K.y = 0.03;
        if (H.y < 0.026) H.y = 0.026;
        legs[i].wrap(leg[i], side);
        paws[i].position.copy(F);
        const curl = up * 9 + (f === "fl" && name === "battay" ? -0.5 : 0) + (name === "xin" && front ? 1.1 : 0) + (Math.abs(cr) < 0.9 || cr < 0 ? 0.9 : 0);
        paws[i].quaternion.setFromAxisAngle(FRONT, roll).multiply(quat2.setFromEuler(eul.set(curl, sx * (front ? 0.12 : 0.12 + q.flat * 0.55) * (1 - m), 0)));
      });

      // Đuôi: gốc quẫy trước, chóp quẫy sau nên cong như roi
      const [fast, amp] = name === "ngu" ? [1, 0.05] : name === "chet" ? [7, 0.35] : joy || petting > 0.3 ? [15, 0.8] : m ? [8, 0.35] : [4.2, 0.4];
      me.wag += dt * fast;
      me.amp = mix(me.amp ?? 0.3, amp, Math.min(1, dt * 5));
      const lift = q.tail + (joy ? 0.15 : 0) - wild * 0.5;
      let [tx, ty, tz] = [s.hipX + bendX(hipZ - 0.09), hipY - slope * 0.08 + 0.05, hipZ - 0.075];
      tailPts.forEach((p, i) => {
        place(p, tx, ty, tz);
        if (p.y < 0.03) p.y = 0.03;
        const a = lift + i * 0.38 - slope * 0.2, w = Math.sin(me.wag - i * 0.55) * me.amp * (0.45 + i * 0.22);
        (tx += Math.sin(w) * 0.05), (ty += Math.sin(a) * 0.05 * Math.cos(w)), (tz -= Math.cos(a) * 0.05 * Math.cos(w));
      });
      tail.wrap(tailPts, side);

      if (wears.khan.visible) wears.khan.position.lerpVectors(P.chest, P.neck, 0.8), wears.khan.quaternion.setFromUnitVectors(FRONT, dir.subVectors(P.top, P.chest).normalize()).multiply(quat.setFromAxisAngle(FRONT, roll));

      // ---------- Đầu ----------
      place(head.position, topX, topY + 0.018, topZ + 0.012);
      if (head.position.y < 0.1) head.position.y = 0.1;
      let [wantYaw, wantPitch] = [0, 0];
      const upright = cr > 0.8, still = !["ngu", "an", "hit", "chet", "duoi", "xoay"].includes(name);
      if (eye && upright && still) {
        look.copy(eye).applyMatrix4(quatMatrix()).sub(head.position);
        wantYaw = Math.atan2(look.x, look.z);
        wantPitch = -Math.atan2(look.y, Math.hypot(look.x, look.z));
        if (Math.abs(wantYaw) > 1.9) wantYaw = wantPitch = 0; // khuất sau lưng thì thôi, khỏi vặn cổ
      }
      if (name === "xoay") wantYaw = 0.95;
      const quick = Math.min(1, dt * 5.5);
      me.yaw += (clamp(wantYaw, -1.15, 1.15) - me.yaw) * quick;
      me.pitch += (clamp(wantPitch, -0.75, 0.5) - me.pitch) * quick;
      const huh = me.curious > 0 ? 0.42 : 0; // nghiêng đầu "hả?"
      me.curious = Math.max(0, (me.curious ?? 0) - dt);
      me.tilt = mix(me.tilt ?? 0, huh * (me.petSide || 1), Math.min(1, dt * 7));
      const lean = Math.atan2(sr, cr);
      quat.setFromAxisAngle(FRONT, lean * mix(0.35, 1, ease(clamp((Math.abs(lean) - 0.4) / 0.9, 0, 1)))); // nghiêng ít thì giữ đầu thẳng, nằm hẳn thì đầu theo thân
      head.quaternion.copy(quat).multiply(quat2.setFromEuler(eul.set(me.pitch + q.nod + s.nod + 0.04, me.yaw + s.yaw + q.bend * 0.6, q.tilt + s.tilt + me.tilt)));

      // Mắt chớp, tai nhún theo đà, lưỡi thè lúc mệt
      me.blink -= dt;
      if (me.blink < -0.14) me.blink = 1.4 + Math.random() * 3.6;
      const lid = clamp(q.lid + s.lid + (me.blink < 0 ? 1 : 0), 0.02, 1);
      for (const e of eyes) (e.ball.scale.y = Math.max(0.05, 1 - lid)), (e.ball.visible = lid < 0.7), (e.smile.visible = lid >= 0.7);
      const holds = mouth.children.length > 0, pant = holds ? 0 : joy || m * (run + trot) > 0.5 || petting > 0.4 ? 1 : 0;
      me.pant = mix(me.pant ?? 0, pant, Math.min(1, dt * 4));
      jaw.rotation.x = holds ? 0.26 : clamp(q.jaw + s.jaw + me.pant * (0.34 + Math.sin(t * 17) * 0.09), 0, 1.15) * 0.42;
      const out = clamp(q.tongue + me.pant * 0.9, 0, 1);
      jawSkin.morphTargetInfluences[0] = jaw.rotation.x / OPEN;
      tongue.children[0].morphTargetInfluences[0] = out * (0.94 + Math.sin(t * 17) * 0.06);
      tongue.visible = jaw.rotation.x > 0.07;
      const shake = vel.nod + vel.cheY * 2 + (me.lastHop ?? 0) - me.hopV * (me.hop ? 1 : 0) + Math.sin(beat * 2) * m * 2.2 + (name === "run" ? Math.sin(age * 31) * 9 : 0);
      for (const e of ears) {
        const back = q.ear + clamp(speed * 0.16, 0, 0.75) + (petting > 0.2 ? 0.55 : 0) - (me.curious > 0 ? 0.25 : 0);
        for (let left = dt; left > 0; left -= 0.012) { const h = Math.min(left, 0.012); (e.v += ((back - e.a) * 190 - e.v * 13 + shake * 9) * h), (e.a += e.v * h); }
        e.a = clamp(e.a, -0.5, 1.4);
        // Tai phải bình thường xòe ngang, lúc tò mò thì vểnh lên bằng tai trái
        e.up = mix(e.up ?? 0, me.curious > 0 ? 1 : 0, Math.min(1, dt * 9));
        const open = e.s < 0 ? mix(0.95, 0.3, e.up) : 0.3;
        e.ear.rotation.set(-e.a * 0.6, e.s * (0.3 - Math.max(0, e.a) * 0.5), -e.s * (open + Math.max(0, e.a) * 0.4));
        e.bendEar(Math.min(0.85, (e.s < 0 ? mix(0.75, 0.05, e.up) : 0.05) + e.a * 0.8));
      }

      if (name === "ngu" && (me.snore -= dt) < 0) (me.snore = 1.7), puff("ngu");
      for (const it of bits) {
        if (!it.visible) continue;
        const u = it.userData;
        u.age += dt;
        if (u.age < 0) continue;
        const k = u.age / 1.5;
        if (k >= 1) { it.visible = false; continue; }
        it.position.y += u.vy * dt * (1 - k * 0.5);
        it.position.x += (u.vx + Math.sin(t * 5 + u.wave) * 0.12) * dt;
        it.scale.setScalar(u.big * Math.min(1, k * 7) * (1 + k * 0.3));
        it.material.opacity = Math.min(1, (1 - k) * 2.2);
      }
    };
    const inv = new THREE.Matrix4();
    const quatMatrix = () => (all.updateWorldMatrix(true, false), inv.copy(all.matrixWorld).invert());

    // ---------- Tay người chạm vào chỗ nào ----------
    const spots = [["dau", head, 0.165], ["lung", P.chest, 0.15], ["lung", P.mid, 0.15], ["lung", P.hip, 0.15], ["duoi", tailPts[3], 0.085], ["chan", paws[0], 0.065], ["chan", paws[1], 0.065]], hit = V(), ball = new THREE.Sphere(), local = V();
    me.touch = (ray) => {
      let best = null, near = 9;
      for (const [zone, where, r] of spots) {
        ball.set(all.localToWorld(ball.center.copy(where.position ?? where)), r);
        if (!ray.intersectSphere(ball, hit)) continue;
        const d = hit.distanceTo(ray.origin);
        if (d < near) (near = d), (best = { zone, at: hit.clone() });
      }
      if (!best) return null;
      if (best.zone === "dau") {
        head.worldToLocal(local.copy(best.at));
        best.side = Math.sign(local.x);
        if (local.z > 0.135 && local.y > -0.03) best.zone = "mui";
        else if (local.y < -0.035) best.zone = "cam";
        else if (Math.abs(local.x) > 0.075 && local.y > 0.03) best.zone = "tai";
      }
      if (best.zone === "lung" && Math.cos(q.roll) < 0) best.zone = "bung";
      return best;
    };
    me.POSES = POSES;
    g.userData.head = head;
    g.position.set(-0.6, 0, 24.8);
    g.rotation.y = 0.8;
    return me;
  }
  return { make, POSES };
})();
