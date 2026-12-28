# Audit mutations from the independent 29 December assessment.
import json, subprocess, tempfile, pathlib, zipfile, io
M=[('backend/routes.mjs',"approve: ['expert', 'verified rejected inconclusive', 'approved']","approve: ['expert', 'assigned verified rejected inconclusive', 'approved']",'approve without review'),
('backend/routes.mjs',"resolve: ['supervisor', 'acknowledged', 'resolved']","resolve: ['supervisor', 'approved acknowledged', 'resolved']",'close before acknowledgement'),
('backend/routes.mjs',"Object.hasOwn(flow, a) && flow[a][0] === role","Object.hasOwn(flow, a)",'drop role check on transitions'),
('backend/routes.mjs',"req.headers.get('x-kv-proxy') === env.KV_PROXY_SECRET","true",'drop proxy secret'),
('backend/routes.mjs',"'Remove diagnostic or chemical instructions',","'Remove diagnostic or chemical instructions' && '',",'control: message only'),
('domain.mjs',"(value!==null&&(!validText(value,120)||!source.includes(value)))","(false)",'accept unquoted model output'),
('domain.mjs',"if(numbers(source)!==numbers(text))","if(false)",'ignore number changes in translation'),
('domain.mjs',"if(negative(source)!==negative(text))","if(false)",'ignore negation changes in translation'),
('backend/providers.mjs',"AND total+?<=?","AND total+?<=?+999999",'raise hard spend ceiling'),
('vercel/api/workflow.mjs',"s.attempt<2&&","",'unlimited retries'),
('vercel/api/workflow.mjs',"ensure(!locks.has(s.sid),'An operation is running',409)","",'drop in-flight lock'),
('backend/routes.mjs',"b.cycle === c.cycle && ","",'drop review cycle check'),
('backend/database.mjs',"WHERE expires<=?","WHERE expires>=?",'expire wrong audio')]

out=[]
with tempfile.TemporaryDirectory() as tmp:
    root=pathlib.Path(tmp)
    with zipfile.ZipFile(io.BytesIO(subprocess.check_output(['git','archive','--format=zip','HEAD']))) as z:
        z.extractall(root)
    def run():
        return subprocess.run(['node','--test','worker.test.mjs',*sorted(str(x.relative_to(root)) for x in (root/'evaluation').glob('*.test.mjs'))],cwd=root,capture_output=True,encoding='utf8',errors='replace',timeout=120)
    base=run()
    if base.returncode: raise RuntimeError(base.stdout[-1200:])
    for file,before,after,name in M:
        target=root/file
        src=target.read_text('utf8')
        if before not in src:
            out.append([name,'pattern not found'])
            continue
        target.write_text(src.replace(before,after,1),'utf8')
        result=run()
        target.write_text(src,'utf8')
        out.append([name,'detected' if result.returncode else 'SURVIVED',next((l for l in result.stdout.splitlines() if l.startswith(('ℹ fail ','# fail '))),'')])
        print(ascii(out[-1]),flush=True)
pathlib.Path('evaluation/mutations.json').write_text(json.dumps(out,indent=2)+'\n','utf8')
