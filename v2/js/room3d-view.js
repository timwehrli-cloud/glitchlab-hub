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

  GL2.viewRoom3d = async function (app, visit) {
    if (room) { room.destroy(); room = null; }
    const kid = visit || null, myHearts = ((S.me.extras || {}).hearts || []).length;
    app.innerHTML = GL2.topbar() + `<main class="wrap room3d" id="main">
      <div class="page-h">${kid ? `<button type="button" class="btn small" data-go="town">← Klassenstadt</button><h1>Zu Besuch bei ${esc(kid.first_name)}</h1>` : `<button type="button" class="btn small" data-go="room">← Zimmer</button><h1>3D-Zimmer</h1><span class="pill">Test</span>${myHearts ? `<span class="r3-hearts" title="Herzen von Besuchern">❤️ ${myHearts}</span>` : ""}`}</div>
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
    if (S.view.name !== "room3d" && S.view.name !== "visit") return;
    GL2.refresh();
    const stage = $("#r3Stage"); load.remove();
    const SAY = window.GL2_SAY || {};
    const tips = () => (GL2.tips ? GL2.tips() : []).concat(["idle1", "idle3", "idle6", "idle7", "idle8", "idle9"].map(k => ({ k, t: SAY[k] })));
    let tipN = Math.floor(Math.random() * 5);
    try {
      room = window.GL2Room3d.mount(stage, {
        svg: mood => G.svg(mood, "#8B5CFF", { outfit: kid ? (kid.outfit || {}) : GL2.outfit(), lp: GL2.isLP(), calm: true }),
        talkSvg, diplomas: kid ? [] : diplomas(), lines: SAY, kidId: kid ? kid.id : S.me.student.id,
        roomItems: roomItems(), equipped: kid ? (kid.room && Object.keys(kid.room).length ? kid.room : { links: "bett", teppich: "teppichrot" }) : equipped(),
        layout: kid ? (kid.room3d || null) : ((S.me.extras || {}).room3d || null), readOnly: !!kid,
        onLayout: L => { if (!kid) GL2.saveExtras({ room3d: L }); },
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
    if (kid) {
      const gave = () => (kid.hearts || []).includes(S.me.student.id);
      const draw = () => { bar.innerHTML = `<span class="r3-sel">❤️ ${(kid.hearts || []).length} ${(kid.hearts || []).length === 1 ? "Herz" : "Herzen"}</span><button type="button" class="btn small primary" data-heart ${gave() ? "disabled" : ""}>${gave() ? "❤️ Dein Herz ist hier" : "❤️ Herz dalassen"}</button><button type="button" class="btn small" data-go="town">← Zurück zur Stadt</button>`; GL2.bindTop();
        const hb = bar.querySelector("[data-heart]"); if (hb) hb.onclick = async () => { hb.disabled = true; try { const r = await S.be.townHeart(S.token, kid.id); kid.hearts = r.hearts || kid.hearts; if (GL2.townData) { const k2 = GL2.townData.kids.find(x => x.id === kid.id); if (k2) k2.hearts = kid.hearts; } draw(); room.say(SAY.r3_heart, "r3_heart", "love"); } catch (e) { GL2.toast("Das hat nicht geklappt: " + e.message, "err"); hb.disabled = false; } }; };
      draw();
      setTimeout(() => room && room.say(`${SAY.r3_visit}`, "r3_visit", "love"), 600);
      return;
    }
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

/* =====================================================================
   Klassenstadt
   ===================================================================== */
(function () {
  const GL2 = window.GL2, G = window.GLGlitch, { $, esc, S } = GL2;
  let town = null;
  /* Haus-Skins: freischalten mit eigenen Sternen, wechseln jederzeit */
  function skinSheet(kid) {
    const SK = window.GL2Town3d.SKINS, stars = kid.stars || 0, lp = GL2.isLP(), cur = (kid.house && kid.house.skin) || "standard", SAY = window.GL2_SAY || {};
    GL2.sheet(`<h2>Dein Haus-Skin</h2><p class="muted">Du hast <b>★ ${stars}</b>. Neue Skins schaltest du mit deinen Sternen frei. Wechseln kannst du so oft du willst.</p>
      <div class="r2-grid wide r3-addgrid">${SK.map(x => { const open = lp || stars >= x.s, on = cur === x.id; return `<button type="button" class="r2-item${on ? " on" : ""}${open ? "" : " locked"}" data-sk="${x.id}" aria-pressed="${on}" ${open ? "" : 'aria-disabled="true"'}>
        <span class="r3-skin-ic" aria-hidden="true">${x.ic}</span><b>${esc(x.n)}</b><small>${open ? (on ? "dein Haus" : esc(x.d)) : `ab ★ ${x.s}`}</small>${open ? "" : '<span class="r2-lock" aria-hidden="true">🔒</span>'}</button>`; }).join("")}</div>`,
      (ov, close) => ov.querySelectorAll("[data-sk]").forEach(b => b.onclick = async () => {
        const x = SK.find(y => y.id === b.dataset.sk); if (!x) return;
        if (!(lp || stars >= x.s)) { b.animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 300 }); return; }
        close(); GL2.saveExtras({ house: { skin: x.id } }); await GL2.flushExtras();
        if (GL2.townData) { const k = GL2.townData.kids.find(y => y.id === kid.id); if (k) k.house = { skin: x.id }; }
        GL2.toast(`${x.ic} ${x.n}: dein Haus wird umgebaut …`); GL2.go({ name: "town" });
        setTimeout(() => GL2.town3d && GL2.town3d.say(SAY.r3_skin || "Mein neues Haus!", "r3_skin"), 1200);
      }));
  }

  GL2.viewTown = async function (app) {
    if (town) { town.destroy(); town = null; }
    app.innerHTML = GL2.topbar() + `<main class="wrap room3d" id="main">
      <div class="page-h"><button type="button" class="btn small" data-go="home">← Start</button><h1>Klassenstadt</h1><span class="pill">Test</span></div>
      <div class="r3-stage" id="r3Stage"><div class="r3-load" id="r3Load"><span class="glitch">${G.svg("happy", "#8B5CFF", { outfit: GL2.outfit(), lp: GL2.isLP() })}</span><p>Die Stadt wird aufgebaut …</p></div></div>
      <div class="r3-bar" id="r3Bar"></div>
      <p class="r3-hint">Tippe auf ein Haus, um das Kind zu besuchen. Mit einem Finger drehen, mit zwei Fingern zoomen.</p>
    </main>`;
    GL2.bindTop(); GL2.buddy.show(false);
    const load = $("#r3Load"), SAY = window.GL2_SAY || {};
    let data;
    try { [data] = await Promise.all([S.be.town(S.token), GL2.loadBundle3d()]); }
    catch (e) {
      const missing = /kid_town|PGRST202|function|Funktion|schema cache/i.test(e.message || "");
      load.innerHTML = `<p>${missing ? "Die Klassenstadt ist in der Datenbank noch nicht eingerichtet. Die Lehrperson muss einmal die Datei <b>supabase/klassenstadt.sql</b> im Supabase-Dashboard ausführen." : "Die Stadt konnte nicht geladen werden: " + esc(e.message)}</p><button type="button" class="btn primary" data-go="home">Zur Startseite</button>`;
      GL2.bindTop(); return;
    }
    if (S.view.name !== "town") return;
    GL2.townData = data;
    const stage = $("#r3Stage"); load.remove();
    const calm = document.documentElement.classList.contains("calm");
    try {
      town = window.GL2Town3d.mountTown(stage, {
        kids: data.kids, meId: S.me.student.id, calm,
        svgOf: k => G.svg("happy", "#8B5CFF", { outfit: k.id === S.me.student.id ? GL2.outfit() : (k.outfit || {}), lp: false, calm: true }),
        speak: (text, key) => GL2.voice && GL2.voice.speak(text, "tap", [], key),
        isSpeaking: () => GL2.voice && GL2.voice.isSpeaking(),
        onHouse: (kid, lvl) => {
          const L = window.GL2Town3d.HOUSE_LEVELS[lvl].n, mine = kid.id === S.me.student.id;
          GL2.sheet(`<div class="sheet-h"><span class="glitch" style="width:70px;height:70px">${G.svg("happy", "#8B5CFF", { outfit: mine ? GL2.outfit() : (kid.outfit || {}), calm: true })}</span><div><h2>${mine ? "Dein Haus" : `Das Haus von ${esc(kid.first_name)}`}</h2><p>${esc(L)} · ★ ${kid.stars || 0} · ❤️ ${(kid.hearts || []).length}</p></div></div>
            <p class="muted">${mine ? "Dein Haus wächst mit deinen Sternen. Besucher können dir ein Herz dalassen." : `Du kannst in ${esc(kid.first_name)}s Zimmer schauen und ein Herz dalassen.`}</p>
            <div class="row">${mine ? `<button type="button" class="btn primary" data-skin>🏠 Haus-Skin wählen</button><button type="button" class="btn" data-go="room3d">🧊 Mein 3D-Zimmer</button>` : `<button type="button" class="btn primary" data-visit>🚪 Zimmer besuchen</button>`}</div>`,
            (ov, close) => { const v = ov.querySelector("[data-visit]"); if (v) v.onclick = () => { close(); GL2.go({ name: "visit", kid }); }; const r = ov.querySelector("[data-go]"); if (r) r.onclick = () => { close(); GL2.go({ name: "room3d" }); }; const sk = ov.querySelector("[data-skin]"); if (sk) sk.onclick = () => { close(); skinSheet(kid); }; });
        }
      });
      GL2.town3d = town;
    } catch (e) { stage.innerHTML = `<p class="r3-load">3D-Fehler: ${esc(e.message)}</p>`; return; }
    const g = town.nextGoal(), bar = $("#r3Bar"), n = town.n, done = town.reached.length;
    const pct = g ? Math.min(100, Math.round(100 * town.total / (g.per * n))) : 100;
    bar.innerHTML = `<div class="goal"><span class="goal-ic" aria-hidden="true">${g ? g.ic : "🏆"}</span><div class="goal-t"><b>${g ? `Klassenziel ${done + 1} von ${window.GL2Town3d.GOALS.length}: ${esc(g.n)}` : `Alle ${window.GL2Town3d.GOALS.length} Klassenziele geschafft!`}</b>
      <span class="lvl-bar"><i style="width:${pct}%"></i></span><small>Zusammen habt ihr <b>${town.total} ★</b>${g ? ` · noch <b>${Math.max(0, g.per * n - town.total)} ★</b> bis zum ${esc(g.n)}` : ""}</small></div>
      <span class="goal-done" title="erreichte Ziele">${window.GL2Town3d.GOALS.map(x => `<span class="${town.reached.includes(x.id) ? "on" : ""}" aria-label="${esc(x.n)}${town.reached.includes(x.id) ? " (erreicht)" : ""}">${x.ic}</span>`).join("")}</span></div>`;
    setTimeout(() => town && town.say(SAY.r3_town, "r3_town"), 600);
  };
  GL2.loadBundle3d = () => new Promise((ok, no) => { if (window.GL2Town3d) return ok(); const s = document.createElement("script"); s.src = "js/room3d.bundle.js" + (window.GL2_V ? "?v=" + window.GL2_V : ""); s.onload = ok; s.onerror = () => no(new Error("3D konnte nicht geladen werden")); document.head.appendChild(s); });
  const prevLeave = GL2.leaveRoom3d;
  GL2.leaveRoom3d = () => { prevLeave && prevLeave(); if (town) { town.destroy(); town = null; GL2.town3d = null; } };
})();
