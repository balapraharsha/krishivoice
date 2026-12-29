"""Run from repository root with KV_BROWSER_DIR pointing to Playwright Core and Edge installed."""
import os, subprocess, tempfile, shutil, json, csv
from pathlib import Path

root = Path.cwd()
browser = Path(os.environ["KV_BROWSER_DIR"]).resolve(strict=True)
out = Path(tempfile.mkdtemp(prefix="kv-replay-"))
print("Evidence folder:", out, flush=True)
with tempfile.TemporaryDirectory() as temp:
    work = Path(temp)
    for folder in ["audit","docs","scripts","evaluation","backend","vercel","migrations"]:
        shutil.copytree(root / folder, work / folder, ignore=shutil.ignore_patterns("node_modules",".vercel",".env*"))
    for f in root.glob("*.mjs"):
        shutil.copy(f, work)
    os.chdir(work)
    def adapt(file, before, after):
        p = Path("audit",file)
        s = p.read_text("utf8")
        assert s.count(before)==1, before
        p.write_text(s.replace(before,after),"utf8")
    # Only positive setup inputs and local static routing change. Keep the original assertions.
    adapt("probes.mjs","a(role,{id,action,note,cycle:2,version:0})","a(role,{id,action,...(action==='approve'?{template:'received'}:{note}),cycle:2,version:0})")
    adapt("probes.mjs","cycle:3,version:1,note:'New update'","cycle:3,version:1,template:'unknown'")
    adapt("lifecycle.mjs","cycle:2,version:0,note:'फिर मिलेंगे'","cycle:2,version:0,template:'received'")
    adapt("delivery.mjs","cycle:1,version:0,note:'Please call'","cycle:1,version:0,template:'received'")
    adapt("recovery.cjs","path.join(__dirname,'../docs',f)","path.join(__dirname,'../docs',f==='workspace'?'workspace.html':f)")
    adapt("recovery.cjs","path.extname(f)","path.extname(f==='workspace'?'workspace.html':f)")
    env = dict(os.environ,KV_BROWSER_DIR=str(browser),KV_ISOLATED_REPLAY="1")
    for name in ["probes","extra","lifecycle","delivery","load"]:
        subprocess.run(["node","audit/"+name+".mjs"],check=True,timeout=90,env=env,stdout=subprocess.DEVNULL)
    for script,log in [("scripts/replay-layout.mjs","simulation.log"),("audit/recovery.cjs","recovery.log")]:
        with (out/log).open("wb") as stream:
            subprocess.run(["node",script],stdout=stream,timeout=150,env=env,check=True)
    shutil.copy(out/"recovery.log","audit/recovery.log")
    a=json.loads(Path("audit/probes.json").read_text("utf8"))
    extras=[x for x in a if x["name"].startswith("en-IN ")]
    assert len(extras)==4
    (out/"english-extra.json").write_text(json.dumps(extras,indent=2),"utf8")
    Path("audit/probes.json").write_text(json.dumps([x for x in a if x not in extras]),"utf8")
    # Reuse the frozen comparisons, stop before historical report generation.
    code=Path("audit/reconcile.py").read_text("utf8").split("s=Path('docs-archive/")[0]
    exec(code)
    for row in matrix[1:]:
        if row[1]=="M": row[2]="Edge local"
    save(out/"legacy.csv",matrix)
    os.chdir(root)
    if any(r[6]!="PASS" for r in matrix[1:]) or any(r["status"]!="PASS" for r in extras):
        raise SystemExit(1)
