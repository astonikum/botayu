const {webkit}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await webkit.launch()
 try{
 const p=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 await require('./module-test.cjs').local(p)
 await p.getByRole('button',{name:'Тренировки',exact:true}).click()
 await p.locator("[onclick=\"changePack('arduino')\"]").click()
 await p.waitForSelector('.grid')
 await p.context().setOffline(true)
 await p.evaluate(()=>{
  for(let n=1;n<=6;n++)for(let level=1;level<=3;level++)for(let i=0;i<30;i++){
   const q=arduinoQuestion(n,'complete',level)
   if(!q.p.includes('___')||!q.accept(q.a)||q.accept('xyz'))throw Error(q.p)
   const wire=arduinoQuestion(n,'wire',level)
   if(!wire.choices.includes(wire.a)||!wire.p.includes('не подключено'))throw Error(wire.p)
   const pred=arduinoQuestion(n,'predict',level)
   if(!pred.a||pred.p.includes('undefined'))throw Error(pred.p)
  }
 })
 await p.getByText('Симулятор Arduino').click()
 const run=p.locator('.run'),log=p.locator('.serial')
 const wait=async()=>{
  await p.waitForFunction(()=>document.querySelector('.labHost output')?.textContent||document.querySelector('.serial')?.textContent.match(/^(?!Компиляция|Проверка).+/))
  assert.ok(await p.locator('output').innerText(),await log.textContent())
 }
 await run.click()
 await wait()
 await p.waitForFunction(()=>document.querySelector('output').textContent.includes('D9 0%'))
 await run.click()
 await p.locator('.preset').click()
 await p.getByText('Автоматика',{exact:true}).click()
 await run.click()
 await wait()
 await p.locator('input[type=range]').fill('1023')
 if(await p.locator('.switch').getAttribute('aria-pressed')==='false')await p.locator('.switch').click()
 await p.waitForFunction(()=>document.querySelector('output').textContent.includes('100%')&&document.querySelector('output').textContent.includes('90°'))
 await p.evaluate(()=>scrollTo(0,0))
 await p.waitForTimeout(300)
 await p.screenshot({path:'preview/arduino-lab.png'})
 await p.evaluate(()=>document.documentElement.dataset.theme='Тёмная')
 await p.waitForTimeout(240)
 await p.screenshot({path:'preview/arduino-dark.png'})
 await p.evaluate(()=>document.documentElement.dataset.theme='Авто')
 await p.evaluate(()=>androidBack())
 for(const width of [320,360,390,430,820,1280]){
  await p.setViewportSize({width,height:820})
  for(const theme of ['Тёмная','Светлая']){
   await p.evaluate(theme=>{
    document.documentElement.dataset.theme=theme
    openLab(4)
    if(document.documentElement.scrollWidth>innerWidth)throw Error('Ширина симулятора')
    androidBack()
    ui.arduinoLevel=3
    for(const mode of ['wire','predict','build','complete']){
     start(6,mode)
     if(document.documentElement.scrollWidth>innerWidth)throw Error(mode+' '+innerWidth)
     home()
    }
   },theme)
  }
 }
 await p.setViewportSize({width:390,height:844})
 await p.evaluate(()=>start(6,'wire'))
 await p.waitForTimeout(230)
 await p.screenshot({path:'preview/arduino-wire.png'})
 await p.evaluate(()=>home())
 await p.locator('.card').first().click()
 await p.getByText('Сложный',{exact:true}).click()
 await p.getByText('Дополнить код',{exact:true}).click()
 await p.locator('.pad textarea').fill(await p.evaluate(()=>current.a))
 await p.getByText('Проверить',{exact:true}).click()
 assert.equal(await p.evaluate(()=>correctCount),1)
 await p.evaluate(()=>home())
 for(const n of [6,5,4,3,2,1]){
  await p.evaluate(n=>start(n,'build'),n)
  await p.locator('.pad textarea').fill(await p.evaluate(()=>current.a))
  await p.locator('.verify').scrollIntoViewIfNeeded()
  await p.locator('.verify').click()
  await p.waitForFunction(()=>solved||dialog.open||(!document.querySelector('.verify').disabled&&document.querySelector('.serial').textContent))
  assert.equal(await p.evaluate(()=>solved),1,await p.evaluate(()=>dialog.open?dialog.innerText:main.querySelector('.serial').textContent))
  console.log('Sketch',n,'ok')
  await p.evaluate(()=>home())
 }
 await p.evaluate(()=>start(3,'build'))
 await p.locator('.pad textarea').fill('void setup(){} void loop(){}')
 await p.locator('.verify').click()
 await p.waitForSelector('dialog[open]')
 assert.match(await p.locator('dialog').innerText(),/ожидалось/)
 await p.evaluate(()=>{redo();home();openLab()})
 await p.locator('.pad textarea').fill('void setup(){} void loop(){wrong();}')
 await run.click()
 await log.filter({hasText:'wrong'}).waitFor()
 await p.locator('.pad textarea').fill('void setup(){} void loop(){while(true){}}')
 await run.click()
 await run.click()
 assert.match(await log.innerText(),/Остановлено/)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
