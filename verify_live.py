"""Explicitly opt-in, synthetic TTS -> STT -> LLM -> approval -> TTS probe."""
import os, sys, time, json, io, wave, base64, math
from pathlib import Path
from uuid import uuid4
from dotenv import load_dotenv
from fastapi.testclient import TestClient
if __name__ != '__main__' or '--confirmed-free' not in sys.argv:
    raise SystemExit('Requires --confirmed-free and a verified free balance')
load_dotenv(os.getenv('KEY_FILE','.env'))
assert os.getenv('SARVAM_API_KEY')
os.environ['FIELD_DB']=':memory:'
import field
ledger=Path('.probe-ledger')
client=TestClient(field.app)
client.get('/')
real=field.httpx.post
def log(**event):
    print(json.dumps(event,ensure_ascii=True),flush=True)

def measured(url,**kw):
    path=url.split('ai/')[-1]
    args=kw.get('json',{})
    if 'text' in args:
        reserve=math.ceil(len(args['text'])*3.6)
    elif 'files' in kw:
        reserve=math.ceil(len(kw['files']['file'][1])/32000*10)+12
    else:
        reserve=100
    spent=int(ledger.read_text()) if ledger.exists() else 0
    if spent+reserve>2000:
        raise RuntimeError('Probe allowance exhausted')
    ledger.write_text(str(spent+reserve))
    start=time.monotonic()
    try:
        r=real(url,**kw)
    except Exception as ex:
        log(path=path,error=type(ex).__name__)
        raise
    data=r.json() if 'json' in r.headers.get('content-type','') else {}
    log(path=path,status=r.status_code,ms=round((time.monotonic()-start)*1000),
        usage=data.get('usage'),transcript=data.get('transcript'),characters=len(args.get('text','')),
        reserved_milliruppees=spent+reserve,error_type=str(data.get('error',{}).get('code','')) if isinstance(data.get('error'),dict) else '')
    return r
field.httpx.post=measured

def action(role,op,**params):
    r=client.post('/api/'+role,headers={'x-field':'1'},json=dict(id=uid,action=op,lang=lang,**params))
    if r.status_code!=200:
        log(stage=op,status=r.status_code,detail=str(r.json()['detail'])[:80])
        raise ValueError
    return r.json()

for lang,source,crop,symptoms,update in [
    ('te-IN','వరి ఆకులు పసుపుగా ఉన్నాయి','వరి','ఆకులు పసుపుగా ఉన్నాయి','రేపు పొలం చూస్తాం'),
    ('hi-IN','धान की पत्तियाँ पीली हैं','धान','पत्तियाँ पीली हैं','कल खेत देखेंगे')]:
    uid=str(uuid4())
    log(language=lang,synthetic=source)
    try:
        raw=field.provider('probe','text-to-speech',json=dict(model='bulbul:v3',speaker='shubh',target_language_code=lang,
            text=source,speech_sample_rate=16000,output_audio_codec='wav'))['audios'][0]
        with wave.open(io.BytesIO(base64.b64decode(raw))) as f:
            log(seconds=round(f.getnframes()/f.getframerate(),3),hz=f.getframerate())
        case=action('worker','sync',audio=raw)
        log(evidence=case['evidence'])
        if action('worker','sync',audio=raw)['id']!=uid: raise ValueError
        facts=dict.fromkeys(field.keys,'')
        facts.update(crop=crop,symptoms=symptoms)
        action('worker','confirm',facts=facts)
        action('worker','voice')
        action('supervisor','assign')
        action('expert','verify',note='Synthetic fixture checked against reference')
        action('expert','approve',note=update)
        action('farmer','voice')
        assert action('farmer','voice')['cached']
        action('farmer','acknowledge')
        log(final=action('supervisor','resolve')['state'])
    except Exception as e:
        log(failure=type(e).__name__)
        break
