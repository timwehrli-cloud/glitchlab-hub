/* =====================================================================
   Glitchlab 2.0 · gLiTChs Zimmer
   Links das Zimmer mit gLiTCh (Vorschau live), rechts der Schrank mit
   Reitern: Outfit, Skin, Möbel, Zimmer-Hintergrund, Emotes, Diplome.
   Gespeichert wird in denselben Feldern wie in 1.0.
   ===================================================================== */
(function () {
  const GL2 = window.GL2, G = window.GLGlitch, { $, $$, esc, store, S } = GL2;
  const TABS = [
    { id: "outfit", ic: "👕", n: "Outfit" },
    { id: "skin", ic: "🎨", n: "Farbe" },
    { id: "moebel", ic: "🛋️", n: "Möbel" },
    { id: "wand", ic: "🖼️", n: "Zimmer" },
    { id: "emote", ic: "✨", n: "Emotes" },
    { id: "dip", ic: "📜", n: "Diplome" }
  ];
  const WALL_MAX = 10;
  const RS = Object.assign({ tab: "outfit", slot: "", vf: "mine" }, store.get("gl2.room", {}, true));
  const saveRS = () => store.set("gl2.room", RS, true);
  let NEW = { wd: new Set(), rm: new Set() };

  const ex = () => (S.me && S.me.extras) || {};
  const roomOf = () => { const r = ex().room; return r && Object.keys(r).length ? Object.assign({}, r) : { links: "bett", teppich: "teppichrot" }; };
  const li = () => GL2.levelOf(GL2.T.stars);
  const LV = () => GL2.engine().GD.LEVELS;
  const skins = () => GL2.isLP() ? G.SKINS.filter(x => x.id === "gold") : G.SKINS.filter(x => x.id !== "gold");
  const curSkin = () => GL2.isLP() ? "gold" : (GL2.outfit().skin || "violett");
  const gsvg = (mood, outfit, calm) => G.svg(mood, "#8B5CFF", { outfit, lp: GL2.isLP(), calm });

  /* ---------- Was ist an der Wand? (wie 1.0: erreichte Diplome der Reihe nach, ohne abgehängte, höchstens 10) ---------- */
  function wallIds() {
    const T = GL2.T, E = GL2.LIB.BADGES.filter(b => T.badges.has(b.id)).map(b => b.id), p = ex();
    if (!Array.isArray(p.wall)) return E.slice(0, WALL_MAX);
    const list = p.wall.filter(id => T.badges.has(id)), known = new Set(p.wallKnown || []);
    E.forEach(id => { if (list.length < WALL_MAX && !list.includes(id) && !known.has(id)) list.push(id); });
    return list.slice(0, WALL_MAX);
  }

  /* ---------- Neu seit dem letzten Besuch ---------- */
  function markNew() {
    const T = GL2.T, R = window.GLAB_R, p = ex();
    const wd = GL2.LIB.OUTFITS.filter(x => GL2.open.outfit(x, T)).map(x => x.id).concat(skins().filter(x => GL2.open.skin(x, T)).map(x => "sk:" + x.id));
    const rm = R.ROOM.filter(x => GL2.open.room(x, T)).map(x => x.id).concat(GL2.roomBgs(T).filter(x => x.open).map(x => "bg:" + x.id));
    const diff = (ids, old) => Array.isArray(old) ? new Set(ids.filter(i => !old.includes(i))) : new Set();
    NEW = { wd: diff(wd, p.seenW), rm: diff(rm, p.seenR) };
    if (JSON.stringify(wd) !== JSON.stringify(p.seenW) || JSON.stringify(rm) !== JSON.stringify(p.seenR)) GL2.saveExtras({ seenW: wd, seenR: rm, seen: wd.length, roomSeen: rm.length });
  }

  /* ---------- Bausteine ---------- */
  function stageHTML() {
    const R = window.GLAB_R, ids = wallIds();
    const dips = R.WALL_SLOTS.map((sl, k) => {
      const b = GL2.LIB.BADGES.find(x => x.id === ids[k]), pos = R.diplomaPos(k);
      if (!b) return "";
      return `<button type="button" class="r2-dip" data-dipinfo="${esc(b.id)}" style="left:${pos.left}%;top:${pos.top}%;width:${pos.w}%;rotate:${pos.r}deg;--bc:${DIPCOL[k % DIPCOL.length]}" aria-label="Diplom ${esc(b.n)}">${b.art || ""}</button>`;
    }).join("");
    return `${R.roomSVG(roomOf())}${dips}
      <button type="button" class="r2-g" aria-label="gLiTCh: antippen für ein Emote"><span class="glitch">${gsvg("happy", GL2.outfit())}</span></button>
      <p class="r2-say" role="status" hidden></p>`;
  }
  const DIPCOL = ["#FFC21A", "#00E5FF", "#FF2BD6", "#3CFF7A", "#B79CFF", "#FF7A00"];

  function lvlHTML() {
    const T = GL2.T, i = li(), L = LV(), nx = L[i + 1], pct = nx ? Math.round(100 * (T.stars - L[i].s) / (nx.s - L[i].s)) : 100;
    return `<div class="lvl">
      <span class="lvl-ring" style="--p:${Math.max(3, Math.min(100, pct))}"><b>${i + 1}</b></span>
      <div class="lvl-t"><small>${i < 100 ? `Level ${i + 1} von 100` : "Legenden-Level"}</small><b>${esc(L[i].n)}</b>
        <span class="lvl-bar"><i style="width:${Math.max(3, Math.min(100, pct))}%"></i></span>
        <small>${nx ? `noch <b>${nx.s - T.stars} ★</b> bis «${esc(nx.n)}»` : "Alle Level geschafft!"}</small></div>
      <span class="lvl-stars" aria-label="${T.stars} Sterne"><i aria-hidden="true">★</i>${T.stars}</span>
    </div>`;
  }

  /* Liste je Reiter: [{key, n, open, on, req, thumb, isNew, slot}] */
  function items(tab) {
    const T = GL2.T, R = window.GLAB_R, LIB = GL2.LIB, o = GL2.outfit(), room = roomOf(), e = ex();
    if (tab === "outfit") return LIB.OUTFITS.map(x => ({ key: x.id, n: x.n, slot: x.slot, open: GL2.open.outfit(x, T), on: o[x.slot] === x.id, req: LIB.outfitReq(x), lv: x.lv,
      thumb: `<span class="glitch">${gsvg("happy", { [x.slot]: x.id, skin: o.skin }, true)}</span>`, isNew: NEW.wd.has(x.id) }));
    if (tab === "skin") return skins().map(x => ({ key: x.id, n: x.n, open: GL2.isLP() || GL2.open.skin(x, T), on: curSkin() === x.id, req: x.reqTxt || (x.lv != null ? `ab Level ${x.lv + 1}` : ""), lv: x.lv,
      thumb: `<span class="glitch">${G.svg("happy", "#8B5CFF", { outfit: { skin: x.id }, lp: GL2.isLP(), calm: true })}</span>`, isNew: NEW.wd.has("sk:" + x.id), style: `--sk:${x.base}` }));
    if (tab === "moebel") return R.ROOM.map(x => ({ key: x.id, n: x.n, slot: x.slot, open: GL2.open.room(x, T), on: room[x.slot] === x.id, req: x.reqTxt || `ab Level ${(x.lv || 0) + 1}`, lv: x.lv,
      thumb: `<span class="r2-thumb">${R.thumb(x)}</span>`, isNew: NEW.rm.has(x.id) }));
    if (tab === "wand") { const cur = e.bg || "pixel"; return GL2.roomBgs(T).map(x => ({ key: x.id, n: x.n, open: x.open, on: cur === x.id, req: x.req, lv: x.lv, thumb: bgThumb(x), isNew: NEW.rm.has("bg:" + x.id), wide: true })); }
    if (tab === "emote") return R.EMOTES.map(x => ({ key: x.id, n: x.n, d: x.d, open: GL2.open.emote(x, T), on: (e.emote || "w") === x.id, req: x.req ? (x.req.txt || `Modul «${x.req.mod}» schaffen`) : "von Anfang an",
      thumb: `<span class="r2-emo" aria-hidden="true">${esc(x.ic || "✨")}</span>` }));
    if (tab === "dip") { const hung = wallIds(); return LIB.BADGES.map((b, k) => ({ key: b.id, n: b.n, d: b.d, open: T.badges.has(b.id), on: hung.includes(b.id), req: b.d || "noch offen", mod: b.mod,
      thumb: `<span class="r2-dipthumb" style="--bc:${DIPCOL[k % DIPCOL.length]}">${b.art || "🏅"}</span>` })); }
    return [];
  }
  function bgThumb(x) {
    const w = x.id === "pixel" ? ["#241052", "#4B2696"] : x.id === "chalet" ? ["#6B3F1F", "#9C6534"] : (x.wand || ["#241052", "#4B2696"]), u = "bt_" + String(x.id).replace(/[^\w-]/g, "");
    return `<span class="r2-bgth"><svg viewBox="0 0 160 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${w[0]}"/><stop offset="1" stop-color="${w[1] || w[0]}"/></linearGradient></defs><rect width="160" height="64" fill="url(#${u})"/>${x.svg || (x.id === "chalet" ? '<path d="M0 40h160M0 52h160M40 28v36M120 28v36" stroke="#4A2A12" stroke-width="2"/>' : "")}</svg></span>`;
  }

  function subs(tab) {
    if (tab === "outfit") return (GL2.LIB.SLOTS || window.GL_DATA.SLOTS).map(s => ({ id: s.id, n: s.n }));
    if (tab === "moebel") return window.GLAB_R.ROOM_SLOTS.map(s => ({ id: s.id, n: s.n }));
    return null;
  }

  function nextGift(tab, list) {
    if (!["outfit", "skin", "moebel", "wand"].includes(tab)) return "";
    const i = li(), up = list.filter(x => !x.open && x.lv != null && x.lv > i && x.lv < 9999);
    if (!up.length) {
      const tip = list.filter(x => !x.open && x.req).slice(0, 2);
      return tip.length ? `<div class="r2-next"><span aria-hidden="true">🎁</span><span><b>Zum Beispiel als Nächstes:</b> ${tip.map(x => esc(x.n)).join(", ")}<small>${tip.map(x => esc(x.req)).join(" · ")}</small></span></div>` : "";
    }
    const lv = Math.min(...up.map(x => x.lv)), g = up.filter(x => x.lv === lv), L = LV(), need = L[lv] ? Math.max(0, L[lv].s - GL2.T.stars) : 0;
    return `<div class="r2-next"><span aria-hidden="true">🎁</span><span><b>Nächste Belohnung:</b> ${g.map(x => esc(x.n)).join(", ")}<small>ab Level ${lv + 1}${need ? ` · noch ${need} ★` : ""}</small></span></div>`;
  }

  function lockerHTML() {
    const tab = RS.tab, all = items(tab), sub = subs(tab);
    const bySlot = sub && RS.slot ? all.filter(x => x.slot === RS.slot) : all;
    const mineN = bySlot.filter(x => x.open).length;
    let show = bySlot.filter(x => x.on || RS.vf === "all" || (RS.vf === "mine" ? x.open : !x.open));
    show = show.slice().sort((a, b) => (b.open - a.open) || ((a.lv == null ? 9999 : a.lv) - (b.lv == null ? 9999 : b.lv)));
    const tabNew = t => (t === "outfit" ? items("outfit").some(x => x.isNew) : t === "skin" ? items("skin").some(x => x.isNew) : t === "moebel" ? items("moebel").some(x => x.isNew) : t === "wand" ? items("wand").some(x => x.isNew) : false);
    const intro = {
      outfit: "Antippen zum Anziehen, nochmals antippen zum Ausziehen.",
      skin: GL2.isLP() ? "Lehrpersonen sind immer golden. ✨" : "Welche Farbe soll gLiTCh haben?",
      moebel: "Pro Platz ein Gegenstand. Nochmals antippen räumt ihn weg.",
      wand: "Wähle Wände und Boden für gLiTChs Zimmer.",
      emote: "Antippen spielt das Emote. Das gewählte zeigt gLiTCh, wenn du ihn lange drückst.",
      dip: `Antippen hängt ein Diplom an die Wand oder nimmt es ab (höchstens ${WALL_MAX}).`
    }[tab];
    return `<div class="r2-tabs" role="tablist" aria-label="Schrank">${TABS.map(t => `<button type="button" role="tab" class="r2-tab${t.id === tab ? " on" : ""}" aria-selected="${t.id === tab}" data-rtab="${t.id}"><span aria-hidden="true">${t.ic}</span>${t.n}${tabNew(t.id) ? '<i class="dot" aria-label="neu"></i>' : ""}</button>`).join("")}</div>
      <p class="r2-intro">${intro}</p>
      ${sub ? `<div class="chips" role="group" aria-label="Platz">${[{ id: "", n: "Alle" }].concat(sub).map(s => `<button type="button" class="chip-b${RS.slot === s.id ? " on" : ""}" data-rslot="${s.id}" aria-pressed="${RS.slot === s.id}">${esc(s.n)}</button>`).join("")}</div>` : ""}
      <div class="chips vf" role="group" aria-label="Was anzeigen?">
        ${[["mine", `✓ Meine Sachen`, mineN], ["todo", "🔒 Noch zu holen", bySlot.length - mineN], ["all", "Alle", bySlot.length]].map(([v, t, n]) => `<button type="button" class="chip-b${RS.vf === v ? " on" : ""}" data-rvf="${v}" aria-pressed="${RS.vf === v}">${t} <i>${n}</i></button>`).join("")}</div>
      ${nextGift(tab, bySlot)}
      ${show.length ? `<div class="r2-grid${tab === "wand" ? " wide" : ""}">${show.map(x => `<button type="button" class="r2-item${x.on ? " on" : ""}${x.open ? "" : " locked"}" data-ritem="${esc(x.key)}" aria-pressed="${x.on}" ${x.open ? "" : 'aria-disabled="true"'}${x.style ? ` style="${x.style}"` : ""}>
          ${x.isNew ? '<span class="r2-new">NEU</span>' : ""}${x.thumb}<b>${esc(x.n)}</b>
          <small>${x.open ? (x.on ? (tab === "dip" ? "an der Wand" : tab === "emote" ? "gewählt" : "aktiv") : (tab === "dip" ? "erreicht" : "antippen")) : esc(x.req)}</small>
          ${x.open ? "" : '<span class="r2-lock" aria-hidden="true">🔒</span>'}</button>`).join("")}</div>`
        : `<p class="r2-empty">${RS.vf === "mine" ? "Hier ist noch nichts frei. Unter «🔒 Noch zu holen» siehst du, wie du etwas bekommst." : "Hier hast du schon alles! 🎉"}</p>`}`;
  }

  /* ---------- Sprechblase im Zimmer ---------- */
  let sayT = null;
  function roomSay(text, mood = "happy", key) {
    const p = $(".r2-say"), g = $(".r2-g .glitch"); if (!p) return;
    p.textContent = text; p.hidden = false; p.classList.remove("pop"); void p.offsetWidth; p.classList.add("pop");
    if (g && !g.dataset.emo) g.innerHTML = gsvg(mood, GL2.outfit());
    if (GL2.voice) GL2.voice.speak(text, "tap", [$(".r2-g .glitch")], key);
    clearTimeout(sayT); sayT = setTimeout(() => { p.hidden = true; const gg = $(".r2-g .glitch"); if (gg && !gg.dataset.emo) gg.innerHTML = gsvg("happy", GL2.outfit()); }, 3600 + Math.min(3000, text.length * 25));
  }
  const shake = el => el && el.animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 300 });

  /* ---------- Antippen ---------- */
  function pick(key, btn) {
    const tab = RS.tab, x = items(tab).find(i => i.key === key); if (!x) return;
    if (!x.open) { shake(btn); roomSay(`Das gibt es noch nicht. ${x.req}`, "hmm", "room_locked"); return; }
    const R = window.GLAB_R;
    if (tab === "outfit") {
      const o = Object.assign({}, GL2.outfit()), it = GL2.LIB.OUTFITS.find(y => y.id === key);
      o[it.slot] = o[it.slot] === key ? null : key;
      GL2.saveExtras({ outfit: o, outfitAt: Date.now() });
      refresh(); roomSay(o[it.slot] ? (it.say || `${it.n}: steht mir!`) : "Ausgezogen. Etwas anderes?", o[it.slot] ? "happy" : "wink", o[it.slot] ? "outfit_on" + (1 + Math.floor(Math.random() * 3)) : "outfit_off");
    } else if (tab === "skin") {
      if (GL2.isLP()) return;
      const o = Object.assign({}, GL2.outfit(), { skin: key === "violett" ? null : key });
      GL2.saveExtras({ outfit: o, outfitAt: Date.now() }); refresh(); roomSay(`Neue Farbe: ${x.n}! Wie sehe ich aus?`, "love", "skin");
    } else if (tab === "moebel") {
      const it = R.ROOM.find(y => y.id === key), room = roomOf();
      room[it.slot] = room[it.slot] === key ? null : key;
      GL2.saveExtras({ room, prefsAt: Date.now() }); refresh(); roomSay(room[it.slot] ? `${it.n}: perfekt hier!` : "Weggeräumt!", room[it.slot] ? "happy" : "wink", room[it.slot] ? "moebel_on" : "moebel_off");
    } else if (tab === "wand") {
      window.GLAB_ROOMBG = key; GL2.saveExtras({ bg: key }); refresh(); roomSay(`${x.n}! Gemütlich.`, "love", "wand");
    } else if (tab === "emote") {
      GL2.saveExtras({ emote: key }); refresh();
      const g = $(".r2-g .glitch"); try { R.playEmote(g, key); } catch (e) { /* egal */ }
    } else if (tab === "dip") {
      const hung = wallIds(), known = new Set(ex().wallKnown || []);
      let wall;
      if (hung.includes(key)) { wall = hung.filter(i => i !== key); known.add(key); roomSay(`«${x.n}» abgehängt.`, "wink", "dip_off"); }
      else if (hung.length >= WALL_MAX) { shake(btn); roomSay(`Die Wand ist voll (${WALL_MAX}). Nimm zuerst ein Diplom ab.`, "hmm", "dip_full"); return; }
      else { wall = hung.concat(key); roomSay(`«${x.n}» hängt jetzt an der Wand!`, "happy", "dip_on"); }
      GL2.saveExtras({ wall, wallKnown: [...known] }); refresh();
    }
  }

  /* ---------- Zeichnen und Binden ---------- */
  function refresh(lockerOnly) {
    if (S.view.name !== "room") return;
    if (!lockerOnly) { const st = $("#r2Stage"); if (st) { const say = $(".r2-say"), keep = say && !say.hidden ? say.textContent : ""; st.innerHTML = stageHTML(); bindStage(); if (keep) { const p = $(".r2-say"); p.textContent = keep; p.hidden = false; } } }
    const lk = $("#r2Locker"); if (lk) { const sc = $(".r2-grid") ? $(".r2-grid").scrollTop : 0; lk.innerHTML = lockerHTML(); bindLocker(); const g = $(".r2-grid"); if (g) g.scrollTop = sc; }
  }
  function bindStage() {
    const g = $(".r2-g"); if (!g) return;
    g.onclick = () => { const e = ex().emote || "w", x = window.GLAB_R.EMOTES.find(y => y.id === e); try { window.GLAB_R.playEmote($(".glitch", g), x && GL2.open.emote(x, GL2.T) ? e : "w"); } catch (err) { /* egal */ } };
    $$("[data-dipinfo]").forEach(b => b.onclick = () => { const d = GL2.LIB.BADGES.find(x => x.id === b.dataset.dipinfo); if (d) roomSay(`Diplom «${d.n}»${d.d ? ": " + d.d : ""}`, "cool", "dip_info"); });
  }
  function bindLocker() {
    $$("[data-rtab]").forEach(b => b.onclick = () => { RS.tab = b.dataset.rtab; RS.slot = ""; saveRS(); refresh(true); });
    $$("[data-rslot]").forEach(b => b.onclick = () => { RS.slot = b.dataset.rslot; saveRS(); refresh(true); });
    $$("[data-rvf]").forEach(b => b.onclick = () => { RS.vf = b.dataset.rvf; saveRS(); refresh(true); });
    $$("[data-ritem]").forEach(b => b.onclick = () => pick(b.dataset.ritem, b));
    const tl = $(".r2-tabs");
    if (tl) tl.onkeydown = e => { if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return; const i = TABS.findIndex(t => t.id === RS.tab), n = TABS[(i + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length]; RS.tab = n.id; RS.slot = ""; saveRS(); refresh(true); setTimeout(() => { const t = $(`[data-rtab="${n.id}"]`); if (t) t.focus(); }, 0); };
  }

  GL2.viewRoom = async function (app) {
    app.innerHTML = GL2.topbar() + `<main class="wrap room2" id="main">
      <div class="page-h"><button type="button" class="btn small" data-go="home">← Start</button><h1>gLiTChs Zimmer</h1></div>
      <div class="r2-loading" id="r2Load"><span class="glitch">${gsvg("happy", GL2.outfit())}</span><p>gLiTCh räumt kurz auf …</p></div></main>`;
    GL2.bindTop();
    GL2.buddy.show(false);
    try { await GL2.loadLib(); }
    catch (e) { const l = $("#r2Load"); if (l) l.innerHTML = `<span class="glitch">${gsvg("sad", GL2.outfit())}</span><p>Das Zimmer konnte nicht geladen werden. Prüf das Internet.</p><button type="button" class="btn primary" data-retry>Nochmals versuchen</button>`; const r = $("[data-retry]"); if (r) r.onclick = () => location.reload(); return; }
    if (S.view.name !== "room") return;
    GL2.refresh(); GL2.syncLab(); markNew();
    const m = $("#main"); if (!m) return;
    m.innerHTML = `<div class="page-h"><button type="button" class="btn small" data-go="home">← Start</button><h1>gLiTChs Zimmer</h1></div>
      <div class="r2-layout">
        <section class="r2-left" aria-label="Zimmer">
          <div class="r2-stage" id="r2Stage">${stageHTML()}</div>
          ${lvlHTML()}
          <div class="row r2-under"><button type="button" class="btn small" data-go="room3d">🧊 3D-Zimmer (Test)</button><button type="button" class="btn small ghost" data-levels>🏆 Alle Level ansehen</button></div>
        </section>
        <section class="r2-locker card" id="r2Locker" aria-label="Schrank">${lockerHTML()}</section>
      </div>`;
    GL2.bindTop(); bindStage(); bindLocker();
    $("[data-levels]").onclick = levelsSheet;
    const n = NEW.wd.size + NEW.rm.size;
    setTimeout(() => roomSay(n ? `Juhu, ${n} neue ${n === 1 ? "Sache" : "Sachen"} für mich! Schau mal bei «NEU».` : `Willkommen in meinem Zimmer, ${S.me.student.first_name}! Entschuldige die Unordnung. Roboter räumen nie auf.`, n ? "love" : "happy", n ? "room_new" : "room_welcome"), 350);
  };

  /* ---------- Alle Level ---------- */
  function levelsSheet() {
    const L = LV(), i = li(), T = GL2.T;
    const list = L.slice(0, Math.max(100, i + 3));
    GL2.sheet(`<h2>Alle Level</h2><p class="muted">Du hast <b>${T.stars} ★</b> und bist auf Level ${i + 1}.</p>
      <ol class="lv-list">${list.map((l, k) => `<li class="${k < i ? "done" : k === i ? "now" : ""}"><span class="lv-n">${k + 1}</span><b>${esc(l.n)}</b><small>${l.s} ★</small></li>`).join("")}</ol>`,
      el => { const now = el.querySelector(".lv-list .now"); if (now) now.scrollIntoView({ block: "center" }); });
  }
})();
