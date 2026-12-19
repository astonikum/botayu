const site='https://31.76.27.247'
const coreVersion='0.6.0'
const pub='MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEDOh1q8oE6Rq6orA25cSbjpwQGcxg/sAlKLezRdVt75Ujyqiw8PwT5slEP8MoB69cqjtpgcU0+/inbk+b4c3jNA=='
const bytes64=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
const packURL=site+'/modules/v4/'
const statusInfo={text:'Проверяем каталог',busy:false}
async function verifyPack({body,sig}){
 const key=await crypto.subtle.importKey('spki',bytes64(pub),{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
 if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,bytes64(sig),new TextEncoder().encode(body)))throw Error('Подпись')
 const pack=JSON.parse(body)
 if(pack.format!==4)throw Error('Формат модуля')
 return pack
}
async function verifiedFile(response,hash){
 const data=await response.arrayBuffer()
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
   const tx=db.result.transaction('packs',write?'readwrite':'readonly')
   const store=tx.objectStore('packs')
   const op=write?store.put(write,'active'):store.get('active')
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
async function download(path,read){
 for(const base of mirrors){
  try{
   const res=await fetch(base+path,{cache:'no-store',signal:AbortSignal.timeout(30000)})
   if(res.ok)return await read(res)
  }catch{}
 }
 throw Error('Не удалось загрузить или проверить '+path)
}
function note(text){
 statusInfo.text=text
 document.querySelectorAll('.packNote').forEach(el=>el.textContent=text)
}
async function changePack(id,remove=false){
 if(statusInfo.busy)return
 const spec=directory.find(d=>d.id===id)

 statusInfo.busy=true
 document.querySelectorAll('.moduleRow button').forEach(b=>b.disabled=true)
 try{
  await navigator.locks.request('botayu-pack-write',async()=>{
   const saved=await packStore()
   if(saved?.manifest?.sig!==active?.manifest?.sig||JSON.stringify(saved?.ids)!==JSON.stringify(active?.ids)){
    note('Загрузки изменились в другой вкладке. Откройте приложение заново.')
    return
   }
   const next=remove?installed.filter(x=>x!==id):id?[...new Set([...installed,id])]:installed
   const manifest=remove?active.manifest:pack.manifest
   const catalog=await verifyPack(manifest)
   const data={}
   for(const name of required(catalog,next)){
    const {hash}=catalog.files[name]
    if(saved?.data[hash])data[hash]=await verifiedFile(new Response(saved.data[hash]),hash)
    else{
     note('Загружаем '+(spec?.name||'обновления')+'…')
     data[hash]=await download(name+'.js',res=>verifiedFile(res,hash))
    }
   }
   const updated={manifest,ids:next,data}
   await packStore(updated)
   active=updated
   if(id){
    if(!remove)sessionStorage.openPack=id
    else sessionStorage.showDownloads='1'
    location.reload()
   }else{
    statusInfo.ready=catalog.revision
    note('Обновлено. Новая версия откроется при возврате на главный экран.')
   }
  })
 }catch(e){note('Изменения не сохранены. '+e.message)}
 finally{statusInfo.busy=false;document.querySelectorAll('.moduleRow button').forEach(b=>b.disabled=false)}
}
function sizeText(n){return n<1048576?Math.ceil(n/1024)+' КБ':(n/1048576).toFixed(1)+' МБ'}
const packSymbols={
 ru:'M17 20V4h-6a5 5 0 0 0 0 10h6m-6 0-5 6',
 math:'M3 13h3l3 7 5-16h8M15 12l6 6m0-6-6 6',
 it:'M3 4h18v13H3zM8 21h8m-4-4v4M7 8l3 2-3 2m6 0h4',
 physics:'M12 12h.1M4 4c5-5 21 11 16 16S-1 9 4 4Zm16 0c-5-5-21 11-16 16S25 9 20 4Z',
 olcode:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 robot:'M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2Zm7 0V3m-2 0h4m-6 9v2m8-2v2m-6 3h4',
 excel:'M3 4h18v16H3zM3 9h18M3 14h18M10 4v16',
 problems:'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
 down:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 check:'M4 12l5 5 11-11',open:'M9 5l7 7-7 7',
 trash:'M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7'
}
function packGlyph(id){
 const type=({olmath:'math',olphys:'physics',coding:'olcode'})[id]||id
 return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(packSymbols[type]||packSymbols.problems)+'"/></svg>'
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
  const color=({ru:0,math:1,it:3,physics:2,olmath:1,olphys:2,olcode:3,robot:4,coding:3,excel:1,problems:0})[d.id]??5
  const label=manage?d.group+' / '+sizeText(bytes):ready?(d.id===current?'Выбрано':'На устройстве'):sizeText(bytes)
  return `<div class="moduleRow${!manage&&d.id===current?' chosen':''}">
   <button class="moduleOpen" aria-label="${d.name}" aria-description="${ready?'Открыть':'Скачать'} ${label}" onclick="${action}">
    <i class="c${color}">${packGlyph(d.id)}</i>
    <span><b>${d.name}</b><small>${label}</small></span>
    ${manage&&ready?'':packGlyph(!ready?'down':d.id===current?'check':'open')}
   </button>
   ${manage&&ready?`<button class="remove" aria-label="Удалить ${d.name}" onclick="removePrompt('${d.id}')">${packGlyph('trash')}</button>`:''}
  </div>`
 }
 if(!manage){
  if(!groups.length)return status
  return `<section class="packPicker"><div class="packTabs">${groups.map((g,i)=>`<button aria-pressed="${g===selected}" onclick="pickGroup(this,${i})">${g}</button>`).join('')}</div>
  ${groups.map(g=>`<div class="packTiles" ${g===selected?'':'hidden'}>${directory.filter(d=>d.group===g).sort((a,b)=>Number(a.id==='coding')-Number(b.id==='coding')).map(item).join('')}</div>`).join('')}${status}</section>`
 }
 const bytes=Object.values(active.data).reduce((sum,a)=>sum+a.byteLength,0)
 return `<section class="packManager">
 <div class="packSummary"><div><small>На устройстве</small><strong>${sizeText(bytes)}</strong></div><img src="art.svg" alt=""></div>
 ${status}${[true,false].map(ready=>{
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
 if(id==='problems'){document.querySelector('dialog').close();return problemBank()}
 selectSubject(id)
}
function emptyView(){
 const el=document.querySelector('main')
 el.innerHTML=`<header><span></span><strong>Ботаю</strong></header>
 <section class="welcome"><img src="art.svg" alt=""><h1>Что будем учить?</h1>
 <p>Выберите предмет, чтобы скачать задания и теорию для занятий без интернета.</p>
 ${moduleList(false)}</section>`
 if(!directory.length)note(statusInfo.text)
}
async function refresh(){
 if(statusInfo.busy)return
 fetch(site+'/version.json',{cache:'no-store'}).then(r=>r.json()).then(v=>statusInfo.core=v).catch(()=>{})
 try{
  const fresh=await download('manifest-v4.json',async res=>{
   const manifest=await res.json()
   return {...await verifyPack(manifest),manifest}
  })
  if(pack&&fresh.revision<pack.revision)return
  pack=fresh;directory=pack.modules
  note('')
  if(!installed.length)emptyView()
  else if(pack.revision>statusInfo.started&&!statusInfo.ready)await changePack()
 }catch{note('Нет связи с каталогом.');if(!directory.length)document.querySelector('.welcome').insertAdjacentHTML('beforeend','<button class="row" onclick="location.reload()">Повторить</button>')}
}
async function boot(){
 if(location.origin===site&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(console.warn)
 active=await packStore()
 if(active&&!active.ids){
  // The old monolithic cache contains no student data.
  active={ids:[],data:{}}
  await packStore(active)
 }
 if(active?.manifest){
  pack={...await verifyPack(active.manifest),manifest:active.manifest}
  directory=pack.modules;installed=active.ids
  statusInfo.started=pack.revision
 }
 if(!installed.length)emptyView()
 else{
  const files=await Promise.all(required(pack,installed).map(name=>{
   const hash=pack.files[name].hash
   return verifiedFile(new Response(active.data[hash]),hash)
  }))
  for(const data of files){
   const el=document.createElement('script')
   el.src=URL.createObjectURL(new Blob([data],{type:'text/javascript'}))
   try{await new Promise((ok,no)=>{el.onload=ok;el.onerror=no;document.head.append(el)})}
   finally{URL.revokeObjectURL(el.src)}
  }
  if(sessionStorage.openPack&&hasPack(sessionStorage.openPack))openModule(sessionStorage.openPack)
  else if(sessionStorage.showDownloads)updates()
 }
 delete sessionStorage.openPack;delete sessionStorage.showDownloads
 refresh()
 setInterval(refresh,900000)
}
boot().catch(err=>{
 console.warn(err)
 const main=document.querySelector('main')
 main.innerHTML='<h2>Не удалось открыть модули</h2><p>Проверьте доступ к хранилищу браузера.</p><button onclick="location.reload()">Повторить</button>'
})
