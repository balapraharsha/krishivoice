from pathlib import Path
import csv,re,json,collections
d=Path('audit')
def load(n):return json.loads((d/(n+'.json')).read_text('utf8'))
def save(f,rows):
 with Path(f).open('w',encoding='utf8',newline='') as fp:csv.writer(fp).writerows(rows)
matrix=[['ID','Area','Method','Probe','Expected','Observed','Status','Artifact']]
for n in ['probes','extra','lifecycle','delivery']:
 for i,r in enumerate(load(n)):
  matrix.append([n+'-'+str(i+1),r['area'],'local synthetic / mock',r['name'],r['expected'],r['actual'],r['status'],'audit/'+n+'.json'])
print(collections.Counter(x[6] for x in matrix[1:]))
for r in matrix[1:]:
 if r[6]=='FAIL':print(r[0],r[3])
for i,x in enumerate(load('load')):
 matrix.append(['K'+str(i+1),'K','SQLite','%s sessions / %s cases'%(x['users'],x['n']),0,x['errors']+x['dup']+x['lost'],'PASS' if not any(x[k] for k in ['errors','dup','lost']) else 'FAIL','audit/load.json'])
for i,line in enumerate((d/'d4.log').read_text().splitlines()):
 v=line.split()
 if len(v)==7:matrix.append(['M'+str(i),'M','Edge public',v[0]+' document width',v[1],v[2],'PASS' if v[1]==v[2] else 'FAIL','audit/d4.log'])
recovery=(d/'recovery.log').read_text()
playable='after close during recording 1\n' in recovery and 'recovered playable audio ' in recovery
for i,(desc,expected,observed) in enumerate([('Recording interrupted before stop','recoverable','recoverable' if playable else ('no draft' if 'after close during recording 0' in recovery else 'unverified')),('Damaged draft','visible warning','visible warning' if re.search(r'warning [1-9]',(d/'recovery.log').read_text()) and 'explicit damaged draft removal confirmed' in (d/'recovery.log').read_text() else 'hidden'),('Quota exhaustion','warning','warning' if 'quota warning shown' in (d/'recovery.log').read_text() else 'unverified')]):
 matrix.append(['E'+str(i),'E','Edge synthetic',desc,expected,observed,'PASS' if expected==observed else 'FAIL','audit/recovery.log'])
old=list(csv.reader(open(d/'p1-baseline.csv',encoding='utf8')))
assert len(matrix)==len(old)==241
for prior,current in zip(old[1:],matrix[1:]):
 assert prior[:4]==current[:4],current[0]
 if current[0]=='lifecycle-2':
  assert int(current[4])>0 and int(current[4])==int(current[5])
 elif current[0]=='lifecycle-8':
  # CSV serializes null as an empty field. Require an actual JSON null.
  assert prior[4]=='' and current[4] is None and current[5] is None
 else:assert prior[4]==str(current[4]),current[0]
 assert (current[6]=='PASS')==(str(current[4])==str(current[5])),current[0]
save(d/'ADVERSARIAL_TEST_MATRIX.csv',matrix)
print(len(matrix)-1,collections.Counter(x[6] for x in matrix[1:]))
s=Path('docs-archive/FEATURE_COMPLETION_REPORT.md').read_text('utf8')
sets=[set(re.findall(r'\d\d-\d\d',b)) for a,b in re.findall(r'^\*\*([^*]+)\*\* (\d\d-\d\d.*)',s,re.M)]
claims=list(csv.reader(open('docs-archive/feature-audit.csv',encoding='utf8')))[1:]
assert len(claims)==len({r[0] for r in claims})==418
mapping={}
def mark(ids,state,source):
 for k in ids.split():mapping[k]=[state,source]
mark('02-01 02-04 02-05 03-06 03-09 03-14 03-15 11-06','HISTORICAL / MOCK','day3.json + lifecycle.json + localedge.log. No fresh API call')
mark('03-10 04-01 04-04 04-13 19-01','BOUNDED','probes.json and lifecycle.json. Literal grounding only')
mark('03-12 19-70','MOCK','localedge.log, browser.mjs, no linguistic or semantic validation')
mark('03-16','PARTIAL','flow4.log + journey.log, no continuous live provider speech journey')
mark('05-01 05-02 05-03 05-05 05-08 05-10 05-11 05-13 05-14','BOUNDED','offline4.log, recovery.log. Stopped recordings only, mock sync')
mark('05-15 05-16 05-17','BOUNDED','node.txt + lifecycle.json + extra.json. Single case, one STT on insert retry')
mark('06-02 06-04 06-06 06-10 06-17 12-05 19-34','LIVE SAMPLE','keyboard.log + flow4.log')
mark('06-03 06-08 06-09 08-15 08-17 13-05 13-07 13-09 13-14 19-15 19-68 19-73','LOCAL','node.txt + lifecycle.json. Permission tests use fixtures')
mark('06-11 06-15 11-03 11-07','LOCAL','probes.json + worker.test.mjs KV01 and KV02')
mark('07-07 07-08 07-09 07-20','BOUNDED','probes.json + d4-live-geography.png. Candidate only')
mark('07-11','PARTIAL','probes.json. Unique labels do not prove independent farms')
mark('19-08','BOUNDED','node.txt, lifecycle.json. No model-created diagnosis observed')
mark('19-66','BOUNDED','extra.json. Ten sampled negative phrases tested, not universal')
assert set(mapping)==sets[1] and len(mapping)==58
out=[['ID','Description','Original204','Mandatory58','Baseline claim','Audit disposition','Evidence or recorded gap']]
for r in claims:
 k=r[0]
 assert (k in sets[0])==(r[18]=='yes')
 out.append([k,r[1],r[18],k in mapping,r[6],*mapping.get(k,['UNVERIFIED',r[14] if r[6]!='COMPLETE' else 'Trace only. '+r[12]])])
save('audit/requirements.csv',out)
print(collections.Counter(x[0] for x in mapping.values()))
print(collections.Counter(r[6] for r in claims if r[0] in sets[0]))
perf=load('load')
fields=list(perf[0])
(d/'PERFORMANCE_BENCHMARK.md').write_text("""# Local read benchmark

Run node audit/load.mjs from the audit clone. Each cell uses three simultaneous list rounds against the actual Worker, with minimal synthetic rows divided among independent users, bypassing the normal ten-case write ceiling for seeding. No HTTP transport, provider, network, cloud database or browser rendering. Synthetic minimal records exclude audio. Zero would mean no observed count mismatch, duplicate ID or response error. Lost counts compare cardinality only. RPS is aggregate. Latencies in ms use nearest rank. CPU is process time divided by elapsed time, can exceed one core. RSS samples process memory in MiB. DB time is mean standalone SQL fetch per user outside the timed run. Three samples at one user cannot establish tail reliability.

|"""+"|".join(fields)+"|\n|"+"---|"*len(fields)+"\n"+''.join('|'+'|'.join(str(r[k]) for k in fields)+'|\n' for r in perf)+"""
543 list requests. No observed errors, duplicates or missing rows. Wider concurrency reduces per-session payload, so RPS cannot establish scaling. One user with 10,000 cases is a warning about unpaginated access. Ten mocked extraction recovery checks used immediate retries in the durations in audit/probes.json without real upstream wait. Two concurrent assignments and two concurrent approvals each produced one success. Baseline UUID burst and long history tests passed. Full upload storms, production polling, concurrent bulk export, real timeout duration, sustained saturation and sustained write recovery remain UNVERIFIED.
""",'utf8')
