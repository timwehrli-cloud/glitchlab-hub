"""Glitchlab 2.0: übernimmt Bilder und Belohnungs-Regeln aus Glitchlab 1.0 in den Ordner v2/vendor.

So zeigt 2.0 genau dieselben Outfits, Zimmer-Gegenstände, Emotes, Diplome und Level wie 1.0,
ohne dass etwas doppelt gepflegt werden muss.

Aufruf (nach jeder Änderung an 1.0 und vor dem Hochladen):  python3 tools/build_v2.py
"""
import pathlib, re, time

root = pathlib.Path(__file__).resolve().parent.parent
out = root / "v2" / "vendor"
out.mkdir(parents=True, exist_ok=True)
lab = (root / "lab" / "index.html").read_text(encoding="utf-8")
app = (root / "js" / "app.js").read_text(encoding="utf-8")
style = (root / "css" / "style.css").read_text(encoding="utf-8")

# 1) Zimmer-Bibliothek (Zimmer-Gegenstände, Emotes, Zimmerbild) aus dem gLiTCh-Lab
start = lab.index("/* ================= Belohnungen: neue Accessoires")
s0 = lab.rindex("<script>", 0, start) + len("<script>")
s1 = lab.index("</script>", start)
room = lab[s0:s1]
assert "window.GLAB_R =" in room, "Zimmer-Bibliothek nicht gefunden"
(out / "room-lib.js").write_text("/* Automatisch aus lab/index.html (tools/build_v2.py). Nicht von Hand ändern. */\n" + room, encoding="utf-8")

# 2) Sterne, Level und eingebaute Belohnungen aus js/app.js (gleiche Regeln wie 1.0)
a0 = app.index("  /* ---------- Sterne ---------- */")
a1 = app.index("  function pettable(")
engine = app[a0:a1]
EXPORTS = ["progOf", "lpStat", "lpStatOf", "labBadges", "fullAct", "actStars", "modStars", "visMod", "subjMods", "subjStars",
           "subjMax", "allStars", "GD", "levelOf", "prestigeNow", "lpDoneMods", "myBadges", "upBadges", "myMax", "isLP",
           "mainCode", "classCodes", "modOpen", "modSolved", "builtinExtras", "sortThemes", "sortMods", "nameFix"]
missing = [e for e in EXPORTS if not re.search(r"\b(const|function|let)\s+" + e + r"\b", engine)]
assert not missing, "Fehlt im Ausschnitt: " + ", ".join(missing)
wrap = ("/* Automatisch aus js/app.js (tools/build_v2.py). Nicht von Hand ändern.\n"
        "   Gleiche Berechnung wie Glitchlab 1.0: Sterne, Level, Diplome, Freischaltungen. */\n"
        "window.GL2Engine = function (S, ctx) {\n"
        "  const H = window.GLHub, G = window.GLGlitch, CFG = window.GL_CONFIG || {};\n"
        "  const LP_NAME = \"Die Lehrperson\";\n"
        "  const esc = s => String(s ?? \"\").replace(/[&<>\"']/g, c => ({ \"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\" })[c]);\n"
        "  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];\n"
        "  const toast = (t, k, ms) => ctx.toast(t, k, ms), saveExtras = x => ctx.saveExtras(x);\n"
        "  const store = { get: () => null, set() {}, del() {} };\n"
        + engine +
        "  return { " + ", ".join(EXPORTS) + " };\n};\n")
# Umrechnung alter Lab-Zeilen (gleich wie 1.0 beim Laden)
f0 = app.index("  const labModId = lab =>")
f1 = app.index("  function labReport(")
wrap += ("window.GL2FixLabRows = (function () {\n  const H = window.GLHub;\n" + app[f0:f1] + "  return fixLabRows;\n})();\n")
(out / "engine-legacy.js").write_text(wrap, encoding="utf-8")

# 3) CSS für die animierten Bilder (gLiTCh, Outfits, Zimmer, Prestige, Wand)
ART = re.compile(r"\.(rm-|go-|pb-|ma-|wl-|skfx|glitch\b|gp\b|gp\d|gc\b|gm\b|gsl\b|ge\b|gb\b)")

def blocks(css):
    """Zerlegt CSS in oberste Blöcke: (Kopf, Inhalt)."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    i, n, res = 0, len(css), []
    while i < n:
        j = css.find("{", i)
        if j < 0: break
        head = css[i:j].strip(); depth, k = 1, j + 1
        while k < n and depth:
            if css[k] == "{": depth += 1
            elif css[k] == "}": depth -= 1
            k += 1
        res.append((head, css[j + 1:k - 1])); i = k
    return res

def pick(css):
    keep, frames = [], {}
    for head, body in blocks(css):
        if head.startswith("@keyframes") or head.startswith("@-webkit-keyframes"):
            frames[head.split()[-1]] = f"{head}{{{body}}}"
        elif head.startswith("@media") or head.startswith("@supports"):
            inner, _ = pick(body)
            if inner: keep.append(f"{head}{{{''.join(inner)}}}")
        elif head.startswith("@"):
            continue
        elif ART.search(head) and "body" not in head and "html" not in head:
            keep.append(f"{head}{{{body}}}")
    return keep, frames

lab_css = "".join(re.findall(r"<style[^>]*>(.*?)</style>", lab, flags=re.S))
k1, f1 = pick(style); k2, f2 = pick(lab_css)
rules = k1 + k2; frames = {**f2, **f1}
used = set(re.findall(r"animation(?:-name)?\s*:\s*([^;}]+)", "".join(rules)))
names = set()
for u in used:
    for w in re.split(r"[\s,]+", u):
        if w in frames: names.add(w)
css = "/* Automatisch aus css/style.css und lab/index.html (tools/build_v2.py). Nicht von Hand ändern. */\n" + "\n".join(rules) + "\n" + "\n".join(frames[n] for n in sorted(names)) + "\n"
(out / "art.css").write_text(css, encoding="utf-8")

# 4) Version setzen, damit iPads sofort die neuen Dateien laden
v = time.strftime("%Y%m%d%H%M")
idx = root / "v2" / "index.html"
if idx.exists():
    s = idx.read_text(encoding="utf-8")
    s = re.sub(r'\?v=\w+"', f'?v={v}"', s)
    s = re.sub(r'window\.GL2_V = "\w*"', f'window.GL2_V = "{v}"', s)
    idx.write_text(s, encoding="utf-8")
print("Glitchlab 2.0 vorbereitet · Version", v, "·", len(rules), "Bild-Regeln,", len(names), "Animationen")
