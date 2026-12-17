const assert=require('node:assert/strict')
const {webkit}=require('playwright')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await webkit.launch()
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},offline:true,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(process.cwd()+'/www/index.html').href)
 assert.equal(await page.locator('.card').count(),13,errors.join())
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
 await page.getByText('Продолжить').click()
 await page.reload()
 assert.deepEqual(await page.evaluate(()=>ui.stats[4]),{total:2,right:1})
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
 next()
 answer('я')
 if(!dialog.open||!dialog.textContent.includes('клеить'))throw Error('Клеить')
 dialog.close()
 for(const n of [0,13,...Object.keys(topics).map(Number)]){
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
 await page.getByLabel('Предмет').selectOption('it')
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
 await page.getByLabel('Предмет').selectOption('math')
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
   document.querySelector('.proof textarea').value='x < 0'
   document.querySelector('.proof button').click()
   if(!document.querySelector('.solution').textContent.includes(current.a)||document.querySelector('textarea').value!=='x < 0')throw Error('Разбор '+n)
   document.querySelectorAll('.solution button')[n===14?0:1].click()
  }
  if(!main.textContent.includes('18 из 19')||ui.math.stats[14].right!==0)throw Error('Самооценка')
  home()
 })
 await page.getByLabel('Предмет').selectOption('code')
 await page.getByLabel('Настройки').click()
 await page.getByText('C++',{exact:true}).click()
 await page.reload()
 assert.equal(await page.getByLabel('Предмет').inputValue(),'code')
 await page.locator('.card').first().click()
 await page.getByText('С выбором ответа').click()
 assert.match(await page.locator('pre').textContent(),/cout/)
 await page.evaluate(()=>{
  for(const [id,course] of Object.entries(courses)){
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
  start(1,'exam')
  answer('неверно')
  if(!dialog.open||!dialog.textContent.includes('Сдвиг'))throw Error('Нет разбора')
  next()
  answer(current.a.toLowerCase())
  if(streak!==1)throw Error('Проверка формулы')
  selectSubject('ru')
 })
 assert.equal(await page.evaluate(()=>JSON.stringify(ui.stats)),oldStats)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
