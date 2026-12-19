const assert=require('node:assert/strict')
const crypto=require('node:crypto')
const fs=require('node:fs')
const {webkit}=require('playwright')
const {local}=require('./module-test.cjs')
;(async()=>{
 const b=await webkit.launch()
 try{
  const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true})
  p.setDefaultTimeout(9000)
  const requests=await local(p)
  await p.getByLabel('Физика',{exact:true}).first().click()
  await p.waitForSelector('.grid')
  await p.waitForFunction(()=>!checking&&lastCheck)
  await p.evaluate(()=>updates())
  assert.match(await p.locator('.updatePanel').innerText(),/Следующая проверка/)
  const manifest=JSON.parse(require('./modules/manifest-v4.json').body)
  const {publicKey,privateKey}=crypto.generateKeyPairSync('ec',{namedCurve:'prime256v1'})
  const key=publicKey.export({type:'spki',format:'der'}).toString('base64')
  await p.evaluate(key=>{
   const original=verifyPack
   verifyPack=async record=>{
    if(!record.fixture)return original(record)
    const valid=await crypto.subtle.importKey('spki',bytes64(key),{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
    if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},valid,bytes64(record.sig),new TextEncoder().encode(record.body)))throw Error()
    return JSON.parse(record.body)
   }
  },key)
  let bad=false,source
  await p.route('**/manifest-v4.json',route=>{
   manifest.revision++
   source=fs.readFileSync('modules/physics.js','utf8')+'\n// '+manifest.revision
   manifest.files.physics.hash=crypto.createHash('sha256').update(source).digest('hex')
   const body=JSON.stringify(manifest)
   const sig=crypto.sign('sha256',Buffer.from(body),{key:privateKey,dsaEncoding:'ieee-p1363'}).toString('base64')
   return route.fulfill({json:{body,sig,fixture:true}})
  })
  await p.route('**/physics.js',async route=>{
   await new Promise(resolve=>setTimeout(resolve,300))
   await route.fulfill({body:bad?'bad':source})
  })
  await p.locator('.updatePanel button').click()
  await p.waitForSelector('.updatePanel progress')
  await p.waitForFunction(()=>!checking&&statusInfo.ready)
  const revision=manifest.revision
  bad=true
  await p.evaluate(()=>refresh())
  assert.equal(await p.evaluate(()=>JSON.parse(active.manifest.body).revision),revision)
  assert(await p.evaluate(()=>nextCheck-Date.now()<=retryAfter&&!!checkError))
  bad=false
  await p.evaluate(()=>{start(1,'exam');main.querySelector('input').value='123';window.dispatchEvent(new Event('online'))})
  await p.waitForFunction(r=>!checking&&statusInfo.ready>r,revision)
  assert.equal(await p.locator('form input').inputValue(),'123')
  assert(!requests.includes('modules/problems.js'))
  assert(await p.evaluate(()=>nextCheck-Date.now()>14*60000))
  console.log('Update, rollback, reconnect and draft checks passed')
 }finally{await b.close()}
})()
