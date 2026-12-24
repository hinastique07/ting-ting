// Gương mặt và ngoại hình từng nhân vật. Dùng cho người 3D trong xóm và ảnh đại diện trong điện thoại.

const LOOKS = {
  me: { skin: "#dba982", hair: "#2b2422", shirt: "#a83f4c", pants: "#3a3236", bg: "#e9c7a8", style: "bun", age: true, lash: true },
  linh: { skin: "#f2c6a0", hair: "#5a3322", shirt: "#f3f5f5", pants: "#4a6488", bg: "#f3dba4", style: "long", lash: true, jersey: { kit: "argentina", back: ["MESSI", "10"], ink: "#14161c", trim: "#14161c", stripes: 3 } },
  khang: { skin: "#dda97d", hair: "#1f1c20", shirt: "#1d1d22", pants: "#3b3f47", bg: "#a9c6e0", style: "messy", shorts: true, jersey: { kit: "t1", back: ["FAKER"], ink: "#ffffff", trim: "#d9152f" } },
  vy: { skin: "#f4cdab", hair: "#1a191f", shirt: "#e9e4d6", pants: "#2c3038", bg: "#b9d6c4", style: "bob", apron: "#24695d", lash: true },
  quan: { skin: "#e6b690", hair: "#242022", shirt: "#eef1f4", pants: "#2f3c57", bg: "#c5b8dc", style: "neat", glasses: true, tie: "#b23a48" },
  di: { skin: "#e2b088", hair: "#6b3b2b", shirt: "#c8578a", pants: "#5a4a63", bg: "#f2c4d4", style: "curly", age: true, lash: true },
  bac: { skin: "#c6946a", hair: "#cfccc5", shirt: "#b8142a", pants: "#59606b", bg: "#c9c3a5", style: "short", age: true, mustache: true, jersey: { kit: "mu", back: ["BÁC", "7"], ink: "#ffffff", trim: "#ffffff", stripes: 4 } },
  co: { skin: "#cc9a70", hair: "#2b2422", shirt: "#8a62a8", pants: "#2c2a30", bg: "#d8cce0", style: "bun", age: true, hat: true, long: true, lash: true },
  khach: { skin: "#dfae84", hair: "#2a211f", shirt: "#7a8b57", pants: "#4b4a46", bg: "#ccd6b4", style: "short" },
  khach2: { skin: "#efc6a2", hair: "#43291e", shirt: "#e0b83f", pants: "#41546e", bg: "#eadca8", style: "long", lash: true },
  khach3: { skin: "#d6a075", hair: "#1c1a1d", shirt: "#3f8f7f", pants: "#33343a", bg: "#a8d0c4", style: "neat", long: true },
  khach4: { skin: "#eec09a", hair: "#2a1d1a", shirt: "#d0688a", pants: "#ded8cc", bg: "#eac4cf", style: "bob", lash: true },
  om: { skin: "#b98660", hair: "#2a2523", shirt: "#4f7fb0", pants: "#3b3a36", bg: "#b7cbe0", style: "short", age: true, long: true },
  cau: { skin: "#c08a62", hair: "#4a4440", shirt: "#8a7a52", pants: "#4c5a4a", bg: "#c5d2b0", style: "short", age: true, hat: true, long: true },
  sv: { skin: "#f1c8a4", hair: "#221c1e", shirt: "#f4f5f2", pants: "#2c3d66", bg: "#cfe0ee", style: "long", lash: true },
  sv2: { skin: "#dcae86", hair: "#1e1b1c", shirt: "#e9ecef", pants: "#2c3d66", bg: "#dcd8c4", style: "messy" },
  la: { skin: "#3b4f49", hair: "#22332e", shirt: "#22332e", pants: "#22332e", bg: "#8fa39b", style: "short", blank: true },
};

// jersey: áo đấu. kit là mẫu áo (vẽ trong people.js), back là tên và số sau lưng, ink màu chữ, trim màu viền, stripes số sọc trên vai.

