/* =====================================================================
   Glitchlab 2.0 · gLiTCh als fester Begleiter
   Sitzt in jeder Ansicht unten rechts, trägt das eigene Outfit,
   spricht, reagiert auf Antippen, Streicheln und langes Drücken (Emote)
   und überbringt die Nachrichten der Lehrperson.
   ===================================================================== */
(function () {
  const GL2 = window.GL2, G = window.GLGlitch, { esc } = GL2;
  const TALK = { viel: 30000, normal: 75000, wenig: 0 };
  /* k = Schlüssel der Aufnahme in js/glitch-text.js */
  const IDLE = [
    { k: "idle1", t: "Psst … ich bin immer da, wenn du mich brauchst." },
    { k: "idle2", t: "Tipp mich lange an, dann zeige ich dir ein Emote!" },
    { k: "idle3", t: "Streichel mich mal, das kitzelt so schön." },
    { k: "idle4", t: "In meinem Zimmer kannst du mich anziehen. 👕" },
    { k: "idle5", t: "Jeder Stern bringt dich dem nächsten Level näher. ⭐" },
    { k: "idle6", t: "Kleine Pause? Kurz strecken, dann weiter!" },
    { k: "idle7", t: "Pixel-Power! 💜" }
  ];
  const PET = [{ k: "pet1", t: "Hihi, das kitzelt! 💜" }, { k: "pet2", t: "Mehr! Mehr streicheln!" }, { k: "pet3", t: "Prrr … ich schnurre wie ein Computer." }];
  const B = { el: null, g: null, say: null, timer: null, idleT: null, sleepT: null, mood: "happy", hidden: false, busy: false, tipN: 0, lastTouch: Date.now(), pinned: false };

  const svg = mood => G.svg(mood, "#8B5CFF", { outfit: GL2.outfit(), lp: GL2.isLP() });
  function paint(mood) { B.mood = mood || B.mood; if (B.g && !B.g.dataset.emo) B.g.querySelector(".glitch").innerHTML = svg(B.mood); }

  function build() {
    if (B.el) return;
    B.el = document.createElement("aside"); B.el.className = "buddy"; B.el.id = "buddy"; B.el.setAttribute("aria-label", "gLiTCh, dein Begleiter");
    B.el.innerHTML = `<div class="buddy-say" role="status" hidden><b class="buddy-name">gLiTCh</b><p></p><div class="buddy-act"></div></div>
      <button type="button" class="buddy-g" aria-label="gLiTCh antippen"><span class="glitch">${svg("happy")}</span><span class="buddy-shadow" aria-hidden="true"></span><span class="buddy-z" aria-hidden="true">z</span></button>`;
    document.body.appendChild(B.el);
    B.g = B.el.querySelector(".buddy-g"); B.say = B.el.querySelector(".buddy-say");
    bindTouch();
    document.addEventListener("gl2:outfit", () => paint());
    ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, wake, { passive: true }));
    schedule();
  }

  /* ---------- Sprechen ---------- */
  /* why: «tap» = das Kind hat etwas gemacht, «info» = wichtig (Lehrperson), leer = nebenbei. Entscheidet, ob gLiTCh laut spricht. */
  function say(text, mood = "happy", ms = 5200, actions, why, key) {
    if (!B.el || B.hidden) return;
    clearTimeout(B.timer);
    B.say.querySelector("p").textContent = text;
    const act = B.say.querySelector(".buddy-act"); act.innerHTML = "";
    (actions || []).forEach(a => { const b = document.createElement("button"); b.type = "button"; b.className = "btn small" + (a.primary ? " primary" : ""); b.textContent = a.t; b.onclick = () => { hush(); a.do && a.do(); }; act.appendChild(b); });
    B.say.hidden = false; B.say.classList.remove("pop"); void B.say.offsetWidth; B.say.classList.add("pop");
    B.say.classList.toggle("sticky", !!(actions && actions.length) && !ms);
    paint(mood); hop();
    const spoken = GL2.voice && GL2.voice.speak(text, why, [B.g.querySelector(".glitch")], key);
    if (ms) B.timer = setTimeout(function later() { if (spoken && GL2.voice.isSpeaking()) { B.timer = setTimeout(later, 800); return; } hide(); }, ms + Math.min(4000, text.length * 25));
  }
  function hide() { clearTimeout(B.timer); if (B.say) B.say.hidden = true; if (B.mood !== "sleep") paint("happy"); }
  function hush() { hide(); if (GL2.voice) GL2.voice.hush(); }
  function hop() { if (!B.g || document.documentElement.classList.contains("calm")) return; B.g.classList.remove("hop"); void B.g.offsetWidth; B.g.classList.add("hop"); }

  /* ---------- Einschlafen und Aufwachen ---------- */
  function schedule() {
    clearInterval(B.idleT); clearTimeout(B.sleepT);
    const every = TALK[GL2.prefs.talk] ?? TALK.normal;
    if (every) B.idleT = setInterval(() => { if (B.say.hidden && !B.hidden && document.visibilityState === "visible" && Date.now() - B.lastTouch > 8000) { const x = pick(); say(x.t, "wink", 4500, null, "", x.k); } }, every);
    B.sleepT = setTimeout(sleep, 3 * 60 * 1000);
  }
  function sleep() { if (B.hidden || !B.say.hidden) { B.sleepT = setTimeout(sleep, 60000); return; } B.el.classList.add("asleep"); paint("sleep"); }
  function wake() {
    B.lastTouch = Date.now();
    if (B.el && B.el.classList.contains("asleep")) { B.el.classList.remove("asleep"); paint("happy"); }
    clearTimeout(B.sleepT); B.sleepT = setTimeout(sleep, 3 * 60 * 1000);
  }
  const pick = () => { const all = (GL2.tips ? GL2.tips() : []).concat(IDLE); return all[Math.floor(Math.random() * all.length)]; };

  /* ---------- Antippen, Streicheln, lange drücken ---------- */
  function bindTouch() {
    let down = null, pet = 0, lastPet = 0, longT = null, longDone = false;
    B.g.addEventListener("pointerdown", e => {
      down = { x: e.clientX, y: e.clientY, t: Date.now() }; longDone = false; pet = 0;
      clearTimeout(longT); longT = setTimeout(() => { longDone = true; emote(); }, 650);
    });
    B.g.addEventListener("pointermove", e => {
      if (!down) return;
      const d = Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y);
      if (d > 14) { clearTimeout(longT); pet += d; down.x = e.clientX; down.y = e.clientY; }
      if (pet > 160 && Date.now() - lastPet > 2500) { lastPet = Date.now(); const x = PET[Math.floor(Math.random() * 3)]; say(x.t, "love", 2500, null, "tap", x.k); }
    });
    const up = () => { clearTimeout(longT); down = null; };
    B.g.addEventListener("pointerup", up); B.g.addEventListener("pointercancel", up); B.g.addEventListener("pointerleave", up);
    B.g.addEventListener("contextmenu", e => e.preventDefault());
    B.g.addEventListener("click", () => {
      if (longDone || pet > 160) return;
      if (!B.say.hidden && !B.say.classList.contains("sticky")) { hush(); return; }
      const tips = (GL2.tips ? GL2.tips() : []).concat(IDLE);
      const x = tips[B.tipN++ % tips.length]; say(x.t, ["happy", "wink", "cool", "love"][B.tipN % 4], 4200, null, "tap", x.k);
    });
  }
  /* Emote: das im Zimmer gewählte, sonst «Hopp Schwiiz!» */
  function emote(id) {
    const R = window.GLAB_R; if (!R || !B.g || B.g.dataset.emo) return;
    const ex = (GL2.S.me && GL2.S.me.extras) || {}, T = GL2.T;
    let e = id || ex.emote || "w";
    const x = R.EMOTES.find(y => y.id === e);
    if (!x || !GL2.labR || (T && !GL2.open.emote(x, T))) e = "w";
    try { R.playEmote(B.g.querySelector(".glitch"), e); } catch (err) { hop(); }
  }

  /* ---------- Nachricht der Lehrperson ---------- */
  function announce(msg, onOk) {
    if (!B.el) build();
    const wasHidden = B.hidden; show(true);
    B.el.classList.add("announce");
    say(msg, "happy", 0, [{ t: "OK, verstanden 👍", primary: true, do: () => { B.el.classList.remove("announce"); onOk && onOk(); if (wasHidden) show(false); } }]);
    B.say.querySelector(".buddy-name").textContent = "📢 Nachricht von " + ((window.GL_CONFIG || {}).TEACHER_NAME_DATIV || "der Lehrperson");
    if (GL2.voice) GL2.voice.speak("Nachricht von " + ((window.GL_CONFIG || {}).TEACHER_NAME_DATIV || "der Lehrperson"), "info", [B.g.querySelector(".glitch")], "msg_lp", msg);
    const reset = () => { B.say.querySelector(".buddy-name").textContent = "gLiTCh"; };
    setTimeout(() => { const ok = B.say.querySelector(".buddy-act button"); if (ok) ok.addEventListener("click", reset); }, 0);
    try { const ac = new (window.AudioContext || window.webkitAudioContext)(); [659, 880].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = "square"; o.frequency.value = f; g.gain.value = .04; o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + i * .12); o.stop(ac.currentTime + i * .12 + .1); }); } catch (e) { /* ohne Ton */ }
  }

  function show(on) { if (!B.el) build(); B.hidden = !on; B.el.hidden = !on; if (!on) hush(); }

  GL2.buddy = {
    start() { build(); show(true); paint("happy"); },
    stop() { if (B.el) { B.el.remove(); B.el = null; clearInterval(B.idleT); clearTimeout(B.sleepT); } },
    say, hush, emote, announce, show, paint, schedule,
    /* Kurze Reaktion auf etwas, das gerade passiert ist */
    react(kind, text, key) {
      const M = { ok: "happy", new: "love", lock: "hmm", wow: "shock", cool: "cool", sad: "sad" };
      say(text, M[kind] || "happy", kind === "lock" ? 4200 : 3200, null, "tap", key);
    },
    el: () => B.el
  };
})();
