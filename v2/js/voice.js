/* =====================================================================
   Glitchlab 2.0 · gLiTChs Stimme
   Nutzt die Sprachausgabe, die im Gerät eingebaut ist (Web Speech API):
   gratis, ohne Konto, die Texte verlassen das Gerät nicht.
   Beim Sprechen bewegt sich gLiTChs Mund.
   ===================================================================== */
(function () {
  const GL2 = window.GL2, G = window.GLGlitch;
  const SS = window.speechSynthesis;
  const ok = !!(SS && window.SpeechSynthesisUtterance);
  const CLANG = { roboter: { pitch: 1.55 }, normal: { pitch: 1.1 }, hell: { pitch: 1.95 } };
  const TEMPO = { langsam: .85, normal: 1, schnell: 1.15 };
  Object.entries({ voice: "immer", voiceName: "", voiceClang: "roboter", voiceTempo: "normal" }).forEach(([k, v]) => { if (GL2.prefs[k] == null) GL2.prefs[k] = v; });

  /* ---------- Stimmen auf diesem Gerät ---------- */
  let voices = [];
  const load = () => { if (!ok) return; voices = SS.getVoices().filter(v => /^de(-|_|$)/i.test(v.lang)); };
  if (ok) { load(); SS.addEventListener ? SS.addEventListener("voiceschanged", load) : (SS.onvoiceschanged = load); }
  /* Beste Stimme: gewählte, sonst Schweiz, sonst eine gute deutsche (Erweitert/Premium/Google), sonst irgendeine deutsche */
  function pickVoice() {
    if (!voices.length) load();
    const want = GL2.prefs.voiceName;
    return voices.find(v => v.name === want)
      || voices.find(v => /de-CH/i.test(v.lang))
      || voices.find(v => /(premium|erweitert|enhanced|natural|google)/i.test(v.name))
      || voices.find(v => /^(anna|helena|petra|markus|yannick|martin)/i.test(v.name))
      || voices[0] || null;
  }

  /* ---------- Text so umschreiben, dass er gut klingt ---------- */
  function clean(t) {
    return String(t || "")
      .replace(/gLiTCh/g, "Glitsch").replace(/Glitchlab/gi, "Glitsch-Läb").replace(/\b2\.0\b/g, "zwei punkt null")
      .replace(/(\d+)\s*★/g, "$1 Sterne").replace(/★/g, "Stern")
      .replace(/\bEmotes?\b/g, m => m.endsWith("s") ? "Imouts" : "Imout")
      .replace(/[«»"“”„]/g, "").replace(/[→←↺×⌫]/g, " ")
      .replace(/\p{Extended_Pictographic}|️|‍/gu, "")
      .replace(/\s+/g, " ").trim();
  }

  /* ---------- Mund bewegen ---------- */
  const MOUTHS = ["o", "grin", "small", "o", "flat", "grin"];
  let talkT = null, talkEls = [];
  function mouthOf(el) { const svg = el && el.querySelector("svg"); const ge = svg && svg.querySelector(":scope > .ge"); return ge ? ge.nextElementSibling : null; }
  function startTalk(els) {
    stopTalk();
    talkEls = els.filter(Boolean).map(el => ({ el, m: mouthOf(el) })).filter(x => x.m).map(x => Object.assign(x, { orig: x.m.innerHTML }));
    if (!talkEls.length || !G.MOUTH) return;
    let k = 0;
    talkEls.forEach(x => x.el.classList.add("talking"));
    talkT = setInterval(() => {
      k++; talkEls.forEach(x => { const m = mouthOf(x.el); if (!m) return; if (m !== x.m) { x.m = m; x.orig = m.innerHTML; } m.innerHTML = k % 2 ? (G.MOUTH[MOUTHS[(k >> 1) % MOUTHS.length]] || "") : x.orig; });
    }, 130);
  }
  function stopTalk() {
    clearInterval(talkT); talkT = null;
    talkEls.forEach(x => { x.el.classList.remove("talking"); const m = mouthOf(x.el); if (m) m.innerHTML = x.orig; });
    talkEls = [];
  }

  /* ---------- Sprechen ----------
     why: «tap» (das Kind hat getippt), «info» (wichtig, z. B. Nachricht der Lehrperson), sonst nebenbei */
  let cur = null;
  function speak(text, why, els) {
    if (!ok) return false;
    const mode = GL2.prefs.voice;
    if (mode === "aus") return false;
    if (mode === "tippen" && why !== "tap" && why !== "info") return false;
    const t = clean(text); if (!t) return false;
    try {
      SS.cancel(); stopTalk();
      const u = new SpeechSynthesisUtterance(t), v = pickVoice();
      if (v) u.voice = v;
      u.lang = v ? v.lang : "de-DE";
      u.pitch = (CLANG[GL2.prefs.voiceClang] || CLANG.roboter).pitch;
      u.rate = TEMPO[GL2.prefs.voiceTempo] || 1;
      u.volume = 1;
      u.onstart = () => startTalk(els || []);
      u.onend = u.onerror = () => { if (cur === u) { stopTalk(); cur = null; } };
      cur = u;
      if (SS.paused) SS.resume();
      SS.speak(u);
      /* falls «onstart» auf einem Gerät nicht kommt: Mund trotzdem bewegen */
      setTimeout(() => { if (cur === u && !talkT) startTalk(els || []); }, 400);
      return true;
    } catch (e) { return false; }
  }
  function hush() { if (!ok) return; try { SS.cancel(); } catch (e) { /* egal */ } stopTalk(); cur = null; }

  /* iPad: Die Stimme darf erst nach einem ersten Antippen sprechen. Beim ersten Tippen kurz «leer» sprechen, dann ist sie frei. */
  let unlocked = false;
  const unlock = () => {
    if (unlocked || !ok) return; unlocked = true;
    try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; SS.speak(u); } catch (e) { /* egal */ }
  };
  ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, unlock, { once: false, passive: true, capture: true }));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "visible") hush(); });

  GL2.voice = {
    ok, speak, hush, clean,
    list: () => { load(); return voices.slice(); },
    current: () => pickVoice()
  };
})();
