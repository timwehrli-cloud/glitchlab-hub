/* =====================================================================
   Glitchlab 2.0 · Ansicht «3D-Zimmer» (Test)
   Lädt die 3D-Grafik erst, wenn sie gebraucht wird (js/room3d.bundle.js),
   und verbindet sie mit gLiTChs Outfit, Stimme und Diplomen.
   ===================================================================== */
(function () {
  const GL2 = window.GL2, G = window.GLGlitch, { $, esc, S } = GL2;
  let bundleP = null, room = null;

  function loadBundle() {
    if (window.GL2Room3d) return Promise.resolve();
    if (!bundleP) bundleP = new Promise((ok, no) => {
      const s = document.createElement("script"); s.src = "js/room3d.bundle.js" + (window.GL2_V ? "?v=" + window.GL2_V : "");
      s.onload = ok; s.onerror = () => { bundleP = null; no(new Error("3D konnte nicht geladen werden")); }; document.head.appendChild(s);
    });
    return bundleP;
  }
  const webglOk = () => { try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; } };

  /* gLiTCh mit offenem Mund (für die Sprechanimation) */
  function talkSvg(svg) {
    if (!G.MOUTH) return svg;
    const d = document.createElement("div"); d.innerHTML = svg;
    const ge = d.querySelector("svg > .ge"), m = ge && ge.nextElementSibling;
    if (m) m.innerHTML = G.MOUTH.o;
    return d.innerHTML;
  }
  function diplomas() {
    const LIB = GL2.LIB, T = GL2.T; if (!LIB || !T) return [];
    const ex = S.me.extras || {}, earned = LIB.BADGES.filter(b => T.badges.has(b.id)).map(b => b.id);
    const list = (Array.isArray(ex.wall) ? ex.wall : earned).filter(id => T.badges.has(id));
    return list.slice(0, 4).map(id => (LIB.BADGES.find(b => b.id === id) || {}).art).filter(Boolean);
  }

  /* Möbel aus dem 2D-Zimmer: alle, mit «open» = freigeschaltet */
  function roomItems() {
    const R = window.GLAB_R, T = GL2.T; if (!R) return [];
    return R.ROOM.map(x => ({ id: x.id, n: x.n, slot: x.slot, box: x.box, svg: x.svg, open: GL2.isLP() || (T ? GL2.open.room(x, T) : false), req: x.reqTxt || `ab Level ${(x.lv || 0) + 1}` }));
  }
  function equipped() { const r = (S.me.extras || {}).room; return r && Object.keys(r).length ? r : { links: "bett", teppich: "teppichrot" }; }
  function addSheet() {
    const R = window.GLAB_R, all = roomItems(), mine = all.filter(x => x.open), placed = room.placed();
    const slots = (R.ROOM_SLOTS || []).map(s => ({ s, list: mine.filter(x => x.slot === s.id) })).filter(g => g.list.length);
    const where = { links: "steht am Boden", rechts: "steht am Boden", deko: "steht am Boden", wand: "hängt an der Wand", teppich: "liegt am Boden", decke: "hängt von oben" };
    GL2.sheet(`<h2>Möbel ins 3D-Zimmer stellen</h2>
      <p class="muted">Das sind alle Möbel, die du freigeschaltet hast (${mine.length} von ${all.length}). Tipp eins an, dann steht es im Zimmer.</p>
      ${slots.map(g => `<h3 class="r3-addh">${esc(g.s.n)} <small>· ${where[g.s.id] || ""}</small></h3><div class="r2-grid r3-addgrid">${g.list.map(x => { const n = placed.filter(i => i === x.id).length;
        return `<button type="button" class="r2-item" data-add3="${esc(x.id)}"><span class="r2-thumb">${R.thumb(R.ROOM.find(y => y.id === x.id))}</span><b>${esc(x.n)}</b><small>${n ? `schon ${n}× im Zimmer` : "antippen"}</small></button>`; }).join("")}</div>`).join("")}`,
      (ov, close) => ov.querySelectorAll("[data-add3]").forEach(b => b.onclick = () => { close(); room.addItem(b.dataset.add3); room.say(window.GL2_SAY.r3_add, "r3_add", "love"); }));
  }

  GL2.viewRoom3d = async function (app) {
    if (room) { room.destroy(); room = null; }
    app.innerHTML = GL2.topbar() + `<main class="wrap room3d" id="main">
      <div class="page-h"><button type="button" class="btn small" data-go="room">← Zimmer</button><h1>3D-Zimmer</h1><span class="pill">Test</span></div>
      <div class="r3-stage" id="r3Stage"><div class="r3-load" id="r3Load"><span class="glitch">${G.svg("happy", "#8B5CFF", { outfit: GL2.outfit(), lp: GL2.isLP() })}</span><p>gLiTCh baut sein Zimmer auf …</p></div></div>
      <div class="r3-bar" id="r3Bar"></div>
      <p class="r3-hint">Tippe auf den Boden, auf ein Möbel oder auf gLiTCh. Mit einem Finger drehen, mit zwei Fingern zoomen.</p>
    </main>`;
    GL2.bindTop();
    GL2.buddy.show(false);
    const load = $("#r3Load");
    if (!webglOk()) { load.innerHTML = `<p>Dieses Gerät kann leider kein 3D anzeigen. Das normale Zimmer funktioniert aber.</p><button type="button" class="btn primary" data-go="room">Zum Zimmer</button>`; GL2.bindTop(); return; }
    try { await Promise.all([loadBundle(), GL2.loadLib().catch(() => null)]); }
    catch (e) { load.innerHTML = `<p>Das 3D-Zimmer konnte nicht geladen werden. Prüf das Internet.</p><button type="button" class="btn primary" onclick="location.reload()">Nochmals versuchen</button>`; return; }
    if (S.view.name !== "room3d") return;
    GL2.refresh();
    const stage = $("#r3Stage"); load.remove();
    const SAY = window.GL2_SAY || {};
    const tips = () => (GL2.tips ? GL2.tips() : []).concat(["idle1", "idle3", "idle6", "idle7", "idle8", "idle9"].map(k => ({ k, t: SAY[k] })));
    let tipN = Math.floor(Math.random() * 5);
    try {
      room = window.GL2Room3d.mount(stage, {
        svg: mood => G.svg(mood, "#8B5CFF", { outfit: GL2.outfit(), lp: GL2.isLP(), calm: true }),
        talkSvg, diplomas: diplomas(), lines: SAY, kidId: S.me.student.id,
        roomItems: roomItems(), equipped: equipped(),
        calm: document.documentElement.classList.contains("calm"),
        speak: (text, key) => GL2.voice && GL2.voice.speak(text, "tap", [], key),
        isSpeaking: () => GL2.voice && GL2.voice.isSpeaking(),
        audio: () => GL2.voice && GL2.voice.audio && GL2.voice.audio(),
        onGlitchTap: () => { const x = tips()[tipN++ % tips().length]; room.say(x.t, x.k, ["happy", "wink", "love", "cool"][tipN % 4]); },
        onSelect: info => {
          const l = $("#r3Sel"); if (l) l.textContent = info ? `Ausgewählt: ${info.name}` : "Tippe ein Möbel an und zieh es.";
          const rm = $("[data-rm]"), rot = $("[data-rot]"); if (rm) rm.hidden = !(info && info.cut); if (rot) rot.hidden = !!(info && info.wall);
        }
      });
      GL2.room3d = room;
    } catch (e) { stage.innerHTML = `<p class="r3-load">3D-Fehler: ${esc(e.message)}</p>`; return; }
    const bar = $("#r3Bar");
    const normalBar = () => { bar.innerHTML = `<button type="button" class="btn" data-edit>🛠️ Einrichten</button>`; bar.querySelector("[data-edit]").onclick = editBar; };
    const editBar = () => {
      room.setEdit(true); room.say(SAY.r3_edit, "r3_edit", "cool");
      bar.innerHTML = `<span class="r3-sel" id="r3Sel">Tippe ein Möbel an und zieh es.</span>
        <button type="button" class="btn small" data-add>➕ Möbel</button><button type="button" class="btn small" data-rot>↻ Drehen</button><button type="button" class="btn small" data-rm hidden>🗑️ Wegräumen</button><button type="button" class="btn small ghost" data-reset>Zurücksetzen</button><button type="button" class="btn small primary" data-done>✓ Fertig</button>`;
      bar.querySelector("[data-rot]").onclick = () => room.rotateSelected();
      bar.querySelector("[data-add]").onclick = addSheet;
      bar.querySelector("[data-rm]").onclick = () => { room.removeSelected(); room.say(SAY.r3_remove, "r3_remove", "wink"); };
      bar.querySelector("[data-reset]").onclick = () => room.reset();
      bar.querySelector("[data-done]").onclick = () => { room.setEdit(false); room.say(SAY.r3_saved, "r3_saved", "love"); normalBar(); };
    };
    normalBar();
    setTimeout(() => room && room.say(SAY.r3_welcome.replace("3D", "3D"), "r3_welcome", "happy"), 600);
  };
  /* Beim Verlassen der Ansicht aufräumen (Grafikspeicher freigeben) */
  GL2.leaveRoom3d = () => { if (room) { room.destroy(); room = null; GL2.room3d = null; } };
})();
