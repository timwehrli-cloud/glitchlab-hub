/* =====================================================================
   Glitchlab 2.0 · Klassenstadt (3D)
   Jedes Kind hat ein Haus, das mit seinen Sternen wächst. Mit den Sternen
   der ganzen Klasse wächst die Stadt: Lampen, Brunnen, Park, Rathaus,
   Riesenrad, Rakete. Häuser antippen = Zimmer des Kindes besuchen.
   ===================================================================== */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

/* Stufen der Häuser (nach Sternen des Kindes) */
export const HOUSE_LEVELS = [
  { s: 0, n: "Hütte" }, { s: 20, n: "Haus" }, { s: 80, n: "Haus mit Dachstock" }, { s: 200, n: "Haus mit Turm" }, { s: 400, n: "Villa" }, { s: 700, n: "Schloss" }
];
/* Klassenziele: Sterne pro Kind (× Anzahl Kinder) */
export const GOALS = [
  { per: 15, id: "lamps", n: "Strassenlampen", ic: "🏮" }, { per: 40, id: "fountain", n: "Brunnen", ic: "⛲" }, { per: 80, id: "park", n: "Park mit Bäumen", ic: "🌳" },
  { per: 150, id: "hall", n: "Rathaus", ic: "🏛️" }, { per: 250, id: "wheel", n: "Riesenrad", ic: "🎡" }, { per: 400, id: "rocket", n: "Rakete", ic: "🚀" }
];
export const houseLevel = stars => { let l = 0; HOUSE_LEVELS.forEach((x, i) => { if (stars >= x.s) l = i; }); return l; };

