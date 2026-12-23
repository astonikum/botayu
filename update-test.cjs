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
  assert.deepEqual(await p.evaluate(async()=>{
   const ticks=[]
   const chunks=new ReadableStream({start(c){c.enqueue(new Uint8Array([97]));c.enqueue(new Uint8Array([98,99]));c.close()}})
   const hash='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
   await readFile(new Response(chunks),()=>ticks.push('tick'),{hash,size:3},n=>ticks.push(n))
   return ticks
  }),['tick',1,'tick',3])
  await p.evaluate(()=>window.samePage=true)
  await p.getByLabel('Физика',{exact:true}).first().click()
  await p.waitForSelector('.grid')
  await p.waitForFunction(()=>!checking&&lastCheck)
  await p.evaluate(()=>updates())
  assert.match(await p.locator('.updatePanel').innerText(),/Следующая проверка/)
  assert.deepEqual(await p.evaluate(async()=>{
   await changePack('robot')
   const count=courseSize('robot')
   await changePack('robot',true)
   const remaining=[...installed]
   await changePack('robot')
   const restored=courseSize('robot')===count&&count>0&&subject==='robot'
   await changePack('robot',true)
   return [window.samePage,remaining,restored,subject,!!document.querySelector('.packManager')]
  }),[true,['physics'],true,'physics',true])
  await p.evaluate(()=>document.querySelector('main').insertAdjacentHTML('beforeend','<div id="installer"></div>'))
  for(const [ua,platform] of [['Android','Android-arm64.apk'],['Macintosh','macOS-arm64.dmg'],['Windows NT','Windows-x64-setup.exe']]){
   const calls=await p.evaluate(async({ua,platform})=>{
    const calls=[]
    Object.defineProperty(navigator,'userAgent',{value:ua,configurable:true})
    window.__TAURI_INTERNALS__={invoke:async(cmd,args)=>calls.push([cmd,args])}
    window.BotayuInstall={postMessage(cmd){calls.push(cmd);this.onmessage({data:'ok'})}}
    statusInfo.core={release:'0.10.0',installers:{[platform]:'test'}}
    renderInstaller()
    await document.querySelector('#installer button').onclick()
    for(const release of ['0.1.0',coreVersion,'../file','1.2.3/evil']){
     statusInfo.core.release=release
     renderInstaller()
     if(document.querySelector('#installer').childElementCount)throw Error('Invalid version')
    }
    delete navigator.userAgent
    delete window.__TAURI_INTERNALS__
    delete window.BotayuInstall
    return calls
   },{ua,platform})
   assert.deepEqual(calls,[['install_update',{version:'0.10.0',sig:'test'}],...(ua==='Android'?['open']:[])])
  }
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
  let bad=false,source,hold=false
  await p.route('**/manifest-v4.json',route=>{
   manifest.revision++
   source=fs.readFileSync('modules/physics.js','utf8')+'\n// '+manifest.revision
   manifest.files.physics.size=Buffer.byteLength(source)
   manifest.files.physics.hash=crypto.createHash('sha256').update(source).digest('hex')
   const body=JSON.stringify(manifest)
   const sig=crypto.sign('sha256',Buffer.from(body),{key:privateKey,dsaEncoding:'ieee-p1363'}).toString('base64')
   return route.fulfill({json:{body,sig,fixture:true}})
  })
  await p.route('**/physics.js',async route=>{
   if(hold)return
   await new Promise(resolve=>setTimeout(resolve,300))
   await route.fulfill({body:bad?'bad':source})
  })
  const refreshButton=p.locator('.updatePanel').getByRole('button',{name:'Проверить'})
  assert.deepEqual(await refreshButton.evaluate(b=>[b.offsetWidth,b.offsetHeight,getComputedStyle(b,'::before').maskImage!=='none']),[44,44,true])
  await refreshButton.click()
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
  hold=true
  await p.evaluate(()=>{updates();refresh()})
  await p.waitForSelector('.updatePanel progress')
  await p.getByLabel('Удалить Физика').click()
  await p.locator('.erase').click()
  await p.waitForSelector('h1')
  assert.equal(await p.evaluate(()=>packStore()),undefined)
  assert(await p.evaluate(()=>window.samePage))
  console.log('Update, rollback, reconnect and draft checks passed')
 }finally{await b.close()}
})()