// Vẽ mặt lên khung vuông 256 x 256. eyes: "open" hoặc "shut". mouth: "rest" hoặc "talk"
function drawFace(c, look, eyes = "open", mouth = "rest") {
  c.fillStyle = look.skin;
  c.fillRect(0, 0, 256, 256);
  if (look.blank) return;
  const spot = (x, y, r, color) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const oval = (color, x, y, rx, ry) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, 7);
    c.fill();
  };
  const curve = (color, width, ...p) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(p[0], p[1]);
    c.quadraticCurveTo(p[2], p[3], p[4], p[5]);
    c.stroke();
  };
  spot(128, 60, 120, "rgba(70, 25, 10, 0.16)"); // bóng tóc đổ xuống trán
  spot(128, 250, 80, "rgba(70, 25, 10, 0.2)");
  for (const s of [-1, 1]) {
    const x = 128 + s * 37, y = 137;
    spot(x + s * 12, y + 33, 26, "rgba(226, 92, 74, 0.34)");
    if (eyes === "open") {
      oval("#fdfbf7", x, y, 16, look.age ? 11.5 : 14);
      oval("#54341f", x - s, y + 0.5, 10, 12);
      oval("#1b100b", x - s, y + 1, 5.5, 7);
      oval("#ffffff", x - 4, y - 4.5, 3.6, 4);
      oval("rgba(255, 255, 255, 0.7)", x + 4, y + 5, 1.8, 2);
      curve("#241510", look.lash ? 6 : 4.5, x - 17, y - 3, x, y - (look.age ? 17 : 20), x + 17, y - 3);
      if (look.lash) curve("#241510", 4, x + s * 15, y - 7, x + s * 20, y - 9, x + s * 23, y - 14);
    } else {
      curve("#241510", 5, x - 15, y + 2, x, y + 11, x + 15, y + 2);
    }
    curve(look.age && look.style === "short" ? "#a39f97" : look.hair, look.lash ? 5 : 7.5, x - 17, y - 29 + s * 2, x, y - 37, x + 17, y - 29 - s * 2);
    if (look.age) {
      curve("rgba(120, 60, 35, 0.32)", 3, x - 11, y + 18, x, y + 23, x + 11, y + 18);
      curve("rgba(120, 60, 35, 0.32)", 3.5, 128 + s * 21, 172, 128 + s * 32, 182, 128 + s * 33, 197);
    }
  }
  curve("rgba(140, 66, 40, 0.5)", 4, 121, 170, 128, 175, 135, 170);
  if (mouth === "talk") {
    oval("#7c2b27", 128, 198, 13, 9.5);
    oval("#e07a6d", 128, 203, 8, 4);
    oval("#ffffff", 128, 191.500, 9, 2.500);
  } else {
    curve(look.lash ? "#c0544c" : "#9c4a3c", look.lash ? 6 : 5, 111, 194, 128, 207, 145, 194);
  }
  if (look.mustache) {
    curve("#dcd9d2", 8, 126, 184, 114, 183, 103, 191);
    curve("#dcd9d2", 8, 130, 184, 142, 183, 153, 191);
  }
}

// Ảnh đại diện vẽ phẳng, dùng khi máy không có 3D. Có 3D thì World.portrait chụp người thật trong xóm.
const portraits = {};
function portrait(id) {
  if (portraits[id]) return portraits[id];
  const look = LOOKS[id] ?? LOOKS.la;
  if (World.ok) return (portraits[id] = World.portrait(LOOKS[id] ? id : "la"));
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const c = canvas.getContext("2d");
  const oval = (color, x, y, rx, ry) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, 7);
    c.fill();
  };
  c.fillStyle = look.bg;
  c.fillRect(0, 0, 256, 256);
  if (["long", "curly", "bob"].includes(look.style)) oval(look.hair, 128, look.style === "bob" ? 118 : 140, 84, 100);
  if (look.style === "bun") oval(look.hair, 128, 24, 32, 26);
  oval(look.shirt, 128, 268, 100, 62);
  oval(look.skin, 128, 210, 26, 34);
  oval(look.hair, 128, 100, 78, 82);
  const face = document.createElement("canvas");
  face.width = face.height = 256;
  drawFace(face.getContext("2d"), look);
  c.save();
  c.beginPath();
  c.ellipse(128, 124, 66, 80, 0, 0, 7);
  c.clip();
  c.drawImage(face, 42, 28, 172, 188);
  oval(look.hair, 104, 46, 74, 34);
  c.restore();
  return (portraits[id] = canvas.toDataURL());
}
