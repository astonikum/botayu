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
 if(remove&&!confirm('Удалить «'+spec.name+'» с устройства? Статистика и черновики сохранятся.'))return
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
     note('Загрузка / '+(spec?.name||'Обновления')+'…')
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
function moduleList(manage){
 let group=''
 return '<small class="packNote" role="status"></small>'+directory.map(d=>{
  const ready=hasPack(d.id)
  const names=ready?d.files:required(pack,[d.id]).filter(f=>!active?.data[pack.files[f].hash])
  const bytes=names.reduce((n,f)=>n+pack.files[f].size,0)
  const heading=d.group!==group?'<h3>'+d.group+'</h3>':''
  group=d.group
  const action=ready?"openModule('"+d.id+"')":"changePack('"+d.id+"')"
  return heading+'<div class="moduleRow"><button aria-label="'+d.name+'" onclick="'+action+'"><b>'+d.name+'</b><small>'+(ready?'Открыть':'↓ Скачать')+' / '+sizeText(bytes)+'</small></button>'+(manage&&ready?'<button class="remove" onclick="changePack(\''+d.id+'\',true)">Удалить</button>':'')+'</div>'
 }).join('')
}
function openModule(id){
 if(!hasPack(id))return changePack(id)
 if(id==='problems'){document.querySelector('dialog').close();return problemBank()}
 selectSubject(id)
}
function emptyView(){
 const el=document.querySelector('main')
 el.innerHTML='<header><span></span><strong>Ботаю</strong></header><h1>Загрузки</h1><p>Выберите предмет. Задания и теория сохранятся на устройстве.</p>'+moduleList(true)+'<button class="row" onclick="location.reload()">Обновить каталог</button>'
 note(statusInfo.text)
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
  note('Модули обновляются автоматически')
  if(!installed.length)emptyView()
  else if(pack.revision>statusInfo.started&&!statusInfo.ready)await changePack()
 }catch{note('Нет связи с каталогом. Скачанные предметы доступны офлайн.')}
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
