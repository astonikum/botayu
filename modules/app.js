const main=document.querySelector('main'), dialog=document.querySelector('dialog')
const paths={...marks,Загрузки:marks.Обновления,
 Настройки:'M4 7h6m4 0h6M4 17h3m4 0h9M14 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 Теория:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 Статистика:'M5 19v-6m7 6V4m7 15V9',
 Закрыть:'M6 6l12 12M6 18 18 6',
 arrow:'M4 12h16m-7-7 7 7-7 7',
 tick:'M4 12l5 5L20 6',
 fire:'M12 2c1 6-7 8-7 14a7 7 0 0 0 14 0c0-3-1-6-3-8l-1 4q1-6-3-10Z'
}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const button=(k,action)=>`<button class="icon" aria-label="${k}" onclick="${action}">${icon(k)}</button>`
const session=JSON.parse(localStorage.getItem('session')||'null')
const storageKey=session?'botayu:'+session.id:'botayu'
const ui=JSON.parse(localStorage.getItem(storageKey)||'{}')
ui.stats??={}
ui.lang??='Python'
let subject=hasPack(ui.subject)?ui.subject:installed[0]
function progress(){
 if(subject==='ru')return ui
 return ui[subject]??={stats:{}}
}
function selectSubject(value){
 if(!hasPack(value))return changePack(value)
 subject=ui.subject=value
 save()
 home()
}
const save=()=>localStorage.setItem(storageKey,JSON.stringify(ui))
function apply(){
 document.documentElement.dataset.theme=ui.theme||'Авто'
 document.documentElement.style.fontFamily=({'Классический':'Georgia,serif','Моно':'monospace'})[ui.font]||'system-ui,sans-serif'
 document.documentElement.style.fontSize=(ui.size||16)+'px'
}
function page(title,body,side=''){
 stopVoice()
 dialog.close()
 main.innerHTML=`<header>${button('Закрыть','home()')}<strong>${title}</strong><div>${side}</div></header>${body}`
 scrollTo(0,0)
}
let previousScreen
function home(){
 stopVoice();stopRace()
 if(typeof loadScripts!=='function'&&statusInfo.started&&statusInfo.ready>statusInfo.started)return location.reload()
 previousScreen=null
 dialog.close()
 const groupName=section(subject),regionalMode=!!regional[subject],coding=subject==='coding',training=groupName==='Тренировки'
 const cards=cardsFor(subject)
 const count=courseSize(subject)
 main.innerHTML=`<header><div>${button('Настройки','settings()')}${button('Теория','theory()')}</div><strong>Ботаю</strong><div>${button('Загрузки','updates()')}${button('Аккаунт','account()')}</div></header>
 <button class="selector" onclick="subjectsMenu()" aria-label="Предмет"><small>${groupName}</small><b>${subjects[subject]} ${icon('down')}</b></button>
 <button class="hero" onclick="choose(0)"><small>${subject==='olcode'?'Алгоритмы и код':regionalMode?'Олимпиады':training?(coding?ui.lang:subjects[subject]):'ЕГЭ 1–'+count}</small><b>Смешанная<br>тренировка</b><span>Начать ${icon('arrow')}</span><img src="art.svg" alt=""></button>
 ${arcadeButtons()}
 ${coding||subject==='olcode'?'<button class="row" onclick="sandbox()">'+icon('code')+' Песочница '+icon('arrow')+'</button>':''}
 ${fipi[subject]?`<button class="row" onclick="start(0,'fipi',shuffle(range(fipi[subject].length)))">Задачи ФИПИ 2026 <small>${fipi[subject].length}</small>${icon('arrow')}</button>`:''}
 ${subject==='arduino'?arduinoMenu():''}
 ${coding?'<button class="row" onclick="start(0,\'debug\')">'+icon('lens')+' Найти ошибку'+icon('arrow')+'</button><button class="row" onclick="start(0,\'trace\')">'+icon('code')+' Что выведет код?'+icon('arrow')+'</button>'+libraryButton():''}
 ${regionalMode||training?'':`<button class="row" onclick="start(0,'variant')">Вариант из ${count} заданий ${icon('arrow')}</button>`}
 ${subject==='olcode'?olympiadLibrary():subject==='robot'?robotGrid():`<h2>По темам</h2><section class="grid">${cards.map((n,i)=>`<button class="card c${i%6}" onclick="choose(${n})"><span><i>${topicIcon(subject,n)}</i><small>${regionalMode&&regionalTasks[subject][n-1][1]?'РО':regionalMode?'№':training?'№':'ЕГЭ'} ${n===28?'9–12':n}</small></span><b>${titleOf(n)}</b></button>`).join('')}</section>`}
 ${subject==='ru'?`<button class="row" onclick="catalog()">Банк ФИПИ <small>${bank.length}</small> ${icon('arrow')}</button>`:''}
 ${subject==='it'?['coding','excel'].map(k=>`<button class="row" onclick="openModule('${k}')">${subjects[k]} <small>${hasPack(k)?'Открыть':'↓ Скачать'}</small></button>`).join(''):''}`
 scrollTo(0,0)
}
function subjectsMenu(){
 dialog.innerHTML='<div class="between"><h2>Предметы</h2>'+button('Закрыть','dialog.close()')+'</div>'+moduleList(false)
 dialog.showModal()
}
function settings(){
 page('Настройки',Object.entries({theme:['Тема','Авто','Светлая','Тёмная','Мята','Сирень','Песок','Полночь','Контраст'],font:['Шрифт','Системный','Классический','Моно'],size:['Размер',16,18,20,14],lang:['Язык программирования','Python','C++']}).map(([k,[label,...values]])=>`<h2>${label}</h2><div class="wrap">${values.map(v=>`<button aria-pressed="${(ui[k]||values[0])==v}" onclick="ui.${k}='${v}';save();apply();settings()">${v}</button>`).join('')}</div>`).join('')+'<p>Пример текста задания</p>')
}
let filtered,position
function catalog(){
 page('Банк ФИПИ',`<div class="searchDock"><input placeholder="Номер или текст задания" type="search" aria-label="Поиск" oninput="filterBank(this.value)"></div><p id="count"></p><section id="results"></section>`)
 filterBank('')
}
function filterBank(s){
 filtered=indexed.filter(x=>x.search.includes(norm(s)))
 document.querySelector('#count').textContent=filtered.length+' заданий  С ключом '+filtered.filter(x=>keys[x.id]).length
 position=0
 more()
}
function more(){
 const el=document.querySelector('#results')
 if(!position)el.innerHTML=''
 el.querySelector('#more')?.remove()
 for(const q of filtered.slice(position,position+30)){
  const b=document.createElement('button')
  b.className='entry'
  b.textContent=q.id+(keys[q.id]?'  С проверкой':'  Самопроверка')+'\n'+plain(q.text+' '+q.opts.join(' ')).slice(0,145)+'…'
  b.onclick=()=>openBank(q)
  el.append(b)
  position++
 }
 if(position<filtered.length)el.insertAdjacentHTML('beforeend','<button id="more" class="row" onclick="more()">Ещё задания ↓</button>')
}
function openBank(q){
 if(keys[q.id])return start(0,'exam',q)
 const essay=q.text.includes('Напишите сочинение')
 dialog.innerHTML=`<article><button onclick="dialog.close()">Закрыть</button><p>ФИПИ ${q.id}<br>Без ключа</p>${markup(q)}
 <textarea aria-label="Черновик" placeholder="Черновик ответа"></textarea>
 ${essay?'<p>Проверьте позицию автора, два примера из текста с пояснениями и связью между ними, собственное отношение с аргументом, логику и грамотность.</p>':''}
 <small>Без автоматической проверки. Черновик исчезнет при закрытии.</small></article>`
 dialog.showModal();dialog.scrollTop=0
}
let group,mode,current,deck,streak,solved,single,correctCount
const shuffle=a=>{
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function rememberScreen(){
 const nodes=[...main.children], y=scrollY, parent=previousScreen
 previousScreen=()=>{
  main.replaceChildren(...nodes)
  if(statusInfo.ready&&main.querySelector(":scope > .selector"))return home()
  previousScreen=parent
  scrollTo(0,y)
 }
}
function androidBack(){
 stopVoice();if(!dialog.open)stopRace()
 if(dialog.open){
  if(dialog.querySelector('[onclick="redo()"]'))redo()
  else dialog.close()
 }else if(previousScreen){
  previousScreen()
 }else if(main.querySelector('header .icon[aria-label="Закрыть"]'))home()
 else return false
 return true
}
function start(n,m,q){
 stopRace()
 if(!main.querySelector('.exercise')&&!(m==='variant'&&previousScreen))rememberScreen()
 group=n;mode=m;deck=[];single=q;review=[]
 plan=m==='variant'?range(courseSize(subject),1):Array.isArray(q)?q:null
 if(plan)single=null
 skipped=correctCount=streak=solved=0
 next()
}
let skipped=0,missed=false,plan=null,review=[]
function next(){
 dialog.close()
 if(raceExpired())return
 if(race?.kind==='speed'&&solved===race.size){missed=false;return finishRace()}
 if(single&&solved)return previousScreen()
 if(plan&&solved===plan.length){
  return page('Результат',`<h1>${correctCount} из ${solved}</h1><p>С первого раза</p><p>${solved-correctCount-skipped} на повторение</p><p>Пропущено ${skipped}</p><button class="primary" onclick="home()">К темам</button>`)
 }
 missed=false
 let n=plan?plan[solved]:group
 if(race){
  if(!race.list.length)race.list=shuffle(range(race.count,1))
  n=race.list.pop();deck=[]
 }
 if(!race&&!plan&&!group&&!['trace','debug'].includes(mode)&&subject!=='ru'&&Math.random()<0.25){
  const weak=Object.entries(progress().stats).filter(([id,s])=>Number(id)<=courseSize(subject)&&s.right<s.total)
  if(weak.length){n=Number(pick(weak)[0]);deck.push(n)}
 }
 if(plan)deck=[]
 const retry=review.find(x=>x.due<=solved)
 if(retry){
  current={...retry.q,repeated:true,chat:undefined}
  review.splice(review.indexOf(retry),1)
 }else current=newQuestion(n)
 const stat=progress().stats[current.n]??={total:0,right:0}
 stat.opened=(stat.opened||0)+1
 queueStat("opened",current.n)
 save()
 renderExercise()
}
function updateScore(){
 const total=solved-skipped+Number(missed)
 const right=total?Math.round(100*correctCount/total):0
 const wrong=total?100-right:0
 const bar=main.querySelector('.sessionScore')
 bar.innerHTML=`<span>${right}%</span><strong>${icon('tick')}${correctCount}${icon('fire')}${streak}</strong><span>${wrong}%</span>
 <div class="ratio"><i style="width:${right}%"></i><i style="width:${wrong}%"></i></div>`
 bar.setAttribute('aria-label',`Правильно ${correctCount} из ${total}, ${right}%. Неправильно ${wrong}%. Подряд ${streak}.`)
}
function difficultyStars(level){
 if(!level)return ''
 return `<span class="difficulty" aria-label="Сложность ${level} из 3">${range(3).map(i=>`<svg viewBox="0 0 24 24" aria-hidden="true" style="opacity:${i<level?1:.22}"><path d="M12 2l3 6.3 7 1-5 5 .9 7-5.9-3.4L6 21.3l1-7-5-5 7-1Z"/></svg>`).join('')}</span>`
}
function renderExercise(){
 const q=current
 q.chat??={turns:[],draft:''}
 const options=q.choices?q.choices.map(c=>`<button onclick="answer(this.textContent)">${escapeText(c)}</button>`).join(''):''
 const ask=subject==='arduino'?'<button type="button" class="discuss" onclick="rememberScreen();robotLesson(current.n)">Теория</button>':'<button type="button" class="discuss" onclick="chat()">Обсудить решение</button>'
 const form=q.sketch?'<div class="labHost"></div>'+ask:q.extended?`<div class="actions">${ask}<button type="button" class="advance" onclick="advanceAI()">Пропустить</button></div>`:
 mode!=='easy'&&!q.choices?`<form><input required aria-label="Ответ" placeholder="${q.gap?'Фрагмент кода':subject==='math'||subject==='physics'?'Число или дробь':'Ваш ответ'}" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="actions"><button class="primary">Проверить</button>${race?'':ask}</div></form>`:race?'':ask
 page(q.fix?'Найти ошибку':titleOf(q.n),`${plan?`<div class="progress"><progress value="${solved}" max="${plan.length}"></progress><small>${solved+1} из ${plan.length}</small></div>`:''}<section class="exercise ${subject!=='ru'?'practice':q.id||q.n>=13?'exam':''}"><small>${difficultyStars(q.level||(mode==='easy'?1:q.extended?3:q.fix||q.gap?2:0))}${q.hint||'ФИПИ '+q.id}</small><div class="prompt ${subject==='ru'&&!q.id&&q.n!==4&&!q.vowels?'context':''}">${q.p}</div><div class="answers ${q.vowels?'vowels':subject==='ru'&&q.n===8?'grammar':''}">${options}</div>${form}</section><footer class="sessionScore" role="status"></footer>`)
 updateScore()
 if(main.querySelector('form'))main.querySelector('form').onsubmit=e=>{e.preventDefault();answer(e.target.querySelector('input,textarea').value)}
 interact(q)
 if(q.sketch)mountLab(main.querySelector('.labHost'),q)
 if(race)raceBar()
 if(q.repeated)main.querySelector('.exercise small').prepend('Повторение  ')
}
function advanceAI(){
 if(!current.extended)return
 if(current.chat.passed)return recordResult(true)
 if(!missed)skipped++
 solved++
 next()
}
function aiVerdict(q,status){
 if(!q.extended||q!==current||!main.querySelector('.advance')||q.chat.passed)return
 if(status==='correct'){
  q.chat.passed=true
  main.querySelector('.advance').textContent='Продолжить'
 }else if(status==='incorrect'&&!missed)recordResult(false,true)
}
function answer(value){
 if(!norm(value)||dialog.open)return
 const q=current
 const valueKey=s=>{
  if(subject==='ru'&&q.id&&q.n===14)return s.trim().toLowerCase().replaceAll('ё','е').replace(/[\s,]+/g,' ')
  if(subject==='ru')return q.vowels?s:(q.n>=13&&q.n<=14?s.trim().toLowerCase().replace(/\s+/g,' '):q.unordered?[...norm(s)].sort().join(''):norm(s))
  const clean=s.trim().replace(/\s+/g,' ')
  if((subject==='excel'||subject==='it'&&q.n>=40)&&q.a.startsWith('='))return clean.replaceAll(' ','').toUpperCase()
  if(subject==='it'&&[35,39].includes(q.n)||subject==='coding'&&[13,17].includes(q.n))return clean.replace(/ *(%|==|\+=|\*|;) */g,'$1')
  return clean.toLowerCase()
 }
 if(q.fix)return checkFix(q,value)
 if(q.numeric)return recordResult(equalNumber(value,q.a))
 if(q.fragment)return recordResult(q.accept(value))
 const lettersOK=subject!=='ru'||!q.id||q.n<9||q.n>12||checkLetters(q)
 const accepted=q.a.split('|')
 if(subject==='ru'&&q.id&&q.n===14)accepted.push(q.a.replace(' ',''))
 const ok=lettersOK&&accepted.some(a=>valueKey(a)===valueKey(value))
 if(!lettersOK)q.label='Проверьте выделенные пропуски'
 else if(q.id&&q.n>=9&&q.n<=12)delete q.label
 recordResult(q.gap?checkGap(value,q):subject==='math'||subject==='physics'?equalNumber(value,q.a):ok)
}
function recordResult(ok,fromChat=false){
 const q=current
 if(race&&raceExpired())return
 if(!missed){
  const record=progress(),s=record.stats[q.n]??={total:0,right:0}
  s.recent=[...(s.recent||[]),Number(ok)].slice(-5)
  s.total++;s.last=Date.now()
  if(ok){s.right++;correctCount++;streak++;if(streak>(record.best||0)){record.best=streak;queueStat('best',q.n,{value:streak})}}else streak=0
  track(q,ok)
  if(!ok&&!single){
   if(!plan&&!race)review.push({q,due:solved+3})
   if(subject==='ru'&&mode==='easy'&&(q.n===4||q.n>=9)){
    const weak=ui.weak??={}
    weak[q.word]=Math.min(5,(weak[q.word]||0)+2)
   }
  }else if(ok&&q.word&&ui.weak?.[q.word])ui.weak[q.word]--
  save()
 }
 if(ok){const s=progress().stats[q.n];s.finished=(s.finished||0)+1;queueStat('finished',q.n);markSolvedDay();save();solved++;return next()}
 missed=true
 updateScore()
 if(fromChat)return
 const feedback=q.fix?fixFeedback(q):`<h2>${escapeText(q.label||q.a.replaceAll('|',' или '))}</h2>`
 dialog.innerHTML=`${feedback}<p>${escapeText(q.r)+(q.id&&q.n>=7&&q.n<=12?'\n\n'+topics[q.n][2]:'')}</p><button class="primary" onclick="redo()">Попробовать снова</button>`
 dialog.showModal();dialog.scrollTop=0
}
function redo(){
 dialog.close()
 const input=main.querySelector('form input,form textarea')
 if(input)input.select()
}
dialog.oncancel=e=>{if(dialog.querySelector('[onclick="redo()"]')){e.preventDefault();redo()}}
apply();home()
if(session)startSync()
