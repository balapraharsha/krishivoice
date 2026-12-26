"""Operator-side single-page import. Never upload private documents."""
import io, os, sys, time, json, hashlib, zipfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from dotenv import load_dotenv
import requests

def parse(path):
    image = Image.open(path)
    if image.format not in ('PNG','JPEG') or image.width*image.height>5000000 or getattr(image,'n_frames',1)!=1:
        raise ValueError('Use one small PNG or JPEG')
    buf=io.BytesIO()
    image.convert('RGB').save(buf,'PDF',resolution=120)
    key=os.environ['SARVAM_API_KEY']
    base='https://api.sarvam.ai/doc-ai/v1/job/'
    def call(method,route,**kwargs):
        r=requests.request(method,base+route,headers={'api-subscription-key':key},timeout=25,allow_redirects=False,**kwargs)
        print(route.split('/')[-1],r.status_code)
        if not r.ok: raise RuntimeError('Document service unavailable')
        return r.json()
    start=time.monotonic()
    job=call('POST','parse',files={'file':('inspection.pdf',buf.getvalue(),'application/pdf')},data={'language':'en-IN','output_format':'md'})
    for _ in range(20):
        time.sleep(3)
        state=call('GET',job['job_id']+'/status')
        print(state['status'])
        if state['status']=='completed':break
        if state['status'] not in ('pending','running','queued','processing'):raise RuntimeError('Review job in provider dashboard')
    else: raise TimeoutError('Check dashboard before retry')
    url=call('GET',job['job_id']+'/download-url')['url']
    if not url.startswith('https://'):raise ValueError('Bad link')
    with zipfile.ZipFile(io.BytesIO(requests.get(url,timeout=20).content)) as z:
        item=next(a for a in z.infolist() if a.filename.endswith('.md') and a.file_size<20000)
        text=z.read(item).decode()
    return dict(page=1,sha256=hashlib.sha256(path.read_bytes()).hexdigest(),text=text,ms=round((time.monotonic()-start)*1000),pages=state.get('usage',{}).get('pages_processed'))

if __name__=='__main__':
    load_dotenv()
    if sys.argv[1:]==['--fixture']:
        p=Path('docs/inspection.png')
        im=Image.new('RGB',(1050,800),'white')
        ImageDraw.Draw(im).multiline_text((60,80),'SYNTHETIC INSPECTION  /  KV 03\n\nCrop: Cotton\nSymptoms: Leaf spots\nLocation: Demo farm A\nObservation: 26 December 2026\n\nPending expert inspection',fill='black',font=ImageFont.truetype('arial.ttf',40),spacing=26)
        im.save(p)
    elif len(sys.argv)==3 and sys.argv[1]=='--synthetic':p=Path(sys.argv[2])
    else:sys.exit('Use --fixture or --synthetic PATH after checking free credits')
    out=p.with_suffix('.json')
    if out.exists():sys.exit('Review existing result before retry')
    try:out.write_text(json.dumps(parse(p),ensure_ascii=False,indent=2),'utf8')
    except Exception as err:sys.exit('Import stopped: '+type(err).__name__+' . Check job status before retrying.')
