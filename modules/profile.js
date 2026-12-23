function markSolvedDay(){
 const today=dayKey(new Date())
 const days=ui.solvedDays??=[]
 if(!days.includes(today))days.push(today)
}
function dailySeries(now=new Date()){
 const days=new Set(ui.solvedDays||[])
 for(const [date,counts] of Object.entries(ui.days||{}))if(counts[1]>0)days.add(date)
 const today=dayKey(now)
 let last,run=0,best=0
 for(const date of [...days].sort()){
  if(date>today)continue
  const stamp=Date.parse(date)
  run=stamp-last===86400000?run+1:1
  best=Math.max(best,run)
  last=stamp
 }
 return {days,best,current:Date.parse(today)-last<=86400000?run:0}
}
function portrait(name,image){
 const letter=escapeText(name[0].toUpperCase())
 const photo=image&&/^[a-zA-Z0-9+/]+=*$/.test(image)?`<img alt="" src="data:image/png;base64,${image}">`:letter
 return `<span class="portrait c${name.charCodeAt(0)%6}" aria-hidden="true">${photo}</span>`
}
function renderProfilePhoto(){
 const el=main.querySelector('#profilePhoto')
 if(el)el.innerHTML=portrait(session?.nick||'Гость',ui.avatar)+(session?icon('pen'):'')
}
function editPhoto(){
 dialog.innerHTML=`<div class="between"><h2>Фото профиля</h2>${button('Закрыть','dialog.close()')}</div>
 <div class="photoPreview">${portrait(session.nick,ui.avatar)}</div>
 <input type="file" accept="image/jpeg,image/png,image/webp" hidden>
 <button class="row" id="pickPhoto">Выбрать фото</button>
 ${ui.avatar?'<button class="row" id="removePhoto">Удалить фото</button>':''}
 <small role="alert"></small><button class="primary" hidden>Сохранить</button>`
 const picker=dialog.querySelector('input'),confirm=dialog.querySelector('.primary')
 const preview=dialog.querySelector('.photoPreview'),error=dialog.querySelector('[role=alert]')
 const pick=dialog.querySelector('#pickPhoto'),remove=dialog.querySelector('#removePhoto')
 let pixels
 pick.onclick=()=>picker.click()
 if(remove)remove.onclick=()=>{
  pixels=null
  preview.innerHTML=portrait(session.nick)
  confirm.hidden=false
 }
 picker.onchange=async()=>{
  const file=picker.files[0]
  if(!file)return
  error.textContent=''
  confirm.hidden=true
  pick.disabled=true
  if(remove)remove.disabled=true
  const url=URL.createObjectURL(file)
  try{
   if(file.size>20*1024*1024)throw Error('Выберите фото до 20 МБ')
   const img=new Image()
   img.src=url
   await img.decode()
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=80
   const ctx=canvas.getContext('2d')
   const side=Math.min(img.naturalWidth,img.naturalHeight)
   ctx.fillStyle='#fff'
   ctx.fillRect(0,0,80,80)
   ctx.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,80,80)
   const rgba=ctx.getImageData(0,0,80,80).data
   let rgb=''
   for(let i=0;i<rgba.length;i+=4)rgb+=String.fromCharCode(rgba[i],rgba[i+1],rgba[i+2])
   pixels=btoa(rgb)
   preview.replaceChildren(canvas)
   confirm.hidden=false
  }catch(e){error.textContent=file.size>20*1024*1024?e.message:'Не удалось открыть фото'}
  finally{
   URL.revokeObjectURL(url)
   pick.disabled=false
   if(remove)remove.disabled=false
  }
 }
 confirm.onclick=async()=>{
  confirm.disabled=pick.disabled=true
  if(remove)remove.disabled=true
  try{
   const {avatar}=await request('avatar',{user:session.id,pixels})
   ui.avatar=avatar
   save()
   renderProfilePhoto()
   if(confirm.isConnected)dialog.close()
  }catch{error.textContent='Не удалось сохранить фото'}
  finally{confirm.disabled=pick.disabled=false;if(remove)remove.disabled=false}
 }
 dialog.showModal()
}
function account(){
 page('Профиль',`<section class="identity">
 ${session?'<button id="profilePhoto" aria-label="Изменить фото профиля" onclick="editPhoto()"></button>':'<div id="profilePhoto"></div>'}
 <div><h2>${escapeText(session?.nick||'Гость')}</h2>${session?'<small>С '+new Date(session.joined*1000).toLocaleDateString('ru')+'</small>':''}</div>
 <button onclick="${session?'logout()':'login(false)'}">${session?'Выйти':'Войти'}</button></section>
 <button class="row" onclick="rememberScreen();leaders()">${icon('Статистика')} Рейтинг ${icon('arrow')}</button>
 <small id="sync" role="status"></small><div id="charts"></div>`)
 renderProfilePhoto()
 charts()
 if(session)syncResults()
}
function charts(){
 const overview=Object.entries(subjects).map(([id,name])=>{
  const rows=Object.values((id==='ru'?ui:ui[id])?.stats||{})
  const n=sum(rows.map(s=>s.total))
  return n?`<div class="row"><label>${regional[id]?'Олимпиады  ':''}${name}</label><b>${sum(rows.map(s=>s.right))} из ${n}</b></div>`:''
 }).join('')
 const stats=Object.entries(progress().stats),total=sum(stats.map(([,s])=>s.total)),ok=sum(stats.map(([,s])=>s.right)),pct=total?Math.round(100*ok/total):0
 const series=dailySeries()
 const week=range(7).map(i=>{
  const date=new Date(Date.now()-(6-i)*86400000),key=dayKey(date)
  const label=date.toLocaleDateString('ru',{weekday:'short',timeZone:'Europe/Moscow'})
  return {label,active:series.days.has(key),counts:ui.days?.[key]||[0,0]}
 })
 const peak=Math.max(1,...week.map(d=>d.counts[0]))
 const days=n=>n%10===1&&n%100!==11?'день':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'дня':'дней'
 document.querySelector('#charts').innerHTML=`<section class="daySeries">
 <div class="between"><strong>${icon('fire')} ${series.current} ${days(series.current)} подряд</strong><span>Рекорд ${series.best}</span></div>
 <div class="dayStrip">${week.map(({label,active})=>`<div aria-label="${label} ${active?'есть верное решение':'нет решений'}"><i class="${active?'done':''}">${active?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>':''}</i>${label}</div>`).join('')}</div></section>
 <h2>${subjects[subject]}</h2><section class="panel between"><div class="ring" style="--pct:${pct}%"><b>${pct}%</b></div><div><b>${ok} из ${total} верно</b><p>Лучшая серия ${progress().best||0}</p></div></section>
 <h2>За неделю</h2><section class="panel"><div class="bars">${week.map(({label,counts:[t,r]})=>`<div aria-label="${label} Верно ${r} из ${t}"><small>${t}</small><div style="height:${80*t/peak}px"><i style="height:${t?r*100/t:0}%"></i></div>${label}</div>`).join('')}</div></section>
 ${stats.filter(([,s])=>s.total).map(([n,s])=>`<div class="row"><label>${titleOf(n)}<progress value="${s.right}" max="${s.total}"></progress></label>${s.right} из ${s.total}</div>`).join('')}
 ${overview?'<h2>По предметам</h2>'+overview:''}`
}
function leaders(){
 const tabs=Object.keys(groups)
 let group=section(subject),selected=subject,revision=0
 page('Рейтинг за 7 дней','<section id="ranking"><div id="board" aria-live="polite"></div></section>')
 const root=main.querySelector('#ranking'),board=root.firstChild
 const header=main.querySelector('header')
 header.insertAdjacentHTML('beforeend',`<section class="rankNav packPicker">
 <div class="packTabs">${tabs.map(g=>`<button>${escapeText(g)}</button>`).join('')}</div>
 <div class="subjectNav"><button class="icon" aria-label="Предыдущий предмет">${icon('arrow')}</button>
 <div><h2></h2><div class="position" aria-hidden="true"></div></div>
 <button class="icon" aria-label="Следующий предмет">${icon('arrow')}</button></div>
 <div class="standing" role="status"></div>
 <div class="rankGrid headings"><span>Место</span><span>Участник</span><span>Верно</span><span>Точность</span></div></section>`)
 const controls=header.querySelector('.rankNav')
 const buttons=controls.querySelectorAll('.packTabs button')
 const standing=controls.querySelector('.standing')
 function move(step){
  const list=groups[group]
  selected=list[(list.indexOf(selected)+step+list.length)%list.length]
  show(step)
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
  if(group===tabs[i])return
  const step=i-tabs.indexOf(group)
  group=tabs[i]
  selected=group===section(subject)?subject:groups[group][0]
  show(step)
 })
 const [prev,next]=controls.querySelectorAll('.subjectNav button')
 prev.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 let start
 for(const el of [root,controls]){
  el.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||e.target.closest('button'))return
   start={x:e.clientX,y:e.clientY,id:e.pointerId}
   el.setPointerCapture(e.pointerId)
  }
  el.onpointercancel=()=>{start=null}
  el.onpointerup=e=>{
   if(!start||start.id!==e.pointerId)return
   const dx=e.clientX-start.x,dy=e.clientY-start.y
   start=null
   if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1)
  }
  el.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    move(e.key==='ArrowLeft'?-1:1)
   }
  }
 }
 async function show(step){
  const ticket=++revision
  scrollTo(0,0)
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',tabs[i]===group))
  const title=controls.querySelector('h2')
  title.textContent=subjects[selected]
  controls.querySelector('.position').innerHTML=groups[group].map(id=>`<i class="${id===selected?'on':''}"></i>`).join('')
  const slide=el=>{
   if(step&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    el.animate([{opacity:.25,transform:'translateX('+Math.sign(step)*24+'px)'},{opacity:1,transform:'none'}],{duration:205,easing:'ease-out'})
  }
  slide(title)
  board.textContent='Загрузка…'
  standing.textContent=''
  try{
   const rows=await request('leaders?detail=1&subject='+encodeURIComponent(selected))
   if(ticket!==revision||!root.isConnected)return
   const mine=rows.find(row=>row.me)
   if(mine)standing.textContent='Ваше место '+mine.place+' из '+mine.participants
   board.innerHTML=rows.map(({nick,place,right,total,me,avatar})=>`
    <div class="rankGrid rankLine${me?' self':''}" ${me?'aria-current="true"':''}>
     <span class="place">${place}</span><div class="person">${portrait(nick,avatar)}<b>${escapeText(nick)}</b></div>
     <span><b>${right}</b><small>из ${total}</small></span><b>${Math.round(right*100/total)}%</b>
    </div>`).join('')||'<p>Пока нет результатов</p>'
   slide(board)
  }catch{
   if(ticket!==revision)return
   board.innerHTML='<button class="row">Повторить загрузку</button>'
   board.firstChild.onclick=()=>show()
  }
 }
 show()
}

// Ship styles with the signed module so installed native shells receive them too.
const profileStyles=document.createElement('style')
profileStyles.textContent=`
.updatePanel button{flex:none;display:flex;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border-radius:50%;font-size:0}
.updatePanel button::before{
 content:"";width:22px;height:22px;background:currentColor;
 --refresh:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 10a8.2 8.2 0 1 0-1.1 6M20 4v6h-6'/%3E%3C/svg%3E");
 -webkit-mask:var(--refresh) center/contain no-repeat;mask:var(--refresh) center/contain no-repeat
}
#installer small:not(:empty){display:block;color:var(--dim);margin-top:.5rem}
.difficulty{display:inline-flex;vertical-align:middle;gap:2px;white-space:nowrap;margin-right:8px;color:#dc9218}
.difficulty svg,.row .difficulty svg:last-child{display:inline;width:15px;height:15px;fill:currentColor;stroke:currentColor;margin:0}
.row .difficulty{margin-left:auto;margin-right:0}
.row .difficulty+svg{margin-left:0}
dialog [role=alert]:not(:empty),dialog #access:not(:empty),.runPanel pre:not(:empty),.labHost .serial:not(:empty),.packNote:not(:empty),.micNote:not(:empty){position:fixed;z-index:10;bottom:calc(80px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(90vw,540px);margin:0;padding:12px 16px;box-shadow:0 6px 24px #0002;border-radius:16px;background:var(--ink);color:var(--bg);white-space:pre-wrap;max-height:23dvh;overflow:auto;cursor:pointer}
.labHost .serial:empty,.runPanel pre:empty{display:none}

main:has(>.sessionScore){display:flex;flex-direction:column;min-height:100dvh;padding-bottom:0}
main:has(>.sessionScore)>header{grid-template-columns:44px 1fr 44px}
main:has(>.sessionScore)>.exercise{flex:1 0 auto;min-height:0;width:100%}
html:has(.sessionScore){scroll-padding-bottom:calc(68px + env(safe-area-inset-bottom))}
.sessionScore{position:sticky;bottom:0;z-index:1;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;row-gap:7px;margin:0 auto;width:100%;max-width:620px;background:var(--bg);padding:10px 0 calc(14px + env(safe-area-inset-bottom));font-weight:650;font-variant-numeric:tabular-nums}
.sessionScore span{font-size:.9rem;color:color-mix(in srgb,#19a760 64%,var(--ink))}
.sessionScore span:last-of-type{text-align:right;color:color-mix(in srgb,#ed4f50 70%,var(--ink))}
.sessionScore strong{display:flex;align-items:center;gap:5px}
.sessionScore svg{width:20px;height:20px;stroke:#32ad73;stroke-width:3}
.sessionScore svg+svg{margin-left:11px;fill:#ff994d;stroke:#f28637;stroke-width:1.6}
.sessionScore .ratio{grid-column:1/-1;display:flex;height:9px;overflow:hidden;border-radius:10px;background:var(--soft)}
.sessionScore i{background:#45bc83}
.sessionScore i+i{background:#f67574}
.searchDock{position:sticky;top:calc(64px + env(safe-area-inset-top));z-index:1;background:var(--bg);padding:.35rem 0}
.searchDock input[type=search]{margin:0;width:100%}
.searchDock .between{margin-top:8px}
.searchDock button{max-width:60%;padding:.55rem .75rem}
@media(max-height:470px){.searchDock{position:static}.rankNav .headings,.rankNav .position{display:none}.standing:not(:empty){padding:.25rem}}
.identity,.person,.daySeries strong,.dayStrip,.dayStrip>div{display:flex;align-items:center}
.identity{gap:14px;padding:.65rem 0}
.identity>div{min-width:0}
.identity h2{margin:0;font-size:1.28rem;overflow-wrap:anywhere}
.identity>button:last-child{margin-left:auto;padding:.6rem .85rem}
#profilePhoto{flex:none;padding:0;position:relative;background:none}
.portrait,.photoPreview canvas{width:64px;aspect-ratio:1;border-radius:50%;overflow:hidden;display:grid;place-items:center;font-size:1.5rem;font-weight:650;color:#242421;flex:none}
.portrait img{width:100%;height:100%;object-fit:cover}
#profilePhoto svg{position:absolute;bottom:-2px;right:-2px;width:25px;height:25px;background:var(--ink);color:var(--bg);border:2px solid var(--bg);border-radius:50%;padding:4px}
.photoPreview>*{margin:1rem auto;width:80px}
.photoPreview+input[hidden],.photoPreview~button[hidden],#draft:empty,#sync:empty{display:none}
.daySeries{padding:1rem;border-radius:22px;background:#ffe287;color:#322b19;margin:1rem 0 1.6rem}
.daySeries strong{gap:6px;line-height:1.2;font-size:1.13rem}
.daySeries strong svg{fill:#fc945b;stroke:#9b421b;flex:none}
.daySeries .between span{font-size:.84rem;text-align:right}
.dayStrip{margin-top:1.2rem;justify-content:space-between}
.dayStrip>div{flex-direction:column;gap:4px;font-size:.81rem}
.dayStrip i{width:clamp(24px,8vw,36px);aspect-ratio:1;display:grid;place-items:center;border-radius:50%;background:#fff7}
.dayStrip .done{background:#322b19;color:#fff}
.dayStrip svg{width:65%;stroke-width:2.2}
#charts .ring{flex:none;width:min(28vw,108px)}
#charts .ring b{font-size:1.28rem}
#charts .panel p{margin:.4rem 0 0}
#charts .row{justify-content:space-between}
header>.rankNav{grid-column:1/-1;justify-self:stretch;margin:0 8px;touch-action:pan-y pinch-zoom}
.rankNav .packTabs{margin:.3rem 0 .45rem}
.rankNav .packTabs button{min-height:44px}
.rankNav .subjectNav{justify-content:space-between;gap:4px}
.subjectNav>button:first-child svg{transform:rotate(180deg)}
.subjectNav>div{flex-direction:column;gap:8px;min-width:0;text-align:center}
.subjectNav h2{margin:0;font-size:clamp(1rem,4.2vw,1.3rem);line-height:1.15}
.position{gap:5px}
.position i{height:4px;width:12px;border-radius:4px;background:var(--soft)}
.position .on{background:var(--ink);width:22px}
.standing:not(:empty){border-radius:15px;padding:.62rem .85rem;background:#ffe287;color:#322b19;margin-top:.7rem;justify-content:center;font-weight:650}
#ranking{touch-action:pan-y pinch-zoom;min-height:65dvh;text-align:center;padding:0}
.rankGrid,.rankNav .rankGrid{display:grid;grid-template-columns:3rem minmax(0,1fr) 3.65rem 4.5rem;gap:.45rem;align-items:center;text-align:center;padding:0 .55rem;font-variant-numeric:tabular-nums}
.rankGrid>:nth-child(2){text-align:left}
#board{padding-top:2px}
#board p{color:var(--dim)}
.rankNav .headings{white-space:nowrap;font-size:.78rem;color:var(--dim);margin-top:1rem}
.rankLine{min-height:68px;background:var(--panel);margin-bottom:7px;border-radius:18px}
.rankLine.self{background:color-mix(in srgb,#8dcaaa 28%,var(--panel))}
.rankLine small{display:block;font-size:min(.76rem,12px);white-space:nowrap}
.rankLine b{font-weight:620}
.person{gap:10px;min-width:0;line-height:1.24}
.person b{min-width:0;overflow-wrap:anywhere}
.person .portrait{width:38px;font-size:1rem}
.place{justify-self:center;display:grid;place-items:center;font-weight:650;width:1.85rem;height:1.85rem;border-radius:50%}
.rankLine:nth-child(-n+3) .place{color:#322b19;background:#ffe287}
.rankLine:nth-child(2) .place{background:#dce5ed}
.rankLine:nth-child(3) .place{background:#ffcfb5}
@media(max-width:430px){
 .rankGrid,.rankNav .rankGrid{grid-template-columns:42px minmax(0,1fr) 46px 58px;gap:4px;padding:0 5px;font-size:min(.92rem,4vw)}
 .rankNav .headings{font-size:12px}
 .person{gap:6px}
 .person .portrait{width:30px}
 .identity{gap:10px}
 .rankNav .packTabs button{font-size:clamp(11px,3.8vw,15px)}
 #profilePhoto .portrait{width:54px}
}
@media(prefers-reduced-motion:no-preference){
 @keyframes reveal{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}
 @keyframes growBar{from{transform:scaleY(0)}to{transform:scaleY(1)}}
 main>header+*,main>.grid,main>.arcade,dialog[open],.dayStrip .done{animation:reveal .19s ease-out}
 .bars>div>div{animation:growBar .32s ease-out;transform-origin:bottom}
 button{transition:transform .13s ease,background-color .17s ease,color .17s ease}
}
`
document.head.append(profileStyles)
