// Khu phía đông: đường chợ nối phố với bờ kênh (x từ 29 tới 37), công viên bên kia đường, và tiệm 11/7.
// Đường chợ ăn với bờ kênh nên đi được một vòng kín: hẻm, phố, chợ, kênh, rồi về hẻm.

const CHO = { x0: 29, x1: 37, mid: 33 }; // đường chợ
const VUON = { x0: 31, x1: 64, z0: 51.6, z1: 78, gate: 35.6 }; // công viên, gate là giữa cổng
const TIEM = { x0: 42.6, x1: 53, z0: 30.8, z1: 38.7, door: 47.8 }; // tiệm 11/7, vào trong được
const CAU = { x0: 31.5, x1: 34.5, end: -9.6 }; // cầu tàu

function buildTown(scene, { kit, sign, tree, stool, plant, motorbike, H, shop, bench, shadeTree, streetLamp, lampAt, boat, palm, bobbing }) {
  const { M, R, dye, paint, makeBatch, texture } = Scenery;
  const { box, tube, ball, rod, blade, add, place, wall, leaves } = kit;
  const PI = Math.PI, NORTH = PI, SOUTH = 0, EAST_ = PI / 2, WEST_ = -PI / 2;
  const { frame, house, WIN, STUFF, board, menu, rack, shirt, pane, pick, COLORS } = H;
  const out = { things: [], solids: [], regions: {}, moving: {} };
  const thing = (label, at, size, arg) => out.things.push({ label, at, size, arg });
  // Nhóm vật cử động được, gốc đặt ở khớp xoay
  function moving(x, y, z, build, parent = scene) {
    const g = new THREE.Group(), m = makeBatch(g);
    g.position.set(x, y, z);
    build(m, g);
    m.flush();
    parent.add(g);
    return g;
  }
  const canvasMat = (w, h, draw, glow) => {
    const map = texture(w, h, draw);
    return glow ? new THREE.MeshBasicMaterial({ map }) : new THREE.MeshLambertMaterial({ map });
  };
  const plane = (mat, w, h, x, y, z, facing, parent = scene) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z), (mesh.rotation.y = facing), parent.add(mesh);
    return mesh;
  };

  // ---------- Đường chợ ----------

  function duongCho() {
    const { x0, x1, mid } = CHO;
    box(dye("road", "#b7aea3", 3), mid, -0.2, 20.2, x1 - x0 + 0.4, 0.2, 36.2);
    for (const x of [x0 + 0.5, x1 - 0.5]) box(M.beTong, x, -0.19, 20.2, 1, 0.194, 36.2);

    // Hai căn góc: mặt trước ra phố, mặt hông ra chợ
    const paintA = dye("plaster", "#e3b04b", 3), paintB = dye("plaster", "#7fb0a4", 3);
    house(frame(27.1, 38.7, SOUTH), 3.8, 3, paintA, { depth: 5.5, k: 16, ground: "kinh", win: "vom", roof: "phap", awn: "bat", trim: M.go, name: { name: "BÁNH NGỌT GÓC PHỐ", sub: "Bánh su kem, bông lan", icon: "🧁", bg: "#fff1e0", fg: "#a3492f", hot: "#e58fb0", look: "tron" } });
    house(frame(39.8, 38.7, SOUTH), 5.6, 4, paintB, { depth: 5.5, k: 18, ground: "mo", inside: STUFF.ao, win: "bancong", win2: "chop", roof: "tum", awn: "be", side: -1, name: { name: "MAY MẶC HỒNG NHUNG", sub: "May đo, lên lai quần 15K", icon: "🧵", bg: "#7a2f5f", fg: "#ffe3ef", hot: "#e0a02c", look: "co" } });
    for (const [x, f, k, mat] of [[x0, EAST_, 1, paintA], [x1, WEST_, 2, paintB]]) {
      const F = frame(x, 35.95, f);
      for (let fl = 1; fl < 3; fl++) for (const u of [-1.2, 1.2]) WIN[k > 1 ? "chop" : "vom"](F, u, fl * 3.1 + 1.08, k + fl, 2, k > 1 ? M.sachVang : M.sach, mat);
      F.box(M.gachDo, 0, 0, 0.02, 5.5, 0.5, 0.05), F.box(M.trangVoi, 0, 3.02, 0.06, 5.5, 0.14, 0.16);
    }
    board(frame(x0, 35.6, EAST_), 0, 2.3, 0.1, 3.4, 0.9, { name: "THỢ BÁNH NGHỈ THỨ HAI", sub: "Đặt bánh sinh nhật trước 1 ngày", icon: "🎂", bg: "#f6dbe7", fg: "#7a3b63", hot: "#c06a9b", look: "soc" }, "bat");

    // Nhà hai bên chợ, cứ mỗi căn một kiểu. z giảm dần về phía kênh
    const W = [[6, 3, M.hong, { k: 31, ground: "go", win: "chop", roof: "ngoi", awn: "khong", name: { name: "GẠO BÀ NĂM", sub: "Gạo thơm, nếp, đậu", icon: "🌾", bg: "#e8d3a0", fg: "#5a3d1e", hot: "#8a5a2c", look: "co" } }], [5, 2, M.kem, { k: 32, ground: "nha", win: "khung", roof: "dauhoi", awn: "khong" }], [4.4, 4, dye("wallTile", "#6f8d8a", 0.6), { k: 33, ground: "cuon", win: "lam", win2: "kinh", roof: "bang", awn: "khong", name: { name: "NHA KHOA CƯỜI", sub: "Nhổ răng sữa miễn phí", icon: "🦷", bg: "#ffffff", fg: "#1f6fae", hot: "#38a3a5", look: "soc" } }], [5.6, 3, M.vang, { k: 34, ground: "sat", win: "bancong", roof: "santhuong", awn: "khong" }], [5, 2, dye("plaster", "#b8c7a4", 3), { k: 36, ground: "cuon", win: "gach", roof: "ton", awn: "khong", name: { name: "SỬA QUẠT MÁY", sub: "Tủ lạnh, nồi cơm điện", icon: "🌀", bg: "#2f6ac0", fg: "#ffffff", hot: "#eab63a", look: "tron" } }], [5, 3, M.lam, { k: 37, ground: "nha", win: "vom", roof: "phap", awn: "khong" }]];
    const E = [[5.2, 2, dye("plaster", "#c98a6a", 3), { k: 41, ground: "nha", win: "bancong", roof: "ton", awn: "khong" }], [5.8, 3, M.trangVoi, { k: 42, ground: "cuon", win: "kinh", roof: "tum", awn: "khong", name: { name: "KARATE NHÍ", sub: "Lớp thứ 3, 5, 7 lúc 17 giờ", icon: "🥋", bg: "#1d2a44", fg: "#ffffff", hot: "#d8453f", look: "den" } }], [4.6, 4, M.xanh, { k: 43, ground: "sat", win: "chop", win2: "tron", roof: "bang", awn: "khong" }], [5.4, 2, M.hong, { k: 44, ground: "go", win: "vom", roof: "ngoi", awn: "khong", name: { name: "ĐÀN CỔ TÍCH", sub: "Dạy guitar, organ, sáo trúc", icon: "🎸", bg: "#4b2e22", fg: "#f7e3b5", hot: "#d9a441", look: "co" } }], [4.8, 3, M.kem, { k: 45, ground: "cuon", win: "gach", roof: "phap", awn: "khong" }], [5.2, 2, dye("plaster", "#8fa9b8", 3), { k: 46, ground: "nha", win: "khung", roof: "santhuong", awn: "khong" }]];
    for (const [list, x, f] of [[W, x0, EAST_], [E, x1, WEST_]]) {
      let z = 33.2;
      for (const [w, floors, mat, o] of list) house(frame(x, z - w / 2, f), w, floors, mat, { depth: 3.8, at: 3.55, kind: o.k % 2 ? "hop" : "bat", ...o }), (z -= w);
    }
    // Mặt quay ra kênh của khúc cuối
    shop(20.6, 25.2, 2.2, -1, 3, dye("plaster", "#d9b08c", 3), { k: 27, depth: 5, ground: "mo", inside: STUFF.bep, win: "chop", roof: "bang", awn: "bat", name: { name: "ỐC ĐÊM BỜ KÊNH", sub: "Ốc hương, ốc len xào dừa", icon: "🐚", bg: "#14323a", fg: "#ffe08a", hot: "#38a3a5", look: "den" } });
    house(frame(27.1, 2.2, NORTH), 3.8, 3, M.lam, { k: 28, depth: 1, ground: "nha", win: "tron", roof: "bang", awn: "khong" });
    house(frame(39.3, 2.2, NORTH), 4.6, 2, dye("plaster", "#8fa9b8", 3), { k: 29, depth: 1, ground: "go", win: "khung", roof: "bang", awn: "ngoi", name: { name: "THUÊ XUỒNG", sub: "30 phút 20K, có áo phao", icon: "🛶", bg: "#e9dcc0", fg: "#28505e", hot: "#2f8f8a", look: "tron" } });

    // Cổng chợ
    for (const x of [x0 + 0.5, x1 - 0.5]) box(M.gachDo, x, 0, 38.35, 0.5, 1, 0.5), box(M.trangVoi, x, 1, 38.35, 0.4, 3, 0.4), ball(M.den1, x, 4.2, 38.35, 0.16), wall(x, 0, 38.35, 0.5, 3, 0.5), lampAt.push([x, 4.2, 38.35, 1, 4]);
    for (const f of [SOUTH, NORTH]) board(frame(mid, 38.35, f), 0, 3.5, 0.24, 6.3, 0.95, f ? { name: "HẸN GẶP LẠI", sub: "Nhớ coi lại túi tiền và cái nón", icon: "👋", bg: "#1f6b4f", fg: "#fff3cf", hot: "#e0a02c", look: "dai" } : { name: "CHỢ HẺM 417", sub: "Họp từ 5 giờ sáng tới 8 giờ tối", icon: "🧺", bg: "#b8242c", fg: "#ffe08a", hot: "#1f6b4f", look: "dai" }, "bong");

    // Bạt che và dây đèn giăng ngang
    [[32, "#e9c98a"], [26.5, "#8fbfd0"], [21, "#e59a86"], [15.5, "#a9cf9a"], [10, "#e9c98a"], [5.4, "#c9a9d8"]].forEach(([z, c], i) => {
      const cloth = dye("cloth", c), w = 3.4;
      for (let k = 0; k < 6; k++) { const a = k / 6, y = (t) => 4.15 - Math.sin(t * PI) * 0.4 + (i % 2) * 0.25; box(cloth, x0 + 0.8 + (k + 0.5) * 1.07, (y(a) + y(a + 1 / 6)) / 2, z, 1.09, 0.012, w, { rz: Math.atan2(y(a + 1 / 6) - y(a), 1.07) }); }
      for (const e of [-1, 1]) for (const x of [x0, x1]) rod(M.trang, [x, 4.5, z + e * w / 2], [x === x0 ? x0 + 0.8 : x1 - 0.8, 4.15 + (i % 2) * 0.25, z + e * w / 2], 0.006, 4);
    });
    [29.2, 23.8, 18.2, 12.8, 7.6].forEach((z, i) => {
      let last = null;
      for (let k = 0; k <= 12; k++) {
        const t = k / 12, p = [x0 + t * 8, 3.7 - Math.sin(t * PI) * 0.45, z];
        if (last) rod(M.than, last, p, 0.006, 4);
        if (k % 2) ball(M.den1, p[0], p[1] - 0.07, p[2], 0.04, 1.2);
        else if (k && k < 12) add(dye("cloth", ["#c93a40", "#e0a02c", "#2f8f6b"][(k / 2 + i) % 3]), new THREE.SphereGeometry(0.15, 12, 8), place(p[0], p[1] - 0.24, p[2])), rod(M.dong, [p[0], p[1] - 0.38, p[2]], [p[0], p[1] - 0.55, p[2]], 0.008, 4); // đèn lồng
        last = p;
      }
      lampAt.push([mid, 3.2, z, 0.9, 5.5]);
    });

    // Sạp hàng. F nhìn ra giữa chợ, sạp nằm từ d = -1.15 tới 0
    const stall = (z, side, long, colors, name, fill) => {
      const F = frame(side < 0 ? 31 : 35, z, side < 0 ? EAST_ : WEST_), [c1, c2] = colors.map((c) => dye("cloth", c));
      F.wall(0, 0, -0.58, long, 1, 1.15);
      for (const u of [-1, 1]) for (const d of [-1.1, 0]) F.rod(M.inox, [(u * long) / 2, 0, d], [(u * long) / 2, d ? 2.62 : 2.3, d], 0.02);
      const n = Math.round(long / 0.32), s = (long + 0.3) / n;
      for (let i = 0; i < n; i++) { const u = -(long + 0.3) / 2 + (i + 0.5) * s, c = i % 2 ? c1 : c2; F.box(c, u, 2.46, -0.5, s + 0.004, 0.016, 1.5, { rx: 0.27 }), F.add(c, new THREE.CircleGeometry(s / 2, 9, PI, PI), u, 2.27, 0.225), F.box(c, u, 2.25, 0.22, s, 0.05, 0.008); }
      board(F, 0, 2.02, 0.05, Math.min(long * 0.86, 2.6), 0.42, name, "bat");
      F.ball(M.den1, 0, 2.2, -0.5, 0.05);
      fill(F, long);
      return F;
    };
    const crate = (F, u, d, w, y = 0.62, m = M.goSang) => { F.box(m, u, 0, d, w * 0.9, y - 0.02, 0.4), F.box(m, u, y, d, w, 0.03, 0.5, { rx: 0.18 }); for (const s of [-1, 1]) F.box(m, u + (s * w) / 2, y, d, 0.02, 0.12, 0.5, { rx: 0.18 }); F.box(m, u, y - 0.05, d + 0.25, w, 0.13, 0.02); };
    const heap = (F, u, d, w, y, color, r, sy = 1, base = "gloss") => { const m = [dye(base, color), dye(base, "#" + new THREE.Color(color).multiplyScalar(0.88).getHexString())], nx = Math.max(2, Math.floor(w / (r * 2.1))), nz = Math.max(1, Math.floor(0.46 / (r * 2.1))); for (let l = 0; l < 2; l++) for (let i = 0; i < nx - l; i++) for (let j = 0; j < nz - l; j++) F.ball(m[(i + j) % 2], u - ((nx - 1 - l) / 2 - i) * r * 2.05, y + 0.05 + r * sy + l * r * 1.5 - ((j - (nz - 1) / 2) * r * 2.05) * 0.18, d + (j - (nz - 1 - l) / 2) * r * 2.05, r, sy); };
    const tag = (F, u, y, d, text) => F.sign([[text, 1]], u, y, d, 0.3, 0.17, { bg: "#fff8dc", fg: "#b8242c", lit: false, frame: false, hand: true, weight: 800 });

    // Rau củ của cô Tám
    stall(29.8, -1, 3.6, ["#2f8f6b", "#f7f1e3"], { name: "RAU CÔ TÁM", sub: "Mới hái hồi sáng", icon: "🥬", bg: "#1f6b4f", fg: "#ffffff", hot: "#e0a02c", look: "tron" }, (F) => {
      [["#d8453f", 0.05, "10K"], ["#e07b35", 0.045, "8K"], ["#6b3a7a", 0.055, "12K"], ["#f0d9a0", 0.05, "9K"], ["#4f8f3c", 0.06, "7K"]].forEach(([c, r, p], i) => { const u = -1.42 + i * 0.71; crate(F, u, -0.28, 0.66), heap(F, u, -0.28, 0.6, 0.62, c, r, i === 2 ? 1.6 : 1), tag(F, u, 0.78, 0.0, p); });
      for (let i = 0; i < 6; i++) { const u = -1.45 + i * 0.58, [x, , z] = F.P(u, 0, -0.86); F.box(M.goSang, u, 0.78, -0.86, 0.5, 0.03, 0.34); for (let k = 0; k < 10; k++) blade(dye("blade", ["#5c9a45", "#7ab054", "#3f7d35"][k % 3]), [x + R(0.14, -0.14), 0.82, z + R(0.2, -0.2)], [Math.cos(k * 2.4), 0.7, Math.sin(k * 2.4)], 0.3, 0.13, 0.35); }
      F.box(M.goSang, 0, 0, -0.86, 3.4, 0.78, 0.3);
    });
    // Trái cây
    stall(24.6, -1, 3.4, ["#e0762f", "#f7f1e3"], { name: "TRÁI CÂY SẠCH", sub: "Ăn thử thoải mái", icon: "🍉", bg: "#d9571f", fg: "#ffffff", hot: "#2f8f55", look: "tron" }, (F) => {
      [["#e8a02c", 0.06, "30K"], ["#c9342f", 0.055, "45K"], ["#8fbf3f", 0.06, "35K"], ["#7a3b6b", 0.05, "50K"]].forEach(([c, r, p], i) => { const u = -1.25 + i * 0.83; crate(F, u, -0.28, 0.76), heap(F, u, -0.28, 0.7, 0.62, c, r), tag(F, u, 0.78, 0.0, p); });
      F.box(M.go, 0, 0.8, -0.86, 3.2, 0.04, 0.42), F.box(M.goSang, 0, 0, -0.86, 3.1, 0.8, 0.3);
      for (let i = 0; i < 5; i++) { const u = -1.2 + i * 0.55; F.ball(dye("gloss", "#3f7d35"), u, 0.97, -0.84, 0.15, 0.92); for (let k = 0; k < 6; k++) F.add(dye("gloss", "#234f25"), new THREE.TorusGeometry(0.148, 0.006, 4, 16, PI), u, 0.97, -0.84, 0, (k * PI) / 6, PI / 2); }
      for (let i = 0; i < 9; i++) F.add(M.vangTuoi, new THREE.TorusGeometry(0.12, 0.024, 7, 10, 1.7), 1.3 + (i % 3) * 0.04, 1.75 - Math.floor(i / 3) * 0.12, -0.5, 0, i * 0.7, -1.2);
    });
    thing("Vỗ thử trái dưa hấu", [30.15, 0.8, 24.6], [0.5, 0.45, 2.6], "dua");
    // Hàng cá của chú Bảy
    stall(18.8, -1, 3.8, ["#2f6ac0", "#f7f1e3"], { name: "CÁ TƯƠI CHÚ BẢY", sub: "Cá lóc, cá rô, tôm, cua", icon: "🐟", bg: "#1f4f96", fg: "#ffffff", hot: "#38a3a5", look: "tron" }, (F) => {
      F.box(M.gachTrang, 0, 0, -0.55, 3.7, 0.55, 1), F.box(M.inox, -0.9, 0.55, -0.5, 1.8, 0.14, 0.8), F.box(M.trang, -0.9, 0.66, -0.5, 1.7, 0.05, 0.72);
      for (let i = 0; i < 10; i++) { const u = -1.62 + (i % 5) * 0.36, d = -0.32 - Math.floor(i / 5) * 0.36, m = dye("metal", ["#a9bcc6", "#8f7f6a", "#c98a7a"][i % 3]); F.add(m, new THREE.SphereGeometry(0.1, 12, 8).scale(0.55, 0.42, 1.5), u, 0.75, d), F.add(m, new THREE.ConeGeometry(0.06, 0.1, 4).scale(1, 1, 0.35), u, 0.75, d - 0.17, PI / 2), F.ball(M.than, u + 0.03, 0.77, d + 0.1, 0.011); }
      for (const [u, c] of [[0.5, "#6fb3c9"], [1.35, "#7dbcae"]]) { F.box(M.inox, u, 0.55, -0.5, 0.78, 0.04, 0.8), F.box(dye("glass", c), u, 0.59, -0.5, 0.76, 0.5, 0.78); for (const s of [-1, 1]) F.box(M.inox, u + s * 0.38, 0.55, -0.1, 0.03, 0.56, 0.03); }
      tagFish(F);
    });
    function tagFish(F) { [["70K", -1.4], ["55K", -0.7]].forEach(([p, u]) => tag(F, u, 0.62, 0.02, p)); }
    out.moving.fish = [];
    for (const [z, c] of [[18.3, "#d9571f"], [17.45, "#4a5a63"]]) for (let i = 0; i < 4; i++) out.moving.fish.push({ x: 30.5, z, k: i * 1.7 + z, g: moving(30.5, 0.72 + (i % 3) * 0.1, z, (m) => { m.add(dye("gloss", c), new THREE.SphereGeometry(0.07, 10, 8).scale(0.45, 0.7, 1.4), m.place(0, 0, 0)); m.add(dye("gloss", c), new THREE.ConeGeometry(0.05, 0.07, 4).scale(0.4, 1, 1), m.place(0, 0, -0.12, PI / 2)); }) });
    thing("Coi cá bơi", [30.4, 0.55, 17.9], [1, 0.7, 1.7], "ca");
    // Hoa tươi
    stall(12.9, -1, 3.2, ["#e58fb0", "#f7f1e3"], { name: "HOA TƯƠI", sub: "Bó hoa từ 20K", icon: "💐", bg: "#c06a9b", fg: "#ffffff", hot: "#2f8f55", look: "tron" }, (F) => {
      for (let i = 0; i < 10; i++) {
        const u = -1.35 + (i % 5) * 0.66, d = -0.25 - Math.floor(i / 5) * 0.55, y = i > 4 ? 0.45 : 0.02, [x, , z] = F.P(u, 0, d), c = ["#e23b5a", "#f7c531", "#ffffff", "#b06fd0", "#f58a3c"][(i * 3) % 5];
        if (y > 0.1) F.box(M.goSang, u, 0, d, 0.62, 0.45, 0.45);
        F.tube(M.xanhNhua, u, y, d, 0.15, 0.12, 0.3);
        for (let k = 0; k < 11; k++) { const a = k * 2.4, r = 0.03 + k * 0.012, p = [x + Math.cos(a) * r, y + 0.62 + R(0.1, -0.06), z + Math.sin(a) * r]; rod(dye("matte", "#55702f"), [x, y + 0.2, z], p, 0.005, 4), ball(dye("matte", c), ...p, 0.042, 0.8), k % 3 || blade(dye("blade", "#4f8f3c"), [p[0], p[1] - 0.15, p[2]], [Math.cos(a), 0.5, Math.sin(a)], 0.16, 0.05); }
      }
    });
    // Đồ chơi
    stall(7.6, -1, 3.2, ["#8d5bb0", "#f7f1e3"], { name: "ĐỒ CHƠI TÍ HON", sub: "Bong bóng, chong chóng", icon: "🎈", bg: "#5b3b8c", fg: "#ffffff", hot: "#f0a92c", look: "tron" }, (F) => {
      F.box(M.goSang, 0, 0, -0.55, 3.1, 0.7, 0.95), rack(F, -1.5, 1.5, 0.7, -0.25, 0.2), rack(F, -1.5, 1.5, 0.7, -0.5, 0.26), rack(F, -1.5, 1.5, 0.7, -0.78, 0.36);
      for (let i = 0; i < 9; i++) { const u = 1.35 - (i % 3) * 0.26 + R(0.05, -0.05), y = 2.75 + Math.floor(i / 3) * 0.3 + (i % 2) * 0.12; F.ball(dye("gloss", COLORS[i % 9]), u, y, 0.32, 0.15, 1.2), F.rod(M.trang, [u, y - 0.18, 0.32], [1.1, 0.9, 0.1], 0.0025, 3); }
    });
    out.moving.wheels = [0, 1, 2, 3].map((i) => moving(31.04, 1.45, 6.3 + i * 0.34, (m) => { for (let k = 0; k < 6; k++) m.add(dye("cloth", COLORS[(k + i) % 9]), new THREE.CircleGeometry(0.09, 6, 0, PI).translate(0.07, 0, 0), m.place(0, 0, 0, 0, PI / 2, 0).premultiply(new THREE.Matrix4().makeRotationX((k * PI) / 3))); m.ball(M.vangTuoi, 0.02, 0, 0, 0.02); }));
    for (let i = 0; i < 4; i++) rod(M.trang, [31.02, 0.8, 6.3 + i * 0.34], [31.02, 1.45, 6.3 + i * 0.34], 0.006, 5);
    thing("Thổi chong chóng", [31, 1.1, 6.8], [0.4, 0.6, 1.5], "chongchong");

    // Áo quần của bà Sáu
    stall(29.6, 1, 4.2, ["#c93a40", "#f7f1e3"], { name: "ÁO QUẦN BÀ SÁU", sub: "Đồ cho người, có đồ cho chó", icon: "👕", bg: "#a8242c", fg: "#ffe08a", hot: "#1f4f96", look: "tron" }, (F, long) => {
      F.box(M.goSang, 0, 0, -0.35, long - 0.2, 0.66, 0.6);
      for (let i = 0; i < 18; i++) F.box(dye("cloth", COLORS[(i * 5) % 12]), -1.8 + (i % 9) * 0.45, 0.66 + Math.floor(i / 9) * 0.07, -0.35, 0.38, 0.065, 0.46);
      for (const [y, d] of [[1.98, -0.95], [1.9, -0.05]]) { F.rod(M.inox, [-long / 2, y, d], [long / 2, y, d], 0.014); for (let i = 0; i < 13; i++) (d < -0.5 || i < 3 || i > 9) && shirt(F, -long / 2 + 0.25 + i * 0.31, y - 0.04, d, COLORS[(i * 7 + (d < -0.5 ? 0 : 3)) % 12], 0.86, 0.55); }
    });
    // Ma nơ canh mặc áo bà ba, và cái giá nón
    for (const [z, c] of [[27.1, "#8d5bb0"], [32.2, "#2f8f8a"]]) {
      tube(M.goToi, 35.25, 0, z, 0.2, 0.22, 0.04, { sides: 20 }), rod(M.goToi, [35.25, 0, z], [35.25, 0.9, z], 0.022), add(dye("matte", c), new THREE.CapsuleGeometry(0.17, 0.36, 6, 14).scale(1, 1, 0.7), place(35.25, 1.1, z, 0, WEST_)), ball(M.kem, 35.25, 1.56, z, 0.09, 1.25);
      add(dye("cloth", "#e2cd94"), new THREE.ConeGeometry(0.28, 0.18, 22, 1, true), place(35.25, 1.72, z)), wall(35.25, 0, z, 0.4, 1.6, 0.4);
    }
    // Chè, có ghế ngồi
    stall(23.9, 1, 3.2, ["#eab63a", "#f7f1e3"], { name: "CHÈ BA MÀU", sub: "Ly 12K, thêm dừa khỏi trả", icon: "🍧", bg: "#b8453a", fg: "#fff3cf", hot: "#eab63a", look: "tron" }, (F) => {
      F.box(M.inox, 0, 0, -0.5, 3, 0.82, 0.8), F.box(M.kinh, 0, 1.0, -0.12, 2.9, 0.34, 0.03);
      ["#d8453f", "#eab63a", "#4f8f3c", "#6b3a2a", "#f3e6d0", "#8d5bb0", "#e58fb0"].forEach((c, i) => (F.tube(M.inox, -1.2 + i * 0.4, 0.82, -0.45, 0.17, 0.15, 0.16, { sides: 18 }), F.tube(dye("gloss", c), -1.2 + i * 0.4, 0.95, -0.45, 0.15, 0.15, 0.04, { sides: 18 })));
      for (let i = 0; i < 5; i++) F.tube(M.kinh, -0.8 + i * 0.14, 0.82, -0.78, 0.045, 0.034, 0.14, { sides: 10 });
    });
    for (const z of [22.7, 25.1]) stool(34.5, z, z > 24 ? M.do : M.xanhNhua);
    // Dép: đúng là đủ đôi, trừ một kệ
    stall(18.6, 1, 3.6, ["#2b8f8a", "#f7f1e3"], { name: "GIÀY DÉP ĐỦ ĐÔI", sub: "Kệ cuối toàn chiếc phải, giảm nửa giá", icon: "🩴", bg: "#1d5a63", fg: "#ffffff", hot: "#e0762f", look: "tron" }, (F) => {
      for (let r = 0; r < 4; r++) { F.box(M.goSang, 0, 0.2 + r * 0.32, -0.15 - r * 0.24, 3.4, 0.03, 0.34, { rx: 0.3 }); for (let i = 0; i < 9; i++) for (const s of r === 3 ? [1] : [-1, 1]) { const u = -1.5 + i * 0.375 + s * 0.055, y = 0.255 + r * 0.32, c = COLORS[(i * 4 + r) % 9]; F.add(dye("gloss", c), new THREE.CapsuleGeometry(0.042, 0.13, 4, 10).scale(1, 1, 0.3), u, y, -0.13 - r * 0.24, PI / 2 + 0.3), F.add(M.than, new THREE.TorusGeometry(0.036, 0.008, 5, 10, PI), u, y + 0.01, -0.09 - r * 0.24, 0.3); } }
    });
    // Bánh tráng nướng
    stall(13.1, 1, 3, ["#c93a40", "#eab63a"], { name: "BÁNH TRÁNG NƯỚNG", sub: "Trứng, hành, khô bò 15K", icon: "🍕", bg: "#e0a02c", fg: "#5a1f16", hot: "#b8242c", look: "tron" }, (F) => {
      F.box(M.goSang, 0.3, 0, -0.5, 2.2, 0.78, 0.8), F.tube(M.datNung, -1.1, 0, -0.4, 0.26, 0.2, 0.62, { sides: 18 }), F.tube(dye("lamp", "#ff7a3c"), -1.1, 0.6, -0.4, 0.21, 0.21, 0.03, { sides: 18 }), F.tube(M.banhMi, -1.1, 0.66, -0.4, 0.2, 0.2, 0.012, { sides: 22 });
      for (let i = 0; i < 8; i++) F.tube(dye("matte", "#ead9b0"), 0.95, 0.78 + i * 0.012, -0.5, 0.2, 0.2, 0.008, { sides: 22 });
      ["#d8453f", "#eab63a", "#4f8f3c", "#e8e4d8"].forEach((c, i) => (F.tube(M.inox, -0.4 + i * 0.28, 0.78, -0.4, 0.11, 0.09, 0.1), F.tube(dye("matte", c), -0.4 + i * 0.28, 0.86, -0.4, 0.1, 0.1, 0.03)));
    });
    // Cây kiểng
    { const F = frame(35.2, 7.4, WEST_); board(F, 0, 1.9, -1.4, 2.6, 0.5, { name: "CÂY KIỂNG", sub: "Tưới nước là sống", icon: "🪴", bg: "#2f6b3a", fg: "#ffffff", hot: "#e0a02c", look: "tron" }, "bat"); for (let i = 0; i < 10; i++) F.plant(-1.5 + (i % 5) * 0.72, -0.25 - Math.floor(i / 5) * 0.75, 0.75 + (i % 3) * 0.2, ["hoa", "la", "dai"][i % 3]); }

    // Xe đạp dựng ở đầu chợ, có chuông bấm
    bicycle(34.2, 36.9, 0.3, "#2b8f8a"), bicycle(33.4, 36.9, 0.2, "#d8453f");
    thing("Bấm chuông xe đạp", [33.8, 0.6, 37.1], [1.5, 0.6, 0.7], "chuongxe");
    motorbike(30.2, 34.6, "#48a35b", PI / 2 - 0.1), motorbike(30.2, 35.9, "#e8e4d8", PI / 2 + 0.08);
    sign([["CHỢ CÓ TRẺ EM", 1.1], ["Dắt xe giùm", 1]], 36.93, 1.7, 34.6, 1.3, 0.5, WEST_, { bg: "#eab63a", fg: "#25272a", lit: false });
    sign([["MẤT TRẬT TỰ", 1.1], ["là do con gà", 1]], 29.08, 1.85, 9.95, 0.9, 0.4, EAST_, { bg: "#f7f1dc", fg: "#8a1f22", lit: false });

    // Cầu tàu
    const { x0: a, x1: b, end } = CAU;
    for (let z = -5.2; z > end; z -= 0.24) box(z % 0.48 > -0.24 ? M.go : M.goSang, 33, -0.07, z, b - a, 0.06, 0.21);
    for (const x of [a + 0.08, b - 0.08]) {
      for (const z of [-6.4, -8, end + 0.1]) tube(M.goToi, x, -2.4, z, 0.08, 0.09, 3.4), ball(M.goToi, x, 1.02, z, 0.1);
      rod(M.goSang, [x, 0.85, -5], [x, 0.85, end], 0.03), rod(M.goSang, [x, 0.45, -5], [x, 0.45, end], 0.022);
      wall(x + (x < 33 ? -0.1 : 0.1), 0, (end - 5) / 2, 0.3, 1.2, 5 + Math.abs(end) - 5 - 5 + 5);
    }
    wall(33, 0, end - 0.05, b - a, 1.2, 0.2), rod(M.goSang, [a, 0.85, end], [b, 0.85, end], 0.03);
    for (const [x, c, y] of [[29.6, "#48a35b", 0.1], [36.6, "#eab63a", -0.08]]) { const g = boat(3.8, c, x < 33); g.position.set(x, -1.47, -7.4), (g.rotation.y = y), bobbing.push({ g, y: -1.47, by: 0 }); }
    sign([["CẦU TÀU", 1.2], ["Cho cá ăn được, cho rác thì không", 0.8]], 34.92, 1.5, -4.95, 1.5, 0.5, SOUTH, { bg: "#1f5a4c", fg: "#ffffff", lit: false });
    rod(M.goToi, [34.92, 0, -5], [34.92, 1.7, -5], 0.035);
    thing("Cho cá ăn", [33, 0, -9.3], [2.4, 1.1, 0.5], "choca");
    out.moving.koi = [0, 1, 2, 3, 4].map((i) => ({ k: i * 1.3, g: moving(33, -1.33, -10.8, (m) => { const c = dye("gloss", i % 2 ? "#e8703a" : "#f3e6d0"); m.add(c, new THREE.SphereGeometry(0.14, 12, 8).scale(0.6, 0.4, 1.6), m.place(0, 0, 0)), m.add(c, new THREE.ConeGeometry(0.1, 0.16, 4).scale(1, 1, 0.3), m.place(0, 0, -0.28, PI / 2)); }) }));
  }

  function bicycle(x, z, lean, color) {
    const at = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, 0.12, lean * 0.4, "YXZ")).setPosition(x, 0, z), m = dye("gloss", color), P = (a, b, c) => new THREE.Vector3(a, b, c).applyMatrix4(at).toArray();
    for (const d of [-0.52, 0.52]) { add(M.than, new THREE.TorusGeometry(0.31, 0.02, 7, 30), at.clone().multiply(place(0, 0.33, d, 0, PI / 2))); for (let i = 0; i < 8; i++) add(M.inox, new THREE.CylinderGeometry(0.003, 0.003, 0.6, 4), at.clone().multiply(place(0, 0.33, d, (i * PI) / 8))); }
    for (const [p, q] of [[[0, 0.33, -0.52], [0, 0.34, -0.05]], [[0, 0.33, -0.52], [0, 0.78, -0.2]], [[0, 0.34, -0.05], [0, 0.86, -0.22]], [[0, 0.34, -0.05], [0, 0.8, 0.36]], [[0, 0.78, -0.2], [0, 0.82, 0.35]], [[0, 0.33, 0.52], [0, 0.98, 0.32]]]) rod(m, P(...p), P(...q), 0.017);
    rod(M.inox, P(-0.25, 0.98, 0.3), P(0.25, 0.98, 0.3), 0.012), add(M.than, new THREE.CapsuleGeometry(0.055, 0.14, 4, 10).scale(1, 1, 0.5), at.clone().multiply(place(0, 0.9, -0.23, PI / 2)));
    ball(M.inox, ...P(0.1, 1.01, 0.32), 0.03), add(dye("cloth", "#c9a05e"), new THREE.CylinderGeometry(0.15, 0.11, 0.2, 14, 1, true), at.clone().multiply(place(0, 0.84, 0.55)));
    wall(x, 0, z, 0.5, 1, 1.5);
  }

  // ---------- Công viên ----------

  const WATER = new THREE.MeshStandardMaterial({ color: "#6fb7bf", roughness: 0.08, transparent: true, opacity: 0.86, envMapIntensity: 1.2 });
  function congVien() {
    const { x0, x1, z0, z1, gate } = VUON, mid = (x0 + x1) / 2, deep = z1 - z0;
    box(dye("plaster", "#86ab5c", 4), mid, -0.2, (z0 + z1) / 2, x1 - x0, 0.2, deep);
    const tile = dye("floorTile", "#e3cfae", 0.6), path = (x, z, w, d) => box(tile, x, -0.19, z, w, 0.206 + paint() * 0.002, d);
    path(gate, 56.5, 3.4, 9.8), path(47.5, 60.2, 27, 2.6), path(57.5, 56, 3, 9), path(gate, 68, 2.6, 14.4), path(47.5, 73.8, 27, 2.6), path(60.6, 67, 2.2, 14), tube(tile, 47.5, -0.19, 67, 5.4, 5.4, 0.2, { sides: 48 }), path(47.5, 62.5, 3, 4), path(47.5, 71.6, 3, 3);
    // Cỏ mọc từng bụi
    const inPath = (x, z) => Math.abs(x - gate) < 2 || Math.abs(z - 60.2) < 1.7 || Math.abs(z - 73.8) < 1.7 || Math.hypot(x - 47.5, z - 67) < 5.7 || x > 52 && z > 55 && z < 72;
    for (let i = 0; i < 230; i++) { const x = R(x1 - 1, x0 + 1), z = R(z1 - 1, z0 + 1); if (inPath(x, z)) continue; for (let k = 0; k < 4; k++) blade(dye("blade", ["#5c9a45", "#7ab054", "#8fbf5a"][k % 3]), [x + R(0.12, -0.12), 0, z + R(0.12, -0.12)], [Math.cos(k * 1.7 + i), 2, Math.sin(k * 1.7 + i)], R(0.26, 0.14), 0.035, 0.2); if (i % 5 === 0) ball(dye("matte", ["#f7c531", "#ffffff", "#e58fb0"][i % 3]), x, 0.2, z, 0.035); }

    // Hàng rào thấp có bụi cây cắt tỉa
    const hedge = (a, b, z) => { box(M.gachDo, (a + b) / 2, 0, z, b - a, 0.42, 0.3), box(M.trangVoi, (a + b) / 2, 0.42, z, b - a, 0.05, 0.38), leaves(dye("leaf", "#b4bfae"), (a + b) / 2, 0.72, z + 0.05, (b - a) / 2, 0.24, 0.2, Math.round((b - a) * 16), 0.34), leaves(M.la, (a + b) / 2, 0.76, z + 0.05, (b - a) / 2, 0.32, 0.27, Math.round((b - a) * 24), 0.34), wall((a + b) / 2, 0, z, b - a, 1.3, 0.4); };
    hedge(x0, gate - 2.4, z0), hedge(gate + 2.4, 46, z0), hedge(46, 55.8, z0), hedge(59.2, x1, z0);
    for (const [x, za, zb] of [[x0, z0 + 5.8, z1], [x1 + 0.1, z0, z1]]) box(M.vang, x, 0, (za + zb) / 2, 0.24, 2, zb - za, { solid: true }), box(M.trangVoi, x, 2, (za + zb) / 2, 0.36, 0.09, zb - za);
    box(M.vang, mid, 0, z1, x1 - x0, 2, 0.24, { solid: true }), box(M.trangVoi, mid, 2, z1, x1 - x0, 0.09, 0.36);
    for (let x = x0 + 1.6; x < x1; x += 3.6) leaves(M.la, x, 0.9, z1 - 0.7, 1.7, 0.7, 0.5, 80, 0.42), paint() < 0.6 && leaves(M.hoaGiay, x, 1.1, z1 - 0.8, 1.5, 0.6, 0.5, 40, 0.3);
    wall(mid, 0, z1 - 0.6, x1 - x0, 1.2, 0.8);

    // Cổng cong
    for (const s of [-1, 1]) box(M.gachDo, gate + s * 2.2, 0, z0, 0.6, 2.6, 0.6, { solid: true }), box(M.trangVoi, gate + s * 2.2, 2.6, z0, 0.74, 0.14, 0.74), ball(M.den1, gate + s * 2.2, 2.92, z0, 0.18), lampAt.push([gate + s * 2.2, 2.92, z0, 1, 4]);
    add(M.xanhLa, new THREE.TorusGeometry(2.2, 0.07, 8, 36, PI), place(gate, 2.6, z0)), add(M.xanhLa, new THREE.TorusGeometry(1.75, 0.045, 8, 36, PI), place(gate, 2.6, z0));
    for (let i = 1; i < 12; i++) { const a = (i * PI) / 12; rod(M.xanhLa, [gate + Math.cos(a) * 1.75, 2.6 + Math.sin(a) * 1.75, z0], [gate + Math.cos(a) * 2.2, 2.6 + Math.sin(a) * 2.2, z0], 0.03); }
    for (const f of [NORTH, SOUTH]) board(frame(gate, z0, f), 0, 3.0, 0.1, 3.3, 0.7, f ? { name: "CÔNG VIÊN LÁ ME", sub: "Mở cửa cả ngày, vào cửa tự do", icon: "🌳", bg: "#2f6b3a", fg: "#ffffff", hot: "#e0a02c", look: "tron" } : { name: "VỀ NHÀ AN TOÀN", sub: "Qua đường đi đúng vạch", icon: "🚸", bg: "#1f4f96", fg: "#ffffff", hot: "#e0a02c", look: "tron" }, "hop");
    sign([["NỘI QUY", 1.3], ["Không bẻ cành, hái hoa", 1], ["Dắt chó nhớ mang bao", 1], ["Nhường xích đu cho em nhỏ", 1]], 38.9, 1.35, 52.3, 1.5, 0.9, NORTH, { bg: "#2f6b52", fg: "#ffffff", lit: false });
    for (const s of [-1, 1]) rod(M.goToi, [38.9 + s * 0.65, 0, 52.36], [38.9 + s * 0.65, 1.85, 52.36], 0.035);
    wall(38.9, 0, 52.36, 1.5, 1.8, 0.14);

    // Đài phun nước
    const [fx, fz] = [47.5, 67];
    add(M.trangVoi, new THREE.TorusGeometry(2.7, 0.2, 10, 48), place(fx, 0.45, fz, PI / 2)), tube(M.gachOp, fx, 0, fz, 2.75, 2.8, 0.42, { sides: 48 });
    tube(M.trangVoi, fx, 0.3, fz, 0.22, 0.4, 1, { sides: 18 }), tube(M.trangVoi, fx, 1.25, fz, 1.05, 0.3, 0.28, { sides: 30 }), tube(M.trangVoi, fx, 1.5, fz, 0.12, 0.18, 0.6), tube(M.trangVoi, fx, 2.05, fz, 0.5, 0.14, 0.18, { sides: 24 }), ball(M.dong, fx, 2.34, fz, 0.13);
    for (const [r, y] of [[2.6, 0.5], [0.98, 1.51], [0.46, 2.2]]) { const w = new THREE.Mesh(new THREE.CircleGeometry(r, 40), WATER); w.rotation.x = -PI / 2, w.position.set(fx, y, fz), scene.add(w); }
    for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 1.4 + (i % 3) * 0.4; add(dye("matte", "#4d8f45"), new THREE.CircleGeometry(0.22, 14, 0.3, 5.8), place(fx + Math.cos(a) * r, 0.515, fz + Math.sin(a) * r, -PI / 2, 0, a)); if (i % 2) for (let k = 0; k < 7; k++) blade(dye("blade", "#f2a9c6"), [fx + Math.cos(a) * r, 0.53, fz + Math.sin(a) * r], [Math.cos(k * 0.9), 0.9, Math.sin(k * 0.9)], 0.13, 0.07, -0.1); }
    for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; wall(fx + Math.cos(a) * 1.9, 0, fz + Math.sin(a) * 1.9, 1.7, 1, 1.7); }
    wall(fx, 0, fz, 4, 2.2, 4);
    // Tia nước: từng giọt bay theo đường cong, tính lại mỗi khung hình
    const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.028, 6, 5), new THREE.MeshBasicMaterial({ color: "#dff4f7", transparent: true, opacity: 0.8 }), 160);
    drops.frustumCulled = false, scene.add(drops), (out.moving.drops = { mesh: drops, x: fx, z: fz });
    thing("Thả đồng xu ước một điều", [fx, 0, fz], [5.2, 1.2, 5.2], "uoc");
    for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2, x = fx + Math.cos(a) * 4.7, z = fz + Math.sin(a) * 4.7; bench(x, z, i % 2); }

    // Sân chơi trên nền cao su
    const pad = (x, z, w, d, c) => box(dye("matte", c), x, -0.19, z, w, 0.2, d);
    pad(57, 65, 9.4, 13, "#d8785a"), tube(dye("matte", "#e9b04b"), 55, -0.18, 62.5, 1.9, 1.9, 0.196, { sides: 36 }), tube(dye("matte", "#6fb0a4"), 59.4, -0.18, 68.4, 2, 2, 0.196, { sides: 36 });
    // Xích đu: khung chữ A, hai cái ghế đu
    for (const x of [54.4, 59]) for (const d of [-0.8, 0.8]) rod(M.xanhNhua, [x, 0, 60.4 + d], [x, 2.5, 60.4], 0.045), wall(x, 0, 60.4 + d * 0.9, 0.14, 2, 0.14);
    rod(M.do, [54.2, 2.5, 60.4], [59.2, 2.5, 60.4], 0.05);
    out.moving.swings = [55.8, 57.6].map((x, i) => ({ x, z: 60.4, push: i ? 0.35 : 0, phase: 0, g: moving(x, 2.5, 60.4, (m) => { for (const s of [-1, 1]) m.rod(M.inox, [s * 0.24, 0, 0], [s * 0.24, -1.95, 0], 0.01, 5); m.box(i ? M.do : M.vangTuoi, 0, -1.99, 0, 0.58, 0.04, 0.26); }) }));
    thing("Ngồi xích đu", [55.8, 0.2, 60.4], [0.8, 1.2, 0.9], "xichdu");
    // Cầu trượt
    { const [x, z] = [60.6, 64.2], top = 1.7;
      for (const s of [-1, 1]) { for (const d of [-0.45, 0.45]) rod(M.vangTuoi, [x + s * 0.42, 0, z + d - 1.2], [x + s * 0.42, top + 0.9, z + d - 1.2], 0.04); rod(M.do, [x + s * 0.42, top + 0.85, z - 1.65], [x + s * 0.42, top + 0.85, z - 0.75], 0.03); }
      box(M.xanhNhua, x, top, z - 1.2, 0.9, 0.07, 1), add(M.do, new THREE.ConeGeometry(0.85, 0.6, 4), place(x, top + 1.25, z - 1.2, 0, PI / 4));
      for (let i = 0; i < 6; i++) rod(M.vangTuoi, [x - 0.34, 0.28 * (i + 1), z - 2.5 + i * 0.15], [x + 0.34, 0.28 * (i + 1), z - 2.5 + i * 0.15], 0.028);
      for (const s of [-1, 1]) rod(M.sat, [x + s * 0.36, 0, z - 2.64], [x + s * 0.36, top + 0.1, z - 1.68], 0.03);
      const long = Math.hypot(2.7, top - 0.25), a = Math.atan2(top - 0.25, 2.7);
      box(dye("gloss", "#f58a3c"), x, (top + 0.25) / 2, z + 0.62, 0.62, 0.05, long, { rx: a });
      for (const s of [-1, 1]) box(dye("gloss", "#e0762f"), x + s * 0.33, (top + 0.25) / 2 + 0.02, z + 0.62, 0.05, 0.2, long, { rx: a });
      box(dye("gloss", "#f58a3c"), x, 0.2, z + 2.25, 0.62, 0.05, 0.6), wall(x, 0, z - 0.2, 0.9, 2.4, 4.6);
      thing("Chơi cầu trượt", [x, 0, z - 2.3], [1.2, 2, 1.4], "cautruot"); }
    // Bập bênh
    tube(M.xanhLa, 54.6, 0, 66.4, 0.1, 0.24, 0.5), wall(54.6, 0, 66.4, 0.5, 0.6, 2.4);
    out.moving.seesaw = moving(54.6, 0.52, 66.4, (m) => { m.box(M.vangTuoi, 0, -0.03, 0, 0.26, 0.06, 3); for (const s of [-1, 1]) m.box(M.do, 0, 0.03, s * 1.28, 0.34, 0.05, 0.36), m.rod(M.inox, [-0.16, 0.32, s * 1.0], [0.16, 0.32, s * 1.0], 0.016), m.rod(M.inox, [0, 0, s * 1.0], [0, 0.32, s * 1.0], 0.016); });
    thing("Nhún bập bênh", [54.6, 0, 66.4], [0.9, 1.1, 3], "bapbenh");
    // Ngựa lò xo
    out.moving.horse = [[57, 69.6, "#8d5bb0"], [58.6, 70.4, "#2f8f8a"]].map(([x, z, c]) => { wall(x, 0, z, 0.4, 0.8, 0.8); for (let i = 0; i < 5; i++) add(M.sat, new THREE.TorusGeometry(0.11, 0.018, 6, 16), place(x, 0.05 + i * 0.06, z, PI / 2)); return moving(x, 0.34, z, (m) => { const h = dye("gloss", c); m.add(h, new THREE.CapsuleGeometry(0.15, 0.36, 6, 14), m.place(0, 0.2, 0, PI / 2)), m.rod(h, [0, 0.26, 0.24], [0, 0.6, 0.42], 0.09), m.add(h, new THREE.CapsuleGeometry(0.08, 0.14, 5, 12), m.place(0, 0.64, 0.52, 1.2)), m.rod(M.trang, [-0.18, 0.5, 0.36], [0.18, 0.5, 0.36], 0.018); for (const s of [-1, 1]) m.ball(M.than, s * 0.07, 0.7, 0.52, 0.02), m.add(h, new THREE.ConeGeometry(0.035, 0.1, 6), m.place(s * 0.05, 0.76, 0.42)); m.box(M.vangTuoi, 0, 0.35, -0.08, 0.24, 0.04, 0.28); }); });
    thing("Lắc con ngựa lò xo", [57.8, 0, 70], [2.4, 1.1, 1.6], "ngua");

    // Bàn cờ đá, xe kem, máy tập
    for (const [x, z] of [[34, 64.5], [34, 70]]) { tube(M.beTong, x, 0, z, 0.16, 0.26, 0.7), box(M.beTong, x, 0.7, z, 0.95, 0.08, 0.95), wall(x, 0, z, 0.9, 0.8, 0.9); for (let i = 0; i < 64; i++) ((i + (i >> 3)) % 2) && box(M.than, x - 0.35 + (i % 8) * 0.1, 0.781, z - 0.35 + (i >> 3) * 0.1, 0.098, 0.003, 0.098); for (let i = 0; i < 12; i++) tube(i % 2 ? M.do : M.trang, x - 0.3 + ((i * 3) % 7) * 0.1, 0.785, z - 0.3 + ((i * 5) % 7) * 0.1, 0.036, 0.038, 0.025); for (const s of [-1, 1]) tube(M.beTong, x + s * 0.85, 0, z, 0.2, 0.18, 0.44), wall(x + s * 0.85, 0, z, 0.36, 0.44, 0.36); }
    thing("Coi thế cờ", [34, 0.6, 70], [1, 0.4, 1], "co");
    const ice = frame(40.6, 55.4, WEST_);
    ice.box(dye("gloss", "#f7f3e6"), 0, 0.35, -0.4, 1.5, 0.75, 0.8), ice.box(dye("gloss", "#e58fb0"), 0, 1.1, -0.4, 1.56, 0.06, 0.86), ice.wall(0, 0, -0.4, 1.5, 1.2, 0.8);
    for (const s of [-1, 1]) ice.rod(M.inox, [s * 0.7, 1.1, -0.75], [s * 0.7, 2.2, -0.75], 0.016), ice.rod(M.inox, [s * 0.7, 1.1, -0.05], [s * 0.7, 2.2, -0.05], 0.016), ice.add(M.than, new THREE.TorusGeometry(0.22, 0.03, 7, 24), s * 0.45, 0.25, 0.03);
    for (let i = 0; i < 6; i++) ice.box(dye("cloth", i % 2 ? "#ffffff" : "#e2607f"), -0.75 + i * 0.3, 2.2, -0.4, 0.302, 0.04, 1.1);
    board(ice, 0, 0.74, 0.02, 1.3, 0.42, { name: "KEM DẠO", sub: "Dừa, dâu, sô cô la", icon: "🍦", bg: "#59b7a5", fg: "#ffffff", hot: "#e2607f", look: "tron" }, "bat");
    thing("Mua cây kem 8K", [40.9, 0.3, 55.4], [1, 1.2, 1.6], "kem");
    for (const z of [74.9, 76.2]) { const x = 58; tube(M.xanhNhua, x, 0, z, 0.06, 0.09, 1.3), rod(M.vangTuoi, [x - 0.3, 1.3, z], [x + 0.3, 1.3, z], 0.022), wall(x, 0, z, 0.5, 1.3, 0.5); }
    out.moving.twist = [74.9, 76.2].map((z) => moving(58, 0.1, z + 0.32, (m) => (m.tube(M.vangTuoi, 0, 0, 0, 0.24, 0.24, 0.05, { sides: 24 }), m.box(M.do, 0, 0.05, 0, 0.3, 0.012, 0.06))));

    for (const [x, z, h, r, f] of [[33.2, 57.5, 3.8, 1.9], [41, 57, 3.8, 1.8, 1], [43.6, 64, 4, 2.1], [39.4, 70.8, 4.2, 2.3, 1], [33, 75.6, 3.8, 1.9], [51.6, 75.8, 4, 2], [53, 57.4, 3.6, 1.6, 1], [62.6, 75, 4, 2], [62.4, 57, 3.6, 1.6], [45, 76, 3.8, 1.9, 1]]) shadeTree(x, z, h, r, !!f);
    for (const [x, z] of [[38.6, 61.8], [52.4, 61.8], [38.6, 72.2], [55.4, 72.4]]) { tube(M.sat, x, 0, z, 0.04, 0.07, 3.1, { sides: 10 }), ball(M.den1, x, 3.24, z, 0.19), wall(x, 0, z, 0.2, 3, 0.2), lampAt.push([x, 3.24, z, 1.3, 7]); }
    bench(43.4, 59), bench(50, 75.4), bench(38.4, 66.4, 1), bench(62.6, 67.5, 1);
    // Vòi nước rửa tay
    tube(M.gachOp, 52.4, 0, 59, 0.2, 0.26, 0.85), tube(M.trangVoi, 52.4, 0.85, 59, 0.34, 0.24, 0.1, { sides: 24 }), rod(M.inox, [52.4, 0.95, 59.2], [52.4, 1.2, 59.2], 0.02), rod(M.inox, [52.4, 1.2, 59.2], [52.4, 1.18, 59.04], 0.02), wall(52.4, 0, 59, 0.6, 1, 0.6);
    out.moving.tap = moving(52.4, 0.95, 59.03, (m) => m.add(dye(new THREE.MeshBasicMaterial({ color: "#cfeef2", transparent: true, opacity: 0.7 })), new THREE.CylinderGeometry(0.012, 0.016, 0.22, 8), m.place(0, 0.11, 0)));
    out.moving.tap.visible = false;
    thing("Rửa tay", [52.4, 0.5, 59], [0.8, 0.9, 0.8], "ruatay");
    // Bầy bồ câu: mổ thóc, có người tới gần thì bay qua chỗ khác
    out.moving.birds = Array.from({ length: 7 }, (_, i) => {
      const body = dye("matte", ["#8d949c", "#a9adb3", "#6f7680"][i % 3]), wings = [];
      const g = moving(43 + Math.cos(i * 2.4) * (0.35 + i * 0.13), 0, 62.6 + Math.sin(i * 2.4) * (0.3 + i * 0.1), (m, me) => {
        m.add(body, new THREE.SphereGeometry(0.07, 14, 10).scale(0.8, 0.85, 1.45), m.place(0, 0.12, 0, -0.2)), m.rod(body, [0, 0.14, 0.07], [0, 0.22, 0.1], 0.032), m.ball(dye("gloss", "#4f6f6a"), 0, 0.23, 0.105, 0.036), m.add(M.cam, new THREE.ConeGeometry(0.01, 0.03, 6), m.place(0, 0.225, 0.15, PI / 2));
        m.add(body, new THREE.BoxGeometry(0.07, 0.012, 0.11), m.place(0, 0.1, -0.13, -0.1));
        for (const s of [-1, 1]) m.ball(M.than, s * 0.03, 0.238, 0.118, 0.006), m.rod(M.cam, [s * 0.022, 0.07, 0], [s * 0.022, 0, 0.01], 0.006, 4), wings.push(moving(s * 0.045, 0.14, 0, (w) => w.add(body, new THREE.SphereGeometry(0.06, 10, 6).scale(1.5, 0.12, 1), w.place(s * 0.07, 0, -0.02)), me));
      });
      g.rotation.y = i * 1.9;
      return { g, wings, k: i, fly: 0, from: null, to: null };
    });
  }

  // ---------- Tiệm 11/7 ----------

  const LIGHT = dye(new THREE.MeshBasicMaterial({ color: "#ffffff" })), CEILING = dye(new THREE.MeshBasicMaterial({ color: "#d9dcd6" }));
  const CLEAR = new THREE.MeshStandardMaterial({ color: "#e4f3f3", roughness: 0.05, transparent: true, opacity: 0.1, envMapIntensity: 0.9, depthWrite: false });
  function tiem() {
    const { x0, x1, z0, z1, door } = TIEM, mid = (x0 + x1) / 2, w = x1 - x0, deep = z1 - z0, zc = (z0 + z1) / 2;
    const white = dye("gloss", "#f3f4f1"), green = dye("gloss", "#1f8a5b"), orange = dye("gloss", "#e8792b"), red = dye("gloss", "#cf2f36");
    // Vỏ tiệm: ba vách, trần, tầng trên
    kit.shade = 0.96;
    box(dye("floorTile", "#f6f5ef", 0.6), mid, -0.1, zc, w, 0.106, deep);
    for (const x of [x0 + 0.1, x1 - 0.1]) box(white, x, 0, zc, 0.2, 3.1, deep, { solid: true });
    box(white, mid, 0, z0 + 0.1, w, 3.1, 0.2, { solid: true });
    box(CEILING, mid, 3, zc, w, 0.1, deep);
    kit.shade = 1;
    for (const x of [45, 47.8, 50.6]) for (const z of [32.8, 35, 37.2]) box(LIGHT, x, 2.965, z, 1.5, 0.04, 0.28);
    const F = frame(mid, z1, SOUTH);
    F.box(dye("plaster", "#eef0ea", 3), 0, 3.1, -deep / 2, w, 3.6, deep), H.ROOF.bang(F, w, deep, 6.7, dye("plaster", "#eef0ea", 3), 3);
    for (const u of [-3.4, 0, 3.4]) WIN.kinh(F, u, 4.9, 3 + u, 3.2);
    // Dải ba màu chạy ngang mặt tiền, đổi thứ tự cho ra hàng nhái
    [[green, 0.36], [orange, 0.3], [red, 0.18]].reduce((y, [m, h]) => (F.box(m, 0, y, 0.12, w, h, 0.24), y + h), 2.78);
    F.box(white, 0, 3.62, 0.1, w, 0.1, 0.24);
    F.sign([], 0, 3.98, 0.42, 3.3, 1.15, { bg: "#ffffff", frame: false, art: storeLogo }), F.box(M.sat, 0, 3.38, 0.33, 3.4, 1.22, 0.14);
    F.sign([["MỞ 11 TIẾNG, BÁN 7 NGÀY", 1]], -3.5, 3.93, 0.24, 2.6, 0.34, { bg: "#1f8a5b", fg: "#ffffff", frame: false }), F.sign([["CÓ MÁY LẠNH, CÓ HABIBO", 1]], 3.5, 3.93, 0.24, 2.6, 0.34, { bg: "#e8792b", fg: "#ffffff", frame: false });
    H.blade(F, w / 2 - 0.3, 5.4, 1.7, { name: "11 / 7", icon: "🏪", bg: "#1f8a5b", fg: "#ffffff" });

    // Mặt kính và cửa tự động
    const glassy = dye(CLEAR), half = 0.95;
    for (const [a, b] of [[x0, door - half], [door + half, x1]]) {
      box(green, (a + b) / 2, 0, z1 - 0.06, b - a, 0.34, 0.14), box(glassy, (a + b) / 2, 0.34, z1 - 0.06, b - a, 2.44, 0.04), wall((a + b) / 2, 0, z1 - 0.06, b - a, 2.8, 0.18);
      const n = Math.round((b - a) / 1.5);
      for (let i = 0; i <= n; i++) box(white, a + ((b - a) * i) / n, 0, z1 - 0.06, 0.07, 2.8, 0.12);
    }
    box(white, door, 2.35, z1 - 0.06, half * 2, 0.43, 0.16);
    out.moving.doors = [-1, 1].map((s) => ({ s, x: door + (s * half) / 2, g: moving(door + (s * half) / 2, 0, z1 - 0.14, (m) => { m.box(glassy, 0, 0.06, 0, half, 2.26, 0.03); for (const e of [-1, 1]) m.box(white, (e * half) / 2 - e * 0.03, 0.02, 0, 0.06, 2.32, 0.05); m.box(white, 0, 0.02, 0, half, 0.1, 0.05); }) }));
    F.sign([["TỰ ĐỘNG", 1], ["đừng đẩy, cửa mắc cỡ", 0.8]], 0, 2.57, 0.03, 1.5, 0.3, { bg: "#1f8a5b", fg: "#ffffff", frame: false });
    box(dye("cloth", "#2f6b52"), door, 0.002, z1 + 0.7, 1.7, 0.02, 0.9);
    const poster = (x, name, price, e, bg) => sign([], x, 1.45, z1 + 0.0, 0.8, 1.1, SOUTH, { bg, lit: false, frame: false, art(c, cw, ch) { H.icon(c, e, cw / 2, ch * 0.36, ch * 0.4), H.put(c, name, cw / 2, ch * 0.7, cw * 0.88, ch * 0.13, { color: "#25272a" }), H.put(c, price, cw / 2, ch * 0.87, cw * 0.8, ch * 0.16, { color: "#cf2f36" }); } });
    poster(43.7, "Bánh bao trứng muối", "18K", "🥟", "#fff3d0"), poster(51.9, "Trà tắc ly bự", "15K", "🍹", "#d8f0e4");

    // Quầy của Habibo, bên trái cửa
    kit.shade = 0.96;
    box(green, 45, 0, 35.9, 0.7, 0.92, 3.4), box(white, 45, 0.92, 35.9, 0.8, 0.05, 3.5), wall(45, 0, 35.9, 0.75, 1, 3.45);
    box(orange, 45.36, 0.5, 35.9, 0.01, 0.12, 3.4), box(red, 45.36, 0.36, 35.9, 0.01, 0.08, 3.4);
    box(M.than, 44.95, 0.97, 35.4, 0.34, 0.1, 0.4), box(M.than, 44.88, 1.07, 35.4, 0.05, 0.3, 0.42, { rz: 0.25 }), box(dye(new THREE.MeshBasicMaterial({ color: "#a9e0d0" })), 44.855, 1.09, 35.4, 0.02, 0.24, 0.36, { rz: 0.25 }); // máy tính tiền
    box(M.inox, 45, 0.97, 37, 0.5, 0.06, 0.7), box(M.kinh, 45, 1.03, 37, 0.48, 0.5, 0.68), box(M.inox, 45, 1.53, 37, 0.5, 0.04, 0.7); // tủ bánh bao
    for (const y of [1.05, 1.28]) for (let i = 0; i < 8; i++) ball(dye("matte", "#fbf6ec"), 44.88 + (i % 2) * 0.22, y + 0.045, 36.78 + Math.floor(i / 2) * 0.15, 0.062, 0.8);
    box(M.inox, 45, 0.97, 34.55, 0.5, 0.12, 0.6);
    out.moving.sausages = moving(45, 1.13, 34.55, (m) => { for (let i = 0; i < 6; i++) m.add(dye("gloss", i % 2 ? "#a8402c" : "#c2603a"), new THREE.CapsuleGeometry(0.026, 0.36, 4, 10), m.place(-0.19 + i * 0.076, 0, 0, PI / 2)); });
    // Kệ sau lưng quầy, cái mũ bảo hiểm và thùng hàng của Habibo
    const back = frame(x0 + 0.2, 35.9, EAST_);
    for (let i = 0; i < 4; i++) back.box(white, 0, 1.0 + i * 0.44, 0.14, 3.2, 0.03, 0.26), rack(back, -1.6, 1.6, 1.03 + i * 0.44, 0.15, 0.24);
    back.sign([["HÔM NAY HABIBO TRỰC", 1.1], ["Hôm qua cũng vậy", 0.8]], 0, 2.76, 0.05, 2.4, 0.36, { bg: "#1f8a5b", fg: "#ffffff", frame: false });
    add(dye("gloss", "#e9ebea"), new THREE.SphereGeometry(0.15, 20, 12, 0, PI * 2, 0, PI * 0.55), place(45.02, 1.0, 36.3)), add(dye("gloss", "#9aa0a3"), new THREE.TorusGeometry(0.148, 0.014, 7, 26), place(45.02, 0.99, 36.3, PI / 2)), rod(M.than, [44.88, 0.99, 36.3], [44.95, 0.965, 36.45], 0.008);
    box(M.den, 43.4, 0, 34.3, 0.4, 0.26, 0.3), box(M.trang, 43.4, 0.26, 34.3, 0.28, 0.004, 0.2);

    // Kệ hàng giữa tiệm
    for (const x of [48.6, 50.7]) {
      box(white, x, 0, 34.4, 0.72, 0.14, 3.3), box(white, x, 0.14, 34.4, 0.05, 1.36, 3.3), wall(x, 0, 34.4, 0.72, 1.5, 3.3);
      for (const s of [-1, 1]) { const G = frame(x + s * 0.02, 34.4, s * EAST_); for (let i = 0; i < 4; i++) G.box(white, 0, 0.16 + i * 0.36, 0.17, 3.3, 0.025, 0.32), rack(G, -1.62, 1.62, 0.185 + i * 0.36, 0.2, 0.24), G.box(i % 2 ? orange : green, 0, 0.15 + i * 0.36, 0.335, 3.3, 0.045, 0.01); }
      sign([[x < 49 ? "BÁNH KẸO" : "MÌ, SNACK", 1]], x, 1.75, 36.08, 0.72, 0.26, SOUTH, { bg: "#1f8a5b", fg: "#ffffff", lit: false, frame: false });
    }
    // Tủ mát chạy dọc vách sau
    const cool = frame(mid, z0 + 0.2, SOUTH), cold = dye(new THREE.MeshBasicMaterial({ color: "#dff1f5" }));
    cool.box(cold, 0, 0.2, 0.05, w - 0.8, 2.2, 0.04), cool.box(M.den, 0, 0, 0.3, w - 0.6, 0.2, 0.62), cool.box(M.den, 0, 2.4, 0.3, w - 0.6, 0.36, 0.62), cool.wall(0, 0, 0.32, w - 0.5, 2.7, 0.66);
    for (let i = 0; i < 5; i++) cool.box(M.inox, 0, 0.24 + i * 0.43, 0.3, w - 0.8, 0.015, 0.44), rack(cool, -(w - 0.9) / 2, (w - 0.9) / 2, 0.255 + i * 0.43, 0.42, 0.3);
    for (let i = 0; i <= 8; i++) cool.box(M.den, -(w - 0.7) / 2 + ((w - 0.7) * i) / 8, 0.2, 0.6, 0.06, 2.2, 0.05), i < 8 && cool.box(glassy, -(w - 0.7) / 2 + ((w - 0.7) * (i + 0.5)) / 8, 0.2, 0.6, 1.1, 2.2, 0.02), i < 8 && cool.rod(M.inox, [-(w - 0.7) / 2 + ((w - 0.7) * i) / 8 + 0.12, 0.9, 0.66], [-(w - 0.7) / 2 + ((w - 0.7) * i) / 8 + 0.12, 1.6, 0.66], 0.014);
    cool.sign([["NƯỚC MÁT", 1]], -2.2, 2.58, 0.62, 2, 0.26, { bg: "#1f8a5b", fg: "#ffffff", frame: false }), cool.sign([["SỮA, NƯỚC TRÁI CÂY", 1]], 2.2, 2.58, 0.62, 2.6, 0.26, { bg: "#e8792b", fg: "#ffffff", frame: false });
    // Vách phải: máy đá xay, máy cà phê, tủ kem
    const right = frame(x1 - 0.2, 34.6, WEST_);
    right.box(white, 1.3, 0, 0.3, 2.4, 0.9, 0.55), right.wall(1.3, 0, 0.3, 2.4, 1, 0.55);
    [["#e2607f", 0.5], ["#59b7a5", 0.95], ["#f0a92c", 1.4]].forEach(([c, u]) => (right.box(M.den, u, 0.9, 0.3, 0.4, 0.2, 0.44), right.box(dye("gloss", c), u, 1.12, 0.3, 0.32, 0.42, 0.36), right.box(M.den, u, 1.54, 0.3, 0.38, 0.1, 0.42), right.box(M.inox, u, 1.0, 0.54, 0.05, 0.08, 0.05)));
    right.box(M.den, 2.1, 0.9, 0.28, 0.5, 0.66, 0.42), right.box(LIGHT, 2.1, 1.3, 0.495, 0.34, 0.16, 0.01);
    right.sign([["ĐÁ XAY TỰ RÓT", 1.1], ["Tràn ly tự lau", 0.8]], 1.0, 2.1, 0.04, 1.8, 0.44, { bg: "#e2607f", fg: "#ffffff", frame: false });
    thing("Rót ly đá xay 12K", [x1 - 0.55, 0.85, 33.6], [0.7, 0.8, 1.5], "daxay");
    right.box(white, -1.6, 0, 0.36, 1.5, 0.8, 0.66), right.box(M.kinh, -1.6, 0.8, 0.36, 1.44, 0.04, 0.6), right.wall(-1.6, 0, 0.36, 1.5, 0.85, 0.66);
    right.sign([["KEM", 1]], -1.6, 0.42, 0.7, 1.1, 0.34, { bg: "#59b7a5", fg: "#ffffff", lit: false, frame: false });
    // Quầy ngồi nhìn ra đường
    box(M.goSang, 51, 0.98, 38.3, 3.2, 0.05, 0.42), wall(51, 0, 38.35, 3.2, 1.05, 0.4);
    for (const x of [49.9, 50.9, 51.9]) tube(M.inox, x, 0, 37.75, 0.02, 0.14, 0.68), tube(x === 50.9 ? orange : green, x, 0.68, 37.75, 0.17, 0.17, 0.06, { sides: 20 }), wall(x, 0, 37.75, 0.3, 0.74, 0.3);
    kit.shade = 1;
    thing("Mở tủ mát", [mid, 0.3, z0 + 0.75], [w - 1, 2.1, 0.3], "tumat");
    thing("Đọc bao bì mì gói", [50.7, 0.3, 34.4], [0.76, 1.2, 3.3], "mi");

    // Máy bán nước và máy gắp thú trước tiệm
    const vx = 43.35, vend = canvasMat(256, 512, (c) => { c.fillStyle = "#1f8a5b", c.fillRect(0, 0, 256, 512), (c.fillStyle = "#e9f7f2"), c.fillRect(16, 60, 224, 270); for (let i = 0; i < 20; i++) (c.fillStyle = COLORS[(i * 5) % 9]), c.beginPath(), c.roundRect(28 + (i % 5) * 43, 74 + Math.floor(i / 5) * 64, 28, 46, 6), c.fill(), (c.fillStyle = "#fff"), c.fillRect(30 + (i % 5) * 43, 92 + Math.floor(i / 5) * 64, 24, 8); H.put(c, "NƯỚC MÁT", 128, 32, 200, 34, { color: "#ffffff" }), (c.fillStyle = "#14523a"), c.fillRect(30, 400, 196, 66), H.put(c, "10K", 60, 365, 80, 34, { color: "#ffe08a" }); }, true);
    box(green, vx, 0, z1 + 0.42, 0.95, 1.9, 0.7, { solid: true }), plane(vend, 0.9, 1.8, vx, 0.96, z1 + 0.785, SOUTH);
    thing("Mua lon nước 10K", [vx, 0, z1 + 0.5], [1, 1.9, 0.8], "maynuoc");
    const gx = 52.1, gz = z1 + 0.5;
    box(dye("gloss", "#e2607f"), gx, 0, gz, 0.95, 0.8, 0.9), box(dye("gloss", "#8d5bb0"), gx, 1.78, gz, 0.95, 0.26, 0.9), box(dye("glass", "#e9f4ff"), gx, 0.8, gz, 0.9, 0.98, 0.86), wall(gx, 0, gz, 0.95, 2, 0.9);
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(dye("gloss", "#eab63a"), gx + a * 0.45, 0.8, gz + b * 0.42, 0.05, 0.98, 0.05);
    sign([["GẮP THÚ 5K", 1.2], ["Kẹp hơi yếu, tay hơi run", 0.7]], gx, 1.91, gz + 0.46, 0.9, 0.24, SOUTH, { bg: "#8d5bb0", fg: "#ffe08a", frame: false });
    for (let i = 0; i < 14; i++) { const x = gx - 0.3 + (i % 5) * 0.15, z = gz - 0.26 + Math.floor(i / 5) * 0.24, c = dye("cloth", COLORS[(i * 5) % 9]); ball(c, x, 0.9, z, 0.09, 0.95), ball(c, x, 1.02, z + 0.02, 0.06); for (const s of [-1, 1]) ball(c, x + s * 0.042, 1.07, z + 0.02, 0.022), ball(M.than, x + s * 0.022, 1.03, z + 0.075, 0.008); }
    out.moving.claw = moving(gx, 1.7, gz, (m) => { m.rod(M.inox, [0, 0.06, 0], [0, -0.14, 0], 0.012), m.tube(M.inox, 0, -0.2, 0, 0.05, 0.06, 0.07); for (let i = 0; i < 3; i++) { const a = (i * PI * 2) / 3; m.rod(M.inox, [Math.cos(a) * 0.04, -0.2, Math.sin(a) * 0.04], [Math.cos(a) * 0.11, -0.28, Math.sin(a) * 0.11], 0.01), m.rod(M.inox, [Math.cos(a) * 0.11, -0.28, Math.sin(a) * 0.11], [Math.cos(a) * 0.04, -0.36, Math.sin(a) * 0.04], 0.01); } });
    thing("Gắp thú 5K", [gx, 0, gz], [1, 1.9, 1], "gapthu");
    motorbike(46, 40.05, "#c2353c", PI / 2 - 0.1);
    lampAt.push([door, 2.7, z1 + 0.6, 1.4, 7]);

    // Hai tiệm kế bên
    shop(53, 58.6, 38.7, 1, 3, dye("wallTile", "#8d5a4a", 0.55), { k: 51, ground: "kinh", win: "vom", win2: "bancong", roof: "ngoi", awn: "bat", trim: M.than, name: { name: "Tiệm Bánh Mì Chảo", sub: "Trứng, pa tê, xíu mại", icon: "🍳", bg: "#2b2230", fg: "#ffd38a", hot: "#e8792b", look: "den" } });
    shop(58.6, 64.6, 38.7, 1, 2, M.kem, { k: 52, ground: "mo", inside: STUFF.tho, win: "gach", roof: "santhuong", awn: "ton", kind: "bong", name: { name: "RỬA XE, VÁ XE", sub: "Vá 20K, bơm miễn phí", icon: "🛵", bg: "#1f4f96", fg: "#ffffff", hot: "#d8453f", look: "bangke", list: ["Rửa xe 25K", "Vá xe 20K", "Bơm bánh: 0đ"] } });
  }
  function storeLogo(c, w, h) {
    c.fillStyle = "#1f8a5b", c.fillRect(0, 0, w, h * 0.12), (c.fillStyle = "#cf2f36"), c.fillRect(0, h * 0.88, w, h * 0.12);
    c.font = `900 ${h * 0.72}px "Segoe UI", system-ui, sans-serif`, (c.textAlign = "center"), (c.textBaseline = "middle"), (c.lineJoin = "round");
    for (const [t, x, color] of [["11", w * 0.32, "#e8792b"], ["/", w * 0.52, "#cf2f36"], ["7", w * 0.66, "#1f8a5b"]]) (c.lineWidth = h * 0.05), (c.strokeStyle = "#ffffff"), c.strokeText(t, x, h * 0.52), (c.fillStyle = color), c.fillText(t, x, h * 0.52);
    H.put(c, "tiện lợi vừa vừa", w * 0.5, h * 0.94, w * 0.4, h * 0.1, { color: "#ffffff", weight: 700 });
  }

  // ---------- Chuyển động ----------

  const spot = new THREE.Object3D();
  let open = 0;
  // near: có ai đứng gần cửa không
  function show(name, on) {
    if (on !== (out.shown[name] ?? true)) for (const o of out.regions[name]) o.visible = on;
    out.shown[name] = on;
  }
  out.shown = {};
  function update(dt, t, me) {
    const inAlley = me.z > 3 && me.z < 36 && me.x < 20, onCanal = me.z < 2;
    show("cho", !inAlley && me.z < 58), show("tiem", !inAlley && !onCanal && !(me.x < TIEM.x0 && me.z < 36)), show("vuon", !inAlley && !onCanal);
    const mv = out.moving, live = (x, z, far) => Math.abs(me.x - x) < far && Math.abs(me.z - z) < far;
    const want = Math.hypot(me.x - TIEM.door, me.z - TIEM.z1) < 2.3 ? 1 : 0;
    if (want && open < 0.05 && !out.rang) (out.rang = true), Sound.play("dingdong");
    if (!want) out.rang = false;
    open += (want - open) * Math.min(1, dt * 6);
    for (const d of mv.doors) d.g.position.x = d.x + d.s * open * 0.9;
    out.gate.max.y = open > 0.5 ? -1 : 2.3; // mở thì đi lọt
    if (live(33, 15, 26)) {
      for (const f of mv.fish) f.g.position.set(f.x + Math.sin(t * 0.7 + f.k) * 0.26, f.g.position.y, f.z + Math.cos(t * 0.9 + f.k * 2) * 0.24), (f.g.rotation.y = Math.atan2(Math.cos(t * 0.7 + f.k) * 0.18, -Math.sin(t * 0.9 + f.k * 2) * 0.22));
      mv.wheels.forEach((g, i) => (g.rotation.x += dt * (1.2 + i * 0.4 + (out.wind ?? 0) * 16))), (out.wind = Math.max(0, (out.wind ?? 0) - dt * 0.35));
    }
    if (live(33, -8, 26)) mv.koi.forEach(({ g, k }) => { const r = 0.7 + ((k * 7) % 3) * 0.3 + (out.fed > 0 ? -0.4 : 0.9), a = t * (out.fed > 0 ? 1.5 : 0.35) + k * 2; g.position.set(33 + Math.cos(a) * r * 1.4, -1.36 + (out.fed > 0 ? Math.max(0, Math.sin(t * 6 + k)) * 0.09 : 0), -11 + Math.sin(a) * r * 0.7), (g.rotation.y = -a); });
    out.fed = Math.max(0, (out.fed ?? 0) - dt);
    if (!live(48, 62, 40)) return;
    for (const s of mv.swings) (s.push = Math.max(s.base ?? 0, s.push - dt * 0.06)), (s.phase += dt * 2.25), (s.g.rotation.x = Math.sin(s.phase) * s.push);
    out.tilt = (out.tilt ?? 0.2) + ((out.side ?? 1) * 0.2 - (out.tilt ?? 0.2)) * Math.min(1, dt * 5), (mv.seesaw.rotation.x = out.tilt);
    mv.horse.forEach((g, i) => (g.rotation.x = Math.sin(t * 6 + i) * 0.28 * (out.rock ?? 0))), (out.rock = Math.max(0, (out.rock ?? 0) - dt * 0.3));
    mv.tap.visible = (out.tap = Math.max(0, (out.tap ?? 0) - dt)) > 0;
    flock(dt, t, me);
    out.claw = Math.max(0, (out.claw ?? 0) - dt);
    const c = 3 - out.claw, down = Math.max(0, Math.sin(((c - 1.1) / 1.6) * PI)) * (c > 1.1 && c < 2.7 ? 1 : 0);
    mv.claw.position.set(52.1 + (out.claw ? Math.sin(Math.min(1, c / 1.1) * PI * 0.5) * 0.22 * (c > 2.7 ? (3 - c) / 0.3 : 1) : 0), 1.7 - down * 0.42, TIEM.z1 + 0.5);
    const { mesh, x, z } = mv.drops;
    for (let i = 0; i < 160; i++) {
      const top = i < 60, a = i * 2.4, age = (t * (top ? 0.9 : 0.75) + i * 0.137) % 1, v = top ? 0.62 : 1.35, y0 = top ? 2.35 : 1.55;
      spot.position.set(x + Math.cos(a) * ((top ? 0.06 : 0.95) + v * age), y0 + (top ? 1.7 : 0.9) * age - (top ? 2.6 : 2) * age * age, z + Math.sin(a) * ((top ? 0.06 : 0.95) + v * age)), spot.updateMatrix(), mesh.setMatrixAt(i, spot.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  const HOPS = [[43, 62.6], [38.2, 66], [44.5, 73.7], [51.5, 72], [41.5, 59.9]]; // mấy chỗ bồ câu hay đáp
  let hop = 0;
  function flock(dt, t, me) {
    const birds = out.moving.birds, [cx, cz] = HOPS[hop];
    if ((out.scare || Math.hypot(me.x - cx, me.z - cz) < 1.7) && birds.every((b) => !b.fly)) {
      hop = (hop + 1 + Math.floor(Math.random() * 3)) % HOPS.length;
      if (!out.scare) Sound.play("flap");
      for (const b of birds) (b.fly = 0.001 - b.k * 0.05), (b.from = b.g.position.clone()), (b.to = new THREE.Vector3(HOPS[hop][0] + Math.cos(b.k * 2.4 + hop) * (0.35 + b.k * 0.13), 0, HOPS[hop][1] + Math.sin(b.k * 2.4 + hop) * (0.3 + b.k * 0.1)));
    }
    out.scare = false;
    for (const b of birds) {
      if (b.from) {
        b.fly += dt / 2.6;
        const k = Math.max(0, Math.min(1, b.fly)), e = k * k * (3 - 2 * k);
        b.g.position.lerpVectors(b.from, b.to, e), (b.g.position.y = Math.sin(k * PI) * (2.4 + (b.k % 3) * 0.4)), (b.g.rotation.y = Math.atan2(b.to.x - b.from.x, b.to.z - b.from.z)), (b.g.rotation.x = 0);
        b.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * Math.sin(t * 34 + b.k) * 1.1));
        if (k === 1) (b.from = null), (b.fly = 0), b.wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * 1.25));
        continue;
      }
      const beat = Math.sin(t * 0.8 + b.k * 2.1);
      b.wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * 1.25)); // xếp cánh sát thân
      b.g.rotation.x = beat > 0.1 ? Math.max(0, Math.sin(t * 7 + b.k)) * 0.75 : 0;
      if (beat < -0.6) b.g.rotation.y += Math.sin(t * 0.7 + b.k) * dt * 1.4;
    }
  }

  // Gom từng khu riêng, đứng khu này thì khỏi vẽ khu kia
  for (const [name, build] of [["cho", duongCho], ["tiem", tiem], ["vuon", congVien]]) {
    const from = scene.children.length;
    build();
    kit.flush();
    out.regions[name] = scene.children.slice(from);
  }
  const gate = (out.gate = new THREE.Box3(new THREE.Vector3(TIEM.door - 0.95, 0, TIEM.z1 - 0.16), new THREE.Vector3(TIEM.door + 0.95, 2.3, TIEM.z1 - 0.1)));
  kit.solids.push(gate);
  return { ...out, update, out, bicycle };
}