export function mountTown(host, api) {
  const kids = api.kids || [], n = Math.max(1, kids.length), total = kids.reduce((a, k) => a + (k.stars || 0), 0);
  const reached = GOALS.filter(g => total >= g.per * n).map(g => g.id);
  const calm = !!api.calm;
  const W = () => host.clientWidth, Hh = () => host.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(W(), Hh());
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement); renderer.domElement.className = "r3-canvas"; renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute("aria-label", "Die Klassenstadt in 3D. Tippe auf ein Haus, um das Kind zu besuchen.");

  const scene = new THREE.Scene(); scene.background = new THREE.Color("#0B0330"); scene.fog = new THREE.Fog("#0B0330", 30, 70);
  const R = Math.max(10, n * 4.6 / (2 * Math.PI) + 2);   // Radius des Rings mit den Häusern
  const camera = new THREE.PerspectiveCamera(42, W() / Hh(), .1, 200);
  camera.position.set(R * 1.1, R * .95, R * 1.4);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1, 0); controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = .08;
  controls.minDistance = 8; controls.maxDistance = R * 2.6; controls.minPolarAngle = .35; controls.maxPolarAngle = 1.3; controls.rotateSpeed = .6; controls.zoomSpeed = .7;
  controls.update();

  /* ---------- Licht und Himmel ---------- */
  scene.add(new THREE.HemisphereLight("#8FA3FF", "#1A3A2A", .7));
  const moon = new THREE.DirectionalLight("#CFE0FF", 1.1); moon.position.set(-14, 22, 10); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -R - 8, right: R + 8, top: R + 8, bottom: -R - 8, near: 1, far: 70 }); moon.shadow.bias = -.001; scene.add(moon);
  const starsGeo = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 500; i++) { const a = Math.random() * Math.PI * 2, b = Math.random() * 1.2 + .15, r = 90; sp.push(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r); }
  starsGeo.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(starsGeo, new THREE.PointsMaterial({ color: "#FFFFFF", size: .6, sizeAttenuation: true, fog: false })));
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 12), new THREE.MeshBasicMaterial({ color: "#FFF6C8", fog: false })); moonMesh.position.set(-50, 55, 30); scene.add(moonMesh);

  /* ---------- Helfer ---------- */
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, metalness: .03, flatShading: true }, o));
  const box = (w, h, d, m) => { const x = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); x.castShadow = true; x.receiveShadow = true; return x; };
  const cyl = (rt, rb, h, m, seg = 12) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); x.castShadow = true; x.receiveShadow = true; return x; };
  const cone = (r, h, m, seg = 4) => { const x = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m); x.castShadow = true; return x; };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  function canvasTex(w, h, draw, nearest) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (nearest) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; } return t; }
  function svgToCanvas(svg, w, h, css) {
    return new Promise(res => {
      let s = String(svg).replace(/^\s+/, "").replace(/<svg([^>]*)>/, (m, a) => { a = a.replace(/\s(width|height)="[^"]*"/g, ""); if (!/xmlns=/.test(a)) a += ' xmlns="http://www.w3.org/2000/svg"'; return `<svg${a} width="${w}" height="${h}">${css ? `<style>${css}</style>` : ""}`; });
      const c = document.createElement("canvas"); c.width = w; c.height = h; const img = new Image();
      img.onload = () => { const g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, w, h); res(c); }; img.onerror = () => res(c);
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
    });
  }
  const labelTex = (text, color) => canvasTex(256, 64, (g, w, h) => { g.font = "800 34px 'Bricolage Grotesque', system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 7; g.strokeStyle = "#12052A"; g.lineJoin = "round"; g.strokeText(text, w / 2, h / 2); g.fillStyle = color || "#fff"; g.fillText(text, w / 2, h / 2); });

  /* ---------- Boden, Ring-Strasse, Platz ---------- */
  const grassTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#1F5A3C"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < .5 ? "#245F42" : "#1A4F34"; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } });
  grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; grassTex.repeat.set(16, 16);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(R * 2.2, 48), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = "ground"; scene.add(ground);
  const road = new THREE.Mesh(new THREE.RingGeometry(R - 1.6, R - .2, 64), new THREE.MeshStandardMaterial({ color: "#3B3350", roughness: 1 })); road.rotation.x = -Math.PI / 2; road.position.y = .01; road.receiveShadow = true; scene.add(road);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(4.2, 32), new THREE.MeshStandardMaterial({ color: "#4A4066", roughness: 1 })); plaza.rotation.x = -Math.PI / 2; plaza.position.y = .012; plaza.receiveShadow = true; scene.add(plaza);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, R - 5), new THREE.MeshStandardMaterial({ color: "#3B3350", roughness: 1 })); p.rotation.x = -Math.PI / 2; p.rotation.z = i * Math.PI / 2; const a = i * Math.PI / 2, m = (R - 1) / 2 + 2; p.position.set(Math.cos(a) * m, .011, Math.sin(a) * m); p.rotation.z = -a + Math.PI / 2; scene.add(p); }

  /* ---------- Häuser ---------- */
  const houses = [], glitches = [], hits = [];
  const winMat = new THREE.MeshStandardMaterial({ color: "#FFE29A", emissive: "#FFC21A", emissiveIntensity: 1.1 });
  function house(kid, i) {
    const a = (i / n) * Math.PI * 2 + Math.PI / 2, x = Math.cos(a) * R, z = Math.sin(a) * R, lvl = houseLevel(kid.stars || 0);
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = -a - Math.PI / 2;   // Tür zeigt zur Mitte
    const col = new THREE.Color(kid.color || "#8B5CFF"), wall = mat(col.clone().lerp(new THREE.Color("#FFFFFF"), .25)), roofM = mat(col.clone().lerp(new THREE.Color("#12052A"), .35)), dark = mat("#2A1560");
    const bw = 2.2 + lvl * .25, bd = 2.2 + lvl * .2, fl = 1 + (lvl >= 2 ? 1 : 0) + (lvl >= 4 ? 1 : 0), fh = 1.5;
    const body = box(bw, fh * fl, bd, wall); body.position.y = fh * fl / 2; g.add(body);
    g.add(at(box(bw + .3, .15, bd + .3, dark), 0, .07, 0));
    if (lvl === 0) { const r = cone(bw * .85, 1.1, mat("#5C3A1E"), 4); r.rotation.y = Math.PI / 4; at(r, 0, fh + .55, 0); g.add(r); }
    else { const r = cone(Math.hypot(bw, bd) / 2 + .15, 1.2 + lvl * .1, roofM, 4); r.rotation.y = Math.PI / 4; at(r, 0, fh * fl + .6 + lvl * .05, 0); g.add(r); }
    const door = box(.6, 1, .08, mat("#5C3A1E")); at(door, 0, .5, bd / 2 + .03); g.add(door);
    g.add(at(box(.1, .1, .1, mat("#FFC21A")), .2, .5, bd / 2 + .08));
    for (let f = 0; f < fl; f++) [-bw / 3, bw / 3].forEach(wx => { if (f === 0 && Math.abs(wx) < .5) return; const wnd = box(.45, .5, .06, winMat); at(wnd, wx, f * fh + .95, bd / 2 + .03); g.add(wnd); });
    [[1, 0], [-1, 0]].forEach(([sx]) => { for (let f = 0; f < fl; f++) { const wnd = box(.06, .5, .5, winMat); at(wnd, sx * (bw / 2 + .03), f * fh + .95, 0); g.add(wnd); } });
    if (lvl >= 1) g.add(at(box(.3, .7, .3, dark), bw / 3, fh * fl + .9, -bd / 4));    // Kamin
    if (lvl >= 3) { const t = cyl(.45, .5, fh * fl + 1.6, wall, 8); at(t, -bw / 2 - .2, (fh * fl + 1.6) / 2, bd / 2 - .3); g.add(t); const tr = cone(.65, 1, roofM, 8); at(tr, -bw / 2 - .2, fh * fl + 2.1, bd / 2 - .3); g.add(tr); const flag = box(.5, .3, .02, mat("#FF2BD6")); at(flag, -bw / 2 + .05, fh * fl + 2.9, bd / 2 - .3); g.add(flag); g.add(at(cyl(.02, .02, .9, mat("#eee"), 6), -bw / 2 - .2, fh * fl + 2.9, bd / 2 - .3)); }
    if (lvl >= 4) { g.add(at(box(bw + .6, .1, .8, wall), 0, fh - .05, bd / 2 + .4)); [-1, 1].forEach(s => g.add(at(cyl(.1, .1, fh - .1, mat("#fff"), 6), s * (bw / 2 + .1), fh / 2, bd / 2 + .7))); }
    if (lvl >= 5) { const gold = mat("#FFC21A", { metalness: .6, roughness: .3 }); const rr = cone(Math.hypot(bw, bd) / 2 + .15, 1.5, gold, 4); rr.rotation.y = Math.PI / 4; at(rr, 0, fh * fl + .75, 0); g.add(rr); [[1, 1], [1, -1], [-1, -1]].forEach(([sx, sz]) => { const t = cyl(.4, .45, fh * fl + 1.2, wall, 8); at(t, sx * bw / 2, (fh * fl + 1.2) / 2, sz * bd / 2); g.add(t); const tc = cone(.55, .9, gold, 8); at(tc, sx * bw / 2, fh * fl + 1.6, sz * bd / 2); g.add(tc); }); }
    /* Herzen über der Tür */
    const hearts = (kid.hearts || []).length;
    if (hearts) { const hs = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 64, (c, w, h) => { c.font = "800 40px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 6; c.strokeStyle = "#12052A"; c.strokeText("❤ " + hearts, w / 2, h / 2); c.fillStyle = "#FF5A6E"; c.fillText("❤ " + hearts, w / 2, h / 2); }), transparent: true })); hs.scale.set(1.3, .65, 1); hs.position.set(bw / 2 - .3, fh * fl + 1.6 + lvl * .15, bd / 2 + .4); g.add(hs); }
    /* Name */
    const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(kid.first_name, "#fff"), transparent: true })); lab.scale.set(3.2, .8, 1); lab.position.set(0, fh * fl + 2.4 + lvl * .2, 0); g.add(lab);
    /* Trefferbox */
    const hb = new THREE.Mesh(new THREE.BoxGeometry(bw + 1.2, fh * fl + 3, bd + 1.5), new THREE.MeshBasicMaterial({ visible: false })); hb.position.y = (fh * fl + 3) / 2; hb.userData.kid = kid; hb.userData.house = g; g.add(hb); hits.push(hb);
    g.userData = { kid, lvl, front: [Math.cos(a) * (R - 2.6), Math.sin(a) * (R - 2.6)], door: [Math.cos(a) * (R - bd / 2 - .6), Math.sin(a) * (R - bd / 2 - .6)] };
    scene.add(g); houses.push(g);
    /* gLiTCh des Kindes vor dem Haus */
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, alphaTest: .05, opacity: 0 })); sprite.center.set(.5, .06); sprite.scale.set(1.5, 1.5, 1);
    const off = kid.id === api.meId ? 0 : 1.1;
    sprite.position.set(Math.cos(a) * (R - 2.2) + Math.cos(a + Math.PI / 2) * off, 0, Math.sin(a) * (R - 2.2) + Math.sin(a + Math.PI / 2) * off);
    sprite.userData.kid = kid; sprite.userData.phase = Math.random() * 6; scene.add(sprite); glitches.push(sprite);
    svgToCanvas(api.svgOf(kid), 192, 192, ".gc{transform:translate(-.6px,0);opacity:.8}.gm{transform:translate(.6px,0);opacity:.8}.gp,.gsl{display:none}").then(c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; sprite.material.map = t; sprite.material.opacity = 1; sprite.material.needsUpdate = true; });
    hits.push(sprite);
  }
  kids.forEach(house);

  /* ---------- Klassenziele (Stadtschmuck) ---------- */
  const lampLights = [];
  if (reached.includes("lamps")) for (let i = 0; i < Math.min(12, n); i++) { const a = (i / Math.min(12, n)) * Math.PI * 2 + .2, r = R - 2.8; const g = new THREE.Group(); g.add(at(cyl(.05, .07, 2.6, mat("#2A1560"), 6), 0, 1.3, 0)); g.add(at(box(.3, .3, .3, mat("#FFC21A", { emissive: "#FFB000", emissiveIntensity: 1.2 })), 0, 2.7, 0)); const l = new THREE.PointLight("#FFC867", 2.5, 7, 1.8); l.position.y = 2.6; g.add(l); lampLights.push(l); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); scene.add(g); }
  let water = null;
  if (reached.includes("fountain")) { const g = new THREE.Group(); g.add(at(cyl(2, 2.1, .4, mat("#8E86B0"), 20), 0, .2, 0)); water = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, .2, 20), new THREE.MeshStandardMaterial({ color: "#3FC6FF", emissive: "#1A8FD0", emissiveIntensity: .5, roughness: .2 })); water.position.y = .42; g.add(water); g.add(at(cyl(.25, .35, 1.4, mat("#8E86B0"), 10), 0, 1.1, 0)); g.add(at(cyl(.8, .9, .15, mat("#8E86B0"), 14), 0, 1.8, 0)); const l = new THREE.PointLight("#3FC6FF", 3, 8, 1.8); l.position.y = 1.5; g.add(l); scene.add(g); }
  const treeTops = [];
  if (reached.includes("park")) for (let i = 0; i < Math.max(6, Math.round(n * .6)); i++) { const a = Math.random() * Math.PI * 2, r = 5.5 + Math.random() * (R - 9); if (Math.abs(((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2) - Math.PI / 4) > Math.PI / 4 - .1) continue; const g = new THREE.Group(); g.add(at(cyl(.12, .16, 1, mat("#5C3A1E"), 6), 0, .5, 0)); const top = new THREE.Group(); [1.1, .85, .6].forEach((s, k) => top.add(at(cone(s, 1.1, mat(k % 2 ? "#2FBF5E" : "#239A4A"), 6), 0, 1.1 + k * .7, 0))); g.add(top); treeTops.push(top); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); scene.add(g); }
  if (reached.includes("hall")) { const g = new THREE.Group(), w = mat("#E9E2FF"), d = mat("#5B36C2"); g.add(at(box(5, 2.6, 3.2, w), 0, 1.3, 0)); const r = cone(Math.hypot(5, 3.2) / 2 + .2, 1.6, d, 4); r.rotation.y = Math.PI / 4; at(r, 0, 3.4, 0); g.add(r); g.add(at(box(1.4, 2.2, 1.4, w), 0, 5.2, 0)); g.add(at(cone(1.1, 1.3, d, 4), 0, 6.9, 0).rotateY(Math.PI / 4)); [-1.6, 0, 1.6].forEach(x => g.add(at(cyl(.15, .15, 2.4, w, 8), x, 1.2, 1.75))); g.add(at(box(.9, 1.4, .1, mat("#5C3A1E")), 0, .7, 1.62)); const clock = new THREE.Mesh(new THREE.CircleGeometry(.4, 16), mat("#FFC21A", { emissive: "#FFB000", emissiveIntensity: .6 })); at(clock, 0, 5.4, .72); g.add(clock); g.position.set(0, 0, -R * .55); g.rotation.y = 0; scene.add(g); }
  let wheel = null;
  if (reached.includes("wheel")) { const g = new THREE.Group(), m = mat("#FF2BD6"), m2 = mat("#00E5FF"); wheel = new THREE.Group(); wheel.add(new THREE.Mesh(new THREE.TorusGeometry(3.2, .12, 8, 32), m)); for (let i = 0; i < 8; i++) { const sp = cyl(.05, .05, 6.4, m2, 6); sp.rotation.z = i * Math.PI / 8; wheel.add(sp); const a = i * Math.PI / 4, gon = box(.6, .6, .5, mat(["#FFC21A", "#3CFF7A", "#FF7A00", "#B79CFF"][i % 4])); gon.position.set(Math.cos(a) * 3.2, Math.sin(a) * 3.2 - .3, 0); gon.userData.a = a; wheel.add(gon); } wheel.position.y = 3.7; g.add(wheel); [-1, 1].forEach(s => { const leg = cyl(.1, .14, 4.2, mat("#8E86B0"), 6); leg.position.set(s * 1.2, 2, 0); leg.rotation.z = s * .3; g.add(leg); }); g.position.set(R * .55, 0, 0); g.rotation.y = Math.PI / 2; scene.add(g); }
  let rocket = null;
  if (reached.includes("rocket")) { const g = new THREE.Group(), w = mat("#F1EAFF"), r = mat("#FF2BD6"); g.add(at(cyl(.6, .7, 4, w, 14), 0, 2.6, 0)); g.add(at(cone(.62, 1.6, r, 14), 0, 5.4, 0)); [0, 1, 2].forEach(i => { const fin = box(.1, 1.4, 1, r); const a = i * Math.PI * 2 / 3; fin.position.set(Math.cos(a) * .8, .9, Math.sin(a) * .8); fin.rotation.y = -a; g.add(fin); }); const win = new THREE.Mesh(new THREE.CircleGeometry(.3, 12), mat("#00E5FF", { emissive: "#00E5FF", emissiveIntensity: .8 })); at(win, 0, 3.2, .62); g.add(win); const fire = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.4, 10), new THREE.MeshBasicMaterial({ color: "#FFC21A", transparent: true, opacity: .9 })); fire.rotation.x = Math.PI; fire.position.y = -.1; g.add(fire); g.userData.fire = fire; rocket = g; g.position.set(-R * .55, 0, 0); scene.add(g); }

  /* ---------- Eigener gLiTCh läuft ---------- */
  const me = glitches.find(s => s.userData.kid.id === api.meId), state = { target: null, then: null, jump: 0 };
  const bubble = document.createElement("p"); bubble.className = "r3-say"; bubble.setAttribute("role", "status"); bubble.hidden = true; host.appendChild(bubble); let bubbleT = null;
  function say(text, key) { bubble.textContent = text; bubble.hidden = false; bubble.classList.remove("pop"); void bubble.offsetWidth; bubble.classList.add("pop"); api.speak && api.speak(text, key); clearTimeout(bubbleT); bubbleT = setTimeout(function hide() { if (api.isSpeaking && api.isSpeaking()) { bubbleT = setTimeout(hide, 600); return; } bubble.hidden = true; }, 2600 + text.length * 45); }
  function walkTo(x, z, then) { if (!me) { then && then(); return; } state.target = new THREE.Vector2(x, z); state.then = then || null; }

  /* ---------- Antippen ---------- */
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(); let down = null;
  const el = renderer.domElement;
  el.addEventListener("pointerdown", e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  el.addEventListener("pointerup", e => {
    if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), quick = performance.now() - down.t < 450; down = null;
    if (moved > 10 || !quick) return;
    const r = el.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera);
    const h = ray.intersectObjects(hits, false)[0];
    if (h) { const kid = h.object.userData.kid, hs = houses.find(x => x.userData.kid.id === kid.id); const [fx, fz] = hs ? hs.userData.door : [h.object.position.x, h.object.position.z]; walkTo(fx, fz, () => { state.jump = .5; api.onHouse && api.onHouse(kid, hs ? hs.userData.lvl : 0); }); return; }
    if (ray.ray.intersectPlane(plane, hit)) { const l = Math.hypot(hit.x, hit.z); if (l > R + 2) { hit.multiplyScalar((R + 2) / l); } walkTo(hit.x, hit.z); }
  });
  const ro = new ResizeObserver(() => { renderer.setSize(W(), Hh()); camera.aspect = W() / Math.max(1, Hh()); camera.updateProjectionMatrix(); }); ro.observe(host);

  /* ---------- Animation ---------- */
  const clk = { last: performance.now(), dt() { const nn = performance.now(), d = (nn - this.last) / 1000; this.last = nn; return Math.min(d, .05); } };
  let raf = 0, t = 0; const tmp = new THREE.Vector3();
  function frame() {
    raf = requestAnimationFrame(frame); const dt = clk.dt(); t += dt; controls.update();
    if (me) {
      if (state.target) { const d = new THREE.Vector2(state.target.x - me.position.x, state.target.y - me.position.z), l = d.length(); if (l < .08) { const th = state.then; state.target = null; state.then = null; th && th(); } else { const sp = Math.min(l, 5.5 * dt); me.position.x += d.x / l * sp; me.position.z += d.y / l * sp; tmp.set(d.x, 0, d.y).applyQuaternion(camera.quaternion.clone().invert()); const f = tmp.x < 0 ? -1 : 1; if (me.material.map) { me.material.map.wrapS = THREE.RepeatWrapping; me.material.map.repeat.x = f; me.material.map.offset.x = f < 0 ? 1 : 0; } } }
      let y = state.target ? Math.abs(Math.sin(t * 11)) * .14 : calm ? .03 : Math.sin(t * 2.4) * .04 + .04;
      if (state.jump > 0) { state.jump -= dt; y += Math.sin(Math.max(0, state.jump) / .5 * Math.PI) * .6; }
      me.position.y = y;
      if (!bubble.hidden) { tmp.set(me.position.x, me.position.y + 1.8, me.position.z).project(camera); bubble.style.left = ((tmp.x + 1) / 2 * W()) + "px"; bubble.style.top = ((1 - tmp.y) / 2 * Hh()) + "px"; }
    }
    glitches.forEach(s => { if (s !== me && !calm) s.position.y = Math.sin(t * 2 + s.userData.phase) * .04 + .04; });
    if (water) water.position.y = .42 + Math.sin(t * 3) * .02;
    if (wheel && !calm) { wheel.rotation.z = t * .25; wheel.children.forEach(c => { if (c.userData.a != null) c.rotation.z = -wheel.rotation.z; }); }
    if (rocket && !calm) { rocket.position.y = Math.max(0, Math.sin(t * .6) * 1.2); rocket.userData.fire.scale.y = .7 + Math.random() * .6; }
    if (!calm) treeTops.forEach((tt, i) => { tt.rotation.z = Math.sin(t * 1.2 + i) * .03; });
    lampLights.forEach((l, i) => { l.intensity = 2.3 + Math.sin(t * 7 + i) * .2; });
    renderer.render(scene, camera);
  }
  frame();
  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { clk.dt(); frame(); } };
  document.addEventListener("visibilitychange", onVis);

  return {
    say, total, reached, n,
    nextGoal: () => GOALS.find(g => total < g.per * n) || null,
    focusMe() { if (me) { controls.target.set(me.position.x, 1, me.position.z); } },
    screenOf(id) { const s = glitches.find(x => x.userData.kid.id === id); if (!s) return null; const v = s.position.clone(); v.y += 1; v.project(camera); return { x: (v.x + 1) / 2 * W(), y: (1 - v.y) / 2 * Hh() }; },
    destroy() { cancelAnimationFrame(raf); raf = -1; ro.disconnect(); document.removeEventListener("visibilitychange", onVis); clearTimeout(bubbleT); controls.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); renderer.dispose(); renderer.forceContextLoss(); el.remove(); bubble.remove(); }
  };
}
