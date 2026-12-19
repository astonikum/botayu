const marks={
 Аккаунт:'M12 3a4 4 0 1 0 .1 0M4 21v-2a8 6 0 0 1 16 0v2Z',
 Обновления:'M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5',
 Советник:'M10 3Q10 11 2 12Q10 13 10 21Q11 13 19 12Q11 11 10 3ZM19 2v6m-3-3h6',
 Микрофон:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6',
 down:'M6 9l6 6 6-6',
 book:'M4 4h16v16H4zm4 4h8m-8 4h6m-6 4h4',
 lines:'M4 6h16M4 12h10M4 18h16m-3-8 4 2-4 2',
 check:'M3 12l5 5L21 5M3 5h5m8 14h5',
 pen:'M3 21l5-1L21 7l-4-4L4 16ZM14 6l4 4',
 accent:'M4 20l7-14 7 14M7 15h8M14 4l4-2',
 swap:'M3 7h17l-4-4m5 14H4l4 4',
 erase:'M3 4h18M3 12h6m4-3 6 6m-6 0 6-6M3 20h18',
 cube:'M12 2l9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10',
 tri:'M3 20L10 3l11 17ZM10 3v17m0-4h4v4',
 graph:'M4 3v17h17M6 7q6 19 14-4',
 network:'M4 11l8-6 8 6-8 8ZM1 9h5v5H1ZM10 2h4v5h-4Zm8 7h5v5h-5Zm-8 8h4v5h-4Z',
 table:'M3 4h18v16H3ZM3 10h18M3 15h18M10 4v16',
 code:'M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
 atom:'M5 5C13-3 24 16 19 19S-2 12 5 5ZM19 5C11-3 0 16 5 19S26 12 19 5ZM11 12h2',
 clock:'M12 4a9 9 0 1 0 .1 0M12 8v5l4 2',
 bot:'M4 7h16v13H4ZM12 3v4m-3 5v2m6-2v2M1 12h3m16 0h3',
 wave:'M2 12Q7-6 12 12T22 12M3 21h18',
 bolt:'M13 2 4 14h7l-1 8 10-13h-8Z',
 target:'M12 3a9 9 0 1 0 .1 0M12 8a4 4 0 1 0 .1 0M12 12l9-10',
 lens:'M10 3a7 7 0 1 0 .1 0M15 15l6 6',
 brackets:'M8 3H4v18h4m8-18h4v18h-4M9 12h6',
 fraction:'M3 12h18m-12-5 6-5m-6 19 6-5',
 money:'M3 6h18v14H3ZM3 6l14-4v4m4 5h-6v4h6',
 path:'M3 4h6v5H3ZM15 15h6v5h-6ZM9 6h9v5M6 9v9h9',
 ruler:'M3 16 16 3l5 5L8 21ZM6 13l3 3m0-6 2 2m1-5 3 3',
 split:'M3 12h8l5-6h5m-10 6 5 6h5'
}
function topicIcon(id,n){return icon(illustrations[id]?.split(' ')[n-1]||'book')}
function updates(){
 const info=statusInfo.core,web=location.origin===site
 const url=info?.[/Android/.test(navigator.userAgent)?'android':'mac']
 page('Загрузки',`${moduleList(true)}

 <h2>Ботаю / ${coreVersion}</h2><p>Обновляются только скачанные модули. Удаление сохраняет статистику и черновики.</p>
 ${web?`<button class="primary" onclick="location.reload()">Обновить веб-версию</button>`:url&&/^https:\/\/31\.76\.27\.247\/releases\/[a-zA-Z0-9._-]+$/.test(url)&&info.version!==coreVersion?`<a class="row" href="${url}">Обновить приложение</a>`:'<small>Нет доступной сборки</small>'}`)
}
async function request(path,data,auth=session){
 const headers={}
 if(auth?.token)headers.Authorization='Bearer '+auth.token
 if(data)headers['Content-Type']='application/json'
 const res=await fetch(site+'/api/'+path,{method:data?'POST':'GET',headers,body:data?JSON.stringify(data):undefined,credentials:location.origin===site?'same-origin':'omit',signal:AbortSignal.timeout(path==='chat'?80000:10000)})
 if(!res.ok)throw Error((await res.json().catch(()=>({}))).error||(res.status===429?'Слишком часто. Попробуйте позже.':'')||'Ошибка сервера')
 return res.json()
}
const dayKey=date=>date.toLocaleDateString('sv-SE',session?{timeZone:'Europe/Moscow'}:undefined)
function track(q,ok){
 const log=(ui.days??={})[dayKey(new Date())]??=[0,0]
 log[0]++;if(ok)log[1]++
 const word=subject==='ru'&&mode==='easy'&&/^[а-яё-]{1,80}$/i.test(q.word||'')?q.word:''
 queueStat('answer',q.n,{ok,word})
}
let syncing=false,syncTimer
function queueStat(kind,topic,extra={}){
 if(!session)return
 const event=crypto.randomUUID()
 const row={event,kind,subject,topic,stamp:Math.floor(Date.now()/1000),...extra}
 localStorage.setItem(storageKey+':event:'+event,JSON.stringify(row))
 clearTimeout(syncTimer)
 syncTimer=setTimeout(syncResults,400)
}
function pendingEvents(){
 return Object.keys(localStorage).filter(k=>k.startsWith(storageKey+':event:')).slice(0,6)
}
async function syncResults(){
 if(syncing||!session)return
 syncing=true
 const message=text=>{const el=document.querySelector('#sync');if(el)el.textContent=text}
 message('Синхронизация…')
 try{
  do{
   const keys=pendingEvents()
   const events=keys.map(k=>JSON.parse(localStorage.getItem(k))).filter(Boolean)
   const profile=await request('sync',{user:session.id,events})
   if(profile.id!==session.id||!profile.subjects)throw Error('Проверьте вход в аккаунт.')
   for(const k of keys)localStorage.removeItem(k)
   if(pendingEvents().length){
    await new Promise(resolve=>setTimeout(resolve,250))
    continue
   }
   for(const [id,record] of Object.entries(profile.subjects)){
    if(!Object.hasOwn(subjects,id))continue
    Object.assign(id==='ru'?ui:(ui[id]??={}),record)
   }
   ui.days=profile.days;ui.weak=profile.weak
   save()
   if(document.querySelector('#charts'))charts()
   message('Синхронизировано')
   break
  }while(true)
 }catch(err){
  message(navigator.onLine?'Не удалось синхронизировать. '+err.message:'Офлайн. Результаты отправятся при подключении.')
 }finally{syncing=false}
}
function startSync(){
 // Old clients kept unsent answers and personal records in the device cache.
 for(const row of ui.pending||[])localStorage.setItem(storageKey+':event:'+row.event,JSON.stringify(row))
 delete ui.pending
 if(!ui.recordsSynced){
  for(const id of Object.keys(subjects)){
   const record=id==='ru'?ui:ui[id]
   for(const kind of ['best','speed','blitz']){
    if(record?.[kind])queueStat(kind,1,{subject:id,value:record[kind]})
   }
  }
  ui.recordsSynced=true
 }
 save()
 syncResults()
 window.addEventListener('online',syncResults)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncResults()})
 setInterval(()=>{if(!document.hidden&&navigator.onLine)syncResults()},60000)
}
function account(){
 page('Аккаунт',`<section class="between"><div><h2>${session?escapeText(session.nick):'Гость'}</h2><small>${session?'С '+new Date(session.joined*1000).toLocaleDateString('ru'):'Статистика на этом устройстве'}</small></div>
 <button onclick="${session?'logout()':'login(false)'}">${session?'Выйти':'Войти'}</button></section>
 <button class="row" onclick="rememberScreen();leaders()">${icon('Статистика')} Рейтинг за 7 дней ${icon('arrow')}</button>
 <small id="sync" role="status"></small><div id="charts"></div>`)
 charts()
 if(session)syncResults()
}
function charts(){
 const overview=Object.entries(subjects).map(([id,name])=>{
  const rows=Object.values((id==='ru'?ui:ui[id])?.stats||{})
  const n=sum(rows.map(s=>s.total))
  return n?`<div class="row"><label>${regional[id]?'Олимпиады / ':''}${name}</label><b>${sum(rows.map(s=>s.right))} / ${n}</b></div>`:''
 }).join('')
 const stats=Object.entries(progress().stats),total=sum(stats.map(([,s])=>s.total)),ok=sum(stats.map(([,s])=>s.right)),pct=total?Math.round(100*ok/total):0
 const week=range(7).map(i=>{const d=new Date(Date.now()-(6-i)*86400000);return [d.toLocaleDateString('ru',{weekday:'short',timeZone:session?'Europe/Moscow':undefined}),...(ui.days?.[dayKey(d)]||[0,0])]})
 const peak=Math.max(1,...week.map(d=>d[1]))
 document.querySelector('#charts').innerHTML=`<h2>${subjects[subject]}</h2><section class="panel between"><div class="ring" style="--pct:${pct}%"><b>${pct}%</b></div><div><b>${ok} из ${total} верно</b><p>Лучшая серия / ${progress().best||0}</p><small>С первой попытки</small></div></section>
 <h2>Все предметы / неделя</h2><section class="panel"><div class="bars">${week.map(([d,t,r])=>`<div><small>${t}</small><div style="height:${80*t/peak}px"><i style="height:${t?r*100/t:0}%"></i></div>${d}</div>`).join('')}</div><small>Зелёный — верно / персиковый — ошибки</small></section>
 ${stats.filter(([,s])=>s.total).map(([n,s])=>`<div class="row"><label>${titleOf(n)}<progress value="${s.right}" max="${s.total}"></progress></label>${s.right}/${s.total}</div>`).join('')}
 ${overview?'<h2>По предметам</h2>'+overview:''}`
}
function login(register){
 dialog.innerHTML=`<h2>${register?'Регистрация':'Вход'}</h2><form>
 <label>Публичный псевдоним<input name="nick" required minlength="3" maxlength="24" autocomplete="username"></label>
 <label>Пароль<input name="password" type="password" required minlength="10" maxlength="128" placeholder="Минимум 10 символов" autocomplete="${register?'new-password':'current-password'}"></label>
 <p><small>В рейтинге видны имя и результаты. Гостевой прогресс останется отдельно.</small></p><p role="alert"></p>
 <button class="primary">${register?'Создать аккаунт':'Войти'}</button></form>
 <button class="row" onclick="login(${!register})">${register?'Уже есть аккаунт':'Зарегистрироваться'}</button><button class="row" onclick="dialog.close()">Отмена</button>`
 const form=dialog.querySelector('form')
 form.onsubmit=async e=>{
  e.preventDefault();form.querySelector('button').disabled=true
  try{
   const auth=await request(register?'register':'login',Object.fromEntries(new FormData(form)))
   const {id,nick,joined}=await request('me',undefined,auth)
   localStorage.session=JSON.stringify({...auth,id,nick,joined})
   location.reload()
  }catch(err){form.querySelector('[role=alert]').textContent=err.message;form.querySelector('button').disabled=false}
 }
 if(!dialog.open)dialog.showModal()
}
async function logout(){
 try{await request('logout',{})}catch{if(!confirm('Сервер недоступен. Выйти только на устройстве?'))return}
 delete localStorage.session
 location.reload()
}
function leaders(){
 page('Рейтинг','<h2>Последние 7 дней</h2><p>По верным ответам с первой попытки. </p><div id="filters" class="wrap"></div><div id="board"></div>')
 const el=document.querySelector('#board'),filters=document.querySelector('#filters')
 let selected
 for(const [id,name] of Object.entries({'':'Все',...subjects})){
  const b=document.createElement('button')
  b.textContent=(regional[id]?'Олимпиады / ':'')+name
  filters.append(b)
  b.onclick=async()=>{
   selected=id
   for(const option of filters.children)option.setAttribute('aria-pressed',option===b)
   el.textContent='Загрузка…'
   try{
    const rows=await request('leaders'+(id?'?subject='+id:''))
    if(selected===id)el.innerHTML=rows.map(([name,ok,t],i)=>`<div class="row ${name===session?.nick?'me':''}"><small>#${i+1}</small><b>${escapeText(name)}</b> ${ok} из ${t}</div>`).join('')||'<p>На этой неделе пока нет результатов.</p>'
   }catch{if(selected===id)el.textContent='Не удалось получить рейтинг.'}
  }
 }
 filters.firstChild.click()
}
function theory(){
 const ru=subject==='ru'
 page('Теория',`${subject==='coding'?libraryButton():''}${ru?`<button class="row" onclick="rememberScreen();catalog()">Банк ФИПИ / ${bank.length} ${icon('arrow')}</button>
 <details><summary>Словарь ударений</summary>${stress.join(', ')}</details><details><summary>Паронимы</summary>${drills[5].map(x=>'<p>'+x[3]+'</p>').join('')}</details>
 <details><summary>Словарные слова</summary>Абонемент / академия / апелляция / архитектура / балкон / винегрет / вокзал / горизонт / деликатный / директор / дисциплина / иждивенец / кампания / коллектив / компания / коридор / лаборатория / палисадник / привилегия / режиссёр / симпатия / территория / цитата / эксперимент</details>`:''}
 <h2>${subjects[subject]}</h2>${range(courseSize(subject),1).map(n=>`<button class="row" onclick="rememberScreen();article(${n})">${topicIcon(subject,n)} ${n}. ${titleOf(n)} ${icon('arrow')}</button>`).join('')}`)
}
function libraryButton(){
 return '<button class="row" onclick="rememberScreen();library()">'+icon('book')+' Справочник '+ui.lang+icon('arrow')+'</button>'
}
function extraPractice(id){
 const list=id==='code'?programming:excel,base=id==='code'?28:40
 rememberScreen()
 page(id==='code'?ui.lang:'Excel',list.map(([name,,rule],i)=>`<details><summary>${name}</summary><p>${rule}</p><button class="row" onclick="start(${base+i},'exam')">Практика ${icon('arrow')}</button></details>`).join(''))
}
function extraQuestion(n){
 const [name,,rule,make]=n>=40?excel[n-40]:programming[n-28]
 const q=make()
 return {...q,n,r:q.r+'\n'+rule,hint:n>=40?'Excel':ui.lang}
}
function interact(q){
 const prompt=main.querySelector('.prompt')
 if(subject==='ru'){
  if(q.n>=9&&q.n<=12&&q.id){
   const p=prompt
   const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),nodes=[]
   while(walker.nextNode())if(/\.{2,}|…/.test(walker.currentNode.data))nodes.push(walker.currentNode)
   for(const node of nodes){
    const parts=node.data.split(/\.{2,}|…/),fragment=document.createDocumentFragment()
    parts.forEach((s,i)=>{
     if(i){
      const b=document.createElement('button')
      b.className='slot';b.textContent='…';b.ariaLabel='Вставить букву'
      b.onclick=()=>letterMenu(b)
      fragment.append(b)
     }
     fragment.append(s)
    })
    node.replaceWith(fragment)
   }
  }
  if(q.n===22&&q.hint==='ЕГЭ № 22'){
   const field=main.querySelector('form input')
   const row=document.createElement('div')
   row.className='answers'
   for(const digit of ['1','2','3','⌫']){
    const b=document.createElement('button')
    b.textContent=digit
    b.onclick=()=>field.value=digit==='⌫'?field.value.slice(0,-1):(field.value+digit).slice(0,3)
    row.append(b)
   }
   prompt.after(row)
  }
  if(q.unordered&&mode!=='easy'){
   const field=main.querySelector('form input')
   if(!field)return
   const ids=new Set()
   const toggle=(btn,i)=>{
    if(ids.has(i))ids.delete(i);else ids.add(i)
    btn.setAttribute('aria-pressed',ids.has(i))
    field.value=[...ids].sort().join('')
   }
   const variants=[...prompt.querySelectorAll('.variant')]
   if(variants.length)variants.forEach((el,i)=>{
    const b=document.createElement('button');b.textContent=i+1;b.onclick=()=>toggle(b,i+1)
    el.firstElementChild.replaceWith(b)
   })
   else prompt.innerHTML=prompt.innerHTML.replace(/\(([1-9])\)/g,'<button data-index="$1">$1</button>')
   prompt.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>toggle(b,+b.dataset.index))
   field.oninput=()=>{ids.clear();for(const b of prompt.querySelectorAll('[data-index],.variant>button')){
    const yes=field.value.includes(b.textContent);b.setAttribute('aria-pressed',yes);if(yes)ids.add(+b.textContent)
   }}
  }
  return
 }
 for(const cell of prompt.querySelectorAll('td')){
  cell.tabIndex=0;cell.role='button'
  cell.onclick=()=>cell.classList.toggle('marked')
  cell.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cell.click()}}
 }
 if(typeof highlight==='function')for(const pre of prompt.querySelectorAll('pre')){
  const lines=pre.textContent.split('\n')
  pre.classList.add('syntax')
  pre.innerHTML=lines.map(line=>`<button class="line" onclick="this.classList.toggle('marked')"><span>${highlight(line)}</span></button>`).join('')
 }
 const writesCode=q.fix||q.gap||subject==='coding'&&[13,17].includes(q.n)||subject==='it'&&[35,39].includes(q.n)
 let field
 if(writesCode){
  const host=document.createElement('div')
  main.querySelector('form input').replaceWith(host)
  field=editor(host,'',()=>{},true)
  field.placeholder='Введите код'
 }
 if(q.fix){
  const rows=prompt.querySelectorAll('.line')
  field.placeholder='Выберите строку'
  field.readOnly=true
  rows.forEach((b,i)=>b.onclick=()=>{
   for(const row of rows)row.classList.toggle('marked',row===b)
   q.selected=i;field.readOnly=false;field.value=b.textContent.trim();field.oninput();field.focus()
  })
 }
 if(!q.extended&&!writesCode){
  const scratch=document.createElement('details')
  scratch.innerHTML='<summary>Черновик</summary><textarea rows="4" placeholder="Заметки и вычисления"></textarea>'
  prompt.after(scratch)
 }
 for(const svg of prompt.querySelectorAll('.figure')){
  svg.insertAdjacentHTML('afterend','<button class="sketch">Рисовать на схеме</button>')
  const btn=svg.nextElementSibling
  let line
  const xy=e=>{
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
   return p.x+','+p.y
  }
  btn.onclick=()=>{
   const active=svg.classList.toggle('drawing')
   btn.textContent=active?'Стереть и завершить':'Рисовать на схеме'
   if(!active)svg.querySelectorAll('.ink').forEach(l=>l.remove())
  }
  svg.onpointerdown=e=>{
   if(!svg.classList.contains('drawing'))return
   svg.setPointerCapture(e.pointerId)
   line=document.createElementNS(svg.namespaceURI,'polyline');line.classList.add('ink');line.setAttribute('points',xy(e));svg.append(line)
  }
  svg.onpointermove=e=>{if(line)line.setAttribute('points',line.getAttribute('points')+' '+xy(e))}
  svg.onpointerup=svg.onpointercancel=()=>line=null
 }
}
function letterMenu(b){
 dialog.innerHTML='<h2>Вставьте букву</h2><div class="answers vowels">'+[...'аеёиоуыэюяьъсзтдчщкпб…'].map(c=>'<button>'+c+'</button>').join('')+'</div>'
 dialog.querySelectorAll('button').forEach(k=>k.onclick=()=>{
  b.textContent=k.textContent;b.classList.toggle('filled',b.textContent!=='…');b.removeAttribute('aria-invalid');dialog.close()
 })
 dialog.showModal()
}
function checkLetters(q){
 const letters=q.r.split('\n').slice(1).join('').match(/[А-ЯЁ]/g)||[]
 const slots=[...main.querySelectorAll('.slot')]
 if(!slots.length||letters.length!==slots.length)return true
 slots.forEach((b,i)=>b.setAttribute('aria-invalid',b.textContent!=='…'&&b.textContent.toUpperCase()!==letters[i]))
 return !slots.some(b=>b.getAttribute('aria-invalid')==='true')
}
let voice
function stopVoice(){voice?.cancel()}
window.addEventListener('pagehide',stopVoice)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()})
document.addEventListener('close',e=>{if(e.target===dialog&&!dialog.open)stopVoice()},true)
function bindMic(mic,field,notice,onVoice){
 function press(e){
  if(voice||mic.disabled||e.button>0)return
  e.preventDefault()
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!Speech||!navigator.mediaDevices?.getUserMedia){
   notice.textContent='Браузер не поддерживает распознавание. Используйте диктовку на клавиатуре.'
   field.focus();return
  }
  if(e.pointerId!=null)mic.setPointerCapture(e.pointerId)
  const canvas=document.createElement('canvas')
  canvas.className='spectrum'
  canvas.ariaLabel='Уровень голоса'
  field.before(canvas)
  field.hidden=true
  let rec,ctx,stream,frame,timeout,text='',released=false
  const stopMeter=()=>{
   cancelAnimationFrame(frame)
   stream?.getTracks().forEach(t=>t.stop())
   if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{})
   ctx=null
   canvas.remove()
   field.hidden=false
   mic.removeAttribute('data-recording')
  }
  const done=(msg,send=false)=>{
   if(voice!==state)return
   clearTimeout(timeout)
   voice=null
   stopMeter()
   rec?.abort()
   notice.textContent=msg
   if(send&&text&&dialog.open&&field.isConnected)onVoice(text)
  }
  const state=voice={id:e.pointerId,cancel:()=>done(''),release(){
   if(released)return
   released=true
   stopMeter()
   notice.textContent='Распознаю…'
   timeout=setTimeout(()=>done('Не удалось распознать речь. Повторите ещё раз.'),6000)
   if(rec)rec.stop()
   else done('Удерживайте микрофон до начала записи.')
  }}
  notice.textContent='Разрешите доступ к микрофону'
  mic.dataset.recording='true'
  try{
   ctx=new AudioContext()
   ctx.resume().catch(()=>{})
   navigator.mediaDevices.getUserMedia({audio:true}).then(source=>{
    if(voice!==state||released||!dialog.open){source.getTracks().forEach(t=>t.stop());return}
    stream=source
    const analyser=ctx.createAnalyser()
    analyser.fftSize=1024
    ctx.createMediaStreamSource(stream).connect(analyser)
    const samples=new Float32Array(analyser.fftSize)
    const width=canvas.clientWidth,height=canvas.clientHeight,scale=devicePixelRatio||1
    canvas.width=width*scale;canvas.height=height*scale
    const g=canvas.getContext('2d'),bars=new Float32Array(Math.max(1,Math.floor((width-22)/5)))
    g.scale(scale,scale)
    g.strokeStyle='white';g.lineWidth=2.5;g.lineCap='round'
    let last=-100,peak=0
    const draw=(time=0)=>{
     analyser.getFloatTimeDomainData(samples)
     let energy=0
     for(const x of samples)energy+=x*x
     peak=Math.max(peak,Math.sqrt(energy/samples.length))
     if(time-last>=48){
      last=time
      bars.copyWithin(0,1)
      bars[bars.length-1]=Math.min(1,Math.sqrt(Math.max(0,peak-.004)*5))
      peak=0
      g.clearRect(0,0,width,height)
      bars.forEach((v,i)=>{
       const x=width/2+(i-(bars.length-1)/2)*5,h=.7+v*(height/2-7)
       g.globalAlpha=Math.min(1,(i+1)/7)*(v?1:.45)
       g.beginPath();g.moveTo(x,height/2-h);g.lineTo(x,height/2+h);g.stroke()
      })
     }
     frame=requestAnimationFrame(draw)
    }
    rec=new Speech()
    rec.lang='ru-RU';rec.continuous=true;rec.interimResults=true
    rec.onresult=e=>{text=Array.from(e.results,r=>r[0].transcript.trim()).filter(Boolean).join(' ')}
    rec.onerror=()=>done('Ошибка распознавания. Проверьте сеть и разрешения.')
    rec.onend=()=>{if(released)done(text?'':'Не расслышал. Попробуйте ещё раз.',true)
     else if(voice===state){stopMeter();notice.textContent='Запись завершена. Отпустите для отправки.';state.release=()=>done(text?'':'Не расслышал.',true)}}
    rec.start()
    notice.textContent='Отпустите, чтобы отправить'
    draw()
   }).catch(()=>done('Нет доступа к микрофону или распознаванию речи.'))
  }catch{done('Браузер не поддерживает запись.')}
 }
 mic.oncontextmenu=e=>e.preventDefault()
 mic.onpointerdown=press
 mic.onpointerup=e=>{if(voice?.id===e.pointerId)voice.release()}
 mic.onpointercancel=stopVoice
 mic.onkeydown=e=>{if(!e.repeat&&[' ','Enter'].includes(e.key))press(e)}
 mic.onkeyup=e=>{if([' ','Enter'].includes(e.key))voice?.release()}
 mic.onblur=()=>{if(voice&&voice.id==null)stopVoice()}
}
function chat(){
 stopVoice()
 const q=current
 const state=q.chat
 const question=main.querySelector('.prompt').innerText
 dialog.innerHTML=`<section class="mentor">
 <div class="between"><h2>${icon('Советник')} Советник</h2>${button('Закрыть','dialog.close()')}</div>
 <small>${q.archive?'Практикум':titleOf(q.n)}</small>
 <div class="wrap models"><button data-ai="glm">GLM-5.3</button><button data-ai="gemma">Gemma 4 31B</button></div>
 <div class="conversation">
 <div id="messages" role="log"></div></div>
 <small id="access" role="status"></small>
 <div class="compose"><textarea id="message" rows="1" maxlength="5000" aria-label="Ваш вопрос" placeholder="Ваше сообщение"></textarea>
 <button class="icon" id="mic" aria-label="Удерживайте для диктовки">${icon('Микрофон')}</button>
 <button class="icon" id="send" aria-label="Отправить">${icon('arrow')}</button></div>
 <small class="micNote" role="status"></small>
 <small class="privacy">Удерживайте микрофон и отпустите для отправки. Текст и условие получат OpenRouter и выбранная модель. ИИ может ошибаться.</small>
 </section>`
 const find=s=>dialog.querySelector(s)
 const input=find('#message'),send=find('#send'),mic=find('#mic'),messages=find('#messages'),access=find('#access')
 const buttons=dialog.querySelectorAll('[data-ai]')
 const resize=()=>{input.style.height='auto';input.style.height=input.scrollHeight+'px'}
 const render=()=>{
  if(!input.isConnected||!dialog.open)return
  for(const b of buttons){
   b.setAttribute('aria-pressed',b.dataset.ai===(ui.model||'glm'))
   b.disabled=!!state.busy
  }
  messages.replaceChildren()
  function bubble(role,text){
   const el=document.createElement('p');el.className=role;el.textContent=text;messages.append(el)
  }
  if(!state.turns.length)bubble('notice','Как вы начали решение? Можно закрыть чат, перечитать условие и вернуться.')
  for(const m of state.turns)bubble(m.role,m.content)
  if(state.busy)bubble('notice','Обдумываю…')
  if(q?.extended&&state.passed){
   const next=document.createElement('button')
   next.textContent='Решение принято. Продолжить →'
   next.onclick=advanceAI;messages.append(next)
  }
  access.textContent=state.error||(!session?'Для отправки войдите в аккаунт Ботаю.':state.ready===false?'Ключ проекта ещё не настроен.':state.ready?'':'Проверяем доступ…')
  mic.disabled=!!state.busy
  send.disabled=mic.disabled||!session||!state.ready
  const area=find('.conversation')
  area.scrollTop=area.scrollHeight
 }
 dialog.showModal()
 input.value=state.draft;resize()
 input.oninput=()=>{state.draft=input.value;resize()}
 for(const b of buttons)b.onclick=()=>{ui.model=b.dataset.ai;save();render()}
 render()
 if(session)request('models').then(({ready})=>{state.ready=ready;render()}).catch(()=>{access.textContent='Нет связи с советником.'})
 async function submit(raw,spoken=false){
  const text=raw.trim().slice(0,5000)
  if(!text||state.busy||!session||!state.ready)return
  const context='Задача '+question.slice(0,5500)+'\n'+(q.archive?'Условие и код ученика '+q.statement+'\n'+q.source:'Справочное решение '+q.r+' '+q.a)
  const details=q.archive?'Практикум / '+ui.lang+' '+context:'Язык '+ui.lang+' / Предмет '+subjects[subject]+'\nТемы '+range(courseSize(subject),1).map(i=>i+' '+titleOf(i)).join(', ')+'\n'+context
  state.error=''
  state.busy=true
  state.turns.push({role:'user',content:text})
  if(!spoken){input.value=state.draft='';resize()}
  render()
  try{
   const messages=state.turns.slice(-9).map(m=>({...m,content:m.content.slice(0,5000)}))
   const {reply,verdict}=await request('chat',{model:ui.model||'glm',context:details.slice(0,10000),messages,grade:!!q?.extended})
   state.turns.push({role:'assistant',content:reply})
   if(q.extended)aiVerdict(q,verdict)
  }catch(err){
   state.turns.pop()
   state.error=err.message||'Нет ответа.'
   state.draft=[text,state.draft].filter(Boolean).join('\n')
  }finally{state.busy=false;state.refresh()}
 }
 send.onclick=()=>submit(input.value)
 input.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();send.click()}}
 bindMic(mic,input,find('.micNote'),text=>{
  if(!send.disabled)return submit(text,true)
  input.value=state.draft=[state.draft,text].filter(Boolean).join(' ')
  resize()
  find('.micNote').textContent='Отправка недоступна. Текст сохранён в поле.'
 })
 state.refresh=()=>{if(input.isConnected){input.value=state.draft;resize();render()}}
}
function priorities(){
 const now=Date.now(),stats=progress().stats
 return range(courseSize(subject),1).map(i=>{
  const s=stats[i]||{},recent=s.recent||[]
  const n=s.total||0,accuracy=n?s.right/n:1
  const days=s.last?(now-s.last)/86400000:60
  const missed=Math.max(0,(s.opened||0)-(s.finished||0))
  const drop=recent.length>=3?Math.max(0,accuracy-sum(recent)/recent.length):0
  const reason=missed?'Не завершено: '+missed:!n?'Ещё не решали':drop>.15?'Снизилась точность':accuracy<.8?'Верно '+s.right+' из '+n:days>=7?'Давно не решали':n<4?'Мало попыток':'Закрепление'
  const score=Math.min(missed,3)*.65+drop*2+(1-accuracy)*1.6+Math.min(days,30)/40+1/(1+n)
  return {i,score,reason,recent:days<14&&n>0}
 }).sort((a,b)=>b.score-a.score)
}
function studyPlan(diagnose=false){
 const topics=priorities()
 const test=diagnose||topics.filter(t=>t.recent).length<Math.min(3,topics.length)
 const top=topics.slice(0,test?6:4)
 const ids=top.map(t=>t.i)
 const list=test||regional[subject]?ids:ids.concat(ids)
 dialog.innerHTML=`<div class="between"><h2>${test?'Диагностика':'Для меня'}</h2>${button('Закрыть','dialog.close()')}</div>
 <p>${test?'Проверим уровень по нескольким темам.':'Сначала незавершённые, сложные и редкие темы.'}</p>
 ${top.map(t=>`<p class="between"><b>${titleOf(t.i)}</b><small>${t.reason}</small></p>`).join('')}
 <button class="primary">Начать / ${list.length}</button>
 ${test?'':'<button class="row" onclick="studyPlan(true)">Пройти диагностику</button>'}`
 dialog.querySelector('.primary').onclick=()=>start(0,regional[subject]?'explain':'exam',list)
 if(!dialog.open)dialog.showModal()
}
// Компилируем только выражения на целых числах. Произвольный код не исполняется.
function compileExpr(source){
 if(source.length>140)throw Error()
 const tokens=source.replaceAll('−','-').match(/[a-zA-Z_]+|\d+|\S/g)||[]
 let i=0
 function parse(level){
  const symbol=tokens[i++]
  let left
  if(symbol==='('){left=parse(0);if(tokens[i++]!==')')throw Error()}
  else if(symbol==='-'){const child=parse(4);left=env=>-child(env)}
  else if(/^\d+$/.test(symbol))left=()=>Number(symbol)
  else if(symbol&&/^[a-zA-Z_]+$/.test(symbol))left=env=>{if(!Object.hasOwn(env,symbol))throw Error();return env[symbol]}
  else throw Error()
  while(i<tokens.length){
   const op=tokens[i],rank={'&':1,'+':2,'-':2,'*':3}[op]
   if(!Number.isInteger(rank)||rank<=level)break
   i++
   const prev=left,right=parse(rank)
   left=env=>{const x=prev(env),y=right(env);return op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:x&y}
  }
  return left
 }
 const expr=parse(0)
 if(i!==tokens.length)throw Error()
 return expr
}
function checkGap(s,q){
 try{
  const actual=compileExpr(s),expected=compileExpr(q.a)
  return range(64).every(()=>{const env=q.inputs();return actual(env)===expected(env)})
 }catch{return false}
}
let race=null
function arcadeButtons(){
 const personal='<button onclick="studyPlan()">'+icon('target')+' Для меня</button>'
 if(regional[subject]&&subject!=='olcode')return '<div class="arcade">'+personal+'</div>'
 return '<div class="arcade"><button onclick="raceInfo(\'blitz\')">'+icon('bolt')+' Блиц</button><button onclick="raceInfo(\'speed\')">'+icon('clock')+' Спидран</button>'+personal+'</div>'
}
function raceInfo(kind){
 const blitz=kind==='blitz'
 const best=progress()[kind]
 dialog.innerHTML='<div class="between"><h2>'+(blitz?'Блиц':'Спидран')+'</h2>'+button('Закрыть','dialog.close()')+'</div><p>'+(blitz?'Сколько верных ответов вы дадите за 60 секунд? Считаем первые попытки.':'Решите 10 карточек на время. После ошибки исправьте ответ, секундомер продолжит идти.')+'</p><small>'+subjects[subject]+(best?' / Рекорд '+(blitz?best:best+' с'):'')+'</small><button class="primary">Начать</button>'
 dialog.querySelector('.primary').onclick=()=>beginRace(kind)
 dialog.showModal()
}
function beginRace(kind){
 const m=subject==='ru'?'easy':subject==='olcode'?'gap':'exam'
 const count={ru:12,physics:20,math:12}[subject]||courseSize(subject)
 const list=shuffle(range(count,1))
 start(0,m,[list.pop()])
 plan=null
 race={kind,size:10,list,count,start:performance.now()}
 race.timer=setInterval(raceExpired,150)
 main.querySelector('.progress')?.remove()
 main.querySelector('.discuss')?.remove()
 raceBar()
}
function raceBar(){
 main.querySelector('header').insertAdjacentHTML('afterend','<div class="between race"><b></b><small></small></div>')
 raceExpired()
}
function stopRace(){
 if(race)clearInterval(race.timer)
 race=null
}
function raceExpired(){
 if(!race)return false
 const elapsed=performance.now()-race.start
 const blitz=race.kind==='blitz'
 if(blitz&&elapsed>=60000){finishRace();return true}
 const bar=main.querySelector('.race')
 if(bar){
  bar.firstChild.textContent=blitz?'Блиц':'Спидран'
  bar.lastChild.textContent=blitz?correctCount+' верно / '+Math.ceil(60-elapsed/1000)+' с':solved+' из 10 / '+(elapsed/1000).toFixed(1)+' с'
 }
 return false
}
function finishRace(){
 const {kind,start}=race
 stopRace()
 const blitz=kind==='blitz',value=blitz?correctCount:Math.ceil((performance.now()-start)/100)/10
 const stats=progress()
 const record=value>0&&(!stats[kind]||(blitz?value>stats[kind]:value<stats[kind]))
 if(record){stats[kind]=value;queueStat(kind,1,{value});save()}
 page(blitz?'Блиц':'Спидран','<h1>'+value+(blitz?' верно за минуту':' с')+'</h1><p>'+(record?'Новый личный рекорд! ':'')+'С первой попытки '+correctCount+' из '+(solved+Number(missed))+'</p><button class="primary" onclick="beginRace(\''+kind+'\')">Ещё раз</button><button class="row" onclick="home()">К темам</button>')
}
