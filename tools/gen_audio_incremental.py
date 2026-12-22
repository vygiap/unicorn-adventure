import json,sys,os,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('/tmp/kok/kokoro-v1.0.onnx','/tmp/kok/voices-v1.0.bin')
V='bf_emma'; LANG='en-gb'
items=json.load(open('/tmp/abuild/items.json'))
D=json.load(open('/tmp/abuild/snd.json'))
out='/tmp/abuild/out2'; os.makedirs(out,exist_ok=True)
sprites={}
gap=np.zeros(int(24000*0.35),dtype=np.float32)
for n,it in enumerate(items):
    try:
        if it['mode']=='sound':
            ipa,kw=D[it['text']]
            if ipa is None:
                a,sr=k.create(kw,voice=V,speed=.9,lang=LANG)
            else:
                ph=ipa+'. '+k.tokenizer.phonemize(kw,lang=LANG)
                a,sr=k.create(ph,voice=V,speed=.75,lang=LANG,is_phonemes=True)
        else:
            t=it['text']
            sp=.88 if it['sprite']=='words' else .92
            if it['sprite']=='words': t=t.replace("'s","'s")
            a,sr=k.create(t,voice=V,speed=sp,lang=LANG)
    except Exception as e:
        print('FAIL',it['key'],e,flush=True); continue
    sprites.setdefault(it['sprite'],[]).append((it['key'],a.astype(np.float32)))
    if n%100==0: print(n,len(items),flush=True)
man=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../audio/manifest.json')))
for name,lst in sorted(sprites.items()):
    si=len(man['sprites'])
    buf=[gap]; pos=len(gap)
    for key,a in lst:
        # fade edges
        f=min(240,len(a)//4); a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f)
        man['clips'][key]=[si,round(pos/24000,3),round(len(a)/24000,3)]
        buf+= [a,gap]; pos+=len(a)+len(gap)
    wav=f'{out}/{name}.wav'; sf.write(wav,np.concatenate(buf),24000)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',wav,'-ac','1','-ar','24000','-b:a','48k',f'{out}/{name}.mp3'],check=True)
    os.remove(wav); man['sprites'].append(name+'.mp3')
json.dump(man,open(f'{out}/manifest.json','w'),separators=(',',':'))
print('done',len(man['clips']))
