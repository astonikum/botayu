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
  assert.equal(await a.evaluate(()=>dailySeries().current),0)
  assert.deepEqual(await a.evaluate(()=>{
   ui.solvedDays=['2026-10-01','2026-10-02','2026-10-04']
   const results=['2026-10-02','2026-10-03','2026-10-04','2026-10-06'].map(day=>dailySeries(new Date(day+'T11:00:00Z')).current)
   delete ui.solvedDays
   return results
  }),[2,2,1,0])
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
  const yesterday=Math.floor(Date.now()/1000)-86400
  const event={event:crypto.randomUUID(),subject:'physics',topic:2,kind:'finished',stamp:yesterday}
  await api('sync',token,{user:id,events:[event,event]})
  await a.evaluate(()=>syncResults())
  assert.equal(await a.evaluate(()=>dailySeries().current),2)
  assert.equal((await api('avatar',token,{user:id+1,pixels:null})).status,409)
  assert.equal((await api('avatar',token,{user:id,pixels:'bad'})).status,400)
  await a.evaluate(()=>account())
  await a.locator('#profilePhoto').click()
  await a.locator('input[type=file]').setInputFiles('src-tauri/icons/128x128.png')
  await a.getByText('Сохранить',{exact:true}).click()
  await a.waitForSelector('#profilePhoto img')
  await c.evaluate(()=>syncResults())
  assert(await c.evaluate(()=>ui.avatar?.startsWith('iVBOR')))
  await c.evaluate(()=>{account();rememberScreen();leaders()})
  await c.waitForSelector('.rankLine.self img')
  assert.match(await c.locator('.rankLine.self').innerText(),/50%/)
  await c.locator('.rankNav .packTabs button').nth(1).click()
  assert.equal(await c.locator('.subjectNav h2').innerText(),'Математика')
  await c.locator('.subjectNav button').last().click()
  assert.equal(await c.locator('.subjectNav h2').innerText(),'Физика')
  await c.evaluate(()=>androidBack())
  await c.locator('#profilePhoto').click()
  await c.locator('#removePhoto').click()
  await c.getByText('Сохранить',{exact:true}).click()
  await c.waitForSelector('#profilePhoto img',{state:'detached'})
  await a.evaluate(()=>syncResults())
  assert.equal(await a.evaluate(()=>ui.avatar),null)
  console.log('Two devices, account isolation, offline retry and deduplication passed')
 }finally{await b.close()}
})()
