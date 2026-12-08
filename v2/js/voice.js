/* =====================================================================
   Glitchlab 2.0 · gLiTChs Stimme
   🤖 Roboter: eigene Sprach-Engine im Browser (eSpeak) + Roboter-Effekt
      (Ringmodulator = Stimme wird mit einem tiefen Brummton «multipliziert»,
      dazu ein kurzes metallisches Echo). Läuft ganz auf dem Gerät.
   🙂 Natürlich: die Stimme, die im Gerät eingebaut ist.
   Beim Sprechen bewegt sich gLiTChs Mund im Takt der Lautstärke.
   ===================================================================== */
(function () {
  const GL2 = window.GL2, G = window.GLGlitch;
  const SS = window.speechSynthesis;
  const AC = window.AudioContext || window.webkitAudioContext;
  const canDevice = !!(SS && window.SpeechSynthesisUtterance), canRobo = !!AC;
  const KLANG = {
    roboter: { robo: true, pitch: 34, ring: 52, mix: .7 },
    tief: { robo: true, pitch: 18, ring: 38, mix: .8 },
    natuerlich: { robo: false, pitch: 1 }
  };
  const TEMPO = { langsam: [.85, 135], normal: [1, 160], schnell: [1.15, 190] };
  Object.entries({ voice: "immer", voiceName: "", voiceClang: "roboter", voiceTempo: "normal" }).forEach(([k, v]) => { if (GL2.prefs[k] == null) GL2.prefs[k] = v; });
  if (!KLANG[GL2.prefs.voiceClang]) GL2.prefs.voiceClang = "roboter";   // alte Werte («hell», «normal») → Roboter

  /* ---------- Gerätestimmen ---------- */
  let voices = [];
  const load = () => { if (!canDevice) return; voices = SS.getVoices().filter(v => /^de(-|_|$)/i.test(v.lang)); };
  if (canDevice) { load(); SS.addEventListener ? SS.addEventListener("voiceschanged", load) : (SS.onvoiceschanged = load); }
  function pickVoice() {
    if (!voices.length) load();
    const want = GL2.prefs.voiceName;
    return voices.find(v => v.name === want) || voices.find(v => /de-CH/i.test(v.lang))
      || voices.find(v => /(premium|erweitert|enhanced|natural|google)/i.test(v.name))
      || voices.find(v => /^(anna|helena|petra|markus|yannick|martin)/i.test(v.name)) || voices[0] || null;
  }

  /* ---------- Text so umschreiben, dass er gut klingt ---------- */
  function clean(t) {
    return String(t || "")
      .replace(/gLiTCh/g, "Glitsch").replace(/Glitchlab/gi, "Glitsch-Läb").replace(/\b2\.0\b/g, "zwei punkt null")
      .replace(/(\d+)\s*★/g, "$1 Sterne").replace(/★/g, "Stern")
      .replace(/\bEmotes?\b/g, m => m.endsWith("s") ? "Imouts" : "Imout")
      .replace(/\bTeam\b/g, "Tiem")
      .replace(/[«»"“”„]/g, "").replace(/[→←↺×⌫]/g, " ")
      .replace(/\p{Extended_Pictographic}|️|‍/gu, "")
      .replace(/\s+/g, " ").trim();
  }

  /* ---------- Mund ---------- */
  const mouthOf = el => { const svg = el && el.querySelector("svg"); const ge = svg && svg.querySelector(":scope > .ge"); return ge ? ge.nextElementSibling : null; };
  let talk = null;
  function startTalk(els, level) {
    stopTalk();
    const list = (els || []).filter(Boolean).map(el => { const m = mouthOf(el); return m ? { el, orig: m.innerHTML } : null; }).filter(Boolean);
    if (!list.length || !G.MOUTH) return;
    list.forEach(x => x.el.classList.add("talking"));
    const set = shape => list.forEach(x => { const m = mouthOf(x.el); if (!m) return; m.innerHTML = shape ? G.MOUTH[shape] : x.orig; });
    talk = { list };
    if (level) {   // Mund folgt der Lautstärke
      const step = () => { if (!talk) return; const v = level(); set(v < .025 ? null : v < .07 ? "small" : v < .13 ? "o" : "grin"); talk.raf = requestAnimationFrame(step); };
      step();
    } else {       // Gerätestimme: gleichmässig auf und zu
      const SH = ["o", null, "grin", null, "small", "o", null, "flat"]; let k = 0;
      talk.timer = setInterval(() => set(SH[k++ % SH.length]), 120);
    }
  }
  function stopTalk() {
    if (!talk) return;
    clearInterval(talk.timer); cancelAnimationFrame(talk.raf);
    talk.list.forEach(x => { x.el.classList.remove("talking"); const m = mouthOf(x.el); if (m) m.innerHTML = x.orig; });
    talk = null;
  }

  /* ---------- Roboterstimme ---------- */
  let ctx = null, roboP = null, cur = null;
  function audio() {
    if (!canRobo) return null;
    if (!ctx) { ctx = new AC(); try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* ältere iPads */ } }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  function loadRobo() {
    if (window.GLRobo) return Promise.resolve();
    if (!roboP) roboP = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "vendor/robo-voice.js" + (window.GL2_V ? "?v=" + window.GL2_V : ""); s.onload = ok; s.onerror = () => { roboP = null; no(new Error("Roboterstimme nicht geladen")); }; document.head.appendChild(s); });
    return roboP;
  }
  const decode = (c, buf) => new Promise((ok, no) => { try { const p = c.decodeAudioData(buf, ok, no); if (p && p.then) p.then(ok, no); } catch (e) { no(e); } });
  async function speakRobo(text, els, K, my) {
    const c = audio(); if (!c) throw new Error("kein Audio");
    await loadRobo();
    if (cur !== my) return;
    const wpm = (TEMPO[GL2.prefs.voiceTempo] || TEMPO.normal)[1];
    const wav = window.GLRobo.wav(text, { pitch: K.pitch, speed: wpm, amplitude: 120, wordgap: 1 });
    if (!wav) throw new Error("keine Stimme");
    const buf = await decode(c, wav.slice ? wav.slice(0) : wav);
    if (cur !== my) return;
    /* Effekt-Kette: Quelle → Filter → (trocken + Ringmodulator + Metall-Echo) → Kompressor → Analyse → Lautsprecher */
    const src = c.createBufferSource(); src.buffer = buf;
    const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 160;
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 4200;
    const dry = c.createGain(); dry.gain.value = 1 - K.mix * .55;
    const ring = c.createGain(); ring.gain.value = 0;
    const osc = c.createOscillator(); osc.type = "sine"; osc.frequency.value = K.ring;
    const oscAmt = c.createGain(); oscAmt.gain.value = K.mix; osc.connect(oscAmt); oscAmt.connect(ring.gain);
    const del = c.createDelay(.05); del.delayTime.value = .009;
    const fb = c.createGain(); fb.gain.value = .38; del.connect(fb); fb.connect(del);
    const metal = c.createGain(); metal.gain.value = .35;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
    const out = c.createGain(); out.gain.value = 1.15;
    const an = c.createAnalyser(); an.fftSize = 512;
    src.connect(hp); hp.connect(lp);
    lp.connect(dry); lp.connect(ring); lp.connect(del);
    dry.connect(comp); ring.connect(comp); del.connect(metal); metal.connect(comp);
    comp.connect(out); out.connect(an); an.connect(c.destination);
    const data = new Uint8Array(an.fftSize);
    const level = () => { an.getByteTimeDomainData(data); let s = 0; for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; s += v * v; } return Math.sqrt(s / data.length); };
    my.stop = () => { try { src.stop(); osc.stop(); } catch (e) { /* schon fertig */ } };
    src.onended = () => { try { osc.stop(); } catch (e) { /* egal */ } if (cur === my) { stopTalk(); cur = null; } };
    osc.start(); src.start();
    startTalk(els, level);
  }

  /* ---------- Gerätestimme ---------- */
  function speakDevice(text, els, my) {
    if (!canDevice) return false;
    const u = new SpeechSynthesisUtterance(text), v = pickVoice();
    if (v) u.voice = v;
    u.lang = v ? v.lang : "de-DE"; u.pitch = 1; u.rate = (TEMPO[GL2.prefs.voiceTempo] || TEMPO.normal)[0];
    u.onstart = () => { if (cur === my) startTalk(els); };
    u.onend = u.onerror = () => { if (cur === my) { stopTalk(); cur = null; } };
    my.stop = () => { try { SS.cancel(); } catch (e) { /* egal */ } };
    if (SS.paused) SS.resume();
    SS.speak(u);
    setTimeout(() => { if (cur === my && !talk && SS.speaking) startTalk(els); }, 400);
    return true;
  }

  /* ---------- Sprechen ----------
     why: «tap» (das Kind hat etwas gemacht), «info» (wichtig, z. B. Lehrperson), sonst nebenbei */
  function speak(text, why, els) {
    const mode = GL2.prefs.voice;
    if (mode === "aus") return false;
    if (mode === "tippen" && why !== "tap" && why !== "info") return false;
    const t = clean(text); if (!t) return false;
    hush();
    const my = cur = {};
    const K = KLANG[GL2.prefs.voiceClang] || KLANG.roboter;
    if (K.robo && canRobo) { speakRobo(t, els, K, my).catch(() => { if (cur === my) { cur = {}; speakDevice(t, els, cur); } }); return true; }
    return speakDevice(t, els, my);
  }
  function hush() { if (cur && cur.stop) cur.stop(); cur = null; try { if (canDevice && SS.speaking) SS.cancel(); } catch (e) { /* egal */ } stopTalk(); }
  const isSpeaking = () => !!cur;

  /* iPad: Ton erst nach dem ersten Antippen. Dann Audio freischalten und die Roboterstimme vorladen. */
  let unlocked = false;
  document.addEventListener("pointerdown", () => {
    if (unlocked) return; unlocked = true;
    const c = audio();
    if (c) { try { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (e) { /* egal */ } }
    if (canDevice) { try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; SS.speak(u); } catch (e) { /* egal */ } }
    if ((KLANG[GL2.prefs.voiceClang] || {}).robo && GL2.prefs.voice !== "aus") loadRobo().catch(() => {});
  }, { capture: true, passive: true });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "visible") hush(); });

  GL2.voice = {
    ok: canRobo || canDevice, canDevice, speak, hush, clean, isSpeaking,
    list: () => { load(); return voices.slice(); },
    current: () => pickVoice()
  };
})();
