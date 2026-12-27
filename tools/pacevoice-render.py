"""pacevoice-render.py - the co-driver voice samples: six notes of a pace-note list, spoken by one
Piper voice, fast and clipped, through a light helmet-intercom (band-pass, compressor, soft clip),
mixed into one WAV (and an mp3) with gaps between the calls, as heard in the car.

Run with the Piper environment's python:  python -I tools/pacevoice-render.py <voice base> <out dir> [speaker] [file name]
  (out dir '-' and speaker = a count or a comma list of ids: print each speaker's pitch instead)
  <voice base> = tools/pacevoice/en_GB-cori-high (the .onnx and .onnx.json beside it)
Needs piper, numpy, scipy and av (PyAV, for the mp3). Prints each file's length and levels.

Clips for the game:  python -I tools/pacevoice-render.py --clips <voice base> <speaker> <level id> <out dir>
The teacher, examiner and instructor:  node tools/instructorlines.mjs > lines.tsv, then
                     python -I tools/pacevoice-render.py --lines <voice base> <lines.tsv> assets/instructor
The Dakar phrases:   python -I tools/pacevoice-render.py --phrases <voice base> <speaker> <spec txt> <out dir>
"""
import re, subprocess, sys, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

REPO = Path(__file__).resolve().parent.parent
NOTES = REPO / "docs" / "specs" / "pacenotes-sweaty-lamb.txt"
PIPER = Path(sys.executable).parent / "piper.exe"
# the six calls (by their distance in the list): a hairpin, a fast "into", a jump, a don't cut, a
# distance call, a long call
PICK = ["0750", "0310", "1181", "1344", "1494", "0422"]
LENGTH_SCALE = 0.85           # clipped, quick (1.0 = the voice's own pace)
BAND_HZ = (300, 3400)         # the helmet intercom's band
GAP_S = 1.6                   # silence between two calls
PEAK_DB = -3.0                # the mix's loudest sample (no clipping)
ONES = "zero one two three four five six".split()
TENS = {30: "thirty", 40: "forty", 50: "fifty", 60: "sixty", 70: "seventy", 80: "eighty",
        100: "one hundred", 120: "one twenty", 150: "one fifty", 200: "two hundred",
        250: "two fifty", 300: "three hundred", 400: "four hundred", 500: "five hundred"}


def spoken(call):
    """A pace-note line's text as a co-driver says it: numbers as words, commas for the breath."""
    words = call.lower().replace("don't cut", "don't cut,").replace("caution", "caution,")
    words = re.sub(r"\b(very long|long|tightens|opens|keep in|over crest|jump)\b", r",\1,", words)
    words = re.sub(r"\b([1-6])\b", lambda m: ONES[int(m.group(1))], words)
    words = re.sub(r"\b(\d{2,4})\b", lambda m: TENS.get(int(m.group(1)), m.group(1)), words)
    words = re.sub(r"\s+", " ", re.sub(r"\s*,\s*", ", ", words)).strip(" ,")
    # (a text that already ends in a full stop must not get a second: ".." makes Piper add a
    # stray sound at the start and garble the end)
    return words.replace(", ,", ",").strip(" ,.") + "."


def render(base, text, speaker):
    """One call through Piper: a float array at the voice's rate."""
    out = REPO / "tools" / "pacevoice" / "_one.wav"
    cmd = [str(PIPER), "-m", f"{base}.onnx", "-f", str(out), "--length-scale", str(LENGTH_SCALE),
           "--sentence-silence", "0.08"]
    if speaker is not None:
        cmd += ["-s", str(speaker)]
    subprocess.run(cmd, input=text.encode(), check=True, capture_output=True)
    with wave.open(str(out), "rb") as wav:
        rate = wav.getframerate()
        data = np.frombuffer(wav.readframes(wav.getnframes()), dtype=np.int16).astype(np.float64)
    out.unlink()
    return data / 32768.0, rate


