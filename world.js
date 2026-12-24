// Thế giới 3D: trời, nắng mưa, người qua lại, đi đứng, và bấm vào đồ vật.
// File này không biết luật chơi. Bấm vào món gì thì play.js gọi act(...) ở game.js.
// Nhà cửa nằm ở alley.js, chất liệu ở scenery.js, người ở people.js, hậu kỳ ở lens.js.

const World = (() => {
  const canvas = document.getElementById("world");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  } catch {
    return { ok: false }; // máy không có 3D thì chơi bằng điện thoại như cũ
  }

  const touch = matchMedia("(pointer: coarse)").matches;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(68, 1, 0.05, 170);
  camera.rotation.order = "YXZ";
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // tự chọn lúc nào cần tính lại bóng
  const lens = makeLens(renderer);

  const alley = buildAlley(scene);
  const { solids } = alley;
  const { BASE, WINDOWS, puddles, paint, R } = Scenery;

  // ---------- Bầu trời: màu, mây trôi, mặt trời đều tính trong thẻ đồ họa ----------

  const sky = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, cloud: { value: new THREE.Color() }, sun: { value: new THREE.Color() }, dir: { value: new THREE.Vector3(0, 1, 0) }, cover: { value: 0.5 }, disc: { value: 1 }, star: { value: 0 }, time: { value: 0 } },
    vertexShader: "varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 way; uniform vec3 top, low, cloud, sun, dir; uniform float cover, disc, star, time;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y); }
    float puff(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += noise(p) * a; p = p * 2.03 + 17.0; a *= 0.5; } return s; }
    void main() {
      vec3 d = normalize(way);
      float h = max(d.y, 0.0), near = max(dot(d, dir), 0.0);
      vec3 color = mix(low, top, pow(h, 0.55)) + sun * (pow(near, 7.0) * 0.16 + pow(near, 90.0) * 0.35) * disc;
      color += sun * smoothstep(0.9988, 0.9994, near) * 7.0 * disc;
      if (star > 0.0) { vec2 g = d.xz / (d.y + 0.35) * 46.0; float s = hash(floor(g)); vec2 q = fract(g) - 0.5; color += star * step(0.972, s) * smoothstep(0.13, 0.0, length(q)) * (0.5 + 0.5 * sin(time * 2.0 + s * 900.0)) * smoothstep(0.05, 0.4, d.y); }
      if (d.y > 0.0) {
        vec2 p = d.xz / (d.y + 0.16) * 1.15 + time * 0.006;
        float n = puff(p), c = smoothstep(1.0 - cover, 1.32 - cover, n);
        vec3 lit = cloud * mix(1.0, 0.72, smoothstep(0.5, 0.95, n)) + sun * pow(near, 5.0) * 0.35 * disc;
        color = mix(color, lit, c * smoothstep(0.0, 0.2, d.y) * 0.92);
      }
      gl_FragColor = vec4(color, 1.0);
    }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 18), sky);
  dome.frustumCulled = false;
  dome.renderOrder = -1;
  scene.add(dome);

  // Ảnh trời thu nhỏ để đồ bóng, kính và mặt đường ướt phản chiếu
  const skyOnly = new THREE.Scene();
  skyOnly.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 14), sky));
  const mirror = new THREE.PMREMGenerator(renderer);
  let reflection = null;
  function reflect() {
    reflection?.dispose();
    reflection = mirror.fromScene(skyOnly, 0.02);
    scene.environment = reflection.texture;
  }

  // ---------- Ánh sáng theo giờ ----------
  // sun: hướng nắng tính từ giữa hẻm. lamp: đèn đường. indoor: đèn trong nhà. win: cửa sổ sáng đèn.

  const TIMES = {
    sang: { top: "#2f7fc9", low: "#c4e0ea", cloud: "#ffffff", sun: "#ffe6bd", ground: "#b8a07c", air: "#dbe6ea", fog: "#d5e3e0", tint: "#fff6e8", power: 3.9, dir: [9, 13, 8], cover: 0.52, disc: 1, star: 0, hemi: 2.1, lamp: 0, indoor: 0.7, win: 0, near: 24, far: 135, exposure: 1.0, bloom: 0.5, dust: 0.5, ray: 1 },
    chieu: { top: "#456fae", low: "#ffb26b", cloud: "#ffcfa0", sun: "#ffa862", ground: "#96785c", air: "#e6cdbb", fog: "#f3bd8c", tint: "#fff1e2", power: 4.6, dir: [-6, 8.5, 22], cover: 0.56, disc: 1, star: 0, hemi: 1.65, lamp: 0.22, indoor: 0.6, win: 0.25, near: 16, far: 105, exposure: 1.04, bloom: 0.75, dust: 0.65, ray: 0 },
    toi: { top: "#16204a", low: "#d8857c", cloud: "#8a6688", sun: "#8f8cd8", ground: "#5a4c55", air: "#8f93c4", fog: "#5f4d70", tint: "#fff4f2", power: 0.45, dir: [-6, 8.5, 22], cover: 0.5, disc: 0.12, star: 0.35, hemi: 1.3, lamp: 1, indoor: 1, win: 0.85, near: 14, far: 90, exposure: 1.12, bloom: 1.05, dust: 0.1, ray: 0 },
    khuya: { top: "#040a1c", low: "#17305c", cloud: "#1d2c4c", sun: "#a9c0f5", ground: "#333c50", air: "#5f7cbc", fog: "#0e1a30", tint: "#f1f6ff", power: 0.55, dir: [7, 14, -9], cover: 0.4, disc: 0.45, star: 1, hemi: 1.15, lamp: 1, indoor: 0.9, win: 0.42, near: 12, far: 80, exposure: 1.15, bloom: 1.1, dust: 0.05, ray: 0 },
    tat: { top: "#02040c", low: "#101c36", cloud: "#0a1120", sun: "#6f88c0", ground: "#090b10", air: "#35508c", fog: "#060b16", tint: "#dfe9ff", power: 0.4, dir: [7, 14, -9], cover: 0.6, disc: 0.1, star: 0.4, hemi: 1.05, lamp: 0, indoor: 0, win: 0, near: 6, far: 50, exposure: 1.1, bloom: 0.8, dust: 0, ray: 0 },
  };
  const COLORS = ["top", "low", "cloud", "sun", "ground", "air", "fog", "tint"];
  const read = (t) => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, COLORS.includes(k) ? new THREE.Color(v) : k === "dir" ? new THREE.Vector3(...v).normalize() : v]));
  const MOODS = Object.fromEntries(Object.entries(TIMES).map(([k, t]) => [k, read(t)]));
  // Trộn hai trạng thái ánh sáng, k chạy từ 0 tới 1
  const mix = (a, b, k) => Object.fromEntries(Object.entries(a).map(([key, v]) => [key, v.isColor || v.isVector3 ? v.clone().lerp(b[key], k) : v + (b[key] - v) * k]));

  const hemi = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(touch ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 27, bottom: -27, near: 1, far: 105 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 2.4;
  sun.target.position.set(0, 0, 20);
  scene.add(hemi, sun, sun.target);

  // kind: indoor là đèn trong nhà, lamp là đèn ngoài hẻm. off: số bước cao trào mà đèn này tắt
  const lamps = [
    { color: "#ffe0ae", power: 12, at: [-4.8, 2.35, 20.2], reach: 8, kind: "indoor", off: 9 },
    { color: "#ffc47a", power: 8, at: [5, 2.1, 11.5], reach: 9, kind: "indoor", off: 2 },
    { color: "#e8f3ff", power: 5, at: [3.5, 2.5, 18.4], reach: 6.5, kind: "indoor", off: 1 },
    { color: "#ffcf87", power: 6.5, at: [LAMP.x, 4.9, POLES[0]], reach: 13, fade: 1.05, kind: "lamp", off: 1 },
    { color: "#ffcf87", power: 6.5, at: [LAMP.x, 4.9, POLES[1]], reach: 13, fade: 1.05, kind: "lamp", off: 2 },
    { color: "#ffbe6a", power: 6, at: [0, 2.5, 30.6], reach: 11, fade: 1.1, kind: "lamp", off: 1 },
    { color: "#ffcf87", power: 15, at: [0, 5.6, 44.5], reach: 26, fade: 1, kind: "lamp", off: 1, roam: true }, // một ngọn đi theo bạn ngoài phố với bờ kênh, thay cho cả chục cây đèn
  ];
  for (const l of lamps) {
    l.light = new THREE.PointLight(l.color, 0, l.reach, l.fade ?? 1.7); // fade nhỏ thì sáng đều hơn, tường sát đèn không bị cháy
    l.light.position.set(...l.at);
    scene.add(l.light);
  }
  const glow = new THREE.PointLight("#9cc4ff", 0, 3.2, 1.5); // ánh màn hình điện thoại khi cả xóm tối
  scene.add(glow);

  // Quầng và nón sáng dưới đèn đường
  const puffMap = Scenery.texture(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgb(255 255 255 / ${(1 - i / 10) ** 3.2})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
  const haloMat = new THREE.SpriteMaterial({ map: puffMap, color: "#ffc877", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  const coneMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { power: { value: 0 }, color: { value: new THREE.Color("#ffc877") } },
    vertexShader: "varying float k; varying vec3 n, v; void main() { k = uv.y; vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; v = p.xyz; gl_Position = projectionMatrix * p; }",
    fragmentShader: "varying float k; varying vec3 n, v; uniform float power; uniform vec3 color; void main() { float edge = abs(dot(normalize(n), normalize(v))); gl_FragColor = vec4(color * power * k * k * edge * edge, 1.0); }",
  });
  for (const [x, y, z, s] of [...POLES.map((z) => [LAMP.x, LAMP.y - 0.02, z, 1.3]), [2.2, 4.7, 37.6, 1], [-2.2, 4.7, 37.6, 1], [4.3, 2.24, 10, 0.8], [4.3, 2.24, 13, 0.8], [6.7, 2.24, 11.5, 0.8]]) {
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(x, y, z);
    halo.scale.setScalar(s);
    scene.add(halo);
    if (y > 5) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 5.4, 36, 1, true), coneMat);
      cone.position.set(x, 2.75, z);
      scene.add(cone);
    }
  }
  // Đèn ngoài phố và bờ kênh: quầng sáng quanh bóng, vệt sáng nằm trên mặt đường
  const poolMat = new THREE.MeshBasicMaterial({ map: puffMap, color: "#ffc877", blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
  for (const [x, y, z, s, wide] of alley.street.lampAt) {
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(x, y, z);
    halo.scale.setScalar(s);
    scene.add(halo);
    if (!wide) continue;
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(wide, wide), poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(x, 0.025, z);
    scene.add(pool);
  }
  // Vệt nắng xiên qua song cửa phòng buổi sáng
  const rayMat = new THREE.MeshBasicMaterial({ color: "#ffe2ad", vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  {
    const [dx, dy, dz] = TIMES.sang.dir, pos = [], col = [];
    for (let z = 18.12; z < 19.6; z += 0.18) {
      const p = (y, far) => [-2.42 - (dx / dy) * far, y - far, z - (dz / dy) * far];
      const [a, b, c, d] = [p(2.08, 0), p(1.02, 0), p(1.02, 1), p(2.08, 2.06)];
      for (const [v, bright] of [[a, 0.5], [b, 0.5], [c, 0.02], [a, 0.5], [c, 0.02], [d, 0.02]]) pos.push(...v), col.push(bright, bright, bright);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    scene.add(new THREE.Mesh(g, rayMat));
  }

  // ---------- Bụi trong nắng, mưa và giọt bắn: hạt chạy theo người chơi, vẽ hết một lần ----------

  function particles(kind, count, vertex, fragment, uniforms = {}) {
    const base = [], tip = [];
    for (let i = 0; i < count; i++) {
      const b = [paint(), paint(), paint()];
      for (const t of kind === THREE.LineSegments ? [0, 1] : [0]) base.push(...b), tip.push(t);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(base, 3));
    g.setAttribute("tip", new THREE.Float32BufferAttribute(tip, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { time: { value: 0 }, eye: { value: new THREE.Vector3() }, power: { value: 0 }, big: { value: 1 }, tone: { value: new THREE.Color("#dce9f5") }, ...uniforms },
      vertexShader: `attribute float tip; uniform float time, big; uniform vec3 eye; varying float show;
        bool open(vec3 p) { return ((abs(p.x) < 2.3 || abs(p.x - 33.0) < 3.8) && p.z > 2.0 && p.z < 38.0) || p.z > 38.8 || p.z < 1.4; }
        void main() { vec3 p; show = 1.0; gl_PointSize = 1.0; ${vertex} }`,
      fragmentShader: `uniform float power; uniform vec3 tone; varying float show; void main() { ${fragment} }`,
    });
    const made = new kind(g, mat);
    made.frustumCulled = false;
    made.visible = false;
    scene.add(made);
    return made;
  }
  const project = "gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);";
  const drops = particles(
    THREE.LineSegments, 1500,
    `p = position * vec3(15.0, 11.0, 15.0); p.y = mod(p.y - time * (10.0 + position.x * 3.0), 11.0); p.xz = mod(p.xz - eye.xz, 15.0) - 7.5 + eye.xz;
     if (!open(p)) p = vec3(0.0, -50.0, 0.0); p.y += tip * 0.42; p.x += tip * 0.03; show = 0.25 + tip * 0.75; ${project}`,
    "gl_FragColor = vec4(tone, power * show * 0.34);"
  );
  const splashes = particles(
    THREE.Points, 420,
    `float beat = time * 2.4 + position.y * 19.0; vec2 cell = position.xz + fract(sin(floor(beat) * vec2(12.9, 78.2) + position.zx * 40.0) * 4375.5);
     p = vec3(cell.x, 0.0, cell.y) * 13.0; p.xz = mod(p.xz - eye.xz, 13.0) - 6.5 + eye.xz; p.y = 0.03;
     if (!open(p)) p.y = -50.0; show = 1.0 - fract(beat); ${project} gl_PointSize = big * (0.4 + fract(beat)) * 0.055 / gl_Position.w;`,
    "vec2 q = gl_PointCoord - 0.5; q.y *= 2.4; float r = length(q); gl_FragColor = vec4(tone, power * show * smoothstep(0.5, 0.42, r) * smoothstep(0.22, 0.4, r) * 0.75);"
  );
  const dust = particles(
    THREE.Points, 170,
    `p = position * 5.0 + vec3(sin(time * 0.2 + position.y * 40.0) * 0.4, time * (0.02 + position.z * 0.03), cos(time * 0.17 + position.x * 40.0) * 0.4); p = mod(p - eye, 5.0) - 2.5 + eye;
     show = 0.4 + 0.6 * sin(time * 0.9 + position.x * 60.0); ${project} gl_PointSize = min(big * 0.007 / gl_Position.w, 7.0);`,
    "gl_FragColor = vec4(tone, power * max(show, 0.0) * smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5)) * 0.42);"
  );
  dust.material.uniforms.tone.value.set("#fff0cf");

  // ---------- Đổi giờ, đổi thời tiết: ánh sáng trôi từ từ ----------

  let now = "chieu", from = MOODS.chieu, state = MOODS.chieu, glide = 1;
  BASE.ground.roughnessMap = puddles; // gắn sẵn chỗ đọng nước, đợi mưa mới gắn thì phải dịch lại hiệu ứng, khựng một nhịp
  let rain = false, wet = 0, stage = -1; // stage: cao trào đã tắt đèn tới bước nào
  const lampOn = lamps.map(() => 1);

  function setTime(name, instantly = false) {
    if (name === now && glide === 1 && stage < 0) return;
    now = name;
    gags?.dropPeel(); // buổi mới, vỏ chuối mới
    stage = -1;
    from = state;
    glide = instantly ? 0.999 : 0;
  }
  function setRain(on) {
    if (rain === on) return;
    rain = on;
    glide = Math.min(glide, 0.98);
  }
  // Cao trào: đèn trong xóm tắt dần. step chạy từ 0 tới 3
  function lightsOut(step) {
    if (step >= 3) return setTime("tat");
    setTime("khuya");
    stage = step;
  }

  const inStore = (x, z) => x > TIEM.x0 && x < TIEM.x1 && z > TIEM.z0 && z < TIEM.z1, inMarket = (x, z) => x > CHO.x0 && x < CHO.x1 && z > 2 && z < 38;
  // Bóng nắng chỉ tính được một vùng quanh bạn, nên vùng đó phải đi theo. Nhích từng nấc 3 mét để viền bóng không run
  const nap = (v, low, high) => Math.max(low, Math.min(high, Math.round(v / 3) * 3));
  function follow() {
    const { x, z } = camera.position, at = sun.target.position, tx = nap(x, -15, mode === "walk" ? 54 : 15), tz = mode === "walk" ? nap(z, 3, 69) : 21;
    if (tx !== at.x || tz !== at.z) {
      at.set(tx, 0, tz);
      sun.position.copy(state.dir).normalize().multiplyScalar(50).add(at);
      renderer.shadowMap.needsUpdate = true;
    }
    const lamp = lamps.find((l) => l.roam).light.position;
    const at2 = inStore(x, z) ? [48, 2.8, 35] : inMarket(x, z) ? [33, 3.4, z] : z > 20 ? [Math.max(-20, Math.min(60, x)), 5.6, Math.max(44.5, Math.min(74, z))] : [Math.max(-16, Math.min(37, x)), 4, -2.2];
    lamp.set(...at2);
  }

  let lastReflect = -9;
  function weather(dt, t) {
    const moving = glide < 1;
    if (moving) {
      glide = Math.min(1, glide + dt / 1.5);
      state = mix(from, MOODS[now], glide * glide * (3 - 2 * glide));
    }
    const wetGoal = rain ? 1 : 0;
    const drying = Math.abs(wet - wetGoal) > 0.002;
    wet += (wetGoal - wet) * Math.min(1, dt * 1.6);
    lamps.forEach((l, i) => {
      const flicker = lampOn[i] > 0.05 && lampOn[i] < 0.95 ? 0.5 + 0.5 * Math.sin(t * 60 + i) : 1;
      lampOn[i] += ((stage >= l.off ? 0 : 1) - lampOn[i]) * Math.min(1, dt * 2.6);
      l.light.intensity = l.power * (l.roam && inMarket(me.x, me.z) ? Math.max(0.6, state.lamp) : state[l.kind]) * lampOn[i] * flicker; // chợ có bạt che nên ban ngày cũng bật đèn
    });
    sky.uniforms.time.value = t;
    if (!moving && !drying && stage < 0) return;

    const s = state, gray = wet * 0.72, u = sky.uniforms;
    const dull = (c, k = gray) => c.clone().lerp(new THREE.Color().setScalar((c.r + c.g + c.b) * 0.27), k);
    u.top.value.copy(dull(s.top));
    u.low.value.copy(dull(s.low));
    u.cloud.value.copy(dull(s.cloud)).multiplyScalar(1 - wet * 0.32);
    u.sun.value.copy(s.sun);
    u.dir.value.copy(s.dir).normalize();
    u.cover.value = s.cover + wet * 0.42;
    u.disc.value = s.disc * (1 - wet);
    u.star.value = s.star * (1 - wet);
    hemi.color.copy(dull(s.air, gray * 0.6));
    hemi.groundColor.copy(s.ground);
    hemi.intensity = s.hemi * (1 - wet * 0.12);
    sun.color.copy(s.sun);
    sun.intensity = s.power * (1 - wet * 0.86);
    sun.position.copy(u.dir.value).multiplyScalar(50).add(sun.target.position);
    scene.fog ??= new THREE.Fog("#ffffff", 10, 100);
    scene.fog.color.copy(dull(s.fog));
    scene.fog.near = s.near * (1 - wet * 0.5);
    scene.fog.far = s.far * (1 - wet * 0.42);
    BASE.lamp.emissiveIntensity = 0.25 + s.lamp * 1.5 * (stage >= 1 ? 0.12 : 1);
    WINDOWS.forEach((m, i) => (m.emissiveIntensity = s.win * 1.25 * (stage > 0 && i < stage * 1.5 ? 0 : 1)));
    alley.glow.forEach((m) => (m.emissiveIntensity = s.lamp * (stage >= 1 ? 0 : 0.85)));
    haloMat.opacity = s.lamp * 0.34 * (stage >= 2 ? 0 : 1);
    poolMat.opacity = s.lamp * 0.3 * (stage >= 1 ? 0 : 1);
    coneMat.uniforms.power.value = s.lamp * (0.11 + wet * 0.1) * (stage >= 1 ? 0.2 : 1);
    rayMat.opacity = s.ray * 0.34 * (1 - wet);
    BASE.ground.roughness = 0.95 - wet * 0.68;
    BASE.ground.color.setScalar(1 - wet * 0.42);
    glow.intensity = now === "tat" ? 2.4 : 0;
    dust.material.uniforms.power.value = s.dust * (1 - wet);
    drops.material.uniforms.power.value = splashes.material.uniforms.power.value = wet;
    drops.visible = splashes.visible = wet > 0.02;
    dust.visible = s.dust > 0.02;
    lens.look.exposure.value = s.exposure;
    lens.look.bloom.value = s.bloom;
    lens.look.tint.value.copy(s.tint);
    lens.look.dark.value = now === "tat" ? 0.6 : now === "khuya" ? 0.18 : 0;
    renderer.shadowMap.needsUpdate = true;
    if (glide === 1 || t - lastReflect > 0.4) (lastReflect = t), reflect();
  }

  // ---------- Người trong xóm ----------

  const cast = {};
  function person(id, x, z, turn, options = {}, shown = true) {
    const p = People.make(id, options);
    p.g.position.set(x, 0, z);
    p.g.rotation.y = turn;
    p.g.visible = shown;
    p.home = { x, z, turn, doing: p.doing };
    scene.add(p.g);
    return (cast[id] = p);
  }
  const hold = (side, build) => (p) => {
    const g = new THREE.Group();
    g.position.set(...(p.grip ?? [0, -0.225, 0.02])); // giữa lòng bàn tay
    p.fore[side].add(g);
    p.held = g;
    const m = Scenery.makeBatch(g);
    build(m);
    m.flush();
  };
  const { M, dye } = Scenery;
  const smartphone = (m) => (m.box(M.than, -0.02, -0.12, 0.035, 0.074, 0.15, 0.012), m.box(dye(new THREE.MeshBasicMaterial({ color: "#bfe0ff" })), -0.02, -0.113, 0.0285, 0.064, 0.136, 0.002));
  person("khang", -6.2, 20.9, 1.2, { sit: true, doing: "phone", prop: hold(1, smartphone) });
  person("vy", 7.2, 13.2, -1.35, { doing: "wipe", prop: hold(0, (m) => m.tube(M.kinh, 0, -0.07, 0.03, 0.038, 0.032, 0.12)) });
  person("quan", -12.1, 50.5, Math.PI - 0.25, { doing: "folder", prop: hold(0, (m) => (m.box(dye("gloss", "#2f5fa8"), 0.03, -0.14, 0.03, 0.2, 0.28, 0.02), m.box(M.trang, 0.03, -0.13, 0.044, 0.17, 0.25, 0.006))) });
  person("linh", 1.35, 28.5, 0.05, { sit: true, doing: "tea", prop: hold(1, (m) => (m.tube(M.kinh, 0, -0.08, 0.03, 0.036, 0.03, 0.12), m.tube(M.banhMi, 0, -0.075, 0.03, 0.03, 0.026, 0.07))) });
  person("bac", -1.75, 25.8, 1.2, { sit: true, doing: "fan", prop: hold(1, (m) => (m.rod(M.goSang, [0, 0, 0], [0, -0.1, 0.03], 0.008), m.add(dye("cloth", "#d9b56b"), new THREE.CircleGeometry(0.13, 18), m.place(0.02, -0.21, 0.03, 0.25, 0.7)))) });
  const vendor = person("co", 0.35, 10, 0, { doing: "push" });
  for (const id of ["khach", "khach2", "khach3", "khach4"]) person(id, 1.2, 11.4, EAST, { prop: hold(1, smartphone) }, false);
  // Người ngoài phố: chú xe ôm, chú câu cá, sinh viên đi qua đi lại (patrol: hai đầu quãng đường)
  person("om", 5.1, 40.22, Math.PI, { sit: true, doing: "phone", prop: hold(1, smartphone) }).g.position.y = 0.34;
  person("cau", 1.6, -4.15, Math.PI, { sit: true });
  person("sv", -20, 50.1, WEST, {}).patrol = [[-22.5, 50.1], [-14.6, 50.1]];
  person("sv2", -8.2, 54, 0, {}).patrol = [[-8.2, 53.6], [-7, 64.6]];
  // Khu phía đông: người bán ở chợ, Habibo đứng quầy 11/7, và người chơi trong công viên
  person("tam", 29.45, 29.8, EAST, { doing: "wipe" });
  person("bay", 29.45, 18.9, EAST, { doing: "chop", prop: hold(1, (m) => (m.box(M.inox, 0, -0.2, 0.03, 0.012, 0.16, 0.09), m.box(M.goToi, 0, -0.06, 0.03, 0.02, 0.09, 0.03))) });
  person("mai", 29.45, 12.9, EAST);
  person("sau", 35.82, 29.6, WEST, { doing: "folder" });
  person("tu", 36.55, 23.9, WEST, { doing: "stir", prop: hold(1, (m) => m.rod(M.inox, [0, 0, 0], [0, -0.22, 0.06], 0.008)) });
  person("loc", 36.55, 19.6, WEST);
  person("hung", 36.55, 13.4, WEST, { doing: "stir", prop: hold(1, (m) => m.rod(M.goSang, [0, 0, 0], [0, -0.26, 0.04], 0.01)) });
  person("habibo", 44.02, 35.9, EAST, { doing: "thumb" });
  Object.assign(person("chay", 40, 60.2, EAST), { running: true, stepRate: 10.5, patrol: [[53.1, 60.2], [53.1, 73.8], [36.6, 73.8], [36.6, 60.2]] });
  Object.assign(person("ti", 54, 71.6, 0, { doing: "play" }), { running: true, stepRate: 12, patrol: [[54, 71.6], [60.6, 71.9]] });
  person("ut", 57.6, 60.4, 0, { sit: true, doing: "swing" });
  person("me", 0, 28, 0, { sit: true }, false);
  person("di", 0, 28, 0, { sit: true }, false);
  // Xe bánh mì của cô hàng rong
  const cartWheels = [];
  {
    const g = new THREE.Group();
    g.position.set(0, 0, 0.95);
    vendor.g.add(g);
    const m = Scenery.makeBatch(g);
    // Bánh xe để riêng ra thì mới lăn được
    const wheel = (x, z) => {
      const w = new THREE.Group(), b = Scenery.makeBatch(w);
      w.position.set(x, 0.198, z);
      b.add(M.than, new THREE.TorusGeometry(0.17, 0.028, 8, 22), b.place(0, 0, 0, 0, Math.PI / 2));
      for (let i = 0; i < 3; i++) b.box(M.inox, 0, -0.16, 0, 0.012, 0.32, 0.016, { rx: (i * Math.PI) / 3 });
      b.flush();
      g.add(w);
      cartWheels.push(w);
    };
    m.box(M.inox, 0, 0.42, 0, 0.62, 0.42, 0.95);
    m.box(dye("gloss", "#c93a40"), 0, 0.5, 0, 0.64, 0.24, 0.97);
    m.box(M.kinh, 0, 0.84, 0.02, 0.56, 0.4, 0.86);
    m.box(M.do, 0, 1.24, 0, 0.72, 0.05, 1.05);
    for (const a of [-0.29, 0.29]) for (const b of [-0.44, 0.46]) m.rod(M.inox, [a, 0.8, b], [a, 1.26, b], 0.012);
    for (let i = 0; i < 9; i++) m.add(M.banhMi, new THREE.CapsuleGeometry(0.045, 0.16, 4, 10), m.place(-0.17 + (i % 3) * 0.17, 0.89, -0.25 + Math.floor(i / 3) * 0.27, Math.PI / 2, 0, 0.12));
    for (const a of [-0.32, 0.32]) for (const b of [-0.3, 0.32]) wheel(a, b);
    for (const b of [-0.3, 0.32]) {
      m.rod(M.sat, [-0.33, 0.2, b], [0.33, 0.2, b], 0.014);
      for (const a of [-0.24, 0.24]) m.rod(M.sat, [a, 0.2, b], [a, 0.44, b], 0.014);
    }
    m.rod(M.inox, [-0.24, 0.9, -0.62], [0.24, 0.9, -0.62], 0.016);
    for (const a of [-0.24, 0.24]) m.rod(M.inox, [a, 0.72, -0.46], [a, 0.9, -0.62], 0.013);
    m.ball(M.den1, 0, 1.18, 0, 0.04);
    m.flush();
    for (const s of [-1, 1]) {
      const board = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshLambertMaterial({ map: Scenery.texture(360, 88, (c) => {
        c.fillStyle = "#ffd98a";
        c.fillRect(0, 0, 360, 88);
        c.fillStyle = "#8a1f22";
        c.font = '900 44px "Segoe UI", system-ui, sans-serif';
        c.textAlign = "center";
        c.fillText("BÁNH MÌ NÓNG", 180, 60);
      }) }));
      board.position.set(s * 0.332, 0.62, 0);
      board.rotation.y = s * EAST;
      g.add(board);
    }
  }

  // Chỗ đang có người đứng, để con gà né. Xe bánh mì nằm trước mặt cô hàng rong
  function crowd() {
    const { x, z } = vendor.g.position, turn = vendor.g.rotation.y;
    return [[x + Math.sin(turn) * 0.95, z + Math.cos(turn) * 0.95, 0.85], ...Object.values(cast).filter((p) => p.g.visible).map((p) => [p.g.position.x, p.g.position.z, 0.42])];
  }

  // Dấu vàng lơ lửng trên đầu người giúp được vụ đang chờ
  const markMat = new THREE.MeshBasicMaterial({ color: "#ffc93c" });
  function mark(ids) {
    for (const [id, p] of Object.entries(cast)) {
      if (ids.includes(id) && !p.mark) {
        p.mark = new THREE.Mesh(new THREE.OctahedronGeometry(0.075), markMat);
        p.mark.scale.y = 1.5;
        p.g.add(p.mark);
      }
      if (p.mark) p.mark.visible = ids.includes(id);
    }
  }
  // Khuya thì chợ nghỉ, con nít đi ngủ. Còn Habibo trực đêm
  const isUp = (id) => now !== "khuya" || !["tam", "bay", "mai", "sau", "tu", "loc", "hung", "chay", "ti", "ut"].includes(id);
  // Mỗi tuần mọi người thay bộ khác, lệch nhau cho khỏi đổi đồng loạt
  function wardrobe(week) {
    Object.keys(cast).forEach((id, i) => LOOKS[id].outfits && People.dress(cast[id], Math.floor((week + i) / 2) % (LOOKS[id].outfits.length + 1)));
  }
  function walkTo(id, x, z) {
    const p = cast[id];
    return new Promise((done) => (p.goal = { x, z, done }));
  }
  function stride(p, dt) {
    const { x, z, done } = p.goal, pos = p.g.position;
    const dx = x - pos.x, dz = z - pos.z, far = Math.hypot(dx, dz), go = (p.running ? 2.9 : 1.45) * dt;
    // Người đi dạo thì đứng lại nhường, không đi xuyên qua bạn
    if (p.patrol && [me, dog.g.position].some((o) => { const a = o.x - pos.x, b = o.z - pos.z; return Math.hypot(a, b) < 1 && a * dx + b * dz > 0; })) return void (p.walking = false);
    let turn = Math.atan2(dx, dz) - p.g.rotation.y;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    p.g.rotation.y += turn * Math.min(1, dt * 8);
    p.walking = far > go;
    if (p.walking) return pos.set(pos.x + (dx / far) * go, 0, pos.z + (dz / far) * go);
    pos.set(x, 0, z);
    p.goal = null;
    done();
  }

  // ---------- Con Abi, chó của xóm ----------

  // Thân hình và cử động nằm bên dog.js. Ở đây chỉ quyết định: đi đâu, làm gì.
  // follow: còn đi theo bao lâu. task: chỗ được sai tới. plan: việc tự bày ra lúc rảnh. missed: bao lâu chưa gặp bạn
  const dog = Object.assign(Dog.make(scene), { follow: 0, task: null, plan: "ngoi", rest: 6, missed: 30, speed: 0, spin: 0, stroke: 0, up: false, down: false, begging: false });
  // Tìm đường cho Abi: chia nền xóm thành ô 0,2 m, rồi loang từ đích ra từng vòng như nước đổ.
  // Mỗi ô nhớ mình cách đích mấy bước, nên Abi cứ bước sang ô có số nhỏ hơn là tới nơi.
  const CELL = 0.2, COLS = 454, ROWS = 444, WESTMOST = -25.6, NORTHMOST = -10;
  const cellOf = (x, z) => Math.max(0, Math.min(ROWS - 1, Math.round((z - NORTHMOST) / CELL))) * COLS + Math.max(0, Math.min(COLS - 1, Math.round((x - WESTMOST) / CELL)));
  const spotOf = (c) => [WESTMOST + (c % COLS) * CELL, NORTHMOST + Math.floor(c / COLS) * CELL];
  const SIDES = [1, -1, COLS, -COLS];
  let floor = null, steps = null, flowKey = "", flooded = false; // flooded: đã loang hết cả khu, không còn ô nào để tìm
  function makeFloor() {
    floor = new Uint8Array(COLS * ROWS);
    for (let r = 1; r < ROWS - 1; r++) floor.fill(1, r * COLS + 1, r * COLS + COLS - 1);
    // Mỗi vật cản tự gạch bỏ mấy ô nó đè lên. Nhanh hơn nhiều so với hỏi từng ô xem có vướng gì không
    for (const { min, max } of solids) {
      if (min.y >= 0.5) continue;
      const a = Math.max(0, Math.ceil((min.x - 0.13 - WESTMOST) / CELL)), b = Math.min(COLS - 1, Math.floor((max.x + 0.13 - WESTMOST) / CELL));
      for (let r = Math.max(0, Math.ceil((min.z - 0.13 - NORTHMOST) / CELL)); r <= Math.min(ROWS - 1, Math.floor((max.z + 0.13 - NORTHMOST) / CELL)); r++) if (b >= a) floor.fill(0, r * COLS + a, r * COLS + b + 1);
    }
  }
  const shut = (c) => { const [x, z] = spotOf(c); return !door.open && Math.abs(x + HEDGE) < 0.25 && z > 21.2 && z < 22.4; };
  // Ô trống gần chỗ này nhất
  function openCell(x, z) {
    let best = -1, near = 1;
    for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) {
      const c = cellOf(x + a * CELL, z + b * CELL), [cx, cz] = spotOf(c), far = Math.hypot(cx - x, cz - z);
      if (floor[c] && far < near) [best, near] = [c, far];
    }
    return best;
  }
  // Điểm kế tiếp trên đường từ (x, z) tới đích, hoặc null nếu không có đường
  function wayTo(x, z, goal) {
    const end = openCell(goal.x, goal.z), from = openCell(x, z);
    if (end < 0 || from < 0) return null;
    if (flowKey !== end + "," + door.open || (steps[from] < 0 && !flooded)) {
      flowKey = end + "," + door.open;
      steps = new Int16Array(floor.length).fill(-1);
      steps[end] = 0;
      flooded = true;
      for (let wave = [end]; wave.length; ) {
        if (steps[from] >= 0) { flooded = false; break; } // loang tới chỗ Abi là đủ, khỏi loang ra cả phố
        const next = [];
        for (const c of wave) for (const s of SIDES) if (floor[c + s] && steps[c + s] < 0 && !shut(c + s)) (steps[c + s] = steps[c] + 1), next.push(c + s);
        wave = next;
      }
    }
    if (steps[from] < 0 || (!steps[from] && !floor[cellOf(goal.x, goal.z)])) return null; // hết đường, hoặc đã đứng sát món nằm trong vật cản
    // Dò theo đường tới khi khuất tầm nhìn, rồi nhắm thẳng tới chỗ xa nhất còn thấy, khỏi đi zíc zắc theo ô
    let c = from, best = from;
    for (let i = 0; i < 16 && steps[c]; i++) {
      c += SIDES.find((s) => steps[c + s] === steps[c] - 1);
      if (i < 1 || straight(x, z, ...spotOf(c))) best = c;
      else break;
    }
    return !steps[best] && floor[cellOf(goal.x, goal.z)] ? [goal.x, goal.z] : spotOf(best);
  }
  function straight(x, z, x1, z1) {
    const n = Math.ceil(Math.hypot(x1 - x, z1 - z) / 0.1);
    for (let i = 1; i <= n; i++) { const c = cellOf(x + ((x1 - x) * i) / n, z + ((z1 - z) * i) / n); if (!floor[c] || shut(c)) return false; }
    return true;
  }
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  // Cô hàng rong đẩy xe tới lui giữa hẻm. Cô nhớ mình đang đi về phía nào (way) và nhanh cỡ nào (pace),
  // nên bị ai chặn đường thì từ từ dừng, họ tránh ra thì đi tiếp từ đúng chỗ đó.
  function pushCart(p, dt) {
    const pos = p.g.position;
    p.way ??= 1;
    p.pace ??= 0;
    if (pos.z > (mode === "tour" ? 25 : 30.5)) p.way = -1;
    if (pos.z < 7.5) p.way = 1;
    const reach = (x, z) => { const a = p.g.rotation.y, dx = x - pos.x, dz = z - pos.z; return Math.hypot(dx - Math.sin(a) * 0.95, dz - Math.cos(a) * 0.95); }; // xa đầu xe bao nhiêu
    // Dừng khi khách lại gần, và phải ra xa hơn hẳn mới đi tiếp. Hai mốc khác nhau thì không bị đi dừng đi dừng
    const far = mode === "walk" ? Math.hypot(me.x - pos.x, me.z - pos.z) : 9;
    p.wait = far < (p.wait ? 2.9 : 2.2) || p.talking || reach(dog.g.position.x, dog.g.position.z) < 0.85;
    const turn = wrap(Math.atan2((0.35 - pos.x) * 0.8, p.way) - p.g.rotation.y);
    const spin = p.wait ? 0 : Math.max(-0.9, Math.min(0.9, turn * 2.5));
    p.spin = (p.spin ?? 0) + (spin - (p.spin ?? 0)) * Math.min(1, dt * 4);
    p.g.rotation.y += p.spin * dt;
    const want = p.wait || Math.abs(turn) > 0.35 ? 0 : 0.8;
    p.pace += Math.max(-1.6 * dt, Math.min(0.9 * dt, want - p.pace));
    pos.x += Math.sin(p.g.rotation.y) * p.pace * dt;
    pos.z += Math.cos(p.g.rotation.y) * p.pace * dt;
    p.walking = p.pace > 0.12 || Math.abs(p.spin) > 0.2;
    p.stepRate = p.pace > 0.12 ? 7.5 * (p.pace / 0.8) : 4;
    for (const w of cartWheels) w.rotation.x += (p.pace * dt) / 0.198;
  }
  // Lúc không ai sai thì Abi tự bày việc ra làm
  const CHORES = ["hit", "hit", "gai", "duoi", "ngoi", "nam", "ngu"], LASTS = { hit: 4.5, gai: 3.2, duoi: 2.2, ngoi: 9, nam: 14, ngu: 26, run: 1.2, moi: 2.4 };
  function ownPlan(dt, away) {
    dog.rest -= dt;
    if (dog.rest > 0) return;
    const p = dog.g.position, near = away < 2.4 && mode === "walk", pickOne = (list) => { const other = list.filter((k) => k !== dog.plan); return other[Math.floor(Math.random() * other.length)]; }; // không làm lại y chang việc vừa xong
    const next = dog.plan === "ngu" ? "duoi" : near ? pickOne(["ngoi", "ngoi", "nam", "ngoi", "moi", "hit"]) : pickOne(now === "khuya" ? ["ngu", "ngu", "nam", "hit"] : CHORES);
    if (mode === "tour") return void ((dog.plan = pickOne(["ngoi", "ngoi", "moi", "gai", "duoi"])), (dog.rest = LASTS[dog.plan])); // màn hình đầu: ngồi yên trước ống kính mà làm trò
    const settle = () => { dog.plan = next; dog.rest = LASTS[next] * (0.8 + Math.random() * 0.6); };
    if (near || next === "duoi" || next === "gai" || Math.random() < 0.3) return settle();
    // Đi loanh quanh một chút rồi mới làm
    const [x, z] = [Math.random() * 2.6 - 1.3, Math.max(6, Math.min(36, p.z + (Math.random() - 0.5) * 9))];
    dog.task = { x, z, stop: 0.2, slow: true, done: settle };
    dog.rest = 1;
  }
  const greet = () => { dog.happy = 3.5; dog.missed = 0; dog.jump(1.5); dog.puff("tim", 2); dog.plan = "ngoi"; dog.rest = 6; };

  function moveDog(dt, t) {
    if (!floor) makeFloor();
    dog.happy = Math.max(0, dog.happy - dt);
    dog.follow = Math.max(0, dog.follow - dt);
    dog.left = gags.chase ? 0 : Math.max(0, dog.left - dt); // thấy bóng là bỏ diễn
    if (!dog.left) dog.trick = "";
    if (dog.sideOf !== dog.trick) dog.faced = false;
    const pos = dog.g.position, playing = watching === dog, walking = mode === "walk";
    let away = Math.hypot(me.x - pos.x, me.z - pos.z);

    // Bạn nhảy thì nó nghiêng đầu ngó, bạn té thì nó chạy lại coi
    if (walking && me.y > 0 && !dog.up && away < 3.5 && !dog.trick) dog.curious = 1.4;
    if (walking && me.fall && !dog.down && away < 9) dog.task = { x: me.x, z: me.z, stop: 0.75, done: () => (dog.puff("tim", 3), (dog.happy = 3)) };
    // Bạn ngồi xuống là nó hiểu: tới giờ vuốt ve
    if (walking && me.low && !dog.low && away > 1.3 && away < 9 && !dog.trick) dog.task = { x: me.x, z: me.z, stop: 1.1, me: true, done: greet };
    [dog.up, dog.down, dog.low] = [me.y > 0, me.fall > 0, me.low];
    // Lâu ngày không gặp thì chạy ra đón
    dog.missed = walking && away < 3 ? 0 : dog.missed + dt;
    const free = !dog.task && !dog.trick && !gags.chase && !playing;
    if (free && walking && active() && dog.missed > 25 && away < 7 && (Math.abs(me.x) < HEDGE || me.z > 38 || me.z < 2 || inMarket(me.x, me.z))) dog.task = { x: me.x, z: me.z, stop: 1.15, me: true, done: greet };
    if (dog.task?.me) Object.assign(dog.task, { x: me.x, z: me.z });

    // Bóng với dép trước, rồi tới chỗ được sai đi, sau cùng mới tới bạn
    let goal = gags.chase ?? dog.task, top = gags.chase ? 5.2 : dog.task?.slow ? 1 : 3.6;
    if (!goal && playing && !dog.trick && (away > 1.3 || away < 0.72)) {
      const [ux, uz] = away > 0.3 && away < 4 ? [(pos.x - me.x) / away, (pos.z - me.z) / away] : [-Math.sin(me.yaw), -Math.cos(me.yaw)];
      goal = { x: me.x + ux * 1.0, z: me.z + uz * 1.0, stop: 0.1 };
    }
    if (!goal && dog.follow > 0 && away > 1.35) goal = { x: me.x, z: me.z, stop: 1.2 };
    if (!goal && !dog.trick && !playing && !dog.follow) ownPlan(dt, away);
    const left = goal ? Math.hypot(goal.x - pos.x, goal.z - pos.z) : 0;
    const way = goal && !dog.trick && left > goal.stop ? wayTo(pos.x, pos.z, goal) : null;
    if (!way && dog.task && !gags.chase) {
      const { done } = dog.task;
      dog.task = null;
      done?.();
    }

    // Quay mặt trước rồi mới bước, và luôn bước về phía mặt đang nhìn. Nhờ vậy không còn cảnh trượt ngang.
    let turn = 0;
    if (way) turn = wrap(Math.atan2(way[0] - pos.x, way[1] - pos.z) - dog.g.rotation.y);
    else if (walking && (playing || away < 2.6) && (playing && !dog.faced || !["lan", "chet", "ngu", "an"].includes(dog.trick || (playing ? "" : dog.plan)))) {
      // Trò nào nằm dài thì xoay ngang cho thấy hết người, trò nào bắt tay thì nhìn thẳng mặt
      const aside = !playing ? 0 : ({ lan: 1.45, chet: 1.45, an: 0.8, nam: 0.9, moi: 0.8, duoi: 1, battay: 0, xin: 0, sua: 0.2 }[dog.trick] ?? 0.42);
      const ahead = Math.atan2(me.x - pos.x, me.z - pos.z);
      if (dog.sideOf !== dog.trick) { // mỗi trò chọn một bên, bên nào trống thì quay đầu qua đó để khỏi chui vô ghế
        const room = (a) => [-0.4, 0, 0.4].filter((d) => straight(pos.x, pos.z, pos.x + Math.sin(a + d) * 0.9, pos.z + Math.cos(a + d) * 0.9)).length;
        dog.sideOf = dog.trick;
        dog.side = room(ahead + aside) >= room(ahead - aside) ? 1 : -1;
      }
      turn = wrap(ahead + aside * dog.side - dog.g.rotation.y);
      const calmDown = playing ? (dog.faced ? 0.7 : 0.1) : 1.1; // lệch nhiều mới đứng dậy xoay, lệch ít thì chỉ quay đầu
      if (Math.abs(turn) < calmDown && Math.abs(dog.spin) < 0.6) (turn = 0), (dog.faced = true);
      else dog.faced = false;
    } else if (mode === "tour") turn = wrap(Math.atan2(camera.position.x - pos.x, camera.position.z - pos.z) + 0.3 - dog.g.rotation.y) * (dog.plan === "ngu" ? 0 : 0.5);
    // Đang ngồi hay nằm thì đứng dậy đã, rồi mới xoay người hay bước đi
    const turning = Math.abs(turn) > 0.05 && mode !== "tour", ready = dog.ready() || mode === "tour";
    if (turning && dog.trick) dog.left += dt; // chưa xoay xong thì chưa tính giờ diễn
    const rate = dog.trick === "xoay" && ready ? 5.4 : ready ? Math.max(-5.5, Math.min(5.5, turn * 7)) : 0;
    dog.spin += (rate - dog.spin) * Math.min(1, dt * 11);
    dog.g.rotation.y += dog.spin * dt;
    const pace = way && ready ? Math.min(top, 0.55 + left * 2) * Math.max(0, Math.cos(turn)) ** 1.5 : 0;
    dog.speed += Math.max(-13 * dt, Math.min(7 * dt, pace - dog.speed));
    if (dog.speed > 0.01) {
      const go = dog.speed * dt, a = dog.g.rotation.y, x = pos.x + Math.sin(a) * go, z = pos.z + Math.cos(a) * go;
      if (floor[cellOf(x, z)] || !floor[cellOf(pos.x, pos.z)]) pos.set(x, 0, z);
      else if (way) { const [dx, dz] = [way[0] - pos.x, way[1] - pos.z], far = Math.hypot(dx, dz) || 1; pos.set(pos.x + (dx / far) * go, 0, pos.z + (dz / far) * go); } // sát tường thì lách theo đường
      else dog.speed = 0;
    }
    // Bạn đi đâm vô thì nó né ra
    away = Math.hypot(me.x - pos.x, me.z - pos.z);
    if (walking && away < 0.5 && !playing && !way) {
      const from = Math.atan2(pos.x - me.x, pos.z - me.z), out = [0, 0.7, -0.7, 1.4, -1.4].map((d) => [pos.x + Math.sin(from + d) * 0.8, pos.z + Math.cos(from + d) * 0.8]).find(([x, z]) => floor[cellOf(x, z)]);
      if (out) dog.task = { x: out[0], z: out[1], stop: 0.15, done() {} };
    }

    dog.stroke = Math.max(0, dog.stroke - dt * 2.5);
    dog.pet += ((dog.stroke > 0 ? 1 : 0) - dog.pet) * Math.min(1, dt * 6);
    const busy = way || gags.chase, close = walking && away < 2.2;
    const idle = busy ? "dung" : playing ? "ngoi" : close && dog.begging ? "xin" : dog.follow ? (away < 1.6 ? "ngoi" : "dung") : dog.task ? "dung" : dog.plan;
    dog.tick(dt, t, { speed: dog.speed, spin: dog.trick === "xoay" ? 0 : dog.spin, eye: !way && (mode === "tour" || away < 5) ? camera.position : null, idle, turning });
  }

  // Điện thoại đặt trên bàn trong đêm đầu tiên
  const deskPhone = new THREE.Group();
  deskPhone.position.set(-4.42, 0.748, 17.68);
  {
    const m = Scenery.makeBatch(deskPhone);
    m.box(M.than, 0, 0, 0, 0.095, 0.014, 0.19);
    m.box(dye(new THREE.MeshBasicMaterial({ color: "#bfe0ff" })), 0, 0.0142, 0, 0.082, 0.001, 0.172);
    m.flush();
  }
  deskPhone.visible = false;
  scene.add(deskPhone);

  // ---------- Đồ vật bấm được ----------

  const things = [];
  // act và arg được gửi cho game.js. when: lúc nào thì món này bấm được.
  function thing(label, [x, y, z], [w, h, d], act, arg, when = () => true) {
    const t = { label, act, arg, when, area: new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + h, z + d / 2)) };
    things.push(t);
    return t;
  }
  // Bấm vào con vật hay người đang di chuyển: vùng bấm đi theo họ
  const movingThing = (label, follow, wide, high, ...rest) => Object.assign(thing(label, [0, 0, 0], [wide, high, wide], ...rest), { follow, wide, high });
  const ray = new THREE.Raycaster();
  const hitPoint = new THREE.Vector3();
  const middle = new THREE.Vector2();
  function pick(point = middle) {
    if (me.ride) return null; // đang ngồi đu hay nằm võng thì khỏi bấm gì khác
    ray.setFromCamera(point, camera);
    let best = null, near = 3.1;
    for (const t of things) {
      if (!t.when()) continue;
      if (t.follow) t.area.setFromCenterAndSize(hitPoint.copy(t.follow.position).setY(t.high / 2), new THREE.Vector3(t.wide, t.high, t.wide)); // đồ vật biết đi
      if (!ray.ray.intersectBox(t.area, hitPoint)) continue;
      const d = t.area.containsPoint(camera.position) ? 0.1 : hitPoint.distanceTo(camera.position);
      if (d < near) [best, near] = [t, d];
    }
    if (!best) return null;
    for (const s of solids) {
      if (!s.intersectsBox(best.area) && ray.ray.intersectBox(s, hitPoint) && hitPoint.distanceTo(camera.position) < near - 0.05) return null;
    }
    return best;
  }

  const ODDS = Object.fromEntries(Object.entries(alley.odds).map(([k, { label, at, size }]) => [k, { label, at, size }]));
  const KEEPSAKES = Object.fromEntries(Object.entries(alley.keepsakes).map(([k, { label, at, size }]) => [k, { label, at, size }]));
  KEEPSAKES.me = { label: "Xem hũ muối mè", at: [-4.12, 0.74, 17.3], size: [0.2, 0.24, 0.2] };
  const odd = (kind) => Object.entries(alley.odds).forEach(([k, o]) => (o.group.visible = k === kind));
  const keepsakes = (ids) => Object.entries(alley.keepsakes).forEach(([k, o]) => (o.group.visible = ids.includes(k)));

  // ---------- Đi lại ----------

  const me = { x: -4.9, z: 20.2, yaw: WEST, pitch: 0, bob: 0, eye: 1.52, fixed: false, vx: 0, vz: 0, y: 0, vy: 0, lift: 0, fall: 0 }; // y: chân cách đất bao nhiêu, lift: y đã làm mượt cho máy quay. fall: còn nằm dưới đất bao nhiêu giây
  const input = { keys: new Set(), stick: [0, 0] };
  const door = { open: true, angle: 1.75, leaf: new THREE.Box3(new THREE.Vector3(-HEDGE - 0.98, 0, 22.24), new THREE.Vector3(-HEDGE, 2.15, 22.44)), wall: new THREE.Box3(new THREE.Vector3(-HEDGE - 0.1, 0, 21.3), new THREE.Vector3(-HEDGE + 0.1, 2.15, 22.3)) };
  function setDoor(open) {
    if (door.open !== open) Sound.play("door");
    door.open = open;
  }
  let crouch = 0; // mắt đang hạ xuống bao nhiêu mét
  const LOW_EYE = 0.84;
  // Ngồi xuống chỉ hạ mắt và đi chậm lại, thân vẫn chiếm chỗ như cũ. Vậy nên không chui được vô gầm đồ rồi kẹt trong đó.
  const sit = (on = !me.low) => (me.low = on && !me.fixed && !me.fall && mode === "walk");
  const BODY = 0.24; // nửa bề ngang của bạn
  // Đứng ở (x, z) thì lấn vào khối b bao nhiêu mét, 0 là không chạm
  const into = (b, x, z) => Math.max(0, Math.min(x + BODY - b.min.x, b.max.x - x + BODY, z + BODY - b.min.z, b.max.z - z + BODY));
  // Bước được khi không chạm gì, hoặc đang lỡ lún thì bước đó phải làm bớt lún. Xét riêng từng món,
  // nên đứng sát người khác không còn là vé đi xuyên tường.
  // foot: chân đang cao tới đâu. Món nào thấp hơn thì bước qua được
  function blocked(x, z, x0 = x, z0 = z, foot = 0.35) {
    const worse = (now, was) => now > 0 && (now >= was || (x === x0 && z === z0));
    return solids.some((b) => b.min.y < 1.4 && b.max.y > Math.min(foot, CLIMB) && worse(into(b, x, z), into(b, x0, z0))) ||
      worse(into(door.open ? door.leaf : door.wall, x, z), into(door.open ? door.leaf : door.wall, x0, z0)) || // cửa mở thì cánh cửa nằm trong phòng
      (z > 40 && alley.street.cars.some((c) => worse(into(c.box, x, z), into(c.box, x0, z0)))) || // xe ngoài phố
      worse(0.62 - Math.hypot(crowd()[0][0] - x, crowd()[0][1] - z), 0.62 - Math.hypot(crowd()[0][0] - x0, crowd()[0][1] - z0)) || // xe bánh mì
      Object.values(cast).some(({ g }) => g.visible && worse(0.42 - Math.hypot(g.position.x - x, g.position.z - z), 0.42 - Math.hypot(g.position.x - x0, g.position.z - z0)));
  }
  // Nhảy: bật lên, trọng lực kéo xuống, chân chạm món gì thấp thì đứng luôn trên đó
  const CLIMB = 0.9; // cao hơn mức này thì không leo lên được, khỏi trèo rào ra khỏi xóm
  const flying = () => me.y > 0 || me.vy > 0;
  function floorAt(x, z) {
    let top = 0;
    for (const b of solids) if (b.max.y > top && b.max.y <= Math.min(me.y + 0.2, CLIMB) && x + 0.12 > b.min.x && x - 0.12 < b.max.x && z + 0.12 > b.min.z && z - 0.12 < b.max.z) top = b.max.y;
    return top;
  }
  // ---------- Trò chơi ngồi lên được: xích đu, cầu trượt, võng ----------
  const TOWN = alley.street.town.out;
  function ride(kind, seat = 0) {
    if (me.ride || me.fall || mode !== "walk") return;
    sit(false);
    Object.assign(me, { ride: { kind, seat, t: 0 }, fixed: true, yaw: kind === "vong" ? 0 : Math.PI, pitch: 0, vx: 0, vz: 0, y: 0, vy: 0, lift: 0 });
    if (kind === "xichdu") TOWN.moving.swings[0].push = 0.3;
  }
  function getOff([x, z]) {
    Object.assign(me, { ride: null, fixed: false, x, z, eye: 1.52, sway: 0 });
  }
  function rideOn(dt) {
    const r = me.ride, k = input.keys, ahead = k.has("KeyW") || k.has("ArrowUp") || input.stick[1] < -0.3, back = k.has("KeyS") || k.has("ArrowDown") || input.stick[1] > 0.6;
    r.t += dt;
    if (r.kind === "xichdu") {
      const s = TOWN.moving.swings[0], a = s.g.rotation.x;
      s.push = Math.max(0.12, Math.min(0.85, s.push + (ahead ? dt * 0.2 : 0)));
      Object.assign(me, { x: s.x, z: s.z - Math.sin(a) * 1.9, eye: 2.5 - Math.cos(a) * 1.98 + 0.74, sway: -a * 0.55 });
      if (back && r.t > 0.5) getOff([s.x, s.z + 1.6]);
      return;
    }
    if (r.kind === "vong") {
      // Nằm ngửa trên võng, đầu quay về phía quán. W hoặc S là nhún cho võng đưa
      const s = TOWN.moving.hammocks[r.seat], a = s.g.rotation.z;
      s.push = Math.max(0.07, Math.min(0.5, s.push + (ahead || back ? dt * 0.16 : 0)));
      Object.assign(me, { x: s.x + Math.sin(a) * 0.55, z: s.z + 0.62, eye: 1.42 - Math.cos(a) * 0.52, sway: a * 0.8 });
      return;
    }
    // Cầu trượt: leo thang, ngồi xuống, rồi tuột
    const [x, z] = [60.6, 64.2], step = (a, b) => Math.max(0, Math.min(1, (r.t - a) / (b - a))), up = step(0, 1.6), down = step(2.1, 3.1) ** 2;
    if (!r.said && r.t > 2.1) (r.said = true), Sound.play("slip");
    Object.assign(me, { x, z: z - 2.75 + up * 1.65 + step(1.6, 2.1) * 0.4 + down * 3.1, eye: 1.52 + up * 1.75 - step(1.6, 2.1) * 0.75 - down * 1.5, sway: 0 });
    if (r.t > 3.25) getOff([x, z + 3.2]);
  }
  // Bị xe quệt: văng nhẹ một vòng cung vào lề gần nhất rồi ngồi bệt xuống. Chỉ thấy sao, không mất gì hết
  function bumped(c) {
    if (me.fall || me.ride || mode !== "walk") return;
    const z = me.z < PHO.road ? 40.3 : 48.8, x = me.x + c.lane * 1.5;
    const clear = [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2, 3.2, -3.2].map((d) => Math.max(PHO.x0 + 1, Math.min(PHO.x1 - 1, x + d))).find((a) => !blocked(a, z)) ?? me.x;
    Object.assign(me, { knock: { x0: me.x, z0: me.z, x1: clear, z1: z, t: 0 }, fall: 2.85, low: false, vx: 0, vz: 0 });
    Sound.play("boing");
    setTimeout(() => Sound.play("bonk"), 720);
    onGag("bump");
  }
  alley.street.onBump = bumped;
  function fly(dt) {
    const k = me.knock, t = (k.t = Math.min(1, k.t + dt / 0.75)), e = t * (2 - t);
    me.x = k.x0 + (k.x1 - k.x0) * e, me.z = k.z0 + (k.z1 - k.z0) * e;
    me.air = Math.sin(t * Math.PI) * 0.7;
    if (t === 1) (me.knock = null), (me.air = 0);
  }
  function jump() {
    if (me.ride?.kind === "xichdu") return getOff([TOWN.moving.swings[0].x, 62]);
    if (me.ride?.kind === "vong") {
      const { x, z } = TOWN.moving.hammocks[me.ride.seat];
      return getOff([[x - 0.9, z - 0.9], [x + 0.9, z - 0.9], [x, z - 1.9], [x, z + 1.9]].find(([a, b]) => !blocked(a, b)) ?? [x, z - 2.2]);
    }
    if (me.fixed || me.fall || mode !== "walk" || me.vy || me.y > floorAt(me.x, me.z) + 0.01) return;
    if (me.low) return void sit(false); // đang ngồi thì phím nhảy là đứng dậy
    me.vy = 3.9;
    Sound.play("jump");
  }
  function rise(dt) {
    if (flying()) {
      const down = floorAt(me.x, me.z);
      me.vy -= 10.5 * dt;
      me.y += me.vy * dt;
      if (me.y > 0.98) (me.y = 0.98), (me.vy = Math.min(0, me.vy)); // đụng trần
      if (me.vy <= 0 && me.y <= down) {
        if (me.vy < -1.5) Sound.play("step");
        me.y = down;
        me.vy = 0;
      }
    }
    me.lift += (me.y - me.lift) * Math.min(1, dt * 24);
  }
  function walk(dt, free) {
    rise(dt);
    if (me.fall) free = false;
    const k = free ? input.keys : new Set(), stick = free ? input.stick : [0, 0];
    let side = (k.has("KeyD") || k.has("ArrowRight") ? 1 : 0) - (k.has("KeyA") || k.has("ArrowLeft") ? 1 : 0) + stick[0];
    let ahead = (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0) - (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0) - stick[1];
    const len = Math.hypot(side, ahead);
    if (len > 1) (side /= len), (ahead /= len);
    const speed = me.low ? 1.35 : k.has("ShiftLeft") || k.has("ShiftRight") ? 4.6 : 2.75;
    const sin = Math.sin(me.yaw), cos = Math.cos(me.yaw), ease = Math.min(1, dt * (me.fall ? 2.5 : 11));
    me.vx += ((side * cos - ahead * sin) * speed - me.vx) * ease;
    me.vz += ((-side * sin - ahead * cos) * speed - me.vz) * ease;
    const going = Math.hypot(me.vx, me.vz);
    if (going < 0.05) return (me.bob += (Math.round(me.bob / Math.PI) * Math.PI - me.bob) * ease);
    const foot = flying() ? me.y + 0.2 : 0.35;
    if (!blocked(me.x + me.vx * dt, me.z, me.x, me.z, foot)) me.x += me.vx * dt;
    if (!blocked(me.x, me.z + me.vz * dt, me.x, me.z, foot)) me.z += me.vz * dt;
    if (me.vy || me.y > floorAt(me.x, me.z) + 0.01) return; // đang lơ lửng thì không có tiếng chân
    const before = Math.floor(me.bob / Math.PI);
    me.bob += going * dt * 3.7;
    if (Math.floor(me.bob / Math.PI) !== before) Sound.play("step");
  }
  function look(dx, dy) {
    me.yaw -= dx;
    me.pitch = Math.max(-1.3, Math.min(1.3, me.pitch - dy));
  }

  // Những chỗ game có thể đưa người chơi tới: x, z, hướng nhìn, độ cao mắt
  const SPOTS = {
    phong: [-5.3, 20.2, WEST + 0.32, -0.04],
    ban: [-4.55, 19.35, 0, -0.27],
    giuong: [-4.0, 19.9, 0.28, -0.16],
    tradda: [0.15, 29.45, WEST + 0.32, -0.12, 1.14],
    quay: [6.7, 11.4, EAST, -0.13],
    quan: [3.0, 11.5, WEST, -0.03],
    hem: [-1.2, 21.8, WEST, 0],
  };
  let mode = "tour"; // tour: máy quay tự trôi ở trang đầu. feast: bữa lẩu cuối game. walk: người chơi tự đi
  let watching = null; // đang nói chuyện với ai thì máy quay nhìn người đó
  let gags = null, onGag = () => {}, atEdge = false; // atEdge: đang đụng chỗ hết đường đi
  function goTo(name) {
    const [x, z, yaw, pitch, eye = 1.52] = SPOTS[name];
    Object.assign(me, { x, z, yaw, pitch, eye, bob: 0, vx: 0, vz: 0, y: 0, vy: 0, lift: 0, fall: 0, low: false, fixed: name === "quay", ride: null, knock: null, air: 0, sway: 0 });
    crouch = 0;
    leaveFeast();
    mode = "walk";
    // Sang cảnh khác mà Abi còn kẹt trong nhà người ta thì cho nó về chỗ nằm
    if (Math.abs(dog.g.position.x) > HEDGE - 0.3) dog.g.position.set(-0.6, 0, 24.8);
    Object.assign(dog, { task: null, trick: "", left: 0, follow: 0 });
  }
  const face = (id) => (watching = id === "abi" ? dog : cast[id]?.g.visible ? cast[id] : null);

  // Bữa lẩu cuối game: ai còn liên lạc thì ngồi quanh bàn
  const seats = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + 0.3, x = Math.cos(a) * 1.02, z = 28.9 + Math.sin(a) * 1.02;
    seats.push([x, z, Math.atan2(-x, 28.9 - z)]);
    const m = Scenery.makeBatch(alley.feast);
    m.tube(i % 2 ? M.do : M.xanhNhua, x, 0, z, 0.15, 0.19, 0.43, { sides: 18 });
    m.flush();
  }
  function leaveFeast() {
    if (!alley.feast.visible) return;
    alley.feast.visible = false;
    for (const p of Object.values(cast)) {
      p.g.position.set(p.home.x, 0, p.home.z);
      p.g.rotation.y = p.home.turn;
      p.doing = p.home.doing;
      p.talking = false;
      if (p.held) p.held.visible = true;
    }
    cast.me.g.visible = cast.di.g.visible = false;
    cast.co.g.visible = cast.bac.g.visible = true;
  }
  function gather(ids) {
    watching = null;
    mode = "feast";
    alley.feast.visible = true;
    for (const id of ["khang", "vy", "quan", "linh", "co"]) cast[id].g.visible = false;
    ids.forEach((id, i) => {
      const p = cast[id], [x, z, turn] = seats[ids.length < 5 ? (i * 2 + (i > 2 ? 1 : 0)) % 6 : i];
      p.goal = null;
      p.walking = false;
      p.g.visible = true;
      p.g.position.set(x, 0, z);
      p.g.rotation.y = turn;
      p.doing = ["sit", "cheer", "tea"][i % 3];
      if (p.held) p.held.visible = id === "linh";
    });
    setTime("toi", true);
    setRain(false);
  }

  // ---------- Vòng lặp: mỗi khung hình tính lại một lần ----------

  let active = () => false, onAim = () => {}, onPlace = () => {};
  let aimed = null, place = "", last = 0, clock = 0, lastShadow = 0, zoom = 1, soft = 0;
  let scale = 1, slow = [], lost = false, onLost = () => {};
  const paused = () => document.body.classList.contains("paused");

  function resize() {
    const w = innerWidth, h = innerHeight;
    const lines = Math.min(h * Math.min(devicePixelRatio, 2), touch ? 1000 : 1080) * scale;
    const [a, b] = [Math.max(2, Math.round((w / h) * lines)), Math.max(2, Math.round(lines))];
    renderer.setPixelRatio(1);
    renderer.setSize(a, b, false);
    lens.size(a, b);
    splashes.material.uniforms.big.value = dust.material.uniforms.big.value = b;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  // Máy vẽ không kịp thì tự giảm độ nét, giảm nữa thì bỏ bớt hiệu ứng
  function keepSmooth(ms) {
    if (ms > 160 || document.hidden || !document.hasFocus()) return; // cửa sổ khác đang ở trên thì trình duyệt tự vẽ chậm lại, không tính
    slow.push(ms);
    if (slow.length < 70) return;
    const middleOne = slow.sort((a, b) => a - b)[35];
    slow = [];
    if (middleOne < 24 || scale < 0.5) return;
    quality(scale * 0.8);
  }
  function quality(value) {
    scale = value;
    lens.rich(scale >= 0.7);
    resize();
  }

  function frame(t) {
    requestAnimationFrame(frame);
    const ms = t - last;
    last = t;
    if (lost) return;
    if (!paused()) {
      keepSmooth(ms);
      const dt = Math.min(0.25, ms / 1000 || 0);
      update(dt, (clock += dt)); // đồng hồ riêng của xóm, để lúc tạm dừng thì mọi thứ đứng yên
    }
    lens.render(scene, camera);
  }

  // Card đồ họa có thể bị ngắt giữa chừng (máy quá tải, vừa ngủ dậy). Có lại thì three.js tự nạp đồ,
  // mình chỉ phải chụp lại ảnh trời, tính lại bóng, và vẽ nhẹ hơn một nấc.
  canvas.addEventListener("webglcontextlost", () => onLost((lost = true)));
  canvas.addEventListener("webglcontextrestored", () => {
    lost = false;
    reflect();
    quality(Math.max(0.5, scale * 0.8));
    renderer.shadowMap.needsUpdate = true;
    onLost(false);
  });

  // Dịch hết hiệu ứng và nạp hết ảnh lên card đồ họa trước khi chơi. Không làm vậy thì quay đầu gặp món mới là khựng.
  async function warm() {
    const hidden = [], culled = [];
    scene.traverse((o) => {
      if (!o.visible) hidden.push(o), (o.visible = true);
      if (o.frustumCulled) culled.push(o), (o.frustumCulled = false);
    });
    renderer.setRenderTarget(lens.shot);
    const ready = renderer.compileAsync(scene, camera);
    renderer.setRenderTarget(null);
    await Promise.race([ready, new Promise((done) => setTimeout(done, 8000))]);
    renderer.shadowMap.needsUpdate = true;
    lens.render(scene, camera);
    for (const o of hidden) o.visible = false;
    for (const o of culled) o.frustumCulled = true;
    renderer.shadowMap.needsUpdate = true;
  }

  const headAt = new THREE.Vector3();
  function update(dt, t) {
    const calm = Math.min(dt, 0.05);
    const free = active();
    if (mode !== "tour" && camera.view?.enabled) camera.clearViewOffset();
    if (mode === "tour") {
      // Ngồi xổm trước mặt Abi, sau lưng nó là cả con hẻm
      camera.position.set(Math.sin(t * 0.17) * 0.16, 0.7 + Math.sin(t * 0.23) * 0.05, 33.45 + Math.sin(t * 0.11) * 0.08);
      camera.lookAt(0, 0.52, 31.6);
      // Bảng chọn che mất một phần màn hình, nên dời cả khung hình về phía còn trống
      const [w, h] = [innerWidth, innerHeight], [sx, sy] = w > h || w > 760 ? [-0.19, 0] : [0, 0.29];
      if (!camera.view?.enabled || camera.view.fullWidth !== w || camera.view.fullHeight !== h) camera.setViewOffset(w, h, sx * w, sy * h, w, h);
    } else if (mode === "feast") {
      const a = Math.sin(t * 0.13) * 0.55;
      camera.position.set(Math.sin(a) * 1.75, 1.66 + Math.sin(t * 0.19) * 0.12, 28.9 + Math.cos(a) * 3.1);
      camera.lookAt(0, 0.92, 28.9);
    } else {
      if (me.ride) rideOn(free ? calm : 0);
      else if (me.knock) fly(calm);
      else if (!me.fixed) walk(calm, free);
      if (watching) {
        if (watching === dog) headAt.copy(dog.g.position).setY(innerHeight < 520 ? 0.12 : 0.2); // nhìn vô bụng nó, để cả con nằm trên khung chữ
        else watching.head.getWorldPosition(headAt);
        const dx = headAt.x - me.x, dz = headAt.z - me.z;
        let turn = Math.atan2(-dx, -dz) - me.yaw;
        turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        me.yaw += turn * Math.min(1, calm * 6);
        // Nhìn thấp hơn đầu một chút, để mặt người nằm ở nửa trên, chừa chỗ cho khung chữ
        me.pitch += (Math.atan2(headAt.y - (watching === dog ? 0 : 0.2) - me.eye + crouch, Math.hypot(dx, dz)) - me.pitch) * Math.min(1, calm * 6);
      }
      crouch += ((watching === dog || me.low ? Math.max(0, me.eye - LOW_EYE) : 0) - crouch) * Math.min(1, calm * 9); // chơi với chó thì ngồi xổm xuống
      camera.position.set(me.x, me.eye + me.lift - crouch + Math.sin(me.bob) ** 2 * 0.014, me.z); // sin² lên xuống tròn, không nảy cục như |sin|
      camera.position.y += me.air ?? 0;
      camera.rotation.set(me.pitch + (me.sway ?? 0), me.yaw, (me.air ?? 0) * 0.4);
      if (me.fall) {
        // Trượt vỏ chuối: ngã ngửa trong 0,35 giây, nằm ngắm trời, rồi lồm cồm ngồi dậy
        me.fall = Math.max(0, me.fall - calm);
        const down = Math.max(0, Math.min(1, (2.1 - me.fall) / 0.35)), up = Math.min(1, me.fall / 0.7);
        const k = Math.min(down * down, up * up * (3 - 2 * up));
        camera.position.y += (0.24 - me.eye + crouch) * k;
        camera.rotation.x += (1.05 - me.pitch) * k;
        camera.rotation.z += Math.sin(k * 2.6) * 0.3 + k * 0.22;
      }
    }
    zoom += ((watching ? 0.8 : mode === "tour" ? 0.72 : 1) - zoom) * Math.min(1, calm * 5);
    const fov = (camera.aspect < 1 ? 80 : 66) * zoom;
    if (Math.abs(fov - camera.fov) > 0.02) (camera.fov = fov), camera.updateProjectionMatrix();
    soft += ((watching || document.body.classList.contains("phone-on") ? 0.9 : 0) - soft) * Math.min(1, calm * 6);
    lens.look.blur.value = mode === "tour" ? 0 : soft;
    lens.look.time.value = t % 10;

    follow();
    weather(dt, t);
    glow.position.copy(camera.position);
    dome.position.copy(camera.position);
    for (const it of [drops, splashes, dust]) {
      it.material.uniforms.time.value = t;
      it.material.uniforms.eye.value.copy(camera.position);
    }

    door.angle += ((door.open ? 1.75 : 0) - door.angle) * Math.min(1, calm * 7);
    alley.door.rotation.y = door.angle;
    // Quạt tắt thì quay chậm dần rồi mới đứng
    for (const s of alley.spin) (s.now = (s.now ?? 1) + ((s.off ? 0 : 1) - (s.now ?? 1)) * Math.min(1, calm * 1.4)), (s[0].rotation[s[1]] += calm * s[2] * s.now);
    alley.sway.forEach((g, i) => (g.rotation.x = Math.sin(t * 1.3 + i) * 0.09 + Math.sin(t * 2.9 + i * 2) * 0.03 + (rain ? 0.12 : 0)));

    for (const [id, p] of Object.entries(cast)) {
      if (!p.g.visible) continue;
      if (id === "co" && !p.goal) {
        pushCart(p, calm);
      }
      if (p.patrol && !p.goal) { const [x, z] = p.patrol[(p.leg = ((p.leg ?? 0) + 1) % p.patrol.length)]; p.goal = { x, z, done() {} }; }
      if (p.goal) stride(p, dt);
      // Người ở khu khác thì khỏi vẽ, khỏi cử động
      p.hips.visible = Math.hypot(p.g.position.x - camera.position.x, p.g.position.z - camera.position.z) < (mode === "walk" && !inMarket(me.x, me.z) && me.z > 3 && me.z < 36 && Math.abs(p.g.position.x) > 8 ? 9 : 48);
      if (!isUp(id)) p.hips.visible = false;
      if (p.hips.visible) People.animate(p, t, calm, mode === "walk" ? camera.position : null);
      if (p.mark?.visible) (p.mark.position.y = (p.sit ? 1.62 : 1.92) + Math.sin(t * 2.4) * 0.04), (p.mark.rotation.y = t * 1.8);
    }
    gags.update(calm, t, mode === "walk" && free && !me.fixed, Math.hypot(me.vx, me.vz));
    gags.stars(camera, t);
    moveDog(calm, t);
    alley.street.update(calm, t, mode === "walk" ? [[me.x, me.z, true], [dog.g.position.x, dog.g.position.z, false]] : []);
    {
      // Bé Na ngồi trên xích đu thứ hai, đu tới đâu người theo tới đó
      const s = TOWN.moving.swings[1], a = s.g.rotation.x, { g } = cast.ut;
      g.position.set(s.x, 2.17 - Math.cos(a) * 1.97, s.z - Math.sin(a) * 1.97), (g.rotation.x = a);
    }
    const far = mode === "walk" && ((me.z > 38 && (me.x < PHO.x0 + 0.7 || me.x > PHO.x1 - 0.7)) || (me.z < 2 && (me.x < KENH.x0 + 0.6 || me.x > KENH.x1 - 0.6)));
    if (far && !atEdge) onGag("edge");
    atEdge = far;

    const here = mode !== "walk" ? "title" : inStore(me.x, me.z) ? "tiem" : inMarket(me.x, me.z) ? "cho" : me.z > 51.8 && me.x > 31 ? "vuon" : me.z > 38 ? "pho" : me.z < 2 ? "kenh" : me.x < -HEDGE && me.z > 17 && me.z < 23 ? "phong" : me.x > HEDGE && me.z > 8 && me.z < 15 ? "quan" : "hem";
    if (here !== place) onPlace((place = here));
    // Tính bóng theo giây chứ không theo khung hình, để màn 144 Hz không phải làm gấp đôi màn 60 Hz
    if (t - lastShadow > (touch ? 0.1 : 0.033) && sun.intensity > 0.6) (lastShadow = t), (renderer.shadowMap.needsUpdate = true);
    const next = free && mode === "walk" ? pick() : null;
    if (next !== aimed) onAim((aimed = next));
  }

  // ---------- Chụp ảnh trong xóm ----------

  function photo(w, h, fov, [x, y, z], [pitch, yaw]) {
    const keep = [camera.aspect, camera.fov];
    if (camera.view?.enabled) camera.clearViewOffset();
    renderer.setSize(w, h, false);
    lens.size(w, h);
    Object.assign(camera, { aspect: w / h, fov });
    camera.updateProjectionMatrix();
    camera.position.set(x, y, z);
    camera.rotation.set(pitch, yaw, 0);
    dome.position.copy(camera.position);
    renderer.shadowMap.needsUpdate = true;
    const blur = lens.look.blur.value;
    lens.look.blur.value = 0;
    lens.render(scene, camera);
    const url = canvas.toDataURL("image/jpeg", 0.88);
    lens.look.blur.value = blur;
    Object.assign(camera, { aspect: keep[0], fov: keep[1] });
    resize();
    return url;
  }
  // Ảnh đại diện: đặt người trước phông màu, đánh đèn, chụp ngang ngực
  function portrait(id) {
    const studio = new THREE.Scene();
    studio.background = new THREE.Color(LOOKS[id].bg);
    const p = People.make(id);
    p.g.rotation.y = id.length % 2 ? 0.24 : -0.24;
    p.head.rotation.y = -p.g.rotation.y * 0.7;
    studio.add(p.g);
    const key = new THREE.DirectionalLight("#fff1dd", 2.6), back = new THREE.DirectionalLight("#cfe4ff", 1.6);
    key.position.set(1.4, 2.6, 2.4);
    back.position.set(-2, 2, -1.6);
    studio.add(key, back, new THREE.HemisphereLight("#ffffff", LOOKS[id].bg, 1.5));
    const eye = new THREE.PerspectiveCamera(24, 1, 0.1, 10);
    const { from, to, far } = p.frame; // nhân vật cao thấp khác nhau thì khung hình khác nhau
    eye.position.set(0, from, far);
    eye.lookAt(0, to, 0);
    renderer.setSize(512, 512, false);
    renderer.setRenderTarget(null);
    renderer.render(studio, eye);
    const url = canvas.toDataURL("image/jpeg", 0.92);
    p.g.traverse((o) => o.geometry?.dispose());
    p.faceMat.map.dispose();
    resize();
    return url;
  }

  // ---------- Mở màn ----------

  gags = makeGags(scene, { me, solids, dog, tell: (kind) => onGag(kind), crowd, cars: alley.street.cars });
  makeFloor(); // tính sẵn lúc tải, khỏi khựng lần đầu gọi Abi
  alley.feast.visible = false;
  odd(null);
  keepsakes([]);
  glide = 0.999;
  resize();
  update(0.02, 0.1);
  update(0.02, 0.2);

  return {
    ok: true, scene, camera, me, blocked, input, things, cast, deskPhone, ODDS, KEEPSAKES,
    warm, quality, thing, movingThing, pick, look, jump, goTo, setTime, setRain, lightsOut, setDoor, walkTo, face, mark, odd, keepsakes, gather, photo, portrait,
    get time() { return now; },
    get rain() { return rain; },
    get door() { return door.open; },
    startTour() {
      leaveFeast();
      watching = null;
      mode = "tour";
      zoom = 0.72;
      Object.assign(dog, { task: null, trick: "", left: 0, follow: 0, plan: "ngoi", rest: 9, speed: 0, spin: 0 });
      dog.g.position.set(0, 0, 31.6);
      dog.g.rotation.y = 0.3;
    },
    // Abi diễn một trò trong vài giây
    dogTrick(name, seconds = 4) {
      Object.assign(dog, { trick: name, left: seconds, task: null });
      dog.happy = name === "chet" ? 0 : 2.5;
    },
    dogFollow(seconds) { Object.assign(dog, { follow: seconds, trick: "", left: 0 }); },
    get dogFollows() { return dog.follow > 0; },
    // Sai Abi chạy tới một chỗ rồi gọi done
    dogGo(x, z, done) { Object.assign(dog, { task: { x, z, stop: 0.45, done }, trick: "", left: 0 }); },
    // Gọi thì Abi chạy lại, tới nơi thì mừng. Bận tha đồ thì trả về false
    callDog(done) {
      if (gags.chase) return false;
      Object.assign(dog, { trick: "", left: 0, follow: 0, task: { x: me.x, z: me.z, stop: 1.15, me: true, done: () => (Math.hypot(me.x - dog.g.position.x, me.z - dog.g.position.z) < 2 && greet(), done?.()) } });
      return true;
    },
    // Đưa tay vuốt: point là chỗ con trỏ trên màn hình. Trả về đang chạm vào đâu, hoặc null
    petDog(point) {
      if (point) ray.setFromCamera(point, camera);
      const hit = point ? dog.touch(ray.ray) : { zone: "dau" }; // không có con trỏ (bấm nút Vuốt đầu) thì coi như xoa đầu
      if (hit) Object.assign(dog, { petZone: hit.zone, petSide: hit.side ?? dog.petSide, stroke: 1 });
      return hit?.zone ?? null;
    },
    ride, wardrobe, isUp,
    dogWear(kind) { dog.wear(kind); },
    // Bật tắt cây quạt trong phòng, trả về đang bật hay không
    fan() { const s = alley.spin.at(-1); s.off = !s.off; return !s.off; },
    dogPuff(kind, n) { dog.puff(kind, n); },
    dogHuh() { dog.curious = 2; dog.puff("hoi"); },
    sit,
    get sitting() { return !!me.low; },
    dogBeg(yes) { dog.begging = yes; },
    start(isActive, aimHandler, placeHandler = () => {}) {
      [active, onAim, onPlace] = [isActive, aimHandler, placeHandler];
      requestAnimationFrame(frame);
    },
    // Trò lầy: fn(kind) với kind là slip, ghe, dep, lon, bong, duck, steal, rooster, alarm
    onGag(fn) { onGag = fn; },
    onLost(fn) { onLost = fn; },
    sign: alley.sign, street: alley.street, dog: dog.g, dogState: dog, cock: gags.cock.g, vendor: vendor.g,
    update, lens, renderer, gags,
  };
})();
