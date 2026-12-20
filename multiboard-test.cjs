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

 const checkBoard=async count=>{
  await p.locator('.run').click()
  await p.waitForFunction(()=>document.querySelector('output').textContent||document.querySelector('.serial').textContent.match(/error|Ошибка/),null,{timeout:60000})
  assert.equal(await p.locator('.serial').textContent(),'')
  assert.equal(await p.locator('.peripheralSlot').count(),count)
 }
 await p.evaluate(()=>{ui.kitKind='oled';ui.customPins=[2,14];ui.boardDrafts={'kit-oled':customLab().sketch+'\n// saved'};openLab(5)})
 assert.match(await p.locator('textarea').inputValue(),/saved/)
 await p.locator('.editParts').click()
 const add=kind=>p.locator('dialog [data-kind="'+kind+'"]').click()
 for(const type of ['motor','npn','cap','diode'])await add(type)
 assert.equal(await p.locator('.kitBlock').count(),5)
 await add('seven')
 assert.match(await p.locator('.kitPopover').textContent(),/Недостаточно/)
 await p.locator('.kitPopover').click()
 await p.locator('.applyParts').click()
 await p.evaluate(()=>{
  const c=customLab()
  const pins=[...c.pins,...c.blocks.flatMap(b=>b.ports)]
  if(new Set(pins).size!==pins.length)throw Error('Conflict')
  if(!c.blocks.find(b=>b.kind==='npn').ports.every(p=>pinGroups.led.includes(p)))throw Error('PWM')
 })
 await checkBoard(5)
 await p.waitForFunction(()=>document.querySelector('[data-kind=cap] .meter').textContent.includes('В'))
 await p.waitForTimeout(500)
 await p.screenshot({path:'preview/arduino-multiple.png',fullPage:true})
 await p.locator('.run').click()
 await p.locator('.editParts').click()
 for(let i=0;i<4;i++){
  await p.locator('.kitBlock').last().click()
  await p.locator('.removePart').click()
 }
 await p.locator('.applyParts').click()
 assert.match(await p.locator('textarea').inputValue(),/saved/)
 await p.locator('.editParts').click()
 await add('seven')
 await p.locator('.applyParts').click()
 await checkBoard(2)
 assert.equal(await p.locator('.segment[stroke="#ff746d"]').count(),6)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
