import test from 'node:test'
import assert from 'node:assert/strict'
import handler from '../vercel/api/integrations.mjs'
function get(product,method='GET'){
 const res={setHeader(){},status(n){this.code=n;return this},json(body){return [this.code,body]}}
 return handler({query:{product},method},res)
}
test('read-only integration directory is complete, isolated and credential-free',()=>{
 const [code,items]=get()
 assert.equal(code,200)
 assert.equal(new Set(items.map(x=>x.id)).size,11)
 for(const entry of items){
  const [status,d]=get(entry.id)
  assert.equal(status,200)
  assert.deepEqual(d,entry)
  for(const k of ['model','category','evidence','limitations','input','output','purpose','source','stages','verification'])assert.ok(d[k])
  assert.doesNotMatch(JSON.stringify(d),/Bearer |api.subscription.key|__Host-|secret|data:audio|sessionId/i)
 }
 for(const key of ['constructor','__proto__','wrong',['prism']])assert.equal(get(key)[0],404)
 assert.equal(get(undefined,'POST')[0],405)
})
