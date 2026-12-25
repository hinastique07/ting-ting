// Những thứ nhỏ làm phố có sức sống: hơi nóng trên nồi nước lèo, lá với hoa phượng rụng, bướm, đom đóm,
// đàn cò bay ngang trời, diều trên kênh. Không thứ nào cản đường, chỉ để nhìn.
// Mỗi loại gom vào một lệnh vẽ duy nhất, và chỉ tính những gì ở gần người chơi.

function buildLife(scene, { steam, trees, garden }) {
  const PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a);
  const kinds = [], day = { time: "sang", rain: false };
  const near = (you, x, z, far) => Math.hypot(x - you.x, z - you.z) < far;
  const at = new THREE.Object3D();
  const place = (mesh, i, [x, y, z], [a, b, c] = [0, 0, 0], size = 1) => { at.position.set(x, y, z), at.rotation.set(a, b, c), at.scale.setScalar(size), at.updateMatrix(), mesh.setMatrixAt(i, at.matrix); };

  // Bộ gom: count bản sao của cùng một hình
  function flock(shape, material, count) {
    const mesh = new THREE.InstancedMesh(shape, material, count);
    mesh.frustumCulled = false; // các bản sao nằm rải rác, khung bao của một bản không đại diện được
    for (let i = 0; i < count; i++) place(mesh, i, [0, -50, 0]);
    scene.add(mesh);
    return mesh;
  }
  // Tấm phẳng từ danh sách điểm, có màu ở từng điểm
  function sheet(points, colors, faces) {
    const g = new THREE.BufferGeometry(), tone = new THREE.Color();
    g.setAttribute("position", new THREE.Float32BufferAttribute(points.flat(), 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors.flatMap((c) => tone.set(c).toArray()), 3));
    g.setIndex(faces), g.computeVertexNormals();
    return g;
  }
  const flat = (more) => new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...more });

  // Chấm mềm: hơi nước và đom đóm dùng chung một hình tròn mờ dần ra mép
  function dots(count, size, more) {
    const c = document.createElement("canvas"), p = c.getContext("2d");
    c.width = c.height = 64;
    const g = p.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#fff"), g.addColorStop(0.35, "rgba(255,255,255,.55)"), g.addColorStop(1, "rgba(255,255,255,0)");
    p.fillStyle = g, p.fillRect(0, 0, 64, 64);
    const shape = new THREE.BufferGeometry();
    shape.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(count * 3).fill(-50), 3));
    shape.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(count * 4), 4)); // số thứ tư là độ mờ
    const cloud = new THREE.Points(shape, new THREE.PointsMaterial({ size, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, vertexColors: true, ...more }));
    cloud.frustumCulled = false;
    scene.add(cloud);
    return { cloud, set: (i, x, y, z, r, g2, b, a) => (shape.attributes.position.setXYZ(i, x, y, z), shape.attributes.color.setXYZW(i, r, g2, b, a)), done: () => (shape.attributes.position.needsUpdate = shape.attributes.color.needsUpdate = true) };
  }

  // ---------- Hơi nóng ----------
  {
    const EACH = 9, puffs = dots(steam.length * EACH, 0.5);
    kinds.push((dt, t, you) => {
      steam.forEach(([x, y, z], s) => {
        const show = near(you, x, z, 16);
        for (let i = 0; i < EACH; i++) {
          const k = (t * 0.33 + i / EACH + s * 0.37) % 1;
          puffs.set(s * EACH + i, x + Math.sin(k * 5 + i * 2.1 + s) * (0.04 + k * 0.13), show ? y + k * 0.95 : -50, z + Math.cos(k * 4 + i * 1.7) * (0.04 + k * 0.1), 1, 1, 1, Math.sin(Math.min(1, k * 1.15) * PI) * 0.42);
        }
      });
      puffs.done();
    });
  }

  // ---------- Lá và hoa phượng rụng ----------
  {
    const N = 70, leaf = sheet([[0, 0, -0.07], [0.034, 0.008, 0], [0, 0, 0.07], [-0.034, 0.008, 0]], ["#ffffff", "#ffffff", "#e8e8e8", "#ffffff"], [0, 1, 2, 0, 2, 3]);
    const mesh = flock(leaf, flat({ vertexColors: true }), N), tone = new THREE.Color();
    const all = Array.from({ length: N }, () => ({ y: -1, rest: rnd(0, 7) }));
    const LA = ["#7fae45", "#c9b13e", "#9c7a35", "#5f9a3e"], HOA = ["#e8452f", "#f0683c", "#d83a34"];
    kinds.push((dt, t, you) => {
      const around = trees.filter(([x, z]) => near(you, x, z, 24));
      all.forEach((l, i) => {
        if (l.y <= 0.03 && (l.rest -= dt) < 0) {
          if (!around.length) return void (l.rest = rnd(1, 3));
          const [x, z, h, r, flower] = around[Math.floor(Math.random() * around.length)], a = rnd(0, PI * 2), d = Math.sqrt(Math.random()) * r;
          Object.assign(l, { x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, y: h + rnd(-0.3, 0.5), seed: rnd(0, 9), fall: rnd(0.42, 0.75), rest: rnd(5, 12) });
          const set = flower && Math.random() < 0.72 ? HOA : LA;
          mesh.setColorAt(i, tone.set(set[Math.floor(Math.random() * set.length)])), (mesh.instanceColor.needsUpdate = true);
        }
        if (l.seed === undefined) return;
        const flying = l.y > 0.03, swing = Math.sin(t * 2.2 + l.seed);
        if (flying) (l.y = Math.max(0.03, l.y - dt * l.fall)), (l.x += (swing * 0.42 + 0.12) * dt), (l.z += Math.cos(t * 1.7 + l.seed) * 0.3 * dt);
        place(mesh, i, [l.x, l.y, l.z], flying ? [swing * 0.8, l.seed + t * 0.9, Math.cos(t * 2 + l.seed) * 0.7] : [0, l.seed, 0], 1.7 * (l.rest < 0.6 && !flying ? Math.max(0, l.rest / 0.6) : 1));
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
  }

  // ---------- Bướm trên bồn hoa, ban ngày ----------
  {
    const wing = sheet([[0, 0, 0], [0.055, 0, -0.05], [0.075, 0, -0.012], [0.03, 0, 0.012], [0.052, 0, 0.046], [0.012, 0, 0.05]], ["#4a2a12", "#ffffff", "#ffffff", "#ffffff", "#ffffff", "#5a3517"], [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5]);
    const COLORS = ["#ffb52e", "#fff4d8", "#7db7ec", "#f58b3c"], N = garden.length * 4, mesh = flock(wing, flat({ vertexColors: true }), N * 2), tone = new THREE.Color();
    for (let i = 0; i < N * 2; i++) mesh.setColorAt(i, tone.set(COLORS[(i >> 1) % 4]));
    kinds.push((dt, t, you) => {
      const out = !day.rain && day.time !== "toi" && day.time !== "khuya";
      for (let i = 0; i < N; i++) {
        const [gx, gz, r] = garden[i % garden.length], k = t * 0.32 + i * 2.7, show = out && near(you, gx, gz, 22);
        const x = gx + Math.sin(k) * r + Math.sin(k * 3.3) * 0.25, z = gz + Math.cos(k * 1.27) * r, y = 1.3 + Math.sin(k * 2.3) * 0.28 + Math.sin(t * 9 + i) * 0.03;
        const turn = Math.atan2(Math.cos(k), -Math.sin(k * 1.27) * 1.27), flap = Math.abs(Math.sin(t * 11 + i)) * 1.25;
        for (const s of [0, 1]) {
          at.position.set(x, show ? y : -50, z), at.rotation.set(0, turn, s ? -flap : flap, "YXZ"), at.scale.set(s ? -1.9 : 1.9, 1.9, 1.9), at.updateMatrix();
          mesh.setMatrixAt(i * 2 + s, at.matrix);
        }
      }
      at.rotation.order = "XYZ";
      mesh.instanceMatrix.needsUpdate = true;
    });
  }

  // ---------- Đom đóm bờ kênh và sân trường, ban đêm ----------
  {
    const N = 84, bugs = dots(N, 0.3, { blending: THREE.AdditiveBlending });
    const home = Array.from({ length: N }, (_, i) => (i % 2 ? [rnd(-8, 26), rnd(-8.5, -3.4)] : [rnd(-20, 6), rnd(56, 72)]));
    kinds.push((dt, t) => {
      bugs.cloud.visible = !day.rain && (day.time === "toi" || day.time === "khuya");
      if (!bugs.cloud.visible) return;
      home.forEach(([x, z], i) => bugs.set(i, x + Math.sin(t * 0.3 + i) * 1.1, 0.9 + Math.sin(t * 0.5 + i * 1.9) * 0.55, z + Math.cos(t * 0.26 + i * 2) * 0.9, 0.85, 1, 0.35, Math.max(0, Math.sin(t * 1.4 + i * 2.4)) ** 2));
      bugs.done();
    });
  }

  // ---------- Đàn cò bay xếp chữ V, lâu lâu mới có một đàn ----------
  {
    const N = 9, wing = sheet([[0, 0, -0.16], [0.75, 0.1, -0.2], [1.35, 0.04, 0.02], [0.72, 0.06, 0.14], [0, 0, 0.2]], ["#ffffff", "#ffffff", "#3b3f45", "#f0f0ee", "#ffffff"], [0, 1, 4, 1, 3, 4, 1, 2, 3]);
    const body = new THREE.SphereGeometry(0.12, 8, 6).scale(1, 0.85, 3.4), neck = new THREE.ConeGeometry(0.05, 0.5, 6).rotateX(PI / 2).translate(0, 0.02, 0.62);
    const wings = flock(wing, flat({ vertexColors: true }), N * 2), bodies = flock(body, flat({ color: "#ffffff" }), N), beaks = flock(neck, flat({ color: "#d9a23c" }), N);
    let far = -30;
    kinds.push((dt, t) => {
      const out = !day.rain && day.time !== "khuya", all = [wings, bodies, beaks];
      for (const m of all) m.visible = out;
      if (!out) return;
      far = far > 190 ? -130 : far + dt * 5.5; // bay hết trời rồi quay lại từ đầu kia
      for (let i = 0; i < N; i++) {
        const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, x = far - row * 2.3, z = 20 + far * 0.25 + side * row * 1.7, y = 31 + Math.sin(t * 0.6 + i) * 0.5, turn = PI / 2 - 0.24;
        const flap = Math.sin(t * 4.2 - row * 0.5) * 0.5 + 0.12;
        place(bodies, i, [x, y, z], [0, turn, 0]), place(beaks, i, [x, y, z], [0, turn, 0]);
        for (const s of [0, 1]) {
          at.position.set(x, y, z), at.rotation.set(0, turn, s ? -flap : flap, "YXZ"), at.scale.set(s ? -1 : 1, 1, 1), at.updateMatrix();
          wings.setMatrixAt(i * 2 + s, at.matrix);
        }
        at.rotation.order = "XYZ";
      }
      for (const m of all) m.instanceMatrix.needsUpdate = true;
    });
  }

  // ---------- Diều: người thả đứng khuất sau mái trường và bên kia kênh ----------
  {
    const KITES = [[6, 88, -10, 25, 66, "#d8453f", "#ffd45c"], [-18, 90, -30, 29, 70, "#2f7fc0", "#ffffff"], [10, -30, 2, 24, -14, "#f2912e", "#7a3fa0"]];
    const kites = KITES.map(([ax, az, x, y, z, a, b], n) => {
      const g = new THREE.Group(), body = new THREE.Mesh(sheet([[0, 1.05, 0], [0.78, 0.25, 0.1], [0, -1.05, 0], [-0.78, 0.25, 0.1], [0, 0.25, -0.12]], [a, b, a, b, "#ffffff"], [0, 4, 1, 1, 4, 2, 2, 4, 3, 3, 4, 0]), flat({ vertexColors: true }));
      const TAIL = 16, tail = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(TAIL * 6), 3));
      tail.setIndex(Array.from({ length: TAIL - 1 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat());
      const ribbon = new THREE.Mesh(tail, new THREE.MeshBasicMaterial({ color: b, side: THREE.DoubleSide }));
      const string = new THREE.Line(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(14 * 3), 3)), new THREE.LineBasicMaterial({ color: "#e9ecec", transparent: true, opacity: 0.45 }));
      ribbon.frustumCulled = string.frustumCulled = false;
      g.add(body), scene.add(g, ribbon, string);
      return (t) => {
        const px = x + Math.sin(t * 0.35 + n * 2) * 2.4, py = y + Math.sin(t * 0.6 + n) * 1.1, pz = z + Math.cos(t * 0.28 + n) * 1.4;
        g.position.set(px, py, pz), g.rotation.set(-0.5, Math.atan2(ax - px, az - pz), Math.sin(t * 0.9 + n) * 0.28);
        const p = tail.attributes.position, s = string.geometry.attributes.position;
        for (let i = 0; i < TAIL; i++) {
          const k = i / (TAIL - 1), tx = px + Math.sin(t * 2.6 - i * 0.6 + n) * k * 0.5 + k * 0.9, ty = py - 1 - k * 3.4, tz = pz + Math.cos(t * 2.1 - i * 0.5) * k * 0.3;
          p.setXYZ(i * 2, tx - 0.055, ty, tz), p.setXYZ(i * 2 + 1, tx + 0.055, ty, tz);
        }
        for (let i = 0; i < 14; i++) { const k = i / 13; s.setXYZ(i, px + (ax - px) * k, py + (4 - py) * k - Math.sin(k * PI) * 2.2, pz + (az - pz) * k); } // dây võng xuống giữa chừng
        p.needsUpdate = s.needsUpdate = true;
        return [g, ribbon, string];
      };
    });
    kinds.push((dt, t) => {
      const out = !day.rain && (day.time === "sang" || day.time === "chieu");
      for (const fly of kites) for (const m of fly(t)) m.visible = out;
    });
  }

  return { day, update: (dt, t, you) => kinds.forEach((move) => move(dt, t, you)) };
}
