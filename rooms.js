// Ruột của mấy căn nhà trên phố: vách, trần, sàn, cửa mở sẵn, rồi tới đồ đạc riêng của từng tiệm. Căn nào cũng bước vô được.
// houses.js dựng cái vỏ (tầng trên, mái, bảng hiệu), chỗ này lo tầng trệt. Bấm vô món gì thì chuyện xảy ra nằm bên toys.js.

const ROOMS = []; // phòng nào đi vào được: x0, x1, z0, z1, và chỗ treo đèn. Trường học cũng thêm phòng của mình vào đây
const roomAt = (x, z) => ROOMS.find((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);

function makeRooms(kit, sign, H, { scene, plant, stool, things }) {
  const { M, R, dye, paint, makeBatch } = Scenery;
  const PI = Math.PI, G = 3;
  H.LIGHT = dye(new THREE.MeshBasicMaterial({ color: "#ffffff" })), H.CEIL = dye(new THREE.MeshBasicMaterial({ color: "#d9dcd6" }));
  const CLEAR = dye(new THREE.MeshStandardMaterial({ color: "#e4f3f3", roughness: 0.05, transparent: true, opacity: 0.12, envMapIntensity: 0.9, depthWrite: false }));
  const lit = new THREE.MeshBasicMaterial({ vertexColors: true }), SCREEN = (c) => dye(lit, c); // màn hình, đèn viền: tự sáng, không cần đèn chiếu
  H.plantIn = (x, z, s = 1.1, kind = "dai") => plant(x, z, s, kind);
  const c = (color) => dye("matte", color), gloss = (color) => dye("gloss", color), cloth = (color) => dye("cloth", color);
  const spin = [];

  // Khung tọa độ F giống bên houses.js: u là qua phải, y là lên cao, d âm là đi vô trong nhà
  function shell(F, w, depth, mat, k, { lining = M.kemTrong, floor = M.gach, front = "kinh", trim = M.trang, u0 = -w / 2, u1 = w / 2, door = 0, gap = 1.5, skirt = M.go }) {
    const D = depth, [ax, , az] = F.P(u0, 0, 0), [bx, , bz] = F.P(u1, 0, -D), mid = (u0 + u1) / 2, inner = u1 - u0;
    kit.shade = 1.45;
    F.box(floor, 0, -0.1, -D / 2, w, 0.107, D), F.box(H.CEIL, 0, G - 0.07, -D / 2, w, 0.05, D);
    for (const [u, s] of [[-w / 2 + 0.1, 1], [w / 2 - 0.1, -1]]) F.box(mat, u, 0, -D / 2, 0.2, G, D);
    F.box(mat, 0, 0, -D + 0.1, w, G, 0.2);
    for (const [u, s] of [[u0, 1], [u1, -1]]) F.box(lining, u + s * 0.215, 0, -D / 2, 0.03, G, D - 0.36), F.box(skirt, u + s * 0.235, 0, -D / 2, 0.02, 0.12, D - 0.4), F.wall(u + s * 0.1, 0, -D / 2, 0.24, G, D);
    F.box(lining, mid, 0, -D + 0.215, inner - 0.4, G, 0.03), F.box(skirt, mid, 0, -D + 0.235, inner - 0.44, 0.12, 0.02), F.wall(0, 0, -D + 0.1, w, G, 0.24);
    kit.shade = 1;
    // Mặt tiền: kính có cửa mở, hay cửa cuốn kéo lên hết
    F.box(mat, 0, 2.42, -0.1, w, G - 2.42, 0.2);
    if (front === "kinh") {
      const side = (a, b) => {
        if (b - a < 0.2) return;
        const n = Math.max(1, Math.round((b - a) / 1.15)), s = (b - a) / n;
        F.box(k % 2 ? M.gachTrang : M.go, (a + b) / 2, 0, -0.08, b - a, 0.46, 0.14), F.box(trim, (a + b) / 2, 0.46, -0.08, b - a, 0.05, 0.2), F.box(CLEAR, (a + b) / 2, 0.5, -0.08, b - a, 1.9, 0.03);
        for (let i = 0; i <= n; i++) F.box(trim, a + i * s, 0, -0.08, 0.07, 2.42, 0.12);
        F.wall((a + b) / 2, 0, -0.08, b - a, 2.4, 0.2);
      };
      side(-w / 2 + 0.2, door - gap / 2), side(door + gap / 2, w / 2 - 0.2);
      F.box(trim, 0, 2.36, -0.08, w - 0.3, 0.09, 0.14);
      // Cánh cửa lùa, kéo qua nằm sau tấm kính bên cạnh
      const e = door + gap / 2;
      F.box(CLEAR, e + gap * 0.44, 0.06, -0.2, gap * 0.86, 2.26, 0.03);
      for (const t of [0.04, 0.84]) F.box(trim, e + gap * t, 0.03, -0.2, 0.06, 2.3, 0.05);
      F.rod(M.inox, [e + 0.12, 0.85, -0.15], [e + 0.12, 1.45, -0.15], 0.016);
      F.box(cloth(["#a8433c", "#2f6b52", "#3a5f8f", "#8a5a34"][k % 4]), door, 0.003, 0.5, gap * 0.8, 0.02, 0.6);
    } else {
      for (const s of [-1, 1]) F.box(mat, s * (w / 2 - 0.16), 0, -0.1, 0.32, 2.42, 0.2), F.wall(s * (w / 2 - 0.16), 0, -0.1, 0.32, 2.4, 0.24), F.box(M.sat, s * (w / 2 - 0.34), 0, -0.06, 0.05, 2.42, 0.1);
      F.add(k % 2 ? M.cuaCuonXanh : M.cuaCuon, new THREE.CylinderGeometry(0.2, 0.2, w - 0.66, 18), 0, 2.56, -0.3, 0, 0, PI / 2), F.box(M.sat, 0, 2.32, -0.08, w - 0.66, 0.07, 0.05);
      if (u1 < w / 2 - 0.4) F.box(M.cuaCuon, (u1 + w / 2) / 2, 0, -0.12, w / 2 - u1, 2.4, 0.08), F.wall((u1 + w / 2) / 2, 0, -0.1, w / 2 - u1, 2.4, 0.3); // khúc đụng rào cuối phố thì kéo cửa xuống
    }
    for (const d of D > 4 ? [-1.5, -D + 1.5] : [-D / 2]) for (const u of inner > 5 ? [-1.3, 1.3] : [0]) F.box(H.LIGHT, mid + u, G - 0.11, d, 1.3, 0.05, 0.14);
    const [lx, , lz] = F.P(mid, 0, -D / 2);
    ROOMS.push({ x0: Math.min(ax, bx), x1: Math.max(ax, bx), z0: Math.min(az, bz), z1: Math.max(az, bz), lamp: [lx, 2.6, lz] });
  }

  // ---------- Đồ dùng chung ----------

  const thing = (F, label, u, y, d, w, h, t, arg) => { const [x, , z] = F.P(u, 0, d); things.push({ label, at: [x, y, z], size: [w, h, t], arg }); };
  const counter = (F, u, d, w, t, m, top = M.goSang, h = 0.92) => (F.box(m, u, 0, d, w, h, t), F.box(top, u, h, d, w + 0.08, 0.05, t + 0.08), F.wall(u, 0, d, w, h + 0.05, t));
  function table(F, u, d, w, t, m = M.go, h = 0.74, leg = M.sat) {
    F.box(m, u, h - 0.04, d, w, 0.04, t), F.wall(u, 0, d, w, h, t);
    for (const a of [-1, 1]) for (const b of [-1, 1]) F.rod(leg, [u + a * (w / 2 - 0.06), 0, d + b * (t / 2 - 0.06)], [u + a * (w / 2 - 0.06), h - 0.04, d + b * (t / 2 - 0.06)], 0.02, 6);
  }
  // Ghế có lưng tựa. way: lưng ghế nằm phía nào (1 là phía ngoài đường)
  function chair(F, u, d, way, m, leg = M.sat) {
    F.box(m, u, 0.43, d, 0.4, 0.05, 0.4), F.box(m, u, 0.62, d + way * 0.19, 0.38, 0.3, 0.035);
    for (const a of [-1, 1]) for (const b of [-1, 1]) F.rod(leg, [u + a * 0.17, 0, d + b * 0.17], [u + a * 0.17, b === way ? 0.9 : 0.43, d + b * 0.17], 0.014, 6);
    F.wall(u, 0, d, 0.36, 0.48, 0.36);
  }
  const seat = (F, u, d, m) => { const [x, , z] = F.P(u, 0, d); stool(x, z, m); };
  const lampHang = (F, u, d, y, m) => (F.rod(M.than, [u, G - 0.1, d], [u, y + 0.14, d], 0.007, 4), F.add(m, new THREE.CylinderGeometry(0.05, 0.19, 0.17, 20, 1, true), u, y + 0.07, d), F.ball(M.den1, u, y + 0.02, d, 0.06));
  const cup = (F, u, y, d, m, s = 1) => (F.tube(M.kinh, u, y, d, 0.036 * s, 0.03 * s, 0.13 * s, { sides: 14 }), F.tube(m, u, y + 0.005, d, 0.031 * s, 0.026 * s, 0.09 * s, { sides: 14 }));
  const frameArt = (F, u, y, d, w, h, look, draw) => (F.box(M.goToi, u, y - h / 2 - 0.03, d - 0.012, w + 0.07, h + 0.06, 0.03), F.sign(draw ? [] : look.lines, u, y, d + 0.012, w, h, { lit: false, frame: false, art: draw, ...look }));
  const bell = (F, u, y, d) => (F.tube(M.than, u, y, d, 0.07, 0.07, 0.015, { sides: 18 }), F.add(M.dong, new THREE.SphereGeometry(0.06, 16, 8, 0, PI * 2, 0, PI / 2), u, y + 0.015, d), F.ball(M.dong, u, y + 0.085, d, 0.013));
  function fan(F, u, d) {
    const [x, , z] = F.P(u, 0, d), g = new THREE.Group(), m = makeBatch(g);
    F.rod(M.trang, [u, G - 0.07, d], [u, 2.62, d], 0.016, 6);
    m.tube(M.trang, 0, -0.05, 0, 0.1, 0.08, 0.09, { sides: 16 });
    for (let i = 0; i < 3; i++) { const a = (i * PI * 2) / 3; m.box(M.trang, Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34, 0.56, 0.012, 0.12, { ry: -a, rx: 0.12 }); }
    m.flush(), g.position.set(x, 2.6, z), scene.add(g), spin.push(g);
  }
  // Tủ kính bày hàng trong tiệm
  const showcase = (F, u, d, w, t, m, h = 1.2) => (F.box(m, u, 0, d, w, 0.42, t), F.box(CLEAR, u, 0.42, d, w, h - 0.46, t), F.box(M.inox, u, h - 0.04, d, w + 0.03, 0.04, t + 0.03), F.box(M.kinh, u, 0.78, d, w - 0.04, 0.012, t - 0.06), [-1, 1].forEach((s) => F.box(M.inox, u + s * w / 2, 0.42, d + t / 2, 0.03, h - 0.44, 0.03)), F.wall(u, 0, d, w, h, t));

  // ---------- Từng tiệm ----------
  // Mỗi hàm nhận khung F, bề ngang w, bề sâu D. Vách trong nằm ở u = ±(w/2 - 0.24), vách sau ở d = -(D - 0.24)

  const FIT = {
    // Tiệm tóc: hai ghế xoay trước gương, bồn gội, ghế chờ
    toc(F, w, D) {
      const wall = -w / 2 + 0.24;
      const L = H.frame(...pt(F, wall, -D / 2), F.facing + PI / 2);
      for (const u of [-1.05, 0.75]) {
        L.box(M.dong, u, 0.86, 0.03, 0.96, 1.42, 0.04), L.box(M.canhKinh, u, 0.9, 0.055, 0.88, 1.34, 0.02), L.box(H.LIGHT, u, 2.32, 0.05, 0.9, 0.05, 0.05);
        L.box(M.trang, u, 0.76, 0.17, 1.3, 0.05, 0.32), L.wall(u, 0.5, 0.15, 1.3, 0.35, 0.3);
        [["#e58fb0", 0.18], ["#59b7a5", 0.13], ["#f0b93a", 0.16], ["#8d5bb0", 0.2]].forEach(([q, h], i) => L.tube(gloss(q), u - 0.5 + i * 0.1, 0.81, 0.14, 0.024, 0.028, h, { sides: 12 }));
        L.rod(M.than, [u + 0.3, 0.83, 0.12], [u + 0.46, 0.83, 0.24], 0.035, 10), L.rod(M.than, [u + 0.3, 0.83, 0.12], [u + 0.28, 0.815, 0.28], 0.018, 8); // máy sấy
        L.tube(M.inox, u, 0, 0.95, 0.27, 0.3, 0.06, { sides: 26 }), L.tube(M.inox, u, 0.06, 0.95, 0.05, 0.05, 0.38), L.box(gloss("#b8324f"), u, 0.44, 0.95, 0.54, 0.13, 0.52), L.box(gloss("#b8324f"), u, 0.56, 1.2, 0.52, 0.6, 0.1, { rx: -0.12 }), L.box(M.than, u, 1.16, 1.27, 0.26, 0.15, 0.07);
        for (const s of [-1, 1]) L.box(M.than, u + s * 0.3, 0.7, 0.98, 0.07, 0.05, 0.42), L.rod(M.inox, [u + s * 0.3, 0.48, 0.98], [u + s * 0.3, 0.7, 0.98], 0.016);
        L.wall(u, 0, 1, 0.66, 1.1, 0.7);
      }
      const b = -D + 0.24;
      F.box(M.trang, w * 0.2, 0, b + 0.35, 1.5, 0.72, 0.6), F.wall(w * 0.2, 0, b + 0.55, 1.5, 0.9, 1), [-0.36, 0.36].forEach((s) => (F.tube(M.trang, w * 0.2 + s, 0.72, b + 0.36, 0.25, 0.2, 0.14, { sides: 24 }), F.tube(M.than, w * 0.2 + s, 0.855, b + 0.36, 0.2, 0.2, 0.006, { sides: 24 }), F.box(gloss("#2b2230"), w * 0.2 + s, 0.34, b + 0.86, 0.56, 0.12, 0.7, { rx: 0.1 }), F.rod(M.inox, [w * 0.2 + s, 0.85, b + 0.16], [w * 0.2 + s, 1.08, b + 0.22], 0.016)));
      F.sign([["Gội đầu 30K, massage thêm 10K", 1]], w * 0.2, 1.75, b + 0.02, 2.1, 0.3, { bg: "#2b2230", fg: "#ffd7e6", lit: false });
      for (let i = 0; i < 3; i++) chair(F, w / 2 - 0.6, -1.2 - i * 0.56, 0, gloss("#ffd7e6")), F.box(gloss("#ffd7e6"), w / 2 - 0.4, 0.6, -1.2 - i * 0.56, 0.04, 0.32, 0.4);
      const Q = H.frame(...pt(F, w / 2 - 0.24, -1.8), F.facing - PI / 2);
      ["Tóc tém", "Tóc xù", "Tóc mái ngố"].forEach((t, i) => frameArt(Q, -0.72 + i * 0.72, 1.72, 0.02, 0.56, 0.74, { bg: ["#f6dbe7", "#dcebf7", "#fdeeb0"][i], fg: "#5a3a4a" }, (g, W, h) => {
        g.fillStyle = "#3a2622"; g.beginPath(), g.arc(W / 2, h * 0.4, W * (i === 1 ? 0.36 : 0.29), 0, 7), g.fill(); if (i === 1) for (let a = 0; a < 12; a++) g.beginPath(), g.arc(W / 2 + Math.cos(a / 2) * W * 0.32, h * 0.38 + Math.sin(a / 2) * W * 0.3, W * 0.1, 0, 7), g.fill();
        g.fillStyle = "#f3cfa5", g.beginPath(), g.ellipse(W / 2, h * 0.45, W * 0.22, W * 0.25, 0, 0, 7), g.fill(), (g.fillStyle = "#3a2622"); if (i === 2) g.fillRect(W * 0.28, h * 0.27, W * 0.44, h * 0.1); else g.beginPath(), g.arc(W / 2, h * 0.33, W * 0.22, PI, 0), g.fill();
        for (const s of [-1, 1]) g.beginPath(), g.arc(W / 2 + s * W * 0.09, h * 0.46, W * 0.022, 0, 7), g.fill();
        H.put(g, t, W / 2, h * 0.86, W * 0.86, h * 0.1, { color: "#5a3a4a" });
      }));
      F.plant(w / 2 - 0.5, -D + 0.7, 1.1, "dai"), fan(F, 0.4, -2.4);
      thing(F, "Soi gương tiệm tóc", wall + 0.1, 0.9, -D / 2 + 0.3, 0.4, 1.4, 2.8, "guongtoc");
    },
    // Sửa khóa: vách chìa khóa, máy mài, bàn thợ
    khoa(F, w, D) {
      const b = -D + 0.24;
      F.box(M.goSang, 0, 0.95, b + 0.03, w - 0.8, 1.7, 0.04);
      for (let r = 0; r < 6; r++) for (let i = 0; i < Math.floor((w - 1) / 0.17); i++) { const u = -w / 2 + 0.6 + i * 0.17, y = 2.46 - r * 0.27, m = [M.dong, M.inox, M.dong, gloss("#c2353c"), gloss("#2f6ac0")][(i * 3 + r) % 5]; F.add(m, new THREE.TorusGeometry(0.03, 0.01, 5, 14), u, y, b + 0.07), F.box(m, u, y - 0.12, b + 0.07, 0.014, 0.09, 0.006), F.box(m, u + 0.012, y - 0.12, b + 0.07, 0.014, 0.012, 0.006); }
      counter(F, 0, -2.5, w * 0.62, 0.62, M.goToi);
      F.box(M.sat, -0.9, 0.97, -2.5, 0.4, 0.2, 0.26), F.add(M.sat, new THREE.CylinderGeometry(0.13, 0.13, 0.05, 24), -0.62, 1.12, -2.5, 0, 0, PI / 2), F.ball(M.vangTuoi, -0.9, 1.2, -2.42, 0.03); // máy cắt chìa
      for (let i = 0; i < 9; i++) F.box([M.dong, M.inox][i % 2], -0.1 + (i % 3) * 0.13, 0.975, -2.35 - Math.floor(i / 3) * 0.12, 0.09, 0.006, 0.024, { ry: i });
      F.box(gloss("#c2353c"), 0.85, 0.97, -2.55, 0.42, 0.2, 0.24), F.rod(M.than, [0.72, 1.17, -2.55], [0.98, 1.17, -2.55], 0.016), bell(F, 0.45, 0.97, -2.28);
      for (const [u, s] of [[-w / 2 + 0.5, 0.55], [-w / 2 + 0.5, 0.42]]) F.box(gloss(s > 0.5 ? "#4a5a63" : "#7a4a2a"), u, s > 0.5 ? 0 : 0.56, -1.4, 0.48, s, 0.5), F.tube(M.inox, u + 0.25, (s > 0.5 ? 0 : 0.56) + s / 2, -1.4, 0.06, 0.06, 0.03, { rx: 0, rz: PI / 2 });
      F.wall(-w / 2 + 0.5, 0, -1.4, 0.5, 1, 0.5);
      // Ổ khóa khổng lồ làm bảng hiệu trong nhà
      const u = w / 2 - 0.62;
      F.box(M.dong, u, 0.5, -1.2, 0.62, 0.6, 0.2), F.add(M.inox, new THREE.TorusGeometry(0.2, 0.045, 10, 24, PI), u, 1.1, -1.2), F.add(M.than, new THREE.CylinderGeometry(0.06, 0.06, 0.02, 18), u, 0.85, -1.09, PI / 2), F.box(M.than, u, 0.68, -1.09, 0.04, 0.14, 0.02), F.box(M.goToi, u, 0, -1.2, 0.7, 0.5, 0.4), F.wall(u, 0, -1.2, 0.7, 1.3, 0.4);
      F.sign([["Ổ KHÓA TO NHẤT PHỐ", 1.1], ["chưa ai tìm ra chìa", 0.8]], u, 0.26, -0.99, 0.62, 0.24, { bg: "#fdf6dc", fg: "#23262a", lit: false, frame: false });
      thing(F, "Hỏi làm chìa khóa", 0.2, 0.9, -2.5, 2.4, 0.4, 0.7, "chiakhoa"), thing(F, "Thử mở ổ khóa to", u, 0.5, -1.15, 0.7, 0.9, 0.4, "okhoa"), fan(F, 0, -1.5);
    },
    // Quán ăn: bếp phía sau, bàn inox hai bên lối đi. o: món, màu, thực đơn
    quan(F, w, D, o) {
      const b = -D + 0.24, side = o.side ?? 1, cu = side * (w * 0.1);
      counter(F, cu, -D + 1.7, w * 0.58, 0.6, M.inox, M.inox, 0.86), F.box(CLEAR, cu, 0.92, -D + 1.96, w * 0.56, 0.46, 0.03), F.box(M.inox, cu, 1.38, -D + 1.86, w * 0.58, 0.03, 0.26);
      for (let i = 0; i < 3; i++) F.tube(M.inox, cu - 0.75 + i * 0.62, 0.9, -D + 1.62, 0.23, 0.21, 0.34 - (i % 2) * 0.1, { sides: 22 }), F.tube(gloss(o.soup), cu - 0.75 + i * 0.62, 1.215 - (i % 2) * 0.1, -D + 1.62, 0.21, 0.21, 0.02, { sides: 22 }), steam.push(F.P(cu - 0.75 + i * 0.62, 1.3, -D + 1.62));
      F.box(M.gachTrang, 0, 0.12, b + 0.03, w - 0.6, 1.5, 0.03);
      for (const y of [1.72, 2.12]) F.box(M.go, 0, y, b + 0.16, w - 0.9, 0.03, 0.3), (y < 2 ? (() => { for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) F.tube(M.trang, -w / 2 + 0.8 + i * ((w - 1.6) / 11), y + 0.03 + j * 0.035, b + 0.16, 0.1, 0.05, 0.05, { sides: 14 }); })() : H.rack(F, -w / 2 + 0.6, w / 2 - 0.6, y + 0.03, b + 0.16, 0.24));
      const tops = [[-w / 2 + 0.95, -1.1], [w / 2 - 0.95, -1.1], [-side * (w / 2 - 0.95), -2.65]];
      for (const [u, d] of tops) {
        table(F, u, d, 0.86, 0.68, M.inox, 0.72, M.inox);
        F.tube(gloss(o.color), u, 0.72, d, 0.045, 0.04, 0.13, { sides: 14 }); for (let i = 0; i < 6; i++) F.rod(M.goSang, [u - 0.012 + (i % 3) * 0.012, 0.78, d], [u - 0.03 + (i % 3) * 0.03, 0.98, d + (i > 2 ? 0.02 : -0.02)], 0.004, 4);
        F.tube(gloss("#b8242c"), u + 0.13, 0.72, d, 0.026, 0.03, 0.15, { sides: 12 }), F.tube(gloss("#3a2418"), u - 0.13, 0.72, d, 0.026, 0.03, 0.15, { sides: 12 }), F.box(M.trang, u + 0.26, 0.72, d + 0.12, 0.12, 0.06, 0.12);
        for (const s of [-1, 1]) seat(F, u, d + s * 0.56, gloss(s > 0 ? o.color : "#2f6ac0"));
      }
      const [bu, bd] = tops[2]; // một tô đang ăn dở
      F.tube(M.trang, bu, 0.72, bd + 0.2, 0.13, 0.07, 0.07, { sides: 22 }), F.tube(gloss(o.soup), bu, 0.77, bd + 0.2, 0.115, 0.1, 0.012, { sides: 22 }), F.rod(M.goSang, [bu - 0.13, 0.8, bd + 0.16], [bu + 0.16, 0.8, bd + 0.22], 0.005, 4);
      const Q = H.frame(...pt(F, side * (w / 2 - 0.24), -2.4), F.facing - side * PI / 2);
      frameArt(Q, 0, 1.78, 0.02, 1.5, 0.95, { lines: o.menu, bg: o.board, fg: "#fff3cf" });
      const P = H.frame(...pt(F, -side * (w / 2 - 0.24), -1.4), F.facing + side * PI / 2);
      frameArt(P, 0, 1.75, 0.02, 0.9, 0.62, { lines: [["KHÁCH ĂN XONG", 1], ["nhớ cầm theo điện thoại", 0.8], ["(đã có 4 người quên)", 0.7]], bg: "#fdf6dc", fg: "#8a2a22" });
      for (const u of [-1.2, 1.2]) lampHang(F, u, -1.9, 2.1, gloss(o.color));
      fan(F, 0, -2.6), bell(F, cu + w * 0.24, 0.91, -D + 1.82);
      thing(F, o.label, cu, 0.86, -D + 1.8, w * 0.58, 0.6, 0.6, o.buy);
    },
    // Trà sữa: quầy cong hồng, bình topping, ghế nệm, tường mèo
    trasua(F, w, D) {
      const pink = gloss("#eab4cc"), b = -D + 0.24;
      counter(F, 0.5, -D + 1.75, w * 0.62, 0.62, pink, M.trang);
      for (let i = 0; i < 12; i++) F.tube(M.trang, 0.5 - w * 0.3 + i * (w * 0.6) / 11, 0.06, -D + 2.07, 0.028, 0.028, 0.8, { sides: 8 });
      [["#3a2418", 0], ["#7a4a2a", 1], ["#e58fb0", 2], ["#8fc46a", 3], ["#f0b93a", 4]].forEach(([q, i]) => (F.tube(M.kinh, -0.75 + i * 0.27, 0.97, -D + 1.68, 0.1, 0.1, 0.26, { sides: 18 }), F.tube(gloss(q), -0.75 + i * 0.27, 0.975, -D + 1.68, 0.092, 0.092, 0.16, { sides: 18 }), F.tube(M.inox, -0.75 + i * 0.27, 1.23, -D + 1.68, 0.105, 0.105, 0.03, { sides: 18 })));
      F.box(M.inox, 1.0, 0.97, -D + 1.62, 0.4, 0.46, 0.34), F.box(SCREEN("#ffd7e6"), 1.0, 1.24, -D + 1.8, 0.28, 0.12, 0.01); // máy dập nắp
      for (let i = 0; i < 3; i++) cup(F, 1.42 + i * 0.12, 0.97, -D + 1.84, gloss(["#c99a6a", "#e8b7c6", "#a8c48a"][i]), 1.3);
      F.sign([["TRÀ SỮA MÈO LƯỜI", 1.3], ["Truyền thống 25K    Dâu 28K    Matcha 30K", 0.8], ["Mèo ngủ rồi, tự lấy ống hút nha", 0.7]], 0, 2.2, b + 0.02, 3.6, 0.8, { bg: "#7a3b63", fg: "#ffe3ef", lit: true });
      F.box(M.goSang, 0, 1.5, b + 0.14, w - 1.2, 0.03, 0.26); for (let i = 0; i < 14; i++) F.tube([M.trang, pink, gloss("#59b7a5")][i % 3], -w / 2 + 0.9 + i * ((w - 1.8) / 13), 1.53, b + 0.14, 0.05, 0.037, 0.13, { sides: 14 });
      // Ghế băng nệm dọc vách trái, bàn tròn nhỏ
      const u = -w / 2 + 0.52;
      F.box(M.goSang, u, 0, -2, 0.5, 0.34, 2.6), F.box(cloth("#e58fb0"), u, 0.34, -2, 0.5, 0.12, 2.6), F.box(cloth("#f3c6d8"), u - 0.22, 0.46, -2, 0.1, 0.5, 2.6), F.wall(u, 0, -2, 0.5, 0.48, 2.6);
      for (const d of [-1.2, -2.8]) F.tube(M.trang, u + 0.72, 0.68, d, 0.32, 0.32, 0.035, { sides: 28 }), F.tube(M.dong, u + 0.72, 0, d, 0.03, 0.16, 0.68), F.wall(u + 0.72, 0, d, 0.5, 0.72, 0.5), cup(F, u + 0.72, 0.715, d, gloss(d > -2 ? "#c99a6a" : "#e8b7c6"), 1.4), F.box(cloth(d > -2 ? "#f0d9a8" : "#a9d6c4"), u - 0.05, 0.48, d - 0.3, 0.14, 0.3, 0.3, { rz: 0.3 });
      const L = H.frame(...pt(F, -w / 2 + 0.24, -2), F.facing + PI / 2);
      frameArt(L, 0, 1.75, 0.02, 1.7, 1, { bg: "#ffe3ef" }, (g, W, h) => { // con mèo nằm dài
        g.fillStyle = "#e0954a", g.beginPath(), g.ellipse(W * 0.46, h * 0.62, W * 0.32, h * 0.18, 0, 0, 7), g.fill(), g.beginPath(), g.arc(W * 0.78, h * 0.5, h * 0.19, 0, 7), g.fill();
        for (const s of [-1, 1]) g.beginPath(), g.moveTo(W * 0.78 + s * h * 0.17, h * 0.42), g.lineTo(W * 0.78 + s * h * 0.14, h * 0.24), g.lineTo(W * 0.78 + s * h * 0.03, h * 0.35), g.fill();
        (g.strokeStyle = "#5a3322"), (g.lineWidth = h * 0.014), (g.lineCap = "round"); for (const s of [-1, 1]) g.beginPath(), g.arc(W * 0.78 + s * h * 0.075, h * 0.49, h * 0.035, 0.2, PI - 0.2), g.stroke(); g.beginPath(), g.arc(W * 0.78, h * 0.55, h * 0.025, 0, PI), g.stroke();
        (g.strokeStyle = "#e0954a"), (g.lineWidth = h * 0.07), g.beginPath(), g.moveTo(W * 0.16, h * 0.62), g.quadraticCurveTo(W * 0.04, h * 0.5, W * 0.1, h * 0.32), g.stroke();
        H.put(g, "z z z", W * 0.62, h * 0.2, W * 0.3, h * 0.13, { color: "#c06a9b" }), H.put(g, "Hôm nay cũng cố gắng nằm", W / 2, h * 0.9, W * 0.86, h * 0.1, { color: "#7a3b63" });
      });
      for (const q of [-0.9, 0.3, 1.5]) lampHang(F, q, -D + 2.1, 2.05, pink);
      F.plant(w / 2 - 0.5, -0.7, 1.1, "la"), fan(F, 0.3, -1.9);
      thing(F, "Gọi trà sữa 25K", 0.5, 0.9, -D + 1.8, w * 0.62, 0.6, 0.66, "trasua");
    },
    // Tiệm bánh: hai tủ kính, kệ bánh mì, lò nướng
    banh(F, w, D) {
      const b = -D + 0.24, cream = gloss("#fff1e0");
      showcase(F, -0.7, -D + 2, 2.1, 0.62, cream), showcase(F, 1.4, -D + 2, 1.7, 0.62, cream);
      for (let i = 0; i < 9; i++) for (const y of [0.43, 0.8]) {
        const u = -1.6 + i * 0.42, d = -D + 2, q = (i + (y > 0.5 ? 2 : 0)) % 4;
        if (Math.abs(u - 0.45) < 0.2) continue;
        F.tube(M.trang, u, y, d, 0.15, 0.13, 0.012, { sides: 22 });
        if (q === 0) F.tube(gloss("#f7dfe6"), u, y + 0.012, d, 0.115, 0.115, 0.11, { sides: 24 }), F.tube(gloss("#e58fb0"), u, y + 0.12, d, 0.12, 0.117, 0.02, { sides: 24 }), F.ball(gloss("#c2242c"), u, y + 0.16, d, 0.026);
        else if (q === 1) for (const s of [-1, 1]) F.tube(c("#c98a4a"), u + s * 0.06, y + 0.012, d + s * 0.04, 0.045, 0.032, 0.05, { sides: 12 }), F.ball(gloss(s > 0 ? "#fff3e0" : "#8a5a3a"), u + s * 0.06, y + 0.08, d + s * 0.04, 0.045);
        else if (q === 2) F.box(gloss("#5a3322"), u, y + 0.012, d, 0.2, 0.09, 0.12), F.box(gloss("#fff3e0"), u, y + 0.05, d, 0.205, 0.018, 0.125);
        else for (let j = 0; j < 4; j++) F.ball(c("#e0a860"), u - 0.05 + (j % 2) * 0.1, y + 0.05, d - 0.05 + Math.floor(j / 2) * 0.1, 0.05, 0.85);
      }
      for (let r = 0; r < 4; r++) { F.box(M.go, -0.6, 0.9 + r * 0.42, b + 0.2, w - 2.4, 0.03, 0.36); for (let i = 0; i < 11; i++) F.add(M.banhMi, new THREE.CapsuleGeometry(0.055, r % 2 ? 0.1 : 0.2, 4, 10), -w / 2 + 0.9 + i * ((w - 3) / 10), 0.98 + r * 0.42, b + 0.2, r % 2 ? 0 : PI / 2 - 0.2, 0, r % 2 ? PI / 2 : 0); }
      F.box(M.inox, w / 2 - 0.8, 0, b + 0.4, 1, 1.9, 0.75), F.box(M.than, w / 2 - 0.8, 0.95, b + 0.79, 0.76, 0.56, 0.02), F.box(gloss("#e8792b"), w / 2 - 0.8, 1.0, b + 0.802, 0.62, 0.4, 0.006), F.rod(M.inox, [w / 2 - 1.15, 1.58, b + 0.84], [w / 2 - 0.45, 1.58, b + 0.84], 0.018), F.wall(w / 2 - 0.8, 0, b + 0.4, 1, 1.9, 0.75);
      F.sign([["Ra lò lúc 5 giờ", 1.2], ["Trễ là hết phần giòn", 0.8]], -0.6, 2.62, b + 0.02, 2.6, 0.36, { bg: "#a3492f", fg: "#fff1e0", lit: false });
      for (const [u, s] of [[-w / 2 + 1, -1.3], [w / 2 - 1, -1.3]]) { F.tube(M.goSang, u, 0.7, s, 0.38, 0.38, 0.035, { sides: 30 }), F.tube(M.than, u, 0, s, 0.03, 0.2, 0.7), F.wall(u, 0, s, 0.6, 0.74, 0.6), F.tube(gloss("#8d5bb0"), u, 0.735, s, 0.035, 0.045, 0.14, { sides: 14 }), F.ball(cloth("#f0b93a"), u, 0.92, s, 0.05), chair(F, u, s + 0.62, 1, gloss("#e58fb0")), chair(F, u, s - 0.62, -1, gloss("#59b7a5")); }
      for (const q of [-1.6, 0, 1.6]) lampHang(F, q, -D + 2.2, 2.05, gloss("#a3492f"));
      F.plant(w / 2 - 0.5, -2.7, 1.1, "dai");
      thing(F, "Mua bánh su kem 15K", 0.2, 0.5, -D + 2.1, 3.8, 0.8, 0.5, "banhsu");
    },
    // Tiệm photo: hai máy in to, kệ giấy, sách đóng cuốn
    photo(F, w, D) {
      const b = -D + 0.24;
      for (const [u, q] of [[-w / 2 + 0.95, 0], [-w / 2 + 0.95, 1]]) {
        const d = -1.5 - q * 1.5;
        F.box(gloss("#e9ebea"), u, 0, d, 0.9, 0.86, 0.68), F.box(gloss("#4a5a63"), u, 0.86, d, 0.92, 0.08, 0.7), F.box(gloss("#e9ebea"), u, 0.94, d, 0.88, 0.1, 0.64, { rz: q ? 0.05 : 0 }), F.box(SCREEN("#a9e0f5"), u + 0.3, 1.06, d + 0.24, 0.22, 0.02, 0.14, { rx: 0.4 });
        for (const y of [0.12, 0.34, 0.56]) F.box(gloss("#c9cfd2"), u, y, d + 0.345, 0.76, 0.16, 0.012), F.box(M.than, u, y + 0.1, d + 0.355, 0.2, 0.02, 0.012);
        F.box(M.trang, u + 0.6, 0.62, d, 0.34, 0.02, 0.42, { rz: 0.16 }), F.box(M.giay, u + 0.6, 0.64, d, 0.28, 0.03, 0.36, { rz: 0.16 }), F.wall(u + 0.1, 0, d, 1.1, 1, 0.7);
      }
      counter(F, w * 0.17, -D + 1.7, w * 0.52, 0.6, gloss("#f7f3e6"));
      F.box(M.than, w * 0.1, 0.97, -D + 1.62, 0.3, 0.02, 0.2), F.rod(M.than, [w * 0.1, 0.97, -D + 1.56], [w * 0.1, 1.12, -D + 1.54], 0.018), F.box(M.than, w * 0.1, 1.08, -D + 1.54, 0.56, 0.34, 0.03), F.box(SCREEN("#cfe6ff"), w * 0.1, 1.1, -D + 1.522, 0.5, 0.29, 0.004), F.box(M.than, w * 0.1, 0.972, -D + 1.82, 0.4, 0.014, 0.13);
      for (let i = 0; i < 5; i++) F.box([M.giay, M.trang][i % 2], w * 0.3, 0.97 + i * 0.05, -D + 1.7, 0.24, 0.05, 0.32, { ry: R(0.1, -0.1) });
      for (let r = 0; r < 5; r++) { F.box(M.sat, 0, 0.3 + r * 0.45, b + 0.2, w - 0.8, 0.025, 0.36); for (let i = 0; i < 9; i++) F.box(gloss(["#f3f1ea", "#dcebf7", "#fdeeb0", "#f6dbe7", "#d8f0e4"][(i * 2 + r) % 5]), -w / 2 + 0.8 + i * ((w - 1.6) / 8), 0.33 + r * 0.45, b + 0.2, (w - 1.6) / 8 - 0.06, R(0.34, 0.14), 0.3); }
      for (const s of [-1, 1]) F.box(M.sat, s * (w / 2 - 0.4), 0, b + 0.2, 0.04, 2.3, 0.36);
      F.wall(0, 0, b + 0.18, w - 0.8, 2.2, 0.36);
      const Q = H.frame(...pt(F, w / 2 - 0.24, -1.7), F.facing - PI / 2);
      frameArt(Q, 0, 1.7, 0.02, 1.5, 1, { lines: [["BẢNG GIÁ", 1.3], ["Đen trắng 300đ/tờ", 1], ["In màu 2K/tờ", 1], ["In luận văn lúc 2 giờ sáng: cố lên", 0.8]], bg: "#1f4f96", fg: "#ffffff" });
      for (let i = 0; i < 2; i++) chair(F, w / 2 - 0.6, -1.2 - i * 0.6, 0, gloss("#2f6ac0"));
      fan(F, 0.3, -2.4);
      thing(F, "Photo tập bài giảng 9K", -w / 2 + 1.1, 0.5, -2.2, 1.3, 0.7, 2.3, "photo");
    },
    // Nhà sách cũ: kệ kín ba vách, bàn chồng sách, thang gỗ, ghế bành
    sach(F, w, D) {
      const row = (Q, long, rows) => {
        Q.box(M.goToi, 0, 0, 0.02, long, 0.1 + rows * 0.42, 0.03), Q.wall(0, 0, 0.16, long, 2.4, 0.32);
        for (let r = 0; r <= rows; r++) { Q.box(M.goToi, 0, 0.08 + r * 0.42, 0.16, long, 0.035, 0.29); if (r < rows) for (let u = -long / 2 + 0.05; u < long / 2 - 0.08; ) { const t = R(0.075, 0.035); paint() < 0.05 ? (u += 0.12) : (Q.box(H.pick(H.WRAPS), u + t / 2, 0.115 + r * 0.42, 0.16, t - 0.004, R(0.35, 0.24), 0.2, { rz: paint() < 0.07 ? 0.13 : 0 }), (u += t)); } }
        for (let u = -long / 2; u <= long / 2 + 0.01; u += long / Math.max(1, Math.round(long / 1.5))) Q.box(M.goToi, u, 0, 0.16, 0.04, 0.12 + rows * 0.42, 0.31);
      };
      const deep = D - 1.2;
      row(H.frame(...pt(F, 0, -D + 0.24), F.facing), w - 0.6, 6);
      row(H.frame(...pt(F, -w / 2 + 0.24, -D / 2 - 0.1), F.facing + PI / 2), deep - 0.4, 6), row(H.frame(...pt(F, w / 2 - 0.24, -D / 2 - 0.1), F.facing - PI / 2), deep - 0.4, 6);
      table(F, 0, -2.2, 1.6, 0.9, M.go, 0.7, M.goToi);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 2 + (i % 4); j++) F.box(H.pick(H.WRAPS), -0.62 + (i % 4) * 0.41, 0.7 + j * 0.045, -2.42 + Math.floor(i / 4) * 0.44, 0.22, 0.042, 0.3, { ry: R(0.2, -0.2) });
      F.sign([["Cuốn nào cũng 20K", 1.2], ["Cuốn dày thì nặng hơn", 0.8]], 0, 0.36, -1.73, 1.2, 0.34, { bg: "#5a3d2a", fg: "#f7e3b5", lit: false });
      // Thang gỗ dựa kệ, ghế bành với đèn đọc sách
      for (const s of [-0.2, 0.2]) F.rod(M.goSang, [-w / 2 + 1.25 + s, 0, -D + 1.3], [-w / 2 + 1.25 + s, 2.5, -D + 0.6], 0.022);
      for (let i = 1; i < 8; i++) F.rod(M.goSang, [-w / 2 + 1.05, i * 0.31, -D + 1.3 - i * 0.087], [-w / 2 + 1.45, i * 0.31, -D + 1.3 - i * 0.087], 0.016, 6);
      const u = w / 2 - 1.15, d = -D + 1.3, red = cloth("#8a3f35");
      F.box(red, u, 0.12, d, 0.74, 0.32, 0.7), F.box(red, u, 0.4, d - 0.3, 0.74, 0.6, 0.18), [-1, 1].forEach((s) => F.box(red, u + s * 0.35, 0.12, d + 0.02, 0.15, 0.52, 0.72)), F.box(cloth("#d9a441"), u, 0.44, d - 0.14, 0.34, 0.3, 0.1, { rx: -0.2 }), F.wall(u, 0, d, 0.8, 0.95, 0.75);
      for (const q of [-1, 1]) lampHang(F, q, -2.2, 2.05, M.dong);
      thing(F, "Lục chồng sách cũ", 0, 0.6, -2.2, 1.7, 0.6, 1, "sachcu"), thing(F, "Mua một cuốn 20K", 0, 0.5, -D + 0.5, w - 2.6, 1.7, 0.4, "muasach");
    },
    // Quán net: hai dãy máy, ghế chơi game, đèn tím
    net(F, w, D) {
      const purple = SCREEN("#9a7bff"), cyan = SCREEN("#7ff0ff");
      for (const s of [-1, 1]) {
        const Q = H.frame(...pt(F, s * (w / 2 - 0.24), -D / 2 + 0.2), F.facing - s * PI / 2), long = D - 2;
        Q.box(M.than, 0, 0.7, 0.3, long, 0.05, 0.58), Q.wall(0, 0, 0.3, long, 0.76, 0.58), Q.box(s > 0 ? purple : cyan, 0, 2.5, 0.03, long, 0.04, 0.03), Q.box(s > 0 ? purple : cyan, 0, 0.68, 0.59, long, 0.014, 0.01);
        for (let i = 0; i < 4; i++) {
          const u = -long / 2 + (i + 0.5) * (long / 4), on = (i * 3 + (s > 0 ? 1 : 0)) % 4;
          Q.box(M.than, u, 0.94, 0.14, 0.62, 0.37, 0.03), Q.box(SCREEN(["#6fd3ff", "#8ff0a0", "#ffb0d0", "#1c2230"][on]), u, 0.96, 0.158, 0.57, 0.32, 0.004), Q.rod(M.than, [u, 0.75, 0.14], [u, 0.95, 0.13], 0.02);
          if (on < 3) Q.box(SCREEN(["#2f8f55", "#2f5fa8", "#c2353c"][on]), u, 0.96, 0.161, 0.57, 0.1, 0.002), Q.box(SCREEN("#ffffff"), u + 0.05, 1.05, 0.162, 0.05, 0.08, 0.002), Q.box(SCREEN("#ffe08a"), u - 0.2, 1.22, 0.162, 0.12, 0.02, 0.002);
          Q.box(M.than, u - 0.04, 0.75, 0.42, 0.38, 0.018, 0.13), Q.box(on % 2 ? purple : cyan, u - 0.04, 0.768, 0.42, 0.34, 0.002, 0.1), Q.box(M.than, u + 0.24, 0.75, 0.43, 0.05, 0.025, 0.08), Q.box(M.than, u - 0.36, 0.0, 0.25, 0.16, 0.42, 0.4), Q.box(purple, u - 0.36, 0.06, 0.455, 0.1, 0.3, 0.003);
          const seatM = gloss(["#c2353c", "#25272a", "#2f6ac0", "#25272a"][i]);
          Q.box(M.than, u, 0.44, 0.92, 0.48, 0.1, 0.46), Q.box(seatM, u, 0.52, 1.16, 0.46, 0.76, 0.11, { rx: 0.12 }), Q.box(M.trang, u, 0.66, 1.105, 0.07, 0.5, 0.05, { rx: 0.12 }), Q.tube(M.sat, u, 0.08, 0.94, 0.03, 0.03, 0.36), Q.wall(u, 0, 1, 0.46, 1.2, 0.5);
          for (let j = 0; j < 5; j++) { const a = (j * PI * 2) / 5; Q.rod(M.sat, [u, 0.09, 0.94], [u + Math.cos(a) * 0.25, 0.05, 0.94 + Math.sin(a) * 0.25], 0.016, 5); }
        }
      }
      counter(F, 0, -D + 0.95, 1.7, 0.5, M.than, gloss("#2a2d3a")), F.box(purple, 0, 0.5, -D + 1.21, 1.6, 0.03, 0.01);
      for (let i = 0; i < 7; i++) F.box(gloss(["#d8453f", "#f0b93a", "#e0762f"][i % 3]), -0.6 + i * 0.12, 0.97, -D + 0.95, 0.1, 0.13, 0.13);
      F.sign([["NET 417", 1.4], ["Mì gói 15K, thêm trứng 5K", 0.8], ["Chửi thề phạt 2K, bỏ heo đất", 0.7]], 0, 2.1, -D + 0.26, 2.3, 0.8, { bg: "#14161f", fg: "#8ff0ff" });
      thing(F, "Ngồi thử một máy", w / 2 - 0.6, 0.7, -D / 2 + 0.2, 0.8, 0.7, D - 2.2, "choinet"), fan(F, 0, -2.2);
    },
    // Kem cây: tủ kem, bàn thấp, tranh
    kem(F, w, D) {
      const b = -D + 0.24, mint = gloss("#59b7a5");
      F.box(M.trang, -0.5, 0, -D + 2, 2.4, 0.8, 0.8), F.box(mint, -0.5, 0.3, -D + 2.405, 2.4, 0.2, 0.01), F.box(CLEAR, -0.5, 0.8, -D + 2, 2.3, 0.3, 0.74), F.box(M.inox, -0.5, 1.1, -D + 1.8, 2.34, 0.03, 0.4), F.wall(-0.5, 0, -D + 2, 2.4, 1.1, 0.8);
      for (let i = 0; i < 6; i++) { const u = -1.4 + i * 0.36; F.tube(M.inox, u, 0.72, -D + 2.05, 0.15, 0.14, 0.12, { sides: 20 }), F.ball(gloss(["#fff3e0", "#e58fb0", "#7a4a2a", "#a8d08a", "#f0c64a", "#8d6bc0"][i]), u, 0.84, -D + 2.05, 0.135, 0.5); }
      for (const y of [1.3, 1.75, 2.2]) F.box(M.goSang, 0, y, b + 0.15, w - 1.2, 0.03, 0.28), H.rack(F, -w / 2 + 0.8, w / 2 - 0.8, y + 0.03, b + 0.15, 0.24);
      F.box(M.goSang, 1.45, 0, -D + 2, 0.5, 0.86, 0.6), F.wall(1.45, 0, -D + 2, 0.5, 0.9, 0.6); for (let i = 0; i < 8; i++) F.add(c("#d9a45a"), new THREE.ConeGeometry(0.035, 0.14, 12), 1.3 + (i % 4) * 0.1, 0.94, -D + 1.9 + Math.floor(i / 4) * 0.14, PI);
      for (const [u, d] of [[-w / 2 + 0.95, -1.2], [w / 2 - 0.95, -1.2], [w / 2 - 0.95, -2.5]]) { F.tube(mint, u, 0.5, d, 0.34, 0.34, 0.035, { sides: 26 }), F.tube(M.trang, u, 0, d, 0.03, 0.18, 0.5), F.wall(u, 0, d, 0.5, 0.54, 0.5); for (const s of [-1, 1]) seat(F, u, d + s * 0.5, gloss(s > 0 ? "#f0b93a" : "#e58fb0")); }
      const L = H.frame(...pt(F, -w / 2 + 0.24, -1.8), F.facing + PI / 2);
      frameArt(L, 0, 1.75, 0.02, 1.3, 0.9, { bg: "#fff4d8" }, (g, W, h) => { // cây kem mặt cười
        g.fillStyle = "#c98a4a", g.fillRect(W * 0.47, h * 0.62, W * 0.06, h * 0.22), (g.fillStyle = "#e58fb0"), g.beginPath(), g.roundRect(W * 0.36, h * 0.1, W * 0.28, h * 0.56, W * 0.13), g.fill(), (g.fillStyle = "#fff3e0"), g.beginPath(), g.roundRect(W * 0.36, h * 0.1, W * 0.28, h * 0.24, [W * 0.13, W * 0.13, 6, 6]), g.fill(), (g.fillStyle = "#5a3322");
        for (const s of [-1, 1]) g.beginPath(), g.arc(W * (0.5 + s * 0.06), h * 0.42, W * 0.014, 0, 7), g.fill(); (g.strokeStyle = "#5a3322"), (g.lineWidth = W * 0.01), g.beginPath(), g.arc(W * 0.5, h * 0.45, W * 0.035, 0.2, PI - 0.2), g.stroke();
        H.put(g, "Ăn nhanh kẻo chảy", W / 2, h * 0.92, W * 0.8, h * 0.1, { color: "#b8453a" });
      });
      thing(F, "Mua kem chuối 8K", -0.5, 0.8, -D + 2.05, 2.4, 0.5, 0.8, "kemchuoi"), fan(F, 0, -2.2);
    },
    // Tạp hóa: kệ cao, bao gạo, hũ kẹo, dây treo gói lẻ
    taphoa(F, w, D, o) {
      const { u0, u1 } = o, mid = (u0 + u1) / 2, wide = u1 - u0, b = -D + 0.24;
      for (let r = 0; r < 6; r++) F.box(M.go, mid, 0.3 + r * 0.4, b + 0.18, wide - 0.6, 0.03, 0.34), H.rack(F, u0 + 0.34, u1 - 0.34, 0.33 + r * 0.4, b + 0.2, 0.3);
      F.wall(mid, 0, b + 0.16, wide - 0.5, 2.4, 0.34);
      const Q = H.frame(...pt(F, u1 - 0.24, -D / 2 - 0.4), F.facing - PI / 2);
      for (let r = 0; r < 5; r++) Q.box(M.go, 0, 0.3 + r * 0.44, 0.15, D - 2.6, 0.03, 0.28), H.rack(Q, -(D - 2.7) / 2, (D - 2.7) / 2, 0.33 + r * 0.44, 0.16, 0.3);
      Q.wall(0, 0, 0.15, D - 2.6, 2.2, 0.3);
      counter(F, u0 + 0.75, -2.5, 0.62, 1.7, M.goToi);
      [["#d8453f", -1.9], ["#f0b93a", -2.12], ["#48a35b", -2.34], ["#e58fb0", -2.56]].forEach(([q, d]) => (F.tube(M.kinh, u0 + 0.75, 0.97, d, 0.09, 0.09, 0.2, { sides: 18 }), F.tube(M.do, u0 + 0.75, 1.17, d, 0.095, 0.095, 0.03, { sides: 18 }), [0, 1, 2, 3, 4, 5].forEach((i) => F.ball(gloss(q), u0 + 0.71 + (i % 2) * 0.08, 1.0 + Math.floor(i / 2) * 0.05, d + (i % 3) * 0.03 - 0.03, 0.03))));
      F.box(M.inox, u0 + 0.75, 0.97, -3.05, 0.36, 0.09, 0.3), F.box(M.inox, u0 + 0.75, 1.07, -3.05, 0.3, 0.015, 0.26); // cân
      for (const [i, q] of ["#e9dcc0", "#d9c69a", "#f0e6cf"].entries()) F.box(cloth(q), mid + 0.3 + i * 0.52, 0, b + 0.75, 0.44, 0.5, 0.4), F.sign([[["GẠO THƠM", "GẠO DẺO", "NẾP"][i], 1]], mid + 0.3 + i * 0.52, 0.27, b + 0.957, 0.36, 0.16, { bg: "#c93a40", fg: "#ffffff", lit: false, frame: false }), F.wall(mid + 0.3 + i * 0.52, 0, b + 0.75, 0.44, 0.5, 0.4);
      for (let s = 0; s < 4; s++) { const u = u0 + 0.6 + s * 0.24; F.rod(M.trang, [u, G - 0.1, -1.3], [u, 1.75, -1.3], 0.005, 4); for (let i = 0; i < 7; i++) F.box(gloss(["#d8453f", "#2f78c4", "#f0b93a", "#48a35b"][s]), u, 1.75 + i * 0.13, -1.3, 0.09, 0.11, 0.02, { ry: 0.4 * ((i % 3) - 1) }); }
      F.sign([["CÓ BÁN THIẾU", 1.3], ["cho người nào trả rồi", 0.8]], mid, 2.66, b + 0.05, 1.7, 0.36, { bg: "#fdf6dc", fg: "#b8323a", lit: false });
      thing(F, "Mua kẹo dừa 5K", u0 + 0.75, 0.9, -2.5, 0.7, 0.5, 1.7, "keodua");
    },
    // Hai tiệm mỏng đầu hẻm: đứng ở bậc cửa là với tới hàng
    vangma(F, w, D) {
      const b = -D + 0.24;
      for (let r = 0; r < 5; r++) { F.box(M.goToi, 0, 0.5 + r * 0.42, b + 0.14, w - 0.6, 0.03, 0.26); for (let i = 0; i < 15; i++) { const u = -w / 2 + 0.5 + i * ((w - 1) / 14), q = (i + r * 2) % 4; q === 0 ? F.tube(gloss("#c2353c"), u, 0.53 + r * 0.42, b + 0.14, 0.05, 0.05, 0.24, { sides: 14 }) : q === 1 ? [0, 1, 2, 3, 4].forEach((j) => F.rod(c("#b5542f"), [u - 0.05 + j * 0.024, 0.53 + r * 0.42, b + 0.14], [u - 0.06 + j * 0.03, 0.82 + r * 0.42, b + 0.13], 0.005, 4)) : F.box(gloss(q === 2 ? "#d9a441" : "#a8242c"), u, 0.53 + r * 0.42, b + 0.14, 0.2, R(0.2, 0.1), 0.16); } }
      F.box(M.goToi, 0, 0, b + 0.16, w - 0.6, 0.48, 0.32), F.wall(0, 0, b + 0.16, w - 0.6, 2.4, 0.3);
      for (const [i, u] of [-2, -1, 0, 1, 2].entries()) F.rod(M.than, [u, G - 0.1, -0.55], [u, 2.6, -0.55], 0.005, 4), F.add(gloss(i % 2 ? "#d9a441" : "#c2353c"), new THREE.SphereGeometry(0.15, 18, 12).scale(1, 0.82, 1), u, 2.48, -0.55), F.tube(M.dong, u, 2.33, -0.55, 0.05, 0.05, 0.03), F.rod(cloth("#f0b93a"), [u, 2.33, -0.55], [u, 2.14, -0.55], 0.014, 5);
      thing(F, "Mua đèn lồng giấy 15K", 0, 0.6, b + 0.2, w - 0.8, 1.7, 0.4, "denlong");
    },
    diennuoc(F, w, D) {
      const b = -D + 0.24;
      F.box(M.goSang, 0, 1.1, b + 0.03, w - 0.6, 1.55, 0.03);
      for (let i = 0; i < 9; i++) { const u = -w / 2 + 0.6 + i * 0.3; F.add(dye("gloss", ["#2f6ac0", "#25272a", "#eab63a"][i % 3]), new THREE.TorusGeometry(0.11, 0.028, 8, 22), u, 2.4, b + 0.09), F.box([M.do, M.sat, M.vangTuoi][i % 3], u, 1.72, b + 0.07, 0.04, 0.34, 0.03), F.box(M.trang, u, 1.2, b + 0.08, 0.13, 0.18, 0.05); }
      for (let i = 0; i < 5; i++) { const u = 0.75 + (i % 3) * 0.62, y = i < 3 ? 2.25 : 1.6; F.tube(M.trang, u, y - 0.03, b + 0.1, 0.13, 0.13, 0.05, { rx: PI / 2, sides: 24 }), F.add(gloss("#8fc7dd"), new THREE.TorusGeometry(0.15, 0.012, 6, 24), u, y, b + 0.14); for (let j = 0; j < 3; j++) { const a = (j * PI * 2) / 3; F.box(gloss("#5aa7c4"), u + Math.cos(a) * 0.07, y - 0.03 + Math.sin(a) * 0.07, b + 0.14, 0.11, 0.05, 0.01, { rz: a }); } }
      for (let i = 0; i < 9; i++) F.rod(gloss(["#5b7fa8", "#e8e4d8", "#d9713a"][i % 3]), [-w / 2 + 0.4 + i * 0.07, 0, -0.45 - (i % 3) * 0.06], [-w / 2 + 0.36 + i * 0.07, 2.2, b + 0.2], 0.026, 9);
      F.box(M.goToi, 0.5, 0, b + 0.2, w - 2, 0.9, 0.36), F.wall(0, 0, b + 0.2, w - 0.6, 2.4, 0.36);
      for (let i = 0; i < 10; i++) F.box(dye("matte", ["#c89b62", "#eab63a", "#dcebf7"][i % 3]), -0.7 + i * 0.28, 0.9, b + 0.2, 0.2, R(0.2, 0.12), 0.2);
      for (const u of [-1, 0.4, 1.8]) F.rod(M.than, [u, G - 0.1, -0.5], [u, 2.72, -0.5], 0.006, 4), F.ball(M.den1, u, 2.66, -0.5, 0.06);
      thing(F, "Mua bóng đèn 25K", 0.4, 0.9, b + 0.2, w - 2, 0.9, 0.5, "bongden");
    },
    // Quán chè của ngoại bán kênh, dùng cho căn nào chưa có đồ riêng
  };
  const pt = (F, u, d) => { const [x, , z] = F.P(u, 0, d); return [x, z]; };
  const steam = []; // chỗ có hơi nóng bốc lên

  // look: vỏ phòng (sàn, vách, kiểu cửa). more: dữ liệu riêng cho hàm bày đồ
  const room = (kind, look = {}, more = {}) => (F, w, depth, k, mat, trim) => {
    shell(F, w, depth, mat, k, { trim: trim ?? M.trang, ...look });
    kit.shade = kind === "net" ? 1 : 1.3, FIT[kind](F, w, depth, { ...look, ...more }), kit.shade = 1;
  };
  return { room, spin, steam };
}
