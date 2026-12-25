// Vật liệu và cách dựng hình: tường vôi, gạch bông, gỗ, tôn, lá cây... đều vẽ bằng code, không tải ảnh nào.
// world.js dùng những thứ ở đây để xếp thành xóm trọ.

const Scenery = (() => {
  if (!window.THREE) return null;
  const paint = makeRandom(417); // luôn cùng một dãy số, nên xóm lúc nào cũng y như nhau

  // ---------- Tranh trên bề mặt ----------

  function canvasOf(w, h) {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    return cv;
  }
  function toMap(cv, color = true) {
    const t = new THREE.CanvasTexture(cv);
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }
  const texture = (w, h, draw) => {
    const cv = canvasOf(w, h);
    draw(cv.getContext("2d"), w, h);
    return toMap(cv);
  };
  // Vẽ cùng lúc hai tấm: màu, và độ lồi lõm (trắng là nhô lên, đen là lõm xuống)
  function surface(w, h, draw) {
    const a = canvasOf(w, h), b = canvasOf(w, h);
    const bump = b.getContext("2d");
    bump.fillStyle = "#808080";
    bump.fillRect(0, 0, w, h);
    draw(a.getContext("2d"), bump, w, h);
    return { map: toMap(a), bumpMap: toMap(b, false), sheet: a };
  }
  const R = (a = 1, b = 0) => b + paint() * (a - b);
  function grain(c, w, h, n, strength, size = 2) {
    for (let i = 0; i < n; i++) {
      c.fillStyle = paint() < 0.5 ? `rgb(0 0 0 / ${paint() * strength})` : `rgb(255 255 255 / ${paint() * strength})`;
      c.fillRect(paint() * w, paint() * h, R(size, 0.5), R(size, 0.5));
    }
  }
  // Vết loang mềm. Vẽ lặp ở mép để khi ghép nhiều tấm không thấy đường nối
  function blotch(c, w, h, x, y, r, color, alpha) {
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      if (x + dx + r < 0 || x + dx - r > w || y + dy + r < 0 || y + dy - r > h) continue;
      const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      g.addColorStop(0, `rgb(${color} / ${alpha})`);
      g.addColorStop(1, `rgb(${color} / 0)`);
      c.fillStyle = g;
      c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
    }
  }
  function crack(c, x, y, n, len, style, width) {
    c.strokeStyle = style;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    let a = paint() * 7;
    for (let i = 0; i < n; i++) {
      a += (paint() - 0.5) * 1.1;
      c.lineTo((x += Math.cos(a) * len), (y += Math.sin(a) * len));
    }
    c.stroke();
  }

  // peel: số mảng vôi bong. Tường ngoài hẻm có, tường trong nhà thì không
  const plasterOf = (peel, drips) => surface(512, 512, (c, b, w, h) => {
    c.fillStyle = "#f4f1e8";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) blotch(c, w, h, paint() * w, paint() * h, R(110, 30), paint() < 0.5 ? "110 100 80" : "255 255 255", 0.075);
    for (let i = 0; i < drips; i++) {
      const x = paint() * w, len = R(300, 60), wide = R(9, 2);
      const g = c.createLinearGradient(0, 0, 0, len);
      g.addColorStop(0, "rgb(60 62 50 / 0.13)");
      g.addColorStop(1, "rgb(60 62 50 / 0)");
      c.fillStyle = g;
      c.fillRect(x, 0, wide, len);
    }
    for (let i = 0; i < peel; i++) {
      // Mảng vôi bong, lộ lớp xi măng
      const x = R(w - 80, 80), y = R(h - 60, 60), r = R(19, 9);
      const edge = Array.from({ length: 22 }, (_, k) => [Math.cos(k * 0.2856) * r * R(1.15, 0.7), Math.sin(k * 0.2856) * r * R(0.9, 0.5)]);
      for (const [cc, fill, grow] of [[c, "#dcd6c6", 1.16], [c, "#c2bcac", 1], [b, "#686868", 1]]) {
        cc.fillStyle = fill;
        cc.beginPath();
        for (const [a, z] of edge) cc.lineTo(x + a * grow, y + z * grow);
        cc.fill();
      }
    }
    for (let i = 0; i < peel; i++) crack(c, paint() * w, paint() * h, 16, 9, "rgb(60 50 40 / 0.35)", 1);
    grain(c, w, h, 5000, 0.05);
    grain(b, w, h, 9000, 0.16, 3);
  });

  const plaster = plasterOf(3, 22), smooth = plasterOf(0, 0);

  const concrete = surface(512, 512, (c, b, w, h) => {
    c.fillStyle = "#a5a198";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) blotch(c, w, h, paint() * w, paint() * h, R(100, 20), paint() < 0.6 ? "50 46 40" : "225 215 195", 0.12);
    grain(c, w, h, 14000, 0.12, 3);
    grain(b, w, h, 14000, 0.25, 3);
    for (let i = 0; i < 4; i++) {
      const [x, y] = [paint() * w, paint() * h];
      crack(c, x, y, 22, 10, "rgb(25 22 18 / 0.5)", 1.6);
    }
  });

  // Mặt hẻm: tấm đan bê tông, vết dầu, vết vá, chỗ trũng
  const ground = surface(1024, 1024, (c, b, w, h) => {
    c.fillStyle = "#a89f90";
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) {
      c.fillStyle = `rgb(${paint() < 0.5 ? "30 26 22" : "235 225 205"} / ${R(0.13)})`;
      c.fillRect(x * 256, y * 256, 256, 256);
    }
    for (let i = 0; i < 120; i++) blotch(c, w, h, paint() * w, paint() * h, R(150, 25), paint() < 0.65 ? "42 38 34" : "215 200 175", 0.13);
    for (let i = 0; i < 7; i++) blotch(c, w, h, paint() * w, paint() * h, R(46, 18), "18 16 16", 0.42);
    grain(c, w, h, 42000, 0.13, 3);
    grain(b, w, h, 42000, 0.28, 3);
    for (const cc of [c, b]) {
      cc.fillStyle = cc === c ? "rgb(28 25 22 / 0.62)" : "#202020";
      for (let i = 0; i < 4; i++) {
        cc.fillRect(0, i * 256, w, 5);
        cc.fillRect(i * 256, 0, 5, h);
      }
    }
    for (let i = 0; i < 6; i++) {
      const [x, y] = [paint() * w, paint() * h];
      crack(c, x, y, 26, 14, "rgb(22 19 16 / 0.6)", 2);
      crack(b, x, y, 26, 14, "#303030", 2);
    }
  });
  // Chỗ trũng đọng nước khi mưa: xanh lá càng tối thì mặt càng bóng
  const puddles = toMap((() => {
    const cv = canvasOf(512, 512), c = cv.getContext("2d");
    c.fillStyle = "rgb(255 205 255)";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 26; i++) {
      const x = paint() * 512, y = paint() * 512, r = R(95, 30);
      for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) {
        const g = c.createRadialGradient(x + dx, y + dy, r * 0.45, x + dx, y + dy, r);
        g.addColorStop(0, "rgb(255 28 255 / 1)");
        g.addColorStop(1, "rgb(255 28 255 / 0)");
        c.fillStyle = g;
        c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
    }
    return cv;
  })(), false);

  const wood = surface(512, 512, (c, b, w, h) => {
    c.fillStyle = "#9a6840";
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 128) {
      c.fillStyle = `rgb(45 18 0 / ${R(0.28, 0.04)})`;
      c.fillRect(0, y, w, 128);
      for (let i = 0; i < 46; i++) {
        c.strokeStyle = `rgb(${paint() < 0.6 ? "48 20 4" : "225 170 110"} / ${R(0.24, 0.04)})`;
        c.lineWidth = R(2.4, 0.5);
        const yy = y + paint() * 128;
        c.beginPath();
        c.moveTo(0, yy);
        c.bezierCurveTo(170, yy + R(9, -9), 340, yy + R(9, -9), 512, yy);
        c.stroke();
      }
      for (const cc of [c, b]) {
        cc.fillStyle = cc === c ? "rgb(25 8 0 / 0.75)" : "#1c1c1c";
        cc.fillRect(0, y, w, 4);
      }
    }
    grain(b, w, h, 6000, 0.12, 3);
  });

  const tin = surface(256, 256, (c, b) => {
    const wave = (cc, a, z) => {
      for (let x = 0; x < 256; x += 32) {
        const g = cc.createLinearGradient(x, 0, x + 32, 0);
        g.addColorStop(0, a);
        g.addColorStop(0.5, z);
        g.addColorStop(1, a);
        cc.fillStyle = g;
        cc.fillRect(x, 0, 32, 256);
      }
    };
    wave(c, "#a3a8a5", "#dfe3df");
    wave(b, "#202020", "#f0f0f0");
    for (let i = 0; i < 26; i++) blotch(c, 256, 256, paint() * 256, paint() * 256, R(34, 6), "130 66 30", 0.36);
    grain(c, 256, 256, 1600, 0.1);
  });

  const cementTile = surface(256, 256, (c, b) => {
    // Gạch bông: hoa bốn cánh, góc là phần tư của hoa kế bên
    c.fillStyle = "#efe6cf";
    c.fillRect(0, 0, 256, 256);
    const petal = (x, y, r, color, n, turn = 0) => {
      c.fillStyle = color;
      for (let i = 0; i < n; i++) {
        c.save();
        c.translate(x, y);
        c.rotate(turn + (i * Math.PI * 2) / n);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(r * 0.44, -r * 0.5, 0, -r);
        c.quadraticCurveTo(-r * 0.44, -r * 0.5, 0, 0);
        c.fill();
        c.restore();
      }
    };
    c.strokeStyle = "#2c7a6c";
    c.lineWidth = 9;
    c.beginPath();
    c.arc(128, 128, 104, 0, 7);
    c.stroke();
    petal(128, 128, 98, "#2c7a6c", 8, Math.PI / 8);
    petal(128, 128, 84, "#c14b4e", 8);
    petal(128, 128, 44, "#efe6cf", 8);
    for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256]]) petal(x, y, 78, "#d99b3d", 8), petal(x, y, 40, "#2c7a6c", 8, Math.PI / 8);
    for (let i = 0; i < 24; i++) blotch(c, 256, 256, paint() * 256, paint() * 256, R(60, 16), "80 60 40", 0.1);
    grain(c, 256, 256, 2500, 0.08);
    b.fillStyle = "#303030";
    b.fillRect(0, 0, 256, 3);
    b.fillRect(0, 0, 3, 256);
    c.fillStyle = "rgb(90 80 65 / 0.6)";
    c.fillRect(0, 0, 256, 2);
    c.fillRect(0, 0, 2, 256);
  });

  const floorTile = surface(256, 256, (c, b) => {
    c.fillStyle = "#e6dcc6";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 30; i++) blotch(c, 256, 256, paint() * 256, paint() * 256, R(70, 15), paint() < 0.5 ? "165 140 105" : "255 255 250", 0.16);
    grain(c, 256, 256, 2200, 0.09);
    for (const cc of [c, b]) {
      cc.fillStyle = cc === c ? "#a99e87" : "#202020";
      cc.fillRect(0, 0, 256, 5);
      cc.fillRect(0, 0, 5, 256);
    }
  });
  const wallTile = surface(256, 256, (c, b) => {
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, 256, 256);
    for (const cc of [c, b])
      for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) {
        const px = x * 128 - (y % 2) * 64;
        if (cc === c) (c.fillStyle = `rgb(20 20 10 / ${R(0.13, 0.01)})`), c.fillRect(px, y * 64, 128, 64);
        cc.fillStyle = cc === c ? "rgb(90 84 72 / 0.75)" : "#202020";
        cc.fillRect(px, y * 64, 128, 4);
        cc.fillRect(px, y * 64, 4, 64);
      }
  });
  const shutter = surface(256, 256, (c, b) => {
    for (let y = 0; y < 256; y += 16)
      for (const [cc, a, z] of [[c, "#6f7d84", "#aab6ba"], [b, "#1a1a1a", "#e8e8e8"]]) {
        const g = cc.createLinearGradient(0, y, 0, y + 16);
        g.addColorStop(0, a);
        g.addColorStop(0.35, z);
        g.addColorStop(1, a);
        cc.fillStyle = g;
        cc.fillRect(0, y, 256, 16);
      }
    for (let i = 0; i < 20; i++) blotch(c, 256, 256, paint() * 256, paint() * 256, R(40, 8), "110 62 34", 0.3);
    grain(c, 256, 256, 2000, 0.12);
  });

  const louver = texture(64, 128, (c) => {
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, 64, 128);
    c.fillStyle = "rgb(0 0 0 / 0.16)";
    c.fillRect(7, 7, 50, 114);
    for (let y = 9; y < 119; y += 8) {
      c.fillStyle = "rgb(0 0 0 / 0.42)";
      c.fillRect(8, y, 48, 3);
      c.fillStyle = "rgb(255 255 255 / 0.5)";
      c.fillRect(8, y + 3, 48, 2);
    }
  });
  const panelDoor = texture(128, 256, (c) => {
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, 128, 256);
    for (const [x, y, w, h] of [[14, 14, 44, 92], [70, 14, 44, 92], [14, 128, 44, 112], [70, 128, 44, 112]]) {
      c.fillStyle = "rgb(0 0 0 / 0.3)";
      c.fillRect(x, y, w, h);
      c.fillStyle = "rgb(255 255 255 / 0.55)";
      c.fillRect(x + 4, y + 4, w - 4, h - 4);
      c.fillStyle = "rgb(0 0 0 / 0.12)";
      c.fillRect(x + 9, y + 9, w - 17, h - 17);
    }
    grain(c, 128, 256, 1400, 0.08);
    for (let i = 0; i < 12; i++) blotch(c, 128, 256, paint() * 128, 256 - paint() * 40, R(30, 10), "40 30 20", 0.2);
  });
  // Cửa sổ có rèm: tấm thứ hai chỉ chừa phần kính, để ban đêm sáng đèn đúng chỗ
  function windowMaps(curtain, bright) {
    const day = texture(256, 320, (c) => {
      c.fillStyle = "#22333a"; // trong nhà tối
      c.fillRect(0, 0, 256, 320);
      for (const s of [0, 1]) for (let i = 0; i < 7; i++) {
        // Nếp rèm: mỗi nếp sáng ở giữa, tối ở hai mép
        const w = 13, x = s ? 256 - (i + 1) * w : i * w, g = c.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, `color-mix(in srgb, ${curtain}, #000 38%)`);
        g.addColorStop(0.5, bright);
        g.addColorStop(1, `color-mix(in srgb, ${curtain}, #000 38%)`);
        c.fillStyle = g;
        c.fillRect(x, 0, w, 320);
      }
      // Mặt kính: trời in lên nửa trên, rồi vệt sáng chéo
      const sky = c.createLinearGradient(0, 0, 60, 320);
      sky.addColorStop(0, "rgb(170 212 232 / 0.42)");
      sky.addColorStop(0.45, "rgb(120 170 194 / 0.2)");
      sky.addColorStop(1, "rgb(40 70 82 / 0.18)");
      c.fillStyle = sky;
      c.fillRect(0, 0, 256, 320);
      glare(c, 256, 320, 0.36);
      // Khung nhôm trắng, có mép tối bên dưới cho nổi
      for (const [x, y, w, h] of [[120, 0, 16, 320], [0, 100, 256, 11], [0, 0, 256, 9], [0, 311, 256, 9], [0, 0, 9, 320], [247, 0, 9, 320]]) {
        c.fillStyle = "rgb(12 22 26 / 0.45)";
        c.fillRect(x + 3, y + 4, w, h);
        c.fillStyle = "#ece9df";
        c.fillRect(x, y, w, h);
      }
    });
    const night = texture(128, 160, (c) => {
      const g = c.createRadialGradient(64, 60, 6, 64, 80, 105);
      g.addColorStop(0, "#fff0c4");
      g.addColorStop(1, "#c98a45");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 160);
      c.fillStyle = "rgb(110 50 20 / 0.45)";
      c.fillRect(0, 0, 44, 160);
      c.fillRect(84, 0, 44, 160);
      c.fillStyle = "#1c130b";
      c.fillRect(60, 0, 8, 160);
      c.fillRect(0, 50, 128, 6);
      c.strokeStyle = "#1c130b";
      c.lineWidth = 9;
      c.strokeRect(0, 0, 128, 160);
    });
    return [day, night];
  }
  // Vệt sáng chéo trên mặt kính, mỗi ô kính một đôi: một vệt to, một vệt nhỏ
  function glare(c, w, h, power) {
    for (const [x, wide] of [[0.1, 0.13], [0.29, 0.035], [0.62, 0.15], [0.83, 0.04]]) {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, `rgb(255 255 255 / ${power})`);
      g.addColorStop(1, `rgb(255 255 255 / ${power * 0.15})`);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo((x + 0.2) * w, 0);
      c.lineTo((x + 0.2 + wide) * w, 0);
      c.lineTo((x + wide - 0.08) * w, h);
      c.lineTo((x - 0.08) * w, h);
      c.fill();
    }
  }
  // Lá và hoa giấy: vẽ một chùm trên nền trong suốt
  const clump = (colors, wide, n) =>
    texture(128, 128, (c) => {
      for (let i = 0; i < n; i++) {
        const a = paint() * 7, r = Math.sqrt(paint()) * 48;
        c.save();
        c.translate(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
        c.rotate(a + R(1, -1));
        const s = R(17, 11);
        c.fillStyle = colors[Math.floor(paint() * colors.length)];
        c.beginPath();
        c.moveTo(0, -s);
        c.quadraticCurveTo(s * wide, 0, 0, s);
        c.quadraticCurveTo(-s * wide, 0, 0, -s);
        c.fill();
        c.strokeStyle = "rgb(255 255 255 / 0.22)";
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(0, -s * 0.8);
        c.lineTo(0, s * 0.8);
        c.stroke();
        c.restore();
      }
    });

  // ---------- Chất liệu ----------
  // Một "món sơn" = chất liệu gốc + màu. Nhiều màu dùng chung một chất liệu nên máy vẽ nhanh.

  // Hoa giấy: mỗi bông ba cánh tròn, nhụy sáng ở giữa
  const pane = texture(256, 512, (c) => {
    c.fillStyle = "rgb(190 222 228 / 0.2)";
    c.fillRect(0, 0, 256, 512);
    glare(c, 256, 512, 0.34);
  });
  const blooms = texture(128, 128, (c) => {
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, r = Math.sqrt(i / 11) * 48, s = R(15, 11), turn = paint() * 7;
      for (let k = 0; k < 3; k++) {
        c.save();
        c.translate(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
        c.rotate(turn + k * 2.09);
        c.fillStyle = ["#d8407f", "#e8629a", "#c93877", "#f083ae"][(i + k) % 4];
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(s * 0.9, -s * 0.2, s * 0.7, -s, 0, -s * 1.15);
        c.bezierCurveTo(-s * 0.7, -s, -s * 0.9, -s * 0.2, 0, 0);
        c.fill();
        c.restore();
      }
      c.fillStyle = "#fff2c4";
      c.beginPath(), c.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 2.6, 0, 7), c.fill();
    }
  });

  const rough = (s, extra) => new THREE.MeshLambertMaterial({ map: s.map, bumpMap: s.bumpMap, bumpScale: 1.6, vertexColors: true, ...extra });
  const shiny = (s, roughness, extra) => new THREE.MeshStandardMaterial({ map: s?.map ?? null, bumpMap: s?.bumpMap ?? null, bumpScale: 0.8, vertexColors: true, roughness, envMapIntensity: 0.8, ...extra });
  // Lá mỏng nhìn mặt nào cũng sáng như nhau, không thì lật mặt sau lại là đen thui
  const thin = (m) => {
    m.onBeforeCompile = (s) => (s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;"));
    return m;
  };
  const BASE = {
    matte: new THREE.MeshLambertMaterial({ vertexColors: true }),
    cloth: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }),
    gloss: shiny(null, 0.32),
    metal: shiny(null, 0.34, { metalness: 0.8, envMapIntensity: 1.2 }),
    glass: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, transparent: true, opacity: 0.26, envMapIntensity: 1.1, depthWrite: false }),
    pane: new THREE.MeshStandardMaterial({ map: pane, vertexColors: true, roughness: 0.06, transparent: true, envMapIntensity: 1.2, depthWrite: false }),
    plaster: rough(plaster), smooth: rough(smooth, { bumpScale: 0.7 }), concrete: rough(concrete), wood: rough(wood), tin: shiny(tin, 0.55, { metalness: 0.35 }),
    ground: shiny(ground, 0.95), road: rough(concrete), cementTile: shiny(cementTile, 0.34), floorTile: shiny(floorTile, 0.3), wallTile: shiny(wallTile, 0.4),
    shutter: shiny(shutter, 0.5, { metalness: 0.35 }), louver: new THREE.MeshLambertMaterial({ map: louver, vertexColors: true }), door: new THREE.MeshLambertMaterial({ map: panelDoor, vertexColors: true }),
    blade: thin(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })),
    leaf: thin(new THREE.MeshLambertMaterial({ map: clump(["#4f8f3c", "#3b7a35", "#69a748", "#5b9a41"], 1.15, 46), alphaTest: 0.35, side: THREE.DoubleSide, vertexColors: true })),
    petal: thin(new THREE.MeshLambertMaterial({ map: blooms, alphaTest: 0.5, side: THREE.DoubleSide, vertexColors: true })),
    lamp: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: "#ffd48a", emissiveIntensity: 0 }),
  };
  // Trời khô (roughness 0,95) thì mặt đường lì đều. Càng ướt, chỗ trũng càng bóng
  BASE.ground.onBeforeCompile = (s) => (s.fragmentShader = s.fragmentShader.replace("#include <roughnessmap_fragment>", "float roughnessFactor = roughness * mix(1.0, texture2D(roughnessMap, vRoughnessMapUv).g, smoothstep(0.95, 0.5, roughness));"));
  const dye = (base, color = "#ffffff", size = 0) => ({ base: BASE[base] ?? base, color, size });
  const flat = (c) => dye("matte", c);
  const M = {
    vang: dye("plaster", "#ecc061", 3), xanh: dye("plaster", "#8fc2aa", 3), hong: dye("plaster", "#e0a088", 3), lam: dye("plaster", "#8cacd0", 3),
    kem: dye("plaster", "#f1e6cb", 3), kemTrong: dye("smooth", "#f6ecd6", 3), ve: dye("smooth", "#5aa391", 3), trangVoi: dye("plaster", "#fbf8ee", 3),
    beTong: dye("concrete", "#ffffff", 2.6), beTongToi: dye("concrete", "#8b8880", 2.6), duong: dye("road", "#5d5e62", 5), dat: dye("ground", "#ffffff", 4.8),
    go: dye("wood", "#ffffff", 0.9), goToi: dye("wood", "#7d5f4c", 0.9), goSang: dye("wood", "#ffd9a8", 0.9),
    ton: dye("tin", "#ffffff", 0.7), tonDo: dye("tin", "#c4573d", 0.7), tonXanh: dye("tin", "#4f8f86", 0.7),
    gachBong: dye("cementTile", "#ffffff", 0.5), gach: dye("floorTile", "#ffffff", 0.45), gachOp: dye("wallTile", "#7fb5a6", 0.7), gachDo: dye("wallTile", "#b06a4e", 0.75), gachTrang: dye("wallTile", "#f3f0e6", 0.55),
    cuaCuon: dye("shutter", "#ffffff", 1.6), cuaCuonXanh: dye("shutter", "#7fb0d8", 1.6), cua: dye("door", "#2f8071"), cuaNau: dye("door", "#94603c"), sach: dye("louver", "#3c8a78"), sachVang: dye("louver", "#e8c98a"),
    la: dye("leaf"), hoaGiay: dye("petal"), kinh: dye("glass", "#cfe6ea"), canhKinh: dye("pane"), voCay: dye("matte", "#6f5138"), den1: dye("lamp", "#fff3cf"),
    inox: dye("metal", "#d4dadc"), sat: dye("metal", "#6e757a"), dong: dye("metal", "#d0a24a"),
    do: dye("gloss", "#c2353c"), xanhNhua: dye("gloss", "#2f6ac0"), vangTuoi: dye("gloss", "#eab63a"), trang: dye("gloss", "#f3f1ea"), den: dye("gloss", "#25272a"), xanhLa: dye("gloss", "#3f9152"), cam: dye("gloss", "#e07b35"),
    xam: flat("#83888b"), nau: flat("#57331f"), datNung: flat("#a8603c"), vai: flat("#d995a4"), vaiXanh: flat("#7aa3cc"), vaiTrang: flat("#f4f0e6"), giay: flat("#f7f1dc"), than: flat("#2b2d30"), banhMi: flat("#d99c4e"),
  };
  const WINDOWS = [["#c98f3f", "#e6b768"], ["#a04a62", "#c97189"], ["#5f88a6", "#94b7cc"], ["#6f9468", "#9fbf92"]].map(([a, b]) => {
    const [day, night] = windowMaps(a, b);
    return new THREE.MeshStandardMaterial({ map: day, roughness: 0.16, envMapIntensity: 0.45, emissive: "#ffd9a0", emissiveMap: night, emissiveIntensity: 0, vertexColors: true });
  });

  // ---------- Gom khối ----------

  // Hộp có cạnh vát nhẹ, để cạnh bắt sáng như đồ thật
  function softBox(w, h, d, size) {
    const c = Math.min(0.022, Math.min(w, h, d) * 0.2);
    const [x, y, z] = [w / 2, h / 2, d / 2];
    const pos = [], nor = [], uv = [];
    const tri = (...pts) => {
      const [a, b, e] = pts;
      const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(e, a)).normalize();
      if (n.dot(a) + n.dot(b) + n.dot(e) < 0) [pts[1], pts[2]] = [e, b], n.negate();
      const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
      for (const p of pts) {
        pos.push(p.x, p.y, p.z);
        nor.push(n.x, n.y, n.z);
        const [u, v] = ax >= ay && ax >= az ? [p.z + z, p.y + y] : ay >= az ? [p.x + x, p.z + z] : [p.x + x, p.y + y];
        uv.push(u / (size || 1), v / (size || 1));
      }
    };
    const face = (a, b, e, f) => (tri(a, b, e), tri(a, e, f));
    const P = (i, sx, sy, sz) => new THREE.Vector3(sx * (i === 0 ? x : x - c), sy * (i === 1 ? y : y - c), sz * (i === 2 ? z : z - c));
    const S = [-1, 1];
    for (const s of S) {
      face(P(0, s, -1, -1), P(0, s, 1, -1), P(0, s, 1, 1), P(0, s, -1, 1));
      face(P(1, -1, s, -1), P(1, 1, s, -1), P(1, 1, s, 1), P(1, -1, s, 1));
      face(P(2, -1, -1, s), P(2, 1, -1, s), P(2, 1, 1, s), P(2, -1, 1, s));
      for (const q of S) {
        face(P(0, s, q, -1), P(1, s, q, -1), P(1, s, q, 1), P(0, s, q, 1));
        face(P(0, s, -1, q), P(2, s, -1, q), P(2, s, 1, q), P(0, s, 1, q));
        face(P(1, -1, s, q), P(2, -1, s, q), P(2, 1, s, q), P(1, 1, s, q));
        for (const r of S) tri(P(0, s, q, r), P(1, s, q, r), P(2, s, q, r));
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    return g;
  }

  // Mẻ dựng: mọi khối cùng chất liệu được đổ chung thành một lưới, máy chỉ phải vẽ vài chục lần
  function makeBatch(parent) {
    const heaps = new Map();
    const euler = new THREE.Euler(), tone = new THREE.Color();
    const batch = {
      shade: 1, // trong nhà thì tối hơn ngoài trời
      solids: [], // tường, bàn, tủ: không đi xuyên qua được
      add(m, geometry, matrix) {
        const g = geometry.index ? geometry.toNonIndexed() : geometry;
        if (matrix) g.applyMatrix4(matrix);
        if (!heaps.has(m.base)) heaps.set(m.base, { position: [], normal: [], uv: [], color: [] });
        const heap = heaps.get(m.base);
        tone.set(m.color).multiplyScalar(batch.shade * (0.96 + paint() * 0.08));
        const n = g.attributes.position.count;
        for (const key of ["position", "normal", "uv"]) {
          const list = g.attributes[key].array;
          for (let i = 0; i < list.length; i++) heap[key].push(list[i]);
        }
        for (let i = 0; i < n; i++) heap.color.push(tone.r, tone.g, tone.b);
      },
      place: (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(euler.set(rx, ry, rz)).setPosition(x, y, z),
      // y là mặt đáy của khối
      box(m, x, y, z, w, h, d, { solid = false, rx = 0, ry = 0, rz = 0 } = {}) {
        const picture = m.base.map && !m.size; // tranh cửa, cửa sổ: phủ trọn một mặt
        const shape = picture ? new THREE.BoxGeometry(w, h, d) : softBox(w, h, d, m.size);
        batch.add(m, shape, batch.place(x, y + h / 2, z, rx, ry, rz));
        if (solid) batch.wall(x, y, z, w, h, d);
      },
      wall(x, y, z, w, h, d) {
        batch.solids.push(new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + h, z + d / 2)));
      },
      tube: (m, x, y, z, r1, r2, h, { sides = 14, rx = 0, ry = 0, rz = 0 } = {}) => batch.add(m, new THREE.CylinderGeometry(r1, r2, h, sides), batch.place(x, y + h / 2, z, rx, ry, rz)),
      ball: (m, x, y, z, r, sy = 1, sx = 1, sz = 1) => batch.add(m, new THREE.SphereGeometry(r, 14, 10), batch.place(x, y, z).scale(new THREE.Vector3(sx, sy, sz))),
      // Thanh tròn nối hai điểm
      rod(m, a, b, r, sides = 8) {
        const [p, q] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
        const dir = q.clone().sub(p);
        const matrix = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()));
        batch.add(m, new THREE.CylinderGeometry(r, r, dir.length(), sides), matrix.setPosition(p.add(q).multiplyScalar(0.5)));
      },
      // Một phiến lá thật, gập nhẹ theo gân giữa. dir: hướng lá vươn ra. Dùng cho cây trong chậu, nhìn gần vẫn ra lá
      blade(m, [x, y, z], dir, long, wide, sag = 0.12) {
        const g = new THREE.BufferGeometry(), w = wide / 2;
        // Mỗi nửa lá: cuống, hai điểm ở mép, chóp. Mép nhấc cao hơn gân giữa, càng xa cuống càng rủ xuống
        const p = [[0, 0], [0.9, 0.28], [0.85, 0.68], [0, 1], [0, 0.45]].map(([a, t]) => [a * w, (a ? 0.14 * wide : 0) - sag * long * t * t, t * long]);
        const half = [0, 1, 4, 1, 2, 4, 4, 2, 3].map((i) => p[i]);
        g.setAttribute("position", new THREE.Float32BufferAttribute([...half, ...half.map((_, i) => half[i - (i % 3) + 2 - (i % 3)]).map(([a, b, c]) => [-a, b, c])].flat(), 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(36).fill(0), 2));
        g.computeVertexNormals();
        g.applyMatrix4(new THREE.Matrix4().lookAt(new THREE.Vector3(...dir), new THREE.Vector3(), new THREE.Vector3(0, 1, 0.001)).setPosition(x, y, z));
        // Mặt lá ngửa lên trời để bắt sáng, vẫn giữ chút nghiêng cho thấy nếp gập
        const n = new THREE.Vector3(), list = g.attributes.normal;
        for (let i = 0; i < 18; i++) {
          n.fromBufferAttribute(list, i);
          if (n.y < 0) n.negate();
          list.setXYZ(i, ...n.add(new THREE.Vector3(0, 0.7, 0)).normalize());
        }
        batch.add(m, g);
      },
      // Tán lá: nhiều tấm lá xoay đủ hướng, sáng tối tính như một khối tròn
      leaves(m, x, y, z, rx, ry, rz, n, size = 0.4) {
        const out = new THREE.Vector3(), nm = new THREE.Vector3();
        for (let i = 0; i < n; i++) {
          out.setFromSphericalCoords(Math.cbrt(R(1, 0.25)), Math.acos(R(1, -1)), paint() * 7);
          // Mặt lá hướng ra ngoài tán, lệch chút đỉnh. Xoay bừa thì nhiều tấm quay cạnh về phía mình, nhìn như sợi chỉ
          const g = new THREE.PlaneGeometry(size, size).rotateZ(paint() * 7).rotateX(R(0.6, -0.6)).rotateY(R(0.6, -0.6));
          g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), nm.copy(out).normalize())).translate(out.x * rx, out.y * ry, out.z * rz);
          const p = g.attributes.position, nn = g.attributes.normal;
          for (let k = 0; k < p.count; k++) {
            nm.set(p.getX(k) / rx, p.getY(k) / ry + 0.6, p.getZ(k) / rz).normalize();
            nn.setXYZ(k, nm.x, nm.y, nm.z);
          }
          g.translate(x, y, z);
          const keep = batch.shade;
          batch.shade *= 0.62 + 0.42 * Math.max(0, out.y * 0.5 + 0.5);
          batch.add(m, g);
          batch.shade = keep;
        }
      },
      // Hình cắt từ mặt bên rồi đùn dày ra: x của hình là phía trước xe, y là lên cao
      cut(m, points, thick, matrix, bevel = 0.02) {
        const shape = new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b)));
        const g = new THREE.ExtrudeGeometry(shape, { depth: thick - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 });
        g.translate(0, 0, -(thick - bevel * 2) / 2);
        g.rotateY(-Math.PI / 2);
        batch.add(m, g, matrix);
      },
      flush(shadow = true) {
        const made = [];
        for (const [mat, heap] of heaps) {
          const g = new THREE.BufferGeometry();
          for (const [key, size] of [["position", 3], ["normal", 3], ["uv", 2], ["color", 3]]) g.setAttribute(key, new THREE.Float32BufferAttribute(heap[key], size));
          const mesh = new THREE.Mesh(g, mat);
          mesh.receiveShadow = true;
          mesh.castShadow = shadow && !mat.transparent;
          parent.add(mesh);
          made.push(mesh);
        }
        heaps.clear();
        return made;
      },
    };
    return batch;
  }

  return { paint, R, M, BASE, WINDOWS, dye, texture, makeBatch, softBox, ground, puddles };
})();
