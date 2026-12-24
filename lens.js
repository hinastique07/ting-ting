// Ống kính: hậu kỳ cho mỗi khung hình 3D, giống chỉnh ảnh sau khi chụp.
// 1. Chụp cảnh vào một tấm ảnh kèm độ sâu.  2. Tối các góc kẹt.  3. Quầng sáng quanh đèn.  4. Chỉnh màu, tối viền.

function makeLens(renderer) {
  const picture = (extra) => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, ...extra });
  const shot = picture({ depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType) });
  const corners = [picture(), picture()];
  const soft = [4, 8, 16].map(() => [picture(), picture()]);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const vertexShader = "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const pass = (uniforms, fragmentShader) =>
    new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), vertexShader, fragmentShader: "varying vec2 at;\n" + fragmentShader, depthTest: false, depthWrite: false });
  function draw(mat, target) {
    quad.material = mat;
    renderer.setRenderTarget(target);
    renderer.render(quad, camera);
  }

  // Góc kẹt: hỏi 14 điểm xung quanh, càng nhiều điểm che thì chỗ này càng tối
  const cornerPass = pass(
    { depth: shot.depthTexture, unproject: new THREE.Matrix4(), px: new THREE.Vector2(), zoom: 1, aspect: 1 },
    `uniform sampler2D depth; uniform mat4 unproject; uniform vec2 px; uniform float zoom, aspect;
    vec3 spot(vec2 p) { vec4 v = unproject * vec4(p * 2.0 - 1.0, texture2D(depth, p).x * 2.0 - 1.0, 1.0); return v.xyz / v.w; }
    void main() {
      vec3 p = spot(at);
      float far = -p.z;
      if (far > 45.0) { gl_FragColor = vec4(1.0, 1.0, 0.0, 1.0); return; }
      vec3 r = spot(at + vec2(px.x, 0.0)) - p, l = p - spot(at - vec2(px.x, 0.0));
      vec3 u = spot(at + vec2(0.0, px.y)) - p, d = p - spot(at - vec2(0.0, px.y));
      vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
      float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831;
      float reach = 0.55, sum = 0.0;
      float size = min(0.22, reach * zoom / far * 0.5);
      for (int i = 0; i < 14; i++) {
        float k = (float(i) + 0.5) / 14.0, a = turn + float(i) * 2.39996;
        vec3 v = spot(at + vec2(cos(a) / aspect, sin(a)) * size * k) - p;
        float len = dot(v, v);
        sum += max(0.0, dot(v, n) - 0.004 * far - 0.008) / (len + 0.015) * step(len, reach * reach * 1.6);
      }
      gl_FragColor = vec4(clamp(1.0 - sum * 0.105, 0.0, 1.0), clamp(far / 45.0, 0.0, 1.0), 0.0, 1.0);
    }`
  );
  // Làm mịn phần góc kẹt, không lem qua vật ở xa gần khác nhau
  const smoothPass = pass(
    { map: null, px: new THREE.Vector2() },
    `uniform sampler2D map; uniform vec2 px;
    void main() {
      vec2 me = texture2D(map, at).xy;
      float sum = 0.0, weight = 0.0;
      for (int x = -2; x < 3; x++) for (int y = -2; y < 3; y++) {
        vec2 it = texture2D(map, at + vec2(float(x), float(y)) * px).xy;
        float w = exp(-abs(it.y - me.y) * 160.0);
        sum += it.x * w; weight += w;
      }
      gl_FragColor = vec4(sum / weight, me.y, 0.0, 1.0);
    }`
  );
  const blurPass = pass(
    { map: null, dir: new THREE.Vector2() },
    `uniform sampler2D map; uniform vec2 dir;
    void main() {
      vec3 c = texture2D(map, at).rgb * 0.227;
      c += (texture2D(map, at + dir * 1.385).rgb + texture2D(map, at - dir * 1.385).rgb) * 0.316;
      c += (texture2D(map, at + dir * 3.231).rgb + texture2D(map, at - dir * 3.231).rgb) * 0.0703;
      gl_FragColor = vec4(min(c, vec3(24.0)), 1.0);
    }`
  );
  const finalPass = pass(
    {
      map: shot.texture, corner: corners[1].texture, a: soft[0][0].texture, b: soft[1][0].texture, c: soft[2][0].texture,
      exposure: 1, bloom: 0.5, tint: new THREE.Color(1, 1, 1), rich: 1.08, blur: 0, dark: 0, time: 0, useCorner: 1,
    },
    `uniform sampler2D map, corner, a, b, c; uniform float exposure, bloom, rich, blur, dark, time, useCorner; uniform vec3 tint;
    vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    void main() {
      vec3 color = texture2D(map, at).rgb;
      vec2 k = texture2D(corner, at).xy;
      float shade = mix(1.0, mix(k.x, 1.0, smoothstep(0.35, 1.0, k.y)), useCorner);
      color *= mix(vec3(0.17, 0.14, 0.2), vec3(1.0), shade);
      vec3 near = texture2D(a, at).rgb;
      color = mix(color, near, blur * smoothstep(0.015, 0.06, k.y));
      vec3 light = max(near - 0.95, 0.0) * 0.5 + max(texture2D(b, at).rgb - 0.8, 0.0) * 0.7 + max(texture2D(c, at).rgb - 0.6, 0.0) * 0.8;
      color = (color + light * bloom) * tint * exposure;
      vec2 edge = at - 0.5;
      color *= 1.0 - dot(edge, edge) * (0.75 + dark * 1.6);
      float peak = max(color.r, max(color.g, color.b));
      color = mix(color, vec3(peak), smoothstep(0.9, 5.0, peak) * 0.55); // sáng quá thì ngả về trắng, khỏi cháy thành viền vàng viền đỏ
      color = film(color * 0.86);
      float gray = dot(color, vec3(0.2126, 0.7152, 0.0722));
      color = mix(vec3(gray), color, rich - dark * 0.45);
      color = mix(color * 12.92, 1.055 * pow(color, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, color));
      float noise = fract(sin(dot(gl_FragCoord.xy + fract(time) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
      gl_FragColor = vec4(color + noise * 0.022, 1.0);
    }`
  );

  const look = finalPass.uniforms;
  const lens = {
    look,
    corners: true, // máy yếu thì tắt
    size(w, h) {
      shot.setSize(w, h);
      corners.forEach((t) => t.setSize(w >> 1, h >> 1));
      soft.forEach((pair, i) => pair.forEach((t) => t.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2)))));
      cornerPass.uniforms.px.value.set(1 / w, 1 / h);
      smoothPass.uniforms.px.value.set(2 / w, 2 / h);
      cornerPass.uniforms.aspect.value = w / h;
    },
    // rich = false: bỏ khử răng cưa và góc kẹt cho máy yếu
    rich(on) {
      if (lens.corners === on) return;
      lens.corners = on;
      shot.samples = on ? 4 : 0;
      shot.dispose();
    },
    shot,
    render(scene, eye, target = null) {
      renderer.setRenderTarget(shot);
      renderer.render(scene, eye);
      if (lens.corners) {
        cornerPass.uniforms.unproject.value.copy(eye.projectionMatrixInverse);
        cornerPass.uniforms.zoom.value = eye.projectionMatrix.elements[5];
        draw(cornerPass, corners[0]);
        smoothPass.uniforms.map.value = corners[0].texture;
        draw(smoothPass, corners[1]);
      }
      look.useCorner.value = lens.corners ? 1 : 0;
      let from = shot.texture;
      for (const [one, two] of soft) {
        const { map, dir } = blurPass.uniforms;
        map.value = from;
        dir.value.set(1 / one.width, 0);
        draw(blurPass, two);
        map.value = two.texture;
        dir.value.set(0, 1 / one.height);
        draw(blurPass, one);
        from = one.texture;
      }
      draw(finalPass, target);
      renderer.setRenderTarget(null);
    },
  };
  return lens;
}
