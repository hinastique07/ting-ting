// Tiệm 11/7 của Habibo, bốn sạp hàng rải quanh xóm, bầy bồ câu ở sân trường và mấy con cá dưới kênh.
// Bản đồ gói gọn: từ cửa phòng trọ đi bộ tới chỗ nào cũng chưa tới một phút.

const TIEM = { x0: 14.2, x1: 24.6, z0: 30.8, z1: 38.7, door: 19.4 }; // tiệm 11/7, vào trong được

function buildTown(scene, { kit, sign, stool, motorbike, H, lampAt }) {
  const { M, R, dye, paint, makeBatch, texture } = Scenery;
  const { box, tube, ball, rod, blade, add, place, wall } = kit;
  const PI = Math.PI, NORTH = PI, SOUTH = 0, EAST_ = PI / 2, WEST_ = -PI / 2;
  const { frame, WIN, board, rack, shirt, COLORS } = H;
  const out = { things: [], solids: [], moving: {} };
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

  // ---------- Bốn sạp hàng ----------

  function sap() {
    // (x, z) là giữa mép trước, facing là hướng khách đứng. Sạp nằm từ d = -1.15 tới 0, người bán đứng ở d = -1.55
    const stall = (x, z, facing, long, colors, name, fill) => {
      const F = frame(x, z, facing), [c1, c2] = colors.map((c) => dye("cloth", c));
      F.wall(0, 0, -0.58, long, 1, 1.15);
      for (const u of [-1, 1]) for (const d of [-1.1, 0]) F.rod(M.inox, [(u * long) / 2, 0, d], [(u * long) / 2, d ? 2.62 : 2.3, d], 0.02);
      const n = Math.round(long / 0.32), s = (long + 0.3) / n;
      for (let i = 0; i < n; i++) { const u = -(long + 0.3) / 2 + (i + 0.5) * s, c = i % 2 ? c1 : c2; F.box(c, u, 2.46, -0.5, s + 0.004, 0.016, 1.5, { rx: 0.27 }), F.add(c, new THREE.CircleGeometry(s / 2, 9, PI, PI), u, 2.27, 0.225), F.box(c, u, 2.25, 0.22, s, 0.05, 0.008); }
      board(F, 0, 1.84, 0.05, Math.min(long * 0.86, 2.6), 0.42, name, "bat");
      F.ball(M.den1, 0, 2.2, -0.5, 0.05);
      fill(F, long);
      return F;
    };
    // Áo quần của bà Sáu, bên kia đường
    stall(22.6, 49.7, NORTH, 4.2, ["#c93a40", "#f7f1e3"], { name: "ÁO QUẦN BÀ SÁU", sub: "Đồ cho người, có đồ cho chó", icon: "👕", bg: "#a8242c", fg: "#ffe08a", hot: "#1f4f96", look: "tron" }, (F, long) => {
      F.box(M.goSang, 0, 0, -0.35, long - 0.2, 0.66, 0.6);
      for (let i = 0; i < 18; i++) F.box(dye("cloth", COLORS[(i * 5) % 12]), -1.8 + (i % 9) * 0.45, 0.66 + Math.floor(i / 9) * 0.07, -0.35, 0.38, 0.065, 0.46);
      for (const [y, d] of [[1.98, -0.95], [1.9, -0.05]]) { F.rod(M.inox, [-long / 2, y, d], [long / 2, y, d], 0.014); for (let i = 0; i < 13; i++) (d < -0.5 || i < 3 || i > 9) && shirt(F, -long / 2 + 0.25 + i * 0.31, y - 0.04, d, COLORS[(i * 7 + (d < -0.5 ? 0 : 3)) % 12], 0.86, 0.55); }
    });
    tube(M.goToi, 20.05, 0, 50, 0.2, 0.22, 0.04, { sides: 20 }), rod(M.goToi, [20.05, 0, 50], [20.05, 0.9, 50], 0.022), add(dye("matte", "#8d5bb0"), new THREE.CapsuleGeometry(0.17, 0.36, 6, 14).scale(1, 1, 0.7), place(20.05, 1.1, 50, 0, NORTH)), ball(M.kem, 20.05, 1.56, 50, 0.09, 1.25);
    add(dye("cloth", "#e2cd94"), new THREE.ConeGeometry(0.28, 0.18, 22, 1, true), place(20.05, 1.72, 50)), wall(20.05, 0, 50, 0.4, 1.6, 0.4);
    // Bánh tráng nướng cạnh cổng trường
    stall(-2.5, 49.7, NORTH, 3, ["#c93a40", "#eab63a"], { name: "BÁNH TRÁNG NƯỚNG", sub: "Trứng, hành, khô bò 15K", icon: "🍕", bg: "#e0a02c", fg: "#5a1f16", hot: "#b8242c", look: "tron" }, (F) => {
      F.box(M.goSang, 0.3, 0, -0.5, 2.2, 0.78, 0.8), F.tube(M.datNung, -1.1, 0, -0.4, 0.26, 0.2, 0.62, { sides: 18 }), F.tube(dye("lamp", "#ff7a3c"), -1.1, 0.6, -0.4, 0.21, 0.21, 0.03, { sides: 18 }), F.tube(M.banhMi, -1.1, 0.66, -0.4, 0.2, 0.2, 0.012, { sides: 22 });
      for (let i = 0; i < 8; i++) F.tube(dye("matte", "#ead9b0"), 0.95, 0.78 + i * 0.012, -0.5, 0.2, 0.2, 0.008, { sides: 22 });
      ["#d8453f", "#eab63a", "#4f8f3c", "#e8e4d8"].forEach((c, i) => (F.tube(M.inox, -0.4 + i * 0.28, 0.78, -0.4, 0.11, 0.09, 0.1), F.tube(dye("matte", c), -0.4 + i * 0.28, 0.86, -0.4, 0.1, 0.1, 0.03)));
    });
    // Chè với hoa tươi, nằm bờ kênh
    stall(-5.6, -0.1, NORTH, 3.2, ["#eab63a", "#f7f1e3"], { name: "CHÈ BA MÀU", sub: "Ly 12K, thêm dừa khỏi trả", icon: "🍧", bg: "#b8453a", fg: "#fff3cf", hot: "#eab63a", look: "tron" }, (F) => {
      F.box(M.inox, 0, 0, -0.5, 3, 0.82, 0.8), F.box(M.kinh, 0, 1.0, -0.12, 2.9, 0.34, 0.03);
      ["#d8453f", "#eab63a", "#4f8f3c", "#6b3a2a", "#f3e6d0", "#8d5bb0", "#e58fb0"].forEach((c, i) => (F.tube(M.inox, -1.2 + i * 0.4, 0.82, -0.45, 0.17, 0.15, 0.16, { sides: 18 }), F.tube(dye("gloss", c), -1.2 + i * 0.4, 0.95, -0.45, 0.15, 0.15, 0.04, { sides: 18 })));
      for (let i = 0; i < 5; i++) F.tube(M.kinh, -0.8 + i * 0.14, 0.82, -0.78, 0.045, 0.034, 0.14, { sides: 10 });
    });
    for (const x of [-6.8, -4.4]) stool(x, -0.65, x < -5 ? M.do : M.xanhNhua);
    stall(5.9, -0.1, NORTH, 3.2, ["#e58fb0", "#f7f1e3"], { name: "HOA TƯƠI", sub: "Bó hoa từ 20K", icon: "💐", bg: "#c06a9b", fg: "#ffffff", hot: "#2f8f55", look: "tron" }, (F) => {
      for (let i = 0; i < 10; i++) {
        const u = -1.35 + (i % 5) * 0.66, d = -0.25 - Math.floor(i / 5) * 0.55, y = i > 4 ? 0.45 : 0.02, [x, , z] = F.P(u, 0, d), c = ["#e23b5a", "#f7c531", "#ffffff", "#b06fd0", "#f58a3c"][(i * 3) % 5];
        if (y > 0.1) F.box(M.goSang, u, 0, d, 0.62, 0.45, 0.45);
        F.tube(M.xanhNhua, u, y, d, 0.15, 0.12, 0.3);
        for (let k = 0; k < 11; k++) { const a = k * 2.4, r = 0.03 + k * 0.012, p = [x + Math.cos(a) * r, y + 0.62 + R(0.1, -0.06), z + Math.sin(a) * r]; rod(dye("matte", "#55702f"), [x, y + 0.2, z], p, 0.005, 4), ball(dye("matte", c), ...p, 0.042, 0.8), k % 3 || blade(dye("blade", "#4f8f3c"), [p[0], p[1] - 0.15, p[2]], [Math.cos(a), 0.5, Math.sin(a)], 0.16, 0.05); }
      }
    });
    thing("Bấm chuông xe đạp", [0.4, 0.6, 50.5], [2, 0.6, 0.9], "chuongxe");
    thing("Mua cây kem 8K", [30, 0.8, 51.4], [1.3, 1.2, 0.5], "kem");
    thing("Cho cá ăn", [-1.4, 0, -4.9], [2, 1.1, 0.4], "choca");
    out.moving.koi = [0, 1, 2, 3, 4].map((i) => ({ k: i * 1.3, g: moving(-1.4, -1.33, -6.6, (m) => { const c = dye("gloss", i % 2 ? "#e8703a" : "#f3e6d0"); m.add(c, new THREE.SphereGeometry(0.14, 12, 8).scale(0.6, 0.4, 1.6), m.place(0, 0, 0)), m.add(c, new THREE.ConeGeometry(0.1, 0.16, 4).scale(1, 1, 0.3), m.place(0, 0, -0.28, PI / 2)); }) }));
  }

  function bicycle(x, z, lean, color) {
    const at = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, 0.12, lean * 0.4, "YXZ")).setPosition(x, 0, z), m = dye("gloss", color), P = (a, b, c) => new THREE.Vector3(a, b, c).applyMatrix4(at).toArray();
    for (const d of [-0.52, 0.52]) { add(M.than, new THREE.TorusGeometry(0.31, 0.02, 7, 30), at.clone().multiply(place(0, 0.33, d, 0, PI / 2))); for (let i = 0; i < 8; i++) add(M.inox, new THREE.CylinderGeometry(0.003, 0.003, 0.6, 4), at.clone().multiply(place(0, 0.33, d, (i * PI) / 8))); }
    for (const [p, q] of [[[0, 0.33, -0.52], [0, 0.34, -0.05]], [[0, 0.33, -0.52], [0, 0.78, -0.2]], [[0, 0.34, -0.05], [0, 0.86, -0.22]], [[0, 0.34, -0.05], [0, 0.8, 0.36]], [[0, 0.78, -0.2], [0, 0.82, 0.35]], [[0, 0.33, 0.52], [0, 0.98, 0.32]]]) rod(m, P(...p), P(...q), 0.017);
    rod(M.inox, P(-0.25, 0.98, 0.3), P(0.25, 0.98, 0.3), 0.012), add(M.than, new THREE.CapsuleGeometry(0.055, 0.14, 4, 10).scale(1, 1, 0.5), at.clone().multiply(place(0, 0.9, -0.23, PI / 2)));
    ball(M.inox, ...P(0.1, 1.01, 0.32), 0.03), add(dye("cloth", "#c9a05e"), new THREE.CylinderGeometry(0.15, 0.11, 0.2, 14, 1, true), at.clone().multiply(place(0, 0.84, 0.55)));
    wall(x, 0, z, 0.5, 1, 1.5);
  }

  // ---------- Bồ câu ở sân trường ----------

  function boCau() {
    // Bầy bồ câu: mổ thóc, có người tới gần thì bay qua chỗ khác
    out.moving.birds = Array.from({ length: 7 }, (_, i) => {
      const body = dye("matte", ["#8d949c", "#a9adb3", "#6f7680"][i % 3]), wings = [];
      const g = moving(HOPS[0][0] + Math.cos(i * 2.4) * (0.35 + i * 0.13), 0, HOPS[0][1] + Math.sin(i * 2.4) * (0.3 + i * 0.1), (m, me) => {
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
    for (const x of [16.6, 19.4, 22.2]) for (const z of [32.8, 35, 37.2]) box(LIGHT, x, 2.965, z, 1.5, 0.04, 0.28);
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
    poster(15.3, "Bánh bao trứng muối", "18K", "🥟", "#fff3d0"), poster(23.5, "Trà tắc ly bự", "15K", "🍹", "#d8f0e4");

    // Quầy của Habibo, bên trái cửa
    kit.shade = 0.96;
    box(green, 16.6, 0, 35.9, 0.7, 0.92, 3.4), box(white, 16.6, 0.92, 35.9, 0.8, 0.05, 3.5), wall(16.6, 0, 35.9, 0.75, 1, 3.45);
    box(orange, 16.96, 0.5, 35.9, 0.01, 0.12, 3.4), box(red, 16.96, 0.36, 35.9, 0.01, 0.08, 3.4);
    box(M.than, 16.55, 0.97, 35.4, 0.34, 0.1, 0.4), box(M.than, 16.48, 1.07, 35.4, 0.05, 0.3, 0.42, { rz: 0.25 }), box(dye(new THREE.MeshBasicMaterial({ color: "#a9e0d0" })), 16.455, 1.09, 35.4, 0.02, 0.24, 0.36, { rz: 0.25 }); // máy tính tiền
    box(M.inox, 16.6, 0.97, 37, 0.5, 0.06, 0.7), box(M.kinh, 16.6, 1.03, 37, 0.48, 0.5, 0.68), box(M.inox, 16.6, 1.53, 37, 0.5, 0.04, 0.7); // tủ bánh bao
    for (const y of [1.05, 1.28]) for (let i = 0; i < 8; i++) ball(dye("matte", "#fbf6ec"), 16.48 + (i % 2) * 0.22, y + 0.045, 36.78 + Math.floor(i / 2) * 0.15, 0.062, 0.8);
    box(M.inox, 16.6, 0.97, 34.55, 0.5, 0.12, 0.6);
    out.moving.sausages = moving(16.6, 1.13, 34.55, (m) => { for (let i = 0; i < 6; i++) m.add(dye("gloss", i % 2 ? "#a8402c" : "#c2603a"), new THREE.CapsuleGeometry(0.026, 0.36, 4, 10), m.place(-0.19 + i * 0.076, 0, 0, PI / 2)); });
    // Kệ sau lưng quầy, cái mũ bảo hiểm và thùng hàng của Habibo
    const back = frame(x0 + 0.2, 35.9, EAST_);
    for (let i = 0; i < 4; i++) back.box(white, 0, 1.0 + i * 0.44, 0.14, 3.2, 0.03, 0.26), rack(back, -1.6, 1.6, 1.03 + i * 0.44, 0.15, 0.24);
    back.sign([["HÔM NAY HABIBO TRỰC", 1.1], ["Hôm qua cũng vậy", 0.8]], 0, 2.76, 0.05, 2.4, 0.36, { bg: "#1f8a5b", fg: "#ffffff", frame: false });
    add(dye("gloss", "#e9ebea"), new THREE.SphereGeometry(0.15, 20, 12, 0, PI * 2, 0, PI * 0.55), place(16.62, 1.0, 36.3)), add(dye("gloss", "#9aa0a3"), new THREE.TorusGeometry(0.148, 0.014, 7, 26), place(16.62, 0.99, 36.3, PI / 2)), rod(M.than, [16.48, 0.99, 36.3], [16.55, 0.965, 36.45], 0.008);
    box(M.den, 15, 0, 34.3, 0.4, 0.26, 0.3), box(M.trang, 15, 0.26, 34.3, 0.28, 0.004, 0.2);

    // Kệ hàng giữa tiệm
    for (const x of [20.2, 22.3]) {
      box(white, x, 0, 34.4, 0.72, 0.14, 3.3), box(white, x, 0.14, 34.4, 0.05, 1.36, 3.3), wall(x, 0, 34.4, 0.72, 1.5, 3.3);
      for (const s of [-1, 1]) { const G = frame(x + s * 0.02, 34.4, s * EAST_); for (let i = 0; i < 4; i++) G.box(white, 0, 0.16 + i * 0.36, 0.17, 3.3, 0.025, 0.32), rack(G, -1.62, 1.62, 0.185 + i * 0.36, 0.2, 0.24), G.box(i % 2 ? orange : green, 0, 0.15 + i * 0.36, 0.335, 3.3, 0.045, 0.01); }
      sign([[x < 20.6 ? "BÁNH KẸO" : "MÌ, SNACK", 1]], x, 1.75, 36.08, 0.72, 0.26, SOUTH, { bg: "#1f8a5b", fg: "#ffffff", lit: false, frame: false });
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
    box(M.goSang, 22.6, 0.98, 38.3, 3.2, 0.05, 0.42), wall(22.6, 0, 38.35, 3.2, 1.05, 0.4);
    for (const x of [21.5, 22.5, 23.5]) tube(M.inox, x, 0, 37.75, 0.02, 0.14, 0.68), tube(x === 22.5 ? orange : green, x, 0.68, 37.75, 0.17, 0.17, 0.06, { sides: 20 }), wall(x, 0, 37.75, 0.3, 0.74, 0.3);
    kit.shade = 1;
    thing("Mở tủ mát", [mid, 0.3, z0 + 0.75], [w - 1, 2.1, 0.3], "tumat");
    thing("Đọc bao bì mì gói", [22.3, 0.3, 34.4], [0.76, 1.2, 3.3], "mi");

    // Máy bán nước và máy gắp thú trước tiệm
    const vx = 14.95, vend = canvasMat(256, 512, (c) => { c.fillStyle = "#1f8a5b", c.fillRect(0, 0, 256, 512), (c.fillStyle = "#e9f7f2"), c.fillRect(16, 60, 224, 270); for (let i = 0; i < 20; i++) (c.fillStyle = COLORS[(i * 5) % 9]), c.beginPath(), c.roundRect(28 + (i % 5) * 43, 74 + Math.floor(i / 5) * 64, 28, 46, 6), c.fill(), (c.fillStyle = "#fff"), c.fillRect(30 + (i % 5) * 43, 92 + Math.floor(i / 5) * 64, 24, 8); H.put(c, "NƯỚC MÁT", 128, 32, 200, 34, { color: "#ffffff" }), (c.fillStyle = "#14523a"), c.fillRect(30, 400, 196, 66), H.put(c, "10K", 60, 365, 80, 34, { color: "#ffe08a" }); }, true);
    box(green, vx, 0, z1 + 0.42, 0.95, 1.9, 0.7, { solid: true }), plane(vend, 0.9, 1.8, vx, 0.96, z1 + 0.785, SOUTH);
    thing("Mua lon nước 10K", [vx, 0, z1 + 0.5], [1, 1.9, 0.8], "maynuoc");
    const gx = 23.7, gz = z1 + 0.5;
    box(dye("gloss", "#e2607f"), gx, 0, gz, 0.95, 0.8, 0.9), box(dye("gloss", "#8d5bb0"), gx, 1.78, gz, 0.95, 0.26, 0.9), box(dye("glass", "#e9f4ff"), gx, 0.8, gz, 0.9, 0.98, 0.86), wall(gx, 0, gz, 0.95, 2, 0.9);
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(dye("gloss", "#eab63a"), gx + a * 0.45, 0.8, gz + b * 0.42, 0.05, 0.98, 0.05);
    sign([["GẮP THÚ 5K", 1.2], ["Kẹp hơi yếu, tay hơi run", 0.7]], gx, 1.91, gz + 0.46, 0.9, 0.24, SOUTH, { bg: "#8d5bb0", fg: "#ffe08a", frame: false });
    for (let i = 0; i < 14; i++) { const x = gx - 0.3 + (i % 5) * 0.15, z = gz - 0.26 + Math.floor(i / 5) * 0.24, c = dye("cloth", COLORS[(i * 5) % 9]); ball(c, x, 0.9, z, 0.09, 0.95), ball(c, x, 1.02, z + 0.02, 0.06); for (const s of [-1, 1]) ball(c, x + s * 0.042, 1.07, z + 0.02, 0.022), ball(M.than, x + s * 0.022, 1.03, z + 0.075, 0.008); }
    out.moving.claw = moving(gx, 1.7, gz, (m) => { m.rod(M.inox, [0, 0.06, 0], [0, -0.14, 0], 0.012), m.tube(M.inox, 0, -0.2, 0, 0.05, 0.06, 0.07); for (let i = 0; i < 3; i++) { const a = (i * PI * 2) / 3; m.rod(M.inox, [Math.cos(a) * 0.04, -0.2, Math.sin(a) * 0.04], [Math.cos(a) * 0.11, -0.28, Math.sin(a) * 0.11], 0.01), m.rod(M.inox, [Math.cos(a) * 0.11, -0.28, Math.sin(a) * 0.11], [Math.cos(a) * 0.04, -0.36, Math.sin(a) * 0.04], 0.01); } });
    thing("Gắp thú 5K", [gx, 0, gz], [1, 1.9, 1], "gapthu");
    motorbike(17.6, 40.05, "#c2353c", PI / 2 - 0.1);
    lampAt.push([door, 2.7, z1 + 0.6, 1.4, 7]);
  }
  function storeLogo(c, w, h) {
    c.fillStyle = "#1f8a5b", c.fillRect(0, 0, w, h * 0.12), (c.fillStyle = "#cf2f36"), c.fillRect(0, h * 0.88, w, h * 0.12);
    c.font = `900 ${h * 0.72}px "Segoe UI", system-ui, sans-serif`, (c.textAlign = "center"), (c.textBaseline = "middle"), (c.lineJoin = "round");
    for (const [t, x, color] of [["11", w * 0.32, "#e8792b"], ["/", w * 0.52, "#cf2f36"], ["7", w * 0.66, "#1f8a5b"]]) (c.lineWidth = h * 0.05), (c.strokeStyle = "#ffffff"), c.strokeText(t, x, h * 0.52), (c.fillStyle = color), c.fillText(t, x, h * 0.52);
    H.put(c, "tiện lợi vừa vừa", w * 0.5, h * 0.94, w * 0.4, h * 0.1, { color: "#ffffff", weight: 700 });
  }

  // ---------- Chuyển động ----------

  let open = 0;
  // near: có ai đứng gần cửa không
  function update(dt, t, me) {
    // Đứng trong hẻm hay ngoài kênh thì không nhìn thấy tiệm, khỏi vẽ
    const seen = me.z > 36 || (me.x > TIEM.x0 && me.z > TIEM.z0);
    if (seen !== out.seen) for (const o of out.store) o.visible = seen;
    out.seen = seen;
    const mv = out.moving, want = Math.hypot(me.x - TIEM.door, me.z - TIEM.z1) < 2.3 ? 1 : 0;
    if (want && open < 0.05 && !out.rang) (out.rang = true), Sound.play("dingdong");
    if (!want) out.rang = false;
    open += (want - open) * Math.min(1, dt * 6);
    for (const d of mv.doors) d.g.position.x = d.x + d.s * open * 0.9;
    out.gate.max.y = open > 0.5 ? -1 : 2.3; // mở thì đi lọt
    if (me.z < 5) mv.koi.forEach(({ g, k }) => { const r = 0.7 + ((k * 7) % 3) * 0.3 + (out.fed > 0 ? -0.4 : 0.5), a = t * (out.fed > 0 ? 1.5 : 0.35) + k * 2; g.position.set(-1.4 + Math.cos(a) * r * 1.4, -1.36 + (out.fed > 0 ? Math.max(0, Math.sin(t * 6 + k)) * 0.09 : 0), -6.8 + Math.sin(a) * r * 0.7), (g.rotation.y = -a); });
    out.fed = Math.max(0, (out.fed ?? 0) - dt);
    if (me.z < 38) return;
    flock(dt, t, me);
    out.claw = Math.max(0, (out.claw ?? 0) - dt);
    const c = 3 - out.claw, down = Math.max(0, Math.sin(((c - 1.1) / 1.6) * PI)) * (c > 1.1 && c < 2.7 ? 1 : 0);
    mv.claw.position.set(23.7 + (out.claw ? Math.sin(Math.min(1, c / 1.1) * PI * 0.5) * 0.22 * (c > 2.7 ? (3 - c) / 0.3 : 1) : 0), 1.7 - down * 0.42, TIEM.z1 + 0.5);
  }

  const HOPS = [[-6, 57.4], [-15.6, 60.7], [-2.2, 62.4], [-13, 55.4]]; // mấy chỗ bồ câu hay đáp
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

  sap(), boCau(), kit.flush();
  const from = scene.children.length;
  tiem();
  kit.flush();
  out.store = scene.children.slice(from);
  const gate = (out.gate = new THREE.Box3(new THREE.Vector3(TIEM.door - 0.95, 0, TIEM.z1 - 0.16), new THREE.Vector3(TIEM.door + 0.95, 2.3, TIEM.z1 - 0.1)));
  kit.solids.push(gate);
  return { ...out, update, out, bicycle };
}
