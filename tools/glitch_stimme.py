# Erzeugt gLiTChs Sprachaufnahmen für Glitchlab 2.0 aus v2/js/glitch-text.js
# mit Piper (freie Sprachsynthese, MIT) und der Stimme «Thorsten» (Thorsten-Voice, CC0).
# Etwas tiefer und ruhiger gesprochen; den JARVIS-artigen Effekt legt der Browser beim Abspielen darüber.
# Ergebnis: v2/voice/<schlüssel>-<hash>.mp3 und v2/voice/index.json
# Läuft automatisch auf GitHub (.github/workflows/glitch-stimme.yml).
import hashlib, json, os, re, subprocess, urllib.request, wave

SRC = "v2/js/glitch-text.js"; OUT = "v2/voice"
MODEL = os.environ.get("GL_MODEL", "de_DE-thorsten-high")
BASE = "https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high/"
LENGTH = 1.0      # normales Tempo
NOISE = 0.8       # lebendigere Betonung (Standard 0.667)
NOISE_W = 1.0     # lebendigerer Sprechrhythmus (Standard 0.8)
DEEPER = 0.97     # Tonhöhe ganz leicht senken (1 = unverändert)
SPEAK_V = 2       # erhöhen, wenn alle Aufnahmen neu gemacht werden sollen

s = open(SRC, encoding="utf-8").read()
lines = json.loads(s[s.index("{", s.index("GL2_SAY")):s.rindex("}") + 1])
SAY = {"glitchlab": "Glitsch-Läb", "biep": "Biiep", "bup": "Buup", "standby": "Stendbei", "update": "Apdeit", "model": "Model", "glitsch": "Glitsch", "teamwork": "Tiemwörk", "team": "Tiem", "computer": "Kompjuter", "emote": "Imout", "pixel": "Pixel", "level": "Lewel"}
def spoken(t):
    for a, b in SAY.items():
        t = re.sub(r"\b" + a + r"\b", lambda m: b if m.group(0)[0].isupper() else b.lower(), t, flags=re.I)
    return t

os.makedirs(OUT, exist_ok=True)
idx_path = os.path.join(OUT, "index.json")
old = json.load(open(idx_path)) if os.path.exists(idx_path) else {}
todo = {k: t for k, t in lines.items() if not (k in old and old[k]["text"] == t and old[k].get("v") == SPEAK_V and os.path.exists(os.path.join(OUT, old[k]["file"])))}
print("neu zu sprechen:", list(todo))
if todo:
    for ext in (".onnx", ".onnx.json"):
        if not os.path.exists(MODEL + ext):
            urllib.request.urlretrieve(BASE + MODEL + ext, MODEL + ext)
    from piper import PiperVoice
    voice = PiperVoice.load(MODEL + ".onnx")
    def synth(text, path):
        with wave.open(path, "wb") as wf:
            try:
                from piper import SynthesisConfig
                voice.synthesize_wav(text, wf, syn_config=SynthesisConfig(length_scale=LENGTH, noise_scale=NOISE, noise_w_scale=NOISE_W))
            except ImportError:
                voice.synthesize(text, wf, length_scale=LENGTH, noise_scale=NOISE, noise_w=NOISE_W)
        with wave.open(path) as wf: return wf.getframerate()
    for k, t in todo.items():
        h = hashlib.sha1((t + str(SPEAK_V)).encode()).hexdigest()[:6]
        f = f"{k}-{h}.mp3"
        sr = synth(spoken(t), "/tmp/g.wav")
        af = f"asetrate={sr}*{DEEPER},aresample={sr},atempo={1/DEEPER:.4f},afade=t=in:d=0.02,apad=pad_dur=0.2"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/g.wav", "-af", af, "-ac", "1", "-ar", "24000", "-b:a", "64k", os.path.join(OUT, f)], check=True)
        if k in old and old[k]["file"] != f:
            try: os.remove(os.path.join(OUT, old[k]["file"]))
            except FileNotFoundError: pass
        old[k] = {"file": f, "text": t, "v": SPEAK_V}
        print("OK", k, f)
for k in list(old):
    if k not in lines:
        try: os.remove(os.path.join(OUT, old[k]["file"]))
        except FileNotFoundError: pass
        del old[k]
json.dump(old, open(idx_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
