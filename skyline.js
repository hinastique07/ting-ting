// Phông nền quanh khu phố: nhà cao tầng phía xa, dãy nhà sau công viên, và hai cái hầm chui ở hai đầu phố.
// Toàn đồ không đi tới được, nên dùng khối hộp thường (12 tam giác) thay cho khối bo góc, và không đổ bóng.

const HAM = { tay: -36, dong: 74, long: 26 }; // miệng hầm ở đâu, hầm sâu bao nhiêu
const TAU = { x: 77, dai: 46 }; // đường tàu chạy dọc theo z

function buildSkyline(scene, { kit, sign, H, lampAt }) {
  const { M, R, dye, paint, makeBatch } = Scenery;
  const { add, place, tube, ball, rod, leaves } = kit;
  const PI = Math.PI, NORTH = PI, SOUTH = 0, EAST_ = PI / 2, WEST_ = -PI / 2;
  const { pane, frame, house } = H;
  const flat = (F) => (m, u, y, d, w, h, t, rx = 0, ry = 0, rz = 0) => F.add(m, new THREE.BoxGeometry(w, h, t), u, y + h / 2, d, rx, ry, rz);
  const c = (color) => dye("matte", color);
  const TRIM = c("#efe9dc"), GREY = c("#8d9196"), DARK = c("#3a4046"), AC = c("#e9ebe8"), CLOTH = ["#d8453f", "#f0b93a", "#2f78c4", "#f3f1ea", "#e58fb0", "#48a35b"].map(c);

  // ---------- Nhà cao tầng ----------

  // Nóc nhà: tường chắn, buồng thang máy, bồn nước, cột ăng ten có đèn đỏ
  function crown(F, b, w, d, top, body, k) {
    b(TRIM, 0, top, -d / 2, w + 0.5, 0.9, d + 0.5);
    b(body, (k % 2 ? 1 : -1) * w * 0.18, top + 0.9, -d * 0.55, w * 0.34, 3, d * 0.45), b(TRIM, (k % 2 ? 1 : -1) * w * 0.18, top + 3.9, -d * 0.55, w * 0.38, 0.25, d * 0.5);
    for (const s of [0, 1.9]) F.add(M.inox, new THREE.CylinderGeometry(0.75, 0.75, 1.9, 16), (k % 2 ? -1 : 1) * w * 0.22 + s - 1, top + 2.3, -1.6), b(GREY, (k % 2 ? -1 : 1) * w * 0.22 + s - 1, top + 0.9, -1.6, 1.2, 0.5, 1.2);
    const u = (k % 2 ? 1 : -1) * w * 0.18;
    F.add(GREY, new THREE.CylinderGeometry(0.05, 0.1, 6, 6), u, top + 7, -d * 0.55), F.add(M.do, new THREE.SphereGeometry(0.22, 10, 8), u, top + 10, -d * 0.55);
    for (const h of [5.6, 7]) b(GREY, u, top + h, -d * 0.55, 1.6, 0.08, 0.08);
  }
  // Chung cư: mỗi tầng một đường gờ, cột ban công xen cột cửa sổ, cục nóng máy lạnh, đồ phơi
  function flats(x, z, facing, w, d, floors, color, accent, k) {
    const F = frame(x, z, facing), b = flat(F), body = dye("plaster", color, 4), hue = c(accent), n = Math.max(3, Math.round(w / 3.1)), bay = w / n, top = 4 + floors * 3;
    F.box(dye("plaster", color, 4), 0, 4, -d / 2, w, floors * 3, d), b(GREY, 0, 0, -d / 2 + 0.6, w + 2, 3.8, d + 1.2), b(TRIM, 0, 3.8, -d / 2 + 0.6, w + 2.4, 0.3, d + 1.8);
    for (let i = 0; i < n; i++) b(pane(i + k), ((i + 0.5) / n - 0.5) * w, 0.5, 1.24, bay * 0.8, 2.7, 0.04);
    for (const s of [-1, 1]) b(hue, s * (w / 2 - 0.3), 4, 0.12, 0.6, floors * 3, 0.36);
    for (let f = 0; f < floors; f++) {
      const y = 4 + f * 3;
      b(TRIM, 0, y - 0.1, -d / 2, w + 0.24, 0.2, d + 0.24);
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) / n - 0.5) * w, r = paint();
        if ((i + k) % 2) {
          b(pane(i * 3 + f + k), u, y + 0.75, 0.05, bay * 0.56, 1.5, 0.06), b(TRIM, u, y + 0.62, 0.12, bay * 0.66, 0.1, 0.24);
          if (r < 0.45) b(AC, u + bay * 0.2, y + 0.12, 0.26, 0.8, 0.46, 0.34);
          continue;
        }
        // Ban công: khoang tối thụt vô, cửa kính, sàn, lan can
        b(DARK, u, y + 0.1, 0.02, bay * 0.88, 2.6, 0.04), b(pane(i + f * 2 + k), u, y + 0.12, 0.06, bay * 0.56, 2.1, 0.04);
        b(TRIM, u, y, 0.62, bay * 0.94, 0.14, 1.2), b(f % 3 === k % 3 ? hue : TRIM, u, y + 0.14, 1.18, bay * 0.94, 0.78, 0.07);
        for (const s of [-1, 1]) b(TRIM, u + s * bay * 0.455, y + 0.14, 0.6, 0.07, 0.78, 1.1);
        if (r < 0.3) for (let q = 0; q < 3; q++) b(CLOTH[(q + i + f) % 6], u - bay * 0.22 + q * bay * 0.2, y + 1.2, 1, bay * 0.15, 0.8, 0.03);
        else if (r < 0.55) for (const s of [-0.25, 0.1, 0.3]) F.add(c("#5f8f45"), new THREE.IcosahedronGeometry(0.32, 0), u + bay * s, y + 1, 1);
      }
      // Hai bên hông
      for (const s of [-1, 1]) for (const t of [0.25, 0.72]) b(pane(f + k + (t > 0.5 ? 1 : 0)), s * (w / 2 + 0.03), y + 0.8, -d * t, 0.05, 1.4, 1.5), (f + k) % 3 || b(AC, s * (w / 2 + 0.2), y + 0.2, -d * t, 0.34, 0.46, 0.8);
    }
    crown(F, b, w, d, top, body, k);
  }
  // Tòa nhà kính: mặt kính chia ô, vài tầng sáng đèn, đỉnh giật cấp
  function glassy(x, z, facing, w, d, floors, color, k, name) {
    const F = frame(x, z, facing), b = flat(F), frameM = c(color), n = Math.round(w / 2), step = Math.round(floors * 0.72);
    F.box(dye("plaster", color, 4), 0, 0, -d / 2, w, step * 3.2 + 4, d), b(frameM, 0, step * 3.2 + 4, -d / 2, w * 0.7, (floors - step) * 3.2, d * 0.7);
    for (let f = 0; f < floors; f++) {
      const y = 4 + f * 3.2, s = f < step ? 1 : 0.7, front = f < step ? 0 : -d * 0.15;
      for (let i = 0; i < n; i++) b(pane(i + f * 3 + k), ((i + 0.5) / n - 0.5) * w * s, y + 0.3, front + 0.04, (w * s) / n - 0.12, 2.6, 0.05);
      for (const q of [-1, 1]) for (let j = 0; j < 3; j++) b(pane(j + f + k), q * ((w * s) / 2 + 0.03), y + 0.3, -d / 2 + (j - 1) * d * s * 0.32, 0.05, 2.6, d * s * 0.3);
      b(TRIM, 0, y, -d / 2, w * s + 0.3, 0.16, d * s + 0.3);
    }
    for (let i = 0; i <= n; i += 2) b(TRIM, (i / n - 0.5) * w, 4, 0.14, 0.16, step * 3.2, 0.24);
    b(TRIM, 0, step * 3.2 + 4, -d / 2, w + 0.5, 0.8, d + 0.5);
    b(DARK, 0, 0.3, 0.06, w * 0.8, 3.2, 0.1), b(TRIM, 0, 3.6, 0.9, w * 0.5, 0.24, 1.8);
    crown(F, b, w * 0.7, d * 0.7, floors * 3.2 + 4, frameM, k);
    if (name) F.sign([[name, 1]], 0, step * 3.2 + 6.1, 0.1, w * 0.86, 1.9, { bg: "#1b2f4a", fg: "#ffe08a", frame: false });
  }
  // Khu tập thể cũ: thấp mà dài, nhà nào cũng cơi thêm cái chuồng sắt cho rộng, mỗi nhà một màu
  function old(x, z, facing, w, floors, color, k) {
    const F = frame(x, z, facing), b = flat(F), d = 9, n = Math.round(w / 3), bay = w / n, tin = ["#4f8f86", "#c4573d", "#7f93a8", "#d6a645"].map(c);
    F.box(dye("plaster", color, 4), 0, 0, -d / 2, w, floors * 3 + 0.4, d);
    for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n - 0.5) * w, y = f * 3, q = (i * 5 + f * 3 + k) % 7;
      b(pane(q + f), u, y + 0.85, 0.05, bay * 0.6, 1.45, 0.05);
      if (!f) { b([M.cuaCuon, M.cuaCuonXanh, tin[1]][q % 3], u, 0, 0.08, bay * 0.8, 2.5, 0.06), b(tin[q % 4], u, 2.55, 0.7, bay * 0.94, 0.06, 1.4, 0.18); continue; }
      const out = 0.8 + (q % 3) * 0.3;
      b(TRIM, u, y, out / 2, bay * 0.9, 0.12, out), b(tin[q % 4], u, y + 2.25, out / 2 + 0.1, bay * 0.96, 0.05, out + 0.3, 0.12);
      if (q % 4 === 3) b(tin[(q + 1) % 4], u, y + 0.12, out, bay * 0.9, 2.1, 0.05), b(pane(q), u, y + 0.9, out + 0.04, bay * 0.5, 0.9, 0.03);
      else for (let j = 0; j <= 7; j++) b(GREY, u + (j / 7 - 0.5) * bay * 0.88, y + 0.12, out, 0.045, 2.1, 0.045);
      if (q < 3) for (let j = 0; j < 3; j++) b(CLOTH[(j + q) % 6], u + (j - 1) * 0.55, y + 1.05, out + 0.06, 0.42, 0.75, 0.03);
      if (q === 4) for (const s of [-0.7, 0, 0.6]) F.add(c("#5f8f45"), new THREE.IcosahedronGeometry(0.34, 0), u + s, y + 0.5, out + 0.1);
    }
    for (const s of [-1, 1]) for (let f = 1; f < floors; f++) b(pane(f), s * (w / 2 + 0.03), f * 3 + 0.9, -d * 0.4, 0.05, 1.3, 1.4);
    b(tin[k % 4], 0, floors * 3 + 0.9, -d / 2, w + 1, 0.12, d + 1.4, 0.05);
    for (let i = 0; i < 5; i++) F.add(M.inox, new THREE.CylinderGeometry(0.55, 0.55, 1.3, 14), ((i + 0.5) / 5 - 0.5) * w * 0.9, floors * 3 + 1.8, 0.1);
  }
  // Tòa nhà đang xây: sàn với cột trơ ra, lưới xanh, cần cẩu
  function site(x, z, facing, w, d, floors) {
    const F = frame(x, z, facing), b = flat(F), raw = c("#a9a49a"), net = c("#5a9a78"), crane = c("#e8b532"), top = floors * 3.4;
    for (let f = 0; f <= floors; f++) b(raw, 0, f * 3.4, -d / 2, w, 0.3, d);
    for (let i = 0; i <= 4; i++) for (const t of [0.4, d / 2, d - 0.4]) b(raw, (i / 4 - 0.5) * (w - 0.8), 0, -t, 0.6, top + (t < 1 ? 1.6 : 0), 0.6);
    b(DARK, 0, 0.3, -d * 0.72, w * 0.8, top - 0.6, 0.2);
    for (let i = 0; i < 4; i++) for (let f = 0; f < floors - 2; f++) if ((i * 3 + f) % 5 !== 2) b(net, ((i + 0.5) / 4 - 0.5) * w, f * 3.4 + 0.1, 0.5, w / 4 - 0.06, 3.3, 0.04);
    for (let i = 0; i <= 8; i++) b(GREY, (i / 8 - 0.5) * w, 0, 0.62, 0.07, top - 5, 0.07);
    for (let f = 0; f < floors - 1; f++) b(GREY, 0, f * 3.4 + 1.6, 0.62, w, 0.07, 0.07);
    const u = w / 2 + 2.4, high = top + 13;
    for (const [p, q] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) b(crane, u + p, 0, -3 + q, 0.16, high, 0.16);
    for (let y = 0; y < high - 1.4; y += 1.8) b(crane, u, y + 0.8, -2.3, 2, 0.1, 0.1, 0, 0, 0.75), b(crane, u - 0.7, y + 0.8, -3, 0.1, 0.1, 2, 0.75);
    b(crane, u - 7, high, -3, 24, 0.24, 0.24), b(crane, u - 7, high + 1.5, -3, 18, 0.14, 0.14), b(GREY, u + 4.4, high - 1.3, -3, 2, 1.8, 1.2), b(TRIM, u, high - 1.8, -2, 1.5, 1.7, 1.4), b(crane, u, high, -3, 0.4, 4, 0.4);
    for (let i = 0; i < 16; i++) b(crane, u - 15 + i * 1.12, high + 0.7, -3, 0.09, 0.09, 1.9, 0, PI / 2, i % 2 ? 0.85 : -0.85);
    b(DARK, u - 13, high - 9, -3, 0.05, 9, 0.05), b(raw, u - 13, high - 9.7, -3, 1.8, 0.7, 0.8);
    F.sign([["ĐANG XÂY", 1.2], ["xong báo sau", 0.7]], -w * 0.2, 6, 0.75, 7, 2.6, { bg: "#eab63a", fg: "#25272a", lit: false, frame: false });
  }

  // Phía sau công viên và trường: một dãy nhà phố cho khỏi thấy chân nhà cao tầng, rồi mới tới nhà cao tầng
  const FACE = [M.kem, M.lam, M.vang, M.hong, M.xanh, M.trangVoi];
  function line(from, to, at, facing) {
    for (let a = from, i = 1; a < to - 2; i++) {
      const w = 4.2 + ((i * 11) % 5) * 0.7, mid = a + w / 2;
      house(facing === NORTH ? frame(mid, at, NORTH) : frame(at, mid, facing), w, 2 + ((i * 7) % 3), FACE[(i * 5) % 6], { near: false, k: i + Math.abs(Math.round(at)) });
      a += w;
    }
  }
  function south() {
    line(7, 72, 80.6, NORTH), line(58.5, 78, 28.6, EAST_);
    flats(-34, 96, NORTH, 16, 11, 8, "#e3c9a0", "#b8563f", 1), old(-10, 90, NORTH, 26, 5, "#e6cf96", 2), glassy(12, 104, NORTH, 14, 12, 13, "#6d8796", 3);
    flats(32, 98, NORTH, 17, 11, 9, "#d9e0dc", "#3f8f82", 4), site(52, 104, NORTH, 15, 11, 9), flats(72, 100, NORTH, 16, 11, 11, "#ecd2c0", "#c2643f", 5), flats(94, 106, NORTH, 15, 11, 8, "#cfd9e4", "#4a6fa5", 6);
  }
  function east() {
    flats(104, 78, WEST_, 17, 11, 9, "#efe0b8", "#c28a2e", 3), glassy(110, 58, WEST_, 15, 12, 14, "#7b8a94", 2, "KHÁCH SẠN NGỦ NGON"), flats(103, 30, WEST_, 18, 11, 10, "#dfe6e2", "#4f8f7a", 8), old(98, 8, WEST_, 20, 5, "#d9b98f", 1), flats(106, -44, WEST_, 15, 11, 9, "#e8cdbd", "#a8554a", 2);
  }
  function north() {
    [[-62, 10, "#e6d3a8", "#b5633f"], [-22, 8, "#cfdcd8", "#3d8a86"], [22, 11, "#ead0c2", "#bf5f48"], [62, 9, "#d6dfe8", "#5273a8"]].forEach(([x, f, a, b], i) => flats(x, -56 - (i % 2) * 6, SOUTH, 16, 11, f, a, b, i + 2));
    glassy(-42, -64, SOUTH, 14, 12, 14, "#8b979e", 1), old(1, -52, SOUTH, 22, 6, "#e2c78e", 3), glassy(42, -66, SOUTH, 13, 12, 16, "#5f7f8e", 4), site(84, -60, SOUTH, 14, 11, 8);
  }
  function west() {
    flats(-92, 22, EAST_, 17, 11, 11, "#e9d8b0", "#b8643f", 2), glassy(-98, 46, EAST_, 14, 12, 14, "#72899a", 5), flats(-92, 72, EAST_, 17, 11, 9, "#d5e0dc", "#3f8a80", 7), old(-78, 2, EAST_, 18, 5, "#dcc08c", 2);
  }

  // ---------- Hầm chui ở hai đầu phố ----------

  // Hình cái miệng hầm: khúc dưới thẳng, khúc trên là nửa vòng tròn. grow: rộng thêm bao nhiêu
  const ROAD = PHO.road, HALF = 3.95, SPRING = 1.6;
  const arch = (path, grow = 0, n = 26) => {
    const r = HALF + grow, p = [[-r, -0.2], [-r, SPRING]];
    for (let i = 0; i <= n; i++) p.push([-Math.cos((i / n) * PI) * r, SPRING + Math.sin((i / n) * PI) * r]);
    p.push([r, SPRING], [r, -0.2]);
    p.forEach(([a, b], i) => (i ? path.lineTo(a, b) : path.moveTo(a, b)));
    return path;
  };
  // Tấm phẳng có khoét lỗ, dựng đứng ở x, nhìn dọc theo đường. s: hầm chạy về phía nào
  function slab(m, x, s, shape, thick) {
    const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 1 });
    // Trục ngang của hình là z, trục đùn là x
    add(m, g, new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -s), new THREE.Vector3(0, 1, 0), new THREE.Vector3(s, 0, 0)).setPosition(x, 0, ROAD));
  }
  const black = (alpha) => new THREE.MeshBasicMaterial({ color: "#07090b", transparent: alpha < 1, opacity: alpha, depthWrite: alpha === 1, fog: false, side: THREE.DoubleSide });
  function tunnel(x, s, wallM, ringM) {
    // Vòm trong: từng khúc một, càng sâu càng tối
    const depth = HAM.long, parts = 9, segs = 18;
    const ringAt = (i) => [ROAD - Math.cos((i / segs) * PI) * HALF, SPRING + Math.sin((i / segs) * PI) * HALF];
    const dim = kit.shade;
    for (let k = 0; k < parts; k++) {
      const a = x + (s * k * depth) / parts, b = x + (s * (k + 1) * depth) / parts;
      kit.shade = 0.62 * Math.pow(0.72, k);
      const quad = (m, z0, y0, z1, y1) => {
        const g = new THREE.BufferGeometry(), p = [[a, y0, z0], [b, y0, z0], [b, y1, z1], [a, y0, z0], [b, y1, z1], [a, y1, z1]];
        const back = [2, 1, 0, 5, 4, 3].map((i) => p[i]), all = [...p, ...back];
        g.setAttribute("position", new THREE.Float32BufferAttribute(all.flat(), 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(all.flatMap(([q, w, e]) => [q / 3, (w + e) / 3]), 2));
        g.computeVertexNormals(), add(m, g);
      };
      for (const q of [-1, 1]) quad(k % 2 ? M.gachTrang : wallM, ROAD + q * HALF, -0.2, ROAD + q * HALF, SPRING);
      for (let i = 0; i < segs; i++) quad(M.beTong, ...ringAt(i), ...ringAt(i + 1));
      // Đèn hai bên vách
      kit.shade = 1;
      if (k < 7) for (const q of [-1, 1]) kit.box(M.den1, (a + b) / 2, 2.5, ROAD + q * (HALF - 0.22), 0.9, 0.12, 0.1);
    }
    kit.shade = dim;
    const shape = arch(new THREE.Shape(), -0.02);
    for (let k = 1; k < 9; k++) {
      const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), black(k === 8 ? 1 : 0.3));
      m.position.set(x + (s * k * depth) / 9, 0, ROAD), (m.rotation.y = PI / 2), (m.renderOrder = 9 - k), scene.add(m);
    }
    // Viền vòm nhô ra
    const ring = arch(new THREE.Shape(), 0.55);
    ring.holes.push(arch(new THREE.Path(), 0));
    slab(ringM, x - s * 0.22, s, ring, 0.3);
    lampAt.push([x - s * 1.2, 5, ROAD, 1.8, 11]);
  }
  // Bảng cấm người đi bộ, biển giới hạn chiều cao, và rào sắt chặn hai lề. Đây là chỗ hết đường cho người chơi
  function closing(x, s, lines) {
    const face = s > 0 ? WEST_ : EAST_;
    for (const [z, w] of [[39.75, 2.7], [49.8, 3.4]]) {
      for (let q = -w / 2; q <= w / 2 + 0.01; q += w / 2) kit.box(M.trangVoi, x, 0, z + q, 0.16, 1.12, 0.16), ball(M.do, x, 1.18, z + q, 0.09);
      for (const y of [0.3, 0.92]) rod(M.vangTuoi, [x, y, z - w / 2], [x, y, z + w / 2], 0.032);
      for (let q = -w / 2 + 0.18; q < w / 2; q += 0.18) rod(M.vangTuoi, [x, 0.3, z + q], [x, 0.92, z + q], 0.012, 5);
    }
    kit.box(M.trang, x + s * 0.5, -0.031, ROAD, 0.34, 0.005, 6.6);
    for (const z of [40.7, 48.55]) {
      rod(M.sat, [x, 0, z], [x, 2.7, z], 0.035);
      sign([], x - s * 0.05, 2.35, z, 0.7, 0.7, face, { bg: "transparent", lit: false, frame: false, art(k, w, h) {
        k.beginPath(), k.arc(w / 2, h / 2, w * 0.47, 0, 7), (k.fillStyle = "#ffffff"), k.fill(), (k.lineWidth = w * 0.1), (k.strokeStyle = "#c62f35"), k.stroke();
        H.icon(k, "🚶", w / 2, h * 0.52, h * 0.5), k.beginPath(), k.moveTo(w * 0.2, h * 0.2), k.lineTo(w * 0.8, h * 0.8), k.stroke();
      } });
    }
    sign(lines, x - s * 0.06, 1.55, 49.9, 2.3, 0.62, face, { bg: "#1f4f96", fg: "#ffffff", lit: false });
    for (const q of [-1, 1]) rod(M.sat, [x, 0, 49.9 + q * 0.9], [x, 1.8, 49.9 + q * 0.9], 0.028);
    // Cọc tiêu dẫn vô miệng hầm
    for (let i = 1; i < 6; i++) for (const z of [41.1, 47.9]) tube(M.trang, x + s * i * 1.7, 0, z, 0.05, 0.06, 0.8), tube(M.do, x + s * i * 1.7, 0.5, z, 0.055, 0.055, 0.16);
  }

  // Phía tây: hầm chui qua một ngọn đồi, trên đồi có chữ HẺM 417
  function hill() {
    const x = HAM.tay, stone = dye("concrete", "#c9bfae", 2.6), high = 8.4;
    const wall = new THREE.Shape([[-7.4, -0.2], [7.1, -0.2], [7.1, high - 0.9], [4.6, high], [-4.6, high], [-7.4, high - 0.9]].map(([a, b]) => new THREE.Vector2(a, b)));
    wall.holes.push(arch(new THREE.Path()));
    slab(stone, x, -1, wall, 0.9), tunnel(x, -1, M.gachOp, dye("concrete", "#efe6d4", 2.6));
    kit.box(M.trangVoi, x + 0.1, high, ROAD, 1.2, 0.3, 9.6);
    // Gạch ốp chạy ngang và đá hộc hai bên chân
    for (const z of [ROAD - 5.7, ROAD + 5.7]) for (let i = 0; i < 26; i++) ball(dye("matte", ["#a79c8a", "#8f8778", "#bab09c"][i % 3]), x + 0.35 + R(0.2, 0), 0.3 + Math.floor(i / 5) * 0.55, z - 1.1 + (i % 5) * 0.52, 0.34, 0.8, 0.6, 1);
    sign([["HẦM CHUI 417", 1.3], ["Bật đèn, giảm tốc độ", 0.7]], x + 0.25, 7.05, ROAD, 5.4, 1.2, EAST_, { bg: "#1f5a4c", fg: "#ffffff" });
    sign([["4,5 m", 1]], x + 0.4, 5.95, ROAD, 1.5, 0.5, EAST_, { bg: "#eab63a", fg: "#25272a", lit: false });
    // Đồi: tấm lưới nhô lên theo công thức, chừa khoảng trước miệng hầm
    const height = (px, pz) => {
      const back = Math.max(0, x - 0.5 - px), side = Math.abs(pz - 47) / 40;
      return Math.max(0, Math.min(1, Math.max(back / 13, Math.abs(pz - 45) < 7.4 ? 0.56 : 0))) * 16 * Math.max(0, 1 - side * side) + Math.sin(px * 0.5 + pz * 0.23) * 0.7 * Math.min(1, back / 5) + Math.sin(pz * 0.61) * 0.5 * Math.min(1, back / 5) - 0.4;
    };
    const nx = 26, nz = 44, x1 = -80, z0 = 9, z1 = 87, pts = [], at = (i, j) => { const px = x - 0.5 + (i / nx) * (x1 - x), pz = z0 + (j / nz) * (z1 - z0); return [px, height(px, pz), pz]; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) pts.push(...at(i, j), ...at(i + 1, j), ...at(i + 1, j + 1), ...at(i, j), ...at(i + 1, j + 1), ...at(i, j + 1));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)), g.setAttribute("uv", new THREE.Float32BufferAttribute(pts.flatMap((_, i) => (i % 3 ? [] : [pts[i] / 4, pts[i + 2] / 4])), 2)), g.computeVertexNormals();
    add(dye("plaster", "#7fa357", 4), g);
    for (let i = 0; i < 46; i++) {
      const px = x - 2 - R(30, 0), pz = R(82, 13), y = height(px, pz);
      if (Math.abs(pz - 45) < 11 && px > -56) continue; // chừa chỗ cho hàng chữ
      const r = R(2.5, 1.5);
      rod(M.voCay, [px, y - 0.3, pz], [px, y + r, pz], 0.16, 6), ball(dye("matte", "#4f7a3a"), px, y + r * 1.5, pz, r * 0.8, 0.8), leaves(M.la, px, y + r * 1.55, pz, r, r * 0.85, r, 46, 0.95);
    }
    for (let i = 0; i < 26; i++) { const px = x - 1.2 - R(8, 0), pz = 45 + R(6.6, -6.6), y = height(px, pz); leaves(i % 4 ? M.la : M.hoaGiay, px, y + 0.35, pz, 0.8, 0.5, 0.8, 26, 0.5); }
    // Dây leo rủ xuống mặt tường
    for (const z of [38.6, 40.3, 49.6, 51]) for (let i = 0; i < 6; i++) leaves(M.la, x + 0.25, high - 0.3 - i * 0.42, z + Math.sin(i * 2) * 0.2, 0.2, 0.32, 0.5 - i * 0.06, 14, 0.36);
    // Chữ dựng trên đồi
    [..."HẺM 417"].forEach((ch, i) => {
      if (ch === " ") return;
      const z = ROAD + 7.2 - i * 2.4, y = height(-49, z) - 0.2;
      sign([[ch, 1]], -49, y + 2.8, z, 2.7, 4, EAST_, { bg: "transparent", fg: "#d8363a", lit: false, frame: false });
      for (const q of [-0.6, 0.6]) rod(M.sat, [-49.3, y - 0.5, z + q], [-49.1, y + 2.6, z + q], 0.05, 5);
    });
    closing(PHO.x0, -1, [["HẦM CHUI, CHỈ XE QUA", 1], ["Người đi bộ quay lại giùm", 0.75]]);
  }

  // Phía đông: cầu đường tàu xây gạch chạy ngang phố, qua khỏi kênh thì thành cầu sắt
  const brick = dye("wallTile", "#b5634a", 0.9), brickDark = dye("wallTile", "#8d4a38", 0.9);
  function viaduct() {
    const x = HAM.dong, top = 7.6, thick = 6.4, mid = x + thick / 2;
    const wall = new THREE.Shape([[-7.2, -0.2], [7.6, -0.2], [7.6, top], [-7.2, top]].map(([a, b]) => new THREE.Vector2(a, b)));
    wall.holes.push(arch(new THREE.Path()));
    slab(brick, x, 1, wall, 0.9), tunnel(x, 1, brickDark, M.trangVoi);
    kit.box(brick, mid + 0.6, 6.2, ROAD, thick - 1.2, top - 6.2, 14.6);
    // Khúc hai bên: ô vòm giả, trong ô là cửa cuốn, cửa gỗ, giàn hoa
    const bays = (z0, z1) => {
      const n = Math.round((z1 - z0) / 5.6), w = (z1 - z0) / n;
      kit.box(brick, mid + 0.25, 0, (z0 + z1) / 2, thick - 0.5, top, z1 - z0);
      for (let i = 0; i < n; i++) {
        const z = z0 + (i + 0.5) * w, F = frame(x + 0.24, z, WEST_), b = flat(F);
        b(brickDark, 0, 0, 0.03, w * 0.62, 3.1, 0.06), F.add(brickDark, new THREE.CylinderGeometry(w * 0.31, w * 0.31, 0.06, 26, 1, false, PI / 2, PI), 0, 3.1, 0.03, PI / 2, 0, 0);
        F.add(M.trangVoi, new THREE.TorusGeometry(w * 0.33, 0.13, 6, 24, PI), 0, 3.1, 0.06);
        b([M.cuaCuon, M.go, M.cuaCuonXanh][i % 3], 0, 0, 0.1, w * 0.5, 2.7, 0.06), b(pane(i), 0, 3, 0.1, w * 0.4, 1.1, 0.05), b(CLOTH[i % 6], 0, 2.8, 0.55, w * 0.56, 0.06, 1, 0.2);
        for (const s of [-1, 1]) F.box(brick, s * w * 0.46, 0, 0.14, w * 0.1, top, 0.3);
      }
    };
    bays(52.1, 118), bays(3, 36.9), bays(-74, -28);
    // Gờ, lan can, đường ray
    for (const [a, b] of [[-74, -28], [3, 118]]) {
      kit.box(M.trangVoi, mid, top, (a + b) / 2, thick + 0.7, 0.28, b - a);
      for (const q of [x + 0.12, x + thick - 0.12]) kit.box(brick, q, top + 0.28, (a + b) / 2, 0.24, 0.72, b - a), kit.box(M.trangVoi, q, top + 1, (a + b) / 2, 0.34, 0.1, b - a);
    }
    for (const q of [-0.6, 0.6]) add(M.sat, new THREE.BoxGeometry(0.09, 0.14, 192), place(TAU.x + q, top + 0.42, 22));
    for (let z = -73; z < 118; z += 1.3) add(M.goToi, new THREE.BoxGeometry(2.1, 0.1, 0.24), place(TAU.x, top + 0.33, z));
    for (let z = -70; z < 118; z += 14) { rod(M.sat, [x + 0.5, top, z], [x + 0.5, top + 4.6, z], 0.07, 6), rod(M.sat, [x + 0.5, top + 4.4, z], [TAU.x, top + 4.4, z], 0.04, 5); }
    // Cầu sắt qua kênh: hai dàn chữ V, trụ bê tông đứng dưới nước
    const steel = dye("metal", "#c2563f"), span = [-28, 3], long = span[1] - span[0], cz = (span[0] + span[1]) / 2;
    kit.box(steel, mid, top - 0.7, cz, thick * 0.72, 0.9, long);
    for (const q of [x + 0.9, x + thick - 0.9]) {
      add(steel, new THREE.BoxGeometry(0.28, 0.3, long), place(q, top + 0.4, cz)), add(steel, new THREE.BoxGeometry(0.28, 0.3, long - 6), place(q, top + 4.4, cz));
      for (let i = 0; i < 10; i++) { const a = span[0] + (i * long) / 10, b = a + long / 10; rod(steel, i % 2 ? [q, top + 4.4, a] : [q, top + 0.4, a], i % 2 ? [q, top + 0.4, b] : [q, top + 4.4, b], 0.1, 6), i && rod(steel, [q, top + 0.4, a], [q, top + 4.4, a], 0.06, 6); }
    }
    for (const z of [-21, -12, -3.6]) kit.box(M.beTong, mid, -2.6, z, thick * 0.6, top + 1.9, 1.1), kit.box(M.trangVoi, mid, top - 1.1, z, thick * 0.8, 0.4, 1.6);
    sign([["CẦU ĐƯỜNG TÀU 417", 1.2], ["Ngồi trên cao, vẫy tay giùm", 0.7]], x - 0.12, 6.75, ROAD, 5.6, 1.1, WEST_, { bg: "#7a2a22", fg: "#ffe9b8" });
    sign([["4,5 m", 1]], x - 0.38, 5.85, ROAD, 1.4, 0.44, WEST_, { bg: "#eab63a", fg: "#25272a", lit: false });
    closing(PHO.x1, 1, [["HẾT LỀ ĐI BỘ", 1.1], ["Phía trước là hầm xe chạy", 0.7]]);
    // Cây trồng dọc chân cầu, đứng trong công viên nhìn qua tường là thấy
    for (let z = 58; z < 84; z += 4.4) { const r = R(1.7, 1.3), px = 70.4 + R(0.8, -0.8); rod(M.voCay, [px, 0, z], [px, 2.6, z], 0.13, 6), ball(dye("matte", "#4f7a3a"), px, 3.6, z, r * 0.75, 0.8), leaves(M.la, px, 3.7, z, r, r * 0.8, r, 60, 0.7); }
  }

  // Tàu chợ: một đầu máy, ba toa, lâu lâu chạy ngang một lần
  const train = new THREE.Group();
  function buildTrain() {
    const m = makeBatch(train), bx = (mat, x, y, z, w, h, d) => m.add(mat, new THREE.BoxGeometry(w, h, d), m.place(x, y + h / 2, z)), blue = dye("gloss", "#2a5fa8"), red = dye("gloss", "#c2353c"), white = dye("gloss", "#f3f1ea"), roof = dye("metal", "#8f989e");
    for (let i = 0; i < 4; i++) {
      const z = (1.5 - i) * 11.4, head = !i;
      bx(head ? red : blue, 0, 0.75, z, 2.5, 1.1, 10.6), bx(white, 0, 1.85, z, 2.48, 0.2, 10.6), bx(head ? red : white, 0, 2.05, z, 2.46, 0.95, head ? 7 : 10.6), bx(roof, 0, 3, z, 2.3, 0.22, head ? 7 : 10.4), bx(M.than, 0, 0.45, z, 2.1, 0.32, 10);
      for (const q of [-1, 1]) for (let k = 0; k < 7; k++) head && k > 1 || bx(pane(k + i), q * 1.24, 2.12, z + (head ? 3.2 - k * 1.3 : 4.2 - k * 1.4), 0.04, 0.72, 0.95);
      for (const q of [-0.75, 0.75]) for (const w of [-3.9, -2.9, 2.9, 3.9]) m.add(M.sat, new THREE.CylinderGeometry(0.4, 0.4, 0.14, 16), m.place(q, 0.4, z + w, 0, 0, PI / 2));
      if (i) bx(M.than, 0, 0.7, z + 5.7, 0.5, 0.3, 0.9);
    }
    const front = 1.5 * 11.4 + 5.32;
    bx(M.kinh, 0, 2.15, front - 1.78, 2, 0.75, 0.05);
    for (const q of [-0.8, 0.8]) m.ball(M.den1, q, 1.2, front, 0.16);
    m.flush(false);
    train.position.set(TAU.x, 8.1, 200), (train.visible = false), scene.add(train);
  }

  hill(), kit.flush(false);
  viaduct(), kit.flush(false);
  south(), kit.flush(false);
  east(), kit.flush(false);
  north(), kit.flush(false);
  west(), kit.flush(false);
  buildTrain();

  // Tàu chạy hết đoạn ray thì nghỉ một lúc rồi chạy ngược lại
  const line1 = { z: 0, dir: -1, wait: 14, heard: false };
  function update(dt, me) {
    if (line1.wait > 0) {
      if ((line1.wait -= dt) > 0) return;
      line1.z = -line1.dir * 95 + 22, (line1.heard = false), (train.visible = true), (train.rotation.y = line1.dir > 0 ? 0 : PI);
    }
    line1.z += line1.dir * 13 * dt;
    train.position.z = line1.z, (train.position.y = 8.1 + Math.sin(line1.z * 0.9) * 0.012);
    if (!line1.heard && me && Math.abs(line1.z - me.z) < 30 && TAU.x - me.x < 45) (line1.heard = true), Sound.play("train");
    if ((line1.z - 22) * line1.dir > 95) (train.visible = false), (line1.wait = 38), (line1.dir *= -1);
  }
  return { update, train, line: line1 };
}
