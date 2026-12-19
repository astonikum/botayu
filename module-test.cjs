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
 assert.deepEqual(fs.readdirSync(dist).filter(f=>!f.startsWith('.')).sort(),['art.svg','index.html','loader.js','style.css','sw.js','version.json'])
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
  assert.deepEqual(req.filter(x=>x.startsWith('modules/')&&x.endsWith('.js')).map(x=>x.slice(8,-3)),['base',...files,'registry','studio','profile','app'])
  await p.evaluate(id=>{
   for(let i=1;i<=courseSize(id);i++){
    article(i);home();start(i,'exam')
    if(!current.a)throw Error(id+i)
    home()
   }
  },id)
  if(id==='olcode'){
   await p.evaluate(()=>problemBank('',true))
   assert(await p.evaluate(()=>!directory.some(d=>d.id==='problems')))
   await p.locator('.entry').first().click()
   for(const [lang,program] of [
    ['Python','print(sum(map(int,input().split())))'],
    ['C++','#include <bits/stdc++.h>\nint main(){int a,b;std::cin>>a>>b;std::cout<<a+b;}']
   ]){
    await p.locator('.languages').getByText(lang,{exact:true}).click()
    await p.locator('.pad textarea').fill(program)
    await p.locator('.runPanel button').click()
    await p.locator('.runPanel pre').filter({hasText:'Вывод совпал с примером'}).waitFor()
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
