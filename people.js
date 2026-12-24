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
      tone.set(color);
      for (let i = 0; i < p.count; i++) out.color.push(tone.r, tone.g, tone.b);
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
      [new THREE.TorusGeometry(0.056, 0.013, 7, 16), look.apron ? "#cfc9b8" : look.shirt, at(0, 0.503, 0.004, { rx: Math.PI / 2, sz: 1 })],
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
    if (!look.apron && !look.tie && !look.blank) for (const y of [0.1, 0.2, 0.3, 0.4]) body.push([orb(0.008, 6), "#f4efe4", at(0, y, 0.7 * (y < 0.25 ? 0.137 * slim : 0.156 * slim) + 0.001)]);
    chest.add(bake(body));

    // Tay
    const arms = [], fore = [];
    for (const s of [-1, 1]) {
      const shoulder = joint(chest, s * 0.156, 0.42, 0);
      shoulder.add(bake([
        [orb(0.0575), look.shirt, at(0, -0.006, 0)],
        [new THREE.CylinderGeometry(0.0565, look.long ? 0.046 : 0.056, look.long ? 0.23 : 0.15, 16), look.shirt, at(s * 0.002, look.long ? -0.12 : -0.085, 0)],
        [pill(0.037, 0.17), look.long ? look.shirt : look.skin, at(0, -0.14, 0)],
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
      p.step += dt * 7.5;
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
