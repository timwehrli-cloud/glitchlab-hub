# NMG «Schweiz-Meisterschaft» (lab/meisterschaft.js) im gLiTCh-Lab einbinden.
# Wird von build_lab.py ausgeführt (nach hoerspiel_patch_page.py); läuft auch direkt: python3 tools/meisterschaft_patch_page.py
# Idempotent.
import pathlib as _pl

_MR = _pl.Path(__file__).resolve().parent.parent if "__file__" in globals() else _pl.Path.cwd()

_MS_PORTAL = '''  {id:"meisterschaft", live:true, n:"Schweiz-Meisterschaft", y:"Repetition vor der Prüfung", d:"Das grosse Turnier über alle Module: Jahreszahlen, Kantone, Nachbarn und Politik. Im Finale schreibt ihr eigene Prüfungsfragen.", c:"#E3A300", c2:"#4A3300",
   i:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/>'}'''

def ms_patch(page):
    if "meisterschaft.js" not in page:
        a = '<script src="hoerspiel.js'
        i = page.index(a); j = page.index("</script>", i) + len("</script>")
        page = page[:j] + '\n<script src="meisterschaft.js"></script>' + page[j:]
    return page

def ms_portal(js):
    if '{id:"meisterschaft"' in js: return js
    a = js.index('{id:"ebenen"'); e = js.index("\n];", a)
    return js[:e] + ",\n" + _MS_PORTAL + js[e:]

if "page" in globals():
    page = ms_patch(page)
    _pp = _pl.Path(globals().get("out_dir", _MR / "lab")) / "hub-portal.js"
    if _pp.exists(): _pp.write_text(ms_portal(_pp.read_text(encoding="utf-8")), encoding="utf-8")
elif __name__ == "__main__":
    for name, fn in (("index.html", ms_patch), ("hub-portal.js", ms_portal)):
        p = _MR / "lab" / name
        p.write_text(fn(p.read_text(encoding="utf-8")), encoding="utf-8")
    print("ok")
