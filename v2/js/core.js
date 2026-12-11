/* =====================================================================
   Glitchlab 2.0 · Kern
   Zustand, Speicher, Meldungen, Belohnungen (gleiche Regeln wie 1.0)
   und die Verbindung zur Lehrperson (Pause, Nachricht, «Wer ist wo?»).
   ===================================================================== */
(function () {
  const GL2 = window.GL2 = window.GL2 || {};
  const H = window.GLHub, G = window.GLGlitch, CFG = window.GL_CONFIG || {};

  /* ---------- kleine Helfer ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const store = {
    get(k, d, ss) { try { const v = (ss ? sessionStorage : localStorage).getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v, ss) { try { (ss ? sessionStorage : localStorage).setItem(k, JSON.stringify(v)); } catch (e) { /* ok */ } },
    del(k, ss) { try { (ss ? sessionStorage : localStorage).removeItem(k); } catch (e) { /* ok */ } }
  };
  Object.assign(GL2, { $, $$, esc, store });

  /* Gleiche Speicher-Schlüssel wie 1.0: Wer in 1.0 angemeldet ist, ist es auch in 2.0 (und umgekehrt) */
  const S = GL2.S = {
    be: null,
    code: store.get("glhub.code", ""),
    cls: null,
    token: store.get("glhub.token", ""),
    me: null,
    team: store.get("glhub.team", [], true),
    view: { name: "boot" },
    live: {}
  };
  GL2.saveTeam = () => store.set("glhub.team", S.team, true);

  /* ---------- Einstellungen auf diesem Gerät ---------- */
  const PREF_DEF = { talk: "normal", size: "normal", motion: "auto", big: false, sound: true };
  GL2.prefs = Object.assign({}, PREF_DEF, store.get("gl2.prefs", {}));
  GL2.prefs.sound = (() => { try { return localStorage.getItem("promptBaukasten.sound") !== "off"; } catch (e) { return true; } })();
  GL2.setPref = (k, v) => {
    GL2.prefs[k] = v; store.set("gl2.prefs", Object.assign({}, GL2.prefs, { sound: undefined }));
    if (k === "sound") { try { localStorage.setItem("promptBaukasten.sound", v ? "on" : "off"); } catch (e) { /* ok */ } }
    GL2.applyPrefs();
  };
  GL2.applyPrefs = () => {
    const P = GL2.prefs, b = document.documentElement;
    b.classList.toggle("big-text", !!P.big);
    b.classList.toggle("calm", P.motion === "ruhig" || (P.motion === "auto" && matchMedia("(prefers-reduced-motion: reduce)").matches));
    b.dataset.buddy = P.size;
  };

  /* ---------- Meldungen ---------- */
  const toastBox = document.createElement("div"); toastBox.className = "toasts"; toastBox.setAttribute("aria-live", "polite");
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(toastBox));
  GL2.toast = (text, kind = "", ms = 3400) => {
    if (!toastBox.isConnected) document.body.appendChild(toastBox);
    const t = document.createElement("div"); t.className = "toast " + kind; t.textContent = text;
    toastBox.appendChild(t); setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 300); }, ms);
  };

  /* ---------- Rechen-Kern aus 1.0 (Sterne, Level, eingebaute Belohnungen) ---------- */
  let extT = null;
  GL2.saveExtras = x => {
    if (!S.me) return;
    const oldO = JSON.stringify((S.me.extras || {}).outfit || {});
    S.me.extras = Object.assign({}, S.me.extras || {}, x);
    if ("siteBg" in x) GL2.applySiteBg();
    if (JSON.stringify(S.me.extras.outfit || {}) !== oldO) document.dispatchEvent(new CustomEvent("gl2:outfit"));
    clearTimeout(extT); extT = setTimeout(() => { extT = null; S.be.saveExtras(S.token, S.me.extras).catch(() => {}); }, 700);
  };
  GL2.flushExtras = async () => { if (extT && S.me) { clearTimeout(extT); extT = null; try { await S.be.saveExtras(S.token, S.me.extras); } catch (e) { /* egal */ } } };
  GL2.engine = () => {
    if (!GL2.E) GL2.E = window.GL2Engine(S, { toast: GL2.toast, saveExtras: GL2.saveExtras });
    return GL2.E;
  };

  /* ---------- Belohnungen: alles, was ein Kind freigeschaltet hat ----------
     context() rechnet genau wie die Brücke in 1.0 (js/app.js · GLHubBridge.context). */
  const teamSig = () => [S.me.student.id, ...S.team.map(t => t.student.id)].sort().join("_");
  const initials = () => [S.me.student, ...S.team.map(t => t.student)].map(k => k.first_name.charAt(0).toUpperCase()).join("+");
  GL2.context = () => {
    const E = GL2.engine(), GD = E.GD;
    const kid = s => ({ id: s.id, n: s.first_name, c: s.color });
    const mods = {}; let labSum = 0;
    H.modules.filter(m => m.kind === "lab" && !m.alias).forEach(m => {
      const p = E.progOf(m.id, "lab"), done = E.lpStat(m) === "fertig"; if (!p && !done) return;
      const d = (p && p.data) || {}, stars = done ? E.fullAct({ maxStars: null }, p ? p.stars : 0) : p.stars;
      mods[m.lab] = { stars, badges: [...new Set([...(d.badges || []), ...(done ? E.labBadges(m) : [])])], fed: d.fed || 0, deaths: d.deaths || 0 };
      labSum += stars;
    });
    const hubDone = H.modules.filter(m => m.kind !== "lab" && E.modStars(m) > 0).map(m => "hub:" + m.id);
    mods.hub = { stars: Math.max(0, E.allStars() - labSum), badges: [...E.myBadges(), ...hubDone], fed: E.myMax("fed"), deaths: E.myMax("deaths") };
    const up = H.uploadExtras(m => E.modStars(m), m => E.upBadges(m.id), E.isLP(), () => E.levelOf(E.allStars()) + 1);
    const bi = E.builtinExtras(); up.custom.bgs = bi.bgs.concat(up.custom.bgs || []);
    ["dips", "mods", "emotes", "skins", "room"].forEach(k => { up.custom[k] = (bi.custom[k] || []).concat(up.custom[k] || []); });
    mods.hub.badges = [...new Set([...mods.hub.badges, ...up.earned, ...bi.earned])];
    if (E.isLP()) {
      mods.hub.stars = GD.LEVELS[99].s + (window.GL_PRESTIGE ? GL_PRESTIGE.RANKS.length * GL_PRESTIGE.STEP : 0) + 1;
      mods.hub.badges = [...new Set([...mods.hub.badges, ...GD.BADGES.map(b => b.id), ...H.modules.map(m => "hub:" + m.id)])];
      mods.hub.fed = 99; mods.hub.deaths = 9;
    }
    return {
      lp: E.isLP(), me: kid(S.me.student), team: S.team.map(t => kid(t.student)), className: S.me.class_name || "",
      code: E.mainCode(), codes: E.classCodes().slice(1), teacher: CFG.TEACHER_NAME_DATIV || "der Lehrperson", quiz: [],
      group: initials(), mods, extras: S.me.extras || {}, workKey: lab => `glhub.w.${teamSig()}.${lab}`, custom: up.custom
    };
  };

  /* Alles zusammenzählen: Sterne, Diplome (Abzeichen), Füttern/Leben aus dem gLiTCh-Lab */
  GL2.totals = ctx => {
    let stars = 0, fed = 0, deaths = 0; const badges = new Set();
    Object.values(ctx.mods || {}).forEach(m => { stars += m.stars || 0; (m.badges || []).forEach(b => badges.add(b)); fed = Math.max(fed, m.fed || 0); deaths = Math.max(deaths, m.deaths || 0); });
    return { stars, badges, fed, deaths };
  };

  /* Die Belohnungs-Liste (Outfits mit Bedingungen, Diplome mit Wandbild) kommt aus dem gLiTCh-Lab.
     2.0 lädt es einmal unsichtbar im Hintergrund, damit die Regeln immer genau gleich sind wie in 1.0. */
  let labP = null, labCtx = null;
  window.GLHubBridge = {
    context() { return labCtx || GL2.context(); },
    saveExtras() { /* das unsichtbare Lab speichert nichts */ },
    report() {}, score() {}, upBadge() {}, upDone() {}, exit() {}, resize() {}, overlay() {},
    glitchSvg(mood) { return G.svg(mood || "happy", "#8B5CFF", { outfit: GL2.outfit(), lp: GL2.isLP(), calm: true }); },
    checkCode() { return false; },
    lib(lib) { GL2.LIB = lib; if (labP && labP.ok) labP.ok(lib); }
  };
  GL2.loadLib = () => {
    if (GL2.LIB) return Promise.resolve(GL2.LIB);
    if (labP) return labP.p;
    labCtx = GL2.context();
    let ok, no; const p = new Promise((a, b) => { ok = a; no = b; });
    labP = { p, ok };
    const fr = document.createElement("iframe");
    fr.className = "lab-hidden"; fr.setAttribute("aria-hidden", "true"); fr.tabIndex = -1; fr.title = "Belohnungen";
    fr.src = "../lab/index.html" + (window.GL_V ? "?v=" + window.GL_V : "") + "#home";
    fr.onload = () => setTimeout(() => {   // falls das Lab die Liste nicht von selbst schickt
      if (GL2.LIB) return;
      try { const w = fr.contentWindow; if (w.GLAB_R) GL2.labR = w.GLAB_R; } catch (e) { /* egal */ }
      if (!GL2.LIB) no(new Error("Belohnungen nicht geladen"));
    }, 4000);
    document.body.appendChild(fr);
    GL2.labFrame = fr;
    return p.then(lib => { try { GL2.labR = fr.contentWindow.GLAB_R; GL2.labSkins = fr.contentWindow.GLAB_SKINS; } catch (e) { /* egal */ } GL2.syncLab(); return lib; });
  };
  /* Bedingungen (Diplom, Level, Schweiz-Module) aus dem Lab in die eigene Zimmer-Bibliothek übernehmen */
  GL2.syncLab = () => {
    const R = window.GLAB_R, LR = GL2.labR; if (!R || !LR) return;
    ["ROOM", "EMOTES"].forEach(k => (LR[k] || []).forEach(src => {
      const x = R[k].find(y => y.id === src.id);
      if (x) ["lv", "badge", "sw", "reqTxt", "req"].forEach(f => { if (f in src) x[f] = src[f]; });
      else R[k].push(Object.assign({}, src));
    }));
  };

  /* Nach jeder Änderung (Login, neue Sterne, Teampartner) neu rechnen */
  GL2.refresh = () => {
    if (!S.me) return null;
    const ctx = GL2.context(), T = GL2.totals(ctx), CU = Object.assign({ outfits: [], emotes: [], room: [], bgs: [], dips: [], mods: [], skins: [] }, ctx.custom);
    window.GLAB_CUSTOM = CU;
    /* eigene Outfits (aus hochgeladenen Modulen) auch auf dem gLiTCh überall zeigen */
    const OUT = window.GL_DATA.OUTFITS; CU.outfits.forEach(o => { if (!OUT.some(x => x.id === o.id)) OUT.push({ id: o.id, slot: o.slot, n: o.n, svg: o.svg }); });
    if (G.addSkins) G.addSkins(CU.skins);
    const R = window.GLAB_R;
    if (R) CU.room.forEach(r => { if (!R.ROOM.some(x => x.id === r.id)) R.ROOM.push({ id: r.id, slot: r.slot, n: r.n, lv: 0, box: r.box, svg: r.svg, badge: r.badge || null, reqTxt: r.reqTxt || "" }); });
    if (R) CU.emotes.forEach(e => { if (!R.EMOTES.some(x => x.id === e.id)) R.EMOTES.push({ id: e.id, n: e.n, d: e.d || "", ic: e.ic || "✨", lv: 9999, req: e.badge ? { badge: e.badge, mod: e.mod, txt: e.reqTxt } : null }); });
    window.GLAB_ROOMBG = (S.me.extras || {}).bg || "pixel";
    GL2.ctx = ctx; GL2.T = T; GL2.CU = CU;
    /* eigene Sterne im Konto merken (für die Klassenstadt) */
    if (!GL2.isLP() && (S.me.extras || {}).stars !== T.stars) GL2.saveExtras({ stars: T.stars });
    return T;
  };

  /* ---------- Freischalt-Regeln (wie im gLiTCh-Lab) ---------- */
  const SW = ["eidgenossen", "helvetik", "mediation", "restauration", "nachbarn", "erfindungen", "politik", "ebenen"];
  GL2.swCount = T => [...T.badges].filter(b => SW.some(x => b.startsWith(x + "_"))).length;
  GL2.levelOf = st => GL2.engine().levelOf(st);
  GL2.isLP = () => !!(S.me && S.me.student && S.me.student.is_teacher);
  GL2.outfit = () => (S.me && S.me.extras && S.me.extras.outfit) || {};
  GL2.open = {
    outfit: (x, T) => {
      if (x.sw && GL2.swCount(T) < x.sw) return false;
      if (x.lv != null && GL2.levelOf(T.stars) < x.lv) return false;
      if (x.badge && !T.badges.has(x.badge) && !(x.alt && T.badges.has(x.alt))) return false;
      if (x.fed && T.fed < x.fed) return false;
      if (x.deaths && T.deaths < x.deaths) return false;
      return true;
    },
    room: (x, T) => x.sw ? GL2.swCount(T) >= x.sw : x.badge ? T.badges.has(x.badge) : (x.lv || 0) <= GL2.levelOf(T.stars),
    emote: (x, T) => !x.req || T.badges.has(x.req.badge),
    bg: (b, T) => (b.lv == null || GL2.levelOf(T.stars) >= b.lv) && (!b.badge || T.badges.has(b.badge)),
    skin: (x, T) => x.id !== "gold" && (x.lv == null || GL2.levelOf(T.stars) >= x.lv) && (!x.badge || T.badges.has(x.badge))
  };
  GL2.isSiteBg = id => /^bg_(l|p)\d/.test(String(id));
  /* Zimmer-Hintergründe und Seiten-Hintergründe */
  GL2.roomBgs = T => [{ id: "pixel", n: "Pixel-Zimmer", ic: "🟪", open: true, req: "" },
    { id: "chalet", n: "Schweizer Chalet", ic: "🏔️", open: T.badges.has("eidgenossen_4"), req: "Alte Eidgenossenschaft schaffen" }]
    .concat(GL2.CU.bgs.filter(x => !GL2.isSiteBg(x.id)).map(x => ({ id: x.id, n: x.n, ic: x.ic || "🖼️", open: GL2.open.bg(x, T), req: x.reqTxt || (x.lv != null ? `ab Level ${x.lv + 1}` : ""), lv: x.lv, wand: x.wand, svg: x.svg })));
  GL2.siteBgs = T => [{ id: "std", n: "Standard", ic: "🌌", open: true, req: "" }]
    .concat(GL2.CU.bgs.filter(x => GL2.isSiteBg(x.id)).map(x => ({ id: x.id, n: x.n, ic: x.ic || "🖼️", open: GL2.open.bg(x, T), req: x.reqTxt || (x.lv != null ? `ab Level ${x.lv + 1}` : ""), lv: x.lv, wand: x.wand, boden: x.boden, svg: x.svg })))
    .sort((a, b) => ((a.lv || 0) - (b.lv || 0)));

  /* Hintergrund der ganzen Seite (gleiche Wahl wie in 1.0) */
  GL2.applySiteBg = () => {
    let el = document.getElementById("siteBg");
    const id = S.me && (S.me.extras || {}).siteBg, b = id && GL2.CU && GL2.CU.bgs.find(x => x.id === id);
    if (!b) { if (el) el.remove(); document.body.classList.remove("has-sitebg"); return; }
    if (!el) { el = document.createElement("div"); el.id = "siteBg"; el.className = "site-bg"; el.setAttribute("aria-hidden", "true"); document.body.prepend(el); }
    if (el.dataset.id === b.id) return;
    const w = b.wand || ["#14062E", "#2A0B5A"], f = b.boden || [w[1]];
    el.dataset.id = b.id; document.body.classList.add("has-sitebg");
    el.innerHTML = `<svg viewBox="0 0 160 64" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sbgG" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${w[0]}"/><stop offset=".75" stop-color="${w[1] || w[0]}"/><stop offset="1" stop-color="${f[0]}"/></linearGradient></defs><rect width="160" height="64" fill="url(#sbgG)"/>${b.svg || ""}</svg><div class="sbg-dim"></div>`;
  };

  /* ---------- Lehrperson live: Pause, Nachricht, «Wer ist wo?» ---------- */
  const LIVE = { t: null, tok: null, shown: "", closed: "" }, PRES = { key: "", at: 0 };
  GL2.where = () => {
    const v = S.view;
    if (v.name === "subject") return { t: "s", n: "2.0 · " + ((H.subjects.find(x => x.id === v.id) || {}).name || "") };
    if (v.name === "room") return { t: "h", n: "2.0 · gLiTChs Zimmer" };
    if (v.name === "room3d") return { t: "h", n: "2.0 · 3D-Zimmer" };
    if (v.name === "town") return { t: "h", n: "2.0 · Klassenstadt" };
    if (v.name === "visit") return { t: "h", n: "2.0 · Besuch bei " + (v.kid ? v.kid.first_name : "") };
    if (v.name === "settings") return { t: "h", n: "2.0 · Einstellungen" };
    return { t: "h", n: "2.0 · Startseite" };
  };
  GL2.presence = () => {
    if (!S.me || !S.token || GL2.isLP()) return;
    const where = GL2.where(), team = S.team.map(t => t.student.first_name), key = JSON.stringify([where, team]);
    if (key === PRES.key && Date.now() - PRES.at < 30000) return;
    PRES.key = key; PRES.at = Date.now();
    const login = store.get("glhub.loginAt", 0);
    GL2.saveExtras({ now: Object.assign({ at: Date.now(), team, mid: "", login }, where) });
  };
  GL2.liveApply = L => {
    S.live = L || {};
    let ov = document.getElementById("livePause");
    if (L.pause && !ov) {
      ov = document.createElement("div"); ov.id = "livePause"; ov.className = "live-pause"; ov.setAttribute("role", "alertdialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Pause");
      ov.innerHTML = `<div class="lpz-box"><span class="glitch lpz-g">${G.svg("cool", "#8B5CFF", { outfit: GL2.outfit() })}</span><h2>⏸ Pause!</h2><p>Hände weg vom Gerät und schau nach vorne zur Lehrperson. 👀</p><p class="lpz-sub">Es geht gleich weiter.</p></div>`;
      document.body.appendChild(ov); try { document.activeElement && document.activeElement.blur(); } catch (e) { /* egal */ }
      if (GL2.voice) GL2.voice.speak("Pause! Hände weg vom Gerät und schau nach vorne.", "info", [ov.querySelector(".lpz-g")], "pause");
    } else if (!L.pause && ov && !ov.classList.contains("out")) { ov.classList.add("out"); setTimeout(() => ov.remove(), 400); }
    const msg = String(L.msg || "").trim(), key = msg ? String(L.msgAt || "") + "|" + msg : "";
    if (!key || key === LIVE.closed || key === LIVE.shown) return;
    LIVE.shown = key;
    if (GL2.buddy) GL2.buddy.announce(msg, () => { LIVE.closed = key; });
  };
  GL2.liveEnsure = () => {
    const want = S.me && S.token && !GL2.isLP() && S.be && S.be.live;
    if (!want) { if (LIVE.t) { clearInterval(LIVE.t); LIVE.t = null; LIVE.tok = null; GL2.liveApply({}); } return; }
    if (LIVE.t && LIVE.tok === S.token) return;
    clearInterval(LIVE.t); LIVE.tok = S.token;
    const tick = async () => { if (!S.me || S.token !== LIVE.tok) return; try { GL2.presence(); } catch (e) { /* egal */ } try { GL2.liveApply(await S.be.live(S.token) || {}); } catch (e) { /* nächstes Mal */ } };
    tick(); LIVE.t = setInterval(tick, 5000);
  };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && LIVE.t && S.me) S.be.live(S.token).then(L => GL2.liveApply(L || {})).catch(() => {}); });

  /* ---------- Sitzung ---------- */
  GL2.nameFix = k => { if (k && k.is_teacher) k.first_name = CFG.TEACHER_NAME || "Lehrperson"; return k; };
  GL2.loadMe = async () => {
    S.me = await S.be.me(S.token); GL2.nameFix(S.me.student);
    try { H.registerCustom(await S.be.kidModules(S.token)); } catch (e) { /* ohne eigene Module weiter */ }
    try { H.registerUploads(await S.be.kidUploads(S.token)); } catch (e) { /* ohne hochgeladene Module weiter */ }
    if (!S.cls) { try { S.cls = await S.be.classByCode(S.code); S.cls.students.forEach(GL2.nameFix); } catch (e) { /* später */ } }
    const ok = [];
    for (const t of S.team) { try { await S.be.me(t.token); if (t.student.class_id === S.me.student.class_id && t.student.id !== S.me.student.id) ok.push(t); } catch (e) { /* abgelaufen */ } }
    S.team = ok; GL2.saveTeam();
    GL2.refresh(); GL2.applySiteBg();
  };
})();
