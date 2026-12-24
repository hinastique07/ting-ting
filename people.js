// Người trong xóm: dựng thân hình từ các khối tròn, có khớp vai, khuỷu, hông, gối để cử động.
// Ngoại hình lấy từ LOOKS trong faces.js.

const People = (() => {
  if (!window.THREE) return null;

  const at = (x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) =>
    new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

  // Viền sáng nhẹ quanh người, cho nhân vật nổi lên khỏi nền
  function rim(mat) {
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        "outgoingLight += (reflectedLight.indirectDiffuse + reflectedLight.directDiffuse * 0.4) * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.5) * 0.9;\n#include <opaque_fragment>"
      );
    };
    return mat;
  }
  const skinMat = rim(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));

  // Gom nhiều khối, mỗi khối một màu, thành một lưới. parts: [hình, màu, vị trí]
  function bake(parts, mat = skinMat) {
    const out = { position: [], normal: [], color: [] };
    const tone = new THREE.Color();
    for (const [shape, color, matrix] of parts) {
      const g = shape.index ? shape.toNonIndexed() : shape;
      if (matrix) g.applyMatrix4(matrix);
      const p = g.attributes.position;
      if (typeof color !== "function") tone.set(color);
      for (let i = 0; i < p.count; i++) {
        if (typeof color === "function") tone.copy(color(p.getX(i), p.getY(i), p.getZ(i))); // màu loang theo từng điểm
        out.color.push(tone.r, tone.g, tone.b);
      }
      for (const v of p.array) out.position.push(v);
      for (const v of g.attributes.normal.array) out.normal.push(v);
    }
    const g = new THREE.BufferGeometry();
    for (const [k, list] of Object.entries(out)) g.setAttribute(k, new THREE.Float32BufferAttribute(list, 3));
    const mesh = new THREE.Mesh(g, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
  const pill = (r, len) => new THREE.CapsuleGeometry(r, len, 5, 12);
  const orb = (r, detail = 14) => new THREE.SphereGeometry(r, detail, Math.round(detail * 0.75));

  // Khối đầu: quả cầu bóp nhỏ dần về cằm, rộng hẹp dài ngắn theo từng người. Mặt được chiếu phẳng từ phía trước.
  function headShape({ w = 1, h = 1, jaw = 0.24, cheek = 0 } = {}) {
    const g = new THREE.SphereGeometry(1, 30, 22);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const low = Math.max(0, -y);
      const puff = 1 + cheek * 0.075 * Math.exp(-(((y + 0.36) / 0.26) ** 2)); // má phính
      x *= (1 - jaw * low * low) * 0.131 * w * puff;
      z *= (1 - 0.14 * low * low) * 0.14;
      y *= 0.158 * h;
      p.setXYZ(i, x, y, z);
      if (z > -0.01) uv.setXY(i, 0.5 + x / 0.31, 0.5 + y / (0.34 * h));
      else uv.setXY(i, 0.03, 0.4);
    }
    g.computeVertexNormals();
    return g;
  }

  // Mũi: mỗi kiểu là vài khối tròn chồng lên nhau
  function noseParts([kind, k = 1], h) {
    const add = (x, y, z, sx, sy, sz, rx = 0) => [orb(1, 12), at(x, y * h, z, { sx: sx * k, sy: sy * k, sz: sz * k, rx })];
    return {
      nut: () => [add(0, -0.034, 0.139, 0.0155, 0.016, 0.017)],
      nho: () => [add(0, -0.036, 0.138, 0.0115, 0.012, 0.014)],
      bet: () => [add(0, -0.036, 0.138, 0.017, 0.0155, 0.017), add(-0.0135 * k, -0.041, 0.134, 0.0095, 0.009, 0.011), add(0.0135 * k, -0.041, 0.134, 0.0095, 0.009, 0.011)],
      dai: () => [add(0, -0.012, 0.137, 0.0088, 0.032, 0.013, -0.16), add(0, -0.037, 0.143, 0.0125, 0.0125, 0.0145)],
      khoam: () => [add(0, -0.006, 0.14, 0.0095, 0.024, 0.0155), add(0, -0.03, 0.145, 0.0115, 0.02, 0.014, 0.35), add(0, -0.042, 0.139, 0.014, 0.0095, 0.013)],
    }[kind]();
  }

  // Tóc: vài mảnh vỏ cầu ôm đầu, thêm búi, lọn, mái tùy kiểu
  function hairParts(look) {
    const list = [];
    const h = look.hair;
    const shell = (from, len, top, tall, [sx, sy, sz], y = 0, z = 0, rx = 0) =>
      list.push([new THREE.SphereGeometry(1, 24, 14, from, len, top, tall), h, at(0, y, z, { sx, sy, sz, rx })]);
    const PI = Math.PI;
    const blob = (x, y, z, sx, sy, sz, rz = 0, rx = 0) => list.push([orb(1), h, at(x, y, z, { sx, sy, sz, rz, rx })]);
    const style = ["luoitrai", "taibeo"].includes(look.hat) ? "duoinon" : look.style; // đội nón thì tóc trên đỉnh nằm gọn trong nón
    if (style === "hoi") {
      // Hói đỉnh: tóc chỉ còn vành hai bên với sau gáy, thêm vài sợi vắt ngang
      shell(PI - 0.35, PI + 0.7, PI * 0.34, PI * 0.26, [0.143, 0.162, 0.152], 0.002, -0.006);
      for (const s of [-1, 1]) blob(s * 0.128, 0.028, -0.012, 0.02, 0.05, 0.05), blob(s * 0.12, 0.052, -0.06, 0.03, 0.045, 0.05);
      for (const z of [0.03, 0.005, -0.02]) list.push([new THREE.TorusGeometry(1, 0.018, 5, 18, 1.7).rotateZ(PI / 2 - 0.85), h, at(0, 0.004, z, { sx: 0.128, sy: 0.153 - Math.abs(z) * 0.12, sz: 0.15 })]);
      return list;
    }
    if (style === "buzz") {
      // Húi cua: một lớp mỏng ôm sát da đầu
      shell(0, PI * 2, 0, PI * 0.45, [0.1375, 0.1675, 0.1505], 0.003, -0.004, -0.42);
      shell(PI - 0.05, PI + 0.1, PI * 0.3, PI * 0.31, [0.137, 0.164, 0.149], 0.002, -0.003);
      for (const s of [-1, 1]) blob(s * 0.1265, 0.03, 0.024, 0.009, 0.036, 0.02);
      return list;
    }
    shell(0, PI * 2, 0, PI * 0.5, [0.141, 0.168, 0.153], 0.004, -0.007, -0.34); // chỏm
    if (["short", "neat", "messy", "bun", "undercut", "duoinon", "duoingua", "haibim"].includes(style)) shell(PI - 0.12, PI + 0.24, PI * 0.3, PI * 0.34, [0.14, 0.162, 0.15], 0.002, -0.006);
    if (style === "duoinon") for (const s of [-1, 1]) blob(s * 0.13, 0.02, 0.015, 0.013, 0.045, 0.032);
    if (style === "neat") {
      // Tóc rẽ ngôi: từng lọn vuốt sang một bên
      for (const [x, y, z, sx, rz] of [[0.075, 0.118, 0.072, 0.062, -0.62], [0.045, 0.136, 0.082, 0.07, -0.42], [0.008, 0.148, 0.078, 0.076, -0.24], [0.02, 0.165, 0.04, 0.09, -0.16], [0.01, 0.17, -0.01, 0.1, -0.08]]) blob(x, y, z, sx, 0.026, 0.046, rz, 0.2);
      blob(-0.07, 0.122, 0.074, 0.052, 0.03, 0.045, 0.72, 0.2);
      blob(-0.105, 0.085, 0.05, 0.03, 0.05, 0.05, 0.3);
      for (const s of [-1, 1]) blob(s * 0.13, 0.035, 0.022, 0.014, 0.045, 0.03);
    }
    if (style === "short") {
      blob(0, 0.108, 0.012, 0.128, 0.076, 0.118, 0, 0.1);
      for (const [x, y, z, sx, rz] of [[-0.066, 0.108, 0.07, 0.056, 0.5], [0.066, 0.108, 0.07, 0.056, -0.5], [-0.02, 0.122, 0.088, 0.062, 0.12], [0.035, 0.12, 0.086, 0.056, -0.2]]) blob(x, y, z, sx, 0.034, 0.046, rz, 0.24);
      for (const s of [-1, 1]) blob(s * 0.13, 0.03, 0.02, 0.013, 0.04, 0.03);
    }
    if (style === "undercut") {
      // Hai bên cạo ngắn, trên đỉnh vuốt ngược ra sau
      for (const [x, z, rz] of [[-0.075, 0.03, 0.4], [-0.038, 0.045, 0.2], [0, 0.05, 0], [0.038, 0.045, -0.2], [0.075, 0.03, -0.4]]) blob(x, 0.158, z, 0.03, 0.034, 0.1, rz, -0.22);
      for (const x of [-0.05, 0, 0.05]) blob(x, 0.15, -0.055, 0.045, 0.036, 0.06);
    }
    if (style === "messy") {
      for (const [x, y, z, rz, rx, s] of [[-0.09, 0.115, 0.075, 0.7, 0.9, 1], [-0.045, 0.135, 0.095, 0.3, 1.2, 1.1], [0.005, 0.14, 0.1, -0.1, 1.25, 1.15], [0.055, 0.13, 0.092, -0.45, 1.1, 1.05], [0.098, 0.108, 0.06, -0.9, 0.8, 0.9], [-0.05, 0.178, 0.01, 0.35, 0.15, 0.9], [0.03, 0.185, -0.01, -0.2, -0.1, 1], [0.085, 0.165, -0.03, -0.7, -0.3, 0.85], [0, 0.165, -0.085, 0, -0.8, 0.9]])
        list.push([new THREE.ConeGeometry(0.036 * s, 0.09 * s, 9), h, at(x, y, z, { rz, rx })]);
      for (const [x, y, z, rz, rx] of [[-0.115, 0.075, 0.05, 1.5, 0.6], [0.12, 0.07, 0.045, -1.5, 0.6], [-0.02, 0.112, 0.118, 0.15, 1.9], [0.04, 0.108, 0.115, -0.25, 1.9], [-0.078, 0.095, 0.1, 0.5, 1.8], [-0.03, 0.17, 0.05, 0.2, 0.7], [0.04, 0.17, 0.05, -0.25, 0.7], [-0.09, 0.15, -0.04, 0.8, -0.2]])
        list.push([new THREE.ConeGeometry(0.034, 0.1, 9), h, at(x, y, z, { rz, rx })]);
      for (const s of [-1, 1]) blob(s * 0.13, 0.03, 0.02, 0.013, 0.045, 0.032);
    }
    if (["bun", "duoingua", "haibim"].includes(style)) {
      blob(0.052, 0.115, 0.074, 0.076, 0.034, 0.05, -0.5, 0.25);
      blob(-0.052, 0.115, 0.074, 0.076, 0.034, 0.05, 0.5, 0.25);
    }
    if (style === "bun") blob(0, 0.105, -0.155, 0.064, 0.06, 0.056);
    if (style === "duoingua") {
      // Đuôi ngựa cột cao, mái bằng
      list.push([orb(0.026, 10), "#d8453f", at(0, 0.115, -0.152)]);
      for (const [y, z, r] of [[0.1, -0.19, 0.046], [0.045, -0.21, 0.05], [-0.02, -0.213, 0.046], [-0.08, -0.205, 0.036], [-0.125, -0.195, 0.022]]) blob(0, y, z, r, 0.05, r * 0.85);
      for (const x of [-0.06, -0.02, 0.02, 0.06]) blob(x, 0.082, 0.116 - Math.abs(x) * 0.35, 0.027, 0.036, 0.017, 0, 0.2);
    }
    if (style === "haibim") {
      for (const s of [-1, 1]) {
        list.push([orb(0.022, 9), "#ff6f91", at(s * 0.13, 0.05, -0.035)]);
        for (const [x, y, r] of [[0.158, 0.02, 0.036], [0.172, -0.032, 0.034], [0.17, -0.082, 0.028], [0.16, -0.12, 0.018]]) blob(s * x, y, -0.035, r, 0.034, r);
      }
      for (const x of [-0.07, -0.025, 0.025, 0.07]) blob(x, 0.086, 0.114 - Math.abs(x) * 0.4, 0.03, 0.036, 0.017, 0, 0.2);
    }
    if (style === "long") {
      shell(PI - 0.4, PI + 0.8, PI * 0.25, PI * 0.42, [0.148, 0.17, 0.16], 0, -0.008);
      list.push([pill(0.1, 0.24), h, at(0, -0.13, -0.095, { sx: 1.18, sz: 0.55 })]);
      for (const s of [-1, 1]) list.push([pill(0.026, 0.2), h, at(s * 0.126, -0.06, 0.035, { rz: s * 0.07 })]);
      blob(0.06, 0.112, 0.082, 0.08, 0.03, 0.045, -0.62, 0.2);
      blob(-0.07, 0.105, 0.078, 0.066, 0.03, 0.045, 0.75, 0.2);
    }
    if (style === "bob") {
      shell(PI - 0.5, PI + 1, PI * 0.2, PI * 0.5, [0.156, 0.172, 0.166], -0.004, -0.008);
      shell(PI / 2 - 0.95, 1.9, PI * 0.2, PI * 0.21, [0.143, 0.17, 0.153], -0.006, 0);
      for (const s of [-1, 1]) blob(s * 0.128, -0.055, 0.02, 0.03, 0.085, 0.066);
    }
    if (style === "curly") {
      const curls = [[0, 0.15, 0.06], [0.07, 0.14, 0.055], [-0.07, 0.14, 0.055], [0.035, 0.118, 0.105], [-0.035, 0.118, 0.105], [0.1, 0.09, 0.07], [-0.1, 0.09, 0.07]];
      for (let i = 0; i < 22; i++) curls.push([Math.sin(i * 2.4) * 0.135, 0.12 - i * 0.013, -0.05 - Math.abs(Math.cos(i * 2.4)) * 0.075]);
      for (const s of [-1, 1]) curls.push([s * 0.135, 0.02, 0.02], [s * 0.14, -0.05, 0.015], [s * 0.135, -0.12, 0.005]);
      curls.forEach(([x, y, z], i) => list.push([orb(0.04 + (i % 3) * 0.006, 9), h, at(x, y, z)]));
    }
    return list;
  }

  function hatMap() {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const c = cv.getContext("2d");
    c.fillStyle = "#e9d6a2";
    c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 11) (c.fillStyle = "rgb(120 85 30 / 0.4)"), c.fillRect(0, y, 128, 2);
    for (let x = 0; x < 128; x += 4) (c.fillStyle = "rgb(120 85 30 / 0.12)"), c.fillRect(x, 0, 1, 128);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // Vị trí các sọc trên vai áo đấu, nằm đều hai bên đường giữa vai
  const stripesOf = ({ stripes = 0 }) => Array.from({ length: stripes }, (_, i) => (i - (stripes - 1) / 2) * 0.018);
  const shape = (c, color, points) => {
    c.fillStyle = color;
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.fill();
  };
  // Dấu hãng áo: ba sọc là hàng thật, bốn sọc là hàng chợ
  function bars(c, ink, n) {
    for (let i = 0; i < n; i++) {
      const x = 140 + i * 15, top = 176 - i * 11;
      shape(c, ink, [[x, top], [x + 10, top - 6], [x + 10 + (192 - top) * 0.5, 192], [x + (192 - top) * 0.5, 192]]);
    }
  }
  // Nhà tài trợ hàng chợ: hình thoi bo góc, bên trong là ngọn lửa xoáy
  function sponsor(c, ink, shirt) {
    c.fillStyle = ink;
    c.save();
    c.translate(256, 262);
    c.rotate(Math.PI / 4);
    c.beginPath();
    c.roundRect(-29, -29, 58, 58, 17);
    c.fill();
    c.restore();
    c.fillStyle = shirt;
    c.beginPath();
    c.moveTo(243, 233);
    c.bezierCurveTo(266, 240, 284, 256, 276, 276);
    c.bezierCurveTo(270, 292, 246, 292, 238, 277);
    c.bezierCurveTo(250, 284, 262, 279, 262, 268);
    c.bezierCurveTo(262, 254, 240, 254, 243, 233);
    c.fill();
  }
  // Huy hiệu MU vẽ tay: hai dải chữ cong, hai quả bóng, khiên có con thuyền và quỷ đỏ
  function crest(c, x, y) {
    const [gold, red, dark] = ["#fbd52c", "#c8141c", "#1c1210"];
    c.save();
    c.translate(x, y);
    c.textAlign = "center";
    c.textBaseline = "middle";
    // Dải chữ: cung tròn tâm (0, cy), chữ xoay theo cung
    const ribbon = (text, cy, r, mid, half, step) => {
      for (const [color, w, more] of [[dark, 19, 0.06], [gold, 16.5, 0.035], [red, 13.5, 0]]) {
        c.strokeStyle = color;
        c.lineWidth = w;
        c.lineCap = "butt";
        c.beginPath();
        c.arc(0, cy, r, mid - half - more, mid + half + more);
        c.stroke();
      }
      c.fillStyle = gold;
      c.font = '900 11px "Segoe UI", system-ui, sans-serif';
      const side = mid < 0 ? 1 : -1;
      [...text].forEach((letter, i) => {
        const t = mid + side * (i - (text.length - 1) / 2) * step;
        c.save();
        c.translate(Math.cos(t) * r, cy + Math.sin(t) * r);
        c.rotate(t + (side * Math.PI) / 2);
        c.fillText(letter, 0, 0.5);
        c.restore();
      });
    };
    ribbon("MANCHESTER", 6, 38, -Math.PI / 2, 1.08, 0.215);
    ribbon("UNITED", -6, 38, Math.PI / 2, 0.95, 0.24);
    // Khiên
    const shield = (color, k) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(-18 * k, -21 * k);
      c.lineTo(18 * k, -21 * k);
      c.lineTo(18 * k, 6 * k);
      c.quadraticCurveTo(16 * k, 18 * k, 0, 26 * k);
      c.quadraticCurveTo(-16 * k, 18 * k, -18 * k, 6 * k);
      c.fill();
    };
    shield(dark, 1.1);
    shield(gold, 1);
    shape(c, red, [[-16, -19], [16, -19], [16, -6], [-16, -6]]);
    shape(c, gold, [[-10, -11], [10, -11], [7, -7.5], [-7, -7.5]]);
    for (const [a, h] of [[-6, 4.5], [0, 6], [6, 4.5]]) shape(c, gold, [[a - 2.4, -12], [a + 2.4, -12], [a + 1.8, -12 - h], [a - 1.8, -12 - h]]);
    // Quỷ đỏ cầm đinh ba
    c.fillStyle = red;
    c.beginPath();
    c.arc(0, -0.5, 2.8, 0, 7);
    c.fill();
    shape(c, red, [[-2.8, -1], [-4.4, -5], [-0.8, -3]]);
    shape(c, red, [[2.8, -1], [4.4, -5], [0.8, -3]]);
    shape(c, red, [[-3.6, 2.5], [3.6, 2.5], [2.4, 10], [4.6, 18], [2, 18], [0, 12], [-2, 18], [-4.6, 18], [-2.4, 10]]);
    c.strokeStyle = red;
    c.lineWidth = 1.4;
    c.beginPath();
    for (const [a, b, d, e] of [[3, 3.5, 8, 7], [-3, 3.5, -7, 0], [9, -2, 9, 14], [6.5, 1, 6.5, -4], [11.5, 1, 11.5, -4], [6.5, 1, 11.5, 1], [-2.5, 11, -8, 9]]) c.moveTo(a, b), c.lineTo(d, e);
    c.stroke();
    // Hai quả bóng
    for (const s of [-1, 1]) for (const [color, r] of [[dark, 7.4], [gold, 6.2], [dark, 1.9]]) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(s * 38, 0, r, 0, 7);
      c.fill();
    }
    c.restore();
  }

  // Huy hiệu AFA vẽ tay: ba sao, dải cờ, khiên vàng chữ AFA, hai nhánh lá
  function afaCrest(c, x, y) {
    const [gold, sky, dark] = ["#c9a13b", "#6fb4e4", "#14161c"];
    c.save();
    c.translate(x, y);
    for (const [a, b, r] of [[-17, -41, 6.5], [0, -47, 8], [17, -41, 6.5]])
      shape(c, gold, Array.from({ length: 10 }, (_, i) => [a + Math.sin((i * Math.PI) / 5) * (i % 2 ? r * 0.42 : r), b - Math.cos((i * Math.PI) / 5) * (i % 2 ? r * 0.42 : r)]));
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
      const t = 0.25 + i * 0.27;
      c.fillStyle = gold;
      c.beginPath();
      c.ellipse(s * Math.cos(t) * 31, 4 + Math.sin(t) * 31, 6.5, 2.8, s * (t - 1.2), 0, 7);
      c.fill();
    }
    shape(c, gold, [[-28, -34], [28, -34], [28, -30], [25, -30], [25, -16], [28, -16], [28, -12], [-28, -12], [-28, -16], [-25, -16], [-25, -30], [-28, -30]]);
    shape(c, sky, [[-24, -29], [24, -29], [24, -17], [-24, -17]]);
    shape(c, "#ffffff", [[-24, -25], [24, -25], [24, -21], [-24, -21]]);
    c.fillStyle = gold;
    c.beginPath();
    c.moveTo(-25, -12);
    c.lineTo(25, -12);
    c.lineTo(25, 14);
    c.quadraticCurveTo(23, 27, 0, 33);
    c.quadraticCurveTo(-23, 27, -25, 14);
    c.fill();
    c.fillStyle = dark;
    c.textBaseline = "middle";
    c.font = '700 21px Georgia, "Times New Roman", serif';
    c.fillText("A", -13, 10);
    c.fillText("A", 13, 10);
    c.font = '700 27px Georgia, "Times New Roman", serif';
    c.fillText("F", 0, 5);
    c.restore();
  }
  // Logo T1: cánh bốn nấc nối vào chữ T, rồi tới số 1
  function t1Logo(c, x, y, k) {
    const red = "#e2012d";
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.translate(-82, -35);
    shape(c, red, [[0, 0], [122, 0], [116, 9], [11, 9]]);
    shape(c, red, [[18, 14], [96, 14], [90, 23], [27, 23]]);
    shape(c, red, [[34, 28], [88, 28], [82, 37], [43, 37]]);
    shape(c, red, [[50, 42], [79, 42], [73, 51], [59, 51]]);
    shape(c, red, [[94, 0], [122, 0], [84, 61], [70, 70], [64, 53]]);
    shape(c, red, [[128, 9], [141, 0], [165, 0], [126, 61], [112, 70], [106, 54], [131, 15], [122, 15]]);
    c.restore();
  }

  // Mỗi mẫu áo một cách vẽ, trên tấm vải 1024 x 640: giữa ngực ở x = 256, giữa lưng ở x = 768
  const KITS = {
    // Áo MU hàng chợ của bác chủ trọ: bốn sọc, nhà tài trợ sai chính tả
    mu(c, { ink, back }, shirt, print) {
      bars(c, ink, 4);
      sponsor(c, ink, shirt);
      crest(c, 352, 172);
      print("Snapdragông", 256, 350, 41);
      print(back[0], 768, 210, 78);
      print(back[1], 768, 440, 240);
    },
    // Áo sân nhà Argentina 2022
    argentina(c, { ink, back }, shirt, print) {
      c.fillStyle = "#74b6e6";
      for (const [x, w] of [[146, 74], [292, 74], [660, 68], [742, 10], [784, 10], [808, 68]]) c.fillRect(x, 0, w, 640);
      bars(c, ink, 3);
      afaCrest(c, 350, 176);
      print("10", 256, 318, 104);
      // Tên nằm thấp hơn áo thật để tóc dài không che mất
      print(back[0], 768, 322, 62);
      print(back[1], 768, 520, 210);
    },
    // Áo thi đấu T1 2024: hai mảng đỏ bên hông
    t1(c, { back }, shirt, print) {
      const red = "#d9152f";
      for (const x of [0, 512, 1024]) {
        c.strokeStyle = c.fillStyle = red;
        c.beginPath();
        c.moveTo(x - 14, 150);
        c.bezierCurveTo(x - 60, 300, x - 95, 420, x - 100, 640);
        c.lineTo(x + 100, 640);
        c.bezierCurveTo(x + 95, 420, x + 60, 300, x + 14, 150);
        c.fill();
        c.lineWidth = 3;
        for (const s of [-1, 1]) {
          c.beginPath();
          c.moveTo(x + s * 40, 110);
          c.bezierCurveTo(x + s * 85, 300, x + s * 120, 420, x + s * 126, 640);
          c.stroke();
        }
      }
      t1Logo(c, 322, 196, 0.64);
      t1Logo(c, 768, 118, 0.3);
      print(back[0], 768, 222, 84);
    },
  };
  // Hoa văn vải thường, vẽ trên cùng tấm 1024 x 640 như áo đấu. Áo ghi lê và áo khoác cũng vẽ bằng cách này.
  const CLOTHS = {
    plaid(c, { a, b }) {
      c.globalAlpha = 0.5;
      for (let i = 0; i < 1024; i += 64) (c.fillStyle = a), c.fillRect(i, 0, 26, 640), c.fillRect(0, i, 1024, 26);
      c.globalAlpha = 0.8;
      for (let i = 42; i < 1024; i += 64) (c.fillStyle = b), c.fillRect(i, 0, 4, 640), c.fillRect(0, i, 1024, 4);
      c.globalAlpha = 1;
    },
    floral(c, { a, b }) {
      for (let i = 0; i < 150; i++) {
        const x = (i * 197) % 1024, y = (i * 113 + (i % 7) * 31) % 640, r = 9 + (i % 3) * 3;
        c.fillStyle = i % 2 ? a : b;
        for (let k = 0; k < 5; k++) c.beginPath(), c.ellipse(x + Math.cos(k * 1.257 + i) * r, y + Math.sin(k * 1.257 + i) * r, r * 0.68, r * 0.68, 0, 0, 7), c.fill();
        c.fillStyle = "#fff8e0";
        c.beginPath(), c.arc(x, y, r * 0.42, 0, 7), c.fill();
      }
    },
    dots(c, { a }) {
      c.fillStyle = a;
      for (let i = 0; i < 16; i++) for (let j = 0; j < 10; j++) c.beginPath(), c.arc(i * 64 + (j % 2) * 32 + 16, j * 64 + 32, 12, 0, 7), c.fill();
    },
    stripes(c, { a, up }) {
      c.fillStyle = a;
      for (let i = 0; i < 1024; i += up ? 32 : 58) up ? c.fillRect(i, 0, 7, 640) : c.fillRect(0, i, 1024, 24);
    },
    print(c, { text, ink }, write) {
      c.fillStyle = ink;
      write(text, 256, 310, text.length > 6 ? 40 : 62, ink);
      c.fillRect(150, 330, 212, 6);
    },
  };
  // Áo đấu và áo có hoa văn quấn quanh thân. Áo có chữ nhỏ thì vẽ nét gấp đôi để nhìn gần vẫn rõ
  function clothMap(look) {
    const { shirt, jersey, cloth, top, vest, inner } = look, fine = jersey || look.badge ? 2 : 1;
    const cv = document.createElement("canvas");
    cv.width = 1024 * fine;
    cv.height = 640 * fine;
    const c = cv.getContext("2d");
    c.scale(fine, fine);
    c.fillStyle = shirt;
    c.fillRect(0, 0, 1024, 640);
    c.textAlign = "center";
    const write = (text, x, y, size, ink = jersey?.ink) => {
      c.font = `900 ${size}px "Segoe UI", system-ui, sans-serif`;
      c.textBaseline = "alphabetic";
      c.fillStyle = ink;
      c.fillText(text, x, y, 330);
    };
    const line = (color, width, ...p) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.stroke();
    };
    if (jersey) KITS[jersey.kit](c, jersey, shirt, write);
    if (cloth) CLOTHS[cloth.kind](c, cloth, write);
    const shade = "rgba(0, 0, 0, 0.22)";
    if (top === "hoodie") {
      line(shade, 5, 160, 470, 176, 400, 336, 400, 352, 470, 352, 560, 160, 560, 160, 470);
      line("#f2efe6", 6, 236, 90, 232, 230), line("#f2efe6", 6, 276, 90, 280, 215);
    }
    if (top === "jacket") {
      shape(c, inner ?? "#eeeeee", [[196, 0], [316, 0], [288, 250], [284, 640], [228, 640], [224, 250]]);
      line(shade, 7, 196, 0, 224, 250, 228, 640), line(shade, 7, 316, 0, 288, 250, 284, 640);
      line(shade, 5, 130, 470, 190, 440), line(shade, 5, 382, 470, 322, 440);
    }
    if (vest) {
      c.fillStyle = vest;
      for (const [x, w] of [[0, 1024]]) c.fillRect(x, 0, w, 640);
      shape(c, shirt, [[188, 0], [324, 0], [256, 330]]);
      line(shade, 7, 188, 0, 256, 330, 324, 0), line(shade, 5, 256, 330, 256, 640);
      (look.vestBars ?? []).forEach((color, i) => ((c.fillStyle = color), c.fillRect(0, 440 + i * 26, 1024, 26)));
      c.fillStyle = "#f2efe6";
      for (const y of [370, 420, 540]) c.beginPath(), c.arc(268, y, 6, 0, 7), c.fill();
      if (look.badge) {
        c.fillStyle = "#ffffff";
        c.beginPath(), c.roundRect(318, 268, 118, 52, 8), c.fill();
        c.fillStyle = "#1f8a5b", c.fillRect(318, 268, 118, 13);
        write(look.badge, 377, 310, 25, "#22252a");
        write("11/7", 768, 300, 130, "#f3f1ea");
      }
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.wrapS = THREE.RepeatWrapping;
    return t;
  }

  function make(id, { sit = false, doing = sit ? "sit" : "stand", prop, wear = 0 } = {}) {
    const look = outfit(id, wear), face3 = look.face ?? {};
    const { fat = 1, belly = 0, tall = 1, top = look.jersey ? "tee" : "shirt" } = look;
    const { w: headW = 1, h: headH = 1 } = face3;
    const long = look.long || ["hoodie", "jacket", "sweater", "baba", "aodai"].includes(top);
    const wide = 1 + (fat - 1) * 0.6; // vai và chân nở ít hơn bụng
    const g = new THREE.Group();
    g.scale.setScalar(tall);
    const joint = (parent, x, y, z) => {
      const j = new THREE.Group();
      j.position.set(x, y, z);
      parent.add(j);
      return j;
    };
    const hips = joint(g, 0, sit ? 0.56 : 0.82, 0);
    const chest = joint(hips, 0, 0, 0);
    const slim = look.lash ? 0.93 : 1;

    // Thân
    const line = [[0.002, -0.075], [0.139, -0.07], [0.143, 0], [0.128 * slim, 0.14], [0.15 * slim, 0.32], [0.153, 0.41], [0.115, 0.475], [0.056, 0.505], [0.05, 0.5]].map(([r, y]) => [r * (y < 0.36 ? fat : y < 0.45 ? wide : 1), y]);
    // Bụng: đẩy phần trước quanh rốn ra
    const swell = (shape) => {
      const p = shape.attributes.position;
      if (belly) for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) * (1 + belly * 11 * Math.exp(-(((p.getY(i) - 0.09) / 0.14) ** 2))));
      return shape;
    };
    const lathe = (scale, from = 0, turn = Math.PI * 2, sides = 20) =>
      swell(new THREE.LatheGeometry(line.slice(1, -1).map(([r, y]) => new THREE.Vector2(r * scale, y)), sides, from, turn));
    const skirt = (points, from = 0, turn = Math.PI * 2) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r * fat, y)), 22, from, turn);
    const collar = look.apron ? "#cfc9b8" : look.jersey && look.jersey.kit !== "mu" ? look.jersey.trim : look.shirt;
    const body = [
      [swell(new THREE.LatheGeometry(line.map(([r, y]) => new THREE.Vector2(r, y)), 20)), look.shirt, at(0, 0, 0, { sz: 0.7 })],
      [new THREE.CylinderGeometry(0.046, 0.05, 0.12, 12), look.skin, at(0, 0.53, 0.004)],
      [new THREE.TorusGeometry(0.056, 0.013, 7, 16), collar, at(0, 0.503, 0.004, { rx: Math.PI / 2, sz: 1 })],
      [orb(0.13 * fat), top === "dress" ? look.shirt : look.pants, at(0, -0.045, 0, { sx: 0.98, sy: 0.7, sz: 0.68 })],
      // Cầu vai: nối thân với hai tay áo cho liền dáng
      [new THREE.CapsuleGeometry(0.061, 0.25 * wide, 8, 18), look.sleeveless ? look.skin : look.shirt, at(0, 0.42, -0.002, { rz: Math.PI / 2, sz: 1.16 })],
    ];
    const front = (y) => 0.7 * (y < 0.25 ? 0.137 * fat : 0.156 * wide) * slim + 0.001;
    if (look.sleeveless) for (const s of [-1, 1]) body.push([new THREE.CapsuleGeometry(0.066, 0.03, 6, 14), look.shirt, at(s * 0.075, 0.425, -0.002, { rz: Math.PI / 2, sz: 1.14 })]);
    if (look.apron) {
      body.push([lathe(1.07, -1.05, 2.1, 12), look.apron, at(0, -0.05, 0, { sz: 0.74, sy: 0.86 })]);
      body.push([new THREE.BoxGeometry(0.11, 0.055, 0.012), new THREE.Color(look.apron).multiplyScalar(0.7), at(0, 0.09, 0.105 * fat + belly * 1.05)]);
      for (const s of [-1, 1]) body.push([new THREE.BoxGeometry(0.018, 0.15, 0.012), look.apron, at(s * 0.065, 0.42, 0.098, { rx: -0.42, rz: s * 0.16 })]);
      if (!sit) body.push([skirt([[0.158, 0.085], [0.17, 0.02], [0.17, -0.12], [0.166, -0.27]], -1.15, 2.3), look.apron, at(0, 0, 0, { sz: 0.84 })]);
    }
    if (look.tie) {
      body.push([new THREE.BoxGeometry(0.03, look.vest ? 0.14 : 0.22, 0.012), look.tie, at(0, look.vest ? 0.36 : 0.32, 0.112, { rx: look.vest ? -0.12 : 0.04 })]);
      body.push([orb(0.02, 8), look.tie, at(0, 0.45, 0.095)]);
    }
    // Cổ áo bẻ của sơ mi và áo thun có cổ
    if (["shirt", "polo", "vest"].includes(top) && !look.blank) for (const s of [-1, 1]) body.push([new THREE.BoxGeometry(0.052, 0.03, 0.008), look.shirt, at(s * 0.034, 0.488, 0.062, { rx: -0.62, rz: s * 0.5, ry: s * 0.45 })]);
    const holes = { shirt: [0.1, 0.2, 0.3, 0.4], polo: [0.36, 0.42], baba: [0.02, 0.12, 0.22, 0.32, 0.41] }[top];
    if (holes && !look.apron && !look.tie && !look.blank) for (const y of holes) body.push([orb(0.008, 6), "#f4efe4", at(0, y, front(y) * (1 + belly * 8 * Math.exp(-(((y - 0.09) / 0.14) ** 2))))]);
    if (top === "hoodie") body.push([new THREE.TorusGeometry(0.082, 0.034, 9, 20, Math.PI * 1.35), look.shirt, at(0, 0.485, -0.012, { rx: Math.PI / 2 + 0.3, rz: Math.PI * 0.825 })]);
    if (["sweater", "hoodie", "jacket"].includes(top)) body.push([new THREE.TorusGeometry(0.142 * fat, 0.016, 7, 24), new THREE.Color(look.shirt).multiplyScalar(0.82), at(0, -0.045, 0, { rx: Math.PI / 2, sy: 0.72 })]);
    if (top === "aodai") body.push([new THREE.CylinderGeometry(0.054, 0.06, 0.04, 16, 1, true), look.shirt, at(0, 0.52, 0.004)]);
    if (top === "baba" && !sit) body.push([skirt([[0.144, 0], [0.156, -0.08], [0.16, -0.17]]), look.shirt, at(0, 0, 0, { sz: 0.78 })]);
    if (look.scarf) {
      body.push([new THREE.TorusGeometry(0.07, 0.024, 8, 18), look.scarf, at(0, 0.5, 0.008, { rx: Math.PI / 2 - 0.15 })]);
      body.push([pill(0.02, 0.1), look.scarf, at(0.045, 0.42, 0.108, { rz: 0.16, sz: 0.5, rx: -0.12 })]);
    }
    if (look.lanyard) {
      for (const s of [-1, 1]) body.push([new THREE.BoxGeometry(0.008, 0.2, 0.004), "#d8453f", at(s * 0.03, 0.4, 0.108, { rz: s * 0.3, rx: -0.12 })]);
      body.push([new THREE.BoxGeometry(0.06, 0.08, 0.006), "#ffffff", at(0, 0.27, 0.112)], [new THREE.BoxGeometry(0.06, 0.02, 0.007), "#2f7ab8", at(0, 0.298, 0.1125)]);
    }
    if (look.bag) {
      body.push([new THREE.TorusGeometry(0.2, 0.0075, 5, 30), look.bag, at(0, 0.22, 0, { rx: 0, ry: 0.0, rz: 0.6, sx: 0.8, sy: 1.25, sz: 1 }).premultiply(at(0, 0, 0, { rx: 0 }))]);
      body.push([new THREE.BoxGeometry(0.06, 0.13, 0.17), look.bag, at(0.2 * fat, -0.05, 0.02, { rz: 0.08 })], [new THREE.BoxGeometry(0.066, 0.06, 0.176), new THREE.Color(look.bag).multiplyScalar(0.8), at(0.2 * fat, -0.01, 0.02, { rz: 0.08 })]);
    }
    if (look.backpack) {
      const dark = new THREE.Color(look.backpack).multiplyScalar(0.72);
      body.push([pill(0.1, 0.16), look.backpack, at(0, 0.25, -0.165, { sx: 1.2, sz: 0.72 })], [pill(0.062, 0.08), dark, at(0, 0.17, -0.232, { sx: 1.25, sz: 0.5 })]);
      for (const s of [-1, 1]) body.push([new THREE.TorusGeometry(0.12, 0.013, 6, 16, Math.PI * 1.1), dark, at(s * 0.092, 0.33, -0.03, { ry: Math.PI / 2, rz: 0, sy: 1.25, sz: 1.3 })]);
    }
    if (look.jersey?.kit === "mu") {
      const { trim } = look.jersey;
      body.push([new THREE.CylinderGeometry(0.057, 0.088, 0.046, 24, 1, true, 0.3, Math.PI * 2 - 0.6), look.shirt, at(0, 0.5, 0.004)]);
      body.push([new THREE.CylinderGeometry(0.0785, 0.0885, 0.014, 24, 1, true, 0.3, Math.PI * 2 - 0.6), trim, at(0, 0.4855, 0.004)]);
      body.push([new THREE.TorusGeometry(0.087, 0.0025, 6, 30, Math.PI * 2 - 0.6), "#16161a", at(0, 0.479, 0.004, { rx: Math.PI / 2, rz: Math.PI / 2 + 0.3 })]);
    }
    if (look.jersey) for (const z of stripesOf(look.jersey)) for (const s of [-1, 1]) body.push([new THREE.CapsuleGeometry(0.0045, 0.072, 4, 8), look.jersey.trim, at(s * 0.12, 0.486 - z * z * 6, z, { rz: s * 1.31 })]);
    chest.add(bake(body));
    // Áo có hình: một lớp vải ôm ngoài thân, tay áo cũng lấy chung tấm vải nếu là hoa văn đều
    const woven = look.cloth && look.cloth.kind !== "print";
    const clothMat = (look.jersey || look.cloth || look.vest || ["hoodie", "jacket"].includes(top)) && rim(new THREE.MeshLambertMaterial({ map: clothMap(look), side: top === "dress" ? THREE.DoubleSide : THREE.FrontSide }));
    const drape = (parent, shape, sz = 1) => {
      const mesh = new THREE.Mesh(shape, clothMat);
      mesh.scale.z = sz;
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    if (clothMat) drape(chest, lathe(look.vest || top === "jacket" ? 1.045 : 1.015, -Math.PI / 2, Math.PI * 2, 32), look.vest || top === "jacket" ? 0.73 : 0.71);
    const flaps = [];
    if (top === "dress" && !sit) {
      const shape = skirt([[0.13, 0.03], [0.158, -0.08], [0.2, -0.24], [0.222, -0.34]], -Math.PI / 2);
      woven ? drape(hips, shape, 0.86) : hips.add(bake([[shape, look.shirt, at(0, 0, 0, { sz: 0.86 })]]));
    }
    if (top === "aodai" && !sit) for (const s of [1, -1]) {
      const flap = joint(hips, 0, 0, 0);
      flap.add(bake([[skirt([[0.144, 0.01], [0.15, -0.16], [0.166, -0.4], [0.176, -0.62]], s > 0 ? -1.15 : Math.PI - 1.15, 2.3), look.shirt, at(0, 0, 0, { sz: 0.78 })]]));
      flaps.push(flap);
    }

    // Tay
    const arms = [], fore = [], dark = new THREE.Color(look.shirt).multiplyScalar(0.82);
    for (const s of [-1, 1]) {
      const shoulder = joint(chest, s * 0.156 * wide, 0.42, 0);
      const sleeve = new THREE.CylinderGeometry(0.0565, long ? 0.046 : 0.056, long ? 0.23 : 0.15, 16);
      shoulder.add(bake([
        [orb(0.0575), look.sleeveless ? look.skin : look.shirt, at(0, -0.006, 0)],
        ...(look.sleeveless ? [] : [[sleeve.clone(), look.shirt, at(s * 0.002, long ? -0.12 : -0.085, 0)]]),
        [pill(look.sleeveless ? 0.042 : 0.037, 0.17), long ? look.shirt : look.skin, at(0, -0.14, 0)],
        ...(look.jersey ? [[new THREE.CylinderGeometry(0.0575, 0.0575, 0.014, 16), look.jersey.trim, at(s * 0.002, -0.155, 0)]] : []),
        ...(top === "polo" ? [[new THREE.CylinderGeometry(0.0572, 0.0572, 0.016, 16), dark, at(s * 0.002, -0.152, 0)]] : []),
        ...(look.jersey?.kit === "mu" ? [
          [new THREE.CylinderGeometry(0.0582, 0.0582, 0.004, 16), "#16161a", at(s * 0.002, -0.155, 0)],
          ...stripesOf(look.jersey).flatMap((z) => {
            const r = Math.sqrt(0.0585 ** 2 - z * z);
            return [
              [new THREE.TorusGeometry(r, 0.0045, 6, 10, Math.PI / 2), look.jersey.trim, at(0, -0.006, z, { ry: s < 0 ? Math.PI : 0 })],
              [new THREE.CapsuleGeometry(0.0045, 0.13, 4, 8), look.jersey.trim, at(s * r, -0.075, z)],
            ];
          }),
        ] : []),
      ]));
      if (woven && !look.sleeveless) {
        const uv = sleeve.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.36, uv.getY(i) * 0.4 + 0.3);
        drape(shoulder, sleeve.applyMatrix4(at(s * 0.002, long ? -0.12 : -0.085, 0, { sx: 1.02, sz: 1.02 })));
      }
      const elbow = joint(shoulder, 0, -0.245, 0);
      elbow.add(bake([
        [pill(long ? 0.036 : 0.033, 0.16), long ? look.shirt : look.skin, at(0, -0.1, 0)],
        ...(long ? [[new THREE.CylinderGeometry(0.0375, 0.0365, 0.03, 14), dark, at(0, -0.178, 0)]] : []),
        // Bàn tay: lòng bàn tay, bốn ngón khum lại, ngón cái
        [orb(0.036), look.skin, at(0, -0.216, 0.002, { sx: 0.72, sy: 1, sz: 0.98 })],
        ...[0, 1, 2, 3].map((i) => [pill(0.0092, 0.026), look.skin, at(-s * 0.005, -0.247 + Math.abs(i - 1.4) * 0.003, 0.021 - i * 0.0145, { rz: -s * 0.22 })]),
        look.thumbUp && s > 0 ? [pill(0.0125, 0.04), look.skin, at(-0.004, -0.212, 0.054, { rx: 1.45 })] : [pill(0.0105, 0.03), look.skin, at(-s * 0.012, -0.214, 0.038, { rx: 0.75 })],
      ]));
      if (woven && long) {
        const tube = new THREE.CylinderGeometry(0.037, 0.037, 0.16, 14, 1, true), uv = tube.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.26, uv.getY(i) * 0.3);
        drape(elbow, tube.applyMatrix4(at(0, -0.085, 0)));
      }
      arms.push(shoulder);
      fore.push(elbow);
    }

    // Chân. bare là mặc váy: cả chân để trần
    const thighs = [], shins = [], feet = [];
    const shoe = look.feet ?? "#33261f", sandal = shoe === "dep";
    for (const s of [-1, 1]) {
      const hip = joint(hips, s * 0.074 * wide, -0.04, 0);
      hip.add(bake([[pill((look.bare ? 0.056 : 0.07) * wide, 0.27), look.bare ? look.skin : look.pants, at(0, -0.18, 0)]]));
      const knee = joint(hip, 0, -0.375, 0);
      const bare = look.shorts || look.bare;
      knee.add(bake([
        [pill((bare ? 0.047 : 0.057) * wide, 0.25), bare ? look.skin : look.pants, at(0, -0.16, 0)],
        ...(look.shorts ? [[pill(0.064 * wide, 0.07), look.pants, at(0, 0, 0)]] : []),
        ...(bare && !sandal ? [[new THREE.CylinderGeometry(0.046, 0.043, 0.07, 14), "#f4f1ea", at(0, -0.29, 0)]] : []),
      ]));
      const ankle = joint(knee, 0, -0.33, 0);
      ankle.add(bake(sandal ? [
        [orb(0.05), look.skin, at(0, -0.04, 0.036, { sx: 0.86, sy: 0.5, sz: 1.85 })],
        [pill(0.045, 0.1), "#2c62b3", at(0, -0.066, 0.038, { rx: Math.PI / 2, sx: 1.08, sz: 0.2 })],
        ...[-1, 1].map((k) => [pill(0.0085, 0.06), "#1f4a8a", at(k * 0.02, -0.024, 0.07, { rx: 1.05, rz: k * 0.42 })]),
      ] : [
        [orb(0.055), shoe, at(0, -0.04, 0.036, { sx: 0.95, sy: 0.62, sz: 1.85 })],
        [pill(0.047, 0.105), "#e9e5da", at(0, -0.064, 0.038, { rx: Math.PI / 2, sx: 1.1, sz: 0.24 })],
        ...[0.05, 0.075].map((z) => [new THREE.BoxGeometry(0.036, 0.005, 0.009), "#f4f1ea", at(0, -0.009 - (z - 0.05) * 0.35, z, { rx: 0.3 })]),
      ]));
      thighs.push(hip);
      shins.push(knee);
      feet.push(ankle);
    }

    // Đầu
    const head = joint(chest, 0, 0.575, 0.006);
    const skull = joint(head, 0, 0.135 * headH, 0);
    if (look.kid) skull.scale.setScalar(1.28), (skull.position.y = 0.165);
    const faceMat = rim(new THREE.MeshLambertMaterial());
    const drawn = {};
    // Gương mặt nào cần tới mới vẽ: rest, shut (nhắm mắt), talk (há miệng), oh (giật mình)
    const faceMap = (kind) => {
      if (drawn[kind]) return drawn[kind];
      const cv = document.createElement("canvas");
      cv.width = cv.height = 512;
      const c = cv.getContext("2d");
      c.scale(2, 2);
      drawFace(c, look, kind === "shut" ? "shut" : "open", { talk: "talk", oh: "oh" }[kind] ?? "rest");
      const t = new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return (drawn[kind] = t);
    };
    faceMat.map = faceMap("rest");
    const face = new THREE.Mesh(headShape(look.face), faceMat);
    face.castShadow = true;
    skull.add(face);
    const grow = at(0, 0, 0, { sx: headW, sy: headH });
    const extra = [...hairParts(look).map(([s, c, m]) => [s, c, m.premultiply(grow)]), ...noseParts(face3.nose ?? ["nut", 1], headH).map(([s, m]) => [s, look.skin, m])];
    for (const s of [-1, 1]) {
      extra.push([orb(1, 10), look.skin, at(s * 0.13 * headW, -0.014, -0.004, { sx: 0.016, sy: 0.032, sz: 0.022 })]);
      if (face3.ears) extra.push([orb(0.0085, 8), face3.ears, at(s * 0.139 * headW, -0.05, 0.002)]);
    }
    if (look.glasses) {
      const r = look.round ? 0.037 : 0.034;
      for (const s of [-1, 1]) {
        extra.push([new THREE.TorusGeometry(r, 0.0042, 6, look.round ? 24 : 20), look.glasses, at(s * 0.043, -0.012, 0.139, { ry: s * 0.22, sy: look.round ? 1 : 0.82 })]);
        const a = s * 0.077, b = s * 0.134 * headW, long = Math.hypot(b - a, 0.13); // gọng: từ mép kính ra sau vành tai
        extra.push([new THREE.CylinderGeometry(0.003, 0.003, long, 5).rotateX(Math.PI / 2), look.glasses, at((a + b) / 2, -0.009, 0.067, { ry: Math.atan2(a - b, 0.13) })]);
      }
      extra.push([new THREE.CylinderGeometry(0.0035, 0.0035, 0.022, 5), look.glasses, at(0, -0.008, 0.149, { rz: Math.PI / 2 })]);
    }
    if (look.headband) extra.push([new THREE.TorusGeometry(0.139, 0.0065, 8, 30), look.headband, at(0, 0.072, -0.004, { rx: Math.PI / 2 + 0.14, sx: headW * 0.95, sy: 1.03, sz: 2.6 })]);
    const cap = look.capColor, half = [1, 22, 10, 0, Math.PI * 2, 0, Math.PI * 0.5];
    if (look.hat === "luoitrai") {
      extra.push([new THREE.SphereGeometry(...half), cap, at(0, 0.058, -0.008, { sx: 0.151 * headW, sy: 0.128, sz: 0.163, rx: -0.1 })]);
      extra.push([new THREE.CylinderGeometry(0.115, 0.115, 0.012, 24, 1, false, -1.35, 2.7), new THREE.Color(cap).multiplyScalar(0.8), at(0, 0.068, 0.115, { sx: 1.05, sz: 0.95, rx: 0.16 })]);
      extra.push([orb(0.013, 8), "#f2efe6", at(0, 0.186, -0.02)]);
    }
    if (look.hat === "taibeo") {
      extra.push([new THREE.CylinderGeometry(0.118, 0.15, 0.115, 24), cap, at(0, 0.115, -0.006, { sx: headW })]);
      extra.push([new THREE.CylinderGeometry(0.15, 0.235, 0.05, 28, 1, true), cap, at(0, 0.05, -0.004, { sx: headW })]);
      extra.push([new THREE.CylinderGeometry(0.147, 0.153, 0.024, 24, 1, true), "#3b3a2a", at(0, 0.078, -0.006, { sx: headW })]);
    }
    skull.add(bake(extra));
    if (look.hat === "nonla") {
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.21, 28, 1, true), new THREE.MeshLambertMaterial({ map: hatMap(), side: THREE.DoubleSide }));
      hat.position.set(0, 0.17 * headH, -0.01);
      hat.castShadow = true;
      skull.add(hat);
    }

    const p = { id, g, hips, chest, arms, fore, thighs, shins, feet, flaps, head, skull, faceMat, faceMap, wear, make: { sit, prop }, frame: look.kid ? { from: 1.62 * tall, to: 1.55 * tall, far: 1.5 } : { from: 1.53 * tall, to: 1.49 * tall, far: 1.62 }, sit, doing, talking: false, step: 0, phase: (id.length * 7 + id.charCodeAt(0)) % 10, blinkAt: 1 };
    if (prop) prop(p);
    return p;
  }

  // Thay đồ: dựng thân mới rồi lắp vào đúng chỗ người cũ đang đứng
  function dress(p, wear) {
    if (wear === p.wear) return;
    const { g, hips, chest, arms, fore, thighs, shins, feet, flaps, head, skull, faceMat, faceMap } = make(p.id, { ...p.make, wear });
    p.g.remove(p.hips);
    p.hips.traverse((o) => o.isMesh && (o.geometry.dispose(), o.material !== skinMat && (o.material.map?.dispose(), o.material.dispose())));
    for (const child of [...g.children]) p.g.add(child);
    Object.assign(p, { wear, hips, chest, arms, fore, thighs, shins, feet, flaps, head, skull, faceMat, faceMap });
  }

  // Tư thế: góc của từng khớp. Dấu trừ là đưa ra phía trước.
  const REST = { hip: 0.82, lean: 0, aL: [0.04, 0.09], aR: [0.04, 0.09], fL: -0.22, fR: -0.22, tL: 0, tR: 0, kL: 0, kR: 0, nod: 0, side: 0, twist: 0, sway: 0 };
  const SEAT = { hip: 0.56, tL: -1.3, tR: -1.3, kL: 1.3, kR: 1.3 };
  // Đứng lâu thì dồn sức qua một chân rồi đổi chân kia
  const shift = (t) => { const s = Math.tanh(Math.sin(t * 0.35) * 3); return { side: s * 0.035, sway: s * 0.018, kL: s > 0 ? s * 0.14 : 0, tL: s > 0 ? -s * 0.07 : 0, kR: s < 0 ? -s * 0.14 : 0, tR: s < 0 ? s * 0.07 : 0 }; };
  const POSES = {
    stand: (t) => ({ ...shift(t), aL: [0.04 + Math.sin(t) * 0.03, 0.09], aR: [0.04 - Math.sin(t) * 0.03, 0.09] }),
    sit: () => ({ ...SEAT, aL: [-0.55, 0.05], aR: [-0.55, 0.05], fL: -0.65, fR: -0.65 }),
    phone: (t) => ({ ...SEAT, lean: 0.16, aL: [-0.62, -0.16], aR: [-0.62, -0.16], fL: -1.45, fR: -1.45 + Math.sin(t * 7) * 0.02, nod: 0.36 }),
    tea: (t) => ({ ...SEAT, lean: 0.05, aL: [-0.5, 0.05], fL: -0.7, aR: [-0.6 - Math.max(0, Math.sin(t * 0.5) - 0.8) * 2, 0], fR: -1.3 - Math.max(0, Math.sin(t * 0.5) - 0.8) * 3 }),
    fan: (t) => ({ ...SEAT, aL: [-0.5, 0.06], fL: -0.7, aR: [-0.75, 0.05], fR: -1.75 + Math.sin(t * 5) * 0.2 }),
    wipe: (t) => ({ aL: [-0.5, -0.12], fL: -1.3, aR: [-0.62 + Math.sin(t * 4) * 0.06, -0.25], fR: -1.35 + Math.cos(t * 4) * 0.1, nod: 0.24, twist: Math.sin(t * 4) * 0.04 }),
    folder: (t) => ({ ...shift(t), aL: [-0.32, -0.2], fL: -1.75, aR: [0.02, 0.09], fR: -0.2 }),
    show: () => ({ aR: [-1.2, -0.08], fR: -0.55, aL: [0.03, 0.09] }),
    push: () => ({ aL: [-0.75, 0.05], aR: [-0.75, 0.05], fL: -0.7, fR: -0.7, lean: 0.08 }),
    cheer: (t) => ({ ...SEAT, aL: [-0.5, 0.06], fL: -0.7, aR: [-1.5 + Math.sin(t * 2) * 0.12, 0], fR: -0.7 }),
    // Giơ ngón cái, lâu lâu nhấn một cái
    thumb: (t) => ({ ...shift(t), aR: [-0.62, 0.02], fR: -1.12 + Math.max(0, Math.sin(t * 1.4) - 0.7) * 0.8, aL: [0.05, 0.14], nod: -0.03 }),
    wave: (t) => ({ ...shift(t), aR: [-0.35, 1.35], fR: -1.5 + Math.sin(t * 7) * 0.32, aL: [0.04, 0.1] }),
    sweep: (t) => ({ lean: 0.2, twist: Math.sin(t * 2.6) * 0.28, aL: [-0.75 + Math.sin(t * 2.6) * 0.1, -0.2], fL: -0.55, aR: [-0.5 + Math.sin(t * 2.6) * 0.16, -0.1], fR: -0.85, tL: -0.14, kL: 0.2, nod: 0.25 }),
    stir: (t) => ({ lean: 0.1, aL: [-0.35, 0.1], fL: -0.95, aR: [-0.7 + Math.sin(t * 3.4) * 0.09, -0.14 + Math.cos(t * 3.4) * 0.09], fR: -1.05, nod: 0.3 }),
    chop: (t) => ({ lean: 0.12, aL: [-0.6, -0.16], fL: -1.05, aR: [-0.62, -0.05], fR: -1.1 - Math.max(0, Math.sin(t * 7)) * 0.4, nod: 0.32 }),
    // Đùa giỡn: nhún nhún, hai tay vung lên
    play: (t) => { const b = Math.abs(Math.sin(t * 4.2)); return { hip: 0.76 + b * 0.1, tL: -0.3 * (1 - b), tR: -0.3 * (1 - b), kL: 0.6 * (1 - b), kR: 0.6 * (1 - b), aL: [-0.3, 0.7 + b * 0.8], aR: [-0.3, 0.7 + b * 0.8], fL: -0.5, fR: -0.5 }; },
    swing: (t) => ({ ...SEAT, tL: -1.45, tR: -1.45, kL: 0.95, kR: 0.95, aL: [-0.7, 0.24], aR: [-0.7, 0.24], fL: -1.7, fR: -1.7 }),
  };

  function animate(p, t, dt, eye) {
    const pose = { ...REST, ...POSES[p.doing](t + p.phase) };
    const k = Math.min(1, dt * 9);
    if (p.walking) {
      const run = p.running ? 1 : 0;
      p.step += dt * (p.stepRate ?? 7.5);
      const s = Math.sin(p.step), c = Math.cos(p.step);
      // Bước đi: chân co lên lúc đưa ra trước, hông lắc và xoay, vai xoay ngược lại hông
      Object.assign(pose, {
        tL: s * (0.46 + run * 0.2) - 0.06 - run * 0.14, tR: -s * (0.46 + run * 0.2) - 0.06 - run * 0.14,
        kL: 0.1 + Math.max(0, -c) * (0.8 + run * 0.7), kR: 0.1 + Math.max(0, c) * (0.8 + run * 0.7),
        hip: 0.795 + Math.cos(p.step * 2) * (0.012 + run * 0.022), side: c * 0.035, sway: c * 0.012, twist: s * (0.1 + run * 0.08), lean: pose.lean + 0.035 + run * 0.12,
      });
      if (p.doing !== "push") Object.assign(pose, run ? { aL: [-s * 0.75, 0.12], aR: [s * 0.75, 0.12], fL: -1.5, fR: -1.5 } : { aL: [-s * 0.4 + 0.03, 0.08], aR: [s * 0.4 + 0.03, 0.08], fL: -0.28 - Math.max(0, s) * 0.3, fR: -0.28 - Math.max(0, -s) * 0.3 });
    }
    if (p.talking && !p.walking) {
      pose.aR = [-0.5 + Math.sin(t * 2.3) * 0.16 + Math.sin(t * 3.7) * 0.07, -0.02];
      pose.fR = -1.25 + Math.sin(t * 3.1 + 1) * 0.24;
      if (Math.sin(t * 0.9) > 0.2 && !p.sit) (pose.aL = [-0.4 + Math.sin(t * 2.6) * 0.12, 0.02]), (pose.fL = -1.05 + Math.sin(t * 2.9) * 0.2);
      pose.nod += Math.sin(t * 2.7) * 0.05;
      pose.twist += Math.sin(t * 1.3) * 0.04;
    }
    const ease = (joint, axis, want, speed = k) => (joint.rotation[axis] += (want - joint.rotation[axis]) * speed);
    p.hips.position.y += (pose.hip - p.hips.position.y) * k;
    p.hips.position.x += (pose.sway - p.hips.position.x) * k;
    ease(p.hips, "z", -pose.side), ease(p.hips, "y", pose.twist * 0.6);
    ease(p.chest, "x", pose.lean), ease(p.chest, "z", pose.side * 1.5), ease(p.chest, "y", -pose.twist * 1.5);
    p.chest.scale.setScalar(1 + Math.sin(t * 1.7 + p.phase) * 0.006);
    [pose.aL, pose.aR].forEach(([x, z], i) => {
      ease(p.arms[i], "x", x);
      ease(p.arms[i], "z", (i ? 1 : -1) * z);
    });
    [pose.fL, pose.fR].forEach((x, i) => ease(p.fore[i], "x", x));
    [pose.tL, pose.tR].forEach((x, i) => (ease(p.thighs[i], "x", x), ease(p.thighs[i], "z", pose.side)));
    [pose.kL, pose.kR].forEach((x, i) => ease(p.shins[i], "x", x));
    // Bàn chân nằm phẳng theo mặt đất, lúc nhấc lên thì mũi chân chúi xuống
    p.feet.forEach((f, i) => { const down = p.thighs[i].rotation.x + p.shins[i].rotation.x; ease(f, "x", Math.max(-0.75, Math.min(0.55, -down + (p.walking ? Math.max(0, down) * 0.7 : 0))), Math.min(1, dt * 18)); });
    if (p.flaps.length) ease(p.flaps[0], "x", Math.min(p.thighs[0].rotation.x, p.thighs[1].rotation.x) * 0.75), ease(p.flaps[1], "x", Math.max(p.thighs[0].rotation.x, p.thighs[1].rotation.x) * 0.75);

    // Nhìn theo người chơi khi đứng gần, không thì lâu lâu ngó quanh
    let turn = p.walking ? 0 : Math.tanh(Math.sin(t * 0.31 + p.phase * 2) * 2.4) * 0.32, nod = pose.nod;
    if (eye) {
      const dx = eye.x - p.g.position.x, dz = eye.z - p.g.position.z, far = Math.hypot(dx, dz);
      if (far < 3.8 && !p.walking) {
        turn = Math.atan2(dx, dz) - p.g.rotation.y;
        turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        turn = Math.abs(turn) > 2.2 ? 0 : Math.max(-1.05, Math.min(1.05, turn));
        nod = p.talking || far < 2.4 ? -Math.atan2(eye.y - p.g.position.y - (p.hips.position.y + 0.7) * p.g.scale.y, far) * 0.8 - p.chest.rotation.x + (p.talking ? Math.sin(t * 2.7) * 0.05 : 0) : nod;
      }
    }
    p.head.rotation.y += (turn - p.chest.rotation.y - p.head.rotation.y) * Math.min(1, dt * 4.5);
    p.head.rotation.x += (nod - p.head.rotation.x) * Math.min(1, dt * 5);
    p.head.rotation.z = Math.sin(t * 0.8 + p.phase) * 0.025 - p.chest.rotation.z * 0.8;

    // Chớp mắt và mấp máy miệng
    if (t > p.blinkAt + 0.13) p.blinkAt = t + 1.6 + ((t * 977) % 1) * 3.4;
    const next = p.faceMap(p.shock > t ? "oh" : t > p.blinkAt ? "shut" : p.talking && Math.sin(t * 17) + Math.sin(t * 11.3) > 0 ? "talk" : "rest");
    if (p.faceMat.map !== next) p.faceMat.map = next;
  }

  return { make, dress, animate, bake, at, pill, orb };
})();
