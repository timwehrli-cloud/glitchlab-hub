/* =====================================================================
   Glitchlab · App
   Ansichten: Klassencode → Name → Bild-PIN → Glitchlab (Fächer) → Fach → Modul
              + Teampartner auf demselben Gerät + Lehrpersonen-Bereich
   ===================================================================== */
(async function () {
  const H = window.GLHub;
  const G = window.GLGlitch;
  const CFG = window.GL_CONFIG || {};
  const LP_NAME = "Die Lehrperson";
  const app = document.getElementById("app");
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const gl = (mood, color, cls = "") => `<span class="glitch ${cls}">${G.svg(mood, color)}</span>`;
  const PICS = [["🍕", "Pizza"], ["🚀", "Rakete"], ["🐱", "Katze"], ["⚽", "Fussball"], ["🌈", "Regenbogen"], ["🎸", "Gitarre"], ["🍦", "Glace"], ["🐢", "Schildkröte"], ["⭐", "Stern"]];
  const pinPics = pin => String(pin).split("-").map(i => (PICS[+i] || ["?"])[0]).join("");
  const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();

  /* ---------- Speicher auf dem Gerät ---------- */
  const store = {
    get(k, d, ss) { try { const v = (ss ? sessionStorage : localStorage).getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v, ss) { try { (ss ? sessionStorage : localStorage).setItem(k, JSON.stringify(v)); } catch (e) { /* ok */ } },
    del(k, ss) { try { (ss ? sessionStorage : localStorage).removeItem(k); } catch (e) { /* ok */ } }
  };

  /* ---------- Zustand ---------- */
  const S = {
    be: null,
    code: store.get("glhub.code", ""),
    cls: null,             // {id,name,code,students}
    token: store.get("glhub.token", ""),
    me: null,              // {student, class_name, progress}
    team: store.get("glhub.team", [], true), // [{token, student}]
    view: { name: "boot" },
    cleanup: null
  };
  const saveTeam = () => store.set("glhub.team", S.team, true);

  /* ---------- Toasts ---------- */
  const toastBox = document.createElement("div"); toastBox.className = "toasts"; toastBox.setAttribute("aria-live", "polite");
  document.body.appendChild(toastBox);
  function toast(text, kind = "", ms = 3200) {
    const t = document.createElement("div"); t.className = "toast " + kind; t.textContent = text;
    toastBox.appendChild(t); setTimeout(() => t.remove(), ms);
  }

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
  function pettable(el, say) {
    if (!el || el.dataset.pet) return; el.dataset.pet = "1";
    let last = null, dir = 0, flips = 0, dist = 0, t = null, petted = false;
    const heart = () => { const r = el.getBoundingClientRect(), h = document.createElement("span"); h.className = "pet-heart"; h.textContent = Math.random() < .5 ? "♥" : "💜";
      h.style.left = (r.left + r.width * (.2 + Math.random() * .6)) + "px"; h.style.top = (r.top + r.height * .2) + "px"; document.body.appendChild(h); setTimeout(() => h.remove(), 1300); };
    const reset = () => { last = null; dir = 0; flips = 0; dist = 0; petted = false; el.classList.remove("petted"); const g = el.querySelector(".glitch"); if (g && el.dataset.petOld) { g.innerHTML = el.dataset.petOld; delete el.dataset.petOld; } };
    el.addEventListener("pointermove", e => {
      if (last) { const dx = e.clientX - last[0]; dist += Math.hypot(dx, e.clientY - last[1]); const d = Math.sign(dx); if (d && dir && d !== dir && Math.abs(dx) > 1) flips++; if (d) dir = d; }
      last = [e.clientX, e.clientY];
      if (dist > 160 && flips >= 2) {
        if (!petted) { petted = true; el.classList.add("petted"); const g = el.querySelector(".glitch"); if (g) { el.dataset.petOld = g.innerHTML; g.innerHTML = G.svg("love", "#8B5CFF", { outfit: outfitOf(), lp: isLP() }); } say(PET_LINES[Math.floor(Math.random() * PET_LINES.length)]); }
        if (Math.random() < .25) heart();
      }
      clearTimeout(t); t = setTimeout(reset, 800);
    });
    el.addEventListener("pointerleave", () => { clearTimeout(t); t = setTimeout(reset, 500); });
  }
  /* ---------- Logo: gLiTCh mit animiertem Glitch-Schriftzug ---------- */
  const brandLogo = (mood, sub) => `<span class="brand-g" aria-hidden="true"><span class="glitch">${G.svg(mood, "#8B5CFF", { outfit: S.me ? outfitOf() : {}, lp: isLP() })}</span><i class="brand-spark s1"></i><i class="brand-spark s2"></i></span>
    <span class="brand-t"><b class="logo-word" data-t="Glitchlab"><span class="lw-a">Glitch</span><span class="lw-b">lab</span></b></span>`;
  const clsChip = name => name ? `<span class="cls-chip" title="Klasse"><i aria-hidden="true">🏫</i>${esc(name)}</span>` : "";
  /* ---------- Navigation ---------- */
  function go(view) {
    if (S.cleanup) { try { S.cleanup(); } catch (e) { /* egal */ } S.cleanup = null; }
    document.body.classList.remove("in-lab");
    S.view = view; render(); window.scrollTo(0, 0);
  }
  function render() {
    try { liveEnsure(); } catch (e) { /* egal */ }
    try { applySiteBg(); } catch (e) { /* egal */ }
    try { presenceBeat(); } catch (e) { /* egal */ }
    try { const r = renderView(); if (r && r.catch) r.catch(err => { console.error(err); toast("Fehler: " + (err && err.message || err), "err", 9000); }); return r; }
    catch (err) {
      console.error(err);
      toast("Ups, gLiTCh hat sich verhaspelt: " + (err && err.message ? err.message : err) + ". Zeig es der Lehrperson.", "err", 9000);
    }
  }
  /* Fehler, die sonst still verschwinden, sichtbar machen (z. B. auf dem iPad) */
  window.addEventListener("error", e => { if (e && e.message && !/ResizeObserver|Script error/.test(e.message)) toast("Fehler: " + e.message, "err", 9000); });
  window.addEventListener("unhandledrejection", e => { const m = e && e.reason && (e.reason.message || String(e.reason)); if (m) toast("Fehler: " + m, "err", 9000); });
  function renderView() {
    const v = S.view.name;
    if (v === "code") return viewCode();
    if (v === "names") return viewNames();
    if (v === "home") return viewHome();
    if (v === "subject") return viewSubject(S.view.id);
    if (v === "theme") return viewTheme(S.view.id);
    if (v === "module") return viewModule(S.view.id);
    if (v === "room") return viewLab(null);
    if (v === "lp") return viewTeacher();
  }

  /* ---------- Kopfleiste ---------- */
  function topbar() {
    const st = S.me?.student;
    const team = S.team.map((t, i) => `<span class="chip">${kidG("happy", t.student, "still")}${esc(t.student.first_name)}<button type="button" data-unteam="${i}" aria-label="${esc(t.student.first_name)} aus dem Team nehmen">×</button></span>`).join("");
    return `<header class="top"><div class="wrap">
      <button type="button" class="brand" data-home aria-label="Zur Startseite">${brandLogo("happy", S.me?.class_name || "")}</button>
      <div class="top-r">
        ${st ? `${clsChip(S.me.class_name || "")}
        <div class="team"><span class="chip">${kidG("normal", st, "still")}${esc(st.first_name)}</span>${team}
        ${S.team.length < 3 ? `<button type="button" class="btn small" data-addteam>+ Teampartner</button>` : ""}</div>
        <button type="button" class="btn small" data-logout>Abmelden</button>` : ""}
      </div></div></header>`;
  }
  function bindTop() {
    $$("[data-home]").forEach(b => b.onclick = () => go({ name: S.me ? "home" : "names" }));
    $$("[data-logout]").forEach(b => b.onclick = logout);
    $$("[data-addteam]").forEach(b => b.onclick = addTeam);
    $$("[data-unteam]").forEach(b => b.onclick = () => {
      const t = S.team.splice(+b.dataset.unteam, 1)[0]; saveTeam(); S.be.logout(t.token);
      toast(`${t.student.first_name} ist nicht mehr im Team.`); render();
    });
  }
  const footer = () => `<footer class="foot wrap no-print">
    ${S.be.mode === "demo" ? `<span class="mode-pill">Demo · nur dieses Gerät</span> ` : ""}
    <button type="button" class="link" data-lp>Für Lehrpersonen</button></footer>`;
  const bindFoot = () => $$("[data-lp]").forEach(b => b.onclick = () => go({ name: "lp" }));

  /* =================================================================
     1) Klassencode
     ================================================================= */
  function viewCode() {
    app.innerHTML = `<main class="wrap gate"><form class="card" id="codeForm" autocomplete="off">
      <div class="gate-head">${gl("wink", "#8B5CFF")}<div><p class="eyebrow">Glitchlab</p><h1>Hoi! Ich bin gLiTCh.</h1><p>Gib den Klassencode ein. Du findest ihn auf deiner Login-Karte.</p></div></div>
      <label class="f" for="codeIn">Klassencode<input class="input code" id="codeIn" placeholder="z. B. PIXEL-4821" value="${esc(S.code)}" autocapitalize="characters" spellcheck="false"></label>
      <p class="err" id="codeErr" role="alert"></p>
      <button class="btn primary" type="submit">Weiter</button>
      ${S.be.mode === "demo" ? `<p class="demo-note">Zum Ausprobieren: Code <b>DEMO-6I</b>. Die Bild-Passwörter siehst du im Bereich «Für Lehrpersonen».</p>` : ""}
    </form></main>${footer()}`;
    bindFoot();
    $("#codeForm").onsubmit = async e => {
      e.preventDefault();
      const code = $("#codeIn").value.trim().toUpperCase(); if (!code) return;
      const btn = e.submitter || $("#codeForm button"); btn.disabled = true;
      try {
        S.cls = await S.be.classByCode(code); S.cls.students.forEach(nameFix); S.code = S.cls.code; store.set("glhub.code", S.code);
        go({ name: "names" });
      } catch (err) { $("#codeErr").textContent = err.message; btn.disabled = false; }
    };
  }

  /* =================================================================
     2) Namen antippen
     ================================================================= */
  async function viewNames() {
    if (!S.cls) {
      try { S.cls = await S.be.classByCode(S.code); S.cls.students.forEach(nameFix); } catch (e) { store.del("glhub.code"); S.code = ""; return go({ name: "code" }); }
    }
    app.innerHTML = `<main class="wrap gate"><section class="card wide">
      <div class="gate-head">${gl("happy", "#8B5CFF")}<div><p class="eyebrow">${esc(S.cls.name)}</p><h1>Wer bist du?</h1><p>Tipp auf deinen Namen.</p></div></div>
      ${S.cls.students.length ? `<div class="names">${S.cls.students.map(s => `<button type="button" class="name${s.is_teacher ? " lp" : ""}" data-kid="${s.id}" style="--kc:${s.color}">${kidG(s.is_teacher ? "cool" : "normal", s)}${esc(s.first_name)}${s.is_teacher ? `<small class="lp-tag">Lehrperson · alles frei</small>` : ""}</button>`).join("")}</div>`
        : `<p class="hint">In dieser Klasse gibt es noch keine Kinder. ${esc(LP_NAME)} muss sie zuerst eintragen.</p>`}
      <div class="row"><button type="button" class="link" data-other>Anderer Klassencode</button></div>
    </section></main>${footer()}`;
    bindFoot();
    $("[data-other]").onclick = () => { store.del("glhub.code"); S.code = ""; S.cls = null; go({ name: "code" }); };
    $$("[data-kid]").forEach(b => b.onclick = async () => {
      const kid = S.cls.students.find(s => s.id === b.dataset.kid);
      const res = await pinPad(kid, `Hoi ${kid.first_name}!`, "Tipp deine drei Bilder in der richtigen Reihenfolge.");
      if (!res) return;
      S.token = res.token; store.set("glhub.token", S.token); store.set("glhub.loginAt", Date.now());
      await loadMe(); go({ name: "home" });
      toast(`Willkommen, ${kid.first_name}!`);
    });
  }

  /* ---------- Bild-PIN ---------- */
  function pinPad(kid, title, sub) {
    return new Promise(resolve => {
      let pin = [];
      const ov = document.createElement("div"); ov.className = "overlay";
      ov.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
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
        try {
          const res = await S.be.login(S.code, kid.id, pin.join("-"));
          close(res);
        } catch (err) {
          $("#pinErr", ov).textContent = err.message;
          sheet.classList.remove("shake"); void sheet.offsetWidth; sheet.classList.add("shake");
          pin = []; paint(); $$("button", ov).forEach(x => x.disabled = false);
        }
      });
      setTimeout(() => $(".pic", ov).focus(), 30);
    });
  }

  /* ---------- Teampartner ---------- */
  async function addTeam() {
    try { S.cls = await S.be.classByCode(S.code); S.cls.students.forEach(nameFix); } catch (e) { if (!S.cls) return toast(e.message, "err"); }
    const busy = new Set([S.me.student.id, ...S.team.map(t => t.student.id)]);
    const kids = S.cls.students.filter(s => !busy.has(s.id));
    const ov = document.createElement("div"); ov.className = "overlay";
    ov.innerHTML = `<div class="sheet wide" role="dialog" aria-modal="true" aria-label="Teampartner dazuholen">
      <div class="sheet-h">${gl("love", "#8B5CFF")}<div><h2>Wer arbeitet mit?</h2><p>Alle im Team bekommen die Sterne, auch wenn ihr nur dieses Gerät benutzt.</p></div></div>
      ${kids.length ? `<div class="names">${kids.map(s => `<button type="button" class="name${s.is_teacher ? " lp" : ""}" data-kid="${s.id}" style="--kc:${s.color}">${kidG(s.is_teacher ? "cool" : "normal", s)}${esc(s.first_name)}</button>`).join("")}</div>` : `<p class="hint">Alle Kinder der Klasse sind schon im Team.</p>`}
      <button type="button" class="btn" data-cancel>Schliessen</button></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    $("[data-cancel]", ov).onclick = close;
    ov.addEventListener("click", e => { if (e.target === ov) close(); });
    $$("[data-kid]", ov).forEach(b => b.onclick = async () => {
      const kid = kids.find(s => s.id === b.dataset.kid);
      ov.hidden = true;
      const res = await pinPad(kid, `${kid.first_name}, bist du es?`, "Gib zur Bestätigung deine drei Bilder ein.");
      close();
      if (!res) return;
      S.team.push({ token: res.token, student: nameFix(res.student) }); saveTeam();
      toast(`${kid.first_name} ist jetzt im Team. Ihr sammelt zusammen Sterne!`, "star");
      render();
    });
  }

  /* ---------- Sitzung ---------- */
  async function loadMe() {
    S.me = await S.be.me(S.token); nameFix(S.me.student);
    try { H.registerCustom(await S.be.kidModules(S.token)); } catch (e) { /* ohne eigene Module weiter */ }
    try { H.registerUploads(await S.be.kidUploads(S.token)); } catch (e) { /* ohne hochgeladene Module weiter */ }
    if (!S.cls) { try { S.cls = await S.be.classByCode(S.code); S.cls.students.forEach(nameFix); } catch (e) { /* später */ } }
    // Teampartner prüfen
    const ok = [];
    for (const t of S.team) { try { await S.be.me(t.token); if (t.student.class_id === S.me.student.class_id && t.student.id !== S.me.student.id) ok.push(t); } catch (e) { /* abgelaufen */ } }
    S.team = ok; saveTeam();
  }
  async function logout() {
    if (extT && S.me) { clearTimeout(extT); extT = null; try { await S.be.saveExtras(S.token, S.me.extras); } catch (e) { /* egal */ } }
    S.cls = null;   // Namensliste neu laden: zeigt die aktuellen gLiTChs (Outfit, Skin)
    for (const t of S.team) S.be.logout(t.token);
    S.be.logout(S.token);
    const n = S.me?.student?.first_name;
    S.team = []; saveTeam(); S.token = ""; S.me = null; store.del("glhub.token");
    go({ name: "names" }); if (n) toast(`Tschüss, ${n}!`);
  }

  /* =================================================================
     3) Hub-Startseite
     ================================================================= */
  function viewHome() {
    if (!S.me) return go({ name: "names" });
    const st = S.me.student;
    const names = [st, ...S.team.map(t => t.student)].map(k => esc(k.first_name));
    const hello = names.length > 1 ? `Hoi ${names.slice(0, -1).join(", ")} und ${names.slice(-1)}!` : `Hoi ${names[0]}!`;
    app.innerHTML = topbar() + `<main class="wrap">
      <section class="home-room" aria-label="gLiTChs Zimmer">
        <div class="stage" id="roomPh">
          <div class="stage-g"><span class="glitch">${G.svg("happy", "#8B5CFF", { outfit: outfitOf(), lp: isLP() })}</span><span class="floor"></span></div>
          <div class="bubble"><p class="eyebrow">${esc(S.me.class_name || "")}</p><h1>${hello}</h1><p>gLiTCh räumt kurz sein Zimmer auf …</p></div>
        </div>
        <iframe class="roomframe" id="roomFrame" title="gLiTChs Zimmer mit Garderobe" src="lab/index.html${window.GL_V ? "?v=" + window.GL_V : ""}#home"></iframe>
      </section>
      <section aria-labelledby="fh">
        <div class="sec-h"><h2 id="fh">Fächer</h2><p>Du hast ${allStars()} Sterne gesammelt.</p></div>
        <div class="subjects" id="subjGrid" style="margin-top:12px">${H.subjects.map(s => {
          const mods = subjMods(s.id), got = subjStars(s.id), max = subjMax(s.id);
          return `<button type="button" class="subj${themesOf(s.id).length ? "" : " empty"}" style="--c:${s.color}" data-subj="${s.id}">
            <span class="subj-art">${(H.subjectArt && H.subjectArt[s.id]) || `<span class="ic"><svg viewBox="0 0 24 24">${s.icon}</svg></span>`}</span>
            <span><span class="short">${esc(s.short)}</span><h3>${esc(s.name)}</h3></span>
            <span class="meta">${themesOf(s.id).length ? `<span>${themesOf(s.id).length} ${themesOf(s.id).length === 1 ? "Thema" : "Themen"} · ${mods.length} ${mods.length === 1 ? "Modul" : "Module"} · ★ ${got}</span><span class="bar"><i style="width:${mods.length ? Math.min(100, Math.round(mods.filter(m => modStars(m) > 0).length / mods.length * 100)) : 0}%"></i></span>` : "<span>Bald gibt es hier Themen.</span>"}</span>
          </button>`;
        }).join("")}</div>
      </section></main>${footer()}`;
    bindTop(); bindFoot();
    $$("[data-subj]").forEach(b => b.onclick = () => go({ name: "subject", id: b.dataset.subj }));
    S.cleanup = () => { document.body.style.overflow = ""; };
  }

  /* =================================================================
     4) Fachseite
     ================================================================= */
  const art = (key, c, c2, cls = "") => `<span class="art-banner ${cls}" style="--mc:${c};--mc2:${c2}">${(H.themeArt && H.themeArt[key]) || ""}</span>`;
  const themesOf = id => sortThemes(H.themes.filter(t => t.subject === id && (!t.lpOnly || isLP())), id, S.me?.class_settings);
  const themeMods = id => sortMods(H.modules.filter(m => m.theme === id && visMod(m)), id, S.me?.class_settings);

  /* Grosser animierter Kopf-Banner: Szene über die ganze Breite, Pixel-Funken und ein gLiTCh, der durchläuft */
  function heroBanner(o) {
    const scene = o.scene || "";
    const sparks = Array.from({ length: 12 }, (_, k) => `<i style="--x:${(k * 37 + 7) % 100}%;--y:${(k * 53 + 11) % 90}%;--d:${(k * .41) % 3}s;--k:${["#FFE680", "#00E5FF", "#FF2BD6", "#FFFFFF"][k % 4]}"></i>`).join("");
    return `<header class="hero-banner" style="--mc:${o.c};--mc2:${o.c2}">
      <div class="hb-scene">${scene}</div><div class="hb-sparks" aria-hidden="true">${sparks}</div>
      <span class="hb-walker" aria-hidden="true"><span class="glitch">${G.svg("happy", "#8B5CFF", { outfit: outfitOf(), lp: isLP(), calm: true })}</span></span>
      <div class="hb-plate"><p class="eyebrow">${esc(o.eyebrow)}</p><h1>${esc(o.title)}</h1>${o.sub ? `<p>${esc(o.sub)}</p>` : ""}</div>
    </header>`;
  }

  function viewSubject(id) {
    const s = H.subjects.find(x => x.id === id); if (!s || !S.me) return go({ name: "home" });
    const themes = themesOf(id);
    app.innerHTML = topbar() + `<main class="wrap">
      <div class="crumbs"><button type="button" class="btn small" data-back>← Alle Fächer</button></div>
      ${heroBanner({ scene: (H.subjectArt || {})[id], c: s.color, c2: s.color, eyebrow: "Fach", title: s.name,
        sub: themes.length ? `Wähle ein Thema · ★ ${subjStars(id)} Sterne gesammelt` : "Noch keine Themen" })}
      ${themes.length ? `<div class="mods">${themes.map(t => {
        const mods = themeMods(t.id), got = mods.reduce((a, m) => a + modStars(m), 0);
        return `<button type="button" class="mod theme" style="--c:${t.c}" data-theme="${esc(t.id)}">
          ${art(t.art, t.c, t.c2, mods.length ? "" : "soon")}
          <h3>${esc(t.title)}</h3><p>${esc(t.teaser || "")}</p>
          <div class="row"><span>${mods.length ? `${mods.length} ${mods.length === 1 ? "Modul" : "Module"}` : `<span class="soon-pill">Bald</span>`}</span>${mods.length ? `<span class="stars">★ <b style="color:var(--ink)">${got}</b></span>` : ""}</div>
        </button>`;
      }).join("")}</div>`
        : `<div class="empty-box">${gl("sleep", "#8B5CFF")}<div><h2>Hier ist es noch ruhig.</h2><p>${esc(LP_NAME)} baut gerade die ersten Themen für ${esc(s.short)}. Schau bald wieder vorbei!</p></div></div>`}
    </main>${footer()}`;
    bindTop(); bindFoot();
    $("[data-back]").onclick = () => go({ name: "home" });
    $$("[data-theme]").forEach(b => b.onclick = () => go({ name: "theme", id: b.dataset.theme }));
  }

  /* ---------- Themenseite: Module eines Themas ---------- */
  function viewTheme(id) {
    const t = H.themes.find(x => x.id === id); if (!t || !S.me) return go({ name: "home" });
    const s = H.subjects.find(x => x.id === t.subject), mods = themeMods(id);
    app.innerHTML = topbar() + `<main class="wrap">
      <div class="crumbs"><button type="button" class="btn small" data-back>← ${esc(s.short)}</button></div>
      ${heroBanner({ scene: (H.themeArt || {})[t.art], c: t.c, c2: t.c2, eyebrow: s.name, title: t.title, sub: t.teaser || "" })}
      ${mods.length ? `<div class="mods">${mods.map(m => modCard(m, t)).join("")}</div>`
        : `<div class="empty-box">${gl("sleep", "#8B5CFF")}<div><h2>Bald geht's los!</h2><p>${esc(LP_NAME)} baut gerade die Module für «${esc(t.title)}». Schau bald wieder vorbei!</p></div></div>`}
    </main>${footer()}`;
    bindTop(); bindFoot();
    $("[data-back]").onclick = () => go({ name: "subject", id: t.subject });
    bindMods();
  }
  function bindMods() {
    $$("[data-mod]").forEach(b => b.onclick = () => {
      const m = H.modules.find(x => x.id === b.dataset.mod);
      if (!modOpen(m)) { toast(m.soon ? `✨ «${m.title}» kommt bald!` : "🔒 " + lockTxt(m)); return; }
      go({ name: "module", id: m.id });
    });
  }
  /* Modulkarte (Themenseite und Filter auf der Startseite) */
  function modCard(m, t, tag) {
    const got = modStars(m), max = H.maxStars(m), open = modOpen(m), lab = m.kind === "lab";
    const a = (H.modArt && H.modArt[m.id]) || { c: t.c, c2: t.c2, svg: (H.themeArt || {})[t.art] || "" };
    return `<button type="button" class="mod${open ? "" : " locked"}${lab ? " lab" : ""}" style="--c:${a.c}" data-mod="${esc(m.id)}" ${open ? "" : 'aria-disabled="true"'}>
      <span class="art-banner${open ? "" : " soon"}" style="--mc:${a.c};--mc2:${a.c2}">${a.svg}${open ? "" : `<span class="lock-pill">${m.soon ? "✨ Bald" : "🔒 Gesperrt"}</span>`}</span>
      ${tag ? `<span class="mod-where">${esc(tag)}</span>` : ""}${lab ? `<span class="mod-tag">gLiTCh-Lab · Teamarbeit</span>` : ""}${lpStat(m) === "fertig" ? `<span class="mod-stat done">✓ Abgeschlossen</span>` : lpStat(m) === "arbeit" ? `<span class="mod-stat">In Bearbeitung</span>` : ""}
      <h3>${esc(m.title)}</h3><p>${esc(open || m.soon ? (m.teaser || "") : lockTxt(m))}</p>
      ${lab || m.custom || m.kind === "frame" ? "" : `<div class="acts">${m.activities.map(x => { const p = progOf(m.id, x.id); return `<span class="act${p && p.stars > 0 ? " done" : ""}">${esc(x.title)}</span>`; }).join("")}</div>`}
      <div class="row"><span>${m.minutes ? `ca. ${m.minutes} Min.` : ""}</span>${m.noStars ? `<span class="hint" style="margin:0">Zum Ausprobieren · ohne Sterne</span>` : m.alias ? `<span class="stars" title="Sterne zählen zusammen mit Teil 1">★ <b style="color:var(--ink)">${modStars(H.modules.find(x => x.id === m.alias) || m)}</b></span>` : H.openEnded(m) ? `<span class="stars">★ <b style="color:var(--ink)">${got}</b></span>` : starRow(got, max)}</div>
      ${H.openEnded(m) || m.alias || m.noStars ? "" : `<span class="bar" style="--c:${a.c}"><i style="width:${max ? Math.round(got / max * 100) : 0}%"></i></span>`}
    </button>`;
  }

  /* =================================================================
     5) Modul
     ================================================================= */
  function viewModule(id) {
    const m = H.modules.find(x => x.id === id); if (!m || !S.me) return go({ name: "home" });
    if (m.kind === "lab" || m.kind === "frame" || m.kind === "upload") return viewLab(m);
    const s = H.subjects.find(x => x.id === m.subject);
    app.innerHTML = topbar() + `<main class="wrap">
      <div class="mod-head"><button type="button" class="btn small" data-back>← ${esc((H.themes.find(t => t.id === m.theme) || {}).title || s.short)}</button><h1>${esc(m.title)}</h1>
        <div class="buddy"><span class="glitch">${G.svg("normal", "#8B5CFF", { outfit: outfitOf(), lp: isLP() })}</span><p id="buddySay" aria-live="polite">Los geht's!</p></div></div>
      <section class="mod-body" id="modBody"></section></main>${footer()}`;
    bindTop(); bindFoot();
    $("[data-back]").onclick = () => go({ name: "theme", id: m.theme });
    const say = (text, mood = "normal") => {
      const b = $("#buddySay"), g = $(".buddy .glitch"); if (!b) return;
      b.textContent = text; g.innerHTML = G.svg(mood, "#8B5CFF");
      g.classList.remove("hop"); void g.offsetWidth; g.classList.add("hop");
    };
    const api = {
      student: { ...S.me.student },
      team: S.team.map(t => ({ ...t.student })),
      progress: actId => { const p = progOf(m.id, actId); return p ? { stars: p.stars, data: p.data } : null; },
      say,
      back: () => go({ name: "theme", id: m.theme }),
      async award(actId, stars, data) {
        const act = m.activities.find(a => a.id === actId);
        if (!act) { console.warn("Unbekannte Aufgabe", actId); return null; }
        stars = Math.max(0, act.maxStars == null ? Math.min(10000, stars | 0) : Math.min(act.maxStars, stars | 0));
        const before = progOf(m.id, actId)?.stars || 0;
        try {
          const res = await S.be.award([S.token, ...S.team.map(t => t.token)], m.id, actId, stars, data || {});
          const mine = res.find(r => r.student_id === S.me.student.id);
          const p = progOf(m.id, actId);
          if (p) { p.stars = mine.stars; p.data = Object.assign({}, p.data, data); }
          else S.me.progress.push({ module_id: m.id, activity_id: actId, stars: mine.stars, data: data || {}, team: [] });
          const who = res.map(r => r.first_name);
          const whoTxt = who.length > 1 ? who.slice(0, -1).join(", ") + " und " + who.slice(-1) : "dich";
          if (stars > before) toast(`★ ${stars} bei «${act.title}» für ${whoTxt}!`, "star");
          else if (stars > 0) toast(`Gespeichert. Dein bestes Resultat (★ ${mine.stars}) bleibt.`);
          const sc = $(".starcount"); if (sc) sc.innerHTML = `<i>★</i>${allStars()}`;
          return res;
        } catch (err) {
          toast(err.message, "err", 5000);
          if (err.code === "SITZUNG_UNGUELTIG") { await loadMe().catch(() => logout()); }
          return null;
        }
      }
    };
    try { S.cleanup = m.mount($("#modBody"), api) || null; }
    catch (e) { console.error(e); $("#modBody").innerHTML = `<p class="err">Dieses Modul hat einen Fehler. Sag es der Lehrperson.</p>`; }
  }

  /* =================================================================
     5b) gLiTCh-Lab: Module und gLiTChs Zimmer (lab/index.html)
     Die Lab-Seite läuft in einem Rahmen und spricht über window.GLHubBridge
     mit dem Glitchlab: wer arbeitet, Sterne, Diplome, Outfit und gespeicherte Arbeit.
     ================================================================= */
  const tokensAll = () => [S.token, ...S.team.map(t => t.token)];
  const teamSig = () => [S.me.student.id, ...S.team.map(t => t.student.id)].sort().join("_");
  const workKey = lab => `glhub.w.${teamSig()}.${lab}`;
  const initials = () => [S.me.student, ...S.team.map(t => t.student)].map(k => k.first_name.charAt(0).toUpperCase()).join("+");

  /* Gespeicherte Arbeit vom Server holen, bevor das Modul startet */
  async function workPrepare(lab) {
    const key = workKey(lab);
    let localAt = 0; try { localAt = +localStorage.getItem(key + ".at") || 0; } catch (e) { /* ok */ }
    try {
      const w = await S.be.workGet(tokensAll(), lab);
      if (w && w.data && typeof w.data.v === "string" && (+w.data.at || 0) > localAt) {
        localStorage.setItem(key, w.data.v); localStorage.setItem(key + ".at", String(w.data.at));
      }
    } catch (e) { toast("Die gespeicherte Arbeit konnte nicht geladen werden. Ihr arbeitet mit dem Stand auf diesem Gerät weiter.", "err", 5000); }
    let last = null; try { last = localStorage.getItem(key); } catch (e) { /* ok */ }
    let busy = false;
    const push = async () => {
      let v = null; try { v = localStorage.getItem(key); } catch (e) { return; }
      if (v == null || v === last || busy) return;
      busy = true; const at = Date.now();
      try { await S.be.workPut(tokensAll(), lab, { at, v }); last = v; localStorage.setItem(key + ".at", String(at)); }
      catch (e) { /* nächster Versuch beim nächsten Takt */ }
      busy = false;
    };
    const timer = setInterval(push, 4000);
    const onHide = () => push();
    window.addEventListener("pagehide", onHide);
    return () => { clearInterval(timer); window.removeEventListener("pagehide", onHide); push(); };
  }

  /* Sterne und Diplome aus dem Lab sammeln und gebündelt speichern */
  const labPending = {};
  let labT = null;
  /* Hub-Id eines Lab-Moduls (NMG/MI: «lab-…», Deutsch: «de-hsp-…») */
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
  function labReport(lab, r) {
    labPending[lab] = r; clearTimeout(labT); labT = setTimeout(labFlush, 1200);
  }
  async function labFlush() {
    for (const lab of Object.keys(labPending)) {
      const r = labPending[lab]; delete labPending[lab];
      const mid = labModId(lab), p = progOf(mid, "lab"), d = (p && p.data) || {};
      const newBadge = (r.badges || []).some(b => !(d.badges || []).includes(b));
      if (!p ? !(r.stars || r.badges.length || r.fed || r.deaths) : !(r.stars > p.stars || newBadge || r.fed > (d.fed || 0) || r.deaths > (d.deaths || 0))) continue;
      try {
        const res = await S.be.award(tokensAll(), mid, "lab", r.stars, { badges: r.badges, fed: r.fed, deaths: r.deaths });
        const mine = res.find(x => x.student_id === S.me.student.id);
        const merged = { badges: [...new Set([...(d.badges || []), ...(r.badges || [])])], fed: Math.max(d.fed || 0, r.fed), deaths: Math.max(d.deaths || 0, r.deaths) };
        if (p) { p.stars = mine.stars; p.data = Object.assign({}, d, merged); }
        else S.me.progress.push({ module_id: mid, activity_id: "lab", stars: mine.stars, data: merged, team: [] });
        if (newBadge && S.team.length) toast(`Neues Diplom für ${res.map(x => x.first_name).join(" und ")}!`, "star");
        const sc = $(".labbar .starcount"); if (sc) sc.innerHTML = `<i>★</i>${allStars()}`;
      } catch (err) { toast(err.message, "err", 5000); }
    }
  }
  let extT = null;
  /* ---------- Hintergrund der ganzen Seite (Level- und Prestige-Hintergründe, gewählt im Zimmer unter «Hintergrund») ---------- */
  function siteBgOf(id) {
    if (!id) return null;
    const L = window.GL_LEVEL_BGS || [], lb = L.find(b => b.id === id);
    if (lb) return (isLP() || levelOf(allStars()) >= lb.lv) ? lb : null;
    const m = /^bg_p(\d+)$/.exec(id), P = window.GL_PRESTIGE;
    if (m && P) { const k = +m[1], R = P.RANKS[k - 1]; if (R && (isLP() || prestigeNow() >= k)) return Object.assign({ id }, R.bg); }
    return null;
  }
  function applySiteBg() {
    const id = (S.me && S.me.extras && S.me.extras.siteBg) || "", b = S.view && S.view.name !== "lp" ? siteBgOf(id) : null;
    let el = document.getElementById("siteBg");
    if (!b) { if (el) el.remove(); document.body.classList.remove("has-sitebg"); return; }
    if (el && el.dataset.id === b.id) return;
    if (!el) { el = document.createElement("div"); el.id = "siteBg"; el.setAttribute("aria-hidden", "true"); document.body.prepend(el); }
    const w = b.wand || ["#14062E", "#2A0B5A"], f = b.boden || [w[1]];
    el.dataset.id = b.id; document.body.classList.add("has-sitebg");
    el.innerHTML = `<svg viewBox="0 0 160 64" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sbgG" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${w[0]}"/><stop offset=".75" stop-color="${w[1] || w[0]}"/><stop offset="1" stop-color="${f[0]}"/></linearGradient></defs><rect width="160" height="64" fill="url(#sbgG)"/>${b.svg || ""}</svg><div class="sbg-dim"></div>`;
  }

  function saveExtras(x) {
    const oldO = JSON.stringify((S.me.extras || {}).outfit || {});
    S.me.extras = Object.assign({}, S.me.extras || {}, x);
    if ("siteBg" in x) applySiteBg();
    if (JSON.stringify(S.me.extras.outfit || {}) !== oldO) $$(`[data-kg="${CSS.escape(S.me.student.id)}"]`).forEach(el => { el.innerHTML = G.svg(el.closest(".chip") ? "normal" : "happy", "#8B5CFF", { outfit: outfitOf(), lp: isLP(), calm: el.classList.contains("still") }); });
    clearTimeout(extT); extT = setTimeout(() => S.be.saveExtras(S.token, S.me.extras).catch(() => {}), 800);
  }
  let ovTimer = null;
  window.GLHubBridge = {
    context(lab) {
      const k = s => ({ id: s.id, n: s.first_name, c: s.color });
      const mods = {}; let labSum = 0;
      H.modules.filter(m => m.kind === "lab" && !m.alias).forEach(m => {
        const l = m.lab, p = progOf(m.id, "lab"), done = lpStat(m) === "fertig"; if (!p && !done) return;
        const d = (p && p.data) || {}, stars = done ? fullAct({ maxStars: null }, p ? p.stars : 0) : p.stars;
        mods[l] = { stars, badges: [...new Set([...(d.badges || []), ...(done ? labBadges(m) : [])])], fed: d.fed || 0, deaths: d.deaths || 0 };
        labSum += stars;
      });
      /* Hub-Module (ohne Lab) zählen als «geschafft», sobald es Sterne gab: z. B. für Emotes */
      const hubDone = H.modules.filter(m => m.kind !== "lab" && modStars(m) > 0).map(m => "hub:" + m.id);
      mods.hub = { stars: Math.max(0, allStars() - labSum), badges: [...myBadges(), ...hubDone], fed: myMax("fed"), deaths: myMax("deaths") };
      /* Extras aus hochgeladenen Modulen: freigeschaltete kommen als «up:…»-Merker dazu */
      const up = H.uploadExtras(m => modStars(m), m => upBadges(m.id), isLP(), () => levelOf(allStars()) + 1);
      const bi = builtinExtras(); up.custom.bgs = bi.bgs.concat(up.custom.bgs || []);
      ["dips", "mods", "emotes", "skins", "room"].forEach(k => { up.custom[k] = (bi.custom[k] || []).concat(up.custom[k] || []); });
      mods.hub.badges = [...new Set([...mods.hub.badges, ...up.earned, ...bi.earned])];
      if (isLP()) {   // Lehrpersonen-Konto: höchstes Level, alle Diplome, alles freigeschaltet
        mods.hub.stars = GD.LEVELS[99].s + (window.GL_PRESTIGE ? GL_PRESTIGE.RANKS.length * GL_PRESTIGE.STEP : 0) + 1;   // zeigt auch den höchsten Rang (Ultra X)
        mods.hub.badges = [...new Set([...mods.hub.badges, ...GD.BADGES.map(b => b.id), ...H.modules.map(m => "hub:" + m.id)])];
        mods.hub.fed = 99; mods.hub.deaths = 9;
      }
      return {
        lp: isLP(), me: k(S.me.student), team: S.team.map(t => k(t.student)), className: S.me.class_name || "",
        code: mainCode(), codes: classCodes().slice(1), teacher: CFG.TEACHER_NAME_DATIV || "der Lehrperson", quiz: [],
        group: initials(), mods, extras: S.me.extras || {}, workKey, custom: up.custom
      };
    },
    saveExtras,
    report: labReport,
    /* Sterne aus eingebetteten Spielen (z. B. Wüsten-Game): nur speichern, wenn besser */
    score(moduleId, actId, stars) {
      const m = H.modules.find(x => x.id === moduleId), act = m && m.activities.find(a => a.id === actId);
      if (!act) return;
      stars = Math.max(0, Math.min(act.maxStars == null ? 10000 : act.maxStars, stars | 0));
      if (!S.me || S.view.name === "lp") { toast(`Vorschau: ★ ${stars} bei «${act.title}»`, "star"); return; }
      const p = progOf(moduleId, actId); if (p && p.stars >= stars) return;
      S.be.award(tokensAll(), moduleId, actId, stars, {}).then(res => {
        const mine = res.find(x => x.student_id === S.me.student.id);
        const q = progOf(moduleId, actId);
        if (q) q.stars = mine.stars; else S.me.progress.push({ module_id: moduleId, activity_id: actId, stars: mine.stars, data: {}, team: [] });
        toast(`★ ${stars} bei «${act.title}» für ${res.map(x => x.first_name).join(" und ")}!`, "star");
        const sc = $(".labbar .starcount"); if (sc) sc.innerHTML = `<i>★</i>${allStars()}`;
      }).catch(err => toast(err.message, "err", 5000));
    },
    /* Hochgeladene Module: Spezial-Aufgabe (Badge) und «Fertig» */
    upBadge(moduleId, name) {
      const m = H.modules.find(x => x.id === moduleId); if (!m) return;
      name = String(name).slice(0, 60);
      if (!S.me || S.view.name === "lp") { toast(`Vorschau: Spezial-Aufgabe «${name}» geschafft.`, "star"); return; }
      if (upBadges(moduleId).has(name)) return;
      S.be.award(tokensAll(), moduleId, "badges", 0, { badges: [name] }).then(() => {
        const q = progOf(moduleId, "badges");
        if (q) q.data = Object.assign({}, q.data, { badges: [...new Set([...((q.data || {}).badges || []), name])] });
        else S.me.progress.push({ module_id: moduleId, activity_id: "badges", stars: 0, data: { badges: [name] }, team: [] });
        const newly = H.uploadExtras(x => modStars(x), x => upBadges(x.id), false, () => levelOf(allStars()) + 1);
        toast(`Spezial-Aufgabe geschafft!${newly.earned.length ? " Schaut in gLiTChs Zimmer nach Neuem." : ""}`, "star");
      }).catch(err => toast(err.message, "err", 5000));
    },
    glitchSvg(mood) { return G.svg(mood || "happy", "#8B5CFF", { outfit: outfitOf(), lp: isLP(), calm: true }); },
    checkCode(c) { return classCodes().includes(String(c).trim()); },
    upDone(moduleId) { window.GLHubBridge.score(moduleId, "fertig", 1); },
    exit() { labFlush(); const v = S.view, m = v.name === "module" && H.modules.find(x => x.id === v.id); go(m ? { name: "theme", id: m.theme } : { name: "home" }); },
    lib() { /* Daten liegen schon in js/glitch-data.js */ },
    resize(h) {
      const f = document.getElementById("roomFrame"); if (!f || !h) return;
      f.style.height = h + "px"; f.classList.add("ready");
      const ph = document.getElementById("roomPh"); if (ph) ph.remove();
    },
    overlay(on) {
      const f = document.getElementById("roomFrame"); if (!f) return;
      f.classList.toggle("full", on); document.body.style.overflow = on ? "hidden" : "";
      /* Sicherheitsnetz: Ist im Zimmer kein Fenster mehr offen, gibt das Glitchlab die Seite wieder frei (sonst wären die Fächer blockiert) */
      clearInterval(ovTimer);
      if (on) ovTimer = setInterval(() => {
        const fr = document.getElementById("roomFrame"); if (!fr || !fr.classList.contains("full")) return clearInterval(ovTimer);
        try { const d = fr.contentDocument, w = fr.contentWindow;
          const open = [...d.querySelectorAll("body > .wd-ov, body > .pt-ov")].some(el => !el.hidden && w.getComputedStyle(el).display !== "none");
          if (!open) { fr.classList.remove("full"); document.body.style.overflow = ""; clearInterval(ovTimer); }
        } catch (e) { /* anderer Ursprung: nichts tun */ }
      }, 2000);
    }
  };

  async function viewLab(m) {
    if (!S.me) return go({ name: "names" });
    const lab = m ? (m.work || m.lab) : "lobby";
    const names = [S.me.student, ...S.team.map(t => t.student)];
    document.body.classList.add("in-lab");
    app.innerHTML = `<div class="labshell">
      <div class="labbar"><button type="button" class="btn small" data-labback>← ${m ? esc((H.themes.find(t => t.id === m.theme) || {}).title || "Zurück") : "Glitchlab"}</button>
        <b class="labtitle">${esc(m ? m.title : "gLiTChs Zimmer")}</b>
        <span class="labwho">${names.map(k => `<span class="chip">${kidG("normal", k, "still")}${esc(k.first_name)}</span>`).join("")}</span>
        ${m && (m.upload || m.doneBtn) ? `<button type="button" class="btn small primary" data-updone title="Gibt 1 Stern">✓ Fertig</button>` : ""}
        <span class="starcount" title="Deine Sterne"><i>★</i>${allStars()}</span></div>
      <div class="labload" id="labLoad">${gl("happy", "#8B5CFF")}<p>gLiTCh holt eure Sachen …</p></div>
    </div>`;
    $("[data-labback]").onclick = () => window.GLHubBridge.exit();
    const ud = $("[data-updone]"); if (ud) ud.onclick = () => { window.GLHubBridge.upDone(m.id); ud.disabled = true; ud.textContent = "✓ Gemeldet"; };
    let stop = null, upHtml = null;
    if (m && m.upload) {
      try { upHtml = await S.be.kidUploadHtml(S.token, m.uploadId); }
      catch (err) { const l = $("#labLoad"); if (l) l.innerHTML = `${gl("sad", "#8B5CFF")}<p>${esc(err.message)}</p>`; return; }
    }
    else if (m && m.file) {   // fest eingebautes Modul aus dem gLiTCh-Editor (z. B. Spektakel fürs Ohr)
      try { const r = await fetch(m.file + (window.GL_V ? "?v=" + window.GL_V : "")); if (!r.ok) throw new Error("Das Modul konnte nicht geladen werden."); upHtml = await r.text(); }
      catch (err) { const l = $("#labLoad"); if (l) l.innerHTML = `${gl("sad", "#8B5CFF")}<p>${esc(err.message || "Das Modul konnte nicht geladen werden.")} Prüf das Internet und versuch es nochmals.</p>`; return; }
    }
    if (m) stop = await workPrepare(lab);
    if (S.view.name !== (m ? "module" : "room")) { if (stop) stop(); return; }
    const fr = document.createElement("iframe");
    fr.className = "labframe"; fr.title = m ? m.title : "gLiTChs Zimmer"; fr.allow = "fullscreen";
    if (upHtml != null) fr.srcdoc = H.uploadDoc(upHtml, m, workKey(lab), S.me.student.first_name, S.team.map(t => t.student.first_name));
    else { const qv = window.GL_V ? "?v=" + window.GL_V : ""; fr.src = m && m.src ? m.src + qv : "lab/index.html" + qv + "#" + ((m && m.hash) || lab); }
    if (m && m.frameBg) fr.style.background = m.frameBg;
    fr.onload = () => { const l = $("#labLoad"); if (l) l.remove(); if (m && m.id === "mi-app-galerie") hookGallery(fr); };
    $(".labshell").appendChild(fr);
    /* gLiTCh sitzt in der Ecke, so wie er angezogen ist (nicht bei Lab-Modulen, die ihn schon zeigen, und nicht bei Spielen mit eigenem Maskottchen) */
    const ownGlitch = m && (m.kind === "lab" || m.noBuddy || (m.upload && m.meta && m.meta.maskottchen));
    if (m && !ownGlitch) {
      const LINES = ["Du schaffst das!", "Ich bin da, falls ihr Hilfe braucht.", "Wenn ihr fertig seid: oben auf «✓ Fertig» tippen!", "Pixel-Power! Weiter so!", "Kleine Pause? Kurz strecken, dann weiter!"];
      const cb = document.createElement("div"); cb.className = "corner-g";
      cb.innerHTML = `<p class="corner-say" hidden></p><button type="button" class="corner-btn" aria-label="gLiTCh"><span class="glitch">${G.svg("happy", "#8B5CFF", { outfit: outfitOf(), lp: isLP() })}</span></button>`;
      $(".labshell").appendChild(cb);
      let n = 0, tm = null;
      $(".corner-btn", cb).onclick = () => { const p = $(".corner-say", cb); p.textContent = LINES[n++ % LINES.length]; p.hidden = false; clearTimeout(tm); tm = setTimeout(() => { p.hidden = true; }, 4000); };
      pettable($(".corner-btn", cb), txt => { const p = $(".corner-say", cb); p.textContent = txt; p.hidden = false; clearTimeout(tm); tm = setTimeout(() => { p.hidden = true; }, 3000); });
    }
    S.cleanup = () => { labFlush(); if (stop) stop(); };
  }

  /* =================================================================
     6) Lehrpersonen-Bereich
     ================================================================= */
  const LP = { classes: [], cur: null, kids: [], prog: [], cards: false, confirm: null, mods: [], ups: [], edit: null };
  async function viewTeacher() {
    const who = await S.be.teacher(); LP.who = who;
    const head = `<header class="top"><div class="wrap">
      <button type="button" class="brand" data-exit>${brandLogo("cool", "Lehrpersonen")}</button>
      <div class="top-r">${clsChip("Lehrpersonen")}${who ? `<span class="hint">${esc(who.email)}</span><button type="button" class="btn small" data-signout>Abmelden</button>` : ""}
      <button type="button" class="btn small" data-exit>Zur Kinder-Ansicht</button></div></div></header>`;
    if (!who) {
      app.innerHTML = head + `<main class="wrap gate"><form class="card" id="lpForm">
        <div class="gate-head">${gl("cool", "#8B5CFF")}<div><span class="lp-badge">Lehrperson</span><h1 style="margin-top:6px">Anmelden</h1><p>Hier verwaltest du Klassen, Kinder und Bild-Passwörter.</p></div></div>
        ${S.be.mode === "demo" ? `<p class="demo-note">Demo-Modus: Tipp einfach auf «Anmelden». Alles bleibt auf diesem Gerät.</p>` : ""}
        <label class="f" for="lpMail">E-Mail<input class="input" id="lpMail" type="email" autocomplete="username" ${S.be.mode === "demo" ? "" : "required"}></label>
        <label class="f" for="lpPw">Passwort<input class="input" id="lpPw" type="password" autocomplete="current-password" minlength="${S.be.mode === "demo" ? 0 : 8}" ${S.be.mode === "demo" ? "" : "required"}></label>
        <p class="err" id="lpErr" role="alert"></p>
        <div class="row"><button class="btn primary" type="submit">Anmelden</button>${S.be.mode === "demo" ? "" : `<button class="btn" type="button" data-signup>Konto erstellen</button>`}</div>
        ${S.be.mode === "demo" ? "" : `<p class="hint" style="margin:10px 0 0"><button type="button" class="link" data-forgot>Passwort vergessen?</button></p>`}
      </form></main>`;
      bindLpTop();
      $("#lpForm").onsubmit = async e => {
        e.preventDefault();
        try { await S.be.teacherSignIn($("#lpMail").value.trim(), $("#lpPw").value); LP.cur = null; render(); }
        catch (err) { $("#lpErr").textContent = err.message; }
      };
      const fg = $("[data-forgot]");
      if (fg) fg.onclick = async () => {
        const mail = $("#lpMail").value.trim();
        if (!mail || !$("#lpMail").checkValidity()) { $("#lpErr").textContent = "Schreib zuerst oben deine E-Mail-Adresse hin."; $("#lpMail").focus(); return; }
        try { await S.be.teacherResetPw(mail); $("#lpErr").textContent = "Wir haben dir eine E-Mail geschickt. Tipp auf den Link darin, dann kannst du ein neues Passwort wählen."; }
        catch (err) { $("#lpErr").textContent = err.message; }
      };
      const su = $("[data-signup]");
      if (su) su.onclick = async () => {
        const f = $("#lpForm"); if (!f.reportValidity()) return;
        try {
          const r = await S.be.teacherSignUp($("#lpMail").value.trim(), $("#lpPw").value);
          if (r === "bestaetigen") $("#lpErr").textContent = "Fast fertig: Bestätige den Link in deiner E-Mail und melde dich dann an.";
          else render();
        } catch (err) { $("#lpErr").textContent = err.message; }
      };
      return;
    }
    if (LP.recover) {
      app.innerHTML = head + `<main class="wrap gate"><form class="card" id="pwForm">
        <div class="gate-head">${gl("cool", "#8B5CFF")}<div><span class="lp-badge">Lehrperson</span><h1 style="margin-top:6px">Neues Passwort</h1><p>Wähle ein neues Passwort für ${esc(who.email)}.</p></div></div>
        ${pwFields(false)}</form></main>`;
      bindLpTop(); bindPwForm(false, () => { LP.recover = false; render(); });
      return;
    }
    LP.classes = await S.be.listClasses();
    try { LP.mods = await S.be.listMyModules(); H.registerCustom(LP.mods.filter(m => m.published)); } catch (e) { LP.mods = []; }
    try { LP.ups = await S.be.listUploads(); H.registerUploads(LP.ups); } catch (e) { LP.ups = []; }
    if (LP.edit) return viewEditor(head);
    if (LP.cur && !LP.classes.some(c => c.id === LP.cur.id)) LP.cur = null;
    if (!LP.cur) {
      app.innerHTML = head + `<main class="wrap">
        ${lpTabsNav("home")}
        <div class="lp-tab" data-tab="klassen">
        <div class="sec-h"><h1 style="font-size:30px">Deine Klassen</h1><p>Jede Klasse hat einen eigenen Klassencode.</p></div>
        ${LP.classes.length ? `<div class="classes">${LP.classes.map(c => `<button type="button" class="cls" data-cls="${c.id}"><h3>${esc(c.name)}${isOwner(c) ? "" : ` <small class="shared-tag">geteilt</small>`}</h3><span class="code-pill">${esc(c.code)}</span></button>`).join("")}</div>`
          : `<div class="empty-box">${gl("wink", "#8B5CFF")}<div><h2>Noch keine Klasse</h2><p>Leg unten deine erste Klasse an.</p></div></div>`}
        <form class="panel" id="newCls"><h2>Neue Klasse</h2>
          <div class="row"><input class="input" id="clsName" placeholder="z. B. 6i Gartenhof" maxlength="40" required style="flex:1;min-width:200px"><button class="btn primary" type="submit">Klasse anlegen</button></div>
          <label class="f" for="clsTeachers" style="margin-top:12px">Weitere Lehrpersonen (freiwillig, ein Name pro Zeile)<textarea class="input" id="clsTeachers" placeholder="Frau Muster&#10;Herr Beispiel" style="min-height:64px"></textarea></label>
          <p class="hint" style="margin:0">Jede weitere Lehrperson bekommt einen eigenen Freigabe-Code. Damit gibt sie den Kindern in den Modulen die nächste Etappe frei, genau wie du mit deinem Code.</p></form>
        <section class="panel" id="restore"><h2>Klasse aus Datei wiederherstellen</h2>
          <p class="hint">Hast du eine Klasse mit «💾 Klasse sichern» als Datei gespeichert? Lade sie hier hoch. Die Klasse kommt mit allen Kindern, Bild-Passwörtern, Sternen, Diplomen, Garderoben, gespeicherten Arbeiten und Einstellungen zurück. Die Kinder melden sich danach genau wie vorher an.</p>
          <label class="btn" style="cursor:pointer">📂 Sicherungsdatei wählen<input type="file" id="restoreFile" accept=".json,application/json" hidden></label>
          <div id="restoreInfo"></div></section></div>
        <div class="lp-tab" data-tab="upload">${uploadsPanelHTML()}</div>
        <div class="lp-tab" data-tab="eigene">${modsPanelHTML()}</div>
        <div class="lp-tab" data-tab="konto"><form class="panel pw-panel" id="pwForm"><h2>Passwort ändern</h2>
          <p class="hint">Angemeldet als <b>${esc(who.email)}</b>. Das Passwort gilt nur für dein Lehrpersonen-Konto. Die Bild-Passwörter der Kinder bleiben gleich.</p>
          ${pwFields(true)}</form></div>
        ${S.be.mode === "demo" ? `<p class="hint">Demo-Modus aktiv. <button type="button" class="link" data-resetdemo>Demo-Daten zurücksetzen</button></p>` : ""}
      </main>`;
      bindLpTop(); bindLpTabs("home"); bindModsPanel(); bindUploadsPanel(); bindRestore(); bindPwForm(true);
      $$("[data-cls]").forEach(b => b.onclick = () => { LP.cur = LP.classes.find(c => c.id === b.dataset.cls); LP.cards = false; render(); });
      $("#newCls").onsubmit = async e => {
        e.preventDefault();
        try {
          const names = $("#clsTeachers").value.split(/\n|,/).map(x => x.trim().slice(0, 40)).filter(Boolean);
          LP.cur = await S.be.createClass($("#clsName").value); LP.cards = false;
          if (names.length) { const taken = [mainCode({})], teachers = names.map(n => { const code = newTeacherCode(taken); taken.push(code); return { id: Math.random().toString(36).slice(2, 10), name: n, code }; });
            const settings = Object.assign({}, LP.cur.settings || {}, { teachers }); await S.be.saveClassSettings(LP.cur.id, settings); LP.cur.settings = settings; }
          toast(`Klasse angelegt. Code: ${LP.cur.code}${names.length ? ` · ${names.length} weitere ${names.length === 1 ? "Lehrperson" : "Lehrpersonen"}` : ""}`); render();
        }
        catch (err) { toast(err.message, "err"); }
      };
      const rd = $("[data-resetdemo]"); if (rd) rd.onclick = () => { S.be.resetDemo(); store.del("glhub.token"); S.token = ""; S.me = null; S.team = []; saveTeam(); toast("Demo zurückgesetzt."); render(); };
      return;
    }
    // Klassen-Detail
    const c = LP.cur;
    [LP.kids, LP.prog] = await Promise.all([S.be.listStudents(c.id), S.be.classProgress(c.id)]);
    try { LP.members = S.be.listMembers ? await S.be.listMembers(c.id) : []; } catch (e) { LP.members = null; }   // null = Tabelle fehlt noch (schema.sql)
    const owner = isOwner(c);
    const st = (kid, subj) => H.modules.filter(m => !subj || m.subject === subj).reduce((a, m) => a + kidModStars(LP.prog, kid, m), 0)
      + (subj ? 0 : LP.prog.filter(p => p.student_id === kid && (p.module_id === "test" || p.module_id === "gift")).reduce((a, p) => a + p.stars, 0));
    const actSubjects = H.subjects.filter(s => subjMods(s.id).length);
    if (LP.cards) {
      app.innerHTML = head + `<main class="wrap">
        <div class="row no-print"><button type="button" class="btn small" data-cardsoff>← Zurück zur Klasse</button>
          <button type="button" class="btn small primary" data-pdf>📄 PDF herunterladen (8 Karten pro A4)</button>
          ${inFrame ? "" : `<button type="button" class="btn small" data-print>Drucken</button>`}</div>
        <h1 style="font-size:26px">Login-Karten · ${esc(c.name)}</h1>
        <p class="hint no-print">Das Lehrpersonen-Konto ist absichtlich nicht dabei: Sein Bild-Passwort steht nur in deiner Tabelle.</p>
        <div class="lp-kids">${LP.kids.filter(k => !k.is_teacher).map(k => `<div class="kcard"><div class="top-k">${gl("happy", k.color, "still")}<b>${esc(k.first_name)}</b></div>
          <small>Klassencode</small><span class="code-pill">${esc(c.code)}</span><small>Mein geheimes Bild-Passwort</small><span class="pinv">${pinPics(k.pin)}</span></div>`).join("")}</div></main>`;
      bindLpTop();
      $("[data-cardsoff]").onclick = () => { LP.cards = false; render(); };
      const pr = $("[data-print]"); if (pr) pr.onclick = () => window.print();
      $("[data-pdf]").onclick = async ev => { const b = ev.currentTarget, t = b.textContent; b.disabled = true; b.textContent = "PDF wird erstellt …";
        try { await cardsPdf(c, LP.kids.filter(k => !k.is_teacher)); } catch (err) { toast("Das PDF konnte nicht erstellt werden: " + (err.message || err), "err", 6000); }
        b.disabled = false; b.textContent = t; };
      return;
    }
    app.innerHTML = head + `<main class="wrap">
      <div class="crumbs"><button type="button" class="btn small" data-allcls>← Alle Klassen</button></div>
      <section class="panel"><div class="row" style="justify-content:space-between"><div><p class="eyebrow">Klasse</p><h1 style="font-size:30px">${esc(c.name)}</h1></div>
        <div style="text-align:right"><p class="hint">Klassencode</p><span class="code-big">${esc(c.code)}</span></div></div>
        <div class="row"><button type="button" class="btn small" data-cards ${LP.kids.length ? "" : "disabled"}>Login-Karten zeigen</button>
          <button type="button" class="btn small" data-backup title="Speichert die ganze Klasse als Datei: Kinder, Bild-Passwörter, Sterne, Diplome, Garderobe, Arbeiten und Einstellungen">💾 Klasse sichern</button>
          <label class="hint" style="display:inline-flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="backupMods" checked> mit hochgeladenen Modulen</label>
          ${owner ? `<button type="button" class="btn small danger" data-delcls>${LP.confirm === "cls" ? "Wirklich ganze Klasse löschen?" : "Klasse löschen"}</button>` : `<span class="hint">Geteilte Klasse: Löschen kann nur, wer sie angelegt hat.</span>`}</div></section>
      ${lpTabsNav("cls")}
      <div class="lp-tab" data-tab="live">${livePanelHTML(c)}
      ${giftPanelHTML(c)}
      <section class="panel"><h2>👀 Wer macht was?</h2><div id="whoNow"><p class="hint">Lädt …</p></div></section></div>
      <div class="lp-tab" data-tab="kinder">
      <section class="panel"><h2>Kinder (${LP.kids.filter(k => !k.is_teacher).length}) + Lehrpersonen-Konto</h2>
        <p class="hint">Das Konto «${esc(CFG.TEACHER_NAME || "Lehrperson")}» steht in jeder Klasse zuoberst. Dort ist immer alles freigeschaltet: alle Module, Level, Diplome, Outfits, Emotes und das Chalet. Ideal zum Vorzeigen.</p>
        ${LP.kids.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Kind</th><th>Bild-Passwort</th>${actSubjects.map(s => `<th class="num">${esc(s.short)}</th>`).join("")}<th class="num">Total ★</th><th>Level</th><th></th></tr></thead><tbody>
          ${LP.kids.map(k => `<tr class="${k.is_teacher ? "lp-row" : ""}"><td class="kid">${gl(k.is_teacher ? "cool" : "normal", k.color, "still")}${esc(lpName(k))}${k.is_teacher ? ` <small class="lp-tag">Lehrperson</small>` : ""}</td><td class="pinv">${pinPics(k.pin)}</td>
            ${actSubjects.map(s => `<td class="num">${st(k.id, s.id)}</td>`).join("")}<td class="num"><b>${st(k.id)}</b></td>
            <td style="white-space:nowrap">${levelOf(st(k.id)) + 1} · ${esc(GD.LEVELS[levelOf(st(k.id))].n)}</td>
            <td><div class="acts-cell"><button type="button" class="btn small" data-newpin="${k.id}">Neues Passwort</button>
              <button type="button" class="btn small" data-test="${k.id}" title="Gibt das höchste Level und alle Diplome, zum Ausprobieren von Garderobe und Zimmer">Test: alles frei</button>
              <button type="button" class="btn small" data-reset="${k.id}">${LP.confirm === "r" + k.id ? "Sicher? Alles weg" : "Zurücksetzen"}</button>
              ${k.is_teacher ? "" : `<button type="button" class="btn small danger" data-delkid="${k.id}">${LP.confirm === "d" + k.id ? "Sicher?" : "Entfernen"}</button>`}</div></td></tr>`).join("")}
          </tbody></table></div>` : `<p class="hint">Noch keine Kinder. Trag sie unten ein.</p>`}
      </section>
      <form class="panel" id="addKids"><h2>Kinder hinzufügen</h2>
        <p class="hint">Ein Vorname pro Zeile. Bei gleichen Vornamen den Anfangsbuchstaben des Nachnamens dazuschreiben (z. B. «Lea M.»). Jedes Kind bekommt automatisch ein Bild-Passwort.</p>
        <label class="f" for="kidNames">Vornamen<textarea class="input" id="kidNames" placeholder="Anna&#10;Max&#10;Lea M."></textarea></label>
        <div class="row"><button class="btn primary" type="submit">Hinzufügen</button></div></form></div>
      <div class="lp-tab" data-tab="module">${accessPanelHTML(c)}
      ${kidModsPanelHTML()}</div>
      <div class="lp-tab" data-tab="lehrp">${teachersPanelHTML(c)}</div>
      <div class="lp-tab" data-tab="fortschritt">
      <section class="panel"><h2>Fortschritt pro Modul</h2>
        ${H.modules.length && LP.kids.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Kind</th>${H.modules.filter(m => !m.noStars).map(m => `<th class="num" title="${esc(m.title)}">${esc(m.title)}</th>`).join("")}</tr></thead><tbody>
          ${LP.kids.map(k => `<tr><td class="kid">${esc(k.first_name)}</td>${H.modules.filter(m => !m.noStars).map(m => {
            const got = kidModStars(LP.prog, k.id, m);
            const team = [...new Set(LP.prog.filter(p => p.student_id === k.id && p.module_id === m.id).flatMap(p => p.team || []))];
            return `<td class="num" title="${team.length ? "Mit: " + esc(team.join(", ")) : ""}">${H.openEnded(m) ? "★ " + got : got + " / " + H.maxStars(m)}${team.length ? " 👥" : ""}</td>`;
          }).join("")}</tr>`).join("")}</tbody></table></div><p class="hint">👥 = im Team gelöst (Maus darüber zeigt mit wem).</p>` : `<p class="hint">Sobald Kinder Aufgaben lösen, siehst du hier ihre Sterne.</p>`}
      </section></div></main>`;
    bindLpTop(); bindLpTabs("cls");
    $("[data-allcls]").onclick = () => { LP.cur = null; LP.confirm = null; render(); };
    $("[data-cards]").onclick = () => { LP.cards = true; render(); };
    $("[data-backup]").onclick = async ev => { const b = ev.currentTarget, t = b.textContent; b.disabled = true; b.textContent = "Wird gesichert …";
      try {
        const data = await S.be.exportClass(c.id, $("#backupMods").checked);
        const file = Object.assign({ format: "glitchlab-klasse", version: 1, saved_at: new Date().toISOString() }, data);
        const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        await saveFile(new Blob([JSON.stringify(file)], { type: "application/json" }), `Glitchlab-Klasse-${c.name.replace(/[^\wäöüÄÖÜ-]+/g, "-")}-${stamp}.json`);
        toast(`Klasse «${c.name}» gesichert: ${data.students.filter(k => !k.is_teacher).length} Kinder, ${data.progress.length} Spielstände.`, "star", 5000);
      } catch (err) { toast("Sichern ging nicht: " + (err.message || err), "err", 6000); }
      b.disabled = false; b.textContent = t; };
    const delBtn = $("[data-delcls]"); if (delBtn) delBtn.onclick = async () => {
      if (LP.confirm !== "cls") { LP.confirm = "cls"; return render(); }
      await S.be.deleteClass(c.id); LP.cur = null; LP.confirm = null; toast("Klasse gelöscht."); render();
    };
    $$("[data-newpin]").forEach(b => b.onclick = async () => { await S.be.newPin(b.dataset.newpin); toast("Neues Bild-Passwort erstellt."); render(); });
    $$("[data-test]").forEach(b => b.onclick = async () => {
      await S.be.testUnlock(b.dataset.test, GD.LEVELS[99].s, GD.BADGES.map(x => x.id));
      toast("Test-Modus: höchstes Level und alle Diplome. «Zurücksetzen» macht es rückgängig."); render();
    });
    $$("[data-reset]").forEach(b => b.onclick = async () => {
      const id = b.dataset.reset; if (LP.confirm !== "r" + id) { LP.confirm = "r" + id; return render(); }
      await S.be.resetProgress(id); LP.confirm = null; toast("Sterne, Arbeiten und Garderobe zurückgesetzt."); render();
    });
    $$("[data-delkid]").forEach(b => b.onclick = async () => {
      const id = b.dataset.delkid; if (LP.confirm !== "d" + id) { LP.confirm = "d" + id; return render(); }
      await S.be.deleteStudent(id); LP.confirm = null; toast("Kind entfernt."); render();
    });
    bindAccessPanel(c); bindKidModsPanel(); bindTeachersPanel(c); bindLivePanel(c); bindGiftPanel(c); bindWho(); bindMembers(c);
    $("#addKids").onsubmit = async e => {
      e.preventDefault();
      const names = $("#kidNames").value.split(/\n|,/).map(s => s.trim()).filter(Boolean);
      if (!names.length) return;
      try { const r = await S.be.addStudents(c.id, names); toast(`${r.length} ${r.length === 1 ? "Kind" : "Kinder"} hinzugefügt.`); render(); }
      catch (err) { toast(err.message, "err"); }
    };
  }
  /* ---------- Klasse aus Datei wiederherstellen ---------- */
  function bindRestore() {
    const inp = $("#restoreFile"); if (!inp) return;
    inp.onchange = async () => {
      const f = inp.files && inp.files[0]; inp.value = ""; if (!f) return;
      let b = null; try { b = JSON.parse(await f.text()); } catch (e) { b = null; }
      const box = $("#restoreInfo");
      if (!b || b.format !== "glitchlab-klasse" || !b.cls || !Array.isArray(b.students)) { box.innerHTML = `<p class="err">Diese Datei ist keine Klassen-Sicherung aus dem Glitchlab.</p>`; return; }
      const kids = b.students.filter(k => !k.is_teacher), taken = LP.classes.some(x => x.code === b.cls.code);
      box.innerHTML = `<div class="restore-card"><b>${esc(b.cls.name)}</b><small>Gesichert am ${esc(new Date(b.saved_at).toLocaleString("de-CH"))} · ${kids.length} Kinder · ${(b.progress || []).length} Spielstände${(b.uploads || []).length ? ` · ${b.uploads.length} hochgeladene Module` : ""}</small>
        <p class="hint" style="margin:6px 0">${taken ? `Eine Klasse mit dem Code ${esc(b.cls.code)} gibt es schon. Die wiederhergestellte Klasse bekommt einen neuen Klassencode.` : `Die Klasse bekommt wieder den Code <b>${esc(b.cls.code)}</b>, wenn er noch frei ist.`}</p>
        <div class="row"><button type="button" class="btn primary" id="restoreGo">Klasse wiederherstellen</button><button type="button" class="btn" id="restoreNo">Abbrechen</button></div></div>`;
      $("#restoreNo").onclick = () => { box.innerHTML = ""; };
      $("#restoreGo").onclick = async ev => { const btn = ev.currentTarget; btn.disabled = true; btn.textContent = "Wird wiederhergestellt …";
        try { const cls = await S.be.importClass(b); LP.cur = cls; LP.cards = false; toast(`Klasse «${cls.name}» ist zurück. Klassencode: ${cls.code}`, "star", 6000); render(); }
        catch (err) { btn.disabled = false; btn.textContent = "Klasse wiederherstellen"; toast("Wiederherstellen ging nicht: " + (err.message || err), "err", 7000); } };
    };
  }
  /* ---------- Login-Karten als PDF: 8 Karten pro A4 (2 × 4), zum Ausschneiden ---------- */
  function loadJs(src) { return new Promise((ok, no) => { const sc = document.createElement("script"); sc.src = src; sc.onload = ok; sc.onerror = () => no(new Error("Bibliothek nicht geladen")); document.head.appendChild(sc); }); }
  function svgImg(svg) { return new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ')); }); }
  /* Datei speichern: in claude.ai über die Download-Freigabe, sonst als normaler Download */
  async function saveFile(blob, name) {
    let dl = null; try { dl = window.claude && window.claude.use ? await window.claude.use("downloads") : null; } catch (e) { dl = null; }
    if (dl) { await dl.save({ filename: name, data: blob }); return; }
    const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
  async function cardsPdf(c, kids) {
    if (!kids.length) { toast("In dieser Klasse gibt es noch keine Kinder."); return; }
    if (!window.jspdf) await loadJs("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
    const W = 92, Hc = 66, GX = 6, GY = 5, X0 = 10, Y0 = 9, PX = 10;   // mm, 10 px pro mm auf der Zeichenfläche
    const link = location.origin + location.pathname.replace(/index\.html$/, "");
    const gimg = await svgImg(G.svg("happy", "#8B5CFF", { calm: true }));
    const card = k => {
      const cv = document.createElement("canvas"); cv.width = W * PX; cv.height = Hc * PX; const x = cv.getContext("2d");
      const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
      x.fillStyle = "#FFFFFF"; rr(4, 4, cv.width - 8, cv.height - 8, 40); x.fill();
      x.lineWidth = 6; x.strokeStyle = "#7B4CEF"; x.stroke();
      x.save(); rr(4, 4, cv.width - 8, 130, 40); x.clip(); const gr = x.createLinearGradient(0, 0, cv.width, 0); gr.addColorStop(0, "#2A1466"); gr.addColorStop(1, "#7B4CEF"); x.fillStyle = gr; x.fillRect(4, 4, cv.width - 8, 130); x.restore();
      if (gimg) x.drawImage(gimg, 30, 18, 100, 100);
      x.fillStyle = "#FFFFFF"; x.font = "800 34px system-ui, -apple-system, Segoe UI, sans-serif"; x.fillText("Glitchlab", 145, 62);
      x.font = "600 24px system-ui, sans-serif"; x.fillStyle = "#D9CCFF"; x.fillText(c.name, 145, 100);
      x.fillStyle = k.color || "#7B4CEF"; x.beginPath(); x.arc(cv.width - 70, 68, 26, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#14062E"; x.font = "900 64px system-ui, sans-serif"; x.fillText(k.first_name, 40, 222);
      x.fillStyle = "#625A7E"; x.font = "700 22px system-ui, sans-serif"; x.fillText("KLASSENCODE", 40, 280); x.fillText("MEIN GEHEIMES BILD-PASSWORT", 40, 420);
      x.fillStyle = "#F3EEFF"; rr(36, 296, 420, 76, 16); x.fill(); x.fillStyle = "#14062E"; x.font = "800 48px ui-monospace, Menlo, monospace"; x.fillText(c.code, 56, 350);
      String(k.pin).split("-").forEach((p, i) => { const bx = 40 + i * 150; x.fillStyle = "#FFF8E7"; rr(bx, 440, 130, 130, 22); x.fill(); x.strokeStyle = "#E3A300"; x.lineWidth = 4; x.stroke();
        x.fillStyle = "#14062E"; x.font = "800 22px system-ui, sans-serif"; x.fillText(String(i + 1), bx + 10, 468);
        x.font = "84px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText((PICS[+p] || ["?"])[0], bx + 65, 510); x.textAlign = "left"; x.textBaseline = "alphabetic"; });
      x.fillStyle = "#625A7E"; x.font = "600 19px system-ui, sans-serif"; x.fillText("Geheim halten! Nicht weitergeben.", 520, 470);
      x.fillText("Anmelden auf:", 520, 520); x.font = "700 18px ui-monospace, monospace"; x.fillStyle = "#7B4CEF";
      const words = link.replace(/^https?:\/\//, "").match(/.{1,26}/g) || []; words.slice(0, 3).forEach((w, i) => x.fillText(w, 520, 550 + i * 24));
      return cv.toDataURL("image/png");
    };
    kids.forEach((k, i) => {
      const n = i % 8; if (i && !n) doc.addPage();
      const cx = X0 + (n % 2) * (W + GX), cy = Y0 + Math.floor(n / 2) * (Hc + GY);
      doc.addImage(card(k), "PNG", cx, cy, W, Hc);
      doc.setDrawColor(190); doc.setLineDashPattern([1.5, 1.5], 0); doc.rect(cx - 1.5, cy - 1.5, W + 3, Hc + 3);
    });
    const name = "Login-Karten-" + c.name.replace(/[^\wäöüÄÖÜ-]+/g, "-") + ".pdf";
    await saveFile(doc.output("blob"), name);
    toast(`PDF «${name}» mit ${kids.length} Karten erstellt.`, "star", 4500);
  }

  /* ---------- Module für diese Klasse freischalten ---------- */
  const ACCESS = [["", "Standard"], ["offen", "Offen"], ["kette", "Nach dem Modul davor"], ["zu", "Gesperrt"]];
  function stdTxt(m) { return m.soon ? "kommt bald" : m.req ? "Standard: " + m.req.txt : "Standard: offen"; }
  /* ---------- Weitere Lehrpersonen der Klasse: eigene Freigabe-Codes ---------- */
  const isOwner = c => !c || !c.teacher_id || !LP.who || !LP.who.id || c.teacher_id === LP.who.id;
  function membersHTML(c) {
    const own = isOwner(c), M = LP.members;
    if (M === null) return `<div class="mem-box"><h3>Mit eigenem Konto (Mailadresse)</h3><p class="hint">Damit das geht, muss die Datenbank einmal erweitert werden: In Supabase im SQL-Editor den ganzen Inhalt von «supabase/schema.sql» ausführen. Danach diese Seite neu laden.</p></div>`;
    return `<div class="mem-box"><h3>Mit eigenem Konto (Mailadresse)</h3>
      <p class="hint">${own ? "Füge eine Lehrperson mit ihrer Mailadresse hinzu. Sie meldet sich damit im Glitchlab unter «Für Lehrpersonen» an (oder erstellt dort ein Konto mit genau dieser Adresse und bestätigt sie). Danach sieht sie diese Klasse unter «Deine Klassen» und kann alles verwalten wie du. Nur löschen kann die Klasse niemand ausser dir. Sie bekommt automatisch auch einen Freigabe-Code."
        : "Diese Klasse wurde mit dir geteilt. Du kannst sie verwalten wie die Lehrperson, die sie angelegt hat. Löschen und Lehrpersonen hinzufügen kann nur sie."}</p>
      ${M.length ? `<div class="tch-list">${M.map(m => `<div class="tch"><span class="tch-n"><b>${esc(m.email)}</b><small>mit eigenem Konto${LP.who && LP.who.email && LP.who.email.toLowerCase() === m.email ? " · das bist du" : ""}</small></span><span></span>
        <span class="acts-cell">${own ? `<button type="button" class="btn small danger" data-mdel="${esc(m.email)}">${LP.confirm === "m" + m.email ? "Sicher?" : "Entfernen"}</button>` : ""}</span></div>`).join("")}</div>` : `<p class="hint">Noch niemand mit eigenem Konto.</p>`}
      ${own ? `<form class="row" id="memAdd" style="margin-top:10px"><input class="input" id="memMail" type="email" placeholder="mail@schule.ch" maxlength="200" required autocomplete="off" style="flex:1;min-width:200px">
        <input class="input" id="memName" placeholder="Name (freiwillig), z. B. Frau Muster" maxlength="40" style="flex:1;min-width:160px">
        <button class="btn primary" type="submit">Per Mail hinzufügen</button></form>` : ""}</div>`;
  }
  function bindMembers(c) {
    const f = $("#memAdd");
    if (f) f.onsubmit = async e => { e.preventDefault();
      const mail = $("#memMail").value.trim().toLowerCase(), name = $("#memName").value.trim().slice(0, 40) || mail.split("@")[0];
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return toast("Bitte eine gültige Mailadresse eingeben.", "err");
      if (LP.who && LP.who.email && LP.who.email.toLowerCase() === mail) return toast("Das ist deine eigene Adresse.", "err");
      try {
        await S.be.addMember(c.id, mail);
        const list = coTeachers(c.settings).slice(), taken = [mainCode(c.settings)].concat(list.map(t => String(t.code)));
        let code = (list.find(t => t.email === mail) || {}).code;
        if (!code) { code = newTeacherCode(taken); list.push({ id: Math.random().toString(36).slice(2, 10), name, code, email: mail }); const settings = Object.assign({}, c.settings || {}, { teachers: list }); await S.be.saveClassSettings(c.id, settings); c.settings = settings; }
        toast(`${mail} hinzugefügt. Freigabe-Code: ${code}`, "star", 6000); render();
      } catch (err) { toast(/duplicate|23505|schon/i.test(err.message || "") ? "Diese Mailadresse ist schon dabei." : err.message, "err", 6000); } };
    $$("[data-mdel]").forEach(b => b.onclick = async () => { const mail = b.dataset.mdel; if (LP.confirm !== "m" + mail) { LP.confirm = "m" + mail; return render(); }
      try { await S.be.removeMember(c.id, mail); const settings = Object.assign({}, c.settings || {}, { teachers: coTeachers(c.settings).filter(t => t.email !== mail) }); await S.be.saveClassSettings(c.id, settings); c.settings = settings; LP.confirm = null; toast(`${mail} entfernt.`); render(); }
      catch (err) { toast(err.message, "err", 6000); } });
  }
  function teachersPanelHTML(c) {
    const list = coTeachers(c.settings);
    return `<section class="panel" id="lpTeachers"><h2>Lehrpersonen dieser Klasse</h2>
      ${membersHTML(c)}
      <h3 style="margin-top:18px">Freigabe-Codes</h3>
      <p class="hint">Alle hier können den Kindern mit ihrem eigenen Freigabe-Code die nächste Etappe freigeben: im gLiTCh-Lab und in hochgeladenen Modulen mit «Freigabe mit LP-Code». Die Codes gelten nur in dieser Klasse.</p>
      <div class="tch-list">
        <div class="tch main"><span class="tch-n"><b>${esc(isOwner(c) ? (CFG.TEACHER_NAME || "Du") : "Hauptlehrperson")}</b><small>Hauptlehrperson · Klassen-Code für alle Freigaben</small></span><span class="tch-code">${esc(mainCode(c.settings))}</span>
          <span class="acts-cell">${isOwner(c) ? `<button type="button" class="btn small" data-mcode>${LP.mcode ? "Abbrechen" : "✏️ Code ändern"}</button>` : ""}</span></div>
        ${isOwner(c) && LP.mcode ? `<form class="mcode-form" id="mcodeForm"><label class="f" for="mcodeIn">Neuer Freigabe-Code<input class="input" id="mcodeIn" inputmode="numeric" autocomplete="off" pattern="[1-9]{4}" maxlength="4" placeholder="z. B. 5827" required title="4 Ziffern von 1 bis 9"></label>
          <p class="hint">Genau 4 Ziffern von 1 bis 9 (keine 0), damit er auf dem Zahlenfeld in allen Modulen und Spielen funktioniert. Der alte Code gilt danach in dieser Klasse nicht mehr.</p>
          <div class="row"><button class="btn primary" type="submit">Code speichern</button>${mainCode(c.settings) !== String(CFG.TEACHER_PIN || "4313") ? `<button type="button" class="btn small" data-mcode-reset>Zurück auf ${esc(String(CFG.TEACHER_PIN || "4313"))}</button>` : ""}</div></form>` : ""}
        ${list.map(t => `<div class="tch"><span class="tch-n"><b>${esc(t.name)}</b><small>Weitere Lehrperson</small></span><span class="tch-code">${esc(t.code)}</span>
          <span class="acts-cell"><button type="button" class="btn small" data-tnew="${esc(t.id)}">Neuer Code</button><button type="button" class="btn small danger" data-tdel="${esc(t.id)}">${LP.confirm === "t" + t.id ? "Sicher?" : "Entfernen"}</button></span></div>`).join("")}
      </div>
      <form class="row" id="tchAdd" style="margin-top:12px"><input class="input" id="tchName" placeholder="Name, z. B. Frau Muster" maxlength="40" required style="flex:1;min-width:180px">
        <input class="input" id="tchCode" placeholder="Code (leer = automatisch)" inputmode="numeric" pattern="[1-9]{4,8}" title="4 bis 8 Ziffern von 1 bis 9" maxlength="8" style="width:200px">
        <button class="btn primary" type="submit">Lehrperson hinzufügen</button></form></section>`;
  }
  function bindTeachersPanel(c) {
    const store = async (teachers, msg) => { const settings = Object.assign({}, c.settings || {}, { teachers });
      try { await S.be.saveClassSettings(c.id, settings); c.settings = settings; LP.confirm = null; toast(msg); render(); } catch (err) { toast(err.message, "err"); } };
    const list = () => coTeachers(c.settings).slice(), taken = () => [mainCode(c.settings)].concat(list().map(t => String(t.code)));
    const mc = $("[data-mcode]"); if (mc) mc.onclick = () => { LP.mcode = !LP.mcode; Promise.resolve(render()).then(() => { const i = $("#mcodeIn"); if (i) i.focus(); }); };
    const saveMain = async (code, msg) => { const settings = Object.assign({}, c.settings || {}); if (code) settings.mainCode = code; else delete settings.mainCode;
      try { await S.be.saveClassSettings(c.id, settings); c.settings = settings; LP.mcode = false; toast(msg, "star", 6000); render(); } catch (err) { toast(err.message, "err"); } };
    const mf = $("#mcodeForm"); if (mf) mf.onsubmit = e => { e.preventDefault(); const v = $("#mcodeIn").value.trim();
      if (!/^[1-9]{4}$/.test(v)) return toast("Der Code braucht genau 4 Ziffern von 1 bis 9.", "err");
      if (list().some(t => String(t.code) === v)) return toast("Diesen Code hat schon eine andere Lehrperson in dieser Klasse.", "err");
      saveMain(v, `Neuer Freigabe-Code: ${v}. Er gilt sofort in dieser Klasse.`); };
    const mr = $("[data-mcode-reset]"); if (mr) mr.onclick = () => saveMain(null, `Freigabe-Code wieder ${String(CFG.TEACHER_PIN || "4313")}.`);
    $("#tchAdd").onsubmit = e => { e.preventDefault();
      const name = $("#tchName").value.trim().slice(0, 40), want = $("#tchCode").value.trim(); if (!name) return;
      if (want && !/^[1-9]{4,8}$/.test(want)) return toast("Der Code braucht 4 bis 8 Ziffern von 1 bis 9.", "err");
      if (want && taken().includes(want)) return toast("Diesen Code hat schon jemand in dieser Klasse. Nimm einen anderen.", "err");
      const code = want || newTeacherCode(taken());
      store(list().concat({ id: Math.random().toString(36).slice(2, 10), name, code }), `${name} hinzugefügt. Freigabe-Code: ${code}`); };
    $$("[data-tnew]").forEach(b => b.onclick = () => { const l = list(), t = l.find(x => x.id === b.dataset.tnew); if (!t) return;
      t.code = newTeacherCode(taken()); store(l, `Neuer Code für ${t.name}: ${t.code}`); });
    $$("[data-tdel]").forEach(b => b.onclick = () => { const id = b.dataset.tdel; if (LP.confirm !== "t" + id) { LP.confirm = "t" + id; return render(); }
      const t = list().find(x => x.id === id); store(list().filter(x => x.id !== id), `${t ? t.name : "Lehrperson"} entfernt. Ihr Code gilt nicht mehr.`); });
  }
  /* ---------- Module pro Kind: Status setzen (Abgeschlossen = alle Belohnungen) ---------- */
  function kidModStars(prog, kidId, m) {
    const done = lpStatOf(prog, kidId, m) === "fertig";
    return m.activities.reduce((a, x) => { const v = (prog.find(p => p.student_id === kidId && p.module_id === m.id && p.activity_id === x.id) || {}).stars || 0;
      return a + H.scaled(m, x, done ? fullAct(x, v) : v); }, 0);
  }
  function autoStat(prog, kidId, m) {
    const own = m.activities.reduce((a, x) => a + ((prog.find(p => p.student_id === kidId && p.module_id === m.id && p.activity_id === x.id) || {}).stars || 0), 0);
    if (!own) return "offen";
    if (m.kind === "lab") { const have = new Set(prog.filter(p => p.student_id === kidId && p.module_id === m.id).flatMap(p => (p.data && p.data.badges) || [])), all = labBadges(m);
      return all.length && all.every(b => have.has(b)) ? "fertig" : "arbeit"; }
    const mx = H.rawMax(m); return mx && own >= mx ? "fertig" : "arbeit";
  }
  /* ---------- Menü im Lehrpersonen-Bereich: Reiter, es ist immer nur ein Bereich offen ---------- */
  const LP_TABS = {
    cls: [["live", "📢", "Live"], ["kinder", "👥", "Kinder"], ["module", "🧩", "Module"], ["fortschritt", "📊", "Fortschritt"], ["lehrp", "🧑‍🏫", "Lehrpersonen"]],
    home: [["klassen", "🏫", "Klassen"], ["upload", "⬆️", "Module hochladen"], ["eigene", "✏️", "Eigene Module"], ["konto", "🔑", "Konto"]]
  };
  /* ---------- Passwort der Lehrperson ändern ---------- */
  const pwFields = withOld => `
    ${withOld ? `<label class="f" for="pwOld">Bisheriges Passwort<input class="input" id="pwOld" type="password" autocomplete="current-password" required></label>` : ""}
    <label class="f" for="pwNew">Neues Passwort<input class="input" id="pwNew" type="password" placeholder="mindestens 8 Zeichen" autocomplete="new-password" minlength="8" required></label>
    <label class="f" for="pwNew2">Neues Passwort noch einmal<input class="input" id="pwNew2" type="password" autocomplete="new-password" minlength="8" required></label>
    <p class="err" id="pwErr" role="alert"></p>
    <div class="row"><button class="btn primary" type="submit">🔑 Passwort speichern</button><button type="button" class="btn small" data-pwshow>👁 Anzeigen</button></div>`;
  function bindPwForm(withOld, done) {
    const f = $("#pwForm"); if (!f) return;
    const sh = $("[data-pwshow]"); if (sh) sh.onclick = () => { const on = $("#pwNew").type === "password"; $$("#pwForm input[type=password], #pwForm input[data-pwvis]").forEach(i => { i.type = on ? "text" : "password"; i.toggleAttribute("data-pwvis", on); }); sh.textContent = on ? "🙈 Verbergen" : "👁 Anzeigen"; };
    f.onsubmit = async e => {
      e.preventDefault(); const err = $("#pwErr"); err.textContent = "";
      const n1 = $("#pwNew").value, n2 = $("#pwNew2").value;
      if (n1.length < 8) { err.textContent = "Das neue Passwort braucht mindestens 8 Zeichen."; return; }
      if (n1 !== n2) { err.textContent = "Die beiden neuen Passwörter sind nicht gleich."; $("#pwNew2").focus(); return; }
      const btn = f.querySelector("button[type=submit]"); btn.disabled = true;
      try { await S.be.teacherChangePw(withOld ? $("#pwOld").value : null, n1); f.reset(); toast("Passwort geändert. Ab jetzt meldest du dich mit dem neuen Passwort an.", "star", 6000); if (done) done(); }
      catch (x) { err.textContent = x.message; }
      finally { btn.disabled = false; }
    };
  }
  LP.tabs = LP.tabs || {};
  const lpTabsNav = key => { const cur = LP.tabs[key] || LP_TABS[key][0][0];
    return `<nav class="lp-tabs" role="tablist" aria-label="Bereiche">${LP_TABS[key].map(([id, ic, n]) => `<button type="button" role="tab" class="lp-tb${id === cur ? " on" : ""}" data-lptab="${key}:${id}" aria-selected="${id === cur}"><span aria-hidden="true">${ic}</span>${n}</button>`).join("")}</nav>`; };
  function bindLpTabs(key) {
    const show = id => { LP.tabs[key] = id; $$(".lp-tab").forEach(t => { t.hidden = t.dataset.tab !== id; }); $$(`[data-lptab^="${key}:"]`).forEach(b => { const on = b.dataset.lptab === key + ":" + id; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); }); };
    show(LP.tabs[key] || LP_TABS[key][0][0]);
    $$(`[data-lptab^="${key}:"]`).forEach(b => b.onclick = () => { show(b.dataset.lptab.split(":")[1]); window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  /* ---------- Sterne schenken: einem Kind, mehreren oder der ganzen Klasse ---------- */
  const GIFT_N = [1, 3, 5, 10, 20, 50];
  const GIFT_WHY = ["Super Mitarbeit", "Hilfsbereit", "Tolle Teamarbeit", "Starke Präsentation", "Gut aufgeräumt", "Hausaufgaben erledigt", "Mutig gefragt", "Ruhig und konzentriert"];
  LP.gift = LP.gift || { sel: new Set(), n: 5 };
  function giftPanelHTML(c) {
    const kids = LP.kids.filter(k => !k.is_teacher), G = LP.gift, all = kids.length && kids.every(k => G.sel.has(k.id));
    const hist = {}; LP.prog.filter(p => p.module_id === "gift" && kids.some(k => k.id === p.student_id)).forEach(p => { const h = hist[p.activity_id.split("~")[0]] = hist[p.activity_id.split("~")[0]] || { id: p.activity_id.split("~")[0], n: p.stars, why: (p.data || {}).why || "", at: (p.data || {}).at || p.updated_at, who: [] }; h.who.push((kids.find(k => k.id === p.student_id) || {}).first_name); });
    const list = Object.values(hist).sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 8);
    return `<section class="panel gift-panel"><h2>⭐ Sterne schenken</h2>
      <p class="hint">Für gute Mitarbeit, Hilfsbereitschaft oder einfach so. Die Sterne zählen fürs Level, und gLiTCh feiert sie beim Kind mit einer Überraschung.</p>
      <div class="gift-kids" role="group" aria-label="Wer bekommt Sterne?">
        <button type="button" class="gift-k all${all ? " on" : ""}" data-giftall aria-pressed="${all}">🎉 Ganze Klasse</button>
        ${kids.map(k => `<button type="button" class="gift-k${G.sel.has(k.id) ? " on" : ""}" data-giftk="${k.id}" aria-pressed="${G.sel.has(k.id)}">${gl("normal", k.color, "still")}${esc(k.first_name)}</button>`).join("")}</div>
      <div class="gift-row"><span class="gift-l">Wie viele?</span>${GIFT_N.map(n => `<button type="button" class="btn small${G.n === n ? " primary" : ""}" data-giftn="${n}">${n} ★</button>`).join("")}
        <input class="input" id="giftN" type="number" min="1" max="500" inputmode="numeric" value="${G.n}" aria-label="Eigene Anzahl Sterne" style="width:90px"></div>
      <label class="f" for="giftWhy">Wofür? (freiwillig, das Kind sieht es)<input class="input" id="giftWhy" maxlength="80" placeholder="z. B. Super Mitarbeit" value="${esc(G.why || "")}"></label>
      <div class="gift-why">${GIFT_WHY.map(w => `<button type="button" class="btn small" data-giftwhy="${esc(w)}">${esc(w)}</button>`).join("")}</div>
      <div class="row"><button type="button" class="btn primary" data-giftgo ${G.sel.size ? "" : "disabled"}>🎁 ${G.n} ★ an ${G.sel.size ? (all ? "die ganze Klasse" : G.sel.size === 1 ? esc((kids.find(k => G.sel.has(k.id)) || {}).first_name || "") : G.sel.size + " Kinder") : "…"} schenken</button></div>
      ${list.length ? `<h3 style="margin-top:16px">Zuletzt geschenkt</h3><div class="gift-hist">${list.map(h => `<div class="gift-h"><b>${h.n} ★</b><span>${esc(h.who.length === kids.length && kids.length > 1 ? "ganze Klasse" : h.who.join(", "))}${h.why ? ` · «${esc(h.why)}»` : ""}<small>${new Date(h.at).toLocaleString("de-CH", { weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</small></span>
        <button type="button" class="btn small danger" data-ungift="${esc(h.id)}">${LP.confirm === "g" + h.id ? "Sicher?" : "Zurücknehmen"}</button></div>`).join("")}</div>` : ""}</section>`;
  }
  function bindGiftPanel(c) {
    const G = LP.gift, kids = LP.kids.filter(k => !k.is_teacher), keep = async () => { const y = window.scrollY; await render(); window.scrollTo(0, y); };
    $$("[data-giftk]").forEach(b => b.onclick = () => { const id = b.dataset.giftk; G.sel.has(id) ? G.sel.delete(id) : G.sel.add(id); keep(); });
    const ga = $("[data-giftall]"); if (ga) ga.onclick = () => { const all = kids.every(k => G.sel.has(k.id)); G.sel = new Set(all ? [] : kids.map(k => k.id)); keep(); };
    $$("[data-giftn]").forEach(b => b.onclick = () => { G.n = +b.dataset.giftn; keep(); });
    const gn = $("#giftN"); if (gn) gn.onchange = () => { G.n = Math.max(1, Math.min(500, Math.round(+gn.value || 1))); keep(); };
    const gw = $("#giftWhy"); if (gw) gw.oninput = () => { G.why = gw.value; };
    $$("[data-giftwhy]").forEach(b => b.onclick = () => { G.why = b.dataset.giftwhy; gw.value = G.why; });
    const go = $("[data-giftgo]"); if (go) go.onclick = async () => {
      const to = kids.filter(k => G.sel.has(k.id)); if (!to.length) return;
      const n = Math.max(1, Math.min(500, Math.round(+G.n || 1))), why = String(G.why || "").trim().slice(0, 80), id = "g" + Date.now().toString(36), at = new Date().toISOString();
      go.disabled = true;
      try {
        await S.be.giftStars(to.map(k => ({ student_id: k.id, id: id + "~" + k.id.slice(0, 8), stars: n, data: { why, at } })));
        /* Den Kindern Bescheid geben (über die Live-Steuerung, nach höchstens 5 Sekunden) */
        const fresh = (await S.be.listClasses()).find(x => x.id === c.id) || c, st = Object.assign({}, fresh.settings || {}), live = Object.assign({}, st.live || {}), now = Date.now();
        live.gifts = (live.gifts || []).filter(g => now - (g.t || 0) < 3600000).concat({ id, t: now, n, why, to: to.length === kids.length ? "all" : to.map(k => k.id) }).slice(-12);
        st.live = live; await S.be.saveClassSettings(c.id, st); c.settings = st; if (LP.cur && LP.cur.id === c.id) LP.cur.settings = st;
        LP.prog = await S.be.classProgress(c.id);
        toast(`🎁 ${n} ★ an ${to.length === kids.length ? "die ganze Klasse" : to.map(k => k.first_name).join(", ")} geschenkt!`, "star", 5000);
        G.sel = new Set(); G.why = ""; keep();
      } catch (err) { toast(err.message, "err", 6000); go.disabled = false; }
    };
    $$("[data-ungift]").forEach(b => b.onclick = async () => { const id = b.dataset.ungift; if (LP.confirm !== "g" + id) { LP.confirm = "g" + id; return keep(); }
      LP.confirm = null;
      try { const rows = LP.prog.filter(p => p.module_id === "gift" && p.activity_id.split("~")[0] === id); for (const r of rows) await S.be.ungift(r.activity_id); LP.prog = await S.be.classProgress(c.id); toast("Geschenk zurückgenommen."); keep(); }
      catch (err) { toast(err.message, "err", 6000); } });
  }
  /* Kind: Geschenk feiern, sobald es über die Live-Steuerung ankommt */
  async function giftCheck(L) {
    if (!S.me || isLP() || !L) return;
    const gifts = Array.isArray(L.gifts) ? L.gifts : [], ids = [S.me.student.id].concat(S.team.map(t => t.student.id)), seenKey = "glhub.gifts." + S.me.student.id, seen = store.get(seenKey, null);
    if (seen === null) { store.set(seenKey, gifts.map(g => g.id)); return; }   // erstes Mal auf diesem Gerät: ältere Geschenke nicht nochmals feiern
    const nu = gifts.filter(g => !seen.includes(g.id) && (g.to === "all" || (Array.isArray(g.to) && g.to.some(x => ids.includes(x)))));
    if (!nu.length) return;
    store.set(seenKey, seen.concat(nu.map(g => g.id)).slice(-40));
    try { const me = await S.be.me(S.token); S.me.progress = me.progress; } catch (e) { /* Sterne kommen beim nächsten Laden */ }
    const n = nu.reduce((a, g) => a + g.n, 0), whys = [...new Set(nu.map(g => g.why).filter(Boolean))], all = nu.every(g => g.to === "all");
    const names = all ? null : [S.me.student].concat(S.team.map(t => t.student)).filter(s => nu.some(g => g.to === "all" || g.to.includes(s.id))).map(s => s.first_name);
    let ov = document.getElementById("giftMsg"); if (ov) ov.remove();
    ov = document.createElement("div"); ov.id = "giftMsg"; ov.className = "rel-msg gift-msg"; ov.setAttribute("role", "alertdialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "giftT");
    ov.innerHTML = `<div class="rel-msg-in ok"><div class="rel-msg-g">${G.svg("love", "#8B5CFF", { outfit: outfitOf() })}</div>
      <div><h2 id="giftT">🎁 ${n} Sterne geschenkt!</h2><p>${all ? "Deine Lehrperson schenkt der ganzen Klasse Sterne." : `Deine Lehrperson schenkt ${names.length > 1 ? names.map(esc).join(" und ") + " je" : "dir"} ${n} Sterne.`}</p>
      ${whys.length ? `<div class="rel-msg-c"><b>Wofür?</b><p>«${whys.map(esc).join("», «")}»</p></div>` : ""}
      <button type="button" class="btn primary" data-giftok>Juhuu, danke!</button></div></div>`;
    document.body.appendChild(ov); ov.querySelector("[data-giftok]").onclick = () => { ov.remove(); render(); }; ov.querySelector("[data-giftok]").focus();
    const fx = document.createElement("div"); fx.className = "gift-rain"; fx.setAttribute("aria-hidden", "true"); fx.innerHTML = Array.from({ length: 24 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${(Math.random() * 1.2).toFixed(2)}s">${i % 3 ? "★" : "⭐"}</i>`).join("");
    document.body.appendChild(fx); setTimeout(() => fx.remove(), 4200);
  }

  /* ---------- QR-Code zeichnen und drucken ---------- */
  function qrSvg(text, cell) { const q = window.qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: cell || 6, margin: 2, scalable: true }); }
  async function qrPrint(c, secret, days) {
    try { await loadVendor("qrcode", "qrcode"); } catch (e) { return toast("QR-Code konnte nicht geladen werden.", "err"); }
    const pages = days.map(day => `<section class="pg"><div class="top"><span class="lab">gLiTCh-Lab · Freigabe</span><span>${esc(c.name)}</span></div>
      <h1>${esc(dayLong(day))}</h1><div class="qr">${qrSvg(relQrText(secret, day), 10)}</div>
      <p class="code">Code zum Eintippen: <b>${esc(relDayCode(secret, day))}</b></p>
      <p class="how">Die Kinder tippen an der Freigabe-Stelle auf «QR-Code scannen» und halten das iPad über diesen Code. Er gilt nur an diesem Tag und nur in dieser Klasse.</p></section>`).join("");
    const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>QR-Freigabe ${esc(c.name)}</title><style>
      @page{size:A4;margin:16mm}body{font-family:system-ui,-apple-system,sans-serif;color:#14062E;margin:0}
      .pg{page-break-after:always;text-align:center;padding-top:6mm}.pg:last-child{page-break-after:auto}
      .top{display:flex;justify-content:space-between;font-size:14pt;color:#555}.lab{font-weight:800;color:#7B4CEF}
      h1{font-size:26pt;margin:10mm 0 6mm}.qr svg{width:120mm;height:120mm}.code{font-size:18pt;margin:6mm 0}.code b{font-family:ui-monospace,Menlo,monospace;letter-spacing:.2em;font-size:24pt}
      .how{font-size:13pt;max-width:150mm;margin:0 auto;color:#333}</style></head><body>${pages}<script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>`;
    const w = window.open("", "_blank");
    if (w) { w.document.open(); w.document.write(html); w.document.close(); return; }
    const f = document.createElement("iframe"); f.style.cssText = "position:fixed;width:0;height:0;border:0;right:0;bottom:0"; document.body.appendChild(f);
    f.contentDocument.open(); f.contentDocument.write(html.replace(/<script>[\s\S]*?<\/script>/, "")); f.contentDocument.close();
    setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast("Drucken ging nicht. Erlaube Pop-up-Fenster für diese Seite.", "err", 6000); } setTimeout(() => f.remove(), 60000); }, 400);
  }

  /* ---------- Live-Steuerung: Pause und Nachricht von gLiTCh an die ganze Klasse ---------- */
  const LIVE_QUICK = [
    ["⏰ Zeit", ["Noch 10 Minuten! ⏰", "Noch 5 Minuten! ⏰", "Noch 2 Minuten, langsam fertig machen. ⏳", "Die Zeit ist um. Bitte aufhören. 🛑"]],
    ["📋 Organisation", ["Bitte speichert eure Arbeit. 💾", "Speichern und abmelden, bitte. 👋", "Kommt bitte in den Kreis. ⭕", "Geht bitte an euren Platz zurück. 🪑", "Geräte zuklappen und nach vorne schauen. 📱", "Aufräumen, bitte! 🧹", "Geräte bitte versorgen und einstecken. 🔌"]],
    ["🤝 Arbeiten", ["Leise arbeiten, bitte. 🤫", "Helft euch gegenseitig. 🤝", "Lest die Aufgabe nochmals genau. 🔍", "Hand hoch, wer fertig ist. ✋", "Wer fertig ist: nächstes Modul starten. 🚀", "Fragt zuerst euer Team, dann die Lehrperson. 💬", "Kurze Bewegungspause: aufstehen und strecken! 🤸"]],
    ["⭐ Lob", ["Super gemacht, alle zusammen! 🎉", "Toll konzentriert! ⭐", "Ihr seid ein starkes Team! 💪", "Die Pause ist vorbei, weiter geht's! ▶️"]]
  ];
  function livePanelHTML(c) {
    const L = (c.settings || {}).live || {}, t = L.pauseAt ? new Date(L.pauseAt).toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" }) : "";
    return `<section class="panel live-panel rel-mode"><h2>🔓 Freigabe der nächsten Etappe</h2>
      <p class="hint">Wie gibst du den Kindern nach einer Etappe den nächsten Teil frei? Gilt im gLiTCh-Lab, in den Deutsch-Spielen und in eigenen Modulen.</p>
      <div class="seg" role="radiogroup" aria-label="Art der Freigabe">
        <button type="button" role="radio" class="seg-b${L.mode ? "" : " on"}" aria-checked="${!L.mode}" data-relmode="code"><b>🔢 Mit Code</b><small>Die Kinder kommen zu dir, du tippst deinen Freigabe-Code (${esc(mainCode(c.settings))}) auf ihrem Gerät ein.</small></button>
        <button type="button" role="radio" class="seg-b${L.mode === "device" ? " on" : ""}" aria-checked="${L.mode === "device"}" data-relmode="device"><b>📲 Über mein Gerät</b><small>Die Kinder schicken eine Anfrage. Bei dir erscheint ein Fenster mit Namen und Lernstand. Du entscheidest per Knopfdruck und kannst einen Kommentar schreiben.</small></button>
        <button type="button" role="radio" class="seg-b${L.mode === "qr" ? " on" : ""}" aria-checked="${L.mode === "qr"}" data-relmode="qr"><b>📷 QR-Code</b><small>Die Kinder scannen einen QR-Code, den du ausdruckst. Er ist den ganzen Tag gleich und gilt am nächsten Tag nicht mehr.</small></button>
        <button type="button" role="radio" class="seg-b${L.mode === "auto" ? " on" : ""}" aria-checked="${L.mode === "auto"}" data-relmode="auto"><b>🚀 Ohne Freigabe</b><small>Nach jeder Etappe geht es automatisch weiter. Gut für Hausaufgaben, Wochenplan oder wenn du nicht im Raum bist.</small></button>
      </div>
      ${L.mode === "qr" && L.qrs ? `<div class="qr-lp">
        <div class="qr-lp-code" id="qrToday" aria-label="QR-Code von heute"></div>
        <div class="qr-lp-info"><h3>QR-Code von heute</h3><p>${esc(dayLong(relDay()))}</p>
          <p>Code zum Eintippen, falls die Kamera nicht geht: <b class="qr-txt">${esc(relDayCode(L.qrs, relDay()))}</b></p>
          <p class="hint">Alle Lehrpersonen dieser Klasse sehen hier den gleichen QR-Code und können ihn ausdrucken.</p>
          <div class="row"><button type="button" class="btn primary" data-qrprint="today">🖨️ Heute drucken</button><button type="button" class="btn" data-qrprint="week">🖨️ Ganze Woche drucken (Mo–Fr)</button></div>
          <div class="row" style="margin-top:8px"><label class="f" style="margin:0" for="qrDay">Anderer Tag<input class="input" type="date" id="qrDay" value="${relDay()}" style="width:auto"></label><button type="button" class="btn small" data-qrprint="day">🖨️ Diesen Tag drucken</button></div>
          <p class="hint" style="margin-top:10px">Haben Kinder den QR-Code abfotografiert? <button type="button" class="link" data-qrnew>${LP.confirm === "qrnew" ? "Wirklich? Alle gedruckten QR-Codes werden ungültig. Nochmals tippen." : "Neuen QR-Code erzeugen"}</button></p></div></div>` : ""}
      </section>
      <section class="panel live-panel"><h2>📢 Live-Steuerung</h2>
      <p class="hint">Gilt für alle Kinder dieser Klasse, die gerade angemeldet sind. Nach höchstens 5 Sekunden sehen sie es.</p>
      <div class="row live-row"><button type="button" class="btn ${L.pause ? "" : "primary"} live-big" data-live-pause>${L.pause ? "▶ Pause beenden" : "⏸ Ganze Klasse pausieren"}</button>
        <span class="live-state ${L.pause ? "on" : ""}">${L.pause ? `⏸ Pausiert${t ? " seit " + t : ""}` : "▶ Läuft"}</span></div>
      <label class="f" for="liveMsg">Nachricht, die gLiTCh allen zeigt<textarea class="input" id="liveMsg" maxlength="200" rows="2" placeholder="z. B. Bitte speichert eure Arbeit und kommt in den Kreis."></textarea></label>
      <div class="live-quick">${LIVE_QUICK.map(([g, qs]) => `<div class="lq-g"><b>${g}</b><div class="lq-l">${qs.map(q => `<button type="button" class="btn small" data-live-q="${esc(q)}" title="Antippen: in das Feld übernehmen. Doppelt antippen: gleich senden">${esc(q)}</button>`).join("")}</div></div>`).join("")}</div>
      <div class="row"><button type="button" class="btn primary" data-live-send>💬 gLiTCh sagt es allen</button>${L.msg ? `<button type="button" class="btn" data-live-clear>Nachricht ausblenden</button>` : ""}</div>
      ${L.msg ? `<p class="live-cur">Gerade sichtbar: «${esc(L.msg)}»</p>` : ""}</section>`;
  }
  function bindLivePanel(c) {
    const set = async (patch, msg) => {
      const live = Object.assign({}, (c.settings || {}).live || {}, patch), settings = Object.assign({}, c.settings || {}, { live });
      try { await S.be.saveClassSettings(c.id, settings); c.settings = settings; if (LP.cur && LP.cur.id === c.id) LP.cur.settings = settings; toast(msg, "star"); const y = window.scrollY; await render(); window.scrollTo(0, y); }
      catch (err) { toast(err.message, "err", 5000); }
    };
    const L = () => (c.settings || {}).live || {};
    $$("[data-relmode]").forEach(b => b.onclick = () => { const m = b.dataset.relmode === "code" ? "" : b.dataset.relmode; if (m === (L().mode || "")) return;
      const patch = { mode: m }; if (m === "qr" && !L().qrs) patch.qrs = relNewSecret();
      set(patch, m === "device" ? "Freigabe jetzt über dein Gerät. Lass diese Seite (oder eine andere im Lehrpersonen-Bereich) offen." : m === "qr" ? "Freigabe jetzt mit dem QR-Code. Drucke ihn unten aus." : m === "auto" ? "Module laufen jetzt ohne Freigabe: Nach jeder Etappe geht es automatisch weiter." : "Freigabe jetzt wieder mit dem Code."); });
    const qrEl = $("#qrToday");
    if (qrEl && L().qrs) loadVendor("qrcode", "qrcode").then(() => { qrEl.innerHTML = qrSvg(relQrText(L().qrs, relDay()), 6); }).catch(() => { qrEl.textContent = "QR-Code konnte nicht geladen werden."; });
    $$("[data-qrprint]").forEach(b => b.onclick = () => {
      const k = b.dataset.qrprint, days = k === "today" ? [relDay()] : k === "day" ? [$("#qrDay").value || relDay()] : (() => { const d = new Date(), wd = d.getDay(), off = wd === 6 ? -2 : wd === 0 ? -1 : (wd + 6) % 7; d.setDate(d.getDate() - off); return [0, 1, 2, 3, 4].map(i => { const x = new Date(d); x.setDate(d.getDate() + i); return relDay(x); }); })();
      qrPrint(c, L().qrs, days);
    });
    const qn = $("[data-qrnew]"); if (qn) qn.onclick = () => { if (LP.confirm !== "qrnew") { LP.confirm = "qrnew"; return render(); } LP.confirm = null; set({ qrs: relNewSecret() }, "Neuer QR-Code erzeugt. Drucke ihn neu aus."); };
    $$("[data-live-pause]").forEach(b => b.onclick = () => set(L().pause ? { pause: false, pauseAt: 0 } : { pause: true, pauseAt: Date.now() }, L().pause ? "Pause beendet. Es geht weiter!" : "Die Klasse ist pausiert."));
    $$("[data-live-q]").forEach(b => { b.onclick = () => { const t = $("#liveMsg"); if (t) { t.value = b.dataset.liveQ; t.focus(); } };
      b.ondblclick = () => set({ msg: b.dataset.liveQ, msgAt: Date.now() }, "gLiTCh zeigt die Nachricht allen."); });
    $$("[data-live-send]").forEach(b => b.onclick = () => { const v = ($("#liveMsg") || {}).value || ""; if (!v.trim()) { toast("Schreib zuerst eine Nachricht."); return; } set({ msg: v.trim().slice(0, 200), msgAt: Date.now() }, "gLiTCh zeigt die Nachricht allen."); });
    $$("[data-live-clear]").forEach(b => b.onclick = () => set({ msg: "", msgAt: Date.now() }, "Nachricht ausgeblendet."));
  }
  /* ---------- Wer macht was? (Lehrperson) ---------- */
  const agoTxt = ms => ms < 60000 ? "gerade eben" : ms < 3600000 ? `vor ${Math.round(ms / 60000)} Min.` : "länger her";
  function whoNowHTML(rows) {
    const kids = LP.kids.filter(k => !k.is_teacher), by = Object.fromEntries((rows || []).map(r => [r.student_id, r.now]));
    const nameOf = id => (kids.find(k => k.id === id) || {}).first_name;
    const leadOf = {}; kids.forEach(k => { const n = by[k.id]; if (n && Date.now() - n.at < 120000) (n.team || []).forEach(t => { const tk = kids.find(x => x.first_name === t); if (tk) leadOf[tk.id] = k.id; }); });
    const info = k => { const n = by[k.id], lead = leadOf[k.id] && by[leadOf[k.id]];
      if (lead) return { on: true, ...lead, team: [nameOf(leadOf[k.id])].concat((lead.team || []).filter(t => t !== k.first_name)), via: true };
      if (!n) return { on: false }; return Object.assign({ on: Date.now() - n.at < 120000 }, n); };
    const list = kids.map(k => ({ k, i: info(k) }));
    const groups = {}; list.filter(x => x.i.on && x.i.t === "m").forEach(x => { (groups[x.i.mid || x.i.n] = groups[x.i.mid || x.i.n] || { n: x.i.n, sub: x.i.sub, kids: [] }).kids.push(x.k.first_name); });
    const when = ts => { const d = new Date(ts), today = new Date().toDateString() === d.toDateString();
      return (today ? "heute" : d.toLocaleDateString("de-CH", { weekday: "short", day: "2-digit", month: "2-digit" })) + ", " + d.toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" }); };
    /* Fortschritt in den Bausteinen des Moduls, in dem das Kind gerade ist */
    const bausteine = (kid, mid) => { const m = mid && H.modules.find(x => x.id === mid); if (!m || !m.activities || !m.activities.length || m.noStars) return "";
      const done = lpStatOf(LP.prog, kid, m) === "fertig";
      const acts = m.activities.filter(x => !x.legacy).map((x, n) => { const v = (LP.prog.find(p => p.student_id === kid && p.module_id === m.id && p.activity_id === x.id) || {}).stars || 0, mx = x.maxStars || 0;
        return { n: n + 1, t: x.title || `Baustein ${n + 1}`, v: done ? mx || v : v, mx, full: done || (mx ? v >= mx : v > 0) }; });
      const cur = acts.find(a => !a.full) || null, sum = acts.reduce((a, x) => a + Math.min(x.v, x.mx || x.v), 0), max = acts.reduce((a, x) => a + x.mx, 0);
      return `<div class="who-bs" aria-label="Fortschritt in ${esc(m.title)}">${acts.map(a => `<span class="who-b${a.full ? " done" : a === cur ? " cur" : a.v ? " part" : ""}" title="${esc(a.t)}: ${a.v}${a.mx ? " von " + a.mx : ""} ★">${a.n}</span>`).join("")}
        <span class="who-bt">${cur ? `Baustein ${cur.n} von ${acts.length}: «${esc(cur.t)}»${cur.mx ? ` · ★ ${cur.v}/${cur.mx}` : ""}` : `alle ${acts.length} Bausteine geschafft ✓`}${max ? ` <small>(Modul ★ ${sum}/${max})</small>` : ""}</span></div>`; };
    const placeTxt = i => i.t === "m" ? `<b>${esc(i.n)}</b>${i.sub ? ` <small>${esc(i.sub)}</small>` : ""}` : i.t === "s" ? `Fach ${esc(i.n)}` : i.t === "t" ? `Thema ${esc(i.n)}` : "Startseite / Zimmer";
    return `${Object.keys(groups).length ? `<div class="who-groups">${Object.values(groups).map(g => `<span class="who-g">🧩 <b>${esc(g.n)}</b>: ${g.kids.map(esc).join(", ")}</span>`).join("")}</div>` : ""}
      <div class="who-list">${list.map(({ k, i }) => `<div class="who-row ${i.on ? "on" : "off"}"><span class="who-dot" aria-hidden="true"></span>${gl("normal", k.color, "still")}<span class="who-n">${esc(k.first_name)}</span>
        <span class="who-p">${i.on ? placeTxt(i) : i.at ? `zuletzt ${agoTxt(Date.now() - i.at)}` : "nicht angemeldet"}</span>
        <span class="who-t">${i.on && i.team && i.team.length ? `👥 mit ${i.team.map(esc).join(", ")}` : i.on ? "allein" : ""}</span>
        <div class="who-x"><span class="who-l">🔑 ${i.login ? `Letzte Anmeldung: ${when(i.login)}` : i.at ? `Zuletzt aktiv: ${when(i.at)}` : "Keine Anmeldung erfasst"}</span>${i.on && i.t === "m" ? bausteine(k.id, i.mid) : ""}</div></div>`).join("")}</div>
      <p class="hint" style="margin-top:8px">Aktualisiert sich alle 10 Sekunden. Grün = gerade aktiv (in den letzten 2 Minuten).</p>`;
  }
  let whoTimer = null;
  function bindWho() {
    clearInterval(whoTimer);
    const load = async () => { const el = $("#whoNow"); if (!el) { clearInterval(whoTimer); return; }
      try { const [rows, prog] = await Promise.all([S.be.classNow(LP.kids.map(k => k.id)), LP.cur ? S.be.classProgress(LP.cur.id).catch(() => null) : null]); if (prog) LP.prog = prog; el.innerHTML = whoNowHTML(rows); } catch (e) { el.innerHTML = `<p class="hint">Konnte nicht laden: ${esc(e.message)}</p>`; } };
    if ($("#whoNow")) { load(); whoTimer = setInterval(load, 10000); }
  }

  /* Kinder-Seite: alle 5 Sekunden nachfragen, Pause-Bildschirm und Sprechblase zeigen */
  const LIVE = { t: null, tok: null, shown: "", closed: "" };
  function liveEnsure() {
    const want = S.me && S.token && !isLP() && S.be && S.be.live && S.view && S.view.name !== "lp";   // der Lehrpersonen-Bereich wird nie pausiert
    if (!want) { if (LIVE.t) { clearInterval(LIVE.t); LIVE.t = null; LIVE.tok = null; liveApply({}); } return; }
    if (LIVE.t && LIVE.tok === S.token) return;
    clearInterval(LIVE.t); LIVE.tok = S.token;
    const tick = async () => { if (!S.me || S.token !== LIVE.tok) return; try { presenceBeat(); } catch (e) { /* egal */ } try { liveApply(await S.be.live(S.token) || {}); } catch (e) { /* nächstes Mal */ } };
    tick(); LIVE.t = setInterval(tick, 5000);
  }
  /* Wieder im Vordergrund (z. B. Web-App auf dem iPad): sofort nachfragen */
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && LIVE.t && S.me) S.be.live(S.token).then(L => liveApply(L || {})).catch(() => {}); });
  /* Neue Version online? Auf Übersichtsseiten gleich neu laden, in Modulen einen Hinweis zeigen (nichts geht verloren) */
  let verBanner = null;
  async function checkVersion() {
    if (!window.GL_V || !navigator.onLine) return;
    try {
      const h = await fetch("index.html?check=" + Date.now(), { cache: "no-store" }).then(r => r.ok ? r.text() : "");
      const v = (h.match(/window\.GL_V = "(\w+)"/) || [])[1]; if (!v || v === window.GL_V) return;
      const calm = !S.view || ["home", "names", "subject", "theme", "gate", "code"].includes(S.view.name);
      if (calm && !document.getElementById("livePause")) { location.reload(); return; }
      if (verBanner) return;
      verBanner = document.createElement("button"); verBanner.type = "button"; verBanner.className = "ver-banner";
      verBanner.textContent = "✨ Neue Version vom Glitchlab. Hier tippen zum Aktualisieren.";
      verBanner.onclick = () => location.reload(); document.body.appendChild(verBanner);
    } catch (e) { /* offline */ }
  }
  setInterval(checkVersion, 120000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checkVersion(); });
  /* =================================================================
     Freigabe über das Lehrpersonen-Gerät
     Kind: Glitchlab findet die Code-Felder in Lab, Spielen und eigenen Modulen, blendet sie aus und schickt eine Anfrage.
     Lehrperson: Pop-up mit Namen und Lernstand, «Weiter» oder «Wiederholen» plus Kommentar.
     Antwort: in den Klassen-Einstellungen (live.ans), die Kinder fragen sie alle 5 Sekunden ab.
     ================================================================= */
  const REL = { t: null, req: null, el: null, kind: null };
  /* Module ohne Freigabe: Thema oder Modul mit «noGate» (z. B. Deutsch · Gespräche führen) gehen immer automatisch weiter */
  const relNoGate = () => { if (!S.view || S.view.name !== "module") return false; const m = H.modules.find(x => x.id === S.view.id); if (!m) return false; const th = H.themes.find(x => x.id === m.theme); return !!(m.noGate || (th && th.noGate)); };
  const relMode = () => !(S.me && S.token && !isLP() && S.view && S.view.name !== "lp") ? "" : relNoGate() ? "auto" : (S.live && ["device", "qr", "auto"].includes(S.live.mode)) ? S.live.mode : "";
  /* QR-Code des Tages: gleich für den ganzen Tag, ändert sich jede Nacht. Aus dem Geheimwort der Klasse (live.qrs) und dem Datum */
  const relDay = (d = new Date()) => d.toLocaleDateString("sv-SE");   // JJJJ-MM-TT, lokale Zeit
  function relDayCode(secret, day) {
    const s = `glitchlab|${secret}|${day}`; let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let n = (h2 >>> 0) * 4294967296 + (h1 >>> 0), out = "";
    for (let i = 0; i < 6; i++) { out += A[n % 32]; n = Math.floor(n / 32); } return out;
  }
  const relQrText = (secret, day) => `GLITCHLAB-FREIGABE ${day} ${relDayCode(secret, day)}`;
  const relNewSecret = () => Array.from({ length: 16 }, () => "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 32)]).join("");
  const dayLong = day => new Date(day + "T12:00:00").toLocaleDateString("de-CH", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  function loadVendor(name, global) { if (window[global]) return Promise.resolve(window[global]);
    return new Promise((res, rej) => { const s = document.createElement("script"); s.src = `js/vendor/${name}.js?v=${window.GL_V || 1}`; s.onload = () => window[global] ? res(window[global]) : rej(new Error("Laden fehlgeschlagen")); s.onerror = () => rej(new Error("Laden fehlgeschlagen")); document.head.appendChild(s); }); }
  const REL_KINDS = [
    { k: "kp", sel: '.kp[data-kp]:not([data-kp="ptCodeIn"])', box: el => el.closest(".pt-dlg, .dlg-box, .sp-in, [role=dialog]") || el.parentElement },
    { k: "game", sel: ".pin#gpin", box: el => el.closest(".splash") || el.parentElement },
    { k: "ed", sel: ".dlg .pin .pin-pad", box: el => el.closest(".dlg") || el.parentElement, hideEl: el => el.closest(".pin") }
  ];
  function relDocs(doc, out) { out.push(doc); doc.querySelectorAll("iframe").forEach(f => { try { if (f.contentDocument && f.contentDocument.body) relDocs(f.contentDocument, out); } catch (e) { /* fremde Seite */ } }); return out; }
  const relTxt = el => (el ? el.textContent : "").replace(/\s+/g, " ").trim();
  function relReport(box) {
    const title = relTxt(box.querySelector("h2, h3, .sp-title")).slice(0, 120), lines = [];
    box.querySelectorAll("li").forEach(li => { if (lines.length < 14 && !li.closest(".kp, .pin, .pin-grid")) lines.push({ t: relTxt(li).replace(/^[✓·]\s*/, "").slice(0, 200), s: li.classList.contains("ok") ? "ok" : li.classList.contains("no") ? "no" : "" }); });
    box.querySelectorAll("tr").forEach(tr => { if (lines.length < 14) { const ch = tr.querySelector(".gs-chip"); lines.push({ k: relTxt(tr.querySelector("th")).slice(0, 60), t: relTxt(tr.querySelector("td")).slice(0, 220), s: ch ? (ch.classList.contains("ok") ? "ok" : ch.classList.contains("no") ? "no" : "mid") : "" }); } });
    const extra = [...box.querySelectorAll(".gs-name, .gs-ask, .bubble p, .sp-check, .sp-death")].map(relTxt).filter(Boolean);
    const sum = [...box.querySelectorAll(":scope > p, .pt-dlg > p")].map(relTxt).filter(x => x && !/Code eingeben|Lehrperson:/.test(x));
    return { title, lines, info: extra.concat(sum).slice(0, 5).map(x => x.slice(0, 260)) };
  }
  function relStatusBox(doc, waiting) {
    const d = doc.createElement("div"); d.className = "glrel";
    d.setAttribute("style", "margin:12px auto;padding:14px 16px;border-radius:14px;border:2px dashed #8B5CFF;background:rgba(139,92,255,.10);text-align:center;font:600 16px/1.4 system-ui,sans-serif;color:inherit;max-width:440px");
    d.innerHTML = `<div style="font-size:34px;line-height:1" aria-hidden="true">📲</div><p style="margin:8px 0 4px"><b>${waiting ? "Anfrage ist bei deiner Lehrperson." : "Anfrage wird gesendet …"}</b></p><p style="margin:0;font-weight:400;opacity:.85">Sie sieht eure Arbeit auf ihrem Gerät und entscheidet. Bleib auf dieser Seite, es geht gleich weiter.</p>
      <p data-relwait style="margin:8px 0 0;font-size:13px;opacity:.7" aria-live="polite"></p>`;
    return d;
  }
  function relRestore(el) { if (!el) return; const h = el.__relHide || el; h.style.display = ""; if (el.__relBox) el.__relBox.remove(); delete el.__relBox; delete el.dataset.rel; }
  function relClear() { if (REL.req) { REL.req = null; saveExtras({ rel: null }); } REL.el = null; REL.kind = null; REL.lost = 0; }
  function relScan() {
    const mode = relMode();
    const docs = S.me ? relDocs(document, []) : [document];
    docs.forEach(d => d.querySelectorAll("[data-rel]").forEach(el => { if (el.dataset.rel !== mode) relRestore(el); }));   // Art gewechselt: zurück wie vorher
    if (mode !== "device" && REL.req) relClear();
    if (!mode) return;
    if (mode === "auto") {   // Ohne Freigabe: die Freigabe-Stelle gibt sich gleich selbst frei
      for (const d of docs) for (const K of REL_KINDS) d.querySelectorAll(K.sel).forEach(el => {
        if (el.dataset.rel) return; el.dataset.rel = "auto";
        const hide = K.hideEl ? K.hideEl(el) : el; el.__relHide = hide; hide.style.display = "none";
        setTimeout(() => { if (el.isConnected) relAct(el, K.k, true); }, 400);
      });
      return;
    }
    if (mode === "qr") {
      for (const d of docs) for (const K of REL_KINDS) d.querySelectorAll(K.sel).forEach(el => {
        if (el.dataset.rel) return; el.dataset.rel = "qr";
        const hide = K.hideEl ? K.hideEl(el) : el; el.__relHide = hide; hide.style.display = "none";
        const box = relQrBox(d, el, K.k); hide.parentNode.insertBefore(box, hide.nextSibling); el.__relBox = box;
      });
      return;
    }
    if (REL.el && !REL.el.isConnected) { if (!REL.lost) REL.lost = Date.now(); else if (Date.now() - REL.lost > 5000) { REL.lost = 0; relClear(); } }   // Fenster zu: Anfrage zurückziehen (kurz warten, die Seite zeichnet sich vielleicht nur neu)
    for (const d of docs) for (const K of REL_KINDS) d.querySelectorAll(K.sel).forEach(el => {
      if (el.dataset.rel) return;
      el.dataset.rel = "device"; const hide = K.hideEl ? K.hideEl(el) : el; el.__relHide = hide; hide.style.display = "none";
      const box = relStatusBox(d, false); hide.parentNode.insertBefore(box, hide.nextSibling); el.__relBox = box;
      if (REL.req && REL.el && REL.el.isConnected && REL.el !== el) return;
      if (REL.req && REL.lost && REL.kind === K.k) { REL.el = el; REL.lost = 0; box.querySelector("b").textContent = "Anfrage ist bei deiner Lehrperson."; return; }   // gleiche Stelle, nur neu gezeichnet
      const rep = relReport(K.box(el)), m = S.view.name === "module" ? H.modules.find(x => x.id === S.view.id) : null;
      REL.el = el; REL.kind = K.k;
      REL.req = { id: Math.random().toString(36).slice(2, 10), at: Date.now(), names: [S.me.student.first_name].concat(S.team.map(x => x.student.first_name)), mod: m ? m.title : "", mid: m ? m.id : "", title: rep.title, lines: rep.lines, info: rep.info };
      saveExtras({ rel: REL.req });
      setTimeout(() => { if (el.__relBox) el.__relBox.querySelector("b").textContent = "Anfrage ist bei deiner Lehrperson."; }, 1200);
    });
    if (REL.req && REL.el) {
      const w = REL.el.__relBox && REL.el.__relBox.querySelector("[data-relwait]"), s = Math.round((Date.now() - REL.req.at) / 1000);
      if (w) w.textContent = s < 60 ? "" : `Wartet seit ${Math.floor(s / 60)} Min.`;
      const a = ((S.live || {}).ans || {})[REL.req.id]; if (a && REL.el.isConnected) relAnswer(a);
    }
  }
  function relAnswer(a) {
    const el = REL.el, kind = REL.kind;
    relClear(); relAct(el, kind, a.ok);
    relMsg(a.ok, a.c, a.by || "Deine Lehrperson");
  }
  /* Die Freigabe-Stelle selbst bedienen: Code eintippen (weiter) oder schliessen bzw. Stufe wiederholen */
  function relAct(el, kind, ok) {
    const doc = el.ownerDocument, code = mainCode();
    try {
      if (ok) {
        if (kind === "kp") { const inp = el.querySelector("input"); inp.value = code; const sel = el.dataset.kpOk;
          if (sel) { const b = doc.querySelector(sel); if (b) b.click(); } else { const f = el.closest("form"); if (f) { if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true })); } } }
        else if (kind === "game") { [...code].forEach(d => { const b = el.querySelector(`[data-d="${d}"]`); if (b) b.click(); }); }
        else if (kind === "ed") { [...code].forEach(d => { const b = el.querySelector(`[data-pn="${d}"]`); if (b) b.click(); }); const ok = el.querySelector('[data-pn="ok"]'); if (ok) ok.click(); }
      } else {
        relRestore(el);
        if (kind === "kp") { const bx = el.closest(".pt-dlg, .dlg-box, .sp-in, [role=dialog]") || doc; const c = bx.querySelector('[data-close-dlg], [data-close-splash], .sp-back, [data-ge="pres-close"], [data-fn="pres-close"], [data-ki="pres-close"]') || doc.querySelector("[data-close-splash], .sp-back"); if (c) c.click(); }
        else if (kind === "game") { const b = doc.querySelector('[data-a="gredo"]'); if (b) b.click(); }
        else if (kind === "ed") { const b = (el.closest(".dlg") || doc).querySelector("[data-x]"); if (b) b.click(); }
      }
    } catch (e) { console.error(e); }
  }
  /* ---------- QR-Code: Kasten an der Freigabe-Stelle und Kamera ---------- */
  function relQrBox(doc, el, kind) {
    const d = doc.createElement("div"); d.className = "glrel";
    d.setAttribute("style", "margin:12px auto;padding:14px 16px;border-radius:14px;border:2px dashed #00B8D4;background:rgba(0,229,255,.08);text-align:center;font:600 16px/1.4 system-ui,sans-serif;color:inherit;max-width:440px");
    d.innerHTML = `<div style="font-size:34px;line-height:1" aria-hidden="true">📷</div><p style="margin:8px 0 4px"><b>QR-Code der Lehrperson scannen</b></p><p style="margin:0 0 10px;font-weight:400;opacity:.85">Zeigt eure Arbeit eurer Lehrperson. Dann scannt ihr den QR-Code von heute und es geht weiter.</p>
      <button type="button" data-qrscan style="font:700 18px system-ui,sans-serif;padding:12px 20px;border-radius:12px;border:0;background:#00B8D4;color:#fff;cursor:pointer">📷 QR-Code scannen</button>
      <details style="margin-top:10px;font-weight:400"><summary style="cursor:pointer;font-size:14px;opacity:.85">Kamera geht nicht? Code eintippen</summary>
        <form data-qrform style="display:flex;gap:6px;justify-content:center;margin-top:8px"><input data-qrin maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="z. B. K7QH2M" aria-label="Code unter dem QR-Code" style="font:700 18px ui-monospace,Menlo,monospace;letter-spacing:.15em;width:9em;padding:8px;border-radius:10px;border:2px solid #00B8D4;text-transform:uppercase"><button type="submit" style="font:700 16px system-ui,sans-serif;padding:8px 14px;border-radius:10px;border:0;background:#00B8D4;color:#fff">OK</button></form></details>
      <p data-qrerr role="alert" style="margin:8px 0 0;color:#e74c3c;min-height:1em"></p>`;
    const err = m => { d.querySelector("[data-qrerr]").textContent = m; };
    const check = txt => { const r = relQrCheck(txt); if (r === true) { relAct(el, kind, true); relMsg(true, "", "", "Der QR-Code stimmt. Der nächste Teil ist frei."); } else err(r); return r === true; };
    d.querySelector("[data-qrscan]").onclick = async () => { err(""); const txt = await relScanner(); if (txt != null) check(txt); };
    d.querySelector("[data-qrform]").onsubmit = e => { e.preventDefault(); const v = d.querySelector("[data-qrin]").value.trim(); if (v) check(v); };
    return d;
  }
  function relQrCheck(txt) {
    const secret = (S.live || {}).qrs; if (!secret) return "Deine Lehrperson hat noch keinen QR-Code eingerichtet.";
    const t = String(txt || "").trim().toUpperCase(), today = relDay(), want = relDayCode(secret, today);
    const day = (t.match(/(\d{4}-\d{2}-\d{2})/) || [])[1], code = (t.match(/([A-Z0-9]{6})\s*$/) || [])[1];
    if (/GLITCHLAB/.test(t) && day && day !== today) return `Dieser QR-Code gilt am ${new Date(day + "T12:00:00").toLocaleDateString("de-CH")}. Heute braucht es den QR-Code von heute.`;
    if (code === want) return true;
    if (/GLITCHLAB/.test(t)) return "Dieser QR-Code gehört zu einer anderen Klasse oder ist nicht mehr gültig.";
    return t.length === 6 ? "Der Code stimmt nicht. Schau nochmals genau hin." : "Das ist kein Glitchlab-QR-Code.";
  }
  /* Kamera öffnen und QR-Code lesen. Gibt den Text zurück oder null (abgebrochen) */
  function relScanner() {
    return new Promise(resolve => {
      const ov = document.createElement("div"); ov.className = "qr-scan"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "QR-Code scannen");
      ov.innerHTML = `<div class="qr-scan-in"><h2>📷 QR-Code scannen</h2><div class="qr-vid"><video playsinline muted></video><span class="qr-frame" aria-hidden="true"></span></div>
        <p class="qr-st" aria-live="polite">Kamera startet …</p><button type="button" class="btn" data-qrclose>Abbrechen</button></div>`;
      document.body.appendChild(ov);
      const video = ov.querySelector("video"), st = ov.querySelector(".qr-st"); let stream = null, done = false, timer = null;
      const finish = v => { if (done) return; done = true; clearTimeout(timer); if (stream) stream.getTracks().forEach(t => t.stop()); ov.remove(); resolve(v); };
      ov.querySelector("[data-qrclose]").onclick = () => finish(null);
      (async () => {
        try {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("nocam");
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
          if (done) { stream.getTracks().forEach(t => t.stop()); return; }
          video.srcObject = stream; await video.play().catch(() => {});
          st.textContent = "Halte den QR-Code in das Viereck.";
          let detector = null;
          try { if ("BarcodeDetector" in window && (await BarcodeDetector.getSupportedFormats()).includes("qr_code")) detector = new BarcodeDetector({ formats: ["qr_code"] }); } catch (e) { detector = null; }
          const jsQR = detector ? null : await loadVendor("jsQR", "jsQR");
          const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });
          const tick = async () => {
            if (done) return;
            try {
              if (video.readyState >= 2 && video.videoWidth) {
                if (detector) { const r = await detector.detect(video); if (r && r[0] && r[0].rawValue) return finish(r[0].rawValue); }
                else { const k = Math.min(1, 640 / video.videoWidth); cv.width = Math.round(video.videoWidth * k); cv.height = Math.round(video.videoHeight * k);
                  cx.drawImage(video, 0, 0, cv.width, cv.height); const img = cx.getImageData(0, 0, cv.width, cv.height), r = jsQR(img.data, cv.width, cv.height, { inversionAttempts: "dontInvert" }); if (r && r.data) return finish(r.data); }
              }
            } catch (e) { /* weiter versuchen */ }
            timer = setTimeout(tick, 180);
          };
          tick();
        } catch (e) {
          st.textContent = /NotAllowed|Permission/i.test(e && e.name || "") ? "Die Kamera ist nicht erlaubt. Erlaube sie in den Einstellungen oder tippe den Code unter dem QR-Code ein." : "Die Kamera geht hier nicht. Tippe den Code unter dem QR-Code ein.";
        }
      })();
    });
  }
  function relMsg(ok, c, by, txt) {
    let ov = document.getElementById("relMsg"); if (ov) ov.remove();
    ov = document.createElement("div"); ov.id = "relMsg"; ov.className = "rel-msg"; ov.setAttribute("role", "alertdialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "relMsgT");
    ov.innerHTML = `<div class="rel-msg-in ${ok ? "ok" : "redo"}"><div class="rel-msg-g">${G.svg(ok ? "love" : "wink", "#8B5CFF", { outfit: outfitOf() })}</div>
      <div><h2 id="relMsgT">${ok ? "Freigegeben! Weiter geht's 🎉" : "Nochmals üben ↺"}</h2>
      <p>${txt ? esc(txt) : ok ? "Deine Lehrperson hat eure Arbeit angeschaut und den nächsten Teil freigegeben." : "Deine Lehrperson möchte, dass ihr diesen Teil nochmals anschaut und verbessert."}</p>
      ${c ? `<div class="rel-msg-c"><b>${esc(by)} schreibt:</b><p>«${esc(c)}»</p></div>` : ""}
      <button type="button" class="btn primary" data-relmsg-ok>${ok ? "Super, weiter!" : "Okay, wir verbessern"}</button></div></div>`;
    document.body.appendChild(ov); ov.querySelector("[data-relmsg-ok]").onclick = () => ov.remove(); ov.querySelector("[data-relmsg-ok]").focus();
  }
  setInterval(() => { try { relScan(); } catch (e) { /* nächstes Mal */ } }, 1200);

  /* ---------- Lehrperson: Pop-up auf jeder Seite des Lehrpersonen-Bereichs ---------- */
  const REL_TPL = [
    ["👍 Lob", ["Super gemacht, weiter so!", "Ihr habt sehr genau und sorgfältig gearbeitet.", "Tolle Zusammenarbeit im Team!", "Eure Präsentation war klar und gut verständlich."]],
    ["➡️ Weiter mit Tipp", ["Gut! Achtet im nächsten Teil besonders auf die Rechtschreibung.", "Weiter so! Lest die Aufgaben im nächsten Teil ganz genau.", "Stark! Versucht im nächsten Level, eure Antworten zu begründen.", "Gut gemacht! Teilt die Arbeit im Team fairer auf."]],
    ["↺ Wiederholen", ["Schaut euch die Punkte mit · nochmals genau an.", "Ihr seid fast da! Ergänzt noch die fehlenden Punkte.", "Lest die Aufgabe nochmals in Ruhe durch.", "Kontrolliert eure Antworten, bevor ihr wieder schickt.", "Holt euch Hilfe bei «gLiTCh erklärt» oder fragt ein anderes Team."]]
  ];
  const RELLP = { t: null, list: [], key: "", snooze: {}, busy: false };
  async function relLpPoll() {
    const kidLP = !!(S.me && S.token && isLP() && S.view && S.view.name !== "lp" && S.be && S.be.relKid);   // gelbes Lehrpersonen-gLiTCh in der Kinder-Ansicht
    const want = kidLP || (S.view && S.view.name === "lp" && LP.who && S.be && S.be.relRequests);
    if (!want) { const p = document.getElementById("relPop"); if (p) p.remove(); RELLP.key = ""; return; }
    if (RELLP.busy) return; RELLP.busy = true;
    try {
      let reqs, classes;
      if (kidLP) { const d = await S.be.relKid(S.token) || {}, c = d.cls || {}; classes = c.id ? [{ id: c.id, name: c.name, settings: { live: c.live || {} }, viaKid: true }] : []; reqs = (d.reqs || []).map(r => Object.assign({ class_id: c.id }, r)); }
      else [reqs, classes] = await Promise.all([S.be.relRequests(), S.be.listClasses()]);
      const byId = Object.fromEntries(classes.map(c => [c.id, c])), now = Date.now();
      RELLP.list = reqs.filter(r => { const c = byId[r.class_id], L = c && (c.settings || {}).live || {};
        return c && L.mode === "device" && r.rel && r.rel.id && !(L.ans || {})[r.rel.id] && now - (r.rel.at || 0) < 3600000 && !(RELLP.snooze[r.rel.id] > now); })
        .map(r => Object.assign({ cls: byId[r.class_id] }, r)).sort((a, b) => a.rel.at - b.rel.at);
      relLpShow();
    } catch (e) { /* nächstes Mal */ } finally { RELLP.busy = false; }
  }
  function relLpShow() {
    const key = RELLP.list.map(r => r.rel.id).join(",");
    let pop = document.getElementById("relPop");
    if (!RELLP.list.length) { if (pop) pop.remove(); RELLP.key = ""; return; }
    if (pop && key === RELLP.key) return;
    const r = RELLP.list[0], q = r.rel, ago = Math.max(0, Math.round((Date.now() - q.at) / 60000));
    if (pop && pop.dataset.rid === q.id) { const m = pop.querySelector(".rel-more"); if (m) m.textContent = RELLP.list.length > 1 ? `+${RELLP.list.length - 1} warten` : ""; RELLP.key = key; return; }
    RELLP.key = key; if (pop) pop.remove();
    const chip = s => s === "ok" ? `<span class="rel-s ok">✓</span>` : s === "no" ? `<span class="rel-s no">✗</span>` : s === "mid" ? `<span class="rel-s mid">~</span>` : `<span class="rel-s">·</span>`;
    pop = document.createElement("div"); pop.id = "relPop"; pop.className = "rel-pop-ov"; pop.dataset.rid = q.id;
    pop.innerHTML = `<div class="rel-pop" role="dialog" aria-modal="true" aria-labelledby="relPopT">
      <div class="rel-head">${gl("cool", "#8B5CFF")}<div><span class="lp-badge">Freigabe gewünscht · ${esc(r.cls.name)}</span><h2 id="relPopT">${esc((q.names || []).join(" & "))}</h2>
        <p>${esc([q.mod, q.title].filter(Boolean).join(" · "))}${ago ? ` · wartet seit ${ago} Min.` : ""}</p></div><span class="rel-more">${RELLP.list.length > 1 ? `+${RELLP.list.length - 1} warten` : ""}</span></div>
      <div class="rel-report"><h3>📋 Lernstand</h3>
        ${(q.info || []).map(x => `<p class="rel-info">${esc(x)}</p>`).join("")}
        ${(q.lines || []).length ? `<ul>${q.lines.map(l => `<li>${chip(l.s)}<span>${l.k ? `<b>${esc(l.k)}:</b> ` : ""}${esc(l.t)}</span></li>`).join("")}</ul>` : `<p class="hint">Zu dieser Etappe gibt es keine Checkliste. Lass dir die Arbeit kurz zeigen oder entscheide direkt.</p>`}
      </div>
      <label class="f" for="relC">Kommentar an ${esc((q.names || []).length > 1 ? "die Kinder" : (q.names || [""])[0])} (freiwillig)<textarea class="input" id="relC" rows="2" maxlength="240" placeholder="z. B. Super gemacht, weiter so!"></textarea></label>
      <div class="rel-tpl">${REL_TPL.map(([g, xs]) => `<div class="lq-g"><b>${g}</b><div class="lq-l">${xs.map(x => `<button type="button" class="btn small" data-reltpl="${esc(x)}">${esc(x)}</button>`).join("")}</div></div>`).join("")}</div>
      <div class="row rel-act"><button type="button" class="btn primary rel-ok" data-relans="1">✅ Weiter ins nächste Level</button><button type="button" class="btn rel-redo" data-relans="0">↺ Baustein wiederholen</button><button type="button" class="btn small" data-rellater>Später</button></div></div>`;
    document.body.appendChild(pop);
    const ta = pop.querySelector("#relC");
    pop.querySelectorAll("[data-reltpl]").forEach(b => b.onclick = () => { const v = ta.value.trim(); ta.value = (v ? v + " " : "") + b.dataset.reltpl; ta.focus(); });
    pop.querySelector("[data-rellater]").onclick = () => { RELLP.snooze[q.id] = Date.now() + 90000; RELLP.list = RELLP.list.filter(x => x.rel.id !== q.id); relLpShow(); toast("Okay, das Fenster kommt in 90 Sekunden wieder."); };
    pop.querySelectorAll("[data-relans]").forEach(b => b.onclick = () => relLpAnswer(r, b.dataset.relans === "1", ta.value.trim()));
    try { const ac = new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.value = .05; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + .15); } catch (e) { /* ohne Ton */ }
  }
  async function relLpAnswer(r, ok, c) {
    const pop = document.getElementById("relPop"); pop && pop.querySelectorAll("button").forEach(b => b.disabled = true);
    try {
      if (r.cls.viaKid) {   // Kinder-Ansicht: über die Datenbank-Funktion für das Lehrpersonen-Konto
        await S.be.relKidAnswer(S.token, r.rel.id, { ok, c: String(c || "").slice(0, 240), at: Date.now(), by: CFG.TEACHER_NAME || "" });
        RELLP.list = RELLP.list.filter(x => x.rel.id !== r.rel.id); RELLP.key = ""; if (pop) pop.remove(); relLpShow();
        toast(ok ? `${(r.rel.names || []).join(" & ")}: freigegeben ✅` : `${(r.rel.names || []).join(" & ")}: wiederholen ↺`, "star"); return;
      }
      const fresh = (await S.be.listClasses()).find(x => x.id === r.cls.id) || r.cls, st = Object.assign({}, fresh.settings || {}), live = Object.assign({}, st.live || {}), now = Date.now();
      const ans = Object.fromEntries(Object.entries(live.ans || {}).filter(([, v]) => v && now - (v.at || 0) < 7200000));
      const me = LP.who && LP.who.email ? coTeachers(st).find(t => t.email === LP.who.email.toLowerCase()) : null;
      ans[r.rel.id] = { ok, c: String(c || "").slice(0, 240), at: now, by: me ? me.name : isOwner(fresh) ? (CFG.TEACHER_NAME || "") : "" };
      live.ans = ans; st.live = live;
      await S.be.saveClassSettings(fresh.id, st);
      LP.classes.forEach(x => { if (x.id === fresh.id) x.settings = st; }); if (LP.cur && LP.cur.id === fresh.id) LP.cur.settings = st;
      RELLP.list = RELLP.list.filter(x => x.rel.id !== r.rel.id); RELLP.key = ""; if (pop) pop.remove(); relLpShow();
      toast(ok ? `${(r.rel.names || []).join(" & ")}: freigegeben ✅` : `${(r.rel.names || []).join(" & ")}: wiederholen ↺`, "star");
    } catch (err) { toast(err.message, "err", 6000); pop && pop.querySelectorAll("button").forEach(b => b.disabled = false); }
  }
  setInterval(relLpPoll, 4000);

  /* Wer macht was? Das Gerät meldet, wo das Kind gerade ist und mit wem (höchstens alle 30 Sekunden, sofort bei Wechsel) */
  const PRES = { key: "", at: 0 };
  function presenceBeat() {
    if (!S.me || !S.token || isLP() || !S.view || S.view.name === "lp") return;
    const v = S.view, m = v.name === "module" ? H.modules.find(x => x.id === v.id) : null;
    const where = m ? { t: "m", n: m.title, sub: (H.subjects.find(x => x.id === m.subject) || {}).short || "" }
      : v.name === "subject" ? { t: "s", n: (H.subjects.find(x => x.id === v.id) || {}).name || "" }
      : v.name === "theme" ? { t: "t", n: (H.themes.find(x => x.id === v.id) || {}).title || "" } : { t: "h", n: "Startseite und Zimmer" };
    const team = S.team.map(t => t.student.first_name), key = JSON.stringify([where, team]);
    if (key === PRES.key && Date.now() - PRES.at < 30000) return;
    PRES.key = key; PRES.at = Date.now();
    const login = store.get("glhub.loginAt", 0); if (login) S.me.extras = Object.assign({}, S.me.extras, { login });
    saveExtras({ now: Object.assign({ at: Date.now(), team, mid: m ? m.id : "", login }, where) });
  }
  function liveApply(L) {
    S.live = L || {};
    giftCheck(S.live).catch(() => {});
    let ov = document.getElementById("livePause");
    if (L.pause && !ov) {
      ov = document.createElement("div"); ov.id = "livePause"; ov.className = "live-pause"; ov.setAttribute("role", "alertdialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Pause");
      ov.innerHTML = `<div class="lpz-box"><div class="lpz-g glitch">${G.svg("cool", "#8B5CFF", { outfit: outfitOf() })}</div><h2>⏸ Pause!</h2><p>Hände weg vom Gerät und schau nach vorne zur Lehrperson. 👀</p><p class="lpz-sub">Es geht gleich weiter.</p></div>`;
      document.body.appendChild(ov); try { document.activeElement && document.activeElement.blur(); } catch (e) { /* egal */ }
    } else if (!L.pause && ov && !ov.classList.contains("out")) { ov.classList.add("out"); setTimeout(() => ov.remove(), 400); }
    const msg = String(L.msg || "").trim(), key = msg ? String(L.msgAt || "") + "|" + msg : "";
    let mb = document.getElementById("liveBubble");
    if (!key || key === LIVE.closed) { if (mb) mb.remove(); LIVE.shown = ""; return; }
    if (key === LIVE.shown && mb) return;
    if (mb) mb.remove();
    mb = document.createElement("div"); mb.id = "liveBubble"; mb.className = "live-bubble"; mb.setAttribute("role", "alert");
    mb.innerHTML = `<div class="lb-g glitch">${G.svg("happy", "#8B5CFF", { outfit: outfitOf() })}</div><div class="lb-say"><small>📢 gLiTCh sagt im Auftrag ${esc(CFG.TEACHER_NAME_DATIV || "der Lehrperson")}:</small><p>${esc(msg)}</p><button type="button" class="btn small primary" data-lb-ok>OK, verstanden 👍</button></div>`;
    document.body.appendChild(mb); LIVE.shown = key;
    mb.querySelector("[data-lb-ok]").onclick = () => { LIVE.closed = key; mb.classList.add("out"); setTimeout(() => mb.remove(), 300); };
    try { if (window.AudioContext || window.webkitAudioContext) { const ac = new (window.AudioContext || window.webkitAudioContext)(); [659, 880].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = "square"; o.frequency.value = f; g.gain.value = .04; o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + i * .12); o.stop(ac.currentTime + i * .12 + .1); }); } } catch (e) { /* ohne Ton */ }
  }

  function kidModsPanelHTML() {
    const kids = LP.kids.filter(k => !k.is_teacher);
    if (!kids.length) return "";
    if (LP.kidSel !== "__all" && !kids.some(k => k.id === LP.kidSel)) LP.kidSel = "__all";
    const ALL = LP.kidSel === "__all", k = ALL ? null : kids.find(x => x.id === LP.kidSel), targets = ALL ? kids : [k];
    const subjects = H.subjects.filter(sj => H.modules.some(m => m.subject === sj.id && !m.soon && !m.lpOnly));
    const row = m => {
      if (ALL) {
        const st = targets.map(x => ({ set: lpStatOf(LP.prog, x.id, m), cur: lpStatOf(LP.prog, x.id, m) || autoStat(LP.prog, x.id, m) })), nSet = st.filter(x => x.set).length;
        const cnt = v => st.filter(x => x.cur === v).length;
        return `<div class="km-r"><span class="acc-n"><b>${esc(m.title)}</b><small>${cnt("fertig")} von ${targets.length} abgeschlossen${nSet ? ` · bei ${nSet} von dir gesetzt` : " · automatisch"}</small></span>
        <span class="km-seg" role="group" aria-label="Status von ${esc(m.title)} für die ganze Klasse">${STATUS.map(([v, n]) => { const c = cnt(v), on = c === targets.length; return `<button type="button" class="km-b ${v}${on ? " on" : ""}${c && !on ? " part" : ""}" data-kstat="${esc(m.id)}" data-v="${v}" aria-pressed="${on}" title="Für alle ${targets.length} Kinder setzen">${n}${c && !on ? ` <em>${c}</em>` : ""}</button>`; }).join("")}</span>
        ${nSet ? `<button type="button" class="link km-x" data-kstat="${esc(m.id)}" data-v="" title="Für alle wieder automatisch">↺ automatisch</button>` : `<span class="km-x"></span>`}</div>`;
      }
      const set = lpStatOf(LP.prog, k.id, m), auto = autoStat(LP.prog, k.id, m), cur = set || auto, got = kidModStars(LP.prog, k.id, m);
      return `<div class="km-r"><span class="acc-n"><b>${esc(m.title)}</b><small>${H.openEnded(m) ? "★ " + got : got + " / " + H.maxStars(m) + " ★"} · ${set ? "von dir gesetzt" : "automatisch"}</small></span>
        <span class="km-seg" role="group" aria-label="Status von ${esc(m.title)}">${STATUS.map(([v, n]) => `<button type="button" class="km-b ${v}${cur === v ? " on" : ""}${cur === v && !set ? " auto" : ""}" data-kstat="${esc(m.id)}" data-v="${v}" aria-pressed="${cur === v}">${n}</button>`).join("")}</span>
        ${set ? `<button type="button" class="link km-x" data-kstat="${esc(m.id)}" data-v="" title="Wieder automatisch (so, wie das Kind gearbeitet hat)">↺ automatisch</button>` : `<span class="km-x"></span>`}</div>`; };
    return `<section class="panel" id="kidMods"><h2>Module pro Kind verwalten</h2>
      <p class="hint"><b>Offen:</b> noch nicht begonnen. <b>In Bearbeitung:</b> das Modul ist frei. <b>Abgeschlossen:</b> alle Belohnungen des Moduls, also alle Sterne (und damit die Level), alle Diplome und alles, was das Modul freischaltet (Outfits, Emotes, Zimmer). Mit «Ganze Klasse» setzt du es für alle Kinder auf einmal; die Zahl im Knopf zeigt, bei wie vielen es schon so ist. «↺ automatisch» nimmt deine Einstellung zurück. Die eigene Arbeit der Kinder bleibt immer erhalten.</p>
      <div class="km-kids" role="tablist" aria-label="Kind wählen"><button type="button" class="km-kid all${ALL ? " on" : ""}" data-ksel="__all" role="tab" aria-selected="${ALL}"><span class="km-allic" aria-hidden="true">👥</span><span>Ganze Klasse</span></button>${kids.map(x => `<button type="button" class="km-kid${!ALL && x.id === k.id ? " on" : ""}" data-ksel="${x.id}" role="tab" aria-selected="${!ALL && x.id === k.id}">${gl("normal", x.color, "still")}<span>${esc(x.first_name)}</span></button>`).join("")}</div>
      <div class="km-all row"><span class="hint" style="margin:0">Alles auf einmal für ${ALL ? "die ganze Klasse" : esc(k.first_name)}:</span><button type="button" class="btn small" data-kall="fertig">Alle Module abschliessen</button><button type="button" class="btn small" data-kall="">Alle automatisch</button></div>
      <div class="acc">${subjects.map(sj => `<div class="acc-s"><h3 style="--c:${sj.color}"><span>${esc(sj.short)}</span>${esc(sj.name)}</h3>
        ${H.themes.filter(t => t.subject === sj.id && H.modules.some(m => m.theme === t.id && !m.soon && !m.lpOnly)).map(t => `<div class="acc-t"><small>${esc(t.title)}</small>
          ${H.modules.filter(m => m.theme === t.id && !m.soon && !m.lpOnly && !m.alias && !m.noStars).map(row).join("")}</div>`).join("")}</div>`).join("")}</div></section>`;
  }
  function bindKidModsPanel() {
    const keep = async fn => { const y = window.scrollY; await fn(); await render(); window.scrollTo(0, y); };
    const targets = () => LP.kidSel === "__all" ? LP.kids.filter(x => !x.is_teacher) : LP.kids.filter(x => x.id === LP.kidSel);
    const who = () => LP.kidSel === "__all" ? "die ganze Klasse" : (targets()[0] || {}).first_name;
    $$("[data-ksel]").forEach(b => b.onclick = () => keep(async () => { LP.kidSel = b.dataset.ksel; }));
    $$("[data-kstat]").forEach(b => b.onclick = () => keep(async () => {
      const m = H.modules.find(x => x.id === b.dataset.kstat), v = b.dataset.v;
      try { for (const k of targets()) { if ((lpStatOf(LP.prog, k.id, m) || "") !== v) await S.be.setModStatus(k.id, m.id, v || null); }
        toast(v === "fertig" ? `«${m.title}» abgeschlossen für ${who()}: alle Belohnungen.` : v ? `«${m.title}» für ${who()}: ${STATUS.find(s => s[0] === v)[1]}.` : `«${m.title}» für ${who()} wieder automatisch.`);
      } catch (err) { toast(err.message, "err"); }
    }));
    $$("[data-kall]").forEach(b => b.onclick = () => keep(async () => {
      const v = b.dataset.kall;
      try { for (const k of targets()) for (const m of H.modules.filter(x => !x.soon && !x.lpOnly)) { if ((lpStatOf(LP.prog, k.id, m) || "") !== v) await S.be.setModStatus(k.id, m.id, v || null); }
        toast(v ? `Alle Module für ${who()} abgeschlossen.` : `Alle Module für ${who()} wieder automatisch.`);
      } catch (err) { toast(err.message, "err"); }
    }));
  }
  function accessPanelHTML(c) {
    const set = (c.settings && c.settings.mods) || {};
    const subjects = H.subjects.filter(sj => H.modules.some(m => m.subject === sj.id && !m.soon));
    return `<section class="panel"><div class="row" style="justify-content:space-between"><h2>Module für diese Klasse</h2>
        <span class="row"><button type="button" class="btn small" data-accall="offen">Alle offen</button><button type="button" class="btn small" data-accall="kette">Alle als Kette</button><button type="button" class="btn small" data-accall="">Alle Standard</button></span></div>
      <p class="hint">Mit ↑ ↓ verschiebst du Themen im Fach und Module im Thema. So sehen es die Kinder dieser Klasse. <b>Offen:</b> sofort frei. <b>Gesperrt:</b> die Kinder sehen das Modul, können es aber nicht öffnen. <b>Nach dem Modul davor:</b> frei, sobald das vorherige Modul im selben Thema geschafft ist (mindestens die Hälfte der Sterne). <b>Standard:</b> so, wie das Modul gebaut ist. Das Lehrpersonen-Konto sieht immer alles.</p>
      <div class="acc">${subjects.map(sj => `<div class="acc-s"><h3 style="--c:${sj.color}"><span>${esc(sj.short)}</span>${esc(sj.name)}</h3>
        ${(() => { const TL = sortThemes(H.themes.filter(t => t.subject === sj.id && H.modules.some(m => m.theme === t.id && !m.soon)), sj.id, c.settings); return TL.map((t, ti) => { const ML = sortMods(H.modules.filter(m => m.theme === t.id && !m.soon), t.id, c.settings); return `<div class="acc-t"><div class="acc-th"><small>${esc(t.title)}</small>${TL.length > 1 ? `<span class="mv"><button type="button" class="mv-b" data-tmv="${esc(sj.id)}|${esc(t.id)}|-1" ${ti ? "" : "disabled"} aria-label="Thema «${esc(t.title)}» nach oben">↑</button><button type="button" class="mv-b" data-tmv="${esc(sj.id)}|${esc(t.id)}|1" ${ti < TL.length - 1 ? "" : "disabled"} aria-label="Thema «${esc(t.title)}» nach unten">↓</button></span>` : ""}</div>
          ${ML.map((m, i) => `<div class="acc-r"><span class="acc-n"><b>${i + 1}. ${esc(m.title)}</b><small>${esc(stdTxt(m))}</small></span>${ML.length > 1 ? `<span class="mv"><button type="button" class="mv-b" data-mmv="${esc(t.id)}|${esc(m.id)}|-1" ${i ? "" : "disabled"} aria-label="«${esc(m.title)}» nach oben">↑</button><button type="button" class="mv-b" data-mmv="${esc(t.id)}|${esc(m.id)}|1" ${i < ML.length - 1 ? "" : "disabled"} aria-label="«${esc(m.title)}» nach unten">↓</button></span>` : `<span></span>`}
            <select class="input acc-sel" data-acc="${esc(m.id)}" aria-label="Freischaltung für ${esc(m.title)}">${ACCESS.map(([v, n]) => `<option value="${v}"${(set[m.id] || "") === v ? " selected" : ""}${v === "kette" && i === 0 ? " disabled" : ""}>${n}</option>`).join("")}</select></div>`).join("")}</div>`; }).join(""); })()}</div>`).join("")}</div>
    </section>`;
  }
  function bindAccessPanel(c) {
    const store = async (mods, msg) => {
      const settings = Object.assign({}, c.settings || {}, { mods });
      try { await S.be.saveClassSettings(c.id, settings); c.settings = settings; toast(msg); } catch (err) { toast(err.message, "err"); }
    };
    $$("[data-acc]").forEach(sel => sel.onchange = () => {
      const mods = Object.assign({}, (c.settings && c.settings.mods) || {}); if (sel.value) mods[sel.dataset.acc] = sel.value; else delete mods[sel.dataset.acc];
      const m = H.modules.find(x => x.id === sel.dataset.acc);
      store(mods, `«${m ? m.title : "Modul"}»: ${(ACCESS.find(a => a[0] === sel.value) || ACCESS[0])[1]}`);
    });
    /* Reihenfolge: Themen im Fach, Module im Thema */
    const saveOrder = async (order, msg) => { const settings = Object.assign({}, c.settings || {}, { order }); const y = window.scrollY;
      try { await S.be.saveClassSettings(c.id, settings); c.settings = settings; toast(msg); } catch (err) { toast(err.message, "err"); } await render(); window.scrollTo(0, y); };
    const move = (list, id, d) => { const i = list.indexOf(id), j = i + d; if (i < 0 || j < 0 || j >= list.length) return list; const l = list.slice(); [l[i], l[j]] = [l[j], l[i]]; return l; };
    $$("[data-tmv]").forEach(b => b.onclick = () => { const [sj, tid, d] = b.dataset.tmv.split("|"), o = JSON.parse(JSON.stringify((c.settings || {}).order || {}));
      const cur = sortThemes(H.themes.filter(t => t.subject === sj && H.modules.some(m => m.theme === t.id && !m.soon)), sj, c.settings).map(t => t.id);
      o.themes = Object.assign({}, o.themes, { [sj]: move(cur, tid, +d) }); saveOrder(o, `Thema «${(H.themes.find(t => t.id === tid) || {}).title}» verschoben.`); });
    $$("[data-mmv]").forEach(b => b.onclick = () => { const [tid, mid, d] = b.dataset.mmv.split("|"), o = JSON.parse(JSON.stringify((c.settings || {}).order || {}));
      const cur = sortMods(H.modules.filter(m => m.theme === tid && !m.soon), tid, c.settings).map(m => m.id);
      o.mods = Object.assign({}, o.mods, { [tid]: move(cur, mid, +d) }); saveOrder(o, `«${(H.modules.find(m => m.id === mid) || {}).title}» verschoben.`); });
    $$("[data-accall]").forEach(b => b.onclick = async () => {
      const v = b.dataset.accall, mods = {};
      if (v) H.modules.filter(m => !m.soon).forEach(m => { const first = sortMods(H.modules.filter(x => x.theme === m.theme && !x.soon), m.theme, c.settings)[0] === m; mods[m.id] = v === "kette" && first ? "offen" : v; });
      await store(mods, v === "offen" ? "Alle Module sind offen." : v === "kette" ? "Alle Module als Kette: das erste je Thema ist offen." : "Alle Module auf Standard.");
      render();
    });
  }

  /* =================================================================
     6b) Modul-Editor: Lehrpersonen bauen eigene Module ohne Code
     ================================================================= */
  const ITEM_TYPES = {
    mc: { n: "Quizfrage", ic: "🔘", make: () => ({ type: "mc", q: "", options: ["", ""], correct: 0, explain: "" }) },
    tf: { n: "Richtig oder falsch", ic: "✅", make: () => ({ type: "tf", q: "", answer: true, explain: "" }) },
    text: { n: "Antwort eintippen", ic: "⌨️", make: () => ({ type: "text", q: "", answers: "", explain: "" }) },
    info: { n: "Info-Seite", ic: "📄", make: () => ({ type: "info", title: "", text: "" }) }
  };
  const newModuleData = () => ({ title: "", teaser: "", subject: "nmg", theme: "nmg-schweiz", newTheme: { title: "", art: "hallo" }, art: "schweiz", minutes: 15, items: [ITEM_TYPES.info.make(), ITEM_TYPES.mc.make()] });
  const getPath = (o, p) => p.split(".").reduce((a, k) => a == null ? a : a[k], o);
  const setPath = (o, p, v) => { const ks = p.split("."); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; };
  function moduleProblems(d) {
    const out = [];
    if (!d.title.trim()) out.push("Das Modul braucht einen Titel.");
    if (d.theme === "__neu" && !(d.newTheme && d.newTheme.title.trim())) out.push("Gib dem neuen Thema einen Namen.");
    if (!H.scorable(d).length) out.push("Füge mindestens eine Aufgabe hinzu (Quizfrage, Richtig/Falsch oder Antwort eintippen).");
    d.items.forEach((it, k) => {
      const nr = `Aufgabe ${k + 1}`;
      if (it.type !== "info" && !String(it.q || "").trim()) out.push(`${nr}: Die Frage fehlt.`);
      if (it.type === "mc") {
        const filled = it.options.filter(o => o.trim()).length;
        if (filled < 2) out.push(`${nr}: Es braucht mindestens zwei Antworten.`);
        if (!String(it.options[it.correct] || "").trim()) out.push(`${nr}: Die richtige Antwort ist leer.`);
      }
      if (it.type === "text" && !String(it.answers || "").trim()) out.push(`${nr}: Schreib mindestens eine richtige Antwort auf.`);
      if (it.type === "info" && !String(it.text || "").trim()) out.push(`${nr}: Die Info-Seite hat noch keinen Text.`);
    });
    return out;
  }
  /* ---------- Module hochladen (HTML-Dateien per Drag & Drop) ---------- */
  function uploadsPanelHTML() {
    const ups = LP.ups || [];
    const subjName = id => (H.subjects.find(s => s.id === id) || {}).short || "–";
    return `<section class="panel"><div class="row" style="justify-content:space-between"><h2>Module hochladen</h2>
        <span class="row">${CFG.EDITOR_URL ? `<a class="btn small primary" href="${esc(CFG.EDITOR_URL)}" target="_blank" rel="noopener">✨ Im gLiTCh-Editor erstellen</a>` : ""}<button type="button" class="btn small" data-uptpl>📄 Vorlage herunterladen</button></span></div>
      <p class="hint">Zieh fertige HTML-Module oder Belohnungs-Pakete (Addons mit Belohnungen für höhere Level) hierher, zum Beispiel aus dem gLiTCh-Editor. Outfits, Emotes, Zimmer-Gegenstände und Hintergründe aus dem Steckbrief der Datei werden im Glitchlab verfügbar. Die Kinder schalten sie im Modul frei.</p>
      <label class="dropzone" id="upDrop" tabindex="0">
        <input type="file" id="upFile" accept=".html,.htm,text/html" multiple hidden>
        <span class="dz-ic" aria-hidden="true">⬇️</span><b>HTML-Datei hierher ziehen</b><span class="hint">oder tippen zum Auswählen · max. 8 MB pro Datei</span>
      </label>
      ${ups.length ? `<div class="uplist">${ups.map(u => { const d = u.meta || {}, e = d.extras || {}, m = H.modules.find(x => x.uploadId === u.id), t = m && H.themes.find(x => x.id === m.theme);
        return `<div class="upitem${u.published ? "" : " off"}">
          <span class="up-art">${(H.modArt && H.modArt["up-" + u.id] || {}).svg || ""}</span>
          <div class="up-txt"><b>${esc(d.title)}</b><small>${d.addon ? "🎁 Belohnungs-Paket" : `${esc(subjName(d.subject))}${t ? " · " + esc(t.title) : ""} · ${H.maxStars(m || { activities: [] })} Sterne`}</small>
            <span class="up-ex">${[["outfits", "👕", "Outfits"], ["emotes", "✨", "Emotes"], ["room", "🛋️", "Zimmer"], ["bgs", "🖼️", "Hintergründe"], ["skins", "🎨", "Skins"]].map(([k, ic, n]) => (e[k] || []).length ? `<span title="${n}">${ic} ${(e[k] || []).length} ${n}</span>` : "").join("") || `<span>Keine Extras</span>`}</span></div>
          <div class="up-act">
            <button type="button" class="btn small" data-upprev="${u.id}">▶ Testen</button>
            <button type="button" class="btn small" data-uptog="${u.id}">${u.published ? "● Sichtbar" : "○ Versteckt"}</button>
            <label class="btn small">Ersetzen<input type="file" accept=".html,.htm,text/html" data-uprepl="${u.id}" hidden></label>
            <button type="button" class="btn small danger" data-updel="${u.id}">Löschen</button></div></div>`; }).join("")}</div>` : ""}
    </section>`;
  }
  function bindUploadsPanel() {
    const dz = $("#upDrop"); if (!dz) return;
    const take = files => { const f = [...files].filter(x => /\.html?$/i.test(x.name) || x.type === "text/html"); if (!f.length) return toast("Bitte eine HTML-Datei (.html) wählen.", "err"); uploadFlow(f, null); };
    ["dragenter", "dragover"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add("over"); }));
    ["dragleave", "drop"].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove("over"); }));
    dz.addEventListener("drop", e => take(e.dataTransfer.files));
    dz.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("#upFile").click(); } });
    $("#upFile").onchange = e => { take(e.target.files); e.target.value = ""; };
    $("[data-uptpl]").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([H.uploadTemplate()], { type: "text/html" })); a.download = "glitchlab-modul-vorlage.html"; document.body.appendChild(a); a.click(); a.remove(); };
    $$("[data-uprepl]").forEach(i => i.onchange = e => { if (e.target.files[0]) uploadFlow([e.target.files[0]], i.dataset.uprepl); });
    $$("[data-uptog]").forEach(b => b.onclick = async () => { const u = LP.ups.find(x => x.id === b.dataset.uptog); try { await S.be.saveUpload(u.id, u.meta, null, !u.published); toast(u.published ? "Versteckt: Die Kinder sehen es nicht mehr." : "Sichtbar für alle deine Klassen."); render(); } catch (err) { toast(err.message, "err"); } });
    $$("[data-updel]").forEach(b => b.onclick = async () => {
      const u = LP.ups.find(x => x.id === b.dataset.updel);
      if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Wirklich löschen?"; return; }
      try { await S.be.deleteUpload(u.id); toast(`«${u.meta.title}» gelöscht.`); render(); } catch (err) { toast(err.message, "err"); }
    });
    $$("[data-upprev]").forEach(b => b.onclick = async () => {
      const u = LP.ups.find(x => x.id === b.dataset.upprev), m = H.modules.find(x => x.uploadId === u.id) || { id: "up-" + u.id, activities: [] };
      let html; try { html = await S.be.uploadHtml(u.id); } catch (err) { return toast(err.message, "err"); }
      const ov = document.createElement("div"); ov.className = "overlay";
      ov.innerHTML = `<div class="sheet wide up-prev" role="dialog" aria-modal="true" aria-label="Vorschau"><div class="row" style="justify-content:space-between"><b>Vorschau: ${esc(u.meta.title)}</b><span class="hint">Sterne werden nicht gespeichert.</span><button type="button" class="btn small" data-pvclose>Schliessen</button></div><iframe class="up-frame" title="Vorschau"></iframe></div>`;
      document.body.appendChild(ov);
      $(".up-frame", ov).srcdoc = H.uploadDoc(html || "", m, "glhub.preview." + u.id, "Vorschau", []);
      $("[data-pvclose]", ov).onclick = () => ov.remove();
    });
  }
  function readFile(f) { return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => no(new Error("Datei konnte nicht gelesen werden.")); r.readAsText(f, "utf-8"); }); }
  async function uploadFlow(files, replaceId) {
    for (const f of files) {
      if (f.size > H.UPLOAD_MAX) { toast(`«${f.name}» ist zu gross (max. 8 MB).`, "err", 5000); continue; }
      let html; try { html = await readFile(f); } catch (err) { toast(err.message, "err"); continue; }
      const { meta, warn } = H.readUpload(html, f.name);
      const old = replaceId && LP.ups.find(x => x.id === replaceId);
      if (old && !meta.subject) { meta.subject = old.meta.subject; meta.theme = meta.theme || old.meta.theme; }
      const res = await uploadSheet(meta, warn, f.name, !!old);
      if (!res) continue;
      try { await S.be.saveUpload(old ? old.id : null, res, html, old ? old.published : true); toast(`«${res.title}» ${old ? "ersetzt" : "hochgeladen"}. Alle deine Klassen sehen es jetzt.`, "star", 4500); }
      catch (err) { toast(err.message, "err", 6000); }
    }
    render();
  }
  /* Kontrolle vor dem Hochladen: Fach/Thema/Titel anpassen, Extras ansehen */
  function uploadSheet(meta, warn, fileName, isReplace) {
    return new Promise(done => {
      const e = meta.extras, ov = document.createElement("div"); ov.className = "overlay";
      const subjOpts = () => H.subjects.map(s => `<option value="${s.id}"${s.id === meta.subject ? " selected" : ""}>${esc(s.name)}</option>`).join("");
      const themeOpts = sid => { const ts = H.themes.filter(t => t.subject === sid && !t.up && !t.custom); const known = ts.some(t => t.title.toLowerCase() === (meta.theme || "").toLowerCase());
        return ts.map(t => `<option value="${esc(t.title)}"${t.title.toLowerCase() === (meta.theme || "").toLowerCase() ? " selected" : ""}>${esc(t.title)}</option>`).join("") + `<option value="__neu"${known ? "" : " selected"}>+ Neues Thema …</option>`; };
      const exList = (k, ic, n, f) => (e[k] || []).length ? `<div class="up-exg"><b>${ic} ${n}</b>${e[k].map(x => `<span class="chip">${esc(f(x))} · <small>${esc(H.unlockText(x.unlock, meta.title))}</small></span>`).join("")}</div>` : "";
      ov.innerHTML = `<div class="sheet wide" role="dialog" aria-modal="true" aria-labelledby="upT">
        <div class="sheet-h">${gl("happy", "#8B5CFF")}<div><h2 id="upT">${meta.addon ? "🎁 Belohnungs-Paket" : isReplace ? "Modul ersetzen" : "Modul hochladen"}</h2><p>${esc(fileName)}</p></div></div>
        ${warn.length ? `<div class="up-warn">${warn.map(w => `<p>⚠️ ${esc(w)}</p>`).join("")}</div>` : ""}
        <label class="f">Titel<input class="input" id="upTitle" value="${esc(meta.title)}" maxlength="60"></label>
        <label class="f">Kurzbeschreibung<input class="input" id="upTeaser" value="${esc(meta.teaser)}" maxlength="160"></label>
        <div class="ed-grid" ${meta.addon ? "hidden" : ""}>
          <label class="f">Fach<select class="input" id="upSubj"><option value="">Bitte wählen …</option>${subjOpts()}</select></label>
          <label class="f">Thema<select class="input" id="upTheme"></select></label>
          <label class="f" id="upNewWrap">Neues Thema<input class="input" id="upNew" value="${esc(meta.theme)}" maxlength="50" placeholder="z. B. Naturgewalten"></label>
        </div>
        <p class="hint" ${meta.addon ? "hidden" : ""}>Sterne: ${meta.activities.length ? meta.activities.map(a => `${esc(a.title)} (${a.maxStars})`).join(", ") + " + " : ""}1 für «Fertig».</p>
        ${H.extrasCount(meta) ? `<div class="up-extras">${exList("outfits", "👕", "Outfits", x => (x.emoji ? x.emoji + " " : "") + x.n)}${exList("emotes", "✨", "Emotes", x => x.ic + " " + x.n)}${exList("room", "🛋️", "Zimmer", x => (x.emoji ? x.emoji + " " : "") + x.n)}${exList("skins", "🎨", "Skins", x => x.n)}${exList("bgs", "🖼️", "Hintergründe", x => (x.ic ? x.ic + " " : "") + x.n)}</div>` : `<p class="hint">Keine Extras im Steckbrief.</p>`}
        <p class="err" id="upErr" role="alert"></p>
        <div class="row"><button type="button" class="btn primary" data-upok>${isReplace ? "Ersetzen" : "Hochladen & freigeben"}</button><button type="button" class="btn" data-upno>Abbrechen</button></div></div>`;
      document.body.appendChild(ov);
      const paint = () => { const sid = $("#upSubj", ov).value; $("#upTheme", ov).innerHTML = sid ? themeOpts(sid) : `<option value="__neu">+ Neues Thema …</option>`; $("#upNewWrap", ov).hidden = $("#upTheme", ov).value !== "__neu"; };
      paint();
      $("#upSubj", ov).onchange = paint; $("#upTheme", ov).onchange = () => { $("#upNewWrap", ov).hidden = $("#upTheme", ov).value !== "__neu"; };
      $("[data-upno]", ov).onclick = () => { ov.remove(); done(null); };
      $("[data-upok]", ov).onclick = () => {
        const sid = $("#upSubj", ov).value, th = $("#upTheme", ov).value === "__neu" ? $("#upNew", ov).value.trim() : $("#upTheme", ov).value;
        if (!sid && !meta.addon) { $("#upErr", ov).textContent = "Bitte ein Fach wählen."; return; }
        if (!$("#upTitle", ov).value.trim()) { $("#upErr", ov).textContent = "Bitte einen Titel eingeben."; return; }
        ov.remove(); done(Object.assign({}, meta, { title: $("#upTitle", ov).value.trim(), teaser: $("#upTeaser", ov).value.trim(), subject: sid, theme: th }));
      };
    });
  }
  function modsPanelHTML() {
    return `<section class="panel"><div class="row" style="justify-content:space-between"><h2>Meine Module</h2><button type="button" class="btn primary small" data-newmod>+ Neues Modul</button></div>
      <p class="hint">Baue eigene Module mit Info-Seiten, Quizfragen, Richtig/Falsch und Antworten zum Eintippen. Veröffentlichte Module sehen alle deine Klassen im gewählten Fach und Thema.</p>
      ${LP.mods.length ? `<div class="mods">${LP.mods.map(m => { const d = m.data || {}, a = H.ART_CHOICES.find(x => x.key === d.art) || H.ART_CHOICES[0], sj = H.subjects.find(s => s.id === d.subject);
        return `<button type="button" class="mod" style="--c:${a.c}" data-editmod="${m.id}"><span class="art-banner" style="--mc:${a.c};--mc2:${a.c2}">${(H.themeArt || {})[a.key] || ""}<span class="lock-pill">${m.published ? "● Veröffentlicht" : "Entwurf"}</span></span>
          <h3>${esc(d.title || "Ohne Titel")}</h3><p>${esc(sj ? sj.short : "")} · ${H.scorable(d).length} Aufgaben · ${(d.items || []).length - H.scorable(d).length} Info-Seiten</p></button>`; }).join("")}</div>`
        : `<p class="hint"><i>Noch keine eigenen Module.</i></p>`}</section>`;
  }
  function bindModsPanel() {
    const nb = $("[data-newmod]"); if (nb) nb.onclick = () => { LP.edit = { id: null, data: newModuleData(), published: false }; LP.confirm = null; render(); };
    $$("[data-editmod]").forEach(b => b.onclick = () => { const m = LP.mods.find(x => x.id === b.dataset.editmod); LP.edit = { id: m.id, data: JSON.parse(JSON.stringify(m.data)), published: m.published }; LP.confirm = null; render(); });
  }
  function itemHTML(it, k, n) {
    const T = ITEM_TYPES[it.type], p = `items.${k}`;
    const ctl = `<div class="ed-ctl"><button type="button" class="btn small" data-mv="${k}" data-d="-1" ${k ? "" : "disabled"} aria-label="Nach oben">↑</button><button type="button" class="btn small" data-mv="${k}" data-d="1" ${k < n - 1 ? "" : "disabled"} aria-label="Nach unten">↓</button><button type="button" class="btn small danger" data-rm="${k}" aria-label="Aufgabe entfernen">✕</button></div>`;
    const explain = `<label class="f">Erklärung nach der Antwort <span class="hint">(freiwillig)</span><input class="input" data-f="${p}.explain" value="${esc(it.explain || "")}" placeholder="Warum ist das so?"></label>`;
    let body = "";
    if (it.type === "info") body = `<label class="f">Titel<input class="input" data-f="${p}.title" value="${esc(it.title)}" placeholder="z. B. Die vier Sprachregionen"></label>
      <label class="f">Text<textarea class="input" data-f="${p}.text" placeholder="Erkläre hier das Wichtigste. Leere Zeile = neuer Abschnitt.">${esc(it.text)}</textarea></label>`;
    if (it.type === "mc") body = `<label class="f">Frage<input class="input" data-f="${p}.q" value="${esc(it.q)}" placeholder="z. B. Wie viele Kantone hat die Schweiz?"></label>
      <div class="ed-opts">${it.options.map((o, j) => `<div class="ed-opt"><label class="ed-ok" title="Richtige Antwort"><input type="radio" name="ok${k}" data-ok="${k}" value="${j}" ${+it.correct === j ? "checked" : ""}> richtig</label>
        <input class="input" data-f="${p}.options.${j}" value="${esc(o)}" placeholder="Antwort ${j + 1}">${it.options.length > 2 ? `<button type="button" class="btn small" data-rmopt="${k}" data-j="${j}" aria-label="Antwort entfernen">✕</button>` : ""}</div>`).join("")}
        ${it.options.length < 4 ? `<button type="button" class="btn small" data-addopt="${k}">+ Antwort</button>` : ""}</div>` + explain;
    if (it.type === "tf") body = `<label class="f">Aussage<input class="input" data-f="${p}.q" value="${esc(it.q)}" placeholder="z. B. Bern ist die Hauptstadt der Schweiz."></label>
      <div class="row"><b>Diese Aussage ist</b><label class="ed-ok"><input type="radio" name="tf${k}" data-tf="${k}" value="1" ${it.answer ? "checked" : ""}> richtig</label><label class="ed-ok"><input type="radio" name="tf${k}" data-tf="${k}" value="0" ${it.answer ? "" : "checked"}> falsch</label></div>` + explain;
    if (it.type === "text") body = `<label class="f">Frage<input class="input" data-f="${p}.q" value="${esc(it.q)}" placeholder="z. B. Wie heisst der längste Fluss der Schweiz?"></label>
      <label class="f">Richtige Antworten <span class="hint">(mit Komma trennen; Gross-/Kleinschreibung egal)</span><input class="input" data-f="${p}.answers" value="${esc(it.answers)}" placeholder="z. B. Rhein, der Rhein"></label>` + explain;
    return `<div class="ed-item"><div class="ed-item-h"><span class="ed-badge">${T.ic} ${k + 1} · ${T.n}</span>${ctl}</div>${body}</div>`;
  }
  function viewEditor(head) {
    const E = LP.edit, d = E.data;
    const themes = H.themes.filter(t => t.subject === d.subject && !t.custom);
    if (d.theme !== "__neu" && !themes.some(t => t.id === d.theme)) d.theme = themes.length ? themes[0].id : "__neu";
    const probs = moduleProblems(d);
    app.innerHTML = head + `<main class="wrap editor">
      <div class="row"><button type="button" class="btn small" data-edback>← Meine Module</button><span class="hint">${E.published ? "● Veröffentlicht: Die Kinder sehen dieses Modul." : "Entwurf: Die Kinder sehen es noch nicht."}</span></div>
      <section class="panel"><h2>1 · Grunddaten</h2>
        <label class="f">Titel<input class="input" data-f="title" value="${esc(d.title)}" maxlength="60" placeholder="z. B. Kantone-Quiz"></label>
        <label class="f">Kurzbeschreibung für die Kinder<input class="input" data-f="teaser" value="${esc(d.teaser)}" maxlength="160" placeholder="Ein Satz, worum es geht."></label>
        <div class="ed-grid">
          <label class="f">Fach<select class="input" data-fs="subject">${H.subjects.map(s => `<option value="${s.id}" ${s.id === d.subject ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></label>
          <label class="f">Thema<select class="input" data-fs="theme">${themes.map(t => `<option value="${t.id}" ${t.id === d.theme ? "selected" : ""}>${esc(t.title)}</option>`).join("")}<option value="__neu" ${d.theme === "__neu" ? "selected" : ""}>＋ Neues Thema …</option></select></label>
          <label class="f">Dauer (Minuten)<input class="input" type="number" min="1" max="240" data-f="minutes" value="${esc(d.minutes)}"></label>
        </div>
        ${d.theme === "__neu" ? `<label class="f">Name des neuen Themas<input class="input" data-f="newTheme.title" value="${esc(d.newTheme.title)}" maxlength="40" placeholder="z. B. Bruchrechnen"></label>` : ""}
      </section>
      <section class="panel"><h2>2 · Bild</h2><p class="hint">Dieses animierte Bild sehen die Kinder auf der Modul-Karte${d.theme === "__neu" ? " und beim neuen Thema" : ""}.</p>
        <div class="ed-arts">${H.ART_CHOICES.map(a => `<button type="button" class="ed-art${a.key === d.art ? " on" : ""}" data-art="${a.key}" aria-pressed="${a.key === d.art}"><span class="art-banner" style="--mc:${a.c};--mc2:${a.c2}">${(H.themeArt || {})[a.key] || ""}</span><small>${esc(a.n)}</small></button>`).join("")}</div>
      </section>
      <section class="panel"><h2>3 · Aufgaben <span class="hint">(${H.scorable(d).length} Aufgaben = ${H.scorable(d).length} Sterne)</span></h2>
        ${d.items.map((it, k) => itemHTML(it, k, d.items.length)).join("")}
        <div class="row">${Object.entries(ITEM_TYPES).map(([k, T]) => `<button type="button" class="btn small" data-add="${k}">+ ${T.ic} ${T.n}</button>`).join("")}</div>
      </section>
      <section class="panel ed-foot">
        ${probs.length ? `<div class="ed-probs"><b>Noch offen vor dem Veröffentlichen:</b><ul>${probs.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>` : `<p class="hint">✓ Alles bereit zum Veröffentlichen.</p>`}
        <div class="row"><button type="button" class="btn" data-preview>▶ Vorschau</button><button type="button" class="btn" data-save>Als Entwurf speichern</button>
          ${E.published ? `<button type="button" class="btn" data-unpub>Zurückziehen</button>` : `<button type="button" class="btn primary" data-pub ${probs.length ? "disabled" : ""}>Veröffentlichen</button>`}
          ${E.id ? `<button type="button" class="btn danger" data-delmod>${LP.confirm === "mod" ? "Wirklich löschen?" : "Löschen"}</button>` : ""}</div>
      </section></main>`;
    bindLpTop();
    const rerender = () => { const y = window.scrollY; render(); setTimeout(() => window.scrollTo(0, y), 0); };
    $$("[data-f]").forEach(inp => inp.oninput = () => {
      setPath(d, inp.dataset.f, inp.type === "number" ? +inp.value : inp.value);
      const fp = $(".ed-foot .ed-probs, .ed-foot > .hint"); if (fp) { const pr = moduleProblems(d); fp.outerHTML = pr.length ? `<div class="ed-probs"><b>Noch offen vor dem Veröffentlichen:</b><ul>${pr.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>` : `<p class="hint">✓ Alles bereit zum Veröffentlichen.</p>`; const pb = $("[data-pub]"); if (pb) pb.disabled = !!pr.length; }
    });
    $$("[data-fs]").forEach(sel => sel.onchange = () => { setPath(d, sel.dataset.fs, sel.value); rerender(); });
    $$("[data-ok]").forEach(r => r.onchange = () => { d.items[+r.dataset.ok].correct = +r.value; });
    $$("[data-tf]").forEach(r => r.onchange = () => { d.items[+r.dataset.tf].answer = r.value === "1"; });
    $$("[data-art]").forEach(b => b.onclick = () => { d.art = b.dataset.art; if (d.newTheme) d.newTheme.art = d.art; rerender(); });
    $$("[data-add]").forEach(b => b.onclick = () => { d.items.push(ITEM_TYPES[b.dataset.add].make()); rerender(); });
    $$("[data-rm]").forEach(b => b.onclick = () => { d.items.splice(+b.dataset.rm, 1); rerender(); });
    $$("[data-mv]").forEach(b => b.onclick = () => { const k = +b.dataset.mv, j = k + (+b.dataset.d); [d.items[k], d.items[j]] = [d.items[j], d.items[k]]; rerender(); });
    $$("[data-addopt]").forEach(b => b.onclick = () => { d.items[+b.dataset.addopt].options.push(""); rerender(); });
    $$("[data-rmopt]").forEach(b => b.onclick = () => { const it = d.items[+b.dataset.rmopt], j = +b.dataset.j; it.options.splice(j, 1); if (it.correct >= it.options.length || it.correct === j) it.correct = 0; else if (it.correct > j) it.correct--; rerender(); });
    $("[data-edback]").onclick = () => { LP.edit = null; LP.confirm = null; render(); };
    const persist = async (pub, msg) => {
      try { E.id = await S.be.saveModule(E.id, d, pub); E.published = pub; LP.confirm = null; toast(msg); rerender(); }
      catch (err) { toast(err.message, "err", 5000); }
    };
    $("[data-save]").onclick = () => persist(E.published && !moduleProblems(d).length, E.published ? "Gespeichert. Die Kinder sehen die neue Version." : "Entwurf gespeichert.");
    const pb = $("[data-pub]"); if (pb) pb.onclick = () => persist(true, "Veröffentlicht! Die Kinder finden es unter " + ((H.themes.find(t => t.id === d.theme) || {}).title || d.newTheme.title) + ".");
    const ub = $("[data-unpub]"); if (ub) ub.onclick = () => persist(false, "Zurückgezogen. Die Kinder sehen das Modul nicht mehr.");
    const db = $("[data-delmod]"); if (db) db.onclick = async () => {
      if (LP.confirm !== "mod") { LP.confirm = "mod"; return rerender(); }
      await S.be.deleteModule(E.id); LP.edit = null; LP.confirm = null; toast("Modul gelöscht. Gesammelte Sterne der Kinder bleiben in der Datenbank."); render();
    };
    $("[data-preview]").onclick = () => {
      const ov = document.createElement("div"); ov.className = "overlay";
      ov.innerHTML = `<div class="sheet wide" role="dialog" aria-modal="true" aria-label="Vorschau"><div class="sheet-h">${gl("happy", "#8B5CFF")}<div><h2>Vorschau: ${esc(d.title || "Ohne Titel")}</h2><p id="pvSay">So sehen es die Kinder. Es werden keine Sterne gespeichert.</p></div></div><div id="pvBody"></div><button type="button" class="btn" data-pvclose>Vorschau schliessen</button></div>`;
      document.body.appendChild(ov);
      const close = () => ov.remove();
      $("[data-pvclose]", ov).onclick = close;
      H.playCustom($("#pvBody", ov), { student: { first_name: "Testkind" }, team: [], say: t => { $("#pvSay", ov).textContent = t; }, back: close,
        award: (a, st) => toast(`Vorschau: ${st} Sterne (nicht gespeichert)`) }, d);
    };
  }

  function bindLpTop() {
    $$("[data-exit]").forEach(b => b.onclick = () => { S.cls = null; go({ name: S.me ? "home" : S.code ? "names" : "code" }); });
    $$("[data-signout]").forEach(b => b.onclick = async () => { await S.be.teacherSignOut(); LP.cur = null; render(); });
  }

  /* =================================================================
     Start
     ================================================================= */
  try { S.be = await window.GLBackend.create(); }
  catch (e) { app.innerHTML = `<main class="wrap gate"><div class="card"><h1>Keine Verbindung</h1><p>Das Glitchlab kann die Datenbank gerade nicht laden. Prüf das Internet und lade die Seite neu.</p></div></main>`; return; }
  /* Lab-Module mit eigener Hub-Id (z. B. Deutsch «de-hsp-…»): Sterne, die früher unter «lab-…» gespeichert wurden, beim Laden dazuzählen */
  ["me", "classProgress"].forEach(fn => { const orig = S.be[fn] && S.be[fn].bind(S.be); if (!orig) return;
    S.be[fn] = async (...a) => { const r = await orig(...a); if (Array.isArray(r)) return fixLabRows(r); if (r && Array.isArray(r.progress)) r.progress = fixLabRows(r.progress); return r; }; });
  /* Rückkehr vom Bestätigungslink in der E-Mail (Supabase hängt Daten an die Adresse an) */
  const authHash = new URLSearchParams((location.hash || "").replace(/^#/, "") + "&" + (location.search || "").replace(/^\?/, ""));
  if ((authHash.get("type") === "recovery" || S.be.recovering) && !authHash.get("error")) {
    await new Promise(r => setTimeout(r, 600));   // Supabase übernimmt die Anmeldung aus dem Link
    history.replaceState(null, "", location.pathname);
    LP.recover = true; go({ name: "lp" });
    return;
  }
  if (authHash.get("access_token") || authHash.get("type") === "signup" || authHash.get("code") || authHash.get("error")) {
    const err = authHash.get("error_description");
    await new Promise(r => setTimeout(r, 600));   // Supabase übernimmt die Anmeldung aus der Adresse
    history.replaceState(null, "", location.pathname);
    if (S.be.recovering && !err) { LP.recover = true; return go({ name: "lp" }); }
    go({ name: "lp" });
    toast(err ? `Bestätigung hat nicht geklappt: ${err}. Melde dich einfach mit E-Mail und Passwort an.` : "E-Mail bestätigt! Melde dich mit E-Mail und Passwort an, falls du nicht schon drin bist.", err ? "err" : "star", 7000);
    return;
  }
  /* Direkt in den Lehrpersonen-Bereich (Link aus Glitchlab 2.0: «?lp») */
  if (new URLSearchParams(location.search).has("lp")) { history.replaceState(null, "", location.pathname); return go({ name: "lp" }); }
  if (S.token) {
    try { await loadMe(); return go({ name: "home" }); }
    catch (e) { store.del("glhub.token"); S.token = ""; S.team = []; saveTeam(); }
  }
  go({ name: S.code ? "names" : "code" });
})();
