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

  // Khối đầu: quả cầu bóp nhỏ dần về cằm. Mặt được chiếu phẳng từ phía trước.
  function headShape() {
    const g = new THREE.SphereGeometry(1, 30, 22);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const low = Math.max(0, -y);
      x *= (1 - 0.24 * low * low) * 0.131;
      z *= (1 - 0.14 * low * low) * 0.14;
      y *= 0.158;
      p.setXYZ(i, x, y, z);
      if (z > -0.01) uv.setXY(i, 0.5 + x / 0.3, 0.5 + y / 0.34);
      else uv.setXY(i, 0.03, 0.4);
    }
    g.computeVertexNormals();
    return g;
  }
  const HEAD = headShape();

  // Tóc: vài mảnh vỏ cầu ôm đầu, thêm búi, lọn, mái tùy kiểu
  function hairParts(look) {
    const list = [];
    const h = look.hair;
    const shell = (from, len, top, tall, [sx, sy, sz], y = 0, z = 0, rx = 0) =>
      list.push([new THREE.SphereGeometry(1, 24, 14, from, len, top, tall), h, at(0, y, z, { sx, sy, sz, rx })]);
    const PI = Math.PI;
    const blob = (x, y, z, sx, sy, sz, rz = 0, rx = 0) => list.push([orb(1), h, at(x, y, z, { sx, sy, sz, rz, rx })]);
    shell(0, PI * 2, 0, PI * 0.5, [0.141, 0.168, 0.153], 0.004, -0.007, -0.34); // chỏm
    if (["short", "neat", "messy", "bun"].includes(look.style)) shell(PI - 0.12, PI + 0.24, PI * 0.3, PI * 0.34, [0.14, 0.162, 0.15], 0.002, -0.006);
    if (look.style === "neat") {
      // Tóc rẽ ngôi: từng lọn vuốt sang một bên
      for (const [x, y, z, sx, rz] of [[0.075, 0.118, 0.072, 0.062, -0.62], [0.045, 0.136, 0.082, 0.07, -0.42], [0.008, 0.148, 0.078, 0.076, -0.24], [0.02, 0.165, 0.04, 0.09, -0.16], [0.01, 0.17, -0.01, 0.1, -0.08]]) blob(x, y, z, sx, 0.026, 0.046, rz, 0.2);
      blob(-0.07, 0.122, 0.074, 0.052, 0.03, 0.045, 0.72, 0.2);
      blob(-0.105, 0.085, 0.05, 0.03, 0.05, 0.05, 0.3);
      for (const s of [-1, 1]) blob(s * 0.13, 0.035, 0.022, 0.014, 0.045, 0.03);
    }
    if (look.style === "short") {
      blob(0, 0.108, 0.012, 0.128, 0.076, 0.118, 0, 0.1);
      for (const [x, y, z, sx, rz] of [[-0.066, 0.108, 0.07, 0.056, 0.5], [0.066, 0.108, 0.07, 0.056, -0.5], [-0.02, 0.122, 0.088, 0.062, 0.12], [0.035, 0.12, 0.086, 0.056, -0.2]]) blob(x, y, z, sx, 0.034, 0.046, rz, 0.24);
      for (const s of [-1, 1]) blob(s * 0.13, 0.03, 0.02, 0.013, 0.04, 0.03);
    }
    if (look.style === "messy") {
      for (const [x, y, z, rz, rx, s] of [[-0.09, 0.115, 0.075, 0.7, 0.9, 1], [-0.045, 0.135, 0.095, 0.3, 1.2, 1.1], [0.005, 0.14, 0.1, -0.1, 1.25, 1.15], [0.055, 0.13, 0.092, -0.45, 1.1, 1.05], [0.098, 0.108, 0.06, -0.9, 0.8, 0.9], [-0.05, 0.178, 0.01, 0.35, 0.15, 0.9], [0.03, 0.185, -0.01, -0.2, -0.1, 1], [0.085, 0.165, -0.03, -0.7, -0.3, 0.85], [0, 0.165, -0.085, 0, -0.8, 0.9]])
        list.push([new THREE.ConeGeometry(0.036 * s, 0.09 * s, 9), h, at(x, y, z, { rz, rx })]);
      for (const [x, y, z, rz, rx] of [[-0.115, 0.075, 0.05, 1.5, 0.6], [0.12, 0.07, 0.045, -1.5, 0.6], [-0.02, 0.112, 0.118, 0.15, 1.9], [0.04, 0.108, 0.115, -0.25, 1.9], [-0.078, 0.095, 0.1, 0.5, 1.8], [-0.03, 0.17, 0.05, 0.2, 0.7], [0.04, 0.17, 0.05, -0.25, 0.7], [-0.09, 0.15, -0.04, 0.8, -0.2]])
        list.push([new THREE.ConeGeometry(0.034, 0.1, 9), h, at(x, y, z, { rz, rx })]);
      for (const s of [-1, 1]) blob(s * 0.13, 0.03, 0.02, 0.013, 0.045, 0.032);
    }
    if (look.style === "bun") {
      blob(0, 0.105, -0.155, 0.064, 0.06, 0.056);
      blob(0.052, 0.115, 0.074, 0.076, 0.034, 0.05, -0.5, 0.25);
      blob(-0.052, 0.115, 0.074, 0.076, 0.034, 0.05, 0.5, 0.25);
    }
    if (look.style === "long") {
      shell(PI - 0.4, PI + 0.8, PI * 0.25, PI * 0.42, [0.148, 0.17, 0.16], 0, -0.008);
      list.push([pill(0.1, 0.24), h, at(0, -0.13, -0.095, { sx: 1.18, sz: 0.55 })]);
      for (const s of [-1, 1]) list.push([pill(0.026, 0.2), h, at(s * 0.126, -0.06, 0.035, { rz: s * 0.07 })]);
      blob(0.06, 0.112, 0.082, 0.08, 0.03, 0.045, -0.62, 0.2);
      blob(-0.07, 0.105, 0.078, 0.066, 0.03, 0.045, 0.75, 0.2);
    }
    if (look.style === "bob") {
      shell(PI - 0.5, PI + 1, PI * 0.2, PI * 0.5, [0.156, 0.172, 0.166], -0.004, -0.008);
      shell(PI / 2 - 0.95, 1.9, PI * 0.2, PI * 0.21, [0.143, 0.17, 0.153], -0.006, 0);
      for (const s of [-1, 1]) blob(s * 0.128, -0.055, 0.02, 0.03, 0.085, 0.066);
    }
    if (look.style === "curly") {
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
  // Áo đấu quấn quanh thân. Vẽ nét gấp đôi để huy hiệu nhìn gần vẫn rõ
  function jerseyMap({ shirt, jersey }) {
    const cv = document.createElement("canvas");
    cv.width = 2048;
    cv.height = 1280;
    const c = cv.getContext("2d");
    c.scale(2, 2);
    c.fillStyle = shirt;
    c.fillRect(0, 0, 1024, 640);
    c.textAlign = "center";
    KITS[jersey.kit](c, jersey, shirt, (text, x, y, size) => {
      c.font = `900 ${size}px "Segoe UI", system-ui, sans-serif`;
      c.textBaseline = "alphabetic";
      c.fillStyle = jersey.ink;
      c.fillText(text, x, y, 330);
    });
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  function make(id, { sit = false, doing = sit ? "sit" : "stand", prop } = {}) {
    const look = LOOKS[id];
    const g = new THREE.Group();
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
    const line = [[0.002, -0.07], [0.12, -0.065], [0.143, 0], [0.128 * slim, 0.14], [0.15 * slim, 0.32], [0.153, 0.41], [0.115, 0.475], [0.056, 0.505], [0.05, 0.5]];
    const lathe = (scale, from = 0, long = Math.PI * 2, sides = 20) =>
      new THREE.LatheGeometry(line.slice(1, -1).map(([r, y]) => new THREE.Vector2(r * scale, y)), sides, from, long);
    const body = [
      [new THREE.LatheGeometry(line.map(([r, y]) => new THREE.Vector2(r, y)), 20), look.shirt, at(0, 0, 0, { sz: 0.7 })],
      [new THREE.CylinderGeometry(0.046, 0.05, 0.12, 12), look.skin, at(0, 0.53, 0.004)],
      [new THREE.TorusGeometry(0.056, 0.013, 7, 16), look.apron ? "#cfc9b8" : look.jersey && look.jersey.kit !== "mu" ? look.jersey.trim : look.shirt, at(0, 0.503, 0.004, { rx: Math.PI / 2, sz: 1 })],
      [orb(0.13), look.pants, at(0, -0.045, 0, { sx: 1.04, sy: 0.62, sz: 0.76 })],
      // Cầu vai: nối thân với hai tay áo cho liền dáng
      [new THREE.CapsuleGeometry(0.061, 0.25, 8, 18), look.shirt, at(0, 0.42, -0.002, { rz: Math.PI / 2, sz: 1.16 })],
    ];
    if (look.apron) {
      body.push([lathe(1.07, -1.05, 2.1, 12), look.apron, at(0, -0.05, 0, { sz: 0.74, sy: 0.86 })]);
      body.push([new THREE.BoxGeometry(0.11, 0.055, 0.012), "#1a4d45", at(0, 0.09, 0.105)]);
      for (const s of [-1, 1]) body.push([new THREE.BoxGeometry(0.018, 0.15, 0.012), look.apron, at(s * 0.065, 0.42, 0.098, { rx: -0.42, rz: s * 0.16 })]);
    }
    if (look.tie) {
      body.push([new THREE.BoxGeometry(0.03, 0.22, 0.012), look.tie, at(0, 0.32, 0.112, { rx: 0.04 })]);
      body.push([orb(0.02, 8), look.tie, at(0, 0.45, 0.095)]);
    }
    if (!look.apron && !look.tie && !look.blank && !look.jersey) for (const y of [0.1, 0.2, 0.3, 0.4]) body.push([orb(0.008, 6), "#f4efe4", at(0, y, 0.7 * (y < 0.25 ? 0.137 * slim : 0.156 * slim) + 0.001)]);
    if (look.jersey?.kit === "mu") {
      const { trim } = look.jersey;
      body.push([new THREE.CylinderGeometry(0.057, 0.088, 0.046, 24, 1, true, 0.3, Math.PI * 2 - 0.6), look.shirt, at(0, 0.5, 0.004)]);
      body.push([new THREE.CylinderGeometry(0.0785, 0.0885, 0.014, 24, 1, true, 0.3, Math.PI * 2 - 0.6), trim, at(0, 0.4855, 0.004)]);
      body.push([new THREE.TorusGeometry(0.087, 0.0025, 6, 30, Math.PI * 2 - 0.6), "#16161a", at(0, 0.479, 0.004, { rx: Math.PI / 2, rz: Math.PI / 2 + 0.3 })]);
    }
    if (look.jersey) for (const z of stripesOf(look.jersey)) for (const s of [-1, 1]) body.push([new THREE.CapsuleGeometry(0.0045, 0.072, 4, 8), look.jersey.trim, at(s * 0.12, 0.486 - z * z * 6, z, { rz: s * 1.31 })]);
    chest.add(bake(body));
    if (look.jersey) {
      const cloth = new THREE.Mesh(lathe(1.015, -Math.PI / 2, Math.PI * 2, 32), rim(new THREE.MeshLambertMaterial({ map: jerseyMap(look) })));
      cloth.scale.z = 0.71;
      cloth.receiveShadow = true;
      chest.add(cloth);
    }

    // Tay
    const arms = [], fore = [];
    for (const s of [-1, 1]) {
      const shoulder = joint(chest, s * 0.156, 0.42, 0);
      shoulder.add(bake([
        [orb(0.0575), look.shirt, at(0, -0.006, 0)],
        [new THREE.CylinderGeometry(0.0565, look.long ? 0.046 : 0.056, look.long ? 0.23 : 0.15, 16), look.shirt, at(s * 0.002, look.long ? -0.12 : -0.085, 0)],
        [pill(0.037, 0.17), look.long ? look.shirt : look.skin, at(0, -0.14, 0)],
        ...(look.jersey ? [[new THREE.CylinderGeometry(0.0575, 0.0575, 0.014, 16), look.jersey.trim, at(s * 0.002, -0.155, 0)]] : []),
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
      const elbow = joint(shoulder, 0, -0.245, 0);
      elbow.add(bake([
        [pill(0.034, 0.16), look.long ? look.shirt : look.skin, at(0, -0.1, 0)],
        [orb(0.04), look.skin, at(0, -0.225, 0.004, { sx: 0.75, sy: 1.15 })],
        [pill(0.011, 0.03), look.skin, at(-s * 0.012, -0.215, 0.034, { rx: 0.5 })],
      ]));
      arms.push(shoulder);
      fore.push(elbow);
    }

    // Chân
    const thighs = [], shins = [];
    for (const s of [-1, 1]) {
      const hip = joint(hips, s * 0.074, -0.04, 0);
      hip.add(bake([[pill(0.07, 0.27), look.pants, at(0, -0.18, 0)]]));
      const knee = joint(hip, 0, -0.375, 0);
      const bare = look.shorts;
      knee.add(bake([
        [pill(bare ? 0.047 : 0.057, 0.25), bare ? look.skin : look.pants, at(0, -0.16, 0)],
        [orb(0.055), bare ? "#2c62b3" : "#33261f", at(0, -0.372, 0.036, { sx: 0.95, sy: 0.62, sz: 1.85 })],
        ...(bare ? [[pill(0.064, 0.07), look.pants, at(0, -0.0, 0)]] : []),
      ]));
      thighs.push(hip);
      shins.push(knee);
    }

    // Đầu
    const head = joint(chest, 0, 0.575, 0.006);
    const skull = joint(head, 0, 0.135, 0);
    const faces = {};
    const faceMat = rim(new THREE.MeshLambertMaterial());
    const paintFace = (eyes, mouth) => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 256;
      drawFace(cv.getContext("2d"), look, eyes, mouth);
      const t = new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    };
    faces.rest = paintFace("open", "rest");
    faces.shut = paintFace("shut", "rest");
    faces.talk = paintFace("open", "talk");
    faceMat.map = faces.rest;
    const face = new THREE.Mesh(HEAD, faceMat);
    face.castShadow = true;
    skull.add(face);
    const extra = [...hairParts(look), [orb(1, 10), look.skin, at(0, -0.03, 0.139, { sx: 0.014, sy: 0.02, sz: 0.016 })]];
    for (const s of [-1, 1]) extra.push([orb(1, 10), look.skin, at(s * 0.13, -0.014, -0.004, { sx: 0.016, sy: 0.032, sz: 0.022 })]);
    if (look.glasses) {
      for (const s of [-1, 1]) {
        extra.push([new THREE.TorusGeometry(0.034, 0.0042, 6, 20), "#23272c", at(s * 0.043, -0.012, 0.137, { ry: s * 0.22 })]);
        extra.push([new THREE.CylinderGeometry(0.003, 0.003, 0.13, 5), "#23272c", at(s * 0.108, -0.01, 0.068, { rx: Math.PI / 2, rz: -s * 0.42 })]);
      }
      extra.push([new THREE.CylinderGeometry(0.0035, 0.0035, 0.022, 5), "#23272c", at(0, -0.008, 0.147, { rz: Math.PI / 2 })]);
    }
    skull.add(bake(extra));
    if (look.hat) {
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.21, 28, 1, true), new THREE.MeshLambertMaterial({ map: hatMap(), side: THREE.DoubleSide }));
      hat.position.set(0, 0.17, -0.01);
      hat.castShadow = true;
      skull.add(hat);
    }

    const p = { id, g, hips, chest, arms, fore, thighs, shins, head, skull, faceMat, faces, sit, doing, talking: false, step: 0, phase: (id.length * 7 + id.charCodeAt(0)) % 10, blinkAt: 1 };
    if (prop) prop(p);
    return p;
  }

  // Tư thế: góc của từng khớp. Dấu trừ là đưa ra phía trước.
  const REST = { hip: 0.82, lean: 0, aL: [0.04, 0.09], aR: [0.04, 0.09], fL: -0.22, fR: -0.22, tL: 0, tR: 0, kL: 0, kR: 0, nod: 0 };
  const SEAT = { hip: 0.56, tL: -1.3, tR: -1.3, kL: 1.3, kR: 1.3 };
  const POSES = {
    stand: (t) => ({ aL: [0.04 + Math.sin(t) * 0.03, 0.09], aR: [0.04 - Math.sin(t) * 0.03, 0.09] }),
    sit: () => ({ ...SEAT, aL: [-0.55, 0.05], aR: [-0.55, 0.05], fL: -0.65, fR: -0.65 }),
    phone: (t) => ({ ...SEAT, lean: 0.16, aL: [-0.62, -0.16], aR: [-0.62, -0.16], fL: -1.45, fR: -1.45 + Math.sin(t * 7) * 0.02, nod: 0.36 }),
    tea: (t) => ({ ...SEAT, lean: 0.05, aL: [-0.5, 0.05], fL: -0.7, aR: [-0.6 - Math.max(0, Math.sin(t * 0.5) - 0.8) * 2, 0], fR: -1.3 - Math.max(0, Math.sin(t * 0.5) - 0.8) * 3 }),
    fan: (t) => ({ ...SEAT, aL: [-0.5, 0.06], fL: -0.7, aR: [-0.75, 0.05], fR: -1.75 + Math.sin(t * 5) * 0.2 }),
    wipe: (t) => ({ aL: [-0.5, -0.12], fL: -1.3, aR: [-0.62 + Math.sin(t * 4) * 0.06, -0.25], fR: -1.35 + Math.cos(t * 4) * 0.1, nod: 0.24 }),
    folder: () => ({ aL: [-0.32, -0.2], fL: -1.75, aR: [0.02, 0.09], fR: -0.2 }),
    show: () => ({ aR: [-1.2, -0.08], fR: -0.55, aL: [0.03, 0.09] }),
    push: () => ({ aL: [-0.75, 0.05], aR: [-0.75, 0.05], fL: -0.7, fR: -0.7, lean: 0.08 }),
    cheer: (t) => ({ ...SEAT, aL: [-0.5, 0.06], fL: -0.7, aR: [-1.5 + Math.sin(t * 2) * 0.12, 0], fR: -0.7 }),
  };

  function animate(p, t, dt, eye) {
    const pose = { ...REST, ...POSES[p.doing](t + p.phase) };
    const k = Math.min(1, dt * 9);
    if (p.walking) {
      p.step += dt * (p.stepRate ?? 7.5);
      const s = Math.sin(p.step);
      Object.assign(pose, { tL: s * 0.5, tR: -s * 0.5, kL: Math.max(0, -Math.cos(p.step)) * 0.85, kR: Math.max(0, Math.cos(p.step)) * 0.85, hip: 0.8 + Math.abs(Math.cos(p.step)) * 0.022 });
      if (p.doing !== "push") Object.assign(pose, { aL: [-s * 0.45, 0.08], aR: [s * 0.45, 0.08] });
    }
    if (p.talking && !p.walking) {
      pose.aR = [-0.55 + Math.sin(t * 3.1) * 0.2, -0.02];
      pose.fR = -1.25 + Math.sin(t * 4.3) * 0.28;
      pose.nod += Math.sin(t * 2.7) * 0.05;
    }
    const ease = (joint, axis, want) => (joint.rotation[axis] += (want - joint.rotation[axis]) * k);
    p.hips.position.y += (pose.hip - p.hips.position.y) * k;
    ease(p.chest, "x", pose.lean);
    p.chest.scale.setScalar(1 + Math.sin(t * 1.7 + p.phase) * 0.006);
    [pose.aL, pose.aR].forEach(([x, z], i) => {
      ease(p.arms[i], "x", x);
      ease(p.arms[i], "z", (i ? 1 : -1) * z);
    });
    [pose.fL, pose.fR].forEach((x, i) => ease(p.fore[i], "x", x));
    [pose.tL, pose.tR].forEach((x, i) => ease(p.thighs[i], "x", x));
    [pose.kL, pose.kR].forEach((x, i) => ease(p.shins[i], "x", x));

    // Nhìn theo người chơi khi đứng gần
    let turn = 0, nod = pose.nod;
    if (eye) {
      const dx = eye.x - p.g.position.x, dz = eye.z - p.g.position.z, far = Math.hypot(dx, dz);
      if (far < 3.8 && !p.walking) {
        turn = Math.atan2(dx, dz) - p.g.rotation.y;
        turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        turn = Math.abs(turn) > 2.2 ? 0 : Math.max(-1.05, Math.min(1.05, turn));
        nod = p.talking || far < 2.4 ? -Math.atan2(eye.y - p.g.position.y - p.hips.position.y - 0.7, far) * 0.8 - p.chest.rotation.x + (p.talking ? Math.sin(t * 2.7) * 0.05 : 0) : nod;
      }
    }
    p.head.rotation.y += (turn - p.head.rotation.y) * Math.min(1, dt * 5);
    p.head.rotation.x += (nod - p.head.rotation.x) * Math.min(1, dt * 5);
    p.head.rotation.z = Math.sin(t * 0.8 + p.phase) * 0.025;

    // Chớp mắt và mấp máy miệng
    if (t > p.blinkAt + 0.13) p.blinkAt = t + 1.6 + ((t * 977) % 1) * 3.4;
    const blink = t > p.blinkAt;
    const next = blink ? p.faces.shut : p.talking && Math.sin(t * 17) + Math.sin(t * 11.3) > 0 ? p.faces.talk : p.faces.rest;
    if (p.faceMat.map !== next) p.faceMat.map = next;
  }

  return { make, animate, bake, at, pill, orb };
})();