def compress(sig, rate, threshold_db=-20.0, ratio=4.0, attack_s=0.004, release_s=0.08):
    """A simple feed-forward peak compressor with make-up gain."""
    env = np.zeros_like(sig)
    atk, rel = np.exp(-1 / (attack_s * rate)), np.exp(-1 / (release_s * rate))
    level = 0.0
    for i, v in enumerate(np.abs(sig)):
        coef = atk if v > level else rel
        level = coef * level + (1 - coef) * v
        env[i] = level
    db = 20 * np.log10(np.maximum(env, 1e-6))
    gain_db = np.where(db > threshold_db, (threshold_db - db) * (1 - 1 / ratio), 0.0)
    return sig * 10 ** ((gain_db + 6.0) / 20)


def intercom(sig, rate):
    """Band-pass 300-3400 Hz, compression, a touch of soft clipping."""
    sos = butter(4, BAND_HZ, btype="band", fs=rate, output="sos")
    sig = compress(sosfilt(sos, sig), rate)
    return np.tanh(1.4 * sig) / np.tanh(1.4)


def pitch_hz(sig, rate):
    """The median pitch of the voiced frames (autocorrelation), Hz: tells a man from a woman."""
    found = []
    size = int(0.04 * rate)
    for start in range(0, len(sig) - size, size // 2):
        frame = sig[start:start + size] - np.mean(sig[start:start + size])
        if np.sqrt(np.mean(frame ** 2)) < 0.03:
            continue
        corr = np.correlate(frame, frame, "full")[size - 1:]
        lo, hi = int(rate / 400), int(rate / 70)
        lag = lo + int(np.argmax(corr[lo:hi]))
        if corr[lag] > 0.5 * corr[0]:
            found.append(rate / lag)
    return float(np.median(found)) if found else 0.0


def db(value):
    return 20 * np.log10(max(value, 1e-9))


CLIP_RATE = 16000             # the game's clips: 16 kHz is a standard mp3 rate (MPEG-2) every browser decodes
CLIP_KBPS = 24                # mp3 bit rate: ~1.9 KB per second of speech (a WAV is 22 KB/s at 11 kHz)
CLIP_RMS_DB = -17.0           # every clip's speech level
CLIP_PEAK_DB = -3.0


TRIM_BELOW_DB = 30.0         # speech starts where a 10 ms window first comes within this many dB of the
                             # clip's loudest: the voice's start-up hiss (~40 dB below) never counts


def trim(sig, rate):
    """Cuts the silence and hiss off both ends at the speech onset (keeps 30 ms in front and 60 ms
    behind). The level is relative to the clip's own loudest 10 ms, not a fixed number."""
    win = int(0.01 * rate)
    count = len(sig) // win
    rms = np.sqrt(np.mean(sig[:count * win].reshape(count, win) ** 2, axis=1))
    live = np.nonzero(rms > np.max(rms) * 10 ** (-TRIM_BELOW_DB / 20))[0]
    return sig[max(0, live[0] * win - int(0.03 * rate)):(live[-1] + 1) * win + int(0.06 * rate)]


def render_all(base, texts, speaker, work):
    """Every text through ONE Piper process (the model loads once), same voice settings as render():
    a float array and the rate per text. Piper names each file after its text."""
    work.mkdir(parents=True, exist_ok=True)
    cmd = [str(PIPER), "-m", f"{base}.onnx", "-d", str(work), "--output-dir-naming", "text",
           "--length-scale", str(LENGTH_SCALE), "--sentence-silence", "0.08", "-s", str(speaker)]
    subprocess.run(cmd, input="\n".join(texts).encode(), check=True, capture_output=True)
    found = {}
    for text in texts:
        path = work / f"{text.rstrip('.')}.wav"   # Piper leaves the final full stop off the name
        with wave.open(str(path), "rb") as wav:
            rate = wav.getframerate()
            data = np.frombuffer(wav.readframes(wav.getnframes()), dtype=np.int16).astype(np.float64)
        path.unlink()
        found[text] = (data / 32768.0, rate)
    return found


def encode_mp3(pcm):
    """16-bit mono samples at CLIP_RATE as mp3 bytes."""
    import av, io
    buf = io.BytesIO()
    with av.open(buf, "w", format="mp3") as container:
        stream = container.add_stream("mp3", rate=CLIP_RATE)
        stream.layout = "mono"
        stream.bit_rate = CLIP_KBPS * 1000
        frame = av.AudioFrame.from_ndarray(pcm.reshape(1, -1), format="s16", layout="mono")
        frame.sample_rate = CLIP_RATE
        for packet in stream.encode(frame):
            container.mux(packet)
        for packet in stream.encode(None):
            container.mux(packet)
    return buf.getvalue()


def clip_pcm(sig, rate, radio=True):
    """One rendered call as the game's clip: the intercom (radio; else as spoken beside you),
    trimmed, levelled, at CLIP_RATE (16-bit)."""
    from scipy.signal import resample_poly
    sig = trim(intercom(sig, rate) if radio else sig, rate)
    voiced = sig[np.abs(sig) > 0.01]
    sig *= 10 ** (CLIP_RMS_DB / 20) / np.sqrt(np.mean(voiced ** 2))
    sig *= min(1.0, 10 ** (CLIP_PEAK_DB / 20) / np.max(np.abs(sig)))
    sig = resample_poly(sig, CLIP_RATE, rate)
    return np.round(np.clip(sig, -1, 1) * 32767).astype(np.int16)


def phrases(base, speaker, spec, out_dir):
    """The Dakar co-driver's general phrases (docs/specs/dakarvoice-phrases.txt: idea, words) as
    mp3 clips plus phrases.json, the same voice and settings as the pace notes."""
    import json
    rows = [row.split(None, 1) for row in spec.read_text().splitlines()
            if row.strip() and not row.startswith("#")]
    out_dir.mkdir(parents=True, exist_ok=True)
    for old in out_dir.glob("p*.*"):
        old.unlink()
    texts = [spoken(words.strip()) for _, words in rows]
    made = render_all(base, sorted(set(texts)), speaker, out_dir / "_piper")
    (out_dir / "_piper").rmdir()
    notes, total = [], 0
    for index, ((idea, words), text) in enumerate(zip(rows, texts)):
        pcm = clip_pcm(*made[text])
        data = encode_mp3(pcm)
        (out_dir / f"p{index:02d}.mp3").write_bytes(data)
        notes.append({"idea": idea, "clip": f"p{index:02d}", "durS": round(len(pcm) / CLIP_RATE, 2),
                      "text": words.strip()})
        total += len(data)
    (out_dir / "phrases.json").write_text(json.dumps({"voice": Path(base).name, "phrases": notes},
        indent=1) + "\n", newline="\n")
    print(f"dakar voice: {len(notes)} clips, {total / 1024:.0f} KB")


# who speaks each role: the owner's picks 12-25, speakers of en_GB-vctk-medium (p252, p282, p270)
ROLE_SPEAKERS = {"teacher": "p252", "examiner": "p282", "instructor": "p270"}
LINES_LENGTH_SCALE = 0.98     # a person beside you, not a pace note


def said(words):
    """A line in capitals as a sentence, so no word is spelled out."""
    text = re.sub(r"(^|[.!?:] )([a-z])", lambda m: m.group(1) + m.group(2).upper(), words.lower())
    return re.sub(r"\bcar park ([ab])\b", lambda m: "car park " + m.group(1).upper(), text)


def role_lines(base, spec, out_dir):
    """Every line of tools/instructorlines.mjs (role, clip id, written, spoken) as an mp3 in its
    role's own voice, and the manifest the game reads (missions/instructorvoice.ts). A line whose
    clip is there keeps it (delete the file to say it again); a clip no line uses is deleted. The
    manifest holds each clip's length, durS: the next words wait for it (missions/voicehold.ts)."""
    import json
    global LENGTH_SCALE
    LENGTH_SCALE = LINES_LENGTH_SCALE
    ids = json.loads(Path(f"{base}.onnx.json").read_text(encoding="utf8"))["speaker_id_map"]
    found, total = [], 0
    for role in ROLE_SPEAKERS:
        (out_dir / role).mkdir(parents=True, exist_ok=True)
    rows = [row.split("\t") for row in spec.read_text(encoding="utf8").splitlines()]
    wanted = {(role, clip_id) for role, clip_id, _, _ in rows}
    listing = out_dir / "manifest.json"
    lengths = {(clip["role"], clip["id"]): clip["durS"]
               for clip in json.loads(listing.read_text())["clips"]} if listing.exists() else {}
    for old in out_dir.glob("*/*.mp3"):
        if (old.parent.name, old.stem) not in wanted:
            old.unlink()
    for role, clip_id, _, words in rows:
        note = {"role": role, "id": clip_id}
        found.append(note)
        if (out_dir / role / f"{clip_id}.mp3").exists() and (role, clip_id) in lengths:
            note["durS"] = lengths[role, clip_id]
            continue
        pcm = clip_pcm(*render(base, said(words), ids[ROLE_SPEAKERS[role]]), radio=False)
        data = encode_mp3(pcm)
        (out_dir / role / f"{clip_id}.mp3").write_bytes(data)
        total += len(data)
        note["durS"] = round(len(pcm) / CLIP_RATE, 2)
        print(f"{role} {len(pcm) / CLIP_RATE:.1f} s  {said(words)}")
    listing.write_text(json.dumps({"clips": found}, indent=1) + "\n",
        newline="\n")
    print(f"{len(found)} clips, {total / 1024:.0f} KB of new ones")


def part_rows(level_id):
    """The part clips of a stage (docs/specs/pacenotes-partclips.txt, for ?ailongcall): per call
    clip name, its parts as (part number, start m, words), in order."""
    found = {}
    path = REPO / "docs" / "specs" / "pacenotes-partclips.txt"
    for row in path.read_text().splitlines():
        if row.startswith("#") or not row.strip():
            continue
        stage, clip, part, start, words = row.split(None, 4)
        if stage == level_id:
            found.setdefault(clip, []).append((int(part[1:]), int(start), words.strip()))
    return {clip: sorted(parts) for clip, parts in found.items()}


def kept_clips(out_dir):
    """The clips a stage's folder already holds, by their spoken words: (mp3 bytes, seconds). A call
    whose words did not change keeps its clip when the calls are renumbered (Piper never says the
    same words twice the same way, so a re-render would change a clip that was already approved)."""
    import json
    path = out_dir / "notes.json"
    found = {}
    if not path.exists():
        return found
    for note in json.loads(path.read_text())["notes"]:
        for item in [note, *note.get("parts", [])]:
            file = out_dir / f"{item['clip']}.mp3"
            if file.exists():
                found.setdefault(spoken(item["text"]), (file.read_bytes(), item["durS"]))
    return found


def clips(base, speaker, level_id, out_dir):
    """One mp3 per call of a stage's pace-note list, plus notes.json (where each call starts and how
    long it runs) - what the game's co-driver plays (src/game/codriver.ts). A call of two or more
    parts also gets one mp3 per part (<call clip>p<k>) and a "parts" list in its note. Calls (and
    parts) whose words are already in the folder keep that clip; only the others are rendered.
    Delete notes.json first to render them all."""
    import json
    source = REPO / "docs" / "specs" / f"pacenotes-{level_id}.txt"
    rows = [(int(row[:4]), row[8:].strip()) for row in source.read_text().splitlines()
            if re.match(r"\d{4} m", row)]
    parts = part_rows(level_id)
    out_dir.mkdir(parents=True, exist_ok=True)
    kept = kept_clips(out_dir)
    for old in out_dir.glob("n*.*"):
        old.unlink()
    spoken_rows = [spoken(call) for _, call in rows]
    spoken_parts = [spoken(words) for plist in parts.values() for _, _, words in plist]
    fresh = sorted(set(spoken_rows + spoken_parts) - set(kept))
    made = {}
    if fresh:
        made = render_all(base, fresh, speaker, out_dir / "_piper")
        (out_dir / "_piper").rmdir()
    notes, total = [], 0

    def write(name, text):
        nonlocal total
        if text in kept:
            data, seconds = kept[text]
        else:
            pcm = clip_pcm(*made[text])
            data, seconds = encode_mp3(pcm), round(len(pcm) / CLIP_RATE, 2)
        (out_dir / f"{name}.mp3").write_bytes(data)
        total += len(data)
        return seconds

    for index, ((dist, call), text) in enumerate(zip(rows, spoken_rows)):
        name = f"n{index:02d}"
        note = {"s": dist, "clip": name, "durS": write(name, text), "text": call}
        if name in parts:
            note["parts"] = [{"s": start, "clip": f"{name}p{k}",
                              "durS": write(f"{name}p{k}", spoken(words)), "text": words}
                             for k, start, words in parts[name]]
        notes.append(note)
    missing = set(parts) - {note["clip"] for note in notes}
    if missing:
        raise SystemExit(f"{level_id}: part clips name calls that do not exist: {sorted(missing)}")
    (out_dir / "notes.json").write_text(json.dumps({"level": level_id, "voice": Path(base).name,
        "notes": notes}, indent=1) + "\n", newline="\n")
    print(f"{level_id}: {len(notes)} calls, {sum(len(p) for p in parts.values())} part clips, "
          f"{total / 1024:.0f} KB, {len(fresh)} rendered, {len(set(spoken_rows + spoken_parts) & set(kept))} kept")


def main():
    if sys.argv[1] == "--lines":
        role_lines(sys.argv[2], Path(sys.argv[3]), Path(sys.argv[4]))
        return
    if sys.argv[1] == "--phrases":
        phrases(sys.argv[2], int(sys.argv[3]), Path(sys.argv[4]), Path(sys.argv[5]))
        return
    if sys.argv[1] == "--clips":
        clips(sys.argv[2], int(sys.argv[3]), sys.argv[4], Path(sys.argv[5]))
        return
    base, out_dir = sys.argv[1], Path(sys.argv[2])
    speaker = int(sys.argv[3]) if len(sys.argv) > 3 and ',' not in sys.argv[3] and out_dir.name != '-' else None
    name = sys.argv[4] if len(sys.argv) > 4 else Path(base).name
    if out_dir.name == "-":
        # pitch scan: every speaker says one call; prints its median pitch
        for spk in ([int(v) for v in sys.argv[3].split(',')] if ',' in sys.argv[3] else range(int(sys.argv[3]))):
            sig, rate = render(base, spoken("HAIRPIN RIGHT LONG DON'T CUT CAUTION 80"), spk)
            print(f"speaker {spk}: {pitch_hz(sig, rate):.0f} Hz")
        return
    lines = {row[:4]: row[8:].strip() for row in NOTES.read_text().splitlines()
             if re.match(r"\d{4} m", row)}
    parts, rate = [], 22050
    for key in PICK:
        sig, rate = render(base, spoken(lines[key]), speaker)
        print(f"  {key}: '{spoken(lines[key])}' {len(sig) / rate:.2f} s")
        parts += [intercom(sig, rate), np.zeros(int(GAP_S * rate))]
    mix = np.concatenate([np.zeros(int(0.3 * rate))] + parts)
    mix *= 10 ** (PEAK_DB / 20) / np.max(np.abs(mix))
    out_dir.mkdir(parents=True, exist_ok=True)
    wav_path = out_dir / f"{name}.wav"
    pcm = np.round(mix * 32767).astype(np.int16)
    with wave.open(str(wav_path), "wb") as wav:
        wav.setnchannels(1); wav.setsampwidth(2); wav.setframerate(rate); wav.writeframes(pcm.tobytes())
    import av
    with av.open(str(out_dir / f"{name}.mp3"), "w") as container:
        stream = container.add_stream("mp3", rate=rate)
        stream.layout = "mono"
        frame = av.AudioFrame.from_ndarray(pcm.reshape(1, -1), format="s16", layout="mono")
        frame.sample_rate = rate
        for packet in stream.encode(frame):
            container.mux(packet)
        for packet in stream.encode(None):
            container.mux(packet)
    voiced = mix[np.abs(mix) > 0.01]
    print(f"{name}: {len(mix) / rate:.1f} s, peak {db(np.max(np.abs(mix))):.1f} dBFS, "
          f"speech RMS {db(np.sqrt(np.mean(voiced ** 2))):.1f} dBFS, pitch {pitch_hz(mix, rate):.0f} Hz, clipped samples "
          f"{int(np.sum(np.abs(pcm) >= 32767))}")


main()
