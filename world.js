// Xóm trọ 3D: dựng nhà cửa, ánh sáng, người trong xóm, đi lại và bấm vào đồ vật.
// File này không biết luật chơi. Bấm vào món gì thì nó gọi act(...) ở game.js.
//
// Trục: x sang phải, y lên cao, z đi về phía cổng chào. Đơn vị là mét.
// Hẻm rộng 4,8 mét, chạy từ cổng trường (z = 2) tới cổng chào (z = 38).

const World = (() => {
  const canvas = document.getElementById("world");
  const HEDGE = 2.4; // nửa bề rộng hẻm
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  } catch {
    return { ok: false }; // máy không có 3D thì chơi bằng điện thoại như cũ
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 90);
  camera.rotation.order = "YXZ";
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.BasicShadowMap;
  renderer.shadowMap.autoUpdate = false; // nhà cửa đứng yên, chỉ tính lại bóng khi đổi giờ

  // ---------- Chất liệu: mỗi tấm hình được vẽ bằng code, cỡ nhỏ cho ra chất retro ----------

  const paint = makeRandom(417);
  function texture(w, h, draw) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    draw(cv.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  function grain(c, w, h, n, strength) {
    for (let i = 0; i < n; i++) {
      c.fillStyle = paint() < 0.5 ? `rgb(0 0 0 / ${paint() * strength})` : `rgb(255 255 255 / ${paint() * strength})`;
      c.fillRect(Math.floor(paint() * w), Math.floor(paint() * h), 1 + Math.floor(paint() * 3), 1 + Math.floor(paint() * 2));
    }
  }
  // size: tấm hình phủ bao nhiêu mét rồi lặp lại. 0 là phủ kín một lần.
  const material = (map, color = "#ffffff", size = 0, extra = {}) => {
    const m = new THREE.MeshLambertMaterial({ map, color, ...extra });
    m.userData.size = size;
    return m;
  };
  const flat = (color, extra) => material(null, color, 0, extra);

  const plaster = texture(128, 128, (c, w, h) => {
    c.fillStyle = "#f2efe6";
    c.fillRect(0, 0, w, h);
    grain(c, w, h, 1500, 0.05);
    for (let i = 0; i < 9; i++) {
      c.fillStyle = "rgb(70 80 60 / 0.045)"; // vệt nước mưa
      c.fillRect(Math.floor(paint() * w), 0, 1 + Math.floor(paint() * 3), 20 + paint() * 80);
    }
  });
  const concrete = texture(64, 64, (c, w, h) => {
    c.fillStyle = "#9d9a90";
    c.fillRect(0, 0, w, h);
    grain(c, w, h, 900, 0.16);
    c.fillStyle = "rgb(0 0 0 / 0.16)";
    c.fillRect(0, 0, w, 1);
    c.fillRect(31, 0, 1, h);
  });
  const boards = texture(32, 32, (c, w, h) => {
    c.fillStyle = "#8a5a35";
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      c.fillStyle = `rgb(40 15 0 / ${0.1 + paint() * 0.2})`;
      c.fillRect(0, y, w, 8);
      c.fillStyle = "rgb(30 10 0 / 0.5)";
      c.fillRect(0, y, w, 1);
    }
    grain(c, w, h, 90, 0.15);
  });
  const iron = texture(16, 16, (c) => {
    c.fillStyle = "#b9bdb8";
    c.fillRect(0, 0, 16, 16);
    c.fillStyle = "rgb(0 0 0 / 0.28)";
    c.fillRect(0, 0, 4, 16);
    c.fillStyle = "rgb(255 255 255 / 0.25)";
    c.fillRect(8, 0, 3, 16);
  });
  const patternTile = texture(32, 32, (c) => {
    // Gạch bông
    c.fillStyle = "#e8dcc0";
    c.fillRect(0, 0, 32, 32);
    c.fillStyle = "#2a7568";
    c.beginPath();
    c.moveTo(16, 2), c.lineTo(30, 16), c.lineTo(16, 30), c.lineTo(2, 16);
    c.fill();
    c.fillStyle = "#e8dcc0";
    c.fillRect(11, 11, 10, 10);
    c.fillStyle = "#b23a48";
    c.fillRect(14, 8, 4, 16);
    c.fillRect(8, 14, 16, 4);
    [[0, 0], [28, 0], [0, 28], [28, 28]].forEach(([x, y]) => c.fillRect(x, y, 4, 4));
  });
  const floorTile = texture(32, 32, (c) => {
    c.fillStyle = "#d9cfb8";
    c.fillRect(0, 0, 32, 32);
    grain(c, 32, 32, 160, 0.1);
    c.fillStyle = "#a59a82";
    c.fillRect(0, 0, 32, 1);
    c.fillRect(0, 0, 1, 32);
  });
  const windowPicture = (curtain) =>
    texture(24, 28, (c) => {
      c.fillStyle = "#3d6a60";
      c.fillRect(0, 0, 24, 28);
      c.fillStyle = "#cfe0da";
      c.fillRect(2, 2, 20, 24);
      c.fillStyle = curtain;
      c.fillRect(2, 2, 6, 24);
      c.fillRect(17, 2, 5, 24);
      c.fillStyle = "#3d6a60";
      c.fillRect(11, 2, 2, 24);
      c.fillRect(2, 12, 20, 1);
      c.fillStyle = "#26443d"; // song sắt
      [5, 8, 15, 18].forEach((x) => c.fillRect(x, 2, 1, 24));
    });
  const shutterPicture = texture(32, 32, (c) => {
    c.fillStyle = "#7f8f96";
    c.fillRect(0, 0, 32, 32);
    for (let x = 0; x < 32; x += 4) {
      c.fillStyle = "rgb(0 0 0 / 0.35)";
      c.fillRect(x, 0, 1, 32);
      c.fillStyle = "rgb(255 255 255 / 0.18)";
      c.fillRect(x + 2, 0, 1, 32);
    }
    grain(c, 32, 32, 120, 0.2);
  });
  const doorPicture = texture(20, 40, (c) => {
    c.fillStyle = "#2a7568";
    c.fillRect(0, 0, 20, 40);
    c.fillStyle = "#1f5a50";
    [[3, 3], [11, 3], [3, 22], [11, 22]].forEach(([x, y]) => c.fillRect(x, y, 6, 15));
    c.fillStyle = "#d9b13b";
    c.fillRect(16, 20, 2, 2);
    grain(c, 20, 40, 80, 0.1);
  });

  const M = {
    vang: material(plaster, "#e6c06a", 3), xanh: material(plaster, "#8fb8a6", 3), hong: material(plaster, "#dba48e", 3),
    lam: material(plaster, "#8ea9c4", 3), kem: material(plaster, "#e9e0c9", 3), ve: material(plaster, "#4f9484", 3),
    beTong: material(concrete, "#ffffff", 3), duong: material(concrete, "#6d6e70", 4), go: material(boards, "#ffffff", 1),
    goToi: material(boards, "#8d7461", 1), ton: material(iron, "#ffffff", 0.5), tonDo: material(iron, "#b5553f", 0.5),
    gachBong: material(patternTile, "#ffffff", 0.5), gach: material(floorTile, "#ffffff", 0.45),
    cuaCuon: material(shutterPicture, "#ffffff", 2), cua: material(doorPicture), la: flat("#4c8a44"), laDam: flat("#2f6237"),
    hoa: flat("#d3467c"), do: flat("#b8323a"), xanhNhua: flat("#2c62b3"), trang: flat("#f1efe8"), den: flat("#25272a"),
    xam: flat("#7d8286"), inox: flat("#c6cdd0"), dat: flat("#8a4f31"), vai: flat("#cf8f9c"), vaiXanh: flat("#6f97bd"),
    vangTuoi: flat("#e3b23a"), nau: flat("#4b2c1c"), quay: flat("#b9ad95"), kinh: flat("#a9cdd6"),
    den1: flat("#fff3cf", { emissive: "#ffd98a", emissiveIntensity: 0 }),
    cuaSo: ["#d8a65c", "#a9546a", "#7fa3b8"].map((k) => {
      const map = windowPicture(k);
      return material(map, "#ffffff", 0, { emissive: "#ffc76b", emissiveMap: map, emissiveIntensity: 0 });
    }),
  };

  // ---------- Dựng hình: gom mọi khối cùng chất liệu thành một, máy vẽ nhanh hơn nhiều ----------

  const batches = new Map();
  const solids = []; // tường, bàn, tủ: không đi xuyên qua được
  const euler = new THREE.Euler();
  const place = (x, y, z, rx = 0, ry = 0, rz = 0) =>
    new THREE.Matrix4().makeRotationFromEuler(euler.set(rx, ry, rz)).setPosition(x, y, z);

  function add(mat, geometry, matrix) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.applyMatrix4(matrix);
    if (!batches.has(mat)) batches.set(mat, { position: [], normal: [], uv: [] });
    const b = batches.get(mat);
    for (const key of ["position", "normal", "uv"]) for (const v of g.attributes[key].array) b[key].push(v);
  }
  function boxShape(mat, w, h, d) {
    const g = new THREE.BoxGeometry(w, h, d);
    const size = mat.userData.size;
    if (size) {
      const faces = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const [a, b] = faces[Math.floor(i / 4)];
        uv.setXY(i, (uv.getX(i) * a) / size, (uv.getY(i) * b) / size);
      }
    }
    return g;
  }
  // y là mặt đáy của khối
  function box(mat, x, y, z, w, h, d, { solid = false, rx = 0, ry = 0, rz = 0 } = {}) {
    add(mat, boxShape(mat, w, h, d), place(x, y + h / 2, z, rx, ry, rz));
    if (solid) solids.push(new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + h, z + d / 2)));
  }
  const tube = (mat, x, y, z, r1, r2, h, { sides = 8, rx = 0, ry = 0, rz = 0 } = {}) =>
    add(mat, new THREE.CylinderGeometry(r1, r2, h, sides), place(x, y + h / 2, z, rx, ry, rz));
  const ball = (mat, x, y, z, r, sy = 1) => {
    const g = new THREE.IcosahedronGeometry(r, 0);
    add(mat, g, place(x, y, z).scale(new THREE.Vector3(1, sy, 1)));
  };
  function flush() {
    for (const [mat, b] of batches) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(b.position, 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(b.normal, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(b.uv, 2));
      const mesh = new THREE.Mesh(g, mat);
      mesh.castShadow = mesh.receiveShadow = true;
      scene.add(mesh);
    }
    batches.clear();
  }

  // Bảng hiệu. facing: hướng mặt chữ quay về, tính bằng góc quanh trục y
  function sign(lines, x, y, z, w, h, facing, { bg = "#b8323a", fg = "#ffe08a", glow = true } = {}) {
    const k = w < 1 ? 220 : 72;
    const map = texture(Math.round(w * k), Math.round(h * k), (c, cw, ch) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, cw, ch);
      c.strokeStyle = fg;
      c.lineWidth = 3;
      if (glow) c.strokeRect(5, 5, cw - 10, ch - 10);
      c.fillStyle = fg;
      c.textAlign = "center";
      c.textBaseline = "middle";
      const total = lines.reduce((s, l) => s + l[1], 0);
      let top = ch * 0.1;
      for (const [text, share] of lines) {
        const band = (ch * 0.8 * share) / total;
        let size = band * 0.82;
        do c.font = `800 ${size}px system-ui, sans-serif`;
        while (c.measureText(text).width > cw * 0.88 && (size *= 0.94) > 6);
        c.fillText(text, cw / 2, top + band / 2);
        top += band;
      }
    });
    map.magFilter = THREE.LinearFilter;
    const mat = new THREE.MeshLambertMaterial({ map, transparent: bg === "transparent", emissive: glow ? "#ffffff" : "#000000", emissiveMap: map, emissiveIntensity: 0 });
    if (glow) M.bang.push(mat);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = facing;
    scene.add(mesh);
    return mesh;
  }
  M.bang = [];
  const EAST = Math.PI / 2; // mặt chữ quay sang +x
  const WEST = -Math.PI / 2;

  // ---------- Đồ đạc nhỏ ----------

  function stool(x, z, mat = M.xanhNhua) {
    box(mat, x, 0.38, z, 0.3, 0.05, 0.3);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(mat, x + a * 0.12, 0, z + b * 0.12, 0.05, 0.38, 0.05);
  }
  function table(x, z, w = 0.7, h = 0.55, top = M.inox) {
    box(top, x, h, z, w, 0.04, w);
    box(M.xam, x, 0, z, 0.06, h, 0.06);
    box(M.xam, x, 0, z, 0.4, 0.03, 0.4);
    solids.push(new THREE.Box3(new THREE.Vector3(x - w / 2, 0, z - w / 2), new THREE.Vector3(x + w / 2, h, z + w / 2)));
  }
  function plant(x, z, s = 1, flower = false) {
    tube(M.dat, x, 0, z, 0.2 * s, 0.14 * s, 0.32 * s);
    for (let i = 0; i < 6; i++) ball(i % 2 ? M.la : M.laDam, x + (paint() - 0.5) * 0.36 * s, (0.5 + paint() * 0.4) * s, z + (paint() - 0.5) * 0.36 * s, 0.17 * s, 1.3);
    if (flower) for (let i = 0; i < 5; i++) ball(M.hoa, x + (paint() - 0.5) * 0.5 * s, (0.7 + paint() * 0.4) * s, z + (paint() - 0.5) * 0.5 * s, 0.06 * s);
  }
  // Xe máy dựng dọc theo hẻm
  function motorbike(x, z, paintMat, turn = 0) {
    const c = Math.cos(turn), s = Math.sin(turn);
    const at = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
    const part = (mat, dx, y, dz, w, h, d, rx = 0) => {
      const [px, pz] = at(dx, dz);
      box(mat, px, y, pz, w, h, d, { ry: turn, rx });
    };
    for (const dz of [-0.62, 0.62]) {
      const [px, pz] = at(0, dz);
      tube(M.den, px, 0.24, pz, 0.29, 0.29, 0.1, { sides: 12, rz: Math.PI / 2, ry: turn });
      tube(M.inox, px, 0.23, pz, 0.12, 0.12, 0.12, { sides: 8, rz: Math.PI / 2, ry: turn });
    }
    part(paintMat, 0, 0.42, -0.1, 0.2, 0.2, 0.7);
    part(paintMat, 0, 0.5, 0.42, 0.34, 0.52, 0.08, 0.25);
    part(M.den, 0, 0.72, -0.28, 0.26, 0.1, 0.72);
    part(paintMat, 0, 0.55, -0.5, 0.24, 0.16, 0.46);
    part(M.den, 0, 1.02, 0.44, 0.62, 0.05, 0.05);
    part(M.trang, 0, 0.9, 0.5, 0.18, 0.14, 0.1);
    const [mx, mz] = at(0, 0);
    solids.push(new THREE.Box3(new THREE.Vector3(mx - 0.35, 0, mz - 0.8), new THREE.Vector3(mx + 0.35, 1.1, mz + 0.8)));
  }

  // Mặt tiền nhà ống. side = -1 là bên trái hẻm, 1 là bên phải
  function house(side, z0, z1, floors, wall, { from = 0, roof = M.tonDo, balcony = true, door = "cuon" } = {}) {
    const face = side * HEDGE, mid = (z0 + z1) / 2, len = z1 - z0, top = floors * 3;
    box(wall, side * (HEDGE + 3), from * 3, mid, 6, top - from * 3, len, { solid: from === 0 });
    box(M.trang, face, top - 0.12, mid, 0.34, 0.16, len);
    box(roof, side * (HEDGE + 2.7), top + 0.2, mid, 6, 0.06, len + 0.2, { rz: side * 0.07 });
    const out = (d) => face - side * d;
    for (let f = Math.max(1, from); f < floors; f++) {
      const y = f * 3;
      box(M.trang, out(0.02), y - 0.06, mid, 0.12, 0.12, len);
      const n = Math.max(1, Math.floor(len / 2.4));
      for (let i = 0; i < n; i++) {
        const z = z0 + ((i + 0.5) * len) / n;
        box(M.cuaSo[(i + f + (side > 0 ? 1 : 0)) % 3], out(0.03), y + 0.85, z, 0.06, 1.35, 1.1);
        box(M.trang, out(0.06), y + 0.78, z, 0.16, 0.06, 1.25);
        if ((i + f) % 2 === 0) {
          box(M.trang, out(0.2), y + 0.12, z + 0.85, 0.36, 0.46, 0.62); // cục nóng máy lạnh
          tube(M.den, out(0.39), y + 0.2, z + 0.85, 0.15, 0.15, 0.02, { rz: Math.PI / 2 });
        }
      }
      if (balcony && f === 1) {
        box(wall, out(0.4), y - 0.12, mid, 0.8, 0.12, len - 0.5);
        box(M.trang, out(0.78), y + 0.72, mid, 0.05, 0.05, len - 0.5);
        for (let z = z0 + 0.35; z < z1 - 0.3; z += 0.28) box(M.trang, out(0.78), y, z, 0.03, 0.72, 0.03);
      }
    }
    if (from === 0) {
      box(M.beTong, out(0.05), 0, mid, 0.14, 0.7, len);
      if (door === "cuon") {
        box(M.cuaCuon, out(0.06), 0, mid - len * 0.12, 0.1, 2.5, Math.min(3, len * 0.55));
        box(M.tonDo, out(0.55), 2.62, mid - len * 0.12, 1.15, 0.04, Math.min(3.4, len * 0.65), { rz: side * 0.18 });
      }
      if (door === "nho") {
        box(M.cua, out(0.06), 0, z0 + len * 0.3, 0.1, 2.1, 1);
        box(M.cuaSo[1], out(0.05), 1, z0 + len * 0.7, 0.08, 1.2, 1.3);
      }
    }
    // Đồng hồ điện và ống nước
    box(M.trang, out(0.1), 1.7, z1 - 0.35, 0.16, 0.34, 0.26);
    tube(M.xam, out(0.07), 0, z0 + 0.18, 0.05, 0.05, top);
  }

  // ---------- Cả xóm ----------

  function buildAlley() {
    box(M.beTong, 0, -0.1, 20, HEDGE * 2, 0.1, 40);
    box(M.xam, HEDGE - 0.32, 0.002, 20, 0.3, 0.012, 36); // nắp cống
    for (let z = 3; z < 38; z += 1.2) box(M.den, HEDGE - 0.32, 0.012, z, 0.22, 0.008, 0.5);

    house(-1, 3, 10, 3, M.vang);
    house(-1, 10, 17, 2, M.xanh, { door: "none", balcony: true });
    house(-1, 17, 23, 2, M.xanh, { from: 1, door: "none" });
    house(-1, 23, 30, 3, M.hong, { door: "nho" });
    house(-1, 30, 37, 2, M.lam);
    house(1, 3, 8, 3, M.lam);
    house(1, 8, 15, 2, M.kem, { from: 1, balcony: false });
    house(1, 15, 21.5, 3, M.hong);
    house(1, 21.5, 27, 2, M.vang, { door: "nho" });

    // Dãy phòng trọ 01, 02, 03 cạnh phòng của bạn
    [11.2, 13.4, 15.6].forEach((z, i) => {
      box(M.cua, -HEDGE + 0.05, 0, z, 0.1, 2.1, 0.95);
      sign([["0" + (i + 1), 1]], -HEDGE + 0.12, 2.3, z, 0.36, 0.26, EAST, { bg: "#f1efe8", fg: "#1f5a50", glow: false });
      box(M.ton, -HEDGE + 0.45, 2.55, z, 0.95, 0.03, 1.5, { rz: -0.15 });
    });
    box(M.go, -HEDGE + 0.2, 0, 12.3, 0.24, 0.5, 0.7);
    plant(-HEDGE + 0.35, 14.5, 0.9);

    // Tường cuối hẻm bên phải, giàn bông giấy và quán trà đá
    box(M.vang, HEDGE + 0.1, 0, 32, 0.2, 2.4, 10, { solid: true });
    for (let i = 0; i < 46; i++) ball([M.la, M.laDam, M.hoa, M.hoa][i % 4], HEDGE + 0.05 + (paint() - 0.6) * 0.5, 2.1 + paint() * 0.7, 28.6 + paint() * 4.6, 0.14 + paint() * 0.14);
    box(M.laDam, HEDGE + 3, 0, 32, 4, 4.4, 9);
    sign([["KHOAN CẮT", 1], ["BÊ TÔNG", 1]], HEDGE - 0.012, 1.5, 34.6, 1.7, 0.8, WEST, { bg: "transparent", fg: "#8a2f2a", glow: false });
    table(1.35, 29.2, 0.6, 0.45, M.go);
    [[0.75, 29.2], [1.35, 28.5], [1.35, 29.95]].forEach(([x, z]) => stool(x, z, M.do));
    box(M.vangTuoi, 1.95, 0, 30.6, 0.6, 0.55, 0.5, { solid: true });
    [0, 1, 2].forEach((i) => tube(M.kinh, 1.8 + i * 0.15, 0.55, 30.6, 0.045, 0.035, 0.13));
    tube(M.xam, 1.9, 0, 31.3, 0.03, 0.03, 2.3);
    tube(M.do, 1.9, 2.1, 31.3, 0.05, 1.25, 0.45, { sides: 8 });
    sign([["TRÀ ĐÁ", 1]], 1.62, 0.3, 30.6, 0.46, 0.28, WEST, { bg: "#f1efe8", fg: "#b8323a", glow: false });

    // Bác chủ trọ ngồi trước nhà
    sign([["PHÒNG TRỌ", 1], ["CHO THUÊ", 1]], -HEDGE + 0.13, 2.35, 28.4, 1.5, 0.7, EAST, { bg: "#1f5f54", fg: "#f3e6b8" });
    table(-1.75, 26.6, 0.5, 0.45, M.go);
    tube(M.trang, -1.75, 0.49, 26.6, 0.07, 0.05, 0.11);
    stool(-1.75, 25.8, M.go);
    plant(-1.95, 23.7, 1.1, true);
    plant(-1.95, 24.4, 0.8);

    // Xe máy, thùng xốp trồng rau, dây phơi
    motorbike(1.75, 17.2, M.do);
    motorbike(1.7, 19.1, M.xanhNhua, 0.12);
    motorbike(-1.75, 31.6, M.den);
    motorbike(-1.75, 33.4, M.trang, -0.1);
    [[2.0, 23], [2.0, 23.8], [2.0, 24.6]].forEach(([x, z]) => {
      box(M.trang, x, 0, z, 0.5, 0.3, 0.7);
      for (let i = 0; i < 5; i++) ball(M.la, x + (paint() - 0.5) * 0.3, 0.36, z + (paint() - 0.5) * 0.5, 0.12);
    });
    box(M.den, 0, 4.35, 21.4, HEDGE * 2, 0.015, 0.015);
    [[-1.6, M.vaiXanh, 0.8], [-0.7, M.trang, 0.6], [0.2, M.vai, 0.85], [1.2, M.vangTuoi, 0.55]].forEach(([x, m, h]) => box(m, x, 4.35 - h, 21.4, 0.6, h, 0.02));
    sign([["TẠP HÓA CÔ BA", 1]], HEDGE - 0.14, 2.95, 17.5, 3.2, 0.62, WEST, { bg: "#e3b23a", fg: "#7a1f1f" });
    sign([["SỬA XE", 1], ["BƠM VÁ", 1]], -HEDGE + 0.13, 2.95, 5.8, 1.7, 0.8, EAST, { bg: "#2b5fa8", fg: "#ffffff" });
    box(M.do, -1.95, 0, 7.8, 0.5, 0.5, 0.5, { solid: true });
    tube(M.den, -1.95, 0.5, 7.8, 0.3, 0.3, 0.14, { sides: 12 });

    // Bồn nước trên mái, cột điện và mớ dây
    [[-4, 9.1, 8], [4.6, 9.1, 18], [-4, 9.1, 26]].forEach(([x, y, z]) => {
      tube(M.inox, x, y + 0.5, z, 0.55, 0.55, 1.5, { rz: Math.PI / 2, sides: 10 });
      box(M.xam, x, y, z, 1.2, 0.5, 0.7);
    });
    for (const z of [7.9, 22.6, 34.5]) {
      tube(M.beTong, HEDGE - 0.15, 0, z, 0.11, 0.15, 7.2);
      box(M.xam, HEDGE - 0.35, 6.3, z, 1.1, 0.08, 0.08);
      box(M.den, HEDGE - 0.32, 4.6, z, 0.36, 0.5, 0.36);
      solids.push(new THREE.Box3(new THREE.Vector3(HEDGE - 0.35, 0, z - 0.17), new THREE.Vector3(HEDGE, 7, z + 0.17)));
      tube(M.den, HEDGE - 0.75, 5.35, z, 0.02, 0.02, 1, { rz: 1.2 });
      box(M.den1, HEDGE - 1.2, 5.45, z, 0.34, 0.1, 0.2);
    }
    const wires = [];
    const hang = (a, b, sag) => {
      for (let i = 0; i < 12; i++)
        for (const t of [i / 12, (i + 1) / 12]) wires.push(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t);
    };
    for (let i = 0; i < 9; i++) {
      const x = HEDGE - 0.8 + i * 0.1;
      hang([x, 6.4, 7.9], [x, 6.4, 22.6], 0.3 + paint() * 0.9);
      hang([x, 6.4, 22.6], [x, 6.4, 34.5], 0.3 + paint() * 0.8);
      hang([x, 6.4, 7.9], [x - 2, 6.6, 0], 0.4);
    }
    for (const [z, h] of [[6, 5.4], [13, 5.2], [19, 5.4], [25, 5.6], [31, 5.3]]) hang([HEDGE - 0.4, 6.2, z < 16 ? 7.9 : z < 28 ? 22.6 : 34.5], [-HEDGE, h, z], 0.35);
    const lines = new THREE.BufferGeometry();
    lines.setAttribute("position", new THREE.Float32BufferAttribute(wires, 3));
    scene.add(new THREE.LineSegments(lines, new THREE.LineBasicMaterial({ color: "#1c1f22" })));
  }

  function buildGates() {
    // Cổng chào khu phố, phía đường lớn
    for (const x of [-2.2, 2.2]) {
      box(M.kem, x, 0, 37.6, 0.5, 4.4, 0.5, { solid: true });
      box(M.do, x, 4.4, 37.6, 0.64, 0.14, 0.64);
    }
    box(M.do, 0, 3.55, 37.6, 4.6, 1.15, 0.3);
    for (const [z, facing] of [[37.42, Math.PI], [37.78, 0]]) sign([["KHU PHỐ VĂN HÓA", 1], ["HẺM 417", 2]], 0, 4.12, z, 4.4, 1.1, facing);
    box(M.duong, 0, -0.12, 44, 40, 0.1, 12);
    box(M.beTong, 0, -0.1, 51, 40, 0.24, 2);
    for (let x = -18; x < 19; x += 3) box(M.trang, x, -0.015, 44, 1.4, 0.004, 0.14);
    // Rào sửa đường: ranh giới của thế giới
    for (const x of [-1.3, 0, 1.3]) {
      box(M.trang, x, 0.55, 39, 1.2, 0.28, 0.06);
      box(M.do, x, 0.6, 38.96, 0.3, 0.18, 0.02);
      box(M.xam, x, 0, 39, 0.06, 0.6, 0.3);
    }
    solids.push(new THREE.Box3(new THREE.Vector3(-9, 0, 38.8), new THREE.Vector3(9, 1.1, 39.2)));
    sign([["ĐƯỜNG ĐANG SỬA", 1]], 0, 1.12, 38.94, 1.9, 0.34, Math.PI, { bg: "#e3b23a", fg: "#25272a", glow: false });
    [[-15, M.kem, 9], [-9, M.lam, 7], [-3.4, M.hong, 11], [2.6, M.kem, 8], [8.4, M.vang, 10], [14.4, M.xanh, 7]].forEach(([x, m, h], i) => {
      box(m, x, 0, 55, 5.8, h, 5);
      for (let y = 1.2; y < h - 1; y += 2.6) for (const dx of [-1.5, 1.5]) box(M.cuaSo[(i + (y | 0)) % 3], x + dx, y, 52.47, 1.2, 1.4, 0.06);
    });
    box(M.vang, -5.9, 0, 38, 7, 5, 1.6, { solid: true });
    box(M.lam, 5.9, 0, 38, 7, 6, 1.6, { solid: true });

    // Cổng trường
    for (const x of [-2.1, 2.1]) box(M.vang, x, 0, 2, 0.6, 3.2, 0.6, { solid: true });
    sign([["TRƯỜNG ĐẠI HỌC", 1], ["VEN SÔNG", 1.5]], 0, 3.75, 2.05, 4.6, 1.05, 0, { bg: "#1f4f96", fg: "#ffffff" });
    box(M.xam, 0, 3.2, 1.9, 4.8, 1.1, 0.2);
    for (let x = -1.7; x <= 1.71; x += 0.2) box(M.lam, x, 0.1, 2, 0.05, 2.3, 0.05);
    box(M.lam, 0, 2.3, 2, 3.6, 0.08, 0.08);
    box(M.lam, 0, 0.3, 2, 3.6, 0.08, 0.08);
    solids.push(new THREE.Box3(new THREE.Vector3(-2, 0, 1.9), new THREE.Vector3(2, 2.4, 2.1)));
    box(M.gach, 0, -0.1, -6, 24, 0.1, 16);
    box(M.vang, 0, 0, -11, 22, 8.4, 5);
    box(M.tonDo, 0, 8.4, -11, 23, 0.3, 6);
    for (let f = 0; f < 3; f++) for (let x = -9; x <= 9; x += 2.25) box(M.cuaSo[(f + Math.abs(x | 0)) % 3], x, f * 2.8 + 0.9, -8.46, 1.3, 1.5, 0.08);
    for (const [x, z] of [[-4, -3], [4.2, -2], [-7, -5]]) {
      tube(M.nau, x, 0, z, 0.14, 0.2, 2.8);
      for (let i = 0; i < 9; i++) ball(i % 3 ? M.laDam : M.la, x + (paint() - 0.5) * 2, 3 + paint() * 1.6, z + (paint() - 0.5) * 2, 0.8);
    }
    // Bảng thông báo của trường
    box(M.go, -HEDGE + 0.14, 0.9, 3.75, 0.1, 1.15, 1.3);
    [[3.45, 1.55, "#ffffff"], [3.95, 1.5, "#f6e7a4"], [3.6, 1.12, "#ffffff"], [4.05, 1.1, "#d7e6f4"]].forEach(([z, y, bg], i) =>
      sign([[["LỊCH HỌC", "HỌC PHÍ", "NHẮC NHỞ", "LỊCH THI"][i], 1], ["― ― ―", 1], ["― ―", 1]], -HEDGE + 0.2, y + 0.1, z, 0.36, 0.34, EAST, { bg, fg: "#33443f", glow: false }));
  }

  function buildCafe() {
    const x0 = HEDGE, x1 = 8.4, mid = (x0 + x1) / 2;
    box(M.gachBong, mid, -0.08, 11.5, x1 - x0, 0.1, 7);
    box(M.kem, x1, 0, 11.5, 0.2, 3, 7, { solid: true });
    box(M.kem, mid, 0, 8, x1 - x0, 3, 0.2, { solid: true });
    box(M.kem, mid, 0, 15, x1 - x0, 3, 0.2, { solid: true });
    [8.12, 14.88].forEach((z) => box(M.ve, mid, 0, z, x1 - x0, 1.2, 0.06));
    box(M.ve, x1 - 0.12, 0, 11.5, 0.06, 1.2, 7);
    box(M.kem, mid, 2.95, 11.5, x1 - x0, 0.08, 7);
    sign([["CÀ PHÊ VY", 2], ["Phin, sữa đá, bạc xỉu", 1]], HEDGE - 0.1, 3.28, 11.5, 5.4, 0.95, WEST, { bg: "#3a2b22", fg: "#ffe3a3" });
    box(M.nau, HEDGE, 2.8, 11.5, 0.12, 0.98, 5.6);
    box(M.tonDo, HEDGE - 0.6, 2.68, 11.5, 1.3, 0.04, 6.6, { rz: 0.16 });

    // Quầy
    box(M.go, 5.6, 0, 11.4, 0.7, 1, 4.4, { solid: true });
    box(M.quay, 5.6, 1, 11.4, 0.8, 0.05, 4.5);
    // Kệ sau quầy
    box(M.goToi, 8.1, 0, 11.4, 0.4, 0.95, 4.6, { solid: true });
    [1.5, 2.05].forEach((y) => box(M.goToi, 8.15, y, 11.4, 0.3, 0.04, 4));
    for (let i = 0; i < 14; i++) tube([M.kinh, M.nau, M.vangTuoi, M.trang][i % 4], 8.13, i % 2 ? 1.54 : 2.09, 9.6 + i * 0.27, 0.07, 0.07, 0.2);
    sign([["BẢNG GIÁ", 1], ["Đen đá 20K", 1], ["Sữa đá 25K", 1], ["Bạc xỉu 28K", 1], ["Đen nóng 20K", 1]], 6.9, 2.05, 8.12, 1.5, 1.3, 0, { bg: "#1f3b34", fg: "#f3ead0", glow: false });
    // Bàn ghế nhựa
    for (const [x, z] of [[3.5, 9.4], [3.6, 13.5]]) {
      table(x, z);
      [[-0.65, 0], [0.65, 0], [0, 0.65], [0, -0.65]].forEach(([a, b]) => stool(x + a, z + b, M.xanhNhua));
      tube(M.kinh, x + 0.1, 0.59, z, 0.04, 0.03, 0.12);
    }
    plant(2.9, 14.5, 1.1);
    tube(M.den1, 4.2, 2.6, 11.5, 0.12, 0.2, 0.18);
    tube(M.den1, 6.6, 2.6, 11.5, 0.12, 0.2, 0.18);
  }

  const ROOM = { x0: -7.2, x1: -HEDGE, z0: 17, z1: 23 };
  function buildRoom() {
    const { x0, x1, z0, z1 } = ROOM, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    box(M.gach, mx, -0.08, mz, w, 0.1, d);
    box(M.kem, mx, 2.86, mz, w, 0.1, d);
    // Ba bức tường kín, mỗi bức sơn xanh ve phần chân
    const wall = (x, z, a, b) => {
      box(M.kem, x, 0, z, a, 2.9, b, { solid: true });
      box(M.ve, x, 0, z, a + 0.04, 1.15, b + 0.04);
    };
    wall(x0 - 0.06, mz, 0.12, d);
    wall(mx, z0 + 0.03, w, 0.1);
    wall(mx, z1 - 0.03, w, 0.1);
    // Tường mặt hẻm: chừa cửa sổ (18 tới 19,6) và cửa ra vào (21,3 tới 22,3)
    const front = (za, zb, y, h) => {
      box(y > 0.5 ? M.kem : M.ve, x1 + 0.01, y, (za + zb) / 2, 0.16, h, zb - za, { solid: true });
    };
    [[17, 18], [19.6, 21.3], [22.3, 23]].forEach(([a, b]) => { front(a, b, 0, 1.15); front(a, b, 1.15, 1.85); });
    front(18, 19.6, 0, 1);
    front(18, 19.6, 2.1, 0.9);
    front(21.3, 22.3, 2.15, 0.85);
    for (let z = 18.15; z < 19.6; z += 0.2) box(M.trang, x1, 1, z, 0.03, 1.1, 0.03);
    box(M.trang, x1, 0.97, 18.8, 0.26, 0.05, 1.7);
    sign([["04", 1]], x1 + 0.1, 2.3, 21.8, 0.36, 0.26, EAST, { bg: "#f1efe8", fg: "#1f5a50", glow: false });

    // Giường tầng của bạn và Khang
    const bx = x0 + 0.65;
    for (const y of [0.35, 1.55]) {
      box(M.go, bx, y, 18.2, 1.05, 0.1, 2.1);
      box(y < 1 ? M.vai : M.vaiXanh, bx, y + 0.1, 18.2, 0.95, 0.13, 2);
      box(M.trang, bx, y + 0.23, 17.45, 0.7, 0.1, 0.36);
      box(y < 1 ? M.hoa : M.lam, bx, y + 0.22, 18.75, 0.98, 0.07, 0.8);
    }
    for (const [a, z] of [[-0.5, 17.15], [0.5, 17.15], [-0.5, 19.25], [0.5, 19.25]]) box(M.goToi, bx + a, 0, z, 0.07, 2.1, 0.07);
    for (const y of [0.7, 1.1, 1.5]) box(M.goToi, bx + 0.52, y, 19.05, 0.05, 0.05, 0.4);
    solids.push(new THREE.Box3(new THREE.Vector3(x0, 0, 17), new THREE.Vector3(bx + 0.53, 1.9, 19.3)));

    // Bàn học của bạn: đèn, máy tính, hũ muối mè
    box(M.go, -4.6, 0.7, 17.5, 1.5, 0.05, 0.7);
    for (const a of [-0.68, 0.68]) box(M.goToi, -4.6 + a, 0, 17.5, 0.06, 0.7, 0.6);
    solids.push(new THREE.Box3(new THREE.Vector3(-5.35, 0, 17.1), new THREE.Vector3(-3.85, 0.75, 17.85)));
    box(M.xam, -4.75, 0.75, 17.55, 0.42, 0.02, 0.28);
    box(M.den, -4.75, 0.77, 17.41, 0.42, 0.28, 0.02, { rx: -0.2 });
    tube(M.kinh, -4.1, 0.75, 17.35, 0.06, 0.06, 0.15);
    tube(M.nau, -4.1, 0.76, 17.35, 0.052, 0.052, 0.09);
    tube(M.do, -4.1, 0.9, 17.35, 0.064, 0.064, 0.03);
    [M.do, M.xanhNhua, M.vangTuoi].forEach((m, i) => box(m, -5.15, 0.75 + i * 0.045, 17.4, 0.26, 0.04, 0.2, { ry: i * 0.2 }));
    stool(-4.6, 18.3);
    // Lịch bloc và ảnh trên tường
    sign([["THÁNG NÀY", 1], ["GỌI VỀ NHÀ", 1.4]], -5.6, 1.75, 17.1, 0.5, 0.62, 0, { bg: "#ffffff", fg: "#b8323a", glow: false });
    box(M.xanhNhua, -4.4, 1.5, 17.09, 0.7, 0.5, 0.02);
    box(M.vangTuoi, -4.4, 1.55, 17.105, 0.6, 0.4, 0.02);

    // Góc bếp: tủ lạnh dán hóa đơn, bếp ga mini, nồi cơm
    box(M.trang, x0 + 0.35, 0, 22.55, 0.55, 1.25, 0.6, { solid: true });
    box(M.xam, x0 + 0.64, 0.75, 22.55, 0.02, 0.02, 0.56);
    sign([["TIỀN ĐIỆN", 1], ["120K / người", 1]], x0 + 0.655, 1, 22.5, 0.24, 0.2, EAST, { bg: "#fff6c9", fg: "#33443f", glow: false });
    box(M.go, -5.6, 0, 22.6, 1.3, 0.65, 0.55, { solid: true });
    tube(M.trang, -5.95, 0.65, 22.6, 0.16, 0.14, 0.2, { sides: 10 });
    tube(M.xam, -5.95, 0.85, 22.6, 0.05, 0.15, 0.05, { sides: 10 });
    box(M.den, -5.35, 0.65, 22.6, 0.36, 0.08, 0.3);
    tube(M.inox, -5.35, 0.73, 22.6, 0.13, 0.11, 0.12, { sides: 10 });
    [0, 1, 2].forEach((i) => box([M.do, M.vangTuoi, M.do][i], -5.7 + i * 0.2, 1.3, 22.84, 0.17, 0.2, 0.08));
    box(M.goToi, -5.5, 1.26, 22.8, 0.9, 0.03, 0.2);
    // Chiếu và chỗ ngồi của Khang, quạt, dây phơi đồ
    box(M.vangTuoi, -6.2, 0.025, 20.7, 1.3, 0.012, 1.7);
    box(M.do, -6.2, 0.03, 20.7, 1.0, 0.012, 1.4);
    box(M.den, -3, 0.04, 20.3, 0.3, 0.05, 0.3);
    tube(M.trang, -3, 0.05, 20.3, 0.025, 0.025, 0.95);
    tube(M.vaiXanh, -3.02, 0.92, 20.3, 0.2, 0.2, 0.08, { rz: Math.PI / 2, sides: 10 });
    solids.push(new THREE.Box3(new THREE.Vector3(-3.2, 0, 20.1), new THREE.Vector3(-2.8, 1, 20.5)));
    tube(M.den1, -4.8, 2.5, 20, 0.07, 0.07, 0.16);
    box(M.den, -4.8, 2.66, 20, 0.02, 0.22, 0.02);
    // Dép trước cửa
    [[-2.05, 21.5], [-2.05, 21.68], [-1.95, 22.1]].forEach(([x, z]) => box(M.xanhNhua, x, 0, z, 0.24, 0.04, 0.09));
  }

  // Cửa phòng mở và đóng được
  const door = { open: true, angle: 1.75, mesh: null, wall: new THREE.Box3(new THREE.Vector3(-HEDGE - 0.1, 0, 21.3), new THREE.Vector3(-HEDGE + 0.1, 2.15, 22.3)) };
  function buildDoor() {
    const pivot = new THREE.Group();
    const leaf = new THREE.Mesh(boxShape(M.cua, 0.06, 2.13, 1), M.cua);
    leaf.position.set(0, 1.07, -0.5);
    pivot.add(leaf);
    pivot.position.set(-HEDGE - 0.02, 0, 22.3);
    scene.add(pivot);
    door.mesh = pivot;
  }
  function setDoor(open) {
    if (door.open !== open) step(90, 0.25);
    door.open = open;
  }

  // ---------- Người trong xóm ----------

  const cast = {};
  function person(id, x, z, turn, { sit = false } = {}) {
    const look = LOOKS[id];
    const g = new THREE.Group();
    const part = (color, px, py, pz, w, h, d, map) => {
      const side = new THREE.MeshLambertMaterial({ color });
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), map ? [side, side, side, side, new THREE.MeshLambertMaterial({ map }), side] : side);
      m.position.set(px, py, pz);
      m.castShadow = true;
      g.add(m);
      return m;
    };
    const base = sit ? 0.42 : 0.82; // hông cao bao nhiêu
    const pants = look.pants ?? "#33415c";
    for (const s of [-1, 1]) {
      if (sit) {
        part(pants, s * 0.1, base + 0.02, 0.18, 0.15, 0.15, 0.44);
        part(pants, s * 0.1, base / 2, 0.36, 0.13, base, 0.13);
        part("#3a2b22", s * 0.1, 0.03, 0.42, 0.13, 0.06, 0.24);
      } else {
        part(pants, s * 0.1, 0.43, 0, 0.16, 0.8, 0.17);
        part("#3a2b22", s * 0.1, 0.03, 0.05, 0.15, 0.06, 0.27);
      }
      part(look.shirt, s * 0.255, base + 0.36, 0, 0.11, 0.3, 0.14);
      part(look.skin, s * 0.255, base + 0.1, sit ? 0.12 : 0, 0.09, 0.27, 0.1);
    }
    part(look.shirt, 0, base + 0.28, 0, 0.4, 0.54, 0.23);
    if (look.apron) part(look.apron, 0, base + 0.12, 0.125, 0.32, 0.6, 0.02);
    part(look.skin, 0, base + 0.58, 0, 0.12, 0.1, 0.12);
    const head = new THREE.Group();
    head.position.y = base + 0.76;
    const map = texture(64, 64, (c) => drawFace(c, look, 4));
    const onHead = (...a) => head.add(part(...a));
    onHead(look.skin, 0, 0, 0, 0.27, 0.29, 0.26, map);
    onHead(look.hair, 0, 0.13, -0.02, 0.31, 0.09, 0.3);
    onHead(look.hair, 0, 0.02, -0.12, 0.31, 0.26, 0.09);
    if (["long", "bob", "curly"].includes(look.style)) {
      const h = look.style === "bob" ? 0.3 : 0.48;
      onHead(look.hair, 0, 0.14 - h / 2, -0.13, 0.33, h, 0.1);
      for (const s of [-1, 1]) onHead(look.hair, s * 0.15, 0.12 - h * 0.35, -0.03, 0.05, h * 0.7, 0.2);
    }
    if (look.style === "bun") onHead(look.hair, 0, 0.17, -0.17, 0.15, 0.15, 0.13);
    if (look.style === "messy") [-0.1, 0, 0.1].forEach((dx) => onHead(look.hair, dx, 0.19, 0.02 - Math.abs(dx), 0.08, 0.06, 0.16));
    if (look.hat) {
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 10), new THREE.MeshLambertMaterial({ color: "#e4cf98", flatShading: true }));
      hat.position.set(0, 0.24, 0);
      head.add(hat);
    }
    g.add(head);
    g.position.set(x, 0, z);
    g.rotation.y = turn;
    scene.add(g);
    cast[id] = { g, head, turn, sit, x, z, phase: paint() * 6 };
    return cast[id];
  }

  // Điện thoại đặt trên bàn trong đêm đầu tiên
  const deskPhone = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.015, 0.2), new THREE.MeshBasicMaterial({ color: "#cfe6ff" }));
  deskPhone.position.set(-4.42, 0.76, 17.68);
  deskPhone.visible = false;
  scene.add(deskPhone);

  // Con Mực, chó của xóm
  let dog;
  function buildDog() {
    const g = new THREE.Group();
    const fur = new THREE.MeshLambertMaterial({ color: "#2c2623" });
    const tan = new THREE.MeshLambertMaterial({ color: "#b98a5a" });
    const part = (m, x, y, z, w, h, d) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      g.add(mesh);
      return mesh;
    };
    part(fur, 0, 0.36, 0, 0.22, 0.22, 0.55);
    for (const [x, z] of [[-0.07, 0.2], [0.07, 0.2], [-0.07, -0.2], [0.07, -0.2]]) part(tan, x, 0.13, z, 0.06, 0.26, 0.06);
    part(fur, 0, 0.55, 0.32, 0.2, 0.2, 0.2);
    part(tan, 0, 0.51, 0.45, 0.1, 0.09, 0.12);
    part(new THREE.MeshLambertMaterial({ color: "#111" }), 0, 0.54, 0.52, 0.04, 0.03, 0.02);
    for (const s of [-1, 1]) part(fur, s * 0.08, 0.69, 0.3, 0.06, 0.1, 0.04);
    for (const s of [-1, 1]) part(new THREE.MeshBasicMaterial({ color: "#f3e6b8" }), s * 0.05, 0.58, 0.425, 0.03, 0.03, 0.01);
    const tail = part(fur, 0, 0.5, -0.32, 0.05, 0.24, 0.05);
    g.position.set(-0.6, 0, 24.8);
    g.rotation.y = 0.8;
    scene.add(g);
    dog = { g, tail, happy: 0 };
  }

  // ---------- Bầu trời và ánh sáng theo giờ ----------

  const TIMES = {
    sang: { sky: ["#6fb0d8", "#f5ead0"], sun: ["#fff0cf", 2.6, [7, 16, 26]], hemi: ["#e2eef2", "#a59a80", 1.7], lamp: 0, win: 0, fog: "#e4e2d0" },
    chieu: { sky: ["#5d86b4", "#f8b066"], sun: ["#ffab5e", 3, [-9, 9, 44]], hemi: ["#f3d6b8", "#8d735c", 1.35], lamp: 0.25, win: 0.15, fog: "#efc096" },
    toi: { sky: ["#1a2850", "#d0708a"], sun: ["#8a86d8", 0.5, [-9, 9, 44]], hemi: ["#8b8fc4", "#4b4450", 0.95], lamp: 1, win: 0.8, fog: "#6e5470" },
    khuya: { sky: ["#050b1a", "#18294a"], sun: ["#9db7ee", 0.45, [6, 14, 8]], hemi: ["#50689a", "#22252f", 0.62], lamp: 1, win: 0.5, fog: "#101a2e" },
    tat: { sky: ["#010206", "#070c16"], sun: ["#6d86bd", 0.16, [6, 14, 8]], hemi: ["#2c3c60", "#0b0d12", 0.42], lamp: 0, win: 0, fog: "#03050a" },
  };
  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 64;
  skyCanvas.height = 64;
  const skyMap = new THREE.CanvasTexture(skyCanvas);
  skyMap.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(80, 20, 12), new THREE.MeshBasicMaterial({ map: skyMap, side: THREE.BackSide, fog: false, depthWrite: false }));
  const stars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        Array.from({ length: 260 }, () => new THREE.Vector3().setFromSphericalCoords(70, paint() * 1.25, paint() * 7).toArray()).flat(),
        3
      )
    ),
    new THREE.PointsMaterial({ color: "#dfe8ff", size: 1.6, sizeAttenuation: false, fog: false })
  );
  const hemi = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 70 });
  sun.shadow.bias = -0.002;
  sun.shadow.normalBias = 0.05;
  sun.target.position.set(0, 0, 20);
  const lamps = [
    ["#ffd596", 9, [-4.8, 2.35, 20], 9], // bóng đèn trong phòng
    ["#ffcf8a", 9, [4.6, 2.4, 11.5], 9], // quán cà phê
    ["#ffdca0", 16, [1.2, 5, 22.6], 13],
    ["#ffdca0", 16, [1.2, 5, 34.5], 13],
    ["#ffdca0", 14, [1.2, 5, 7.9], 12],
  ].map(([color, power, pos, reach]) => {
    const l = new THREE.PointLight(color, 0, reach, 1.6);
    l.position.set(...pos);
    l.userData.power = power;
    scene.add(l);
    return l;
  });
  const glow = new THREE.PointLight("#9cc4ff", 0, 3, 1.5); // ánh màn hình điện thoại
  let now = "sang";

  function setTime(name) {
    now = name;
    const t = TIMES[name];
    const c = skyCanvas.getContext("2d");
    const grad = c.createLinearGradient(0, 8, 0, 34);
    grad.addColorStop(0, t.sky[0]);
    grad.addColorStop(1, t.sky[1]);
    c.fillStyle = grad;
    c.fillRect(0, 0, 64, 64);
    stars.visible = name === "khuya" || name === "tat";
    skyMap.needsUpdate = true;
    hemi.color.set(t.hemi[0]);
    hemi.groundColor.set(t.hemi[1]);
    hemi.intensity = t.hemi[2];
    sun.color.set(t.sun[0]);
    sun.intensity = t.sun[1];
    sun.position.set(...t.sun[2]);
    scene.fog = new THREE.Fog(t.fog, 14, 62);
    lamps.forEach((l) => (l.intensity = l.userData.power * t.lamp));
    if (name === "sang" || name === "chieu") lamps[0].intensity = 2.5, (lamps[1].intensity = 5);
    M.den1.emissiveIntensity = t.lamp * 1.4;
    M.cuaSo.forEach((m) => (m.emissiveIntensity = t.win));
    M.bang.forEach((m) => (m.emissiveIntensity = t.lamp * 0.75));
    glow.intensity = name === "tat" ? 2.2 : 0;
    renderer.shadowMap.needsUpdate = true;
  }
  // Cao trào: cả xóm tắt đèn dần. step chạy từ 0 tới 3
  function lightsOut(step) {
    if (now !== "khuya" && step === 0) setTime("khuya");
    M.cuaSo.forEach((m, i) => i < step && (m.emissiveIntensity = 0));
    if (step >= 1) lamps[3].intensity = lamps[4].intensity = 0;
    if (step >= 2) lamps[1].intensity = lamps[2].intensity = 0;
    if (step >= 3) setTime("tat");
  }

  // ---------- Đồ vật bấm được ----------

  const things = [];
  // act và arg được gửi cho game.js. when: lúc nào thì món này bấm được.
  function thing(label, [x, y, z], [w, h, d], act, arg, when = () => true) {
    const t = { label, act, arg, when, area: new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + h, z + d / 2)) };
    things.push(t);
    return t;
  }

  const ray = new THREE.Raycaster();
  const hitPoint = new THREE.Vector3();
  const middle = new THREE.Vector2();
  function pick(point = middle) {
    ray.setFromCamera(point, camera);
    let best = null, near = 3.1;
    for (const t of things) {
      if (!t.when() || !ray.ray.intersectBox(t.area, hitPoint)) continue;
      const d = t.area.containsPoint(camera.position) ? 0.1 : hitPoint.distanceTo(camera.position);
      if (d < near) [best, near] = [t, d];
    }
    if (!best) return null;
    for (const s of solids) {
      if (!s.intersectsBox(best.area) && ray.ray.intersectBox(s, hitPoint) && hitPoint.distanceTo(camera.position) < near - 0.05) return null;
    }
    return best;
  }

  // ---------- Đi lại ----------

  const me = { x: -4.9, z: 20.2, yaw: WEST, pitch: 0, bob: 0, eye: 1.55, fixed: false };
  const input = { keys: new Set(), stick: [0, 0] };
  const blocked = (x, z) => {
    const r = 0.24;
    return solids.some((b) => b.min.y < 1.4 && b.max.y > 0.35 && x + r > b.min.x && x - r < b.max.x && z + r > b.min.z && z - r < b.max.z) ||
      (!door.open && x + r > door.wall.min.x && x - r < door.wall.max.x && z + r > 21.3 && z - r < 22.3) ||
      Object.values(cast).some((p) => p.g.visible && Math.hypot(p.g.position.x - x, p.g.position.z - z) < 0.42);
  };
  function walk(dt) {
    const k = input.keys;
    let side = (k.has("KeyD") || k.has("ArrowRight") ? 1 : 0) - (k.has("KeyA") || k.has("ArrowLeft") ? 1 : 0) + input.stick[0];
    let ahead = (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0) - (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0) - input.stick[1];
    const len = Math.hypot(side, ahead);
    if (len < 0.1) return (me.bob *= 0.9);
    if (len > 1) (side /= len), (ahead /= len);
    const speed = (k.has("ShiftLeft") || k.has("ShiftRight") ? 5.2 : 3.1) * dt;
    const sin = Math.sin(me.yaw), cos = Math.cos(me.yaw);
    const dx = (side * cos - ahead * sin) * speed, dz = (-side * sin - ahead * cos) * speed;
    const stuck = blocked(me.x, me.z); // lỡ đứng trong vật cản thì cho đi ra
    if (stuck || !blocked(me.x + dx, me.z)) me.x += dx;
    if (stuck || !blocked(me.x, me.z + dz)) me.z += dz;
    const before = Math.floor(me.bob / Math.PI);
    me.bob += speed * 3.6;
    if (Math.floor(me.bob / Math.PI) !== before) step();
  }
  function look(dx, dy) {
    me.yaw -= dx;
    me.pitch = Math.max(-1.3, Math.min(1.3, me.pitch - dy));
  }

  // Những chỗ game có thể đưa người chơi tới: x, z, hướng nhìn, độ cao mắt
  const SPOTS = {
    phong: [-5, 20.3, WEST, -0.05],
    ban: [-4.6, 19.4, 0, -0.32],
    giuong: [-5.6, 19.6, 0.75, -0.1],
    tradda: [0.35, 29.2, WEST, -0.12, 1.2],
    quay: [6.7, 11.4, EAST, -0.42],
    quan: [3.1, 11.5, WEST, 0],
    hem: [-1.2, 21.8, WEST, 0],
  };
  function goTo(name) {
    const [x, z, yaw, pitch, eye = 1.55] = SPOTS[name];
    Object.assign(me, { x, z, yaw, pitch, eye, bob: 0, fixed: name === "quay" });
    tour = false;
  }

  // ---------- Âm thanh nền ----------

  let sound;
  function step(hz = 160, long = 0.07) {
    if (!settings.sound) return;
    try {
      audio ??= new AudioContext();
      sound ??= (() => {
        const b = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
        const d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        return b;
      })();
      const src = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      const vol = audio.createGain();
      src.buffer = sound;
      filter.type = "lowpass";
      filter.frequency.value = hz * 4;
      vol.gain.setValueAtTime(0.09, audio.currentTime);
      vol.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + long);
      src.connect(filter).connect(vol).connect(audio.destination);
      src.start(0, Math.random() * 0.8, long);
    } catch {
      // không có loa thì thôi
    }
  }

  // ---------- Vòng lặp: mỗi khung hình tính lại một lần ----------

  let tour = true; // trang đầu: máy quay tự trôi dọc hẻm
  let active = () => false;
  let onAim = () => {};
  let aimed = null;
  let last = 0;

  function resize() {
    const w = innerWidth, h = innerHeight;
    const lines = Math.min(h, h > w ? 760 : 560); // vẽ ít dòng hơn màn hình thật cho ra chất retro và nhẹ máy
    renderer.setPixelRatio(1);
    renderer.setSize(Math.round((w / h) * lines), lines, false);
    camera.aspect = w / h;
    camera.fov = h > w ? 82 : 68;
    camera.updateProjectionMatrix();
  }

  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    update(dt, t / 1000);
    renderer.render(scene, camera);
  }

  function update(dt, t) {
    const free = active();
    if (tour) {
      camera.position.set(Math.sin(t * 0.1) * 0.5 - 0.2, 1.75 + Math.sin(t * 0.17) * 0.12, 35.2);
      camera.rotation.set(0.07, Math.sin(t * 0.08) * 0.1 + (camera.aspect > 1 ? 0.2 : 0.02), 0);
    } else {
      if (free && !me.fixed) walk(dt);
      camera.position.set(me.x, me.eye + Math.abs(Math.sin(me.bob)) * 0.035, me.z);
      camera.rotation.set(me.pitch, me.yaw, 0);
    }
    glow.position.copy(camera.position);
    dome.position.copy(camera.position);
    stars.position.copy(camera.position);

    const target = door.open ? 1.75 : 0;
    door.angle += (target - door.angle) * Math.min(1, dt * 7);
    door.mesh.rotation.y = door.angle;

    for (const [id, p] of Object.entries(cast)) {
      if (!p.g.visible) continue;
      p.head.position.y = (p.sit ? 0.42 : 0.82) + 0.76 + Math.sin(t * 1.6 + p.phase) * 0.006;
      if (id === "co") {
        // Cô hàng rong đi tới đi lui trong hẻm
        const far = 29 / 1.1, k = (t % (far * 2)) / far;
        p.g.position.z = 5 + 29 * (k < 1 ? k : 2 - k);
        p.g.rotation.y = k < 1 ? 0 : Math.PI;
        p.g.position.y = Math.abs(Math.sin(t * 5)) * 0.03;
        continue;
      }
      const dx = camera.position.x - p.g.position.x, dz = camera.position.z - p.g.position.z;
      const close = Math.hypot(dx, dz) < 3.6;
      let want = close ? Math.atan2(dx, dz) - p.g.rotation.y : 0;
      want = Math.atan2(Math.sin(want), Math.cos(want));
      p.head.rotation.y += (Math.max(-1.1, Math.min(1.1, want)) - p.head.rotation.y) * Math.min(1, dt * 5);
    }
    dog.happy = Math.max(0, dog.happy - dt);
    dog.tail.rotation.z = Math.sin(t * (dog.happy ? 22 : 6)) * (dog.happy ? 0.8 : 0.3);
    dog.g.position.y = dog.happy ? Math.abs(Math.sin(t * 9)) * 0.07 : 0;

    const next = free && !tour ? pick() : null;
    if (next !== aimed) onAim((aimed = next));
  }

  // ---------- Dựng một lần khi mở game ----------

  scene.add(dome, stars, hemi, sun, sun.target, glow);
  buildAlley();
  buildGates();
  buildCafe();
  buildRoom();
  flush();
  buildDoor();
  buildDog();
  person("khang", -6.2, 20.9, 1.2, { sit: true });
  person("vy", 7.2, 13.2, -1.3);
  person("quan", -1.3, 4.6, 0.5);
  person("linh", 1.35, 28.5, 0.3, { sit: true });
  person("bac", -1.75, 25.8, 1.2, { sit: true });
  person("co", 0.4, 10, 0);
  person("khach", 4.55, 11.4, EAST);
  person("khach2", 4.55, 11.4, EAST);
  stool(-6.2, 20.9, M.do);
  flush();
  cast.khach.g.visible = cast.khach2.g.visible = false;
  setTime("chieu");
  resize();
  addEventListener("resize", resize);

  // Chụp một tấm hình trong xóm, trả về ảnh dùng được cho CSS. Dùng làm hình nền điện thoại.
  function photo(w, h, fov, [x, y, z], [pitch, yaw]) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.position.set(x, y, z);
    camera.rotation.set(pitch, yaw, 0);
    dome.position.copy(camera.position);
    stars.position.copy(camera.position);
    renderer.render(scene, camera);
    const url = canvas.toDataURL("image/jpeg", 0.8);
    resize();
    return url;
  }

  return {
    ok: true, scene, camera, me, input, things, cast, deskPhone, EAST, WEST,
    thing, pick, look, goTo, step, setTime, lightsOut, setDoor, person, photo,
    get time() { return now; },
    get door() { return door.open; },
    startTour() { tour = true; },
    petDog() { dog.happy = 2.5; },
    refreshShadow() { renderer.shadowMap.needsUpdate = true; },
    start(isActive, aimHandler) {
      active = isActive;
      onAim = aimHandler;
      requestAnimationFrame(frame);
    },
  };
})();
