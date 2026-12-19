// Run against a temporary local database with api.py listening on localhost.
const {webkit}=require('playwright')
const {local}=require('../module-test.cjs')
const assert=require('node:assert/strict')
const crypto=require('node:crypto')
const nick='Trial'+Date.now(),password=crypto.randomUUID()
const endpoint='http://127.0.0.1:8711/api/'
async function api(path,token,body){
 return fetch(endpoint+path,{method:body?'POST':'GET',headers:{Origin:'tauri://localhost','Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)})
}
;(async()=>{
 const b=await webkit.launch()
 try{
  async function device(op){
   const {token}=await (await api(op,'',{nick,password})).json()
   const {id}=await (await api('me',token)).json()
   assert(id)
   const p=await b.newPage({serviceWorkers:'block'})
   p.setDefaultTimeout(7500)
   await local(p)
   await p.route('**/api/**',async route=>{
    const req=route.request()
    const res=await api(req.url().split('/api/')[1],token,req.postDataJSON()||undefined)
    await route.fulfill({status:res.status,json:await res.json()})
   })
   await p.evaluate(profile=>localStorage.session=JSON.stringify(profile),{id,nick,token})
   await p.getByLabel('Физика',{exact:true}).first().click()
   await p.waitForSelector('.grid')
   await p.waitForFunction(()=>!syncing)
   return p
  }
  const a=await device('register'),c=await device('login')
  await a.evaluate(async()=>{start(1,'exam');answer(current.a);home();await syncResults()})
  await c.evaluate(()=>syncResults())
  assert.deepEqual(await c.evaluate(()=>[progress().best,progress().stats[1].total,progress().stats[1].finished]),[1,1,1])
  await c.route('**/api/sync',route=>route.abort())
  const pending=await c.evaluate(async()=>{
   start(2,'exam');answer('wrong');redo();answer(current.a);home()
   await syncResults()
   return pendingEvents().map(k=>JSON.parse(localStorage[k]))
  })
  assert(pending.length>0)
  const {token,id}=await c.evaluate(()=>session)
  assert.equal((await api('sync',token,{user:id+1,events:pending})).status,409)
  assert.equal((await api('sync',token,{user:id,events:pending})).status,200)
  await c.unroute('**/api/sync')
  await c.evaluate(()=>syncResults())
  await a.evaluate(()=>syncResults())
  const read=p=>p.evaluate(()=>[progress().stats,ui.days,progress().best])
  const stats=await read(a)
  assert.deepEqual(await read(c),stats)
  assert.equal(stats[0][2].total,1)
  assert.equal(stats[0][2].right,0)
  assert.equal(stats[0][2].finished,1)
  assert.deepEqual(Object.values(stats[1]),[[2,1]])
  console.log('Two devices, account isolation, offline retry and deduplication passed')
 }finally{await b.close()}
})()
