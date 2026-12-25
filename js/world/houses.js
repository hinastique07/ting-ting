// Bộ xếp hình nhà phố: mỗi căn ghép từ một kiểu tầng trệt, một kiểu cửa sổ, một kiểu mái, một kiểu mái hiên và một kiểu bảng hiệu.
// Đổi vài món là ra căn khác hẳn. street.js, town.js và alley.js đều lấy đồ ở đây.

function makeHouses(kit, sign, { plant, glow }) {
  const { M, WINDOWS, dye, R, paint, texture } = Scenery;
  const PI = Math.PI;
  const pane = (i) => ({ base: WINDOWS[((Math.round(i) % 4) + 4) % 4], color: "#ffffff", size: 0 });
  // Mặt kính của tiệm: nhìn vô thấy kệ hàng, đèn vàng, bóng người. Mỗi tấm một màu, tối tự sáng lên như cửa sổ nhà
  const SHOPS = [["#e9d7b0", "#8a5a34"], ["#d9ecef", "#4f7f8c"], ["#f2d9e2", "#a0647a"], ["#dfe8c8", "#5f7f4a"]].map(([wall, wood], n) => {
    const draw = (c) => {
      const g = c.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, wall), g.addColorStop(1, wood);
      (c.fillStyle = g), c.fillRect(0, 0, 256, 512);
      for (let r = 0; r < 4; r++) {
        const y = 150 + r * 92;
        (c.fillStyle = wood), c.fillRect(0, y, 256, 9);
        for (let x = 8 + ((r * 13 + n * 7) % 20); x < 244; ) { const w = 14 + ((x * 7 + r * 31 + n * 11) % 22), h = 26 + ((x * 5 + r * 17) % 40); (c.fillStyle = ["#d8453f", "#f0b93a", "#2f78c4", "#48a35b", "#f3f1ea", "#8d5bb0", "#e0762f"][(x + r * 3 + n) % 7]), c.fillRect(x, y - h, w, h), (x += w + 4 + (x % 9)); }
      }
      for (const x of [70, 186]) { const lamp = c.createRadialGradient(x, 46, 2, x, 46, 60); lamp.addColorStop(0, "#fffbe8"), lamp.addColorStop(1, "rgb(255 240 190 / 0)"), (c.fillStyle = lamp), c.fillRect(x - 60, 0, 120, 110); }
      c.fillStyle = "rgb(255 255 255 / 0.2)"; // vệt trời phản chiếu chéo trên kính
      for (const [x, w] of [[40, 46], [110, 18]]) c.beginPath(), c.moveTo(x + 150, 0), c.lineTo(x + 150 + w, 0), c.lineTo(x + w - 60, 512), c.lineTo(x - 60, 512), c.fill();
    };
    const map = Scenery.texture(256, 512, draw);
    const m = new THREE.MeshStandardMaterial({ map, roughness: 0.12, envMapIntensity: 0.4, emissive: "#ffe2b0", emissiveMap: map, emissiveIntensity: 0, vertexColors: true });
    glow.push(m);
    return m;
  });
  const shopPane = (i) => ({ base: SHOPS[((Math.round(i) % 4) + 4) % 4], color: "#ffffff", size: 0 });
  const WOODS = ["#8a6048", "#6f8f7e", "#a5704a", "#5f7f94"].map((c) => dye("wood", c, 0.9)); // màu cửa gỗ
  const dark = (m, k) => ({ ...m, color: "#" + new THREE.Color(m.color).multiplyScalar(k).getHexString() });

  // Khung tọa độ của một mặt tiền: u là qua phải, y là lên cao, d là nhô ra ngoài đường. Nhờ vậy vẽ một lần, xoay hướng nào cũng được.
  function frame(x, z, facing) {
    const base = new THREE.Matrix4().makeRotationY(facing).setPosition(x, 0, z);
    const nx = Math.round(Math.sin(facing)), nz = Math.round(Math.cos(facing));
    const P = (u, y, d) => [x + nz * u + nx * d, y, z - nx * u + nz * d];
    const add = (m, shape, u, y, d, rx = 0, ry = 0, rz = 0) => kit.add(m, shape, base.clone().multiply(kit.place(u, y, d, rx, ry, rz)));
    const F = {
      P, add, facing,
      wall(u, y, d, w, h, t) {
        const [a, , b] = P(u, y, d);
        kit.wall(a, y, b, nx ? t : w, h, nx ? w : t);
      },
      box(m, u, y, d, w, h, t, { solid = false, rx = 0, ry = 0, rz = 0 } = {}) {
        add(m, m.base.map && !m.size ? new THREE.BoxGeometry(w, h, t) : Scenery.softBox(w, h, t, m.size), u, y + h / 2, d, rx, ry, rz);
        if (solid) F.wall(u, y, d, w, h, t);
      },
      rod: (m, a, b, r, sides) => kit.rod(m, P(...a), P(...b), r, sides),
      ball: (m, u, y, d, r, sy) => kit.ball(m, ...P(u, y, d), r, sy),
      tube: (m, u, y, d, r1, r2, h, more) => kit.tube(m, ...P(u, y, d), r1, r2, h, more),
      disc: (m, u, y, d, r, t, sides = 24) => add(m, new THREE.CylinderGeometry(r, r, t, sides), u, y, d, PI / 2),
      plant: (u, d, s, kind, y) => plant(P(u, 0, d)[0], P(u, 0, d)[2], s, kind, y),
      sign: (lines, u, y, d, w, h, look) => sign(lines, ...P(u, y, d), w, h, facing, look),
    };
    return F;
  }

  // ---------- Cửa sổ ----------

  // Mỗi kiểu vẽ một cửa sổ có tâm ở u, bệ cửa ở độ cao y. room: bề ngang được dùng
  const WIN = {
    // Cửa lá sách mở hai bên
    chop(F, u, y, k, room, leaf) {
      const w = Math.min(1.05, room * 0.42);
      F.box(pane(k), u, y, 0.012, w, 1.35, 0.03);
      for (const s of [-1, 1]) F.box(M.trang, u + s * (w / 2 + 0.03), y - 0.04, 0.04, 0.06, 1.43, 0.09), F.box(leaf, u + s * (w / 2 + 0.3), y, 0.08, 0.48, 1.35, 0.035, { ry: s * -0.24 });
      F.box(M.trang, u, y + 1.35, 0.04, w + 0.12, 0.06, 0.09);
      F.box(M.beTong, u, y - 0.1, 0.08, w + 0.24, 0.07, 0.2);
      F.box(M.beTong, u, y + 1.52, 0.24, w + 0.44, 0.07, 0.5);
    },
    // Kính dài khung nhôm, kiểu nhà mới xây
    kinh(F, u, y, k, room) {
      const w = room * 0.86, n = Math.max(2, Math.round(w / 0.8));
      for (let i = 0; i < n; i++) F.box(pane(k + i), u - w / 2 + ((i + 0.5) * w) / n, y - 0.35, 0.02, w / n - 0.05, 1.85, 0.03);
      for (let i = 0; i <= n; i++) F.box(M.than, u - w / 2 + (i * w) / n, y - 0.38, 0.045, 0.05, 1.92, 0.08);
      for (const h of [-0.4, 1.5]) F.box(M.than, u, y + h, 0.045, w + 0.06, 0.05, 0.09);
      F.box(M.trangVoi, u, y + 1.62, 0.3, w + 0.3, 0.09, 0.66);
    },
    // Cửa vòm kiểu nhà cổ
    vom(F, u, y, k, room, leaf) {
      const w = Math.min(1, room * 0.5);
      F.box(pane(k), u, y - 0.3, 0.012, w, 1.4, 0.03);
      F.add(pane(k), new THREE.CircleGeometry(w / 2, 20, 0, PI), u, y + 1.1, 0.03);
      F.add(M.trangVoi, new THREE.TorusGeometry(w / 2 + 0.07, 0.075, 8, 22, PI), u, y + 1.1, 0.03);
      for (const s of [-1, 1]) F.box(M.trangVoi, u + s * (w / 2 + 0.07), y - 0.32, 0.03, 0.15, 1.44, 0.13), F.box(leaf, u + s * (w / 2 + 0.36), y - 0.3, 0.06, 0.4, 1.4, 0.04, { ry: s * -0.15 });
      F.box(M.trangVoi, u, y + 1.1 + w / 2, 0.06, 0.16, 0.24, 0.16);
      F.box(M.trangVoi, u, y - 0.44, 0.1, w + 0.5, 0.12, 0.26);
      F.rod(M.trang, [u, y - 0.3, 0.04], [u, y + 1.1, 0.04], 0.018);
    },
    // Cửa đi ra ban công, lan can sắt
    bancong(F, u, y, k, room, leaf, mat) {
      const w = room * 0.9, y0 = y - 1.02;
      F.box(mat, u, y0 - 0.12, 0.44, w, 0.14, 0.88);
      F.box(M.trangVoi, u, y0 - 0.17, 0.45, w + 0.08, 0.06, 0.94);
      F.box(pane(k), u, y0 + 0.03, 0.012, 1.5, 2.1, 0.03);
      for (const s of [-1, 0, 1]) F.box(M.go, u + s * 0.76, y0, 0.04, 0.07, 2.2, 0.08);
      F.box(M.go, u, y0 + 2.14, 0.04, 1.6, 0.08, 0.09);
      const iron = k % 2 ? M.sat : M.trang;
      for (const [h, r] of [[0.95, 0.024], [0.1, 0.012]]) F.rod(iron, [u - w / 2, y0 + h, 0.84], [u + w / 2, y0 + h, 0.84], r), F.rod(iron, [u - w / 2, y0 + h, 0], [u - w / 2, y0 + h, 0.84], r), F.rod(iron, [u + w / 2, y0 + h, 0], [u + w / 2, y0 + h, 0.84], r);
      const n = Math.round(w / 0.3);
      for (let i = 0; i <= n; i++) {
        const a = u - w / 2 + (i * w) / n;
        F.rod(iron, [a, y0, 0.84], [a, y0 + 0.95, 0.84], 0.009, 5);
        if (i < n && k % 2) F.add(iron, new THREE.TorusGeometry(0.11, 0.008, 5, 16), a + w / n / 2, y0 + 0.52, 0.84);
      }
      F.plant(u - w / 2 + 0.28, 0.5, 0.66, "hoa", y0 + 0.02);
      if (w > 2.4) F.plant(u + w / 2 - 0.3, 0.5, 0.7, k % 2 ? "dai" : "la", y0 + 0.02);
    },
    // Khung sắt chuồng cọp có chậu kiểng treo
    khung(F, u, y, k, room) {
      const w = Math.min(1.3, room * 0.6);
      F.box(pane(k), u, y, 0.012, w, 1.3, 0.03);
      F.box(M.trang, u, y + 0.62, 0.035, w, 0.04, 0.05), F.box(M.trang, u, y, 0.035, 0.05, 1.3, 0.05);
      const X = [u - w / 2 - 0.1, u + w / 2 + 0.1];
      for (const h of [-0.12, 0.5, 1.42]) { F.rod(M.sat, [X[0], y + h, 0.42], [X[1], y + h, 0.42], 0.013, 6); for (const a of X) F.rod(M.sat, [a, y + h, 0], [a, y + h, 0.42], 0.013, 6); }
      for (let a = X[0]; a <= X[1] + 0.01; a += (X[1] - X[0]) / 9) F.rod(M.sat, [a, y - 0.12, 0.42], [a, y + 1.42, 0.42], 0.008, 5);
      F.box(M.tonXanh, u, y + 1.48, 0.3, w + 0.4, 0.025, 0.66, { rx: 0.18 });
      F.box(M.go, u, y - 0.14, 0.24, w + 0.16, 0.025, 0.4);
      F.plant(u - w * 0.28, 0.22, 0.5, "hoa", y - 0.12), F.plant(u + w * 0.28, 0.22, 0.46, "la", y - 0.12);
    },
    // Lam bê tông đứng che nắng, cửa sổ nằm phía sau
    lam(F, u, y, k, room) {
      F.box(pane(k), u, y - 0.3, 0.012, room * 0.8, 1.7, 0.03);
      const n = Math.round(room / 0.34);
      for (let i = 0; i < n; i++) F.box(M.trangVoi, u - room * 0.45 + (i * room * 0.9) / (n - 1), y - 0.08, 0.2, 0.07, 1.78, 0.4);
      for (const h of [-0.14, 1.7]) F.box(M.trangVoi, u, y + h, 0.2, room * 0.94, 0.08, 0.46);
    },
    // Ô nhỏ vuông kèm mảng gạch bông gió
    gach(F, u, y, k, room) {
      const w = room * 0.42, a = u - room * 0.22, b = u + room * 0.22;
      F.box(pane(k), a, y, 0.012, w * 0.9, 1.1, 0.03);
      for (const s of [-1, 1]) F.box(M.goToi, a + s * w * 0.46, y - 0.03, 0.04, 0.06, 1.16, 0.08), F.box(M.goToi, a, y + (s > 0 ? 1.1 : -0.06), 0.04, w, 0.06, 0.08);
      F.box(M.than, b, y - 0.5, 0.004, w, 2, 0.02);
      const n = 4, m = 7, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) F.add(dye("matte", (i + j) % 2 ? "#e9dcc0" : "#d8a27c"), new THREE.TorusGeometry(s * 0.36, s * 0.13, 5, 4), b - w / 2 + (i + 0.5) * s, y - 0.5 + (j + 0.5) * (2 / m), 0.05, 0, 0, j % 2 ? PI / 4 : 0);
      for (const h of [-0.56, 1.5]) F.box(M.trangVoi, b, y + h, 0.05, w + 0.1, 0.07, 0.14);
    },
    // Cửa tròn
    tron(F, u, y, k) {
      F.add(pane(k), new THREE.CircleGeometry(0.56, 28), u, y + 0.62, 0.03);
      F.add(M.trangVoi, new THREE.TorusGeometry(0.6, 0.08, 8, 30), u, y + 0.62, 0.04);
      F.box(M.trang, u, y + 0.08, 0.05, 0.05, 1.1, 0.04), F.box(M.trang, u, y + 0.6, 0.05, 1.1, 0.05, 0.04);
    },
  };

  // ---------- Mái ----------

  const tile = dye("tin", "#b9603f", 0.32), tileOld = dye("tin", "#8a5a48", 0.32);
  const prism = (w, h, long) => new THREE.ExtrudeGeometry(new THREE.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: long, bevelEnabled: false });
  const ROOF = {
    // Bằng, có tường chắn và bồn nước inox
    bang(F, w, depth, top, mat, k) {
      F.box(mat, 0, top, -0.08, w, 0.55, 0.16), F.box(M.trangVoi, 0, top + 0.55, -0.08, w + 0.06, 0.08, 0.26);
      F.add(M.inox, new THREE.CylinderGeometry(0.42, 0.42, 1.3, 20), (k % 2 ? 1 : -1) * w * 0.2, top + 1.1, -depth * 0.5, 0, 0, PI / 2);
      for (const s of [-1, 1]) F.box(M.sat, (k % 2 ? 1 : -1) * w * 0.2 + s * 0.45, top, -depth * 0.5, 0.06, 0.75, 0.8);
    },
    // Mái ngói dốc ra đường
    ngoi(F, w, depth, top, mat) {
      const run = depth / 2 + 0.45, h = 1.5, long = Math.hypot(run, h), a = Math.atan2(h, run);
      F.box(tile, 0, top + h / 2 - 0.05, 0.45 - run / 2, w + 0.3, 0.09, long, { rx: a }), F.box(tile, 0, top + h / 2 - 0.05, -depth - 0.45 + run / 2, w + 0.3, 0.09, long, { rx: -a });
      F.box(tileOld, 0, top + h - 0.03, -depth / 2, w + 0.34, 0.14, 0.24);
      F.add(mat, prism(depth, h - 0.1, w - 0.1), -w / 2 + 0.05, top, -depth / 2, 0, PI / 2);
      F.box(M.goToi, 0, top - 0.12, 0.34, w + 0.24, 0.12, 0.07);
    },
    // Đầu hồi quay ra đường, có cửa gió tròn
    dauhoi(F, w, depth, top, mat, k) {
      const h = Math.min(2.2, w * 0.34), side = Math.hypot(w / 2 + 0.3, h), a = Math.atan2(h, w / 2);
      F.add(mat, prism(w, h, depth), 0, top, -depth);
      for (const s of [-1, 1]) F.box(tile, s * (w / 4 + 0.08), top + h / 2, -depth / 2 + 0.2, side, 0.09, depth + 0.8, { rz: -s * a });
      F.add(pane(k), new THREE.CircleGeometry(0.34, 22), 0, top + h * 0.4, 0.03), F.add(M.trangVoi, new THREE.TorusGeometry(0.37, 0.06, 7, 24), 0, top + h * 0.4, 0.03);
      for (const s of [-1, 1]) F.box(M.trangVoi, s * (w / 4), top + h / 2 - 0.12, 0.05, side - 0.3, 0.13, 0.1, { rz: -s * a });
    },
    // Mặt dựng uốn cong kiểu nhà phố Pháp, ghi năm xây
    phap(F, w, depth, top, mat, k) {
      F.box(mat, 0, top, -0.1, w, 0.7, 0.2), F.box(M.trangVoi, 0, top + 0.7, -0.08, w + 0.1, 0.1, 0.32);
      F.add(mat, new THREE.CylinderGeometry(w * 0.24, w * 0.24, 0.2, 30, 1, false, 0, PI), 0, top + 0.76, -0.1, PI / 2, PI / 2, 0);
      F.add(M.trangVoi, new THREE.TorusGeometry(w * 0.24, 0.07, 8, 30, PI), 0, top + 0.76, 0);
      for (const s of [-1, 1]) F.tube(M.trangVoi, s * (w / 2 - 0.25), top + 0.8, -0.08, 0.16, 0.09, 0.3, { sides: 12 }), F.ball(M.trangVoi, s * (w / 2 - 0.25), top + 1.2, -0.08, 0.15);
      F.sign([[String(1954 + ((k * 7) % 44)), 1]], 0, top + 0.76 + w * 0.09, 0.03, 0.9, 0.36, { bg: "transparent", fg: "#8a5a35", lit: false });
      for (let i = 0; i < 7; i++) F.box(M.trangVoi, -w / 2 + 0.3 + (i * (w - 0.6)) / 6, top - 0.2, 0.08, 0.14, 0.2, 0.14);
    },
    // Sân thượng: giàn cây, dây phơi đồ
    santhuong(F, w, depth, top, mat, k) {
      F.box(mat, 0, top, -0.08, w, 0.3, 0.14);
      for (const h of [0.6, 0.95]) F.rod(M.inox, [-w / 2, top + h, -0.08], [w / 2, top + h, -0.08], 0.025);
      for (let i = 0; i <= 6; i++) F.rod(M.inox, [-w / 2 + (i * w) / 6, top + 0.3, -0.08], [-w / 2 + (i * w) / 6, top + 0.95, -0.08], 0.018);
      for (const s of [-1, 1]) for (const d of [-0.9, -2.6]) F.rod(M.goToi, [s * w * 0.4, top, d], [s * w * 0.4, top + 2.2, d], 0.05);
      for (let i = 0; i < 7; i++) F.box(M.goToi, 0, top + 2.2, -0.7 - i * 0.34, w * 0.94, 0.07, 0.06);
      const [x, , z] = F.P(-w * 0.2, 0, -1.6);
      kit.leaves(M.la, x, top + 2.35, z, 0.9, 0.3, 0.9, 60, 0.42), kit.leaves(M.hoaGiay, x, top + 2.4, z, 0.9, 0.35, 0.9, 40, 0.3);
      for (let i = 0; i < 3; i++) F.plant(-w * 0.3 + i * w * 0.3, -0.5, 0.9, ["hoa", "la", "dai"][(i + k) % 3], top);
      ["#d8453f", "#f3f1ea", "#2f78c4", "#f0b93a"].forEach((c, i) => F.box(dye("cloth", c), w * 0.1 + i * 0.36, top + 1.05, -2.1, 0.3, 0.6, 0.02));
    },
    // Mái tôn chồm ra, cũ cũ
    ton(F, w, depth, top, mat, k) {
      F.box(k % 2 ? M.tonDo : M.tonXanh, 0, top + 0.32, -depth / 2 + 0.3, w + 0.36, 0.05, depth + 1.2, { rx: 0.11 });
      F.add(mat, prism(depth, 0.75, w - 0.06), -w / 2 + 0.03, top - 0.06, -depth / 2, 0, PI / 2);
      for (let i = 0; i < 4; i++) F.tube(M.than, -w * 0.3 + i * w * 0.2, top + 0.42, -1 - (i % 2), 0.3, 0.3, 0.12, { sides: 18 }); // vỏ xe dằn mái cho khỏi bay
    },
    // Khối lửng thụt vào, tường kính, kiểu nhà mới
    tum(F, w, depth, top, mat, k) {
      const s = k % 2 ? 1 : -1;
      F.box(M.trangVoi, 0, top, -0.1, w, 0.34, 0.2);
      F.box(dark(mat, 0.8), s * w * 0.18, top, -depth * 0.55, w * 0.6, 2.4, depth * 0.7);
      F.box(pane(k), s * w * 0.18, top + 0.3, -depth * 0.2 + 0.02, w * 0.46, 1.7, 0.03);
      F.box(M.than, s * w * 0.18, top + 2.4, -depth * 0.5, w * 0.7, 0.12, depth * 0.86);
      F.plant(-s * w * 0.34, -0.6, 1.2, "la", top + 0.02), F.plant(-s * w * 0.2, -0.5, 0.9, "dai", top + 0.02);
    },
  };

  // ---------- Mái hiên ----------

  const AWN = {
    ton(F, w, k) {
      F.box(k % 2 ? M.tonXanh : M.tonDo, 0, 2.62, 0.72, w - 0.4, 0.03, 1.4, { rx: 0.16 });
      for (const s of [-1, 1]) F.rod(M.sat, [s * (w / 2 - 0.35), 2.1, 0.02], [s * (w / 2 - 0.35), 2.5, 1.3], 0.014);
    },
    // Bạt sọc có diềm răng cưa
    bat(F, w, k) {
      const two = [["#d8453f", "#f7f1e3"], ["#2f8f6b", "#f7f1e3"], ["#2f6ac0", "#f7f1e3"], ["#e0a02c", "#f7f1e3"], ["#8d5bb0", "#f4e6ff"]][k % 5].map((c) => dye("cloth", c));
      const n = Math.round((w - 0.4) / 0.34), s = (w - 0.4) / n;
      for (let i = 0; i < n; i++) {
        const u = -w / 2 + 0.2 + (i + 0.5) * s;
        F.box(two[i % 2], u, 2.56, 0.66, s + 0.004, 0.02, 1.36, { rx: 0.34 });
        F.add(two[i % 2], new THREE.CircleGeometry(s / 2, 10, PI, PI), u, 2.35, 1.31), F.box(two[i % 2], u, 2.33, 1.305, s, 0.05, 0.008);
      }
      for (const e of [-1, 1]) F.rod(M.sat, [e * (w / 2 - 0.22), 2.0, 0.02], [e * (w / 2 - 0.22), 2.35, 1.28], 0.014);
    },
    ngoi(F, w) {
      F.box(tile, 0, 2.56, 0.6, w - 0.2, 0.07, 1.3, { rx: 0.42 });
      for (let i = 0; i < 5; i++) F.box(M.goToi, -w / 2 + 0.4 + (i * (w - 0.8)) / 4, 2.2, 0.4, 0.07, 0.07, 0.86, { rx: -0.6 });
    },
    be(F, w) {
      F.box(M.trangVoi, 0, 2.62, 0.6, w - 0.1, 0.16, 1.24);
      for (let i = 0; i < 3; i++) F.tube(M.den1, (i - 1) * w * 0.28, 2.6, 0.8, 0.09, 0.09, 0.03);
    },
    kinh(F, w) {
      F.box(M.kinh, 0, 2.66, 0.66, w - 0.5, 0.03, 1.3, { rx: 0.06 });
      for (let i = 0; i < 4; i++) { const u = -w / 2 + 0.4 + (i * (w - 0.8)) / 3; F.rod(M.inox, [u, 3.2, 0.02], [u, 2.68, 1.2], 0.012), F.box(M.inox, u, 2.62, 0.62, 0.04, 0.05, 1.2); }
    },
    khong() {},
  };

  // ---------- Bảng hiệu ----------

  const fit = (c, text, wide, size, font, weight) => { do c.font = `${weight} ${size}px ${font}`; while (c.measureText(text).width > wide && (size *= 0.95) > 6); return size; };
  const SANS = '"Segoe UI", system-ui, sans-serif', SERIF = 'Georgia, "Times New Roman", serif', EMOJI = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
  const put = (c, text, x, y, wide, size, { font = SANS, weight = 900, color, align = "center", edge } = {}) => {
    size = fit(c, text, wide, size, font, weight);
    c.textAlign = align, c.textBaseline = "middle";
    if (edge) c.strokeStyle = edge, c.lineWidth = size * 0.16, c.lineJoin = "round", c.strokeText(text, x, y);
    c.fillStyle = color, c.fillText(text, x, y);
  };
  const icon = (c, e, x, y, size) => { c.font = `${size}px ${EMOJI}`; c.textAlign = "center", c.textBaseline = "middle", (c.fillStyle = "#000000"), c.fillText(e, x, y + size * 0.05); };
  // Sáu cách trình bày. o: name, sub (bán gì), tel, icon, bg, fg, hot (màu nhấn), list (ba món)
  const LAYOUT = {
    tron(c, w, h, o) {
      c.fillStyle = "#ffffff", c.beginPath(), c.arc(h * 0.52, h * 0.5, h * 0.37, 0, 7), c.fill();
      c.strokeStyle = o.hot, c.lineWidth = h * 0.045, c.stroke();
      icon(c, o.icon, h * 0.52, h * 0.5, h * 0.44);
      const x = h * 1.02, wide = w - x - h * 0.18;
      put(c, o.name, x, h * 0.37, wide, h * 0.46, { color: o.fg, align: "left" });
      c.fillStyle = o.hot, c.beginPath(), c.roundRect(x, h * 0.64, wide, h * 0.22, h * 0.11), c.fill();
      put(c, [o.sub, o.tel].filter(Boolean).join("   "), x + wide / 2, h * 0.755, wide * 0.92, h * 0.16, { color: "#ffffff", weight: 700 });
    },
    dai(c, w, h, o) {
      c.fillStyle = o.hot, c.fillRect(0, h * 0.7, w, h * 0.3);
      for (const x of [h * 0.42, w - h * 0.42]) icon(c, o.icon, x, h * 0.36, h * 0.44);
      put(c, o.name, w / 2, h * 0.37, w - h * 1.6, h * 0.5, { color: o.fg, edge: "rgb(0 0 0 / 0.28)" });
      put(c, [o.sub, o.tel].filter(Boolean).join("   "), w / 2, h * 0.855, w * 0.92, h * 0.19, { color: "#ffffff", weight: 700 });
    },
    bangke(c, w, h, o) {
      const x = w * 0.62;
      c.fillStyle = "#fffaf0", c.beginPath(), c.moveTo(x + h * 0.16, 0), c.lineTo(w, 0), c.lineTo(w, h), c.lineTo(x - h * 0.1, h), c.fill();
      icon(c, o.icon, h * 0.42, h * 0.48, h * 0.5);
      put(c, o.name, h * 0.8, h * 0.4, x - h * 0.9, h * 0.44, { color: o.fg, align: "left" });
      put(c, o.tel ?? o.sub ?? "", h * 0.8, h * 0.77, x - h * 0.95, h * 0.17, { color: o.fg, align: "left", weight: 600 });
      (o.list ?? [o.sub]).forEach((t, i, all) => put(c, t, x + h * 0.26, (h * (i + 0.72)) / (all.length + 0.45), w - x - h * 0.4, h * 0.21, { color: i % 2 ? o.hot : "#2b2d30", align: "left", weight: 800 }));
    },
    co(c, w, h, o) {
      c.strokeStyle = o.hot, c.lineWidth = h * 0.03, c.strokeRect(h * 0.07, h * 0.07, w - h * 0.14, h * 0.86), c.strokeRect(h * 0.12, h * 0.12, w - h * 0.24, h * 0.76);
      put(c, o.name, w / 2, h * 0.42, w * 0.8, h * 0.44, { color: o.fg, font: SERIF, weight: 700 });
      put(c, o.sub ?? "", w / 2, h * 0.75, w * 0.7, h * 0.17, { color: o.hot, font: SERIF, weight: 400 });
      for (const x of [h * 0.36, w - h * 0.36]) icon(c, o.icon, x, h * 0.72, h * 0.24);
    },
    den(c, w, h, o) {
      c.shadowColor = o.hot, c.shadowBlur = h * 0.16;
      c.strokeStyle = o.hot, c.lineWidth = h * 0.035, c.beginPath(), c.roundRect(h * 0.1, h * 0.1, w - h * 0.2, h * 0.8, h * 0.2), c.stroke();
      put(c, o.name, w / 2 + h * 0.2, h * 0.42, w - h * 1.3, h * 0.46, { color: o.fg });
      put(c, o.sub ?? "", w / 2 + h * 0.2, h * 0.76, w - h * 1.4, h * 0.17, { color: o.hot, weight: 700 });
      c.shadowBlur = 0, icon(c, o.icon, h * 0.5, h * 0.5, h * 0.42);
    },
    soc(c, w, h, o) {
      [o.hot, "#ffffff", o.hot].forEach((color, i) => ((c.fillStyle = color), c.fillRect(0, h * (0.74 + i * 0.075), w, h * 0.076)));
      icon(c, o.icon, h * 0.42, h * 0.37, h * 0.44);
      put(c, o.name, h * 0.78, h * 0.31, w - h * 0.95, h * 0.42, { color: o.fg, align: "left" });
      put(c, [o.sub, o.tel].filter(Boolean).join("   "), h * 0.78, h * 0.61, w - h * 0.95, h * 0.17, { color: o.fg, align: "left", weight: 600 });
    },
  };
  // Bảng ngang trên mái hiên. kind: hop (hộp đèn), bong (viền bóng đèn), go (tấm gỗ treo xích), bat (tấm bạt căng dây)
  function board(F, u, y, d, w, h, o, kind = "hop") {
    F.sign([], u, y, d, w, h, { bg: o.bg, lit: kind !== "go" && kind !== "bat", frame: false, art: (c, cw, ch) => LAYOUT[o.look ?? "tron"](c, cw, ch, o) });
    if (kind === "bat") {
      for (const s of [-1, 1]) for (const e of [-1, 1]) F.rod(M.trang, [u + s * w / 2, y + e * h / 2, d], [u + s * (w / 2 + 0.14), y + e * (h / 2 + 0.1), 0.02], 0.006, 4);
      return;
    }
    F.box(kind === "go" ? M.goToi : M.sat, u, y - h / 2 - 0.04, d - 0.075, w + 0.1, h + 0.08, 0.13);
    if (kind === "go") for (const s of [-1, 1]) F.rod(M.than, [u + s * w * 0.38, y + h / 2, d - 0.06], [u + s * w * 0.38, y + h / 2 + 0.5, 0.02], 0.012, 5);
    if (kind === "bong") {
      const n = Math.round(w / 0.3);
      for (let i = 0; i <= n; i++) for (const e of [-1, 1]) F.ball(M.den1, u - w / 2 + (i * w) / n, y + e * (h / 2 + 0.03), d + 0.02, 0.035);
    }
    if (kind === "hop") for (const s of [-1, 1]) F.rod(M.sat, [u + s * w * 0.36, y + h / 2 + 0.42, 0.02], [u + s * w * 0.36, y + h / 2, d - 0.08], 0.014, 5);
  }
  // Bảng dọc chìa ra đường, đi dọc phố nhìn thấy từ xa. Chữ xếp từ trên xuống
  function blade(F, u, y, h, o) {
    const w = 0.62, [x, , z] = F.P(u, 0, 0.62);
    for (const s of [-1, 1]) sign([], x + Math.sin(F.facing + (s * PI) / 2) * 0.06, y, z + Math.cos(F.facing + (s * PI) / 2) * 0.06, w, h, F.facing + (s * PI) / 2, {
      bg: o.bg, frame: false, art(c, cw, ch) {
        icon(c, o.icon, cw / 2, cw * 0.46, cw * 0.56);
        const words = o.name.split(" "), room = ch - cw * 1.0;
        words.forEach((t, i) => put(c, t, cw / 2, cw * 0.92 + (room * (i + 0.5)) / words.length, cw * 0.84, Math.min(cw * 0.42, (room / words.length) * 0.8), { color: o.fg }));
      },
    });
    F.box(M.sat, u, y - h / 2 - 0.03, 0.62, 0.1, h + 0.06, w + 0.05);
    for (const e of [-1, 1]) F.rod(M.sat, [u, y + e * h * 0.36, 0], [u, y + e * h * 0.36, 0.34], 0.02);
  }
  // Bảng đứng trước tiệm ghi giá
  function menu(F, u, d, lines, bg = "#22312c", turn = 0) {
    const [x, , z] = F.P(u, 0, d);
    sign(lines, x + Math.sin(F.facing + turn) * 0.04, 0.55, z + Math.cos(F.facing + turn) * 0.04, 0.56, 0.78, F.facing + turn, { bg, fg: bg === "#22312c" ? "#fdf6dc" : "#22312c", lit: false, frame: false, hand: true, weight: 700 });
    F.box(M.goToi, u, 0, d, 0.64, 1, 0.05, { ry: turn });
    F.wall(u, 0, d, 0.6, 1, 0.3);
  }

  // ---------- Tầng trệt ----------

  const G = 3.0;
  const GROUND = {
    cuon(F, w, k) {
      const wide = w - 1.1;
      F.box(k % 2 ? M.cuaCuonXanh : M.cuaCuon, 0, 0, 0.05, wide, 2.45, 0.1), F.box(M.sat, 0, 2.42, 0.1, wide + 0.2, 0.26, 0.24);
      for (const s of [-1, 1]) F.box(M.sat, s * (wide / 2 + 0.03), 0, 0.08, 0.08, 2.45, 0.12);
    },
    kinh(F, w, k, trim = M.trang) {
      const n = Math.max(3, Math.round((w - 0.7) / 1.1)), s = (w - 0.7) / n, door = Math.floor(n / 2);
      for (let i = 0; i < n; i++) {
        const u = -w / 2 + 0.35 + (i + 0.5) * s;
        F.box(shopPane(k), u, i === door ? 0.08 : 0.5, 0.03, s - 0.06, i === door ? 2.24 : 1.82, 0.05);
        F.box(trim, u - s / 2, 0, 0.06, 0.06, 2.42, 0.09);
        if (i === door) F.rod(M.inox, [u + s * 0.3, 0.85, 0.11], [u + s * 0.3, 1.45, 0.11], 0.018), F.box(M.do, u, 0.003, 0.62, s * 0.9, 0.02, 0.6);
        else F.box(k % 2 ? M.gachTrang : M.go, u, 0, 0.05, s - 0.06, 0.5, 0.08);
      }
      F.box(trim, w / 2 - 0.35, 0, 0.06, 0.06, 2.42, 0.09), F.box(trim, 0, 2.36, 0.06, w - 0.64, 0.08, 0.1);
    },
    // Cửa gỗ xếp nhiều cánh, hé hai cánh giữa
    go(F, w, k) {
      const n = Math.round((w - 0.8) / 0.52), s = (w - 0.8) / n, m = WOODS[k % 4];
      for (let i = 0; i < n; i++) {
        const u = -w / 2 + 0.4 + (i + 0.5) * s;
        F.box(m, u, 0.04, 0.05, s - 0.03, 2.3, 0.06);
        F.box(k % 2 ? M.sachVang : M.sach, u, 1.1, 0.085, s * 0.7, 1.05, 0.015), F.box(dark(m, 0.75), u, 0.24, 0.085, s * 0.7, 0.6, 0.015);
      }
      F.box(M.goToi, 0, 2.36, 0.07, w - 0.7, 0.12, 0.14), F.box(M.beTong, 0, 0, 0.3, w - 0.7, 0.1, 0.5);
    },
    // Cổng sắt kéo, nhìn xuyên thấy xe máy bên trong
    sat(F, w) {
      F.box(M.than, 0, 0, 0.012, w - 1, 2.4, 0.02);
      const n = Math.round((w - 1) / 0.22);
      for (let i = 0; i <= n; i++) {
        const u = -w / 2 + 0.5 + (i * (w - 1)) / n;
        F.box(M.sat, u, 0.03, 0.08, 0.025, 2.35, 0.03);
        if (i < n) for (let j = 0; j < 5; j++) for (const e of [0, 1]) F.rod(M.sat, [u, 0.2 + j * 0.42 + e * 0.4, 0.08], [u + (w - 1) / n, 0.2 + j * 0.42 + (1 - e) * 0.4, 0.08], 0.006, 4);
      }
      F.box(M.sat, 0, 2.38, 0.08, w - 0.9, 0.1, 0.1);
    },
    // Nhà ở: cửa gỗ, cửa sổ, bậc thềm, chậu cây
    nha(F, w, k) {
      const a = -w * 0.2, b = w * 0.22;
      F.box(M.beTong, a, 0, 0.35, 1.5, 0.12, 0.7), F.box(k % 2 ? M.cuaNau : M.cua, a, 0.1, 0.04, 1.02, 2.15, 0.09);
      for (const s of [-1, 1]) F.box(M.trang, a + s * 0.56, 0.1, 0.06, 0.09, 2.2, 0.14);
      F.box(M.trang, a, 2.26, 0.06, 1.21, 0.09, 0.14), F.ball(M.dong, a + 0.38, 1.1, 0.12, 0.03);
      WIN.khung(F, b, 1.05, k, Math.min(2, w * 0.4));
      F.tube(M.den1, a, 2.42, 0.18, 0.07, 0.07, 0.12), F.plant(a + 0.95, 0.3, 0.9, "hoa"), F.plant(w / 2 - 0.35, 0.3, 1, "dai");
    },
    // Tiệm mở toang: chỗ này khoét sâu vào trong, hàng hóa bày thật
    mo(F, w, k, trim, inside) {
      const deep = 1.9, inner = w - 0.5;
      F.box(M.kemTrong, 0, 0, -deep, inner, G, 0.08), F.box(M.gach, 0, 0.002, -deep / 2, inner, 0.03, deep);
      F.tube(M.den1, 0, G - 0.12, -deep / 2, 0.16, 0.16, 0.05, { sides: 18 }), F.box(M.sat, 0, 2.62, 0.06, inner, 0.3, 0.2);
      (inside ?? STUFF.tap)(F, inner, deep, k);
    },
  };
  const WRAPS = ["#d8453f", "#f0b93a", "#2f78c4", "#48a35b", "#e8e4d8", "#e0762f", "#8d5bb0", "#e58fb0", "#2b8f8a"].map((c) => dye("gloss", c));
  const pick = (list) => list[Math.floor(paint() * list.length)];
  // Một kệ hàng: từng món nhỏ xếp hàng ngang
  function rack(F, u0, u1, y, d, high = 0.22) {
    for (let u = u0 + 0.06; u < u1 - 0.05; ) {
      const m = pick(WRAPS), s = R(0.13, 0.08), h = R(high, high * 0.6), n = 1 + Math.floor(paint() * 3);
      for (let i = 0; i < n && u < u1 - 0.05; i++, u += s + 0.015) paint() < 0.4 ? F.tube(m, u, y, d, s * 0.34, s * 0.4, h, { sides: 9 }) : F.box(m, u, y, d, s, h, 0.13);
    }
  }
  const shelf = (F, u, w, d, rows, high) => { for (let i = 0; i < rows; i++) F.box(M.go, u, 0.35 + i * (high + 0.1), d, w, 0.03, 0.3), rack(F, u - w / 2, u + w / 2, 0.38 + i * (high + 0.1), d, high); for (const s of [-1, 1]) F.box(M.go, u + s * w / 2, 0, d, 0.04, 0.35 + rows * (high + 0.1), 0.3); };
  const STUFF = {
    tap(F, w, deep) { shelf(F, 0, w - 0.3, -deep + 0.22, 6, 0.28), F.box(M.goSang, w * 0.24, 0, -0.5, w * 0.36, 0.86, 0.5), F.box(M.kinh, w * 0.24, 0.86, -0.5, w * 0.34, 0.3, 0.4); },
    sach(F, w, deep) {
      for (const u of [-w * 0.26, w * 0.26]) for (let j = 0; j < 6; j++) {
        F.box(M.goToi, u, 0.2 + j * 0.42, -deep + 0.2, w * 0.44, 0.03, 0.28);
        for (let a = u - w * 0.21; a < u + w * 0.2; a += 0.052) F.box(pick(WRAPS), a, 0.23 + j * 0.42, -deep + 0.22, 0.042, R(0.33, 0.24), 0.2, { rz: paint() < 0.12 ? 0.16 : 0 });
      }
      F.box(M.go, 0, 0.55, -0.55, w * 0.7, 0.05, 0.7);
      for (let i = 0; i < 12; i++) F.box(pick(WRAPS), -w * 0.3 + (i % 6) * w * 0.12, 0.6, -0.4 - Math.floor(i / 6) * 0.3, 0.2, 0.05 + (i % 3) * 0.05, 0.24, { ry: R(0.2, -0.2) });
    },
    // Quán cà phê: quầy gỗ, hũ hạt, phin, bảng món, võng cuộn treo trên vách
    cafe(F, w, deep) {
      F.box(M.go, -w * 0.18, 0, -0.75, w * 0.5, 0.92, 0.55), F.box(M.goSang, -w * 0.18, 0.92, -0.75, w * 0.54, 0.05, 0.62);
      for (const y of [1.35, 1.8, 2.25]) F.box(M.goSang, -w * 0.18, y, -deep + 0.18, w * 0.5, 0.035, 0.26);
      for (let i = 0; i < 15; i++) { const u = -w * 0.4 + (i % 5) * w * 0.11, y = 1.385 + Math.floor(i / 5) * 0.45; F.tube(M.kinh, u, y, -deep + 0.2, 0.09, 0.09, 0.24, { sides: 16 }), F.tube(dye("matte", ["#4a2c1c", "#7a4a2a", "#c89b62", "#5f7f3a", "#2f1d14"][i % 5]), u, y + 0.01, -deep + 0.2, 0.08, 0.08, 0.17, { sides: 16 }), F.tube(M.go, u, y + 0.24, -deep + 0.2, 0.095, 0.095, 0.03, { sides: 16 }); }
      for (let i = 0; i < 4; i++) { const u = -w * 0.34 + i * 0.3; F.tube(M.kinh, u, 0.97, -0.62, 0.045, 0.036, 0.14, { sides: 16 }), F.tube(dye("matte", "#4a2c1c"), u, 0.975, -0.62, 0.038, 0.034, 0.06, { sides: 16 }), F.tube(M.inox, u, 1.11, -0.62, 0.042, 0.038, 0.08, { sides: 16 }), F.tube(M.inox, u, 1.11, -0.62, 0.062, 0.062, 0.008, { sides: 18 }); }
      menu(F, w * 0.27, -1.15, [["QUÁN VÕNG", 1.2], ["Đen đá 15K", 1], ["Sữa đá 18K", 1], ["Nằm: 0đ", 1], ["Ngáy: thêm 2K", 1]]);
      ["#d8453f", "#48a35b", "#2f78c4"].forEach((c, i) => { F.rod(dye("cloth", c), [w * 0.2, 2.3 - i * 0.02, -1.0 + i * 0.3], [w * 0.43, 2.26, -1.0 + i * 0.3], 0.075, 14), F.rod(M.trang, [w * 0.2, 2.3, -1.0 + i * 0.3], [w * 0.2, 2.75, -1.0 + i * 0.3], 0.006, 4), F.rod(M.trang, [w * 0.43, 2.26, -1.0 + i * 0.3], [w * 0.43, 2.75, -1.0 + i * 0.3], 0.006, 4); });
      for (const u of [-w * 0.3, 0, w * 0.3]) F.rod(M.than, [u, 2.8, -0.9], [u, 2.42, -0.9], 0.006, 4), F.ball(M.den1, u, 2.36, -0.9, 0.065);
      F.plant(w * 0.38, -0.5, 1.2, "dai");
    },
    // Bếp quán ăn: quầy, nồi, tô, bàn nhỏ
    bep(F, w, deep, k) {
      F.box(M.inox, -w * 0.16, 0, -0.45, w * 0.56, 0.86, 0.6), F.box(M.kinh, -w * 0.16, 0.86, -0.3, w * 0.54, 0.5, 0.04);
      for (let i = 0; i < 3; i++) F.tube(M.inox, -w * 0.36 + i * 0.6, 0.86, -0.5, 0.24, 0.22, 0.4 - (i % 2) * 0.12, { sides: 20 }), F.tube(M.do, -w * 0.36 + i * 0.6, 1.28 - (i % 2) * 0.12, -0.5, 0.06, 0.08, 0.04);
      for (let i = 0; i < 6; i++) F.tube(M.trang, w * 0.02 + (i % 2) * 0.24, 0.86 + Math.floor(i / 2) * 0.05, -0.55, 0.1, 0.06, 0.05, { sides: 16 });
      F.box(M.go, 0, 1.7, -deep + 0.2, w * 0.8, 0.03, 0.3), rack(F, -w * 0.4, w * 0.4, 1.73, -deep + 0.2, 0.26);
      F.box(M.inox, w * 0.3, 0.5, -1.1, 0.6, 0.03, 0.6), F.tube(M.sat, w * 0.3, 0, -1.1, 0.03, 0.03, 0.5);
      if (k % 2) for (let i = 0; i < 4; i++) F.add(M.banhMi, new THREE.CapsuleGeometry(0.07, 0.16, 4, 10), -w * 0.34 + i * 0.22, 1.1, -0.2, 0, 0, 0.2), F.rod(M.sat, [-w * 0.34 + i * 0.22, 1.25, -0.2], [-w * 0.34 + i * 0.22, 1.42, -0.2], 0.006);
    },
    // Tiệm sửa chữa: vách treo đồ nghề
    tho(F, w, deep) {
      F.box(M.goSang, 0, 0.9, -deep + 0.06, w * 0.9, 1.5, 0.05);
      for (let i = 0; i < 26; i++) { const u = -w * 0.4 + (i % 9) * w * 0.1, y = 1.15 + Math.floor(i / 9) * 0.42; i % 3 ? F.box(pick([M.sat, M.do, M.vangTuoi]), u, y, -deep + 0.11, 0.045, 0.28, 0.03) : F.add(M.inox, new THREE.TorusGeometry(0.075, 0.018, 6, 16), u, y + 0.14, -deep + 0.11); }
      F.box(M.go, 0, 0.76, -0.7, w * 0.8, 0.07, 0.7);
      for (const s of [-1, 1]) F.box(M.goToi, s * w * 0.36, 0, -0.7, 0.08, 0.76, 0.6);
      rack(F, -w * 0.36, w * 0.36, 0.83, -0.6, 0.18), F.box(M.do, w * 0.2, 0, -0.35, 0.5, 0.42, 0.34);
    },
    // Áo quần treo giá
    ao(F, w, deep) {
      for (const [y, d] of [[1.9, -deep + 0.3], [1.72, -0.6]]) {
        F.rod(M.inox, [-w / 2 + 0.1, y, d], [w / 2 - 0.1, y, d], 0.018);
        for (let u = -w / 2 + 0.3; u < w / 2 - 0.2; u += 0.24) if (d < -1 || Math.abs(u) > w * 0.2) shirt(F, u, y - 0.04, d, pick(COLORS), 0.9, PI / 2 - 0.5);
      }
    },
  };
  const COLORS = ["#d8453f", "#f0b93a", "#2f78c4", "#48a35b", "#f3f1ea", "#e0762f", "#8d5bb0", "#e58fb0", "#2b8f8a", "#25272a", "#f7c9b6", "#a9c6e0"];
  // Một cái áo phẳng treo móc
  function shirt(F, u, y, d, color, s = 1, ry = 0) {
    const shape = new THREE.Shape([[-0.09, 0], [-0.2, -0.05], [-0.3, -0.24], [-0.22, -0.29], [-0.165, -0.2], [-0.17, -0.62], [0.17, -0.62], [0.165, -0.2], [0.22, -0.29], [0.3, -0.24], [0.2, -0.05], [0.09, 0], [0.04, -0.045], [-0.04, -0.045]].map(([a, b]) => new THREE.Vector2(a * s, b * s)));
    F.add(dye("cloth", color), new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false }), u, y - 0.05, d, 0, ry, 0);
    F.rod(M.inox, [u, y - 0.05, d], [u, y + 0.05, d], 0.004, 4);
  }

  // ---------- Ráp thành căn nhà ----------

  const WINS = ["chop", "kinh", "vom", "bancong", "khung", "lam", "gach", "tron"], ROOFS = ["bang", "ngoi", "phap", "santhuong", "ton", "dauhoi", "tum"], AWNS = ["ton", "bat", "ngoi", "be", "kinh"], GROUNDS = ["cuon", "kinh", "go", "sat", "nha"], LEAVES = [M.sach, M.sachVang, dye("louver", "#a5503c"), dye("louver", "#5a7fb0")];
  const BANDS = [M.gachDo, M.gachOp, M.gachTrang, dye("wallTile", "#54707f", 0.4), dye("wallTile", "#d9b46a", 0.4)];
  // Hai bên hông và sau lưng: cửa sổ nhỏ, ống nước, cục nóng, vệt mưa ố. Nhà kế bên cao hơn thì che mất, thấp hơn thì khỏi trơ vách
  function sides(F, w, floors, depth, mat, k) {
    const b = (m, u, y, d, bw, bh, t) => F.add(m, new THREE.BoxGeometry(bw, bh, t), u, y + bh / 2, d), top = floors * 3.1 + 0.3, stain = dark(mat, 0.86);
    for (const s of [-1, 1]) {
      const u = s * (w / 2 + 0.02);
      for (let f = 1; f < floors; f++) {
        const y = f * 3.1 + 1.1, d = -depth * (f % 2 ? 0.34 : 0.62);
        b(M.trang, u, y - 0.06, d, 0.06, 1.12, 1.02), b(pane(f + k), u + s * 0.02, y, d, 0.06, 1, 0.9), b(M.beTong, u + s * 0.06, y - 0.12, d, 0.22, 0.07, 1.16);
        b(stain, u - s * 0.006, y - 1, d, 0.03, 0.86, 0.7);
        if ((f + k) % 2) b(M.trang, u + s * 0.17, y - 0.1, d - 1.5, 0.32, 0.5, 0.76), b(M.sat, u + s * 0.17, y - 0.16, d - 1.5, 0.36, 0.05, 0.86);
      }
      b(M.beTong, u + s * 0.03, 0.2, -depth * 0.86, 0.1, top - 0.3, 0.1), b(stain, u - s * 0.006, top - 1.5, -depth * 0.5, 0.03, 1.5, depth * 0.5);
    }
    for (let f = 0; f < floors; f++) for (const s of [-0.26, 0.26]) b(M.trang, s * w, f * 3.1 + 1, -depth - 0.02, 1.06, 1.12, 0.06), b(pane(f + k + (s > 0 ? 1 : 0)), s * w, f * 3.1 + 1.06, -depth - 0.04, 0.94, 1, 0.06), (f + k) % 3 || b(M.trang, s * w * 0.1, f * 3.1 + 0.9, -depth - 0.18, 0.76, 0.5, 0.32);
    b(M.beTong, 0, 0.2, -depth - 0.05, 0.1, top - 0.3, 0.1);
  }
  // Bảng hiệu nhà xa: mười hai tấm vẽ chung một tờ, mỗi nhà cắt lấy một ô, nên bao nhiêu nhà cũng chỉ tốn một lần vẽ
  const FAR_NAMES = [["TẠP HÓA BÀ BẢY", "Cái gì cũng có"], ["TIỆM MAY ÚT", "Sửa đồ lấy liền"], ["CƠM NHÀ LÀM", "Canh thêm miễn phí"], ["TIỆM GIÀY SỐ 7", "Đi là êm"], ["GIẶT ỦI SẠCH", "Trả đủ hai chiếc vớ"], ["TIỆM HOA LAN", "Hoa tươi mỗi sáng"], ["BÁNH KEM MƠ", "Có đèn cầy"], ["ĐỒNG HỒ ĐÚNG GIỜ", "Trễ thì đền"], ["PHÒNG KHÁM RĂNG", "Nhẹ tay lắm"], ["TIỆM CHÌA KHÓA", "Quên thì gọi"], ["QUÁN CHAY AN", "Rằm đông lắm"], ["MÁY LẠNH BA TÀI", "Mát rồi mới lấy tiền"]];
  const farBase = new THREE.MeshLambertMaterial({ vertexColors: true, map: texture(1024, 1024, (c, w, h) => {
    FAR_NAMES.forEach(([name, sub], i) => {
      const x = (i % 2) * w / 2, y = Math.floor(i / 2) * h / 6, a = w / 2, b = h / 6;
      c.fillStyle = ["#b8323a", "#1f4f96", "#2f6b52", "#e0a02c", "#6a4a86", "#2a5f66"][(i * 5 + Math.floor(i / 6)) % 6], c.fillRect(x, y, a, b);
      c.strokeStyle = "rgb(255 255 255 / 0.55)", c.lineWidth = 4, c.strokeRect(x + 9, y + 9, a - 18, b - 18), (c.fillStyle = "#fffaf0"), (c.textAlign = "center"), (c.textBaseline = "middle");
      c.font = `900 ${b * 0.38}px "Segoe UI", system-ui, sans-serif`, c.fillText(name, x + a / 2, y + b * 0.41, a * 0.88), (c.font = `600 ${b * 0.19}px "Segoe UI", system-ui, sans-serif`), c.fillText(sub, x + a / 2, y + b * 0.76, a * 0.8);
    });
  }) });
  function farName(F, k, u, y, d, w, h) {
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, i = k % 12;
    for (let j = 0; j < 4; j++) uv.setXY(j, (uv.getX(j) + (i % 2)) / 2, (uv.getY(j) + 5 - Math.floor(i / 2)) / 6);
    F.add({ base: farBase, color: "#ffffff" }, g, u, y, d);
  }
  // F: khung mặt tiền, gốc ở giữa chân tường. k: số riêng của căn nhà, món nào không chỉ rõ thì lấy theo số này.
  function house(F, w, floors, mat, { depth = 6, k = 0, near = true, ground = GROUNDS[k % 5], win = WINS[(k * 3) % 8], win2, roof = ROOFS[(k * 5) % 7], awn = AWNS[(k * 2) % 5], leaf = LEAVES[k % 4], base = BANDS[(k * 2) % 5], trim, inside, name, at = 3.46, kind, side, inset = 0, room } = {}) {
    const top = floors * 3.1 + 0.3, open = ground === "mo" || !!room;
    F.box(mat, 0, open ? G : 0, -depth / 2, w, top - (open ? G : 0), depth);
    if (room) room(F, w, depth, k, mat, trim);
    else F.wall(0, 0, -depth / 2, w, top, depth);
    if (open && !room) {
      for (const s of [-1, 1]) F.box(mat, s * (w / 2 - 0.125), 0, -1, 0.25, G, 2);
      if (depth > 2.1) F.box(mat, 0, 0, -1 - depth / 2, w, G, depth - 2);
    }
    if (!near) {
      // Nhà xa: khối hộp thường cho nhẹ, nhưng mỗi căn vẫn có kiểu cửa, ban công, mái hiên, cục nóng riêng
      const n = Math.max(1, Math.round(w / (1.7 + (k % 3) * 0.5))), bay = w / n, wide = bay * (0.42 + (k % 4) * 0.1), high = 1.2 + (k % 3) * 0.25;
      const b = (m, u, y, d, bw, bh, t, rx = 0) => F.add(m, new THREE.BoxGeometry(bw, bh, t), u, y + bh / 2, d, rx);
      const tin = dye("matte", ["#4f8f86", "#c4573d", "#d6a645", "#5b7fa8"][(k * 3) % 4]), rail = [M.trangVoi, M.sat, tin][k % 3], green = dye("matte", "#5f8f45");
      for (let f = 1; f < floors; f++) for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) / n - 0.5) * w, y = f * 3.1 + 0.85, q = (i * 3 + f * 5 + k) % 7;
        b(M.trang, u, y - 0.07, 0.012, wide + 0.16, high + 0.14, 0.04), b(pane(i + f + k), u, y, 0.03, wide, high, 0.04);
        b(M.beTong, u, y - 0.14, 0.1, wide + 0.3, 0.08, 0.24);
        if (k % 4 === 0) for (const s of [-1, 1]) b(leaf, u + s * (wide / 2 + 0.22), y, 0.05, 0.36, high, 0.04);
        else if (k % 4 === 1) b(tin, u, y + high + 0.08, 0.28, wide + 0.34, 0.04, 0.62, 0.32);
        else if (k % 4 === 2) b(M.trangVoi, u, y + high + 0.1, 0.06, wide + 0.4, 0.16, 0.16);
        if (q === 2 && f > 1) b(M.trang, u + wide / 2 - 0.1, y - 0.72, 0.2, 0.74, 0.46, 0.32);
        if (q === 5 && !(k % 2)) for (const s of [-0.3, 0, 0.3]) F.add(green, new THREE.IcosahedronGeometry(0.2, 0), u + s, y + 0.06, 0.18);
      }
      b(M.trangVoi, 0, 3.05, 0.06, w, 0.14, 0.2);
      // Tầng trệt: cửa cuốn hay cửa gỗ, cửa nhỏ bên cạnh, mái hiên, bảng hiệu
      b(base, 0, 0, 0.02, w, 0.5, 0.05), b([M.cuaCuon, M.go, M.cuaCuonXanh][k % 3], -0.4, 0, 0.05, w - 1.9, 2.5, 0.06), b(M.goToi, w / 2 - 0.62, 0, 0.05, 0.86, 2.2, 0.06);
      if (k % 5) b(tin, 0, 2.72, 0.62, w * 0.94, 0.05, 1.3, 0.22);
      if (k % 3 !== 1) b(dye("matte", ["#b8323a", "#1f4f96", "#2f6b52", "#e0a02c"][k % 4]), -0.3, 3.24, 0.14, w * 0.7, 0.62, 0.1), farName(F, k, -0.3, 3.55, 0.2, w * 0.7 - 0.05, 0.57);
      if (k % 2) for (let f = 1; f < floors; f++) {
        const y = f * 3.1 + 0.02;
        b(M.trangVoi, 0, y, 0.45, w * 0.9, 0.13, 0.9), b(rail, 0, y + 0.86, 0.86, w * 0.9, 0.07, 0.07);
        for (let u = -w * 0.44; u <= w * 0.45; u += k % 4 === 1 ? 0.22 : 0.44) b(rail, u, y + 0.1, 0.86, 0.05, 0.78, 0.05);
        if ((f + k) % 3 === 0) for (let i = 0; i < 3; i++) b(dye("cloth", COLORS[(i * 3 + k + f) % 12]), -w * 0.26 + i * 0.52, y + 1.15, 0.7, 0.4, 0.72, 0.03);
        if ((f + k) % 3 === 1) for (const s of [0.18, 0.3, 0.4]) F.add(green, new THREE.IcosahedronGeometry(0.28, 0), w * s, y + 1.05, 0.72);
      }
      b(M.beTong, w / 2 - 0.12, 0, 0.08, 0.1, top - 0.1, 0.1);
      sides(F, w, floors, depth, mat, k);
      F.rod(M.sat, [w * 0.3, top, -depth * 0.7], [w * 0.3, top + 2.6, -depth * 0.7], 0.03, 5), b(M.sat, w * 0.3, top + 2.3, -depth * 0.7, 1.1, 0.04, 0.04), b(M.sat, w * 0.3, top + 2, -depth * 0.7, 0.8, 0.04, 0.04);
      return ROOF[{ santhuong: "bang", tum: "tum" }[roof] ?? roof](F, w, depth, top, mat, k);
    }
    if (!open) F.box(base, 0, 0, 0.018, w, ground === "nha" ? 0.95 : 0.5, 0.05);
    if (k % 3 === 0) for (const s of [-1, 1]) F.box(base, s * (w / 2 - 0.14), 0, 0.03, 0.28, G, 0.08);
    if (!room) GROUND[ground](F, w, k, trim, inside);
    AWN[awn](F, w, k);
    F.box(M.trangVoi, 0, 3.02, 0.06, w, 0.14, 0.16);
    if (k % 2) F.box(M.trangVoi, 0, top - 0.24, 0.14, w + 0.04, 0.14, 0.34);
    for (let f = 1; f < floors; f++) {
      const style = f > 1 && win2 ? win2 : win, wide = w - inset * 2, n = Math.max(1, Math.floor(wide / { bancong: 2.9, kinh: 3.6, lam: 3.2, gach: 2.8, tron: 1.9 }[style] || wide / 2.1));
      for (let i = 0; i < n; i++) WIN[style](F, ((i + 0.5) / n - 0.5) * wide, f * 3.1 + 1.08, i + f + k, wide / n, leaf, mat);
      if (f > 1 && k % 2 === 0) F.box(M.trangVoi, 0, f * 3.1 - 0.1, 0.05, w, 0.14, 0.12);
    }
    ROOF[roof](F, w, depth, top, mat, k);
    if (depth > 3) sides(F, w, floors, depth, mat, k);
    F.rod(M.trang, [w / 2 - 0.1, 0, 0.08], [w / 2 - 0.1, top - 0.1, 0.08], 0.04, 10);
    F.sign([[`417/${k + 3}`, 1]], -w / 2 + 0.24, 2.2, 0.075, 0.3, 0.17, { bg: "#1f4f96", fg: "#ffffff", lit: false });
    if (name) {
      const wide = Math.min(w - 0.4, 5.4);
      // Tầng trên có ban công thì treo bảng ra ngoài lan can, không thì bảng bị ban công che
      const over = win === "bancong" && floors > 1;
      board(F, 0, over ? 3.56 : at, over ? 1.02 : awn === "khong" ? 0.24 : 0.42, wide, name.high ?? 0.92, name, kind ?? ["hop", "bong", "hop", "bat", "go"][k % 5]);
      if (side) blade(F, side * (w / 2 - 0.3), 5.1, 1.9, name);
    }
  }

  return { frame, house, WIN, ROOF, AWN, STUFF, board, blade, menu, rack, shelf, shirt, pane, pick, WRAPS, COLORS, dark, put, icon };
}
