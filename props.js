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
  // Mèo ngủ cuộn tròn: thân, đầu, tai, đuôi quấn ngang. Đuôi là nhóm riêng để ve vẩy
  const tails = [];
  function cat(x, y, z, turn, fur, patch, name) {
    const g = moving(x, y, z, (m, me) => {
      const a = c(fur), b = c(patch);
      m.add(a, new THREE.SphereGeometry(0.17, 20, 14).scale(1, 0.62, 1.32), m.place(0, 0.1, 0)), m.add(b, new THREE.SphereGeometry(0.13, 16, 10).scale(1, 0.4, 1.1), m.place(0.03, 0.165, -0.05)), m.add(a, new THREE.SphereGeometry(0.1, 18, 12).scale(1.06, 0.86, 0.94), m.place(0, 0.155, 0.2));
      m.add(c("#f6efe2"), new THREE.SphereGeometry(0.046, 12, 8).scale(1.25, 0.7, 0.7), m.place(0, 0.128, 0.278)), m.add(c("#d98a8a"), new THREE.SphereGeometry(0.011, 8, 6), m.place(0, 0.146, 0.309));
      for (const s of [-1, 1]) {
        m.add(a, new THREE.ConeGeometry(0.036, 0.07, 4), m.place(s * 0.058, 0.25, 0.19, 0, PI / 4, s * -0.2)), m.add(c("#e0a49a"), new THREE.ConeGeometry(0.02, 0.045, 4), m.place(s * 0.057, 0.246, 0.203, 0, PI / 4, s * -0.2));
        m.add(M.than, new THREE.TorusGeometry(0.018, 0.0035, 5, 10, PI), m.place(s * 0.04, 0.162, 0.288, 0.2, s * 0.3, PI)), m.add(a, new THREE.CapsuleGeometry(0.03, 0.09, 4, 10), m.place(s * 0.07, 0.03, 0.24, PI / 2));
        for (const q of [-0.12, 0.08]) m.rod(M.trang, [s * 0.03, 0.135, 0.3], [s * 0.13, 0.135 + q * 0.2, 0.31], 0.0012, 3);
      }
      const t = moving(0.04, 0.075, -0.14, (w) => { for (let i = 0; i < 9; i++) { const p = (k) => [Math.sin(k * 0.24) * 0.24, 0.012 * k * (k > 5 ? 1.2 : 0.6), -0.02 + Math.cos(k * 0.24) * 0.02 + k * 0.026]; w.rod(i > 6 ? b : a, p(i), p(i + 1), 0.026 - i * 0.0012, 8), w.ball(i > 6 ? b : a, ...p(i + 1), 0.0255 - i * 0.0012); } }, me);
      tails.push({ g: t, k: tails.length * 2.1 });
    });
    g.rotation.y = turn;
    thing(`Vuốt ve ${name}`, [x, y, z], [0.7, 0.5, 0.7], "meo");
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
    bins(-11.2, 40.62, SOUTH), bins(9.4, 48.5, NORTH), bins(25.6, 40.6, SOUTH), bins(58.6, 40.6, SOUTH);
    cabinet(-20, 38.98, SOUTH), cabinet(20, 38.98, SOUTH), cabinet(26, 51.3, NORTH);
    mailbox(8.6, 40.55, SOUTH), hydrant(-1.8, 40.6), hydrant(17, 40.6), hydrant(37.6, 48.4);
    // Nắp cống và miệng thoát nước
    for (const [x, z] of [[-15, 43], [-1.5, 46.2], [10, 46], [22, 42.8], [44, 46.2], [52, 43]]) tube(c("#5d6064"), x, -0.035, z, 0.36, 0.36, 0.012, { sides: 28 }), add(M.than, new THREE.TorusGeometry(0.36, 0.018, 5, 30), place(x, -0.024, z, PI / 2)), [0.12, 0.22].forEach((r) => add(c("#494c50"), new THREE.TorusGeometry(r, 0.012, 4, 24), place(x, -0.022, z, PI / 2)));
    for (let x = -22; x < 64; x += 8.6) for (const z of [41.2, 47.8]) { box(c("#54575b"), x, -0.034, z, 0.8, 0.012, 0.26); for (let i = 0; i < 7; i++) box(M.than, x - 0.33 + i * 0.11, -0.022, z, 0.05, 0.004, 0.2); }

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

    crates(31.6, 50.9, 3, ["#d8453f", "#2f6ac0"]), parcels(3.6, 51.15, 3), parcels(4.25, 51.2, 2), gas(14.9, 51.2, "#e0762f"), gas(15.28, 51.2, "#5b6fae"), jug(20.4, 51.2), jug(20.75, 51.15), jug(20.58, 51.17, 0.42);
    crates(-24.8, 39.05, 2, ["#3f9152"]), gas(-24.3, 39.05, "#e0762f"), crates(14.2, 39.02, 2, ["#e58fb0", "#f0b93a"]), jug(25.1, 39.0), jug(25.4, 39.05);
    planter(43.7, 40.55, 1.7, false, 2), planter(51.2, 40.55, 1.7, false, 3), planter(35.9, 40.5, 1.4), planter(-8.9, 40.55, 1.3, false, 1);

    // Băng rôn vắt ngang phố
    for (const facing of [EAST_, WEST_]) sign(facing > 0 ? [["CHÀO MỪNG TÂN SINH VIÊN", 1.15], ["Trường Đại học Ven Sông", 0.7]] : [["QUA ĐƯỜNG NHÌN HAI BÊN", 1.15], ["ở đâu cũng vậy, không riêng ở đây", 0.7]], -11.6 + (facing > 0 ? 0.02 : -0.02), 5.5, 45.1, 7.4, 1.05, facing, { bg: "#c32f35", fg: "#fff2c4", lit: false, frame: false });
    for (const y of [6.02, 4.98]) rod(M.sat, [-11.6, y + 0.2, 38.7], [-11.6, y, 41.4], 0.008, 4), rod(M.sat, [-11.6, y, 48.8], [-11.6, y + 0.2, 51.6], 0.008, 4);
    for (const y of [5.2, 6.2]) rod(M.sat, [-11.6, 0, 51.5], [-11.6, y, 51.5], 0.045);
    flags([39, 5.4, 38.7], [39.6, 4.6, 48.6], 0.7, 16), flags([54, 5.6, 38.7], [54.6, 4.4, 51.6], 0.8, 18);
    // Chim sẻ đậu dây điện, chim này chỉ ngồi hóng
    const bird = c("#5a4a3e"), belly = c("#cdbda6");
    for (const [a, b, t] of [[-24, 3.1, 0.3], [-24, 3.1, 0.325], [-24, 3.1, 0.36], [3.1, 23.4, 0.52], [3.1, 23.4, 0.56], [3.1, 23.4, 0.6], [23.4, 43.5, 0.4], [23.4, 43.5, 0.47], [43.5, 63.2, 0.5], [43.5, 63.2, 0.53]]) {
      const x = a + (b - a) * t, y = 6.62 - Math.sin(t * PI) * 0.7, z = 47.9;
      ball(bird, x, y + 0.075, z, 0.07, 0.9, 0.85, 1.1), ball(belly, x, y + 0.06, z - 0.025, 0.055), ball(bird, x, y + 0.155, z - 0.03, 0.045), add(M.cam, new THREE.ConeGeometry(0.012, 0.035, 5), place(x, y + 0.15, z - 0.085, -PI / 2)), box(bird, x, y + 0.02, z + 0.1, 0.035, 0.012, 0.11, { rx: 0.4 });
    }
    // Quảng cáo sơn thẳng lên vách nhà, vách nào ở Việt Nam cũng có một câu
    sign([["KHOAN CẮT BÊ TÔNG", 1.2], ["gọi là tới, hỏi là cắt", 0.7]], 31.06, 2, 54.6, 4.4, 1.1, EAST_, { bg: "transparent", fg: "#8a2f2a", lit: false, frame: false, hand: true });
    dish(-14.4, 9.2, 38.9, SOUTH), dish(14.4, 6.9, 38.8, SOUTH), dish(20.6, 10.2, 51.5, NORTH), dish(-26, 7.4, 51.5, NORTH);
    cat(10.6, 0.86, 39.38, 0.2, "#d98a3c", "#b8662a", "con mèo ngủ trên yên xe");
  }

  // ---------- Hẻm trọ và hẻm chợ ----------

  // Thùng xốp ướp đá chồng lên nhau, dán băng keo
  function foam(x, z, n) {
    for (let i = 0; i < n; i++) { const y = i * 0.29, t = R(0.14, -0.14); box(c("#f2f1ec"), x, y, z, 0.52, 0.22, 0.38, { ry: t }), box(c("#fbfaf6"), x, y + 0.22, z, 0.55, 0.065, 0.41, { ry: t }), box(c("#c9a566"), x, y + 0.1, z, 0.06, 0.188, 0.414, { ry: t }); }
    wall(x, 0, z, 0.55, n * 0.29, 0.42);
  }
  // Bao gạo: thân phình, miệng cột dây
  function sack(x, z, color, y = 0, turn = 0) {
    const at = place(x, y, z, 0, turn, 0), outline = [[0, 0], [0.18, 0], [0.225, 0.05], [0.24, 0.2], [0.225, 0.36], [0.14, 0.46], [0.05, 0.5], [0.085, 0.59]].map(([a, b]) => new THREE.Vector2(a, b)), side = new THREE.LatheGeometry(outline, 22).scale(0.74, 1, 1);
    add(cloth(color), side, at.clone()), add(M.do, new THREE.TorusGeometry(0.055, 0.014, 6, 14).scale(0.8, 1, 1), at.clone().multiply(place(0, 0.5, 0, PI / 2)));
    sign([["GẠO", 1.3], ["10 kg", 0.8]], x + 0.182 * Math.cos(turn), y + 0.21, z - 0.182 * Math.sin(turn), 0.26, 0.2, EAST_ + turn, { bg: "transparent", fg: "#2f7a45", lit: false, frame: false });
    y || wall(x, 0, z, 0.44, 0.55, 0.38);
  }
  // Chổi dựng vách, ki hốt rác, xô nước vắt cái giẻ. side: vách nằm bên nào
  function broom(x, z, side) {
    rod(M.goSang, [x + side * 0.02, 0.24, z], [x + side * 0.2, 1.35, z + 0.05], 0.013, 7), tube(M.do, x, 0.22, z, 0.03, 0.06, 0.08, { sides: 10 });
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.02 + (i % 4) * 0.012; rod(c(i % 2 ? "#c9a24e" : "#a9823a"), [x + Math.cos(a) * r, 0.24, z + Math.sin(a) * r], [x + Math.cos(a) * r * 1.8, 0.01, z + Math.sin(a) * r * 3.4], 0.008, 4); }
    box(M.xanhNhua, x, 0.022, z + 0.34, 0.26, 0.014, 0.24), box(M.xanhNhua, x + side * 0.12, 0.022, z + 0.34, 0.014, 0.1, 0.24), rod(M.xanhNhua, [x + side * 0.12, 0.1, z + 0.34], [x + side * 0.16, 0.55, z + 0.34], 0.012, 6);
    tube(M.do, x, 0, z - 0.36, 0.15, 0.11, 0.24, { sides: 20 }), tube(gloss("#8fc4d0"), x, 0.2, z - 0.36, 0.135, 0.135, 0.012, { sides: 20 }), add(M.inox, new THREE.TorusGeometry(0.15, 0.006, 5, 22, PI), place(x, 0.24, z - 0.36, 0, 0.5, 0)), box(cloth("#f0b93a"), x + 0.1, 0.2, z - 0.42, 0.12, 0.06, 0.1, { rz: -0.5 });
    wall(x, 0, z, 0.32, 0.5, 1);
  }
  function grate(x, z) {
    box(c("#54575b"), x, 0.002, z, 0.44, 0.01, 0.44);
    for (let i = 0; i < 6; i++) box(M.than, x - 0.165 + i * 0.066, 0.0125, z, 0.03, 0.003, 0.36);
  }

  function hem() {
    crates(-2.02, 4.1, 2, ["#2f6ac0", "#d8453f"]), jug(-2.05, 4.75), gas(2.05, 3.7, "#5b6fae"), parcels(2, 4.6, 2);
    broom(2.05, 6.3, 1), jar(-2.02, 24.3, 0.72), town.bicycle(-1.98, 27.75, 0.3, "#8d5bb0"), planter(2.05, 33.4, 0.9, true, 1), crates(2.02, 27.35, 1, ["#48a35b"]);
  }
  function cho() {
    foam(30, 15.3, 3), foam(30.6, 15.45, 1), crates(29.75, 10.2, 3, ["#d8453f", "#f0b93a"]), basket(30.35, 10.3, "#e0762f"), basket(30, 21.5, "#7fae3f"), basket(30.55, 21.55, "#d8453f"), parcels(30, 27, 3), broom(36.2, 26.6, 1);
    sack(29.75, 32.6, "#e9dcc0"), sack(30.2, 32.75, "#e9dcc0"), sack(29.98, 32.68, "#f0e6cf", 0.47, 0.25), sack(29.8, 33.2, "#d9c79c");
    crates(36.2, 10.3, 2, ["#48a35b", "#2f6ac0"]), parcels(35.65, 10.3, 2), jug(36.2, 21.3), jug(35.9, 21.35), gas(36.2, 15.4, "#e0762f"), jar(36.05, 5, 0.8), bins(36.05, 33.6, WEST_);
    for (let z = 5; z < 37; z += 5.2) grate(33, z);
    for (let i = 0; i < 26; i++) blade(i % 3 ? M.la : c("#c9a24e"), [R(35, 31), 0.012, R(36, 4)], [R(1, -1), 0.02, R(1, -1)], R(0.13, 0.07), 0.05, 0.02);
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
    bins(-7.4, -4.35, SOUTH), bins(18.8, -4.35, SOUTH);
    for (const x of [-8.6, 8.2, 26.6]) lifebuoy(x, KENH.rail + 0.16);
    jar(-13.3, 1.62), jar(-12.55, 1.72, 0.86), jar(-11.9, 1.8, 0.7), plant(-9.2, 1.7, 1.3, "dai"), plant(-9.9, 1.8, 1, "hoa"), plant(15.5, 1.7, 1.2, "hoa"), plant(16.2, 1.8, 0.9, "la"), plant(19.9, 1.7, 1.3, "dai"), jar(19.2, 1.75, 0.8);
    // Xuồng kéo lên bờ sơn lại, lật úp trên hai con ngựa gỗ
    const up = boat(3.2, "#3f9152", false);
    up.rotation.set(0, 0.15, PI), up.position.set(-18.4, 1.3, 0.1);
    for (const z of [-0.8, 1]) { box(M.goSang, -18.4, 0.6, z, 1.2, 0.09, 0.1); for (const s of [-1, 1]) for (const q of [-1, 1]) rod(M.goToi, [-18.4 + s * 0.45, 0.62, z], [-18.4 + s * 0.6, 0, z + q * 0.22], 0.025, 6); }
    wall(-18.4, 0, 0.1, 1.3, 1.3, 3), tube(M.xanhLa, -17.3, 0, 1.3, 0.1, 0.09, 0.2, { sides: 16 }), rod(M.goSang, [-17.3, 0.16, 1.3], [-17.22, 0.36, 1.26], 0.012, 5);
    // Sào phơi lưới với phao
    for (const x of [21.4, 24.2]) rod(M.goToi, [x, 0, 0.9], [x, 1.9, 0.9], 0.035), wall(x, 0, 0.9, 0.12, 1.8, 0.12);
    rod(M.goSang, [21.2, 1.88, 0.9], [24.4, 1.88, 0.9], 0.022);
    for (let i = 0; i <= 18; i++) rod(c("#6fb0a4"), [21.5 + i * 0.15, 1.88, 0.9], [21.5 + i * 0.15 + Math.sin(i) * 0.04, 0.55 + Math.sin(i * 0.9) * 0.12, 0.92], 0.0035, 3);
    for (let j = 0; j < 8; j++) rod(c("#6fb0a4"), [21.5, 1.75 - j * 0.16, 0.9], [24.2, 1.75 - j * 0.16 + Math.sin(j) * 0.03, 0.91], 0.0035, 3);
    for (let i = 0; i < 7; i++) ball(i % 2 ? M.cam : M.trang, 21.7 + i * 0.4, 0.56 + Math.sin(i * 2.2) * 0.1, 0.92, 0.055);
    basket(20.7, 0.7, "#c9ced2"), crates(-10.7, 1.72, 2, ["#2f6ac0"]);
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
    cat(-3.6, 0.48, -3.9, 1.5, "#efe9dd", "#3a3634", "con mèo bò sữa");
    planter(-6, 1.72, 1.4, false, 2), planter(28.4, 1.72, 1.2);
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

  // ---------- Trường và công viên ----------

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
    // Cửa sổ hai đầu hồi dãy phòng học, đứng ngoài công viên nhìn qua khỏi thấy vách trơ
    for (const [x, s] of [[TRUONG.east, 1], [TRUONG.west, -1]]) for (let f = 0; f < 4; f++) for (const z of [TRUONG.back + 1.6, TRUONG.back + 4.4]) box(M.trang, x + s * 0.02, f * 3.2 + 0.85, z, 0.06, 1.6, 1.6), box(H.pane(f + z), x + s * 0.045, f * 3.2 + 0.93, z, 0.06, 1.44, 1.44);
    cat(-9, 0.48, 58.9, -1.2, "#8f8c88", "#5f5c5a", "con mèo xám của trường");
  }
  function vuon() {
    bins(40, 62.2, SOUTH), bins(56.6, 74.9, NORTH), hammock(54.2, 75.5, "#e0762f");
    planter(39.2, 53.4, 2.6, false, 1), planter(44, 53.2, 2.4, false, 2), planter(32.4, 60.4, 1.8, true, 3), planter(32.3, 67.2, 2, true, 1), planter(47.5, 76.7, 2.2, false, 2);
    // Chiếu dã ngoại: giỏ đồ ăn, dưa hấu, bình nước
    box(cloth("#d8453f"), 40.6, 0.001, 68.4, 1.9, 0.014, 1.5, { ry: 0.12 });
    for (let i = 0; i < 6; i++) box(cloth("#f6e7c8"), 39.85 + i * 0.3, 0.016, 68.4 - i * 0.036, 0.09, 0.003, 1.5, { ry: 0.12 });
    basket(41.1, 68.1, "#e0762f"), add(M.xanhLa, new THREE.SphereGeometry(0.17, 20, 12, 0, PI * 2, PI / 2, PI / 2), place(40.3, 0.18, 68.2)), tube(c("#e2574c"), 40.3, 0.17, 68.2, 0.155, 0.155, 0.012, { sides: 24 }), tube(M.xanhNhua, 40.05, 0.016, 68.75, 0.06, 0.06, 0.24, { sides: 18 }), tube(M.trang, 40.05, 0.256, 68.75, 0.045, 0.052, 0.06, { sides: 18 }), box(M.xanhNhua, 40.8, 0.016, 68.8, 0.26, 0.09, 0.19), box(M.trang, 40.8, 0.106, 68.8, 0.27, 0.02, 0.2);
    for (const [x, z] of [[40.24, 68.86], [40.36, 68.72]]) tube(M.kinh, x, 0.016, z, 0.035, 0.028, 0.09, { sides: 14 });
    for (let i = 0; i < 9; i++) ball(M.than, 40.3 + Math.cos(i * 2.4) * 0.1, 0.183, 68.2 + Math.sin(i * 2.4) * 0.1, 0.008);
    // Ô ăn quan, lò cò vẽ bằng phấn trên lối đi
    const chalk = c("#ffffff"), cell = (x, z) => { for (const s of [-0.24, 0.24]) box(chalk, x + s, 0.018, z, 0.025, 0.002, 0.5), box(chalk, x, 0.018, z + s, 0.5, 0.002, 0.025); };
    [[0, 0], [0.5, 0], [1, -0.25], [1, 0.25], [1.5, 0], [2, -0.25], [2, 0.25], [2.5, 0]].forEach(([a, b], i) => {
      cell(42.2 + a, 60.3 + b);
      const g = new THREE.Group();
      g.position.set(42.2 + a, 0.02, 60.3 + b), g.rotation.set(-PI / 2, 0, -PI / 2), scene.add(g);
      sign([[String(i + 1), 1]], 0, 0, 0, 0.36, 0.36, SOUTH, { bg: "transparent", fg: "#ffffff", lit: false, frame: false, hand: true, parent: g });
    });
    // Diều mắc trên cây, dây còn thòng xuống
    add(cloth("#f0b93a"), new THREE.CylinderGeometry(0.42, 0.42, 0.012, 4), place(51.6, 3.15, 58.9, 1.2, 0.5, 0.3)), add(cloth("#d8453f"), new THREE.CylinderGeometry(0.2, 0.2, 0.016, 4), place(51.6, 3.155, 58.905, 1.2, 0.5, 0.3));
    for (let i = 0; i < 7; i++) rod(cloth("#d8453f"), [51.6 + Math.sin(i * 1.1) * 0.07, 2.85 - i * 0.2, 59], [51.6 + Math.sin((i + 1) * 1.1) * 0.07, 2.65 - i * 0.2, 59], 0.008, 4), i % 2 || box(cloth("#2f78c4"), 51.6 + Math.sin(i * 1.1) * 0.07, 2.8 - i * 0.2, 59, 0.13, 0.05, 0.01, { rz: 0.4 });
    // Chùm bong bóng cột vô xe kem
    [["#d8453f", 0, 0], ["#2f78c4", 0.24, 0.16], ["#f0b93a", -0.22, 0.12], ["#48a35b", 0.08, 0.36], ["#e58fb0", -0.14, 0.42]].forEach(([s, a, b], i) => { const p = [41 + a, 2.75 + b, 56.05 + (i % 2) * 0.16]; ball(gloss(s), ...p, 0.15, 1.2), rod(M.trang, [41, 1.2, 56], [p[0], p[1] - 0.18, p[2]], 0.003, 3); });
    ball(M.do, 37.8, 0.13, 75.7, 0.13), ball(M.xanhNhua, 58.9, 0.11, 66.3, 0.11), town.bicycle(32.6, 73, 0.2, "#e58fb0"), crates(42.1, 54.9, 2, ["#59b7a5"]);
    flags([36.2, 3.2, 61.9], [52.4, 3.1, 61.8], 0.7, 26), flags([38.6, 3.1, 72.2], [55.4, 3.1, 72.4], 0.7, 26);
    cat(38.4, 0.48, 66.1, 0.2, "#3a3634", "#f3efe4", "con mèo mang vớ trắng");
  }

  pho(), kit.flush();
  hem(), cho();
  const inLanes = kit.flush();
  kenh();
  const byCanal = kit.flush();
  truong(), kit.flush();
  vuon();
  const inPark = kit.flush();

  function update(dt, t, you) {
    // Đứng chỗ không nhìn thấy được thì khỏi vẽ
    for (const m of byCanal) m.visible = you.z < 36;
    for (const m of inLanes) m.visible = you.z < 50;
    for (const m of inPark) m.visible = you.z > 36;
    for (const g of small) g.visible = Math.hypot(g.position.x - you.x, g.position.z - you.z) < 34;
    for (const h of hammocks) (h.push = Math.max(h.base, h.push - dt * 0.05)), (h.phase += dt * 2.3), (h.g.rotation.z = Math.sin(h.phase) * h.push);
    for (const s of tails) s.g.rotation.y = Math.sin(t * 1.1 + s.k) * 0.12 + Math.max(0, Math.sin(t * 0.5 + s.k)) * 0.25;
  }
  return { update };
}
