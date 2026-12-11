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
  { per: 15, id: "lamps", n: "Strassenlampen", ic: "🏮" }, { per: 40, id: "fountain", n: "Brunnen", ic: "⛲" }, { per: 70, id: "park", n: "Park mit Bäumen", ic: "🌳" },
  { per: 100, id: "playground", n: "Spielplatz", ic: "🛝" }, { per: 140, id: "kiosk", n: "Kiosk", ic: "🏪" }, { per: 190, id: "hall", n: "Rathaus", ic: "🏛️" },
  { per: 250, id: "school", n: "Schulhaus Gartenhof", ic: "🏫" }, { per: 300, id: "gym", n: "Turnhalle Gartenhof", ic: "🏀" }, { per: 360, id: "station", n: "Bahnhof mit Zug", ic: "🚂" },
  { per: 440, id: "wheel", n: "Riesenrad", ic: "🎡" }, { per: 540, id: "observatory", n: "Sternwarte", ic: "🔭" }, { per: 660, id: "rocket", n: "Rakete", ic: "🚀" }, { per: 820, id: "fireworks", n: "Feuerwerk", ic: "🎆" }
];
/* Haus-Skins: freigeschaltet ab so vielen eigenen Sternen */
export const SKINS = [
  { id: "standard", n: "Pixelhaus", ic: "🏠", s: 0, d: "Ein Haus in deiner Farbe." },
  { id: "chalet", n: "Chalet", ic: "🏡", s: 20, d: "Holzhaus mit breitem Dach und Blumen." },
  { id: "mushroom", n: "Pilzhaus", ic: "🍄", s: 50, d: "Ein roter Riesenpilz mit Tür." },
  { id: "neon", n: "Neon-Würfel", ic: "🟪", s: 90, d: "Dunkler Würfel mit leuchtenden Kanten." },
  { id: "iglu", n: "Iglu", ic: "🧊", s: 140, d: "Rund, weiss und kuschelig kalt." },
  { id: "tree", n: "Baumhaus", ic: "🌲", s: 200, d: "Eine Hütte hoch oben im Baum." },
  { id: "stone", n: "Steinburg", ic: "🏰", s: 280, d: "Graue Mauern mit Zinnen." },
  { id: "candy", n: "Lebkuchenhaus", ic: "🍬", s: 380, d: "Mit Zuckerguss und Zuckerstangen." },
  { id: "ufo", n: "Raumschiff", ic: "🛸", s: 500, d: "Eine Untertasse mit Blinklichtern." },
  { id: "lighthouse", n: "Leuchtturm", ic: "🗼", s: 650, d: "Hoch, gestreift, mit drehendem Licht." }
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

  const scene = new THREE.Scene(); scene.background = new THREE.Color("#0B0330");
  const R = Math.max(18, n * 5.4 / (2 * Math.PI) + 5);   // Radius des Rings mit den Häusern
  scene.fog = new THREE.Fog("#0B0330", R * 2.5, R * 5);
  const camera = new THREE.PerspectiveCamera(42, W() / Hh(), .1, 200);
  camera.position.set(R * 1.25, R * 1.05, R * 1.55);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1, 0); controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = .08;
  controls.minDistance = 8; controls.maxDistance = R * 3; controls.minPolarAngle = .35; controls.maxPolarAngle = 1.3; controls.rotateSpeed = .6; controls.zoomSpeed = .7;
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
  /* Giebeldach: First entlang x, sitzt mit der Unterkante auf y0, ragt an allen Seiten über */
  function gableRoof(g, w, d, h, y0, m, over = .3) {
    const W = w + over * 2, D = d + over * 2, slope = Math.hypot(D / 2, h), ang = Math.atan2(h, D / 2);
    [-1, 1].forEach(sg => { const slab = box(W, .12, slope + .1, m); slab.position.set(0, y0 + h / 2, sg * D / 4); slab.rotation.x = sg * ang; g.add(slab); });
    const tri = new THREE.Shape(); tri.moveTo(-D / 2, 0); tri.lineTo(D / 2, 0); tri.lineTo(0, h); tri.closePath();
    [-1, 1].forEach(sg => { const end = new THREE.Mesh(new THREE.ShapeGeometry(tri), m); end.rotation.y = sg * Math.PI / 2; end.position.set(sg * (w / 2 - .01), y0, 0); end.castShadow = true; if (sg < 0) end.material = m; g.add(end); });
    g.add(at(box(W + .1, .14, .2, m), 0, y0 + h, 0));
  }
  function canvasTex(w, h, draw, nearest) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (nearest) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; } return t; }
  function svgToCanvas(svg, w, h, css) {
    return new Promise(res => {
      let s = String(svg).replace(/^\s+/, "").replace(/<svg([^>]*)>/, (m, a) => { a = a.replace(/\s(width|height)="[^"]*"/g, ""); if (!/xmlns=/.test(a)) a += ' xmlns="http://www.w3.org/2000/svg"'; return `<svg${a} width="${w}" height="${h}">${css ? `<style>${css}</style>` : ""}`; });
      const c = document.createElement("canvas"); c.width = w; c.height = h; const img = new Image();
      img.onload = () => { const g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, w, h); res(c); }; img.onerror = () => res(c);
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
    });
  }
  const labelTex = (text, color) => canvasTex(text.length > 9 ? 640 : 256, 64, (g, w, h) => { g.font = "800 34px 'Bricolage Grotesque', system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 7; g.strokeStyle = "#12052A"; g.lineJoin = "round"; g.strokeText(text, w / 2, h / 2); g.fillStyle = color || "#fff"; g.fillText(text, w / 2, h / 2); });

  /* ---------- Boden, Ring-Strasse, Platz ---------- */
  const grassTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#1F5A3C"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < .5 ? "#245F42" : "#1A4F34"; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } });
  grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; grassTex.repeat.set(16, 16);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(R * 2.2, 48), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = "ground"; scene.add(ground);
  const road = new THREE.Mesh(new THREE.RingGeometry(R - 1.6, R - .2, 64), new THREE.MeshStandardMaterial({ color: "#3B3350", roughness: 1 })); road.rotation.x = -Math.PI / 2; road.position.y = .01; road.receiveShadow = true; scene.add(road);
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(22, 14), new THREE.MeshStandardMaterial({ color: "#4A4066", roughness: 1 })); plaza.rotation.x = -Math.PI / 2; plaza.position.y = .012; plaza.receiveShadow = true; scene.add(plaza);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, len = R - 1.6 - (i % 2 ? 7 : 11), m = (R - 1.6 + (i % 2 ? 7 : 11)) / 2; const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, len), new THREE.MeshStandardMaterial({ color: "#3B3350", roughness: 1 })); p.rotation.x = -Math.PI / 2; p.position.set(Math.cos(a) * m, .011, Math.sin(a) * m); p.rotation.z = -a + Math.PI / 2; scene.add(p); }

  /* ---------- Häuser ---------- */
  const houses = [], glitches = [], hits = [];
  const winMat = new THREE.MeshStandardMaterial({ color: "#FFE29A", emissive: "#FFC21A", emissiveIntensity: 1.1 });
  const skinOf = kid => { const id = (kid.house && kid.house.skin) || "standard"; const sk = SKINS.find(x => x.id === id); return sk && (kid.stars || 0) >= sk.s ? id : "standard"; };
  const spin = [];   // Dinge, die sich drehen
  /* Baut das Gebäude eines Skins; gibt die Höhe für Beschriftung und Trefferbox zurück */
  function buildSkin(g, skin, kid, lvl) {
    const col = new THREE.Color(kid.color || "#8B5CFF"), wall = mat(col.clone().lerp(new THREE.Color("#FFFFFF"), .25)), roofM = mat(col.clone().lerp(new THREE.Color("#12052A"), .35)), dark = mat("#2A1560");
    const sc = 1 + lvl * .1, fl = 1 + (lvl >= 2 ? 1 : 0) + (lvl >= 4 ? 1 : 0), fh = 1.5, bw = 2.2 * sc, bd = 2.2 * sc;
    const door = (z, m) => { g.add(at(box(.6, 1, .08, m || mat("#5C3A1E")), 0, .5, z)); g.add(at(box(.1, .1, .1, mat("#FFC21A")), .2, .5, z + .05)); };
    const windows = (w, d, floors) => { for (let f = 0; f < floors; f++) { [-w / 3, w / 3].forEach(wx => g.add(at(box(.45, .5, .06, winMat), wx, f * fh + .95, d / 2 + .03))); [[1], [-1]].forEach(([sx]) => g.add(at(box(.06, .5, .5, winMat), sx * (w / 2 + .03), f * fh + .95, 0))); } };
    const flag = (x, y, z, c) => { g.add(at(cyl(.02, .02, .9, mat("#eee"), 6), x, y, z)); g.add(at(box(.5, .3, .02, mat(c || "#FF2BD6")), x + .25, y + .3, z)); };
    let top = 0;
    if (skin === "standard") {
      g.add(at(box(bw, fh * fl, bd, wall), 0, fh * fl / 2, 0)); g.add(at(box(bw + .3, .15, bd + .3, dark), 0, .07, 0));
      const r = cone(Math.hypot(bw, bd) / 2 + .15, lvl ? 1.2 + lvl * .1 : 1, lvl ? roofM : mat("#5C3A1E"), 4); r.rotation.y = Math.PI / 4; at(r, 0, fh * fl + .55 + lvl * .05, 0); g.add(r);
      door(bd / 2 + .03); windows(bw, bd, fl);
      if (lvl >= 1) g.add(at(box(.3, .7, .3, dark), bw / 3, fh * fl + .9, -bd / 4));
      if (lvl >= 3) { g.add(at(cyl(.45, .5, fh * fl + 1.6, wall, 8), -bw / 2 - .2, (fh * fl + 1.6) / 2, bd / 2 - .3)); g.add(at(cone(.65, 1, roofM, 8), -bw / 2 - .2, fh * fl + 2.1, bd / 2 - .3)); flag(-bw / 2 - .2, fh * fl + 2.9, bd / 2 - .3); }
      if (lvl >= 4) { g.add(at(box(bw + .6, .1, .8, wall), 0, fh - .05, bd / 2 + .4)); [-1, 1].forEach(sx => g.add(at(cyl(.1, .1, fh - .1, mat("#fff"), 6), sx * (bw / 2 + .1), fh / 2, bd / 2 + .7))); }
      if (lvl >= 5) { const gold = mat("#FFC21A", { metalness: .6, roughness: .3 }); const rr = cone(Math.hypot(bw, bd) / 2 + .15, 1.5, gold, 4); rr.rotation.y = Math.PI / 4; at(rr, 0, fh * fl + .75, 0); g.add(rr); [[1, 1], [1, -1], [-1, -1]].forEach(([sx, sz]) => { g.add(at(cyl(.4, .45, fh * fl + 1.2, wall, 8), sx * bw / 2, (fh * fl + 1.2) / 2, sz * bd / 2)); g.add(at(cone(.55, .9, gold, 8), sx * bw / 2, fh * fl + 1.6, sz * bd / 2)); }); }
      top = fh * fl + 1.3 + lvl * .25;
    } else if (skin === "chalet") {
      const wood = mat("#8A5A2B"), wood2 = mat("#6B4320"), w = bw * 1.25, d = bd;
      g.add(at(box(w, .5, d, mat("#8E86B0")), 0, .25, 0)); g.add(at(box(w, fh * fl - .3, d, wood), 0, .5 + (fh * fl - .3) / 2, 0));
      for (let f = 0; f < fl; f++) { const balk = box(w + .5, .08, .5, wood2); at(balk, 0, .5 + f * fh + 1.1, d / 2 + .25); g.add(balk); [-1, 1].forEach(sx => g.add(at(box(.5, .22, .3, mat("#C8553D")), sx * w / 3, .5 + f * fh + 1.25, d / 2 + .3))); [-1, 1].forEach(sx => g.add(at(box(.5, .18, .3, mat("#FF2BD6")), sx * w / 3, .5 + f * fh + 1.4, d / 2 + .3))); }
      const rh = 1.1 + lvl * .1; gableRoof(g, w, d, rh, fh * fl + .2, roofM, .45);
      door(d / 2 + .03, wood2); windows(w, d, fl);
      if (lvl >= 1) g.add(at(box(.35, .8, .35, mat("#8E86B0")), w / 4, fh * fl + .2 + rh * .6, 0));
      if (lvl >= 3) flag(w / 2 + .2, fh * fl + 1.2, d / 2 - .4, "#FF2BD6");
      top = fh * fl + .2 + rh + .2;
    } else if (skin === "mushroom") {
      const stem = cyl(.9 * sc, 1.1 * sc, 1.8 * sc, mat("#F1EAFF"), 14); at(stem, 0, .9 * sc, 0); g.add(stem);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(2 * sc, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat("#E63946")); cap.castShadow = true; at(cap, 0, 1.75 * sc, 0); g.add(cap);
      g.add(at(cyl(2 * sc, 2 * sc, .25, mat("#F1EAFF"), 18), 0, 1.75 * sc, 0));
      for (let i = 0; i < 6 + lvl; i++) { const a = i * 2.1 + .4, r = (.6 + (i % 3) * .5) * sc; const dot = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), mat("#fff")); dot.position.set(Math.cos(a) * r, 1.75 * sc + Math.sqrt(Math.max(0, (2 * sc) ** 2 - r * r)) * .98, Math.sin(a) * r); g.add(dot); }
      door(1.05 * sc, mat("#5C3A1E")); g.add(at(box(.4, .4, .06, winMat), -.5 * sc, 1.1 * sc, 1.05 * sc));
      if (lvl >= 2) { const small = new THREE.Mesh(new THREE.SphereGeometry(.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat("#F4A261")); at(small, 1.6 * sc, .8, 1.2 * sc); g.add(small); g.add(at(cyl(.3, .35, .8, mat("#F1EAFF"), 10), 1.6 * sc, .4, 1.2 * sc)); }
      top = 3.9 * sc;
    } else if (skin === "neon") {
      const w = bw, h = fh * fl + .4;
      g.add(at(box(w, h, w, mat("#1B0A3D", { roughness: .4 })), 0, h / 2, 0));
      const edge = (x, y, z, sx, sy, sz, c) => g.add(at(new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ color: c })), x, y, z));
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b], i) => edge(a * w / 2, h / 2, b * w / 2, .08, h, .08, i % 2 ? "#00E5FF" : "#FF2BD6"));
      [[0, h, w / 2, w, .08, .08], [0, h, -w / 2, w, .08, .08], [w / 2, h, 0, .08, .08, w], [-w / 2, h, 0, .08, .08, w]].forEach(([x, y, z, sx, sy, sz]) => edge(x, y, z, sx, sy, sz, "#00E5FF"));
      const l = new THREE.PointLight("#8B5CFF", 2.5, 7, 1.8); l.position.y = h + .5; g.add(l);
      door(w / 2 + .03, mat("#5B36C2")); for (let f = 0; f < fl; f++) [-w / 3, w / 3].forEach(wx => g.add(at(box(.5, .5, .06, mat("#00E5FF", { emissive: "#00E5FF", emissiveIntensity: 1 })), wx, f * fh + .95, w / 2 + .03)));
      g.add(at(cyl(.03, .03, 1.4, mat("#eee"), 6), w / 3, h + .7, -w / 3)); g.add(at(new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), new THREE.MeshBasicMaterial({ color: "#FF2BD6" })), w / 3, h + 1.45, -w / 3));
      if (lvl >= 3) { const ring = new THREE.Mesh(new THREE.TorusGeometry(w * .8, .06, 8, 32), new THREE.MeshBasicMaterial({ color: "#FFC21A" })); ring.rotation.x = Math.PI / 2; ring.position.y = h + .9; g.add(ring); spin.push(ring); }
      top = h + 1.6;
    } else if (skin === "iglu") {
      const r = 1.6 * sc, dome = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat("#F4F8FF", { roughness: .95 })); dome.castShadow = true; g.add(dome);
      for (let k = 1; k < 4; k++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.cos(k * .35) * r, .04, 6, 32), mat("#D8E2F0")); ring.rotation.x = Math.PI / 2; ring.position.y = Math.sin(k * .35) * r; g.add(ring); }
      const tun = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 1.2, 12, 1, false, 0, Math.PI), mat("#F4F8FF")); tun.rotation.z = Math.PI / 2; tun.rotation.y = Math.PI / 2; at(tun, 0, 0, r + .3); tun.castShadow = true; g.add(tun);
      g.add(at(new THREE.Mesh(new THREE.CircleGeometry(.45, 12), mat("#1B2A4A")), 0, .45, r + .91));
      g.add(at(box(.4, .4, .06, winMat), r * .6, .9, r * .72));
      if (lvl >= 2) { for (let i = 0; i < 2 + lvl; i++) { const a = i * 1.4 + 1, m = cone(.25, .6 + (i % 2) * .3, mat("#9FD8FF", { transparent: true, opacity: .85 }), 6); at(m, Math.cos(a) * (r + .9), .35, Math.sin(a) * (r + .9)); g.add(m); } }
      if (lvl >= 3) flag(r * .7, r + .5, -r * .5, "#00E5FF");
      top = r + 1;
    } else if (skin === "tree") {
      const th = 2.4 + lvl * .3;
      g.add(at(cyl(.35, .5, th, mat("#5C3A1E"), 8), 0, th / 2, 0));
      const fol = new THREE.Mesh(new THREE.SphereGeometry(1.9 * sc, 12, 9), mat("#2FBF5E")); fol.castShadow = true; at(fol, 0, th + 1.2, 0); g.add(fol);
      g.add(at(new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), mat("#239A4A")), 1.2, th + .4, .8));
      const hut = box(1.5, 1.1, 1.3, mat("#C8955A")); at(hut, 0, th + .55, .9 * sc); g.add(hut); const hutRoof = new THREE.Group(); gableRoof(hutRoof, 1.5, 1.3, .6, 0, roofM, .2); hutRoof.position.set(0, th + 1.1, .9 * sc); g.add(hutRoof);
      g.add(at(box(.4, .5, .06, mat("#5C3A1E")), 0, th + .4, .9 * sc + .68)); g.add(at(box(.35, .35, .06, winMat), .45, th + .7, .9 * sc + .68));
      for (let k = 0; k < 6; k++) g.add(at(box(.6, .06, .12, mat("#8A5A2B")), 0, .3 + k * .4, .95 + k * .06));
      if (lvl >= 2) g.add(at(cyl(.08, .08, 1.2, mat("#8A5A2B"), 6), -.9, .6, 1.4)), g.add(at(box(.5, .08, .4, mat("#C8955A")), -.9, 1.1, 1.4));
      if (lvl >= 4) { const l = new THREE.PointLight("#FFC867", 2, 6); l.position.set(0, th + .8, 1.2); g.add(l); }
      top = th + 2.6 * sc;
    } else if (skin === "stone") {
      const st = mat("#8E8E9E", { roughness: 1 }), w = bw, h = fh * fl + .3;
      g.add(at(box(w, h, bd, st), 0, h / 2, 0));
      for (let i = -1; i <= 1; i += 2) for (let k = -1; k <= 1; k += 2) { g.add(at(box(.5, .5, .5, st), i * w / 2, h + .25, k * bd / 2)); } for (let i = 0; i < 3; i++) { g.add(at(box(.4, .4, .4, st), -w / 2 + (i + .5) * w / 3, h + .2, bd / 2)); g.add(at(box(.4, .4, .4, st), -w / 2 + (i + .5) * w / 3, h + .2, -bd / 2)); }
      door(bd / 2 + .03, mat("#3B2416")); for (let f = 0; f < fl; f++) [-w / 3, w / 3].forEach(wx => g.add(at(box(.25, .55, .06, winMat), wx, f * fh + .95, bd / 2 + .03)));
      g.add(at(cyl(.55, .6, h + 1.4, st, 8), w / 2 + .1, (h + 1.4) / 2, -bd / 2 + .1)); g.add(at(cone(.75, 1, roofM, 8), w / 2 + .1, h + 1.9, -bd / 2 + .1)); flag(w / 2 + .1, h + 2.7, -bd / 2 + .1, kid.color);
      if (lvl >= 3) { g.add(at(cyl(.5, .55, h + 1, st, 8), -w / 2 - .1, (h + 1) / 2, bd / 2 - .1)); g.add(at(cone(.7, .9, roofM, 8), -w / 2 - .1, h + 1.45, bd / 2 - .1)); }
      if (lvl >= 4) { const moat = new THREE.Mesh(new THREE.RingGeometry(Math.hypot(w, bd) / 2 + .3, Math.hypot(w, bd) / 2 + .9, 24), new THREE.MeshStandardMaterial({ color: "#3FC6FF", emissive: "#1A8FD0", emissiveIntensity: .3 })); moat.rotation.x = -Math.PI / 2; moat.position.y = .02; g.add(moat); }
      top = h + 3;
    } else if (skin === "candy") {
      const gb = mat("#A0612E"), ice = mat("#FFFFFF"), w = bw, h = fh * fl;
      g.add(at(box(w, h, bd, gb), 0, h / 2, 0));
      gableRoof(g, w, bd, 1.2, h, mat("#C8763A"), .35);
      g.add(at(box(w + .9, .1, .16, ice), 0, h + 1.22, 0)); [-1, 1].forEach(sg => { const dr = box(w + .8, .08, .3, ice); dr.position.set(0, h + .02, sg * (bd / 2 + .3)); g.add(dr); });
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => g.add(at(cyl(.07, .07, h, ice, 8), a * w / 2, h / 2, b * bd / 2)));
      ["#FF2BD6", "#00E5FF", "#3CFF7A", "#FFC21A", "#FF7A00"].forEach((c, i) => { const gum = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), mat(c)); gum.position.set(-w / 2 + (i + .5) * w / 5, h + .25, bd / 2 - .1); g.add(gum); });
      door(bd / 2 + .03, mat("#7A3B12")); [-w / 3, w / 3].forEach(wx => g.add(at(box(.5, .5, .06, mat("#FFF3B0", { emissive: "#FFC21A", emissiveIntensity: .7 })), wx, .95, bd / 2 + .03)));
      [-1, 1].forEach(sx => { const cane = cyl(.08, .08, 1.3, mat("#E63946"), 8); at(cane, sx * (w / 2 + .35), .65, bd / 2 + .3); g.add(cane); const hook = new THREE.Mesh(new THREE.TorusGeometry(.18, .08, 8, 12, Math.PI), mat("#fff")); hook.position.set(sx * (w / 2 + .35) - .18, 1.3, bd / 2 + .3); g.add(hook); });
      if (lvl >= 3) { const lolly = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, .1, 16), mat("#FF2BD6")); lolly.rotation.x = Math.PI / 2; at(lolly, -w / 2 - .9, 1.6, 0); g.add(lolly); g.add(at(cyl(.05, .05, 1.2, ice, 6), -w / 2 - .9, .6, 0)); spin.push(lolly); }
      top = h + 1.8;
    } else if (skin === "ufo") {
      const r = 1.9 * sc, body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .55, .7, 20), mat("#B8C1D9", { metalness: .5, roughness: .35 })); body.castShadow = true; at(body, 0, 1.7, 0); g.add(body);
      g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(r * .55, r * .9, .35, 20), mat("#8E99B5", { metalness: .5, roughness: .35 })), 0, 1.2, 0));
      const dome = new THREE.Mesh(new THREE.SphereGeometry(r * .55, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat("#9FE8FF", { transparent: true, opacity: .55, roughness: .1 })); at(dome, 0, 2.05, 0); g.add(dome);
      [0, 1, 2].forEach(i => { const a = i * Math.PI * 2 / 3 + .5, leg = cyl(.06, .06, 1.3, mat("#555"), 6); leg.position.set(Math.cos(a) * r * .7, .65, Math.sin(a) * r * .7); leg.rotation.z = Math.cos(a) * .4; leg.rotation.x = -Math.sin(a) * .4; g.add(leg); g.add(at(cyl(.2, .2, .08, mat("#555"), 8), Math.cos(a) * r * .95, .04, Math.sin(a) * r * .95)); });
      const lights = new THREE.Group(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? "#FF2BD6" : "#00E5FF" })); l.position.set(Math.cos(a) * r * .9, 1.7, Math.sin(a) * r * .9); lights.add(l); } g.add(lights); spin.push(lights);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, 1.1, 1.2, 16, 1, true), new THREE.MeshBasicMaterial({ color: "#3CFF7A", transparent: true, opacity: .18, side: THREE.DoubleSide })); at(beam, 0, .6, 0); g.add(beam);
      const l = new THREE.PointLight("#3CFF7A", 2, 6); l.position.y = 1; g.add(l);
      if (lvl >= 3) { const sat = new THREE.Mesh(new THREE.TorusGeometry(r * 1.15, .05, 6, 32), new THREE.MeshBasicMaterial({ color: "#FFC21A" })); sat.rotation.x = Math.PI / 2 + .3; sat.position.y = 1.7; g.add(sat); spin.push(sat); }
      top = 3.2;
    } else if (skin === "lighthouse") {
      const h = 3.6 + lvl * .4, segs = 5;
      for (let i = 0; i < segs; i++) { const sh = h / segs, rr = .9 - i * .09, s2 = cyl(rr - .09, rr, sh, mat(i % 2 ? "#E63946" : "#F4F8FF"), 14); at(s2, 0, sh * (i + .5), 0); g.add(s2); }
      g.add(at(cyl(.75, .6, .3, mat("#2A1560"), 14), 0, h + .15, 0));
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .7, 12), mat("#FFF3B0", { emissive: "#FFC21A", emissiveIntensity: 1.2, transparent: true, opacity: .9 })); at(lamp, 0, h + .65, 0); g.add(lamp);
      g.add(at(cone(.7, .5, mat("#2A1560"), 12), 0, h + 1.25, 0));
      const beam = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.1, 1.6, 7, 12, 1, true), new THREE.MeshBasicMaterial({ color: "#FFF3B0", transparent: true, opacity: .14, side: THREE.DoubleSide, depthWrite: false })); b.rotation.z = Math.PI / 2; b.position.x = 3.5; beam.add(b); beam.position.y = h + .65; g.add(beam); spin.push(beam);
      const l = new THREE.PointLight("#FFF3B0", 3, 9); l.position.y = h + .7; g.add(l);
      door(.95, mat("#5C3A1E")); g.add(at(box(.3, .4, .06, winMat), .25, 2.2, .72)); g.add(at(box(.3, .4, .06, winMat), -.25, 1.4, .72));
      g.add(at(box(2.4, .3, 1.6, mat("#8E86B0")), .4, .15, .9));
      top = h + 1.8;
    }
    return top;
  }
  function house(kid, i) {
    const a = (i / n) * Math.PI * 2 + Math.PI / 2, x = Math.cos(a) * R, z = Math.sin(a) * R, lvl = houseLevel(kid.stars || 0), skin = skinOf(kid);
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = -a - Math.PI / 2;   // Tür zeigt zur Mitte
    const top = buildSkin(g, skin, kid, lvl);
    const hearts = (kid.hearts || []).length;
    if (hearts) { const hs = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 64, (c, w, h) => { c.font = "800 40px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 6; c.strokeStyle = "#12052A"; c.strokeText("❤ " + hearts, w / 2, h / 2); c.fillStyle = "#FF5A6E"; c.fillText("❤ " + hearts, w / 2, h / 2); }), transparent: true })); hs.scale.set(1.3, .65, 1); hs.position.set(1.1, top + .2, 1.2); g.add(hs); }
    const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(kid.first_name, "#fff"), transparent: true })); lab.scale.set(3.2, .8, 1); lab.position.set(0, top + .9, 0); g.add(lab);
    const hb = new THREE.Mesh(new THREE.BoxGeometry(3.6, top + 1, 3.8), new THREE.MeshBasicMaterial({ visible: false })); hb.position.y = (top + 1) / 2; hb.userData.kid = kid; hb.userData.house = g; g.add(hb); hits.push(hb);
    g.userData = { kid, lvl, skin, door: [Math.cos(a) * (R - 2.4), Math.sin(a) * (R - 2.4)] };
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

  /* ---------- Klassenziele: Gebäude und Schmuck der Stadt ---------- */
  const ri = R * .62;   // Ring für die grossen Gebäude innerhalb der Häuser
  const lampLights = [];
  if (reached.includes("lamps")) for (let i = 0; i < Math.min(12, n); i++) { const a = (i / Math.min(12, n)) * Math.PI * 2 + .2, r = R - 2.8; const g = new THREE.Group(); g.add(at(cyl(.05, .07, 2.6, mat("#2A1560"), 6), 0, 1.3, 0)); g.add(at(box(.3, .3, .3, mat("#FFC21A", { emissive: "#FFB000", emissiveIntensity: 1.2 })), 0, 2.7, 0)); const l = new THREE.PointLight("#FFC867", 2.5, 7, 1.8); l.position.y = 2.6; g.add(l); lampLights.push(l); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); scene.add(g); }
  let water = null;
  if (reached.includes("fountain")) { const g = new THREE.Group(); g.add(at(cyl(2, 2.1, .4, mat("#8E86B0"), 20), 0, .2, 0)); water = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, .2, 20), new THREE.MeshStandardMaterial({ color: "#3FC6FF", emissive: "#1A8FD0", emissiveIntensity: .5, roughness: .2 })); water.position.y = .42; g.add(water); g.add(at(cyl(.25, .35, 1.4, mat("#8E86B0"), 10), 0, 1.1, 0)); g.add(at(cyl(.8, .9, .15, mat("#8E86B0"), 14), 0, 1.8, 0)); const l = new THREE.PointLight("#3FC6FF", 3, 8, 1.8); l.position.y = 1.5; g.add(l); g.position.set(0, 0, -ri); scene.add(g); }
  const treeTops = [];
  const tree = (x, z, s = 1) => { const g = new THREE.Group(); g.add(at(cyl(.12, .16, 1, mat("#5C3A1E"), 6), 0, .5, 0)); const top = new THREE.Group(); [1.1, .85, .6].forEach((r, k) => top.add(at(cone(r * s, 1.1 * s, mat(k % 2 ? "#2FBF5E" : "#239A4A"), 6), 0, 1.1 + k * .7 * s, 0))); g.add(top); treeTops.push(top); g.position.set(x, 0, z); scene.add(g); };
  if (reached.includes("park")) { const cnt = Math.max(10, n + 4); for (let i = 0; i < cnt; i++) { const a = (i / cnt) * Math.PI * 2 + Math.PI / 7, r = R - 4.8 - (i % 2) * .9; if (Math.abs(((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2) - Math.PI / 4) > Math.PI / 4 - .14) continue; tree(Math.cos(a) * r, Math.sin(a) * r, .9 + (i % 3) * .15); } for (let i = 0; i < 3; i++) { const a = i * 2.1, bx = Math.cos(a) * 3.2, bz = -ri + Math.sin(a) * 3.2; const b = box(1.2, .1, .4, mat("#8A5A2B")); at(b, bx, .45, bz); b.rotation.y = -a + Math.PI / 2; scene.add(b); [-.4, .4].forEach(o => scene.add(at(box(.1, .45, .35, mat("#5C3A1E")), bx + Math.cos(a + Math.PI / 2) * o, .22, bz + Math.sin(a + Math.PI / 2) * o))); } }
  const swings = [];
  if (reached.includes("playground")) { const g = new THREE.Group(), sand = new THREE.Mesh(new THREE.CircleGeometry(3.2, 24), mat("#E8D9A8", { roughness: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.y = .013; g.add(sand);
    /* Rutsche */ g.add(at(cyl(.08, .08, 2.2, mat("#8E86B0"), 6), -1.6, 1.1, -1)); g.add(at(cyl(.08, .08, 2.2, mat("#8E86B0"), 6), -1.6, 1.1, -1.6)); g.add(at(box(.9, .1, .9, mat("#FFC21A")), -1.6, 2.2, -1.3)); const sl = box(.7, .08, 3, mat("#FF2BD6")); sl.rotation.x = -.6; at(sl, -1.6, 1.3, .1); g.add(sl); for (let k = 0; k < 5; k++) g.add(at(box(.6, .05, .1, mat("#eee")), -1.6, .4 + k * .4, -2 + k * .1));
    /* Schaukel */ [[1.2, -1.2], [2.4, -1.2]].forEach(([x, z]) => { const l = cyl(.06, .06, 2.4, mat("#00E5FF"), 6); at(l, x, 1.2, z); g.add(l); }); g.add(at(box(1.4, .08, .08, mat("#00E5FF")), 1.8, 2.4, -1.2)); for (let k = 0; k < 2; k++) { const sw = new THREE.Group(); sw.position.set(1.45 + k * .7, 2.4, -1.2); [-.2, .2].forEach(o => sw.add(at(cyl(.02, .02, 1.6, mat("#eee"), 4), o, -.8, 0))); sw.add(at(box(.5, .06, .25, mat("#FFC21A")), 0, -1.6, 0)); sw.userData.phase = k * 1.5; g.add(sw); swings.push(sw); }
    /* Sandkasten-Burg und Wippe */ g.add(at(cyl(.5, .6, .5, mat("#D9C68A"), 8), 1, .25, 1.6)); g.add(at(cone(.6, .5, mat("#D9C68A"), 8), 1, .75, 1.6)); const see = box(2.4, .08, .3, mat("#3CFF7A")); at(see, -.5, .5, 1.8); see.rotation.z = .25; g.add(see); see.userData.wippe = true; swings.push(see); g.add(at(box(.3, .5, .3, mat("#8E86B0")), -.5, .25, 1.8));
    g.position.set(ri * .72, 0, -ri * .72); scene.add(g); }
  if (reached.includes("kiosk")) { const g = new THREE.Group(); g.add(at(box(2.6, 2, 2, mat("#F4A261")), 0, 1, 0)); g.add(at(box(2.8, .12, 2.2, mat("#5C3A1E")), 0, 2.05, 0)); const aw = box(3, .06, 1.2, mat("#E63946")); at(aw, 0, 1.75, 1.5); aw.rotation.x = .25; g.add(aw); for (let k = 0; k < 5; k++) g.add(at(box(.3, .06, 1.2, mat("#fff")), -1.2 + k * .6, 1.76, 1.5).rotateX(.25)); g.add(at(box(2, .8, .06, winMat), 0, 1.25, 1.02)); g.add(at(box(2.2, .1, .5, mat("#5C3A1E")), 0, .85, 1.2)); ["#FF2BD6", "#3CFF7A", "#FFC21A", "#00E5FF"].forEach((c, k) => g.add(at(new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), mat(c)), -.6 + k * .4, .98, 1.25))); const sg = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex("KIOSK", "#FFC21A"), transparent: true })); sg.scale.set(2.4, .6, 1); sg.position.set(0, 2.5, 0); g.add(sg); g.position.set(ri, 0, -ri * .2); g.rotation.y = -Math.PI / 2; scene.add(g); }
  if (reached.includes("hall")) { const g = new THREE.Group(), w = mat("#E9E2FF"), d = mat("#5B36C2"); g.add(at(box(5, 2.6, 3.2, w), 0, 1.3, 0)); const r = cone(Math.hypot(5, 3.2) / 2 + .2, 1.6, d, 4); r.rotation.y = Math.PI / 4; at(r, 0, 3.4, 0); g.add(r); g.add(at(box(2.2, 1.4, 1.6, w), 0, 4.8, 0)); g.add(at(box(2.6, .25, 2, d), 0, 5.6, 0)); g.add(at(cyl(.03, .03, 1.4, mat("#eee"), 6), .9, 6.4, 0)); g.add(at(box(.6, .35, .02, mat("#E63946")), 1.2, 6.9, 0)); [-1.6, 0, 1.6].forEach(x => g.add(at(cyl(.15, .15, 2.4, w, 8), x, 1.2, 1.75))); g.add(at(box(.9, 1.4, .1, mat("#5C3A1E")), 0, .7, 1.62)); const clock = new THREE.Mesh(new THREE.CircleGeometry(.4, 16), mat("#FFC21A", { emissive: "#FFB000", emissiveIntensity: .6 })); at(clock, 0, 4.8, .82); g.add(clock); const sg = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex("RATHAUS", "#fff"), transparent: true })); sg.scale.set(2.6, .65, 1); sg.position.set(0, 7.4, 0); g.add(sg); g.position.set(-ri * .72, 0, -ri * .72); g.rotation.y = Math.PI / 4; scene.add(g); }
  /* Schulhaus Gartenhof (Allschwil): langer Flachbau, drei Stockwerke, Glasfronten hinter Bändern aus farbigen Röhren, dunkle Dachkante */
  const TUBES = ["#2EC4B6", "#3DDC97", "#9BC53D", "#C8C8C8", "#8E8E8E", "#5BC0EB", "#2A9D8F", "#B0B0B0", "#E63946", "#F4A261"];
  const glassM = new THREE.MeshStandardMaterial({ color: "#A9CCE6", emissive: "#FFE0A0", emissiveIntensity: .55, roughness: .15, metalness: .2 });
  const slabM = mat("#D9D9DE", { roughness: .7 }), darkM = mat("#2B2B30", { roughness: .6 });
  function tubeBand(g, w, d, y, k) {   // ein Band aus waagrechten Röhren rund ums Gebäude
    const n = 6;
    for (let i = 0; i < n; i++) { const c = mat(TUBES[(k * 3 + i) % TUBES.length], { metalness: .35, roughness: .45 }), yy = y + .12 + i * .13;
      [[0, d / 2 + .1, w, 0], [0, -d / 2 - .1, w, 0], [w / 2 + .1, 0, d, Math.PI / 2], [-w / 2 - .1, 0, d, Math.PI / 2]].forEach(([x, z, len, ry]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, len + .2, 6), c); t.rotation.z = Math.PI / 2; t.rotation.y = ry; t.position.set(x, yy, z); g.add(t); }); }
  }
  function gartenhofSchool(g) {
    /* Abgestufter Längsbau: drei Teile nebeneinander mit 3, 3 und 2 Stockwerken (von West nach Ost), Flachdächer mit Lichthöfen */
    const parts = [[-6.2, 4.2, 3], [-1.2, 5.6, 3], [4.3, 5.2, 2]], d = 4.8, fh = 1.3;
    let maxTop = 0;
    parts.forEach(([cx, w, fl], pi) => {
      g.add(at(box(w + .3, .25, d + .3, slabM), cx, .12, 0));
      for (let f = 0; f < fl; f++) {
        const y0 = .25 + f * fh;
        const glass = box(w, fh - .25, d, glassM); glass.castShadow = false; at(glass, cx, y0 + (fh - .25) / 2, 0); g.add(glass);
        for (let x = -w / 2 + .9; x < w / 2; x += 1.9) g.add(at(box(.25, fh - .25, d - .3, mat("#F1F1F4")), cx + x, y0 + (fh - .25) / 2, 0));
        g.add(at(box(w + .5, .25, d + .6, slabM), cx, y0 + fh - .12, 0));
        tubeBand(g, w + .2, d + .2, y0 + .05, f + pi);
      }
      const top = .25 + fl * fh; maxTop = Math.max(maxTop, top);
      g.add(at(box(w + .7, .42, d + .8, darkM), cx, top + .1, 0));             // dunkle Dachkante
      g.add(at(box(w - 1, .08, d - 1.2, mat("#3A3A40", { roughness: 1 })), cx, top + .34, 0));   // Kiesdach
      g.add(at(box(1.4, .12, 1.4, mat("#0E1420")), cx + .6, top + .36, .3));      // Lichthof
      g.add(at(box(.8, .5, 1.2, mat("#9A9AA0")), cx - w / 2 + 1, top + .55, -1));  // Technikaufbau
    });
    /* offene Pausenhalle zwischen Teil 1 und 2 (Erdgeschoss), Brücke oben */
    g.add(at(box(1.2, fh - .3, d - .4, mat("#1B2A3A")), -3.8, .25 + (fh - .3) / 2, 0));
    g.add(at(box(1.4, fh * 2 - .1, d + .2, glassM), -3.8, .25 + fh + (fh * 2 - .1) / 2, 0));
    /* Eingang und Pausenplatz mit Spielfeld-Linien (Süden) */
    g.add(at(box(.9, 1.1, .08, mat("#2EC4B6")), -1.2, .8, d / 2 + .15));
    [[-2, 2.4, 1.8], [2.5, 2.2, 1.6]].forEach(([x, w, h]) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: "#8C8CA8" })); f.rotation.x = -Math.PI / 2; f.position.set(x, .014, d / 2 + 2.2); g.add(f); const i2 = new THREE.Mesh(new THREE.PlaneGeometry(w - .3, h - .3), mat("#4A4066", { roughness: 1 })); i2.rotation.x = -Math.PI / 2; i2.position.set(x, .016, d / 2 + 2.2); g.add(i2); });
    for (let k = 0; k < 4; k++) g.add(at(cyl(.1, .14, 1, mat("#5C3A1E"), 6), -5 + k * 3.4, .5, d / 2 + 4.2)), treeTops.push(g.children[g.children.length - 1]), g.add(at(new THREE.Mesh(new THREE.SphereGeometry(.8, 10, 8), mat("#2FBF5E")), -5 + k * 3.4, 1.5, d / 2 + 4.2));
    const sg = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex("SCHULHAUS GARTENHOF", "#2EC4B6"), transparent: true })); sg.scale.set(8, .8, 1); sg.position.set(-1, maxTop + 2, 0); g.add(sg);
    return maxTop;
  }
  /* Turnhalle Gartenhof: orange-roter Block am Westende mit Solardach, verbunden über eine Brücke */
  function gartenhofGym(g) {
    const w = 5.6, d = 5.8, h = 4.9, orange = mat("#D9552B", { roughness: .7 }), red = mat("#B8362A", { roughness: .7 });
    g.add(at(box(w + .3, .25, d + .3, slabM), 0, .12, 0));
    g.add(at(box(w, 1.2, d, glassM), 0, .85, 0));
    for (let x = -w / 2 + .7; x < w / 2; x += 1.4) g.add(at(box(.25, 1.2, d - .3, mat("#F1F1F4")), x, .85, 0));
    g.add(at(box(w, h - 1.45, d, orange), 0, 1.45 + (h - 1.45) / 2, 0));
    /* senkrechte Lamellen in Orange und Rot */
    for (let x = -w / 2 + .15; x < w / 2; x += .3) [[d / 2 + .06, 0], [-d / 2 - .06, 0]].forEach(([z]) => g.add(at(box(.1, h - 1.45, .1, Math.round(x * 10) % 3 ? orange : red), x, 1.45 + (h - 1.45) / 2, z)));
    for (let z = -d / 2 + .15; z < d / 2; z += .3) [[w / 2 + .06], [-w / 2 - .06]].forEach(([x]) => g.add(at(box(.1, h - 1.45, .1, Math.round(z * 10) % 3 ? orange : red), x, 1.45 + (h - 1.45) / 2, z)));
    for (let x = -w / 2 + .9; x < w / 2 - .3; x += 1.1) { const o = new THREE.Mesh(new THREE.CircleGeometry(.26, 16), mat("#FFE29A", { emissive: "#FFC21A", emissiveIntensity: .9 })); at(o, x, 2.6, d / 2 + .13); g.add(o); }
    g.add(at(box(w + .6, .4, d + .6, darkM), 0, h + .1, 0));
    /* Solardach: blaues Raster */
    const sol = box(w - .4, .1, d - .6, mat("#1F3B8A", { metalness: .6, roughness: .3 })); at(sol, 0, h + .36, 0); g.add(sol);
    for (let x = -w / 2 + .6; x < w / 2 - .3; x += .7) g.add(at(box(.04, .12, d - .6, mat("#9FB4E8")), x, h + .37, 0));
    for (let z = -d / 2 + .6; z < d / 2 - .3; z += .9) g.add(at(box(w - .4, .12, .04, mat("#9FB4E8")), 0, h + .37, z));
    g.add(at(box(.9, 1.1, .08, mat("#2EC4B6")), -1, .55, d / 2 + .15));
    const sg = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex("TURNHALLE", "#F4A261"), transparent: true })); sg.scale.set(6, .6, 1); sg.position.set(0, h + 1.5, 0); g.add(sg);
    return h;
  }
  if (reached.includes("school")) { const g = new THREE.Group(); gartenhofSchool(g); g.position.set(1.5, 0, -1.2); scene.add(g); }
  if (reached.includes("gym")) { const g = new THREE.Group(); gartenhofGym(g); g.position.set(-9.2, 0, -1.2); scene.add(g); if (reached.includes("school")) { scene.add(at(box(2.2, 1.1, 1.6, glassM), -6.3, 2.4, -1.2)); scene.add(at(box(2.4, .2, 1.8, slabM), -6.3, 1.8, -1.2)); scene.add(at(box(2.4, .2, 1.8, darkM), -6.3, 3, -1.2)); } }
  /* Sportplatz (rote Bahn, grünes Feld) nördlich der Schule, wenn beide Gebäude stehen */
  if (reached.includes("gym")) { const fld = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.2), mat("#3C8A4A", { roughness: 1 })); fld.rotation.x = -Math.PI / 2; fld.position.set(0, .013, -ri * .5); scene.add(fld); const trk = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 5.4), mat("#C8553D", { roughness: 1 })); trk.rotation.x = -Math.PI / 2; trk.position.set(0, .012, -ri * .5); scene.add(trk); }
  let train = null, trainR = 0;
  if (reached.includes("station")) { const g = new THREE.Group(); g.add(at(box(3.4, .4, 1.6, mat("#8E86B0")), 0, .2, -1)); g.add(at(box(2.4, 1.8, 1.2, mat("#C8553D")), 0, 1.3, -1.2)); g.add(at(box(3.2, .1, 2, mat("#2A1560")), 0, 2.3, -1)); [-1.4, 1.4].forEach(x => g.add(at(cyl(.06, .06, 2, mat("#2A1560"), 6), x, 1.4, -.2))); g.add(at(box(.6, 1.2, .06, winMat), -.6, 1.1, -.58)); g.add(at(box(.6, .9, .06, mat("#5C3A1E")), .6, .85, -.58)); const sg = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex("BAHNHOF", "#fff"), transparent: true })); sg.scale.set(2.6, .65, 1); sg.position.set(0, 2.9, -1); g.add(sg); g.position.set(ri * .78, 0, ri * .78); g.rotation.y = -Math.PI / 4 + Math.PI; scene.add(g);
    /* Gleis um die ganze Stadt, Zug fährt im Kreis */ trainR = R + 2.6; const track = new THREE.Mesh(new THREE.RingGeometry(trainR - .35, trainR + .35, 96), mat("#4A4066", { roughness: 1 })); track.rotation.x = -Math.PI / 2; track.position.y = .015; scene.add(track); [-.22, .22].forEach(o => { const rail = new THREE.Mesh(new THREE.RingGeometry(trainR + o - .03, trainR + o + .03, 96), mat("#B8C1D9", { metalness: .5 })); rail.rotation.x = -Math.PI / 2; rail.position.y = .02; scene.add(rail); });
    train = new THREE.Group(); const loco = new THREE.Group(); loco.add(at(box(1.3, .7, .7, mat("#2A1560")), 0, .55, 0)); loco.add(at(cyl(.3, .3, 1, mat("#E63946"), 10).rotateZ(Math.PI / 2), -.1, .7, 0)); loco.add(at(box(.6, .9, .7, mat("#E63946")), .5, .75, 0)); loco.add(at(cyl(.1, .14, .5, mat("#2A1560"), 8), -.4, 1.2, 0)); [-.4, .4].forEach(x => [-.38, .38].forEach(z => loco.add(at(cyl(.18, .18, .08, mat("#FFC21A"), 10).rotateX(Math.PI / 2), x, .2, z)))); train.add(loco); for (let k = 1; k <= 3; k++) { const w = new THREE.Group(); w.add(at(box(1.2, .6, .7, mat(["#00E5FF", "#3CFF7A", "#FF2BD6"][k - 1])), 0, .5, 0)); w.add(at(box(1.3, .05, .75, mat("#eee")), 0, .82, 0)); [-.35, .35].forEach(x => [-.38, .38].forEach(z => w.add(at(cyl(.15, .15, .08, mat("#2A1560"), 10).rotateX(Math.PI / 2), x, .17, z)))); w.position.x = -k * 1.45; train.add(w); } scene.add(train); }
  let wheel = null;
  if (reached.includes("wheel")) { const g = new THREE.Group(), m = mat("#FF2BD6"), m2 = mat("#00E5FF"); wheel = new THREE.Group(); wheel.add(new THREE.Mesh(new THREE.TorusGeometry(3.2, .12, 8, 32), m)); for (let i = 0; i < 8; i++) { const sp = cyl(.05, .05, 6.4, m2, 6); sp.rotation.z = i * Math.PI / 8; wheel.add(sp); const a = i * Math.PI / 4, gon = box(.6, .6, .5, mat(["#FFC21A", "#3CFF7A", "#FF7A00", "#B79CFF"][i % 4])); gon.position.set(Math.cos(a) * 3.2, Math.sin(a) * 3.2 - .3, 0); gon.userData.a = a; wheel.add(gon); } wheel.position.y = 3.7; g.add(wheel); [-1, 1].forEach(sx => { const leg = cyl(.1, .14, 4.2, mat("#8E86B0"), 6); leg.position.set(sx * 1.2, 2, 0); leg.rotation.z = sx * .3; g.add(leg); }); g.position.set(ri, 0, ri * .45); g.rotation.y = Math.PI / 2; scene.add(g); }
  let obsDome = null;
  if (reached.includes("observatory")) { const g = new THREE.Group(); g.add(at(cyl(1.5, 1.7, 2.2, mat("#E9E2FF"), 16), 0, 1.1, 0)); obsDome = new THREE.Group(); const d = new THREE.Mesh(new THREE.SphereGeometry(1.5, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat("#8E86B0", { metalness: .4, roughness: .5 })); d.castShadow = true; obsDome.add(d); obsDome.add(at(box(.5, 1.5, 1.6, mat("#1B0A3D")), 0, .8, .6)); const tele = cyl(.18, .22, 1.8, mat("#2A1560"), 10); tele.rotation.x = -.9; at(tele, 0, 1.1, .5); obsDome.add(tele); obsDome.position.y = 2.2; g.add(obsDome); g.add(at(box(.7, 1.2, .1, mat("#5C3A1E")), 0, .6, 1.68)); g.position.set(-ri * .75, 0, ri * .75); scene.add(g); }
  let rocket = null;
  if (reached.includes("rocket")) { const g = new THREE.Group(), w = mat("#F1EAFF"), r = mat("#FF2BD6"); g.add(at(cyl(.6, .7, 4, w, 14), 0, 2.6, 0)); g.add(at(cone(.62, 1.6, r, 14), 0, 5.4, 0)); [0, 1, 2].forEach(i => { const fin = box(.1, 1.4, 1, r); const a = i * Math.PI * 2 / 3; fin.position.set(Math.cos(a) * .8, .9, Math.sin(a) * .8); fin.rotation.y = -a; g.add(fin); }); const win = new THREE.Mesh(new THREE.CircleGeometry(.3, 12), mat("#00E5FF", { emissive: "#00E5FF", emissiveIntensity: .8 })); at(win, 0, 3.2, .62); g.add(win); const fire = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.4, 10), new THREE.MeshBasicMaterial({ color: "#FFC21A", transparent: true, opacity: .9 })); fire.rotation.x = Math.PI; fire.position.y = -.1; g.add(fire); g.userData.fire = fire; rocket = g; g.position.set(-ri, 0, -ri * .1); scene.add(g); [[-1.6, 1.2], [1.6, 1.2], [0, -1.8]].forEach(([x, z]) => scene.add(at(cyl(.1, .1, 1.5, mat("#8E86B0"), 6), -ri + x, .75, -ri * .1 + z))); }
  let fw = null;
  if (reached.includes("fireworks")) { const N = 90, geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3)); const cols = new Float32Array(N * 3); geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); fw = { pts: new THREE.Points(geo, new THREE.PointsMaterial({ size: .35, vertexColors: true, transparent: true, opacity: 1, depthWrite: false })), vel: new Float32Array(N * 3), t: 9, N }; scene.add(fw.pts); fw.pts.visible = false; }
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
    if (!calm) spin.forEach(o => { o.rotation.y = t * (o.isMesh && o.geometry.type === "CylinderGeometry" ? 0 : .8); if (o.geometry && o.geometry.type === "CylinderGeometry") o.rotation.z = t * 2; });
    if (!calm) swings.forEach((sw, i) => { if (sw.userData.wippe) sw.rotation.z = Math.sin(t * 1.5) * .25; else sw.rotation.x = Math.sin(t * 1.8 + sw.userData.phase) * .5; });
    if (train) { const a = t * .12, r = trainR; train.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); train.rotation.y = -a - Math.PI / 2; }
    if (obsDome && !calm) obsDome.rotation.y = Math.sin(t * .2) * 1.2;
    if (fw && !calm) { fw.t += dt; const P = fw.pts.geometry.attributes.position.array, C = fw.pts.geometry.attributes.color.array; if (fw.t > 3.2) { fw.t = 0; const cx = (Math.random() - .5) * R, cz = (Math.random() - .5) * R, cy = 7 + Math.random() * 4, col = new THREE.Color().setHSL(Math.random(), 1, .6); for (let i = 0; i < fw.N; i++) { P[i * 3] = cx; P[i * 3 + 1] = cy; P[i * 3 + 2] = cz; const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), sp = 2.5 + Math.random() * 2; fw.vel[i * 3] = Math.sin(ph) * Math.cos(th) * sp; fw.vel[i * 3 + 1] = Math.cos(ph) * sp; fw.vel[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * sp; C[i * 3] = col.r; C[i * 3 + 1] = col.g; C[i * 3 + 2] = col.b; } fw.pts.visible = true; } else if (fw.t < 2.2) { for (let i = 0; i < fw.N; i++) { P[i * 3] += fw.vel[i * 3] * dt; P[i * 3 + 1] += (fw.vel[i * 3 + 1] -= 3 * dt) * dt; P[i * 3 + 2] += fw.vel[i * 3 + 2] * dt; } fw.pts.material.opacity = 1 - fw.t / 2.2; } else fw.pts.visible = false; fw.pts.geometry.attributes.position.needsUpdate = true; fw.pts.geometry.attributes.color.needsUpdate = true; }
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
    skins: SKINS,
    focusMe() { if (me) { controls.target.set(me.position.x, 1, me.position.z); } },
    screenOf(id) { const s = glitches.find(x => x.userData.kid.id === id); if (!s) return null; const v = s.position.clone(); v.y += 1; v.project(camera); return { x: (v.x + 1) / 2 * W(), y: (1 - v.y) / 2 * Hh() }; },
    destroy() { cancelAnimationFrame(raf); raf = -1; ro.disconnect(); document.removeEventListener("visibilitychange", onVis); clearTimeout(bubbleT); controls.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); renderer.dispose(); renderer.forceContextLoss(); el.remove(); bubble.remove(); }
  };
}
