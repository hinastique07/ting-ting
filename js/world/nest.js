// Đồ đạc trong phòng số 04 của nhân vật chính: bảng chi tiêu, kệ sách, đồng hồ, góc bếp, đàn, giày dép...
// Tường, giường, bàn nằm bên alley.js. File này chỉ bày thêm đồ, chừa trống lối đi từ cửa tới bàn và tới giường.
// Phòng từ x = -7,2 tới -2,4 và z = 17 tới 23.

function buildNest(scene, { kit, sign }) {
  const { M, dye, makeBatch } = Scenery;
  const { box, tube, ball, rod, add, place, wall, leaves, blade } = kit;
  const PI = Math.PI, NORTH = PI, SOUTH = 0, EAST_ = PI / 2, WEST_ = -PI / 2;
  const c = (color) => dye("matte", color), gloss = (color) => dye("gloss", color), cloth = (color) => dye("cloth", color);
  const things = [], thing = (label, at, size, arg, act = "toy") => things.push({ label, at, size, arg, act });
  // Nặn một món nằm nghiêng: mọi khối bên trong đặt theo chân của nó
  const on = (base) => (mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => add(mat, geo, base.clone().multiply(place(x, y, z, rx, ry, rz)));
  const cyl = (a, b, h, n = 24, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
  const PLASTIC = ["#d8453f", "#2f78c4", "#f0b93a", "#48a35b", "#8d5bb0", "#e58fb0", "#3a6b6b", "#c98a4a"];

  // Chậu cây nhỏ, lá mọng xòe quanh tâm
  function sprout(x, y, z, pot, k = 1) {
    tube(gloss(pot), x, y, z, 0.05 * k, 0.036 * k, 0.075 * k, { sides: 20 }), tube(gloss(pot), x, y + 0.066 * k, z, 0.054 * k, 0.054 * k, 0.014 * k, { sides: 20 }), tube(M.nau, x, y + 0.072 * k, z, 0.044 * k, 0.044 * k, 0.008, { sides: 16 });
    for (let i = 0; i < 13; i++) { const a = i * 2.4, up = 0.35 + i * 0.1; blade(dye("blade", i % 3 ? "#5c9a45" : "#7dba4e"), [x, y + 0.074 * k, z], [Math.cos(a), up, Math.sin(a)], (0.085 - i * 0.002) * k, 0.03 * k, 0.1); }
  }

  // ---------- Bảng chi tiêu và đồng hồ ----------

  function onTheWalls() {
    // Bảng nút bần: mỗi tháng tiền đi đâu, mỗi tuần được tiêu vặt bao nhiêu
    const x = -2.5, y = 1.74, z = 20.45;
    box(M.goSang, x, y - 0.35, z, 0.03, 0.7, 0.92), box(c("#c99a62"), x - 0.012, y - 0.32, z, 0.02, 0.64, 0.86);
    sign([["TIỀN MỖI THÁNG", 1.25, "#b8323a"], ["phòng 1.500K", 1], ["ăn uống 2.200K", 1], ["điện nước, đi lại 700K", 1]], x - 0.026, y + 0.02, z - 0.16, 0.48, 0.46, WEST_, { bg: "#fdfaf0", fg: "#2b3a55", lit: false, frame: false, hand: true, weight: 700, sharp: 900 });
    sign([["TIÊU VẶT", 1], ["100K", 1.8, "#b8323a"], ["một tuần thôi!", 0.9]], x - 0.026, y + 0.1, z + 0.25, 0.27, 0.29, WEST_, { bg: "#ffe98a", fg: "#5a4708", lit: false, frame: false, hand: true, tilt: 0.05, sharp: 1000 });
    sign([["9H GỌI MẸ", 1]], x - 0.026, y - 0.18, z + 0.25, 0.25, 0.13, WEST_, { bg: "#bfe6d2", fg: "#1d4d33", lit: false, frame: false, hand: true, tilt: -0.04, sharp: 1000 });
    for (const [dy, dz, m] of [[0.22, -0.16, M.do], [0.225, 0.25, M.xanhNhua], [-0.13, 0.25, M.vangTuoi]]) ball(m, x - 0.034, y + dy, z + dz, 0.013);
    thing("Xem bảng chi tiêu", [x - 0.05, y - 0.35, z], [0.1, 0.7, 0.95], "", "budgetBoard");

    // Đồng hồ treo tường, kim chạy theo giờ trong game
    const cx = -3.98, cy = 2.2, cz = 17.1;
    add(gloss("#c2353c"), cyl(0.165, 0.165, 0.03, 36), place(cx, cy, cz, PI / 2)), add(M.trang, cyl(0.145, 0.145, 0.034, 36), place(cx, cy, cz, PI / 2));
    for (let i = 0; i < 12; i++) { const a = (i * PI) / 6, long = i % 3 ? 0.014 : 0.028; add(M.than, new THREE.BoxGeometry(0.007, long, 0.002), place(cx + Math.sin(a) * (0.13 - long / 2), cy + Math.cos(a) * (0.13 - long / 2), cz + 0.0185, 0, 0, -a)); }
    const hand = (long, wide, dz, mat) => { const g = new THREE.Group(), m = makeBatch(g); g.position.set(cx, cy, cz + dz), m.add(mat, new THREE.BoxGeometry(wide, long, 0.003), m.place(0, long / 2 - 0.015, 0)), m.flush(), scene.add(g); return g; };
    const hour = hand(0.085, 0.012, 0.021, M.than), minute = hand(0.125, 0.008, 0.0245, M.than);
    ball(M.do, cx, cy, cz + 0.026, 0.009);
    thing("Coi đồng hồ", [cx, cy - 0.18, cz + 0.02], [0.36, 0.36, 0.1], "dongho");

    // Giấy nhớ trên bàn học
    [["đừng tin link lạ", "#ffd9e2", -5.02, 1.29], ["mua dầu gội", "#cfe6ff", -4.79, 1.28]].forEach(([text, bg, a, b], i) => sign([[text, 1]], a, b, 17.092, 0.17, 0.13, SOUTH, { bg, fg: "#33443f", lit: false, frame: false, hand: true, weight: 700, tilt: i * 0.1 - 0.05, sharp: 900 }));
    // Dây đèn nhỏ dọc hai bức tường
    const HUES = [M.den1, gloss("#ffb3a0"), M.den1, gloss("#a9dcec"), M.den1, gloss("#ffe08a")];
    const string = (a, b, n, sag) => {
      const at = (t) => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? Math.abs(Math.sin(t * PI * 3)) * sag : 0));
      for (let i = 0; i < n; i++) { const p = at(i / n), q = at((i + 1) / n); rod(M.xanhLa, p, q, 0.0035, 4), rod(M.xanhLa, q, [q[0], q[1] - 0.028, q[2]], 0.005, 5), ball(HUES[i % 6], q[0], q[1] - 0.042, q[2], 0.0165, 1.3); }
    };
    string([-7.16, 2.66, 17.1], [-2.6, 2.66, 17.1], 30, 0.11), string([-7.17, 2.66, 17.2], [-7.17, 2.66, 22.8], 36, 0.11);
    // Công tắc và ổ điện
    for (const [px, py, pz, f] of [[-2.485, 1.2, 21.12, 0], [-4.45, 0.32, 17.106, 1]]) box(M.trang, px, py, pz, f ? 0.12 : 0.012, 0.08, f ? 0.012 : 0.08), box(c("#dfe3df"), px - (f ? 0 : 0.008), py + 0.02, pz + (f ? 0.008 : 0), f ? 0.03 : 0.008, 0.04, f ? 0.008 : 0.03);

    return (minutes) => { minute.rotation.z = (-minutes / 60) * PI * 2, hour.rotation.z = (-minutes / 720) * PI * 2; };
  }

  // ---------- Bàn học, kệ sách, bệ cửa sổ ----------

  function studyCorner() {
    const top = 0.745;
    // Ly bút, chuột, bình nước, tai nghe, cục tẩy, máy tính bỏ túi
    tube(gloss("#e58fb0"), -5.24, top, 17.66, 0.036, 0.034, 0.095, { sides: 20 });
    [["#2f78c4", -0.012, 0.01, 0.14], ["#d8453f", 0.014, 0.004, 0.155], ["#f0b93a", 0, -0.014, 0.17], ["#25272a", -0.016, -0.01, 0.13]].forEach(([k, a, b, h]) => (rod(gloss(k), [-5.24 + a * 0.5, top + 0.03, 17.66 + b * 0.5], [-5.24 + a * 2, top + h, 17.66 + b * 2], 0.0045, 7), ball(M.trang, -5.24 + a * 2, top + h, 17.66 + b * 2, 0.005)));
    ball(M.than, -4.52, top + 0.012, 17.5, 0.026, 0.62, 0.95, 1.55), rod(M.xam, [-4.52, top + 0.027, 17.468], [-4.52, top + 0.028, 17.48], 0.004, 6);
    tube(gloss("#3a8f86"), -5.09, top, 17.74, 0.034, 0.034, 0.17, { sides: 22 }), tube(M.inox, -5.09, top + 0.17, 17.74, 0.027, 0.031, 0.022, { sides: 22 }), tube(M.than, -5.09, top + 0.192, 17.74, 0.024, 0.024, 0.026, { sides: 18 });
    box(M.trang, -4.96, top, 17.79, 0.035, 0.014, 0.02), box(M.xanhNhua, -4.944, top, 17.79, 0.014, 0.015, 0.021);
    box(c("#3b4048"), -4.2, top, 17.74, 0.075, 0.012, 0.13, { ry: 0.12 }), box(c("#b9cdb4"), -4.206, top + 0.012, 17.693, 0.058, 0.002, 0.026, { ry: 0.12 });
    for (let i = 0; i < 12; i++) box(i % 4 === 3 ? M.cam : M.trang, -4.222 + (i % 4) * 0.0165, top + 0.012, 17.728 + Math.floor(i / 4) * 0.021, 0.011, 0.004, 0.013, { ry: 0.12 });
    // Dây sạc chạy từ laptop xuống ổ điện, thùng rác đầy giấy vò
    const cord = [[-4.57, top + 0.01, 17.42], [-4.52, top + 0.008, 17.2], [-4.48, 0.5, 17.13], [-4.45, 0.36, 17.118]];
    for (let i = 0; i < 3; i++) rod(M.than, cord[i], cord[i + 1], 0.0045, 6);
    add(c("#5f6b73"), cyl(0.13, 0.1, 0.27, 22, true), place(-5.12, 0.135, 17.4)), add(c("#4c565d"), cyl(0.125, 0.1, 0.26, 22, true).scale(-1, 1, 1), place(-5.12, 0.137, 17.4)), tube(c("#4c565d"), -5.12, 0, 17.4, 0.1, 0.1, 0.012), add(c("#5f6b73"), new THREE.TorusGeometry(0.13, 0.007, 6, 26), place(-5.12, 0.27, 17.4, PI / 2));
    [[-0.04, 0.23, 0.02], [0.05, 0.24, -0.03], [0.01, 0.27, 0.05], [0.24, 0.035, 0.16]].forEach(([a, b, d]) => add(M.giay, new THREE.IcosahedronGeometry(0.043, 0), place(-5.12 + a, b, 17.4 + d, a * 20, b * 9, d * 14)));

    // Kệ sách thấp cạnh cửa sổ
    const bx = -3.18, bz = 17.23, w = 0.78, h = 0.92, d = 0.27;
    for (const s of [-1, 1]) box(M.goSang, bx + s * (w / 2 - 0.012), 0, bz, 0.024, h, d);
    for (const y of [0.05, 0.34, 0.63, h - 0.012]) box(M.goSang, bx, y, bz, w - 0.03, 0.022, d);
    box(M.go, bx, 0.05, bz - d / 2 + 0.008, w - 0.03, h - 0.06, 0.012), wall(bx, 0, bz, w, h, d);
    let seed = 7; const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const [y, from, to] of [[0.072, -0.35, 0.05], [0.362, -0.35, 0.34], [0.652, -0.35, 0.02]]) {
      for (let u = from; u < to; ) { const t = 0.018 + next() * 0.02, tall = 0.17 + next() * 0.055; box(cloth(PLASTIC[Math.floor(next() * 8)]), bx + u + t / 2, y, bz + 0.02, t - 0.002, tall, 0.17), box(M.giay, bx + u + t / 2, y + tall * 0.72, bz + 0.106, t * 0.7, tall * 0.1, 0.002); u += t; }
    }
    // Mấy cuốn nằm ngang, hộp bánh đựng đồ linh tinh
    [["#d8453f", 0.2], ["#48a35b", 0.17], ["#f3e2b8", 0.19]].forEach(([k, a], i) => box(cloth(k), bx + 0.2, 0.652 + i * 0.031, bz + 0.02, 0.24, 0.029, a, { ry: i * 0.12 - 0.1 }));
    tube(gloss("#2f6ac0"), bx + 0.21, 0.072, bz + 0.02, 0.115, 0.115, 0.09, { sides: 30 }), tube(gloss("#e9d08a"), bx + 0.21, 0.155, bz + 0.02, 0.12, 0.12, 0.022, { sides: 30 });
    // Trên nóc kệ: heo đất, chậu cây, cái loa nhỏ
    const px = bx - 0.21, py = h + 0.01, pig = gloss("#e8747c"), dark = gloss("#b8434f");
    ball(pig, px, py + 0.075, bz, 0.07, 1, 1.3, 1), ball(pig, px + 0.085, py + 0.09, bz, 0.045), add(dark, cyl(0.02, 0.022, 0.016, 18), place(px + 0.131, py + 0.086, bz, 0, 0, PI / 2));
    for (const s of [-1, 1]) {
      add(pig, new THREE.ConeGeometry(0.018, 0.03, 10), place(px + 0.075, py + 0.135, bz + s * 0.026, s * 0.35)), ball(M.than, px + 0.118, py + 0.105, bz + s * 0.022, 0.0055), ball(M.than, px + 0.14, py + 0.086, bz + s * 0.008, 0.0035);
      for (const a of [-0.045, 0.045]) tube(pig, px + a, py, bz + s * 0.036, 0.017, 0.015, 0.03, { sides: 12 });
    }
    box(M.than, px - 0.005, py + 0.1445, bz, 0.04, 0.003, 0.007), add(pig, new THREE.TorusGeometry(0.014, 0.0045, 6, 14), place(px - 0.095, py + 0.085, bz));
    thing("Lắc con heo đất", [px, h, bz], [0.3, 0.2, 0.22], "heodat");
    sprout(bx + 0.03, h + 0.01, bz + 0.02, "#f3f1ea", 1.25);
    box(M.than, bx + 0.25, h + 0.01, bz, 0.13, 0.17, 0.11), add(c("#5b626a"), cyl(0.04, 0.04, 0.006, 24), place(bx + 0.25, h + 0.068, bz + 0.056, PI / 2)), add(c("#5b626a"), cyl(0.018, 0.018, 0.006, 18), place(bx + 0.25, h + 0.142, bz + 0.056, PI / 2)), ball(M.inox, bx + 0.25, h + 0.068, bz + 0.058, 0.014, 1, 1, 0.4);

    // Bệ cửa sổ có ba chậu nhỏ
    sprout(-2.5, 1.01, 18.24, "#d8644a"), sprout(-2.5, 1.01, 18.42, "#f0b93a", 0.8), sprout(-2.5, 1.01, 19.36, "#3a8f86", 1.05);
    thing("Tưới mấy chậu cây", [-2.52, 0.98, 18.34], [0.2, 0.24, 0.5], "tuoicay");
  }

  // ---------- Quanh giường ----------

  function bedSide() {
    const x0 = -7.2, bx = x0 + 0.65;
    // Hai thùng nhựa đẩy gầm giường
    [[17.72, "#5f93c4"], [18.36, "#d98ba0"]].forEach(([z, k]) => { box(gloss(k), bx + 0.16, 0.02, z, 0.72, 0.21, 0.5), box(M.trang, bx + 0.16, 0.23, z, 0.76, 0.026, 0.54), box(M.trang, bx + 0.53, 0.13, z, 0.014, 0.035, 0.16); });
    // Khăn tắm vắt lan can tầng trên
    for (let i = 0; i < 7; i++) box(cloth(i % 2 ? "#f3f1ea" : "#4f9d94"), bx + 0.5, 1.7, 17.44 + i * 0.045, 0.062, 0.42, 0.045);
    // Gấu bông và cuốn truyện mở dở trên giường dưới
    const [gx, gy, gz] = [bx - 0.27, 0.6, 17.86], fur = cloth("#b98350"), light = cloth("#ecd2a6");
    ball(fur, gx, gy + 0.08, gz, 0.075, 1.05, 1, 0.9), ball(light, gx + 0.035, gy + 0.078, gz + 0.025, 0.052), ball(fur, gx + 0.01, gy + 0.19, gz + 0.005, 0.062), ball(light, gx + 0.055, gy + 0.178, gz + 0.03, 0.025), ball(M.than, gx + 0.075, gy + 0.187, gz + 0.041, 0.008);
    for (const s of [-1, 1]) ball(fur, gx - s * 0.02, gy + 0.24, gz + s * 0.045, 0.022), ball(fur, gx + 0.07, gy + 0.03, gz + s * 0.055 + 0.02, 0.034, 0.9, 1.4, 0.9), ball(fur, gx + 0.045, gy + 0.11, gz + s * 0.075 + 0.01, 0.025, 1, 1.3), ball(M.than, gx + 0.058, gy + 0.205, gz + s * 0.024 + 0.012, 0.0065);
    const book = on(place(bx + 0.27, 0.625, 17.98, 0, 0.5, 0));
    for (const s of [-1, 1]) book(cloth("#2f6ac0"), new THREE.BoxGeometry(0.115, 0.006, 0.16), s * 0.057, 0, 0, 0, 0, s * 0.12), book(M.giay, new THREE.BoxGeometry(0.106, 0.012, 0.15), s * 0.055, 0.009, 0, 0, 0, s * 0.12);

    // Ba lô dựa chân giường: thân, nắp, túi trước, quai, dây kéo
    const pack = on(place(bx + 0.4, 0.02, 19.66, -0.1, 0.35, 0)), body = cloth("#3f6b57"), deep = cloth("#2f5344"), tan = cloth("#c98a4a");
    const pad = (mat, w, h, d, x, y, z) => pack(mat, new THREE.CapsuleGeometry(0.5, 0.35, 8, 24).scale(w, h / 1.35, d), x, y, z);
    pad(body, 0.32, 0.44, 0.2, 0, 0.22, 0), pad(deep, 0.25, 0.2, 0.1, 0, 0.14, 0.085), pad(body, 0.3, 0.15, 0.2, 0, 0.36, 0.012);
    pack(tan, new THREE.BoxGeometry(0.03, 0.13, 0.008), -0.06, 0.27, 0.112, -0.12), pack(tan, new THREE.BoxGeometry(0.03, 0.13, 0.008), 0.06, 0.27, 0.112, -0.12);
    for (const s of [-1, 1]) pack(M.dong, new THREE.BoxGeometry(0.036, 0.02, 0.01), s * 0.06, 0.235, 0.124), pack(deep, new THREE.TorusGeometry(0.13, 0.016, 8, 22, PI).scale(0.6, 1, 1), s * 0.075, 0.23, -0.09, 0, s * 0.5 + PI / 2, PI / 2);
    pack(M.dong, new THREE.TorusGeometry(0.105, 0.003, 5, 26, PI), 0, 0.12, 0.13), pack(deep, new THREE.TorusGeometry(0.035, 0.009, 8, 18, PI), 0, 0.43, -0.03);
    pack(gloss("#eab63a"), new THREE.SphereGeometry(0.02, 14, 10), 0.115, 0.3, 0.105); // móc khóa vịt vàng

    // Cây đàn dựng vách
    const g = on(place(-6.98, 0.03, 19.66, 0, EAST_ - 0.12, 0).multiply(place(0, 0, 0, -0.15))), wood = gloss("#c98a4a"), rim = gloss("#6b3a22");
    for (const [y, r, sx] of [[0.2, 0.19, 1], [0.45, 0.145, 1], [0.33, 0.128, 1]]) g(rim, cyl(r, r, 0.088, 34).scale(sx, 1, 1), 0, y, 0, PI / 2), g(wood, cyl(r - 0.008, r - 0.008, 0.092, 34).scale(sx, 1, 1), 0, y, 0, PI / 2);
    g(M.than, cyl(0.045, 0.045, 0.095, 26), 0, 0.37, 0, PI / 2), g(M.trang, new THREE.TorusGeometry(0.052, 0.004, 6, 28), 0, 0.37, 0.046), g(rim, new THREE.BoxGeometry(0.12, 0.022, 0.012), 0, 0.17, 0.05);
    g(rim, new THREE.BoxGeometry(0.046, 0.5, 0.026), 0, 0.76, 0.04), g(wood, new THREE.BoxGeometry(0.066, 0.13, 0.018), 0, 1.06, 0.03);
    for (let i = 0; i < 9; i++) g(M.inox, new THREE.BoxGeometry(0.046, 0.003, 0.003), 0, 0.98 - i * (0.058 - i * 0.0018), 0.054);
    for (let i = 0; i < 6; i++) g(M.inox, new THREE.BoxGeometry(0.0012, 0.86, 0.0012), -0.016 + i * 0.0064, 0.6, 0.058), g(M.trang, new THREE.SphereGeometry(0.009, 8, 6), (i % 2 ? 1 : -1) * 0.042, 1.02 + Math.floor(i / 2) * 0.036, 0.03);
    wall(-7.04, 0, 19.66, 0.28, 1.1, 0.4), thing("Gảy đàn", [-6.98, 0.05, 19.66], [0.34, 1.1, 0.46], "dan");

    // Thảm tròn giữa phòng
    [[0.82, "#3a6b6b"], [0.74, "#efe4c8"], [0.56, "#d8644a"], [0.42, "#efe4c8"], [0.24, "#eab63a"]].forEach(([r, k], i) => tube(cloth(k), -4.35, 0.02 + i * 0.0028, 19.75, r, r + 0.012, 0.006, { sides: 48 }));

    // Mâm nhựa trên chiếu: trà đá, bịch snack, mấy lá bài đang đánh dở
    const [mx, mz] = [-5.82, 20.12];
    for (const [a, b] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) rod(M.sat, [mx + a, 0.02, mz + b], [mx + a * 0.8, 0.21, mz + b * 0.8], 0.009, 7);
    tube(gloss("#c2353c"), mx, 0.21, mz, 0.24, 0.22, 0.02, { sides: 34 }), add(gloss("#a82830"), new THREE.TorusGeometry(0.24, 0.01, 7, 36), place(mx, 0.232, mz, PI / 2)), wall(mx, 0, mz, 0.4, 0.25, 0.4);
    for (const [a, b, fill] of [[-0.12, 0.07, 0.07], [0.11, -0.11, 0.035]]) tube(c("#b9793a"), mx + a, 0.234, mz + b, 0.031, 0.026, fill, { sides: 18 }), tube(M.kinh, mx + a, 0.232, mz + b, 0.036, 0.029, 0.1, { sides: 18 });
    const bag = on(place(mx + 0.09, 0.27, mz + 0.09, 0.1, -0.7, 0.2)); bag(gloss("#eab63a"), new THREE.SphereGeometry(1, 16, 10).scale(0.062, 0.078, 0.032)), bag(gloss("#d8453f"), new THREE.BoxGeometry(0.108, 0.02, 0.008), 0, 0.072, 0), bag(gloss("#d8453f"), new THREE.SphereGeometry(0.026, 12, 8).scale(1, 1, 0.4), 0, 0, 0.028);
    [[-0.05, -0.09, 0.2], [-0.02, -0.07, 0.55], [0.0, 0.0, -0.4], [-0.09, -0.02, 1.2]].forEach(([a, b, t], i) => (box(M.trang, mx + a, 0.231 + i * 0.0014, mz + b, 0.05, 0.0014, 0.072, { ry: t }), box(i % 2 ? M.do : M.than, mx + a, 0.2326 + i * 0.0014, mz + b, 0.013, 0.0006, 0.016, { ry: t + 0.7 })));

    // Sọt đồ giặt cạnh tủ vải
    const lx = -5.9, lz = 21.62;
    add(gloss("#5f93c4"), cyl(0.2, 0.155, 0.4, 30, true), place(lx, 0.2, lz)), add(gloss("#4a7aa6"), cyl(0.196, 0.152, 0.4, 30, true).scale(-1, 1, 1), place(lx, 0.2, lz)), add(gloss("#5f93c4"), new THREE.TorusGeometry(0.2, 0.012, 8, 34), place(lx, 0.4, lz, PI / 2)), wall(lx, 0, lz, 0.38, 0.45, 0.38);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 14; i++) { const a = (i * PI) / 7 + k * 0.2, r = 0.17 + k * 0.012; add(M.than, new THREE.CapsuleGeometry(0.008, 0.045, 3, 6), place(lx + Math.sin(a) * (r + 0.002), 0.09 + k * 0.1, lz + Math.cos(a) * (r + 0.002), 0, a)); }
    [["#d8453f", -0.06, 0.4, 0.04, 0.1], ["#f3f1ea", 0.07, 0.42, -0.03, 0.095], ["#3a4350", 0.02, 0.4, 0.09, 0.085], ["#eab63a", -0.03, 0.44, -0.08, 0.075]].forEach(([k, a, b, d, r]) => ball(cloth(k), lx + a, b, lz + d, r, 0.62, 1.15, 1));
    rod(cloth("#f3f1ea"), [lx + 0.13, 0.44, lz], [lx + 0.215, 0.33, lz + 0.02], 0.022, 10), ball(cloth("#f3f1ea"), lx + 0.215, 0.32, lz + 0.02, 0.026);
  }

  // ---------- Bếp và chỗ treo đồ ----------

  function shoe(x, y, z, turn, color, sole = "#f3f1ea") {
    const s = on(place(x, y, z, 0, turn, 0)), up = cloth(color);
    s(c(sole), new THREE.CapsuleGeometry(0.042, 0.15, 4, 14).scale(1, 1, 0.4), 0, 0.016, 0, PI / 2), s(up, new THREE.SphereGeometry(0.043, 16, 10).scale(1, 0.85, 1.5), 0, 0.04, 0.05), s(up, new THREE.SphereGeometry(0.044, 16, 12).scale(1, 1.25, 1.25), 0, 0.055, -0.055), s(M.than, cyl(0.03, 0.03, 0.01, 18).scale(1, 1, 1.35), 0, 0.1035, -0.052);
    for (let i = 0; i < 3; i++) s(M.trang, new THREE.BoxGeometry(0.044, 0.005, 0.007), 0, 0.078 - i * 0.004, 0.018 + i * 0.022, 0.25);
  }
  function sandal(x, y, z, turn, color) {
    const s = on(place(x, y, z, 0, turn, 0));
    s(cloth(color), new THREE.CapsuleGeometry(0.042, 0.15, 4, 14).scale(1, 1, 0.3), 0, 0.013, 0, PI / 2);
    for (const q of [-1, 1]) s(M.than, new THREE.CapsuleGeometry(0.007, 0.075, 3, 8), q * 0.02, 0.036, 0.025, 1.2, q * 0.45);
  }
  function kitchen() {
    const top = 0.71, front = 22.338;
    // Cửa tủ bếp, tay nắm, khăn lau
    for (const x of [-5.88, -5.22]) box(M.goSang, x, 0.07, front, 0.61, 0.55, 0.014), box(M.go, x, 0.12, front - 0.006, 0.5, 0.45, 0.01), ball(M.dong, x + (x < -5.5 ? 0.25 : -0.25), 0.44, front - 0.02, 0.014);
    for (let i = 0; i < 5; i++) box(cloth(i % 2 ? "#f3f1ea" : "#d8644a"), -5.12 + i * 0.036, 0.36, front - 0.022, 0.036, 0.25, 0.009);
    rod(M.inox, [-5.17, 0.61, front - 0.024], [-4.93, 0.61, front - 0.024], 0.006, 7);
    // Chai nước mắm, xì dầu, tương ớt, ống đũa, chồng tô
    const bottle = (x, z, r, h, color, cap, label) => { tube(gloss(color), x, top, z, r, r, h * 0.68, { sides: 18 }), tube(gloss(color), x, top + h * 0.68, z, r * 0.42, r, h * 0.14, { sides: 18 }), tube(gloss(color), x, top + h * 0.8, z, r * 0.4, r * 0.4, h * 0.12, { sides: 14 }), tube(gloss(cap), x, top + h * 0.9, z, r * 0.5, r * 0.5, h * 0.1, { sides: 14 }), tube(c(label), x, top + h * 0.2, z, r + 0.0015, r + 0.0015, h * 0.32, { sides: 18 }); };
    bottle(-5.72, 22.78, 0.032, 0.25, "#7a3b16", "#d8453f", "#f6e3a8"), bottle(-5.64, 22.76, 0.028, 0.21, "#2b1a14", "#eab63a", "#e8e3d2"), bottle(-5.67, 22.65, 0.026, 0.18, "#c8281f", "#3f9152", "#f3f1ea");
    tube(gloss("#3f7fb0"), -5.0, top, 22.8, 0.04, 0.036, 0.12, { sides: 20 });
    for (let i = 0; i < 9; i++) { const a = i * 2.4; rod(i % 2 ? M.go : M.goSang, [-5 + Math.cos(a) * 0.012, top + 0.02, 22.8 + Math.sin(a) * 0.012], [-5 + Math.cos(a) * 0.036, top + 0.225, 22.8 + Math.sin(a) * 0.036], 0.0036, 5); }
    for (let i = 0; i < 4; i++) add(gloss(i % 2 ? "#f3f1ea" : "#dfeaf0"), cyl(0.07, 0.036, 0.045, 28, true), place(-4.98, top + 0.024 + i * 0.017, 22.52)), add(gloss("#5b86b8"), new THREE.TorusGeometry(0.07, 0.0028, 5, 30), place(-4.98, top + 0.0465 + i * 0.017, 22.52, PI / 2));
    add(c("#eef0ec"), cyl(0.068, 0.036, 0.04, 28, true).scale(-1, 1, 1), place(-4.98, top + 0.077, 22.52));
    // Vá, sạn, vợt treo dưới kệ
    rod(M.inox, [-5.88, 1.2, 22.87], [-5.12, 1.2, 22.87], 0.006, 8);
    [-5.8, -5.62, -5.44, -5.26].forEach((x, i) => {
      rod(i % 2 ? M.goToi : M.than, [x, 1.19, 22.855], [x, 0.98, 22.855], 0.0075, 8);
      if (i === 0) ball(M.inox, x, 0.955, 22.84, 0.036, 0.75, 1, 0.7);
      if (i === 1) box(M.inox, x, 0.895, 22.855, 0.062, 0.09, 0.005);
      if (i === 2) add(M.inox, new THREE.TorusGeometry(0.04, 0.005, 6, 26), place(x, 0.94, 22.855)), add(c("#c9ced0"), new THREE.CircleGeometry(0.038, 24), place(x, 0.94, 22.856, 0, PI));
      if (i === 3) for (const q of [-0.018, 0, 0.018]) rod(M.inox, [x, 0.985, 22.855], [x + q, 0.9, 22.855], 0.004, 6);
    });
    // Nóc tủ lạnh: thùng mì, chậu cây
    box(c("#cf9a5b"), -6.93, 1.3, 22.62, 0.34, 0.2, 0.3), box(c("#e8d3a2"), -6.93, 1.3, 22.62, 0.06, 0.202, 0.302), sign([["MÌ GÓI", 1.2], ["để dành cuối tháng", 0.7]], -6.757, 1.4, 22.62, 0.26, 0.13, EAST_, { bg: "#fff6dc", fg: "#b8323a", lit: false, frame: false, sharp: 900 }), sprout(-6.72, 1.3, 22.37, "#8d5bb0", 0.95);
    // Bình nước 20 lít có vòi bơm
    const jx = -4.62, jz = 22.72, blue = gloss("#8cc2e2");
    tube(blue, jx, 0, jz, 0.135, 0.135, 0.34, { sides: 30 }), tube(blue, jx, 0.34, jz, 0.05, 0.135, 0.07, { sides: 30 }), tube(blue, jx, 0.41, jz, 0.034, 0.04, 0.035, { sides: 20 });
    for (const y of [0.07, 0.17, 0.27]) add(gloss("#6fa9cd"), new THREE.TorusGeometry(0.136, 0.006, 6, 32), place(jx, y, jz, PI / 2));
    tube(M.trang, jx, 0.44, jz, 0.04, 0.046, 0.055, { sides: 20 }), tube(M.xanhNhua, jx, 0.495, jz, 0.026, 0.026, 0.02, { sides: 18 }), rod(M.trang, [jx, 0.475, jz], [jx, 0.505, jz - 0.12], 0.011, 10), rod(M.trang, [jx, 0.505, jz - 0.12], [jx, 0.465, jz - 0.135], 0.01, 10);
    wall(jx, 0, jz, 0.28, 0.5, 0.28), thing("Uống ly nước", [jx, 0, jz], [0.32, 0.56, 0.32], "binhnuoc");

    // Kệ giày, thanh móc phía trên: nón bảo hiểm, áo mưa, túi vải, dù
    const rx = -4.0, rz = 22.78;
    for (const s of [-1, 1]) for (const q of [-0.11, 0.11]) rod(M.than, [rx + s * 0.4, 0, rz + q], [rx + s * 0.4, 0.42, rz + q], 0.01, 8);
    for (const y of [0.13, 0.4]) { for (const q of [-0.11, 0.11]) rod(M.than, [rx - 0.4, y, rz + q], [rx + 0.4, y, rz + q], 0.008, 8); for (let i = 0; i < 9; i++) rod(M.sat, [rx - 0.36 + i * 0.09, y, rz - 0.11], [rx - 0.36 + i * 0.09, y, rz + 0.11], 0.005, 6); }
    wall(rx, 0, rz, 0.84, 0.45, 0.26);
    [["#d8453f", -0.29], ["#2f3a4d", 0.02], ["#f3f1ea", 0.29]].forEach(([k, a], i) => [-0.052, 0.052].forEach((q) => shoe(rx + a + q, 0.408, rz, PI + q, k, i === 2 ? "#c9805a" : "#f3f1ea")));
    [["#2f8f86", -0.22], ["#c98a4a", 0.14]].forEach(([k, a]) => [-0.052, 0.052].forEach((q) => sandal(rx + a + q, 0.138, rz, PI + q * 2, k)));
    sandal(-3.36, 0.012, 22.0, WEST_ + 0.3, "#5f93c4"), sandal(-3.3, 0.012, 21.87, WEST_ - 0.15, "#5f93c4");
    box(M.goToi, rx, 1.6, 22.9, 0.96, 0.08, 0.022);
    const hooks = [-0.38, -0.13, 0.13, 0.38].map((a) => (rod(M.dong, [rx + a, 1.635, 22.89], [rx + a, 1.62, 22.84], 0.007, 7), ball(M.dong, rx + a, 1.63, 22.838, 0.012), rx + a));
    const hat = on(place(hooks[0], 1.53, 22.78, 0.35, 0, 0)), red = gloss("#d8453f"); // nón bảo hiểm
    hat(red, new THREE.SphereGeometry(0.125, 26, 14, 0, PI * 2, 0, PI * 0.56).scale(1, 0.95, 1.12)), hat(M.than, new THREE.SphereGeometry(0.119, 22, 12, 0, PI * 2, 0, PI * 0.55).scale(-1, 0.92, 1.1)), hat(M.trang, new THREE.TorusGeometry(0.123, 0.007, 6, 34).scale(1, 1.11, 1), 0, -0.018, 0, PI / 2), hat(M.than, new THREE.SphereGeometry(1, 16, 8).scale(0.085, 0.008, 0.05), 0, -0.004, -0.15);
    for (const s of [-1, 1]) rod(M.than, [hooks[0] + s * 0.1, 1.5, 22.8], [hooks[0] + s * 0.012, 1.3, 22.8], 0.0045, 5);
    for (let i = 0; i < 9; i++) { const a = -0.105 + i * 0.026; box(cloth(i % 2 ? "#3f86c9" : "#4b95da"), hooks[1] + a, 0.92 + Math.abs(i - 4) * 0.008, 22.862 - (i % 2) * 0.014, 0.03, 0.62 - Math.abs(i - 4) ** 1.6 * 0.012, 0.034); } // áo mưa
    ball(cloth("#4b95da"), hooks[1], 1.53, 22.855, 0.085, 0.9, 1, 0.42);
    box(cloth("#efe4c8"), hooks[2], 1.08, 22.862, 0.25, 0.27, 0.035), sign([["ĐI CHỢ", 1], ["nhớ trả giá", 0.6]], hooks[2], 1.215, 22.842, 0.2, 0.15, NORTH, { bg: "transparent", fg: "#24695d", lit: false, frame: false, sharp: 900 }); // túi vải
    for (const s of [-1, 1]) rod(cloth("#d9c9a0"), [hooks[2] + s * 0.07, 1.35, 22.862], [hooks[2] + s * 0.006, 1.615, 22.845], 0.0065, 6);
    const u = hooks[3]; // cây dù xếp
    add(cloth("#25405e"), new THREE.ConeGeometry(0.042, 0.52, 9), place(u, 1.18, 22.85, PI)), tube(M.inox, u, 0.86, 22.85, 0.005, 0.005, 0.08), rod(M.sat, [u, 1.44, 22.85], [u, 1.56, 22.85], 0.007, 7), add(M.goToi, new THREE.TorusGeometry(0.032, 0.009, 8, 18, PI), place(u + 0.032, 1.56, 22.85)), box(M.vangTuoi, u, 1.25, 22.812, 0.05, 0.018, 0.006);
    // Thảm chùi chân
    box(cloth("#8a5a3c"), -2.86, 0.018, 21.6, 0.5, 0.008, 0.72), box(cloth("#b98350"), -2.86, 0.024, 21.6, 0.4, 0.006, 0.62);
  }

  const showTime = onTheWalls();
  studyCorner(), bedSide(), kitchen();
  showTime(450);
  return { things, showTime };
}
