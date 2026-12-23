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
 await p.evaluate(()=>needFile('cppRuntime'))

 await p.evaluate(()=>{if(benchLessons.length!==courseSize('arduino'))throw Error('lessons')})
 for(let group=0;group<10;group++){
 const result=await p.evaluate(async group=>{
 const projects=range(10,group*10).map(electronicsProject)
 const code=projects.map((c,i)=>'namespace p'+i+'{\n'+c.sketch+'\n}').join('\n')+
 ['setup','loop'].map(name=>'\nvoid '+name+'(){switch(analogRead(A2)){'+projects.map((c,i)=>'case '+i+': p'+i+'::'+name+'();break;').join('')+'}}').join('\n')
 const source=arduinoSource(code,[],projects[0])
 const script='onmessage=async({data})=>{try{const run=await ('+executeProgram+')('+cppEngine+',data);for(const row of data.cases){const out=await run(row.join(" ")+"\\n");const f=('+parseFrames+')(out).frames;if(f.at(-1)[0]<20000)throw Error("short run")}postMessage("ok")}catch(e){postMessage(e.message)}}'
 const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
 const w=new Worker(url)
 const cases=range(10).flatMap(i=>scenarioCases().map(row=>{row[2]=i;return row}))
 return await new Promise(resolve=>{
 const timer=setTimeout(()=>{w.terminate();resolve('timeout')},90000)
 w.onmessage=({data})=>{clearTimeout(timer);w.terminate();URL.revokeObjectURL(url);resolve(data)}
 w.postMessage({files:cppFiles,source,lang:'Arduino',cases})
 })
 },group)
 assert.equal(result,'ok')
 console.log((group+1)*10,'sketches ok')
 }
 }finally{await browser.close()}
})()
