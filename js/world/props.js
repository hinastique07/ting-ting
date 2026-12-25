// Đồ lặt vặt cho khu phố đỡ trống: võng, thùng rác, thùng thư, xe nước mía, sạp báo, chum nước, mèo, vịt...
// Mỗi món là một hàm nhỏ, cuối file mới rải chúng ra từng khu. Món nào bấm được thì gọi thing(), chuyện xảy ra nằm bên toys.js.

function buildProps(scene, { kit, sign, plant, stool, H, boat, shadeTree, bench, bobbing, town, lampAt }) {
  const { M, R, dye, paint, makeBatch } = Scenery;
  const { box, tube, ball, rod, add, place, wall, leaves, blade } = kit;
  const PI = Math.PI, NORTH = PI, SOUTH = 0, EAST_ = PI / 2, WEST_ = -PI / 2;
  const thing = (label, at, size, arg) => town.out.things.push({ label, at, size, arg });
  const c = (color) => dye("matte", color), gloss = (color) => dye("gloss", color), cloth = (color) => dye("cloth", color);
  const small = []; // đồ nhỏ, đứng xa thì khỏi vẽ
  function moving(x, y, z, build, parent = scene) {
    const g = new THREE.Group(), m = makeBatch(g);
    g.position.set(x, y, z), build(m, g), m.flush(), parent.add(g);
    if (parent === scene) small.push(g);
    return g;
  }

  // ---------- Từng món ----------

  // Võng khung sắt, nằm dọc theo z. Cái võng treo ở hai đầu nên cả tấm vải xoay quanh trục đó
  const hammocks = (town.out.moving.hammocks = []);
  function hammock(x, z, color, sleeper) {
    for (const s of [-1, 1]) {
      for (const q of [-0.36, 0.36]) rod(M.sat, [x + q, 0.03, z + s * 1.36], [x, 1.22, z + s * 1.2], 0.022);
      rod(M.sat, [x - 0.36, 0.03, z + s * 1.36], [x + 0.36, 0.03, z + s * 1.36], 0.022);
    }
    for (const q of [-0.36, 0.36]) rod(M.sat, [x + q, 0.03, z - 1.36], [x + q, 0.03, z + 1.36], 0.018);
    wall(x, 0, z, 0.8, 0.75, 2.7);
    const at = (u, v) => [u * (0.44 - 0.14 * v * v), -0.4 - 0.36 * (1 - v * v) + 0.2 * u * u * (1 - 0.5 * v * v), v * 0.88];
    const g = moving(x, 1.2, z, (m) => {
      const n = 10, rows = 14;
      for (let i = 0; i < n; i++) {
        const p = [];
        for (let j = 0; j < rows; j++) {
          const [a, b, d, e] = [at((i / n) * 2 - 1, (j / rows) * 2 - 1), at(((i + 1) / n) * 2 - 1, (j / rows) * 2 - 1), at(((i + 1) / n) * 2 - 1, ((j + 1) / rows) * 2 - 1), at((i / n) * 2 - 1, ((j + 1) / rows) * 2 - 1)];
          p.push(a, d, b, a, e, d, a, b, d, a, d, e);
        }
        const shape = new THREE.BufferGeometry();
        shape.setAttribute("position", new THREE.Float32BufferAttribute(p.flat(), 3)), shape.setAttribute("uv", new THREE.Float32BufferAttribute(p.flatMap((q) => [q[0] * 2, q[2] * 2]), 2)), shape.computeVertexNormals();
        m.add(cloth(i % 5 === 2 ? "#f3ead2" : color), shape);
      }
      for (const s of [-1, 1]) for (let i = 0; i <= 6; i++) m.rod(cloth("#e9dcc0"), [0, 0, s * 1.2], at((i / 6) * 2 - 1, s), 0.006, 4);
      if (!sleeper) return;
      // Có người ngủ trưa: nón lá úp mặt, khăn đắp ngang bụng, thò hai bàn chân
      m.add(cloth("#4f7f8c"), new THREE.CapsuleGeometry(0.17, 0.46, 6, 14), m.place(0, -0.56, 0.18, PI / 2)), m.add(cloth("#c2353c"), new THREE.CapsuleGeometry(0.185, 0.34, 6, 14), m.place(0, -0.57, -0.12, PI / 2));
      for (const s of [-1, 1]) m.rod(c("#2f3440"), [s * 0.08, -0.6, -0.36], [s * 0.1, -0.44, -0.78], 0.062), m.add(c("#d6a57c"), new THREE.CapsuleGeometry(0.042, 0.1, 4, 10), m.place(s * 0.11, -0.36, -0.86, 0.2)), m.rod(cloth("#4f7f8c"), [s * 0.17, -0.5, 0.34], [s * 0.05, -0.38, 0.02], 0.045), m.ball(c("#d6a57c"), s * 0.03, -0.37, -0.02, 0.045);
      m.ball(c("#d6a57c"), 0, -0.45, 0.58, 0.12), m.add(cloth("#e2cd94"), new THREE.ConeGeometry(0.26, 0.17, 24), m.place(0, -0.33, 0.55, -0.35));
    });
    const h = { g, x, z, push: sleeper ? 0.12 : 0.03, base: sleeper ? 0.12 : 0.02, phase: x };
    hammocks.push(h);
    if (!sleeper) thing("Nằm võng", [x, 0.25, z], [0.95, 0.9, 2.3], `vong:${hammocks.length - 1}`);
    else thing("Coi người ta ngủ trưa", [x, 0.25, z], [0.95, 0.9, 2.3], "ngutrua");
  }

  // Ba thùng rác phân loại, xếp dọc theo x hoặc z
  function bins(x, z, facing = SOUTH) {
    const F = H.frame(x, z, facing);
    [["#3f8f4a", "HỮU CƠ"], ["#e0a02c", "TÁI CHẾ"], ["#6d757c", "CÒN LẠI"]].forEach(([color, name], i) => {
      const u = (i - 1) * 0.62, m = gloss(color);
      F.add(m, new THREE.CylinderGeometry(0.36, 0.29, 0.78, 4, 1, false, PI / 4), u, 0.47, 0), F.box(gloss("#2c3136"), u, 0.84, 0, 0.56, 0.05, 0.56), F.box(m, u, 0.89, -0.02, 0.54, 0.07, 0.52, { rx: 0.06 });
      F.rod(M.than, [u - 0.22, 0.86, -0.3], [u + 0.22, 0.86, -0.3], 0.02), F.box(M.trang, u, 0.42, 0.236, 0.3, 0.22, 0.012, { rx: 0.09 });
      for (const s of [-1, 1]) F.add(M.than, new THREE.CylinderGeometry(0.07, 0.07, 0.05, 14), u + s * 0.2, 0.07, -0.22, 0, 0, PI / 2);
      F.sign([[name, 1]], u, 0.53, 0.262, 0.28, 0.1, { bg: "transparent", fg: color, lit: false, frame: false });
    });
    F.wall(0, 0, 0, 1.9, 0.95, 0.6);
    thing("Bỏ rác", [x, 0, z], facing % PI ? [0.8, 1, 2] : [2, 1, 0.8], "thungrac");
  }
  function cone(x, z) {
    box(M.than, x, 0, z, 0.36, 0.035, 0.36), add(M.cam, new THREE.ConeGeometry(0.13, 0.56, 18), place(x, 0.31, z)), add(M.trang, new THREE.CylinderGeometry(0.062, 0.084, 0.1, 18), place(x, 0.34, z)), wall(x, 0, z, 0.3, 0.5, 0.3);
  }
  // Két nhựa nước ngọt chồng lên nhau, két trên cùng lộ mấy cổ chai
  function crates(x, z, n, colors) {
    for (let i = 0; i < n; i++) {
      const y = i * 0.27, m = gloss(colors[i % colors.length]), t = R(0.08, -0.08);
      box(m, x, y, z, 0.44, 0.25, 0.32, { ry: t }), box(M.than, x, y + 0.08, z, 0.45, 0.07, 0.2, { ry: t });
    }
    for (let i = 0; i < 12; i++) tube(gloss("#3d6b45"), x - 0.15 + (i % 4) * 0.1, n * 0.27 - 0.03, z - 0.1 + Math.floor(i / 4) * 0.1, 0.014, 0.034, 0.13, { sides: 9 }), i % 5 || tube(M.do, x - 0.15 + (i % 4) * 0.1, n * 0.27 + 0.1, z - 0.1 + Math.floor(i / 4) * 0.1, 0.018, 0.018, 0.014, { sides: 9 });
    wall(x, 0, z, 0.46, n * 0.27, 0.36);
  }
  function parcels(x, z, more = 3) {
    const card = ["#c89b62", "#b98a52", "#d3aa73"];
    for (let i = 0; i < more; i++) {
      const w = 0.5 - i * 0.07, y = i * 0.34, t = R(0.3, -0.3);
      box(c(card[i % 3]), x, y, z, w, 0.33, w * 0.8, { ry: t }), box(c("#e9d6ae"), x, y + 0.325, z, w * 0.16, 0.008, w * 0.81, { ry: t });
      for (const s of [-1, 1]) add(c("#f3efe2"), new THREE.BoxGeometry(w * 0.3, 0.1, 0.004), place(x, y, z, 0, t, 0).multiply(place(w * 0.24, 0.2, s * w * 0.402))), add(M.than, new THREE.BoxGeometry(w * 0.2, 0.012, 0.005), place(x, y, z, 0, t, 0).multiply(place(w * 0.24, 0.215, s * w * 0.402)));
    }
    wall(x, 0, z, 0.5, more * 0.33, 0.45);
  }
  function gas(x, z, color) {
    const m = gloss(color);
    tube(m, x, 0.05, z, 0.16, 0.16, 0.46, { sides: 22 }), ball(m, x, 0.51, z, 0.16, 0.5), ball(m, x, 0.06, z, 0.16, 0.36), tube(M.dong, x, 0.58, z, 0.03, 0.03, 0.09);
    add(m, new THREE.TorusGeometry(0.1, 0.014, 6, 20), place(x, 0.7, z, PI / 2));
    for (let i = 0; i < 3; i++) rod(m, [x + Math.cos(i * 2.1) * 0.1, 0.57, z + Math.sin(i * 2.1) * 0.1], [x + Math.cos(i * 2.1) * 0.1, 0.7, z + Math.sin(i * 2.1) * 0.1], 0.01, 5);
    wall(x, 0, z, 0.32, 0.7, 0.32);
  }
  function jug(x, z, y = 0) {
    const blue = gloss("#5a9fd0");
    tube(blue, x, y, z, 0.135, 0.135, 0.34, { sides: 20 }), ball(blue, x, y + 0.34, z, 0.135, 0.55), tube(M.xanhNhua, x, y + 0.4, z, 0.032, 0.032, 0.08), y || wall(x, 0, z, 0.28, 0.46, 0.28);
    for (const h of [0.1, 0.2, 0.3]) add(blue, new THREE.TorusGeometry(0.136, 0.008, 5, 22), place(x, y + h, z, PI / 2));
  }
  // Lu nước sành, có nắp gỗ và gáo dừa
  function jar(x, z, s = 1) {
    const outline = [[0, 0], [0.2, 0], [0.33, 0.24], [0.34, 0.42], [0.25, 0.62], [0.27, 0.68], [0.2, 0.68]].map(([a, b]) => new THREE.Vector2(a * s, b * s));
    add(gloss("#7a4a30"), new THREE.LatheGeometry(outline, 26), place(x, 0, z)), add(gloss("#9a6540"), new THREE.TorusGeometry(0.335 * s, 0.012, 6, 28), place(x, 0.36 * s, z, PI / 2));
    tube(M.go, x, 0.67 * s, z, 0.25 * s, 0.25 * s, 0.03, { sides: 22 }), ball(M.voCay, x + 0.06, 0.74 * s, z, 0.075, 0.7), rod(M.goSang, [x + 0.06, 0.74 * s, z], [x + 0.36 * s, 0.82 * s, z + 0.1], 0.009, 5), wall(x, 0, z, 0.62 * s, 0.7 * s, 0.62 * s);
  }
  // Tủ điện đầu đường
  function cabinet(x, z, facing) {
    const F = H.frame(x, z, facing);
    F.box(M.beTong, 0, 0, 0, 0.78, 0.18, 0.42), F.box(c("#9fa9a4"), 0, 0.18, 0, 0.7, 1.12, 0.34, { solid: true }), F.box(c("#8b9691"), 0, 1.3, 0.02, 0.78, 0.05, 0.42);
    for (const s of [-1, 1]) F.box(c("#939d98"), s * 0.17, 0.25, 0.175, 0.32, 0.98, 0.012), F.box(M.than, s * 0.04, 0.72, 0.186, 0.02, 0.12, 0.02);
    F.sign([["⚡", 2], ["CÓ ĐIỆN", 0.7]], 0.17, 0.95, 0.19, 0.24, 0.27, { bg: "#eab63a", fg: "#25272a", lit: false, frame: false });
    F.sign([["Rao vặt", 1], ["xin dán chỗ khác", 0.7]], -0.17, 0.62, 0.19, 0.27, 0.19, { bg: "#f7f3e6", fg: "#8a3a32", lit: false, frame: false, tilt: 0.06 });
  }
  function hydrant(x, z) {
    tube(M.do, x, 0, z, 0.13, 0.15, 0.08, { sides: 18 }), tube(M.do, x, 0.08, z, 0.085, 0.095, 0.42, { sides: 18 }), ball(M.do, x, 0.5, z, 0.1, 0.8), tube(M.do, x, 0.56, z, 0.025, 0.03, 0.07);
    rod(M.do, [x - 0.17, 0.36, z], [x + 0.17, 0.36, z], 0.045, 12);
    for (const s of [-1, 1]) add(M.inox, new THREE.CylinderGeometry(0.055, 0.055, 0.03, 8), place(x + s * 0.18, 0.36, z, 0, 0, PI / 2));
    wall(x, 0, z, 0.32, 0.62, 0.28);
  }
  function mailbox(x, z, facing) {
    const F = H.frame(x, z, facing), y = gloss("#eab63a");
    F.tube(M.sat, 0, 0, 0, 0.04, 0.06, 0.8), F.box(y, 0, 0.78, 0, 0.44, 0.5, 0.32), F.add(y, new THREE.CylinderGeometry(0.16, 0.16, 0.44, 22, 1, false, 0, PI), 0, 1.28, 0, 0, 0, PI / 2), F.box(M.than, 0, 1.16, 0.166, 0.28, 0.03, 0.012), F.box(gloss("#d9a22c"), 0, 1.2, 0.18, 0.32, 0.03, 0.05);
    F.sign([["THƯ", 1.4], ["lấy lúc 9 giờ", 0.7]], 0, 0.97, 0.168, 0.36, 0.22, { bg: "#1f4f96", fg: "#ffffff", lit: false, frame: false }), F.wall(0, 0, 0, 0.46, 1.4, 0.36);
    thing("Mở thùng thư", [x, 0.6, z], [0.7, 0.9, 0.7], "hopthu");
  }
  // Bồn hoa gạch dài
  function planter(x, z, long, turn, kind = 0) {
    const w = turn ? 0.44 : long, d = turn ? long : 0.44;
    box(M.gachOp, x, 0, z, w, 0.36, d, { solid: true }), box(M.trangVoi, x, 0.36, z, w + 0.06, 0.05, d + 0.06), leaves(dye("leaf", "#b4bfae"), x, 0.52, z, w * 0.44, 0.16, d * 0.44, Math.round(long * 24), 0.26), leaves(M.la, x, 0.58, z, w * 0.47, 0.2, d * 0.47, Math.round(long * 34), 0.24);
    if (kind) for (let i = 0; i < long * 11; i++) { const q = [x + R(w * 0.45, -w * 0.45), 0.69 + R(0.1, 0), z + R(d * 0.4, -d * 0.4)], hue = cloth(["#e2607f", "#f0b93a", "#f3f1ea", "#8d5bb0"][(i + kind) % 4]); for (let k = 0; k < 5; k++) blade(hue, q, [Math.cos(k * 1.26), 0.5, Math.sin(k * 1.26)], 0.07, 0.05, 0.1); ball(M.vangTuoi, q[0], q[1] + 0.012, q[2], 0.014), rod(M.la, [q[0] + R(0.03, -0.03), 0.42, q[2] + R(0.03, -0.03)], q, 0.005, 4); }
    else leaves(M.hoaGiay, x, 0.68, z, w * 0.45, 0.14, d * 0.45, Math.round(long * 14), 0.2);
  }
  // Dù lớn cắm giữa cái chân bê tông
  function parasol(x, z, a, b, high = 2.3, r = 1.35) {
    tube(M.beTong, x, 0, z, 0.24, 0.28, 0.12, { sides: 20 }), rod(M.sat, [x, 0, z], [x, high + 0.5, z], 0.022), wall(x, 0, z, 0.3, 2, 0.3);
    for (let i = 0; i < 10; i++) add(cloth(i % 2 ? a : b), new THREE.ConeGeometry(r, 0.52, 3, 1, true, (i * PI) / 5, PI / 5), place(x, high + 0.26, z)), add(cloth(i % 2 ? a : b), new THREE.CylinderGeometry(r, r, 0.13, 3, 1, true, (i * PI) / 5, PI / 5), place(x, high - 0.06, z)), rod(M.sat, [x, high + 0.46, z], [x + Math.sin((i * PI) / 5) * r * 0.98, high - 0.01, z + Math.cos((i * PI) / 5) * r * 0.98], 0.008, 4), rod(M.sat, [x, high - 0.12, z], [x + Math.sin((i * PI) / 5) * r * 0.55, high + 0.2, z + Math.cos((i * PI) / 5) * r * 0.55], 0.006, 4);
    add(c("#e6d8bd"), new THREE.ConeGeometry(r - 0.02, 0.5, 20, 1, true).scale(-1, 1, 1), place(x, high + 0.25, z)), ball(M.trang, x, high + 0.53, z, 0.035), tube(M.sat, x, high - 0.16, z, 0.036, 0.036, 0.08, { sides: 12 });
  }
  // Mèo nằm cuộn, bốn chân xếp dưới bụng. y là mặt nó nằm lên, nên bụng với đuôi phải chạm đúng y = 0 của nhóm
  const tails = [], naps = [];
  function cat(x, y, z, turn, fur, patch, name) {
    const g = moving(x, y, z, (m, me) => {
      const a = cloth(fur), b = cloth(patch), cream = cloth("#f6efe2"), pink = cloth("#d98a8a");
      const blob = (mat, x0, y0, z0, r1, r2 = r1, r3 = r1, rx = 0, ry = 0, rz = 0) => m.add(mat, new THREE.SphereGeometry(1, 22, 16), m.place(x0, y0, z0, rx, ry, rz).scale(new THREE.Vector3(r1, r2, r3)));
      // Thân, hông, ngực. Khối tròn lún xuống 1 phân, phần lún bị mặt ghế che nên nhìn như nặng thật
      blob(a, 0, 0.088, -0.03, 0.112, 0.098, 0.175), blob(a, 0, 0.086, 0.085, 0.092, 0.09, 0.095);
      for (const s of [-1, 1]) blob(a, s * 0.066, 0.062, -0.105, 0.062, 0.07, 0.09, 0, s * 0.25), blob(a, s * 0.045, 0.024, 0.155, 0.028, 0.026, 0.055, 0, s * -0.12), blob(cream, s * 0.041, 0.019, 0.196, 0.024, 0.02, 0.026);
      blob(cream, 0, 0.07, 0.15, 0.05, 0.05, 0.038);
      // Vằn trên lưng ôm theo thân
      for (const [q, r] of [[-0.13, 0.082], [-0.075, 0.096], [-0.02, 0.1], [0.035, 0.094]]) m.add(b, new THREE.TorusGeometry(r, 0.0075, 6, 20, 1.9), m.place(0, 0.092 - r * 0.02, q, 0.05, 0, PI / 2 - 0.95).scale(new THREE.Vector3(1.1, 0.99, 1.6)));
      // Đầu gối lên hai chân trước
      blob(a, 0, 0.142, 0.158, 0.074, 0.064, 0.064), blob(a, 0, 0.128, 0.172, 0.078, 0.047, 0.055);
      for (const s of [-1, 1]) blob(cream, s * 0.018, 0.118, 0.224, 0.022, 0.017, 0.017);
      blob(pink, 0, 0.131, 0.239, 0.0075, 0.0055, 0.005), m.rod(M.than, [0, 0.127, 0.24], [0, 0.12, 0.241], 0.0014, 4);
      for (const q of [-0.026, 0, 0.026]) m.rod(b, [q * 0.8, 0.186, 0.204], [q, 0.203, 0.178], 0.0042, 5);
      for (const s of [-1, 1]) {
        m.add(a, new THREE.ConeGeometry(0.029, 0.056, 14), m.place(s * 0.046, 0.21, 0.15, 0.08, 0, s * -0.28).scale(new THREE.Vector3(1, 1, 0.5))), m.add(pink, new THREE.ConeGeometry(0.018, 0.038, 12), m.place(s * 0.0455, 0.206, 0.1585, 0.08, 0, s * -0.28).scale(new THREE.Vector3(1, 1, 0.4)));
        m.add(M.than, new THREE.TorusGeometry(0.0135, 0.0025, 5, 12, PI), m.place(s * 0.033, 0.153, 0.2155, -0.25, s * 0.35, PI)); // mắt nhắm cong cong
        for (const q of [-0.012, 0.004, 0.018]) m.rod(M.trang, [s * 0.03, 0.12 + q * 0.4, 0.228], [s * 0.1, 0.117 + q * 1.6, 0.222], 0.0009, 4);
      }
      // Đuôi vòng quanh hông, nằm sát mặt ghế
      const p = (k) => { const t = 0.35 + k * 0.17; return [Math.sin(t) * 0.142, 0.021, -0.03 - Math.cos(t) * 0.2]; };
      for (let k = 0; k < 11; k++) m.rod(k > 7 ? b : a, p(k), p(k + 1), 0.0215 - k * 0.0004, 10), m.ball(k > 7 ? b : a, ...p(k + 1), 0.0212 - k * 0.0004);
      // Chóp đuôi là nhóm riêng, thỉnh thoảng phẩy nhẹ
      const [tx, ty, tz] = p(11), t = moving(tx, ty, tz, (w) => { const q = (k) => [-Math.sin(k * 0.34) * 0.028 * k * 0.5, 0.0025 * k * k, k * 0.021]; for (let k = 0; k < 4; k++) w.rod(b, q(k), q(k + 1), 0.0165 - k * 0.001, 10), w.ball(b, ...q(k + 1), 0.0162 - k * 0.001); }, me);
      tails.push({ g: t, k: tails.length * 2.1 });
    });
    g.rotation.y = turn, naps.push(g), g.userData.meo = name;
    thing(`Vuốt ve ${name}`, [x, y, z], [0.5, 0.35, 0.5], "meo");
  }
  // Dây cờ tam giác nhỏ
  function flags(a, b, sag = 0.5, n = 12) {
    const at = (t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t - (i === 1 ? Math.sin(t * PI) * sag : 0)), turn = Math.atan2(b[0] - a[0], b[2] - a[2]) + PI / 2;
    for (let i = 0; i < n; i++) {
      rod(M.trang, at(i / n), at((i + 1) / n), 0.006, 4);
      const [x, y, z] = at((i + 0.5) / n), tri = new THREE.CylinderGeometry(0.17, 0.17, 0.012, 3);
      add(cloth(["#d8453f", "#f0b93a", "#2f78c4", "#48a35b", "#f3f1ea"][i % 5]), tri, place(x, y - 0.085, z, 0, turn, 0).multiply(place(0, 0, 0, PI / 2)));
    }
  }
  function lifebuoy(x, z) {
    for (let i = 0; i < 8; i++) add(i % 2 ? M.trang : M.cam, new THREE.TorusGeometry(0.24, 0.06, 10, 8, PI / 4), place(x, 0.66, z, 0, 0, (i * PI) / 4));
    add(cloth("#e9dcc0"), new THREE.TorusGeometry(0.315, 0.008, 5, 40), place(x, 0.66, z));
  }
  function dish(x, y, z, facing) {
    const F = H.frame(x, z, facing);
    F.rod(M.sat, [0, y, 0], [0, y + 0.1, 0.35], 0.022), F.add(c("#dfe3e0"), new THREE.SphereGeometry(0.62, 20, 8, 0, PI * 2, 0, 0.62), 0, y - 0.3, 0.2, 0.95), F.add(c("#c8cdca"), new THREE.SphereGeometry(0.61, 20, 8, 0, PI * 2, 0, 0.62).scale(-1, 1, 1), 0, y - 0.3, 0.2, 0.95), F.rod(M.sat, [0, y - 0.02, 0.56], [0, y + 0.3, 0.86], 0.012, 5), F.ball(M.than, 0, y + 0.3, 0.86, 0.045);
  }
  // Rổ, sọt mây đựng trái cây
  function basket(x, z, color) {
    add(cloth("#c9a05e"), new THREE.CylinderGeometry(0.25, 0.18, 0.2, 20), place(x, 0.1, z)), add(cloth("#a8803f"), new THREE.TorusGeometry(0.25, 0.018, 6, 24), place(x, 0.2, z, PI / 2));
    for (let i = 0; i < 11; i++) { const a = i * 2.4, r = Math.sqrt(i / 11) * 0.18; ball(gloss(color), x + Math.cos(a) * r, 0.24 + (i < 4 ? 0.05 : 0), z + Math.sin(a) * r, 0.062); }
    wall(x, 0, z, 0.46, 0.3, 0.46);
  }

  // ---------- Rải ra phố ----------

  function pho() {
    bins(-11.2, 40.62, SOUTH), bins(9.4, 48.5, NORTH), bins(25.6, 40.6, SOUTH);
    cabinet(-20, 38.98, SOUTH), cabinet(30.3, 38.98, SOUTH), cabinet(26, 51.3, NORTH);
    mailbox(8.6, 40.55, SOUTH), hydrant(-1.8, 40.6), hydrant(15.9, 40.7);
    // Nắp cống và miệng thoát nước
    for (const [x, z] of [[-15, 43], [-1.5, 46.2], [10, 46], [22, 42.8], [30, 46.2]]) tube(c("#5d6064"), x, -0.035, z, 0.36, 0.36, 0.012, { sides: 28 }), add(M.than, new THREE.TorusGeometry(0.36, 0.018, 5, 30), place(x, -0.024, z, PI / 2)), [0.12, 0.22].forEach((r) => add(c("#494c50"), new THREE.TorusGeometry(r, 0.012, 4, 24), place(x, -0.022, z, PI / 2)));
    for (let x = -22; x < 40; x += 8.6) for (const z of [41.2, 47.8]) { box(c("#54575b"), x, -0.034, z, 0.8, 0.012, 0.26); for (let i = 0; i < 7; i++) box(M.than, x - 0.33 + i * 0.11, -0.022, z, 0.05, 0.004, 0.2); }

    // Góc đang sửa đường
    for (const [x, z] of [[-22.85, 49.85], [-24.05, 49.4], [-21.7, 48.4], [-21.7, 49.4]]) cone(x, z);
    add(c("#8a6447"), new THREE.CylinderGeometry(0.62, 0.66, 0.03, 11).scale(1.3, 1, 0.68), place(-22.9, 0.012, 48.98)), add(c("#4a3226"), new THREE.CylinderGeometry(0.46, 0.5, 0.008, 10).scale(1.3, 1, 0.62), place(-22.88, 0.03, 48.99)), rod(M.cam, [-22.95, 0.035, 49.2], [-22.35, 0.045, 48.9], 0.05, 12);
    for (let i = 0; i < 13; i++) { const a = i * 0.49, w = R(0.2, 0.09); box(i % 3 ? M.beTong : dye("floorTile", "#c9b7a4", 0.6), -22.9 + Math.cos(a) * R(0.86, 0.74), 0.012, 48.98 + Math.sin(a) * R(0.47, 0.4), w, 0.045, w * 0.7, { ry: R(3, 0), rx: R(0.2, -0.2) }); }
    add(c("#d3b483"), new THREE.ConeGeometry(0.42, 0.36, 20), place(-23.2, 0.18, 48.9)), wall(-22.9, 0, 48.95, 1.5, 0.4, 0.8);
    rod(M.goSang, [-22.6, 0.05, 49.1], [-22.3, 1.05, 48.75], 0.016), box(M.sat, -22.63, 0.01, 49.12, 0.2, 0.26, 0.03, { rx: -0.3 });
    sign([["ĐANG SỬA", 1.2], ["từ hồi bác còn trẻ", 0.7]], -22.85, 0.95, 48.38, 1.2, 0.42, NORTH, { bg: "#eab63a", fg: "#25272a", lit: false });
    sign([["ĐANG SỬA", 1.2], ["từ hồi bác còn trẻ", 0.7]], -22.85, 0.95, 48.42, 1.2, 0.42, SOUTH, { bg: "#eab63a", fg: "#25272a", lit: false });
    for (const s of [-1, 1]) rod(M.sat, [-22.85 + s * 0.5, 0, 48.4], [-22.85 + s * 0.5, 1.15, 48.4], 0.018);

    // Góc vá xe: bơm, chậu nước, hộp đồ nghề, chồng vỏ xe
    for (let i = 0; i < 4; i++) add(M.than, new THREE.TorusGeometry(0.25, 0.075, 10, 26), place(-17.6 + R(0.03, -0.03), 0.08 + i * 0.145, 40.45, PI / 2));
    wall(-17.6, 0, 40.45, 0.64, 0.62, 0.64);
    sign([["VÁ XE", 1.3], ["ruột mới 40K", 0.7]], -17.6, 0.42, 40.12, 0.5, 0.26, NORTH, { bg: "#f7f3e6", fg: "#b8323a", lit: false, frame: false, hand: true }), sign([["VÁ XE", 1.3], ["ruột mới 40K", 0.7]], -17.6, 0.84, 40.45, 0.62, 0.32, SOUTH, { bg: "#f7f3e6", fg: "#b8323a", lit: false, frame: false, hand: true });
    tube(M.xanhNhua, -16.85, 0, 40.55, 0.26, 0.2, 0.18, { sides: 24 }), tube(gloss("#8fc4d0"), -16.85, 0.15, 40.55, 0.23, 0.23, 0.015, { sides: 24 }), box(M.do, -16.3, 0, 40.5, 0.46, 0.2, 0.24), rod(M.than, [-16.42, 0.27, 40.5], [-16.18, 0.27, 40.5], 0.014), rod(M.than, [-16.42, 0.18, 40.5], [-16.42, 0.27, 40.5], 0.01, 5), rod(M.than, [-16.18, 0.18, 40.5], [-16.18, 0.27, 40.5], 0.01, 5), box(M.inox, -16.3, 0.1, 40.625, 0.07, 0.06, 0.012), rod(M.goSang, [-17.6, 0.1, 40.42], [-17.6, 0.9, 40.42], 0.014, 6), wall(-16.55, 0, 40.5, 1, 0.3, 0.4);
    tube(M.vangTuoi, -15.75, 0.04, 40.5, 0.035, 0.035, 0.46), rod(M.sat, [-15.75, 0.5, 40.5], [-15.75, 0.78, 40.5], 0.01), rod(M.than, [-15.9, 0.78, 40.5], [-15.6, 0.78, 40.5], 0.02), box(M.sat, -15.75, 0, 40.5, 0.28, 0.04, 0.12);
    for (let i = 0; i < 22; i++) { const p = (k) => { const a = k * 0.4; return [-15.52 - Math.cos(a) * (0.19 - k * 0.003), 0.014 + Math.max(0, 0.18 - k * 0.045), 40.62 + Math.sin(a) * (0.15 - k * 0.002)]; }; rod(M.than, p(i), p(i + 1), 0.011, 6), ball(M.than, ...p(i + 1), 0.011); }

    // Xe nước mía có dù, ghế nhựa
    const F = H.frame(27.2, 50.3, NORTH);
    F.box(M.inox, 0, 0.32, 0, 1.3, 0.62, 0.62), F.box(gloss("#3f9152"), 0, 0.32, 0.32, 1.32, 0.5, 0.02), F.box(M.inox, 0, 0.94, 0, 1.4, 0.04, 0.74), F.wall(0, 0, 0, 1.4, 1.2, 0.75);
    for (const s of [-1, 1]) F.add(M.than, new THREE.TorusGeometry(0.22, 0.035, 8, 24), s * 0.45, 0.25, 0.4), F.add(M.inox, new THREE.CylinderGeometry(0.045, 0.045, 0.07, 14), s * 0.45, 0.25, 0.4, PI / 2), F.add(M.inox, new THREE.CylinderGeometry(0.06, 0.06, 0.3, 16), 0.42, 1.12 + s * 0.07, 0, PI / 2);
    for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; for (const s of [-1, 1]) F.rod(M.inox, [s * 0.45, 0.25, 0.4], [s * 0.45 + Math.cos(a) * 0.2, 0.25 + Math.sin(a) * 0.2, 0.4], 0.006, 4); i % 2 || F.rod(M.sat, [0.42, 1.12, 0.24], [0.42 + Math.cos(a) * 0.17, 1.12 + Math.sin(a) * 0.17, 0.24], 0.01, 5); }
    // Tay quay, thanh đỡ mía, ca hứng nước, chồng ly, thùng bã
    F.rod(M.do, [0.53, 1.25, 0.24], [0.53, 1.25, 0.34], 0.018, 8), F.rod(M.sat, [0.42, 1.12, 0.1], [0.42, 1.12, 0.24], 0.018, 8), F.tube(M.inox, 0.16, 0.98, 0.12, 0.06, 0.05, 0.13), F.tube(gloss("#c9cf6a"), 0.16, 1.08, 0.12, 0.05, 0.05, 0.02);
    for (const u of [-0.72, -0.2]) F.rod(M.sat, [u, 0.96, -0.3], [u, 1.62, -0.3], 0.012, 6);
    F.rod(M.sat, [-0.72, 1.6, -0.27], [-0.2, 1.6, -0.27], 0.01, 6);
    for (let i = 0; i < 6; i++) F.tube(M.kinh, -0.45, 0.98 + i * 0.035, 0.1, 0.045, 0.036, 0.1);
    F.tube(M.xanhNhua, 0.98, 0, 0, 0.17, 0.13, 0.34), F.wall(0.98, 0, 0, 0.34, 0.4, 0.34);
    for (let i = 0; i < 9; i++) F.rod(c(i % 2 ? "#c9c07a" : "#a9b455"), [0.98 + Math.cos(i * 2.4) * 0.07, 0.24, Math.sin(i * 2.4) * 0.07], [0.98 + Math.cos(i * 2.4) * 0.15, 0.42 + (i % 3) * 0.05, Math.sin(i * 2.4) * 0.15], 0.014, 5);
    F.add(M.sat, new THREE.TorusGeometry(0.17, 0.016, 6, 24), 0.42, 1.12, 0.24), F.box(M.sat, 0.42, 0.98, 0, 0.26, 0.05, 0.3), F.box(M.kinh, -0.35, 0.98, 0.1, 0.5, 0.36, 0.4);
    for (let i = 0; i < 9; i++) F.rod(c(i % 2 ? "#a9b455" : "#8f7a4a"), [-0.62 + i * 0.05, 1.0, -0.26], [-0.7 + i * 0.05, 2.0 - (i % 3) * 0.12, -0.32], 0.02, 7);
    F.sign([["NƯỚC MÍA", 1.3], ["10K, ép tại chỗ", 0.7]], 0, 0.57, 0.335, 1.1, 0.36, { bg: "transparent", fg: "#fff3cf", lit: false, frame: false });
    parasol(28.3, 50.15, "#3f9152", "#f3f1ea", 2.25, 1.15);
    for (const [x, z] of [[25.7, 49.6], [25.4, 50.5], [29.5, 50.5]]) stool(x, z, M.do);
    // Sạp báo
    const S = H.frame(22.4, 40.2, SOUTH);
    S.box(M.go, 0, 0.62, 0, 1.4, 0.05, 0.6), S.wall(0, 0, 0, 1.4, 0.7, 0.6);
    for (const s of [-1, 1]) for (const d of [-0.24, 0.24]) S.box(M.goToi, s * 0.64, 0, d, 0.05, 0.62, 0.05);
    for (let i = 0; i < 10; i++) { const u = -0.56 + (i % 5) * 0.28, d = i < 5 ? 0.14 : -0.14; for (let k = 0; k < 3; k++) S.box(M.giay, u + R(0.006, -0.006), 0.67 + k * 0.02, d, 0.24, 0.019, 0.25, { ry: R(0.03, -0.03) }); }
    const page = new THREE.Group();
    page.position.set(22.4, 0.734, 40.2), page.rotation.x = -PI / 2, scene.add(page);
    sign([], 0, 0, 0, 1.4, 0.6, SOUTH, { bg: "transparent", lit: false, frame: false, parent: page, sharp: 700, art: frontPages });
    S.sign([["BÁO HÔM NAY", 1.2], ["tin nóng, đọc cho nguội", 0.7]], 0, 0.42, 0.31, 1.2, 0.34, { bg: "#b8323a", fg: "#ffffff", lit: false, frame: false });
    parasol(23.45, 40.75, "#2f6ac0", "#f3f1ea", 2.15, 1.05), thing("Lật tờ báo", [22.4, 0.5, 40.2], [1.4, 0.6, 0.8], "bao");

    // Thùng trà đá miễn phí cạnh trường
    box(M.go, -16.6, 0.6, 51.1, 0.9, 0.04, 0.46), wall(-16.6, 0, 51.1, 0.9, 1.1, 0.46);
    for (const s of [-1, 1]) box(M.goToi, -16.6 + s * 0.4, 0, 51.1, 0.05, 0.6, 0.4);
    tube(M.inox, -16.78, 0.64, 51.1, 0.17, 0.17, 0.4, { sides: 24 }), tube(M.inox, -16.78, 1.04, 51.1, 0.1, 0.18, 0.06, { sides: 24 }), ball(M.than, -16.78, 1.12, 51.1, 0.026), [-1, 1].forEach((s) => add(M.inox, new THREE.TorusGeometry(0.05, 0.009, 6, 14, PI), place(-16.78 + s * 0.17, 0.9, 51.1, 0, 0, s * -PI / 2))), rod(M.dong, [-16.78, 0.72, 50.93], [-16.78, 0.7, 50.84], 0.014);
    for (let i = 0; i < 4; i++) tube(M.kinh, -16.44 + (i % 2) * 0.12, 0.64, 51.02 + Math.floor(i / 2) * 0.13, 0.04, 0.032, 0.11, { sides: 14 });
    sign([["TRÀ ĐÁ MIỄN PHÍ", 1.1], ["uống xong úp ly giùm", 0.7]], -16.6, 0.42, 50.86, 0.86, 0.28, NORTH, { bg: "#1f5a4c", fg: "#ffffff", lit: false, frame: false }), thing("Rót ly trà đá", [-16.6, 0.5, 51.05], [1, 0.8, 0.7], "trada");
    planter(-20, 51.1, 1.9, false, 1);
    for (const [x, color] of [[-0.4, "#d8453f"], [0.4, "#2b8f8a"], [1.2, "#eab63a"]]) town.bicycle(x, 50.52, 0.25, color);

    parcels(3.6, 51.15, 3), parcels(4.25, 51.2, 2), gas(14.9, 51.2, "#e0762f"), gas(15.28, 51.2, "#5b6fae"), jug(20.4, 51.2), jug(20.75, 51.15), jug(20.58, 51.17, 0.42);
    crates(-24.8, 39.05, 2, ["#3f9152"]), gas(-24.3, 39.05, "#e0762f"), crates(26.2, 39.02, 2, ["#e58fb0", "#f0b93a"]), jug(25.1, 39.0), jug(25.4, 39.05);
    planter(35.9, 40.5, 1.4), planter(28.9, 40.5, 1.4, false, 2), planter(-8.9, 40.55, 1.3, false, 1);

    // Băng rôn vắt ngang phố
    for (const facing of [EAST_, WEST_]) sign(facing > 0 ? [["CHÀO MỪNG TÂN SINH VIÊN", 1.15], ["Trường Đại học Ven Sông", 0.7]] : [["QUA ĐƯỜNG NHÌN HAI BÊN", 1.15], ["ở đâu cũng vậy, không riêng ở đây", 0.7]], -11.6 + (facing > 0 ? 0.02 : -0.02), 5.5, 45.1, 7.4, 1.05, facing, { bg: "#c32f35", fg: "#fff2c4", lit: false, frame: false });
    for (const y of [6.02, 4.98]) rod(M.sat, [-11.6, y + 0.2, 38.7], [-11.6, y, 41.4], 0.008, 4), rod(M.sat, [-11.6, y, 48.8], [-11.6, y + 0.2, 51.6], 0.008, 4);
    for (const y of [5.2, 6.2]) rod(M.sat, [-11.6, 0, 51.5], [-11.6, y, 51.5], 0.045);
    flags([26.6, 5.4, 38.7], [27.2, 4.6, 51.6], 0.8, 18);
    // Chim sẻ đậu dây điện, chim này chỉ ngồi hóng
    const bird = c("#5a4a3e"), belly = c("#cdbda6");
    for (const [a, b, t] of [[-24, 3.1, 0.3], [-24, 3.1, 0.325], [-24, 3.1, 0.36], [3.1, 25.2, 0.52], [3.1, 25.2, 0.56], [3.1, 25.2, 0.6], [25.2, 39.5, 0.4], [25.2, 39.5, 0.47]]) {
      const x = a + (b - a) * t, y = 6.62 - Math.sin(t * PI) * 0.7, z = 47.9;
      ball(bird, x, y + 0.075, z, 0.07, 0.9, 0.85, 1.1), ball(belly, x, y + 0.06, z - 0.025, 0.055), ball(bird, x, y + 0.155, z - 0.03, 0.045), add(M.cam, new THREE.ConeGeometry(0.012, 0.035, 5), place(x, y + 0.15, z - 0.085, -PI / 2)), box(bird, x, y + 0.02, z + 0.1, 0.035, 0.012, 0.11, { rx: 0.4 });
    }
    dish(-14.4, 9.2, 38.9, SOUTH), dish(14.4, 6.9, 38.8, SOUTH), dish(20.6, 10.2, 51.5, NORTH), dish(-26, 7.4, 51.5, NORTH);
    cat(12.85, 0.8, 39.35, 0.1, "#d98a3c", "#b8662a", "con mèo ngủ trên yên xe");
  }

  // ---------- Hẻm trọ ----------

  // Chổi dựng vách, ki hốt rác, xô nước vắt cái giẻ. side: vách nằm bên nào
  function broom(x, z, side) {
    rod(M.goSang, [x + side * 0.02, 0.24, z], [x + side * 0.2, 1.35, z + 0.05], 0.013, 7), tube(M.do, x, 0.22, z, 0.03, 0.06, 0.08, { sides: 10 });
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.02 + (i % 4) * 0.012; rod(c(i % 2 ? "#c9a24e" : "#a9823a"), [x + Math.cos(a) * r, 0.24, z + Math.sin(a) * r], [x + Math.cos(a) * r * 1.8, 0.01, z + Math.sin(a) * r * 3.4], 0.008, 4); }
    box(M.xanhNhua, x, 0.022, z + 0.34, 0.26, 0.014, 0.24), box(M.xanhNhua, x + side * 0.12, 0.022, z + 0.34, 0.014, 0.1, 0.24), rod(M.xanhNhua, [x + side * 0.12, 0.1, z + 0.34], [x + side * 0.16, 0.55, z + 0.34], 0.012, 6);
    tube(M.do, x, 0, z - 0.36, 0.15, 0.11, 0.24, { sides: 20 }), tube(gloss("#8fc4d0"), x, 0.2, z - 0.36, 0.135, 0.135, 0.012, { sides: 20 }), add(M.inox, new THREE.TorusGeometry(0.15, 0.006, 5, 22, PI), place(x, 0.24, z - 0.36, 0, 0.5, 0)), box(cloth("#f0b93a"), x + 0.1, 0.2, z - 0.42, 0.12, 0.06, 0.1, { rz: -0.5 });
    wall(x, 0, z, 0.32, 0.5, 1);
  }

  // Tấm phẳng có hình vẽ, nằm sát mặt đất
  function drawing(x, z, w, d, turn, art) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: Scenery.texture(Math.round(w * 260), Math.round(d * 260), art), transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    mesh.rotation.set(-PI / 2, 0, turn), mesh.position.set(x, 0.006, z), mesh.receiveShadow = true, scene.add(mesh), small.push(mesh);
  }
  // Dây phơi giăng ngang hẻm: khăn, vớ, áo con nít, mỗi món đung đưa riêng
  const drying = [];
  function washing(z, y, list) {
    rod(M.than, [-2.4, y, z], [2.4, y, z], 0.005, 4);
    list.forEach(([x, kind, color, trim = "#f3f1ea"], i) => {
      const g = moving(x, y, z, (m) => {
        const a = cloth(color), b = cloth(trim), box2 = (mat, u, v, w, h, d = 0.012) => m.add(mat, new THREE.BoxGeometry(w, h, d), m.place(u, v, 0));
        if (kind === "khan") box2(a, 0, -0.31, 0.44, 0.6), box2(b, 0, -0.52, 0.445, 0.035, 0.014), box2(b, 0, -0.46, 0.445, 0.014, 0.014);
        if (kind === "ao") {
          const p = [[-0.09, 0], [-0.23, -0.07], [-0.2, -0.18], [-0.135, -0.15], [-0.145, -0.42], [0.145, -0.42], [0.135, -0.15], [0.2, -0.18], [0.23, -0.07], [0.09, 0], [0.04, -0.045], [-0.04, -0.045]].map(([u, v]) => new THREE.Vector2(u, v));
          m.add(a, new THREE.ExtrudeGeometry(new THREE.Shape(p), { depth: 0.014, bevelEnabled: false }), m.place(0, 0, -0.007)), box2(b, 0, -0.27, 0.284, 0.03, 0.018), box2(b, 0, -0.33, 0.284, 0.03, 0.018);
        }
        if (kind === "vo") for (const s of [-0.06, 0.06]) m.add(a, new THREE.CapsuleGeometry(0.026, 0.15, 4, 10), m.place(s, -0.115, 0)), m.add(a, new THREE.CapsuleGeometry(0.026, 0.055, 4, 10), m.place(s + 0.024, -0.2, 0, 0, 0, PI / 2)), m.add(b, new THREE.CylinderGeometry(0.029, 0.029, 0.03, 14), m.place(s, -0.03, 0));
        for (const s of kind === "vo" ? [-0.06, 0.06] : [-0.075, 0.075]) box2(gloss(["#d8453f", "#2f78c4", "#f0b93a"][i % 3]), s, 0, 0.013, 0.055, 0.026);
      });
      drying.push({ g, k: i * 0.9 + z });
    });
  }
  // Lồng chim treo dưới mái: nan tre cong lên đỉnh, có con chim nhỏ nhảy qua lại
  const cages = [];
  function birdcage(x, y, z) {
    const bird = c("#8a6a4a"), g = moving(x, y, z, (m) => {
      m.rod(M.sat, [0, 0, 0], [0, -0.16, 0], 0.005, 6);
      for (let i = 0; i < 18; i++) { const a = (i * PI) / 9, p = (r, v) => [Math.cos(a) * r, v, Math.sin(a) * r]; [[0.012, -0.16], [0.09, -0.19], [0.145, -0.27], [0.16, -0.38], [0.16, -0.54]].reduce((q, r) => (m.rod(M.goSang, p(...q), p(...r), 0.0035, 4), r)); }
      for (const [v, r] of [[-0.27, 0.145], [-0.4, 0.16], [-0.54, 0.16]]) m.add(M.go, new THREE.TorusGeometry(r, 0.006, 6, 30), m.place(0, v, 0, PI / 2));
      m.tube(M.go, 0, -0.56, 0, 0.165, 0.165, 0.022, { sides: 30 }), m.rod(M.goToi, [-0.155, -0.43, 0], [0.155, -0.43, 0], 0.006, 6), m.tube(M.trang, 0.1, -0.535, 0.07, 0.022, 0.018, 0.03, { sides: 14 });
    });
    const b = moving(0, -0.39, 0, (m) => { m.add(bird, new THREE.SphereGeometry(0.034, 16, 12).scale(1.35, 1, 1), m.place(0, 0, 0, 0, 0, 0.35)), m.ball(bird, 0.038, 0.034, 0, 0.024), m.add(M.cam, new THREE.ConeGeometry(0.006, 0.02, 8), m.place(0.068, 0.033, 0, 0, 0, -PI / 2)), m.add(bird, new THREE.BoxGeometry(0.055, 0.006, 0.02), m.place(-0.058, -0.012, 0, 0, 0, 0.3)), m.ball(M.trang, 0.02, -0.004, 0, 0.026); for (const s of [-1, 1]) m.ball(M.than, 0.05, 0.04, s * 0.018, 0.0045), m.rod(M.cam, [0, -0.028, s * 0.012], [0.004, -0.042, s * 0.012], 0.002, 4); }, g);
    cages.push({ g, b }), thing("Coi lồng chim", [x, y - 0.6, z], [0.4, 0.6, 0.4], "chim");
  }

  function hem() {
    // Bốn hộp thư của dãy trọ, đóng trên vách cạnh kệ dép
    ["01", "02", "03", "04"].forEach((n, i) => {
      const z = 16.33 + (i % 2) * 0.33, y = 0.98 + (i < 2 ? 0.27 : 0), color = gloss(["#2f8f86", "#d98a1f", "#5f93c4", "#c2353c"][i]);
      box(color, -2.33, y, z, 0.12, 0.22, 0.28), box(color, -2.325, y + 0.22, z, 0.15, 0.014, 0.3), box(M.than, -2.268, y + 0.155, z, 0.004, 0.014, 0.18), ball(M.dong, -2.266, y + 0.045, z + 0.1, 0.01);
      sign([[n, 1]], -2.266, y + 0.075, z - 0.03, 0.11, 0.08, EAST_, { bg: "transparent", fg: "#ffffff", lit: false, frame: false, sharp: 900 });
    });
    box(M.giay, -2.262, 1.14, 16.66, 0.05, 0.004, 0.13, { rz: -0.35 }), box(M.vangTuoi, -2.262, 1.405, 16.33, 0.05, 0.004, 0.1, { rz: -0.4 }), thing("Coi hộp thư dãy trọ", [-2.3, 0.96, 16.5], [0.22, 0.56, 0.7], "thutro");
    // Tiệm sửa xe: bình hơi nén, bảng treo đồ nghề
    const [ax, az] = [-2.02, 9.66], red = gloss("#c2353c");
    add(red, new THREE.CapsuleGeometry(0.13, 0.36, 8, 22), place(ax, 0.24, az, PI / 2)), box(M.than, ax, 0.36, az + 0.06, 0.15, 0.14, 0.2), add(M.than, new THREE.CylinderGeometry(0.075, 0.075, 0.03, 22), place(ax + 0.09, 0.44, az + 0.06, 0, 0, PI / 2)), tube(M.dong, ax, 0.36, az - 0.14, 0.028, 0.028, 0.05, { sides: 16 });
    for (const s of [-1, 1]) add(M.than, new THREE.CylinderGeometry(0.065, 0.065, 0.04, 20), place(ax + s * 0.13, 0.065, az - 0.2, 0, 0, PI / 2)), rod(M.sat, [ax + s * 0.07, 0, az + 0.22], [ax + s * 0.07, 0.16, az + 0.2], 0.012, 6);
    for (let i = 0; i < 3; i++) add(M.vangTuoi, new THREE.TorusGeometry(0.11 + i * 0.008, 0.009, 7, 28), place(-2.31 + i * 0.012, 0.98 - i * 0.012, az, 0, PI / 2));
    wall(ax, 0, az, 0.36, 0.6, 0.66);
    box(M.goSang, -2.38, 1.35, 4.25, 0.03, 0.62, 0.95);
    [0, 1, 2, 3, 4].forEach((i) => { const z = 3.92 + i * 0.13, long = 0.3 - i * 0.035; rod(M.inox, [-2.35, 1.86, z], [-2.35, 1.86 - long, z], 0.008, 6); for (const y of [1.86, 1.86 - long]) add(M.inox, new THREE.TorusGeometry(0.02, 0.007, 6, 14, 5), place(-2.35, y, z, 0, PI / 2)); });
    rod(M.goSang, [-2.35, 1.88, 4.58], [-2.35, 1.62, 4.58], 0.012, 8), box(M.sat, -2.35, 1.86, 4.58, 0.035, 0.05, 0.13), rod(M.sat, [-2.35, 1.5, 4.00], [-2.35, 1.5, 4.20], 0.006, 6), rod(M.cam, [-2.35, 1.5, 4.20], [-2.35, 1.5, 4.32], 0.015, 10), rod(M.do, [-2.35, 1.42, 4.40], [-2.35, 1.42, 4.62], 0.014, 8);
    // Cái thang dựa vách bên phải
    const lz = 7.35; for (const s of [-1, 1]) rod(M.vangTuoi, [1.72, 0, lz + s * 0.2], [2.31, 2.35, lz + s * 0.16], 0.022, 8);
    for (let i = 1; i < 8; i++) { const t = i / 8.2, w = 0.2 - t * 0.04; rod(M.inox, [1.72 + 0.59 * t, 2.35 * t, lz - w], [1.72 + 0.59 * t, 2.35 * t, lz + w], 0.013, 8); }
    wall(1.98, 0, lz, 0.6, 2.2, 0.44);
    // Bậc cửa trọ: thảm chùi chân và đôi dép mỗi phòng một kiểu
    [[11.2, "#2f8f86"], [13.4, "#d98a1f"], [15.6, "#5f93c4"]].forEach(([z, color], i) => {
      box(cloth(color), -2.02, 0, z, 0.42, 0.014, 0.66), box(cloth("#efe4c8"), -2.02, 0.004, z, 0.3, 0.013, 0.52);
      for (const s of [-1, 1]) { const m = place(-1.98 + i * 0.03, 0.03, z + s * 0.06 - 0.12 + i * 0.1, 0, PI / 2 + s * 0.12 * (i + 1)); add(cloth(["#d8453f", "#3a4350", "#e58fb0"][i]), new THREE.CapsuleGeometry(0.04, 0.14, 4, 14).scale(1, 1, 0.3), m.clone().multiply(place(0, 0, 0, PI / 2))); for (const q of [-1, 1]) add(M.trang, new THREE.CapsuleGeometry(0.006, 0.07, 3, 8), m.clone().multiply(place(q * 0.018, 0.022, 0.02, 1.2, q * 0.45))); }
    });
    washing(12.4, 3.95, [[-1.6, "khan", "#e58fb0"], [-0.95, "vo", "#3a4350", "#d8453f"], [-0.4, "ao", "#f0b93a"], [0.2, "vo", "#f3f1ea", "#2f78c4"], [0.75, "ao", "#5f93c4"], [1.45, "khan", "#4f9d94"]]);
    birdcage(-1.55, 2.5, 26.15);
    // Ô lò cò vẽ phấn giữa hẻm
    drawing(0.1, 23.6, 1.15, 3, 0, (k, w, h) => {
      const u = h / 7.4, hue = ["#ffffff", "#ffd36b", "#9fdcff", "#ffb0c4"];
      k.lineWidth = u * 0.055, k.lineJoin = k.lineCap = "round", k.textAlign = "center", k.textBaseline = "middle", k.font = `700 ${u * 0.55}px "Comic Sans MS", "Segoe Print", cursive`;
      let n = 0;
      [[1], [1], [2], [1], [2], [1]].forEach(([wide], row) => { for (let i = 0; i < wide; i++) { const x = w / 2 + (i - wide / 2) * u, y = h - (row + 1.15) * u; k.strokeStyle = k.fillStyle = hue[n % 4]; for (let g = 0; g < 3; g++) (k.globalAlpha = 0.5), k.strokeRect(x + (paint() - 0.5) * u * 0.05, y + (paint() - 0.5) * u * 0.05, u, u); (k.globalAlpha = 0.85), k.fillText(++n, x + u / 2, y + u / 2); } });
      (k.globalAlpha = 0.8), (k.strokeStyle = k.fillStyle = "#ffffff"), k.beginPath(), k.arc(w / 2, h - 6.2 * u - u * 0.05, u * 0.95, PI, 0), k.stroke(), (k.font = `700 ${u * 0.34}px "Comic Sans MS", "Segoe Print", cursive`), k.fillText("TRỜI", w / 2, h - 6.55 * u), (k.globalAlpha = 1);
    });
    thing("Nhảy lò cò", [0.1, 0, 23.6], [1.1, 0.06, 2.8], "loco");
    crates(-2.02, 4.1, 2, ["#2f6ac0", "#d8453f"]), jug(-2.05, 4.75), gas(2.05, 3.7, "#5b6fae"), parcels(2, 4.6, 2);
    broom(2.05, 6.3, 1), jar(-2.02, 24.3, 0.72), town.bicycle(-1.98, 27.75, 0.3, "#8d5bb0"), planter(2.05, 33.4, 0.9, true, 1), crates(2.02, 27.35, 1, ["#48a35b"]);
  }
  // ---------- Bờ kênh ----------

  function kenh() {
    hammock(9.9, -0.75, "#2f78c4"), hammock(11.7, -0.75, "#48a35b"), hammock(13.5, -0.75, "#d8453f", true);
    // Bàn thấp với ly cà phê giữa hai cái võng, dù che
    for (const x of [10.8, 12.6]) {
      box(M.go, x, 0.34, -0.2, 0.42, 0.035, 0.42), wall(x, 0, -0.2, 0.42, 0.4, 0.42);
      for (const a of [-1, 1]) for (const b of [-1, 1]) rod(M.goToi, [x + a * 0.17, 0, -0.2 + b * 0.17], [x + a * 0.17, 0.34, -0.2 + b * 0.17], 0.014, 6);
      tube(M.kinh, x - 0.08, 0.375, -0.16, 0.042, 0.034, 0.13, { sides: 16 }), tube(c("#5a3522"), x - 0.08, 0.38, -0.16, 0.036, 0.031, 0.08, { sides: 16 }), rod(M.trang, [x - 0.08, 0.4, -0.16], [x - 0.02, 0.58, -0.14], 0.005, 5), tube(M.inox, x + 0.1, 0.375, -0.28, 0.04, 0.045, 0.05, { sides: 14 });
    }
    parasol(11.7, 0.95, "#c2353c", "#e9d7b0", 2.35);
    bins(-7.9, -4.35, SOUTH);
    for (const x of [-5.4, 8.2]) lifebuoy(x, KENH.rail + 0.16);
    for (const x of [-15.5, 27.4]) { const b = boat(3.8, x < 0 ? "#eab63a" : "#8d5bb0", x < 0); b.rotation.y = PI / 2 + (x < 0 ? -0.08 : 0.1), b.position.set(x, -1.47, KENH.rail - 1.5), bobbing.push({ g: b, y: -1.47, by: 0 }), rod(M.goSang, [x + 1.2, -0.9, KENH.rail - 1.2], [x + 1.5, 0.3, KENH.rail - 0.1], 0.014, 5); }
    // Đàn vịt
    for (let i = 0; i < 5; i++) {
      const small = i > 0, k = small ? 0.62 : 1, g = moving(-6 - i * 0.75, 0, KENH.rail - 4.2 - (i % 2) * 0.35, (m) => {
        const body = c(small ? "#f2d25a" : "#f6f3ea");
        m.add(body, new THREE.SphereGeometry(0.17 * k, 18, 12).scale(1.5, 0.8, 1), m.place(0, 0.09 * k, 0)), m.add(body, new THREE.ConeGeometry(0.08 * k, 0.16 * k, 10), m.place(-0.25 * k, 0.15 * k, 0, 0, 0, 1)), m.rod(body, [0.15 * k, 0.12 * k, 0], [0.2 * k, 0.32 * k, 0], 0.05 * k), m.ball(body, 0.21 * k, 0.36 * k, 0, 0.075 * k);
        m.add(M.cam, new THREE.BoxGeometry(0.09 * k, 0.022 * k, 0.05 * k), m.place(0.3 * k, 0.345 * k, 0));
        for (const s of [-1, 1]) m.ball(M.than, 0.245 * k, 0.385 * k, s * 0.052 * k, 0.012 * k), m.add(body, new THREE.SphereGeometry(0.12 * k, 12, 8).scale(1.3, 0.7, 0.3), m.place(-0.03 * k, 0.12 * k, s * 0.15 * k));
      });
      bobbing.push({ g, y: -1.36, by: 0.26 });
    }
    // Hai bức tường cuối bờ kênh: tranh em nhỏ vẽ, giàn hoa giấy phủ xuống
    for (const [x, facing, look] of [[KENH.x0 - 0.17, EAST_, 0], [KENH.x1 + 0.17, WEST_, 1]]) {
      sign([], x, 1.08, -2.6, 4.3, 1.85, facing, { bg: "transparent", lit: false, frame: false, art: (k, w, h) => mural(k, w, h, look) });
      for (let i = 0; i < 9; i++) { const z = -4.8 + i * 0.86, d = facing > 0 ? 1 : -1; leaves(M.la, x - d * 0.12, 2.25, z, 0.32, 0.26, 0.5, 34, 0.3), leaves(M.hoaGiay, x - d * 0.05, 2.34, z, 0.34, 0.24, 0.5, 26, 0.24), i % 3 || leaves(M.la, x + d * 0.04, 1.9, z, 0.08, 0.32, 0.24, 12, 0.24); }
    }
    // Bàn cờ tướng đang đánh dở, hai ghế đá tròn
    const [bx, bz] = [5.2, -4.15];
    tube(M.beTong, bx, 0, bz, 0.16, 0.24, 0.62, { sides: 26 }), tube(M.beTong, bx, 0.62, bz, 0.46, 0.44, 0.07, { sides: 38 }), wall(bx, 0, bz, 0.8, 0.7, 0.8);
    box(M.goSang, bx, 0.69, bz, 0.52, 0.018, 0.56);
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) box(M.goToi, bx - 0.216 + i * 0.054, 0.7085, bz + s * 0.135, 0.0035, 0.001, 0.216);
    for (let i = 0; i < 10; i++) box(M.goToi, bx, 0.7085, bz - 0.243 + i * 0.054, 0.435, 0.001, 0.0035);
    [[4, 0, 0], [3, 0, 0], [0, 1, 0], [2, 2, 0], [7, 2, 0], [0, 3, 0], [4, 4, 0], [8, 3, 0], [4, 9, 1], [5, 9, 1], [1, 7, 1], [6, 7, 1], [2, 6, 1], [4, 5, 1], [8, 6, 1], [7, 8, 1]].forEach(([i, j, side]) => { const x = bx - 0.216 + i * 0.054, z = bz - 0.243 + j * 0.054; tube(M.kem, x, 0.709, z, 0.021, 0.0225, 0.014, { sides: 20 }), add(side ? M.do : M.than, new THREE.TorusGeometry(0.0145, 0.0018, 5, 22), place(x, 0.7235, z, PI / 2)), box(side ? M.do : M.than, x, 0.7225, z, 0.012, 0.0014, 0.0035), box(side ? M.do : M.than, x, 0.7225, z, 0.0035, 0.0014, 0.014); });
    for (const s of [-1, 1]) tube(M.beTong, bx + s * 0.78, 0, bz, 0.2, 0.17, 0.42, { sides: 26 }), tube(M.beTongToi, bx + s * 0.78, 0.42, bz, 0.205, 0.205, 0.035, { sides: 26 }), wall(bx + s * 0.78, 0, bz, 0.36, 0.45, 0.36);
    tube(M.kinh, bx + 0.34, 0.69, bz + 0.16, 0.034, 0.028, 0.1, { sides: 16 }), tube(c("#b9793a"), bx + 0.34, 0.694, bz + 0.16, 0.029, 0.026, 0.06, { sides: 16 });
    thing("Coi thế cờ", [bx, 0.6, bz], [0.9, 0.3, 0.9], "coituong");
    // Góc tập thể dục: bánh xoay vai và máy đi bộ trên không
    const blue = gloss("#2f78c4"), yellow = gloss("#eab63a"), tx = -1.95, tz = -4.3;
    tube(blue, tx, 0, tz, 0.05, 0.06, 1.75, { sides: 18 }), tube(M.beTong, tx, 0, tz, 0.2, 0.22, 0.05, { sides: 24 }), ball(yellow, tx, 1.76, tz, 0.055), wall(tx, 0, tz, 0.35, 1.7, 0.5);
    town.out.moving.wheels = [-1, 1].map((s) => moving(tx, 1.35, tz + s * 0.12, (m) => { m.add(yellow, new THREE.TorusGeometry(0.31, 0.018, 10, 40)); for (let i = 0; i < 3; i++) { const a = (i * PI * 2) / 3; m.rod(M.inox, [0, 0, 0], [Math.cos(a) * 0.31, Math.sin(a) * 0.31, 0], 0.011, 8); } m.add(M.than, new THREE.CylinderGeometry(0.05, 0.05, 0.05, 20), m.place(0, 0, 0, PI / 2)), m.add(M.do, new THREE.CapsuleGeometry(0.02, 0.09, 4, 12), m.place(0.24, 0, s * 0.075, PI / 2)); }));
    const wx = -0.75; for (const s of [-1, 1]) tube(blue, wx + s * 0.55, 0, tz, 0.045, 0.05, 1.25, { sides: 16 }), ball(yellow, wx + s * 0.55, 1.26, tz, 0.05), tube(M.beTong, wx + s * 0.55, 0, tz, 0.16, 0.18, 0.05, { sides: 22 }), rod(M.inox, [wx + s * 0.55, 1.15, tz], [wx + s * 0.4, 1.2, tz + 0.28], 0.018, 10), rod(M.inox, [wx + s * 0.4, 1.2, tz + 0.28], [wx + s * 0.15, 1.2, tz + 0.28], 0.018, 10);
    rod(M.inox, [wx - 0.55, 1.05, tz], [wx + 0.55, 1.05, tz], 0.025, 12), wall(wx, 0, tz, 1.3, 1.3, 0.6);
    for (const [s, a] of [[-1, 0.32], [1, -0.26]]) { const y = 1.05 - Math.cos(a) * 0.82, z = tz + Math.sin(a) * 0.82; rod(blue, [wx + s * 0.2, 1.05, tz], [wx + s * 0.2, y, z], 0.022, 10), box(M.than, wx + s * 0.2, y - 0.02, z, 0.17, 0.035, 0.36), box(yellow, wx + s * 0.2, y + 0.015, z, 0.14, 0.008, 0.32); }
    thing("Quay bánh xoay vai", [tx, 1, tz], [0.72, 0.75, 0.9], "xoayvai");
    // Đồ của chú câu cá: thùng xốp, vợt lưới, ly cà phê
    box(M.trang, 0.85, 0, -4.35, 0.48, 0.3, 0.32), box(M.trang, 0.85, 0.3, -4.35, 0.51, 0.05, 0.35), box(M.xanhNhua, 0.85, 0.2, -4.188, 0.14, 0.03, 0.006), wall(0.85, 0, -4.35, 0.48, 0.4, 0.34);
    rod(M.goSang, [0.4, 0.02, -4.2], [0.18, 1.35, -4.66], 0.013, 8), add(M.inox, new THREE.TorusGeometry(0.17, 0.008, 7, 30), place(0.155, 1.51, -4.715, -0.32)), (() => {
      // Lưới vợt: nan dọc chụm về đáy, nan ngang là ba vòng nhỏ dần
      const at = place(0.155, 1.51, -4.715, -0.32), p = (a, r, v) => new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, -v).applyMatrix4(at).toArray(), rings = [[0.168, 0], [0.15, 0.09], [0.1, 0.18], [0.02, 0.23]];
      for (let i = 0; i < 16; i++) for (let k = 0; k < 3; k++) { const a = (i * PI) / 8; rod(M.trang, p(a, ...rings[k]), p(a, ...rings[k + 1]), 0.0018, 4), k && rod(M.trang, p(a, ...rings[k]), p(a + PI / 8, ...rings[k]), 0.0018, 4); }
    })();
    planter(-9.3, 1.75, 1.7, false, 2), planter(1.45, 1.8, 1, false, 1);
    cat(-3.6, 0.48, -3.9, 1.5, "#efe9dd", "#3a3634", "con mèo bò sữa");
    lampAt.push([11.7, 2.4, 0.4, 1.2, 5]);
  }
  // Mười trang nhất nằm sẵn trên sạp: tên báo, hình, mấy cột chữ
  function frontPages(k, w, h) {
    const names = ["TIN HẺM", "BÁO XÓM", "MƯA NẮNG", "THỂ THAO", "CHUYỆN NHÀ", "TIN CHỢ", "BẾP VIỆT", "TUỔI THƠ", "KÊNH RẠCH", "CUỐI TUẦN"], hue = ["#c2353c", "#2f6ac0", "#d98a1f", "#2f8a4a", "#8d5bb0"], m = w / 1.4;
    names.forEach((name, i) => {
      const x = (0.02 + (i % 5) * 0.28) * m, y = (i < 5 ? 0.315 : 0.035) * m, a = 0.24 * m, b = 0.25 * m;
      k.fillStyle = "#f6f1e3", k.fillRect(x, y, a, b), (k.fillStyle = hue[(i * 3) % 5]), k.fillRect(x + a * 0.05, y + b * 0.05, a * 0.9, b * 0.2);
      k.fillStyle = "#ffffff", k.font = `900 ${b * 0.13}px "Segoe UI", system-ui, sans-serif`, k.textAlign = "center", k.textBaseline = "middle", k.fillText(name, x + a / 2, y + b * 0.155, a * 0.82);
      k.fillStyle = hue[(i * 3 + 2) % 5], k.globalAlpha = 0.55, k.fillRect(x + a * (i % 2 ? 0.5 : 0.06), y + b * 0.31, a * 0.44, b * 0.32), (k.globalAlpha = 1), (k.fillStyle = "#6b655b");
      for (let j = 0; j < 10; j++) k.fillRect(x + a * (j < 4 ? (i % 2 ? 0.06 : 0.55) : 0.06), y + b * (0.33 + (j < 4 ? j : j) * 0.078 - (j > 3 ? -0.03 : 0)), a * (j < 4 ? 0.38 : j % 3 ? 0.88 : 0.7), b * 0.026);
    });
  }
  // Tranh tường: trời, sông, cầu vồng, thuyền, cá, mấy người que nắm tay
  function mural(k, w, h, look) {
    const u = h / 10, blob = (color, x, y, rx, ry = rx, a = 0) => ((k.fillStyle = color), k.beginPath(), k.ellipse(x * u, y * u, rx * u, ry * u, a, 0, 7), k.fill()), W = w / u;
    k.fillStyle = look ? "#f7d9a0" : "#a9dcec", k.beginPath(), k.roundRect(0, 0, w, h, u * 0.6), k.fill();
    blob("#f5b52e", W - 3, 2.4, 1.3);
    k.strokeStyle = "#f5b52e", k.lineWidth = u * 0.22, k.lineCap = "round";
    for (let i = 0; i < 10; i++) { const a = (i * PI) / 5; k.beginPath(), k.moveTo((W - 3 + Math.cos(a) * 1.7) * u, (2.4 + Math.sin(a) * 1.7) * u), k.lineTo((W - 3 + Math.cos(a) * 2.2) * u, (2.4 + Math.sin(a) * 2.2) * u), k.stroke(); }
    ["#e2574c", "#f0913a", "#f5cf3a", "#58ab55", "#3f86c9", "#8a5bb0"].forEach((s, i) => { k.strokeStyle = s, k.lineWidth = u * 0.36, k.beginPath(), k.arc(6.4 * u, 7.6 * u, (5.4 - i * 0.36) * u, PI, 0), k.stroke(); });
    k.fillStyle = look ? "#6fbf73" : "#3f93c0", k.beginPath(), k.moveTo(0, h * 0.7);
    for (let x = 0; x <= 40; x++) k.lineTo((x / 40) * w, h * 0.7 + Math.sin(x * 0.9) * u * 0.3);
    k.lineTo(w, h - u * 0.6), k.quadraticCurveTo(w, h, w - u * 0.6, h), k.lineTo(u * 0.6, h), k.quadraticCurveTo(0, h, 0, h - u * 0.6), k.fill();
    if (!look) {
      k.fillStyle = "#b8563f", k.beginPath(), k.moveTo(10 * u, 6.4 * u), k.lineTo(16 * u, 6.4 * u), k.lineTo(15 * u, 7.9 * u), k.lineTo(11 * u, 7.9 * u), k.fill();
      k.fillStyle = "#fbf7ea", k.beginPath(), k.moveTo(13 * u, 1.8 * u), k.lineTo(13 * u, 6 * u), k.lineTo(16.2 * u, 6 * u), k.fill(), (k.fillStyle = "#6f5138"), k.fillRect(12.8 * u, 1.6 * u, 0.24 * u, 4.9 * u);
      [["#f0913a", 4, 8.7], ["#e2607f", 8.4, 9], ["#f5cf3a", 18.4, 8.6]].forEach(([s, x, y]) => { blob(s, x, y, 0.95, 0.55), (k.fillStyle = s), k.beginPath(), k.moveTo((x - 0.8) * u, y * u), k.lineTo((x - 1.7) * u, (y - 0.6) * u), k.lineTo((x - 1.7) * u, (y + 0.6) * u), k.fill(), blob("#25272a", x + 0.5, y - 0.12, 0.11); });
    } else {
      ["#e2574c", "#3f86c9", "#f0913a", "#8a5bb0"].forEach((s, i) => { const x = 11 + i * 2.4, tall = i % 2 ? 0.5 : 0; k.strokeStyle = s, k.lineWidth = u * 0.24; for (const [a, b, d, e] of [[x, 5.6 - tall, x, 7.8], [x, 7.8, x - 0.6, 9.2], [x, 7.8, x + 0.6, 9.2], [x, 6.3, x - 1.2, 6.8], [x, 6.3, x + 1.2, 6.8]]) k.beginPath(), k.moveTo(a * u, b * u), k.lineTo(d * u, e * u), k.stroke(); blob("#f3cfa5", x, 4.8 - tall, 0.8), blob("#25272a", x - 0.28, 4.7 - tall, 0.1), blob("#25272a", x + 0.28, 4.7 - tall, 0.1), (k.strokeStyle = "#a8404a"), (k.lineWidth = u * 0.12), k.beginPath(), k.arc(x * u, (4.95 - tall) * u, 0.34 * u, 0.3, PI - 0.3), k.stroke(); });
      blob("#25272a", 20.4, 8.3, 0.9, 0.6), blob("#25272a", 21.3, 7.6, 0.5), blob("#25272a", 21.1, 7.1, 0.16, 0.36), blob("#c98a4a", 21.55, 7.75, 0.22);
    }
    k.fillStyle = "#ffffff", k.font = `700 ${u * 0.95}px "Comic Sans MS", "Segoe Print", cursive`, k.textAlign = "left", k.textBaseline = "alphabetic", k.fillText(look ? "Xóm em, bé Na lớp 2B vẽ" : "Con kênh nhà em, lớp 3A vẽ", 0.8 * u, 9.6 * u);
  }

  // ---------- Trường ----------

  function truong() {
    bins(-1.6, 64.75, NORTH), planter(-19.3, 64.95, 1.9, false, 1), planter(-4.6, 55.1, 0.1 + 1.6, true, 2), planter(-10.9, 62, 2.2, true, 3);
    // Tủ sách góc sân
    const F = H.frame(-6.6, 64.7, NORTH);
    F.box(M.goSang, 0, 0.7, 0, 1.1, 0.06, 0.36), F.box(M.goSang, 0, 1.18, 0, 1.1, 0.04, 0.34), F.box(M.goSang, 0, 0.7, -0.17, 1.1, 0.95, 0.03), F.box(M.tonDo, 0, 1.68, 0.04, 1.36, 0.04, 0.66, { rx: 0.2 });
    for (const s of [-1, 1]) F.box(M.goToi, s * 0.54, 0, 0, 0.06, 1.68, 0.34);
    for (const y of [0.76, 1.22]) for (let u = -0.48; u < 0.46; u += 0.056) F.box(cloth(["#d8453f", "#2f78c4", "#f0b93a", "#48a35b", "#8d5bb0", "#e58fb0"][Math.floor(paint() * 6)]), u, y, 0, 0.046, R(0.36, 0.25), 0.22, { rz: paint() < 0.12 ? 0.14 : 0 });
    F.sign([["TỦ SÁCH ĐỌC KÉ", 1.2], ["đọc xong trả lại chỗ cũ", 0.7]], 0, 0.5, 0.18, 1, 0.3, { bg: "#1f5a4c", fg: "#ffffff", lit: false, frame: false }), F.wall(0, 0, 0, 1.2, 1.7, 0.45), thing("Đọc ké một trang", [-6.6, 0.6, 64.6], [1.2, 1.1, 0.7], "sach");
    // Cột bóng rổ
    rod(M.sat, [-20.4, 0, 60.7], [-20.4, 3.2, 60.7], 0.06), rod(M.sat, [-20.4, 3.1, 60.7], [-19.7, 3.1, 60.7], 0.04), box(M.trang, -19.7, 2.75, 60.7, 0.05, 0.85, 1.25), [[2.98, 0, 0.03, 0.56], [3.4, 0, 0.03, 0.56]].forEach(([y, , h, w]) => box(M.do, -19.67, y, 60.7, 0.01, h, w)), [-0.265, 0.265].forEach((q) => box(M.do, -19.67, 2.98, 60.7 + q, 0.01, 0.45, 0.03)), rod(M.cam, [-19.68, 2.92, 60.7], [-19.62, 2.92, 60.7], 0.03, 8), add(M.cam, new THREE.TorusGeometry(0.23, 0.014, 7, 26), place(-19.42, 2.92, 60.7, PI / 2)), wall(-20.4, 0, 60.7, 0.3, 3, 0.3);
    for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; rod(M.trang, [-19.42 + Math.cos(a) * 0.22, 2.92, 60.7 + Math.sin(a) * 0.22], [-19.42 + Math.cos(a + 0.4) * 0.12, 2.56, 60.7 + Math.sin(a + 0.4) * 0.12], 0.004, 3); }
    ball(M.cam, -19.6, 0.12, 62.1, 0.12), ball(M.trang, -13.4, 0.11, 63.4, 0.11);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = i * 1.257 + (s > 0 ? 0.3 : 0.93), up = i === 5 ? 1 : 0.447, r = i === 5 ? 0 : 0.894; ball(M.than, -13.4 + Math.cos(a) * r * 0.083, 0.11 + s * up * 0.083, 63.4 + Math.sin(a) * r * 0.083, 0.034); } // mười hai miếng đen, xếp như trái bóng thật
    flags([-21, 5, 52.5], [3, 5, 64.8], 1.6, 40), flags([-21, 5, 64.8], [3, 5, 52.5], 1.6, 40);
    cat(-5.88, 0.48, 57.8, -1.2, "#8f8c88", "#5f5c5a", "con mèo xám của trường");
  }
  pho(), kit.flush();
  hem();
  const inLanes = kit.flush();
  kenh();
  const byCanal = kit.flush();
  truong(), kit.flush();

  function update(dt, t, you) {
    // Đứng chỗ không nhìn thấy được thì khỏi vẽ
    for (const m of byCanal) m.visible = you.z < 36;
    for (const m of inLanes) m.visible = you.z < 50;
    for (const g of small) g.visible = Math.hypot(g.position.x - you.x, g.position.z - you.z) < 34;
    for (const h of hammocks) (h.push = Math.max(h.base, h.push - dt * 0.05)), (h.phase += dt * 2.3), (h.g.rotation.z = Math.sin(h.phase) * h.push);
    for (const s of tails) s.g.rotation.y = Math.sin(t * 1.1 + s.k) * 0.12 + Math.max(0, Math.sin(t * 0.5 + s.k)) * 0.35;
    for (const d of drying) d.g.rotation.x = Math.sin(t * 1.3 + d.k) * 0.09 + Math.sin(t * 0.47 + d.k * 2) * 0.05;
    for (const { g, b } of cages) { const hop = (t * 0.45) % 1; g.rotation.z = Math.sin(t * 0.9) * 0.03, b.position.x = Math.sign(Math.sin(t * 1.413)) * 0.05, b.position.y = -0.387 + Math.max(0, Math.sin(hop * PI * 6)) * (hop < 0.33 ? 0.03 : 0), b.rotation.y = Math.sin(t * 0.7) > 0 ? 0.3 : PI - 0.3; }
    town.out.moving.wheels.forEach((w, i) => ((w.spin = Math.max(0.12, (w.spin ?? 0) * (1 - dt * 0.6))), (w.rotation.z += dt * w.spin * (i ? -1 : 1))));
    naps.forEach((g, i) => (g.scale.y = 1 + Math.sin(t * 1.7 + i) * 0.014)); // thở đều
  }
  return { update };
}
