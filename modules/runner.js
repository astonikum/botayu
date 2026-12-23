// Only WASM receives student code. The worker exposes an in-memory filesystem and stdio.
async function executeProgram(engine,{files,source,input,lang}){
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
  if(lang==='Python'){
   const {WASI,OpenFile,File,ConsoleStdout}=engine()
   const out=new ConsoleStdout(bytes=>write(decoder.decode(bytes,{stream:true})))
   const wasi=new WASI(['python','-B','-c',source],['PYTHONUTF8=1'],[new OpenFile(new File(encode(input))),out,out])
   const {instance}=await WebAssembly.instantiate(await readBuffer('python.wasm'),{wasi_snapshot_preview1:wasi.wasiImport})
   const status=wasi.start(instance)
   if(status)throw Error('Код завершения '+status)
   return output+decoder.decode()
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
  return await run(input)
 }catch(error){
  throw Error(output||error.message)
 }
}
function runPanel(host,code,tests=[]){
 host.innerHTML=`<label>Ввод<textarea rows="2" maxlength="64000" spellcheck="false" placeholder="Данные для программы"></textarea></label>
 <button class="primary">Запустить</button><pre role="status" hidden></pre>`
 const field=host.querySelector('textarea'),button=host.querySelector('button'),result=host.querySelector('pre')
 field.value=tests[0]?.[0]||''
 for(const [i,sample] of document.querySelectorAll('.workshop .sample').entries()){
  const use=sample.nextElementSibling||document.createElement('button')
  use.textContent='Подставить ввод'
  use.onclick=()=>{field.value=tests[i][0];field.scrollIntoView({block:'center'})}
  if(!use.isConnected)sample.after(use)
 }
 let worker,timer,observer
 function finish(message){
  clearTimeout(timer)
  observer?.disconnect()
  worker?.terminate()
  worker=null
  button.textContent='Запустить'
  result.onclick=()=>result.hidden=true
  result.textContent=message
 }
 button.onclick=async()=>{
  if(worker)return finish('Остановлено')
  result.hidden=false
  if(!code.value.trim())return finish('Введите программу')
  const python=ui.lang==='Python'
  result.textContent=python?'Выполнение…':'Компиляция и запуск…'
  if(typeof needFile==='function'){
   button.disabled=true
   try{await needFile(python?'pythonRuntime':'cppRuntime')}
   catch{return finish('Не удалось открыть компилятор')}
   finally{button.disabled=false}
   if(!button.isConnected)return
  }
  const engine=python?pythonEngine:cppEngine
  const script=`onmessage=({data})=>(${executeProgram})(${engine},data).then(output=>postMessage({output}),error=>postMessage({error:error.message}))`
  const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
  try{
   worker=new Worker(url)
   observer=new MutationObserver(()=>{
    if(!button.isConnected)finish('Остановлено')
   })
   observer.observe(document.body,{childList:true,subtree:true})
   button.textContent='Остановить'
   const input=field.value
   worker.onmessage=({data})=>{
    if(data.error)return finish(data.error)
    const sample=tests.find(([value])=>value===input)
    const match=sample&&data.output.trim()===sample[1].trim()
    finish((match?'Вывод совпал с примером\n':'')+(data.output||'Нет вывода'))
   }
   worker.onerror=()=>finish('Не удалось запустить программу')
   timer=setTimeout(()=>finish('Превышено время выполнения'),python?10000:30000)
   worker.postMessage({lang:ui.lang,files:python?pythonFiles:cppFiles,source:code.value,input})
  }catch(error){finish(error.message)}
  finally{URL.revokeObjectURL(url)}
 }
}

function sandbox(){
 rememberScreen()
 page('Песочница',`<section class="exercise practice workshop">${programControls(false)}</section>`)
 main.querySelector('header button').onclick=androidBack
 mountProgram({},()=>storageKey+':sandbox:'+ui.lang)
}
function programControls(discuss){
 return `<div class="wrap languages"><button>Python</button><button>C++</button></div><div id="source"></div><div class="runPanel"></div><div class="actions"><button id="copy">Скопировать код</button>${discuss?'<button class="discuss">Обсудить решение</button>':''}</div>
 <small id="draft"></small>`
}
const cppTemplate='#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}'
function mountProgram(q,draftKey,tests){
 let code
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
  runPanel(main.querySelector('.runPanel'),code,tests)
 }
 for(const button of main.querySelectorAll('.languages button'))button.onclick=()=>{
  if(button.textContent!==ui.lang)selectLanguage(button.textContent)
 }
 selectLanguage(ui.lang)
 main.querySelector('#copy').onclick=async e=>{
  const b=e.currentTarget
  try{await navigator.clipboard.writeText(code.value);b.textContent='Скопировано'}catch{code.select();b.textContent='Выделено'}
 }
}
