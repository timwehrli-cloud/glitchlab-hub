/* =====================================================================
   Glitchlab 2.0 · Ansichten für die Kinder
   Klassencode → Name → Bild-Passwort → Start (Fächer, Level, Zimmer)
   + Fachseite, Zimmer, Einstellungen. gLiTCh begleitet überall.
   ===================================================================== */
(async function () {
  const GL2 = window.GL2, H = window.GLHub, G = window.GLGlitch, CFG = window.GL_CONFIG || {};
  const { $, $$, esc, store, S } = GL2;
  const app = document.getElementById("app");
  const V1 = "../";   // Glitchlab 1.0
  const PICS = [["🍕", "Pizza"], ["🚀", "Rakete"], ["🐱", "Katze"], ["⚽", "Fussball"], ["🌈", "Regenbogen"], ["🎸", "Gitarre"], ["🍦", "Glace"], ["🐢", "Schildkröte"], ["⭐", "Stern"]];
  const gl = (mood, opts = {}) => `<span class="glitch">${G.svg(mood, "#8B5CFF", opts)}</span>`;
  const kidG = (mood, k, still) => `<span class="glitch kidg${still ? " still" : ""}">${G.svg(mood, "#8B5CFF", { outfit: (S.me && S.me.student.id === k.id) ? GL2.outfit() : (k.outfit || {}), lp: !!k.is_teacher, calm: !!still })}</span>`;

  GL2.applyPrefs();

  /* ---------- Navigation ---------- */
  function go(view) {
    if (S.view && ["room3d", "town", "visit"].includes(S.view.name) && GL2.leaveRoom3d) GL2.leaveRoom3d();
    S.view = view; store.set("gl2.view", ["subject", "room", "settings", "room3d", "town"].includes(view.name) ? view : null, true);
    render(); window.scrollTo(0, 0);
  }
  GL2.go = go;
  function render() {
    try { GL2.liveEnsure(); } catch (e) { /* egal */ }
    try { GL2.presence(); } catch (e) { /* egal */ }
    document.body.dataset.view = S.view.name;
    const v = S.view.name;
    const loggedIn = !!S.me && !["code", "names", "boot"].includes(v);
    if (loggedIn) GL2.buddy.start(); else GL2.buddy.stop();
    try {
      const r = v === "code" ? viewCode() : v === "names" ? viewNames() : v === "home" ? viewHome() : v === "subject" ? viewSubject(S.view.id)
        : v === "room" ? GL2.viewRoom(app) : v === "room3d" ? GL2.viewRoom3d(app) : v === "visit" ? GL2.viewRoom3d(app, S.view.kid) : v === "town" ? GL2.viewTown(app) : v === "settings" ? viewSettings() : null;
      if (r && r.catch) r.catch(err => { console.error(err); GL2.toast("Fehler: " + (err && err.message || err), "err", 9000); });
    } catch (err) { console.error(err); GL2.toast("Ups, gLiTCh hat sich verhaspelt: " + (err && err.message ? err.message : err), "err", 9000); }
    setTimeout(() => { const h = $("main h1"); if (h && document.activeElement === document.body) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }, 30);
  }
  window.addEventListener("error", e => { if (e && e.message && !/ResizeObserver|Script error/.test(e.message)) GL2.toast("Fehler: " + e.message, "err", 9000); });

  /* ---------- Kopfleiste ---------- */
  GL2.topbar = () => {
    const st = S.me && S.me.student, v = S.view.name;
    const nav = [["home", "🏠", "Start"], ["room", "🛋️", "Zimmer"], ["town", "🏘️", "Klassenstadt"], ["settings", "⚙️", "Einstellungen"]];
    return `<header class="top"><div class="wrap top-in">
      <button type="button" class="brand" data-go="home" aria-label="Glitchlab 2.0, zur Startseite">
        <span class="brand-logo"><b>Glitch</b><b>lab</b></span><span class="brand-v">2.0</span></button>
      ${st ? `<nav class="nav" aria-label="Hauptmenü">${nav.map(([id, ic, n]) => `<button type="button" class="nav-b${v === id ? " on" : ""}" data-go="${id}" ${v === id ? 'aria-current="page"' : ""}><span aria-hidden="true">${ic}</span><span class="nav-t">${n}</span></button>`).join("")}</nav>
      <div class="who">
        <span class="kid-chip" title="${esc(S.me.class_name || "")}">${kidG("normal", st, true)}${esc(st.first_name)}</span>
        ${S.team.map((t, i) => `<span class="kid-chip">${kidG("happy", t.student, true)}${esc(t.student.first_name)}<button type="button" data-unteam="${i}" aria-label="${esc(t.student.first_name)} aus dem Team nehmen">×</button></span>`).join("")}
        ${S.team.length < 3 ? `<button type="button" class="btn small" data-addteam>+ Team</button>` : ""}
      </div>` : ""}
    </div></header>`;
  };
  GL2.bindTop = () => {
    $$("[data-go]").forEach(b => b.onclick = () => go({ name: b.dataset.go }));
    $$("[data-addteam]").forEach(b => b.onclick = addTeam);
    $$("[data-unteam]").forEach(b => b.onclick = () => {
      const t = S.team.splice(+b.dataset.unteam, 1)[0]; GL2.saveTeam(); S.be.logout(t.token);
      GL2.refresh(); GL2.toast(`${t.student.first_name} ist nicht mehr im Team.`); render();
    });
  };
  const footer = () => `<footer class="foot wrap">
    ${S.be && S.be.mode === "demo" ? `<span class="pill">Demo · nur dieses Gerät</span>` : ""}
    <a class="link" href="${V1}">Zu Glitchlab 1.0</a>
    <a class="link" href="${V1}?lp">Für Lehrpersonen</a></footer>`;

  /* ---------- Fenster (Blatt) ---------- */
  GL2.sheet = (inner, after) => {
    const ov = document.createElement("div"); ov.className = "overlay";
    ov.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><button type="button" class="sheet-x" aria-label="Schliessen">×</button>${inner}</div>`;
    document.body.appendChild(ov);
    const close = () => { ov.remove(); document.removeEventListener("keydown", key); };
    const key = e => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", key);
    $(".sheet-x", ov).onclick = close; ov.addEventListener("click", e => { if (e.target === ov) close(); });
    if (after) after(ov, close);
    setTimeout(() => $(".sheet-x", ov).focus(), 20);
    return close;
  };

  /* ---------- gLiTChs Tipps je nach Ansicht ---------- */
  GL2.tips = () => {
    if (!S.me || !GL2.T) return [];
    const v = S.view.name, T = GL2.T, i = GL2.levelOf(T.stars), L = GL2.engine().GD.LEVELS, nx = L[i + 1];
    const out = [];   // k = Aufnahme in js/glitch-text.js
    if (nx) out.push({ k: "tip_level", t: `Noch ${nx.s - T.stars} Sterne, dann bist du «${nx.n}»!` });
    if (v === "home") out.push({ k: "tip_home1", t: "Tipp auf ein Fach, dann siehst du die Themen." }, { k: "tip_home2", t: "Oben bei «Zimmer» kannst du mich anziehen." });
    if (v === "subject") out.push({ k: "tip_subject", t: "Die Module ziehen bald hierher um. Bis dahin findest du sie in Glitchlab 1.0." });
    if (v === "settings") out.push({ k: "tip_settings", t: "Hier stellst du ein, wie viel ich rede. Ich bin nicht beleidigt. 😉" });
    if (S.team.length) out.push({ k: "tip_team", t: "Teamwork! Alle im Team bekommen die Sterne." });
    return out;
  };

  /* =================================================================
     Anmelden (gleich wie in 1.0, damit Kinder nichts Neues lernen müssen)
     ================================================================= */
  function viewCode() {
    app.innerHTML = `<main class="wrap gate" id="main"><form class="card gate-card" id="codeForm" autocomplete="off">
      <div class="gate-head">${gl("wink")}<div><p class="eyebrow">Glitchlab 2.0</p><h1>Hoi! Ich bin gLiTCh.</h1><p>Gib den Klassencode ein. Du findest ihn auf deiner Login-Karte.</p></div></div>
      <label class="f" for="codeIn">Klassencode<input class="input code" id="codeIn" placeholder="z. B. PIXEL-4821" value="${esc(S.code)}" autocapitalize="characters" spellcheck="false"></label>
      <p class="err" id="codeErr" role="alert"></p>
      <button class="btn primary big" type="submit">Weiter</button>
      ${S.be.mode === "demo" ? `<p class="hint">Zum Ausprobieren: Code <b>DEMO-6I</b>.</p>` : ""}
    </form></main>${footer()}`;
    $("#codeForm").onsubmit = async e => {
      e.preventDefault();
      const code = $("#codeIn").value.trim().toUpperCase(); if (!code) return;
      const btn = $("#codeForm button[type=submit]"); btn.disabled = true;
      try { S.cls = await S.be.classByCode(code); S.cls.students.forEach(GL2.nameFix); S.code = S.cls.code; store.set("glhub.code", S.code); go({ name: "names" }); }
      catch (err) { $("#codeErr").textContent = err.message; btn.disabled = false; }
    };
  }

  async function viewNames() {
    if (!S.cls) {
      try { S.cls = await S.be.classByCode(S.code); S.cls.students.forEach(GL2.nameFix); } catch (e) { store.del("glhub.code"); S.code = ""; return go({ name: "code" }); }
    }
    app.innerHTML = `<main class="wrap gate" id="main"><section class="card gate-card wide">
      <div class="gate-head">${gl("happy")}<div><p class="eyebrow">${esc(S.cls.name)}</p><h1>Wer bist du?</h1><p>Tipp auf deinen Namen.</p></div></div>
      ${S.cls.students.length ? `<div class="names">${S.cls.students.map(s => `<button type="button" class="name${s.is_teacher ? " lp" : ""}" data-kid="${s.id}" style="--kc:${s.color}">${kidG(s.is_teacher ? "cool" : "normal", s)}<span>${esc(s.first_name)}</span>${s.is_teacher ? `<small>Lehrperson · alles frei</small>` : ""}</button>`).join("")}</div>`
        : `<p class="hint">In dieser Klasse gibt es noch keine Kinder.</p>`}
      <div class="row"><button type="button" class="link" data-other>Anderer Klassencode</button></div>
    </section></main>${footer()}`;
    $("[data-other]").onclick = () => { store.del("glhub.code"); S.code = ""; S.cls = null; go({ name: "code" }); };
    $$("[data-kid]").forEach(b => b.onclick = async () => {
      const kid = S.cls.students.find(s => s.id === b.dataset.kid);
      const res = await pinPad(kid, `Hoi ${kid.first_name}!`, "Tipp deine drei Bilder in der richtigen Reihenfolge.");
      if (!res) return;
      S.token = res.token; store.set("glhub.token", S.token); store.set("glhub.loginAt", Date.now());
      await GL2.loadMe(); go({ name: "home" });
      setTimeout(() => GL2.buddy.say(`Systeme hochgefahren! Willkommen in Glitchlab 2.0, ${kid.first_name}! Ich bin ab jetzt immer bei dir. Wie ein Schatten, nur mit mehr Pixeln.`, "love", 5000, null, "tap", "welcome"), 500);
      GL2.loadLib().catch(() => {});
    });
  }

  function pinPad(kid, title, sub) {
    return new Promise(resolve => {
      let pin = [];
      const ov = document.createElement("div"); ov.className = "overlay";
      ov.innerHTML = `<div class="sheet pin" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="sheet-h">${kidG("wink", kid)}<div><h2>${esc(title)}</h2><p>${esc(sub)}</p></div></div>
        <div class="slots">${[0, 1, 2].map(i => `<span class="slot" id="slot${i}"></span>`).join("")}</div>
        <p class="err" id="pinErr" role="alert"></p>
        <div class="pad">${PICS.map(([e, n], i) => `<button type="button" class="pic" data-pic="${i}" aria-label="${n}">${e}</button>`).join("")}</div>
        <div class="pad-row"><button type="button" class="btn" data-cancel>Abbrechen</button><button type="button" class="btn" data-del>⌫ Löschen</button></div>
      </div>`;
      document.body.appendChild(ov);
      const sheet = $(".sheet", ov);
      const paint = () => [0, 1, 2].forEach(i => { const s = $("#slot" + i, ov); s.textContent = pin[i] != null ? PICS[pin[i]][0] : ""; s.classList.toggle("full", pin[i] != null); });
      const close = v => { ov.remove(); document.removeEventListener("keydown", key); resolve(v); };
      const key = e => { if (e.key === "Escape") close(null); if (e.key === "Backspace") { pin.pop(); paint(); } if (/^[1-9]$/.test(e.key)) $(`[data-pic="${+e.key - 1}"]`, ov).click(); };
      document.addEventListener("keydown", key);
      $("[data-cancel]", ov).onclick = () => close(null);
      $("[data-del]", ov).onclick = () => { pin.pop(); paint(); };
      ov.addEventListener("click", e => { if (e.target === ov) close(null); });
      $$("[data-pic]", ov).forEach(b => b.onclick = async () => {
        if (pin.length >= 3) return;
        pin.push(+b.dataset.pic); paint();
        if (pin.length < 3) return;
        $$("button", ov).forEach(x => x.disabled = true);
        try { close(await S.be.login(S.code, kid.id, pin.join("-"))); }
        catch (err) {
          $("#pinErr", ov).textContent = err.message;
          sheet.classList.remove("shake"); void sheet.offsetWidth; sheet.classList.add("shake");
          pin = []; paint(); $$("button", ov).forEach(x => x.disabled = false);
        }
      });
      setTimeout(() => $(".pic", ov).focus(), 30);
    });
  }

  async function addTeam() {
    try { S.cls = await S.be.classByCode(S.code); S.cls.students.forEach(GL2.nameFix); } catch (e) { if (!S.cls) return GL2.toast(e.message, "err"); }
    const busy = new Set([S.me.student.id, ...S.team.map(t => t.student.id)]);
    const kids = S.cls.students.filter(s => !busy.has(s.id));
    GL2.sheet(`<div class="sheet-h">${gl("love")}<div><h2>Wer arbeitet mit?</h2><p>Alle im Team bekommen die Sterne, auch wenn ihr nur dieses Gerät benutzt.</p></div></div>
      ${kids.length ? `<div class="names">${kids.map(s => `<button type="button" class="name${s.is_teacher ? " lp" : ""}" data-tkid="${s.id}" style="--kc:${s.color}">${kidG(s.is_teacher ? "cool" : "normal", s)}<span>${esc(s.first_name)}</span></button>`).join("")}</div>` : `<p class="hint">Alle Kinder der Klasse sind schon im Team.</p>`}`,
      (ov, close) => $$("[data-tkid]", ov).forEach(b => b.onclick = async () => {
        const kid = kids.find(s => s.id === b.dataset.tkid); close();
        const res = await pinPad(kid, `${kid.first_name}, bist du es?`, "Gib zur Bestätigung deine drei Bilder ein.");
        if (!res) return;
        S.team.push({ token: res.token, student: GL2.nameFix(res.student) }); GL2.saveTeam(); GL2.refresh();
        render(); GL2.buddy.say(`${kid.first_name} ist jetzt im Team. Ihr sammelt zusammen Sterne!`, "love", 5200, null, "tap", "team_join");
      }));
  }

  async function logout() {
    await GL2.flushExtras();
    S.cls = null;
    for (const t of S.team) S.be.logout(t.token);
    S.be.logout(S.token);
    const n = S.me && S.me.student.first_name;
    S.team = []; GL2.saveTeam(); S.token = ""; S.me = null; GL2.E = null; store.del("glhub.token");
    go({ name: "names" }); if (n) GL2.toast(`Tschüss, ${n}!`);
  }

  /* =================================================================
     Start
     ================================================================= */
  const subjMods = id => GL2.engine().subjMods(id);
  const themesOf = id => GL2.engine().sortThemes(H.themes.filter(t => t.subject === id && (!t.lpOnly || GL2.isLP())), id, S.me && S.me.class_settings);

  function viewHome() {
    if (!S.me) return go({ name: "names" });
    const E = GL2.engine(), T = GL2.T || GL2.refresh(), i = GL2.levelOf(T.stars), L = E.GD.LEVELS, nx = L[i + 1];
    const pct = nx ? Math.round(100 * (T.stars - L[i].s) / (nx.s - L[i].s)) : 100;
    const names = [S.me.student, ...S.team.map(t => t.student)].map(k => esc(k.first_name));
    const hello = names.length > 1 ? `Hoi ${names.slice(0, -1).join(", ")} und ${names.slice(-1)}!` : `Hoi ${names[0]}!`;
    const R = window.GLAB_R;
    app.innerHTML = GL2.topbar() + `<main class="wrap home2" id="main">
      <section class="hello card">
        <div class="hello-t"><p class="eyebrow">${esc(S.me.class_name || "")}</p><h1>${hello}</h1>
          <p>${S.team.length ? "Ihr arbeitet als Team: Alle bekommen die Sterne." : T.stars === 0 ? "Wähle unten ein Fach, dann sammeln wir Sterne." : "Schön, dass du da bist. Wohin geht's heute?"}</p></div>
        <div class="hello-lvl">
          <span class="lvl-ring big" style="--p:${Math.max(3, Math.min(100, pct))}"><b>${i + 1}</b></span>
          <div><small>${i < 100 ? `Level ${i + 1} von 100` : "Legenden-Level"}</small><b class="lvl-name">${esc(L[i].n)}</b>
            <span class="lvl-bar"><i style="width:${Math.max(3, Math.min(100, pct))}%"></i></span>
            <small>${nx ? `noch <b>${nx.s - T.stars} ★</b> bis «${esc(nx.n)}»` : "Alle Level geschafft!"}</small></div>
          <span class="lvl-stars"><i aria-hidden="true">★</i>${T.stars}</span>
        </div>
      </section>
      <div class="home-grid">
        <button type="button" class="room-card card" data-go="room" aria-label="gLiTChs Zimmer öffnen">
          <span class="room-prev">${R ? R.roomSVG(roomOf()) : ""}<span class="room-prev-g">${gl("happy", { outfit: GL2.outfit(), lp: GL2.isLP(), calm: true })}</span></span>
          <span class="room-card-t"><b>gLiTChs Zimmer</b><small>Outfit, Farbe, Möbel, Emotes und Diplome</small></span><span class="go-arrow" aria-hidden="true">→</span>
        </button>
        <button type="button" class="town-card card" data-go="town" aria-label="Klassenstadt öffnen"><span class="town-ic" aria-hidden="true">🏘️</span><span class="room-card-t"><b>Klassenstadt</b><small>Jedes Kind hat ein Haus. Mit euren Sternen wächst die Stadt.</small></span><span class="go-arrow" aria-hidden="true">→</span></button>
        <section class="subj-sec" aria-labelledby="fh">
          <div class="sec-h"><h2 id="fh">Fächer</h2></div>
          <div class="subjects">${H.subjects.map(s => {
            const th = themesOf(s.id), mods = subjMods(s.id), got = E.subjStars(s.id);
            return `<button type="button" class="subj${th.length ? "" : " empty"}" style="--c:${s.color}" data-subj="${s.id}">
              <span class="subj-ic" aria-hidden="true"><svg viewBox="0 0 24 24">${s.icon}</svg></span>
              <span class="subj-t"><span class="short">${esc(s.short)}</span><b>${esc(s.name)}</b>
              <small>${th.length ? `${th.length} ${th.length === 1 ? "Thema" : "Themen"} · ★ ${got}` : "Bald gibt es hier Themen."}</small></span>
              ${mods.length ? `<span class="subj-bar"><i style="width:${Math.min(100, Math.round(mods.filter(m => E.modStars(m) > 0).length / mods.length * 100))}%"></i></span>` : ""}
            </button>`;
          }).join("")}</div>
        </section>
      </div>
    </main>${footer()}`;
    GL2.bindTop();
    $$("[data-subj]").forEach(b => b.onclick = () => go({ name: "subject", id: b.dataset.subj }));
    if (!R) GL2.loadLib().then(() => { if (S.view.name === "home") { const p = $(".room-prev"); if (p) p.insertAdjacentHTML("afterbegin", window.GLAB_R.roomSVG(roomOf())); } }).catch(() => {});
  }
  const roomOf = () => { const r = (S.me.extras || {}).room; return r && Object.keys(r).length ? r : { links: "bett", teppich: "teppichrot" }; };

  /* =================================================================
     Fachseite: Themen (Module kommen im nächsten Schritt)
     ================================================================= */
  const cover = svg => /preserveAspectRatio/.test(svg.slice(0, 300)) ? svg.replace(/preserveAspectRatio="[^"]*"/, 'preserveAspectRatio="xMidYMid slice"') : svg.replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ');
  function viewSubject(id) {
    const s = H.subjects.find(x => x.id === id); if (!s || !S.me) return go({ name: "home" });
    const E = GL2.engine(), th = themesOf(id);
    const tMods = t => E.sortMods(H.modules.filter(m => m.theme === t.id && E.visMod(m)), t.id, S.me.class_settings);
    app.innerHTML = GL2.topbar() + `<main class="wrap" id="main">
      <div class="page-h"><button type="button" class="btn small" data-go="home">← Alle Fächer</button></div>
      <header class="subj-hero" style="--c:${s.color}">
        <div class="subj-hero-art" aria-hidden="true">${cover((H.subjectArt && H.subjectArt[id]) || "")}</div>
        <div class="subj-hero-t"><p class="eyebrow">${esc(s.short)}</p><h1>${esc(s.name)}</h1><p>★ ${E.subjStars(id)} Sterne gesammelt</p></div>
      </header>
      <div class="soon-box card"><span aria-hidden="true">🚧</span><div><b>Die Module ziehen bald in Glitchlab 2.0 um.</b><p>Bis dahin arbeitest du wie gewohnt in Glitchlab 1.0. Deine Sterne zählen überall gleich.</p></div>
        <a class="btn primary" href="${V1}">In Glitchlab 1.0 öffnen →</a></div>
      ${th.length ? `<div class="themes">${th.map(t => { const ms = tMods(t), got = ms.reduce((a, m) => a + E.modStars(m), 0);
        return `<article class="theme card" style="--mc:${t.c};--mc2:${t.c2}">
          <span class="theme-art" aria-hidden="true">${(H.themeArt && H.themeArt[t.art]) || ""}</span>
          <div class="theme-t"><h2>${esc(t.title)}</h2><p>${esc(t.teaser || "")}</p>
          <small>${ms.length} ${ms.length === 1 ? "Modul" : "Module"} · ★ ${got}</small></div></article>`; }).join("")}</div>`
        : `<p class="hint">In diesem Fach gibt es noch keine Themen.</p>`}
    </main>${footer()}`;
    GL2.bindTop();
  }

  /* =================================================================
     Einstellungen
     ================================================================= */
  function viewSettings() {
    if (!S.me) return go({ name: "names" });
    const P = GL2.prefs, T = GL2.T || GL2.refresh(), cur = (S.me.extras || {}).siteBg || "std";
    const seg = (key, opts) => `<div class="seg" role="radiogroup">${opts.map(([v, t]) => `<button type="button" role="radio" class="seg-b${P[key] === v ? " on" : ""}" aria-checked="${P[key] === v}" data-pref="${key}" data-val="${v}">${t}</button>`).join("")}</div>`;
    const tog = (key, on, t, sub) => `<label class="tog"><span><b>${t}</b>${sub ? `<small>${sub}</small>` : ""}</span><input type="checkbox" data-tog="${key}" ${on ? "checked" : ""}><i aria-hidden="true"></i></label>`;
    const bgs = GL2.siteBgs(T);
    const voiceList = GL2.voice ? GL2.voice.list() : [], curVoice = GL2.voice && GL2.voice.current();
    app.innerHTML = GL2.topbar() + `<main class="wrap settings" id="main">
      <div class="page-h"><button type="button" class="btn small" data-go="home">← Start</button><h1>Einstellungen</h1></div>
      <div class="set-grid">
        <section class="card set-sec"><h2><span aria-hidden="true">💜</span> gLiTCh, dein Begleiter</h2>
          <div class="set-row"><span><b>Wie viel soll gLiTCh reden?</b><small>Antippen geht immer.</small></span>${seg("talk", [["viel", "Viel"], ["normal", "Normal"], ["wenig", "Wenig"]])}</div>
          <div class="set-row"><span><b>Wie gross?</b></span>${seg("size", [["klein", "Klein"], ["normal", "Normal"], ["gross", "Gross"]])}</div>
          <div class="set-row"><span><b>Ausprobieren</b><small>Lange drücken zeigt dein Emote.</small></span><div class="row"><button type="button" class="btn small" data-try="say">💬 Sprechen</button><button type="button" class="btn small" data-try="emote">✨ Emote</button></div></div>
        </section>
        <section class="card set-sec"><h2><span aria-hidden="true">🗣️</span> gLiTChs Stimme</h2>
          ${GL2.voice && GL2.voice.ok ? `
          <div class="set-row"><span><b>Wann spricht gLiTCh laut?</b><small>«Beim Antippen»: nur wenn du etwas machst. Nachrichten der Lehrperson liest er immer vor.</small></span>${seg("voice", [["immer", "Immer"], ["tippen", "Beim Antippen"], ["aus", "Aus"]])}</div>
          <div class="set-row"><span><b>Klang</b></span>${seg("voiceClang", [["ki", "✨ KI-Assistent"], ["roboter", "🤖 Roboter"], ["natuerlich", "🙂 iPad-Stimme"]])}</div>
          <div class="set-row"><span><b>Tempo</b></span>${seg("voiceTempo", [["langsam", "Langsam"], ["normal", "Normal"], ["schnell", "Schnell"]])}</div>
          ${P.voiceClang === "natuerlich" && voiceList.length > 1 ? `<label class="set-row" for="voiceSel"><span><b>Stimme</b><small>Stimmen, die auf diesem Gerät installiert sind</small></span>
            <select id="voiceSel" class="sel"><option value="">Automatisch${curVoice ? ` (${esc(curVoice.name)})` : ""}</option>${voiceList.map(v => `<option value="${esc(v.name)}"${P.voiceName === v.name ? " selected" : ""}>${esc(v.name)} · ${esc(v.lang)}</option>`).join("")}</select></label>` : ""}
          ${P.voiceClang !== "natuerlich" || voiceList.length ? "" : `<p class="hint">Auf diesem Gerät ist keine deutsche Stimme installiert. Auf dem iPad: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch.</p>`}
          <div class="row"><button type="button" class="btn small primary" data-try="voice">▶ Stimme anhören</button></div>`
          : `<p class="hint">Dieser Browser kann leider nicht sprechen. Auf dem iPad mit Safari geht es.</p>`}
        </section>
        <section class="card set-sec"><h2><span aria-hidden="true">🎛️</span> Bildschirm und Ton</h2>
          ${tog("sound", P.sound, "Ton", "Geräusche bei Emotes und Spielen")}
          ${tog("big", P.big, "Grosse Schrift", "Alles ist etwas grösser")}
          <div class="set-row"><span><b>Bewegung</b><small>«Ruhig» stoppt Wackeln und Glitzern.</small></span>${seg("motion", [["auto", "Automatisch"], ["ruhig", "Ruhig"], ["voll", "Voll"]])}</div>
        </section>
        <section class="card set-sec wide"><h2><span aria-hidden="true">🌌</span> Hintergrund der Seite</h2>
          <p class="muted">Neue Hintergründe gibt es mit den Leveln. Den Hintergrund von gLiTChs Zimmer wählst du im Zimmer.</p>
          <div class="bg-grid">${bgs.map(x => `<button type="button" class="bg-card${cur === x.id ? " on" : ""}${x.open ? "" : " locked"}" data-sbg="${esc(x.id)}" aria-pressed="${cur === x.id}" ${x.open ? "" : 'aria-disabled="true"'}>
            <span class="bg-th">${siteThumb(x)}</span><b>${x.ic} ${esc(x.n)}</b><small>${x.open ? (cur === x.id ? "aktiv" : "antippen") : esc(x.req)}</small></button>`).join("")}</div>
        </section>
        <section class="card set-sec"><h2><span aria-hidden="true">👤</span> Konto</h2>
          <div class="acc">${kidG("happy", S.me.student)}<div><b>${esc(S.me.student.first_name)}</b><small>${esc(S.me.class_name || "")}${S.team.length ? ` · Team mit ${S.team.map(t => esc(t.student.first_name)).join(", ")}` : ""}</small></div></div>
          <div class="row"><button type="button" class="btn" data-addteam>+ Teampartner</button><button type="button" class="btn danger" data-logout>Abmelden</button></div>
        </section>
        <section class="card set-sec"><h2><span aria-hidden="true">🧪</span> Glitchlab 2.0</h2>
          <p class="muted">Du benutzt die neue Version. Module, Games und der Lehrpersonen-Bereich sind noch in Glitchlab 1.0. Sterne, Outfits und dein Zimmer sind in beiden gleich.</p>
          <a class="btn" href="${V1}">Zu Glitchlab 1.0</a>
        </section>
      </div>
    </main>${footer()}`;
    GL2.bindTop();
    $$("[data-pref]").forEach(b => b.onclick = () => { GL2.setPref(b.dataset.pref, b.dataset.val); if (b.dataset.pref === "talk") GL2.buddy.schedule(); viewSettings(); if (b.dataset.pref === "size") GL2.buddy.say("So gross bin ich jetzt!", "cool", 2000, null, "tap", "size"); if (b.dataset.pref === "voiceClang" || b.dataset.pref === "voiceTempo") GL2.buddy.say("So klinge ich jetzt.", "wink", 2500, null, "tap", "voice_klang"); if (b.dataset.pref === "voice" && b.dataset.val === "aus") GL2.voice.hush(); });
    $$("[data-tog]").forEach(c => c.onchange = () => GL2.setPref(c.dataset.tog, c.checked));
    $("[data-try=say]").onclick = () => GL2.buddy.say(window.GL2_SAY.voice_test.replace("Glitsch", "gLiTCh"), "cool", 5200, null, "tap", "voice_test");
    $("[data-try=emote]").onclick = () => GL2.loadLib().then(() => { GL2.refresh(); GL2.syncLab(); GL2.buddy.emote(); }).catch(() => GL2.buddy.emote("w"));
    $("[data-logout]").onclick = logout;
    const tv = $("[data-try=voice]"); if (tv) tv.onclick = () => { GL2.voice.hush(); const was = GL2.prefs.voice; if (was === "aus") GL2.prefs.voice = "tippen"; GL2.buddy.say(window.GL2_SAY.voice_test.replace("Glitsch", "gLiTCh"), "cool", 5200, null, "tap", "voice_test"); GL2.prefs.voice = was; };
    const vs = $("#voiceSel"); if (vs) vs.onchange = () => { GL2.setPref("voiceName", vs.value); GL2.buddy.say("Das ist meine neue Stimme!", "love", 4000, null, "tap", "voice_new"); };
    $$(".settings [data-addteam]").forEach(b => b.onclick = addTeam);
    $$("[data-sbg]").forEach(b => b.onclick = () => {
      const x = bgs.find(y => y.id === b.dataset.sbg); if (!x) return;
      if (!x.open) { b.animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 300 }); GL2.buddy.react("lock", `Den gibt es noch nicht: ${x.req}`, "bg_lock"); return; }
      GL2.saveExtras({ siteBg: x.id === "std" ? "" : x.id }); viewSettings(); GL2.buddy.react("ok", `${x.n}! Schön hier.`, "bg_ok");
    });
  }
  function siteThumb(x) {
    const w = x.wand || ["#241052", "#4B2696"], u = "st_" + String(x.id).replace(/[^\w-]/g, "");
    return `<svg viewBox="0 0 160 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${w[0]}"/><stop offset="1" stop-color="${w[1] || w[0]}"/></linearGradient></defs><rect width="160" height="64" fill="url(#${u})"/>${x.svg || ""}</svg>`;
  }

  /* =================================================================
     Start der App
     ================================================================= */
  try { S.be = await window.GLBackend.create(); }
  catch (e) { app.innerHTML = `<main class="wrap gate"><div class="card gate-card">${gl("sad")}<h1>Keine Verbindung</h1><p>Glitchlab erreicht die Datenbank nicht. Prüf das Internet und lade die Seite neu.</p></div></main>`; return; }
  /* wie 1.0: alte Lab-Zeilen beim Laden umrechnen, damit die Sterne gleich zählen */
  { const orig = S.be.me.bind(S.be); S.be.me = async t => { const r = await orig(t); if (r && Array.isArray(r.progress) && window.GL2FixLabRows) r.progress = window.GL2FixLabRows(r.progress); return r; }; }
  if (S.token) {
    try { await GL2.loadMe(); const last = store.get("gl2.view", null, true); go(last && last.name ? last : { name: "home" }); GL2.loadLib().catch(() => {}); return; }
    catch (e) { S.token = ""; store.del("glhub.token"); }
  }
  go({ name: S.code ? "names" : "code" });
})();
