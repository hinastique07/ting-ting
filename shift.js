// Một ca đứng quầy ở quán chị Vy: ba khách, pha đúng món, và chỉ đưa ly khi loa đã kêu ting ting.

const DRINKS = [
  { name: "Đen đá", price: 20000, need: ["phin", "duong", "da"] },
  { name: "Sữa đá", price: 25000, need: ["sua", "phin", "da"] },
  { name: "Bạc xỉu", price: 28000, need: ["sua", "tuoi", "phin", "da"] },
  { name: "Đen nóng", price: 20000, need: ["phin", "duong"] },
];
const STUFF = {
  sua: { name: "sữa đặc", color: "#f0dfae", z: 12.75 },
  tuoi: { name: "sữa tươi", color: "#fbfaf5", z: 12.3 },
  phin: { name: "cà phê phin", color: "#3a1f12", z: 11.85 },
  duong: { name: "đường", color: "#ded2b6", z: 10.75 },
  da: { name: "đá", color: "#cfe8ee", z: 10.25 },
};

const Shift = (() => {
  if (!World.ok) return { on: false };
  const lines = CONTENT.xom.shift;
  const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
  let s = null; // { left, lost, drink, cup, guest, paid, real, waiting }
  let timer;

  // ---------- Đồ trên quầy ----------

  const top = 1.05;
  const mesh = (geometry, color, x, y, z, extra) => {
    const m = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color, ...extra }));
    m.position.set(x, y, z);
    World.scene.add(m);
    return m;
  };
  const can = (r1, r2, h) => new THREE.CylinderGeometry(r1, r2, h, 10);
  mesh(can(0.055, 0.055, 0.12), "#2c62b3", 5.75, top + 0.06, STUFF.sua.z);
  mesh(can(0.057, 0.057, 0.04), "#f1efe8", 5.75, top + 0.07, STUFF.sua.z);
  mesh(new THREE.BoxGeometry(0.1, 0.22, 0.1), "#f1efe8", 5.75, top + 0.11, STUFF.tuoi.z);
  mesh(new THREE.BoxGeometry(0.102, 0.07, 0.102), "#4c8a44", 5.75, top + 0.09, STUFF.tuoi.z);
  mesh(can(0.05, 0.035, 0.09), "#dfeef0", 5.75, top + 0.045, STUFF.phin.z);
  mesh(can(0.08, 0.08, 0.012), "#aab2b5", 5.75, top + 0.097, STUFF.phin.z);
  mesh(can(0.055, 0.05, 0.08), "#c6cdd0", 5.75, top + 0.14, STUFF.phin.z);
  mesh(can(0.06, 0.06, 0.14), "#cfe0e2", 5.75, top + 0.07, STUFF.duong.z);
  mesh(can(0.063, 0.063, 0.03), "#b8323a", 5.75, top + 0.15, STUFF.duong.z);
  mesh(new THREE.BoxGeometry(0.26, 0.16, 0.26), "#2c62b3", 5.72, top + 0.08, STUFF.da.z);
  for (let i = 0; i < 9; i++) {
    const cube = mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), "#e3f4f8", 5.64 + (i % 3) * 0.08, top + 0.17, STUFF.da.z - 0.08 + Math.floor(i / 3) * 0.08);
    cube.rotation.set(i, i * 2, 0);
  }
  // Loa báo tiền về
  mesh(new THREE.BoxGeometry(0.13, 0.17, 0.15), "#25272a", 5.5, top + 0.085, 13.25);
  const lamp = mesh(new THREE.BoxGeometry(0.02, 0.04, 0.1), "#24402c", 5.575, top + 0.12, 13.25, { emissive: "#3dff7c", emissiveIntensity: 0 });
  // Ly đang pha
  const cup = new THREE.Group();
  cup.position.set(5.82, top, 11.35);
  World.scene.add(cup);
  const glass = new THREE.Mesh(can(0.07, 0.055, 0.2), new THREE.MeshLambertMaterial({ color: "#dff1f4", transparent: true, opacity: 0.35 }));
  glass.position.y = 0.1;

  function drawCup() {
    cup.clear();
    cup.visible = !!s;
    if (!s) return;
    cup.add(glass);
    s.cup.forEach((id, i) => {
      const layer = new THREE.Mesh(id === "da" ? new THREE.BoxGeometry(0.075, 0.05, 0.075) : can(0.056, 0.053, 0.044), new THREE.MeshLambertMaterial({ color: STUFF[id].color }));
      layer.position.y = 0.026 + i * 0.045;
      layer.rotation.y = i;
      cup.add(layer);
    });
  }

  // ---------- Diễn biến ----------

  function nextGuest() {
    if (s.left === 0) return finish();
    s.left -= 1;
    const guest = s.left % 2 ? "khach" : "khach2";
    World.cast.khach.g.visible = guest === "khach";
    World.cast.khach2.g.visible = guest === "khach2";
    Object.assign(s, { guest, drink: pickOne(DRINKS), cup: [], paid: false, real: Math.random() < 0.55, waiting: false });
    drawCup();
    endTalk();
  }

  function finish() {
    const { lost } = s;
    s = null;
    drawCup();
    World.cast.khach.g.visible = World.cast.khach2.g.visible = false;
    work(run.game, lost);
    tingTing();
    World.goTo("quan");
    talk("vy", `${lines.done} Lương ca này: ${vnd(RULES.shiftPay - lost)}.`, [["endTalk", "Dạ, em về"]]);
  }

  function money() {
    s.paid = true;
    lamp.material.emissiveIntensity = 1.6;
    setTimeout(() => (lamp.material.emissiveIntensity = 0), 2500);
    tingTing();
  }

  const askToGive = (text) => talk(s.guest, text, [["giveCup", "Đưa ly"], ...(s.paid || s.waiting ? [] : [["waitTing", "Đợi nghe ting ting"]])]);

  return {
    get on() { return !!s; },
    get order() {
      return s && `${s.drink.name}: ${s.drink.need.map((id) => STUFF[id].name).join(", ")}`;
    },
    start() {
      s = { left: 3, lost: 0, cup: [] };
      World.goTo("quay");
      nextGuest();
    },
    // Về trang đầu giữa chừng thì bỏ ca này, chưa mất buổi nào
    quit() {
      clearTimeout(timer);
      if (!s) return;
      s = null;
      drawCup();
      World.cast.khach.g.visible = World.cast.khach2.g.visible = false;
    },
    pour(id) {
      if (s.cup.includes(id)) return toast(`Ly đã có ${STUFF[id].name} rồi.`);
      s.cup.push(id);
      World.step(id === "da" ? 900 : 420, 0.18);
      drawCup();
    },
    spill() {
      s.cup = [];
      drawCup();
    },
    serve() {
      const right = s.cup.length === s.drink.need.length && s.drink.need.every((id) => s.cup.includes(id));
      if (!right) {
        this.spill();
        return toast(lines.wrong);
      }
      askToGive(pickOne(lines.claim));
      // Người trả thật thì một lúc sau loa mới kêu
      if (s.real) timer = setTimeout(() => {
        money();
        askToGive(lines.paid);
      }, 1500 + Math.random() * 1800);
    },
    give() {
      clearTimeout(timer);
      if (s.paid || s.real) return talk(s.guest, pickOne(lines.thanks), [["nextGuest", "Mời khách tiếp theo"]]);
      s.lost += s.drink.price;
      talk("vy", lines.stolen, [["nextGuest", "Dạ, em nhớ rồi"]]);
    },
    wait() {
      s.waiting = true;
      if (s.real) return talk(s.guest, "Ờ, bạn đợi chút. Mạng chậm ghê.", []);
      talk(s.guest, pickOne(lines.fakeCaught), [["nextGuest", "Dạ, cảm ơn bạn"]]);
    },
    next: nextGuest,
    // Các món bấm được khi đang đứng quầy
    things() {
      const on = () => !!s;
      for (const [id, x] of Object.entries(STUFF)) World.thing("Lấy " + x.name, [5.72, top - 0.02, x.z], [0.34, 0.34, 0.4], "pour", id, on);
      World.thing("Đổ đi, làm lại", [5.82, top - 0.02, 11.35], [0.22, 0.26, 0.4], "spill", "", () => !!s?.cup.length);
      World.thing("Đưa ly cho khách", [4.55, 0.6, 11.4], [0.6, 1.2, 0.9], "serve", "", () => !!s?.cup.length);
    },
  };
})();
