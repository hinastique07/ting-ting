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
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 80 });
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
        bool open(vec3 p) { return (abs(p.x) < 2.3 && p.z > 2.0 && p.z < 38.0) || p.z > 38.8 || p.z < 1.4; }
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
      l.light.intensity = l.power * state[l.kind] * lampOn[i] * flicker;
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
    sun.position.copy(u.dir.value).multiplyScalar(38).add(sun.target.position);
    scene.fog ??= new THREE.Fog("#ffffff", 10, 100);
    scene.fog.color.copy(dull(s.fog));
    scene.fog.near = s.near * (1 - wet * 0.5);
    scene.fog.far = s.far * (1 - wet * 0.42);
    BASE.lamp.emissiveIntensity = 0.25 + s.lamp * 1.5 * (stage >= 1 ? 0.12 : 1);
    WINDOWS.forEach((m, i) => (m.emissiveIntensity = s.win * 1.25 * (stage > 0 && i < stage * 1.5 ? 0 : 1)));
    alley.glow.forEach((m) => (m.emissiveIntensity = s.lamp * (stage >= 1 ? 0 : 0.85)));
    haloMat.opacity = s.lamp * 0.34 * (stage >= 2 ? 0 : 1);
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
  person("quan", -1.3, 4.6, 0.5, { doing: "folder", prop: hold(0, (m) => (m.box(dye("gloss", "#2f5fa8"), 0.03, -0.14, 0.03, 0.2, 0.28, 0.02), m.box(M.trang, 0.03, -0.13, 0.044, 0.17, 0.25, 0.006))) });
  person("linh", 1.35, 28.5, 0.05, { sit: true, doing: "tea", prop: hold(1, (m) => (m.tube(M.kinh, 0, -0.08, 0.03, 0.036, 0.03, 0.12), m.tube(M.banhMi, 0, -0.075, 0.03, 0.03, 0.026, 0.07))) });
  person("bac", -1.75, 25.8, 1.2, { sit: true, doing: "fan", prop: hold(1, (m) => (m.rod(M.goSang, [0, 0, 0], [0, -0.1, 0.03], 0.008), m.add(dye("cloth", "#d9b56b"), new THREE.CircleGeometry(0.13, 18), m.place(0.02, -0.21, 0.03, 0.25, 0.7)))) });
  const vendor = person("co", 0.35, 10, 0, { doing: "push" });
  for (const id of ["khach", "khach2", "khach3", "khach4"]) person(id, 1.2, 11.4, EAST, { prop: hold(1, smartphone) }, false);
  person("me", 0, 28, 0, { sit: true }, false);
  person("di", 0, 28, 0, { sit: true }, false);
  // Xe bánh mì của cô hàng rong
  {
    const g = new THREE.Group();
    g.position.set(0, 0, 0.95);
    vendor.g.add(g);
    const m = Scenery.makeBatch(g);
    m.box(M.inox, 0, 0.42, 0, 0.62, 0.42, 0.95);
    m.box(dye("gloss", "#c93a40"), 0, 0.5, 0, 0.64, 0.24, 0.97);
    m.box(M.kinh, 0, 0.84, 0.02, 0.56, 0.4, 0.86);
    m.box(M.do, 0, 1.24, 0, 0.72, 0.05, 1.05);
    for (const a of [-0.29, 0.29]) for (const b of [-0.44, 0.46]) m.rod(M.inox, [a, 0.8, b], [a, 1.26, b], 0.012);
    for (let i = 0; i < 9; i++) m.add(M.banhMi, new THREE.CapsuleGeometry(0.045, 0.16, 4, 10), m.place(-0.17 + (i % 3) * 0.17, 0.89, -0.25 + Math.floor(i / 3) * 0.27, Math.PI / 2, 0, 0.12));
    for (const a of [-0.32, 0.32]) for (const b of [-0.3, 0.32]) m.add(M.than, new THREE.TorusGeometry(0.17, 0.028, 8, 22), m.place(a, 0.2, b, 0, Math.PI / 2)), m.tube(M.inox, a, 0.17, b, 0.03, 0.03, 0.06, { rz: Math.PI / 2 });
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
  function walkTo(id, x, z) {
    const p = cast[id];
    return new Promise((done) => (p.goal = { x, z, done }));
  }
  function stride(p, dt) {
    const { x, z, done } = p.goal, pos = p.g.position;
    const dx = x - pos.x, dz = z - pos.z, far = Math.hypot(dx, dz), go = 1.45 * dt;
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

  const dog = (() => {
    const { bake, at, pill, orb } = People;
    const [fur, tan] = ["#2b2623", "#b9854f"];
    const g = new THREE.Group(), all = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), tail = new THREE.Group();
    g.add(all);
    all.add(body);
    body.add(bake([
      [pill(0.105, 0.27), fur, at(0, 0.36, 0, { rx: Math.PI / 2, sx: 0.95 })],
      [orb(0.108), fur, at(0, 0.385, 0.16, { sy: 1.12 })],
      [orb(0.07), tan, at(0, 0.33, 0.245, { sy: 1.2, sz: 0.6 })],
      [pill(0.055, 0.1), fur, at(0, 0.47, 0.25, { rx: 0.7 })],
      [new THREE.TorusGeometry(0.066, 0.014, 8, 20), "#d8323c", at(0, 0.49, 0.262, { rx: -0.85 })],
      [orb(0.021, 10), "#f6c445", at(0, 0.425, 0.318)],
    ]));
    head.position.set(0, 0.555, 0.3);
    body.add(head);
    head.add(bake([
      [orb(0.1), fur, at(0, 0, 0, { sx: 0.95, sz: 1.02 })],
      [orb(0.05), tan, at(0, -0.03, 0.1, { sz: 1.5, sy: 0.85 })],
      [orb(0.019, 8), "#0d0b0a", at(0, -0.012, 0.172)],
      [orb(0.03, 8), "#d9707a", at(0, -0.072, 0.13, { sy: 0.35, sz: 1.3, sx: 0.8 })],
      ...[-1, 1].flatMap((s) => [
        [orb(0.017, 8), "#0d0b0a", at(s * 0.042, 0.022, 0.087)],
        [orb(0.006, 6), "#ffffff", at(s * 0.039, 0.028, 0.103)],
        [orb(0.014, 8), tan, at(s * 0.04, 0.053, 0.082)],
        [new THREE.ConeGeometry(0.04, 0.1, 8), fur, at(s * 0.065, 0.105, -0.01, { rz: -s * 0.24, sz: 0.55 })],
      ]),
    ]));
    tail.position.set(0, 0.43, -0.22);
    tail.add(bake([[pill(0.022, 0.17), fur, at(0, 0.1, -0.02, { rx: -0.3 })]]));
    body.add(tail);
    const legs = [[-0.06, 0.16], [0.06, 0.16], [-0.06, -0.17], [0.06, -0.17]].map(([x, z]) => {
      const leg = new THREE.Group();
      leg.position.set(x, 0.32, z);
      leg.add(bake([[pill(0.028, 0.2), fur, at(0, -0.1, 0)], [pill(0.022, 0.08), tan, at(0, -0.24, 0.004)], [orb(0.031, 8), tan, at(0, -0.29, 0.018, { sy: 0.7, sz: 1.35 })]]));
      all.add(leg);
      return leg;
    });
    g.position.set(-0.6, 0, 24.8);
    g.rotation.y = 0.8;
    scene.add(g);
    // trick: trò đang diễn, left: còn bao lâu. still: đứng yên bao lâu rồi
    return { g, all, body, head, tail, legs, happy: 0, follow: 0, step: 0, trick: "", left: 0, still: 0, task: null, pose: { pitch: 0, roll: 0, down: 0, hind: 0, fore: 0, paw: 0, nod: 0 } };
  })();
  // Mỗi dáng là vài con số: thân ngửa, lật ngang, hạ thấp, gập chân sau, gập chân trước, giơ tay, cúi đầu
  const POSES = {
    ngoi: { pitch: -0.5, down: 0.07, hind: -1.35 },
    battay: { pitch: -0.5, down: 0.07, hind: -1.35, paw: -1.5 },
    nam: { down: 0.21, hind: -1.4, fore: -1.45 },
    ngu: { down: 0.21, hind: -1.4, fore: -1.45, nod: 0.5 },
    lan: { roll: Math.PI, hind: 0.5, fore: -0.5 },
    chet: { roll: Math.PI / 2, hind: 0.25, fore: -0.25 },
    an: { nod: 0.95 },
    sua: { pitch: -0.1, nod: -0.35 },
  };
  // Tìm đường cho Abi: chia nền xóm thành ô 0,2 m, rồi loang từ đích ra từng vòng như nước đổ.
  // Mỗi ô nhớ mình cách đích mấy bước, nên Abi cứ bước sang ô có số nhỏ hơn là tới nơi.
  const CELL = 0.2, COLS = 82, ROWS = 190, WESTMOST = -7.4, NORTHMOST = 2;
  const cellOf = (x, z) => Math.max(0, Math.min(ROWS - 1, Math.round((z - NORTHMOST) / CELL))) * COLS + Math.max(0, Math.min(COLS - 1, Math.round((x - WESTMOST) / CELL)));
  const spotOf = (c) => [WESTMOST + (c % COLS) * CELL, NORTHMOST + Math.floor(c / COLS) * CELL];
  const SIDES = [1, -1, COLS, -COLS];
  let floor = null, steps = null, flowKey = "";
  function makeFloor() {
    floor = new Uint8Array(COLS * ROWS);
    for (let c = 0; c < floor.length; c++) {
      const [x, z] = spotOf(c), edge = c % COLS === 0 || c % COLS === COLS - 1 || c < COLS || c >= COLS * (ROWS - 1);
      floor[c] = !edge && !solids.some((b) => b.min.y < 0.5 && x + 0.13 > b.min.x && x - 0.13 < b.max.x && z + 0.13 > b.min.z && z - 0.13 < b.max.z) ? 1 : 0;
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
    if (flowKey !== end + "," + door.open) {
      flowKey = end + "," + door.open;
      steps = new Int16Array(floor.length).fill(-1);
      steps[end] = 0;
      for (let wave = [end]; wave.length; ) {
        const next = [];
        for (const c of wave) for (const s of SIDES) if (floor[c + s] && steps[c + s] < 0 && !shut(c + s)) (steps[c + s] = steps[c] + 1), next.push(c + s);
        wave = next;
      }
    }
    if (steps[from] < 0 || (!steps[from] && !floor[cellOf(goal.x, goal.z)])) return null; // hết đường, hoặc đã đứng sát món nằm trong vật cản
    let c = from;
    for (let i = 0; i < 2 && steps[c]; i++) c += SIDES.find((s) => steps[c + s] === steps[c] - 1);
    if (!steps[c]) return floor[cellOf(goal.x, goal.z)] ? [goal.x, goal.z] : spotOf(c);
    return spotOf(c);
  }
  function moveDog(dt, t) {
    dog.happy = Math.max(0, dog.happy - dt);
    dog.follow = Math.max(0, dog.follow - dt);
    dog.left = gags.chase ? 0 : Math.max(0, dog.left - dt); // thấy bóng là bỏ diễn
    if (!dog.left) dog.trick = "";
    const pos = dog.g.position, away = Math.hypot(me.x - pos.x, me.z - pos.z);
    // Bóng với dép trước, rồi tới chỗ được sai đi, sau cùng mới tới bạn
    const chase = gags.chase ?? dog.task;
    const goal = chase ?? me, left = Math.hypot(goal.x - pos.x, goal.z - pos.z);
    const way = !dog.trick && (chase ? left > chase.stop : dog.follow > 0 && away > 1.25) ? wayTo(pos.x, pos.z, goal) : null, run = !!way;
    const [dx, dz] = way ? [way[0] - pos.x, way[1] - pos.z] : [goal.x - pos.x, goal.z - pos.z], far = Math.hypot(dx, dz) || 0.001;
    if (run) {
      const go = Math.min(far, Math.min(gags.chase ? 5.4 : 3.4, 0.6 + left) * dt);
      pos.x += (dx / far) * go;
      pos.z += (dz / far) * go;
      dog.step += dt * 13;
    } else if (dog.task) {
      dog.task.done?.();
      dog.task = null;
    }
    dog.still = run || dog.follow || away < 2 ? 0 : dog.still + dt;
    if (run || (dog.follow > 0 && far < 2)) {
      let turn = Math.atan2(dx, dz) - dog.g.rotation.y;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      dog.g.rotation.y += turn * Math.min(1, dt * 7);
    }
    // Rảnh lâu thì ngồi, rảnh nữa thì ngủ
    const want = run ? {} : POSES[dog.trick] ?? (dog.still > 25 ? POSES.ngu : dog.still > 6 ? POSES.ngoi : {}), q = dog.pose;
    for (const k in q) q[k] += ((want[k] ?? 0) - q[k]) * Math.min(1, dt * 7);
    if (dog.trick === "xoay") dog.g.rotation.y += dt * 11;
    dog.all.rotation.z = q.roll + (dog.trick === "lan" ? Math.sin(t * 7) * 0.22 * (q.roll / Math.PI) : 0);
    dog.all.position.y = ((1 - Math.cos(q.roll)) / 2) * 0.46 + Math.sin(q.roll) * 0.1;
    const flat = (1 - Math.cos(q.roll)) / 2; // nằm ngửa thì đầu duỗi thẳng theo lưng, khỏi chui xuống đất
    dog.head.position.set(0, 0.555 - 0.2 * flat, 0.3 + 0.08 * flat);
    dog.body.rotation.x = q.pitch;
    dog.legs.forEach((leg, i) => {
      const hind = i > 1, swing = run ? Math.sin(dog.step + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.6 : dog.trick === "xoay" ? Math.sin(t * 22 + i * 2) * 0.4 : dog.trick === "lan" ? Math.sin(t * 9 + i) * 0.35 : 0;
      leg.rotation.x = swing + (hind ? q.hind : q.fore) + (i === 1 ? q.paw + (q.paw < -1 ? Math.sin(t * 9) * 0.18 : 0) : 0);
      leg.position.y = 0.32 + (i === 1 ? q.paw * -0.07 : 0) - (hind && q.pitch < -0.2 ? 0.2 * (q.pitch / -0.5) : 0) - q.down * (q.fore < -0.5 ? 1.1 : 0);
    });
    dog.body.position.y = -q.down + (run ? Math.abs(Math.sin(dog.step)) * 0.03 : dog.happy ? Math.abs(Math.sin(t * 9)) * 0.03 : dog.still > 25 ? Math.sin(t * 1.6) * 0.006 : 0);
    dog.tail.rotation.z = Math.sin(t * (dog.happy || run ? 20 : 5)) * (dog.happy || run ? 0.8 : 0.35);
    const look = left < 3.5 && !q.roll.toFixed(1) * 1 && dog.still < 25 ? Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(Math.atan2(dx, dz) - dog.g.rotation.y), Math.cos(Math.atan2(dx, dz) - dog.g.rotation.y)))) : 0;
    dog.head.rotation.y += (look - dog.head.rotation.y) * Math.min(1, dt * 4);
    const nod = q.nod - q.pitch * 0.8 + (dog.trick === "an" ? Math.sin(t * 16) * 0.12 : dog.trick === "sua" ? Math.sin(t * 22) * 0.12 : 0);
    dog.head.rotation.x += ((left < 2.2 && q.nod < 0.1 ? -0.42 : 0) + nod - dog.head.rotation.x) * Math.min(1, dt * 9);
    dog.head.rotation.z = Math.sin(t * 0.7) * 0.08;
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
  let crouch = 0;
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
  function jump() {
    if (me.fixed || me.fall || mode !== "walk" || me.vy || me.y > floorAt(me.x, me.z) + 0.01) return;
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
    const speed = k.has("ShiftLeft") || k.has("ShiftRight") ? 4.6 : 2.75;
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
  let gags = null, onGag = () => {};
  function goTo(name) {
    const [x, z, yaw, pitch, eye = 1.52] = SPOTS[name];
    Object.assign(me, { x, z, yaw, pitch, eye, bob: 0, vx: 0, vz: 0, y: 0, vy: 0, lift: 0, fall: 0, fixed: name === "quay" });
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
    if (mode === "tour") {
      camera.position.set(Math.sin(t * 0.09) * 0.45 - 0.55, 1.62 + Math.sin(t * 0.15) * 0.1, 35.4 - ((Math.sin(t * 0.05) + 1) * 0.9));
      camera.rotation.set(0.075, Math.sin(t * 0.08) * 0.07 + (camera.aspect > 1 ? 0.2 : 0.02), 0);
    } else if (mode === "feast") {
      const a = Math.sin(t * 0.13) * 0.55;
      camera.position.set(Math.sin(a) * 1.75, 1.66 + Math.sin(t * 0.19) * 0.12, 28.9 + Math.cos(a) * 3.1);
      camera.lookAt(0, 0.92, 28.9);
    } else {
      if (!me.fixed) walk(calm, free);
      if (watching) {
        if (watching === dog) headAt.copy(dog.g.position).setY(0.08); // nhìn xuống chân nó, để cả con nằm trên khung chữ
        else watching.head.getWorldPosition(headAt);
        const dx = headAt.x - me.x, dz = headAt.z - me.z;
        let turn = Math.atan2(-dx, -dz) - me.yaw;
        turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        me.yaw += turn * Math.min(1, calm * 6);
        // Nhìn thấp hơn đầu một chút, để mặt người nằm ở nửa trên, chừa chỗ cho khung chữ
        me.pitch += (Math.atan2(headAt.y - (watching === dog ? 0.12 : 0.2) - me.eye + crouch, Math.hypot(dx, dz)) - me.pitch) * Math.min(1, calm * 6);
      }
      crouch += ((watching === dog ? 0.62 : 0) - crouch) * Math.min(1, calm * 6); // chơi với chó thì ngồi xổm xuống
      camera.position.set(me.x, me.eye + me.lift - crouch + Math.sin(me.bob) ** 2 * 0.014, me.z); // sin² lên xuống tròn, không nảy cục như |sin|
      camera.rotation.set(me.pitch, me.yaw, 0);
      if (me.fall) {
        // Trượt vỏ chuối: ngã ngửa trong 0,35 giây, nằm ngắm trời, rồi lồm cồm ngồi dậy
        me.fall = Math.max(0, me.fall - calm);
        const down = Math.min(1, (2.1 - me.fall) / 0.35), up = Math.min(1, me.fall / 0.7);
        const k = Math.min(down * down, up * up * (3 - 2 * up));
        camera.position.y += (0.24 - me.eye) * k;
        camera.rotation.x += (1.05 - me.pitch) * k;
        camera.rotation.z += Math.sin(k * 2.6) * 0.3 + k * 0.22;
      }
    }
    zoom += ((watching ? 0.8 : 1) - zoom) * Math.min(1, calm * 5);
    const fov = (camera.aspect < 1 ? 80 : 66) * zoom;
    if (Math.abs(fov - camera.fov) > 0.02) (camera.fov = fov), camera.updateProjectionMatrix();
    soft += ((watching || document.body.classList.contains("phone-on") ? 0.9 : 0) - soft) * Math.min(1, calm * 6);
    lens.look.blur.value = mode === "tour" ? 0 : soft;
    lens.look.time.value = t % 10;

    weather(dt, t);
    glow.position.copy(camera.position);
    dome.position.copy(camera.position);
    for (const it of [drops, splashes, dust]) {
      it.material.uniforms.time.value = t;
      it.material.uniforms.eye.value.copy(camera.position);
    }

    door.angle += ((door.open ? 1.75 : 0) - door.angle) * Math.min(1, calm * 7);
    alley.door.rotation.y = door.angle;
    for (const [g, axis, speed] of alley.spin) g.rotation[axis] = t * speed;
    alley.sway.forEach((g, i) => (g.rotation.x = Math.sin(t * 1.3 + i) * 0.09 + Math.sin(t * 2.9 + i * 2) * 0.03 + (rain ? 0.12 : 0)));

    for (const [id, p] of Object.entries(cast)) {
      if (!p.g.visible) continue;
      if (id === "co" && !p.goal) {
        // Cô hàng rong đẩy xe đi tới đi lui trong hẻm
        const far = 24 / 0.8, k = (t % (far * 2)) / far;
        const near = Math.hypot(p.g.position.x - me.x, p.g.position.z - me.z) < 2.3 && mode === "walk";
        p.walking = !near;
        if (!near) {
          p.lag = (p.lag ?? 0);
          const z = 7 + 24 * (k < 1 ? k : 2 - k);
          p.g.position.z += Math.max(-1.2 * calm, Math.min(1.2 * calm, z - p.g.position.z));
          const want = k < 1 ? 0 : Math.PI;
          p.g.rotation.y += (want - p.g.rotation.y) * Math.min(1, calm * 1.8);
        }
      }
      if (p.goal) stride(p, dt);
      People.animate(p, t, calm, mode === "walk" ? camera.position : null);
      if (p.mark?.visible) (p.mark.position.y = (p.sit ? 1.62 : 1.92) + Math.sin(t * 2.4) * 0.04), (p.mark.rotation.y = t * 1.8);
    }
    gags.update(calm, t, mode === "walk" && free && !me.fixed, Math.hypot(me.vx, me.vz));
    gags.stars(camera, t);
    moveDog(calm, t);

    const here = mode !== "walk" ? "title" : me.x < -HEDGE && me.z > 17 && me.z < 23 ? "phong" : me.x > HEDGE && me.z > 8 && me.z < 15 ? "quan" : "hem";
    if (here !== place) onPlace((place = here));
    // Tính bóng theo giây chứ không theo khung hình, để màn 144 Hz không phải làm gấp đôi màn 60 Hz
    if (t - lastShadow > (touch ? 0.1 : 0.033) && sun.intensity > 0.6) (lastShadow = t), (renderer.shadowMap.needsUpdate = true);
    const next = free && mode === "walk" ? pick() : null;
    if (next !== aimed) onAim((aimed = next));
  }

  // ---------- Chụp ảnh trong xóm ----------

  function photo(w, h, fov, [x, y, z], [pitch, yaw]) {
    const keep = [camera.aspect, camera.fov];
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
    const { from = 1.53, to = 1.49, far = 1.62 } = p.frame ?? {}; // nhân vật cao thấp khác nhau thì khung hình khác nhau
    eye.position.set(0, from, far);
    eye.lookAt(0, to, 0);
    renderer.setSize(512, 512, false);
    renderer.setRenderTarget(null);
    renderer.render(studio, eye);
    const url = canvas.toDataURL("image/jpeg", 0.92);
    p.g.traverse((o) => o.geometry?.dispose());
    Object.values(p.faces).forEach((f) => f.dispose());
    resize();
    return url;
  }

  // ---------- Mở màn ----------

  gags = makeGags(scene, { me, solids, dog, tell: (kind) => onGag(kind), crowd });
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
    },
    // Abi diễn một trò trong vài giây
    dogTrick(name, seconds = 4) {
      Object.assign(dog, { trick: name, left: seconds, still: 0, task: null });
      dog.happy = name === "chet" ? 0 : 2.5;
    },
    dogFollow(seconds) { Object.assign(dog, { follow: seconds, trick: "", left: 0 }); },
    get dogFollows() { return dog.follow > 0; },
    // Sai Abi chạy tới một chỗ rồi gọi done
    dogGo(x, z, done) { Object.assign(dog, { task: { x, z, stop: 0.45, done }, trick: "", left: 0 }); },
    start(isActive, aimHandler, placeHandler = () => {}) {
      [active, onAim, onPlace] = [isActive, aimHandler, placeHandler];
      requestAnimationFrame(frame);
    },
    // Trò lầy: fn(kind) với kind là slip, ghe, dep, lon, bong, duck, steal, rooster, alarm
    onGag(fn) { onGag = fn; },
    onLost(fn) { onLost = fn; },
    sign: alley.sign, dog: dog.g, cock: gags.cock.g, vendor: vendor.g,
    update, lens, renderer, gags,
  };
})();
