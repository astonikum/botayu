const assert=require('node:assert/strict')
const {webkit}=require('playwright')
;(async()=>{
 const browser=await webkit.launch()
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:"block",hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await require('./module-test.cjs').local(page)
 await page.evaluate(async()=>{
  const ids=directory.map(d=>d.id),data={}
  for(const name of required(pack,ids)){
   const hash=pack.files[name].hash
   data[hash]=await verifiedFile(await (await fetch(packURL+(pack.files[name].path||name)+'.js')).arrayBuffer(),hash)
  }
  await packStore({ids,manifest:pack.manifest,data})
 })
 await page.reload()
 await page.waitForSelector('.card')
 assert.equal(await page.locator('.card').count(),28,errors.join())
 console.log(await page.evaluate(()=>[bank.length,Object.keys(keys).length,stress.length,Object.values(spelling).flat().length]))
 await page.screenshot({path:'/tmp/botphone.png'})
 assert.ok(await page.evaluate(()=>{
  scrollTo(0,200)
  const bar=document.querySelector('header')
  return scrollY>0 && bar.getBoundingClientRect().top===0 && bar.contains(document.elementFromPoint(195,40))
 }))
 await page.evaluate(()=>scrollTo(0,0))
 await page.evaluate(()=>{
  for(const m of ['easy','exam','write']){
   choose(7)
   start(7,m)
   androidBack()
   if(dialog.open || !main.querySelector('.grid') || androidBack())throw Error('Назад из '+m)
  }
  theory()
  main.querySelector('.row').click()
  filterBank('4D1A4B')
  openBank(filtered[0])
  androidBack()
  if(!main.querySelector('.entry')?.textContent.includes('4D1A4B'))throw Error('Поиск')
  androidBack()
  if(main.querySelector('header strong').textContent!=='Теория')throw Error('Теория')
  androidBack()
 })
 await page.locator('main').getByText('Ударения',{exact:true}).click()
 await page.getByText('Простой режим').click()
 await page.evaluate(()=>answer(current.a))
 assert.equal(await page.evaluate(()=>streak),1)
 await page.evaluate(()=>answer('wrong'))
 const prompt=await page.locator('.prompt').innerText()
 await page.getByText('Попробовать снова').click()
 assert.equal(await page.locator('.prompt').innerText(),prompt)
 await page.evaluate(()=>answer(current.a))
 await page.reload()
 await page.waitForSelector(".card")
 assert.deepEqual(await page.evaluate(()=>({total:ui.stats[4].total,right:ui.stats[4].right})),{total:2,right:1})
 await page.evaluate(()=>{
 if(new Set(bank.map(x=>x[0])).size!==2140)throw Error('bank')
 if(drills[6].length<30)throw Error('Слишком мало предложений')
 for(const item of drills[6]){
  if(item[0].split(' ').length<14)throw Error(item[0])
  if(item[2])continue
  start(6,'easy')
  deck=[{i:6,item}]
  next()
  const target=item[1]===noError?document.querySelector('.answers button'):[...document.querySelectorAll('.sentence button')].find(b=>b.textContent.toLowerCase().replace(/[^а-яё-]/gi,'')===item[1])
  target.click()
  if(streak!==1)throw Error(item[0])
 }
 for(const i of [5,7]){
  const pool=easyDeck([i])
  if(!pool.some(x=>x.correct)||!pool.some(x=>!x.correct))throw Error('Нет контраста')
  for(const entry of pool){
   start(i,'easy')
   deck=[entry]
   next()
   const options=[...document.querySelectorAll('.examples button')]
   if(options.length!==3||options.some(b=>!b.querySelector('b')))throw Error(current.p)
   const target=entry.correct?document.querySelector('.answers button'):options[Number(current.a)-1]
   if(!entry.correct && target.querySelector('b').textContent.toLowerCase()!==entry.item[2].toLowerCase())throw Error(current.p)
   target.click()
   if(streak!==1)throw Error('Неверный ключ')
  }
 }
 start(11,'easy')
 deck=[{i:11,item:'клеИть'},{i:11,item:'тушЁнка'}]
 next()
 if(current.choices.join('')!=='аеёиоуыэюя')throw Error('Гласные')
 answer('е')
 if(!dialog.open)throw Error('е и ё')
 ui.weak={}
 next()
 answer('я')
 if(!dialog.open||!dialog.textContent.includes('клеить'))throw Error('Клеить')
 dialog.close()
 for(const n of [0,28,...range(12,1)]){
 for(const m of ['easy','exam']){
 start(n,m)
 if(!current.a||!current.r)throw Error(n)
 answer(current.a.split('|')[0])
 if(!streak)throw Error(n)
 }}
 for(const [id,[n,a,r]] of Object.entries(keys)){
 if(!indexed.some(q=>q.id===id)||!a||!r)throw Error(id)
 }
 home()
 })
 await page.setViewportSize({width:820,height:1100})
 await page.screenshot({path:'/tmp/bottab.png'})
 await page.getByLabel('Теория').click()
 await page.getByText('Банк ФИПИ').click()
 await page.getByLabel('Поиск').fill('4D1A4B')
 await page.locator('.entry').first().click()
 await page.getByLabel('Ответ').fill('1234')
 await page.getByText('Проверить').click()
 await page.evaluate(()=>home())
 await page.getByLabel('Предмет').click()
 await page.getByRole('button',{name:'Информатика',exact:true}).click()
 assert.equal(await page.locator('.card').count(),27)
 await page.getByText('Вариант из 27 заданий').click()
 const oldStats=await page.evaluate(()=>JSON.stringify(ui.stats))
 await page.evaluate(()=>{
  for(let n=1;n<=27;n++){
   if(current.n!==n)throw Error('Нарушена последовательность '+n)
   answer(current.a)
  }
  if(!main.textContent.includes('27 из 27'))throw Error('Нет результата')
  home()
 })
 await page.evaluate(()=>selectSubject('math'))
 assert.equal(await page.locator('.card').count(),19)
 await page.getByText('Вариант из 19 заданий').click()
 await page.evaluate(()=>{
  for(const [text,expected] of [['1/4','0,25'],['−0.5','-0,50'],['2 / 4','0.5'],['.5','0,5']]){
   if(!equalNumber(text,expected))throw Error(text)
  }
  for(const bad of ['1/0','0/0','1,2,3','3abc','1 2','0.50001']){
   if(equalNumber(bad,'0,5'))throw Error(bad)
  }
  for(let n=1;n<=12;n++){
   if(current.n!==n||current.extended)throw Error('Краткий ответ '+n)
   answer(current.a.replace(',','.'))
  }
  for(let n=13;n<=19;n++){
   if(current.n!==n||!current.extended)throw Error('Развёрнутый ответ '+n)
   if(main.querySelector('textarea,.solution,form'))throw Error('Лишнее поле')
   main.querySelector('.discuss').click()
   const input=dialog.querySelector('textarea')
   if(input.value)throw Error('Чужая переписка')
   input.value='x < 0';input.dispatchEvent(new Event('input'))
   dialog.close();chat(true)
   if(dialog.querySelector('textarea').value!=='x < 0')throw Error('Черновик')
   if(n===14)aiVerdict(current,'incorrect')
   aiVerdict(current,'continue')
   if(current.chat.passed)throw Error('Неполное решение')
   aiVerdict(current,'correct')
   dialog.close()
   main.querySelector('.advance').click()
  }
  if(!main.textContent.includes('18 из 19')||ui.math.stats[14].right!==0)throw Error('Проверка решения')
  home()
 })
 await page.evaluate(()=>selectSubject('it'))
 await page.getByLabel('Настройки').click()
 await page.getByText('C++',{exact:true}).click()
 await page.reload()
 await page.waitForSelector('.card')
 await page.evaluate(()=>start(28,'exam'))
 assert.match(await page.locator('pre').textContent(),/cout/)
 await page.evaluate(()=>{
  for(const [id,course] of Object.entries({it,math:mathTopics})){
   selectSubject(id)
   for(const lang of ['Python','C++']){
    ui.lang=lang
    for(let n=1;n<=course.length;n++){
     for(let j=0;j<20;j++){
      const q=practiceQuestion(id,n,'easy')
      if(new Set(q.choices).size!==4||!q.choices.includes(q.a)||q.choices.includes('NaN')||!q.r||!q.p)throw Error(id+n)
     }
     start(n,'easy')
     const target=[...document.querySelectorAll('.answers button')].find(x=>x.textContent===current.a)
     target.click()
     if(streak!==1)throw Error('Ошибка выбора '+id+n)
     home()
    }
   }
  }
  selectSubject('it');start(40,'exam')
  const checkScore=(right,wrong,count,run)=>{
   const bar=main.querySelector('.sessionScore')
   if(main.querySelector('header .score')||bar.querySelector('strong').textContent!==count+''+run||
     [...bar.querySelectorAll('span')].map(el=>el.textContent).join()!==right+'%,'+wrong+'%'||
     [...bar.querySelectorAll('i')].map(el=>el.style.width).join()!==right+'%,'+wrong+'%')throw Error(bar.outerHTML)
  }
  checkScore(0,0,0,0)
  answer('неверно')
  checkScore(0,100,0,0)
  if(!dialog.open||!dialog.textContent.includes('Сдвиг'))throw Error('Нет разбора')
  redo()
  answer(current.a.toLowerCase())
  if(!missed&&solved!==1)throw Error('Повтор')
  if(streak!==0)throw Error('Проверка формулы')
  checkScore(0,100,0,0)
  answer(current.a)
  checkScore(50,50,1,1)
  answer(current.a)
  checkScore(67,33,2,2)
  selectSubject('ru')
 })
 assert.equal(await page.evaluate(()=>JSON.stringify(ui.stats)),oldStats)
 await page.evaluate(async()=>{
  for(const id of Object.keys(subjects)){
   selectSubject(id)
   for(let i=1;i<=courseSize(id);i++){
    article(i)
    if(main.innerText.includes('undefined'))throw Error(id+i)
    home()
    start(i,regional[id]?'explain':'exam')
    if(!current.a||current.n!==i||!current.r)throw Error(id+i)
    if(current.numeric&&['olmath','olphys'].includes(id)){
     const control=main.querySelector('.sketch,td')
     control.click()
     if(!main.querySelector('.drawing,td.marked'))throw Error('Интерактив '+id+i)
     answer(current.a)
     if(solved!==1)throw Error('Числовой ответ '+id+i)
    }
    if(id==='ru'&&i===22){
     for(const b of main.querySelectorAll('.prompt + .answers button'))b.click()
     if(main.querySelector('form input').value!=='12')throw Error('Порядок ответов')
    }
    if(id==='ru'&&i===9){
     const slot=document.querySelector('.slot')
     slot.click();dialog.querySelector('button').click()
     if(slot.textContent!=='а')throw Error('Пропуски')
     slot.textContent='ь'
     if(checkLetters(current))throw Error('Ошибочная буква')
     slot.textContent='…'
     if(!checkLetters(current))throw Error('Пустой черновик')
    }
    home()
   }
  }
  for(const n of range(4,1)){
   const q=codeGap(n)
   if(!checkGap(q.a,q)||checkGap('alert(0)',q))throw Error('Код')
  }
  selectSubject('ru')
  for(const m of ['easy','exam']){
   start(6,m)
   const types=new Set()
   for(let j=0;j<8;j++){
    types.add(m==='easy'?!!current.choices?.includes('Нет ошибки')&&current.choices.length>1:!!current.id)
    answer(current.a.split('|')[0])
   }
   if(types.size!==2)throw Error('Нет чередования в № 6')
   home()
  }
  selectSubject('coding')
  for(const lang of ['Python','C++']){
   ui.lang=lang
   for(let i=1;i<=4;i++){
    start(i,'exam')
    await answer(current.a)
    if(solved||missed)throw Error('Нет выбранной строки')
    main.querySelectorAll('.line')[current.line].click()
    if(i===3&&lang==='Python'){
     const first=current.tests[0][1]
     await answer('index = '+(first-1)+' if a[0]==1 else 0')
     if(!missed||!dialog.innerText.includes('Эталонное решение')||!dialog.innerText.includes(current.tests[1][0]))throw Error('Второй тест')
     redo()
     main.querySelectorAll('.line')[current.line+1].click()
     await answer('print(a[pos-1])')
     if(correctCount)throw Error('Повторная попытка')
    }else await answer(i===3?'auto index = pos + ~0;':current.a)
    if(solved!==1)throw Error('Исправление '+i)
    home()
   }
  }
  selectSubject('physics')
  beginRace('speed')
  for(let i=0;i<10;i++)answer(current.a)
  if(race||!progress().speed||!main.innerText.includes('10 из 10'))throw Error('Спидран')
  home()
  beginRace('blitz')
  answer(current.a)
  race.start-=61000
  answer(current.a)
  if(race||progress().blitz!==1)throw Error('Блиц')
  home()
  start(21,'exam');chat()
  if(!dialog.innerText.includes('VibeCode'))throw Error('Выбор модели')
  for(const b of dialog.querySelectorAll('button')){
   if(getComputedStyle(b).backgroundColor!=='rgba(0, 0, 0, 0)')throw Error('Фон кнопок')
  }
  const mic=dialog.querySelector('#mic'),draft=dialog.querySelector('#message')
  const commands=[]
  window.BotayuMic={postMessage:msg=>commands.push(msg)}
  const pressMic=()=>{
   mic.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))
   const [command,id]=commands.at(-1).split(':')
   if(command!=='start')throw Error('Запуск микрофона')
   return (type,value)=>BotayuMic.onmessage({data:JSON.stringify({id,type,value})})
  }
  const permission=pressMic()
  permission('permission')
  permission('granted')
  if(voice||draft.hidden)throw Error('Запись после запроса разрешения')
  const cancelled=pressMic()
  cancelled('ready')
  stopVoice()
  const recognition=pressMic()
  cancelled('result','Отменено')
  recognition('ready')
  recognition('level',6)
  recognition('result','Проверка')
  if(draft.value)throw Error('Преждевременная отправка')
  mic.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter'}))
  if(voice||draft.hidden||draft.value!=='Проверка')throw Error('Результат диктовки')
  delete window.BotayuMic
  selectSubject('coding')
  if(main.querySelector('.coach')||!main.querySelector('.arcade').textContent.includes('Для меня'))throw Error('План')
  if(!priorities().some(t=>t.reason.includes('Не завершено'))) {
   start(3,'exam');home()
   if(!priorities().some(t=>t.reason.includes('Не завершено')))throw Error('Прерванное задание')
  }
  problemBank()
  const check=main.querySelector('#samplesOnly')
  check.click()
  if(!main.querySelector('#count').textContent.endsWith(String(localProblems.filter(hasSamples).length)))throw Error('Условия')
  const row=problemIndex.find(r=>r[1]==='abc086/abc086_a')
  openProblem(row)
  if(main.querySelectorAll('.abstract h3').length<3||!main.querySelector('.sample'))throw Error('Разделы задачи')
  const language=lang=>[...main.querySelectorAll('.languages button')].find(b=>b.textContent===lang).click()
  language('C++')
  const cpp=main.querySelector('.pad textarea')
  if(!cpp.value.startsWith('#include <bits/stdc++.h>\nusing namespace std;')||!cpp.value.includes('int main()')||!cpp.value.includes('return 0;'))throw Error('Шаблон C++')
  const template=cpp.value
  cpp.value='int main(){}'
  cpp.oninput()
  const reset=main.querySelector('[aria-label="Сбросить код C++"]')
  reset.click()
  androidBack()
  if(cpp.value!=='int main(){}')throw Error('Отмена сброса')
  reset.click()
  dialog.querySelector('button:last-child').click()
  language('Python')
  language('C++')
  if(main.querySelector('.pad textarea').value!==template)throw Error('Сброс C++')
  language('Python')
  let field=main.querySelector('.pad textarea')
  field.value='if w > 2:\n    print("YES")'
  field.oninput()
  if(!main.querySelector('.tok-kw')||!main.querySelector('.tok-str'))throw Error('Подсветка')
  androidBack()
  openProblem(row)
  if(main.querySelector('.pad textarea').value!==field.value)throw Error('Черновик кода')
  if(problemIndex.length<11143||problemIndex.some(r=>!['ACMP','AtCoder'].includes(r[0]))||problemIndex.some(r=>r[2].includes('·')))throw Error('Архив')
 })
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
