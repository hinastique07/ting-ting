// Gương mặt và ngoại hình từng nhân vật. Dùng cho người 3D trong xóm và ảnh đại diện trong điện thoại.

// face: mỗi người một bộ số, nên không ai giống ai.
//   w h: đầu rộng, dài bao nhiêu. jaw: hàm bóp lại nhiều hay ít (0 là vuông, 0.4 là cằm nhọn). cheek: má phính.
//   eye: dáng mắt (tron, hanh, mi, cuoi, ti), s cỡ, gap cách giữa mặt, y cao thấp, tilt đuôi mắt xếch (+) hay cụp (-), iris màu.
//   brow: w đậm, long dài, arch cong, tilt dốc, y cao thấp. nose: kiểu mũi (nut, bet, dai, khoam, nho) và cỡ.
//   mouth: kiểu miệng (cuoi, mim, rang, lech, chum), w rộng, y cao thấp, lip màu môi, full môi dày.
//   marks: nếp nhăn, tàn nhang, râu, nốt ruồi... Mỗi món một hàm trong MARKS bên dưới.
// tall: cao thấp. fat: người đầy đặn cỡ nào. belly: bụng.
// top: kiểu áo (shirt, tee, polo, hoodie, jacket, baba, aodai, dress, vest, sweater). cloth: hoa văn vải. feet: giày hay dép.
// outfits: những bộ khác để thay đổi theo tuần. Bộ đầu tiên là chính phần khai báo ở trên.
const LOOKS = {
  me: {
    skin: "#dba982", hair: "#2b2422", shirt: "#a83f4c", pants: "#3a3236", bg: "#e9c7a8", style: "bun", age: true, lash: true, tall: 0.96, fat: 1.06,
    top: "baba", feet: "dep",
    face: { w: 1.02, h: 0.98, jaw: 0.2, cheek: 0.7, eye: { shape: "cuoi", s: 0.98, gap: 36, tilt: -0.1 }, brow: { w: 4, long: 16, arch: 7, tilt: -0.12 }, nose: ["nut", 1.05], mouth: { kind: "cuoi", w: 19, lip: "#b8564e", full: 1 }, marks: ["chanchim", "nepmui", "noturuoi:150:222", "tocbac"] },
  },
  linh: {
    skin: "#f2c6a0", hair: "#5a3322", shirt: "#f3f5f5", pants: "#4a6488", bg: "#f3dba4", style: "long", lash: true, feet: "#f1efe8",
    jersey: { kit: "argentina", back: ["MESSI", "10"], ink: "#14161c", trim: "#14161c", stripes: 3 },
    face: { w: 0.98, h: 0.97, jaw: 0.33, cheek: 0.45, eye: { shape: "tron", s: 1.1, gap: 38, y: 139, tilt: 0.03, iris: "#6a4326", lid: true }, brow: { w: 7, long: 18, arch: 6, tilt: 0.05 }, nose: ["nho", 1], mouth: { kind: "rang", w: 21, lip: "#c5564e", tooth: true }, marks: ["tannhang", "mahong"] },
    outfits: [
      { jersey: null, top: "hoodie", shirt: "#e2873f", pants: "#33435e", cloth: { kind: "print", text: "TRÀ ĐÁ", ink: "#fff6dc" } },
      { jersey: null, top: "shirt", long: true, shirt: "#7f9fc4", cloth: { kind: "plaid", a: "#c0434a", b: "#f3ead6" }, pants: "#2c3038" },
    ],
  },
  khang: {
    skin: "#dda97d", hair: "#1f1c20", shirt: "#1d1d22", pants: "#3b3f47", bg: "#a9c6e0", style: "messy", shorts: true, tall: 1.03, fat: 0.94, feet: "dep",
    jersey: { kit: "t1", back: ["FAKER"], ink: "#ffffff", trim: "#d9152f" },
    face: { w: 0.94, h: 1.06, jaw: 0.27, eye: { shape: "mi", s: 0.98, gap: 36, y: 136, tilt: -0.08, iris: "#3a2417" }, brow: { w: 9, long: 18, arch: 5, tilt: -0.08, y: -33 }, nose: ["dai", 0.95], mouth: { kind: "lech", w: 17, lip: "#a5524a" }, marks: ["quangtham", "mun", "bangca"] },
    outfits: [
      { jersey: null, top: "tee", shirt: "#e9e4d6", pants: "#5a6b52", cloth: { kind: "print", text: "NGỦ TIẾP", ink: "#25272a" } },
      { jersey: null, top: "hoodie", shirt: "#4a5568", pants: "#2c2f36", shorts: false, cloth: { kind: "print", text: "404", ink: "#9fe3c8" } },
    ],
  },
  vy: {
    skin: "#f4cdab", hair: "#1a191f", shirt: "#e9e4d6", pants: "#2c3038", bg: "#b9d6c4", style: "bob", apron: "#24695d", lash: true, tall: 1.02, feet: "#2b2d30",
    face: { w: 0.95, h: 1.03, jaw: 0.31, eye: { shape: "hanh", s: 1.02, gap: 37, y: 136, tilt: 0.2, iris: "#3d2a22", liner: true }, brow: { w: 4.5, long: 18, arch: 9, tilt: 0.14 }, nose: ["dai", 0.85], mouth: { kind: "mim", w: 16, lip: "#b5303c", full: 1.5 }, marks: ["noturuoi:101:183"], ears: "#d9b25a" },
    outfits: [
      { shirt: "#8fa9b8", long: true, top: "sweater", cloth: { kind: "stripes", a: "#f3ead6" }, apron: "#6b4a34" },
      { shirt: "#c9705c", top: "polo", apron: "#2c3038", pants: "#6b5a4a" },
    ],
  },
  quan: {
    skin: "#e6b690", hair: "#242022", shirt: "#eef1f4", pants: "#2f3c57", bg: "#c5b8dc", style: "neat", glasses: "#23272c", tie: "#b23a48", tall: 1.04, fat: 0.92, feet: "#2a211c",
    face: { w: 0.92, h: 1.05, jaw: 0.16, eye: { shape: "ti", s: 1, gap: 36, y: 138, tilt: 0.02, iris: "#2c1f1a" }, brow: { w: 6, long: 17, arch: 1.5, tilt: 0 }, nose: ["dai", 1.05], mouth: { kind: "thang", w: 14, lip: "#a8584c" }, marks: ["nghiem"] },
    outfits: [
      { top: "vest", shirt: "#f4f1e8", vest: "#5b6f8f", long: true, tie: "#2f5f8a" },
      { top: "polo", shirt: "#2f5fa8", tie: null, pants: "#c9bb9a", lanyard: true },
    ],
  },
  di: {
    skin: "#e2b088", hair: "#6b3b2b", shirt: "#c8578a", pants: "#5a4a63", bg: "#f2c4d4", style: "curly", age: true, lash: true, tall: 0.95, fat: 1.16, belly: 0.02,
    top: "shirt", cloth: { kind: "floral", a: "#ffe3a3", b: "#8fd0c0" }, feet: "dep",
    face: { w: 1.06, h: 0.95, jaw: 0.14, cheek: 1, eye: { shape: "tron", s: 0.95, gap: 38, tilt: 0.06, shadow: "rgba(96, 120, 190, 0.45)", liner: true }, brow: { w: 3.5, long: 17, arch: 13, tilt: 0.05, y: -34 }, nose: ["nut", 1.1], mouth: { kind: "cuoi", w: 18, lip: "#d0244a", full: 2 }, marks: ["nepmui", "mahong"], ears: "#e4b53c" },
  },
  bac: {
    skin: "#c6946a", hair: "#cfccc5", shirt: "#b8142a", pants: "#59606b", bg: "#c9c3a5", style: "hoi", age: true, tall: 0.98, fat: 1.08, belly: 0.035, feet: "dep",
    jersey: { kit: "mu", back: ["BÁC", "7"], ink: "#ffffff", trim: "#ffffff", stripes: 4 },
    face: { w: 1.03, h: 1.03, jaw: 0.08, eye: { shape: "ti", s: 0.95, gap: 37, y: 137, tilt: -0.1, iris: "#4a3626" }, brow: { w: 10, long: 18, arch: 5, tilt: -0.1, color: "#dedad2", bushy: true }, nose: ["bet", 1.35], mouth: { kind: "cuoi", w: 15, lip: "#9c5a48" }, marks: ["trannhan", "chanchim", "nepmui", "domoi", "riame"] },
    outfits: [
      { jersey: null, top: "tee", shirt: "#f1efe8", sleeveless: true, pants: "#6d6a5c", shorts: true },
      { jersey: null, top: "shirt", shirt: "#7fa3a8", cloth: { kind: "stripes", a: "#e9efe8", up: true }, pants: "#4b4a46" },
    ],
  },
  co: {
    skin: "#cc9a70", hair: "#2b2422", shirt: "#8a62a8", pants: "#2c2a30", bg: "#d8cce0", style: "bun", age: true, hat: "nonla", long: true, lash: true, fat: 1.1, feet: "dep",
    top: "baba", cloth: { kind: "floral", a: "#e8c6ef", b: "#f6e3a1" }, scarf: "#d95b4a",
    face: { w: 1.04, h: 0.97, jaw: 0.12, cheek: 0.9, eye: { shape: "cuoi", s: 0.9, gap: 38, y: 139, tilt: -0.05 }, brow: { w: 5.5, long: 16, arch: 5, tilt: -0.05 }, nose: ["bet", 1.1], mouth: { kind: "rang", w: 23, lip: "#b0584a", gapTooth: true }, marks: ["chanchim", "nepmui", "chaynang"] },
    outfits: [
      { shirt: "#3f8a78", cloth: { kind: "floral", a: "#f6e3a1", b: "#e87f8f" }, scarf: "#e9e2cf" },
      { shirt: "#c4573d", cloth: { kind: "dots", a: "#f7ead0" }, scarf: "#3a6ea5" },
    ],
  },
  khach: {
    skin: "#dfae84", hair: "#2a211f", shirt: "#7a8b57", pants: "#4b4a46", bg: "#ccd6b4", style: "short", fat: 1.12, belly: 0.03, top: "polo",
    face: { w: 1.08, h: 0.97, jaw: 0.06, cheek: 0.4, eye: { shape: "ti", s: 1.05, gap: 39 }, brow: { w: 9.5, long: 21, arch: 2, tilt: 0.06 }, nose: ["bet", 1.2], mouth: { kind: "lech", w: 17 }, marks: ["rau3ngay"] },
  },
  khach2: {
    skin: "#efc6a2", hair: "#43291e", shirt: "#e0b83f", pants: "#41546e", bg: "#eadca8", style: "duoingua", lash: true, tall: 0.95, fat: 0.95, top: "dress", cloth: { kind: "dots", a: "#fff6dc" }, bare: true, feet: "#f1efe8", bag: "#c4573d",
    face: { w: 0.94, h: 1, jaw: 0.38, eye: { shape: "tron", s: 1.14, gap: 37, y: 140, iris: "#7a4d2a", lid: true }, brow: { w: 5, long: 15, arch: 7, tilt: -0.1 }, nose: ["nho", 0.9], mouth: { kind: "chum", w: 9, lip: "#d0605c", full: 1.4 }, marks: ["tannhang"] },
  },
  khach3: {
    skin: "#d6a075", hair: "#1c1a1d", shirt: "#3f8f7f", pants: "#33343a", bg: "#a8d0c4", style: "neat", long: true, tall: 1.07, fat: 0.95, top: "jacket", inner: "#f1efe8",
    face: { w: 0.93, h: 1.09, jaw: 0.2, eye: { shape: "mi", s: 0.95, gap: 36, y: 134, tilt: -0.16 }, brow: { w: 7, long: 17, arch: 4, tilt: -0.18 }, nose: ["khoam", 1.25], mouth: { kind: "mim", w: 15 }, marks: ["raucam"] },
  },
  khach4: {
    skin: "#eec09a", hair: "#2a1d1a", shirt: "#d0688a", pants: "#ded8cc", bg: "#eac4cf", style: "bob", lash: true, tall: 0.97, fat: 1.05, top: "sweater", long: true, glasses: "#b98a3a", round: true, bag: "#e9dcc0",
    face: { w: 1.05, h: 0.94, jaw: 0.18, cheek: 1, eye: { shape: "tron", s: 0.94, gap: 37, y: 141 }, brow: { w: 5, long: 14, arch: 5, tilt: 0 }, nose: ["nut", 0.9], mouth: { kind: "chum", w: 8, lip: "#c84f62" }, marks: ["mahong"] },
  },
  om: {
    skin: "#b98660", hair: "#2a2523", shirt: "#4f7fb0", pants: "#3b3a36", bg: "#b7cbe0", style: "short", age: true, long: true, fat: 0.98, top: "jacket", inner: "#d9d2bf", hat: "luoitrai", capColor: "#2f5f4a", feet: "dep",
    face: { w: 1, h: 1.02, jaw: 0.14, eye: { shape: "cuoi", s: 0.9, gap: 36, tilt: -0.12 }, brow: { w: 7, long: 17, arch: 4, tilt: -0.12 }, nose: ["bet", 1.2], mouth: { kind: "rang", w: 20, gapTooth: true }, marks: ["chanchim", "nepmui", "rau3ngay", "chaynang"] },
  },
  cau: {
    skin: "#c08a62", hair: "#8b857d", shirt: "#8a7a52", pants: "#4c5a4a", bg: "#c5d2b0", style: "short", age: true, hat: "taibeo", capColor: "#6d6a45", long: true, fat: 0.9, top: "vest", vest: "#5c6340", feet: "dep",
    face: { w: 0.92, h: 1.08, jaw: 0.26, eye: { shape: "mi", s: 0.92, gap: 35, tilt: -0.14 }, brow: { w: 6, long: 16, arch: 3, tilt: -0.2, color: "#a09a90" }, nose: ["khoam", 1.1], mouth: { kind: "thang", w: 13 }, marks: ["trannhan", "quangtham", "nepmui", "rauDe"] },
  },
  sv: {
    skin: "#f1c8a4", hair: "#221c1e", shirt: "#f7f8f6", pants: "#f1f2ef", bg: "#cfe0ee", style: "long", lash: true, tall: 0.98, fat: 0.92, long: true, top: "aodai", bag: "#7a4a30", feet: "#e9e2d2",
    face: { w: 0.96, h: 1, jaw: 0.34, eye: { shape: "hanh", s: 1.12, gap: 37, y: 139, tilt: 0.04, lid: true }, brow: { w: 5, long: 17, arch: 6, tilt: 0.02 }, nose: ["nho", 0.95], mouth: { kind: "cuoi", w: 14, lip: "#d0645f" }, marks: ["mahong", "noturuoi:172:160"] },
  },
  sv2: {
    skin: "#dcae86", hair: "#1e1b1c", shirt: "#e9ecef", pants: "#2c3d66", bg: "#dcd8c4", style: "messy", fat: 0.9, backpack: "#d9713a", feet: "#d9402f",
    face: { w: 0.95, h: 1.02, jaw: 0.24, eye: { shape: "tron", s: 1, gap: 36, y: 138, tilt: -0.04 }, brow: { w: 7, long: 15, arch: 7, tilt: -0.14 }, nose: ["dai", 0.9], mouth: { kind: "rang", w: 19, braces: true }, marks: ["mun"] },
  },
  // Trong trường
  thay: {
    skin: "#d8a67c", hair: "#5d5a58", shirt: "#dfe8ee", pants: "#4a4437", bg: "#cfdccb", style: "neat", age: true, long: true, tall: 1.05, fat: 0.96, top: "shirt", glasses: "#2b2d30", feet: "#4a2f22",
    face: { w: 0.95, h: 1.07, jaw: 0.2, cheek: 0.15, eye: { shape: "cuoi", s: 0.94, gap: 37, y: 136, tilt: -0.06 }, brow: { w: 8, long: 19, arch: 5, tilt: -0.1, color: "#6b6764" }, nose: ["dai", 1.15], mouth: { kind: "cuoi", w: 18, lip: "#a5604e" }, marks: ["trannhan", "chanchim", "nepmui", "tocbac"] },
    outfits: [{ top: "vest", vest: "#5b4a6b", shirt: "#f3f1ea" }, { shirt: "#c9d9c4", cloth: { kind: "plaid", a: "#7f9f8a", b: "#f3ead6" } }],
  },
  hs1: {
    skin: "#f0c8a3", hair: "#2a1d1c", shirt: "#f3f5f5", pants: "#33435e", bg: "#dbe5f0", style: "bob", lash: true, tall: 0.95, fat: 0.95, top: "sweater", long: true,
    face: { w: 1, h: 0.96, jaw: 0.24, cheek: 0.6, eye: { shape: "hanh", s: 1.02, gap: 37, y: 140 }, brow: { w: 5, long: 14, arch: 5, tilt: 0 }, nose: ["nho", 0.95], mouth: { kind: "mim", w: 12, lip: "#c4605a" }, marks: ["mahong"] },
  },
  hs2: {
    skin: "#cf9d73", hair: "#1c1a1d", shirt: "#48a35b", pants: "#2c3038", bg: "#d3e6d2", style: "undercut", tall: 1.05, fat: 1.08, top: "hoodie", long: true,
    face: { w: 1.05, h: 1, jaw: 0.1, eye: { shape: "ti", s: 0.96, gap: 39, tilt: -0.12 }, brow: { w: 9, long: 19, arch: 3, tilt: -0.05 }, nose: ["bet", 1.15], mouth: { kind: "lech", w: 16 }, marks: ["quangtham"] },
  },
  hs3: {
    skin: "#e9ba92", hair: "#54331f", shirt: "#e9b13f", pants: "#4a6488", bg: "#f0e0b4", style: "duoingua", lash: true, tall: 0.97, fat: 1, top: "tee", glasses: "#c4573d", round: true,
    face: { w: 0.97, h: 1.02, jaw: 0.3, eye: { shape: "tron", s: 1.04, gap: 37, y: 139, iris: "#5a3a22" }, brow: { w: 6, long: 16, arch: 6, tilt: 0.04 }, nose: ["nut", 1], mouth: { kind: "cuoi", w: 17, lip: "#c65a55" }, marks: ["tannhang"] },
  },
  // Người bán trong mấy tiệm trên phố
  ti: {
    skin: "#ecc19b", hair: "#b8472f", shirt: "#2b2230", pants: "#2b2d33", bg: "#f3cfe0", style: "undercut", tall: 1.04, fat: 0.92, long: true, top: "shirt", apron: "#8d5bb0", feet: "#f1efe8",
    face: { w: 0.94, h: 1.05, jaw: 0.3, eye: { shape: "hanh", s: 1.06, gap: 37, tilt: 0.12, lid: true }, brow: { w: 6, long: 18, arch: 8, tilt: 0.12 }, nose: ["dai", 0.95], mouth: { kind: "lech", w: 18, lip: "#c0605c" }, marks: ["noturuoi:160:196"] },
  },
  disau: {
    skin: "#d2a077", hair: "#3a302d", shirt: "#d9713a", pants: "#3a3236", bg: "#f2d2b0", style: "bun", age: true, lash: true, tall: 0.95, fat: 1.18, belly: 0.02, top: "baba", cloth: { kind: "floral", a: "#ffe3a8", b: "#a83f4c" }, apron: "#f1efe8", feet: "dep",
    face: { w: 1.08, h: 0.95, jaw: 0.08, cheek: 1, eye: { shape: "cuoi", s: 0.95, gap: 39, tilt: -0.04 }, brow: { w: 5, long: 16, arch: 6, tilt: -0.04 }, nose: ["nut", 1.15], mouth: { kind: "rang", w: 23, lip: "#c0504a" }, marks: ["chanchim", "nepmui"] },
  },
  miu: {
    skin: "#f3cba8", hair: "#7a4a3a", shirt: "#f3c6d8", pants: "#5a4a63", bg: "#fbd9e6", style: "duoinon", lash: true, tall: 0.95, fat: 0.94, top: "tee", apron: "#7a3b63", hat: "luoitrai", capColor: "#e58fb0", feet: "#f1efe8",
    face: { w: 0.98, h: 0.97, jaw: 0.32, cheek: 0.7, eye: { shape: "mi", s: 1.05, gap: 38, y: 140, tilt: -0.12, iris: "#6b4526" }, brow: { w: 4.5, long: 14, arch: 5, tilt: -0.14 }, nose: ["nho", 0.9], mouth: { kind: "chum", w: 9, lip: "#d0605c" }, marks: ["mahong"] },
  },
  nga: {
    skin: "#e6b68c", hair: "#231d1e", shirt: "#fff1e0", pants: "#6f4a3a", bg: "#f6dfbe", style: "bun", lash: true, tall: 0.99, fat: 1.1, top: "shirt", long: true, apron: "#a3492f", scarf: "#e0a860", feet: "#f1efe8",
    face: { w: 1.02, h: 0.99, jaw: 0.18, cheek: 0.85, eye: { shape: "tron", s: 1, gap: 38, y: 139 }, brow: { w: 6, long: 16, arch: 5, tilt: 0 }, nose: ["nut", 1], mouth: { kind: "cuoi", w: 20, lip: "#bf5a50", full: 1.1 }, marks: ["mahong", "nepmui"] },
  },
  ongsach: {
    skin: "#cf9f78", hair: "#e9e6df", shirt: "#8a7a5c", pants: "#4f4a40", bg: "#e0d2b4", style: "buzz", age: true, long: true, tall: 0.97, fat: 0.9, top: "sweater", glasses: "#7a5a2a", round: true, feet: "dep",
    face: { w: 0.94, h: 1.06, jaw: 0.24, eye: { shape: "cuoi", s: 0.86, gap: 35, tilt: -0.18 }, brow: { w: 8, long: 17, arch: 4, tilt: -0.16, color: "#efece4", bushy: true }, nose: ["khoam", 1.2], mouth: { kind: "cuoi", w: 14, lip: "#9c6a5a" }, marks: ["trannhan", "chanchim", "nepmui", "domoi", "rauDe"] },
  },
  ba: {
    skin: "#c48e64", hair: "#2a2523", shirt: "#f1efe8", pants: "#4c5a6a", bg: "#cfd9e6", style: "short", age: true, shorts: true, tall: 0.99, fat: 1.16, belly: 0.04, top: "tee", sleeveless: true, feet: "dep",
    face: { w: 1.07, h: 0.98, jaw: 0.05, cheek: 0.5, eye: { shape: "ti", s: 1, gap: 38, tilt: -0.05 }, brow: { w: 10, long: 19, arch: 3, tilt: 0.02 }, nose: ["bet", 1.3], mouth: { kind: "cuoi", w: 19, lip: "#a5604e" }, marks: ["riame", "chanchim", "trannhan"] },
  },
  // Người bán quanh xóm
  habibo: {
    skin: "#dcae85", hair: "#2a272b", shirt: "#8d2630", pants: "#2c2f36", bg: "#bfe0c8", style: "buzz", tall: 1.01, fat: 1.12, belly: 0.012, top: "vest", vest: "#1f8a5b", vestBars: ["#e8792b", "#f3f1ea", "#cf2f36"], badge: "HABIBO", thumbUp: true, feet: "#2b2d30",
    face: { w: 1.08, h: 0.98, jaw: 0.09, cheek: 0.75, eye: { shape: "hanh", s: 0.92, gap: 38, y: 137, tilt: 0.02, iris: "#2a1c17" }, brow: { w: 10, long: 20, arch: 2.5, tilt: 0.04, y: -27 }, nose: ["bet", 1.12], mouth: { kind: "mim", w: 23, curve: 17, y: 195, lip: "#b8655a", full: 0.7 }, marks: [] },
    outfits: [{ shirt: "#2b4f7d" }, { shirt: "#e6e0d2", pants: "#4d5a3c" }],
  },
  sau: {
    skin: "#cb966c", hair: "#d8d5ce", shirt: "#6f8fb8", pants: "#7d7f86", bg: "#cddcec", style: "bun", age: true, lash: true, tall: 0.92, fat: 1.02, long: true, top: "baba", feet: "#f1efe8",
    face: { w: 0.98, h: 0.98, jaw: 0.22, cheek: 0.3, eye: { shape: "cuoi", s: 0.88, gap: 36, tilt: -0.16 }, brow: { w: 3.5, long: 15, arch: 6, tilt: -0.16, color: "#cfcbc2" }, nose: ["nut", 1], mouth: { kind: "cuoi", w: 16, lip: "#a85a50" }, marks: ["trannhan", "chanchim", "nepmui", "domoi"] },
  },
  chay: {
    skin: "#c99068", hair: "#1d1a1c", shirt: "#e8583a", pants: "#25272a", bg: "#f2c8b4", style: "undercut", shorts: true, tall: 1.08, fat: 1.02, top: "tee", sleeveless: true, headband: "#f3f1ea", feet: "#f0b93a",
    face: { w: 1, h: 1.04, jaw: 0.1, eye: { shape: "hanh", s: 0.95, gap: 37, tilt: 0.12 }, brow: { w: 8.5, long: 18, arch: 4, tilt: 0.16 }, nose: ["dai", 1.05], mouth: { kind: "rang", w: 20 }, marks: ["raucam"] },
  },
  mai: {
    skin: "#efc3a0", hair: "#5a3426", shirt: "#f3e3ee", pants: "#5f7f6a", bg: "#f6cfe0", style: "duoinon", lash: true, tall: 0.97, long: true, top: "aodai", cloth: { kind: "floral", a: "#e2607f", b: "#5f9f6a" }, hat: "taibeo", capColor: "#f0d9a8", feet: "#f3f1ea",
    face: { w: 0.94, h: 1.03, jaw: 0.2, cheek: 0.6, eye: { shape: "hanh", s: 1.1, gap: 37, tilt: 0.12, iris: "#6b4526", lid: true }, brow: { w: 4, long: 15, arch: 6, tilt: 0.02 }, nose: ["nho", 1], mouth: { kind: "cuoi", w: 19, lip: "#cf4f62", full: 1.1 }, marks: ["noturuoi:158:188"] },
  },
  tu: {
    skin: "#d6a078", hair: "#3a2a26", shirt: "#c06a9b", pants: "#4a3a4a", bg: "#f7e2a8", style: "bun", age: true, lash: true, tall: 0.94, fat: 1.2, belly: 0.04, top: "tee", cloth: { kind: "floral", a: "#ffe3ef", b: "#f0b93a" }, apron: "#f3f1ea", feet: "dep",
    face: { w: 1.1, h: 0.93, jaw: 0.02, cheek: 1.1, eye: { shape: "cuoi", s: 0.95, gap: 41, tilt: -0.06 }, brow: { w: 5, long: 16, arch: 9, tilt: 0 }, nose: ["nut", 1.2], mouth: { kind: "cuoi", w: 26, lip: "#c2504a", full: 1 }, marks: ["mahong", "chanchim"] },
  },
  hung: {
    skin: "#c08a60", hair: "#17151a", shirt: "#25272a", pants: "#4d5a6a", bg: "#f6d29a", style: "messy", tall: 1.05, fat: 0.94, top: "tee", cloth: { kind: "print", text: "GIÒN", ink: "#ffd23f" }, apron: "#b8242c", headband: "#d8453f", feet: "#f3f1ea",
    face: { w: 0.95, h: 1.06, jaw: 0.12, eye: { shape: "mi", s: 1, gap: 37, tilt: 0.14 }, brow: { w: 9, long: 19, arch: 5, tilt: 0.18 }, nose: ["khoam", 1.05], mouth: { kind: "lech", w: 24, tooth: true }, marks: ["raucam", "bangca"] },
  },
  la: { skin: "#3b4f49", hair: "#22332e", shirt: "#22332e", pants: "#22332e", bg: "#8fa39b", style: "short", blank: true },
};

