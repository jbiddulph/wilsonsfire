import handler from './api/scores.js'
import assert from 'node:assert/strict'
process.env.SUPABASE_URL='https://example.invalid'
process.env.SUPABASE_SECRET_KEY='test-only'
const ids=new Set()
global.fetch=async (url,opts)=>{
 assert.equal(opts.headers.apikey,'test-only')
 if(!opts.body){
  assert(url.endsWith('limit=100'))
  return {ok:true,json:async()=>[]}
 }
 const row=JSON.parse(opts.body)
 if(ids.has(row.run_id))return {status:409}
 ids.add(row.run_id)
 return {ok:true}
}
async function request(body){
 const res={setHeader(){},status(n){this.code=n;return this},json(data){this.data=data}}
 await handler({method:body?'POST':'GET',body,headers:{'content-type':'application/json'}},res)
 return res
}
assert.deepEqual((await request()).data,[])
const {token}=(await request({action:'start'})).data
const score={action:'submit',token,name:'Wilson',points:10}
for(const bad of [{points:9000},{name:'<img>'},{token:'bad'},{points:1}]){
 assert.equal((await request({...score,...bad})).code,400)
}
assert.equal((await request(score)).code,201)
assert.equal((await request(score)).code,409)
console.log('Leaderboard API validation and duplicate checks passed')
