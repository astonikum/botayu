// Only WASM receives student code. The worker exposes an in-memory filesystem and stdio.
async function executeProgram(engine,{files,source,lang,inputs}){
 const encode=s=>new TextEncoder().encode(s)
 const decoder=new TextDecoder()
 async function readBuffer(name){
  const raw=atob(files[name])
  const bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).arrayBuffer()
 }
 let output=''
 function write(text){
  if(output.length+text.length>64000)throw Error('Слишком много вывода')
  output+=text
 }
 try{
  async function batch(run){
   const results=[]
   for(const value of inputs)results.push(await run(value))
   return results
  }
  if(lang==='Python'){
   const module=await WebAssembly.compile(await readBuffer('python.wasm'))
   return await batch(async value=>{
    output=''
    const {WASI,OpenFile,File,ConsoleStdout}=engine()
    const out=new ConsoleStdout(bytes=>write(decoder.decode(bytes,{stream:true})))
    const wasi=new WASI(['python','-B','-c',source],['PYTHONUTF8=1'],[new OpenFile(new File(encode(value))),out,out])
    const instance=await WebAssembly.instantiate(module,{wasi_snapshot_preview1:wasi.wasiImport})
    const status=wasi.start(instance)
    if(status)throw Error('Код завершения '+status)
    return output+decoder.decode()
   })
  }
  const Compiler=engine()
  const compiler=new Compiler({readBuffer,compileStreaming:async name=>WebAssembly.compile(await readBuffer(name)),hostWrite:write})
  await compiler.ready
  const headers='algorithm array bitset cassert cctype cerrno cfloat climits cmath complex cstdint cstdio cstdlib cstring ctime deque exception fstream functional iomanip ios iostream iterator limits list map memory numeric optional queue random regex set sstream stack stdexcept string string_view tuple type_traits unordered_map unordered_set utility variant vector'
  compiler.memfs.addDirectory('include/bits')
  compiler.memfs.addFile('include/bits/stdc++.h','#pragma once\n'+headers.split(' ').map(h=>'#include <'+h+'>').join('\n')+'\n')
  if(lang==='Arduino'){
   for(const name of ['Arduino.h','Servo.h','Wire.h','Adafruit_GFX.h','Adafruit_SSD1306.h'])compiler.memfs.addFile('include/'+name,'#pragma once\n')
  }
  await compiler.compile({input:'main.cpp',contents:encode(source).buffer,obj:'main.o'})
  await compiler.link('main.o','main.wasm',lang==='Arduino'?['board_step']:[])
  const program=await WebAssembly.compile(compiler.memfs.getFileContents('main.wasm'))
  let board
  async function run(value,step){
   output=''
   if(step&&board)board.exports.board_step(...step)
   else{
    compiler.memfs.setStdinStr(Array.from(encode(value),b=>String.fromCharCode(b)).join(''))
    board=await compiler.run(program,'main.wasm')
   }
   return decoder.decode(Uint8Array.from(output,c=>c.charCodeAt(0)))
  }
  if(lang==='Arduino')return run
  return await batch(run)
 }catch(error){
  throw Error(output||error.message)
 }
}
async function runProgram(button,source,inputs){
 const lang=ui.lang,python=lang==='Python',label=button.textContent,click=button.onclick
 let worker,timer,observer,url
 button.disabled=true
 button.textContent='Подготовка…'
 try{
  if(typeof needFile==='function')await needFile(python?'pythonRuntime':'cppRuntime')
  if(!button.isConnected)return
  const engine=python?pythonEngine:cppEngine
  const script=`onmessage=({data})=>(${executeProgram})(${engine},data).then(output=>postMessage({output}),error=>postMessage({error:error.message}))`
  url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
  worker=new Worker(url)
  return await new Promise((resolve,reject)=>{
   button.disabled=false
   button.textContent='Остановить'
   button.onclick=e=>{e.preventDefault();resolve()}
   observer=new MutationObserver(()=>{if(!button.isConnected)resolve()})
   observer.observe(document.body,{childList:true,subtree:true})
   worker.onmessage=({data})=>resolve(data)
   worker.onerror=()=>reject(Error('Не удалось запустить программу'))
   timer=setTimeout(()=>resolve({error:'Превышено время выполнения'}),python?10000:30000)
   worker.postMessage({lang,files:python?pythonFiles:cppFiles,source,inputs})
  })
 }finally{
  clearTimeout(timer)
  observer?.disconnect()
  worker?.terminate()
  if(url)URL.revokeObjectURL(url)
  button.textContent=label
  button.disabled=false
  button.onclick=click
 }
}

