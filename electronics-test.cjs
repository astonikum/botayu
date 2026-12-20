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

 assert.equal(await p.evaluate(()=>projectRows.flat().length),100)
 await p.getByText('Практикум',{exact:false}).first().click()
 assert.equal(await p.locator('main .row').count(),100)
 await p.locator('main .row').first().click()
 await p.locator('.pad textarea').fill(await p.evaluate(()=>current.a))
 await p.locator('.run').click()
 const runUntil=async text=>{
  const result=await p.waitForFunction(text=>{
   const value=document.querySelector('output').textContent
   const message=document.querySelector('.serial').textContent
   return value===text?value:/error|Ошибка|ответ|данных/.test(message)?message:false
  },text,{timeout:30000})
  assert.equal(await result.jsonValue(),text)
 }
 await runUntil('0')
 await runUntil('9')
 await runUntil('4')
 await p.locator('.switch').scrollIntoViewIfNeeded()
 const box=await p.locator('.switch').boundingBox()
 await p.mouse.move(box.x+24,box.y+24)
 await p.mouse.down()
 await runUntil('5')
 await runUntil('6')
 await p.mouse.up()
 await p.evaluate(()=>scrollTo(0,0))
 await p.screenshot({path:'preview/arduino-counter.png'})
 await p.locator('.run').click()
 await p.locator('.verify').click()
 await p.waitForFunction(()=>solved||dialog.open||!document.querySelector('.verify')?.disabled,null,{timeout:60000})
 assert.equal(await p.evaluate(()=>solved),1,await p.locator('main').innerText())
 console.log('Counter OK')
 for(const index of [19,20,21,22,23]){
  await p.evaluate(index=>{home();openLab(index)},index)
  await p.locator('.run').click()
  await p.waitForFunction(()=>!document.querySelector('.serial').textContent.includes('Компиляция'))
  assert.equal(await p.locator('.serial').textContent(),'')
  if(index===23)assert.ok(await p.evaluate(()=>main.querySelector('canvas').getContext('2d').getImageData(0,0,128,64).data.some(x=>x)))
  await p.screenshot({path:'preview/arduino-model'+index+'.png'})
  console.log('Model',index,'ok')
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
