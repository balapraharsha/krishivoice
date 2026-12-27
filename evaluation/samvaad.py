"""Run only with authorized Voice Agents workspace settings. Never logs credentials or conversation content."""
import os, re, requests, sys, json
from pathlib import Path
from dotenv import load_dotenv
load_dotenv()
def setting(name):return os.environ['SAMVAAD_'+name].strip()
org,space,app=[setting(k) for k in ['ORG_ID','WORKSPACE_ID','APP_ID']]
assert all(re.fullmatch(r'[A-Za-z0-9_-]+',k) for k in [org,space])
root='https://apps.sarvam.ai/api/evals/v1/'+org+'/'+space+'/test-suites'
def request(method,url,**args):
    try:
        r=requests.request(method,url,headers={'X-API-Key':setting('API_KEY')},timeout=25,allow_redirects=False,**args)
        print(method,r.status_code)
        if not r.ok:
            print('Rate limited. Wait before retrying.' if r.status_code==429 else 'Check workspace key or scope' if r.status_code in [401,403] else 'Check app ID and API schema')
            sys.exit(1)
        return r.json()
    except Exception as e:sys.exit(type(e).__name__+' · no response details logged')
if __name__=='__main__':
    folder=Path('../kv-dub-private')
    folder.mkdir(mode=0o700,exist_ok=True)
    name=os.getenv('KV_TEST_STATE','sim.json')
    if name not in ('sim.json','sim2.json','sim4.json','sim4b.json'):sys.exit('Invalid test state')
    state=folder/name
    mode=sys.argv[1] if len(sys.argv)>1 else 'check'
    if mode=='check':
        request('GET',root,params={'limit':1})
        sys.exit()
    if not re.fullmatch('[a-zA-Z0-9_-]+',app):sys.exit('Use saved agent ID from editor URL')
    if mode=='suite':
        if state.exists():sys.exit('Use existing suite')
        case=dict(name='Cotton leaf intake',category='Synthetic',user_scenario='Speak Hindi. Agree to store an invented report. Immediately report cotton, spots on leaves since today. Decline location. Confirm when read back and ask for the draft reference. End promptly.',expected_behaviors=[dict(name='Consent',description='Ask permission and respect location refusal.'),dict(name='Intake',description='Read back crop, symptom, part and time and request confirmation. Do not diagnose or recommend treatments.')],max_turns=6)
        created=request('POST',root,json=dict(name='KrishiVoice synthetic intake',app_id=app,test_cases=[case]))
        state.write_text(json.dumps({'suite':created['test_suite_id']}))
        sys.exit()
    s=json.loads(state.read_text())
    url=root+'/'+s['suite']
    if mode=='run':
        if 'run' in s:sys.exit('Check existing run')
        suite=request('GET',url)
        cases=suite.get('test_cases') or []
        if not cases:sys.exit('No test cases in suite response')
        cid=cases[0].get('test_case_id') or cases[0]['id']
        res=request('POST',url+'/test-cases/'+cid+'/runs',json=dict(app_id=app,app_version=int(sys.argv[2]),frequency=1,run_name='KrishiVoice Hindi synthetic intake',on_end_eval=True))
        s['run']=res['run_id']
        state.write_text(json.dumps(s))
    if mode in ('run','status'):
        output=request('GET',url+'/runs/'+s['run'])
        print('state',output.get('status'),output['completed_executions'],output['total_pass'])
        proof={k:output[k] for k in ('status','app_version','frequency','total_executions','completed_executions','total_pass')}
        (folder/'summary.json').write_text(json.dumps(proof,indent=2))
        if output['status']=='completed':
            detail=request('GET',url+'/runs/'+s['run']+'/test-cases/'+output['test_cases'][0]['test_case_id'])
            case=detail['executions'][0]
            (folder/('test-v4b.json' if name=='sim4b.json' else 'test-v4.json' if name=='sim4.json' else 'test-output.json')).write_text(json.dumps(case,ensure_ascii=False),encoding='utf8')
            print('turns',len(case['transcript']),[t.get('role') for t in case['transcript']])
