// Nặn xe: xe máy, taxi, xe buýt. Thân xe là những khoanh tròn dẹp nối nhau thành một khối cong, như nặn đất trên khung.
// Mũi xe quay về +z, bánh chạm đất ở y = 0. File này chỉ lo hình dáng, xe chạy ra sao nằm bên street.js.

const Vehicles = (() => {
  const { M, dye } = Scenery, PI = Math.PI;
  const spot = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);

  // Nối các khoanh thành một khối. Mỗi khoanh: [y, z, nửa bề ngang, nửa bề dày, độ vuông, phần trên thu lại bao nhiêu]
  // Độ vuông 2 là tròn như ống, 4 trở lên là góc bo. Khoanh nằm vuông góc với đường đi của khối.
  function loft(list, sides = 20) {
    const pos = [], uv = [], index = [], n = list.length;
    list.forEach(([y, z, w, h, sq = 3, taper = 0], i) => {
      const a = list[Math.max(0, i - 1)], b = list[Math.min(n - 1, i + 1)], dy = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dy, dz) || 1, up = [dz / l, -dy / l];
      for (let k = 0; k <= sides; k++) {
        const t = (k / sides) * PI * 2, c = Math.cos(t), s = Math.sin(t), u = Math.sign(s) * Math.abs(s) ** (2 / sq);
        const x = Math.sign(c) * Math.abs(c) ** (2 / sq) * w * (1 - taper * (u + 1) / 2);
        pos.push(x, y + up[0] * u * h, z + up[1] * u * h), uv.push(k / sides, i / n);
      }
    });
    const row = sides + 1;
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) { const a = i * row + k, b = a + row; index.push(a, a + 1, b, b, a + 1, b + 1); }
    for (const i of [0, n - 1]) { // bịt hai đầu
      const at = pos.length / 3, [y, z] = list[i];
      pos.push(0, y, z), uv.push(0, 0);
      for (let k = 0; k < sides; k++) i ? index.push(at, i * row + k, i * row + k + 1) : index.push(at, k + 1, k);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)), g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)), g.setIndex(index), g.computeVertexNormals();
    // Hai mép dán lại với nhau thì phải chung một hướng sáng, không thì hiện đường chỉ
    const nn = g.attributes.normal;
    for (let i = 0; i < n; i++) { const a = i * row, b = a + sides, v = [0, 1, 2].map((q) => nn.array[a * 3 + q] + nn.array[b * 3 + q]), l = Math.hypot(...v) || 1; for (const e of [a, b]) nn.setXYZ(e, v[0] / l, v[1] / l, v[2] / l); }
    return g;
  }
  // Cong theo bánh xe: vè chắn bùn. Góc tính từ phía trước xe vòng lên trên
  const arc = (y, z, r, from, to, w, h, steps = 9) => Array.from({ length: steps }, (_, i) => { const a = from + ((to - from) * i) / (steps - 1), edge = i === 0 || i === steps - 1 ? 0.7 : 1; return [y + Math.sin(a) * r, z + Math.cos(a) * r, w * edge, h, 3]; });

  // Bộ đồ nghề của một chiếc: nắn gì cũng theo vị trí at của cả xe
  function hands(m, at = new THREE.Matrix4()) {
    const add = (mat, g, p = spot(0, 0, 0)) => m.add(mat, g, at.clone().multiply(p));
    const V = (a) => new THREE.Vector3(...a);
    return {
      add,
      loft: (mat, list, sides) => add(mat, loft(list, sides)),
      box: (mat, x, y, z, w, h, d, rx, ry, rz) => add(mat, new THREE.BoxGeometry(w, h, d), spot(x, y, z, rx, ry, rz)),
      ball: (mat, x, y, z, a, b = a, c = a, rx, ry, rz) => add(mat, new THREE.SphereGeometry(1, 18, 12), spot(x, y, z, rx, ry, rz).scale(new THREE.Vector3(a, b, c))),
      disc: (mat, x, y, z, r, long, sides = 24) => add(mat, new THREE.CylinderGeometry(r, r, long, sides), spot(x, y, z, 0, 0, PI / 2)),
      ring: (mat, x, y, z, r, tube, arcs = PI * 2, turn = 0) => add(mat, new THREE.TorusGeometry(r, tube, 8, 30, arcs), spot(x, y, z, 0, PI / 2, 0).multiply(spot(0, 0, 0, 0, 0, turn))),
      // Ống uốn qua nhiều điểm
      pipe: (mat, points, r, sides = 8) => add(mat, new THREE.TubeGeometry(points.length > 2 ? new THREE.CatmullRomCurve3(points.map(V)) : new THREE.LineCurve3(...points.map(V)), points.length > 2 ? points.length * 5 : 1, r, sides)),
    };
  }

  const BLACK = dye("cloth", "#202226"), DARK = dye("matte", "#34373c"), LAMP = dye("gloss", "#fff6d8"), AMBER = dye("gloss", "#f0912e"), RED = dye("gloss", "#c81f26");
  const GLASS = dye(new THREE.MeshStandardMaterial({ color: "#7f99a6", roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.42, envMapIntensity: 1.3, depthWrite: false }));
  const SEATS = dye("cloth", "#3a4350");

  // ---------- Xe máy ----------

  function bike(m, at, color) {
    const T = hands(m, at), paint = dye("gloss", color), hash = [...color].reduce((a, c) => a + c.charCodeAt(0), 0), pale = /^#[e-f]/.test(color);
    const second = pale ? dye("gloss", "#2f6ac0") : dye("gloss", "#f1efe8");
    const R = 0.292;
    for (const z of [0.62, -0.6]) {
      T.ring(BLACK, 0, R, z, R - 0.045, 0.046), T.ring(M.inox, 0, R, z, R - 0.09, 0.012);
      for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = (i * PI) / 4 + s * 0.12; T.pipe(M.inox, [[s * 0.035, R + Math.sin(a) * 0.03, z + Math.cos(a) * 0.03], [0, R + Math.sin(a + s * 0.35) * (R - 0.09), z + Math.cos(a + s * 0.35) * (R - 0.09)]], 0.0035, 4); }
      T.disc(z > 0 ? M.inox : DARK, 0, R, z, z > 0 ? 0.05 : 0.085, z > 0 ? 0.1 : 0.12), T.disc(M.sat, 0, R, z, 0.012, 0.22, 8);
    }
    // Vè trước, phuộc, vè sau
    T.loft(paint, arc(R, 0.62, R + 0.045, 0.62, 2.75, 0.062, 0.012, 12), 14);
    for (const s of [-1, 1]) T.pipe(M.inox, [[s * 0.075, R, 0.62], [s * 0.075, 0.62, 0.5]], 0.019), T.pipe(DARK, [[s * 0.075, R - 0.02, 0.625], [s * 0.075, 0.45, 0.565]], 0.027);
    T.loft(DARK, arc(R, -0.6, R + 0.05, 0.9, 2.95, 0.07, 0.012, 10), 14);
    // Yếm: tấm chắn cong hai bên chân, viền sáng, hốc cổ xe ở giữa
    T.loft(paint, [[0.95, 0.4, 0.07, 0.035], [0.86, 0.425, 0.125, 0.045], [0.72, 0.43, 0.185, 0.045], [0.55, 0.4, 0.2, 0.04], [0.4, 0.33, 0.185, 0.035], [0.29, 0.24, 0.13, 0.025]], 22);
    T.loft(second, [[0.84, 0.471, 0.035, 0.006], [0.7, 0.478, 0.075, 0.008], [0.54, 0.447, 0.07, 0.008], [0.42, 0.385, 0.02, 0.006]], 12);
    for (const s of [-1, 1]) T.ball(AMBER, s * 0.125, 0.79, 0.462, 0.042, 0.026, 0.022, 0, s * 0.4, s * -0.5);
    // Lõi xe chạy từ cổ xuống bụng rồi lên đuôi
    T.loft(paint, [[0.74, 0.36, 0.045, 0.05], [0.56, 0.22, 0.06, 0.07], [0.48, 0.06, 0.075, 0.075], [0.53, -0.08, 0.09, 0.1], [0.62, -0.16, 0.1, 0.1]], 16);
    T.loft(paint, [[0.62, -0.02, 0.09, 0.07], [0.645, -0.16, 0.13, 0.1], [0.665, -0.36, 0.145, 0.1], [0.71, -0.58, 0.13, 0.08], [0.76, -0.78, 0.1, 0.055], [0.795, -0.94, 0.055, 0.03]], 20);
    for (const s of [-1, 1]) T.loft(second, [[0.62, -0.14, 0.003, 0.012], [0.65, -0.36, 0.01, 0.026], [0.71, -0.62, 0.006, 0.02], [0.755, -0.8, 0.003, 0.008]].map(([y, z, w, h]) => [y, z, w, h]), 8);
    for (const s of [-1, 1]) T.ball(second, s * 0.138, 0.655, -0.34, 0.014, 0.03, 0.15, 0.14);
    // Yên hai khúc, có đường chỉ viền
    T.loft(BLACK, [[0.735, 0.05, 0.085, 0.022], [0.752, -0.04, 0.12, 0.036], [0.762, -0.22, 0.142, 0.042], [0.775, -0.36, 0.14, 0.04], [0.8, -0.44, 0.145, 0.046], [0.82, -0.62, 0.13, 0.042], [0.835, -0.78, 0.095, 0.022]], 20);
    for (const s of [-1, 1]) T.pipe(second, [[s * 0.1, 0.735, 0], [s * 0.144, 0.75, -0.2], [s * 0.143, 0.775, -0.46], [s * 0.1, 0.82, -0.76]], 0.005, 5);
    // Tay nắm sau, đèn hậu, biển số
    T.pipe(M.inox, [[0.13, 0.76, -0.58], [0.15, 0.82, -0.8], [0.09, 0.85, -0.96], [-0.09, 0.85, -0.96], [-0.15, 0.82, -0.8], [-0.13, 0.76, -0.58]], 0.012, 7);
    T.ball(RED, 0, 0.775, -0.955, 0.07, 0.038, 0.03);
    for (const s of [-1, 1]) T.pipe(BLACK, [[s * 0.05, 0.72, -0.93], [s * 0.13, 0.72, -0.95]], 0.008, 5), T.ball(AMBER, s * 0.15, 0.72, -0.95, 0.032, 0.024, 0.026);
    T.box(M.trang, 0, 0.56, -0.965, 0.17, 0.125, 0.008, 0.28), T.box(DARK, 0, 0.575, -0.9605, 0.12, 0.03, 0.002, 0.28), T.box(DARK, 0, 0.54, -0.9705, 0.13, 0.036, 0.002, 0.28);
    // Máy: lốc, xy lanh nằm, ống xả bên phải, hộp xích bên trái
    T.ball(M.sat, 0, 0.3, -0.02, 0.1, 0.12, 0.17), T.disc(M.inox, 0, 0.295, -0.04, 0.095, 0.25), T.disc(DARK, 0, 0.295, -0.04, 0.06, 0.262);
    for (let i = 0; i < 6; i++) T.box(M.sat, 0, 0.335, 0.1 + i * 0.025, 0.15, 0.13, 0.012);
    T.pipe(M.inox, [[-0.03, 0.27, 0.24], [-0.1, 0.17, 0.12], [-0.13, 0.17, -0.12], [-0.135, 0.22, -0.36]], 0.017), T.add(M.inox, loft([[0.215, -0.34, 0.026, 0.026, 2], [0.23, -0.4, 0.045, 0.045, 2], [0.33, -0.86, 0.046, 0.046, 2], [0.342, -0.92, 0.03, 0.03, 2]], 14), spot(-0.15, 0, 0)), T.add(DARK, loft([[0.262, -0.46, 0.03, 0.05, 3], [0.315, -0.7, 0.03, 0.05, 3]], 12), spot(-0.18, 0.012, 0));
    T.add(DARK, loft([[0.29, -0.1, 0.02, 0.05, 3], [0.292, -0.35, 0.022, 0.05, 3], [0.292, -0.62, 0.02, 0.055, 3]], 12), spot(0.105, 0, 0));
    for (const s of [-1, 1]) { T.pipe(DARK, [[s * 0.1, 0.3, -0.12], [s * 0.095, 0.292, -0.6]], 0.018), T.pipe(M.inox, [[s * 0.115, 0.31, -0.57], [s * 0.115, 0.6, -0.45]], 0.013), T.pipe(second, [[s * 0.115, 0.38, -0.543], [s * 0.115, 0.54, -0.475]], 0.027, 10); for (let i = 0; i < 6; i++) T.add(M.inox, new THREE.TorusGeometry(0.028, 0.004, 5, 12), spot(s * 0.115, 0.4 + i * 0.026, -0.535 + i * 0.011, PI / 2 - 0.4)); }
    // Gác chân, chân chống
    for (const [z, y] of [[0.06, 0.2], [-0.32, 0.33]]) T.pipe(M.sat, [[-0.2, y, z], [0.2, y, z]], 0.011), [-1, 1].forEach((s) => T.pipe(BLACK, [[s * 0.15, y, z], [s * 0.27, y, z]], 0.02));
    T.pipe(M.sat, [[0.09, 0.22, -0.06], [0.2, 0.02, -0.14]], 0.011), T.pipe(M.sat, [[0.11, 0.24, 0.13], [0.17, 0.16, 0.2]], 0.008);
    // Đầu xe: đèn tròn trong ổ, đồng hồ, tay lái, gương
    T.loft(paint, [[1.015, 0.3, 0.07, 0.03], [1.015, 0.36, 0.125, 0.07], [1.005, 0.45, 0.12, 0.085], [0.995, 0.52, 0.085, 0.075]], 20);
    T.add(M.inox, new THREE.TorusGeometry(0.07, 0.011, 8, 26), spot(0, 0.995, 0.532, -0.08)), T.ball(LAMP, 0, 0.995, 0.522, 0.068, 0.068, 0.03);
    T.ball(DARK, 0, 1.075, 0.37, 0.085, 0.022, 0.05, -0.35), T.ball(second, 0, 1.085, 0.364, 0.045, 0.014, 0.028, -0.35);
    for (const s of [-1, 1]) {
      T.pipe(M.inox, [[s * 0.08, 1.02, 0.4], [s * 0.2, 1.055, 0.38], [s * 0.34, 1.05, 0.31]], 0.012), T.pipe(BLACK, [[s * 0.235, 1.057, 0.363], [s * 0.355, 1.049, 0.3]], 0.021, 10), T.ball(M.inox, s * 0.36, 1.049, 0.297, 0.017);
      T.pipe(M.inox, [[s * 0.225, 1.045, 0.4], [s * 0.33, 1.035, 0.355]], 0.006, 5);
      T.pipe(M.sat, [[s * 0.19, 1.06, 0.385], [s * 0.25, 1.18, 0.37], [s * 0.285, 1.235, 0.36]], 0.006, 5), T.ball(BLACK, s * 0.3, 1.26, 0.36, 0.058, 0.043, 0.018, 0, 0, s * 0.12), T.ball(M.inox, s * 0.3, 1.26, 0.349, 0.049, 0.035, 0.012, 0, 0, s * 0.12);
    }
    // Rổ đi chợ, vài chiếc có
    if (hash % 3 === 0) {
      for (const [y, w, d] of [[0.7, 0.13, 0.1], [0.78, 0.145, 0.11], [0.86, 0.16, 0.12]]) T.pipe(M.inox, [[-w, y, 0.64 - d], [w, y, 0.64 - d], [w, y, 0.64 + d], [-w, y, 0.64 + d], [-w, y, 0.64 - d]].flatMap((p, i, a) => (i ? [p] : [p])), 0.005, 4);
      for (let i = 0; i < 9; i++) T.pipe(M.inox, [[-0.13 + i * 0.0325, 0.7, 0.76], [-0.16 + i * 0.04, 0.87, 0.78]], 0.003, 4), T.pipe(M.inox, [[-0.13 + i * 0.0325, 0.7, 0.54], [-0.13 + i * 0.0325, 0.7, 0.75]], 0.003, 4);
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) T.pipe(M.inox, [[s * 0.13, 0.7, 0.55 + i * 0.04], [s * 0.16, 0.87, 0.52 + i * 0.05]], 0.003, 4);
    }
  }

  // ---------- Xe bốn bánh ----------

  function wheel(T, x, z, r, wide = 0.2) {
    const s = Math.sign(x), out = x + (s * wide) / 2;
    T.disc(BLACK, x, r, z, r * 0.94, wide, 30), T.ring(BLACK, out - s * 0.035, r, z, r - 0.04, 0.04), T.disc(DARK, out + s * 0.004, r, z, r * 0.68, 0.01, 28), T.ring(M.inox, out + s * 0.004, r, z, r * 0.66, 0.018);
    for (let i = 0; i < 5; i++) { const a = (i * PI * 2) / 5; T.add(M.inox, new THREE.BoxGeometry(0.024, r * 0.6, r * 0.2), spot(out + s * 0.008, r, z, a).multiply(spot(0, r * 0.32, 0))); }
    T.disc(M.inox, out + s * 0.012, r, z, r * 0.17, 0.03, 16);
  }
  // Người ngồi trong xe. (x, y, z) là giữa cái đầu, mông nằm thấp hơn 0,62. look: da, tóc, áo, quần, kiểu tóc, đang cầm gì
  function sitter(T0, x, y, z, [skin, hair, shirt, pants = "#3a4350", style = "short", holds = ""]) {
    const T = { ...T0, loft: (mat, list, sides) => T0.add(mat, loft(list, sides), spot(x, 0, 0)) }; // khoanh nặn quanh trục giữa xe nên phải dời sang chỗ ngồi
    const S = dye("cloth", skin), H = dye("cloth", hair), A = dye("cloth", shirt), P = dye("cloth", pants), at = (a, b, c) => [x + a, y + b, z + c];
    T.loft(A, [[-0.64, -0.03, 0.135, 0.095], [-0.5, -0.045, 0.145, 0.1], [-0.32, -0.035, 0.165, 0.1], [-0.215, -0.02, 0.168, 0.075], [-0.165, -0.012, 0.1, 0.05], [-0.14, -0.008, 0.055, 0.04]].map(([b, c, w, h]) => [y + b, z + c, w, h, 2.6]), 18);
    T.pipe(S, [at(0, -0.17, -0.01), at(0, -0.07, 0)], 0.04);
    T.ball(S, ...at(0, 0, 0), 0.098, 0.116, 0.104), T.ball(S, ...at(0, -0.012, 0.106), 0.014, 0.017, 0.014);
    T.add(H, new THREE.SphereGeometry(0.115, 20, 12, 0, PI * 2, 0, 1.75), spot(...at(0, 0.014, -0.008), -0.5));
    if (style === "long") T.loft(H, [[0.04, -0.075, 0.1, 0.045], [-0.1, -0.085, 0.105, 0.04], [-0.26, -0.115, 0.095, 0.028], [-0.32, -0.115, 0.05, 0.015]].map(([b, c, w, h]) => [y + b, z + c, w, h, 2.4]), 14);
    if (style === "bun") T.ball(H, ...at(0, 0.09, -0.1), 0.05);
    if (style === "cap") T.add(dye("cloth", holds || "#25405e"), new THREE.SphereGeometry(0.12, 20, 8, 0, PI * 2, 0, 1.25), spot(...at(0, 0.022, -0.004), -0.12)), T.ball(dye("cloth", holds || "#25405e"), ...at(0, 0.058, 0.13), 0.08, 0.011, 0.065);
    for (const s of [-1, 1]) {
      T.ball(S, ...at(s * 0.1, -0.005, -0.005), 0.014, 0.028, 0.02);
      T.ball(M.trang, ...at(s * 0.036, 0.014, 0.093), 0.019, 0.02, 0.01), T.ball(DARK, ...at(s * 0.035, 0.013, 0.102), 0.0105, 0.012, 0.006), T.pipe(H, [at(s * 0.018, 0.045, 0.098), at(s * 0.056, 0.047, 0.087)], 0.0055, 5);
      const hand = holds === "wheel" ? at(s * 0.17, -0.34, 0.37) : holds === "phone" ? at(s * 0.035, -0.3, 0.27) : at(s * 0.09, -0.5, 0.24);
      T.ball(A, ...at(s * 0.168, -0.225, -0.02), 0.058), T.pipe(A, [at(s * 0.17, -0.225, -0.02), at(s * 0.205, -0.43, 0.02)], 0.044), T.ball(S, ...at(s * 0.205, -0.43, 0.02), 0.04), T.pipe(S, [at(s * 0.205, -0.43, 0.02), hand], 0.032), T.ball(S, ...hand, 0.038);
      const knee = at(s * 0.095, -0.565, 0.36);
      T.pipe(P, [at(s * 0.08, -0.6, -0.02), knee], 0.072), T.ball(P, ...knee, 0.07), T.pipe(P, [knee, at(s * 0.095, -0.94, 0.38)], 0.052), T.ball(BLACK, ...at(s * 0.095, -0.985, 0.43), 0.045, 0.04, 0.1);
    }
    T.pipe(dye("cloth", "#a5524c"), [at(-0.026, -0.052, 0.094), at(0, -0.06, 0.1), at(0.026, -0.052, 0.094)], 0.0055, 5);
    if (holds === "phone") T.box(BLACK, ...at(0, -0.27, 0.31), 0.07, 0.13, 0.012, -0.5);
  }
  // Vỏ cong mà bỏ bớt mặt: keep(tâm tam giác) đúng thì giữ. Nhờ vậy lòng xe rỗng, nhìn qua kính thấy ghế thấy sàn
  function open(g, keep) {
    const p = g.attributes.position, old = g.index.array, index = [];
    for (let i = 0; i < old.length; i += 3) {
      const [x, y, z] = [p.getX, p.getY, p.getZ].map((get) => (get.call(p, old[i]) + get.call(p, old[i + 1]) + get.call(p, old[i + 2])) / 3);
      if (keep(x, y, z)) index.push(old[i], old[i + 1], old[i + 2]);
    }
    return g.setIndex(index), g;
  }

  function car(m, color, stripe) {
    const T = hands(m), paint = dye("gloss", color), W = 0.86, r = 0.31, axles = [1.27, -1.27];
    // Thân dưới, rồi nắp ca pô với cốp ôm lấy khoang kính
    T.loft(paint, [[0.56, -2.03, 0.6, 0.12, 4], [0.58, -1.98, 0.74, 0.25, 4.5], [0.6, -1.8, 0.82, 0.33, 4.6], [0.595, -1.2, W, 0.355, 4.8, 0.05], [0.59, 0, W + 0.012, 0.36, 4.8, 0.05], [0.585, 0.9, W, 0.355, 4.8, 0.06], [0.555, 1.4, 0.84, 0.32, 4.4, 0.1], [0.52, 1.8, 0.79, 0.26, 4, 0.12], [0.5, 1.98, 0.7, 0.19, 3.6, 0.1], [0.5, 2.05, 0.52, 0.1, 3]], 32);
    T.loft(BLACK, [[0.3, -1.9, 0.76, 0.06, 5], [0.27, -1, 0.83, 0.06, 5], [0.27, 1, 0.83, 0.06, 5], [0.3, 1.86, 0.74, 0.06, 5]], 16);
    // Khoang kính nhìn thấy bên trong, nóc và trụ cùng màu xe
    const cab = [[0.98, -1.72, 0.7, 0.05], [1.1, -1.5, 0.72, 0.17], [1.17, -1.15, 0.74, 0.27], [1.195, -0.6, 0.75, 0.3], [1.195, 0, 0.75, 0.3], [1.165, 0.4, 0.745, 0.27], [1.08, 0.78, 0.735, 0.17], [0.98, 1.1, 0.71, 0.05]];
    T.loft(GLASS, cab.map(([y, z, w, h]) => [y, z, w, h, 5, 0.17]), 28);
    T.loft(paint, [[1.4, -1.24, 0.5, 0.012, 3], [1.455, -1.05, 0.6, 0.03, 4], [1.49, -0.6, 0.635, 0.035, 4], [1.49, 0, 0.635, 0.035, 4], [1.445, 0.36, 0.6, 0.03, 4], [1.405, 0.5, 0.5, 0.012, 3]], 22);
    for (const s of [-1, 1]) {
      const post = (a, b, thick) => T.pipe(paint, [a, b], thick, 8);
      post([s * 0.72, 0.93, 1.06], [s * 0.61, 1.44, 0.4], 0.032), post([s * 0.755, 0.93, -0.3], [s * 0.638, 1.47, -0.32], 0.034), post([s * 0.72, 0.95, -1.62], [s * 0.6, 1.44, -1.1], 0.05), T.pipe(paint, [[s * 0.61, 1.45, 0.4], [s * 0.645, 1.475, 0], [s * 0.645, 1.475, -0.6], [s * 0.6, 1.44, -1.12]], 0.026);
      T.pipe(M.inox, [[s * 0.77, 0.945, 0.98], [s * 0.79, 0.955, 0], [s * 0.775, 0.955, -1.4]], 0.009, 6);
      // Khe cửa, tay nắm, gương, vè bánh
      for (const [z, h] of [[0.72, 0.5], [-0.3, 0.52], [-1.02, 0.34]]) T.box(DARK, s * (W + 0.004), 0.93 - h / 2, z, 0.012, h, 0.012, 0, 0, s * 0.03);
      T.box(DARK, s * (W + 0.006), 0.4, 0.2, 0.012, 0.012, 1.04);
      for (const z of [-0.14, -0.86]) T.ball(M.inox, s * (W + 0.008), 0.83, z, 0.014, 0.016, 0.075);
      T.pipe(paint, [[s * 0.76, 0.98, 0.78], [s * 0.86, 1.01, 0.76]], 0.02, 6), T.ball(paint, s * 0.915, 1.03, 0.75, 0.085, 0.06, 0.05), T.ball(M.inox, s * 0.915, 1.03, 0.725, 0.068, 0.046, 0.034);
      for (const z of axles) T.disc(BLACK, s * (W - 0.05), r + 0.03, z, r + 0.075, 0.12, 32), T.ring(paint, s * (W + 0.008), r + 0.03, z, r + 0.085, 0.02, PI + 0.5, -0.25), wheel(T, s * (W - 0.075), z, r);
      if (stripe) T.add(dye("gloss", stripe), loft([[0.6, -1.74, 0.006, 0.045, 3], [0.61, -0.9, 0.012, 0.055, 3], [0.6, 0.8, 0.012, 0.055, 3], [0.57, 1.72, 0.004, 0.04, 3]], 8), spot(s * (W + 0.006), 0, 0));
      // Đèn trước xếch, đèn sương mù, đèn hậu
      T.ball(DARK, s * 0.59, 0.6, 1.93, 0.163, 0.076, 0.07, 0, s * 0.42, s * 0.1), T.ball(LAMP, s * 0.585, 0.602, 1.965, 0.15, 0.064, 0.06, 0, s * 0.42, s * 0.1), T.ball(AMBER, s * 0.735, 0.615, 1.875, 0.035, 0.04, 0.05), T.ball(LAMP, s * 0.58, 0.37, 1.955, 0.055, 0.04, 0.03);
      T.ball(DARK, s * 0.62, 0.68, -2.0, 0.155, 0.125, 0.055, 0, s * 0.42), T.ball(RED, s * 0.62, 0.715, -2.02, 0.13, 0.07, 0.055, 0, s * 0.42), T.ball(AMBER, s * 0.62, 0.61, -2.025, 0.11, 0.032, 0.045, 0, s * 0.42);
    }
    // Lưới tản nhiệt, biển số, cần gạt nước
    T.loft(DARK, [[0.56, 2.0, 0.36, 0.05, 4], [0.56, 2.052, 0.33, 0.042, 4]], 20), T.loft(DARK, [[0.38, 1.94, 0.44, 0.06, 4], [0.38, 2.02, 0.4, 0.05, 4]], 20);
    for (const y of [0.535, 0.56, 0.585]) T.box(M.inox, 0, y, 2.056, 0.6, 0.007, 0.01);
    T.ball(M.inox, 0, 0.665, 2.0, 0.045, 0.03, 0.02), T.box(M.trang, 0, 0.42, 2.045, 0.42, 0.1, 0.012), T.box(DARK, 0, 0.42, 2.0525, 0.32, 0.045, 0.002), T.box(M.trang, 0, 0.6, -2.055, 0.42, 0.12, 0.012), T.box(DARK, 0, 0.6, -2.0625, 0.32, 0.055, 0.002);
    for (const x of [-0.32, 0.2]) T.pipe(BLACK, [[x, 0.965, 1.07], [x + 0.42, 1.06, 0.915]], 0.009, 5);
    // Ghế và người trong xe
    for (const [x, z] of [[-0.36, 0.05], [0.36, 0.05], [-0.36, -0.95], [0.36, -0.95]]) T.loft(SEATS, [[0.8, z - 0.02, 0.2, 0.06], [1.1, z - 0.1, 0.2, 0.06], [1.2, z - 0.12, 0.12, 0.045]], 14);
    sitter(T, 0.36, 1.2, 0.1, ["#c99068", "#241f20", "#f1efe8", "#2c3038", "short", "wheel"]), T.add(BLACK, new THREE.TorusGeometry(0.15, 0.014, 6, 22), spot(0.36, 1.0, 0.5, 0.5));
    T.box(DARK, 0, 0.95, 0.78, 1.36, 0.06, 0.42), T.box(SEATS, 0, 0.948, -0.45, 1.4, 0.03, 2.2);
  }

  function bus(m) {
    const T = hands(m), green = dye("gloss", "#2f8f55"), white = dye("gloss", "#f3f1ea"), r = 0.42, W = 1.14, L = 4.08;
    const ends = (y, h, sq, w = W, lean = 0) => [[y, -L - 0.02, w - 0.16, h * 0.86, sq], [y, -L + 0.06, w - 0.03, h, sq], [y, -L + 0.3, w, h, sq], [y, L - 0.42 + lean, w, h, sq], [y, L - 0.12 + lean, w - 0.03, h, sq], [y, L + 0.02 + lean, w - 0.15, h * 0.86, sq]];
    const edge = (x, z) => Math.abs(x) > W - 0.12 || Math.abs(z) > L - 0.11;
    T.add(green, open(loft(ends(0.9, 0.52, 9), 72), (x, y, z) => y < 1.36 || edge(x, z))), T.loft(BLACK, ends(0.38, 0.06, 7, W - 0.04), 16);
    T.add(white, open(loft(ends(1.42, 0.05, 6, W + 0.006), 72), (x, y, z) => edge(x, z)));
    T.add(GLASS, open(loft(ends(1.9, 0.52, 9, W - 0.02), 72), (x, y, z) => edge(x, z) && y > 1.44 && y < 2.4));
    // Lòng xe: sàn, vách trong dưới cửa sổ, hai đầu
    T.box(dye("matte", "#6b7076"), 0, 0.93, 0, W * 2 - 0.1, 0.04, L * 2 - 0.3), T.box(dye("matte", "#d9a53a"), 0, 0.952, -0.4, 0.5, 0.004, 6.2);
    for (const s of [-1, 1]) T.box(dye("matte", "#dfe3df"), s * (W - 0.055), 1.19, 0, 0.03, 0.5, L * 2 - 0.4), T.box(dye("matte", "#dfe3df"), 0, 1.19, s * (L - 0.14), W * 2 - 0.14, 0.5, 0.03);
    T.loft(white, [[2.5, -L + 0.02, 0.96, 0.12, 4], [2.53, -L + 0.2, 1.1, 0.2, 4], [2.54, 0, W, 0.21, 4], [2.53, L - 0.3, 1.1, 0.2, 4], [2.5, L, 0.98, 0.14, 4]], 28);
    T.loft(dye("gloss", "#dcd9cf"), [[2.76, -2.1, 0.5, 0.05, 4], [2.8, -1.9, 0.62, 0.08, 4], [2.8, 0.6, 0.62, 0.08, 4], [2.76, 0.9, 0.5, 0.04, 4]], 18); // máy lạnh trên nóc
    for (const s of [-1, 1]) {
      const right = s < 0;
      for (const z of [-3.85, -2.75, -1.6, -0.45, 0.7, 1.85, 2.42, 3.72]) if (!right || (z !== 1.85)) T.box(BLACK, s * (W - 0.012), 1.9, z, 0.03, 0.92, 0.07);
      for (const z of [-3.3, -2.2, -1, 0.15]) T.box(BLACK, s * (W - 0.006), 2.13, z, 0.02, 0.014, 1);
      for (const z of [-2.5, 2.05]) T.disc(BLACK, s * (W - 0.05), r + 0.04, z, r + 0.1, 0.14, 34), T.ring(green, s * (W + 0.02), r + 0.04, z, r + 0.11, 0.025, PI + 0.4, -0.2), wheel(T, s * (W - 0.1), z, r, 0.24);
      T.box(dye("gloss", "#f6c445"), s * (W + 0.004), 0.62, -0.25, 0.012, 0.05, 3.6);
      // Đèn, gương dài như râu
      T.ball(DARK, s * 0.82, 0.78, L - 0.04, 0.23, 0.13, 0.07, 0, s * 0.22), T.ball(LAMP, s * 0.8, 0.79, L - 0.005, 0.12, 0.09, 0.05, 0, s * 0.22), T.ball(AMBER, s * 0.99, 0.78, L - 0.07, 0.06, 0.08, 0.05);
      T.ball(RED, s * 0.9, 0.95, -L - 0.01, 0.1, 0.16, 0.04), T.ball(AMBER, s * 0.9, 0.68, -L - 0.01, 0.1, 0.07, 0.04), T.ball(RED, s * 0.8, 2.52, -L, 0.08, 0.03, 0.03);
      T.pipe(BLACK, [[s * 0.95, 2.42, L - 0.05], [s * 1.2, 2.36, L + 0.2], [s * 1.24, 2.1, L + 0.2]], 0.018, 6), T.ball(BLACK, s * 1.24, 1.94, L + 0.2, 0.09, 0.19, 0.05), T.ball(M.inox, s * 1.24, 1.94, L + 0.175, 0.074, 0.165, 0.035);
    }
    // Hai cửa gấp bên phải, sát lề đường
    for (const z of [3.05, 0.13]) {
      T.box(BLACK, -W - 0.004, 1.32, z, 0.02, 1.98, 1.02);
      for (const q of [-0.245, 0.245]) T.box(green, -W - 0.014, 0.72, z + q, 0.02, 0.62, 0.46), T.box(GLASS, -W - 0.014, 1.66, z + q, 0.02, 1.2, 0.42), T.box(white, -W - 0.018, 1.04, z + q, 0.02, 0.04, 0.46), T.pipe(M.vangTuoi, [[-W - 0.04, 1.15, z + q * 0.3], [-W - 0.04, 1.75, z + q * 0.3]], 0.014, 6);
    }
    // Kính trước có cần gạt, lưới gió, cản trước
    for (const s of [-1, 1]) T.pipe(BLACK, [[s * 0.12, 1.45, L + 0.03], [s * 0.72, 1.62, L + 0.02]], 0.014, 5);
    T.box(BLACK, 0, 1.9, L - 0.02, 0.04, 0.9, 0.04), T.loft(DARK, [[0.98, L - 0.02, 0.52, 0.09, 4], [0.98, L + 0.035, 0.48, 0.075, 4]], 18), T.loft(BLACK, [[0.5, L - 0.1, 1.04, 0.1, 5], [0.5, L + 0.07, 0.96, 0.08, 5]], 20), T.box(M.trang, 0, 0.6, L + 0.055, 0.5, 0.12, 0.02), T.box(DARK, 0, 0.6, L + 0.067, 0.38, 0.06, 0.002);
    T.box(GLASS, 0, 1.95, -L - 0.02, 1.7, 0.7, 0.02), T.box(BLACK, 0, 0.55, -L - 0.04, 2, 0.16, 0.12);
    // Ghế nhựa có nệm, khách ngồi ngay trên ghế, bác tài, tay vịn vàng
    const FOLKS = [["#e0b088", "#2a2322", "#d995a4", "#4a6488", "long"], ["#c99068", "#6d6a66", "#7f9fc4", "#59606b", "short"], ["#f0c8a3", "#4a2d20", "#f0b93a", "#33435e", "bun", "phone"], ["#d6a075", "#1f1c20", "#48a35b", "#3b3f47", "cap", "#c2353c"], ["#e9ba92", "#2a2322", "#8d5bb0", "#2c3038", "short", "phone"], ["#e2b088", "#cfccc5", "#e8e0cf", "#5a4a63", "bun"], ["#dda97d", "#1f1c20", "#d8644a", "#4a6488", "short"]];
    const row = (x, z) => {
      T.add(dye("cloth", "#2f6ac0"), loft([[1.34, z + 0.23, 0.2, 0.025], [1.33, z + 0.19, 0.25, 0.045], [1.33, z - 0.12, 0.26, 0.045], [1.36, z - 0.2, 0.26, 0.045], [1.6, z - 0.25, 0.26, 0.04], [1.86, z - 0.29, 0.24, 0.035], [1.92, z - 0.3, 0.17, 0.02]], 16), spot(x, 0, 0));
      T.box(DARK, x, 1.12, z, 0.07, 0.36, 0.26);
      T.pipe(M.vangTuoi, [[x - 0.15, 1.9, z - 0.3], [x - 0.13, 1.97, z - 0.31], [x + 0.13, 1.97, z - 0.31], [x + 0.15, 1.9, z - 0.3]], 0.012, 6);
    };
    for (let i = 0, k = 0; i < 6; i++) for (const x of [-0.7, 0.7]) {
      const z = -3.3 + i * 0.92;
      if (x < 0 && Math.abs(z - 0.13) < 0.7) continue; // chừa lối cửa giữa
      row(x, z);
      if ((i * 3 + (x > 0 ? 1 : 0)) % 5 < 3) sitter(T, x, 1.985, z - 0.02, FOLKS[k++ % FOLKS.length]);
    }
    for (const z of [-2.9, -1.1, 0.9, 2.4]) for (const s of [-1, 1]) T.pipe(M.vangTuoi, [[s * 0.36, 0.95, z], [s * 0.36, 2.36, z]], 0.016, 6);
    // Thanh vịn trên nóc có dây đai đong đưa
    for (const s of [-1, 1]) {
      T.pipe(M.vangTuoi, [[s * 0.36, 2.3, -3.6], [s * 0.36, 2.3, 2.6]], 0.014, 6);
      for (let z = -3.2; z < 2.4; z += 0.7) T.box(BLACK, s * 0.36, 2.22, z, 0.02, 0.14, 0.012), T.add(M.trang, new THREE.TorusGeometry(0.045, 0.009, 6, 16), spot(s * 0.36, 2.11, z, 0, PI / 2));
    }
    // Buồng lái
    row(0.6, 3.0), sitter(T, 0.6, 1.985, 2.98, ["#c08a62", "#3a3432", "#5f88a6", "#2c3038", "short", "wheel"]);
    T.add(BLACK, new THREE.TorusGeometry(0.2, 0.018, 8, 26), spot(0.6, 1.62, 3.38, 1.1)), T.pipe(BLACK, [[0.6, 1.62, 3.38], [0.6, 1.35, 3.6]], 0.03, 8), T.box(DARK, 0, 1.28, 3.76, 2, 0.24, 0.42), T.box(M.trang, 0.6, 1.42, 3.68, 0.36, 0.06, 0.12);
    T.box(DARK, 0.6, 1.4, 2.5, 0.9, 0.9, 0.03), T.box(M.vangTuoi, -0.3, 1.2, 2.7, 0.24, 0.5, 0.2);
  }

  return { bike, car, bus, loft, hands, spot };
})();
