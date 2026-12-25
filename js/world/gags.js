// Trò lầy trong xóm: ghế và dép đá văng được, vỏ chuối, vịt cao su, gà trống, chó tha dép, xe máy hú còi.
// Không ảnh hưởng tới luật chơi. Mỗi lần có trò thì gọi tell(kind), play.js lo phần chữ hiện ra.

function makeGags(scene, { me, solids, dog, tell, crowd, cars }) {
  const { M, dye, makeBatch, R, paint } = Scenery;
  const { bake, at, pill, orb } = People;
  const PI = Math.PI;
  const loose = []; // những món văng được

  // ---------- Vật văng ----------
  // half: nửa chiều cao, để món nằm đúng trên mặt đất. snap: nằm yên thì xoay về bội số góc này (0 là lăn tròn)
  function item(kind, x, z, { half, reach, snap, bounce = 0.35, drag = 3.2 }, build, turn = 0) {
    const g = new THREE.Group();
    g.position.set(x, half, z);
    g.rotation.y = turn;
    scene.add(g);
    const batch = makeBatch(g);
    build(batch);
    batch.flush();
    const it = { kind, g, half, reach, snap, bounce, drag, vx: 0, vy: 0, vz: 0, sx: 0, sz: 0, awake: false, held: false };
    loose.push(it);
    return it;
  }
  const stool = (x, z, mat) =>
    item("ghe", x, z, { half: 0.21, reach: 0.18, snap: PI / 2 }, (m) => {
      m.box(mat, 0, 0.19, 0, 0.31, 0.035, 0.31);
      m.box(mat, 0, 0.14, 0, 0.27, 0.05, 0.27);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.box(mat, a * 0.13, -0.21, b * 0.13, 0.045, 0.37, 0.045, { rz: a * 0.09, rx: -b * 0.09 });
    });
  const sandal = (x, z, color, turn) =>
    item("dep", x, z, { half: 0.02, reach: 0.12, snap: PI, bounce: 0.2, drag: 4 }, (m) => {
      m.add(dye("cloth", color), new THREE.CapsuleGeometry(0.048, 0.15, 4, 14), m.place(0, 0, 0, PI / 2).multiply(new THREE.Matrix4().makeScale(1, 1, 0.32)));
      for (const s of [-1, 1]) m.rod(M.trang, [0, 0.03, 0.07], [s * 0.042, 0.018, -0.02], 0.007, 6);
    }, turn);
  [[0.75, 29.2], [1.35, 29.95], [2.0, 29.35]].forEach(([x, z]) => stool(x, z, M.do));
  for (const [x, z] of [[3.5, 9.4], [3.6, 13.6]]) [[-0.65, 0], [0.65, 0], [0, 0.66], [0, -0.66]].forEach(([a, b], i) => stool(x + a, z + b, i % 2 ? M.xanhNhua : M.do));
  sandal(-2.02, 21.45, "#2f6ac0", 1.4);
  sandal(-2.0, 21.62, "#2f6ac0", 1.7);
  sandal(-1.95, 13.75, "#c2353c", 0.3);
  sandal(-1.98, 11.55, "#3f9152", 1.2);
  sandal(1.7, 23.9, "#e58fb0", 2.2);
  const ball = item("bong", 0.7, 25.4, { half: 0.12, reach: 0.14, snap: 0, bounce: 0.62, drag: 0.7 }, (m) => {
    m.add(dye("gloss", "#e0562f"), new THREE.SphereGeometry(0.12, 20, 14), m.place(0, 0, 0));
    for (const [rx, rz] of [[0, 0], [PI / 2, 0], [0, PI / 2]]) m.add(M.trang, new THREE.TorusGeometry(0.1185, 0.005, 5, 32), m.place(0, 0, 0, rx, 0, rz));
  });
  [[-1.2, 14.9], [1.55, 35.4]].forEach(([x, z]) => item("lon", x, z, { half: 0.035, reach: 0.08, snap: PI, bounce: 0.45, drag: 1.3 }, (m) => {
    m.add(M.do, new THREE.CylinderGeometry(0.033, 0.033, 0.115, 14), m.place(0, 0, 0, 0, 0, PI / 2));
    m.add(M.inox, new THREE.CylinderGeometry(0.03, 0.03, 0.121, 14), m.place(0, 0, 0, 0, 0, PI / 2));
  }));

  // Khung thành đầu hẻm: hai chồng gạch, mỗi chồng gác một chiếc dép. Bóng lọt qua giữa là một bàn.
  const GOAL = { x: 0, z: 36.45, half: 0.72, high: 0.9 };
  const GOALS = [GOAL, { x: -15.6, z: 64.6, half: 1.22, high: 1.26 }]; // cái sau là khung thành ở sân trường
  // Ngoài phố với bờ kênh thì rộng, trong hẻm chỉ có lòng hẻm là chó với bóng được chạy
  const outside = (z) => z > 38 || z < 2;
  const reachable = ({ x, z }) => (z < 2 ? x > KENH.x0 + 0.5 && x < KENH.x1 - 0.5 : z > 38 ? x > PHO.x0 + 0.5 && x < PHO.x1 - 0.5 : Math.abs(x) < 2.2);
  {
    const m = makeBatch(scene);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) m.box(M.gachDo, s * (GOAL.half + 0.11), i * 0.085, GOAL.z, 0.2, 0.078, 0.11, { ry: (paint() - 0.5) * 0.35 });
      m.add(dye("cloth", s < 0 ? "#2f6ac0" : "#c2353c"), new THREE.CapsuleGeometry(0.048, 0.15, 4, 12), m.place(s * (GOAL.half + 0.11), 0.36, GOAL.z, PI / 2, 0, 0.5).multiply(new THREE.Matrix4().makeScale(1, 1, 0.32)));
    }
    m.box(M.trang, 0, 0.001, GOAL.z, GOAL.half * 2, 0.004, 0.05);
    m.flush();
  }

  const touch = (b, x, z, y, r) => b.min.y < y && b.max.y > y && x + r > b.min.x && x - r < b.max.x && z + r > b.min.z && z - r < b.max.z;
  const hit = (x, z, y, r) => z < -4.7 || solids.some((b) => touch(b, x, z, y, r)) || (z > 40 && cars.some((c) => touch(c.box, x, z, y, r))); // bờ kênh có lưới vô hình, bóng rớt xuống nước là hết vui
  function launch(it, dx, dz, power) {
    const len = Math.hypot(dx, dz) || 1;
    it.vx = (dx / len) * power + (Math.random() - 0.5) * 0.7;
    it.vz = (dz / len) * power + (Math.random() - 0.5) * 0.7;
    it.vy = it.kind === "bong" ? 1.1 + power * 0.25 : 1.3 + power * 0.42;
    it.sx = it.vz * (it.snap ? 2.4 : 1 / it.half);
    it.sz = -it.vx * (it.snap ? 2.4 : 1 / it.half);
    it.awake = true;
  }
  function fly(it, dt) {
    const p = it.g.position, rot = it.g.rotation;
    it.vy -= 9.8 * dt;
    const lost = ((fetch && it === prey) || outside(p.z)) && Math.abs(p.x + it.vx * dt) > (outside(p.z) ? 24.3 : 2) && p.x * it.vx > 0; // bóng ném cho Abi thì dội lại ở mép hẻm, không lăn tuốt vô nhà
    if (lost || hit(p.x + it.vx * dt, p.z, p.y, it.half)) (it.vx *= -0.5), (it.sz *= -0.5);
    else p.x += it.vx * dt;
    if (hit(p.x, p.z + it.vz * dt, p.y, it.half)) (it.vz *= -0.5), (it.sx *= -0.5);
    else {
      const before = p.z;
      p.z += it.vz * dt;
      if (it.kind === "bong" && !it.held && GOALS.some((g) => before < g.z && p.z >= g.z && Math.abs(p.x - g.x) < g.half && p.y < g.high)) {
        prey = it; // Abi chạy vô nhặt bóng, trả lại cho bạn
        tell("goal");
      }
    }
    p.y += it.vy * dt;
    rot.x += it.sx * dt;
    rot.z += it.sz * dt;
    if (p.y > it.half) return;
    p.y = it.half;
    if (it.vy < -0.7) {
      if (it.vy < -1.6) Sound.play(it.kind === "bong" ? "boing" : "clack");
      it.vy *= -it.bounce;
    } else it.vy = 0;
    const slow = Math.max(0, 1 - it.drag * dt);
    it.vx *= slow;
    it.vz *= slow;
    it.sx = it.snap ? it.sx * slow * 0.9 : it.vz / it.half;
    it.sz = it.snap ? it.sz * slow * 0.9 : -it.vx / it.half;
    if (it.snap) {
      // Đang nằm trên đất: đổ hẳn về một mặt, không đứng chênh vênh
      const k = Math.min(1, dt * 9);
      for (const axis of ["x", "z"]) rot[axis] += (Math.round(rot[axis] / it.snap) * it.snap - rot[axis]) * k;
    }
    if (!it.vy && Math.hypot(it.vx, it.vz) < 0.05) it.awake = false;
  }

  // ---------- Vỏ chuối và con vịt cao su: giẫm lên là có chuyện ----------

  const peel = new THREE.Group();
  {
    const skin = [];
    for (let i = 0; i < 4; i++) {
      const g = new THREE.TorusGeometry(0.1, 0.02, 5, 10, PI * 0.5);
      g.applyMatrix4(at(-0.1, 0.0, 0, { sz: 1.7 }));
      skin.push([g, i % 2 ? "#f2cf3f" : "#e6bd2c", at(0, 0.012, 0, { ry: (i * PI) / 2 + 0.3, rz: 0.12, sy: 0.75 })]);
    }
    skin.push([pill(0.014, 0.045), "#6d4a1c", at(0, 0.1, 0)], [orb(0.026, 8), "#f7e7a0", at(0, 0.075, 0)]);
    peel.add(bake(skin));
    scene.add(peel);
  }
  const SPOTS = [[-0.35, 27.4], [0.5, 19.2], [-0.6, 9.3], [0.35, 34.2], [-0.2, 15.6], [0.7, 23.2]];
  let spot = 0;
  function dropPeel() {
    const [x, z] = SPOTS[spot++ % SPOTS.length];
    peel.position.set(x, 0, z);
    peel.visible = true;
  }
  dropPeel();

  const duck = new THREE.Group();
  duck.add(bake([
    [orb(0.075), "#f6c927", at(0, 0.06, 0, { sy: 0.8, sz: 1.25 })],
    [orb(0.05), "#f6c927", at(0, 0.145, 0.05)],
    [orb(0.026, 10), "#ee7a24", at(0, 0.138, 0.1, { sy: 0.45, sz: 1.2 })],
    [new THREE.ConeGeometry(0.035, 0.07, 8), "#f6c927", at(0, 0.09, -0.1, { rx: -1.1 })],
    ...[-1, 1].flatMap((s) => [[orb(0.008, 8), "#1b1b1b", at(s * 0.024, 0.158, 0.09)], [orb(0.036, 10), "#e9b81d", at(s * 0.066, 0.066, -0.01, { sx: 0.4, sz: 1.3 })]]),
  ]));
  duck.position.set(-3.7, 0, 20.9);
  duck.rotation.y = 0.9;
  scene.add(duck);
  let squash = 0, onDuck = false;

  // ---------- Con gà trống: thích gáy lúc nào thì gáy, thấy người là chạy ----------

  const cock = { g: new THREE.Group(), legs: [], x: -0.9, z: 31.2, tx: -0.9, tz: 31.2, crow: 25, singing: 0, step: 0, panic: 0 };
  {
    const [red, gold, black, skin] = ["#a83a1e", "#e0912f", "#1f3a34", "#e8b23c"];
    cock.body = new THREE.Group();
    cock.body.position.y = 0.27;
    cock.g.add(cock.body);
    cock.body.add(bake([
      [orb(0.11), red, at(0, 0, 0, { sy: 0.95, sz: 1.35 })],
      [orb(0.075), gold, at(0, 0.075, 0.1, { sy: 1.2 })],
      ...[-1, 1].map((s) => [orb(0.08), "#7c2a18", at(s * 0.085, 0.01, -0.03, { sx: 0.35, sz: 1.35, sy: 0.75 })]),
      // Đuôi: lông dài ngắn xòe quạt, dẹt lại cho ra lông chứ không ra ống
      ...[-3, -2, -1, 0, 1, 2, 3].map((i) => [new THREE.TorusGeometry(0.15 - Math.abs(i) * 0.013, 0.021, 6, 14, PI * (0.8 - Math.abs(i) * 0.05)), [black, "#2c5c4c", "#7c2a18", "#c06a24"][Math.abs(i)], at(i * 0.013, 0.02, -0.17 + Math.abs(i) * 0.014, { ry: PI / 2 + i * 0.2, rz: 0.1 + Math.abs(i) * 0.06, sz: 0.55 })]),
    ]));
    cock.head = new THREE.Group();
    cock.head.position.set(0, 0.13, 0.12);
    cock.body.add(cock.head);
    cock.head.add(bake([
      [pill(0.043, 0.1), gold, at(0, 0.05, 0, { rx: 0.2 })],
      [orb(0.05), "#c25a26", at(0, 0.13, 0.022)],
      [new THREE.ConeGeometry(0.018, 0.055, 8), "#f0c04a", at(0, 0.125, 0.085, { rx: PI / 2 })],
      ...[0, 1, 2].map((i) => [orb(0.022, 8), "#d32a2f", at(0, 0.182 - i * 0.004, 0.045 - i * 0.027, { sx: 0.4, sy: 1.3 })]),
      ...[-1, 1].flatMap((s) => [[orb(0.0085, 8), "#111111", at(s * 0.042, 0.137, 0.042)], [orb(0.017, 8), "#d32a2f", at(s * 0.014, 0.085, 0.06, { sx: 0.6, sy: 1.5 })]]),
    ]));
    for (const s of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(s * 0.045, 0.2, 0);
      leg.add(bake([[pill(0.009, 0.17), skin, at(0, -0.1, 0)], ...[-0.6, 0, 0.6].map((a) => [pill(0.007, 0.05), skin, at(Math.sin(a) * 0.03, -0.193, Math.cos(a) * 0.03, { rx: PI / 2, ry: 0, rz: -a })])]));
      cock.g.add(leg);
      cock.legs.push(leg);
    }
    scene.add(cock.g);
  }
  // Người và xe bánh mì không nằm trong danh sách tường. Đang kẹt bên trong thì cho đi ra, chỉ cấm đi sâu thêm
  const inCrowd = (x, z) => crowd().some(([a, b, r]) => Math.hypot(x - a, z - b) < r && Math.hypot(x - a, z - b) < Math.hypot(cock.x - a, cock.z - b));
  function moveCock(dt, t) {
    const dx = cock.x - me.x, dz = cock.z - me.z, far = Math.hypot(dx, dz);
    if (cock.friend && !cock.panic) {
      // Đã bấm mật mã cũ: con gà lon ton đi sau lưng bạn
      if (far > 1.1) (cock.tx = me.x + (dx / far) * 0.9), (cock.tz = me.z + (dz / far) * 0.9);
      else (cock.tx = cock.x), (cock.tz = cock.z);
    } else if (far < 1.7) {
      if (!cock.panic) Sound.play("cluck");
      cock.panic = 1.1;
      cock.tx = Math.max(-1.7, Math.min(1.2, cock.x + (dx / far) * 2.4 + Math.sin(t * 7)));
      cock.tz = Math.max(8, Math.min(36.5, cock.z + (dz / far) * 3));
      if (Math.abs(cock.tz - cock.z) < 0.6) cock.tz = me.z + (cock.z > 22 ? -5 : 5); // hết đường thì lao ngược lại
    }
    cock.panic = Math.max(0, cock.panic - dt);
    const gx = cock.tx - cock.x, gz = cock.tz - cock.z, left = Math.hypot(gx, gz);
    const going = left > 0.08 && !cock.singing;
    if (going) {
      const go = Math.min(left, (cock.panic ? 3.4 : cock.friend ? Math.min(4.2, far * 1.4) : 0.45) * dt);
      const nx = cock.x + (gx / left) * go, nz = cock.z + (gz / left) * go;
      if (hit(nx, nz, 0.2, 0.12) || inCrowd(nx, nz)) (cock.tx = cock.x), (cock.tz = cock.z);
      else (cock.x = nx), (cock.z = nz);
      let turn = Math.atan2(gx, gz) - cock.g.rotation.y;
      cock.g.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 9);
      cock.step += dt * (cock.panic ? 26 : 9);
    } else if (!cock.friend && Math.random() < dt * 0.25) (cock.tx = R(1.1, -1.6)), (cock.tz = Math.max(24, Math.min(36, cock.z + R(2.5, -2.5))));
    cock.legs.forEach((leg, i) => (leg.rotation.x = going ? Math.sin(cock.step + i * PI) * 0.7 : 0));
    cock.g.position.set(cock.x, cock.panic ? Math.abs(Math.sin(t * 16)) * 0.13 : 0, cock.z);
    cock.body.rotation.z = cock.panic ? Math.sin(t * 38) * 0.22 : 0;
    // Gáy: vươn cổ lên trời
    cock.crow -= dt;
    if (cock.crow < 0) {
      cock.crow = 45 + Math.random() * 60;
      if (far < 26) (cock.singing = 1.9), Sound.play("rooster"), tell("rooster");
    }
    cock.singing = Math.max(0, cock.singing - dt);
    const peck = going || cock.singing ? 0 : Math.max(0, Math.sin(t * 1.1) - 0.55) * 2.6 * Math.abs(Math.sin(t * 9));
    cock.body.rotation.x += ((cock.singing ? -0.55 : peck * 0.75) - cock.body.rotation.x) * Math.min(1, dt * 10);
    cock.head.rotation.x = cock.singing ? -0.35 + Math.sin(t * 40) * 0.06 : peck * 0.5;
    cock.head.scale.y = cock.singing ? 1.25 : 1;
  }

  // ---------- Xe máy bị đụng thì hú còi ----------

  const bikes = [[1.72, 15.85], [1.62, 20.75], [-1.78, 31.5], [-1.76, 33.3]].map(([x, z]) => {
    const lampMat = new THREE.MeshBasicMaterial({ color: "#ffb02e" });
    const blink = new THREE.Group();
    for (const [dx, dz] of [[-0.17, 0.57], [0.17, 0.57], [-0.12, -0.88], [0.12, -0.88]]) {
      const bulb = new THREE.Mesh(orb(0.03, 8), lampMat);
      bulb.position.set(dx, dz > 0 ? 0.97 : 0.76, dz);
      blink.add(bulb);
    }
    blink.position.set(x, 0, z);
    blink.visible = false;
    scene.add(blink);
    return { x, z, blink, on: 0, rest: 0 };
  });
  function alarm(bike, dt, t, speed) {
    bike.rest = Math.max(0, bike.rest - dt);
    const near = Math.abs(me.x - bike.x) < 0.62 && Math.abs(me.z - bike.z) < 1.15;
    if (near && speed > 3.4 && !bike.rest) {
      bike.on = 3.2;
      bike.rest = 14;
      Sound.play("alarm");
      tell("alarm");
    }
    bike.on = Math.max(0, bike.on - dt);
    bike.blink.visible = bike.on > 0 && t % 0.36 < 0.18;
  }

  // ---------- Sao bay quanh đầu lúc té ----------

  const stars = new THREE.Group();
  const starShape = new THREE.Shape(Array.from({ length: 10 }, (_, i) => new THREE.Vector2(Math.sin((i * PI) / 5) * (i % 2 ? 0.014 : 0.034), Math.cos((i * PI) / 5) * (i % 2 ? 0.014 : 0.034))));
  const starMat = new THREE.MeshBasicMaterial({ color: "#ffd23f", side: THREE.DoubleSide, fog: false });
  for (let i = 0; i < 6; i++) stars.add(new THREE.Mesh(new THREE.ShapeGeometry(starShape), starMat));
  stars.visible = false;
  scene.add(stars);

  // ---------- Con Abi: đuổi theo bóng, thấy dép thì tha đi giấu ----------

  let prey = null, loot = null, carry = 0, fetch = false, tired = 0;
  function dogHunt(dt) {
    const p = dog.g.position;
    if (loot && fetch) {
      // Ngậm bóng đem về tận chân bạn
      carry -= dt;
      const dx = me.x - p.x, dz = me.z - p.z, far = Math.hypot(dx, dz);
      if (carry > 0 && far > 0.95) return { x: me.x, z: me.z, stop: 0.9 };
      scene.attach(loot.g);
      loot.g.position.set(p.x + (dx / (far || 1)) * 0.36, loot.half, p.z + (dz / (far || 1)) * 0.36);
      loot.held = false;
      loot = null;
      fetch = false;
      if (carry > 0) tell("fetch");
      return null;
    }
    if (loot) {
      carry -= dt;
      if (carry > 0 && Math.hypot(1.2 - p.x, 35.3 - p.z) > 0.6) return { x: 1.2, z: 35.3, stop: 0.2, fast: true };
      // Tới chỗ giấu: thả dép xuống
      scene.attach(loot.g);
      loot.g.position.set(p.x, loot.half, p.z + 0.3);
      loot.g.rotation.set(0, paint() * 6, 0);
      loot.held = false;
      loot = null;
      return null;
    }
    if (!prey) return null;
    const q = prey.g.position, far = Math.hypot(q.x - p.x, q.z - p.z);
    tired += dt;
    if (tired > 20) return (prey = null), (fetch = false), null; // bóng kẹt chỗ hiểm thì thôi
    if (far > (fetch ? 0.6 : 0.42)) return reachable(q) ? { x: q.x, z: q.z, stop: 0.25, fast: true } : ((prey = null), null);
    if (fetch) {
      loot = prey;
      carry = 20;
      loot.held = true;
      loot.awake = false;
      dog.mouth.add(loot.g);
      loot.g.position.set(0, -0.05, 0.245);
    } else if (prey.kind === "dep") {
      loot = prey;
      carry = 14;
      loot.held = true;
      loot.awake = false;
      dog.mouth.add(loot.g);
      loot.g.position.set(0, -0.045, 0.19);
      loot.g.rotation.set(0, PI / 2, 0.15);
      tell("steal");
    } else launch(prey, me.x - q.x, me.z - q.z, 3.6); // hất bóng trả lại cho bạn
    prey = null;
    return null;
  }

  const api = {
    dropPeel,
    // Ném bóng theo hướng đang nhìn cho Abi chạy nhặt. Abi đang ngậm đồ khác thì thôi
    throwBall() {
      if (loot || ball.held) return false;
      ball.g.position.set(me.x, 1.25, me.z);
      const sin = -Math.sin(me.yaw), cos = -Math.cos(me.yaw);
      Object.assign(ball, { vx: sin * 6.5, vz: cos * 6.5, vy: 2.2, sx: cos * 9, sz: -sin * 9, awake: true });
      [prey, fetch, tired] = [ball, true, 0];
      return true;
    },
    befriend: () => (cock.friend = true),
    // Làm con gà giật mình, dù đang đứng xa
    scare() {
      cock.panic = 1.4;
      Sound.play("cluck");
      cock.tx = Math.max(-1.7, Math.min(1.2, me.x + (Math.random() < 0.5 ? -1.5 : 1.5)));
      cock.tz = Math.max(8, Math.min(36.5, me.z + (Math.random() < 0.5 ? -4.5 : 4.5)));
    },
    get target() { return api.chase; },
    chase: null, // chỗ con chó đang chạy tới
    update(dt, t, playing, speed) {
      if (playing) {
        for (const it of loose) {
          if (it.held) continue;
          const p = it.g.position, dx = p.x - me.x, dz = p.z - me.z;
          if (p.y < 0.6 && speed > 0.5 && Math.hypot(dx, dz) < it.reach + 0.26) {
            const fresh = !it.awake || Math.hypot(it.vx, it.vz) < speed * 0.7;
            if (!fresh) continue;
            launch(it, dx + me.vx * 0.3, dz + me.vz * 0.3, 0.8 + speed * (it.kind === "bong" ? 1.5 : 0.95));
            Sound.play(it.kind === "bong" ? "boing" : "clack");
            tell(it.kind);
            if (!loot && reachable(p) && (it.kind === "bong" || (it.kind === "dep" && Math.random() < 0.6))) (prey = it), (tired = 0), (fetch = false);
          }
        }
        if (peel.visible && !me.fall && me.y < 0.1 && speed > 0.8 && Math.hypot(peel.position.x - me.x, peel.position.z - me.z) < 0.3) {
          me.fall = 2.1;
          peel.visible = false;
          Sound.play("slip");
          setTimeout(() => Sound.play("bonk"), 330);
          tell("slip");
        }
        const on = Math.hypot(duck.position.x - me.x, duck.position.z - me.z) < 0.27;
        if (on && !onDuck) (squash = 1), Sound.play("squeak"), tell("duck");
        onDuck = on;
        for (const bike of bikes) alarm(bike, dt, t, speed);
      }
      squash = Math.max(0, squash - dt * 2.2);
      duck.scale.set(1 + squash * 0.45, 1 - squash * 0.7, 1 + squash * 0.45);
      for (const it of loose) if (it.awake && !it.held) fly(it, dt);
      moveCock(dt, t);
      api.chase = dogHunt(dt);
    },
    // Sao xoay trước mặt, gọi sau khi đã đặt máy quay
    stars(camera, t) {
      stars.visible = me.fall > 0.35 && me.fall < 1.75;
      if (!stars.visible) return;
      stars.position.copy(camera.position);
      stars.quaternion.copy(camera.quaternion);
      stars.children.forEach((s, i) => {
        const a = t * 4 + (i * PI) / 3;
        s.position.set(Math.cos(a) * 0.32, 0.1 + Math.sin(a) * 0.07, -0.62 + Math.sin(a) * 0.12);
        s.rotation.z = a;
      });
    },
    loose, ball, cock, peel, duck,
  };
  return api;
}
