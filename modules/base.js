const fipi={},courses={},guides={},regionalTasks={}
const subjects=Object.fromEntries(directory.map(d=>[d.id,d.name]))
const groups={}
const regional={}
for(const d of directory){
 ;(groups[d.group]??=[]).push(d.id)
 if(d.regional)regional[d.id]=d.name
}
const range=(n,start=0)=>Array.from({length:n},(_,i)=>i+start)
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const max=xs=>Math.max(...xs)
const min=xs=>Math.min(...xs)
const rnd=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1))
const numbers=(n,lo=1,hi=9)=>range(n).map(()=>rnd(lo,hi))
const pick=xs=>xs[rnd(0,xs.length-1)]
const escapeText=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const codeBlock=s=>'<pre><code>'+escapeText(s)+'</code></pre>'
function drawing(label,body){
 return `<svg class="figure" viewBox="0 0 300 160" role="img" aria-label="${label}">${body}</svg>`
}
function grid(rows,heads=[],sheet=false){
 const cells=(row,tag)=>row.map(c=>'<'+tag+'>'+escapeText(c)+'</'+tag+'>').join('')
 if(sheet){
  heads=['',...'ABCDEFG'.slice(0,rows[0].length)]
  rows=rows.map((row,i)=>[i+1,...row])
 }
 return '<div class="scroll"><table class="data '+(sheet?'sheet':'')+'"><thead><tr>'+cells(heads,'th')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+cells(row,'td')+'</tr>').join('')+'</tbody></table></div>'
}
function task(p,a,r,others){
 return {p,a:String(a),r,others}
}
function pair(p,a,b,r){
 return task(p+' Ответ запишите через пробел.',a+' '+b,r,[a+' '+(b+1),(a+1)+' '+b,(a-1)+' '+(b+2)])
}
function snippet(py,cpp){
 return codeBlock(ui.lang==='C++'?cpp:py)
}
function output(py,cpp,a,r){
 return task('Что выведет этот фрагмент?'+snippet(py,cpp),a,r)
}
function practiceDeck(course,n,variant){
 const ids=n?[n]:range(course.length,1)
 if(!variant)shuffle(ids)
 return ids.reverse()
}
function practiceQuestion(subject,n,mode){
 const [, ,rule,make]=courses[subject][n-1]
 const q=make()
 const hint=subject==='math'?'ЕГЭ № '+n+'  Часть '+(n<=12?1:2):subject==='it'?'ЕГЭ № '+n:subject==='code'?(ui.lang||'Python'):'Excel'
 if(q.full&&mode!=='easy'){
  return {n,hint,p:q.full,a:q.summary,r:q.r,extended:true}
 }
 if(mode==='easy'){
  q.p=q.p.replace(' Ответ запишите через пробел.','')
  const v=Number(q.a)
  const others=q.others||shuffle([-1,1,-2,2,3,4].map(d=>v+d).filter(x=>x>=0))
  q.choices=shuffle([q.a,...shuffle([...new Set(others.map(String))].filter(x=>x!==q.a)).slice(0,3)])
 }
 return {...q,n,hint,r:q.r+'\n\n'+rule}
}
const decimal=x=>String(+x.toFixed(8)).replace('.',',')
// Сравнение без округления, включая обыкновенные дроби и десятичную запятую.
function equalNumber(input,expected){
 function rational(s){
  const value=s.trim().replace('−','-').replace(',','.')
  const fraction=value.match(/^([+-]?\d+)\s*\/\s*(\d+)$/)
  if(fraction)return [BigInt(fraction[1]),BigInt(fraction[2])]
  if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value))return [0n,0n]
  return [BigInt(value.replace('.','')),10n**BigInt(value.split('.')[1]?.length||0)]
 }
 if(input.length>100)return false
 const [a,b]=rational(input),[c,d]=rational(expected)
 return b!==0n&&d!==0n&&a*d===b*c
}
const archive='https://vos.olimpiada.ru/upload/files/Arhive_tasks/2025-26/reg/'
const courseSize=id=>id==='ru'?27:courses[id]?.length||0
const section=id=>Object.keys(groups).find(g=>groups[g].includes(id))
function titleOf(n){
 if(subject==='ru'&&n===28)return 'Все пропуски'
 if(subject==='it'&&n>27)return (n>39?(typeof excel!=='undefined'&&excel[n-40]):(typeof programming!=='undefined'&&programming[n-28]))?.[0]||'Практика '+n
 return subject==='ru'?topics[n]?.[0]||'ЕГЭ '+n:courses[subject][n-1][0]
}
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
const norm=s=>s.trim().toLowerCase().replaceAll('ё','е').replace(/[\s,]/g,'')
function choose(n){
 const title=n?titleOf(n):'Смешанная тренировка'
 const modes=[]
 if(subject==='arduino')return chooseArduino(n)
 if(subject==='coding'){
  modes.push(['exam',n?'Начать':'Все темы'],['debug','Найти ошибку'],['trace','Предсказать вывод'])
  if(n)modes.splice(1)
 }else if(regional[subject]){
  modes.push(['explain','Объяснить решение'])
  if(subject==='olcode')modes.push(['gap','Дополнить код'])
 }else if(subject==='ru'){
  if(n<=12||n===28)modes.push(['easy','Простой режим'])
  modes.push(['exam',n===27?'Написать сочинение':'Формат ЕГЭ'])
  if(n===7)modes.push(['write','Написать форму'])
 }else{
  modes.push(['exam','Решить задачу'])
  if((subject==='it'&&[2,4,9,10].includes(n))||(subject==='math'&&[1,8,11].includes(n)))modes.push(['easy','С выбором ответа'])
 }
 if(modes.length===1)return start(n,modes[0][0])
 dialog.innerHTML='<h2>'+title+'</h2>'+modes.map(([m,name])=>`<button class="row" onclick="start(${n},'${m}')">${name} ${icon('arrow')}</button>`).join('')+'<button class="row" onclick="dialog.close()">Отмена</button>'
 dialog.showModal()
}
function newQuestion(n){
 if(mode==='fipi'){
  const [topic,p,a,r]=fipi[subject][n]
  return {n:topic,p,a,r,numeric:true,hint:'ФИПИ  Демоверсия 2026'}
 }
 if(subject==='ru'){
  if(mode==='easy'||mode==='write'){
   const ids=n===0?range(12,1):n===28?[9,10,11,12]:[n]
   if(!deck.length)deck=easyDeck(ids)
   const entry=deck.pop()
   if(ui.weak&&Math.random()<0.35&&(entry.i===4||entry.i>=9)){
    const words=entry.i===4?stress:spelling[entry.i]
    const weak=words.flatMap(w=>Array(ui.weak[w]||0).fill(w))
    if(weak.length)entry.item=pick(weak)
   }
   return draw(entry)
  }
  if(!deck.length)deck=single?[single]:russianSet(n)
  const q=deck.pop()
  if(q.essay)return {n:27,p:markup(q),a:'Сверьте сочинение с критериями',r:topics[27][2]+' Проверьте логику, орфографию, пунктуацию и речевые повторы.',extended:true,hint:'ЕГЭ № 27'}
  return q.custom||exam(q)
 }
 if(subject==='coding'){
  if(!deck.length)deck=n?[n]:mode==='debug'?shuffle([1,2,3,4]):mode==='trace'?shuffle([5,6,7,8,9,10,11,12,15]):practiceDeck(courses.coding,0,false)
  const i=deck.pop()
  const q=courses.coding[i-1][3]()
  return {...q,n:i,hint:ui.lang}
 }
 if(n>27&&subject==='it')return extraQuestion(n)
 if(!deck.length)deck=practiceDeck(courses[subject],n,false)
 const i=deck.pop()
 if(subject==='arduino')return arduinoQuestion(i,mode)
 if(mode==='gap')return codeGap(i)
 if(regional[subject]||subject==='physics')return {...courses[subject][i-1][3](),n:i}
 return practiceQuestion(subject,i,mode)
}
const illustrations={
 arduino:'bolt check wave clock path network swap lines arrow split bot ruler wave graph target brackets table atom clock swap bolt path network arrow wave table graph bot fraction',
 coding:'fraction brackets lines lens code fraction split path target table lines brackets check ruler network swap bolt',
 ru:'lines lens book accent swap erase brackets check wave path split table erase lines pen network brackets accent split path lens swap book lines pen network pen wave',
 math:'tri arrow cube target network fraction brackets graph ruler clock graph target wave cube fraction money tri split table',
 it:'network table table brackets code tri wave split table lens book path network fraction check split lines bot target target network clock path code brackets lines graph',
 physics:'arrow bolt wave target ruler wave atom graph bolt split bolt path network lens wave atom atom clock ruler lens bolt arrow graph wave bolt tri',
 olmath:'fraction table brackets target fraction tri network clock',olphys:'arrow wave ruler bolt lens atom swap graph',olcode:'code cube brackets lines',robot:'bot lens bolt lines arrow wave'
}
const cardsFor=subject=>subject==='ru'?[4,5,6,7,8,1,2,3,9,10,11,12,28,...range(15,13)]:range(courseSize(subject),1)
function article(n){
 if(subject==='arduino')return robotLesson(n)
 const ru=subject==='ru',regionalTopic=regional[subject],generated=regionalTopic&&!regionalTasks[subject][n-1][1]
 const rule=(ru?topics[n]:courses[subject][n-1])[2]
 let [method,trap,example]=guides[subject]?.[n-1]?.split('|')||[]
 if(subject==='coding'){
  method='Выпишите значения переменных до входа в цикл и после первого шага. Сравните ожидаемый результат с фактическим.'
  trap=n<=4?'Проверьте минимальный размер входа и наибольшие допустимые значения. Используйте разные числа, чтобы заметить подмену переменных.':'Уточните тип результата и границы диапазона. Ссылка может изменять исходное значение.'
 }else if(regionalTopic){
  const [,num,p,hint,r]=regionalTasks[subject][n-1]
  method={olmath:'Сформулируйте промежуточное утверждение. Докажите его для произвольных данных. Если ищете максимум, отдельно предъявите пример и докажите, почему превзойти его нельзя.',olphys:'Нарисуйте систему в двух состояниях. Сначала свяжите перемещения геометрически, затем запишите законы физики. Проверьте согласованность формул при нулевой деформации или в начальный момент.',olcode:'Решите маленький пример вручную. Укажите, какие данные алгоритм хранит после каждого шага и почему следующий переход сохраняет это свойство. Оцените время и память.',robot:'Подпишите оси и единицы измерения. Разделите путь или цикл работы на этапы. Для повторяющихся действий сначала посчитайте один цикл. Округляйте только итог.'}[subject]
  trap='Перед выводом проверьте крайний случай и поясните, почему ваш аргумент охватывает все допустимые входные данные.'
  if(!generated)example=p
 }else if(subject==='excel'){
  method='Проверьте диапазон ячеек и типы значений.';trap='Проверьте границы диапазона и закрепление ссылок.'
 }else if(subject==='physics'){
  method=physicsChecks[n-1]
  trap='Не подставляйте числа до выбора единиц. Проверьте знак результата, размерность и поведение при уменьшении исходной величины.'
 }
 const steps=ru?['Контекст','Правило','Проверка']:generated?['Дано','Метод','Проверка']:regionalTopic?['Условие','Идея','Доказательство']:subject==='physics'?['Дано','Закон','Единицы']:['Данные','Модель','Проверка']
 const selfCheck=generated?[]:regionalTopic?[regionalTasks[subject][n-1].slice(2,5)]:ru&&n>=13&&n<27?extraRussian[n-13].slice(2):[]
 const examples=example?`<p>${escapeText(example)}</p>`:range(2).map((_,i)=>{
  const q=courses[subject][n-1][3]()
  return `<h3>Пример ${i+1}</h3>${q.full||(q.fix?q.p.split('<p>')[0]+q.p.slice(q.p.indexOf('<pre>')):q.p)}<details><summary>Ход решения</summary><p>${escapeText(q.r)}</p><b>${escapeText(q.summary||q.a)}</b></details>`
 }).join('')
 page('Теория',`<article class="lesson"><small>${subjects[subject]}  Тема ${n}</small><h1>${titleOf(n)}</h1><div class="key">${escapeText(rule)}</div>
 <h2>Как рассуждать</h2><div class="steps">${steps.map(x=>'<b>'+x+'</b>').join(icon('arrow'))}</div>
 <p>${escapeText(method||rule)}</p><div class="warn"><b>Где легко ошибиться</b><p>${escapeText(trap)}</p></div>
 <h2>Разбор на примере</h2>${examples}
 ${selfCheck.map(([p,a,r])=>`<details><summary>${regionalTopic?'Показать доказательство':escapeText(p)}</summary><p>${escapeText(r)}</p>${regionalTopic?'':'<b>'+escapeText(a)+'</b>'}</details>`).join('')}
 <button class="primary" onclick="choose(${n})">Закрепить на практике</button></article>`)
}
