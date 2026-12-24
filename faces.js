// Gương mặt từng nhân vật, vẽ bằng code. Dùng chung cho người 3D trong xóm và ảnh đại diện trong điện thoại.

const LOOKS = {
  me: { skin: "#d9a67c", hair: "#2b2422", shirt: "#a83f4c", bg: "#e9c7a8", style: "bun", age: true },
  linh: { skin: "#eebf98", hair: "#4a2c1d", shirt: "#e0843a", bg: "#f3dba4", style: "long" },
  khang: { skin: "#d8a274", hair: "#1c1a1d", shirt: "#2f66ad", bg: "#a9c6e0", style: "messy" },
  vy: { skin: "#f0c8a4", hair: "#17171b", shirt: "#1f5f54", bg: "#b9d6c4", style: "bob", apron: "#3a2b22" },
  quan: { skin: "#e2b088", hair: "#201d1e", shirt: "#e9ecef", bg: "#c5b8dc", style: "neat", glasses: true },
  di: { skin: "#dfac80", hair: "#5b3327", shirt: "#c0507f", bg: "#f2c4d4", style: "curly", age: true },
  bac: { skin: "#c08d63", hair: "#c9c6bf", shirt: "#e8e6dc", bg: "#c9c3a5", style: "short", age: true, pants: "#59606b" },
  co: { skin: "#c9966c", hair: "#2b2422", shirt: "#8c5a9a", bg: "#d8cce0", style: "bun", age: true, hat: true },
  khach: { skin: "#dca97e", hair: "#2a211f", shirt: "#7a8b57", bg: "#ccd6b4", style: "short" },
  khach2: { skin: "#ecc19b", hair: "#3b241b", shirt: "#d9b13b", bg: "#eadca8", style: "long" },
  la: { skin: "#4c615a", hair: "#33443f", shirt: "#33443f", bg: "#8fa39b", style: "short", blank: true },
};

// Vẽ mặt lên lưới 16 x 16 ô, bắt đầu từ ô (ox, oy)
function drawFace(c, look, u, ox = 0, oy = 0) {
  const px = (color, x, y, w = 1, h = 1) => {
    c.fillStyle = color;
    c.fillRect((ox + x) * u, (oy + y) * u, w * u, h * u);
  };
  px(look.skin, 0, 0, 16, 16);
  // Tóc mái
  px(look.hair, 0, 0, 16, look.style === "neat" ? 3 : 4);
  if (["long", "bob", "curly"].includes(look.style)) {
    px(look.hair, 0, 3, 2, 13);
    px(look.hair, 14, 3, 2, 13);
  }
  if (look.style === "messy") [1, 5, 8, 12].forEach((x) => px(look.hair, x, 4, 2, 1));
  if (look.style === "bob") px(look.hair, 2, 4, 6, 1);
  if (look.style === "curly") [2, 6, 10, 13].forEach((x) => px(look.hair, x, 4, 1, 1));
  if (look.blank) return px("#c9d6d0", 7, 6, 2, 5);
  // Mày, mắt, má, mũi, miệng
  px(look.hair, 3, 6, 3);
  px(look.hair, 10, 6, 3);
  px("#ffffff", 3, 7, 3, 2);
  px("#ffffff", 10, 7, 3, 2);
  px("#1d1614", 4, 7, 2, 2);
  px("#1d1614", 10, 7, 2, 2);
  px("rgb(205 90 70 / 0.28)", 2, 10, 3, 2);
  px("rgb(205 90 70 / 0.28)", 11, 10, 3, 2);
  px("rgb(90 40 20 / 0.25)", 7, 9, 2, 2);
  px("#a34a3e", 6, 12, 4, 1);
  if (look.age) {
    px("rgb(90 40 20 / 0.2)", 3, 9, 3, 1);
    px("rgb(90 40 20 / 0.2)", 10, 9, 3, 1);
  }
  if (look.glasses) {
    px("#20262b", 2, 6, 5, 1);
    px("#20262b", 9, 6, 5, 1);
    px("#20262b", 2, 9, 5, 1);
    px("#20262b", 9, 9, 5, 1);
    [2, 6, 9, 13].forEach((x) => px("#20262b", x, 6, 1, 4));
    px("#20262b", 7, 7, 2, 1);
  }
}

// Ảnh đại diện 28 x 28 ô: nền, vai, cổ, tóc sau, mặt
const portraits = {};
function portrait(id) {
  if (portraits[id]) return portraits[id];
  const look = LOOKS[id] ?? LOOKS.la;
  const u = 4;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 28 * u;
  const c = canvas.getContext("2d");
  const px = (color, x, y, w, h) => {
    c.fillStyle = color;
    c.fillRect(x * u, y * u, w * u, h * u);
  };
  px(look.bg, 0, 0, 28, 28);
  if (["long", "curly"].includes(look.style)) px(look.hair, 4, 5, 20, 19);
  if (look.style === "bob") px(look.hair, 5, 5, 18, 15);
  if (look.style === "bun") px(look.hair, 10, 0, 8, 5);
  px(look.hair, 5, 3, 18, 6);
  px(look.shirt, 3, 23, 22, 5);
  if (look.apron) px(look.apron, 8, 24, 12, 4);
  px(look.skin, 11, 20, 6, 4);
  px("rgb(60 20 10 / 0.18)", 11, 21, 6, 1);
  drawFace(c, look, u, 6, 5);
  return (portraits[id] = canvas.toDataURL());
}
