/* Automatisch aus js/app.js (tools/build_v2.py). Nicht von Hand ändern.
   Gleiche Berechnung wie Glitchlab 1.0: Sterne, Level, Diplome, Freischaltungen. */
window.GL2Engine = function (S, ctx) {
  const H = window.GLHub, G = window.GLGlitch, CFG = window.GL_CONFIG || {};
  const LP_NAME = "Die Lehrperson";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const toast = (t, k, ms) => ctx.toast(t, k, ms), saveExtras = x => ctx.saveExtras(x);
  const store = { get: () => null, set() {}, del() {} };
  /* ---------- Sterne ---------- */
  const progOf = (modId, actId) => (S.me?.progress || []).find(p => p.module_id === modId && p.activity_id === actId) || null;
  /* Status, den die Lehrperson pro Kind setzt: "offen" | "arbeit" | "fertig" (fertig = alle Belohnungen des Moduls) */
  const LAB_FULL = 130;   // so viele Sterne zählt ein Lab-Modul, wenn die Lehrperson es abschliesst
  const STATUS = [["offen", "Offen"], ["arbeit", "In Bearbeitung"], ["fertig", "Abgeschlossen"]];
  const lpStatOf = (prog, kidId, m) => ((prog.find(p => (!kidId || p.student_id === kidId) && p.module_id === m.id && p.activity_id === "lp-status") || {}).data || {}).status || "";
  const lpStat = m => lpStatOf(S.me?.progress || [], null, m);
  const labBadges = m => m.kind === "lab" ? GD.BADGES.filter(b => (b.mod || "prompt") === m.lab).map(b => b.id) : [];
  const fullAct = (x, st) => x.maxStars == null ? Math.max(st, LAB_FULL) : x.maxStars;
  const actStars = (m, x) => { const st = progOf(m.id, x.id)?.stars || 0; return H.scaled(m, x, lpStat(m) === "fertig" ? fullAct(x, st) : st); };
  const modStars = m => m.activities.reduce((a, x) => a + actStars(m, x), 0);
  /* Nur für das Lehrpersonen-Konto (z. B. Jeopardy): für Kinder unsichtbar */
  const visMod = m => !m.lpOnly || isLP();
  const subjMods = id => H.modules.filter(m => m.subject === id && visMod(m));
  const subjStars = id => subjMods(id).reduce((a, m) => a + modStars(m), 0);
  const subjMax = id => subjMods(id).reduce((a, m) => a + H.maxStars(m), 0);
  const allStars = () => H.subjects.reduce((a, s) => a + subjStars(s.id), 0)
    + (S.me?.progress || []).filter(p => p.module_id === "test" || p.module_id === "gift").reduce((a, p) => a + p.stars, 0);   // Test-Modus und geschenkte Sterne der Lehrperson
  const GD = window.GL_DATA || { LEVELS: [{ n: "Start", s: 0 }], BADGES: [], OUTFITS: [] };
  /* Level nach oben offen: ab Level 100 alle 30 Sterne ein weiteres Level */
  const lvEnsure = n => { const L = GD.LEVELS; while (L.length >= 100 && L.length < n) { const k = L.length - 99; L.push({ n: window.GL_PRESTIGE ? GL_PRESTIGE.lvName(k) : "gLiTCh-Legende +" + k, s: L[99].s + k * 30 }); } };
  const prestigeNow = () => window.GL_PRESTIGE ? GL_PRESTIGE.of(allStars(), GD.LEVELS[99].s) : 0;
  const levelOf = st => { const L = GD.LEVELS; if (L.length >= 100 && st >= L[99].s) lvEnsure(100 + Math.floor((st - L[99].s) / 30) + 2); let i = 0; L.forEach((l, k) => { if (st >= l.s) i = k; }); return i; };
  const lpDoneMods = () => H.modules.filter(m => lpStat(m) === "fertig");
  const myBadges = () => new Set((S.me?.progress || []).flatMap(p => (p.data && Array.isArray(p.data.badges)) ? p.data.badges : []).concat(lpDoneMods().flatMap(labBadges)));
  const upBadges = mid => { const m = H.modules.find(x => x.id === mid), own = (S.me?.progress || []).filter(p => p.module_id === mid).flatMap(p => (p.data && Array.isArray(p.data.badges)) ? p.data.badges : []);
    return new Set(m && m.upload && lpStat(m) === "fertig" ? own.concat((m.meta.dips || []).map(d => d.id)) : own); };
  const myMax = k => Math.max(0, ...(S.me?.progress || []).map(p => +(p.data && p.data[k]) || 0));
  const outfitOf = () => (S.me?.extras && S.me.extras.outfit) || {};
  /* gLiTCh eines Kindes so, wie es ausgerüstet ist (eigenes Outfit live, andere aus der Klassenliste) */
  const outfitFor = id => (S.me && S.me.student.id === id) ? outfitOf() : ((S.cls && S.cls.students.find(x => x.id === id)) || {}).outfit || {};
  const kidG = (mood, k, cls = "") => `<span class="glitch kidg ${cls}" data-kg="${esc(k.id)}" style="--kc:${k.color || "#8B5CFF"}">${G.svg(mood, "#8B5CFF", { outfit: outfitFor(k.id), lp: !!k.is_teacher, calm: cls.includes("still") })}</span>`;
  /* Festes Lehrpersonen-Konto der Klasse: dort ist immer alles freigeschaltet */
  const isLP = () => !!(S.me && S.me.student && S.me.student.is_teacher);
  const lpName = k => k && k.is_teacher ? (CFG.TEACHER_NAME || "Lehrperson") : (k ? k.first_name : "");
  const nameFix = k => { if (k && k.is_teacher) k.first_name = CFG.TEACHER_NAME || "Lehrperson"; return k; };
  /* Freischaltung pro Klasse (Lehrpersonen-Bereich): offen, zu, kette (nach dem Modul davor) oder Standard */
  /* Freigabe-Codes: deiner (Einstellungen) und die der weiteren Lehrpersonen dieser Klasse */
  /* Freigabe-Code der Hauptlehrperson: pro Klasse änderbar (settings.mainCode), sonst der Code aus config.js */
  const mainCode = st => String(((st !== undefined ? st : S.me?.class_settings) || {}).mainCode || CFG.TEACHER_PIN || "4313");
  const coTeachers = st => ((st || {}).teachers || []).filter(t => t && t.code);
  const classCodes = () => [mainCode()].concat(coTeachers(S.me?.class_settings).map(t => String(t.code)));
  const newTeacherCode = taken => { let c; do { c = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 9)).join(""); } while (taken.includes(c)); return c; };
  const modSet = m => ((S.me?.class_settings || {}).mods || {})[m.id] || "";
  /* Reihenfolge pro Klasse (Lehrperson verschiebt Themen und Module) */
  const byOrder = (list, ord) => { if (!Array.isArray(ord) || !ord.length) return list; const ix = (x, k) => { const i = ord.indexOf(x.id); return i < 0 ? 1e4 + k : i; }; return list.map((x, k) => [x, ix(x, k)]).sort((a, b) => a[1] - b[1]).map(a => a[0]); };
  const sortThemes = (list, subj, st) => byOrder(list, (((st || {}).order || {}).themes || {})[subj]);
  const sortMods = (list, theme, st) => byOrder(list, (((st || {}).order || {}).mods || {})[theme]);
  const modPrev = m => { const list = sortMods(H.modules.filter(x => x.theme === m.theme && !x.soon), m.theme, S.me?.class_settings); const i = list.findIndex(x => x.id === m.id); return i > 0 ? list[i - 1] : null; };
  const modSolved = m0 => { const m = m0.alias ? (H.modules.find(x => x.id === m0.alias) || m0) : m0; const st = modStars(m), mx = H.maxStars(m); return H.openEnded(m) || !mx ? st > 0 : st >= Math.ceil(mx / 2); };
  const modOpen = m => {
    if (m.soon) return false; if (isLP()) return true; if (m.lpOnly) return false;
    if (lpStat(m) === "arbeit" || lpStat(m) === "fertig") return true;   // von der Lehrperson für dieses Kind gesetzt
    const set = modSet(m);
    if (set === "offen") return true; if (set === "zu") return false;
    if (set === "kette") { const p = modPrev(m); return !p || modSolved(p); }
    return !m.req || myBadges().has(m.req.badge);
  };
  const lockTxt = m => {
    if (m.soon) return "Kommt bald! " + (m.teaser || "");
    const set = modSet(m);
    if (set === "zu") return `Noch gesperrt. ${LP_NAME} schaltet das Modul frei.`;
    if (set === "kette") { const p = modPrev(m); return p ? `Zuerst «${p.title}» schaffen (mindestens die Hälfte der Sterne).` : ""; }
    return m.req ? m.req.txt : "";
  };
  const starRow = (n, max) => max > 8
    ? `<span class="stars" aria-label="${n} von ${max} Sternen">★ <b style="color:var(--ink)">${n}</b><span style="color:var(--muted);letter-spacing:0"> / ${max}</span></span>`
    : `<span class="stars" aria-label="${n} von ${max} Sternen">${"★".repeat(n)}<span>${"★".repeat(Math.max(0, max - n))}</span></span>`;

  /* ---------- Eingebaute Hintergründe fürs Zimmer: freigeschaltet durch abgeschlossene Themen und Module ---------- */
  const COL = (x, c) => `<rect x="${x}" y="10" width="7" height="2" fill="#F4EAD5"/><rect x="${x + 1}" y="12" width="5" height="42" fill="#EDE3CC"/><path d="M${x + 2} 12v42M${x + 4} 12v42" stroke="#CFC2A3" stroke-width=".5"/><rect x="${x}" y="54" width="7" height="2.5" fill="#F4EAD5"/>`;
  const BUILTIN_BGS = [
    { id: "bg_rom", n: "Römische Villa", ic: "🏛️", wand: ["#6E2318", "#B3503A"], boden: ["#E8E0CC", "#D3C7AC", "#B9AC8E"], reqTxt: "Thema «Die Römer» abschliessen",
      svg: COL(14, 0) + COL(139, 0) + `<path d="M58 54V30a22 22 0 0 1 44 0v24" fill="#3A140E" stroke="#F4EAD5" stroke-width="2"/><path d="M62 54V31a18 18 0 0 1 36 0v23" fill="#5E9BC8"/><circle cx="88" cy="24" r="4" fill="#FFE07A"/><path d="M62 46c8-4 14-2 18-6s10-3 18 2v12H62z" fill="#7BA35A"/><path d="M68 42v-6l2-2 2 2v6M84 40v-7l2-2 2 2v7" fill="#E8DCC0"/>`
        + `<g fill="none" stroke="#7FA34A" stroke-width="1.6" stroke-linecap="round"><path d="M30 8c6 4 12 5 18 4M130 8c-6 4-12 5-18 4"/></g>` + Array.from({ length: 6 }, (_, k) => `<ellipse cx="${32 + k * 3}" cy="${9 - (k % 2)}" rx="1.6" ry=".9" fill="#9BC062" transform="rotate(-20 ${32 + k * 3} 9)"/><ellipse cx="${128 - k * 3}" cy="${9 - (k % 2)}" rx="1.6" ry=".9" fill="#9BC062" transform="rotate(20 ${128 - k * 3} 9)"/>`).join("")
        + `<text x="80" y="8" font-size="5" font-weight="700" text-anchor="middle" fill="#F4D58A" font-family="Georgia,serif" letter-spacing="1">SPQR</text>`,
      done: () => { const L = H.modules.filter(m => m.theme === "nmg-roemer" && !m.soon && !m.lpOnly); return L.length > 0 && L.every(modSolved); } },
    { id: "bg_en", n: "London-Zimmer", ic: "💂", wand: ["#13204A", "#2C4291"], boden: ["#6B3F22", "#8A5530", "#5A321A"], reqTxt: "«How long does it take?» abschliessen",
      svg: `<rect x="96" y="12" width="44" height="34" rx="2" fill="#0B1430" stroke="#F4EAD5" stroke-width="2"/><path d="M96 29h44M118 12v34" stroke="#F4EAD5" stroke-width="1.4"/><circle cx="104" cy="18" r="1" fill="#fff"/><circle cx="132" cy="20" r=".8" fill="#fff"/>`
        + `<rect x="104" y="24" width="7" height="22" fill="#3A3A44"/><path d="M104 24l3.5-6 3.5 6z" fill="#3A3A44"/><circle cx="107.5" cy="28" r="2.4" fill="#FFE07A"/><rect x="122" y="34" width="14" height="12" fill="#2A2A33"/><rect x="124" y="30" width="3" height="16" fill="#2A2A33"/>`
        + `<g transform="translate(18 18)"><rect width="16" height="34" rx="2" fill="#D8221F"/><rect x="2" y="3" width="12" height="3" fill="#F4EAD5"/><text x="8" y="5.4" font-size="2.4" font-weight="800" text-anchor="middle" fill="#D8221F" font-family="sans-serif">TELEPHONE</text>`
        + `<g fill="#F9E6A8">${[0, 1, 2, 3, 4].map(r => `<rect x="3" y="${9 + r * 4.4}" width="4" height="3.4"/><rect x="9" y="${9 + r * 4.4}" width="4" height="3.4"/>`).join("")}</g></g>`
        + `<rect x="46" y="14" width="34" height="18" rx="2" fill="#F4EAD5"/><text x="63" y="22" font-size="6" font-weight="800" text-anchor="middle" fill="#13204A" font-family="sans-serif">Hello!</text><text x="63" y="28.5" font-size="3.4" text-anchor="middle" fill="#B3263A" font-family="sans-serif">How long does it take?</text>`
        + `<path d="M4 6c10 6 20 6 30 0s20 6 30 0 20 6 30 0 20 6 30 0 20 6 30 0" stroke="#F4EAD5" stroke-width=".6" fill="none"/>` + [10, 30, 50, 70, 90, 110, 130, 150].map((x, k) => `<path d="M${x - 3} ${7.5} l3 5 3-5z" fill="${["#D8221F", "#F4EAD5", "#2C4291"][k % 3]}"/>`).join(""),
      done: () => { const m = H.modules.find(x => x.id === "en-how-long"); return !!m && modSolved(m); } },
    { id: "bg_wueste", n: "Wüsten-Oase", ic: "🏜️", wand: ["#E86F2C", "#F7CB74"], boden: ["#E9C47C", "#D6A85A", "#BC8C40"], reqTxt: "Wüsten-Game: alle drei Level spielen",
      svg: `<circle cx="124" cy="18" r="9" fill="#FFF2B0" opacity=".95"/><circle cx="124" cy="18" r="13" fill="#FFF2B0" opacity=".25"/><path d="M0 50c20-10 40-12 62-4s40 6 58-2 30-6 40 0v20H0z" fill="#E2A957"/><path d="M0 56c24-6 44-4 66 0s46 2 64-4 20-2 30 2v14H0z" fill="#CF9445"/>`
        + `<g transform="translate(26 26)"><rect x="-1.5" y="0" width="3" height="28" rx="1.5" fill="#2E8B57"/><path d="M-1.5 12h-5v-7a2 2 0 0 1 3 0v4h2M1.5 9h5v-6a2 2 0 0 0-3 0v3h-2" fill="#2E8B57"/></g>`
        + `<g transform="translate(78 22)"><path d="M0 34c1-12 0-22-3-30" stroke="#7A4A22" stroke-width="2.4" fill="none"/><path d="M-3 4c-8-2-14 1-17 6 6-2 11-2 17-6zM-3 4c-2-7-8-10-14-9 5 3 9 5 14 9zM-3 4c4-7 10-8 16-6-6 1-11 3-16 6zM-3 4c7-1 13 3 15 8-6-3-10-4-15-8z" fill="#3AA35B"/><circle cx="-2" cy="7" r="1.6" fill="#7A4A22"/><circle cx="-5" cy="6" r="1.4" fill="#8B5A2B"/></g>`
        + `<ellipse cx="100" cy="58" rx="16" ry="3" fill="#4FB3E8"/><ellipse cx="100" cy="57.4" rx="12" ry="1.6" fill="#9EE3FF"/><path d="M60 12l3-1 2 1M70 9l3-1 2 1" stroke="#7A4A22" stroke-width=".8" fill="none"/>`,
      done: () => { const m = H.modules.find(x => x.id === "de-wueste"); return !!m && m.activities.every(x => actStars(m, x) > 0); } },
    { id: "bg_dschungel", n: "Dschungel-Hütte", ic: "🌴", wand: ["#0F5132", "#2BB57A"], boden: ["#7A5230", "#5E3E22", "#4F3420"], reqTxt: "Dschungel-Game: alle drei Level spielen",
      svg: `<path d="M0 0h160v8c-14 6-24 2-36 6s-22 0-34 5-24-1-36 4-30 0-54 3z" fill="#0B3D24"/>`
        + [10, 34, 62, 98, 126, 150].map((x, k) => `<path d="M${x} 6c${k % 2 ? 4 : -4} 10 ${k % 2 ? -3 : 3} 20 0 ${28 + (k % 3) * 6}" stroke="#3CC48A" stroke-width="1.6" fill="none"/><ellipse cx="${x + (k % 2 ? 2 : -2)}" cy="${30 + (k % 3) * 6}" rx="4" ry="2" fill="#5FDC9F"/>`).join("")
        + `<g transform="translate(118 14)"><rect x="0" y="0" width="30" height="26" rx="2" fill="#163F2A" stroke="#7A5230" stroke-width="2"/><path d="M15 0v26M0 13h30" stroke="#7A5230" stroke-width="1.4"/><circle cx="23" cy="7" r="3" fill="#FFE07A" opacity=".8"/></g>`
        + `<g transform="translate(70 18)"><rect x="0" y="6" width="8" height="10" fill="#E53935"/><rect x="0" y="3" width="6" height="4" fill="#E53935"/><rect x="6" y="4" width="3" height="2" fill="#FFC21A"/><rect x="1" y="4" width="2" height="1.6" fill="#fff"/><rect x="-2" y="10" width="3" height="6" fill="#2E6BE6"/><rect x="2" y="16" width="3" height="7" fill="#FFC21A"/><path d="M-6 6h24" stroke="#7A5230" stroke-width="1.6"/></g>`
        + `<path d="M0 58c10-8 22-8 30-2s14-6 24-4M120 60c8-10 22-12 40-6" stroke="#1F9D68" stroke-width="5" fill="none" stroke-linecap="round"/>`
        + `<g fill="#FFE680">${[[20, 40], [48, 30], [96, 46], [104, 22], [140, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9"/>`).join("")}</g>`,
      done: () => gameAll("de-dschungel") },
    { id: "bg_tundra", n: "Polar-Iglu", ic: "🐻‍❄️", wand: ["#0B1D3A", "#2C4A86"], boden: ["#E8F1FA", "#D3E3F2", "#B9CFE6"], reqTxt: "Tundra-Game: alle drei Level spielen",
      svg: `<path d="M0 14c30-10 60 6 90-2s50-8 70-2" stroke="#3CFF7A" stroke-width="4" fill="none" opacity=".55"/><path d="M0 22c34-8 64 6 96-2s46-6 64 0" stroke="#00E5FF" stroke-width="3" fill="none" opacity=".45"/><path d="M10 6c30-6 60 4 90-2" stroke="#B79CFF" stroke-width="2" fill="none" opacity=".5"/>`
        + `<g fill="#fff">${[[8, 30], [24, 8], [44, 34], [70, 6], [112, 30], [134, 10], [150, 34], [86, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8"/>`).join("")}</g>`
        + `<path d="M0 60l18-14 14 8 22-18 20 16 18-10 22 12 18-8 28 14z" fill="#DDEBF7"/><path d="M54 36l-6 8 6-2 4 4 2-6z" fill="#fff"/>`
        + `<g transform="translate(106 38)"><path d="M0 22a16 16 0 0 1 32 0z" fill="#F4F9FF" stroke="#B9CFE6" stroke-width="1"/><path d="M4 16h24M2 20h28M10 8l2 6M20 8l-2 6M16 6v8" stroke="#B9CFE6" stroke-width=".7"/><path d="M11 22a5 5 0 0 1 10 0z" fill="#2C4A86"/></g>`
        + `<g transform="translate(24 44)"><rect x="0" y="4" width="14" height="9" rx="3" fill="#fff"/><circle cx="3" cy="4" r="2" fill="#fff"/><circle cx="11" cy="4" r="2" fill="#fff"/><circle cx="5" cy="8" r=".9" fill="#14062E"/><circle cx="9" cy="8" r=".9" fill="#14062E"/><rect x="6" y="10" width="2" height="1" fill="#14062E"/></g>`,
      done: () => gameAll("de-tundra") },
    { id: "bg_lava", n: "Vulkan-Labor", ic: "🌋", wand: ["#2A0A12", "#6E1A12"], boden: ["#3A2A26", "#2A1C18", "#1C1210"], reqTxt: "Lava-Game spielen",
      svg: `<circle cx="80" cy="22" r="22" fill="#FF6A00" opacity=".18"/><path d="M36 60L68 22h24l32 38z" fill="#5A2A1E" stroke="#8A3A1A" stroke-width="1.2"/><path d="M50 60l22-26h4l-8 26zM110 60L90 34h-4l10 26z" fill="#3A1A12"/>`
        + `<path d="M68 22h24l-4 5H72z" fill="#FFC21A"/><path d="M73 26c-3 8 2 12-2 20s3 9 1 14" stroke="#FF6A00" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M86 26c3 7-2 12 2 18" stroke="#FF8A1F" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
        + `<circle cx="72" cy="12" r="2.4" fill="#FFC21A"/><circle cx="84" cy="8" r="2" fill="#FF6A00"/><circle cx="92" cy="14" r="1.6" fill="#FFC21A"/><circle cx="78" cy="4" r="1.4" fill="#FF8A1F"/>`
        + `<g transform="translate(16 18)"><rect x="0" y="0" width="22" height="26" rx="2" fill="#1C0A0E" stroke="#8A3A1A" stroke-width="1.6"/><path d="M4 20l4-8 4 5 3-6 4 9" stroke="#FFC21A" stroke-width="1.2" fill="none"/><text x="11" y="7" font-size="4" font-weight="800" text-anchor="middle" fill="#FF8A1F" font-family="sans-serif">°C</text></g>`
        + `<g transform="translate(130 22)"><path d="M6 0l6 8-6 14-6-14z" fill="#9EE3FF"/><path d="M6 0v22M0 8h12" stroke="#fff" stroke-width=".7" opacity=".8"/><circle cx="6" cy="10" r="10" fill="#9EE3FF" opacity=".15"/></g>`
        + `<path d="M0 56c20-4 30 2 44 0M116 58c14-4 28 0 44-2" stroke="#FF6A00" stroke-width="2" fill="none"/>`,
      done: () => gameAll("de-lava") },
    { id: "bg_studio", n: "Tonstudio", ic: "🎙️", wand: ["#160E22", "#2E2140"], boden: ["#4A3424", "#3A281A", "#2A1C12"], reqTxt: "«Auftakt: Im Tonstudio»: alle 4 Etappen präsentieren",
      svg: [4, 118].map(x0 => [0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(c => { const x = x0 + c * 7.6, y = 8 + r * 11; return `<rect x="${x}" y="${y}" width="7" height="10" fill="#3A2A4E"/><path d="M${x} ${y}l3.5 5 3.5-5M${x} ${y + 10}l3.5-5 3.5 5" stroke="#251A33" stroke-width=".8" fill="none"/>`; }).join("")).join("")).join("")
        + `<rect x="50" y="10" width="60" height="38" rx="2" fill="#0B0714" stroke="#5E4A7A" stroke-width="2"/><rect x="52" y="12" width="56" height="34" fill="#13263A"/><path d="M52 12l18 0-18 22z" fill="#fff" opacity=".06"/>`
        + `<path d="M56 46l6-10h36l6 10z" fill="#2A2A33"/>` + [64, 70, 76, 82, 88, 94].map((x, k) => `<rect x="${x}" y="${38 + (k % 3)}" width="2.4" height="1.4" fill="${k % 2 ? "#FFC21A" : "#00E5FF"}"/>`).join("")
        + `<circle cx="80" cy="28" r="5" fill="#1C2A3E"/><rect x="74" y="33" width="12" height="5" rx="2" fill="#1C2A3E"/><path d="M75 27c0-6 10-6 10 0" stroke="#3A4A66" stroke-width="1.4" fill="none"/>`
        + `<g class="rm-twinkle"><rect x="60" y="16" width="2" height="2" fill="#3CFF7A"/><rect x="98" y="16" width="2" height="2" fill="#FF3B30"/></g>`
        + `<rect x="66" y="2" width="28" height="6" rx="1" fill="#2A0A0A"/><g class="rm-glowpulse"><rect x="67" y="3" width="26" height="4" rx=".8" fill="#FF3B30"/></g><text x="80" y="6.4" font-size="3.4" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">ON AIR</text>`,
      done: () => myBadges().has("hsp_tonstudio_4") },
    { id: "bg_stadion", n: "Meisterschafts-Stadion", ic: "🏆", wand: ["#0B1430", "#1E2A5C"], boden: ["#2E8B3E", "#26763A", "#1E6030"], reqTxt: "«Schweiz-Meisterschaft»: alle 4 Etappen präsentieren",
      svg: [0, 1, 2].map(r => `<rect x="0" y="${30 + r * 7}" width="160" height="7" fill="${["#2A3570", "#24306A", "#1E2A5C"][r]}"/>` + Array.from({ length: 27 }, (_, k) => `<circle cx="${3 + k * 6 + (r % 2) * 3}" cy="${32.5 + r * 7}" r="1.8" fill="${["#D52B1E", "#FBF7EF", "#FFC21A", "#E8A86B", "#7FB2FF"][(k * 7 + r * 3) % 5]}"/>`).join("")).join("")
        + [0, 1, 2, 3, 4, 5].map(k => `<g class="pb-float" style="animation-delay:${k * .4}s"><rect x="${12 + k * 26}" y="22" width="0.6" height="9" fill="#C9CDE6"/><rect x="${12.6 + k * 26}" y="22" width="6" height="4" fill="${k % 2 ? "#FBF7EF" : "#D52B1E"}"/></g>`).join("")
        + `<rect x="58" y="4" width="44" height="22" rx="2" fill="#14062E" stroke="#5E6676" stroke-width="1"/><rect x="62" y="8" width="10" height="10" fill="#D52B1E"/><rect x="66" y="9.5" width="2" height="7" fill="#fff"/><rect x="63.5" y="12" width="7" height="2" fill="#fff"/>`
        + `<g class="pb-blink"><rect x="77" y="9" width="2" height="9" fill="#FFC21A"/><rect x="83" y="11" width="2" height="2" fill="#FFC21A"/><rect x="83" y="15" width="2" height="2" fill="#FFC21A"/><rect x="89" y="9" width="7" height="2" fill="#FFC21A"/><rect x="94" y="9" width="2" height="9" fill="#FFC21A"/><rect x="89" y="16" width="7" height="2" fill="#FFC21A"/></g>`
        + `<g class="pb-pulse"><path d="M10 0L24 28H0z" fill="#FFF6C8" opacity=".12"/><path d="M150 0L160 28H136z" fill="#FFF6C8" opacity=".12"/></g>`
        + [[6, 4], [30, 10], [46, 3], [112, 6], [130, 12], [152, 3]].map(([x, y], k) => `<g class="pb-tw" style="animation-delay:${k * .4}s"><rect x="${x}" y="${y}" width="1.4" height="1.4" fill="#FFC21A"/></g>`).join("")
        + Array.from({ length: 10 }, (_, k) => `<g class="pb-fall" style="animation-delay:${(k * .7) % 6}s">${`<rect x="${(k * 17) % 158}" y="0" width="1.6" height="1.6" fill="${["#D52B1E", "#FBF7EF", "#FFC21A"][k % 3]}"/>`}</g>`).join(""),
      done: () => myBadges().has("meisterschaft_4") }
  ];

  /* ---------- Zusätzliche Zimmer-Gegenstände für Module, die bisher wenig gaben (Zimmer 160 × 100) ---------- */
  const BUILTIN_ROOM = [
    { id: "hr_amphore", slot: "deko", n: "Römische Amphore", box: [96, 56, 24, 36], badge: "hub:nmg-tombola-romana", reqTxt: "«Tombola Romana» spielen",
      svg: `<rect x="103" y="58" width="10" height="3" fill="#8A3E14"/><path d="M104 61h8v3c4 3 6 8 6 13 0 7-4 13-10 13s-10-6-10-13c0-5 2-10 6-13z" fill="#C2652A"/><path d="M104 65c-4 0-5 4-3 7M112 65c4 0 5 4 3 7" stroke="#8A3E14" stroke-width="1.4" fill="none"/><rect x="99" y="73" width="18" height="3.4" fill="#1A1210"/><path d="M101 74.7h2M105 74.7h2M109 74.7h2M113 74.7h2" stroke="#F4D58A" stroke-width=".8"/><path d="M103 82c3 2 7 2 10 0" stroke="#F4D58A" stroke-width=".7" fill="none"/>` },
    { id: "hr_bueste", slot: "rechts", n: "Marmor-Büste", box: [116, 38, 42, 54], badge: "hub:nmg-statuen-pose", reqTxt: "«Römische Statuen – Pose-Blitz» spielen",
      svg: `<rect x="124" y="66" width="26" height="23" fill="#E8E0CC"/><rect x="122" y="63" width="30" height="3.4" fill="#D3C7AC"/><rect x="122" y="88" width="30" height="3.4" fill="#B9AC8E"/><path d="M128 66v22M146 66v22" stroke="#CFC2A3" stroke-width=".6"/><path d="M126 63c0-6 4-9 11-9s11 3 11 9z" fill="#F4F0E6"/><rect x="134" y="52" width="6" height="4" fill="#ECE6D8"/><ellipse cx="137" cy="46" rx="6.5" ry="8" fill="#F4F0E6"/><path d="M131 44c1-6 11-6 12 0" stroke="#7FA34A" stroke-width="1.6" fill="none"/><g class="rm-twinkle"><circle cx="131" cy="43" r="1" fill="#9BC062"/><circle cx="143" cy="43" r="1" fill="#9BC062"/></g><circle cx="135" cy="46" r=".7" fill="#9A8F78"/><circle cx="139.4" cy="46" r=".7" fill="#9A8F78"/><path d="M135.6 50.5h3" stroke="#9A8F78" stroke-width=".6"/>` },
    { id: "hr_festmahl", slot: "links", n: "Römisches Festmahl", box: [2, 58, 46, 34], badge: "hub:nmg-essen-tierlist", reqTxt: "«Römisches Essen – Tier-List» spielen",
      svg: `<rect x="5" y="77" width="40" height="3.4" fill="#8B5A2B"/><rect x="8" y="80" width="3" height="11" fill="#5D3A1A"/><rect x="39" y="80" width="3" height="11" fill="#5D3A1A"/><path d="M10 77c0-5 5-7 9-7s9 2 9 7z" fill="#C9A227"/><path d="M10 77h18" stroke="#8A6A10" stroke-width=".8"/>`
        + [[14, 69], [17, 67], [20, 68], [23, 66.5], [16, 64.5], [19, 63.5], [22, 63.8], [18, 61]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="#7A3E9D"/>`).join("") + `<path d="M19 59l1-3" stroke="#3C7A2A" stroke-width=".8"/><ellipse cx="36" cy="75" rx="6" ry="2.6" fill="#D9A066"/><path d="M32 74l2 1M36 73.4l2 1" stroke="#A8743A" stroke-width=".6"/><rect x="40" y="69" width="3" height="8" fill="#C9A227"/><g class="rm-steam"><path d="M41.5 67c-1-2 1-3 0-5" stroke="#fff" stroke-width=".5" fill="none" opacity=".7"/></g>` },
    { id: "hr_mosaik", slot: "teppich", n: "Römischer Mosaik-Boden", box: [46, 82, 68, 14], badge: "hb:bg_rom", reqTxt: "Thema «Die Römer» abschliessen",
      svg: `<rect x="50" y="84" width="60" height="11" fill="#E8E0CC"/>` + Array.from({ length: 15 }, (_, i) => `<rect x="${50 + i * 4}" y="84" width="2" height="2" fill="${i % 2 ? "#1A1210" : "#B3503A"}"/><rect x="${52 + i * 4}" y="93" width="2" height="2" fill="${i % 2 ? "#B3503A" : "#1A1210"}"/>`).join("")
        + `<path d="M74 89.5h12M80 86.5v6" stroke="#B3503A" stroke-width="1.6"/><rect x="77.5" y="87.5" width="5" height="4" fill="#3F7FB8"/><circle cx="62" cy="89.5" r="1.6" fill="#C9A227"/><circle cx="98" cy="89.5" r="1.6" fill="#C9A227"/>` },
    { id: "hr_bigben", slot: "wand", n: "Big-Ben-Uhr", box: [6, 18, 28, 38], badge: "hub:en-how-long", reqTxt: "«How long does it take?» spielen",
      svg: `<path d="M20 18l-5 8h10z" fill="#3A3A44"/><rect x="13" y="26" width="14" height="28" fill="#C9A86A"/><rect x="13" y="26" width="14" height="2" fill="#8A6A3A"/><circle cx="20" cy="35" r="5.4" fill="#F4EAD5" stroke="#3A3A44" stroke-width="1"/><g class="rm-pend" style="transform-origin:20px 35px"><path d="M20 35V31.4" stroke="#13204A" stroke-width=".9"/></g><path d="M20 35h2.6" stroke="#13204A" stroke-width=".9"/><path d="M15 44h10M15 48h10" stroke="#8A6A3A" stroke-width=".6"/><rect x="17" y="49" width="6" height="5" fill="#5A4A2A"/>` },
    { id: "hr_turm", slot: "deko", n: "Prompt-Baustein-Turm", box: [96, 56, 24, 36], badge: "erfinder", reqTxt: "Diplom «Erfinder» (Prompt-Labor 1)",
      svg: [["#3CC48A", 60], ["#6592F7", 68], ["#F06C6C", 76], ["#F2BE2E", 84]].map(([c, y], k) => `<g class="rm-bob" style="animation-delay:${k * .2}s"><rect x="${99 + (k % 2) * 2}" y="${y}" width="16" height="7" fill="${c}"/><rect x="${101 + (k % 2) * 2}" y="${y - 2}" width="4" height="2" fill="${c}"/><rect x="${109 + (k % 2) * 2}" y="${y - 2}" width="4" height="2" fill="${c}"/></g>`).join("") + `<rect x="98" y="91" width="20" height="1.6" fill="#4A23A0"/>` },
    { id: "hr_spots", slot: "decke", n: "Bühnen-Scheinwerfer", box: [40, 0, 80, 22], badge: "buehne", reqTxt: "Diplom «Bühnen-Profi» (Prompt-Labor 1)",
      svg: `<rect x="44" y="1" width="72" height="2" fill="#2A2A33"/>` + [[56, "#FF2BD6"], [80, "#FFC21A"], [104, "#00E5FF"]].map(([x, c], k) => `<path d="M${x} 3v3" stroke="#2A2A33" stroke-width="1"/><rect x="${x - 4}" y="6" width="8" height="6" rx="1" fill="#3A3A44"/><g class="rm-glowpulse" style="animation-delay:${k * .5}s"><path d="M${x - 3} 12l-8 10h22l-8-10z" fill="${c}" opacity=".35"/><rect x="${x - 3}" y="11" width="6" height="1.6" fill="${c}"/></g>`).join("") },
    { id: "hr_testmonitor", slot: "rechts", n: "Test-Monitor", box: [116, 46, 42, 46], badge: "tester", reqTxt: "Diplom «Tester» (Prompt-Labor 2)",
      svg: `<rect x="120" y="50" width="34" height="24" rx="2" fill="#2A2A33"/><rect x="122.5" y="52.5" width="29" height="19" fill="#0B1430"/><g class="rm-code"><path d="M125 56h3M125 60h3M125 64h3" stroke="#3CFF7A" stroke-width="1.2"/><path d="M130 56h14M130 60h10M130 64h16" stroke="#7FB2FF" stroke-width="1"/></g><path d="M125 67.5l1.4 1.4 2.6-3" stroke="#3CFF7A" stroke-width="1" fill="none"/><rect x="134" y="74" width="6" height="8" fill="#3A3A44"/><rect x="128" y="82" width="18" height="2.4" fill="#3A3A44"/><rect x="122" y="84" width="30" height="8" fill="#8B5A2B"/><g class="rm-bob"><circle cx="150" cy="80" r="2.4" fill="#E53935"/><path d="M148.6 78.4l-1.4-1.4M151.4 78.4l1.4-1.4" stroke="#111" stroke-width=".5"/></g>` },
    { id: "hr_zeitung", slot: "deko", n: "Zeitungsstapel mit Lupe", box: [94, 66, 26, 26], badge: "fn_bild", reqTxt: "Diplom «Bild-Detektiv» (Fake-News-Detektiv)",
      svg: [0, 1, 2].map(k => `<rect x="${97 + k}" y="${86 - k * 4}" width="20" height="4" fill="${k % 2 ? "#E8E8E8" : "#F7F7F7"}" stroke="#B0BEC5" stroke-width=".4"/>`).join("") + `<path d="M100 79h12M100 81h8" stroke="#78909C" stroke-width=".7"/><rect x="99" y="74.6" width="7" height="3" fill="#14062E"/><g class="rm-bob"><circle cx="111" cy="71" r="4.2" fill="rgba(189,244,255,.45)" stroke="#5D4037" stroke-width="1.4"/><path d="M114 74l4 4" stroke="#5D4037" stroke-width="1.8"/></g>` },
    { id: "hr_pinnwand", slot: "wand", n: "Detektiv-Pinnwand", box: [4, 20, 32, 34], badge: "fn_alle", reqTxt: "Diplom «Fall-Meister» (Fake-News-Detektiv)",
      svg: `<rect x="5" y="22" width="30" height="28" fill="#5D3A1A"/><rect x="7" y="24" width="26" height="24" fill="#C9A06A"/><rect x="9" y="26" width="7" height="6" fill="#F7F7F7"/><rect x="23" y="27" width="8" height="6" fill="#BFE3F2"/><rect x="11" y="38" width="8" height="7" fill="#F7F7F7"/><rect x="24" y="39" width="7" height="6" fill="#FFE680"/><path d="M12.5 29L27 30M27 30L15 41.5M15 41.5L27.5 42" stroke="#D52B1E" stroke-width=".6" fill="none"/><g class="rm-pin">${[[12.5, 26.6], [27, 27.6], [15, 38.6], [27.5, 39.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#D52B1E"/>`).join("")}</g><text x="12.5" y="44" font-size="3.2" font-weight="800" fill="#D52B1E" font-family="sans-serif">?</text>` },
    { id: "hr_staffelei", slot: "links", n: "Pixel-Staffelei", box: [2, 40, 44, 52], badge: "ki_theorie", reqTxt: "Diplom «Bild-Kenner» (KI-Bild oder echt?)",
      svg: `<path d="M12 90l8-46M34 90l-8-46M23 44v46" stroke="#8B5A2B" stroke-width="1.8"/><rect x="9" y="48" width="28" height="24" fill="#F7F1E3" stroke="#5D3A1A" stroke-width="1"/><rect x="11" y="50" width="12" height="20" fill="#8FD0F5"/><path d="M11 64c3-3 6-3 12 0v6H11z" fill="#3CC48A"/><circle cx="19" cy="54" r="2" fill="#FFE07A"/>`
        + `<g class="rm-rgb">${Array.from({ length: 12 }, (_, i) => `<rect x="${23 + (i % 3) * 4.6}" y="${50 + Math.floor(i / 3) * 5}" width="4.6" height="5" fill="${["#FF2BD6", "#00E5FF", "#8B5CFF", "#3CFF7A"][(i * 7) % 4]}"/>`).join("")}</g><rect x="8" y="72" width="30" height="2" fill="#5D3A1A"/>` },
    { id: "hr_kiplakat", slot: "wand", n: "KI-Check-Plakat", box: [4, 20, 32, 36], badge: "ki_plakat", reqTxt: "Diplom «Plakat-Profi» (KI-Bild oder echt?)",
      svg: `<rect x="6" y="22" width="28" height="32" fill="#0B3E5A"/><rect x="8" y="24" width="24" height="7" fill="#00B3C7"/><text x="20" y="29.4" font-size="4.2" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">KI-CHECK</text>`
        + [34, 40, 46].map((y, k) => `<rect x="9" y="${y}" width="4" height="4" fill="#fff"/><path d="M9.6 ${y + 2}l1.2 1.2 1.8-2.4" stroke="#1F9D68" stroke-width=".8" fill="none"/><rect x="15" y="${y + 1}" width="${14 - k * 2}" height="1.6" fill="#BFE3F2"/>`).join("") + `<g class="rm-twinkle"><rect x="29" y="49" width="2" height="2" fill="#FFE680"/></g>` },
    { id: "hr_matte", slot: "teppich", n: "Hoi-Fussmatte", box: [46, 82, 68, 14], badge: "hub:mi-start", reqTxt: "«Hallo gLiTCh!» spielen",
      svg: `<rect x="58" y="84" width="44" height="11" rx="2" fill="#8B5CFF"/><rect x="60" y="85.6" width="40" height="7.8" rx="1.4" fill="none" stroke="#B79CFF" stroke-width=".8"/><text x="74" y="91.6" font-size="5.4" font-weight="900" text-anchor="middle" fill="#fff" font-family="monospace">HOI!</text><rect x="86" y="86.6" width="9" height="6" fill="#B79CFF"/><rect x="87.6" y="88" width="1.8" height="1.8" fill="#14062E"/><rect x="91.6" y="88" width="1.8" height="1.8" fill="#14062E"/><rect x="88.4" y="91" width="4" height=".8" fill="#14062E"/>` },
    { id: "hr_kaktus", slot: "deko", n: "Wüsten-Kaktus", box: [96, 56, 24, 36], badge: "hd:wueste:quelle", reqTxt: "Diplom «Quellen-Finder» (Wüsten-Game)",
      svg: `<path d="M101 80h14l-2 11h-10z" fill="#C2652A"/><rect x="100" y="78" width="16" height="3" fill="#A0501E"/><g class="rm-sway" style="transform-origin:108px 78px"><rect x="105.5" y="58" width="5" height="20" rx="2.4" fill="#2E8B57"/><path d="M105.5 68h-3v-6a1.6 1.6 0 0 1 3 0M110.5 65h3v-5a1.6 1.6 0 0 0-3 0" fill="#2E8B57"/><circle cx="108" cy="57.6" r="1.6" fill="#FF6FAE"/></g>` },
    { id: "hr_monstera", slot: "rechts", n: "Dschungel-Monstera", box: [116, 34, 42, 58], badge: "hd:dschungel:frucht", reqTxt: "Diplom «Heilfrucht-Sammler» (Dschungel-Game)",
      svg: `<path d="M126 78h22l-3 13h-16z" fill="#7A5230"/><rect x="125" y="76" width="24" height="3" fill="#5E3E22"/><g class="rm-sway" style="transform-origin:137px 76px">`
        + [[-1, 128, 52], [1, 146, 50], [-1, 132, 40], [1, 142, 38], [0, 137, 46]].map(([d, x, y]) => `<path d="M137 76C${137 + d * 2} 66 ${x} ${y + 8} ${x} ${y}" stroke="#2E8B57" stroke-width="1.2" fill="none"/><ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="#2BB57A"/><path d="M${x - 5} ${y}h10M${x - 2} ${y - 3}l2 3 2-3" stroke="#0F5132" stroke-width=".6" fill="none"/>`).join("") + `</g>` },
    { id: "hr_schneekugel", slot: "deko", n: "Tundra-Schneekugel", box: [96, 62, 24, 30], badge: "hd:tundra:nacht", reqTxt: "Diplom «Polarnacht-Profi» (Tundra-Game)",
      svg: `<path d="M100 84h16l-2 7h-12z" fill="#2C4A86"/><circle cx="108" cy="75" r="10" fill="rgba(200,230,255,.35)" stroke="#BFE3F2" stroke-width="1"/><path d="M100 80c3-3 13-3 16 0" fill="#fff"/><rect x="105" y="74" width="6" height="5" fill="#fff"/><rect x="105.6" y="72" width="1.6" height="2" fill="#fff"/><rect x="108.8" y="72" width="1.6" height="2" fill="#fff"/><circle cx="107" cy="76" r=".5" fill="#14062E"/><circle cx="109.2" cy="76" r=".5" fill="#14062E"/>`
        + `<g class="rm-twinkle">${[[103, 70], [112, 68], [106, 67], [113, 74], [102, 75]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".7" fill="#fff"/>`).join("")}</g>` },
    { id: "hr_lavalampe", slot: "deko", n: "Lavalampe", box: [96, 56, 24, 36], badge: "hd:lava:forscher", reqTxt: "Diplom «Vulkan-Forscher» (Lava-Game)",
      svg: `<path d="M103 88h10l2 4h-14z" fill="#3A3A44"/><path d="M104 62h8l3 26h-14z" fill="#4A1020"/><path d="M105 62h6l-1-4h-4z" fill="#3A3A44"/><g class="rm-bob"><ellipse cx="107" cy="80" rx="3" ry="3.6" fill="#FF6A00"/></g><g class="rm-bob" style="animation-delay:1s"><ellipse cx="109.6" cy="70" rx="2.2" ry="2.8" fill="#FFC21A"/></g><g class="rm-bob" style="animation-delay:.5s"><ellipse cx="106" cy="66" rx="1.4" ry="1.8" fill="#FF8A1F"/></g><ellipse cx="108" cy="78" rx="12" ry="14" fill="#FF6A00" opacity=".08"/>` }
  ];
  /* ---------- Belohnungen der Abenteuer-Games (Deutsch · Gespräche führen): Diplome, Emote, Skin ----------
     Sterne pro Level = Tankstand / 10 (höchstens 10). Diplome: Level mit 6+ Sternen, Meister = alle Level voll. */
  const GAME_REW = [
    { mod: "de-wueste", emoji: "🏜️", skin: { n: "Sandsturm", base: "#E0A84A" },
      dips: [{ id: "quelle", n: "Quellen-Finder", emoji: "💧", wand: "medaille", lv: 1, min: 6 }, { id: "karawane", n: "Karawanen-Führer", emoji: "🐪", wand: "wimpel", lv: 2, min: 6 },
        { id: "fata", n: "Fata-Morgana-Entlarver", emoji: "🏝️", wand: "schild", lv: 3, min: 6 }, { id: "meister", n: "Wüsten-Meister", emoji: "🏜️", wand: "pokal", all: 10 }] },
    { mod: "de-dschungel", emoji: "🌴", skin: { n: "Dschungel", base: "#2FA866" }, emote: { n: "Lianen-Schwung", d: "gLiTCh schwingt sich wie ein Affe an einer Liane durchs Bild. Uh-uh-ah-ah!", ic: "🐒", text: "Uh-uh-ah-ah!", anim: "wackeln", farben: ["#2FA866", "#FFC21A"] },
      dips: [{ id: "frucht", n: "Heilfrucht-Sammler", emoji: "🍈", wand: "holz", lv: 1, min: 6 }, { id: "fluss", n: "Krokodil-Überquerer", emoji: "🐊", wand: "wimpel", lv: 2, min: 6 },
        { id: "tempel", n: "Tempel-Entdecker", emoji: "🛕", wand: "rolle", lv: 3, min: 6 }, { id: "meister", n: "Dschungel-Meister", emoji: "🌴", wand: "pokal", all: 10 }] },
    { mod: "de-tundra", emoji: "❄️", skin: { n: "Eiszapfen", base: "#7FC8F8" }, emote: { n: "Schneegestöber", d: "Ein Schneesturm wirbelt los und gLiTCh bibbert: Brrr!", ic: "❄️", text: "Brrr!", anim: "regen", farben: ["#9FD8FF", "#FFFFFF"] },
      dips: [{ id: "nacht", n: "Polarnacht-Profi", emoji: "🌙", wand: "rahmen", lv: 1, min: 6 }, { id: "sturm", n: "Schneesturm-Bezwinger", emoji: "🌨️", wand: "schild", lv: 2, min: 6 },
        { id: "nordlicht", n: "Nordlicht-Debattierer", emoji: "🌌", wand: "stern", lv: 3, min: 6 }, { id: "meister", n: "Tundra-Meister", emoji: "🐻‍❄️", wand: "pokal", all: 10 }] },
    { mod: "de-lava", emoji: "🌋", skin: { n: "Vulkanglut", base: "#E2471B" }, emote: { n: "Vulkanausbruch", d: "Der Vulkan bricht aus und gLiTCh jubelt mitten im Funkenregen. BOOM!", ic: "🌋", text: "BOOM!", anim: "jubeln", farben: ["#FF6A00", "#FFC21A"] },
      dips: [{ id: "forscher", n: "Vulkan-Forscher", emoji: "🌋", wand: "medaille", lv: 1, min: 4 }, { id: "baendiger", n: "Lava-Bändiger", emoji: "🔥", wand: "schild", lv: 1, min: 7 },
        { id: "held", n: "Eiskristall-Held", emoji: "💎", wand: "pokal", lv: 1, min: 10 }] }
  ];
  const gameMod = id => H.modules.find(x => x.id === id);
  const rawSt = (m, x) => { const st = progOf(m.id, x.id)?.stars || 0; return lpStat(m) === "fertig" ? fullAct(x, st) : st; };
  const gameAll = id => { const m = gameMod(id); return !!m && m.activities.every(x => rawSt(m, x) > 0); };
  const gameLv = (m, n) => { const x = m.activities[n - 1]; return x ? rawSt(m, x) : 0; };
  const gameSum = m => m.activities.reduce((a, x) => a + rawSt(m, x), 0), gameMax = m => m.activities.reduce((a, x) => a + (x.maxStars || 0), 0);
  const dipOk = (m, d) => d.all ? m.activities.every(x => rawSt(m, x) >= d.all) : gameLv(m, d.lv) >= d.min;
  const dipTxt = (m, d) => d.all ? `«${m.title}»: in allen Levels den Tank ganz füllen`
    : `«${m.title}»: ${m.activities.length > 1 ? `in Level ${d.lv} ` : ""}${d.min} Sterne holen (Tank ${d.min >= 10 ? "ganz" : `zu ${d.min * 10} %`} voll)`;
  /* ---------- Zimmer-Gegenstände der Abenteuer-Games (Dschungel, Tundra, Lava): nach Sternen freigeschaltet ----------
     need: {sum: n} = insgesamt n Sterne im Game · {lv, min} = in Level lv mindestens min Sterne · {all: 10} = alle Tanks voll */
  const BULBS = (cols, cls) => `<path d="M0 2 Q20 7 40 2 T80 2 T120 2 T160 2" stroke="#2A1C18" stroke-width=".7" fill="none"/><g class="${cls}">${Array.from({ length: 16 }, (_, i) => { const x = 5 + i * 10, y = 2 + 4.2 * Math.abs(Math.sin((x / 40) * Math.PI)); return `<circle cx="${x}" cy="${y + 1.6}" r="1.6" fill="${cols[i % cols.length]}"/>`; }).join("")}</g>`;
  const GAME_ROOM = [
    /* Dschungel */
    { mod: "de-dschungel", id: "gr_lianen", slot: "decke", n: "Lianen-Vorhang", box: [0, 0, 160, 24], need: { sum: 3 },
      svg: [6, 22, 40, 120, 138, 154].map((x, k) => `<g class="rm-sway" style="transform-origin:${x}px 0px;animation-delay:${k * .3}s"><path d="M${x} 0c${k % 2 ? 3 : -3} 6 ${k % 2 ? -3 : 3} 12 0 ${14 + (k % 3) * 4}" stroke="#2E8B57" stroke-width="1.4" fill="none"/>${[5, 10, 15].map(y => `<ellipse cx="${x + (y % 10 ? 2 : -2)}" cy="${y + (k % 3)}" rx="2.4" ry="1.2" fill="#3CC48A"/>`).join("")}</g>`).join("") },
    { mod: "de-dschungel", id: "gr_papagei", slot: "rechts", n: "Papagei auf der Stange", box: [118, 36, 40, 56], need: { lv: 1, min: 3 },
      svg: `<rect x="137" y="52" width="2" height="38" fill="#7A5230"/><rect x="130" y="89" width="16" height="3" fill="#5E3E22"/><rect x="128" y="51" width="20" height="2" fill="#7A5230"/><g class="rm-bob"><rect x="131" y="40" width="8" height="11" rx="3" fill="#E53935"/><rect x="133" y="37" width="6" height="5" rx="2" fill="#E53935"/><path d="M139 39l3 1.4-3 1.2z" fill="#FFC21A"/><circle cx="136.6" cy="39.4" r=".8" fill="#fff"/><circle cx="136.8" cy="39.4" r=".4" fill="#111"/><rect x="130" y="44" width="4" height="6" fill="#2E6BE6"/><path d="M133 51l-1 6h3z" fill="#FFC21A"/></g>` },
    { mod: "de-dschungel", id: "gr_bananen", slot: "links", n: "Bananenstaude", box: [2, 34, 46, 58], need: { sum: 9 },
      svg: `<path d="M14 80h18l-2 11H16z" fill="#7A5230"/><rect x="21" y="52" width="4" height="28" fill="#6B8E3A"/><g class="rm-sway" style="transform-origin:23px 52px"><path d="M23 52c-8-6-16-4-20 2 8-1 14 0 20-2zM23 52c6-8 15-8 20-3-8 0-14 1-20 3zM23 52c-4-8-2-14 2-16 0 6-1 11-2 16z" fill="#3CC48A"/></g>${[0, 1, 2, 3].map(i => `<path d="M${26 + i * 2} 59c1 4 3 6 5 6" stroke="#FFD43B" stroke-width="2" fill="none" stroke-linecap="round"/>`).join("")}` },
    { mod: "de-dschungel", id: "gr_kroko", slot: "teppich", n: "Krokodil-Teppich", box: [46, 82, 68, 14], need: { lv: 2, min: 6 },
      svg: `<ellipse cx="78" cy="90" rx="24" ry="4.5" fill="#3C8A3A"/><path d="M100 88l12 1.4-12 2.8z" fill="#3C8A3A"/><path d="M56 90l-8-2v4z" fill="#3C8A3A"/><g fill="#2A6A2A">${[62, 68, 74, 80, 86, 92].map(x => `<path d="M${x} 86l2-2 2 2z"/>`).join("")}</g><circle cx="102" cy="87.6" r="1" fill="#fff"/><circle cx="102.2" cy="87.6" r=".5" fill="#111"/><path d="M104 91h6" stroke="#fff" stroke-width=".5" stroke-dasharray="1 1"/>` },
    { mod: "de-dschungel", id: "gr_maske", slot: "wand", n: "Tempel-Maske", box: [4, 20, 32, 34], need: { lv: 3, min: 6 },
      svg: `<rect x="8" y="22" width="24" height="30" rx="3" fill="#8A7A4A"/><rect x="10" y="24" width="20" height="26" rx="2" fill="#C9A227"/><path d="M10 26h20" stroke="#E8C547" stroke-width="1"/><rect x="13" y="30" width="5" height="4" fill="#14062E"/><rect x="22" y="30" width="5" height="4" fill="#14062E"/><g class="rm-twinkle"><rect x="14.5" y="31" width="2" height="2" fill="#3CFF7A"/><rect x="23.5" y="31" width="2" height="2" fill="#3CFF7A"/></g><rect x="18" y="35" width="4" height="6" fill="#A8861A"/><rect x="14" y="43" width="12" height="3" fill="#14062E"/><path d="M15 43v3M18 43v3M21 43v3M24 43v3" stroke="#C9A227" stroke-width=".7"/>` },
    { mod: "de-dschungel", id: "gr_goldfrucht", slot: "deko", n: "Goldfrucht auf dem Sockel", box: [96, 56, 24, 36], need: { lv: 3, min: 9 },
      svg: `<rect x="100" y="78" width="16" height="12" fill="#8A7A4A"/><rect x="98" y="76" width="20" height="3" fill="#A8986A"/><rect x="98" y="89" width="20" height="3" fill="#6A5A3A"/><circle cx="108" cy="68" r="9" fill="#FFC21A" opacity=".18"/><g class="rm-bob"><ellipse cx="108" cy="69" rx="5" ry="6" fill="#FFC21A"/><path d="M108 63c0-2 1-3 3-3" stroke="#2E8B57" stroke-width="1" fill="none"/><ellipse cx="106.4" cy="67" rx="1.2" ry="2" fill="#FFF3B0"/></g>` },
    { mod: "de-dschungel", id: "gr_haengematte", slot: "links", n: "Hängematte", box: [2, 40, 46, 52], need: { all: 10 },
      svg: `<rect x="4" y="50" width="3" height="42" fill="#7A5230"/><rect x="41" y="50" width="3" height="42" fill="#7A5230"/><g class="rm-sway" style="transform-origin:24px 56px"><path d="M7 56c6 16 28 16 34 0c-6 10-28 10-34 0z" fill="#E8590C"/><path d="M10 61c6 7 22 7 28 0" stroke="#FFC21A" stroke-width="1.2" fill="none"/><path d="M12 64c5 5 19 5 24 0" stroke="#2BB57A" stroke-width="1.2" fill="none"/></g>` },
    /* Tundra */
    { mod: "de-tundra", id: "gr_polarkette", slot: "decke", n: "Polarlicht-Lichterkette", box: [0, 0, 160, 12], need: { sum: 3 }, svg: BULBS(["#3CFF7A", "#00E5FF", "#B79CFF"], "rm-bulbs") },
    { mod: "de-tundra", id: "gr_iglulicht", slot: "deko", n: "Iglu-Nachtlicht", box: [96, 66, 24, 26], need: { lv: 1, min: 3 },
      svg: `<path d="M98 90a10 10 0 0 1 20 0z" fill="#F4F9FF" stroke="#B9CFE6" stroke-width=".8"/><path d="M100 85h16M99 88h18M104 80l1 5M112 80l-1 5M108 79v6" stroke="#B9CFE6" stroke-width=".5"/><g class="rm-glowpulse"><path d="M105 90a3 3 0 0 1 6 0z" fill="#FFE07A"/><circle cx="108" cy="86" r="8" fill="#FFE07A" opacity=".12"/></g>` },
    { mod: "de-tundra", id: "gr_schlitten", slot: "links", n: "Holzschlitten", box: [2, 64, 46, 28], need: { sum: 9 },
      svg: `<path d="M6 88h34c3 0 4-3 2-4" stroke="#8A5530" stroke-width="1.6" fill="none"/><rect x="10" y="80" width="2" height="8" fill="#8A5530"/><rect x="34" y="80" width="2" height="8" fill="#8A5530"/><rect x="8" y="77" width="32" height="4" fill="#C88A4A"/><path d="M10 79h28" stroke="#8A5530" stroke-width=".5"/><rect x="14" y="72" width="12" height="5" fill="#D52B1E"/><path d="M16 72v5M20 72v5M24 72v5" stroke="#fff" stroke-width=".6"/><path d="M40 77c4-2 5-6 3-8" stroke="#5E3E22" stroke-width=".8" fill="none"/>` },
    { mod: "de-tundra", id: "gr_flockenteppich", slot: "teppich", n: "Schneeflocken-Teppich", box: [46, 82, 68, 14], need: { lv: 2, min: 6 },
      svg: `<ellipse cx="80" cy="90" rx="32" ry="5.5" fill="#2C4A86"/><ellipse cx="80" cy="89.6" rx="28" ry="4.2" fill="#3E63A8"/><g stroke="#fff" stroke-width=".7">${[60, 70, 80, 90, 100].map((x, k) => { const y = 89.6 + (k % 2 ? -1 : 1); return `<path d="M${x - 2} ${y}h4M${x} ${y - 2}v4M${x - 1.4} ${y - 1.4}l2.8 2.8M${x + 1.4} ${y - 1.4}l-2.8 2.8"/>`; }).join("")}</g>` },
    { mod: "de-tundra", id: "gr_nordfenster", slot: "wand", n: "Nordlicht-Fenster", box: [4, 20, 32, 32], need: { lv: 3, min: 6 },
      svg: `<rect x="5" y="22" width="30" height="28" fill="#5E3E22"/><rect x="7" y="24" width="26" height="24" fill="#0B1D3A"/><g class="rm-rgb"><path d="M7 32c6-4 12 2 18-2s6-2 8-1" stroke="#3CFF7A" stroke-width="2" fill="none" opacity=".8"/><path d="M7 36c6-3 12 2 18-1s6-2 8-1" stroke="#00E5FF" stroke-width="1.4" fill="none" opacity=".7"/></g><path d="M7 44l6-4 5 3 6-5 9 6v4H7z" fill="#DDEBF7"/><path d="M20 24v24M7 36h26" stroke="#5E3E22" stroke-width="1.2"/><g class="rm-twinkle"><circle cx="11" cy="27" r=".6" fill="#fff"/><circle cx="29" cy="28" r=".6" fill="#fff"/></g>` },
    { mod: "de-tundra", id: "gr_schneemann", slot: "rechts", n: "Schneemann", box: [118, 42, 40, 50], need: { sum: 15 },
      svg: `<circle cx="138" cy="82" r="9" fill="#fff"/><circle cx="138" cy="68" r="6.5" fill="#fff"/><circle cx="138" cy="57" r="5" fill="#fff"/><rect x="133" y="50" width="10" height="2" fill="#14062E"/><rect x="135" y="44" width="6" height="6" fill="#14062E"/><rect x="135" y="48" width="6" height="1.2" fill="#D52B1E"/><circle cx="136.3" cy="56" r=".7" fill="#14062E"/><circle cx="139.7" cy="56" r=".7" fill="#14062E"/><path d="M138 57.6l4 1-4 .8z" fill="#FF8A1F"/><rect x="132" y="61" width="12" height="2.4" fill="#2E6BE6"/><rect x="141" y="62" width="2.4" height="6" fill="#2E6BE6"/><circle cx="138" cy="67" r=".7" fill="#14062E"/><circle cx="138" cy="70" r=".7" fill="#14062E"/><g class="rm-sway" style="transform-origin:132px 66px"><path d="M132 66l-8-5" stroke="#7A5230" stroke-width="1"/></g><path d="M144 66l7-6" stroke="#7A5230" stroke-width="1"/>` },
    { mod: "de-tundra", id: "gr_rentier", slot: "deko", n: "Rentier-Figur", box: [96, 60, 26, 32], need: { all: 10 },
      svg: `<rect x="100" y="76" width="14" height="7" fill="#A8743A"/><rect x="101" y="83" width="2" height="7" fill="#7A5230"/><rect x="111" y="83" width="2" height="7" fill="#7A5230"/><rect x="112" y="70" width="5" height="7" fill="#A8743A"/><rect x="116" y="72" width="3" height="3" fill="#A8743A"/><g class="rm-blink"><circle cx="119.4" cy="73.4" r="1" fill="#D52B1E"/></g><path d="M113 70l-2-5-2 1M113 66l1-2M116 70l2-5 2 1M118 66l-1-2" stroke="#5E3E22" stroke-width=".8" fill="none"/><rect x="98" y="90" width="22" height="2" fill="#B9CFE6"/>` },
    /* Lava */
    { mod: "de-lava", id: "gr_glutkette", slot: "decke", n: "Glut-Lichterkette", box: [0, 0, 160, 12], need: { lv: 1, min: 2 }, svg: BULBS(["#FF6A00", "#FFC21A", "#E53935"], "rm-flicker") },
    { mod: "de-lava", id: "gr_magmar", slot: "rechts", n: "Magmar-Plüschtier", box: [118, 60, 40, 32], need: { lv: 1, min: 3 },
      svg: `<g class="rm-flicker"><path d="M130 81l2-7 2 4 4-9 4 9 2-4 2 7z" fill="#FF8A1F"/><path d="M135 80l3-6 3 6z" fill="#FFC21A"/></g><path d="M126 90c0-10 6-16 12-16s12 6 12 16z" fill="#4A2A26"/><ellipse cx="138" cy="86" rx="6" ry="4" fill="#FF6A00"/><rect x="133" y="79" width="3" height="3" fill="#FFC21A"/><rect x="140" y="79" width="3" height="3" fill="#FFC21A"/><path d="M135 84h6" stroke="#14062E" stroke-width=".8"/><rect x="124" y="90" width="28" height="2" fill="#2A1C18"/>` },
    { mod: "de-lava", id: "gr_obsidian", slot: "teppich", n: "Obsidian-Teppich", box: [46, 82, 68, 14], need: { lv: 1, min: 5 },
      svg: `<ellipse cx="80" cy="90" rx="32" ry="5.5" fill="#1C1210"/><ellipse cx="80" cy="89.4" rx="28" ry="4" fill="none" stroke="#3A2A26" stroke-width=".6"/><g class="rm-glowpulse"><path d="M54 90l8-1 6 2 8-2 6 1M84 89l8 2 6-1 6 1M70 92l4-1 4 1" stroke="#FF6A00" stroke-width=".8" fill="none"/></g>` },
    { mod: "de-lava", id: "gr_ignisposter", slot: "wand", n: "Vulkan-Poster «Ignis»", box: [4, 20, 32, 36], need: { lv: 1, min: 6 },
      svg: `<rect x="6" y="22" width="28" height="32" fill="#2A0A12" stroke="#8A3A1A" stroke-width="1.2"/><path d="M9 47l9-14h4l9 14z" fill="#5A2A1E"/><path d="M18 33h4l-1 2h-2z" fill="#FF6A00"/><g class="rm-flicker"><circle cx="19" cy="29" r="1.2" fill="#FFC21A"/><circle cx="22" cy="27" r="1" fill="#FF6A00"/></g><path d="M20 35c-1 5 1 8-1 12" stroke="#FF8A1F" stroke-width="1.2" fill="none"/><text x="20" y="52" font-size="3.6" font-weight="900" text-anchor="middle" fill="#FFC21A" font-family="monospace">IGNIS</text>` },
    { mod: "de-lava", id: "gr_lavakamin", slot: "links", n: "Lava-Kamin", box: [2, 46, 46, 46], need: { lv: 1, min: 8 },
      svg: `<rect x="6" y="52" width="38" height="40" fill="#4A3A36"/><rect x="4" y="49" width="42" height="4" fill="#2A1C18"/><path d="M6 60h38M6 70h7M37 70h7M6 80h7M37 80h7" stroke="#2A1C18" stroke-width=".6"/><rect x="13" y="66" width="24" height="26" fill="#1C1210"/><path d="M13 66a12 8 0 0 1 24 0" fill="#1C1210"/><path d="M14 91h22" stroke="#FF6A00" stroke-width="1.6" opacity=".6"/><g class="rm-flame" style="transform-box:fill-box;transform-origin:50% 100%"><path d="M16 91c0-6 3-8 3-12 2 3 4 4 4 8 1-3 3-5 3-8 2 4 4 6 4 12z" fill="#FF6A00"/></g><g class="rm-flicker"><path d="M20 91c0-3 2-4 2-6 1 2 3 3 3 6z" fill="#FFC21A"/></g>` },
    { mod: "de-lava", id: "gr_vitrine", slot: "deko", n: "Eiskristall-Vitrine", box: [96, 56, 24, 36], need: { lv: 1, min: 10 },
      svg: `<rect x="99" y="86" width="18" height="6" fill="#3A3A44"/><rect x="100" y="60" width="16" height="26" fill="rgba(190,230,255,.18)" stroke="#BFE3F2" stroke-width=".8"/><circle cx="108" cy="73" r="9" fill="#9EE3FF" opacity=".12"/><g class="rm-bob"><path d="M108 64l5 8-5 10-5-10z" fill="#9EE3FF"/><path d="M108 64v18M103 72h10" stroke="#fff" stroke-width=".5" opacity=".8"/></g>` }
  ];
  /* ---------- Web-App-Galerie: pro App der Kinder 3 Cosmetics (Skin, Emote, Zimmer), frei sobald man die App startet ---------- */
  const APP_REW = [
    { n: 1, app: "Brain-Quiz", emoji: "🧠", c: "#1E88C7", skin: { n: "Weltraum-Hirn", base: "#1E88C7" },
      emote: { n: "Geistesblitz", d: "gLiTCh hat eine Idee: Es blitzt über seinem Kopf. Aha!", ic: "💡", text: "Aha!", anim: "gross", farben: ["#1E88C7", "#FFC21A"] },
      room: { id: "ar_planeten", slot: "decke", n: "Planeten-Mobile", box: [40, 0, 80, 30],
        svg: `<path d="M48 2h64" stroke="#3A3A44" stroke-width="1.2"/>` + [[56, 14, 5, "#FF8A65"], [80, 20, 7, "#FFC21A"], [104, 12, 4.5, "#4FC3F7"]].map(([x, y, r, c], k) => `<path d="M${x} 2V${y - r}" stroke="#9AA3B5" stroke-width=".6"/><g class="rm-bob" style="animation-delay:${k * .4}s"><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 3}" fill="#fff" opacity=".35"/>${k === 1 ? `<ellipse cx="${x}" cy="${y}" rx="${r + 4}" ry="2" fill="none" stroke="#FFE082" stroke-width="1.2"/>` : ""}</g>`).join("") + `<g class="rm-twinkle"><circle cx="68" cy="8" r=".8" fill="#fff"/><circle cx="94" cy="6" r=".8" fill="#fff"/></g>` } },
    { n: 2, app: "Schweizer-Boss", emoji: "🐄", c: "#D3001A", skin: { n: "Alpenkuh", base: "#D3001A" },
      emote: { n: "Kuhglocken-Tanz", d: "Berta, die Alpenkuh, läutet ihre Glocke und gLiTCh hüpft mit. Muuuh!", ic: "🐄", text: "Muuuh!", anim: "huepfen", farben: ["#D3001A", "#FFFFFF"] },
      room: { id: "ar_kuhglocke", slot: "wand", n: "Bertas Kuhglocke", box: [4, 18, 32, 40],
        svg: `<path d="M8 22h24l-3 9H11z" fill="#D3001A"/><rect x="18" y="23" width="4" height="7" fill="#fff"/><rect x="16.5" y="24.5" width="7" height="4" fill="#fff"/><path d="M11 31l4 3M29 31l-4 3" stroke="#8A0012" stroke-width="1"/><g class="rm-sway" style="transform-origin:20px 33px"><path d="M14 36h12l3 14H11z" fill="#C9A227"/><path d="M11 50h18" stroke="#8A6A10" stroke-width="1.4"/><path d="M15 39h10" stroke="#FFE082" stroke-width=".8"/><circle cx="20" cy="52" r="2" fill="#5D4A10"/></g>` } },
    { n: 3, app: "Team-Boss", emoji: "🐞", c: "#14836B", skin: { n: "Teamgrün", base: "#14836B" },
      emote: { n: "Marienkäfer-Flug", d: "Lilo, der Marienkäfer, fliegt eine Runde und gLiTCh dreht sich mit. Teamwork!", ic: "🐞", text: "Teamwork!", anim: "drehen", farben: ["#E53935", "#14836B"] },
      room: { id: "ar_lilo", slot: "teppich", n: "Lilo-Teppich", box: [46, 82, 68, 14],
        svg: `<ellipse cx="80" cy="90" rx="30" ry="5.4" fill="#E53935"/><path d="M80 84.6v10.8" stroke="#1A1210" stroke-width="1.2"/><ellipse cx="80" cy="85.4" rx="7" ry="1.8" fill="#1A1210"/>` + [[64, 89], [70, 92], [92, 88.6], [96, 92], [86, 91.6], [74, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#1A1210"/>`).join("") + `<g class="rm-twinkle"><circle cx="77" cy="85" r=".6" fill="#fff"/><circle cx="83" cy="85" r=".6" fill="#fff"/></g>` } },
    { n: 4, app: "Glitch, Plan", emoji: "👾", c: "#5A3BD6", skin: { n: "Wochenplan-Lila", base: "#5A3BD6" },
      emote: { n: "Alles abgehakt", d: "gLiTCh hakt den ganzen Wochenplan ab und jubelt. Erledigt!", ic: "✅", text: "Erledigt!", anim: "jubeln", farben: ["#5A3BD6", "#3CFF7A"] },
      room: { id: "ar_wochenplan", slot: "rechts", n: "Wochenplan-Tafel", box: [116, 34, 42, 58],
        svg: `<path d="M124 90l4-26M150 90l-4-26" stroke="#5D3A1A" stroke-width="1.6"/><rect x="119" y="38" width="36" height="30" rx="2" fill="#16123A" stroke="#5A3BD6" stroke-width="1.4"/><text x="137" y="44.6" font-size="4" font-weight="900" text-anchor="middle" fill="#B79CFF" font-family="monospace">WOCHENPLAN</text>`
          + ["Mo", "Di", "Mi", "Do", "Fr"].map((d, k) => `<text x="${123.6 + k * 6.6}" y="51" font-size="3" font-weight="800" text-anchor="middle" fill="#9AA3B5" font-family="sans-serif">${d}</text><rect x="${121.4 + k * 6.6}" y="53" width="4.4" height="4.4" rx=".8" fill="${k < 4 ? "#3CC48A" : "#2A2550"}"/>${k < 4 ? `<path d="M${122.2 + k * 6.6} 55.2l1.2 1.2 2-2.4" stroke="#fff" stroke-width=".7" fill="none"/>` : ""}`).join("")
          + `<rect x="121" y="60" width="32" height="2.4" rx="1.2" fill="#2A2550"/><g class="rm-glowpulse"><rect x="121" y="60" width="25" height="2.4" rx="1.2" fill="#00E5FF"/></g>` } },
    { n: 5, app: "Lern World", emoji: "🌍", c: "#E0498C", skin: { n: "Klötzchen-Pink", base: "#E0498C" },
      emote: { n: "Coin-Regen", d: "Lauter Lern-Coins regnen herab und gLiTCh sammelt sie ein. Kling!", ic: "🪙", text: "Kling!", anim: "regen", farben: ["#FFC21A", "#E0498C"] },
      room: { id: "ar_kloetzchenbaum", slot: "links", n: "Klötzchen-Baum", box: [2, 40, 46, 52],
        svg: `<rect x="20" y="64" width="8" height="28" fill="#8B5A2B"/><rect x="20" y="64" width="2.6" height="28" fill="#A8743A"/>`
          + [[8, 44], [16, 44], [24, 44], [32, 44], [12, 36], [20, 36], [28, 36], [8, 52], [16, 52], [24, 52], [32, 52], [20, 28]].map(([x, y], k) => `<rect x="${x}" y="${y}" width="8" height="8" fill="${k % 3 ? "#3CC48A" : "#2E9B6A"}"/><rect x="${x}" y="${y}" width="8" height="1.6" fill="#7EE3B0" opacity=".6"/>`).join("")
          + `<g class="rm-bob"><circle cx="40" cy="70" r="3.6" fill="#FFC21A" stroke="#C98A00" stroke-width=".8"/><text x="40" y="71.6" font-size="4" font-weight="900" text-anchor="middle" fill="#8A5A00" font-family="monospace">C</text></g><rect x="4" y="88" width="40" height="4" fill="#6B4A2A"/><rect x="4" y="88" width="40" height="1.6" fill="#3CC48A"/>` } },
    { n: 6, app: "Die Schlauen Köpfchen", emoji: "🐱", c: "#7A5CC9", skin: { n: "Katzen-Lila", base: "#7A5CC9" },
      emote: { n: "Jons Miau", d: "Jon, die Katze, feuert gLiTCh an und gLiTCh wackelt vor Freude. Miau!", ic: "🐱", text: "Miau!", anim: "wackeln", farben: ["#7A5CC9", "#B0BEC5"] },
      room: { id: "ar_jon", slot: "deko", n: "Jon im Körbchen", box: [92, 58, 30, 34],
        svg: `<path d="M94 80h26l-3 11H97z" fill="#C9A06A"/><path d="M94 80h26" stroke="#8B5A2B" stroke-width="1.6"/><path d="M97 84h20M98 88h18" stroke="#A8743A" stroke-width=".7"/>`
          + `<g class="rm-bob"><ellipse cx="107" cy="78" rx="9" ry="5" fill="#9AA3B5"/><circle cx="107" cy="70" r="6" fill="#9AA3B5"/><path d="M102 66l-1-5 4 3zM112 66l1-5-4 3z" fill="#9AA3B5"/><path d="M102.6 65l-.6-2.6 2 1.6zM111.4 65l.6-2.6-2 1.6z" fill="#F4A6B8"/>`
          + `<g class="rm-blink"><rect x="104" y="69" width="1.6" height="2" rx=".8" fill="#14062E"/><rect x="108.6" y="69" width="1.6" height="2" rx=".8" fill="#14062E"/></g><path d="M106.6 72.4h1l-.5.6z" fill="#F4A6B8"/><path d="M99 71h-3M99 73h-3M115 71h3M115 73h3" stroke="#5E6676" stroke-width=".4"/></g>`
          + `<g class="rm-sway" style="transform-origin:116px 78px"><path d="M116 78c4-1 5-6 3-9" stroke="#9AA3B5" stroke-width="2" fill="none" stroke-linecap="round"/></g>` } }
  ];
  const appSeen = n => !!((S.me?.extras || {}).apps || {})[n];
  if (window.GLGlitch && GLGlitch.addSkins) GLGlitch.addSkins(APP_REW.map(a => ({ id: "as_" + a.n, n: a.skin.n, base: a.skin.base })));
  /* ---------- Deutsch · Spektakel fürs Ohr: Tonstudio-Hintergrund, Studio-Möbel, zwei Tanz-Figuren, Emote und Skin ----------
     Frei durch die Diplome der drei Hörspiel-Module im gLiTCh-Lab (hsp_…_1 bis _4). «Alle Diplome» = Modul mit allen Sternen geschafft. */
  const HSP_MOD = { hsp_tonstudio: "Auftakt: Im Tonstudio", hsp_geschichte: "Alles beginnt mit einer guten Geschichte", hsp_skript: "Das Hörspielskript", hsp_erzaehler: "Erzählerinnen und Erzähler" };
  const HSP_DIP = { hsp_tonstudio: ["Hörspiel-Kenner", "Tonstudio-Profi", "Fachwort-Ass", "Studio-Star"], hsp_geschichte: ["Buch-Detektiv", "Zuhör-Profi", "Stimmen-Kenner", "Nordwärts!"],
    hsp_skript: ["Skript-Kenner", "Traktor-Profi", "Regie-Talent", "Hörspiel-Autor"], hsp_erzaehler: ["Erzähl-Profi", "Nacht-Detektiv", "Mühlen-Mutig", "Erzählstimme"] };
  const hspAll = mod => [1, 2, 3, 4].every(k => myBadges().has(`${mod}_${k}`));
  const hspTxt = (mod, k) => k ? `Diplom «${HSP_DIP[mod][k - 1]}» (${HSP_MOD[mod]})` : `«${HSP_MOD[mod]}» mit allen Sternen abschliessen (alle 4 Diplome)`;
  const NOTE = (x, y, c) => `<path d="M${x + 2} ${y}v5" stroke="${c}" stroke-width=".9"/><path d="M${x + 2} ${y}l2 1" stroke="${c}" stroke-width=".9"/><ellipse cx="${x + 1}" cy="${y + 5}" rx="1.4" ry="1" fill="${c}"/>`;
  const HSP_ROOM = [
    /* Erzählerinnen und Erzähler */
    { id: "hr_hsp_buecher", mod: "hsp_erzaehler", dip: 1, slot: "deko", n: "Bücherstapel mit Kerze", box: [94, 50, 28, 42],
      svg: [["#7A5CC9", 0], ["#D52B1E", 2], ["#1FA3C7", -1], ["#E3A300", 1]].map(([c, dx], k) => `<rect x="${98 + dx}" y="${86 - k * 7}" width="22" height="6" rx="1" fill="${c}" stroke="#2A1C10" stroke-width=".6"/><rect x="${100 + dx}" y="${88 - k * 7}" width="18" height="1" fill="#FFF8EE" opacity=".6"/>`).join("")
        + `<rect x="107" y="52" width="5" height="10" fill="#FFF3D1" stroke="#C9B79A" stroke-width=".5"/><path d="M109.5 52v-2" stroke="#2A1C10" stroke-width=".6"/>`
        + `<g class="rm-glowpulse"><ellipse cx="109.5" cy="48" rx="2.2" ry="3.4" fill="#FFC21A"/><ellipse cx="109.5" cy="48.8" rx="1" ry="1.8" fill="#FFF3B0"/></g>` },
    { id: "hr_hsp_rabe", mod: "hsp_erzaehler", dip: 2, slot: "rechts", n: "Rabe auf der Stange", box: [118, 34, 40, 58],
      svg: `<rect x="136" y="56" width="3" height="36" fill="#5D3A1A"/><rect x="128" y="90" width="20" height="3" rx="1" fill="#3A2410"/><rect x="122" y="54" width="32" height="3" rx="1.5" fill="#8B5A2B"/>`
        + `<g class="rm-bob"><path d="M132 54c-2-6 0-12 6-14 4-1 8 1 9 5l5 1-5 2c0 4-3 6-6 6z" fill="#1A1424"/><path d="M134 48c3 3 8 3 10 0" stroke="#2E2440" stroke-width="1.6" fill="none"/><path d="M147 45l6 1.4-6 1.2z" fill="#3A3A44"/>`
        + `<g class="rm-blink"><circle cx="143" cy="44" r="1.2" fill="#FFC21A"/></g><path d="M134 54l-2 2M138 54l1 2" stroke="#3A3A44" stroke-width=".8"/></g>` },
    { id: "hr_hsp_muehle", mod: "hsp_erzaehler", dip: 3, slot: "wand", n: "Bild: Die Mühle bei Nacht", box: [4, 20, 32, 36],
      svg: `<rect x="5" y="21" width="30" height="32" rx="1" fill="#5D3A1A"/><rect x="7" y="23" width="26" height="28" fill="#141A3A"/><circle cx="27" cy="28" r="3" fill="#FFF3B0"/>`
        + `<rect x="13" y="38" width="12" height="13" fill="#2A1F44"/><path d="M12 38l7-5 7 5z" fill="#3A2A5A"/><rect x="17" y="43" width="3" height="3" fill="#FFC21A"/>`
        + `<g class="rm-spinslow" style="transform-origin:19px 36px"><path d="M19 36l-7-7M19 36l7-7M19 36l-7 7M19 36l7 7" stroke="#9AA3B5" stroke-width="1.4"/></g>`
        + `<path d="M8 33l2 1 2-1M28 36l2 1 2-1" stroke="#0B0714" stroke-width=".7" fill="none"/>` },
    { id: "hr_hsp_platte", mod: "hsp_tonstudio", dip: 1, slot: "wand", n: "Goldene Schallplatte", box: [4, 20, 32, 36],
      svg: `<rect x="6" y="22" width="28" height="32" rx="1.5" fill="#3A2A1A"/><rect x="8" y="24" width="24" height="28" fill="#14062E"/><circle cx="20" cy="36" r="9.5" fill="#E8B923"/><circle cx="20" cy="36" r="7" fill="none" stroke="#C98A00" stroke-width=".5"/><circle cx="20" cy="36" r="4.6" fill="none" stroke="#C98A00" stroke-width=".5"/><circle cx="20" cy="36" r="2.6" fill="#E53935"/><circle cx="20" cy="36" r=".7" fill="#14062E"/><rect x="12" y="47" width="16" height="3" fill="#C98A00"/><path d="M14 48.5h12" stroke="#FFF3C4" stroke-width=".6"/>`
        + `<g class="rm-twinkle"><path d="M15 29l1 1M25 41l1 1" stroke="#FFF3C4" stroke-width="1" stroke-linecap="round"/></g>` },
    { id: "hr_hsp_mischpult", mod: "hsp_tonstudio", dip: 2, slot: "links", n: "Mischpult", box: [2, 56, 46, 36],
      svg: `<rect x="6" y="76" width="3" height="16" fill="#2A2A33"/><rect x="40" y="76" width="3" height="16" fill="#2A2A33"/><path d="M3 76h44l-3-14H6z" fill="#3A3A44"/><path d="M3 76h44v3H3z" fill="#24242C"/>`
        + [9, 15, 21, 27, 33, 39].map((x, k) => `<rect x="${x}" y="64" width=".8" height="10" fill="#14141A"/><rect x="${x - 1.3}" y="${66 + (k * 3) % 6}" width="3.4" height="2" rx=".5" fill="${k % 2 ? "#FFC21A" : "#00E5FF"}"/>`).join("")
        + `<g class="rm-twinkle">${[9, 15, 21, 27, 33, 39].map((x, k) => `<rect x="${x - .4}" y="63" width="1.6" height="1" fill="${k % 3 ? "#3CFF7A" : "#FF3B30"}"/>`).join("")}</g>` },
    { id: "hr_hsp_onair", mod: "hsp_tonstudio", dip: 3, slot: "decke", n: "ON-AIR-Leuchte", box: [44, 0, 72, 22],
      svg: `<path d="M58 0v7M102 0v7" stroke="#2A2A33" stroke-width="1"/><rect x="52" y="7" width="56" height="14" rx="2" fill="#2A0A0A" stroke="#14062E" stroke-width="1"/><g class="rm-glowpulse"><rect x="54" y="9" width="52" height="10" rx="1.5" fill="#FF3B30"/></g><text x="80" y="17" font-size="7.4" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif" letter-spacing=".6">ON AIR</text>` },
    { id: "hr_hsp_kassetten", mod: "hsp_geschichte", dip: 1, slot: "deko", n: "Kassetten-Turm", box: [96, 54, 26, 38],
      svg: [0, 1, 2, 3, 4, 5].map(k => { const y = 85 - k * 6, c = ["#F28C28", "#4FC3F7", "#FF2BD6", "#3CC48A", "#FFC21A", "#B79CFF"][k], x = 98 + (k % 2) * 1.4;
        return `<rect x="${x}" y="${y}" width="22" height="6" rx=".8" fill="#1C1C24"/><rect x="${x + 2}" y="${y + 1}" width="18" height="2.4" fill="${c}"/><circle cx="${x + 7}" cy="${y + 4.4}" r=".9" fill="#E8E0CC"/><circle cx="${x + 15}" cy="${y + 4.4}" r=".9" fill="#E8E0CC"/>`; }).join("") },
    { id: "hr_hsp_klavier", mod: "hsp_geschichte", dip: 2, slot: "teppich", n: "Klaviertasten-Teppich", box: [44, 82, 72, 14],
      svg: `<rect x="46" y="84" width="68" height="10" rx="1" fill="#F7F7F7" stroke="#14062E" stroke-width=".8"/>` + Array.from({ length: 13 }, (_, k) => `<path d="M${51.2 + k * 5.2} 84v10" stroke="#14062E" stroke-width=".5"/>`).join("")
        + [0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map(k => `<rect x="${49.6 + k * 5.2}" y="84" width="3.2" height="6" fill="#14062E"/>`).join("") },
    { id: "hr_hsp_radio", mod: "hsp_geschichte", dip: 3, slot: "links", n: "Retro-Radio", box: [2, 48, 46, 44],
      svg: `<rect x="8" y="74" width="34" height="3" fill="#6D4A2A"/><rect x="11" y="77" width="2.6" height="15" fill="#5A3A1E"/><rect x="36.4" y="77" width="2.6" height="15" fill="#5A3A1E"/><rect x="9" y="56" width="32" height="18" rx="4" fill="#C98A00"/><rect x="9" y="56" width="32" height="3" rx="1.5" fill="#E8B923"/><circle cx="18" cy="66" r="5.6" fill="#4A2E00"/><path d="M14 63h8M13.4 66h9.2M14 69h8" stroke="#6D4A1A" stroke-width=".8"/><rect x="26" y="61" width="12" height="4" fill="#FFF3D1"/><path d="M30 61v4" stroke="#E53935" stroke-width=".7"/><circle cx="29" cy="69.4" r="1.6" fill="#4A2E00"/><circle cx="35" cy="69.4" r="1.6" fill="#4A2E00"/><path d="M14 56l10-8" stroke="#9AA3B5" stroke-width=".8"/>`
        + `<g class="rm-bob">${NOTE(36, 46, "#FFC21A")}${NOTE(42, 50, "#FF2BD6")}</g>` },
    { id: "hr_hsp_pinnwand", mod: "hsp_skript", dip: 1, slot: "wand", n: "Skript-Pinnwand", box: [4, 20, 32, 36],
      svg: `<rect x="5" y="21" width="30" height="33" rx="1" fill="#B0805A"/><rect x="7" y="23" width="26" height="29" fill="#C9A06A"/><rect x="9" y="25" width="13" height="17" fill="#FFF8EE" transform="rotate(-3 15 33)"/>`
        + [28, 31, 34, 37, 40].map((y, k) => `<rect x="10" y="${y}" width="3" height="1" fill="#E0533A"/><rect x="14" y="${y}" width="${6 - (k % 2) * 2}" height="1" fill="#9A9080"/>`).join("")
        + `<rect x="21" y="36" width="10" height="13" fill="#FFF3A8" transform="rotate(4 26 42)"/><path d="M23 40h6M23 43h5M23 46h6" stroke="#B0A060" stroke-width=".7"/><circle cx="15" cy="26" r="1.2" fill="#E53935"/><circle cx="26" cy="37" r="1.2" fill="#2E6BE6"/>` },
    { id: "hr_hsp_mikro", mod: "hsp_skript", dip: 2, slot: "deko", n: "Studio-Mikrofon", box: [94, 42, 28, 50],
      svg: `<ellipse cx="108" cy="91" rx="8" ry="1.6" fill="#2A2A33"/><path d="M108 91V64" stroke="#5E6676" stroke-width="1.6"/><path d="M108 64l6-6" stroke="#5E6676" stroke-width="1.4"/><rect x="111" y="44" width="7" height="13" rx="3.5" fill="#9AA3B5" transform="rotate(30 114 50)"/><path d="M112 47l5 3M111 50l5 3M110 53l5 3" stroke="#5E6676" stroke-width=".6"/>`
        + `<circle cx="102" cy="50" r="6" fill="#14062E" opacity=".55" stroke="#2A2A33" stroke-width="1"/><path d="M108 56l-2-2" stroke="#2A2A33" stroke-width=".8"/>` },
    { id: "hr_hsp_plattenspieler", mod: "hsp_skript", dip: 3, slot: "links", n: "Plattenspieler", box: [2, 58, 46, 34],
      svg: `<rect x="6" y="78" width="38" height="3" fill="#6D4A2A"/><rect x="8" y="81" width="2.6" height="11" fill="#5A3A1E"/><rect x="39.4" y="81" width="2.6" height="11" fill="#5A3A1E"/><rect x="7" y="68" width="36" height="10" rx="1.5" fill="#C98A5A"/><rect x="7" y="68" width="36" height="2" fill="#E0A878"/>`
        + `<ellipse cx="21" cy="69" rx="11" ry="3.2" fill="#14141A"/><g class="rm-twinkle"><ellipse cx="21" cy="69" rx="7.4" ry="2" fill="none" stroke="#3A3A44" stroke-width=".5"/></g><ellipse cx="21" cy="69" rx="2.6" ry=".8" fill="#E53935"/><path d="M38 66v3l-9 2" stroke="#9AA3B5" stroke-width=".9" fill="none"/><circle cx="38" cy="66" r="1.4" fill="#5E6676"/>`
        + `<g class="rm-bob">${NOTE(24, 56, "#00E5FF")}${NOTE(31, 59, "#FFC21A")}</g>` },
    { id: "hr_hsp_lautsprecher", mod: "hsp_skript", dip: 4, slot: "rechts", n: "Grosser Lautsprecher", box: [118, 36, 40, 56],
      svg: `<rect x="124" y="40" width="28" height="52" rx="2" fill="#1C1C24"/><rect x="124" y="40" width="28" height="2" fill="#3A3A44"/><circle cx="138" cy="52" r="5" fill="#3A3A44"/><circle cx="138" cy="52" r="2" fill="#14141A"/>`
        + `<g class="rm-glowpulse"><circle cx="138" cy="74" r="10.5" fill="none" stroke="#F28C28" stroke-width="1"/></g><circle cx="138" cy="74" r="9" fill="#3A3A44"/><circle cx="138" cy="74" r="4" fill="#14141A"/><circle cx="138" cy="74" r="1.4" fill="#5E6676"/>` },
    /* Zwei eigene Tanz-Figuren (Deko rechts): für «alle Sterne» in Modul 1 und Modul 2 */
    { id: "hr_hsp_bumbo", mod: "hsp_tonstudio", slot: "rechts", n: "Bumbo, die tanzende Bassbox", box: [116, 30, 42, 62],
      svg: `<ellipse cx="137" cy="91" rx="13" ry="1.8" fill="#000" opacity=".25"/><g class="rm-hsp-dance" style="transform-origin:137px 90px">`
        + `<path d="M131 80l-3 10h5M143 80l3 10h-5" stroke="#14062E" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M125 58l-7-6M149 58l7-7" stroke="#14062E" stroke-width="2.2" stroke-linecap="round"/><circle cx="118" cy="52" r="2.2" fill="#FFC21A"/><circle cx="156" cy="51" r="2.2" fill="#FFC21A"/>`
        + `<rect x="124" y="40" width="26" height="42" rx="4" fill="#F28C28"/><rect x="124" y="40" width="26" height="4" rx="2" fill="#FFB36B"/><circle cx="137" cy="70" r="8" fill="#2A1206"/><g class="rm-glowpulse"><circle cx="137" cy="70" r="4.4" fill="#5A2A0E"/></g><circle cx="137" cy="70" r="1.6" fill="#F28C28"/>`
        + `<circle cx="131.5" cy="51" r="2.6" fill="#fff"/><circle cx="142.5" cy="51" r="2.6" fill="#fff"/><g class="rm-blink"><circle cx="132" cy="51.4" r="1.3" fill="#14062E"/><circle cx="143" cy="51.4" r="1.3" fill="#14062E"/></g><path d="M133 56.6c2 2 6 2 8 0" stroke="#14062E" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>`
        + `<g class="rm-bob">${NOTE(118, 34, "#FF2BD6")}${NOTE(151, 36, "#00E5FF")}</g>` },
    { id: "hr_hsp_kassetta", mod: "hsp_geschichte", slot: "rechts", n: "Kassetta mit Kopfhörern", box: [116, 34, 42, 58],
      svg: `<ellipse cx="137" cy="91" rx="13" ry="1.8" fill="#000" opacity=".25"/><g class="rm-hsp-dance2" style="transform-origin:137px 90px">`
        + `<path d="M132 72v12l-4 6M142 72v12l4 6" stroke="#14062E" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="124" y="88" width="7" height="3" rx="1.4" fill="#3CC48A"/><rect x="143" y="88" width="7" height="3" rx="1.4" fill="#3CC48A"/>`
        + `<path d="M121 62l-5 6M153 62l5-7" stroke="#14062E" stroke-width="2" stroke-linecap="round"/>`
        + `<rect x="120" y="50" width="34" height="24" rx="2.4" fill="#4FC3F7"/><rect x="123" y="53" width="28" height="9" rx="1" fill="#FFF8EE"/><circle cx="130" cy="57.6" r="2.2" fill="#14062E"/><circle cx="144" cy="57.6" r="2.2" fill="#14062E"/><circle cx="130.6" cy="57" r=".7" fill="#fff"/><circle cx="144.6" cy="57" r=".7" fill="#fff"/><rect x="133.6" y="56.4" width="6.8" height="2.4" fill="#C9B79A"/>`
        + `<path d="M131 66c3 3 9 3 12 0" stroke="#14062E" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M127 71h20l-2 3h-16z" fill="#2A7FA8"/>`
        + `<path d="M120 54c0-14 34-14 34 0" stroke="#FF2BD6" stroke-width="2" fill="none"/><rect x="116" y="51" width="5.6" height="9" rx="2" fill="#FF2BD6"/><rect x="152.4" y="51" width="5.6" height="9" rx="2" fill="#FF2BD6"/></g>`
        + `<g class="rm-bob">${NOTE(116, 36, "#FFC21A")}${NOTE(152, 32, "#3CFF7A")}</g>` }
  ];
  const HSP_EMOTE = { id: "he_hsp", mod: "hsp_skript", dip: 4, n: "Mikro-Drop", d: "gLiTCh hält eine Rede, lässt das Mikrofon fallen und jubelt. Applaus!", ic: "🎤", text: "Mic drop!", anim: "jubeln", farben: ["#F28C28", "#FF3B30"] };
  const HSP_SKIN = { id: "hs_hsp", mod: "hsp_skript", n: "Studio-Orange", base: "#F28C28" };
  const HSP_SKIN_E = { id: "hs_hsp_nacht", mod: "hsp_erzaehler", n: "Mitternacht", base: "#4A3A6E", fx: "nebula" };
  if (window.GLGlitch && GLGlitch.addSkins) GLGlitch.addSkins([{ id: HSP_SKIN.id, n: HSP_SKIN.n, base: HSP_SKIN.base }, { id: HSP_SKIN_E.id, n: HSP_SKIN_E.n, base: HSP_SKIN_E.base, fx: HSP_SKIN_E.fx }]);
  /* ---------- NMG · Schweiz-Meisterschaft: Stadion-Hintergrund, Pokal und Fan-Sachen, Skins und Emote ----------
     Frei durch die Diplome «meisterschaft_1» bis «_4»; «alle Diplome» = Turnier mit allen Sternen gewonnen. */
  const MS_DIP = ["Zeitreise-Champion", "Landkarten-Champion", "Politik-Champion", "Schweiz-Meister"];
  const msAll = () => [1, 2, 3, 4].every(k => myBadges().has(`meisterschaft_${k}`));
  const msTxt = k => k ? `Diplom «${MS_DIP[k - 1]}» (Schweiz-Meisterschaft)` : "«Schweiz-Meisterschaft» mit allen Sternen gewinnen (alle 4 Diplome)";
  const MS_ROOM = [
    { id: "hr_ms_wimpel", dip: 1, slot: "decke", n: "Wimpelkette", box: [24, 0, 112, 24],
      svg: `<path d="M26 4 Q80 16 134 4" stroke="#5E4A2A" stroke-width=".8" fill="none"/>`
        + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => { const x = 30 + k * 12, y = 5 + Math.sin(k / 8 * Math.PI) * 6.5, c = ["#D52B1E", "#FBF7EF", "#2E6BE6", "#FFC21A", "#1F9D68", "#D52B1E", "#FBF7EF", "#E3A300", "#D52B1E"][k];
          return `<g class="rm-sway" style="transform-origin:${x + 4}px ${y}px;animation-delay:-${k * .3}s"><path d="M${x} ${y}h9l-4.5 11z" fill="${c}" stroke="#2A1C10" stroke-width=".4"/></g>`; }).join("") },
    { id: "hr_ms_medaillen", dip: 2, slot: "wand", n: "Medaillen-Brett", box: [4, 18, 32, 40],
      svg: `<rect x="5" y="22" width="30" height="5" rx="1" fill="#8B5A2B"/>`
        + [[10, "#C9CDE6", "#7A8AB0"], [20, "#FFC21A", "#C98A00"], [30, "#E8A86B", "#A8743A"]].map(([x, c, d], k) => `<g class="rm-sway" style="transform-origin:${x}px 26px;animation-delay:-${k * .7}s"><path d="M${x - 3} 26l3 14 3-14z" fill="${k === 1 ? "#D52B1E" : "#2E6BE6"}"/><circle cx="${x}" cy="${44 + (k === 1 ? 2 : 0)}" r="${k === 1 ? 6 : 5}" fill="${c}" stroke="${d}" stroke-width="1"/><path d="M${x - 1.6} ${44 + (k === 1 ? 2 : 0)}h3.2M${x} ${42.4 + (k === 1 ? 2 : 0)}v3.2" stroke="${d}" stroke-width="1"/></g>`).join("")
        + `<g class="rm-twinkle"><path d="M17 40l1 1M24 48l1 1" stroke="#fff" stroke-width=".8"/></g>` },
    { id: "hr_ms_rasen", dip: 3, slot: "teppich", n: "Rasen-Teppich", box: [44, 82, 72, 14],
      svg: `<rect x="46" y="84" width="68" height="10" rx="1.5" fill="#2E8B3E"/>` + [0, 1, 2, 3, 4, 5].map(k => `<rect x="${46 + k * 11.3}" y="84" width="5.6" height="10" fill="#3CA34E"/>`).join("")
        + `<rect x="46.6" y="84.6" width="66.8" height="8.8" rx="1" fill="none" stroke="#F4F7EE" stroke-width=".7"/><path d="M80 84.6v8.8" stroke="#F4F7EE" stroke-width=".7"/><circle cx="80" cy="89" r="2.6" fill="none" stroke="#F4F7EE" stroke-width=".7"/>` },
    { id: "hr_ms_pokal", dip: 4, slot: "deko", n: "Meister-Pokal", box: [94, 46, 28, 46],
      svg: `<rect x="99" y="84" width="18" height="7" rx="1" fill="#5A3A1E"/><rect x="101" y="82" width="14" height="3" fill="#8B5A2B"/><rect x="105" y="72" width="6" height="10" fill="#C98A00"/>`
        + `<g class="rm-bob"><path d="M99 52h18v8a9 9 0 0 1-18 0z" fill="#FFC21A" stroke="#C98A00" stroke-width="1"/><path d="M99 54h-4a4 4 0 0 0 4 6M117 54h4a4 4 0 0 1-4 6" stroke="#FFC21A" stroke-width="1.6" fill="none"/><rect x="101" y="54" width="2" height="7" fill="#FFF3B0"/>`
        + `<rect x="104" y="56" width="8" height="8" fill="#D52B1E"/><rect x="107" y="57.4" width="2" height="5.2" fill="#fff"/><rect x="105.4" y="59" width="5.2" height="2" fill="#fff"/></g>`
        + `<g class="rm-twinkle"><path d="M96 48l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM121 62l.8 1.6 1.6.8-1.6.8-.8 1.6-.8-1.6-1.6-.8 1.6-.8z" fill="#FFF3B0"/></g>` },
    { id: "hr_ms_podest", slot: "links", n: "Siegerpodest", box: [2, 50, 46, 42],
      svg: `<rect x="4" y="74" width="14" height="18" fill="#C9CDE6" stroke="#2A2A33" stroke-width=".8"/><rect x="18" y="66" width="14" height="26" fill="#FFC21A" stroke="#2A2A33" stroke-width=".8"/><rect x="32" y="78" width="14" height="14" fill="#E8A86B" stroke="#2A2A33" stroke-width=".8"/>`
        + `<rect x="10" y="80" width="2" height="6" fill="#2A2A33"/><path d="M23 71h3v12M36 82h4l-4 5h4" stroke="#2A2A33" stroke-width="1.4" fill="none"/><path d="M8 82h4v3h-4v3h4" stroke="#2A2A33" stroke-width="0" fill="none"/>`
        + `<g class="rm-bob"><path d="M21 58h8v4a4 4 0 0 1-8 0z" fill="#FFC21A" stroke="#C98A00" stroke-width=".8"/><rect x="24" y="66" width="2" height="0" fill="#C98A00"/></g>`
        + `<g class="rm-twinkle">${[[8, 60, "#FF2BD6"], [40, 62, "#00E5FF"], [14, 54, "#FFC21A"], [36, 54, "#D52B1E"]].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="2" height="2" fill="${c}"/>`).join("")}</g>` },
    { id: "hr_ms_tafel", slot: "rechts", n: "Turnier-Anzeigetafel", box: [116, 30, 42, 62],
      svg: `<rect x="134" y="62" width="3" height="30" fill="#5E6676"/><rect x="146" y="62" width="3" height="30" fill="#5E6676"/>`
        + `<rect x="120" y="32" width="36" height="32" rx="2" fill="#14062E" stroke="#3A3A44" stroke-width="1.4"/><rect x="124" y="36" width="10" height="10" fill="#D52B1E"/><rect x="128" y="38" width="2" height="6" fill="#fff"/><rect x="126" y="40" width="6" height="2" fill="#fff"/>`
        + `<g class="rm-blink"><rect x="139" y="37" width="2" height="8" fill="#FFC21A"/><rect x="144" y="40" width="2" height="2" fill="#FFC21A"/><rect x="144" y="43" width="2" height="2" fill="#FFC21A"/><rect x="149" y="37" width="5" height="2" fill="#FFC21A"/><rect x="152" y="37" width="2" height="8" fill="#FFC21A"/><rect x="149" y="43" width="5" height="2" fill="#FFC21A"/></g>`
        + `<g class="rm-twinkle">${[0, 1, 2, 3, 4, 5, 6].map(k => `<circle cx="${125 + k * 4.4}" cy="${55}" r="1.2" fill="${k % 2 ? "#00E5FF" : "#FF2BD6"}"/>`).join("")}</g>` }
  ];
  const MS_EMOTE = { id: "he_ms", dip: 4, n: "Pokal-Jubel", d: "gLiTCh stemmt den Meister-Pokal in die Höhe, und Konfetti in Rot und Weiss regnet herab.", ic: "🏆", text: "Schweiz-Meister!", anim: "jubeln", farben: ["#FFC21A", "#D52B1E", "#FBF7EF"] };
  const MS_SKINS = [{ id: "hs_ms_rot", dip: 1, n: "Schweizer Rot", base: "#D52B1E", fx: "shine" }, { id: "hs_ms_gold", n: "Meister-Gold", base: "#E3A300", fx: "sparkle" }];
  if (window.GLGlitch && GLGlitch.addSkins) GLGlitch.addSkins(MS_SKINS.map(k => ({ id: k.id, n: k.n, base: k.base, fx: k.fx })));
  /* Galerie im Rahmen: openApp() der Galerie abfangen und den Start der App merken */
  function hookGallery(fr) {
    try {
      const w = fr.contentWindow; if (!w || w.__glHook || typeof w.openApp !== "function") return;
      const orig = w.openApp; w.__glHook = true;
      w.openApp = function (n) { try { appStarted(+n); } catch (e) { /* weiter */ } return orig.apply(this, arguments); };
      const h = (w.location.hash || "").match(/gruppe-(\d)/); if (h) appStarted(+h[1]);
    } catch (e) { /* fremde Seite */ }
  }
  function appStarted(n) {
    const A = APP_REW.find(a => a.n === n); if (!A || !S.me || isLP() || appSeen(n)) return;
    saveExtras({ apps: Object.assign({}, (S.me.extras || {}).apps || {}, { [n]: Date.now() }) });
    toast(`🎁 Neu für dich, weil du «${A.app}» ausprobierst: Skin «${A.skin.n}», Emote «${A.emote.n}» und «${A.room.n}» fürs Zimmer!`, "star", 8000);
  }
  const needOk = (m, n) => n.all ? m.activities.every(x => rawSt(m, x) >= n.all) : n.sum ? gameSum(m) >= n.sum : gameLv(m, n.lv) >= n.min;
  const needTxt = (m, n) => n.all ? `${m.title}: alle Tanks ganz voll` : n.sum ? `${m.title}: insgesamt ${n.sum} Sterne`
    : `${m.title}: ${m.activities.length > 1 ? `Level ${n.lv} mit ` : ""}${n.min} Sterne`;
  const gameExtras = lp => {
    const out = { dips: [], mods: [], emotes: [], skins: [] }, earned = [];
    GAME_REW.forEach(g => {
      const m = gameMod(g.mod); if (!m) return;
      const art = (H.modArt || {})[m.id] || {}, c = art.c || "#8B5CFF", key = m.id.slice(3);
      out.mods.push({ id: m.id, n: m.title, c, emoji: g.emoji });
      g.dips.forEach(d => { const id = `hd:${key}:${d.id}`; if (lp || dipOk(m, d)) earned.push(id); out.dips.push({ id, n: d.n, d: dipTxt(m, d), emoji: d.emoji, wand: d.wand, mod: m.title, modId: m.id, c }); });
      if (g.emote) { const id = "he_" + key, badge = "hb:" + id, half = Math.ceil((m.activities[0].maxStars || 10) / 2);
        if (lp || gameLv(m, 1) >= half) earned.push(badge);
        out.emotes.push(Object.assign({ id, badge, mod: m.title, d: `Aus dem «${m.title}».`, reqTxt: `«${m.title}»: ${m.activities.length > 1 ? "in Level 1 " : ""}${half} Sterne holen` }, g.emote)); }
      if (g.skin) { const id = "hs_" + key, badge = "hb:" + id, sh = window.GLGlitch ? GLGlitch.shades(g.skin.base) : {};
        if (lp || gameSum(m) >= Math.ceil(gameMax(m) * .9)) earned.push(badge);
        out.skins.push({ id, badge, mod: m.title, n: g.skin.n, base: g.skin.base, light: sh.light, dark: sh.dark, hi: sh.hi, reqTxt: `${m.title}: 90 % der Sterne` }); }
    });
    /* Web-App-Galerie */
    out.mods.push({ id: "mi-app-galerie", n: "Web-App-Galerie", c: "#E0498C", emoji: "🚀" });
    APP_REW.forEach(a => { const ok = lp || appSeen(a.n), req = `In der Web-App-Galerie «${a.app}» starten`, mod = "Web-App-Galerie";
      const sh = window.GLGlitch ? GLGlitch.shades(a.skin.base) : {};
      [["as_", "skin"], ["ae_", "emote"]].forEach(([p]) => { if (ok) earned.push("hb:" + p + a.n); });
      out.skins.push({ id: "as_" + a.n, badge: "hb:as_" + a.n, mod, n: a.skin.n, base: a.skin.base, light: sh.light, dark: sh.dark, hi: sh.hi, reqTxt: req });
      out.emotes.push(Object.assign({ id: "ae_" + a.n, badge: "hb:ae_" + a.n, mod, reqTxt: req }, a.emote));
      out.__appRoom = (out.__appRoom || []).concat({ id: a.room.id, slot: a.room.slot, n: a.room.n, box: a.room.box, svg: a.room.svg, badge: "hb:" + a.room.id, mod, reqTxt: req });
      if (ok) earned.push("hb:" + a.room.id); });
    out.room = BUILTIN_ROOM.map(x => Object.assign({ mod: "" }, x)).concat(out.__appRoom || []); delete out.__appRoom;
    if (lp) BUILTIN_ROOM.forEach(x => earned.push(x.badge));
    GAME_ROOM.forEach(x => { const m = gameMod(x.mod); if (!m) return; const badge = "hb:" + x.id;
      if (lp || needOk(m, x.need)) earned.push(badge);
      out.room.push({ id: x.id, slot: x.slot, n: x.n, box: x.box, svg: x.svg, badge, mod: m.title, reqTxt: needTxt(m, x.need) }); });
    /* Spektakel fürs Ohr */
    HSP_ROOM.forEach(x => { const badge = x.dip ? `${x.mod}_${x.dip}` : "hb:" + x.id;
      if (lp || (x.dip ? myBadges().has(badge) : hspAll(x.mod))) earned.push(badge);
      out.room.push({ id: x.id, slot: x.slot, n: x.n, box: x.box, svg: x.svg, badge, mod: "Spektakel fürs Ohr", reqTxt: hspTxt(x.mod, x.dip) }); });
    { const e = HSP_EMOTE, req = hspTxt(e.mod, e.dip); if (lp || myBadges().has(`${e.mod}_${e.dip}`)) earned.push("hb:" + e.id);
      out.emotes.push({ id: e.id, badge: "hb:" + e.id, mod: "Spektakel fürs Ohr", reqTxt: req, n: e.n, d: e.d, ic: e.ic, text: e.text, anim: e.anim, farben: e.farben }); }
    [HSP_SKIN, HSP_SKIN_E].forEach(k => { const sh = window.GLGlitch ? GLGlitch.shades(k.base) : {}; if (lp || hspAll(k.mod)) earned.push("hb:" + k.id);
      out.skins.push({ id: k.id, badge: "hb:" + k.id, mod: "Spektakel fürs Ohr", n: k.n, base: k.base, fx: k.fx, light: sh.light, dark: sh.dark, hi: sh.hi, reqTxt: hspTxt(k.mod) }); });
    /* Schweiz-Meisterschaft */
    MS_ROOM.forEach(x => { const badge = x.dip ? `meisterschaft_${x.dip}` : "hb:" + x.id;
      if (lp || (x.dip ? myBadges().has(badge) : msAll())) earned.push(badge);
      out.room.push({ id: x.id, slot: x.slot, n: x.n, box: x.box, svg: x.svg, badge, mod: "Schweiz-Meisterschaft", reqTxt: msTxt(x.dip) }); });
    { const e = MS_EMOTE; if (lp || myBadges().has(`meisterschaft_${e.dip}`)) earned.push("hb:" + e.id);
      out.emotes.push({ id: e.id, badge: "hb:" + e.id, mod: "Schweiz-Meisterschaft", reqTxt: msTxt(e.dip), n: e.n, d: e.d, ic: e.ic, text: e.text, anim: e.anim, farben: e.farben }); }
    MS_SKINS.forEach(k => { const sh = window.GLGlitch ? GLGlitch.shades(k.base) : {}; if (lp || (k.dip ? myBadges().has(`meisterschaft_${k.dip}`) : msAll())) earned.push("hb:" + k.id);
      out.skins.push({ id: k.id, badge: "hb:" + k.id, mod: "Schweiz-Meisterschaft", n: k.n, base: k.base, fx: k.fx, light: sh.light, dark: sh.dark, hi: sh.hi, reqTxt: msTxt(k.dip) }); });
    return { custom: out, earned };
  };
  if (window.GLGlitch && GLGlitch.addSkins) GLGlitch.addSkins(GAME_REW.map(g => ({ id: "hs_" + g.mod.slice(3), n: g.skin.n, base: g.skin.base })));
  /* ---------- Prestige (ab Level 100): pro Rang Hintergrund, Diplom, Beschwörungs-Emote, animierter Skin ---------- */
  const prestigeExtras = lp => {
    const P = window.GL_PRESTIGE, out = { bgs: [], dips: [], mods: [], emotes: [], skins: [] }, earned = [];
    if (!P) return { custom: out, earned };
    const have = lp ? 99 : (S.me ? prestigeNow() : 0);
    out.mods.push({ id: "prestige", n: "Prestige", c: "#FFC21A", emoji: "🏆" });
    P.RANKS.forEach((R, i) => {
      const k = i + 1, badge = "hp:" + k, req = `${P.label(k)} erreichen (ab ${GD.LEVELS[99].s + k * P.STEP} ★)`;
      if (have >= k) earned.push(badge, "hd:prestige:" + k);
      out.bgs.push({ id: "bg_p" + k, badge, n: R.bg.n, ic: R.ic, wand: R.bg.wand, boden: R.bg.boden, svg: R.bg.svg, reqTxt: req });
      out.dips.push({ id: "hd:prestige:" + k, n: R.dip.n, d: req.replace(" erreichen", " erreicht"), emoji: R.dip.emoji, wand: R.dip.wand, mod: "Prestige", modId: "prestige", c: R.c });
      out.emotes.push(Object.assign({ id: "pe_" + k, badge, mod: "Prestige", reqTxt: req }, R.emote));
      const sh = window.GLGlitch ? GLGlitch.shades(R.skin.base) : {};
      out.skins.push({ id: "ps_" + k, badge, mod: "Prestige", n: R.skin.n, base: R.skin.base, fx: R.skin.fx, light: sh.light, dark: sh.dark, hi: sh.hi, reqTxt: req });
    });
    return { custom: out, earned };
  };
  if (window.GL_PRESTIGE && window.GLGlitch && GLGlitch.addSkins) GLGlitch.addSkins(GL_PRESTIGE.RANKS.map((R, i) => ({ id: "ps_" + (i + 1), n: R.skin.n, base: R.skin.base, fx: R.skin.fx })));
  const builtinExtras = () => { const lp = isLP(), ge = gameExtras(lp), pe = prestigeExtras(lp);
    ["dips", "mods", "emotes", "skins"].forEach(k => { ge.custom[k] = (ge.custom[k] || []).concat(pe.custom[k]); }); ge.earned = ge.earned.concat(pe.earned);
    return { bgs: BUILTIN_BGS.map(({ done, ...b }) => Object.assign({ badge: "hb:" + b.id }, b)).concat(pe.custom.bgs).concat((window.GL_LEVEL_BGS || []).map(b => Object.assign({ reqTxt: `ab Level ${b.lv + 1}` }, b))), earned: BUILTIN_BGS.filter(b => lp || b.done()).map(b => "hb:" + b.id).concat(ge.earned), custom: ge.custom }; };

  /* ---------- gLiTCh streicheln: mit Finger oder Maus hin und her über gLiTCh fahren ---------- */
  const PET_LINES = ["Hihi! Das kitzelt!", "Mehr! Mein Code schnurrt!", "Oh, so lieb!", "Bzzzt … das tut gut!", "Pixel-Kuschelzeit!"];
  return { progOf, lpStat, lpStatOf, labBadges, fullAct, actStars, modStars, visMod, subjMods, subjStars, subjMax, allStars, GD, levelOf, prestigeNow, lpDoneMods, myBadges, upBadges, myMax, isLP, mainCode, classCodes, modOpen, modSolved, builtinExtras, sortThemes, sortMods, nameFix };
};
window.GL2FixLabRows = (function () {
  const H = window.GLHub;
  const labModId = lab => (H.modules.find(m => m.kind === "lab" && m.lab === lab && !m.alias) || {}).id || "lab-" + lab;
  function fixLabRows(rows) {
    /* Erste Version der Hörspiel-Module (Editor, Aufgaben «etappe-…»): diese Sterne bleiben, gesammelt als Aufgabe «alt» */
    const legacy = new Set(H.modules.filter(m => m.activities.some(x => x.legacy)).map(m => m.id));
    if (rows.some(p => legacy.has(p.module_id) && /^etappe-/.test(p.activity_id))) {
      const keep = rows.filter(p => !(legacy.has(p.module_id) && /^etappe-/.test(p.activity_id))), sum = {};
      rows.filter(p => legacy.has(p.module_id) && /^etappe-/.test(p.activity_id)).forEach(p => { const k = (p.student_id || "") + "|" + p.module_id;
        sum[k] = sum[k] || { student_id: p.student_id, module_id: p.module_id, activity_id: "alt", stars: 0, data: {}, team: [] }; sum[k].stars += p.stars || 0; });
      rows = keep.concat(Object.values(sum));
    }
    const map = {}; H.modules.filter(m => m.kind === "lab" && !m.alias && m.id !== "lab-" + m.lab).forEach(m => { map["lab-" + m.lab] = m.id; });
    if (!rows.some(p => map[p.module_id])) return rows;
    const out = rows.filter(p => !map[p.module_id]);
    rows.filter(p => map[p.module_id]).forEach(p => {
      const mid = map[p.module_id], k = out.findIndex(x => x.student_id === p.student_id && x.module_id === mid && x.activity_id === p.activity_id);
      if (k < 0) { out.push(Object.assign({}, p, { module_id: mid })); return; }
      const q = out[k] = Object.assign({}, out[k]);
      const a = q.data || {}, b = p.data || {};
      q.stars = Math.max(q.stars || 0, p.stars || 0);
      q.data = Object.assign({}, b, a, { badges: [...new Set([...(a.badges || []), ...(b.badges || [])])], fed: Math.max(a.fed || 0, b.fed || 0), deaths: Math.max(a.deaths || 0, b.deaths || 0) });
    });
    return out;
  }
  return fixLabRows;
})();
