/* =====================================================================
   Glitchlab 2.0 · gLiTChs 3D-Zimmer (Prototyp)
   Three.js zeichnet das Zimmer in 3D. gLiTCh bleibt eine flache Pixel-Figur
   («Papierfigur»), die sich immer zur Kamera dreht. So passen alle Outfits.
   Quelle: v2/src/room3d.js · gebündelt nach v2/js/room3d.bundle.js mit
   tools/build_3d.sh (esbuild). Nur die Quelle von Hand ändern.
   ===================================================================== */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const ROOM = 4;          // halbe Zimmerbreite (Boden von -4 bis 4)
const WALL_H = 4.2;
const SNAP = .25;
const LAYOUT_V = 2;
const PX = .048;         // 1 Einheit im 2D-Zimmer (160 × 100) = so viel im 3D-Zimmer

/* Standard-Einrichtung: x, z, Drehung (in Viertelsdrehungen) */
const DEFAULT = {
  bed: [-2.6, -2.4, 0], desk: [1.6, -3.25, 0], lamp: [-3.35, .6, 0], plant: [3.3, -3.3, 0],
  ball: [1.4, 1.6, 0], radio: [-3.4, -.6, 3], rug: [0, .2, 0], shelf: [-3.55, 2.4, 3]
};

export function mount(host, api) {
  /* ---------- Grundgerüst ---------- */
  const calm = !!api.calm;
  const W = () => host.clientWidth, Hh = () => host.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  let pr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pr);
  renderer.setSize(W(), Hh());
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);
  renderer.domElement.className = "r3-canvas";
  renderer.domElement.setAttribute("aria-label", "gLiTChs Zimmer in 3D. Tippe auf den Boden, damit gLiTCh dorthin läuft.");
  renderer.domElement.setAttribute("role", "img");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#12052A");
  scene.fog = new THREE.Fog("#12052A", 16, 30);
  const camera = new THREE.PerspectiveCamera(38, W() / Hh(), .1, 100);
  camera.position.set(8.2, 7.2, 8.2);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1, 0);
  controls.enablePan = false;
  controls.enableDamping = true; controls.dampingFactor = .08;
  controls.minDistance = 7; controls.maxDistance = 15;
  controls.minPolarAngle = .55; controls.maxPolarAngle = 1.2;
  controls.minAzimuthAngle = .12; controls.maxAzimuthAngle = Math.PI / 2 - .12;
  controls.rotateSpeed = .6; controls.zoomSpeed = .7;
  controls.update();

  /* ---------- Licht ---------- */
  scene.add(new THREE.HemisphereLight("#B79CFF", "#2A1560", .9));
  const sun = new THREE.DirectionalLight("#FFE9C8", 1.5);
  sun.position.set(5, 9, 4); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 });
  sun.shadow.bias = -.0015; sun.shadow.radius = 3;
  scene.add(sun);
  const winLight = new THREE.PointLight("#7FD8FF", 6, 9, 2); winLight.position.set(0, 2.8, -3.4); scene.add(winLight);

  /* ---------- Helfer ---------- */
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .8, metalness: .05, flatShading: true }, o));
  const box = (w, h, d, m) => { const x = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); x.castShadow = true; x.receiveShadow = true; return x; };
  const cyl = (rt, rb, h, m, seg = 16) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); x.castShadow = true; x.receiveShadow = true; return x; };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  function canvasTex(w, h, draw, nearest) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    if (nearest) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; }
    t.anisotropy = 4; return t;
  }
  function svgToCanvas(svg, w, h, extraCss) {
    return new Promise(res => {
      let s = String(svg).replace(/^\s+/, "");
      s = s.replace(/<svg([^>]*)>/, (m, a) => {
        a = a.replace(/\s(width|height)="[^"]*"/g, "");
        if (!/xmlns=/.test(a)) a += ' xmlns="http://www.w3.org/2000/svg"';
        return `<svg${a} width="${w}" height="${h}">${extraCss ? `<style>${extraCss}</style>` : ""}`;
      });
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const img = new Image();
      img.onload = () => { const g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, w, h); res(c); };
      img.onerror = () => res(c);
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
    });
  }

  /* ---------- Zimmer: Boden, Wände, Fenster, Neon ---------- */
  const floorTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#5A3A86"; g.fillRect(0, 0, w, h);
    const rows = 8;
    for (let r = 0; r < rows; r++) {
      const y = r * h / rows, off = (r % 2) * 128;
      for (let x = -off; x < w; x += 256) {
        g.fillStyle = ["#62408F", "#573883", "#5E3D8B", "#53347C"][(r + x / 256 + 8) % 4 | 0];
        g.fillRect(x + 2, y + 2, 252, h / rows - 4);
      }
    }
    g.globalAlpha = .08; for (let i = 0; i < 400; i++) { g.fillStyle = Math.random() < .5 ? "#000" : "#fff"; g.fillRect(Math.random() * w, Math.random() * h, 30 + Math.random() * 60, 1); }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(2, 2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM * 2, ROOM * 2), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .75 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.name = "floor"; scene.add(floor);
  const base = box(ROOM * 2 + .3, .3, ROOM * 2 + .3, mat("#2A1560")); base.position.y = -.16; base.castShadow = false; scene.add(base);

  const wallTex = canvasTex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2E1470"); gr.addColorStop(1, "#4B2696"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalAlpha = .07; g.fillStyle = "#fff"; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 2, h);
  });
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: .9 });
  const back = box(ROOM * 2 + .3, WALL_H, .3, wallMat); at(back, 0, WALL_H / 2, -ROOM - .15); back.castShadow = false; scene.add(back);
  const left = box(.3, WALL_H, ROOM * 2, wallMat); at(left, -ROOM - .15, WALL_H / 2, 0); left.castShadow = false; scene.add(left);
  /* Neon-Leisten oben und unten */
  const neon = (c, w, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .06, d), new THREE.MeshBasicMaterial({ color: c })); return at(m, x, y, z); };
  scene.add(neon("#00E5FF", ROOM * 2, .06, 0, WALL_H - .12, -ROOM + .02), neon("#00E5FF", .06, ROOM * 2, -ROOM + .02, WALL_H - .12, 0));
  scene.add(neon("#FF2BD6", ROOM * 2, .06, 0, .1, -ROOM + .02), neon("#FF2BD6", .06, ROOM * 2, -ROOM + .02, .1, 0));
  const neonGlow = new THREE.PointLight("#FF2BD6", 2.2, 6, 2); neonGlow.position.set(-3.5, .5, -3.5); scene.add(neonGlow);

  /* Fenster mit Sternenhimmel */
  const skyTex = canvasTex(256, 192, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0B0330"); gr.addColorStop(1, "#3A1690"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${.4 + Math.random() * .6})`; const s = Math.random() < .15 ? 3 : 2; g.fillRect(Math.random() * w | 0, Math.random() * h | 0, s, s); }
    g.fillStyle = "#FFF6C8"; g.beginPath(); g.arc(196, 54, 22, 0, 7); g.fill(); g.fillStyle = "#3A1690"; g.beginPath(); g.arc(186, 48, 20, 0, 7); g.fill();
    g.fillStyle = "#1B0A3D"; for (let x = 0; x < w; x += 22) { const bh = 20 + (x * 7 % 40); g.fillRect(x, h - bh, 18, bh); g.fillStyle = "#FFC21A"; g.fillRect(x + 4, h - bh + 6, 3, 3); g.fillStyle = "#1B0A3D"; }
  });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.7), new THREE.MeshBasicMaterial({ map: skyTex }));
  at(win, 0, 2.5, -ROOM + .01); scene.add(win);
  const frameM = mat("#E9E2FF");
  [[2.6, .12, 0, .9], [2.6, .12, 0, -.9], [.12, 1.9, -1.25, 0], [.12, 1.9, 1.25, 0], [.06, 1.7, 0, 0], [2.4, .06, 0, 0]].forEach(([w, h, x, y]) => scene.add(at(box(w, h, .12, frameM), x, 2.5 + y, -ROOM + .06)));
  scene.add(at(box(2.8, .1, .35, frameM), 0, 1.56, -ROOM + .17));

  /* Neon-Schild «GLITCHLAB» */
  const signTex = canvasTex(512, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.font = "800 78px 'Bricolage Grotesque', system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = "#FF2BD6"; g.shadowBlur = 24; g.fillStyle = "#FFD6F7"; g.fillText("GLITCH", w / 2 - 60, h / 2);
    g.shadowColor = "#FFC21A"; g.fillStyle = "#FFF0B8"; g.fillText("LAB", w / 2 + 170, h / 2);
  });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .65), new THREE.MeshBasicMaterial({ map: signTex, transparent: true }));
  at(sign, -ROOM + .02, 3.25, -1.4); sign.rotation.y = Math.PI / 2; scene.add(sign);

  /* Diplome an der linken Wand */
  (api.diplomas || []).slice(0, 4).forEach((svg, k) => {
    const g = new THREE.Group();
    g.add(box(.08, .9, .72, mat(["#FFC21A", "#00E5FF", "#FF2BD6", "#3CFF7A"][k])));
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(.6, .78), new THREE.MeshBasicMaterial({ color: "#fff" }));
    pic.rotation.y = Math.PI / 2; pic.position.x = .05; g.add(pic);
    svgToCanvas(svg, 120, 156).then(c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; pic.material.map = t; pic.material.needsUpdate = true; });
    at(g, -ROOM + .05, 2.05 + (k % 2) * .05, .2 + k * .95); g.rotation.z = (k % 2 ? 1 : -1) * .03;
    scene.add(g);
  });

  const shadowTex = canvasTex(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  /* ---------- Möbel ---------- */
  const items = {}, hitboxes = [];
  function furniture(id, name, build, opts = {}) {
    const g = new THREE.Group(); build(g); g.name = id;
    g.userData = Object.assign({ id, name, spot: [0, 1.1] }, opts);
    /* unsichtbare, etwas grössere Trefferbox: so trifft man auch dünne Teile (Lampe, Tischbeine) */
    const bb = new THREE.Box3().setFromObject(g), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    const hb = new THREE.Mesh(new THREE.BoxGeometry(sz.x + .2, Math.max(.06, sz.y + (opts.flat ? 0 : .15)), sz.z + .2), new THREE.MeshBasicMaterial({ visible: false }));
    hb.position.copy(c); hb.userData.root = g; hb.userData.hit = true; g.add(hb); hitboxes.push(hb);
    scene.add(g); items[id] = g; return g;
  }
  furniture("bed", "Bett", g => {
    g.add(at(box(1.5, .35, 2.4, mat("#5B36C2")), 0, .2, 0));
    g.add(at(box(1.4, .22, 2.25, mat("#F1EAFF")), 0, .48, 0));
    g.add(at(box(1.42, .12, 1.5, mat("#8B5CFF")), 0, .62, .35));
    g.add(at(box(.9, .16, .45, mat("#FFFFFF")), 0, .66, -.82));
    g.add(at(box(1.5, .95, .12, mat("#5B36C2")), 0, .5, -1.18));
    g.add(at(box(.15, .06, 1.45, mat("#FFC21A")), -.45, .69, .35));
  }, { spot: [.0, 1.65], act: "bed" });
  let screenMat;
  const codeTex = canvasTex(256, 160, () => {});
  function drawCode(t) {
    const c = codeTex.image, g = c.getContext("2d");
    g.fillStyle = "#081A2E"; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 9; i++) { const y = 10 + i * 16, len = 40 + ((i * 53 + Math.floor(t * 3)) % 150); g.fillStyle = ["#3CFF7A", "#00E5FF", "#FF2BD6", "#FFC21A"][(i + Math.floor(t)) % 4]; g.fillRect(14 + (i % 3) * 12, y, len, 6); }
    if (Math.floor(t * 2) % 2) { g.fillStyle = "#fff"; g.fillRect(200, 140, 10, 10); }
    codeTex.needsUpdate = true;
  }
  furniture("desk", "Schreibtisch", g => {
    const wood = mat("#7A4A2A");
    g.add(at(box(2, .1, .9, wood), 0, 1, 0));
    [[-.9, -.38], [.9, -.38], [-.9, .38], [.9, .38]].forEach(([x, z]) => g.add(at(box(.08, 1, .08, wood), x, .5, z)));
    g.add(at(box(.9, .6, .06, mat("#1B0A3D")), .1, 1.42, -.2));
    screenMat = new THREE.MeshBasicMaterial({ map: codeTex });
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(.82, .52), screenMat); at(sc, .1, 1.42, -.165); g.add(sc);
    g.add(at(box(.12, .14, .12, mat("#1B0A3D")), .1, 1.11, -.2));
    g.add(at(box(.6, .03, .22, mat("#E9E2FF")), .1, 1.065, .15));
    g.add(at(cyl(.08, .07, .18, mat("#FF2BD6")), -.7, 1.14, .1));
    const chair = new THREE.Group(); chair.add(at(box(.6, .08, .6, mat("#FF2BD6")), 0, .6, 0), at(box(.6, .7, .08, mat("#FF2BD6")), 0, .95, .3), at(cyl(.04, .04, .55, mat("#999")), 0, .3, 0), at(cyl(.3, .3, .04, mat("#666")), 0, .03, 0));
    chair.position.set(.1, 0, .95); g.add(chair);
  }, { spot: [.1, 1.05], act: "desk" });
  let lampLight, lampShade;
  furniture("lamp", "Stehlampe", g => {
    g.add(at(cyl(.28, .32, .06, mat("#1B0A3D")), 0, .03, 0));
    g.add(at(cyl(.035, .035, 2.1, mat("#E9E2FF")), 0, 1.08, 0));
    lampShade = cyl(.25, .42, .5, mat("#FFC21A", { emissive: "#FFB000", emissiveIntensity: .9 }), 20); at(lampShade, 0, 2.25, 0); g.add(lampShade);
    lampLight = new THREE.PointLight("#FFC867", 9, 8, 1.6); lampLight.position.set(0, 1.9, 0); lampLight.castShadow = false; g.add(lampLight);
  }, { spot: [.75, .3], act: "lamp" });
  let plantLeaves;
  furniture("plant", "Pflanze", g => {
    g.add(at(cyl(.32, .24, .55, mat("#C8553D")), 0, .28, 0));
    g.add(at(cyl(.3, .3, .06, mat("#3B2416")), 0, .55, 0));
    plantLeaves = new THREE.Group(); plantLeaves.position.y = .55;
    const lm = mat("#3CFF7A", { color: "#2FBF5E" });
    for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(.16, .9, 5), lm); l.castShadow = true; const a = i / 7 * Math.PI * 2; l.position.set(Math.cos(a) * .12, .42, Math.sin(a) * .12); l.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); plantLeaves.add(l); }
    plantLeaves.add(at(new THREE.Mesh(new THREE.ConeGeometry(.18, 1.1, 5), lm), 0, .55, 0));
    g.add(plantLeaves);
  }, { spot: [-.4, .8], act: "plant" });
  furniture("ball", "Ball", g => {
    const tex = canvasTex(128, 64, (c, w, h) => { c.fillStyle = "#FF2BD6"; c.fillRect(0, 0, w, h); c.fillStyle = "#FFC21A"; c.fillRect(0, 22, w, 20); c.fillStyle = "#fff"; c.fillRect(0, 28, w, 6); });
    const b = new THREE.Mesh(new THREE.SphereGeometry(.32, 20, 14), new THREE.MeshStandardMaterial({ map: tex, roughness: .5 })); b.castShadow = true; b.position.y = .32; b.name = "ballMesh"; g.add(b);
  }, { spot: [-.6, .1], act: "ball", round: true });
  let radioCone;
  furniture("radio", "Musikbox", g => {
    g.add(at(box(.7, 1.1, .6, mat("#2E1470")), 0, .55, 0));
    radioCone = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .04, 20), mat("#00E5FF", { emissive: "#00E5FF", emissiveIntensity: .4 })); radioCone.rotation.x = Math.PI / 2; at(radioCone, 0, .72, .31); g.add(radioCone);
    const small = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .04, 16), mat("#FF2BD6", { emissive: "#FF2BD6", emissiveIntensity: .4 })); small.rotation.x = Math.PI / 2; at(small, 0, .28, .31); g.add(small);
  }, { spot: [.8, .2], act: "radio" });
  furniture("rug", "Teppich", g => {
    const tex = canvasTex(256, 256, (c, w) => { const r = w / 2; ["#FF2BD6", "#8B5CFF", "#00E5FF", "#8B5CFF", "#FFC21A"].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(r, r, r - i * 24, 0, 7); c.fill(); }); });
    const m = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.y = .012; m.receiveShadow = true; g.add(m);
  }, { spot: [0, 0], act: "rug", flat: true });
  furniture("shelf", "Regal", g => {
    const wood = mat("#5C3A1E");
    g.add(at(box(1.6, 1.8, .06, mat("#4A2A8A")), 0, .9, -.2), at(box(.06, 1.8, .45, mat("#4A2A8A")), -.77, .9, 0), at(box(.06, 1.8, .45, mat("#4A2A8A")), .77, .9, 0));
    [.35, .95, 1.55].forEach(y => g.add(at(box(1.5, .06, .4, wood), 0, y, .02)));
    ["#FF2BD6", "#00E5FF", "#FFC21A", "#3CFF7A", "#8B5CFF", "#FF7A00"].forEach((c, i) => g.add(at(box(.12, .42 - (i % 3) * .05, .32, mat(c)), -.6 + i * .15, .6 - (i % 3) * .025, .05)));
    g.add(at(new THREE.Mesh(new THREE.TorusKnotGeometry(.14, .05, 48, 8), mat("#FFC21A", { metalness: .6, roughness: .3 })), .4, 1.25, .05));
    g.add(at(box(.5, .3, .3, mat("#00E5FF")), .3, 1.73, .05));
  }, { spot: [.9, .3], act: "shelf" });

  /* ---------- Möbel aus dem 2D-Zimmer als Pappaufsteller ----------
     stand = steht am Boden und dreht sich zur Kamera · wall = hängt an der Wand
     floor = liegt am Boden (Teppich) · ceil = hängt oben im Raum (Decke) */
  const cuts = []; let cutN = 0;
  const TYPE = { wand: "wall", teppich: "floor", decke: "ceil" };
  const START = { links: [-1.1, -2.5], rechts: [2.7, .3], deko: [2.6, 2.5], teppich: [1.7, 1.2], wand: ["back", 2.55], decke: [.6, .6] };
  function cutTex(it) {
    const [bx, by, bw, bh] = it.box, sc = 8;
    const svg = `<svg viewBox="${bx - 1} ${by - 1} ${bw + 2} ${bh + 2}" shape-rendering="crispEdges">${it.svg}</svg>`;
    return svgToCanvas(svg, Math.round((bw + 2) * sc), Math.round((bh + 2) * sc)).then(c => {
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
    });
  }
  function wallPlace(g, wall, pos) {
    const w = g.userData.w, lim = ROOM - w / 2 - .1, y = THREE.MathUtils.clamp(g.userData.wy || 2.3, g.userData.h / 2 + .3, WALL_H - g.userData.h / 2 - .2);
    g.userData.wall = wall; g.userData.wy = y;
    const off = (g.userData.d || .08) / 2 + .02, yb = y - g.userData.h / 2;   // Bild-Unterkante
    if (wall === "left") { g.position.set(-ROOM + off, yb, THREE.MathUtils.clamp(pos, -lim, lim)); g.rotation.y = Math.PI / 2; }
    else { g.position.set(THREE.MathUtils.clamp(pos, -lim, lim), yb, -ROOM + off); g.rotation.y = 0; }
  }
  /* ---------- Aus dem Pixelbild ein 3D-Modell machen ----------
     Jedes Pixel wird eine Säule aus Klötzchen (Voxel). Die Form bestimmt, wie die Säule nach hinten
     und vorne abgerundet wird: box = eckig, cyl = rund wie eine Kanne (seitlich abgerundet),
     round = rund wie ein Ball (auf allen Seiten abgerundet), flat = ganz dünn (Bilder, Teppiche).
     dp = Tiefe in Pixeln des 2D-Zimmers, r = wie stark abgerundet (0 bis 1). */
  const SHAPES = {
    /* Links (grosse Möbel) */
    bett: ["box", 30], ofen: ["box", 30], schrank: ["box", 22], werkbank: ["box", 24], thron: ["box", 34, .25],
    hr_festmahl: ["box", 30], hr_ms_podest: ["box", 24], hr_staffelei: ["box", 12], gr_bananen: ["round", 34, .55],
    gr_haengematte: ["box", 22, .3], gr_lavakamin: ["box", 26], gr_schlitten: ["box", 22], ar_kloetzchenbaum: ["round", 36, .6],
    /* Rechts */
    geranien: ["box", 18, .2], alphorn: ["cyl", 10, .6], milch: ["cyl", 20, .85], fondue: ["cyl", 40, .95], urne: ["box", 24],
    globus: ["round", 30, .9], hr_bueste: ["cyl", 24, .75], hr_monstera: ["round", 34, .6], hr_ms_tafel: ["box", 8],
    hr_testmonitor: ["box", 14], gr_magmar: ["round", 28, .8], gr_papagei: ["cyl", 14, .6], gr_schneemann: ["round", 36, .9],
    ar_wochenplan: ["box", 8],
    /* Deko (kleine Gegenstände) */
    trychel: ["cyl", 18, .8], laterne: ["box", 14, .3], holzkuh: ["box", 8, .5], eiffel: ["box", 16, .3], postauto: ["box", 12, .3],
    hr_amphore: ["cyl", 22, .95], hr_kaktus: ["cyl", 20, .9], hr_lavalampe: ["cyl", 16, .9], hr_schneekugel: ["round", 24, .95],
    hr_turm: ["box", 18], hr_zeitung: ["box", 24, .1], gr_goldfrucht: ["cyl", 20, .8], gr_iglulicht: ["round", 22, .9],
    gr_rentier: ["box", 10, .4], gr_vitrine: ["box", 20], ar_jon: ["round", 26, .7],
    /* Wand */
    fenster: ["flat", 3], kuckuck: ["box", 8, .2], scherenschnitt: ["flat", 2], fahne: ["flat", 1], europakarte: ["flat", 1.5],
    zahnraduhr: ["box", 6, .3], bundeshausposter: ["flat", 1], hr_bigben: ["box", 6, .2], hr_kiplakat: ["flat", 1], hr_pinnwand: ["flat", 3],
    gr_ignisposter: ["flat", 1], gr_maske: ["round", 8, .6], gr_nordfenster: ["flat", 3], ar_kuhglocke: ["cyl", 10, .7],
    /* Decke */
    lampe: ["cyl", 40, .95], girlande: ["flat", 2], herzen: ["box", 4, .3], gondel: ["box", 16, .3], sterne: ["flat", 3],
    gr_glutkette: ["flat", 3], gr_lianen: ["box", 6, .4], gr_polarkette: ["flat", 3], hr_spots: ["box", 14, .3], ar_planeten: ["round", 30, .5]
  };
  /* Unbekannte Möbel (z. B. aus hochgeladenen Modulen): nach Name und Platz raten */
  function shapeOf(it) {
    if (SHAPES[it.id]) return SHAPES[it.id];
    const n = String(it.n || "").toLowerCase(), bw = it.box[2];
    if (it.slot === "teppich" || /teppich|matte|boden|fell/.test(n)) return ["flat", 1];
    if (/kugel|ball|globus|plüsch|pluesch|tier|pflanze|baum|busch|strauch|kissen|kopf|monster/.test(n)) return ["round", Math.round(bw * .8), .8];
    if (/kanne|vase|amphore|lampe|säule|saeule|turm|flasche|topf|glas|becher|tasse|fass|trommel|dose/.test(n)) return ["cyl", Math.round(bw * .8), .85];
    if (/poster|plakat|bild|karte|fahne|flagge|schnitt|tafel|monitor|bildschirm|fenster|kette|girlande|spiegel|wand/.test(n)) return ["flat", 2];
    if (/uhr|glocke|maske|schild|wappen/.test(n)) return ["box", 8, .3];
    if (it.slot === "wand") return ["flat", 3];
    if (it.slot === "decke") return ["box", Math.round(bw * .3), .3];
    return ["box", Math.round(bw * (it.slot === "deko" ? .45 : .6)), .1];
  }

  async function pixelModel(it, w, h, d, shape, round) {
    const [bx, by, bw, bh] = it.box, sc = Math.min(3, 96 / Math.max(bw + 2, bh + 2));
    const W = Math.max(2, Math.round((bw + 2) * sc)), H = Math.max(2, Math.round((bh + 2) * sc));
    const svg = `<svg viewBox="${bx - 1} ${by - 1} ${bw + 2} ${bh + 2}" shape-rendering="crispEdges">${it.svg}</svg>`;
    const c = await svgToCanvas(svg, W, H);
    const px = c.getContext("2d").getImageData(0, 0, W, H).data;
    const mask = new Uint8Array(W * H); let filled = 0;
    for (let i = 0; i < W * H; i++) if (px[i * 4 + 3] > 110) { mask[i] = 1; filled++; }
    const grp = new THREE.Group();
    if (!filled) return grp;
    /* Abstand jedes Pixels zum Rand (für die Rundung) */
    const BIG = 1e5, dist = new Float32Array(W * H).fill(BIG);
    for (let i = 0; i < W * H; i++) if (!mask[i]) dist[i] = 0;
    const relax = (x, y, i) => { let m = dist[i]; const t = (xx, yy, wgt) => { const v = (xx < 0 || yy < 0 || xx >= W || yy >= H) ? wgt : dist[yy * W + xx] + wgt; if (v < m) m = v; }; t(x - 1, y, 3); t(x + 1, y, 3); t(x, y - 1, 3); t(x, y + 1, 3); t(x - 1, y - 1, 4); t(x + 1, y - 1, 4); t(x - 1, y + 1, 4); t(x + 1, y + 1, 4); dist[i] = m; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (mask[i]) relax(x, y, i); }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (mask[i]) relax(x, y, i); }
    const distX = new Float32Array(W * H);
    for (let y = 0; y < H; y++) { let run = 0; for (let x = 0; x < W; x++) { const i = y * W + x; run = mask[i] ? run + 1 : 0; distX[i] = run; } run = 0; for (let x = W - 1; x >= 0; x--) { const i = y * W + x; run = mask[i] ? run + 1 : 0; if (run < distX[i]) distX[i] = run; } }
    let maxD = 0, maxDX = 0; for (let i = 0; i < W * H; i++) { if (dist[i] > maxD) maxD = dist[i]; if (distX[i] > maxDX) maxDX = distX[i]; }
    /* Klötzchen: D Scheiben in der Tiefe */
    const sx = w / W, sy = h / H;
    const D = shape === "flat" ? 1 : THREE.MathUtils.clamp(Math.round(d / sx), 2, 28), sz = d / D;
    const Emax = round * (shape === "cyl" ? maxDX : maxD / 3);
    const solid = new Uint8Array(W * H * D);
    for (let z = 0; z < D; z++) {
      const t = D === 1 ? 0 : (z / (D - 1)) * 2 - 1, e = shape === "box" || shape === "flat" ? 0 : Emax * (1 - Math.sqrt(Math.max(0, 1 - t * t)));
      for (let i = 0; i < W * H; i++) { if (!mask[i]) continue; const dd = shape === "cyl" ? distX[i] : dist[i] / 3; if (e === 0 || dd > e + .01) solid[z * W * H + i] = 1; }
    }
    const at3 = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < W && y < H && z < D && solid[z * W * H + y * W + x];
    const pos = [], nor = [], col = [], tmp = new THREE.Color();
    const colorOf = (i, k) => { tmp.setRGB(px[i * 4] / 255, px[i * 4 + 1] / 255, px[i * 4 + 2] / 255, THREE.SRGBColorSpace); const add = k > 1 ? .03 : 0; return [Math.min(1, tmp.r * k + add), Math.min(1, tmp.g * k + add), Math.min(1, tmp.b * k + add)]; };
    const keyOf = j => px[j * 4] << 16 | px[j * 4 + 1] << 8 | px[j * 4 + 2];
    const X = x => -w / 2 + x * sx, Y = y => h - y * sy, Z = z => -d / 2 + z * sz;
    const quad = (a, b, cc, dd, n, rgb) => { pos.push(...a, ...b, ...cc, ...a, ...cc, ...dd); for (let i = 0; i < 6; i++) { nor.push(...n); col.push(...rgb); } };
    /* Flächen zeichnen und gleichfarbige Nachbarn zu einem Streifen zusammenfassen */
    const DIRS = [
      { n: [0, 0, 1], k: 1, nb: [0, 0, 1], q: (x, y, z, L) => [[X(x), Y(y + 1), Z(z + 1)], [X(x + L), Y(y + 1), Z(z + 1)], [X(x + L), Y(y), Z(z + 1)], [X(x), Y(y), Z(z + 1)]] },
      { n: [0, 0, -1], k: .9, nb: [0, 0, -1], q: (x, y, z, L) => [[X(x + L), Y(y + 1), Z(z)], [X(x), Y(y + 1), Z(z)], [X(x), Y(y), Z(z)], [X(x + L), Y(y), Z(z)]] },
      { n: [0, 1, 0], k: 1.12, nb: [0, -1, 0], q: (x, y, z, L) => [[X(x), Y(y), Z(z + 1)], [X(x + L), Y(y), Z(z + 1)], [X(x + L), Y(y), Z(z)], [X(x), Y(y), Z(z)]] },
      { n: [0, -1, 0], k: .6, nb: [0, 1, 0], q: (x, y, z, L) => [[X(x), Y(y + 1), Z(z)], [X(x + L), Y(y + 1), Z(z)], [X(x + L), Y(y + 1), Z(z + 1)], [X(x), Y(y + 1), Z(z + 1)]] }
    ];
    for (const dir of DIRS) for (let z = 0; z < D; z++) for (let y = 0; y < H; y++) {
      let x = 0;
      while (x < W) {
        const i = y * W + x;
        if (!at3(x, y, z) || at3(x + dir.nb[0], y + dir.nb[1], z + dir.nb[2])) { x++; continue; }
        const key = keyOf(i); let L = 1;
        while (x + L < W) { if (!at3(x + L, y, z) || at3(x + L + dir.nb[0], y + dir.nb[1], z + dir.nb[2]) || keyOf(y * W + x + L) !== key) break; L++; }
        const [a, b, cc, dd] = dir.q(x, y, z, L); quad(a, b, cc, dd, dir.n, colorOf(i, dir.k)); x += L;
      }
    }
    /* Seitenflächen links/rechts: Streifen entlang y */
    for (const sgn of [-1, 1]) for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      let y = 0;
      while (y < H) {
        const i = y * W + x;
        if (!at3(x, y, z) || at3(x + sgn, y, z)) { y++; continue; }
        const key = keyOf(i); let L = 1;
        while (y + L < H) { if (!at3(x, y + L, z) || at3(x + sgn, y + L, z) || keyOf((y + L) * W + x) !== key) break; L++; }
        const xx = X(sgn > 0 ? x + 1 : x), rgb = colorOf(i, .8);
        if (sgn > 0) quad([xx, Y(y + L), Z(z + 1)], [xx, Y(y + L), Z(z)], [xx, Y(y), Z(z)], [xx, Y(y), Z(z + 1)], [1, 0, 0], rgb);
        else quad([xx, Y(y + L), Z(z)], [xx, Y(y + L), Z(z + 1)], [xx, Y(y), Z(z + 1)], [xx, Y(y), Z(z)], [-1, 0, 0], rgb);
        y += L;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: .02 }));
    mesh.castShadow = shape !== "flat"; mesh.receiveShadow = true; mesh.userData.cutPart = true; grp.add(mesh);
    return grp;
  }

  function addCut(itemId, place) {
    const it = (api.roomItems || []).find(x => x.id === itemId); if (!it || !it.box) return null;
    const [, , bw, bh] = it.box, w = (bw + 2) * PX, h0 = (bh + 2) * PX, type = TYPE[it.slot] || "stand";
    const [shape, dp, round = 0] = shapeOf(it), d = Math.max(.03, dp * PX);
    const g = new THREE.Group(); g.name = "cut_" + (++cutN);
    const holder = new THREE.Group(); g.add(holder);
    /* Teppiche sind im 2D-Zimmer schräg von vorne gezeichnet: flach hinlegen und etwas «aufziehen» */
    const h = h0;
    if (type === "floor") { holder.rotation.x = -Math.PI / 2; holder.position.set(0, d / 2 + .012, h0 / 2 * Math.max(1, w * .6 / h0)); holder.scale.set(1, Math.max(1, w * .6 / h0), 1); }
    else if (type === "ceil") { holder.position.y = WALL_H - .12 - h; }
    /* unsichtbare Trefferbox */
    const hb = new THREE.Mesh(type === "floor" ? new THREE.BoxGeometry(w, .08, Math.max(h0, w * .6)) : new THREE.BoxGeometry(w + .1, h + .1, Math.max(d, .2) + .1), new THREE.MeshBasicMaterial({ visible: false }));
    hb.position.y = type === "floor" ? .04 : type === "ceil" ? WALL_H - .12 - h / 2 : h / 2; hb.userData.root = g; hb.userData.hit = true; g.add(hb);
    if (type === "ceil") { const cord = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .14), mat("#E9E2FF")); cord.position.y = WALL_H - .07; g.add(cord); }
    g.userData = { id: g.name, item: it.id, name: it.n, cut: true, type, flat: type === "floor", act: "cut", w, h, d };
    pixelModel(it, w, h, d, shape, round).then(m => { holder.add(m); if (selected === g) highlight(g, true); });
    scene.add(g); cuts.push(g); hitboxes.push(hb);
    const pl = place || START[it.slot] || [0, 2];
    if (type === "wall") { g.userData.wy = pl.wy; wallPlace(g, pl.wall || pl[0] || "back", pl.pos ?? pl[1] ?? 0); }
    else { g.position.set(pl.x ?? pl[0], 0, pl.z ?? pl[1]); g.rotation.y = pl.r != null ? pl.r : (type === "floor" ? 0 : Math.PI / 4); }
    return g;
  }
  function removeCut(g) {
    const i = cuts.indexOf(g); if (i < 0) return;
    cuts.splice(i, 1); const hb = hitboxes.findIndex(h => h.userData.root === g); if (hb >= 0) hitboxes.splice(hb, 1);
    scene.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
  }
  /* freier Platz am Boden: möglichst weit weg von allem anderen */
  function freeSpot(pref, minD) {
    const others = Object.values(items).filter(g => !g.userData.flat).map(g => [g.position.x, g.position.z]).concat(cuts.filter(g => g.userData.type !== "wall").map(g => [g.position.x, g.position.z]));
    const ok = (x, z) => others.every(([ox, oz]) => Math.hypot(ox - x, oz - z) >= minD);
    if (pref && ok(pref[0], pref[1])) return pref;
    let best = null, bestD = -1;
    for (let x = -3; x <= 3; x += .5) for (let z = -3; z <= 3.2; z += .5) {
      const d = Math.min(...others.map(([ox, oz]) => Math.hypot(ox - x, oz - z)), 9) - Math.hypot(x - (pref ? pref[0] : 0), z - (pref ? pref[1] : 0)) * .05;
      if (d > bestD) { bestD = d; best = [x, z]; }
    }
    return best || pref || [0, 2];
  }
  /* Laufziel vor einem Pappaufsteller */
  function cutSpot(g) {
    const u = g.userData, p = g.position;
    if (u.type === "wall") return u.wall === "left" ? [-ROOM + 1.1, p.z] : [p.x, -ROOM + 1.1];
    if (u.type === "floor" || u.type === "ceil") return [p.x + .3, p.z + .3];
    return [p.x + .6, p.z + .9];
  }

  /* ---------- Einrichtung laden und speichern ---------- */
  const LKEY = "gl2.room3d." + (api.kidId || "x");
  function startCuts() {   // die Möbel, die im 2D-Zimmer gerade stehen
    Object.entries(api.equipped || {}).forEach(([slot, id]) => { if (id) addCut(id); });
  }
  function applyLayout(L) {
    Object.entries(items).forEach(([id, g]) => { const p = (L && L.items && L.items[id]) || DEFAULT[id]; if (!p) return; g.position.set(p[0], 0, p[1]); g.rotation.y = -(p[2] || 0) * Math.PI / 2; });
    cuts.slice().forEach(removeCut);
    if (L && Array.isArray(L.cuts)) L.cuts.forEach(c => { if ((api.roomItems || []).some(x => x.id === c.item && x.open)) addCut(c.item, c); });
    else startCuts();
  }
  let layout = api.layout && api.layout.v === LAYOUT_V ? api.layout : null;   // aus dem Konto
  if (!layout) try { const raw = JSON.parse(localStorage.getItem(LKEY) || "null"); if (raw && raw.v === LAYOUT_V) layout = raw; else if (raw && raw.items) layout = { items: raw.items }; } catch (e) { /* egal */ }
  applyLayout(layout);
  const saveLayout = () => {
    const L = {}; Object.entries(items).forEach(([id, g]) => { L[id] = [g.position.x, g.position.z, ((Math.round(-g.rotation.y / (Math.PI / 2)) % 4) + 4) % 4]; });
    const C = cuts.map(g => g.userData.type === "wall" ? { item: g.userData.item, wall: g.userData.wall, pos: g.userData.wall === "left" ? g.position.z : g.position.x, wy: g.userData.wy } : { item: g.userData.item, x: g.position.x, z: g.position.z, r: g.rotation.y });
    const out = { v: LAYOUT_V, items: L, cuts: C };
    if (api.readOnly) return;
    try { localStorage.setItem(LKEY, JSON.stringify(out)); } catch (e) { /* egal */ }
    api.onLayout && api.onLayout(out);
  };

  /* ---------- gLiTCh als Papierfigur ---------- */
  const TEX = 288;
  const STYLE = ".gc{transform:translate(-.6px,0);opacity:.8}.gm{transform:translate(.6px,0);opacity:.8}.gp,.gsl{display:none}";
  const STYLE_GLITCH = ".gc{transform:translate(-1.6px,0);opacity:.95}.gm{transform:translate(1.6px,.3px);opacity:.95}.gp{display:inline}.gsl{display:none}";
  const gMat = new THREE.SpriteMaterial({ transparent: true, alphaTest: .05, opacity: 0 });
  const glitch = new THREE.Sprite(gMat); glitch.center.set(.5, .06); glitch.scale.set(1.7, 1.7, 1);
  const gRoot = new THREE.Group(); gRoot.add(glitch); scene.add(gRoot); gRoot.position.set(1.2, 0, 1.6);
  const gShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .7), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  gShadow.rotation.x = -Math.PI / 2; gShadow.position.y = .015; gRoot.add(gShadow);
  const faces = {};
  async function face(mood, variant = "") {
    const key = mood + variant; if (faces[key]) return faces[key];
    let svg = api.svg(mood);
    if (variant === "talk") svg = api.talkSvg ? api.talkSvg(svg) : svg;
    faces[key] = await svgToCanvas(svg, TEX, TEX, variant === "glitch" ? STYLE_GLITCH : STYLE);
    return faces[key];
  }
  let moodNow = "happy", faceKey = "";
  const texs = {};
  function texOf(k, c) {
    if (texs[k]) return texs[k];
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.wrapS = THREE.RepeatWrapping;
    return (texs[k] = t);
  }
  function applyFacing(t) { t.repeat.x = facing; t.offset.x = facing < 0 ? 1 : 0; }
  async function setFace(mood, variant = "") {
    const k = mood + variant; if (k === faceKey) return; faceKey = k;
    const c = await face(mood, variant); if (faceKey !== k) return;
    const t = texOf(k, c); applyFacing(t);
    const first = !gMat.map; gMat.map = t; gMat.opacity = 1; if (first) gMat.needsUpdate = true;
  }
  function setMood(m) { moodNow = m; setFace(m); }
  let facing = 1;
  function faceDir(d) { if (d === facing) return; facing = d; if (gMat.map) applyFacing(gMat.map); }
  ["happy", "sleep", "cool", "love", "wink", "shock"].forEach(m => face(m));
  setMood("happy");

  /* ---------- Sprechblase über gLiTCh ---------- */
  const bubble = document.createElement("p"); bubble.className = "r3-say"; bubble.setAttribute("role", "status"); bubble.hidden = true; host.appendChild(bubble);
  let bubbleT = null;
  function say(text, key, mood) {
    bubble.textContent = text; bubble.hidden = false; bubble.classList.remove("pop"); void bubble.offsetWidth; bubble.classList.add("pop");
    if (mood) setMood(mood);
    api.speak && api.speak(text, key);
    clearTimeout(bubbleT);
    bubbleT = setTimeout(function hide() { if (api.isSpeaking && api.isSpeaking()) { bubbleT = setTimeout(hide, 600); return; } bubble.hidden = true; if (mood && state.act !== "bed") setMood("happy"); }, 2600 + text.length * 45);
  }

  /* ---------- Bewegung und Aktionen ---------- */
  const state = { target: null, then: null, act: null, actT: 0, dance: false, jump: 0, kick: null };
  const ballV = new THREE.Vector2();
  function walkTo(x, z, then) {
    if (state.act === "bed") wakeUp();
    const lim = ROOM - .45;
    state.target = new THREE.Vector2(THREE.MathUtils.clamp(x, -lim, lim), THREE.MathUtils.clamp(z, -lim, lim));
    state.then = then || null;
  }
  function spotOf(g) {
    const [sx, sz] = g.userData.spot, a = g.rotation.y;
    return [g.position.x + sx * Math.cos(a) + sz * Math.sin(a), g.position.z - sx * Math.sin(a) + sz * Math.cos(a)];
  }
  function wakeUp() { state.act = null; gRoot.position.y = 0; zzz.visible = false; setMood("happy"); }

  /* Zzz beim Schlafen */
  const zTex = canvasTex(64, 64, (g) => { g.font = "800 46px sans-serif"; g.fillStyle = "#00E5FF"; g.textAlign = "center"; g.fillText("Z", 32, 48); });
  const zzz = new THREE.Group(); for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true })); s.scale.setScalar(.3 + i * .1); zzz.add(s); }
  zzz.visible = false; scene.add(zzz);
  /* Musiknoten */
  const nTex = canvasTex(64, 64, (g) => { g.font = "800 50px sans-serif"; g.fillStyle = "#FFC21A"; g.textAlign = "center"; g.fillText("♪", 32, 50); });
  const notes = new THREE.Group(); for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: nTex, transparent: true })); s.scale.setScalar(.35); notes.add(s); }
  notes.visible = false; scene.add(notes);
  /* Wassertropfen */
  const drops = new THREE.Group(); for (let i = 0; i < 8; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.04, 6, 4), new THREE.MeshBasicMaterial({ color: "#7FD8FF" })); drops.add(d); }
  drops.visible = false; scene.add(drops); let dropT = 0;

  /* Musik: kleine Chiptune-Melodie */
  let music = null;
  function toggleMusic() {
    if (music) { music.stop(); music = null; state.dance = false; notes.visible = false; radioCone.material.emissiveIntensity = .4; return false; }
    const ac = api.audio && api.audio(); if (!ac) return false;
    const out = ac.createGain(); out.gain.value = .07; out.connect(ac.destination);
    const mel = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1046, 988, 784, 659, 587];
    const bass = [131, 131, 175, 175, 147, 147, 196, 196];
    let step = 0, next = ac.currentTime + .05, alive = true;
    const tick = () => {
      if (!alive) return;
      while (next < ac.currentTime + .25) {
        const o = ac.createOscillator(), g = ac.createGain(); o.type = "square"; o.frequency.value = mel[step % mel.length];
        g.gain.setValueAtTime(.5, next); g.gain.exponentialRampToValueAtTime(.01, next + .17); o.connect(g); g.connect(out); o.start(next); o.stop(next + .18);
        if (step % 2 === 0) { const b = ac.createOscillator(), bg = ac.createGain(); b.type = "triangle"; b.frequency.value = bass[(step / 2) % bass.length]; bg.gain.setValueAtTime(.9, next); bg.gain.exponentialRampToValueAtTime(.01, next + .35); b.connect(bg); bg.connect(out); b.start(next); b.stop(next + .36); }
        step++; next += .19;
      }
      music && (music.t = setTimeout(tick, 80));
    };
    music = { stop() { alive = false; clearTimeout(music && music.t); try { out.disconnect(); } catch (e) { /* egal */ } } };
    tick(); state.dance = true; notes.visible = true; radioCone.material.emissiveIntensity = 1.4;
    return true;
  }

  const ACTS = {
    bed() { state.act = "bed"; const b = items.bed; gRoot.position.set(b.position.x, .62, b.position.z + .1 * Math.cos(b.rotation.y)); setMood("sleep"); zzz.visible = true; say(api.lines.r3_bed, "r3_bed"); },
    desk() { state.actT = 6; setMood("cool"); say(api.lines.r3_desk, "r3_desk", "cool"); },
    lamp() { const on = lampLight.intensity < 1; lampLight.intensity = on ? 9 : 0; lampShade.material.emissiveIntensity = on ? .9 : 0; say(on ? api.lines.r3_lamp_on : api.lines.r3_lamp_off, on ? "r3_lamp_on" : "r3_lamp_off", on ? "happy" : "shock"); },
    plant() { const s = Math.min(1.8, plantLeaves.scale.y + .15); plantLeaves.scale.set(1 + (s - 1) * .5, s, 1 + (s - 1) * .5); drops.visible = true; dropT = 1.2; say(api.lines.r3_plant, "r3_plant", "love"); },
    ball() { const a = Math.random() * Math.PI * 2, b = items.ball; const dx = b.position.x - gRoot.position.x, dz = b.position.z - gRoot.position.z, l = Math.hypot(dx, dz) || 1; ballV.set(dx / l * 4 + Math.cos(a), dz / l * 4 + Math.sin(a)); state.jump = .5; say(api.lines.r3_ball, "r3_ball", "shock"); },
    radio() { const on = toggleMusic(); if (on) say(api.lines.r3_radio, "r3_radio", "love"); else say(api.lines.r3_radio_off, "r3_radio_off", "wink"); },
    rug() { state.jump = .6; say(api.lines.r3_rug, "r3_rug", "happy"); },
    shelf() { say(api.lines.r3_shelf, "r3_shelf", "cool"); }
  };

  /* ---------- Antippen und Ziehen ---------- */
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  let edit = false, selected = null, drag = null, down = null;
  function setPtr(e) { const r = renderer.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera); }
  const pickItem = () => { const hits = ray.intersectObjects(hitboxes, false); if (!hits.length) return null; const solid = hits.find(h => !h.object.userData.root.userData.flat); return (solid || hits[0]).object.userData.root; };
  const pickGlitch = () => ray.intersectObject(glitch).length > 0;
  function highlight(g, on) { if (!g) return; if (g.userData.cut) { g.traverse(o => { if (o.userData.cutPart && o.material.emissive) { o.material.emissive.set(on ? "#8B5CFF" : "#000000"); o.material.emissiveIntensity = on ? .45 : 0; } }); return; } g.traverse(o => { if (o.isMesh && !o.userData.hit && o.material && "emissive" in o.material) { if (on) { o.userData.em = o.userData.em ?? o.material.emissive.getHex(); o.userData.ei = o.userData.ei ?? o.material.emissiveIntensity; o.material = o.material.clone(); o.material.emissive.set("#8B5CFF"); o.material.emissiveIntensity = .55; } else if (o.userData.em != null) { o.material.emissive.setHex(o.userData.em); o.material.emissiveIntensity = o.userData.ei; } } }); }
  function select(g) { if (selected === g) return; highlight(selected, false); selected = g; highlight(g, true); api.onSelect && api.onSelect(g ? { name: g.userData.name, cut: !!g.userData.cut, wall: g.userData.type === "wall" } : null); }

  const el = renderer.domElement;
  el.addEventListener("pointerdown", e => {
    down = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (!edit) return;
    setPtr(e); const g = pickItem();
    if (g) { select(g); controls.enabled = false; if (ray.ray.intersectPlane(floorPlane, hit)) drag = { g, dx: g.position.x - hit.x, dz: g.position.z - hit.z }; el.setPointerCapture(e.pointerId); }
  });
  el.addEventListener("pointermove", e => {
    if (!drag) return; setPtr(e);
    if (!ray.ray.intersectPlane(floorPlane, hit)) return;
    const lim = ROOM - .5, sn = v => Math.round(v / SNAP) * SNAP;
    if (drag.g.userData.type === "wall") { const dl = hit.x + ROOM, db = hit.z + ROOM; wallPlace(drag.g, dl < db ? "left" : "back", sn(dl < db ? hit.z : hit.x)); return; }
    drag.g.position.x = THREE.MathUtils.clamp(sn(hit.x + drag.dx), -lim, lim);
    drag.g.position.z = THREE.MathUtils.clamp(sn(hit.z + drag.dz), -lim, lim);
  });
  el.addEventListener("pointerup", e => {
    if (drag) { drag = null; controls.enabled = true; try { el.releasePointerCapture(e.pointerId); } catch (err) { /* egal */ } return; }
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), quick = performance.now() - down.t < 450;
    down = null;
    if (moved > 10 || !quick) return;      // war ein Drehen der Kamera
    setPtr(e);
    if (edit) { const g = pickItem(); select(g); return; }
    if (pickGlitch()) { state.jump = .55; setFace(moodNow, "glitch"); setTimeout(() => setFace(moodNow), 160); api.onGlitchTap && api.onGlitchTap(); return; }
    const g = pickItem();
    if (g && g.userData.cut) { const [sx, sz] = cutSpot(g); walkTo(sx, sz, () => { state.jump = .4; say(`«${g.userData.name}»! ${api.lines.r3_item || ""}`, "r3_item", "love"); }); return; }
    if (g && g.userData.act) { const [sx, sz] = spotOf(g); walkTo(sx, sz, () => ACTS[g.userData.act] && ACTS[g.userData.act]()); return; }
    if (ray.ray.intersectPlane(floorPlane, hit)) { walkTo(hit.x, hit.z); mark(hit.x, hit.z); }
  });
  /* Zielmarke am Boden */
  const ring = new THREE.Mesh(new THREE.RingGeometry(.18, .26, 24), new THREE.MeshBasicMaterial({ color: "#FFC21A", transparent: true, opacity: 0, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .02; scene.add(ring);
  let ringT = 0; function mark(x, z) { ring.position.x = x; ring.position.z = z; ringT = .8; }

  /* ---------- Bildschirmgrösse ---------- */
  const ro = new ResizeObserver(() => { renderer.setSize(W(), Hh()); camera.aspect = W() / Math.max(1, Hh()); camera.updateProjectionMatrix(); });
  ro.observe(host);

  /* ---------- Animation ---------- */
  const clk = { last: performance.now(), getDelta() { const n = performance.now(), d = (n - this.last) / 1000; this.last = n; return d; } }; let raf = 0, t = 0, glitchT = 2 + Math.random() * 4, talkT = 0, talkOpen = false;
  let fpsAcc = 0, fpsN = 0, fpsChecked = false;
  const tmpV = new THREE.Vector3();
  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clk.getDelta(), .05); t += dt;
    controls.update();
    /* Laufen */
    if (state.target) {
      const p = gRoot.position, d = new THREE.Vector2(state.target.x - p.x, state.target.y - p.z), l = d.length();
      if (l < .06) { const then = state.then; state.target = null; state.then = null; then && then(); }
      else {
        const sp = Math.min(l, 2.4 * dt); p.x += d.x / l * sp; p.z += d.y / l * sp;
        /* Blickrichtung je nach Kamera: nach links oder rechts auf dem Bildschirm? */
        tmpV.set(d.x, 0, d.y).applyQuaternion(camera.quaternion.clone().invert()); faceDir(tmpV.x < 0 ? -1 : 1);
      }
    }
    const walking = !!state.target;
    let y = 0;
    if (state.act !== "bed") {
      if (walking) y = Math.abs(Math.sin(t * 11)) * .14;
      else if (state.dance) y = Math.abs(Math.sin(t * 7)) * .22;
      else if (!calm) y = Math.sin(t * 2.4) * .04 + .04;
      if (state.jump > 0) { state.jump -= dt; y += Math.sin(Math.max(0, state.jump) / .55 * Math.PI) * .7; }
      glitch.position.y = y;
      glitch.material.rotation = state.dance ? Math.sin(t * 7) * .15 : walking ? Math.sin(t * 11) * .06 : 0;
    } else { glitch.position.y = 0; glitch.material.rotation = -1.35; }
    gShadow.scale.setScalar(1 - Math.min(.5, glitch.position.y * .6));
    /* gelegentliches Glitchen */
    glitchT -= dt; if (glitchT < 0 && !calm) { glitchT = 3 + Math.random() * 5; setFace(moodNow, "glitch"); setTimeout(() => setFace(moodNow), 120); }
    /* Mund beim Sprechen */
    if (api.isSpeaking && api.isSpeaking() && state.act !== "bed") { talkT -= dt; if (talkT < 0) { talkT = .13; talkOpen = !talkOpen; setFace(moodNow, talkOpen ? "talk" : ""); } }
    else if (talkOpen) { talkOpen = false; setFace(moodNow); }
    /* Ball rollt */
    if (ballV.lengthSq() > .0004) {
      const b = items.ball, lim = ROOM - .35; b.position.x += ballV.x * dt; b.position.z += ballV.y * dt;
      if (Math.abs(b.position.x) > lim) { b.position.x = Math.sign(b.position.x) * lim; ballV.x *= -.8; }
      if (Math.abs(b.position.z) > lim) { b.position.z = Math.sign(b.position.z) * lim; ballV.y *= -.8; }
      const m = b.getObjectByName("ballMesh"); m.rotation.z -= ballV.x * dt / .32; m.rotation.x += ballV.y * dt / .32;
      ballV.multiplyScalar(Math.pow(.35, dt));
    }
    /* Effekte */
    if (zzz.visible) zzz.children.forEach((s, i) => { const k = (t * .5 + i / 3) % 1; s.position.set(gRoot.position.x + .3 + k * .5, gRoot.position.y + 1.2 + k * 1.1, gRoot.position.z); s.material.opacity = 1 - k; });
    if (notes.visible) { const r = items.radio.position; notes.children.forEach((s, i) => { const k = (t * .6 + i / 4) % 1; s.position.set(r.x + Math.sin(t * 2 + i) * .4, 1.2 + k * 1.6, r.z + Math.cos(t * 2 + i) * .3); s.material.opacity = 1 - k; }); radioCone.scale.setScalar(1 + Math.abs(Math.sin(t * 8)) * .15); }
    if (dropT > 0) { dropT -= dt; const p = items.plant.position; drops.children.forEach((d, i) => { const k = ((1.2 - dropT) * 1.6 + i / 8) % 1; d.position.set(p.x + Math.cos(i * 2.4) * .25, 2.2 - k * 1.5, p.z + Math.sin(i * 2.4) * .25); }); if (dropT <= 0) drops.visible = false; }
    if (state.actT > 0) { state.actT -= dt; drawCode(t * 3); } else if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) drawCode(t);
    if (ringT > 0) { ringT -= dt; ring.material.opacity = Math.max(0, ringT / .8); ring.scale.setScalar(1 + (.8 - ringT)); }
    if (!calm) { sign.material.opacity = .85 + Math.sin(t * 3) * .1 + (Math.random() < .01 ? -.5 : 0); }
    renderer.render(scene, camera);
    /* Sprechblase mitführen */
    if (!bubble.hidden) { tmpV.set(gRoot.position.x, gRoot.position.y + 1.95 + glitch.position.y, gRoot.position.z).project(camera); bubble.style.left = ((tmpV.x + 1) / 2 * W()) + "px"; bubble.style.top = ((1 - tmpV.y) / 2 * Hh()) + "px"; }
    /* Zu langsam? Dann Qualität senken */
    if (!fpsChecked) { fpsAcc += dt; fpsN++; if (fpsAcc > 4) { fpsChecked = true; const fps = fpsN / fpsAcc; if (fps < 32) { pr = 1; renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); } api.onFps && api.onFps(Math.round(fps)); } }
  }
  frame();
  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { clk.getDelta(); frame(); } };
  document.addEventListener("visibilitychange", onVis);

  /* ---------- Schnittstelle für die Knöpfe ---------- */
  return {
    say,
    setEdit(on) { if (api.readOnly) return; edit = on; if (!on) { select(null); saveLayout(); } if (on) { if (state.act === "bed") wakeUp(); state.target = null; } },
    rotateSelected() { if (!selected) return; if (selected.userData.cut) { if (selected.userData.type !== "wall") selected.rotation.y -= Math.PI / 4; } else selected.rotation.y -= Math.PI / 2; },
    addItem(itemId) {
      const it = (api.roomItems || []).find(x => x.id === itemId); if (!it) return;
      const slotFree = ["teppich", "wand", "decke"].includes(it.slot) ? freeSpot(START[it.slot], it.slot === "teppich" ? 1.4 : 1) : freeSpot([0, 2.2], 1.1);
      const g = addCut(itemId, it.slot === "wand" ? { wall: "back", pos: 2.2 - (cuts.filter(c => c.userData.type === "wall").length % 3) * 1.6 } : slotFree);
      if (g) { select(g); saveLayout(); }
    },
    removeSelected() { if (selected && selected.userData.cut) { const g = selected; select(null); removeCut(g); saveLayout(); } },
    placed: () => cuts.map(g => g.userData.item),
    reset() { applyLayout(null); saveLayout(); },
    refreshLook() { Object.keys(faces).forEach(k => delete faces[k]); Object.keys(texs).forEach(k => { texs[k].dispose(); delete texs[k]; }); faceKey = ""; setMood(moodNow); },
    screenOf(id) { const g = id === "glitch" ? gRoot : items[id] || cuts.find(c => c.userData.item === id); if (!g) return null; const v = g.position.clone(); v.y += .5; v.project(camera); return { x: (v.x + 1) / 2 * W(), y: (1 - v.y) / 2 * Hh() }; },
    _state() { let tris = 0; scene.traverse(o => { if (o.isMesh && o.geometry) { const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); return { tris: Math.round(tris), act: state.act, target: !!state.target, lamp: lampLight.intensity, rot: glitch.material.rotation, pos: [gRoot.position.x, gRoot.position.y, gRoot.position.z], dance: state.dance }; },
    stopForTest() { cancelAnimationFrame(raf); raf = -1; },
    renderOnce() { renderer.render(scene, camera); },
    destroy() {
      cancelAnimationFrame(raf); raf = -1; ro.disconnect(); document.removeEventListener("visibilitychange", onVis);
      if (music) music.stop(); clearTimeout(bubbleT); controls.dispose();
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); } });
      renderer.dispose(); renderer.forceContextLoss(); el.remove(); bubble.remove();
    }
  };
}

