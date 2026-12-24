// Ngoài con hẻm: phố ở đầu hẻm (z từ 38 tới 52), trường đại học bên kia đường, và bờ kênh phía sau xóm (z dưới 2).
// Khu phía đông (chợ, công viên, tiệm 11/7) nằm bên town.js.
// Dùng lại đồ nghề của alley.js: kit là chỗ gom khối, sign là bảng hiệu, tree là cây...

const PHO = { x0: -25, x1: 64, z0: 38.2, road: 44.5, z1: 51.6 }; // phố đi được từ x0 tới x1
const KENH = { x0: -20, x1: 40.6, rail: -5 }; // bờ kè đi được từ lan can tới sau lưng xóm
const TRUONG = { x: -9, z: 51.6, back: 67, west: -21, east: 3 }; // x là giữa cổng trường

const VACH = [-5, 33]; // hai chỗ có vạch qua đường

function buildStreet(scene, { kit, sign, tree, stool, motorbike, plant, H }) {
  const { paint, R, M, WINDOWS, dye, makeBatch } = Scenery;
  const { box, tube, ball, rod, blade, leaves, add, place, wall } = kit;
  const PI = Math.PI;
  const NORTH = PI, SOUTH = 0; // mặt chữ quay về -z, +z
  const lampAt = []; // chỗ cần quầng sáng: x, y, z, cỡ, vệt sáng dưới đất rộng bao nhiêu
  const { pane } = H;

  // ---------- Đồ dùng chung ----------

  // Một căn nhà phố từ x0 tới x1. z: mặt tiền. dir: mặt tiền nhìn về +z (1) hay -z (-1)
  const shop = (x0, x1, z, dir, floors, mat, more) => H.house(H.frame((x0 + x1) / 2, z, dir > 0 ? SOUTH : NORTH), x1 - x0, floors, mat, more);
  // Dãy nhà xa, ngoài chỗ đi tới được: ít chi tiết cho nhẹ máy, nhưng bề ngang, số tầng, mái và cửa vẫn khác nhau
  const FAR = [M.kem, M.lam, M.vang, M.hong, M.xanh, M.trangVoi, dye("plaster", "#c98a6a", 3), dye("plaster", "#a9b7a0", 3)];
  function row(x0, x1, z, dir) {
    for (let x = x0, i = Math.abs(Math.round(x0 + z)); x < x1 - 1.5; i++) {
      const w = 3.8 + ((i * 13) % 7) * 0.62, end = x1 - x - w < 3 ? x1 : x + w;
      shop(x, end, z, dir, 2 + ((i * 7) % 4), FAR[(i * 5) % 8], { near: false, k: i });
      x = end;
    }
  }
  function bench(x, z, turn = 0) {
    const long = turn ? 0.44 : 1.5, deep = turn ? 1.5 : 0.44;
    box(M.beTong, x, 0.4, z, long, 0.08, deep);
    for (const s of [-1, 1]) box(M.beTong, x + (turn ? 0 : s * 0.55), 0, z + (turn ? s * 0.55 : 0), turn ? 0.36 : 0.16, 0.4, turn ? 0.16 : 0.36);
    wall(x, 0, z, long, 0.48, deep);
  }
  function shadeTree(x, z, h, r, flower) {
    tree(x, z, h, r, flower);
    for (const s of [-1, 1]) box(M.beTong, x + s * 0.5, 0, z, 0.1, 0.16, 1.1), box(M.beTong, x, 0, z + s * 0.5, 0.9, 0.16, 0.1);
    box(M.datNung, x, 0, z, 0.9, 0.07, 0.9);
    wall(x, 0, z, 0.36, 3, 0.36);
  }
  function streetLamp(x, z, over) {
    tube(M.beTong, x, 0, z, 0.1, 0.14, 0.5);
    tube(M.sat, x, 0, z, 0.045, 0.075, 6, { sides: 12 });
    rod(M.sat, [x, 5.9, z], [x, 6.2, z + over], 0.035);
    box(M.sat, x, 6.14, z + over, 0.22, 0.08, 0.6);
    box(M.den1, x, 6.1, z + over, 0.16, 0.045, 0.46);
    wall(x, 0, z, 0.26, 3, 0.26);
    lampAt.push([x, 6.05, z + over, 1.5, 9]);
  }
  // Cột điện bê tông ngoài phố
  function pole(x, z) {
    tube(M.beTong, x, 0, z, 0.11, 0.17, 7.6, { sides: 12 });
    for (const y of [6.5, 7.1]) box(M.sat, x, y, z, 0.07, 0.08, 1.3);
    wall(x, 0, z, 0.32, 3, 0.32);
  }
  function wires(list) {
    const p = [];
    for (const [a, b, sag] of list) for (let i = 0; i < 12; i++) for (const t of [i / 12, (i + 1) / 12]) p.push(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * sag, a[2] + (b[2] - a[2]) * t);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: "#1c1f22" })));
  }

  // ---------- Phố ----------

  function pho() {
    const near = 38.7, far = PHO.z1, tile = dye("floorTile", "#d8c6b0", 0.6);
    box(tile, 20, -0.204, 39.45, 190, 0.2, 3.1); // thấp hơn nền hẻm một chút xíu để hai mặt chồng nhau không bị nhấp nháy
    box(tile, 20, -0.2, 49.8, 190, 0.2, 3.6);
    box(dye("road", "#a3a2a4", 5), 20, -0.13, PHO.road, 190, 0.1, 7);
    for (const z of [41, 48]) box(M.beTong, 20, -0.2, z, 190, 0.215, 0.18);
    for (let x = -72; x < 113; x += 3) if (VACH.every((v) => Math.abs(x - v) > 2.6)) box(M.trang, x, -0.031, PHO.road, 1.4, 0.004, 0.14);
    for (const v of VACH) {
      for (let z = 41.55; z < 47.8; z += 0.92) box(M.trang, v, -0.031, z, 3, 0.004, 0.46); // vạch qua đường
      for (const z of [40.75, 48.25]) {
        const post = v > 0 ? v - 1.9 : v + 1.9;
        rod(M.sat, [post, 0, z], [post, 2.6, z], 0.03);
        sign([], post, 2.4, z + (z < 44 ? -0.05 : 0.05), 0.55, 0.55, z < 44 ? NORTH : SOUTH, { bg: "#1f5fae", lit: false, frame: false, art(c, w, h) { c.fillStyle = "#fff", c.beginPath(), c.moveTo(w / 2, h * 0.12), c.lineTo(w * 0.9, h * 0.84), c.lineTo(w * 0.1, h * 0.84), c.fill(); H.icon(c, "🚸", w / 2, h * 0.6, h * 0.4); } });
        wall(post, 0, z, 0.1, 2.4, 0.1);
      }
    }

    const S = H.STUFF;
    // Hai căn kẹp đầu hẻm mỏng thôi, vì sau lưng đã là nhà trong hẻm
    shop(-8.6, -2.5, near, 1, 3, M.vang, { depth: 1.6, k: 1, ground: "go", win: "vom", roof: "phap", awn: "ngoi", kind: "hop", side: -1, name: { name: "VÀNG MÃ BÀ TƯ", sub: "Nhang, đèn, đồ cúng", icon: "🏮", bg: "#a8242c", fg: "#ffe08a", hot: "#d9a441", look: "co" } });
    shop(2.5, 8.6, near, 1, 3, M.lam, { depth: 1.6, k: 6, ground: "cuon", win: "bancong", roof: "santhuong", awn: "ton", side: 1, name: { name: "ĐIỆN NƯỚC ANH TÁM", sub: "Sửa ống nước, bóng đèn, quạt máy", icon: "💡", bg: "#1f4f96", fg: "#ffffff", hot: "#f0a92c", look: "soc" } });
    shop(-14.4, -8.6, near, 1, 4, M.trangVoi, { k: 3, ground: "kinh", win: "kinh", win2: "lam", roof: "tum", awn: "kinh", trim: M.dong, side: 1, name: { name: "Tóc Xinh", sub: "Gội đầu 30K, cắt, uốn, nhuộm", icon: "💇", bg: "#2b2230", fg: "#ffd7e6", hot: "#ff6fa5", look: "den" } });
    shop(-20, -14.4, near, 1, 2, M.xanh, { k: 4, ground: "mo", inside: S.tho, win: "gach", roof: "ton", awn: "ton", kind: "bat", name: { name: "SỬA KHÓA", sub: "Làm chìa lấy liền", tel: "Gọi là tới", icon: "🔑", bg: "#eab63a", fg: "#23262a", hot: "#b8323a", look: "bangke", list: ["Mở khóa nhà", "Mở khóa xe", "Khóa miệng: không nhận"] } });
    shop(-25.4, -20, near, 1, 3, M.hong, { k: 5, ground: "mo", inside: S.bep, win: "chop", win2: "khung", roof: "ngoi", awn: "bat", kind: "bong", name: { name: "HỦ TIẾU DÌ SÁU", sub: "Nước lèo hầm từ 4 giờ sáng", icon: "🍜", bg: "#b8242c", fg: "#fff3cf", hot: "#e08a2c", look: "dai" } });
    shop(8.6, 14.2, near, 1, 2, dye("plaster", "#e8c7d8", 3), { k: 7, ground: "kinh", win: "tron", roof: "bang", awn: "bat", trim: M.trang, side: -1, name: { name: "Trà Sữa Mèo Lười", sub: "Trân châu nấu mỗi sáng", icon: "🧋", bg: "#f6dbe7", fg: "#7a3b63", hot: "#c06a9b", look: "tron" } });
    shop(14.2, 20, near, 1, 4, M.kem, { k: 8, ground: "kinh", win: "lam", roof: "bang", awn: "be", trim: M.inox, name: { name: "NHÀ THUỐC AN TÂM", sub: "Mở 7 giờ tới 22 giờ", icon: "💊", bg: "#ffffff", fg: "#1c7a4a", hot: "#1c9a5a", look: "soc" }, side: 1 });
    shop(20, 25.2, near, 1, 2, dye("plaster", "#d8a47a", 3), { k: 11, ground: "mo", inside: S.bep, win: "khung", roof: "dauhoi", awn: "ton", kind: "bat", name: { name: "BÚN BÒ O THẢO", sub: "Có giò, có chả", icon: "🍲", bg: "#d9571f", fg: "#fff3cf", hot: "#8a1f22", look: "bangke", list: ["Tô thường 35K", "Tô đặc biệt 50K", "Thêm bún: khỏi trả"] } });
    // Bên kia đường, cạnh trường
    shop(TRUONG.east, 9, far, -1, 3, M.lam, { k: 9, ground: "kinh", win: "kinh", roof: "tum", awn: "be", name: { name: "PHOTO MINH TÂM", sub: "In màu, đóng cuốn, scan", tel: "300đ/tờ", icon: "🖨️", bg: "#f7f3e6", fg: "#1f4f96", hot: "#d8453f", look: "bangke", list: ["In đen trắng", "In màu", "Đóng cuốn"] } });
    shop(9, 14.8, far, -1, 3, M.vang, { k: 10, ground: "mo", inside: S.bep, win: "chop", win2: "bancong", roof: "ngoi", awn: "bat", kind: "bong", side: -1, name: { name: "CƠM TẤM ĐÊM", sub: "Sườn, bì, chả, trứng ốp la", icon: "🍛", bg: "#2f6b3a", fg: "#fff3cf", hot: "#e0a02c", look: "dai" } });
    shop(14.8, 20.4, far, -1, 2, dye("wallTile", "#a5553c", 0.6), { k: 12, ground: "mo", inside: S.sach, win: "vom", roof: "phap", awn: "khong", kind: "go", at: 3.3, name: { name: "Nhà Sách Cũ", sub: "Mua bán sách cũ, truyện tranh", icon: "📚", bg: "#5a3d2a", fg: "#f7e3b5", hot: "#d9a441", look: "co" } });
    shop(20.4, 26, far, -1, 4, dye("plaster", "#59606e", 3), { k: 13, ground: "kinh", win: "lam", win2: "kinh", roof: "bang", awn: "khong", trim: M.than, side: 1, name: { name: "NET 417", sub: "Máy lạnh, có mì gói", icon: "🎮", bg: "#14161f", fg: "#8ff0ff", hot: "#7b5cff", look: "den" } });
    shop(26, 31, far, -1, 2, M.xanh, { k: 14, ground: "mo", inside: S.tap, win: "bancong", roof: "santhuong", awn: "bat", name: { name: "KEM CÂY BÀ NGOẠI", sub: "Kem chuối, kem dừa 8K", icon: "🍦", bg: "#fff4d8", fg: "#b8453a", hot: "#59b7a5", look: "tron" } });
    shop(-27, TRUONG.west, far, -1, 3, M.kem, { k: 15, ground: "sat", win: "chop", win2: "gach", roof: "ton", awn: "ton", name: { name: "TẠP HÓA CHÚ BA", sub: "Bán lẻ như bán sỉ", icon: "🛒", bg: "#c93a40", fg: "#ffffff", hot: "#1f4f96", look: "soc" } });
    // Bảng giá đứng trước tiệm
    H.menu(H.frame(-23.8, near, SOUTH), 0.4, 1.7, [["HỦ TIẾU", 1.4], ["Khô 35K", 1], ["Nước 35K", 1], ["Con nít 20K", 1]]);
    H.menu(H.frame(13.2, near, SOUTH), 0.2, 1.75, [["HÔM NAY", 1.2], ["Trà đào 25K", 1], ["Sữa tươi 28K", 1], ["Ít đường: 0đ", 1]], "#f7f1dc");
    H.menu(H.frame(10, far, NORTH), 0.2, 0.9, [["CƠM TẤM", 1.3], ["Sườn 35K", 1], ["Bì chả 30K", 1], ["Canh: tặng", 1]]);

    // Trạm xe buýt
    for (const x of [7.5, 10.5]) rod(M.sat, [x, 0, 50.9], [x, 2.5, 50.9], 0.04), wall(x, 0, 50.9, 0.12, 2.5, 0.12);
    box(M.xanhNhua, 9, 2.5, 50.6, 3.6, 0.07, 1.5, { rx: 0.06 });
    box(M.kinh, 9, 0.5, 50.95, 2.9, 1.7, 0.03);
    box(M.go, 9, 0.42, 50.62, 2.6, 0.06, 0.4);
    for (const s of [-1, 1]) box(M.sat, 9 + s * 1.1, 0, 50.62, 0.06, 0.42, 0.36);
    wall(9, 0, 50.72, 2.9, 0.48, 0.55);
    wall(9, 0.5, 50.95, 2.9, 1.7, 0.1);
    sign([["TRẠM 417", 1.2], ["Tuyến: Hẻm, Chợ, Công viên", 0.8]], 9, 2.82, 50.0, 2.4, 0.42, NORTH, { bg: "#1f4f96", fg: "#ffffff" });

    // Xe hủ tiếu gõ, bàn ghế trên lề
    const cart = [18.4, 49.9];
    box(M.inox, cart[0], 0.35, cart[1], 1.5, 0.55, 0.7);
    box(M.go, cart[0], 0.9, cart[1], 1.7, 0.05, 0.9);
    box(M.kinh, cart[0] - 0.3, 0.95, cart[1], 0.9, 0.5, 0.6);
    box(M.do, cart[0], 1.95, cart[1], 1.9, 0.06, 1.1);
    for (const a of [-0.8, 0.8]) for (const b of [-0.4, 0.4]) rod(M.inox, [cart[0] + a, 0.35, cart[1] + b], [cart[0] + a, 1.95, cart[1] + b], 0.015);
    for (const a of [-0.5, 0.5]) for (const b of [-0.4, 0.4]) { tube(M.inox, cart[0] + a, 0.205, cart[1] + b, 0.04, 0.04, 0.06, { rx: PI / 2, sides: 12 }); for (let i = 0; i < 4; i++) { const q = (i * PI) / 4; rod(M.inox, [cart[0] + a - Math.cos(q) * 0.19, 0.235 - Math.sin(q) * 0.19, cart[1] + b], [cart[0] + a + Math.cos(q) * 0.19, 0.235 + Math.sin(q) * 0.19, cart[1] + b], 0.006, 4); } }
    for (const a of [-0.5, 0.5]) for (const b of [-0.4, 0.4]) add(M.than, new THREE.TorusGeometry(0.2, 0.035, 8, 20), place(cart[0] + a, 0.235, cart[1] + b));
    tube(M.inox, cart[0] + 0.5, 0.95, cart[1], 0.24, 0.22, 0.32, { sides: 22 });
    ball(M.den1, cart[0], 1.85, cart[1], 0.07);
    wall(cart[0], 0, cart[1], 1.7, 1.95, 0.9);
    sign([["HỦ TIẾU GÕ", 1]], cart[0], 0.63, cart[1] - 0.365, 1.3, 0.3, NORTH, { bg: "#ffd98a", fg: "#8a1f22", lit: false, frame: false });
    lampAt.push([cart[0], 1.85, cart[1], 1.1, 4]);
    for (const x of [15.2, 21.6]) {
      box(M.inox, x, 0.45, 50.1, 0.62, 0.035, 0.62);
      for (const a of [-0.24, 0.24]) for (const b of [-0.24, 0.24]) rod(M.inox, [x + a, 0, 50.1 + b], [x + a, 0.45, 50.1 + b], 0.014);
      wall(x, 0, 50.1, 0.6, 0.48, 0.6);
      for (const [a, b] of [[-0.62, 0], [0.62, 0], [0, 0.62]]) stool(x + a, 50.1 + b, x > 20 ? M.do : M.xanhNhua);
    }

    shadeTree(-14, 40.1, 3.6, 1.5);
    shadeTree(14, 40.1, 3.4, 1.45);
    shadeTree(13, 48.75, 3.5, 1.5, true);
    shadeTree(-2.6, 48.75, 3.7, 1.6);
    shadeTree(-18, 48.75, 3.5, 1.6, true);
    shadeTree(27.5, 40.1, 3.4, 1.4), shadeTree(41, 40.1, 3.5, 1.5, true), shadeTree(56, 40.1, 3.6, 1.6);
    shadeTree(29.4, 48.75, 3.5, 1.5), shadeTree(39, 48.75, 3.7, 1.6), shadeTree(47, 48.75, 3.5, 1.6, true), shadeTree(55, 48.75, 3.6, 1.6), shadeTree(62, 48.75, 3.5, 1.5);
    for (const [x, z, over] of [[-19.5, 40.7, 0.9], [-7.4, 40.7, 0.9], [7.4, 40.7, 0.9], [19.5, 40.7, 0.9], [30.4, 40.7, 0.9], [41.9, 40.7, 0.9], [60, 40.7, 0.9], [42.6, 48.3, -0.9], [55.6, 48.3, -0.9]]) streetLamp(x, z, over);
    const poles = [-24, 3.1, 23.4, 43.5, 63.2];
    for (const x of poles) pole(x, 48.45);
    const line = [];
    for (const y of [6.62, 7.22]) for (const s of [-0.55, 0.55]) {
      const hang = (a, b) => line.push([[a, y, 48.45 + s], [b, y, 48.45 + s], 0.7]);
      poles.forEach((x, i) => hang(x, poles[i + 1] ?? HAM.dong));
      hang(poles[0], HAM.tay);
    }
    wires(line);

    // Hai đầu phố: rào sắt với miệng hầm chui nằm bên skyline.js, đây chỉ là vách chặn
    for (const [x, s] of [[PHO.x0, -1], [PHO.x1, 1]]) wall(x + s * 0.6, 0, 45, 1, 3, 14);
    motorbike(5.4, 40.25, "#3a7d5a", PI / 2 - 0.12);
    motorbike(10.6, 39.6, "#c2353c", 0.2);
    motorbike(11.5, 39.6, "#2b2d30", 0.12);
  }

  // ---------- Trường đại học ----------

  function truong() {
    const { x: gx, z: front, back, west, east } = TRUONG, mid = (west + east) / 2;
    box(dye("floorTile", "#dccbb4", 0.45), mid, -0.1, (front + 73) / 2, east - west, 0.1, 73 - front);
    // Hàng rào: chân tường, trụ, song sắt. Phòng bảo vệ nằm sát cổng nên khúc đó không có rào
    const fence = (a, b) => {
      box(M.vang, (a + b) / 2, 0, front, b - a, 0.6, 0.24);
      box(M.trangVoi, (a + b) / 2, 0.6, front, b - a, 0.06, 0.32);
      for (const y of [0.8, 1.85]) box(M.lam, (a + b) / 2, y, front, b - a, 0.05, 0.05);
      for (let x = a + 0.12; x < b; x += 0.2) rod(M.lam, [x, 0.66, front], [x, 2.05, front], 0.012, 5);
      const n = Math.max(1, Math.round((b - a) / 3));
      for (let i = 0; i <= n; i++) box(M.vang, a + ((b - a) * i) / n, 0, front, 0.34, 2.15, 0.34), box(M.trangVoi, a + ((b - a) * i) / n, 2.15, front, 0.44, 0.08, 0.44);
      wall((a + b) / 2, 0, front, b - a, 2.4, 0.34);
    };
    fence(west, gx - 2.75);
    // Trống trường
    for (const s of [-1, 1]) box(M.goToi, -12.4 + s * 0.42, 0, 53.4, 0.09, 1.25, 0.5), box(M.goToi, -12.4 + s * 0.42, 0, 53.4, 0.12, 0.08, 0.8);
    add(M.do, new THREE.CylinderGeometry(0.4, 0.4, 0.62, 28), place(-12.4, 0.98, 53.4, PI / 2)), add(M.do, new THREE.SphereGeometry(0.46, 24, 12).scale(1, 1, 0.66), place(-12.4, 0.98, 53.4));
    for (const s of [-1, 1]) add(dye("matte", "#f0dfb8"), new THREE.CylinderGeometry(0.39, 0.39, 0.03, 28), place(-12.4, 0.98, 53.4 + s * 0.32, PI / 2)), add(M.dong, new THREE.TorusGeometry(0.4, 0.02, 7, 30), place(-12.4, 0.98, 53.4 + s * 0.31));
    rod(M.goSang, [-11.98, 1.3, 53.2], [-11.98, 1.32, 53.62], 0.022), wall(-12.4, 0, 53.4, 1, 1.4, 0.7);
    fence(gx + 5.1, east);
    for (const x of [west, east]) box(M.vang, x, 0, (front + back) / 2, 0.24, 2.4, back - front, { solid: true }), box(M.trangVoi, x, 2.4, (front + back) / 2, 0.34, 0.08, back - front);

    // Cổng, một cánh mở
    for (const s of [-1, 1]) {
      const x = gx + s * 2.5;
      box(M.vang, x, 0, front, 0.6, 4.3, 0.6, { solid: true });
      box(M.gachDo, x, 0, front, 0.66, 0.9, 0.66);
      box(M.trangVoi, x, 4.3, front, 0.76, 0.14, 0.76);
      ball(M.den1, x, 4.62, front, 0.17);
      lampAt.push([x, 4.62, front, 1]);
    }
    for (const facing of [NORTH, SOUTH]) sign(facing ? [["TRƯỜNG ĐẠI HỌC", 1], ["VEN SÔNG", 1.7]] : [["VỀ CẨN THẬN", 1.3], ["Nhìn hai bên rồi hãy qua đường", 0.8]], gx, 3.75, front + (facing ? -0.16 : 0.16), 4.4, 1.15, facing, { bg: "#1f4f96", fg: "#ffffff" });
    const leaf = (x0, z0, dx, dz) => {
      for (let i = 0; i <= 10; i++) rod(M.lam, [x0 + dx * i * 0.1, 0.08, z0 + dz * i * 0.1], [x0 + dx * i * 0.1, 2.1 + Math.sin(i * 0.314) * 0.25, z0 + dz * i * 0.1], 0.014, 6);
      for (const y of [0.25, 1.15, 2.05]) rod(M.xanhNhua, [x0, y, z0], [x0 + dx, y, z0 + dz], 0.028, 6);
    };
    leaf(gx - 2.2, front + 0.32, 0, 2);
    wall(gx - 2.2, 0, front + 1.32, 0.12, 2.3, 2);
    leaf(gx + 2.2, front + 0.32, 0, 2);
    wall(gx + 2.2, 0, front + 1.32, 0.12, 2.3, 2);

    // Phòng bảo vệ, phòng đào tạo ngồi ké
    const bx = gx + 3.95;
    box(M.kem, bx, 0, front + 1.1, 2.3, 2.6, 2.4, { solid: true });
    box(M.tonXanh, bx, 2.62, front + 0.9, 2.8, 0.05, 3.1, { rx: -0.08 });
    box(M.gachDo, bx, 0, front - 0.11, 2.32, 0.85, 0.06);
    box(pane(2), bx, 0.95, front - 0.115, 1.35, 1.05, 0.04);
    box(M.go, bx, 0.86, front - 0.22, 1.6, 0.06, 0.34);
    for (const s of [-1, 0, 1]) box(M.trang, bx + s * 0.68, 0.92, front - 0.13, 0.05, 1.12, 0.06);
    sign([["PHÒNG ĐÀO TẠO", 1.2], ["(ngồi ké bảo vệ)", 0.8]], bx, 2.3, front - 0.17, 1.9, 0.44, NORTH, { bg: "#1f4f96", fg: "#ffffff" });

    // Bảng thông báo gắn trên rào, có mái che
    const nx = gx - 4.6, nz = front - 0.2;
    box(dye("cloth", "#2f6b52"), nx, 0.85, nz, 1.75, 1.25, 0.07);
    for (const s of [-1, 1]) box(M.goToi, nx + s * 0.89, 0, nz, 0.07, 2.16, 0.1);
    for (const y of [0.8, 2.08]) box(M.goToi, nx, y, nz, 1.84, 0.07, 0.1);
    box(M.tonDo, nx, 2.24, nz - 0.12, 1.96, 0.03, 0.6, { rx: 0.2 });
    const note = (title, x, y, bg, tilt) => sign([[title, 1.3], ["――――――", 0.6, "#8a938f"], ["――――", 0.6, "#8a938f"], ["―――――", 0.6, "#8a938f"]], nx + x, y, nz - 0.045, 0.42, 0.44, NORTH, { bg, fg: "#24413a", lit: false, tilt, weight: 800 });
    note("LỊCH HỌC", 0.55, 1.72, "#ffffff", 0.03);
    note("HỌC PHÍ", 0.03, 1.7, "#fdeeb0", -0.02);
    note("NỘI QUY", -0.5, 1.73, "#ffffff", 0.02);
    note("LỊCH THI", 0.5, 1.15, "#dcebf7", -0.03);

    // Dãy phòng học bốn tầng, hành lang phía trước như trường ở mình
    const long = east - west, hall = back - 1.7, H = 3.2;
    box(M.vang, mid, 0, back + 3, long, H * 4 + 0.4, 6, { solid: true });
    box(M.trangVoi, mid, H * 4 + 0.4, back + 2.3, long + 0.3, 0.2, 7.6);
    for (let f = 0; f < 4; f++) {
      if (f) {
        box(M.trangVoi, mid, f * H - 0.14, (hall + back) / 2 - 0.05, long, 0.16, 1.9);
        box(M.kem, mid, f * H, hall, long, 0.5, 0.1);
        for (const y of [0.72, 0.95]) rod(M.lam, [west, f * H + y, hall], [east, f * H + y, hall], 0.028);
        for (let x = west + 0.8; x < east; x += 1.6) rod(M.lam, [x, f * H + 0.5, hall], [x, f * H + 0.95, hall], 0.016, 5);
      }
      for (let i = 0; i < 8; i++) {
        const x = west + 1.5 + i * 3;
        if (i % 4 === 1) box(M.cua, x, f * H, back - 0.03, 1, 2.15, 0.08);
        else box(pane(i + f), x, f * H + 0.95, back - 0.02, 1.7, 1.4, 0.06), box(M.trang, x, f * H + 0.86, back - 0.05, 1.86, 0.08, 0.14);
      }
    }
    for (let i = 0; i <= 6; i++) {
      const x = west + 0.3 + (i * (long - 0.6)) / 6;
      box(M.trangVoi, x, 0, hall, 0.32, H * 4 + 0.4, 0.32);
      wall(x, 0, hall, 0.32, 3, 0.32);
    }
    box(M.beTong, mid, 0, hall + 0.8, long - 0.3, 0.05, 1.9);
    sign([["HỌC, HỌC NỮA, RỒI NGỦ", 1]], mid, H * 3 - 0.02 + 0.28, hall - 0.09, 9, 0.62, NORTH, { bg: "#b8323a", fg: "#ffe08a", frame: false });
    // Đồng hồ trường, mười năm nay chỉ một giờ
    tube(M.goToi, mid, H * 4 - 0.02, hall - 0.12, 0.62, 0.62, 0.12, { rx: PI / 2, sides: 32 });
    tube(M.giay, mid, H * 4 - 0.02, hall - 0.16, 0.54, 0.54, 0.12, { rx: PI / 2, sides: 32 });
    const cy = H * 4 + 0.04;
    rod(M.than, [mid, cy, hall - 0.24], [mid - 0.24, cy + 0.16, hall - 0.24], 0.022);
    rod(M.than, [mid, cy, hall - 0.24], [mid + 0.04, cy + 0.42, hall - 0.24], 0.015);

    // Sân: cây, ghế đá, sân bóng, nhà xe
    shadeTree(-4.2, 60.5, 3.8, 2, true);
    shadeTree(-9, 57.4, 3.6, 1.7);
    shadeTree(-19, 55, 3.6, 1.8, true);
    bench(-5.7, 60.5, 1);
    bench(-9, 58.9);
    bench(-9, 55.8);
    bench(-17.2, 55, 1);
    const court = { x0: -20, x1: -11.2, z0: 56.8, z1: 64.6 };
    for (const z of [court.z0, court.z1]) box(M.trang, (court.x0 + court.x1) / 2, 0.001, z, court.x1 - court.x0, 0.005, 0.07);
    for (const x of [court.x0, court.x1]) box(M.trang, x, 0.001, (court.z0 + court.z1) / 2, 0.07, 0.005, court.z1 - court.z0);
    add(M.trang, new THREE.RingGeometry(1.1, 1.17, 40), place((court.x0 + court.x1) / 2, 0.006, (court.z0 + court.z1) / 2, -PI / 2));
    {
      const x = (court.x0 + court.x1) / 2, z = court.z1;
      for (const s of [-1, 1]) {
        rod(M.trang, [x + s * 1.25, 0, z], [x + s * 1.25, 1.3, z], 0.035), rod(M.sat, [x + s * 1.25, 1.3, z], [x + s * 1.25, 0, z + 0.6], 0.02);
        wall(x + s * 1.25, 0, z + 0.1, 0.09, 1.3, 0.3);
      }
      rod(M.trang, [x - 1.25, 1.3, z], [x + 1.25, 1.3, z], 0.035);
      for (let i = 1; i < 12; i++) rod(M.trang, [x - 1.25 + i * 0.208, 1.3, z], [x - 1.25 + i * 0.208, 0, z + 0.6], 0.004, 4);
      for (let i = 1; i < 6; i++) rod(M.trang, [x - 1.25, 1.3 - i * 0.22, z + i * 0.1], [x + 1.25, 1.3 - i * 0.22, z + i * 0.1], 0.004, 4);
    }
    box(M.tonXanh, 1.5, 2.55, 59, 2.7, 0.04, 6.6, { rz: 0.09 });
    for (const z of [56, 62]) for (const x of [0.35, 2.6]) rod(M.sat, [x, 0, z], [x, 2.6, z], 0.035);
    for (const z of [56, 62]) for (const x of [0.35, 2.6]) wall(x, 0, z, 0.12, 2.5, 0.12);
    ["#2f6ac0", "#e8e4d8", "#c2353c", "#25272a", "#eab63a"].forEach((c, i) => motorbike(1.7, 56.8 + i * 1.05, c, -PI / 2 + (i % 2 ? 0.08 : -0.05)));
    sign([["GỬI XE 3K", 1.2], ["Nhớ khóa cổ xe", 0.8]], 0.3, 2.2, 59, 1.7, 0.46, -PI / 2, { bg: "#eab63a", fg: "#25272a", lit: false });
    sign([["SÂN BÓNG", 1.1], ["Mở tới 18 giờ", 0.8]], -13.2, 1.25, 54.1, 1.5, 0.5, NORTH, { bg: "#2f6b52", fg: "#ffffff", lit: false });
    for (const s of [-1, 1]) rod(M.goToi, [-13.2 + s * 0.6, 0, 54.16], [-13.2 + s * 0.6, 1.5, 54.16], 0.03);
    wall(-13.2, 0, 54.16, 1.5, 1.5, 0.12);
  }

  // ---------- Bờ kênh ----------

  let water = null;
  const bobbing = [];
  // Mặt nước gợn: vẽ tấm ảnh ghi hướng nghiêng của sóng (normal map), rồi cho hai lớp trôi ngược nhau
  function waveMap() {
    const n = 256, cv = document.createElement("canvas"), c = cv.getContext("2d");
    cv.width = cv.height = n;
    const image = c.createImageData(n, n), waves = [];
    for (let i = 0; i < 26; i++) waves.push([Math.round(R(9, -9)), Math.round(R(12, 2)), paint() * 7, 1]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let dx = 0, dy = 0;
      for (const [a, b, p] of waves) {
        const s = Math.cos(((x * a + y * b) / n) * PI * 2 + p) / Math.hypot(a, b);
        dx += s * a, dy += s * b;
      }
      const o = (y * n + x) * 4;
      image.data.set([128 + dx * 14, 128 + dy * 14, 255, 255], o);
    }
    c.putImageData(image, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }
  function palm(x, z, h, lean = 0.12) {
    const at = (t) => [x + lean * h * t * t, h * t, z + lean * 0.4 * h * t * t];
    for (let i = 0; i < 7; i++) rod(M.voCay, at(i / 7), at((i + 1) / 7), 0.13 - i * 0.008, 9);
    const top = at(1);
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4, up = i < 5 ? 0.75 : 0.2, long = R(2.3, 1.8);
      const leafAt = (t) => [top[0] + Math.cos(a) * long * t, top[1] + (up * t - 1.05 * t * t) * long * 0.7, top[2] + Math.sin(a) * long * t];
      for (let k = 0; k < 5; k++) rod(dye("matte", "#6d8a3a"), leafAt(k / 5), leafAt((k + 1) / 5), 0.018, 4);
      for (let k = 1; k < 13; k++) for (const s of [-1, 1]) {
        const t = k / 12.5, b = a + s * (1.15 - t * 0.5);
        blade(dye("blade", ["#4f8f3c", "#5c9a45", "#3f7d35"][k % 3]), leafAt(t), [Math.cos(b), -0.35, Math.sin(b)], 0.62 * (1.1 - t * 0.5), 0.09, 0.25);
      }
    }
    for (let i = 0; i < 5; i++) ball(dye("matte", "#7a9a3c"), top[0] + Math.cos(i * 1.3) * 0.18, top[1] - 0.16, top[2] + Math.sin(i * 1.3) * 0.18, 0.12, 1.15);
  }
  function boat(long, color, roof) {
    const g = new THREE.Group(), m = makeBatch(g);
    const L = long / 2;
    m.cut(M.goToi, [[-L, 0.62], [-L * 0.8, 0.02], [L * 0.72, 0.02], [L, 0.74], [L * 0.7, 0.44], [-L * 0.7, 0.42]], 1.15, m.place(0, 0, 0), 0.05);
    m.box(dye("gloss", color), 0, 0.36, 0, 1.2, 0.09, long * 0.72);
    m.box(M.go, 0, 0.44, 0, 0.95, 0.03, long * 0.66);
    // Be thuyền nhô lên, ván ngồi, mái chèo gác dọc
    for (const s of [-1, 1]) m.box(dye("gloss", color), s * 0.57, 0.4, 0, 0.06, 0.16, long * 0.72), m.box(M.goSang, s * 0.5, 0.5, 0, 0.09, 0.04, long * 0.7);
    for (const z of roof ? [0.3] : [-0.24, 0.24]) m.box(M.goSang, 0, 0.53, z * long, 1.08, 0.04, 0.22);
    m.rod(M.goSang, [0.24, 0.6, -L * 0.6], [0.3, 0.6, L * 0.45], 0.02, 8), m.box(M.goSang, 0.24, 0.585, -L * 0.68, 0.13, 0.03, 0.34);
    for (const s of [-1, 1]) m.ball(M.trang, s * 0.585, 0.42, L * 0.72, 0.1, 1, 0.3, 1.3), m.ball(M.than, s * 0.6, 0.42, L * 0.73, 0.05, 1, 0.4, 1);
    if (roof) m.add(M.sachVang, new THREE.CylinderGeometry(0.62, 0.62, long * 0.34, 18, 1, true, -PI / 2, PI), m.place(0, 0.5, -L * 0.2, PI / 2).multiply(new THREE.Matrix4().makeRotationY(PI)));
    m.flush();
    scene.add(g);
    return g;
  }
  function kenh() {
    const rail = KENH.rail, level = -1.35, tile = dye("floorTile", "#c9b7a4", 0.6);
    box(tile, 10, -0.204, (rail + 2.3) / 2, 150, 0.2, 2.3 - rail);
    box(M.beTong, 10, -2.4, rail - 0.15, 150, 2.46, 0.5);
    // Nhà quay mặt ra kênh
    const S = H.STUFF;
    shop(-8.6, -2.45, 2.2, -1, 3, M.hong, { depth: 0.8, k: 21, ground: "go", win: "khung", roof: "bang", awn: "ngoi", name: { name: "ĐỒ CÂU CHÚ NĂM", sub: "Cần, lưỡi, mồi, phao", icon: "🎣", bg: "#1f5a4c", fg: "#ffffff", hot: "#e0a02c", look: "tron" } });
    shop(2.45, 8.6, 2.2, -1, 3, M.kem, { depth: 0.8, k: 22, ground: "kinh", win: "bancong", roof: "phap", awn: "bat", kind: "bong", name: { name: "CHÁO VỊT BỜ KÊNH", sub: "Cháo, gỏi, phở vịt", icon: "🦆", bg: "#d9571f", fg: "#fff3cf", hot: "#7a2a1a", look: "dai" } });
    shop(-14.4, -8.6, 2.2, -1, 2, M.vang, { k: 23, ground: "nha", win: "chop", roof: "ngoi", awn: "khong" });
    shop(-20.6, -14.4, 2.2, -1, 4, M.lam, { k: 24, ground: "sat", win: "lam", win2: "gach", roof: "santhuong", awn: "be" });
    shop(8.6, 14.4, 2.2, -1, 4, dye("wallTile", "#8d6a5a", 0.7), { k: 25, ground: "mo", inside: S.cafe, win: "kinh", roof: "tum", awn: "kinh", name: { name: "Cà Phê Võng", sub: "Nằm bao lâu cũng được", icon: "☕", bg: "#3a2a22", fg: "#f7e3b5", hot: "#d9a441", look: "co" } });
    shop(14.4, 20.6, 2.2, -1, 2, M.hong, { k: 26, ground: "nha", win: "vom", roof: "dauhoi", awn: "khong" });
    // Lan can, chừa một khúc cho cầu tàu
    const { x0, x1 } = KENH, gap = [31.5, 34.5];
    for (let x = x0; x <= x1; x += 2) if (x < gap[0] - 0.4 || x > gap[1] + 0.4) box(M.trangVoi, x, 0, rail, 0.2, 1.05, 0.2), ball(M.trangVoi, x, 1.12, rail, 0.1);
    for (const x of gap) box(M.trangVoi, x, 0, rail, 0.26, 1.25, 0.26), ball(M.trangVoi, x, 1.34, rail, 0.13);
    for (const [a, b] of [[x0, gap[0]], [gap[1], x1]]) {
      for (const y of [0.3, 0.62, 0.94]) rod(M.xanhNhua, [a, y, rail], [b, y, rail], 0.03);
      wall((a + b) / 2, 0, rail, b - a + 0.2, 1.2, 0.24);
    }
    for (const [x, s] of [[x0, -1], [x1, 1]]) {
      wall(x + s, 0, rail, 2, 1.2, 0.24);
      box(M.kem, x + s * 0.3, 0, -1.4, 0.24, 2.2, 7.4, { solid: true });
      box(M.trangVoi, x + s * 0.3, 2.2, -1.4, 0.34, 0.08, 7.4);
    }
    sign([["KHÚC NÀY ĐANG NGỦ TRƯA", 1], ["mời quay lại", 0.7]], x0 - 0.17, 1.5, 0.75, 2.1, 0.5, PI / 2, { bg: "#2f6b52", fg: "#ffffff", lit: false, frame: false });
    sign([["NƯỚC SÂU", 1], ["Trẻ em đi cùng người lớn", 0.7]], x1 + 0.17, 1.5, 0.75, 2.1, 0.5, -PI / 2, { bg: "#c32f35", fg: "#fff2c4", lit: false, frame: false });
    for (const x of [-13, -6, 6, 13, 21.5, 29.5, 37.5]) {
      tube(M.sat, x, 0, rail + 0.6, 0.035, 0.06, 2.9, { sides: 10 });
      ball(M.den1, x, 3.02, rail + 0.6, 0.15);
      wall(x, 0, rail + 0.6, 0.2, 2.8, 0.2);
      lampAt.push([x, 3.02, rail + 0.6, 1.1, 5.5]);
    }
    bench(-3.6, rail + 1.1);
    bench(9.5, rail + 1.1);
    bench(-10, rail + 1.1);
    shadeTree(-16.5, -2.6, 3.5, 1.8, true);
    shadeTree(16.5, -2.6, 3.4, 1.7);
    shadeTree(25.5, -2.4, 3.6, 1.8, true);
    bench(22.8, rail + 1.1), bench(38.6, rail + 1.1);
    palm(-11.6, -3.4, 6.2, -0.1);
    wall(-11.6, 0, -3.4, 0.4, 3, 0.4);
    palm(3.6, -3.7, 5.4, 0.12);
    wall(3.6, 0, -3.7, 0.4, 3, 0.4);

    pole(3, 0.6);
    stool(1.6, -4.15, M.xanhNhua); // chỗ chú câu cá ngồi, cần gác qua lan can
    rod(M.goSang, [1.62, 0.62, -4.5], [1.9, 1.9, -7.6], 0.012, 6);
    rod(M.trang, [1.9, 1.9, -7.6], [1.95, level, -7.9], 0.003, 4);
    ball(M.do, 1.95, level + 0.03, -7.9, 0.05);
    tube(M.xanhNhua, 2.15, 0, -4.2, 0.16, 0.13, 0.28, { sides: 18 });

    // Nước
    const map = waveMap();
    map.repeat.set(23, 2.7);
    const mat = new THREE.MeshStandardMaterial({ color: "#47685a", roughness: 0.13, metalness: 0, normalMap: map, envMapIntensity: 1.25 });
    mat.normalScale.set(0.2, 0.2);
    water = new THREE.Mesh(new THREE.PlaneGeometry(200, 24), mat);
    water.rotation.x = -PI / 2;
    water.position.set(14, level, rail - 12.3);
    water.receiveShadow = true;
    scene.add(water);
    // Lục bình trôi thành bè
    for (let i = 0; i < 15; i++) {
      const cx = R(56, -34), cz = R(rail - 2, rail - 20);
      for (let k = 0; k < 16; k++) {
        const a = k * 2.4, r = Math.sqrt(k / 16) * 0.9;
        blade(dye("blade", ["#4d8f45", "#69a748", "#3f7d35"][k % 3]), [cx + Math.cos(a) * r * 1.5, level + 0.01, cz + Math.sin(a) * r], [Math.cos(a) * 0.5, 0.8, Math.sin(a) * 0.5], 0.3, 0.2, 0.2);
      }
      ball(dye("matte", "#9c7fc4"), cx, level + 0.32, cz, 0.06, 1.8);
    }
    const moored = boat(4.4, "#2f6ac0", true), sailing = boat(5, "#c2353c", false);
    moored.rotation.y = PI / 2 + 0.06;
    moored.position.set(7, level - 0.12, rail - 1.6);
    bobbing.push({ g: moored, y: level - 0.12, by: 0 }, { g: sailing, y: level - 0.12, by: 0.7 });
    sailing.position.set(-30, 0, rail - 9);
    sailing.rotation.y = PI / 2;
    {
      // Người chèo đò, đứng sau lái
      const m = makeBatch(sailing);
      rider(m, "#7a4a30", "#2c2a30", [0, 0.46, -1.7], false);
      m.add(dye("cloth", "#e2cd94"), new THREE.ConeGeometry(0.3, 0.2, 20), m.place(0, 1.98, -1.7));
      m.rod(M.goSang, [0.2, 1.5, -1.5], [0.9, -0.1, -2.7], 0.022);
      for (let i = 0; i < 9; i++) m.ball([M.cam, M.xanhLa, M.vangTuoi][i % 3], R(0.3, -0.3), 0.55, R(1.2, -0.6), 0.14);
      m.flush();
    }
  }

  // Người ngồi xe, chỉ là khối liền, không cử động tay chân. sit: ngồi hay đứng
  function rider(m, shirt, pants, [x, y, z], sit = true, helmet = null) {
    const skin = dye("matte", "#d6a57c"), s1 = dye("matte", shirt), p1 = dye("matte", pants);
    const hip = sit ? y : y + 0.78, P = (a, b, c) => [x + a, hip + b, z + c];
    m.add(s1, new THREE.CapsuleGeometry(0.155, 0.34, 6, 14), m.place(...P(0, 0.32, 0.03), 0.08).scale(new THREE.Vector3(1, 1, 0.75)));
    m.ball(skin, ...P(0, 0.76, 0.07), 0.125, 1.2);
    if (helmet) m.add(dye("gloss", helmet), new THREE.SphereGeometry(0.165, 18, 10, 0, PI * 2, 0, PI * 0.56), m.place(...P(0, 0.79, 0.055), 0.1));
    for (const s of [-1, 1]) {
      const hand = sit ? P(s * 0.29, 0.29, 0.62) : P(s * 0.2, 0.16, 0.25), elbow = sit ? P(s * 0.27, 0.24, 0.3) : P(s * 0.26, 0.3, 0);
      m.rod(s1, P(s * 0.17, 0.5, 0.03), elbow, 0.05);
      m.rod(skin, elbow, hand, 0.037);
      m.ball(skin, ...hand, 0.045);
      const knee = sit ? P(s * 0.15, 0.02, 0.4) : P(s * 0.09, -0.38, 0.02), foot = sit ? P(s * 0.14, -0.44, 0.24) : P(s * 0.09, -0.76, 0);
      m.rod(p1, P(s * 0.09, 0.02, 0), knee, 0.075);
      m.ball(p1, ...knee, 0.075);
      m.rod(p1, knee, foot, 0.055);
      m.box(M.than, foot[0], foot[1] - 0.05, foot[2] + 0.05, 0.09, 0.07, 0.24);
    }
  }

  // ---------- Xe cộ ----------

  const cars = [];
  // lane: 1 là chạy về +x (bên kia đường), -1 là chạy về -x (sát hẻm). Người mình đi bên phải.
  function vehicle(lane, off, x, speed, long, wide, build, rest) {
    const g = new THREE.Group(), m = makeBatch(g);
    build(m, g);
    m.flush();
    g.rotation.y = (lane * PI) / 2;
    g.position.set(x, -0.03, PHO.road + lane * (1.75 + off));
    scene.add(g);
    cars.push({ g, lane, speed, pace: speed, half: long / 2, side: wide / 2, box: new THREE.Box3(), wait: 0, rest, left: 0, near: false });
  }
  function bike(lane, off, x, speed, color, shirt, helmet, load) {
    vehicle(lane, off, x, speed, 1.9, 0.7, (m, g) => {
      motorbike(0, 0, color, 0, 0, m);
      rider(m, shirt, "#2f3440", [0, 0.86, -0.22], true, helmet);
      load?.(m, g);
    });
  }
  function wheels(m, xs, zs, r) {
    for (const x of xs) for (const z of zs) {
      m.add(M.than, new THREE.CylinderGeometry(r, r, 0.2, 24), m.place(x, r, z, 0, 0, PI / 2));
      m.add(M.inox, new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.21, 18), m.place(x, r, z, 0, 0, PI / 2));
    }
  }
  function xeCo() {
    const label = (g, lines, x, y, z, w, h, facing, look) => sign(lines, x, y, z, w, h, facing, { lit: false, frame: false, parent: g, ...look });
    bike(-1, 0.8, 30, 6.2, "#2f6ac0", "#e07b35", "#f3f1ea", (m, g) => {
      // Shipper chở ba tầng hàng
      m.box(M.cam, 0, 0.92, -0.72, 0.62, 0.55, 0.52);
      m.box(dye("matte", "#c89b62"), 0.03, 1.48, -0.7, 0.55, 0.36, 0.48, { ry: 0.12 });
      m.box(dye("matte", "#b98a52"), -0.02, 1.85, -0.72, 0.42, 0.3, 0.4, { ry: -0.2 });
      label(g, [["GIAO HÀNG", 1], ["24/7", 0.8]], 0, 1.2, -0.99, 0.56, 0.4, PI, { bg: "#e07b35", fg: "#ffffff" });
    });
    bike(-1, -0.5, -18, 5.4, "#c2353c", "#d995a4", "#c2353c");
    bike(1, 0.7, -34, 6.6, "#25272a", "#5f88a6", "#25272a", (m) => {
      // Chở nguyên cây quạt đứng, ôm như ôm người yêu
      m.rod(M.trang, [0.1, 0.8, -0.62], [0.1, 1.9, -0.62], 0.02);
      m.add(M.xanhNhua, new THREE.TorusGeometry(0.24, 0.018, 8, 26), m.place(0.1, 2.05, -0.6));
      m.add(M.xanhNhua, new THREE.TorusGeometry(0.13, 0.01, 8, 22), m.place(0.1, 2.05, -0.6));
      // Năm cánh xoay nghiêng, lồng sắt có nan, bầu máy phía sau, nút bấm trên thân
      for (let i = 0; i < 5; i++) { const a = (i * PI * 2) / 5; m.add(dye("gloss", "#8fc7dd"), new THREE.SphereGeometry(0.1, 12, 8).scale(0.62, 1, 0.1), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, 0.35, a, "ZYX")).multiply(m.place(0, 0.115, 0)).setPosition(0.1 - Math.sin(a) * 0.115, 2.05 + Math.cos(a) * 0.115, -0.61)); }
      for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; for (const d of [-0.05, 0.05]) m.rod(M.trang, [0.1, 2.05, -0.61 + d * 1.3], [0.1 + Math.cos(a) * 0.24, 2.05 + Math.sin(a) * 0.24, -0.6 + d * 0.3], 0.003, 3); }
      m.ball(M.xanhNhua, 0.1, 2.05, -0.61, 0.05, 1, 1, 1.4), m.box(M.xanhNhua, 0.1, 1.32, -0.62, 0.1, 0.2, 0.07);
    });
    bike(1, 0.1, 14, 5.8, "#e8e4d8", "#48a35b", "#eab63a");
    bike(-1, 0.4, 78, 5.9, "#eab63a", "#5f88a6", "#2f6ac0");
    bike(1, 0.5, 60, 6.1, "#8d5bb0", "#f3f1ea", "#e58fb0");
    // Taxi
    vehicle(-1, 0, 6, 7.2, 4.1, 1.75, (m, g) => {
      const paintJob = dye("gloss", "#f0ede4");
      m.cut(paintJob, [[-2, 0.36], [-2.02, 0.86], [-1.5, 0.95], [1.05, 0.95], [1.92, 0.78], [2, 0.42], [1.9, 0.28], [-1.9, 0.28]], 1.72, m.place(0, 0, 0), 0.08);
      m.cut(dye("gloss", "#1c262c"), [[-1.55, 0.92], [-1.15, 1.42], [0.35, 1.42], [1.05, 0.92]], 1.5, m.place(0, 0, 0), 0.06);
      m.cut(paintJob, [[-1.2, 1.38], [-1.1, 1.5], [0.28, 1.5], [0.42, 1.38]], 1.46, m.place(0, 0, 0), 0.04);
      m.box(M.xanhLa, 0, 0.5, 0, 1.76, 0.14, 3.5);
      wheels(m, [-0.79, 0.79], [-1.28, 1.24], 0.31);
      for (const s of [-1, 1]) m.box(M.den1, s * 0.62, 0.62, 2.0, 0.3, 0.12, 0.06), m.box(M.do, s * 0.66, 0.68, -2.06, 0.26, 0.12, 0.05);
      m.box(M.vangTuoi, 0, 1.52, -0.4, 0.62, 0.16, 0.18);
      for (const f of [0, PI]) label(g, [["TAXI", 1]], 0, 1.6, -0.4 + (f ? -0.095 : 0.095), 0.52, 0.13, f, { bg: "#eab63a", fg: "#25272a" });
      for (const s of [-1, 1]) label(g, [["TAXI HẺM", 1.2], ["tới đầu hẻm là hết", 0.7]], s * 0.885, 0.73, -0.1, 1.5, 0.32, (s * PI) / 2, { bg: "transparent", fg: "#2f6b52" });
    });
    // Xe buýt
    vehicle(1, 0.15, -48, 5.6, 8.2, 2.3, (m, g) => {
      m.box(dye("gloss", "#2f8f55"), 0, 0.42, 0, 2.3, 1.05, 8.2);
      m.box(dye("gloss", "#f3f1ea"), 0, 2.3, 0, 2.28, 0.5, 8.16);
      m.box(dye("gloss", "#1c262c"), 0, 1.45, 0, 2.24, 0.88, 8.1);
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) m.box(dye("gloss", "#f3f1ea"), s * 1.12, 1.45, -3.6 + i * 1.2, 0.06, 0.88, 0.09);
      wheels(m, [-1.04, 1.04], [-2.5, 2.7], 0.42);
      for (const s of [-1, 1]) m.box(M.den1, s * 0.85, 0.68, 4.11, 0.32, 0.18, 0.05), m.box(M.do, s * 0.9, 0.8, -4.11, 0.24, 0.24, 0.05);
      m.box(dye("gloss", "#15803d"), 1.17, 0.45, 2.95 - 1.2, 0.03, 1.9, 0.9);
      label(g, [["417  HẺM", 1]], 0, 2.52, 4.1, 1.8, 0.34, 0, { bg: "#17181d", fg: "#ffb03b" });
      for (const s of [-1, 1]) label(g, [["CÒN GHẾ TRỐNG", 1.2], ["Vé học sinh 3K", 0.7]], s * 1.165, 0.98, -0.7, 3.4, 0.62, (s * PI) / 2, { bg: "transparent", fg: "#ffffff" });
      label(g, [["XE BUÝT 417", 1.1], ["Giữ khoảng cách", 0.7]], 0, 1.05, -4.12, 1.6, 0.5, PI, { bg: "#eab63a", fg: "#25272a" });
    }, 9);
  }

  const END = { "-1": -HAM.tay + HAM.long - 3, 1: HAM.dong + HAM.long - 3 }; // xe chạy tới đâu thì vòng lại từ đầu kia
  // Ở vạch qua đường thì xe nào cũng nhường. Chỗ khác thì lâu lâu có bác tài lơ đãng, thấy bạn trễ một nhịp.
  const api = { cars, lampAt, rest: 0, luck: () => Math.random() < 0.34, onBump() {} };
  // Mỗi chiếc xe tự nhìn phía trước: còn trống bao nhiêu mét thì chạy nhanh bấy nhiêu, có người đứng đó thì thắng lại chờ.
  // people: những chỗ có người hoặc chó, [x, z, có phải người chơi không]
  function drive(dt, people) {
    api.rest = Math.max(0, api.rest - dt); // vừa bị quệt xong thì một lúc sau xe nào cũng né
    for (const c of cars) {
      const p = c.g.position;
      let room = 99, me = false, seen = false;
      c.stun = Math.max(0, (c.stun ?? 0) - dt);
      for (const [x, z, player] of people) {
        const ahead = (x - p.x) * c.lane - c.half - 0.4;
        if (Math.abs(z - p.z) > c.side + 0.6 || ahead < -c.half * 2 - 0.8 || ahead > room) continue;
        if (player && ahead < 20) {
          seen = true;
          if (c.daze === undefined) (c.daze = c.pace > 2 && ahead > 1 && !api.rest && VACH.every((v) => Math.abs(x - v) > 2.6) && api.luck()), c.daze && Sound.play("horn");
          if (c.daze) {
            if (ahead < 0.1) (c.daze = false), (c.stun = 4), (api.rest = 25), api.onBump(c);
            continue;
          }
        }
        [room, me] = [Math.max(0, ahead), player];
      }
      if (!seen) c.daze = undefined;
      if (c.stun) room = 0;
      for (const o of cars) {
        const ahead = (o.g.position.x - p.x) * c.lane;
        if (o === c || ahead <= 0 || Math.abs(o.g.position.z - p.z) > c.side + o.side + 0.1) continue;
        if (ahead - c.half - o.half - 0.6 < room) [room, me] = [Math.max(0, ahead - c.half - o.half - 0.6), false];
      }
      // Tới trạm thì xe buýt đứng lại đón khách
      if (c.rest !== undefined) {
        const to = (c.rest - p.x) * c.lane;
        if (c.left > 0) (c.left -= dt), (room = 0);
        else if (to > 0 && to < 12) {
          room = Math.min(room, to + 0.7);
          if (to < 0.25) (c.left = 6), (p.x = c.rest + 0.3 * c.lane);
        }
      }
      const want = room < 0.75 ? 0 : Math.min(c.daze ? 4 : c.speed, Math.sqrt(9 * (room - 0.7)));
      c.pace += Math.max(-14 * dt, Math.min(2.6 * dt, want - c.pace));
      if (room < 0.3) c.pace = 0;
      p.x += c.lane * c.pace * dt;
      if (p.x * c.lane > END[c.lane]) {
        const last = Math.min(...cars.filter((o) => o !== c && o.lane === c.lane).map((o) => o.g.position.x * c.lane - o.half));
        p.x = c.lane * Math.min(-END[-c.lane], last - c.half - 6);
      }
      p.y = -0.03 + (c.pace > 0.5 ? Math.sin(p.x * 3) * 0.008 : 0);
      c.box.min.set(p.x - c.half, 0, p.z - c.side);
      c.box.max.set(p.x + c.half, 2, p.z + c.side);
      // Chờ lâu thì bấm còi, ngang qua thì nghe tiếng máy
      c.wait = me && c.pace < 0.1 ? c.wait + dt : Math.min(0, c.wait + dt);
      if (c.wait > 1.4) (c.wait = -3), Sound.play("horn");
      const self = people.find((q) => q[2]), by = !!self && Math.abs(p.x - self[0]) < 9 && Math.abs(p.z - self[1]) < 9;
      if (by && !c.near && c.pace > 2) Sound.play("pass");
      c.near = by;
    }
  }

  function update(dt, t, people) {
    drive(dt, people);
    const you = people.find((q) => q[2]);
    town.update(dt, t, you ? { x: you[0], z: you[1] } : { x: 0, z: 30 });
    props.update(dt, t, you ? { x: you[0], z: you[1] } : { x: 0, z: 40 });
    skyline.update(dt, you ? { x: you[0], z: you[1] } : null);
    water.material.normalMap.offset.set(t * 0.006, t * 0.022);
    for (const b of bobbing) {
      b.g.position.y = b.y + Math.sin(t * 1.1 + b.by * 9) * 0.035;
      b.g.rotation.z = Math.sin(t * 0.9 + b.by * 5) * 0.03;
      if (b.by) b.g.position.x = b.g.position.x > 60 ? -60 : b.g.position.x + b.by * dt;
    }
  }

  // Mỗi khu đổ ra thành khối riêng: đứng trong hẻm quay lưng lại phố thì máy khỏi vẽ phố
  pho();
  kit.flush();
  truong();
  kit.flush();
  kenh();
  kit.flush();
  // Khu phía đông: đường chợ, công viên, tiệm 11/7
  const town = buildTown(scene, { kit, sign, tree, stool, plant, motorbike, H, shop, bench, shadeTree, streetLamp, lampAt, boat, palm, bobbing });
  const props = buildProps(scene, { kit, sign, plant, stool, H, boat, shadeTree, bench, bobbing, town, lampAt });
  row(HAM.tay, -25.4, 38.7, 1), row(64.8, HAM.dong, 38.7, 1), row(HAM.tay, -27, 51.6, -1), row(64.8, HAM.dong, 51.6, -1);
  kit.flush(false);
  row(-59.6, -20.6, 2.2, -1);
  row(41.6, HAM.dong, 2.2, -1);
  box(M.beTong, 14, -2.4, KENH.rail - 24.4, 190, 2.6, 0.5);
  box(dye("matte", "#7d9a58"), 14, -0.1, KENH.rail - 28, 190, 0.2, 7);
  row(-65, HAM.dong, KENH.rail - 27.5, 1), row(81, 98, KENH.rail - 27.5, 1);
  for (let i = 0; i < 12; i++) palm(-44 + i * 11 + R(2, -2), KENH.rail - 25.4, R(7, 5), R(0.12, -0.12));
  kit.flush(false);
  const skyline = buildSkyline(scene, { kit, sign, H, lampAt });
  xeCo();

  return Object.assign(api, { update, town, skyline });
}
