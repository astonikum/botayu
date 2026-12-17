const main=document.querySelector('main'), dialog=document.querySelector('dialog')
const paths={
 Настройки:'M4 7h6m4 0h6M4 17h3m4 0h9M14 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 Теория:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 Статистика:'M5 19v-6m7 6V4m7 15V9',
 Закрыть:'M6 6l12 12M6 18 18 6',
 arrow:'M4 12h16m-7-7 7 7-7 7',
 fire:'M12 2c1 6-7 8-7 14a7 7 0 0 0 14 0c0-3-1-6-3-8l-1 4q1-6-3-10Z'
}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const button=(k,action)=>`<button class="icon" aria-label="${k}" onclick="${action}">${icon(k)}</button>`
const ui=JSON.parse(localStorage.getItem('botayu')||'{}')
ui.stats??={}
ui.lang??='Python'
let subject=Object.hasOwn(subjects,ui.subject)?ui.subject:'ru'
function progress(){
 if(subject==='ru')return ui
 return ui[subject]??={stats:{}}
}
function selectSubject(value){
 subject=ui.subject=value
 save()
 home()
}
function titleOf(n){
 return subject==='ru'?topics[n]?.[0]||'ЕГЭ '+n:courses[subject][n-1][0]
}
const save=()=>localStorage.setItem('botayu',JSON.stringify(ui))
function apply(){
 document.documentElement.dataset.theme=ui.theme||'Авто'
 document.documentElement.style.fontFamily=({'Классический':'Georgia,serif','Моно':'monospace'})[ui.font]||'system-ui,sans-serif'
 document.documentElement.style.fontSize=(ui.size||16)+'px'
}
function page(title,body,side=''){
 dialog.close()
 main.innerHTML=`<header>${button('Закрыть','home()')}<strong>${title}</strong><div>${side}</div></header>${body}`
 scrollTo(0,0)
}
const tags=n=>n===0?'1–12':n===13?'9–12':n
let previousScreen
function home(){
 previousScreen=null
 dialog.close()
 const course=courses[subject]
 const hasVariant=subject==='it'||subject==='math'
 const cards=course?range(course.length,1):[4,5,6,7,8,1,2,3,9,10,11,12,13]
 main.innerHTML=`<header><div>${button('Настройки','settings()')}${button('Теория','theory()')}</div><strong>Ботаю</strong>${button('Статистика','stats()')}</header>
 <h1 class="subject ${subject}"><select aria-label="Предмет" onchange="selectSubject(this.value)">${Object.entries(subjects).map(([id,name])=>`<option value="${id}" ${subject===id?'selected':''}>${name}</option>`).join('')}</select>${icon('arrow')}</h1>
 <button class="hero" onclick="choose(0)"><small>${hasVariant?'ЕГЭ · 1–'+course.length:({ru:'ЕГЭ · 1–12',code:ui.lang,excel:'Excel'})[subject]}</small><b>Смешанная<br>тренировка</b><span>Начать ${icon('arrow')}</span><img src="art.svg" alt=""></button>
 ${hasVariant?'<button class="row" onclick="start(0,\'variant\')">Вариант из '+course.length+' заданий '+icon('arrow')+'</button>':''}
 <h2>По темам</h2><section class="grid">${cards.map((n,i)=>`<button class="card c${i%6}" onclick="choose(${n})"><span><i>${course?escapeText(course[n-1][1]):topics[n]?.[1]||'а_о'}</i><small>${course?(hasVariant?'ЕГЭ ':'№ ')+n:'ЕГЭ '+tags(n)}</small></span><b>${course?titleOf(n):topics[n]?.[0]||'Все пропуски'}</b></button>`).join('')}</section>
 ${course?'':`<button class="row" onclick="catalog()">Банк ФИПИ · ${bank.length} ${icon('arrow')}</button>`}`
 scrollTo(0,0)
}
function settings(){
 page('Настройки',Object.entries({theme:['Тема','Авто','Светлая','Тёмная'],font:['Шрифт','Системный','Классический','Моно'],size:['Размер',16,18,20,14],lang:['Язык программирования','Python','C++']}).map(([k,[label,...values]])=>`<h2>${label}</h2><div class="wrap">${values.map(v=>`<button aria-pressed="${(ui[k]||values[0])==v}" onclick="ui.${k}='${v}';save();apply();settings()">${v}</button>`).join('')}</div>`).join('')+'<p>Пример текста задания</p>')
}
function stats(){
 const {stats,best}=progress()
 const all=Object.values(stats), total=all.reduce((a,x)=>a+x.total,0), right=all.reduce((a,x)=>a+x.right,0)
 page('Статистика',`<h2>${subjects[subject]}</h2><h1>${right} из ${total}</h1><p>Верных ответов · ${total?Math.round(right*100/total):0}%</p><p>Лучшая серия · ${best||0}</p>`+Object.entries(stats).map(([n,s])=>`<div class="row">${titleOf(n)}<b>${s.right} / ${s.total}</b></div>`).join(''))
}
function theory(){
 if(subject!=='ru'){
  const about={math:'Авторские тренировки по структуре ЕГЭ 2027 ФИПИ. В № 1–12 проверяется число. В № 13–19 сравните своё решение с разбором и отметьте результат. Режим с выбором ответа тренирует отдельный шаг или итог задачи.',it:'Авторские тренировки по плану ЕГЭ 2027 ФИПИ. Данные для задач с файлами сокращены и приведены в условии.',code:'Фрагменты кода на '+ui.lang+'. Определите вывод или дополните пропуск. Язык меняется в настройках.',excel:'Формулы приведены для русской локали Excel. В заданиях на ввод используйте указанные функции и адреса.'}
  return page('Теория',`<h2>${subjects[subject]}</h2><p>${about[subject]}</p>`+courses[subject].map(([title,,rule],i)=>`<details><summary>${i+1}. ${title}</summary>${rule}<button class="row" onclick="choose(${i+1})">Тренироваться ${icon('arrow')}</button></details>`).join(''))
 }
 page('Теория',`<button class="row" onclick="rememberScreen();catalog()">Банк ФИПИ · ${bank.length} ${icon('arrow')}</button><h2>Словари</h2>
 <details><summary>Ударения</summary>${stress.join(' · ')}</details>
 <details><summary>Паронимы</summary>${drills[5].map(x=>'<p>'+x[3]+'</p>').join('')}</details>
 <details><summary>Словарные слова</summary>Абонемент · академия · апелляция · архитектура · балкон · винегрет · вокзал · горизонт · деликатный · директор · дисциплина · иждивенец · кампания · коллектив · компания · коридор · лаборатория · палисадник · привилегия · режиссёр · симпатия · территория · цитата · эксперимент</details>
 <h2>Правила</h2>`+Object.entries(topics).map(([n,[title,,rule]])=>`<details><summary>${n}. ${title}</summary>${rule}<button class="row" onclick="choose(${n})">Тренироваться ${icon('arrow')}</button></details>`).join(''))
}
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
const norm=s=>s.trim().toLowerCase().replaceAll('ё','е').replace(/[\s,]/g,'')
const indexed=bank.map(([id,text,opts,passage])=>({id,text,opts,passage,search:norm(plain([id,text,...opts,passage].join(' ')))}))
const paronymErrors={
 '76164B':'ПАМЯТНЫМ','125B45':'СЛОВЕСНОМ','DFDB41':'НЕСТЕРПИМЫМ','950247':'ТЕХНИЧНОГО',
 '963449':'КОННЫХ','9F9A43':'ГОДОВАЛЫЙ','EECE4A':'НЕТЕРПИМОЙ','E17E48':'ДВОЙСТВЕННУЮ',
 '64534C':'ИСКУСНОГО','1CAFFA':'ПАМЯТЛИВЫЕ','5BB9F2':'СКРЫТЫЙ','C34AF7':'КАМЕННАЯ','9EBAF2':'ОДЕТЬ'
}
for(const {id,text} of indexed){
 const wrong=paronymErrors[id]
 if(wrong){
  const [,correct,rule]=keys[id]
  const example=plain(text.split('</p>').find(s=>s.includes(wrong)))
  drills[5].push([example,correct,wrong.toLowerCase(),rule])
 }
 if(keys[id]?.[0]!==6)continue
 const [,answer,rule]=keys[id]
 const sentence=plain(text).split('это слово. ')[1]
 if(sentence && sentence.split(' ').length>=14 && !answer.includes('|')){
  drills[6].push([sentence,answer,'',rule])
 }
}
let filtered,position
function catalog(){
 page('Банк ФИПИ',`<h2>Русский язык</h2><input placeholder="Номер или текст задания" type="search" aria-label="Поиск" oninput="filterBank(this.value)"><p id="count"></p><section id="results"></section>`)
 filterBank('')
}
function filterBank(s){
 filtered=indexed.filter(x=>x.search.includes(norm(s)))
 document.querySelector('#count').textContent=filtered.length+' заданий · с ключом '+filtered.filter(x=>keys[x.id]).length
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
  b.textContent=q.id+(keys[q.id]?' · С проверкой':' · Самопроверка')+'\n'+plain(q.text+' '+q.opts.join(' ')).slice(0,145)+'…'
  b.onclick=()=>openBank(q)
  el.append(b)
  position++
 }
 if(position<filtered.length)el.insertAdjacentHTML('beforeend','<button id="more" class="row" onclick="more()">Ещё задания ↓</button>')
}
function markup(q){
 return q.passage+q.text+q.opts.map((s,i)=>`<div class="variant"><b>${i+1})</b><div>${s}</div></div>`).join('')
}
function openBank(q){
 if(keys[q.id])return start(0,'exam',q)
 const essay=q.text.includes('Напишите сочинение')
 dialog.innerHTML=`<article><button onclick="dialog.close()">Закрыть</button><p>ФИПИ · ${q.id} · Без ключа</p>${markup(q)}
 <textarea aria-label="Черновик" placeholder="Черновик ответа"></textarea>
 ${essay?'<p>Проверьте позицию автора, два примера из текста с пояснениями и связью между ними, собственное отношение с аргументом, логику и грамотность.</p>':''}
 <small>Без автоматической проверки. Черновик исчезнет при закрытии.</small></article>`
 dialog.showModal();dialog.scrollTop=0
}
let group,mode,current,deck,streak,solved,single,correctCount
function choose(n){
 const title=subject==='ru'?topics[n]?.[0]||(n?'Все пропуски':'Смешанная тренировка'):n?titleOf(n):'Смешанная тренировка'
 const easy=subject==='ru'?'Простой режим':'С выбором ответа'
 const examLabel=subject==='ru'?'Формат ЕГЭ':subject==='math'&&n>=13?'Развёрнутое решение':subject==='math'&&!n?'Краткие и развёрнутые ответы':'Ввести ответ'
 dialog.innerHTML=`<h2>${title}</h2><button class="row" onclick="start(${n},'easy')">${easy} ${icon('arrow')}</button><button class="row" onclick="start(${n},'exam')">${examLabel} ${icon('arrow')}</button>${subject==='ru'&&n===7?'<button class="row" onclick="start(7,\'write\')">Написать форму</button>':''}<button class="row" onclick="dialog.close()">Отмена</button>`
 dialog.showModal()
}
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
  previousScreen=parent
  scrollTo(0,y)
 }
}
function androidBack(){
 if(dialog.open){
  if(dialog.querySelector('.primary'))next()
  else dialog.close()
 }else if(previousScreen){
  previousScreen()
 }else if(main.querySelector('header .icon[aria-label="Закрыть"]'))home()
 else return false
 return true
}
function start(n,m,q){
 if(!main.querySelector('.exercise')&&!(m==='variant'&&previousScreen))rememberScreen()
 group=n;mode=m;deck=[];single=q;correctCount=streak=solved=0;next()
}
function exam(q){
 const [n,a,r]=keys[q.id]
 return {n,a,r,p:markup(q),id:q.id,unordered:!!q.opts.length||n===18}
}
function findMistake(n,item,correct){
 const others=shuffle(drills[n].filter(row=>row!==item && row[1]!==item[1] && row[2]!==item[2]))
 const rows=shuffle([item,...others.slice(0,2)])
 const sentences=rows.map((row,i)=>{
  const word=(!correct&&row===item?row[2]:row[1])
  const text=row[0].replace(n===5?/[А-ЯЁ]{3,}/:'…','<b>'+word+'</b>').replace(/^<b>(.)/,(_,c)=>'<b>'+c.toUpperCase())
  return '<button onclick="answer(this.value)" value="'+(i+1)+'">'+text+'</button>'
 })
 const a=correct?noError:String(rows.indexOf(item)+1)
 const r=correct?rows.map(row=>row[1]+' — '+row[3]).join('\n'):'Правильно — «'+item[1]+'». '+item[3]
 return {n,a,r,label:correct?noError:item[2]+' → '+item[1],p:'<div class="examples">'+sentences.join('')+'</div>',choices:[noError],hint:n===5?'Где неверно выбран пароним?':'Где неверно образована форма слова?'}
}
function draw({i:n,item,correct=false}){
 if(n===4){
  const w=item.toLowerCase(),a=item.search(/[АЕЁИОУЫЭЮЯ]/)
  const p=[...w].map((c,i)=>/[аеёиоуыэюя]/.test(c)?`<button onclick="answer('${i}')">${c}</button>`:c).join('')
  return {n,a:String(a),label:item,p:'<div class="word">'+p+'</div>',r:'В слове «'+w+'» ударение падает на '+((w.slice(0,a).match(/[аеёиоуыэюя]/g)||[]).length+1)+'-ю гласную.',hint:'Нажмите на ударную гласную'}
 }
 if(n>=9){
  const a=item.match(/[АЕЁИОУЫЭЮЯ]/)[0].toLowerCase()
  const p=(item==='клеЯт'?'они ':'')+item.replace(/[АЕЁИОУЫЭЮЯ]/,'…')
  return {n,a,p,vowels:true,choices:[...'аеёиоуыэюя'],r:'Правильное написание — '+item+'. '+(glue[item]||topics[n][2]),hint:'Вставьте пропущенную букву'}
 }
 if(n===5 || (n===7&&mode==='easy'))return findMistake(n,item,correct)
 let [p,a,b,r]=item
 if(n===6&&!b){
  const words=p.split(' ').map(w=>`<button onclick="answer(this.textContent.replace(/[^а-яё-]/gi,''))">${w}</button>`)
  return {n,p:'<div class="sentence">'+words.join(' ')+'</div>',a,r,choices:[noError],hint:'Нажмите на лишнее слово, если оно есть'}
 }
 if(mode==='write'){
  p=p.replace('…','<b>'+(correct?a:b)+'</b>')
  return {n,p,a:correct?noError:a,r,hint:'Исправьте форму или напишите «нет ошибки»'}
 }
 const choices=b.includes(a)?[...b]:[a,...b]
 return {n,p,a,r,choices:shuffle(choices),hint:n===6?'Замените глагол, если нужно':n===8?'Определите тип ошибки':n===3?'Определите стиль текста':'Выберите верный ответ'}
}
function easyDeck(ids){
 const pools=ids.map(i=>{
  const items=i===4?stress:spelling[i]||drills[i]
  if(i!==5&&i!==7)return shuffle(items.map(item=>({i,item})))
  return shuffle(shuffle([...items]).map((item,j)=>({i,item,correct:j%3===0})))
 })
 const count=Math.min(...pools.map(pool=>pool.length))
 return Array.from({length:count},(_,j)=>shuffle(pools.map(pool=>pool[j]))).flat()
}
function next(){
 if(single&&solved){dialog.close();return previousScreen()}
 const n=group
 if(subject!=='ru'){
  const course=courses[subject]
  if(mode==='variant'&&solved===course.length){
   return page('Результат',`<h1>${correctCount} из ${solved}</h1><p>Верных ответов в тренировочном варианте${subject==='math'?'. Задания 13–19 учтены по самооценке. Это не баллы ЕГЭ.':''}</p><button class="primary" onclick="start(0,'variant')">Новый вариант</button>`)
  }
  if(!deck.length)deck=practiceDeck(course,n,mode==='variant')
  current=practiceQuestion(subject,deck.pop(),mode)
 }else{
  if(!deck.length){
   const ids=n===0?Object.keys(topics).map(Number):n===13?[9,10,11,12]:[n]
   if(mode==='exam')deck=single?[single]:shuffle(indexed.filter(q=>ids.includes(keys[q.id]?.[0])))
   else deck=easyDeck(ids)
  }
  current=mode==='exam'?exam(deck.pop()):draw(deck.pop())
 }
 const q=current
 const options=q.choices?q.choices.map(c=>`<button onclick="answer(this.textContent)">${escapeText(c)}</button>`).join(''):''
 const form=q.extended?`<section class="proof"><textarea aria-label="Ваше решение" placeholder="Напишите решение здесь или решите на бумаге" rows="5"></textarea><button class="primary" onclick="showSolution(this)">Сверить решение</button></section>`:mode!=='easy'?`<form><input required aria-label="Ответ" placeholder="${subject==='math'?'Число или дробь':'Ваш ответ'}" autocomplete="off" autocapitalize="off" spellcheck="false" ${subject!=='math'&&/^\d+$/.test(q.a)?'inputmode="numeric"':''}><button class="primary">Проверить</button></form>`:''
 page(titleOf(q.n),`<section class="exercise ${subject!=='ru'?'practice':q.id?'exam':''}"><small>${q.hint||'ФИПИ · '+q.id}</small><div class="prompt ${subject==='ru'&&!q.id&&q.n!==4&&!q.vowels?'context':''}">${q.p}</div><div class="answers ${q.vowels?'vowels':subject==='ru'&&q.n===8?'grammar':''}">${options}</div>${form}</section>`,`<span class="score">✓ ${solved} ${icon('fire')}${streak}</span>`)
 if(form&&!q.extended)document.querySelector('form').onsubmit=e=>{e.preventDefault();answer(e.target.querySelector('input').value)}
}
function showSolution(button){
 button.outerHTML=`<article class="solution"><h2>Разбор</h2><p>${escapeText(current.r)}</p><b>${escapeText(current.a)}</b>
 <p>Проверьте все пункты и обоснования. Как вы справились?</p>
 <div class="answers"><button onclick="recordResult(false)">Есть ошибки</button><button class="primary" onclick="recordResult(true)">Всё верно</button></div></article>`
 document.querySelector('.solution').scrollIntoView({block:'start'})
}
function answer(value){
 if(!norm(value)||dialog.open)return
 const q=current
 const valueKey=s=>{
  if(subject==='ru')return q.vowels?s:q.unordered?[...norm(s)].sort().join(''):norm(s)
  const clean=s.trim().replace(/\s+/g,' ')
  if(subject==='excel'&&q.a.startsWith('='))return clean.replaceAll(' ','').toUpperCase()
  if(subject==='code'&&[8,12].includes(q.n))return clean.replace(/ *(%|==|\+=|\*|;) */g,'$1')
  return clean.toLowerCase()
 }
 const ok=q.a.split('|').some(a=>valueKey(a)===valueKey(value))
 recordResult(subject==='math'?equalNumber(value,q.a):ok)
}
function recordResult(ok){
 const q=current
 const record=progress()
 const s=record.stats[q.n]??={total:0,right:0}
 s.total++;solved++
 if(ok){s.right++;correctCount++;streak++;record.best=Math.max(record.best||0,streak)}else streak=0
 save()
 if(ok||q.extended)return next()
 document.querySelector('.score').innerHTML='✓ '+solved+' '+icon('fire')+'0'
 dialog.innerHTML=`<small>Правильный ответ</small><h2>${escapeText(q.label||q.a.replaceAll('|',' или '))}</h2><p>${escapeText(q.r)+(q.id&&q.n>=7&&q.n<=12?'\n\n'+topics[q.n][2]:'')}</p><button class="primary" onclick="next()">Продолжить</button>`
 dialog.showModal();dialog.scrollTop=0
}
dialog.oncancel=e=>{if(dialog.querySelector('.primary')){e.preventDefault();next()}}
apply();home()
