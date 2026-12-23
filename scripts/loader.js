const site='https://31.76.27.247'
const coreVersion='0.7.5'
const pub='MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEDOh1q8oE6Rq6orA25cSbjpwQGcxg/sAlKLezRdVt75Ujyqiw8PwT5slEP8MoB69cqjtpgcU0+/inbk+b4c3jNA=='
const bytes64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
const packURL=site+'/modules/v4/'
const statusInfo={text:'Проверяем каталог',busy:false}
async function verifyPack({body,sig},stored){
 const key=await crypto.subtle.importKey('spki',bytes64(pub),{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
 if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,bytes64(sig),new TextEncoder().encode(body)))throw Error('Подпись')
 const pack=JSON.parse(body)
 if(pack.format!==4)throw Error('Формат модуля')
 for(const [name,file] of Object.entries(pack.files)){
  if(file.ui&&!stored?.[file.hash])pack.files[name]={...file.ui,path:'ui/'+name}
 }
 return pack
}
async function verifiedFile(data,hash){
 const digest=await crypto.subtle.digest('SHA-256',data)
 if(Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')!==hash)throw Error('Хеш')
 return data
}
function packStore(write){
 return new Promise((ok,no)=>{
  const db=indexedDB.open('botayu-materials',1)
  db.onupgradeneeded=()=>db.result.createObjectStore('packs')
  db.onerror=()=>no(db.error)
  db.onsuccess=()=>{
   const tx=db.result.transaction('packs',write!==undefined?'readwrite':'readonly')
   const store=tx.objectStore('packs')
   const op=write===null?store.delete('active'):write?store.put(write,'active'):store.get('active')
   tx.oncomplete=()=>{db.result.close();ok(op.result)}
   tx.onabort=()=>{db.result.close();no(tx.error)}
  }
 })
}
const mirrors=[packURL,'https://raw.githubusercontent.com/astonikum/botayu/main/modules/']
let directory=[],installed=[],active,pack
const hasPack=id=>installed.includes(id)
function required(catalog,ids){
 if(!ids.length)return []
 const selected=catalog.modules.filter(d=>ids.includes(d.id))
 if(selected.length!==ids.length)throw Error('Неизвестный модуль')
 return [...new Set([...catalog.before,...selected.flatMap(d=>d.files),...catalog.after])]
}
async function download(path,read,signal){
 for(const base of mirrors){
  const attempt=new AbortController()
  let timer
  function heartbeat(){
   clearTimeout(timer)
   timer=setTimeout(()=>attempt.abort(),30000)
  }
  try{
   heartbeat()
   const res=await fetch(base+path,{cache:'no-store',signal:signal?AbortSignal.any([signal,attempt.signal]):attempt.signal})
   if(res.ok)return await read(res,heartbeat)
  }catch{signal?.throwIfAborted()}
  finally{clearTimeout(timer);attempt.abort()}
 }
 throw Error('Не удалось загрузить или проверить '+path)
}
async function readFile(res,heartbeat,{hash,size},progress){
 const reader=res.body.getReader(),bytes=new Uint8Array(size)
 let offset=0
 while(true){
  const {done,value}=await reader.read()
  if(done)break
  heartbeat()
  bytes.set(value,offset)
  offset+=value.length
  progress(offset)
 }
 if(offset!==size)throw Error('Размер файла')
 return verifiedFile(bytes.buffer,hash)
}
const checkEvery=15*60*1000
const retryAfter=2*60*1000
let checkTimer,nextCheck=0,checking=false,checkError='',transfer=null
let lastCheck=Number(localStorage.getItem('moduleCheck'))||0
function clockLabel(time){
 const date=new Date(time)
 const today=date.toDateString()===new Date().toDateString()
 return date.toLocaleString('ru-RU',{...(today?{}:{day:'numeric',month:'short'}),hour:'2-digit',minute:'2-digit'})
}
function updatePanel(){
 const title=transfer?transfer.title:checkError|| (checking?'Проверяем обновления…':statusInfo.ready?'Обновления загружены':'Модули актуальны')
 const timing=[lastCheck?'Проверено '+clockLabel(lastCheck):'',nextCheck?'Следующая проверка в '+clockLabel(nextCheck):''].filter(Boolean).join('<br>')
 return `<div class="between"><strong role="status">${escapeText(title)}</strong><button onclick="refresh()" ${checking||statusInfo.busy?'disabled':''}>Проверить</button></div>
 ${transfer?`<progress aria-label="Загрузка файлов" max="${transfer.total}" value="${transfer.done}"></progress>`:''}
 <small>${timing}</small>${statusInfo.ready?'<small>Новая версия применится при следующем запуске.</small>':''}`
}
function updateLabels(){
 const panel=document.querySelector('.updatePanel')
 if(!panel)return
 panel.innerHTML=updatePanel()
 document.querySelectorAll('[data-updated]').forEach(el=>{
  const id=el.dataset.updated
  const stamp=active.updated?.[id]
  el.textContent=transfer?.ids.includes(id)?'Обновляется…':stamp?'Обновлено '+clockLabel(stamp):''
 })
}
function schedule(delay){
 clearTimeout(checkTimer)
 nextCheck=Date.now()+delay
 checkTimer=setTimeout(refresh,delay)
 updateLabels()
}
let operation
const loaded=new Set()
function note(text){
 statusInfo.text=text
 document.querySelectorAll('.packNote').forEach(el=>el.textContent=text)
}
async function changePack(id,remove=false){
 if(operation){
  if(!remove||operation.remove)return
  operation.abort()
  transfer=null
 }
 const controller=operation=new AbortController()
 controller.remove=remove
 const {signal}=controller
 const spec=directory.find(d=>d.id===id)
 statusInfo.busy=true
 updateLabels()
 document.querySelectorAll('.moduleRow button:not(.remove)').forEach(b=>b.disabled=true)
 try{
  await navigator.locks.request('botayu-pack-write',async()=>{
   signal.throwIfAborted()
   const saved=await packStore()
   if(saved?.manifest?.sig!==active?.manifest?.sig||JSON.stringify(saved?.ids)!==JSON.stringify(active?.ids)){
    checkError='Загрузки изменились в другой вкладке. Обновите страницу.';note(checkError)
    return
   }
   const requested=remove?active.ids.filter(x=>x!==id):id?[...new Set([...installed,id])]:installed
   const manifest=remove?active.manifest:pack.manifest
   const catalog=await verifyPack(manifest,remove?active.data:null)
   const replacements=new Map(catalog.modules.filter(d=>d.replaces).map(d=>[d.replaces,d.id]))
   const next=[...new Set(requested.map(key=>replacements.get(key)||key))]
   const data={},updated={...saved?.updated}
   if(remove)delete updated[id]
   for(const old of replacements.keys())delete updated[old]
   const files=required(catalog,next)
   const missing=files.filter(name=>!active?.data[catalog.files[name].hash])
   const affected=next.filter(key=>required(catalog,[key]).some(name=>missing.includes(name)))
   if(missing.length){
    const total=missing.reduce((n,name)=>n+catalog.files[name].size,0)
    transfer={ids:affected,done:0,total,title:spec?'Загружаем '+spec.name:'Обновляем модули'}
    note(transfer.title)
    updateLabels()
   }
   for(const name of files){
    const {hash}=catalog.files[name]
    if(active?.data[hash])data[hash]=active.data[hash]
   }
   let cursor=0,painted=0
   async function worker(){
    while(cursor<missing.length){
     signal.throwIfAborted()
     const name=missing[cursor++],file=catalog.files[name]
     let received=0
     function progress(offset){
      signal.throwIfAborted()
      transfer.done+=offset-received
      received=offset
      if(Date.now()-painted<250&&transfer.done!==transfer.total)return
      painted=Date.now()
      transfer.title=(spec?'Загружаем '+spec.name:'Обновляем модули')+' · '+sizeText(transfer.done)+' из '+sizeText(transfer.total)
      note(transfer.title);updateLabels()
     }
     data[file.hash]=await download((file.path||name)+'.js',(res,heartbeat)=>readFile(res,heartbeat,file,progress),signal)
    }
   }
   await Promise.all(Array.from({length:Math.min(4,missing.length)},worker))
   signal.throwIfAborted()
   for(const key of affected)updated[key]=Date.now()
   const snapshot={manifest,ids:next,data,updated}
   await packStore(next.length?snapshot:null)
   active=next.length?snapshot:undefined
   installed=next
   for(const name of pendingScripts.keys())if(!files.includes(name))pendingScripts.delete(name)
   if(signal.aborted)return
   note('')
   if(remove){
    if(!next.length)return emptyView()
    if(!hasPack(subject)){subject=ui.subject=next[0];save()}
    const y=scrollY
    updates();scrollTo(0,y)
   }else if(id){
    await loadScripts(catalog)
    openModule(id)
   }else if(missing.length||statusInfo.ready)statusInfo.ready=catalog.revision
  })
 }catch(e){
  if(signal.aborted)return
  controller.abort()
  checkError='Изменения не сохранены. '+e.message
  note(checkError)
 }finally{
  if(operation===controller){
   operation=null;transfer=null;statusInfo.busy=false;updateLabels()
   document.querySelectorAll('.moduleRow button').forEach(b=>b.disabled=false)
  }
 }
}
function sizeText(n){return n<1048576?Math.ceil(n/1024)+' КБ':(n/1048576).toFixed(1)+' МБ'}
const packSymbols={
 down:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 check:'M4 12l5 5 11-11',open:'M9 5l7 7-7 7',
 trash:'M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7'
}
function packGlyph(id){
 const path=typeof id==='string'?packSymbols[id]:id.glyph
 return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(path||'M4 4h16v16H4z')+'"/></svg>'
}
function moduleList(manage){
 const groups=[...new Set(directory.map(d=>d.group))]
 const current=installed.length&&typeof subject==='string'?subject:''
 const selected=directory.find(d=>d.id===current)?.group||groups[0]
 const status='<small class="packNote" role="status"></small>'
 function item(d){
  const ready=hasPack(d.id)
  const names=ready?d.files:required(pack,[d.id]).filter(f=>!active?.data[pack.files[f].hash])
  const bytes=names.reduce((n,f)=>n+pack.files[f].size,0)
  const action=ready?"openModule('"+d.id+"')":"changePack('"+d.id+"')"
  const color=d.color??5
  const label=manage?d.group+'  '+sizeText(bytes):ready?(d.id===current?'Выбрано':'На устройстве'):sizeText(bytes)
  return `<div class="moduleRow${!manage&&d.id===current?' chosen':''}">
   <button class="moduleOpen${d.name.length>16?' longName':''}" aria-label="${d.name}" aria-description="${ready?'Открыть':'Скачать'} ${label}" onclick="${action}">
    <i class="c${color}">${packGlyph(d)}</i>
    <span><b>${d.name}</b><small>${label}</small>${manage&&ready?`<small data-updated="${d.id}">${transfer?.ids.includes(d.id)?'Обновляется…':active.updated?.[d.id]?'Обновлено '+clockLabel(active.updated[d.id]):''}</small>`:''}</span>
    ${manage&&ready?'':packGlyph(!ready?'down':d.id===current?'check':'open')}
   </button>
   ${manage&&ready?`<button class="remove" aria-label="Удалить ${d.name}" onclick="removePrompt('${d.id}')">${packGlyph('trash')}</button>`:''}
  </div>`
 }
 if(!manage){
  if(!groups.length)return status
  return `<section class="packPicker"><div class="packTabs">${groups.map((g,i)=>`<button aria-pressed="${g===selected}" onclick="pickGroup(this,${i})">${g}</button>`).join('')}</div>
  ${groups.map(g=>`<div class="packTiles" ${g===selected?'':'hidden'}>${directory.filter(d=>d.group===g).map(item).join('')}</div>`).join('')}${status}</section>`
 }
 const bytes=Object.values(active.data).reduce((sum,a)=>sum+a.byteLength,0)
 return `<section class="packManager">
 <div class="packSummary"><div><small>На устройстве</small><strong>${sizeText(bytes)}</strong></div><img src="art.svg" alt=""></div>
 <section class="updatePanel">${updatePanel()}</section>${[true,false].map(ready=>{
   const rows=directory.filter(d=>hasPack(d.id)===ready)
   return rows.length?`<h2>${ready?'Скачано':'Можно скачать'} <small>${rows.length}</small></h2><div class="packRows">${rows.map(item).join('')}</div>`:''
 }).join('')}</section>`
}
function pickGroup(btn,index){
 const root=btn.closest('.packPicker')
 root.querySelectorAll('.packTabs button').forEach(b=>b.setAttribute('aria-pressed',btn===b))
 root.querySelectorAll('.packTiles').forEach((el,i)=>el.hidden=i!==index)
}
function removePrompt(id){
 const d=directory.find(d=>d.id===id)
 const modal=document.querySelector('dialog')
 modal.innerHTML=`<h2 autofocus tabindex="-1">Удалить «${d.name}»?</h2><small>${d.group}</small><p>Статистика и черновики сохранятся. Модуль можно скачать заново.</p><div class="actions"><button onclick="this.closest('dialog').close()">Отмена</button><button class="erase" onclick="this.closest('dialog').close();changePack('${id}',true)">Удалить</button></div>`
 modal.showModal()
}
function openModule(id){
 if(!hasPack(id))return changePack(id)
 const entry=directory.find(d=>d.id===id)?.entry
 if(entry){document.querySelector('dialog').close();return window[entry]()}
 selectSubject(id)
}
const welcome=document.querySelector('main').innerHTML
function emptyView(){
 const el=document.querySelector('main')
 if(!el.querySelector('#picker'))el.innerHTML=welcome
 el.querySelector('#picker').innerHTML=moduleList(false)
 if(!directory.length)note(statusInfo.text)
}
async function launchInstaller(version,sig,platform){
 if(platform==='Android-arm64.apk'&&!window.BotayuInstall)throw 'Обновите Android System WebView'
 await window.__TAURI_INTERNALS__.invoke('install_update',{version,sig})
 if(platform==='Android-arm64.apk')await new Promise((resolve,reject)=>{
  window.BotayuInstall.onmessage=({data})=>data==='ok'?resolve():reject(data)
  window.BotayuInstall.postMessage('open')
 })
}
async function refresh(){
 if(checking)return
 if(statusInfo.busy){schedule(10000);return}
 checking=true;checkError='';nextCheck=0
 clearTimeout(checkTimer)
 updateLabels()
 fetch(site+'/version.json',{cache:'no-store'}).then(r=>r.json()).then(v=>{
  statusInfo.core=v
  if(typeof renderInstaller==='function')renderInstaller()
 }).catch(()=>{})
 try{
  const fresh=await download('manifest-v4.json',async res=>{
   const manifest=await res.json()
   return {...await verifyPack(manifest),manifest}
  })
  if(statusInfo.busy)return
  if(pack&&fresh.revision<pack.revision)throw Error('Старый каталог')
  lastCheck=Date.now()
  try{localStorage.setItem('moduleCheck',String(lastCheck))}catch{}
  pack=fresh;directory=pack.modules
  try{localStorage.setItem('botayu-directory',JSON.stringify(fresh.manifest))}catch{}
  note('')
  if(!installed.length)emptyView()
  else if(pack.revision>JSON.parse(active.manifest.body).revision){
   await changePack()
   if(!operation&&!checkError&&document.querySelector('.packManager')&&!document.querySelector('dialog[open]')){
    const y=scrollY
    updates()
    scrollTo(0,y)
   }
  }
 }catch{
  checkError='Не удалось проверить обновления'
  note(checkError)
  if(!directory.length&&!document.querySelector('.welcome .row'))document.querySelector('.welcome').insertAdjacentHTML('beforeend','<button class="row" onclick="refresh()">Повторить</button>')
 }finally{
  checking=false
  schedule(checkError?retryAfter:checkEvery)
 }
}
const pendingScripts=new Map()
async function runScripts(names,files){
 if(!names.length)return
 const el=document.createElement('script')
 el.src=URL.createObjectURL(new Blob(files.flatMap(data=>[data,'\n;\n']),{type:'text/javascript'}))
 try{await new Promise((ok,no)=>{el.onload=ok;el.onerror=no;document.head.append(el)})}
 finally{URL.revokeObjectURL(el.src);el.remove()}
 for(const name of names)loaded.add(name)
}
async function needFile(name){
 if(loaded.has(name))return
 const item=pendingScripts.get(name)
 if(!item)throw Error('Файл недоступен')
 item.promise??=verifiedFile(item.data,item.hash).then(bytes=>runScripts([name],[bytes]))
 try{await item.promise}
 catch(error){item.promise=null;throw error}
 pendingScripts.delete(name)
}
async function loadScripts(catalog){
 const names=[]
 for(const name of required(catalog,installed)){
  if(loaded.has(name)||pendingScripts.has(name))continue
  if(catalog.deferred?.includes(name)){
   const {hash}=catalog.files[name]
   pendingScripts.set(name,{hash,data:active.data[hash]})
  }else names.push(name)
 }
 const files=await Promise.all(names.map(name=>{
  const {hash}=catalog.files[name]
  return verifiedFile(active.data[hash],hash)
 }))
 await runScripts(names,files)
 if(!names.includes('registry')&&typeof registerCourses==='function')registerCourses()
}
async function boot(){
 if(location.origin===site&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(console.warn)
 active=await packStore()
 if(active&&!active.ids){
  // The old monolithic cache contains no student data.
  await packStore(null)
  active=undefined
 }
 if(active?.manifest){
  pack={...await verifyPack(active.manifest,active.data),manifest:active.manifest}
  directory=pack.modules;installed=active.ids
  statusInfo.started=pack.revision
 }
 if(!installed.length){
  try{
   const manifest=JSON.parse(localStorage.getItem('botayu-directory'))
   if(manifest){
    pack={...await verifyPack(manifest),manifest}
    directory=pack.modules
   }
  }catch{}
  emptyView()
 }else await loadScripts(pack)
 refresh()
 window.addEventListener('online',refresh)
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&Date.now()>=nextCheck)refresh()
 })
}
boot().catch(err=>{
 console.warn(err)
 const main=document.querySelector('main')
 main.innerHTML='<h2>Не удалось открыть модули</h2><p>Проверьте доступ к хранилищу браузера.</p><button onclick="location.reload()">Повторить</button>'
})