function sandbox(){
 rememberScreen()
 page('Песочница',`<section class="exercise practice workshop">${programControls()}</section>`)
 main.querySelector('header button').onclick=androidBack
 mountProgram({},()=>storageKey+':sandbox:'+ui.lang)
}
function programControls(problem){
 const panels=[
  ['samples','Примеры',problem?.samples],
  ['sourceCode','Код',`<div class="wrap languages"><button>Python</button><button>C++</button></div><div id="source"></div>
   <div class="actions"><button id="copy">Скопировать код</button>${problem?'<button class="discuss">Обсудить решение</button>':''}</div><small id="draft"></small>`],
  ['input','Вход',`${problem?.input||''}<textarea aria-label="Входные данные" rows="5" maxlength="64000" spellcheck="false" placeholder="Данные для программы"></textarea>`],
  ['output','Вывод',`${problem?.output||''}<pre role="status">Запустите программу</pre>`]
 ].filter(row=>row[2])
 return `<style>
 .programTabs{display:flex;position:sticky;top:calc(64px + env(safe-area-inset-top));z-index:1;background:var(--soft);border-radius:18px;padding:4px}
 .programTabs button{flex:auto;padding:0 .25rem;font-size:clamp(13px,3.8vw,1rem);background:none;border-radius:14px}
 .programTabs [aria-selected=true]{background:var(--panel);font-weight:700}
 .programArea #input textarea{margin:.5rem 0;font-family:monospace}
 .programArea [hidden]{display:none}
 .programArea .languages{margin-bottom:12px}
 .programArea .actions{margin-top:12px}
 .workshop .programArea pre[role=status]{margin:.5rem 0;max-height:40dvh}
 @media(prefers-reduced-motion:no-preference){.programTabs button{transition:background-color .15s}}
 </style><div class="programTabs" role="tablist" aria-label="Программа">${panels.map(([id,label])=>`<button role="tab" id="tab-${id}" aria-controls="${id}">${label}</button>`).join('')}</div>
 <div class="programArea">${panels.map(([id,,html])=>`<div class="abstract" role="tabpanel" id="${id}" aria-labelledby="tab-${id}">${html}</div>`).join('')}
 <button class="primary">Запустить</button></div>`
}
const cppTemplate='#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}'
function mountProgram(q,draftKey,tests=[]){
 let code
 const tabs=[...main.querySelectorAll('.programTabs button')]
 const field=main.querySelector('#input textarea'),result=main.querySelector('#output pre')
 const button=main.querySelector('.programArea>.primary')
 function show(id){
  for(const tab of tabs){
   const key=tab.getAttribute('aria-controls'),active=key===id
   tab.setAttribute('aria-selected',active)
   tab.tabIndex=active?0:-1
   main.querySelector('#'+key).hidden=!active
  }
  if(id==='sourceCode'&&code)code.onscroll()
 }
 tabs.forEach((tab,i)=>{
  tab.onclick=()=>show(tab.getAttribute('aria-controls'))
  tab.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   const next=tabs[(i+tabs.length+(e.key==='ArrowRight'?1:-1))%tabs.length]
   next.click();next.focus()
  }
 })
 show('sourceCode')
 field.value=tests[0]?.[0]||''
 main.querySelectorAll('.sample').forEach((sample,i)=>{
  const use=document.createElement('button')
  use.textContent='Подставить ввод'
  use.onclick=()=>{field.value=tests[i][0];show('input');field.focus()}
  sample.after(use)
 })
 async function launch(){
  show('output')
  if(!code.value.trim()){result.textContent='Введите программу';return}
  const input=field.value
  result.textContent=ui.lang==='Python'?'Выполнение…':'Компиляция и запуск…'
  const options=main.querySelectorAll('.languages button')
  for(const option of options)option.disabled=true
  try{
   const data=await runProgram(button,code.value,[input])
   if(!data||data.error){result.textContent=data?.error||'Остановлено';return}
   const [output]=data.output
   const match=tests.some(([value,expected])=>value===input&&output.trim()===expected.trim())
   result.textContent=(match?'Вывод совпал с примером\n':'')+(output||'Нет вывода')
  }catch{result.textContent='Не удалось запустить программу'}
  finally{for(const option of options)option.disabled=false}
 }
 button.onclick=launch
 function selectLanguage(lang){
  ui.lang=lang
  save()
  for(const button of main.querySelectorAll('.languages button'))button.setAttribute('aria-pressed',button.textContent===lang)
  q.source=localStorage.getItem(draftKey())||(lang==='C++'?cppTemplate:'')
  code=editor(main.querySelector('#source'),q.source,text=>{
   if(q.source===text)return
   q.source=text
   try{localStorage.setItem(draftKey(),text)}catch{main.querySelector('#draft').textContent='Нет места для черновика. Скопируйте код.'}
  })
  if(lang==='C++'){
   const caret=cppTemplate.indexOf('\n    return')
   if(q.source===cppTemplate)code.setSelectionRange(caret,caret)
   const reset=document.createElement('button')
   reset.setAttribute('aria-label','Сбросить код C++')
   reset.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg>'
   main.querySelector('#source .editbar').prepend(reset)
   reset.onclick=()=>{
    dialog.innerHTML='<h2>Вернуть шаблон C++?</h2>Текущий код будет заменён.<div class="actions"><button onclick="dialog.close()">Отмена</button><button>Сбросить</button></div>'
    dialog.querySelector('button:last-child').onclick=()=>{
     dialog.close()
     code.value=cppTemplate
     code.setSelectionRange(caret,caret)
     code.oninput()
     code.focus()
    }
    dialog.showModal()
   }
  }
  result.textContent='Запустите программу'
 }
 for(const option of main.querySelectorAll('.languages button'))option.onclick=()=>{
  if(option.textContent!==ui.lang)selectLanguage(option.textContent)
 }
 selectLanguage(ui.lang)
 main.querySelector('#copy').onclick=async e=>{
  const b=e.currentTarget
  try{await navigator.clipboard.writeText(code.value);b.textContent='Скопировано'}catch{code.select();b.textContent='Выделено'}
 }
}
