# Like gen_audio_incremental.py, but it also says the Vietnamese pieces (mode 'vi') with the Piper voice vi_VN-vais1000-medium
# (made from the VAIS-1000 recordings, CC BY 4.0). It comes from the sherpa-onnx releases on GitHub, tag tts-models.
# pip install kokoro-onnx soundfile numpy;  python gen_audio_vi.py items.json out_folder kokoro_folder voice_folder
# items.json holds only the lines that are not in ../audio/manifest.json yet.
import json, os, subprocess, sys
import unicodedata, numpy as np, onnxruntime as ort, phonemizer, soundfile as sf
from kokoro_onnx import Kokoro # also sets up espeak for phonemizer
items, out, kok, vi = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3], sys.argv[4]
os.makedirs(out, exist_ok=True)
en = Kokoro(f'{kok}/kokoro-v1.0.onnx', f'{kok}/voices-v1.0.bin')
cfg = json.load(open(f'{vi}/vi_VN-vais1000-medium.onnx.json')); IDS, RATE = cfg['phoneme_id_map'], cfg['audio']['sample_rate']
viet = ort.InferenceSession(f'{vi}/vi_VN-vais1000-medium.onnx', providers=['CPUExecutionProvider'])
def say(text, slow=1.6):
    ph = unicodedata.normalize('NFD', phonemizer.phonemize(text, language=cfg['espeak']['voice'], backend='espeak', with_stress=True, preserve_punctuation=True).strip())
    lost = [c for c in ph if c not in IDS]
    if lost: print('no sound for', lost, 'in', text)
    ids = [*IDS['^'], *IDS['_']] + [i for c in ph if c in IDS for i in (*IDS[c], *IDS['_'])] + [*IDS['$']]
    return viet.run(None, {'input': np.array([ids], np.int64), 'input_lengths': np.array([len(ids)], np.int64), 'scales': np.array([.4, slow, .5], np.float32)})[0].squeeze()
gap, sprites = np.zeros(int(24000 * .35), np.float32), {}
for it in items:
    if it['mode'] == 'vi':
        a = say(it['text'])
        n = int(len(a) * 24000 / RATE); a = np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype(np.float32)
        a *= .7 / max(.05, np.abs(a).max())
    else:
        a, _ = en.create(it['text'], voice='bf_emma', speed=.92, lang='en-gb'); a = a.astype(np.float32)
    f = min(240, len(a) // 4); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
    sprites.setdefault(it['sprite'], []).append((it['key'], a))
man = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../audio/manifest.json')))
for name, lst in sorted(sprites.items()):
    buf, pos, si = [gap], len(gap), len(man['sprites'])
    for key, a in lst:
        man['clips'][key] = [si, round(pos / 24000, 3), round(len(a) / 24000, 3)]; buf += [a, gap]; pos += len(a) + len(gap)
    wav = f'{out}/{name}.wav'; sf.write(wav, np.concatenate(buf), 24000)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '24000', '-b:a', '48k', f'{out}/{name}.mp3'], check=True)
    os.remove(wav); man['sprites'].append(name + '.mp3')
json.dump(man, open(f'{out}/manifest.json', 'w'), separators=(',', ':')); print('done', len(items))
