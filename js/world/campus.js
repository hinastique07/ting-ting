// Trường Đại học Ven Sông: cổng, sân cờ, dãy lớp mái ngói có tháp đồng hồ, phòng học A1, thư viện và căn tin (đều đi vào được).
// Lịch học với câu thầy hỏi nằm bên lessons.js. File này chỉ dựng cảnh.

const TRUONG = { x: -9, z: 51.6, front: 76, back: 78, end: 84.6, west: -21, east: 3, far: 14 }; // x: giữa cổng. east: hết sân trước, far: hết sân sau (vòng ra sau lưng mấy tiệm)
const LOP = { x0: -6, x1: 4, z0: 78, z1: 84.6, seat: [0.18, 81.3], door: -4.7 }; // phòng A1, chỗ ngồi của bạn

function buildCampus(scene, { kit, sign, H, shadeTree, bench, stool, motorbike, lampAt, thing }) {
  const { M, R, dye, paint, makeBatch, WINDOWS } = Scenery;
  const { box, tube, ball, rod, add, place, wall, leaves } = kit;
  const PI = Math.PI, NORTH = PI, SOUTH = 0, EAST_ = PI / 2, WEST_ = -PI / 2;
  const { x: gx, z: front, front: porch, back, end, west, east, far } = TRUONG;
  const { pane } = H;
  const G = 3.6, H2 = 3.3, TOP = G + H2 * 2; // tầng trệt, mỗi tầng lầu, chân mái
  const tile = dye("tin", "#b9603f", 0.32), tileOld = dye("tin", "#8a5a48", 0.32), cream = dye("plaster", "#f6e7bd", 3), ocher = M.vang, white = M.trangVoi, green = dye("gloss", "#2f8071");
  const spin = []; // quạt trần
  const EXTRUDE = { bevelEnabled: false, curveSegments: 10 };

  // Tấm tường khoét một vòm cửa: w, h là cả tấm, ow bề rộng cửa, spring là chỗ bắt đầu cong
  function archWall(m, x, y, z, w, h, ow, spring, thick = 0.3) {
    const s = new THREE.Shape(), r = ow / 2;
    s.moveTo(-w / 2, 0), s.lineTo(-r, 0), s.lineTo(-r, spring);
    for (let i = 1; i < 18; i++) { const a = PI - (i * PI) / 18; s.lineTo(Math.cos(a) * r, spring + Math.sin(a) * r); }
    s.lineTo(r, spring), s.lineTo(r, 0), s.lineTo(w / 2, 0), s.lineTo(w / 2, h), s.lineTo(-w / 2, h);
    const g = new THREE.ExtrudeGeometry(s, { ...EXTRUDE, depth: thick }), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3);
    add(m, g, place(x, y, z - thick / 2));
    add(white, new THREE.TorusGeometry(r + 0.05, 0.07, 6, 22, PI), place(x, y + spring, z - thick / 2 - 0.02));
    box(white, x, y + spring + r - 0.06, z - thick / 2 - 0.05, 0.2, 0.32, 0.14);
    for (const q of [-1, 1]) box(white, x + q * (r + 0.05), y, z - thick / 2 - 0.02, 0.16, spring, 0.1);
  }
  // Vách dài từ x0 tới x1 có chừa lỗ. holes: [giữa, rộng, từ cao, tới cao, đi lọt không]
  function run(m, x0, x1, z, high, holes, thick = 0.2) {
    let at = x0;
    const fill = (a, b, y0, y1) => b - a > 0.02 && y1 - y0 > 0.02 && box(m, (a + b) / 2, y0, z, b - a, y1 - y0, thick);
    const block = (a, b) => b - a > 0.02 && wall((a + b) / 2, 0, z, b - a, high, thick);
    let from = x0;
    for (const [mid, w, y0, y1, pass] of holes) {
      fill(at, mid - w / 2, 0, high), fill(mid - w / 2, mid + w / 2, 0, y0), fill(mid - w / 2, mid + w / 2, y1, high);
      if (pass) block(from, mid - w / 2), (from = mid + w / 2);
      at = mid + w / 2;
    }
    fill(at, x1, 0, high), block(from, x1);
  }
  // Cửa sổ thật có khung gỗ xanh, song sắt, nhìn xuyên vô phòng
  function openWindow(x, y, z, w, h) {
    for (const s of [-1, 1]) box(green, x + s * (w / 2 - 0.03), y, z, 0.07, h, 0.26), box(M.sach, x + s * (w / 2 + 0.27), y, z - 0.14, 0.5, h, 0.04, { ry: s * 0.16 });
    for (const q of [0, h - 0.06]) box(green, x, y + q, z, w, 0.07, 0.26);
    for (let i = 1; i < 8; i++) rod(M.trang, [x - w / 2 + (i * w) / 8, y, z], [x - w / 2 + (i * w) / 8, y + h, z], 0.011, 5);
    box(white, x, y - 0.1, z - 0.12, w + 0.24, 0.1, 0.3);
  }
  const paintedWindow = (x, y, z, k, s = -1) => { box(white, x, y - 0.1, z + s * 0.06, 1.9, 0.1, 0.24), box(green, x, y - 0.04, z + s * 0.012, 1.74, 1.62, 0.03), box(pane(k), x, y + 0.02, z + s * 0.03, 1.6, 1.5, 0.03), box(white, x, y + 1.62, z + s * 0.06, 1.9, 0.09, 0.16); };
  function fan(x, y, z) {
    rod(M.trang, [x, y, z], [x, y - 0.42, z], 0.018, 6), tube(M.trang, x, y - 0.06, z, 0.07, 0.07, 0.06);
    const g = new THREE.Group(), m = makeBatch(g);
    m.tube(M.trang, 0, -0.05, 0, 0.11, 0.09, 0.1, { sides: 18 });
    for (let i = 0; i < 3; i++) { const a = (i * PI * 2) / 3; m.box(M.trang, Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36, 0.6, 0.012, 0.13, { ry: -a, rx: 0.12 }); }
    m.flush(), g.position.set(x, y - 0.45, z), scene.add(g), spin.push(g);
  }
  const light = (x, y, z, long = 1.2, turn = 0) => box(H.LIGHT, x, y, z, turn ? 0.12 : long, 0.05, turn ? long : 0.12);

  // ---------- Cổng, hàng rào, sân ----------

  function yard() {
    const brick = dye("floorTile", "#dccbb4", 0.45), path = dye("cementTile", "#ffffff", 0.6);
    box(brick, (west + east) / 2, -0.1, (front + back) / 2, east - west, 0.1, back - front);
    box(brick, (east + far) / 2, -0.1, (58.2 + back) / 2, far - east, 0.1, back - 58.2);
    box(path, gx, -0.098, (front + 1 + porch) / 2, 3.2, 0.106, porch - front - 1); // lối từ cổng vô tháp đồng hồ
    for (const s of [-1, 1]) box(M.beTong, gx + s * 1.66, -0.04, (front + 1 + porch) / 2, 0.12, 0.07, porch - front - 1);
    const fence = (a, b) => {
      box(ocher, (a + b) / 2, 0, front, b - a, 0.6, 0.24), box(white, (a + b) / 2, 0.6, front, b - a, 0.06, 0.32);
      for (const y of [0.8, 1.85]) box(M.lam, (a + b) / 2, y, front, b - a, 0.05, 0.05);
      for (let x = a + 0.12; x < b; x += 0.2) rod(M.lam, [x, 0.66, front], [x, 2.05, front], 0.012, 5), add(M.dong, new THREE.ConeGeometry(0.026, 0.1, 5), place(x, 2.1, front));
      const n = Math.max(1, Math.round((b - a) / 3));
      for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; box(ocher, x, 0, front, 0.34, 2.15, 0.34), box(M.gachDo, x, 0, front, 0.4, 0.6, 0.4), box(white, x, 2.15, front, 0.46, 0.08, 0.46), ball(white, x, 2.34, front, 0.13); }
      wall((a + b) / 2, 0, front, b - a, 2.4, 0.34);
    };
    fence(west, gx - 2.75), fence(gx + 5.1, east);
    // Tường bao: hai bên, rồi vòng ra sau lưng dãy tiệm
    const side = (x0, z0, x1, z1) => {
      const w = Math.abs(x1 - x0) || 0.24, d = Math.abs(z1 - z0) || 0.24, x = (x0 + x1) / 2, z = (z0 + z1) / 2;
      box(ocher, x, 0, z, w, 2.4, d, { solid: true }), box(M.gachDo, x, 0, z, w + 0.05, 0.5, d + 0.05), box(white, x, 2.4, z, w + 0.12, 0.08, d + 0.12);
      const n = Math.max(1, Math.round((w > d ? w : d) / 4));
      for (let i = 1; i < n; i++) box(ocher, x0 + ((x1 - x0) * i) / n, 0, z0 + ((z1 - z0) * i) / n, 0.36, 2.42, 0.36);
    };
    side(west, front, west, back), side(east, front, east, 58.2), side(east, 58.2, far, 58.2), side(far, 58.2, far, back);

    // Cổng vòm, một cánh mở
    for (const s of [-1, 1]) {
      const x = gx + s * 2.5;
      box(ocher, x, 0, front, 0.7, 4.3, 0.7, { solid: true }), box(M.gachDo, x, 0, front, 0.78, 0.9, 0.78), box(white, x, 3.0, front, 0.8, 0.1, 0.8), box(white, x, 4.3, front, 0.88, 0.14, 0.88);
      ball(M.den1, x, 4.62, front, 0.17), lampAt.push([x, 4.62, front, 1]);
    }
    box(ocher, gx, 3.12, front, 4.4, 1.3, 0.34);
    box(tile, gx, 4.5, front - 0.3, 5.9, 0.07, 0.8, { rx: 0.5 }), box(tile, gx, 4.5, front + 0.3, 5.9, 0.07, 0.8, { rx: -0.5 }), box(tileOld, gx, 4.68, front, 5.9, 0.12, 0.2);
    for (const facing of [NORTH, SOUTH]) sign(facing ? [["TRƯỜNG ĐẠI HỌC", 1], ["VEN SÔNG", 1.7]] : [["VỀ CẨN THẬN", 1.3], ["Nhìn hai bên rồi hãy qua đường", 0.8]], gx, 3.77, front + (facing ? -0.2 : 0.2), 4.1, 1.1, facing, { bg: "#1f4f96", fg: "#ffffff" });
    for (const s of [-1, 1]) {
      const x = gx + s * 2.2;
      for (let i = 0; i <= 10; i++) rod(M.lam, [x, 0.08, front + 0.32 + i * 0.2], [x, 2.1 + Math.sin(i * 0.314) * 0.25, front + 0.32 + i * 0.2], 0.014, 6);
      for (const y of [0.25, 1.15, 2.05]) rod(M.xanhNhua, [x, y, front + 0.32], [x, y, front + 2.32], 0.028, 6);
      wall(x, 0, front + 1.32, 0.12, 2.3, 2);
    }

    // Phòng bảo vệ, phòng đào tạo ngồi ké
    const bx = gx + 3.95;
    box(M.kem, bx, 0, front + 1.1, 2.3, 2.6, 2.4, { solid: true }), box(tile, bx, 2.62, front + 0.9, 2.8, 0.06, 3.1, { rx: -0.08 });
    box(M.gachDo, bx, 0, front - 0.11, 2.32, 0.85, 0.06), box(pane(2), bx, 0.95, front - 0.115, 1.35, 1.05, 0.04), box(M.go, bx, 0.86, front - 0.22, 1.6, 0.06, 0.34);
    for (const s of [-1, 0, 1]) box(M.trang, bx + s * 0.68, 0.92, front - 0.13, 0.05, 1.12, 0.06);
    sign([["PHÒNG ĐÀO TẠO", 1.2], ["(ngồi ké bảo vệ)", 0.8]], bx, 2.3, front - 0.17, 1.9, 0.44, NORTH, { bg: "#1f4f96", fg: "#ffffff" });
    paintedWindow(bx, 0.95, front + 2.3, 1, 1);

    // Bảng thông báo gắn trên rào, có mái che
    const nx = gx - 4.6, nz = front - 0.2;
    box(dye("cloth", "#2f6b52"), nx, 0.85, nz, 1.75, 1.25, 0.07);
    for (const s of [-1, 1]) box(M.goToi, nx + s * 0.89, 0, nz, 0.07, 2.16, 0.1);
    for (const y of [0.8, 2.08]) box(M.goToi, nx, y, nz, 1.84, 0.07, 0.1);
    box(M.tonDo, nx, 2.24, nz - 0.12, 1.96, 0.03, 0.6, { rx: 0.2 });
    const note = (title, x, y, bg, tilt) => sign([[title, 1.3], ["――――――", 0.6, "#8a938f"], ["――――", 0.6, "#8a938f"], ["―――――", 0.6, "#8a938f"]], nx + x, y, nz - 0.045, 0.42, 0.44, NORTH, { bg, fg: "#24413a", lit: false, tilt, weight: 800 });
    note("LỊCH HỌC", 0.55, 1.72, "#ffffff", 0.03), note("HỌC PHÍ", 0.03, 1.7, "#fdeeb0", -0.02), note("NỘI QUY", -0.5, 1.73, "#ffffff", 0.02), note("LỊCH THI", 0.5, 1.15, "#dcebf7", -0.03);

    // Trống trường
    for (const s of [-1, 1]) box(M.goToi, -12.4 + s * 0.42, 0, 53.4, 0.09, 1.25, 0.5), box(M.goToi, -12.4 + s * 0.42, 0, 53.4, 0.12, 0.08, 0.8);
    add(M.do, new THREE.CylinderGeometry(0.4, 0.4, 0.62, 28), place(-12.4, 0.98, 53.4, PI / 2)), add(M.do, new THREE.SphereGeometry(0.46, 24, 12).scale(1, 1, 0.66), place(-12.4, 0.98, 53.4));
    for (const s of [-1, 1]) add(dye("matte", "#f0dfb8"), new THREE.CylinderGeometry(0.39, 0.39, 0.03, 28), place(-12.4, 0.98, 53.4 + s * 0.32, PI / 2)), add(M.dong, new THREE.TorusGeometry(0.4, 0.02, 7, 30), place(-12.4, 0.98, 53.4 + s * 0.31));
    rod(M.goSang, [-11.98, 1.3, 53.2], [-11.98, 1.32, 53.62], 0.022), wall(-12.4, 0, 53.4, 1, 1.4, 0.7);

    // Bồn hoa tròn với cột cờ giữa sân, lối đi vòng qua hai bên
    const fz = 67.4;
    add(M.gachDo, new THREE.CylinderGeometry(1.5, 1.56, 0.42, 36), place(gx, 0.21, fz)), add(white, new THREE.TorusGeometry(1.5, 0.07, 8, 40), place(gx, 0.43, fz, PI / 2)), add(dye("matte", "#6f4a30"), new THREE.CylinderGeometry(1.42, 1.42, 0.04, 36), place(gx, 0.42, fz));
    for (const [r, m, n] of [[1.1, M.hoaGiay, 90], [0.66, dye("petal", "#ffd45c"), 60]]) for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; leaves(M.la, gx + Math.cos(a) * r, 0.54, fz + Math.sin(a) * r, 0.26, 0.12, 0.26, 12, 0.24), leaves(m, gx + Math.cos(a) * r, 0.66, fz + Math.sin(a) * r, 0.24, 0.1, 0.24, n / 9, 0.18); }
    box(path, gx, -0.099, fz, 6, 0.106, 6.4), wall(gx, 0, fz, 2.7, 0.95, 2.7);
    tube(M.beTong, gx, 0.42, fz, 0.2, 0.26, 0.5, { sides: 20 }), tube(M.inox, gx, 0.9, fz, 0.035, 0.06, 7.4, { sides: 12 }), ball(M.dong, gx, 8.36, fz, 0.1);

    // Cây, ghế, sân bóng, nhà xe
    for (const [x, z, h, r, f] of [[-4.2, 60.5, 3.8, 2, true], [-19, 55, 3.6, 1.8, true], [-14.6, 70.6, 3.9, 2, true], [-3.4, 70.6, 3.9, 2, true], [-18.9, 69.4, 3.5, 1.7], [2.4, 69.2, 3.6, 1.7], [12, 74, 3.4, 1.5, true]]) shadeTree(x, z, h, r, f);
    bench(-5.7, 60.5, 1), bench(-5.9, 57.4, 1), bench(-17.2, 55, 1), bench(-14.6, 69.2), bench(-3.4, 69.2), bench(-14.6, 72), bench(-3.4, 72);
    const court = { x0: -20, x1: -11.2, z0: 56.8, z1: 64.6 }, cx = (court.x0 + court.x1) / 2, cz = (court.z0 + court.z1) / 2;
    box(dye("ground", "#8fc08a", 4.8), cx, -0.095, cz, court.x1 - court.x0 + 0.6, 0.1, court.z1 - court.z0 + 0.6);
    for (const z of [court.z0, court.z1]) box(M.trang, cx, 0.006, z, court.x1 - court.x0, 0.005, 0.07);
    for (const x of [court.x0, court.x1]) box(M.trang, x, 0.006, cz, 0.07, 0.005, court.z1 - court.z0);
    box(M.trang, cx, 0.006, cz, court.x1 - court.x0, 0.005, 0.06), add(M.trang, new THREE.RingGeometry(1.1, 1.17, 40), place(cx, 0.012, cz, -PI / 2));
    for (const [z, s] of [[court.z1, 1], [court.z0, -1]]) {
      for (const q of [-1, 1]) rod(M.trang, [cx + q * 1.25, 0, z], [cx + q * 1.25, 1.3, z], 0.035), rod(M.sat, [cx + q * 1.25, 1.3, z], [cx + q * 1.25, 0, z + s * 0.6], 0.02), wall(cx + q * 1.25, 0, z + s * 0.1, 0.09, 1.3, 0.3);
      rod(M.trang, [cx - 1.25, 1.3, z], [cx + 1.25, 1.3, z], 0.035);
      for (let i = 1; i < 12; i++) rod(M.trang, [cx - 1.25 + i * 0.208, 1.3, z], [cx - 1.25 + i * 0.208, 0, z + s * 0.6], 0.004, 4);
      for (let i = 1; i < 6; i++) rod(M.trang, [cx - 1.25, 1.3 - i * 0.22, z + s * i * 0.1], [cx + 1.25, 1.3 - i * 0.22, z + s * i * 0.1], 0.004, 4);
    }
    box(M.tonXanh, 1.5, 2.55, 59, 2.7, 0.04, 6.6, { rz: 0.09 });
    for (const z of [56, 62]) for (const x of [0.35, 2.6]) rod(M.sat, [x, 0, z], [x, 2.6, z], 0.035), wall(x, 0, z, 0.12, 2.5, 0.12);
    ["#2f6ac0", "#e8e4d8", "#c2353c", "#25272a", "#eab63a"].forEach((c, i) => motorbike(1.7, 56.8 + i * 1.05, c, -PI / 2 + (i % 2 ? 0.08 : -0.05)));
    sign([["GỬI XE 3K", 1.2], ["Nhớ khóa cổ xe", 0.8]], 0.3, 2.2, 59, 1.7, 0.46, WEST_, { bg: "#eab63a", fg: "#25272a", lit: false });
    sign([["SÂN BÓNG", 1.1], ["Mở tới 18 giờ", 0.8]], -13.2, 1.25, 54.1, 1.5, 0.5, NORTH, { bg: "#2f6b52", fg: "#ffffff", lit: false });
    for (const s of [-1, 1]) rod(M.goToi, [-13.2 + s * 0.6, 0, 54.16], [-13.2 + s * 0.6, 1.5, 54.16], 0.03);
    wall(-13.2, 0, 54.16, 1.5, 1.5, 0.12);
    // Bảng chỉ đường gần bồn hoa
    rod(M.goToi, [-11.4, 0, 65.8], [-11.4, 2.3, 65.8], 0.05), wall(-11.4, 0, 65.8, 0.16, 2.3, 0.16);
    [["◄ THƯ VIỆN", "#2f6b52"], ["PHÒNG A1 ►", "#1f4f96"], ["CĂN TIN ►", "#c4573d"]].forEach(([t, bg], i) => sign([[t, 1]], -11.4, 2.1 - i * 0.34, 65.73, 1.25, 0.28, NORTH, { bg, fg: "#ffffff", lit: false, frame: false }));
  }

  // ---------- Dãy lớp ----------

  const BAYS = [...Array(3)].map((_, i) => [west + 1.5 + i * 3, 3]).concat([...Array(6)].map((_, i) => [-6 + 20 / 12 + (i * 20) / 6, 20 / 6]));
  function block() {
    const mid = (west + far) / 2, long = far - west, wallIn = dye("smooth", "#f3e9cf", 3);
    box(M.beTong, mid, -0.1, (porch + back) / 2, long, 0.112, back - porch + 0.3);
    // Hai tầng lầu: khối đặc, hành lang phía trước
    box(ocher, mid, G, (back + end) / 2, long, H2 * 2, end - back);
    for (const f of [0, 1]) {
      const y = G + f * H2;
      box(white, mid, y - 0.2, (porch + back) / 2, long, 0.24, back - porch + 0.36);
      for (const [x, w] of BAYS) {
        if (Math.abs(x - gx) < 3) continue;
        const k = Math.round(x * 3 + f);
        // Lan can: chân tường thấp, con tiện, tay vịn
        box(cream, x, y + 0.04, porch, w - 0.34, 0.16, 0.18), box(white, x, y + 0.88, porch, w - 0.34, 0.09, 0.24);
        for (let i = 0; i < 9; i++) tube(white, x - w / 2 + 0.38 + (i * (w - 0.76)) / 8, y + 0.2, porch, 0.035, 0.065, 0.68, { sides: 8 });
        for (const s of [-1, 1]) box(ocher, x + s * (w / 2), y, porch, 0.34, H2 - 0.2, 0.34), box(white, x + s * (w / 2), y + H2 - 0.55, porch, 0.44, 0.1, 0.44);
        box(ocher, x, y + H2 - 0.42, porch, w, 0.24, 0.26);
        if (k % 3) paintedWindow(x, y + 0.95, back, k); else box(M.cua, x - 0.5, y, back - 0.03, 1, 2.2, 0.07), box(white, x - 0.5, y + 2.2, back - 0.05, 1.2, 0.1, 0.12), box(pane(k), x + 0.65, y + 1.0, back - 0.02, 0.9, 1.35, 0.04);
        if ((k + f) % 4 === 0) H.plantAt?.(x + w * 0.3, y + 0.96, porch);
      }
    }
    // Tầng trệt: hàng vòm cửa cuốn
    for (const [x, w] of BAYS) {
      archWall(ocher, x, 0, porch, w, G - 0.18, w - 0.72, 1.75);
      for (const s of [-1, 1]) wall(x + s * (w / 2 - 0.18), 0, porch, 0.36, 3, 0.3);
      box(M.gachDo, x - w / 2 + 0.18, 0, porch, 0.4, 0.5, 0.36), box(M.gachDo, x + w / 2 - 0.18, 0, porch, 0.4, 0.5, 0.36);
    }
    // Mái ngói: hai mái dốc, đầu hồi, máng nước
    const z0 = porch - 0.5, z1 = end + 0.5, run2 = (z1 - z0) / 2, high = 2.5, slope = Math.hypot(run2, high), a = Math.atan2(high, run2);
    for (const s of [-1, 1]) box(tile, mid, TOP + high / 2 - 0.04, (z0 + z1) / 2 + (s * run2) / 2, long + 0.9, 0.1, slope, { rx: s * a });
    box(tileOld, mid, TOP + high, (z0 + z1) / 2, long + 0.95, 0.16, 0.3);
    const tri = new THREE.Shape([[-run2 + 0.4, 0], [run2 - 0.4, 0], [0, high - 0.15]].map(([p, q]) => new THREE.Vector2(p, q)));
    for (const x of [west, far - 0.2]) add(ocher, new THREE.ExtrudeGeometry(tri, { ...EXTRUDE, depth: 0.2 }), place(x, TOP, (z0 + z1) / 2, 0, PI / 2));
    box(white, mid, TOP - 0.16, z0 + 0.16, long + 0.7, 0.2, 0.2), rod(M.inox, [west - 0.4, TOP - 0.02, z0 - 0.02], [far + 0.4, TOP - 0.02, z0 - 0.02], 0.07);
    for (const [x, s] of [[west, -1], [far, 1]]) for (let f = 1; f < 3; f++) for (const z of [back + 1.8, back + 4.6]) box(white, x + s * 0.02, G + (f - 1) * H2 + 0.85, z, 0.06, 1.6, 1.6), box(pane(f + z), x + s * 0.045, G + (f - 1) * H2 + 0.93, z, 0.06, 1.44, 1.44);
    for (const x of [-15, 4, 14 - 0.4]) rod(M.trang, [x, 0, porch - 0.22], [x, TOP - 0.1, porch - 0.22], 0.045, 10);

    // Vách phòng học tầng trệt. Phòng A1 với thư viện có cửa thật, phòng nhạc thì khóa
    kit.shade = 0.97;
    const W = [0.95, 2.45];
    run(ocher, west, -12, back, G, [[-19.4, 1.7, ...W], [-16.9, 1.7, ...W], [-13.7, 1.25, 0, 2.35, true]]);
    run(ocher, -6, 4, back, G, [[LOP.door, 1.25, 0, 2.35, true], [-2.4, 1.7, ...W], [0.1, 1.7, ...W], [2.6, 1.7, ...W]]);
    run(ocher, 4, far, back, G, []);
    for (const x of [-19.4, -16.9, -2.4, 0.1, 2.6]) openWindow(x, W[0], back, 1.7, 1.5);
    for (const x of [-13.7, LOP.door]) {
      for (const s of [-1, 1]) box(green, x + s * 0.66, 0, back, 0.1, 2.42, 0.28), box(M.cua, x + s * 1.02, 0.02, back - 0.16, 0.66, 2.3, 0.05); // hai cánh mở áp vô tường
      box(green, x, 2.35, back, 1.42, 0.1, 0.28);
    }
    for (const x of [5.6, 12.4]) paintedWindow(x, W[0], back - 0.1, 5);
    box(M.cua, 9, 0, back - 0.13, 1.2, 2.3, 0.07), box(green, 9, 2.3, back - 0.14, 1.4, 0.1, 0.1), rod(M.inox, [9.4, 1.0, back - 0.2], [9.4, 1.25, back - 0.2], 0.015);
    sign([["PHÒNG NHẠC", 1.2], ["đang tập, mời đứng nghe ké", 0.7]], 9, 2.66, back - 0.13, 1.7, 0.42, NORTH, { bg: "#7a4a8a", fg: "#ffffff", lit: false });
    sign([["PHÒNG A1", 1.3], ["Lớp của bạn", 0.7]], LOP.door, 2.72, back - 0.13, 1.3, 0.42, NORTH, { bg: "#1f4f96", fg: "#ffffff", lit: false });
    sign([["THƯ VIỆN", 1.3], ["Nói nhỏ thôi", 0.7]], -13.7, 2.72, back - 0.13, 1.5, 0.42, NORTH, { bg: "#2f6b52", fg: "#ffffff", lit: false });
    // Vách trong, sàn, trần
    for (const x of [west + 0.1, -12, -6, 4, far - 0.1]) box(wallIn, x, 0, (back + end) / 2, 0.2, G, end - back, { solid: true });
    box(wallIn, mid, 0, end - 0.1, long, G, 0.2, { solid: true });
    box(H.CEIL, mid, G - 0.12, (back + end) / 2, long, 0.06, end - back);
    for (const [a0, a1, m] of [[west, -12, M.go], [-12, -6, M.gachBong], [-6, 4, dye("floorTile", "#e9dcc4", 0.6)]]) box(m, (a0 + a1) / 2, -0.1, (back + end) / 2, a1 - a0, 0.107, end - back);
    for (const [a0, a1] of [[west + 0.2, -12.1], [-11.9, -6.1], [-5.9, 3.9]]) for (const z of [back + 0.115, end - 0.215]) z > 80 && box(M.ve, (a0 + a1) / 2, 0, z, a1 - a0, 1, 0.03); // chân tường sơn xanh
    kit.shade = 1;
    for (let x = west + 1.5; x < far; x += 3.4) light(x, G - 0.3, (porch + back) / 2, 0.9);
  }

  // Tháp đồng hồ đứng ngay lối vô
  function tower() {
    const z = porch - 1.3, w = 6, d = back - z, zc = (z + back) / 2, y0 = G + 0.2, top = 13.4;
    archWall(cream, gx, 0, z, w, y0, 3, 1.95, 0.4);
    for (const s of [-1, 1]) {
      wall(gx + s * 2.25, 0, z, 1.5, 3, 0.4), box(cream, gx + s * 2.9, 0, z + 0.65, 0.2, y0, 1.3, { solid: true });
      box(white, gx + s * 2.72, 0, z - 0.22, 0.44, top, 0.16), box(M.gachDo, gx + s * 2.25, 0, z - 0.21, 1.4, 0.6, 0.06);
    }
    box(cream, gx, y0, zc, w, top - y0, d), box(white, gx, y0, z - 0.06, w + 0.24, 0.22, 0.4), box(white, gx, TOP + 0.4, zc, w + 0.3, 0.24, d + 0.3), box(white, gx, top - 0.1, zc, w + 0.5, 0.3, d + 0.5);
    // Mái chóp ngói, trên đỉnh có con gà gió
    add(tile, new THREE.ConeGeometry((w + 1) * 0.72, 2.8, 4, 1, false, PI / 4).scale(1, 1, (d + 1) / (w + 1)), place(gx, top + 1.6, zc));
    rod(M.sat, [gx, top + 2.8, zc], [gx, top + 4, zc], 0.03), rod(M.sat, [gx - 0.4, top + 3.6, zc], [gx + 0.4, top + 3.6, zc], 0.02), ball(M.dong, gx, top + 3.05, zc, 0.11);
    sign([["TRƯỜNG ĐẠI HỌC VEN SÔNG", 1]], gx, y0 + 0.92, z - 0.05, 5, 0.62, NORTH, { bg: "#1f4f96", fg: "#ffe9b0", frame: true });
    sign([["Học thật, chơi thật, tin thì kiểm lại", 1]], gx, y0 + 0.4, z - 0.05, 4.2, 0.26, NORTH, { bg: "transparent", fg: "#8a4a2a", lit: false, weight: 700 });
    // Ba cửa sổ vòm rồi tới đồng hồ
    for (const u of [-1.55, 0, 1.55]) box(pane(u + 4), gx + u, y0 + 1.7, z - 0.02, 0.96, 1.9, 0.05), add(white, new THREE.TorusGeometry(0.52, 0.08, 8, 22, PI), place(gx + u, y0 + 3.6, z - 0.04)), add(pane(u + 4), new THREE.CircleGeometry(0.48, 20, 0, PI), place(gx + u, y0 + 3.6, z - 0.05, 0, PI)), box(white, gx + u, y0 + 1.58, z - 0.1, 1.2, 0.12, 0.26), [-1, 1].forEach((s) => box(white, gx + u + s * 0.52, y0 + 1.7, z - 0.03, 0.12, 1.9, 0.1));
    const cy = 11.7;
    tube(M.goToi, gx, cy - 0.06, z - 0.06, 1.0, 1.0, 0.12, { rx: PI / 2, sides: 40 }), tube(M.giay, gx, cy - 0.06, z - 0.11, 0.88, 0.88, 0.12, { rx: PI / 2, sides: 40 });
    for (let i = 0; i < 12; i++) { const a = (i * PI) / 6, l = i % 3 ? 0.1 : 0.18; rod(M.than, [gx + Math.sin(a) * 0.78, cy + Math.cos(a) * 0.78, z - 0.18], [gx + Math.sin(a) * (0.78 - l), cy + Math.cos(a) * (0.78 - l), z - 0.18], 0.02, 5); }
    out.hands = [[0.5, 0.04], [0.72, 0.026]].map(([long, r]) => { const g = new THREE.Group(), m = makeBatch(g); m.rod(M.than, [0, -0.1, 0], [0, long, 0], r, 6), m.flush(), g.position.set(gx, cy, z - 0.2), (g.rotation.y = PI), scene.add(g); return g; });

    // Sảnh: tủ cúp, bảng danh dự, cầu thang
    const F = H.frame(gx, end - 0.2, NORTH);
    F.box(M.goToi, 1.6, 0, 0.24, 2.2, 0.5, 0.46), F.box(M.kinh, 1.6, 0.5, 0.24, 2.16, 1.5, 0.42), F.box(M.goToi, 1.6, 2, 0.24, 2.24, 0.1, 0.5), F.wall(1.6, 0, 0.24, 2.2, 2, 0.5);
    for (const y of [0.52, 1.02, 1.52]) for (let i = 0; i < 5; i++) { const u = 0.75 + i * 0.42, m = [M.dong, M.inox, M.dong][(i + Math.round(y * 2)) % 3]; F.box(M.goToi, u, y, 0.24, 0.14, 0.05, 0.14), F.tube(m, u, y + 0.05, 0.24, 0.02, 0.05, 0.1), F.tube(m, u, y + 0.15, 0.24, 0.085, 0.04, 0.14, { sides: 16 }), [-1, 1].forEach((s) => F.add(m, new THREE.TorusGeometry(0.045, 0.01, 5, 12), u + s * 0.09, y + 0.24, 0.24)); }
    F.sign([["TỦ CÚP", 1.2], ["Giải nhì kéo co, ba năm liền", 0.7]], 1.6, 2.34, 0.05, 1.8, 0.4, { bg: "#7a2a22", fg: "#ffe08a", lit: false });
    F.sign([["GƯƠNG SINH VIÊN", 1.2], ["Gọi lại số quen trước khi chuyển tiền", 0.8], ["Cứu được ba triệu cho cả nhóm", 0.8]], -1.7, 1.7, 0.03, 2, 0.9, { bg: "#fdf6dc", fg: "#8a2a22", lit: false });
    for (let i = 0; i < 9; i++) box(M.beTong, -11.35, i * 0.3, 80.2 + i * 0.36, 1.1, 0.3, 0.38);
    for (let i = 0; i < 9; i += 2) rod(M.sat, [-10.76, i * 0.3 + 0.3, 80.2 + i * 0.36], [-10.76, i * 0.3 + 1.15, 80.2 + i * 0.36], 0.015, 5);
    rod(M.goToi, [-10.76, 1.15, 80.2], [-10.76, 3.55, 83.1], 0.035), wall(-11.35, 0, 81.7, 1.2, 3, 3.4);
    sign([["LẦU TRÊN ĐANG LAU NHÀ", 1], ["trơn lắm", 0.7]], -11.35, 0.95, 79.92, 1.1, 0.42, NORTH, { bg: "#eab63a", fg: "#25272a", lit: false });
    light(gx, G - 0.3, 81), light(gx, G - 0.3, 76.6), H.plantIn(-6.6, 79), H.plantIn(-6.6, 83.8);
    ROOMS.push({ x0: -12, x1: -6, z0: z, z1: end, lamp: [gx, 3, 80.5] });
  }

  // ---------- Phòng A1 ----------

  function lop() {
    const { x0, x1, z0, z1 } = LOP, xb = x0 + 0.13;
    kit.shade = 0.98;
    // Bảng đen trên vách trái, chữ đổi theo môn học
    box(M.goSang, xb, 0.82, 81.3, 0.06, 1.62, 4.1), box(M.goSang, xb + 0.09, 0.8, 81.3, 0.16, 0.05, 4);
    const cv = document.createElement("canvas");
    cv.width = 1024, cv.height = 390;
    out.board = { c: cv.getContext("2d"), map: new THREE.CanvasTexture(cv) }, (out.board.map.colorSpace = THREE.SRGBColorSpace), (out.board.map.anisotropy = 8);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(3.96, 1.5), new THREE.MeshLambertMaterial({ map: out.board.map }));
    face.position.set(xb + 0.036, 1.63, 81.3), (face.rotation.y = EAST_), scene.add(face);
    for (const [z, c] of [[80.2, "#ffffff"], [80.32, "#f0b93a"], [80.5, "#e58fb0"]]) rod(dye("matte", c), [xb + 0.1, 0.862, z], [xb + 0.12, 0.862, z + 0.08], 0.01, 6);
    box(dye("cloth", "#4a6a8c"), xb + 0.1, 0.85, 82.6, 0.08, 0.06, 0.18);
    sign([["Đi học là một thói quen tốt", 1]], xb + 0.0, 2.86, 81.3, 3.4, 0.34, EAST_, { bg: "#b8323a", fg: "#ffe08a", lit: false });
    // Bàn thầy, bục giảng
    const table = (x, z, w, d) => { box(M.go, x, 0.72, z, w, 0.05, d); for (const a of [-1, 1]) for (const b of [-1, 1]) box(M.sat, x + a * (w / 2 - 0.05), 0, z + b * (d / 2 - 0.05), 0.04, 0.72, 0.04); wall(x, 0, z, w, 0.77, d); };
    table(-4.35, 83.3, 0.6, 1.3), box(M.go, -4.07, 0.24, 83.3, 0.03, 0.48, 1.2);
    box(dye("matte", "#8a3f35"), -4.35, 0.77, 83.6, 0.24, 0.07, 0.32), box(dye("matte", "#f3efe2"), -4.35, 0.84, 83.62, 0.22, 0.03, 0.3), tube(M.trang, -4.3, 0.77, 82.95, 0.04, 0.034, 0.1), box(M.than, -4.4, 0.77, 83.2, 0.24, 0.015, 0.34), box(M.than, -4.52, 0.78, 83.2, 0.012, 0.22, 0.34, { rz: 0.2 });
    // Bàn sinh viên: ba dãy, bốn hàng. Bàn của bạn ở hàng hai, dãy giữa
    for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) {
      const x = -2.1 + r * 1.62, z = 79.45 + q * 1.86, mine = r === 1 && q === 1;
      box(M.go, x, 0.72, z, 0.46, 0.04, 1.22), box(M.goSang, x + 0.02, 0.52, z, 0.38, 0.02, 1.14), box(M.goSang, x + 0.62, 0.42, z, 0.3, 0.04, 1.18);
      for (const s of [-1, 1]) { rod(M.sat, [x - 0.18, 0, z + s * 0.52], [x - 0.18, 0.72, z + s * 0.52], 0.018, 6), rod(M.sat, [x + 0.18, 0, z + s * 0.52], [x + 0.18, 0.72, z + s * 0.52], 0.018, 6), rod(M.sat, [x - 0.18, 0.05, z + s * 0.52], [x + 0.74, 0.05, z + s * 0.52], 0.014, 6); for (const a of [0.5, 0.74]) rod(M.sat, [x + a, 0, z + s * 0.5], [x + a, 0.42, z + s * 0.5], 0.016, 6); }
      wall(x + 0.2, 0, z, 0.94, 0.77, 1.22);
      const hue = ["#2f78c4", "#d8453f", "#48a35b", "#f0b93a", "#8d5bb0"];
      for (const s of mine ? [0] : (r * 3 + q) % 4 === 3 ? [] : [-0.3, 0.3]) {
        const c = hue[(r * 2 + q + (s > 0 ? 1 : 0)) % 5];
        if (mine || paint() < 0.6) box(dye("matte", "#fbf8ee"), x, 0.762, z + s, 0.24, 0.012, 0.36), box(dye("matte", c), x, 0.758, z + s, 0.25, 0.006, 0.37), [-0.09, 0.09].forEach((u) => { for (let i = 0; i < 5; i++) box(dye("matte", "#a9bdd4"), x - 0.08 + i * 0.04, 0.7735, z + s + u, 0.004, 0.001, 0.14); });
        else box(dye("matte", c), x, 0.762, z + s, 0.2, 0.03, 0.27);
        rod(dye("gloss", c), [x + 0.1, 0.772, z + s + 0.24], [x - 0.04, 0.772, z + s + 0.27], 0.006, 5);
      }
      if ((r + q) % 3 === 0) box(dye("cloth", hue[(r + q * 2) % 5]), x + 0.86, 0, z + 0.4, 0.18, 0.42, 0.32);
    }
    // Cửa sổ vách sau, tủ đồ, góc học tập
    for (const x of [-2.2, 0.8, 3]) paintedWindow(x, 0.98, z1 - 0.2, x * 3);
    box(M.goToi, x1 - 0.35, 0, 83.6, 0.44, 1.7, 1.2, { solid: true });
    for (const s of [-1, 1]) box(M.goSang, x1 - 0.58, 0.1, 83.6 + s * 0.29, 0.02, 1.5, 0.54), ball(M.dong, x1 - 0.61, 0.9, 83.6 + s * 0.05, 0.018);
    sign([["NỘI QUY LỚP", 1.3], ["Đi đúng giờ. Để máy chế độ rung.", 0.8], ["Ngủ thì đừng ngáy.", 0.8]], x1 - 0.12, 1.8, 81.2, 1.5, 0.84, WEST_, { bg: "#fdf6dc", fg: "#24413a", lit: false });
    sign([["SƠ ĐỒ LỚP", 1.2], ["▪ ▪ ▪ ▪", 1, "#2f78c4"], ["▪ ★ ▪ ▪", 1, "#d8453f"], ["▪ ▪ ▪ ▪", 1, "#2f78c4"]], x1 - 0.12, 1.8, 79.5, 0.9, 0.84, WEST_, { bg: "#ffffff", fg: "#24413a", lit: false });
    kit.shade = 1;
    for (const x of [-2.6, 1.4]) for (const z of [79.9, 82.7]) light(x, G - 0.22, z, 1.4, 1);
    fan(-0.8, G - 0.12, 80.2), fan(-0.8, G - 0.12, 82.4);
    ROOMS.push({ x0, x1, z0, z1, lamp: [-1, 3, 81.3], lop: true });
    thing("Vô chỗ ngồi học", [-0.1, 0.4, 81.3], [1.1, 0.9, 1.3], "", "classInfo");
    thing("Đọc nội quy lớp", [x1 - 0.14, 1.3, 81.2], [0.2, 1, 1.5], "noiquy");
  }

  // ---------- Thư viện ----------

  function thuVien() {
    const x0 = west + 0.2, z1 = end - 0.2, B = H.frame((x0 - 12.1) / 2, z1, NORTH), wide = -12.1 - x0;
    kit.shade = 0.98;
    // Kệ sách sát vách sau, và hai kệ đứng giữa phòng
    const books = (F, u0, u1, y, d) => { for (let u = u0; u < u1 - 0.05; ) { const w = R(0.07, 0.036); F.box(H.pick(H.WRAPS), u + w / 2, y, d, w - 0.004, R(0.34, 0.24), 0.2, { rz: paint() < 0.06 ? 0.14 : 0 }), (u += w); } };
    const bookcase = (F, w, rows = 5) => {
      F.box(M.goToi, 0, 0, 0.02, w, 0.1 + rows * 0.42, 0.04);
      for (let i = 0; i <= rows; i++) F.box(M.goToi, 0, 0.08 + i * 0.42, 0.16, w, 0.035, 0.28), i < rows && books(F, -w / 2 + 0.05, w / 2 - 0.05, 0.115 + i * 0.42, 0.16);
      for (const s of [-1, 1]) F.box(M.goToi, s * w / 2, 0, 0.16, 0.04, 0.12 + rows * 0.42, 0.3);
      F.wall(0, 0, 0.16, w, 2.1, 0.32);
    };
    bookcase(B, wide - 0.6, 6);
    for (const x of [-19.2, -16.6]) for (const s of [-1, 1]) bookcase(H.frame(x, 81.9, s > 0 ? EAST_ : WEST_), 2.2, 4);
    for (const [x, t] of [[-19.2, "TRUYỆN"], [-16.6, "KHOA HỌC"]]) sign([[t, 1]], x, 2.02, 80.75, 0.7, 0.2, NORTH, { bg: "#2f6b52", fg: "#ffffff", lit: false, frame: false });
    // Bàn đọc có đèn chao xanh
    for (const [x, z] of [[-18.6, 79.3], [-13.7, 81.8]]) {
      const w = x < -15 ? 2 : 0.9, d = x < -15 ? 0.7 : 1.9;
      box(M.go, x, 0.72, z, w, 0.05, d), wall(x, 0, z, w, 0.77, d);
      for (const a of [-1, 1]) for (const b of [-1, 1]) box(M.goToi, x + a * (w / 2 - 0.06), 0, z + b * (d / 2 - 0.06), 0.06, 0.72, 0.06);
      tube(M.dong, x, 0.77, z, 0.07, 0.09, 0.03, { sides: 18 }), rod(M.dong, [x, 0.8, z], [x, 1.1, z], 0.012), add(dye("gloss", "#2f8f5a"), new THREE.CylinderGeometry(0.07, 0.13, 0.12, 20, 1, true), place(x, 1.14, z)), ball(M.den1, x, 1.11, z, 0.045);
      box(dye("matte", "#fbf8ee"), x + 0.25, 0.77, z + (d > 1 ? 0.45 : 0.05), 0.3, 0.02, 0.22, { ry: 0.3 }), box(H.WRAPS[2], x - 0.26, 0.77, z - (d > 1 ? 0.5 : 0), 0.18, 0.05, 0.25, { ry: -0.2 }), box(H.WRAPS[5], x - 0.25, 0.82, z - (d > 1 ? 0.5 : 0), 0.17, 0.04, 0.24, { ry: 0.1 });
    }
    for (const [x, z] of [[-14.5, 81.3], [-14.5, 82.3]]) stool(x, z, M.go);
    H.plantIn(-12.6, 84), H.plantIn(-20.5, 78.6);
    sign([["SUỴT", 1.4], ["Sách đang ngủ", 0.7]], -12.13, 1.9, 82, 1.2, 0.6, WEST_, { bg: "#fdf6dc", fg: "#2f6b52", lit: false });
    kit.shade = 1;
    for (const x of [-19, -15]) for (const z of [79.6, 82.6]) light(x, G - 0.22, z);
    fan(-17.9, G - 0.12, 79.6);
    ROOMS.push({ x0: west, x1: -12, z0: back, z1: end, lamp: [-16.5, 3, 80], tv: true });
    thing("Lật sách thư viện", [-17.9, 0.3, 81.9], [3.6, 1.6, 2.4], "thuvien");
  }

  // ---------- Căn tin sau lưng dãy tiệm ----------

  function canTin() {
    const x0 = 5.6, x1 = 13.6, z0 = 59.4, z1 = 66.4, mid = (x0 + x1) / 2, zc = (z0 + z1) / 2;
    box(dye("cementTile", "#ffffff", 0.5), mid, -0.098, zc, x1 - x0, 0.106, z1 - z0);
    for (const x of [x0 + 0.2, mid, x1 - 0.2]) for (const z of [z0 + 0.2, z1 - 0.2]) tube(white, x, 0, z, 0.1, 0.1, 2.9, { sides: 14 }), box(M.gachDo, x, 0, z, 0.3, 0.4, 0.3), wall(x, 0, z, 0.3, 2.8, 0.3);
    for (const s of [-1, 1]) box(tile, mid, 3.3, zc + s * 1.85, x1 - x0 + 0.9, 0.08, 4.1, { rx: s * 0.24 });
    box(tileOld, mid, 3.78, zc, x1 - x0 + 0.95, 0.12, 0.26), box(M.goToi, mid, 2.86, z0 + 0.2, x1 - x0, 0.14, 0.14), box(M.goToi, mid, 2.86, z1 - 0.2, x1 - x0, 0.14, 0.14);
    sign([["CĂN TIN", 1.4], ["Mì trứng, trà tắc, chỗ ngồi mát", 0.7]], mid, 3.12, z1 + 0.42, 3.2, 0.7, SOUTH, { bg: "#c4573d", fg: "#fff3cf" });
    box(M.goToi, x0 - 0.05, 2.22, zc, 0.08, 0.56, 2.08);
    sign([["CĂN TIN", 1]], x0 - 0.12, 2.5, zc, 2, 0.5, WEST_, { bg: "#c4573d", fg: "#fff3cf" });
    // Quầy ở vách đông, nồi mì, bình trà
    const F = H.frame(x1 - 0.5, zc, WEST_);
    F.box(M.goSang, 0, 0, 0.9, 3.8, 0.9, 0.5), F.box(M.inox, 0, 0.9, 0.9, 3.9, 0.05, 0.62), F.wall(0, 0, 0.6, 3.9, 0.96, 1.2), F.box(M.kem, 0, 0, -0.2, 5, 2.7, 0.1);
    for (const y of [1.3, 1.75, 2.2]) F.box(M.go, 0, y, -0.02, 4, 0.03, 0.26), H.rack(F, -1.95, 1.95, y + 0.03, 0, 0.26);
    F.tube(M.inox, -1.1, 0.95, 0.88, 0.2, 0.18, 0.3, { sides: 22 }), F.tube(M.inox, -0.5, 0.95, 0.88, 0.2, 0.18, 0.24, { sides: 22 });
    for (const [u, c] of [[0.5, "#e0a02c"], [0.86, "#c4573d"], [1.22, "#6b8f3a"]]) F.tube(M.kinh, u, 0.95, 0.88, 0.13, 0.13, 0.42, { sides: 20 }), F.tube(dye("gloss", c), u, 0.96, 0.88, 0.12, 0.12, 0.3, { sides: 20 }), F.tube(M.do, u, 1.37, 0.88, 0.135, 0.135, 0.04, { sides: 20 });
    H.menu(H.frame(x1 - 2.3, z1 - 0.7, SOUTH), 0, 0, [["HÔM NAY", 1.2], ["Mì trứng 15K", 1], ["Bánh mì ốp la 18K", 1], ["Trà tắc 8K", 1]]);
    // Bàn inox, ghế nhựa
    for (const [x, z] of [[7.3, 61.1], [7.3, 64.7], [10.2, 61.1], [10.2, 64.7]]) {
      box(M.inox, x, 0.7, z, 1.2, 0.04, 0.7), wall(x, 0, z, 1.2, 0.75, 0.7);
      for (const a of [-1, 1]) for (const b of [-1, 1]) rod(M.inox, [x + a * 0.54, 0, z + b * 0.3], [x + a * 0.54, 0.7, z + b * 0.3], 0.016, 6);
      tube(M.do, x, 0.74, z, 0.045, 0.04, 0.14, { sides: 14 }); for (let i = 0; i < 6; i++) rod(M.goSang, [x + (i % 3) * 0.014 - 0.014, 0.8, z], [x + (i % 3) * 0.03 - 0.03, 1.0, z + (i > 2 ? 0.02 : -0.02)], 0.004, 4);
      for (const [a, b] of [[-0.35, 0.62], [0.35, 0.62], [-0.35, -0.62], [0.35, -0.62]]) stool(x + a, z + b, [M.xanhNhua, M.do, M.vangTuoi][Math.round(x + z + a) % 3]);
    }
    tube(M.trang, 7.05, 0.74, 61.15, 0.12, 0.07, 0.07, { sides: 20 }), tube(dye("matte", "#e0a44a"), 7.05, 0.79, 61.15, 0.1, 0.09, 0.015, { sides: 20 });
    for (const x of [7.4, 11.6]) light(x, 2.8, zc);
    ROOMS.push({ x0, x1, z0, z1, lamp: [mid, 2.6, zc] });
    thing("Gọi mì trứng 15K", [x1 - 1.4, 0.8, zc], [0.7, 0.9, 2.6], "mitrung");

    // Bàn bóng bàn dưới bóng cây
    const px = 8.4, pz = 71.2;
    box(dye("gloss", "#1f6a8c"), px, 0.74, pz, 2.74, 0.04, 1.52), box(M.trang, px, 0.781, pz, 2.74, 0.002, 0.03), wall(px, 0, pz, 2.74, 0.8, 1.52);
    for (const s of [-1, 1]) box(M.trang, px, 0.781, pz + s * 0.74, 2.74, 0.002, 0.03), box(M.trang, px + s * 1.355, 0.781, pz, 0.03, 0.002, 1.52), box(M.sat, px + s * 0.9, 0, pz, 0.08, 0.74, 1.2);
    box(dye("cloth", "#25272a"), px, 0.78, pz, 0.02, 0.15, 1.7), box(M.trang, px, 0.92, pz, 0.024, 0.02, 1.7);
    for (const [a, b, c] of [[-0.9, 0.3, "#c2353c"], [1, -0.35, "#25272a"]]) tube(dye("matte", c), px + a, 0.782, pz + b, 0.08, 0.08, 0.012, { sides: 20 }), box(M.goSang, px + a + 0.11, 0.782, pz + b, 0.1, 0.014, 0.028);
    ball(M.trang, px + 0.4, 0.8, pz + 0.2, 0.02);
    thing("Đánh bóng bàn", [px, 0.6, pz], [2.8, 0.5, 1.6], "bongban");
  }

  const out = {};
  // Lá cờ bay: tấm lưới nhỏ, mỗi khung hình uốn lại theo sóng
  const cloth = new THREE.PlaneGeometry(1.9, 1.26, 14, 6), flagMap = Scenery.texture(300, 200, (c) => {
    c.fillStyle = "#da251d", c.fillRect(0, 0, 300, 200), (c.fillStyle = "#ffdf2b"), c.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i * PI) / 5 - PI / 2, r = i % 2 ? 23 : 60; c.lineTo(150 + Math.cos(a) * r, 100 + Math.sin(a) * r); }
    c.fill();
  });
  const flag = new THREE.Mesh(cloth, new THREE.MeshLambertMaterial({ map: flagMap, side: THREE.DoubleSide }));
  flag.position.set(gx + 1.0, 7.5, 67.4), scene.add(flag);

  yard(), kit.flush();
  const from = scene.children.length;
  block(), tower(), kit.flush();
  lop(), thuVien(), canTin(), kit.flush();
  const inside = scene.children.slice(from).filter((o) => o.isGroup);

  // Viết lên bảng: dòng đầu là tên môn, các dòng sau là nội dung
  out.write = (title, lines = []) => {
    const { c, map } = out.board;
    c.fillStyle = "#2a5547", c.fillRect(0, 0, 1024, 390);
    c.fillStyle = "rgb(255 255 255 / 0.035)";
    for (let i = 0; i < 26; i++) c.fillRect((i * 173) % 1024, (i * 67) % 390, 180, 7);
    (c.textBaseline = "middle"), (c.textAlign = "center"), (c.fillStyle = "#fdf6dc");
    const write = (t, y, size) => { do c.font = `700 ${size}px "Segoe Print", "Comic Sans MS", cursive`; while (c.measureText(t).width > 940 && (size *= 0.94) > 10); c.fillText(t, 512, y); };
    write(title, 62, 60), (c.strokeStyle = "#f0c95c"), (c.lineWidth = 4), c.beginPath(), c.moveTo(250, 108), c.quadraticCurveTo(512, 118, 780, 104), c.stroke();
    lines.forEach((t, i) => ((c.fillStyle = i % 2 ? "#ffe08a" : "#e9f5ee"), write(t, 168 + i * 72, 44)));
    map.needsUpdate = true;
  };
  out.write("Chào mừng tân sinh viên", ["Lớp A1, Đại học Ven Sông", "Tuần này ba buổi, nhớ đi đủ"]);
  let seen = true;
  out.update = (dt, t, you) => {
    const near = you.z > 50;
    if (near !== seen) (seen = near), inside.forEach((g) => (g.visible = near));
    if (!near) return;
    const p = cloth.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 0.95) / 1.9; p.setZ(i, Math.sin(t * 4.2 - u * 7 + p.getY(i)) * 0.13 * u); }
    (p.needsUpdate = true), cloth.computeVertexNormals();
    for (const g of spin) g.rotation.y += dt * 5;
    out.hands[0].rotation.z = -(out.hour ?? 7.25) * (PI / 6), (out.hands[1].rotation.z = -((out.hour ?? 7.25) % 1) * PI * 2);
  };
  return out;
}
