"""Run from the repository root with an authenticated environment. Private files stay outside Git."""
import json, os, hashlib, time, sys, wave
from pathlib import Path
from urllib.parse import urlparse
import requests

root=Path('../kv-dub-private')
root.mkdir(mode=0o700,exist_ok=True)
state=root/'job.json'
events=root/'events.json'
log=json.loads(events.read_text()) if events.exists() else []
def record(step,status):
    log.append([step,status])
    events.write_text(json.dumps(log,indent=2))
    print(step,status,flush=True)

def call(method,path,**args):
    r=requests.request(method,'https://api.sarvam.ai/'+path,headers={'api-subscription-key':os.environ['SARVAM_API_KEY']},allow_redirects=False,timeout=30,**args)
    record(path.split('/')[-1],r.status_code)
    if not r.ok:
        err=r.json()
        print('Provider rejected request')
        sys.exit(1)
    return r.json()

def signed(method,url,**args):
    u=urlparse(url)
    if u.scheme!='https' or not u.hostname or not (u.hostname.endswith(('.sarvam.ai','.blob.core.windows.net','.amazonaws.com','.googleapis.com'))):sys.exit('Review storage host')
    r=requests.request(method,url,timeout=40,allow_redirects=False,**args)
    record(method,r.status_code)
    if not 200<=r.status_code<300:sys.exit('Transfer failed')
    return r.content

def main(mode):
    import base64
    source=root/'source.wav'
    if mode=='create':
        if state.exists():sys.exit('Job already exists')
        payload=dict(src_lang='hi-IN',target_langs=['te-IN'],voice_cloning=False,voice_id='ishita',num_speakers=1,editor_flow=False,export_options=['audio'])
        data=call('POST','dubbing/jobs',json=payload)['data']
        state.write_text(json.dumps(data))
        print('job created',data.get('voice_cloning'),data.get('voice_id'))
        return
    data=json.loads(state.read_text())
    base='dubbing/jobs/'+data['job_id']+'/'
    if mode=='source':
        if source.exists():sys.exit('Source already exists')
        clip=call('POST','text-to-speech',json=dict(model='bulbul:v3',speaker='shubh',target_language_code='hi-IN',text='फसल का नाम और लक्षण बताइए।',speech_sample_rate=16000,output_audio_codec='wav'))
        source.write_bytes(base64.b64decode(clip['audios'][0]))
    with wave.open(str(source)) as w:
        duration=w.getnframes()/w.getframerate()
    print('source seconds',duration)
    if mode=='source':return
    if mode=='start':
        if not 1<=duration<=5 or data.get('voice_cloning') is not False or data.get('voice_id')!='ishita':sys.exit('Check price or preset')
        if (root/'started').exists():sys.exit('Poll existing job')
        signed('PUT',data['upload_url'],data=source.read_bytes(),headers={'x-ms-blob-type':'BlockBlob','Content-Type':'audio/wav'})
        (root/'started').touch(exist_ok=False)
        call('POST',base+'start')
    if mode not in ('poll','start'):sys.exit('Invalid command')
    for i in range(30):
        status=call('GET',base+'live-status')['data']['status']
        record('pipeline',status)
        if status=='failed':sys.exit('Dubbing failed')
        if status=='completed':
            for item in call('GET',base+'export-status')['data']['exports']:
                record('audio export',item['status'])
                if item['status']=='completed' and item['export_type']=='audio':
                    audio=signed('GET',item['download_url'])
                    if not audio.startswith(b'RIFF') or len(audio)>3000000:sys.exit('Check output format')
                    (root/'dub.wav').write_bytes(audio)
                    print('SHA256',hashlib.sha256(audio).hexdigest())
                    return
        time.sleep(4)
    sys.exit('Pending. Use poll, do not create another job.')

if __name__=='__main__':
    try:main(sys.argv[1])
    except Exception as e:sys.exit(type(e).__name__+' · stopped without exposing signed URLs')
