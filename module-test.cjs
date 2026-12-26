const assert=require('node:assert/strict')
const {webkit}=require('playwright')
const fs=require('node:fs')
const origin='https://31.76.27.247/'
async function local(page){
 const requests=[]
 await page.route('https://**/*',route=>{
  const path=new URL(route.request().url()).pathname.slice(1).replace('modules/v4/','modules/')||'index.html'
  requests.push(path)
  const file=path.startsWith('modules/')?path:'www/'+path
  return fs.existsSync(file)?route.fulfill({path:file}):route.abort()
 })
 await page.goto(origin)
 await page.waitForSelector('.moduleRow',{timeout:5000})
 return requests
}
module.exports={local}
if(require.main===module)(async()=>{
 const config=require('./src-tauri/tauri.conf.json')
 const dist='src-tauri/'+config.build.frontendDist
 assert.deepEqual(fs.readdirSync(dist).filter(f=>!f.startsWith('.')).sort(),['art.svg','icon.png','index.html','loader.js','style.css','sw.js','version.json'])
 const kernel=['loader.js','index.html','style.css'].map(f=>fs.readFileSync(dist+'/'+f,'utf8')).join('\n')
 for(const d of require('./modules/catalog.json')){
  assert(!kernel.includes(d.name)&&!kernel.includes(d.group),d.id)
  assert(d.glyph&&Number.isInteger(d.color))
 }
 const b=await webkit.launch()
 try{
 for(const {id,files,group} of require('./modules/catalog.json')){
  const p=await b.newPage({serviceWorkers:'block'})
  p.setDefaultTimeout(id==='olcode'?60000:12000)
  p.on('pageerror',e=>console.log(id,e.message))
  const req=await local(p)
  assert.equal(await p.evaluate(async()=>await packStore()),undefined)
  assert(!req.some(x=>x.startsWith('modules/')&&x.endsWith('.js')))
  await p.getByRole('button',{name:group,exact:true}).click()
  await p.locator(`[onclick="changePack('${id}')"]`).click()
  await p.waitForSelector('.grid')
  assert.deepEqual(req.filter(x=>x.startsWith('modules/')&&x.endsWith('.js')).map(x=>x.slice(8,-3).replace(/^ui\//,"")).sort(),['base',...files,'registry','studio','profile','app'].sort())
  await p.evaluate(id=>{
   for(let i=1;i<=courseSize(id);i++){
    article(i);home();start(i,'exam')
    if(!current.a)throw Error(id+i)
    home()
   }
  },id)
  if(id==='ru'){
   await p.evaluate(()=>{
    for(const n of [5,...range(8,13)]){
     const rows=russianSet(n)
     if(rows.length<50||rows.some(q=>!q.id||!exam(q).r))throw Error('ФИПИ '+n)
     start(n,'exam')
     if(n===16){
      for(const digit of current.a)main.querySelectorAll('.variant button')[digit-1].click()
      if(main.querySelector('input').value!==current.a)throw Error('Выбор предложений')
     }else if(n===14){
      answer(current.a.replace(' ',''))
      answer(current.a)
      if(correctCount!==2)throw Error('Два слова')
     }else if(n>14){
      for(const digit of current.a)main.querySelector('[data-index="'+digit+'"]').click()
      if(main.querySelector('input').value!==current.a)throw Error('Выбор цифр')
     }
     home()
    }
   })
  }
  if(['physics','math','it'].includes(id)){
   await p.getByText('Задачи ФИПИ 2026').click()
   await p.evaluate(()=>{
    for(const row of fipi[subject])answer(current.a)
    if(correctCount!==fipi[subject].length)throw Error('Демоверсия')
    home()
   })
  }
  if(id==='robot'){
   assert(await p.evaluate(()=>robotTopics.flatMap(row=>row[2]).sort((a,b)=>a-b).join()===range(courseSize(subject),1).join()&&robotAnswers.length===courseSize(subject)))
   await p.setViewportSize({width:390,height:844})
   await p.screenshot({path:'/tmp/robot07.png',fullPage:true,animations:'disabled'})
   await p.locator('.card').first().click()
   await p.evaluate(()=>{answer(current.a);if(correctCount!==1)throw Error('Робот');androidBack()})
  }
  if(id==='coding'){
   assert(req.includes('modules/ui/app.js'))
   assert(await p.evaluate(()=>!loaded.has('cppRuntime')&&!loaded.has('pythonRuntime')))

   await p.context().setOffline(true)
   await p.getByText('Песочница').click()
   for(const [lang,code] of [['Python','print(int(input()) * 2)'],['C++','#include <bits/stdc++.h>\nint main(){ int n; std::cin >> n;\n  std::cout << n * 2;\n}']]){
    await p.locator('#tab-sourceCode').click()
    await p.getByText(lang,{exact:true}).filter({visible:true}).first().click()
    await p.locator('.pad textarea').fill(code)
    await p.locator('#tab-input').click()
    await p.locator('#input textarea').fill('21')
    await p.locator('.programArea>.primary').click()
    await p.locator('#output pre').filter({hasText:'42'}).waitFor({timeout:40000})
   }
   for(const width of [320,360,390,430,820,1280]){
    await p.setViewportSize({width,height:844})
    for(const theme of ['Светлая','Тёмная']){
     assert(await p.evaluate(theme=>{ui.theme=theme;apply();return document.body.scrollWidth<=innerWidth},theme))
     if(width===390)await p.screenshot({path:'/tmp/sandbox-'+theme+'.png',fullPage:true,animations:'disabled'})
    }
   }
   await p.evaluate(()=>androidBack())
   await p.getByText('Песочница').click()
   assert.match(await p.locator('.pad textarea').inputValue(),/std::cin/)
   await p.locator('.languages button').first().click()
   assert.match(await p.locator('.pad textarea').inputValue(),/print/)
   await p.locator('.pad textarea').fill('while True: pass')
   await p.locator('.programArea>.primary').click()
   await p.getByText('Остановить',{exact:true}).click()
   await p.getByText('Остановлено',{exact:true}).waitFor()
   await p.context().setOffline(false)
  }
  if(id==='olcode'){
   await p.evaluate(()=>problemBank('',true))
   assert(await p.evaluate(()=>!directory.some(d=>d.id==='problems')))
   await p.locator('.entry').first().click()
   await p.locator('#tab-samples').click()
   await p.locator('.sample + button').first().click()
   assert(await p.locator('#input').isVisible())
   const sample=await p.locator('#input textarea').inputValue()
   assert.equal(sample,await p.locator('.sample pre').first().textContent())
   for(const [lang,program] of [
    ['Python','print(sum(map(int,input().split())))'],
    ['C++','#include <bits/stdc++.h>\nint main(){int a,b;std::cin>>a>>b;std::cout<<a+b;}']
   ]){
    await p.locator('#tab-sourceCode').click()
    await p.locator('.languages').getByText(lang,{exact:true}).click()
    await p.locator('.pad textarea').fill(program)
    await p.locator('.programArea>.primary').click()
    await p.locator('#output pre').filter({hasText:'Вывод совпал с примером'}).waitFor()
   }
   await p.evaluate(()=>androidBack())
   assert.equal(await p.locator('#count').innerText(),'Найдено задач '+await p.evaluate(()=>localProblems.filter(hasSamples).length))
   await p.evaluate(()=>home())
   const cards=p.locator('.topicGrid .card')
   assert.equal(await cards.count(),await p.evaluate(()=>olympiadTopics().length))
   assert(!/ВсОШ|Региональный этап/.test(await p.locator('main').innerText()))
   const first=await cards.first().locator('b').innerText()
   await cards.first().click()
   assert(req.includes('modules/problems.js'))
   await p.waitForSelector('#lookup')
   assert(await p.evaluate(first=>{
    const [label,count]=olympiadTopics().find(([t])=>t===first)
    return document.querySelector('#category').textContent===label&&document.querySelector('#count').textContent.endsWith(String(count))
   },first))
   await p.locator('#category').click()
   assert.equal(await p.locator('dialog .topicGrid button').count(),await p.evaluate(()=>olympiadTopics().length))
   await p.locator('dialog .topicGrid button').last().click()
  }
  await p.evaluate(()=>updates())

  await p.locator('.remove').click()
  await p.locator('.erase').click()
  await p.waitForSelector('h1')
  assert.equal(await p.evaluate(()=>packStore()),undefined)
  await p.close()
  console.log(id,'ok')
 }
 }finally{await b.close()}
})()