// jersey: áo đấu. kit là mẫu áo (vẽ trong people.js), back là tên và số sau lưng, ink màu chữ, trim màu viền, stripes số sọc trên vai.

// Bộ đồ thứ mấy của người này. Hết bộ thì quay lại từ đầu
const outfit = (id, i = 0) => { const { outfits = [], ...look } = LOOKS[id], n = i % (outfits.length + 1); return n ? { ...look, ...outfits[n - 1] } : look; };

// Dáng mắt: nửa bề ngang, mí trên cao bao nhiêu, mí dưới thấp bao nhiêu, tròng to cỡ nào
const EYES = { tron: [17, 17, 13, 11.5], hanh: [19, 13, 9.5, 11], mi: [17, 9.5, 11, 10.5], cuoi: [17, 13, 4, 10], ti: [16, 8.5, 7.5, 9] };

// Vẽ mặt lên khung vuông 256 x 256. eyes: "open" hoặc "shut". mouth: "rest", "talk" hoặc "oh"
function drawFace(c, look, eyes = "open", mouth = "rest") {
  c.fillStyle = look.skin;
  c.fillRect(0, 0, 256, 256);
  if (look.blank) return;
  const { eye = {}, brow = {}, nose = ["nut", 1], mouth: lips = {}, marks = [] } = look.face ?? {};
  const spot = (x, y, r, color) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const oval = (color, x, y, rx, ry, turn = 0) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, turn, 0, 7);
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
  const FOLD = "rgba(110, 52, 28, 0.34)", INK = "#241510";
  const has = (m) => marks.includes(m);
  spot(128, 60, 120, "rgba(70, 25, 10, 0.16)"); // bóng tóc đổ xuống trán
  spot(128, 250, 80, "rgba(70, 25, 10, 0.2)");

  const { shape = "tron", s: big = 1, gap = 37, y: ey = 137, tilt = 0, iris = "#54341f" } = eye;
  const [ew, up, low, ball] = EYES[shape].map((v) => v * big);
  if (has("chaynang")) for (const s of [-1, 1]) spot(128 + s * 44, 168, 30, "rgba(150, 62, 30, 0.3)");
  if (has("rau3ngay")) { spot(128, 212, 52, "rgba(40, 34, 38, 0.3)"); spot(92, 200, 28, "rgba(40, 34, 38, 0.16)"); spot(164, 200, 28, "rgba(40, 34, 38, 0.16)"); }
  for (const s of [-1, 1]) {
    const x = 128 + s * gap;
    spot(x + s * 10, ey + 34, has("mahong") ? 30 : 25, `rgba(232, 86, 74, ${has("mahong") ? 0.46 : look.lash ? 0.3 : 0.2})`);
    if (has("quangtham")) spot(x, ey + 15, 21, "rgba(82, 50, 70, 0.34)");
    if (eye.shadow) spot(x, ey - 12, 25, eye.shadow);
    c.save();
    c.translate(x, ey);
    c.rotate(-s * tilt);
    // Viền mắt: mí trên cong nhiều, mí dưới cong ít
    const lids = () => { c.beginPath(); c.moveTo(-ew, 0); c.bezierCurveTo(-ew * 0.6, -up * 1.33, ew * 0.6, -up * 1.33, ew, 0); c.bezierCurveTo(ew * 0.6, low * 1.33, -ew * 0.6, low * 1.33, -ew, 0); };
    if (eyes === "open") {
      c.save();
      lids();
      c.clip();
      c.fillStyle = "#fdfbf7";
      c.fillRect(-30, -30, 60, 60);
      const cy = (low - up) * 0.2;
      oval(iris, -s, cy, ball, ball * 1.12);
      oval("#1b100b", -s, cy + 0.5, ball * 0.55, ball * 0.64);
      oval("#ffffff", -4, cy - ball * 0.45, ball * 0.32, ball * 0.36);
      oval("rgba(255, 255, 255, 0.7)", 4, cy + ball * 0.45, ball * 0.16, ball * 0.18);
      c.fillStyle = "rgba(40, 20, 14, 0.2)"; // mí trên đổ bóng xuống tròng trắng
      c.fillRect(-30, -up - 6, 60, 9);
      c.restore();
      c.strokeStyle = INK;
      c.lineCap = "round";
      c.lineWidth = look.lash ? 5.6 : 4.4;
      c.beginPath();
      c.moveTo(-ew, 0.5);
      c.bezierCurveTo(-ew * 0.6, -up * 1.33, ew * 0.6, -up * 1.33, ew, 0.5);
      c.stroke();
      if (look.lash) curve(INK, 4, s * ew * 0.92, -3, s * (ew + 3), -5, s * (ew + 6), -11);
      if (eye.liner) curve(INK, 4.5, s * ew * 0.9, 0, s * (ew + 3), -2, s * (ew + 8), -7);
      if (eye.lid || shape === "mi") curve(FOLD, 3, -ew * 0.85, -up * 0.72 - 3, 0, -up * 1.2 - 8, ew * 0.85, -up * 0.72 - 3);
      if (shape === "cuoi" || shape === "ti") curve("rgba(110, 52, 28, 0.28)", 2.6, -ew * 0.7, low + 5, 0, low + 9, ew * 0.7, low + 5);
    } else {
      const bend = shape === "cuoi" ? -9 : 9;
      curve(INK, 5, -ew * 0.9, 2, 0, 2 + bend, ew * 0.9, 2);
      if (look.lash) curve(INK, 4, s * ew * 0.88, 2, s * (ew + 3), 3, s * (ew + 6), 7);
    }
    c.restore();
    // Lông mày
    const { w = 7, long = 17, arch = 7, tilt: slope = 0, y: by = -30, color = look.hair } = brow, tx = x + s * 1, ty = ey + by, out = Math.sin(slope) * long;
    curve(color, look.lash ? Math.min(w, 7) : w, tx - s * long, ty + out + 2, tx, ty - arch, tx + s * long, ty - out + 1);
    if (brow.bushy) for (let i = -3; i <= 3; i++) curve(color, 3, tx + i * 5, ty - 1, tx + i * 5 + s * 2, ty - 7, tx + i * 5 + s * 6, ty - 9 + Math.abs(i));
    if (has("chanchim")) for (const d of [-0.5, 0.1, 0.65]) curve(FOLD, 2.6, x + s * (ew + 5), ey + 4 + d * 6, x + s * (ew + 11), ey + 4 + d * 13, x + s * (ew + 16), ey + 3 + d * 20);
    if (has("nepmui")) curve(FOLD, 3.4, 128 + s * 19, 170, 128 + s * 33, 181, 128 + s * 32, 201);
  }
  if (has("trannhan")) for (const [y, w] of [[84, 34], [93, 40], [102, 30]]) curve(FOLD, 2.8, 128 - w, y + 2, 128, y - 5, 128 + w, y + 2);
  if (has("nghiem")) for (const s of [-1, 1]) curve(FOLD, 2.6, 128 + s * 5, 104, 128 + s * 4, 111, 128 + s * 6, 117);
  if (has("tannhang")) for (const [a, b] of [[-30, 166], [-22, 171], [-37, 173], [-27, 178], [30, 166], [22, 171], [37, 173], [27, 178], [-6, 162], [5, 164]]) oval("rgba(150, 80, 45, 0.5)", 128 + a, b, 2, 1.8);
  if (has("mun")) for (const [a, b] of [[-46, 176], [40, 190], [-12, 96]]) oval("rgba(206, 74, 62, 0.62)", 128 + a, b, 2.8, 2.6), oval("rgba(255, 226, 206, 0.7)", 127.4 + a, b - 0.8, 1, 1);
  if (has("domoi")) for (const [a, b, r] of [[-58, 120, 4], [-50, 108, 2.6], [54, 172, 3.4], [48, 100, 3]]) oval("rgba(120, 72, 40, 0.34)", 128 + a, b, r, r * 0.8);
  for (const m of marks) if (m.startsWith("noturuoi")) { const [, a, b] = m.split(":"); oval("#4a2a1c", +a, +b, 2.6, 2.6); }
  // Bóng dưới mũi, theo cỡ mũi
  const nw = { nut: 7, bet: 11, dai: 6.5, khoam: 8, nho: 5 }[nose[0]] * nose[1];
  curve("rgba(140, 66, 40, 0.5)", 3.6, 128 - nw, 171, 128, 177, 128 + nw, 171);
  if (nose[0] === "bet" || nose[0] === "khoam") for (const s of [-1, 1]) oval("rgba(80, 34, 24, 0.5)", 128 + s * nw * 0.48, 172.5, 2.6, 1.6);

  const { kind = "cuoi", w: mw = 17, y: my = 196, lip = look.lash ? "#c0544c" : "#9c4a3c", full = 0, curve: dip = 10 } = lips;
  if (mouth === "talk") {
    oval("#6d2522", 128, my + 2, mw * 0.76, 10);
    oval("#e07a6d", 128, my + 7.5, mw * 0.46, 4.2);
    c.fillStyle = "#ffffff";
    c.beginPath(), c.roundRect(128 - mw * 0.52, my - 6.8, mw * 1.04, 4.6, 2), c.fill();
    if (full) curve(lip, 3 + full, 128 - mw * 0.7, my - 2, 128, my - 12, 128 + mw * 0.7, my - 2), curve(lip, 3 + full, 128 - mw * 0.7, my + 5, 128, my + 17, 128 + mw * 0.7, my + 5);
  } else if (mouth === "oh") {
    oval("#6d2522", 128, my + 3, 8, 10);
    oval("#e07a6d", 128, my + 8, 5, 4);
  } else if (kind === "rang") {
    // Cười thấy răng
    const grin = () => { c.beginPath(); c.moveTo(128 - mw, my - 5); c.quadraticCurveTo(128, my + 1, 128 + mw, my - 5); c.quadraticCurveTo(128 + mw * 0.55, my + 15, 128, my + 15); c.quadraticCurveTo(128 - mw * 0.55, my + 15, 128 - mw, my - 5); };
    c.save();
    grin(), c.clip();
    c.fillStyle = "#6d2522", c.fillRect(90, my - 20, 80, 50);
    oval("#e07a6d", 128, my + 15, mw * 0.5, 6);
    c.fillStyle = "#fffdf6", c.fillRect(90, my - 8, 80, 12.5);
    c.fillStyle = "rgba(120, 90, 80, 0.4)";
    for (let i = -3; i <= 3; i++) c.fillRect(127.6 + i * 6.2, my - 8, 0.9, 12);
    if (lips.gapTooth) c.fillStyle = "#6d2522", c.fillRect(129, my - 8, 5.4, 13);
    if (lips.braces) (c.fillStyle = "#8fa3b0"), c.fillRect(100, my - 0.6, 56, 1.4), [...Array(7)].forEach((_, i) => c.fillRect(107.6 + i * 6.2, my - 1.8, 3.2, 3.6));
    c.restore();
    grin();
    c.strokeStyle = lip, c.lineWidth = 3, c.lineJoin = "round", c.stroke();
    if (lips.tooth) { c.fillStyle = "#fffdf6"; c.beginPath(); c.moveTo(138, my - 2); c.lineTo(143, my - 3); c.lineTo(141, my + 7); c.fill(); }
  } else if (kind === "mim") {
    if (full) oval(lip, 128, my + 2.5, mw * 0.72, 3 + full * 1.6), c.globalAlpha = 0.45, oval("#ffffff", 124, my + 4.5, mw * 0.24, 1.3), (c.globalAlpha = 1);
    curve(full ? "#6f2226" : lip, 4, 128 - mw, my - 3, 128, my - 3 + dip, 128 + mw, my - 3);
    for (const s of [-1, 1]) curve(FOLD, 2.6, 128 + s * (mw + 2), my - 7, 128 + s * (mw + 5), my - 3, 128 + s * (mw + 2), my + 1);
  } else if (kind === "lech") {
    curve(lip, 5, 128 - mw, my + 2, 128 + 2, my + 8, 128 + mw, my - 6);
    curve(FOLD, 2.8, 128 + mw + 2, my - 11, 128 + mw + 6, my - 6, 128 + mw + 3, my - 1);
  } else if (kind === "thang") curve(lip, 4.6, 128 - mw, my + 1, 128, my + 3.5, 128 + mw, my);
  else if (kind === "chum") {
    for (const s of [-1, 1]) oval(lip, 128 + s * mw * 0.42, my - 1, mw * 0.62, 3.6 + full);
    oval(lip, 128, my + 4, mw * 0.72, 4 + full);
    curve("#7b2a2c", 2.4, 128 - mw, my + 1, 128, my + 4, 128 + mw, my + 1);
  } else {
    if (full) curve(lip, 5 + full * 2.4, 128 - mw * 0.7, my + 1, 128, my + dip, 128 + mw * 0.7, my + 1);
    curve(full ? "#7b2a2c" : lip, look.lash && !full ? 6 : 4.6, 128 - mw, my - 2, 128, my + dip, 128 + mw, my - 2);
  }

  if (has("riame")) for (const s of [-1, 1]) curve("#dcd9d2", 8, 128 + s * 2, 184, 128 + s * 14, 183, 128 + s * 25, 191);
  if (has("riamep")) for (const s of [-1, 1]) curve(look.hair, 6, 128 + s * 2, 185, 128 + s * 13, 182, 128 + s * 20, 189);
  if (has("raucam")) spot(128, 224, 20, "rgba(30, 24, 26, 0.55)");
  if (has("rauDe")) { for (let i = -4; i <= 4; i++) curve("#a49e94", 3, 128 + i * 3, 214, 128 + i * 2.6, 226, 128 + i * 1.6, 240 - Math.abs(i) * 3); for (const s of [-1, 1]) curve("#a49e94", 3.4, 128 + s * 3, 185, 128 + s * 14, 186, 128 + s * 20, 196); }
  if (has("bangca")) { c.save(); c.translate(84, 176); c.rotate(-0.4); c.fillStyle = "#e9c9a0"; c.beginPath(), c.roundRect(-13, -5, 26, 10, 5), c.fill(); c.fillStyle = "#d9ae7c"; c.fillRect(-4.5, -5, 9, 10); c.restore(); }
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
