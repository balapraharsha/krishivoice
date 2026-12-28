import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import worker from '../worker.mjs'
const sql=new DatabaseSync(':memory:')
const DB={
 prepare(query){
  const s=sql.prepare(query)
  let args=[]
  return {bind(...values){args=values;return this},async first(){return s.get(...args)},
   async run(){return {meta:s.run(...args)}},async all(){return {results:s.all(...args)}}}
 },
 async batch(statements){return Promise.all(statements.map(s=>s.run()))}
}
const env={DB,SARVAM_API_KEY:'fixture'}
const origin='https://demo.invalid'
async function visitor(){
 const session=await worker.fetch(new Request(origin+'/api/list'),env)
 const cookie=session.headers.get('set-cookie').split(';')[0]
 return (role,cmd)=>{const body=JSON.stringify(cmd);return worker.fetch(new Request(origin+'/api/'+role,{method:'POST',headers:{cookie,origin,'x-field':'1','content-length':String(Buffer.byteLength(body))},body}),env)}
}
const raw=Buffer.alloc(3244)
for(const [i,v] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])raw.write(v,i)
for(const [i,v] of [[4,3236],[16,16],[24,16000],[28,32000],[40,3200]])raw.writeUInt32LE(v,i)
for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])raw.writeUInt16LE(v,i)
const fixture=()=>({id:crypto.randomUUID(),lang:'hi-IN',action:'sync',audio:raw.toString('base64')})

export {visitor,sql,worker,env,fixture,origin,assert}
