// Xây xóm trọ: nhà cửa, quán cà phê, tạp hóa, phòng của bạn, cổng trường, cổng chào.
// Trục: x sang phải, y lên cao, z đi về phía cổng chào. Đơn vị là mét.
// Hẻm rộng 4,8 mét, chạy từ cổng trường (z = 2) tới cổng chào (z = 38).

const HEDGE = 2.4; // nửa bề rộng hẻm
const EAST = Math.PI / 2; // mặt quay sang +x
const WEST = -Math.PI / 2; // mặt quay sang -x
const POLES = [7.9, 21.5, 34.5]; // cột điện đứng ở khe giữa hai nhà, không chắn cửa, không đâm ban công
const LAMP = { x: 0.8, y: 5.46 }; // bóng đèn đường, treo ra gần giữa hẻm

function buildAlley(scene) {
  const { paint, R, M, WINDOWS, dye, texture, makeBatch } = Scenery;
  const kit = makeBatch(scene);
  const { box, tube, ball, rod, blade, leaves, cut, wall, add, place, solids } = kit;
  const PI = Math.PI;
  const out = { solids, glow: [], sway: [], spin: [], odds: {}, keepsakes: {}, sign };

  // ---------- Bảng hiệu và giấy dán ----------

  // facing: hướng mặt chữ quay về. lit: hộp đèn, tối tới thì sáng
  // hand: chữ viết tay, mỗi chữ cái nghiêng ngả một chút
  function sign(lines, x, y, z, w, h, facing, { bg = "#b8323a", fg = "#ffe08a", lit = true, frame = lit, parent = scene, tilt = 0, weight = 900, hand = false, art } = {}) {
    const k = w < 1 ? 420 : 150;
    const map = texture(Math.round(w * k), Math.round(h * k), (c, cw, ch) => {
      if (bg !== "transparent") {
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, bg);
        g.addColorStop(1, `color-mix(in srgb, ${bg}, #000 16%)`);
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
      }
      c.strokeStyle = c.fillStyle = fg;
      c.lineWidth = Math.max(2, ch * 0.018);
      if (frame) c.strokeRect(ch * 0.055, ch * 0.055, cw - ch * 0.11, ch - ch * 0.11);
      c.textAlign = "center";
      c.textBaseline = "middle";
      const sum = lines.reduce((s, l) => s + l[1], 0);
      let top = ch * 0.11;
      for (const [text, share, color] of lines) {
        const band = (ch * 0.78 * share) / sum;
        let size = band * 0.84;
        do c.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
        while (c.measureText(text).width > cw * 0.86 && (size *= 0.95) > 6);
        c.fillStyle = color ?? fg;
        if (hand) {
          let left = cw / 2 - c.measureText(text).width / 2;
          c.textAlign = "left";
          for (const letter of text) {
            c.save();
            c.translate(left, top + band / 2 + (paint() - 0.5) * size * 0.12);
            c.rotate((paint() - 0.5) * 0.16);
            c.fillText(letter, 0, 0);
            c.restore();
            left += c.measureText(letter).width;
          }
        } else c.fillText(text, cw / 2, top + band / 2 + size * 0.04);
        top += band;
      }
      art?.(c, cw, ch);
      for (let i = 0; i < cw / 12; i++) {
        c.fillStyle = `rgb(40 30 20 / ${paint() * 0.07})`;
        c.fillRect(paint() * cw, 0, 1 + paint() * 4, ch * paint());
      }
    });
    // Chữ sơn thẳng lên tường không ghi độ sâu, để viền trong suốt không bị đánh bóng thành cái khung
    const mat = new THREE.MeshLambertMaterial({ map, transparent: bg === "transparent", depthWrite: bg !== "transparent", emissive: lit ? "#ffffff" : "#000000", emissiveMap: lit ? map : null, emissiveIntensity: 0 });
    if (lit) out.glow.push(mat);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(0, facing, tilt, "YXZ");
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (frame && parent === scene) {
      const [sx, sz] = [Math.sin(facing), Math.cos(facing)];
      box(M.sat, x - sx * 0.07, y - h / 2 - 0.03, z - sz * 0.07, Math.abs(sz) * (w + 0.06) + 0.12 * Math.abs(sx), h + 0.06, Math.abs(sx) * (w + 0.06) + 0.12 * Math.abs(sz));
    }
    return mesh;
  }
  const OUT = 1.5; // biển hiệu đứng cách tường chừng này, qua khỏi mép mái hiên nên không bị che
  // Tay sắt đỡ biển hiệu từ trên tường ra
  function arms(side, y, z, w) {
    for (const s of [-1, 1]) for (const [d, r] of [[0.28, 0.02], [0.62, 0.012]]) rod(M.sat, [side * HEDGE, y + d, z + s * (w / 2 - 0.25)], [side * (HEDGE - OUT + 0.08), y + 0.28, z + s * (w / 2 - 0.25)], r);
  }
  // Hình giống mã QR nhưng không quét được
  const qrArt = (cx, cy, size) => (c, cw, ch) => {
    const s = size * ch, x0 = cx * cw - s / 2, y0 = cy * ch - s / 2, n = 21, u = s / n;
    c.fillStyle = "#ffffff";
    c.fillRect(x0 - u * 1.5, y0 - u * 1.5, s + u * 3, s + u * 3);
    c.fillStyle = "#16201d";
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (paint() < 0.47) c.fillRect(x0 + i * u, y0 + j * u, u + 0.4, u + 0.4);
    for (const [a, b] of [[0, 0], [14, 0], [0, 14]]) {
      for (const [d, color] of [[0, "#16201d"], [1, "#ffffff"], [2, "#16201d"]]) {
        c.fillStyle = color;
        c.fillRect(x0 + (a + d) * u, y0 + (b + d) * u, (7 - d * 2) * u, (7 - d * 2) * u);
      }
    }
  };

  // ---------- Đồ đạc dùng nhiều lần ----------

  function stool(x, z, mat = M.xanhNhua) {
    box(mat, x, 0.4, z, 0.31, 0.035, 0.31);
    box(mat, x, 0.35, z, 0.27, 0.05, 0.27);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(mat, x + a * 0.13, 0, z + b * 0.13, 0.045, 0.37, 0.045, { rz: a * 0.09, rx: -b * 0.09 });
  }
  function table(x, z, w = 0.7, h = 0.6, top = M.inox) {
    box(top, x, h, z, w, 0.035, w);
    tube(M.sat, x, 0.02, z, 0.025, 0.025, h, { sides: 10 });
    for (const a of [0, 1]) box(M.sat, x, 0, z, a ? 0.5 : 0.05, 0.03, a ? 0.05 : 0.5);
    wall(x, 0, z, w - 0.08, h, w - 0.08);
  }
  const GREENS = ["#4f8f3c", "#3b7a35", "#69a748", "#2f6430", "#5c9a45"];
  function plant(x, z, s = 1, kind = "la", y = 0) {
    // Chậu xoay tròn từ một đường viền: thành ngoài, vành dày, thành trong. Đất nằm thấp hơn vành
    const rim = [[0, 0], [0.125, 0], [0.175, 0.26], [0.2, 0.265], [0.2, 0.325], [0.172, 0.325], [0.16, 0.24]].map(([a, b]) => new THREE.Vector2(a * s, b * s));
    add(dye("cloth", paint() < 0.5 ? "#a8603c" : "#ece9e0"), new THREE.LatheGeometry(rim, 26), place(x, y, z));
    tube(M.nau, x, y + 0.255 * s, z, 0.168 * s, 0.168 * s, 0.03 * s, { sides: 26 });
    if (!y) wall(x, 0, z, 0.36 * s, 0.6, 0.36 * s);
    if (kind === "dai") {
      // Lá dài như cây lưỡi hổ
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4, r = 0.05 + (i % 4) * 0.022, h = (0.42 + paint() * 0.34) * s;
        blade(dye("blade", i % 3 ? "#3f7d45" : "#86ab52"), [x + Math.cos(a) * r * s, y + 0.27 * s, z + Math.sin(a) * r * s], [Math.cos(a) * 0.25, 1, Math.sin(a) * 0.25], h, 0.075 * s, -0.02);
      }
      return;
    }
    // Từng nhánh cong mọc lên từ đất, lá so le hai bên, cây hoa thì mỗi ngọn một chùm bông ba cánh
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4, lean = 0.12 + 0.3 * Math.sqrt(i / 13), tall = R(0.62, 0.42) * (1.1 - lean * 0.6);
      const at = (t) => [x + Math.cos(a) * (0.05 + lean * t * t) * s, y + (0.28 + tall * t) * s, z + Math.sin(a) * (0.05 + lean * t * t) * s];
      for (const t of [0, 0.5]) rod(dye("matte", "#55702f"), at(t), at(t + 0.5), 0.006 * s, 4);
      for (let k = 0; k < 9; k++) {
        const b = a + k * 2.4, up = R(0.5, 0.05);
        blade(dye("blade", GREENS[Math.floor(paint() * GREENS.length)]), at(0.3 + k * 0.085), [Math.cos(b), up, Math.sin(b)], R(0.19, 0.13) * s, 0.088 * s, 0.25);
      }
      if (kind !== "hoa" || i % 4 === 3) continue;
      for (let f = 0; f < 3; f++) {
        const [px, py, pz] = at(1.02), b = a + f * 2.1, o = [px + Math.cos(b) * 0.035 * s, py + (0.01 + f * 0.03) * s, pz + Math.sin(b) * 0.035 * s];
        for (let k = 0; k < 3; k++) blade(dye("blade", ["#d8407f", "#e8629a", "#c93877"][k]), o, [Math.cos(b + k * 2.09), 0.7, Math.sin(b + k * 2.09)], 0.085 * s, 0.085 * s, 0.1);
        ball(M.kem, o[0], o[1] + 0.02 * s, o[2], 0.009 * s);
      }
    }
  }
  function tree(x, z, h, r, flower) {
    const fork = h * 0.62;
    tube(M.voCay, x, -0.1, z, 0.075 * r, 0.13 * r, fork + 0.14, { sides: 12 });
    // Lớp lá sẫm bên trong mỗi cụm, để không nhìn xuyên thủng qua tán
    const inner = dye("leaf", "#b4bfae");
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4 + x, d = i ? r * 0.6 : 0, s = r * (i ? R(0.56, 0.46) : 0.68);
      const c = [x + Math.cos(a) * d, h + r * (i ? R(0.3, 0.02) : 0.52), z + Math.sin(a) * d];
      rod(M.voCay, [x, fork - 0.05, z], c, 0.038 * r, 7);
      leaves(inner, ...c, s * 0.6, s * 0.5, s * 0.6, 34, 0.55);
      leaves(M.la, ...c, s, s * 0.8, s, Math.round(50 + 60 * s), 0.46);
      if (flower) leaves(M.hoaGiay, c[0], c[1] + s * 0.12, c[2], s * 1.06, s * 0.82, s * 1.06, Math.round(20 * s) + 6, 0.36);
    }
  }
  // Xe máy: cắt từng mảnh theo dáng nhìn ngang rồi đùn dày ra
  function motorbike(x, z, color, turn = 0, lean = 0.1) {
    const at = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, turn, lean, "YXZ")).setPosition(x, 0, z);
    const mini = makeBatch(scene);
    const paintJob = dye("gloss", color);
    const put = (m, points, thick, bevel) => cut(m, points, thick, at.clone(), bevel);
    for (const dz of [-0.61, 0.61]) {
      add(M.than, new THREE.TorusGeometry(0.245, 0.05, 10, 28), at.clone().multiply(place(0, 0.295, dz, 0, PI / 2)));
      add(M.inox, new THREE.TorusGeometry(0.205, 0.013, 6, 28), at.clone().multiply(place(0, 0.295, dz, 0, PI / 2)));
      add(M.inox, new THREE.CylinderGeometry(0.05, 0.05, 0.13, 12), at.clone().multiply(place(0, 0.295, dz, 0, 0, PI / 2)));
      for (let i = 0; i < 5; i++) add(M.inox, new THREE.BoxGeometry(0.012, 0.4, 0.014), at.clone().multiply(place(0, 0.295, dz, (i * PI) / 5)));
      const [c0, c1] = dz > 0 ? [0.35, 2.4] : [0.7, 2.3];
      add(dz > 0 ? paintJob : M.than, new THREE.TorusGeometry(0.315, 0.034, 6, 14, c1 - 0.4).applyMatrix4(place(0, 0, 0, 0, 0, c0)), at.clone().multiply(place(0, 0.295, dz, 0, -PI / 2)));
    }
    put(paintJob, [[0.3, 0.32], [0.39, 0.32], [0.5, 0.93], [0.41, 0.97]], 0.36, 0.03);
    put(paintJob, [[0.44, 0.88], [0.56, 0.98], [0.52, 1.09], [0.36, 1.07], [0.38, 0.92]], 0.2, 0.04);
    put(M.than, [[0.32, 0.28], [0.34, 0.4], [-0.08, 0.46], [-0.34, 0.33], [-0.3, 0.24]], 0.2, 0.03);
    put(paintJob, [[0.12, 0.42], [-0.02, 0.68], [-0.34, 0.74], [-0.86, 0.83], [-0.8, 0.66], [-0.36, 0.42]], 0.22, 0.035);
    put(M.than, [[-0.0, 0.7], [0.02, 0.77], [-0.3, 0.79], [-0.44, 0.84], [-0.76, 0.885], [-0.78, 0.82]], 0.25, 0.03);
    put(M.do, [[-0.86, 0.72], [-0.92, 0.76], [-0.89, 0.83], [-0.82, 0.82]], 0.13, 0.015);
    const local = (m, g, ...p) => add(m, g, at.clone().multiply(place(...p)));
    local(M.trang, new THREE.SphereGeometry(0.075, 14, 10).scale(1.25, 1, 0.6), 0, 1.0, 0.565);
    local(M.inox, new THREE.CylinderGeometry(0.013, 0.013, 0.62, 8), 0, 1.09, 0.4, 0, 0, PI / 2);
    for (const s of [-1, 1]) {
      local(M.than, new THREE.CylinderGeometry(0.021, 0.021, 0.12, 8), s * 0.31, 1.09, 0.4, 0, 0, PI / 2);
      local(M.sat, new THREE.CylinderGeometry(0.006, 0.006, 0.17, 6), s * 0.2, 1.17, 0.39, 0, 0, -s * 0.3);
      local(M.inox, new THREE.SphereGeometry(0.052, 12, 8).scale(1, 0.72, 0.25), s * 0.235, 1.25, 0.39);
      local(M.inox, new THREE.CylinderGeometry(0.017, 0.017, 0.62, 8), s * 0.075, 0.57, 0.53, -0.27);
    }
    local(M.inox, new THREE.CylinderGeometry(0.04, 0.034, 0.6, 12), 0.13, 0.32, -0.5, PI / 2 - 0.14);
    local(M.trang, new THREE.BoxGeometry(0.17, 0.13, 0.008), 0, 0.6, -0.9, 0.3);
    mini.flush();
    const c = Math.abs(Math.cos(turn)), s = Math.abs(Math.sin(turn));
    wall(x, 0, z, 0.5 * c + 1.6 * s, 1.1, 1.6 * c + 0.5 * s);
  }
  // Hàng hóa xếp kệ: hộp, chai, gói đủ màu
  const WRAPS = ["#d8453f", "#f0b93a", "#2f78c4", "#48a35b", "#e8e4d8", "#e0762f", "#8d5bb0", "#e58fb0", "#2b8f8a"].map((c) => dye("gloss", c));
  function goods(x, y, z0, z1, high = 0.2) {
    for (let z = z0; z < z1 - 0.05; ) {
      const m = WRAPS[Math.floor(paint() * WRAPS.length)], w = R(0.1, 0.06), h = R(high, high * 0.55), n = 1 + Math.floor(paint() * 3);
      for (let i = 0; i < n && z < z1 - 0.05; i++, z += w + 0.012)
        if (h > high * 0.8) {
          tube(m, x, y, z + w / 2, w * 0.36, w * 0.42, h * 0.75, { sides: 10 });
          tube(M.trang, x, y + h * 0.75, z + w / 2, w * 0.16, w * 0.2, h * 0.2, { sides: 8 });
        } else box(m, x, y, z + w / 2, 0.14, h, w);
    }
  }

  // ---------- Nhà ống hai bên hẻm ----------

  function windowAt(side, y, z, { w = 1, h = 1.3, kind = 0, leaf = M.sach, lintel = true } = {}) {
    const f = (d) => side * (HEDGE - d);
    box({ base: WINDOWS[kind % WINDOWS.length], color: "#ffffff", size: 0 }, f(0.012), y, z, 0.03, h, w);
    for (const s of [-1, 1]) {
      box(M.trang, f(0.04), y - 0.04, z + s * (w / 2 + 0.03), 0.09, h + 0.08, 0.06);
      if (leaf) box(leaf, f(0.09), y, z + s * (w / 2 + 0.33), 0.035, h, 0.5, { ry: s * side * -0.24 });
    }
    box(M.trang, f(0.04), y + h, z, 0.09, 0.06, w + 0.12);
    box(M.beTong, f(0.08), y - 0.1, z, 0.2, 0.07, w + 0.24);
    if (lintel) box(M.beTong, f(0.24), y + h + 0.16, z, 0.5, 0.07, w + 0.5);
  }
  function aircon(side, y, z) {
    const f = (d) => side * (HEDGE - d);
    box(M.trang, f(0.26), y, z, 0.3, 0.52, 0.76);
    tube(M.than, f(0.415), y + 0.255, z + 0.08, 0.2, 0.2, 0.012, { rz: PI / 2, sides: 22 });
    for (const r of [0.07, 0.13, 0.19]) add(M.trang, new THREE.TorusGeometry(r, 0.006, 5, 22), place(f(0.425), y + 0.26, z + 0.08, 0, PI / 2));
    for (const s of [-1, 1]) rod(M.sat, [f(0), y - 0.16, z + s * 0.28], [f(0.42), y - 0.01, z + s * 0.28], 0.014);
    rod(M.trang, [f(0.2), y + 0.12, z - 0.36], [f(0.06), y + 0.02, z - 0.46], 0.018); // ống gas chui vô tường
    rod(M.trang, [f(0.06), y + 0.02, z - 0.46], [f(-0.02), y - 0.02, z - 0.46], 0.022);
  }
  // Đồng hồ điện: mặt kính có vạch số, hai cọng dây chui xuống
  function meter(x, y, z, side, m = M.trang) {
    box(m, x, y, z, 0.13, 0.32, 0.23);
    const face = x - side * 0.068;
    tube(M.xam, face, y + 0.185, z, 0.088, 0.088, 0.014, { rz: PI / 2, sides: 20 });
    tube(M.giay, face - side * 0.006, y + 0.187, z, 0.072, 0.072, 0.01, { rz: PI / 2, sides: 20 });
    box(M.than, face - side * 0.012, y + 0.195, z, 0.004, 0.03, 0.085);
    box(M.do, face - side * 0.012, y + 0.165, z, 0.004, 0.007, 0.06);
    box(M.than, face, y + 0.03, z, 0.012, 0.045, 0.13);
  }
  function balcony(side, y, z0, z1, wallMat, pots) {
    const f = (d) => side * (HEDGE - d), mid = (z0 + z1) / 2, len = z1 - z0;
    box(wallMat, f(0.42), y - 0.14, mid, 0.84, 0.14, len);
    box(M.trangVoi, f(0.43), y - 0.19, mid, 0.9, 0.05, len + 0.06);
    const iron = side < 0 ? M.sat : M.trang;
    for (const [h, r] of [[0.92, 0.024], [0.8, 0.011], [0.08, 0.011]]) rod(iron, [f(0.8), y + h, z0 + 0.03], [f(0.8), y + h, z1 - 0.03], r);
    for (let z = z0 + 0.05; z <= z1; z += 0.145) rod(iron, [f(0.8), y, z], [f(0.8), y + 0.92, z], 0.0085, 5);
    for (const z of [z0 + 0.03, z1 - 0.03]) {
      for (const [h, r] of [[0.92, 0.02], [0.08, 0.011]]) rod(iron, [f(0), y + h, z], [f(0.8), y + h, z], r);
      for (let d = 0.14; d < 0.75; d += 0.145) rod(iron, [f(d), y, z], [f(d), y + 0.92, z], 0.0085, 5);
    }
    for (let i = 0; i < pots; i++) plant(f(0.5), z0 + 0.35 + ((len - 0.7) * i) / Math.max(1, pots - 1), 0.62 + paint() * 0.2, ["hoa", "la", "dai"][Math.floor(paint() * 3)], y);
  }
  function house(side, z0, z1, floors, wallMat, { from = 0, base = M.gachOp, leaf = M.sach, door = "cuon", deck = true, shift = 0, at, clear = [0, 0], wide = Math.min(3, (z1 - z0) * 0.56) } = {}) {
    const mid = (z0 + z1) / 2, len = z1 - z0, top = floors * 3.1;
    const f = (d) => side * (HEDGE - d);
    box(wallMat, side * (HEDGE + 3), from * 3.1, mid, 6, top - from * 3.1, len, { solid: from === 0 });
    box(M.trangVoi, f(0.1), top - 0.34, mid, 0.26, 0.12, len);
    box(M.trangVoi, f(0.16), top - 0.22, mid, 0.42, 0.14, len);
    box(wallMat, f(-0.06), top, mid, 0.16, 0.55, len);
    box(M.trangVoi, f(-0.06), top + 0.55, mid, 0.24, 0.07, len + 0.04);
    for (const z of [z0, z1]) box(M.trangVoi, f(0.03), from * 3.1, z + (z === z0 ? 0.09 : -0.09), 0.1, top - from * 3.1, 0.18);
    // clear: khoảng tường chừa trống ở hai đầu nhà cho cột điện, cửa sổ và ban công dồn vào giữa
    const a0 = z0 + clear[0], a1 = z1 - clear[1], room = a1 - a0;
    const n = Math.max(1, Math.floor(len / 2.5));
    for (let fl = Math.max(1, from); fl < floors; fl++) {
      const y = fl * 3.1;
      box(M.trangVoi, f(0.05), y - 0.1, mid, 0.14, 0.16, len);
      for (let i = 0; i < n; i++) {
        const z = a0 + ((i + 0.5) * room) / n;
        windowAt(side, y + (fl === 1 && deck ? 0.62 : 0.9), z, { kind: i + fl + shift, leaf: (i + fl + shift) % 3 === 2 ? null : leaf, h: 1.35, lintel: !(deck && fl === 1) || true });
        if ((i + fl + shift) % 2 === 0 && room / n > 2.4 && i < n - 1 && !(deck && fl === 1)) aircon(side, y + 1, a0 + ((i + 1) * room) / n); // giữa hai cửa sổ, không lấn qua nhà bên
      }
      if (deck && fl === 1) balcony(side, y, a0 + 0.3, a1 - 0.3, wallMat, n + 1);
    }
    if (from === 0) {
      box(base, f(0.03), 0, mid, 0.09, 0.95, len);
      box(M.trangVoi, f(0.035), 0.95, mid, 0.1, 0.05, len); // mỏng hơn cánh cửa, khỏi cắt ngang mặt cửa
      if (door === "cuon") {
        const z = at ?? mid - len * 0.12;
        box(side < 0 ? M.cuaCuon : M.cuaCuonXanh, f(0.05), 0, z, 0.12, 2.5, wide);
        box(M.sat, f(0.12), 2.42, z, 0.3, 0.32, wide + 0.12);
        for (const s of [-1, 1]) box(M.sat, f(0.1), 0, z + s * (wide / 2 + 0.03), 0.14, 2.5, 0.07);
        box(M.tonDo, f(0.68), 2.78, z, 1.35, 0.03, wide + 0.5, { rz: side * 0.2 });
        for (const s of [-1, 1]) rod(M.sat, [f(0), 2.2, z + s * (wide / 2 + 0.17)], [f(1.2), 2.68, z + s * (wide / 2 + 0.17)], 0.014);
      }
      if (door === "nho") {
        const z = z0 + len * 0.27;
        box(M.cuaNau, f(0.05), 0, z, 0.1, 2.15, 1.02);
        for (const s of [-1, 1]) box(M.trang, f(0.06), 0, z + s * 0.56, 0.14, 2.2, 0.09);
        box(M.trang, f(0.06), 2.16, z, 0.14, 0.09, 1.21);
        ball(M.dong, f(0.13), 1.02, z + 0.38, 0.03);
        box(M.beTong, f(0.24), 0, z, 0.5, 0.12, 1.3);
        windowAt(side, 1.12, z0 + len * 0.68, { kind: 1 + shift, w: 1.25, h: 1.15, leaf });
        rod(M.sat, [f(0), 2.6, z], [f(0.16), 2.6, z], 0.014);
        tube(M.sat, f(0.16), 2.54, z, 0.03, 0.05, 0.07);
        ball(M.den1, f(0.16), 2.5, z, 0.06);
      }
    }
    rod(M.trang, [f(0.13), 0, z0 + 0.08], [f(0.13), top - 0.36, z0 + 0.08], 0.04, 12); // ống nước đi sát góc nhà, né ban công và bảng
    if (from === 0) {
      meter(f(0.07), 1.62, z1 - 0.42, side);
    }
  }

  // ---------- Hẻm ----------

  function alley() {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(HEDGE * 2, 36.4), Scenery.BASE.ground);
    floor.geometry.setAttribute("color", new THREE.Float32BufferAttribute(new Array(12).fill(1), 3));
    const uv = floor.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), (uv.getY(i) * 36.4) / 4.8);
    floor.rotation.x = -PI / 2;
    floor.position.set(0, 0, 20);
    floor.receiveShadow = true;
    scene.add(floor);
    for (const s of [-1, 1]) box(M.beTongToi, s * (HEDGE - 0.12), 0, 20, 0.24, 0.05, 36);
    for (let z = 3; z < 38; z += 0.94) {
      box(M.beTong, HEDGE - 0.42, 0.003, z, 0.34, 0.014, 0.9);
      for (let i = 0; i < 4; i++) box(M.than, HEDGE - 0.42, 0.012, z - 0.27 + i * 0.18, 0.2, 0.008, 0.035);
    }

    house(-1, 3, 10, 3, M.vang, { base: M.gachDo, leaf: M.sach, at: 6.35, wide: 2.4 });
    house(-1, 10, 17, 2, M.xanh, { door: "none", leaf: M.sachVang });
    house(-1, 17, 23, 2, M.xanh, { from: 1, door: "none", leaf: M.sachVang, deck: false, shift: 1 });
    house(-1, 23, 30, 3, M.hong, { door: "nho", base: M.gachTrang, shift: 1 });
    house(-1, 30, 37, 2, M.lam, { base: M.gachDo, leaf: M.sachVang });
    house(1, 3, 8, 3, M.lam, { leaf: M.sachVang, clear: [0, 0.75] });
    house(1, 8, 15, 2, M.kem, { from: 1, deck: false, shift: 2 });
    house(1, 15, 21.5, 3, M.hong, { from: 1, leaf: M.sachVang, clear: [0, 0.75] });
    house(1, 21.5, 27, 2, M.vang, { door: "nho", base: M.gachDo, clear: [0.75, 0] });

    // Dãy phòng trọ 01, 02, 03 cạnh phòng của bạn
    [11.2, 13.4, 15.6].forEach((z, i) => {
      box(M.cua, -HEDGE + 0.05, 0, z, 0.1, 2.1, 0.95);
      for (const s of [-1, 1]) box(M.trang, -HEDGE + 0.06, 0, z + s * 0.52, 0.14, 2.16, 0.08);
      box(M.trang, -HEDGE + 0.06, 2.11, z, 0.14, 0.08, 1.12);
      ball(M.inox, -HEDGE + 0.13, 1.02, z + 0.36, 0.028);
      sign([["0" + (i + 1), 1]], -HEDGE + 0.13, 2.36, z, 0.36, 0.24, EAST, { bg: "#f4f0e4", fg: "#1f5a50", lit: false });
      box(M.tonXanh, -HEDGE + 0.5, 2.62, z, 1, 0.028, 1.5, { rz: -0.17 });
      for (const s of [-1, 1]) rod(M.sat, [-HEDGE, 2.24, z + s * 0.62], [-HEDGE + 0.88, 2.56, z + s * 0.62], 0.012);
      if (i < 2) windowAt(-1, 1.2, z + 1.1, { kind: i, w: 0.6, h: 0.9, leaf: null, lintel: false });
    });
    plant(-HEDGE + 0.32, 14.45, 0.9, "dai");
    plant(-HEDGE + 0.32, 10.35, 0.8, "hoa");
    box(M.goSang, -HEDGE + 0.24, 0, 16.55, 0.28, 0.44, 0.55);
    [0, 1, 2].forEach((k) => box([M.do, M.den, M.trang][k], -HEDGE + 0.24, 0.44, 16.4 + k * 0.14, 0.24, 0.08, 0.1));

    // Tường cuối hẻm bên phải: gạch, giàn hoa giấy, cây của nhà bên trong
    box(M.vang, HEDGE + 0.12, 0, 32, 0.24, 2.4, 10, { solid: true });
    box(M.gachDo, HEDGE - 0.02, 0, 32, 0.07, 0.8, 10);
    box(M.trangVoi, HEDGE + 0.12, 2.4, 32, 0.34, 0.09, 10);
    leaves(M.la, HEDGE + 0.15, 2.75, 28.95, 0.7, 0.6, 1.75, 170, 0.42);
    leaves(M.hoaGiay, HEDGE + 0.05, 2.75, 28.95, 0.75, 0.62, 1.8, 225, 0.27);
    leaves(M.la, HEDGE - 0.02, 2.2, 29.2, 0.22, 0.5, 0.6, 46, 0.3);
    leaves(M.hoaGiay, HEDGE - 0.1, 2.15, 29.2, 0.26, 0.55, 0.65, 42, 0.24);
    tree(5.6, 33.4, 4.6, 2.3);
    tree(5.2, 28.6, 3.6, 1.7);
    box(M.beTongToi, HEDGE + 3.5, -0.1, 32, 6.6, 0.1, 10);
    box(M.kem, 9.2, 0, 32, 3, 6.4, 10);
    sign([["KHOAN CẮT", 1], ["BÊ TÔNG", 1]], HEDGE - 0.062, 1.5, 33.58, 1.4, 0.68, WEST, { bg: "transparent", fg: "rgb(130 40 34 / 0.75)", lit: false });

    // Quán trà đá của Linh
    table(1.35, 29.2, 0.6, 0.47, M.go);
    stool(1.35, 28.5, M.do); // ghế của Linh. Mấy ghế trống đá văng được nên nằm ở gags.js
    box(M.goSang, 1.95, 0, 30.9, 0.62, 0.62, 0.95, { solid: true });
    box(M.go, 1.95, 0.62, 30.9, 0.68, 0.03, 1.02);
    tube(M.xanhNhua, 1.98, 0.65, 31.2, 0.17, 0.15, 0.3, { sides: 18 });
    for (let i = 0; i < 6; i++) tube(M.kinh, 1.78 + (i % 3) * 0.11, 0.65, 30.55 + Math.floor(i / 3) * 0.12, 0.04, 0.032, 0.12, { sides: 10 });
    [0, 1].forEach((i) => {
      tube(M.kinh, 1.8, 0.65, 30.85 + i * 0.17, 0.065, 0.065, 0.17, { sides: 12 });
      tube(i ? M.banhMi : M.cam, 1.8, 0.66, 30.85 + i * 0.17, 0.055, 0.055, 0.11, { sides: 10 });
      tube(M.do, 1.8, 0.82, 30.85 + i * 0.17, 0.068, 0.068, 0.03, { sides: 12 });
    });
    // Dù che nắng: cán ngay tâm, tám gọng, mép dù cao hơn đầu tường
    const [ux, uz] = [1.38, 31.78];
    rod(M.inox, [ux, 0, uz], [ux, 2.98, uz], 0.022, 12);
    tube(M.beTong, ux, 0, uz, 0.16, 0.2, 0.09, { sides: 18 });
    wall(ux, 0, uz, 0.3, 2.4, 0.3);
    ball(M.do, ux, 2.99, uz, 0.035);
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4, tip = [ux + Math.sin(a) * 1.18, 2.555, uz + Math.cos(a) * 1.18], cloth = dye("cloth", i % 2 ? "#f3ede0" : "#c93a40");
      add(cloth, new THREE.CylinderGeometry(0.02, 1.2, 0.4, 1, 1, true, a, PI / 4), place(ux, 2.76, uz));
      add(cloth, new THREE.CylinderGeometry(1.2, 1.2, 0.09, 1, 1, true, a, PI / 4), place(ux, 2.515, uz));
      rod(M.inox, [ux, 2.93, uz], tip, 0.007, 5);
      rod(M.inox, [ux, 2.45, uz], [ux + Math.sin(a) * 0.6, 2.735, uz + Math.cos(a) * 0.6], 0.006, 5);
    }
    sign([["TRÀ ĐÁ", 1]], 1.63, 0.32, 30.9, 0.7, 0.34, WEST, { bg: "#f7f1dc", fg: "#b8323a", lit: false });
    // Dây đèn vàng giăng ngang hẻm
    for (const z of [28.6, 32.75]) rod(M.sat, [HEDGE + 0.1, 2.4, z], [HEDGE + 0.1, 3.74, z], 0.018);
    for (const [z0, z1] of [[26.6, 28.6], [30.5, 28.6], [30.8, 32.75]]) { // một đầu buộc lan can, đầu kia buộc cọc trên tường
      let last = null;
      for (let i = 0; i <= 14; i++) {
        const t = i / 14, p = [-HEDGE + 0.8 + t * (HEDGE * 2 - 0.7), 4.02 - t * 0.3 - Math.sin(t * PI) * 0.45, z0 + (z1 - z0) * t];
        if (last) rod(M.than, last, p, 0.006, 4);
        if (i && i < 14) tube(M.than, p[0], p[1] - 0.045, p[2], 0.012, 0.014, 0.04, { sides: 8 }), ball(M.den1, p[0], p[1] - 0.07, p[2], 0.03, 1.2);
        last = p;
      }
    }

    // Trước nhà bác chủ trọ
    sign([["PHÒNG TRỌ", 1], ["CHO THUÊ", 1]], -HEDGE + 0.96, 2.93, 27.6, 1.8, 0.66, EAST, { bg: "#1f5f54", fg: "#f3e6b8" });
    table(-1.75, 26.7, 0.5, 0.45, M.go);
    tube(M.trang, -1.8, 0.485, 26.7, 0.07, 0.055, 0.1);
    rod(M.trang, [-1.73, 0.55, 26.7], [-1.66, 0.58, 26.7], 0.012);
    [0, 1].forEach((i) => tube(M.trang, -1.62 - i * 0.16, 0.485, 26.86, 0.028, 0.02, 0.045, { sides: 10 }));
    stool(-1.75, 25.8, M.go);
    plant(-1.98, 23.55, 1.15, "hoa");
    plant(-2.02, 28.7, 0.8, "dai");
    plant(-2, 29.35, 1.05, "la");

    motorbike(1.72, 15.85, "#c9343c");
    motorbike(1.62, 20.75, "#2f6ac0", 0.1);
    motorbike(-1.78, 31.5, "#3a3d42");
    motorbike(-1.76, 33.3, "#e9e6dc", -0.08);
    // Thùng xốp trồng rau
    [[2.02, 25], [2.02, 25.85], [2.02, 26.7]].forEach(([x, z], i) => {
      // Bốn thành xốp dày, đất thấp hơn miệng thùng, rau trồng thành hai hàng
      box(M.trang, x, 0, z, 0.48, 0.2, 0.7);
      wall(x, 0, z, 0.48, 0.4, 0.7);
      for (const s of [-1, 1]) box(M.trang, x + s * 0.215, 0.1, z, 0.05, 0.22, 0.7), box(M.trang, x, 0.1, z + s * 0.325, 0.4, 0.22, 0.05);
      box(M.nau, x, 0.2, z, 0.39, 0.055, 0.61);
      for (let k = 0; k < 8; k++) {
        const px = x + (k % 2 ? 0.09 : -0.09), pz = z - 0.22 + Math.floor(k / 2) * 0.145;
        for (let n = 0; n < 10; n++) {
          const a = n * 2.4 + k, up = 0.45 + (n / 10) * 1.6;
          if (i === 1) blade(dye("blade", "#5c9a45"), [px, 0.25, pz], [Math.cos(a), up * 1.6, Math.sin(a)], R(0.26, 0.17), 0.018, 0.1); // hành lá
          else blade(dye("blade", i ? "#8a4a5c" : ["#7dba4e", "#94cc5c", "#69a748"][n % 3]), [px, 0.25, pz], [Math.cos(a), up, Math.sin(a)], R(0.14, 0.1), 0.085, 0.3); // xà lách, tía tô
        }
      }
    });
    // Tiệm sửa xe
    sign([["SỬA XE", 1.2], ["BƠM VÁ", 1]], -HEDGE + OUT, 2.93, 6.35, 2.3, 0.72, EAST, { bg: "#2b5fa8", fg: "#ffffff" });
    arms(-1, 2.93, 6.35, 2.3);
    box(M.do, -1.95, 0, 8.15, 0.5, 0.46, 0.4, { solid: true });
    box(M.sat, -1.95, 0.46, 8.15, 0.44, 0.05, 0.34);
    for (let i = 0; i < 3; i++) add(M.than, new THREE.TorusGeometry(0.24, 0.055, 8, 22), place(-1.98, 0.06 + i * 0.11, 8.9, PI / 2));
    wall(-1.98, 0, 8.9, 0.5, 0.4, 0.5);
    add(M.than, new THREE.TorusGeometry(0.24, 0.055, 8, 22), place(-HEDGE + 0.16, 1.5, 9.2, 0, PI / 2));
    // Biển vẫy nhô hẳn ra ngoài lan can, tay sắt đi qua khe hở giữa hai ban công
    const FAR = 1.24;
    const flag = (text, side, y, z, bg, fg) => {
      for (const facing of [0, PI]) sign([...text].map((l) => [l, 1]), side * (HEDGE - FAR), y, z + (facing ? -0.075 : 0.075), 0.62, 1.5, facing, { bg, fg, frame: false });
      box(M.sat, side * (HEDGE - FAR), y - 0.78, z, 0.68, 1.56, 0.13);
      for (const dy of [-0.5, 0.5]) rod(M.sat, [side * HEDGE, y + dy, z], [side * (HEDGE - FAR + 0.33), y + dy, z], 0.02);
    };
    flag(["GIẶT", "ỦI"], 1, 4.9, 3.12, "#2f8f7c", "#ffffff");
    flag(["CẮT", "TÓC"], -1, 4.9, 30, "#c93a40", "#fff3cf");
    flag(["IN", "PHOTO"], 1, 4.9, 26.87, "#eab63a", "#5a1d18");

    // Dây phơi đồ
    const LINE = 20.6;
    rod(M.than, [-HEDGE, 4.2, LINE], [HEDGE - 0.8, 4.2, LINE], 0.006, 4);
    rod(M.trang, [HEDGE - 0.8, 3.95, LINE], [HEDGE - 0.8, 4.24, LINE], 0.013);
    [[-1.75, "#8fc4ea", "ao", "10"], [-1.02, "#c62a33", "ao", "7"], [-0.25, "#d98fa2", "khan"], [0.5, "#e2a63c", "ao"], [1.2, "#4d6a92", "quan"]].forEach(([x, color, kind, print]) => {
      const g = new THREE.Group();
      g.position.set(x, 4.2, LINE);
      scene.add(g);
      const outline = {
        ao: [[-0.14, 0], [-0.32, -0.1], [-0.27, -0.24], [-0.19, -0.19], [-0.2, -0.64], [0.2, -0.64], [0.19, -0.19], [0.27, -0.24], [0.32, -0.1], [0.14, 0], [0.06, -0.06], [-0.06, -0.06]],
        khan: [[-0.27, 0], [-0.27, -0.72], [0.27, -0.72], [0.27, 0]],
        quan: [[-0.17, 0], [-0.21, -0.8], [-0.04, -0.8], [0, -0.26], [0.04, -0.8], [0.21, -0.8], [0.17, 0]],
      }[kind];
      const mini = makeBatch(g);
      mini.add(dye("cloth", color), new THREE.ShapeGeometry(new THREE.Shape(outline.map(([a, b]) => new THREE.Vector2(a, b)))));
      for (const s of [-1, 1]) mini.box(M.do, s * 0.12, -0.03, 0, 0.018, 0.06, 0.03);
      mini.flush();
      for (const facing of print ? [0, PI] : []) sign(print.split(" ").map((l, i) => [l, 1 + i]), 0, -0.4, facing ? -0.006 : 0.006, 0.34, 0.36, facing, { bg: "transparent", fg: x < -1.5 ? "#1d3270" : "#ffffff", lit: false, parent: g });
      out.sway.push(g);
    });

    // Bồn nước, ăng ten trên mái
    [[-4, 9.85, 8], [4.6, 9.85, 18.4], [-4, 9.85, 26], [4.4, 6.7, 11]].forEach(([x, y, z]) => {
      tube(M.inox, x, y, z, 0.55, 0.55, 1.6, { rz: PI / 2, sides: 22 });
      for (const s of [-0.5, 0.5]) box(M.sat, x + s, y - 0.55, z, 0.07, 0.9, 1);
    });
    for (const [x, y, z] of [[-3, 6.8, 33], [3.2, 9.9, 5]]) {
      rod(M.sat, [x, y - 0.6, z], [x, y + 1.9, z], 0.018);
      for (let i = 0; i < 5; i++) rod(M.sat, [x - 0.4 + i * 0.05, y + 1.3 + i * 0.12, z], [x + 0.4 - i * 0.05, y + 1.3 + i * 0.12, z], 0.008, 5);
    }

    // Cột điện và mớ dây
    for (const z of POLES) {
      tube(M.beTong, HEDGE - 0.16, 0, z, 0.1, 0.15, 7.4, { sides: 22 });
      box(M.sat, HEDGE - 0.7, 6.35, z, 1.2, 0.08, 0.08);
      box(M.sat, HEDGE - 0.7, 5.75, z, 1.2, 0.07, 0.07);
      for (let i = 0; i < 5; i++) for (const y of [6.43, 5.82]) tube(M.nau, HEDGE - 1.2 + i * 0.2, y, z, 0.025, 0.035, 0.09, { sides: 10 });
      wall(HEDGE - 0.17, 0, z, 0.3, 7, 0.32);
      // Ba đồng hồ điện xếp dọc thân cột, cuộn dây thừa treo áp vào cột
      for (let i = 0; i < 3; i++) meter(HEDGE - 0.35, 3.35 + i * 0.38, z, 1, i === 1 ? M.xam : M.trang);
      for (const s of [-1, 1]) rod(M.than, [HEDGE - 0.28, 3.3, z + s * 0.08], [HEDGE - 0.28, 5.7, z + s * 0.05], 0.009, 5);
      for (let i = 0; i < 4; i++) add(M.than, new THREE.TorusGeometry(0.17 + i * 0.02, 0.012, 7, 30), place(HEDGE - 0.31 - i * 0.022, 4.86 - i * 0.02, z, 0, PI / 2 + (i - 1.5) * 0.06));
      rod(M.sat, [HEDGE - 0.2, 5.15, z], [LAMP.x + 0.2, 5.52, z], 0.026);
      box(M.sat, LAMP.x, 5.49, z, 0.5, 0.07, 0.2);
      box(M.den1, LAMP.x, 5.465, z, 0.36, 0.03, 0.14);
    }
    const wires = [];
    const hang = (a, b, sag) => {
      for (let i = 0; i < 14; i++)
        for (const t of [i / 14, (i + 1) / 14]) wires.push(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * sag, a[2] + (b[2] - a[2]) * t);
    };
    for (let i = 0; i < 15; i++) {
      const x = HEDGE - 1.2 + (i % 8) * 0.1, y = i < 8 ? 6.51 : 5.9; // chừa cục nóng và mái cửa sổ
      hang([x, y, POLES[0]], [x, y, POLES[1]], 0.3 + paint());
      hang([x, y, POLES[1]], [x, y, POLES[2]], 0.3 + paint() * 0.9);
      hang([x, y, POLES[2]], [x + 1, 6.6, 47], 0.5);
      hang([x, y, POLES[0]], [x - 2, 6.6, 0], 0.4);
    }
    for (const [z, h, s] of [[6, 5.4, -1], [13, 5.2, -1], [19, 5.4, -1], [25, 5.6, -1], [31, 5.3, -1], [12, 4.6, 1], [17, 5.5, 1], [28, 5, -1]]) hang([HEDGE - 0.4, 6.2, POLES[z < 16 ? 0 : z < 28 ? 1 : 2]], [s * HEDGE, h, z], 0.35);
    const lines = new THREE.BufferGeometry();
    lines.setAttribute("position", new THREE.Float32BufferAttribute(wires, 3));
    scene.add(new THREE.LineSegments(lines, new THREE.LineBasicMaterial({ color: "#1c1f22" })));

    // Thùng rác, két nước ngọt, mèo mướp ngủ trên tường
    box(M.xanhLa, 1.98, 0, 36.2, 0.5, 0.75, 0.55, { solid: true });
    box(M.xanhLa, 1.98, 0.76, 36.2, 0.55, 0.07, 0.6, { rz: 0.06 });
    ball(dye("matte", "#d38a3e"), HEDGE + 0.1, 2.6, 34.3, 0.13, 0.85, 0.95, 1.65);
    ball(dye("matte", "#d38a3e"), HEDGE + 0.02, 2.65, 34.08, 0.085);
    for (const s of [-1, 1]) add(dye("matte", "#b8722c"), new THREE.ConeGeometry(0.03, 0.06, 4), place(HEDGE + 0.02 + s * 0.045, 2.735, 34.08));
    rod(dye("matte", "#b8722c"), [HEDGE - 0.02, 2.52, 34.5], [HEDGE - 0.06, 2.24, 34.52], 0.022);
  }

  // Tạp hóa cô Ba: mở cửa, kệ hàng nhìn từ ngoài vào
  function grocery() {
    const z0 = 16.75, z1 = 20.05, mid = (z0 + z1) / 2;
    box(M.hong, HEDGE + 3, 0, 15.87, 6, 3.1, 1.75);
    box(M.hong, HEDGE + 3, 0, 20.78, 6, 3.1, 1.45);
    for (const [a, b] of [[15, z0], [z1, 21.5]]) box(M.gachOp, HEDGE - 0.03, 0, (a + b) / 2, 0.09, 0.95, b - a);
    wall(HEDGE + 3, 0, 18.25, 6, 3, 6.5);
    kit.shade = 0.86;
    box(M.gach, HEDGE + 1.2, -0.05, mid, 2.4, 0.07, z1 - z0);
    box(M.kemTrong, HEDGE + 2.4, 0, mid, 0.1, 3.1, z1 - z0);
    box(M.kemTrong, HEDGE + 1.2, 2.86, mid, 2.5, 0.1, z1 - z0);
    for (let i = 0; i < 5; i++) {
      box(M.trang, HEDGE + 2.18, 0.35 + i * 0.44, mid - 0.4, 0.34, 0.025, 2.4);
      goods(HEDGE + 2.12, 0.375 + i * 0.44, z0 + 0.05, z1 - 0.85, 0.34);
    }
    for (const [z, s] of [[z0 + 0.14, 1], [z1 - 0.14, -1]]) for (let i = 0; i < 4; i++) box(M.trang, HEDGE + 1.1, 0.5 + i * 0.5, z, 1.4, 0.025, 0.24), box(WRAPS[(i * 2 + (s > 0 ? 1 : 0)) % 9], HEDGE + 0.8, 0.525 + i * 0.5, z, 0.3, 0.26, 0.18), box(WRAPS[(i * 3 + 2) % 9], HEDGE + 1.25, 0.525 + i * 0.5, z, 0.42, 0.2, 0.18);
    // Tủ lạnh nước ngọt
    box(M.do, HEDGE + 1.95, 0, z1 - 0.5, 0.62, 2, 0.66);
    box(M.den1, HEDGE + 1.63, 0.25, z1 - 0.5, 0.02, 1.4, 0.54);
    for (let i = 0; i < 4; i++) goods(HEDGE + 1.59, 0.27 + i * 0.36, z1 - 0.76, z1 - 0.24, 0.26);
    // Tủ kính phía trước, hũ kẹo, dây gói bim bim treo
    box(M.goSang, HEDGE + 0.32, 0, mid - 0.2, 0.55, 0.72, 2.2);
    box(M.kinh, HEDGE + 0.32, 0.72, mid - 0.2, 0.52, 0.3, 2.16);
    goods(HEDGE + 0.32, 0.73, z0 + 0.4, z1 - 0.8, 0.2);
    for (let i = 0; i < 6; i++) {
      tube(M.kinh, HEDGE + 0.32, 1.03, z0 + 0.55 + i * 0.34, 0.09, 0.09, 0.2, { sides: 14 });
      tube(WRAPS[(i * 5) % 9], HEDGE + 0.32, 1.04, z0 + 0.55 + i * 0.34, 0.075, 0.075, 0.13, { sides: 12 });
      tube(M.do, HEDGE + 0.32, 1.23, z0 + 0.55 + i * 0.34, 0.093, 0.093, 0.03, { sides: 14 });
    }
    for (let i = 0; i < 9; i++) rod(M.xam, [HEDGE + 0.06, 1.75, z0 + 0.25 + i * 0.35], [HEDGE + 0.06, 2.9, z0 + 0.25 + i * 0.35], 0.004, 4);
    for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) box(WRAPS[(i + k * 2) % 9], HEDGE + 0.06, 2.32 - k * 0.19, z0 + 0.25 + i * 0.35, 0.05, 0.17, 0.15, { rx: (paint() - 0.5) * 0.3 });
    box(M.den1, HEDGE + 1.1, 2.8, mid, 0.09, 0.05, 1.3);
    kit.shade = 1;
    box(M.tonXanh, HEDGE - 0.62, 2.72, mid, 1.35, 0.03, z1 - z0 + 0.5, { rz: 0.2 });
    sign([["TẠP HÓA CÔ BA", 1.5], ["gạo, mì, nước đá, thẻ cào", 0.8, "#7a1f1f"]], HEDGE - OUT, 2.95, mid, 3.4, 0.74, WEST, { bg: "#eab63a", fg: "#8a1f22" });
    arms(1, 2.95, mid, 3.4);
    for (const [z, m] of [[16.85, M.do], [16.85, M.vangTuoi]]) box(m, HEDGE - 0.24, m === M.do ? 0 : 0.3, z, 0.36, 0.28, 0.42);
    // Bao gạo
    ball(M.giay, HEDGE - 0.22, 0.2, 19.62, 0.2, 1.05, 0.8, 0.95);
    tube(M.giay, HEDGE - 0.22, 0.38, 19.62, 0.085, 0.05, 0.1, { sides: 16 });
    tube(M.do, HEDGE - 0.22, 0.375, 19.62, 0.057, 0.06, 0.022, { sides: 16 });
    sign([["GẠO", 1]], HEDGE - 0.392, 0.21, 19.62, 0.17, 0.1, WEST, { bg: "#f7f1dc", fg: "#2f6b52", lit: false });
    out.odds.quatang = { label: "Xem tấm áp phích", at: [2.32, 1.2, 14.99 + 0.82], size: [0.3, 0.9, 0.8] };
  }

  // ---------- Hai đầu hẻm ----------

  function gates() {
    for (const x of [-2.2, 2.2]) {
      box(M.gachDo, x, 0, 37.6, 0.56, 1, 0.56, { solid: true });
      box(M.kem, x, 1, 37.6, 0.48, 3.4, 0.48);
      box(M.trangVoi, x, 4.4, 37.6, 0.66, 0.12, 0.66);
      ball(M.den1, x, 4.68, 37.6, 0.16);
    }
    for (const facing of [PI, 0]) sign([["KHU PHỐ VĂN HÓA", 1], ["HẺM 417", 2]], 0, 4.05, 37.6 + (facing ? -0.17 : 0.17), 4.3, 1.1, facing);
    box(M.duong, 0, -0.12, 44, 60, 0.1, 12);
    for (const z of [38.1, 50.6]) box(M.beTong, 0, -0.1, z, 60, 0.2, 1.1);
    for (let x = -28; x < 29; x += 3) box(M.trang, x, -0.018, 44, 1.4, 0.004, 0.14);
    // Rào sửa đường: ranh giới của thế giới
    for (const x of [-1.35, 0, 1.35]) {
      box(M.trang, x, 0.62, 39, 1.25, 0.24, 0.05);
      for (const dx of [-0.4, 0, 0.4]) box(M.do, x + dx, 0.62, 38.97, 0.2, 0.24, 0.02, { rz: 0 });
      for (const dx of [-0.5, 0.5]) rod(M.sat, [x + dx, 0, 39.15], [x + dx, 0.85, 39], 0.02);
      ball(M.den1, x + 0.55, 0.95, 39, 0.055);
    }
    for (const x of [-2.4, 2.5]) tube(M.cam, x, 0, 39.3, 0.03, 0.17, 0.55), tube(M.trang, x, 0.22, 39.3, 0.09, 0.115, 0.1), box(M.cam, x, 0, 39.3, 0.42, 0.03, 0.42);
    wall(0, 0, 39, 18, 1.2, 0.4);
    sign([["ĐƯỜNG ĐANG SỬA", 1]], 0, 1.16, 38.94, 1.9, 0.32, PI, { bg: "#eab63a", fg: "#25272a", lit: false });
    const shops = [[-21, M.vang, 8, "NHÀ SÁCH", "#2b5fa8"], [-15, M.kem, 9.5, "HỦ TIẾU", "#c93a40"], [-9, M.lam, 7, "NHÀ THUỐC", "#2f8f55"], [-3, M.hong, 11, "CƠM TẤM ĐÊM", "#b8323a"], [3, M.kem, 8, "TRÀ SỮA", "#8d5bb0"], [9, M.vang, 10, "ĐIỆN NƯỚC", "#2b5fa8"], [15, M.xanh, 7, "BÚN BÒ", "#c9702c"], [21, M.lam, 9, "GỘI ĐẦU", "#c8578a"]];
    shops.forEach(([x, m, h, name, bg], i) => {
      box(m, x, 0, 54, 5.8, h, 5);
      box(M.trangVoi, x, h, 54, 6, 0.16, 5.2);
      box(M.cuaCuon, x, 0, 51.45, 4.4, 2.5, 0.12);
      sign([[name, 1]], x, 3.05, 51.32, 4.6, 0.8, PI, { bg, fg: "#fff3cf" });
      for (let y = 4.1; y < h - 1; y += 2.5) for (const dx of [-1.4, 1.4]) box({ base: WINDOWS[(i + (y | 0)) % 4], color: "#ffffff", size: 0 }, x + dx, y, 51.47, 1.2, 1.35, 0.06), box(M.trang, x + dx, y - 0.08, 51.42, 1.4, 0.07, 0.2);
    });
    tree(-7, 50, 3.8, 1.7);
    tree(8, 50, 3.4, 1.5, true);
    box(M.vang, -6.4, 0, 37.9, 8, 5, 1.6, { solid: true });
    box(M.lam, 6.4, 0, 37.9, 8, 6, 1.6, { solid: true });
    // Nhà cao tầng phía xa
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * PI * 2 + 0.1, r = 52 + (i % 4) * 5, h = 12 + ((i * 7) % 11) * 2.4, w = 6 + (i % 3) * 2;
      const x = Math.sin(a) * r, z = 20 + Math.cos(a) * r;
      box(dye("matte", ["#8fa1b0", "#a9a3a6", "#b9ab98", "#8c9aa2"][i % 4]), x, 0, z, w, h, w, { ry: a });
      for (let y = 5; y < h - 2; y += 2.6) for (const d of [-0.28, 0, 0.28]) if (paint() < 0.72) {
        const s = r - w / 2 - 0.06;
        add({ base: WINDOWS[(i + (y | 0)) % 4], color: "#ffffff", size: 0 }, new THREE.PlaneGeometry(w * 0.19, 1.3), place(Math.sin(a) * s + Math.cos(a) * d * w, y, 20 + Math.cos(a) * s - Math.sin(a) * d * w, 0, a + PI));
      }
    }

    // Cổng trường, hai bên có tường nối vào nhà cho kín
    for (const s of [-1, 1]) box(M.vang, s * (HEDGE + 0.1), 0, 2.64, 0.2, 2.3, 0.74, { solid: true }), box(M.trangVoi, s * (HEDGE + 0.1), 2.3, 2.64, 0.28, 0.08, 0.74);
    for (const x of [-2.1, 2.1]) {
      box(M.vang, x, 0, 2, 0.6, 3.2, 0.6, { solid: true });
      box(M.gachDo, x, 0, 2, 0.66, 0.9, 0.66);
      box(M.trangVoi, x, 3.2, 2, 0.74, 0.12, 0.74);
    }
    sign([["TRƯỜNG ĐẠI HỌC", 1], ["VEN SÔNG", 1.6]], 0, 3.95, 2.08, 4.5, 1.05, 0, { bg: "#1f4f96", fg: "#ffffff" });
    for (let x = -1.72; x <= 1.73; x += 0.155) rod(M.lam, [x, 0.08, 2], [x, 2.35 + Math.cos(x * 1.4) * 0.22, 2], 0.014, 6);
    for (const y of [0.25, 1.2, 2.2]) box(M.xanhNhua, 0, y, 2, 3.55, 0.05, 0.04);
    for (const x of [-0.9, 0.9]) add(M.dong, new THREE.TorusGeometry(0.2, 0.02, 6, 22), place(x, 1.72, 2.02));
    wall(0, 0, 2, 4, 2.4, 0.2);
    box(M.gach, 0, -0.1, -6, 26, 0.1, 16);
    box(M.vang, 0, 0, -11, 24, 9, 5);
    box(M.trangVoi, 0, 9, -11, 24.6, 0.3, 5.6);
    box(M.gachDo, 0, 0, -8.44, 24.1, 0.9, 0.12);
    for (let f = 0; f < 3; f++) {
      box(M.trangVoi, 0, f * 3 + 2.85, -8.35, 24, 0.14, 0.5);
      for (let i = 0; i < 9; i++) windowSchool(-9.6 + i * 2.4, f * 3 + 0.95, i + f);
    }
    function windowSchool(x, y, k) {
      box({ base: WINDOWS[k % 4], color: "#ffffff", size: 0 }, x, y, -8.46, 1.25, 1.5, 0.08);
      for (const s of [-1, 1]) box(M.sach, x + s * 0.88, y, -8.38, 0.46, 1.5, 0.04);
    }
    tree(-4.2, -3, 3.4, 1.9, true);
    tree(4.6, -2.4, 3.1, 1.7);
    tree(-8, -5, 3.6, 2, true);
    [[-2.2, -2.6], [2.4, -4]].forEach(([x, z]) => (box(M.beTong, x, 0.4, z, 1.5, 0.08, 0.42), box(M.beTong, x - 0.55, 0, z, 0.16, 0.4, 0.36), box(M.beTong, x + 0.55, 0, z, 0.16, 0.4, 0.36)));

    // Bảng thông báo của trường, có mái che
    box(dye("cloth", "#2f6b52"), -HEDGE + 0.15, 0.85, 4.05, 0.07, 1.25, 1.75);
    for (const s of [-1, 1]) box(M.goToi, -HEDGE + 0.17, 0.8, 4.05 + s * 0.89, 0.1, 1.36, 0.07);
    for (const y of [0.8, 2.08]) box(M.goToi, -HEDGE + 0.17, y, 4.05, 0.1, 0.07, 1.84);
    box(M.tonDo, -HEDGE + 0.3, 2.22, 4.08, 0.6, 0.03, 1.86, { rz: -0.24 });
    const note = (title, z, y, bg, tilt) =>
      sign([[title, 1.3], ["――――――", 0.6, "#8a938f"], ["――――", 0.6, "#8a938f"], ["―――――", 0.6, "#8a938f"]], -HEDGE + 0.195, y, z, 0.42, 0.44, EAST, { bg, fg: "#24413a", lit: false, tilt, weight: 800 });
    note("LỊCH HỌC", 3.5, 1.72, "#ffffff", 0.03);
    note("HỌC PHÍ", 4.02, 1.7, "#fdeeb0", -0.02);
    note("NỘI QUY", 4.55, 1.73, "#ffffff", 0.02);
    note("LỊCH THI", 3.55, 1.15, "#dcebf7", -0.03);
  }

  // ---------- Quán cà phê Vy ----------

  function cafe() {
    const x0 = HEDGE, x1 = 8.4, mid = (x0 + x1) / 2;
    kit.shade = 0.96;
    box(M.gachBong, mid, -0.08, 11.5, x1 - x0, 0.1, 7);
    box(M.kemTrong, x1, 0, 11.5, 0.2, 3.1, 7, { solid: true });
    box(M.kemTrong, mid, 0, 8, x1 - x0, 3.1, 0.2, { solid: true });
    box(M.kemTrong, mid, 0, 15, x1 - x0, 3.1, 0.2, { solid: true });
    for (const z of [8.12, 14.88]) box(M.gachOp, mid, 0, z, x1 - x0, 1.15, 0.05), box(M.go, mid, 1.15, z, x1 - x0, 0.05, 0.09);
    box(M.gachOp, x1 - 0.12, 0, 11.5, 0.05, 1.15, 6.8);
    box(M.kemTrong, mid, 2.98, 11.5, x1 - x0, 0.1, 7);
    for (const z of [9.6, 11.5, 13.4]) box(M.goToi, mid, 2.84, z, x1 - x0, 0.14, 0.12);
    kit.shade = 1;
    box(M.goToi, HEDGE, 2.7, 11.5, 0.22, 0.32, 7);
    for (const z of [8.12, 14.88]) box(M.goToi, HEDGE, 0, z, 0.2, 2.75, 0.2);
    sign([["CÀ PHÊ VY", 2], ["Phin, sữa đá, bạc xỉu", 1, "#f3c27a"]], HEDGE - OUT - 0.05, 2.97, 11.5, 4.4, 0.8, WEST, { bg: "#33241c", fg: "#ffe3a3" });
    arms(1, 2.97, 11.5, 4.4);
    // Mái hiên vải sọc
    for (let i = 0; i < 14; i++) box(i % 2 ? dye("cloth", "#f3ede0") : dye("cloth", "#2c7a6c"), HEDGE - 0.66, 2.74, 8.28 + i * 0.4955, 1.45, 0.018, 0.4955, { rz: 0.24 }), box(i % 2 ? dye("cloth", "#f3ede0") : dye("cloth", "#2c7a6c"), HEDGE - 1.36, 2.4, 8.28 + i * 0.4955, 0.014, 0.17, 0.4955);

    // Quầy ốp gỗ đứng
    box(M.goToi, 5.62, 0, 11.4, 0.62, 1, 4.36, { solid: true });
    for (let i = 0; i < 21; i++) box(M.goToi, 5.3, 0.06, 9.33 + i * 0.207, 0.035, 0.92, 0.16);
    box(M.goSang, 5.6, 1, 11.4, 0.8, 0.05, 4.5);
    // Kệ sau quầy
    box(M.goToi, 8.1, 0, 11.4, 0.42, 0.92, 4.6, { solid: true });
    box(M.goSang, 8.08, 0.92, 11.4, 0.5, 0.04, 4.66);
    for (const y of [1.5, 2.05]) box(M.goSang, 8.16, y, 11.4, 0.28, 0.035, 4.1);
    for (let i = 0; i < 26; i++) {
      const y = i % 2 ? 1.535 : 2.085, z = 9.5 + i * 0.147;
      if (i % 5 === 0) plant(8.14, z, 0.3, "la", y);
      else if (i % 3) tube(M.kinh, 8.14, y, z, 0.055, 0.045, 0.14, { sides: 12 });
      else tube(M.kinh, 8.14, y, z, 0.065, 0.065, 0.19, { sides: 14 }), tube(i % 2 ? M.nau : M.vangTuoi, 8.14, y + 0.005, z, 0.057, 0.057, 0.13, { sides: 12 }), tube(M.goSang, 8.14, y + 0.19, z, 0.06, 0.06, 0.03, { sides: 12 });
    }
    // Bình nấu, hàng phin, hộp bánh trên kệ dưới
    tube(M.inox, 8.08, 0.96, 10, 0.17, 0.17, 0.42, { sides: 24 });
    ball(M.den, 8.08, 1.42, 10, 0.03);
    for (let i = 0; i < 4; i++) tube(M.inox, 8.02, 0.96, 10.7 + i * 0.22, 0.055, 0.05, 0.07), tube(M.inox, 8.02, 1.03, 10.7 + i * 0.22, 0.062, 0.062, 0.012);
    box(M.kinh, 8.06, 0.96, 12.4, 0.36, 0.3, 0.8);
    for (let i = 0; i < 5; i++) ball(M.banhMi, 8.04, 1.02, 12.12 + i * 0.14, 0.055, 0.8, 1.7);
    // Radio cũ
    box(M.do, 8.08, 0.96, 13.3, 0.16, 0.2, 0.36);
    tube(M.than, 7.99, 0.99, 13.4, 0.06, 0.06, 0.02, { rz: PI / 2 });
    rod(M.inox, [8.08, 1.16, 13.2], [8.1, 1.45, 13.05], 0.004, 5);

    sign([["BẢNG GIÁ", 1.2, "#f3c27a"], ["Đen đá       20K", 1], ["Sữa đá       25K", 1], ["Bạc xỉu       28K", 1], ["Đen nóng   20K", 1]], 7.0, 2.1, 8.115, 1.5, 1.2, 0, { bg: "#22403a", fg: "#f3ead0", lit: false, frame: false, weight: 700 });
    // Tranh treo tường
    const frame = (x, y, z, facing, a, b) => {
      sign([], x, y, z, 0.5, 0.62, facing, { bg: a, fg: b, lit: false, art: (c, w, h) => {
        c.fillStyle = b;
        c.beginPath();
        c.arc(w * 0.68, h * 0.28, w * 0.13, 0, 7);
        c.fill();
        c.beginPath();
        c.moveTo(0, h * 0.78);
        c.quadraticCurveTo(w * 0.3, h * 0.42, w * 0.6, h * 0.7);
        c.quadraticCurveTo(w * 0.8, h * 0.55, w, h * 0.72);
        c.lineTo(w, h);
        c.lineTo(0, h);
        c.fill();
      } });
      box(M.goToi, x, y - 0.35, z + (facing ? 0.02 : -0.02), 0.58, 0.7, 0.03);
    };
    frame(3.5, 1.95, 14.84, PI, "#e9b872", "#a04a3c");
    frame(4.4, 1.95, 14.84, PI, "#9cc4bd", "#24695d");
    frame(5.0, 1.95, 8.16, 0, "#e7d3ae", "#5b7f4f");
    // Bàn khách
    for (const [x, z] of [[3.5, 9.4], [3.6, 13.6]]) {
      table(x, z, 0.7, 0.6, M.goSang);
      tube(M.kinh, x + 0.12, 0.635, z, 0.04, 0.032, 0.12);
      tube(M.nau, x + 0.12, 0.64, z, 0.034, 0.03, 0.07);
      tube(M.trang, x - 0.14, 0.635, z + 0.08, 0.05, 0.05, 0.1), rod(M.goSang, [x - 0.14, 0.7, z + 0.08], [x - 0.17, 0.86, z + 0.06], 0.006, 5);
    }
    // Cửa kính lùa, đang mở: hai cánh dạt về hai bên
    for (const [z, s] of [[8.98, 1], [14.02, -1]]) {
      for (const [y, t] of [[0, 0.12], [2.62, 0.08]]) box(M.than, HEDGE, y, z, 0.06, t, 1.5);
      for (const e of [-0.72, 0.72]) box(M.than, HEDGE, 0, z + e, 0.06, 2.7, 0.06);
      box(M.canhKinh, HEDGE, 0.12, z, 0.012, 2.5, 1.38);
      rod(M.inox, [HEDGE - 0.06, 0.95, z + s * 0.6], [HEDGE - 0.06, 1.45, z + s * 0.6], 0.014);
      wall(HEDGE, 0, z, 0.08, 2.7, 1.5);
    }
    for (const z of [8.98, 14.02]) sign([["CÀ PHÊ VY", 1.3], ["có máy lạnh, có wifi", 0.7]], HEDGE - 0.012, 1.62, z, 0.9, 0.3, WEST, { bg: "#24695d", fg: "#fff6dc", lit: false });
    plant(2.85, 14.45, 1.25, "la");
    plant(2.8, 8.5, 1.1, "dai");
    // Bàn thờ nhỏ dưới đất ở góc quán
    box(M.do, 8.05, 0, 14.55, 0.42, 0.52, 0.5);
    box(M.dong, 7.83, 0.06, 14.55, 0.012, 0.4, 0.38);
    for (const s of [-1, 1]) ball(dye(new THREE.MeshBasicMaterial({ color: "#ff5a3c" })), 7.8, 0.34, 14.55 + s * 0.17, 0.025);
    tube(M.dong, 7.75, 0, 14.55, 0.05, 0.04, 0.07);
    // Đèn thả
    for (const [x, z] of [[4.3, 10], [4.3, 13], [6.7, 11.5]]) {
      rod(M.than, [x, 2.35, z], [x, 2.98, z], 0.008, 5);
      add(dye("cloth", "#24695d"), new THREE.CylinderGeometry(0.05, 0.21, 0.17, 22, 1, true), place(x, 2.33, z));
      ball(M.den1, x, 2.24, z, 0.055);
    }
    // Quạt trần
    const fan = new THREE.Group();
    fan.position.set(4.9, 2.62, 11.5);
    scene.add(fan);
    const mini = makeBatch(fan);
    mini.tube(M.dong, 0, -0.06, 0, 0.09, 0.07, 0.12);
    for (let i = 0; i < 4; i++) mini.box(M.go, Math.cos((i * PI) / 2) * 0.42, -0.02, Math.sin((i * PI) / 2) * 0.42, i % 2 ? 0.13 : 0.66, 0.012, i % 2 ? 0.66 : 0.13);
    mini.flush();
    rod(M.dong, [4.9, 2.65, 11.5], [4.9, 2.98, 11.5], 0.02);
    out.spin.push([fan, "y", 5]);

    // Mã trả tiền trên quầy, và tấm mã giả dán đè
    box(M.kinh, 5.35, 1.05, 12.95, 0.012, 0.32, 0.24, { rz: -0.2 });
    box(M.trang, 5.38, 1.05, 12.95, 0.12, 0.014, 0.26);
    sign([["", 3.4], ["CÀ PHÊ VY", 1]], 5.336, 1.215, 12.95, 0.22, 0.3, WEST, { bg: "#f7f3e6", fg: "#24695d", lit: false, art: qrArt(0.5, 0.4, 0.6) }).rotation.x = -0.2;
    const fake = new THREE.Group();
    scene.add(fake);
    sign([["", 3.2], ["N.V.TÈO", 1]], 5.322, 1.222, 12.955, 0.19, 0.25, WEST, { bg: "#ffffff", fg: "#25272a", lit: false, parent: fake, tilt: 0.1, art: qrArt(0.5, 0.4, 0.62) }).rotation.x = -0.2;
    out.odds.qr = { label: "Xem mã trả tiền", at: [5.32, 1.03, 12.95], size: [0.22, 0.4, 0.4], group: fake };
  }

  // ---------- Phòng 04 của bạn và Khang ----------

  function room() {
    const [x0, x1, z0, z1] = [-7.2, -HEDGE, 17, 23];
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    kit.shade = 0.93;
    box(M.gach, mx, -0.08, mz, w, 0.1, d);
    box(M.kemTrong, mx, 2.9, mz, w, 0.12, d);
    const side = (x, z, a, b) => {
      box(M.kemTrong, x, 0, z, a, 3, b, { solid: true });
      box(M.ve, x, 0, z, a + 0.04, 1.15, b + 0.04);
      box(M.trangVoi, x, 1.15, z, a + 0.05, 0.035, b + 0.05);
      box(M.goToi, x, 0, z, a + 0.07, 0.1, b + 0.07);
    };
    side(x0 - 0.06, mz, 0.12, d);
    side(mx, z0 + 0.03, w, 0.1);
    side(mx, z1 - 0.03, w, 0.1);
    // Tường mặt hẻm: chừa cửa sổ (18 tới 19,6) và cửa ra vào (21,3 tới 22,3)
    const front = (za, zb, y, h) => box(y > 0.5 ? M.kemTrong : M.ve, x1 + 0.01, y, (za + zb) / 2, 0.16, h, zb - za, { solid: true });
    [[17, 18], [19.6, 21.3], [22.3, 23]].forEach(([a, b]) => (front(a, b, 0, 1.15), front(a, b, 1.15, 1.95)));
    front(18, 19.6, 0, 1);
    front(18, 19.6, 2.1, 1);
    front(21.3, 22.3, 2.15, 0.95);
    for (let z = 18.15; z < 19.6; z += 0.18) rod(M.trang, [x1, 1, z], [x1, 2.1, z], 0.011, 6);
    for (const y of [1.36, 1.74]) rod(M.trang, [x1, y, 18], [x1, y, 19.6], 0.009, 6);
    box(M.goSang, x1, 0.96, 18.8, 0.3, 0.05, 1.76);
    for (const z of [18, 19.6]) box(M.go, x1, 1, z, 0.2, 1.14, 0.06);
    box(M.go, x1, 2.1, 18.8, 0.2, 0.06, 1.66);
    for (const z of [21.3, 22.3]) box(M.trang, x1, 0, z, 0.2, 2.18, 0.07);
    box(M.trang, x1, 2.14, 21.8, 0.2, 0.07, 1.07);
    // Rèm vén hai bên
    rod(M.go, [x1 - 0.14, 2.25, 17.85], [x1 - 0.14, 2.25, 19.75], 0.014);
    for (const [a, s] of [[17.95, 1], [19.65, -1]]) for (let i = 0; i < 5; i++) box(dye("cloth", i % 2 ? "#d9874e" : "#e8a266"), x1 - 0.14 + (i % 2) * 0.025, 1.0, a + s * i * 0.055, 0.02, 1.25, 0.06);
    sign([["04", 1]], x1 + 0.11, 2.36, 21.8, 0.36, 0.24, EAST, { bg: "#f4f0e4", fg: "#1f5a50", lit: false });
    box(M.tonXanh, x1 + 0.45, 2.64, 21.8, 0.95, 0.028, 1.5, { rz: -0.17 });

    // Giường tầng
    const bx = x0 + 0.65;
    for (const y of [0.35, 1.55]) {
      const low = y < 1;
      box(M.go, bx, y, 18.2, 1.05, 0.09, 2.1);
      for (const s of [-1, 1]) box(M.go, bx + s * 0.5, y - 0.02, 18.2, 0.05, 0.16, 2.1);
      box(low ? M.vai : M.vaiXanh, bx, y + 0.09, 18.2, 0.94, 0.15, 1.98);
      ball(M.vaiTrang, bx, y + 0.29, 17.5, 0.3, 0.26, 1.1, 0.62);
      ball(low ? dye("matte", "#c96a80") : dye("matte", "#4f7bab"), bx + 0.02, y + 0.25, 18.72, 0.4, 0.24, 1.2, 1.3);
      ball(low ? dye("matte", "#d87f93") : dye("matte", "#5f8bbb"), bx - 0.1, y + 0.28, 18.5, 0.26, 0.26, 1.2, 0.8);
    }
    for (const [a, z] of [[-0.5, 17.15], [0.5, 17.15], [-0.5, 19.25], [0.5, 19.25]]) box(M.goToi, bx + a, 0, z, 0.07, 2.15, 0.07);
    for (const y of [1.88, 2.06]) box(M.goToi, bx + 0.5, y, 17.98, 0.05, 0.05, 1.7); // lan can tầng trên
    // Thang: hai thanh dọc, thanh ngoài mượn luôn chân giường, năm bậc nằm giữa
    box(M.goToi, bx + 0.52, 0, 18.82, 0.06, 2.15, 0.06);
    for (let i = 0; i < 5; i++) box(M.go, bx + 0.53, 0.28 + i * 0.29, 19.03, 0.07, 0.045, 0.4);
    wall(bx, 0, 18.15, 1.12, 1.9, 2.3);
    // Ba lô dưới chân giường
    ball(dye("matte", "#3f6b57"), bx + 0.38, 0.24, 19.62, 0.2, 1.2, 0.95, 0.75);
    ball(dye("matte", "#355c4a"), bx + 0.42, 0.18, 19.76, 0.12, 1, 1, 0.6);

    // Bàn học
    box(M.goSang, -4.6, 0.7, 17.5, 1.5, 0.045, 0.7);
    for (const a of [-0.7, 0.7]) box(M.goToi, -4.6 + a, 0, 17.5, 0.05, 0.7, 0.62);
    box(M.go, -4.05, 0.46, 17.5, 0.42, 0.22, 0.6);
    ball(M.dong, -4.05, 0.57, 17.82, 0.02);
    wall(-4.6, 0, 17.48, 1.5, 0.75, 0.75);
    box(M.than, -4.78, 0.745, 17.56, 0.42, 0.018, 0.28);
    box(M.than, -4.78, 0.76, 17.4, 0.42, 0.27, 0.014, { rx: -0.2 });
    sign([["bài tập", 1, "#d5e6da"], ["nhóm 3", 1.4]], -4.78, 0.9, 17.425, 0.38, 0.225, 0, { bg: "#24504a", fg: "#ffffff", frame: false, weight: 700 }).rotation.x = -0.2;
    [M.do, M.xanhNhua, M.vangTuoi, M.trang].forEach((m, i) => box(m, -5.18, 0.745 + i * 0.038, 17.4, 0.26, 0.036, 0.19, { ry: i * 0.17 - 0.2 }));
    // Đèn bàn
    tube(M.xanhNhua, -3.98, 0.745, 17.72, 0.07, 0.08, 0.025);
    rod(M.xanhNhua, [-3.98, 0.76, 17.72], [-3.9, 1.05, 17.5], 0.011);
    rod(M.xanhNhua, [-3.9, 1.05, 17.5], [-4.08, 1.2, 17.55], 0.011);
    add(M.xanhNhua, new THREE.CylinderGeometry(0.03, 0.085, 0.11, 18, 1, true), place(-4.12, 1.17, 17.57, 0, 0, -0.7));
    ball(M.den1, -4.14, 1.14, 17.575, 0.032);
    // Hũ muối mè của mẹ
    tube(M.kinh, -4.12, 0.745, 17.3, 0.06, 0.06, 0.15, { sides: 18 });
    tube(M.banhMi, -4.12, 0.75, 17.3, 0.052, 0.052, 0.1, { sides: 16 });
    tube(M.do, -4.12, 0.895, 17.3, 0.064, 0.064, 0.03, { sides: 18 });
    stool(-4.6, 18.3, M.xanhNhua);

    // Kệ kỷ vật phía trên bàn
    box(M.goSang, -4.55, 1.42, 17.2, 1.6, 0.03, 0.22);
    for (const s of [-0.7, 0.7]) rod(M.sat, [-4.55 + s, 1.25, 17.09], [-4.55 + s, 1.41, 17.28], 0.01);
    const shelf = (id, label, x, build) => {
      const g = new THREE.Group();
      g.position.set(x, 1.45, 17.2);
      scene.add(g);
      const mini = makeBatch(g);
      build(mini, g);
      mini.flush();
      out.keepsakes[id] = { label, at: [x, 1.42, 17.22], size: [0.26, 0.34, 0.24], group: g };
    };
    const picture = (g, x, y, w, h, art) => sign([], x, y, 0.012, w, h, 0, { bg: "#fbf7ea", fg: "#000", lit: false, parent: g, art });
    shelf("linh", "Xem tấm hình với Linh", -5.2, (m, g) => {
      m.box(M.go, 0, 0, -0.01, 0.22, 0.26, 0.018, { rx: -0.12 });
      picture(g, 0, 0.13, 0.19, 0.23, (c, w, h) => {
        c.fillStyle = "#e9b46a";
        c.fillRect(w * 0.08, h * 0.07, w * 0.84, h * 0.68);
        for (const [x, hair, shirt] of [[0.33, "#5a3322", "#e2873f"], [0.66, "#2b2422", "#24695d"]]) {
          c.fillStyle = shirt;
          c.fillRect(w * (x - 0.13), h * 0.53, w * 0.26, h * 0.22);
          c.fillStyle = hair;
          c.beginPath(), c.arc(w * x, h * 0.36, w * 0.15, 0, 7), c.fill();
          c.fillStyle = "#f2c6a0";
          c.beginPath(), c.arc(w * x, h * 0.4, w * 0.11, 0, 7), c.fill();
        }
        c.fillStyle = "#fff4d0";
        c.fillRect(w * 0.42, h * 0.58, w * 0.16, h * 0.13);
      }).rotation.x = -0.12;
    });
    shelf("khang", "Xem nồi cơm cháy", -4.87, (m) => {
      m.tube(M.than, 0, 0, 0, 0.09, 0.075, 0.1, { sides: 20 });
      m.tube(dye("matte", "#5a3a24"), 0, 0.085, 0, 0.082, 0.082, 0.02, { sides: 18 });
      m.tube(M.inox, 0.05, 0.09, -0.02, 0.09, 0.09, 0.012, { sides: 20, rz: 0.5 });
      for (const s of [-1, 1]) m.box(M.den, s * 0.1, 0.06, 0, 0.03, 0.02, 0.05);
    });
    shelf("vy", "Xem ly cà phê của chị Vy", -4.55, (m, g) => {
      m.tube(dye("gloss", "#f3ead6"), 0, 0, 0, 0.058, 0.044, 0.15, { sides: 22 });
      m.tube(dye("gloss", "#24695d"), 0, 0.15, 0, 0.061, 0.061, 0.015, { sides: 22 });
      sign([["cho em", 1]], 0, 0.08, 0.057, 0.075, 0.05, 0, { bg: "#24695d", fg: "#ffffff", lit: false, parent: g });
    });
    shelf("quan", "Xem cuốn vở của Quân", -4.24, (m, g) => {
      m.box(dye("gloss", "#2f5fa8"), 0, 0, 0, 0.17, 0.24, 0.022, { rx: -0.12 });
      sign([["VỞ GHI", 1], ["Quân", 1]], 0, 0.14, 0.028, 0.11, 0.07, 0, { bg: "#ffffff", fg: "#1f3f78", lit: false, parent: g }).rotation.x = -0.12;
    });
    shelf("di", "Xem bức tranh bé Na vẽ", -3.92, (m, g) => {
      m.box(M.do, 0, 0, -0.01, 0.24, 0.2, 0.016, { rx: -0.12 });
      picture(g, 0, 0.1, 0.21, 0.17, (c, w, h) => {
        c.strokeStyle = "#e0762f";
        c.lineWidth = w * 0.025;
        c.lineCap = "round";
        c.beginPath(), c.arc(w * 0.18, h * 0.22, w * 0.08, 0, 7), c.stroke();
        c.strokeStyle = "#3f7d45";
        c.beginPath(), c.moveTo(w * 0.05, h * 0.86), c.lineTo(w * 0.95, h * 0.84), c.stroke();
        for (const [x, color, s] of [[0.42, "#c8578a", 1], [0.62, "#2f78c4", 0.7], [0.8, "#8d5bb0", 0.9]]) {
          c.strokeStyle = color;
          c.beginPath(), c.arc(w * x, h * (0.84 - 0.42 * s), w * 0.055 * s, 0, 7), c.stroke();
          c.beginPath(), c.moveTo(w * x, h * (0.84 - 0.32 * s)), c.lineTo(w * x, h * (0.84 - 0.12 * s)), c.lineTo(w * (x - 0.05), h * 0.84), c.moveTo(w * x, h * (0.84 - 0.12 * s)), c.lineTo(w * (x + 0.05), h * 0.84), c.moveTo(w * (x - 0.07), h * (0.84 - 0.24 * s)), c.lineTo(w * (x + 0.07), h * (0.84 - 0.24 * s)), c.stroke();
        }
      }).rotation.x = -0.12;
    });

    // Lịch, áp phích, ảnh nhỏ kẹp dây
    sign([["9 GIỜ TỐI", 1], ["GỌI VỀ NHÀ", 1.4]], -5.72, 1.78, 17.1, 0.44, 0.54, 0, { bg: "#ffffff", fg: "#b8323a", lit: false });
    sign([["ĐÊM NHẠC", 1], ["TÂN SINH VIÊN", 0.8, "#ffe3a3"]], x0 + 0.03, 1.95, 20.5, 0.62, 0.86, EAST, { bg: "#7b3f6e", fg: "#ffffff", lit: false, frame: false });
    rod(M.than, [-3.4, 2.05, 17.09], [-2.55, 2.02, 17.09], 0.003, 4);
    [["#e9b46a", -3.25], ["#7fb5a6", -3.02], ["#c97189", -2.8]].forEach(([c, x], i) => sign([], x, 1.9 + i * 0.01, 17.092, 0.15, 0.19, 0, { bg: "#fbf7ea", fg: c, lit: false, art: (cc, a, b) => ((cc.fillStyle = c), cc.fillRect(a * 0.1, b * 0.08, a * 0.8, b * 0.66)) }));
    // Tủ vải và đồ treo
    box(dye("cloth", "#b7c7a4"), -6.62, 0, 21.55, 0.95, 1.65, 0.62, { solid: true });
    for (const s of [-1, 0, 1]) box(M.trang, -6.13, 0.05, 21.55 + s * 0.2, 0.012, 1.55, 0.014);
    [M.do, M.vangTuoi].forEach((m, i) => box(m, -6.6, 1.66 + i * 0.16, 21.55, 0.5, 0.15, 0.4, { ry: i * 0.2 }));

    // Góc bếp: tủ lạnh dán hóa đơn, bếp, nồi cơm
    box(M.trang, x0 + 0.35, 0, 22.55, 0.58, 1.3, 0.62, { solid: true });
    box(M.xam, x0 + 0.645, 0.84, 22.55, 0.012, 0.012, 0.6);
    for (const y of [0.55, 0.95]) box(M.inox, x0 + 0.67, y, 22.32, 0.03, 0.18, 0.025);
    sign([["TIỀN ĐIỆN", 1], ["120K / người", 1]], x0 + 0.655, 1.08, 22.6, 0.24, 0.19, EAST, { bg: "#fff6c9", fg: "#33443f", lit: false, tilt: 0.04 });
    for (const [y, z, m] of [[1.2, 22.5, M.do], [0.7, 22.7, M.vangTuoi], [0.62, 22.55, M.xanhLa]]) ball(m, x0 + 0.655, y, z, 0.018);
    box(M.go, -5.55, 0, 22.62, 1.35, 0.68, 0.56, { solid: true });
    box(M.goSang, -5.55, 0.68, 22.6, 1.42, 0.03, 0.62);
    tube(M.trang, -5.98, 0.71, 22.6, 0.16, 0.14, 0.2, { sides: 24 });
    ball(M.trang, -5.98, 0.91, 22.6, 0.155, 0.35);
    box(M.do, -5.98, 0.77, 22.44, 0.08, 0.05, 0.02);
    box(M.than, -5.3, 0.71, 22.6, 0.38, 0.07, 0.32);
    tube(M.inox, -5.3, 0.79, 22.6, 0.13, 0.12, 0.12, { sides: 24 });
    rod(M.den, [-5.17, 0.87, 22.6], [-4.95, 0.89, 22.55], 0.014);
    box(M.goToi, -5.45, 1.3, 22.83, 1.1, 0.03, 0.2);
    for (let i = 0; i < 6; i++) box(WRAPS[(i * 2) % 9], -5.85 + i * 0.16, 1.33, 22.84, 0.13, 0.17, 0.08);
    tube(M.kinh, -4.95, 1.33, 22.83, 0.035, 0.035, 0.2);
    // Chiếu cói chỗ Khang ngồi, quạt đứng
    box(dye("cloth", "#dcb765"), -6.15, 0.022, 20.45, 1.35, 0.01, 1.5);
    for (let i = 0; i < 5; i++) box(dye("cloth", "#b8483f"), -6.6 + i * 0.225, 0.028, 20.45, 0.05, 0.008, 1.4);
    stool(-6.2, 20.9, M.do);
    wall(-6.2, 0, 20.9, 0.28, 0.4, 0.28);
    tube(M.den, -3, 0.02, 20.3, 0.19, 0.2, 0.04, { sides: 24 });
    rod(M.trang, [-3, 0.05, 20.3], [-3, 1, 20.3], 0.016);
    const head = new THREE.Group();
    head.position.set(-3.05, 1.08, 20.3);
    head.rotation.y = WEST;
    scene.add(head);
    const cage = makeBatch(head);
    for (const r of [0.07, 0.13, 0.19]) for (const z of [0.05, -0.03]) cage.add(M.trang, new THREE.TorusGeometry(r, 0.004, 5, 30), place(0, 0, z));
    cage.add(M.trang, new THREE.TorusGeometry(0.2, 0.009, 6, 30), place(0, 0, 0.01));
    cage.tube(M.xanhNhua, 0, -0.06, -0.09, 0.055, 0.06, 0.12, { rx: PI / 2 });
    cage.flush();
    const blades = new THREE.Group();
    head.add(blades);
    const bb = makeBatch(blades);
    for (let i = 0; i < 3; i++) bb.add(dye("cloth", "#8fc1e2"), new THREE.CircleGeometry(0.17, 8, 0, 1.25), place(0, 0, 0.012, 0.22, 0, (i * PI * 2) / 3));
    bb.flush();
    out.spin.push([blades, "z", 26]);
    wall(-3, 0, 20.3, 0.34, 1.2, 0.34);
    // Đèn tuýp trên tường
    box(M.trang, -4.8, 2.62, 22.9, 1.3, 0.05, 0.05);
    box(M.den1, -4.8, 2.585, 22.88, 1.2, 0.035, 0.035);
    kit.shade = 1;
  }

  // ---------- Vật lạ: mỗi tuần nhiều nhất một món hiện ra ----------

  function oddities() {
    const show = (id, label, at, size, build) => {
      const g = new THREE.Group();
      scene.add(g);
      build(g);
      out.odds[id] = { label, at, size, group: g };
    };
    show("toroi", "Xem tờ rơi trên cột điện", [2.06, 1.25, POLES[1]], [0.24, 0.62, 0.5], (g) => {
      sign([["VAY NÓNG", 1.5], ["0% LÃI", 1.3, "#ffffff"], ["chỉ cần CCCD", 0.8, "#25272a"], ["09xx xxx 417", 0.9, "#25272a"]], 2.065, 1.55, POLES[1], 0.36, 0.5, WEST, { bg: "#ffd428", fg: "#c01f28", lit: false, parent: g, tilt: 0.05 });
    });
    show("goihang", "Xem gói hàng trước cửa", [-2.05, 0, 22.75], [0.6, 0.45, 0.5], (g) => {
      const m = makeBatch(g);
      m.box(dye("matte", "#c79a62"), -2.05, 0, 22.75, 0.4, 0.27, 0.32, { ry: 0.25 });
      m.box(dye("gloss", "#e4c58e"), -2.05, 0.268, 22.75, 0.41, 0.006, 0.05, { ry: 0.25 });
      m.flush();
      const s = sign([["THU HỘ 99K", 1.3], ["Phòng 04", 1, "#25272a"]], -2.05, 0.277, 22.68, 0.22, 0.13, 0, { bg: "#ffffff", fg: "#c01f28", lit: false, parent: g });
      s.rotation.set(-PI / 2, 0, EAST + 0.25);
      s.position.x = -1.95;
    });
    show("thongbao", "Đọc tờ thông báo lạ", [-2.2, 0.92, 4.45], [0.14, 0.52, 0.5], (g) => {
      sign([["THÔNG BÁO GẤP", 1.2, "#c01f28"], ["Nộp phí thẻ 350K", 1], ["vào TK cá nhân", 1], ["trước 17 giờ", 0.9]], -HEDGE + 0.2, 1.17, 4.42, 0.46, 0.46, EAST, { bg: "#fdfdf8", fg: "#1d2b28", lit: false, parent: g, tilt: -0.06, weight: 800 });
    });
    const poster = new THREE.Group();
    scene.add(poster);
    sign([["QUÉT MÃ", 1.1], ["NHẬN 500K", 1.4, "#ffffff"], ["", 3.4], ["số lượng có hạn", 0.8, "#ffffff"]], HEDGE - 0.09, 1.62, 15.8, 0.62, 0.84, WEST, { bg: "#e0762f", fg: "#fff0a8", lit: false, parent: poster, tilt: 0.02, art: qrArt(0.5, 0.63, 0.36) });
    out.odds.quatang.group = poster;
  }

  // Nồi lẩu cho cảnh sum họp cuối game
  function feast() {
    const g = new THREE.Group();
    scene.add(g);
    const m = makeBatch(g);
    m.box(M.goSang, 0, 0.42, 28.9, 1.5, 0.04, 1.5);
    for (const a of [-0.65, 0.65]) for (const b of [-0.65, 0.65]) m.box(M.goToi, a, 0, 28.9 + b, 0.06, 0.42, 0.06);
    m.box(M.do, 0, 0.46, 28.9, 0.36, 0.07, 0.3);
    m.tube(M.inox, 0, 0.53, 28.9, 0.24, 0.2, 0.14, { sides: 28 });
    m.tube(dye("gloss", "#d9622e"), 0, 0.64, 28.9, 0.225, 0.225, 0.012, { sides: 28 });
    for (let i = 0; i < 7; i++) m.ball([M.xanhLa, M.trang, M.do][i % 3], Math.cos(i * 2.4) * 0.13, 0.655, 28.9 + Math.sin(i * 2.4) * 0.13, 0.035, 0.6);
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3 + 0.3, x = Math.cos(a) * 0.56, z = 28.9 + Math.sin(a) * 0.56;
      m.tube(M.trang, x, 0.46, z, 0.075, 0.045, 0.06, { sides: 18 });
      m.rod(M.goSang, [x + 0.09, 0.47, z - 0.1], [x + 0.11, 0.47, z + 0.1], 0.004, 5);
      m.tube(M.kinh, x * 0.74, 0.46, 28.9 + (z - 28.9) * 0.74 + 0.1, 0.035, 0.028, 0.1, { sides: 12 });
    }
    m.leaves(M.la, 0.36, 0.52, 28.62, 0.13, 0.05, 0.13, 14, 0.13);
    m.tube(M.trang, 0.36, 0.46, 28.62, 0.17, 0.13, 0.03, { sides: 22 });
    m.tube(M.trang, -0.38, 0.46, 29.15, 0.17, 0.13, 0.03, { sides: 22 });
    for (let i = 0; i < 6; i++) m.box(dye("gloss", "#c9655c"), -0.45 + (i % 3) * 0.07, 0.49, 29.1 + Math.floor(i / 3) * 0.09, 0.06, 0.02, 0.08);
    m.flush();
    out.feast = g;
  }

  alley();
  grocery();
  gates();
  cafe();
  room();
  kit.flush();
  oddities();
  feast();

  // Cửa phòng 04 mở và đóng được. Bản lề ở z = 22,3
  const pivot = new THREE.Group();
  pivot.position.set(-HEDGE - 0.02, 0, 22.26);
  scene.add(pivot);
  const leaf = makeBatch(pivot);
  leaf.box(M.cua, 0, 0.01, -0.46, 0.05, 2.12, 0.93);
  for (const s of [-1, 1]) leaf.ball(M.inox, s * 0.05, 1.02, -0.83, 0.03);
  leaf.flush();
  out.door = pivot;
  return out;
}
