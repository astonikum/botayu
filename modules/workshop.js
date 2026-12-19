const localProblems=problemIndex.filter(row=>practiceNotes[row[1]]?.text)
const hasSamples=row=>!!practiceNotes[row[1]].tests?.length
const problemTags={
 'Теория графов':'Графы','Бинарный поиск':'Двоичный поиск','Жадный алгоритм':'Жадные алгоритмы',
 'Разбор строк':'Строки','Рекурсия, перебор':'Перебор','Сортировка и последовательности':'Сортировки',
 Beginner:'AtCoder Beginner',Regular:'AtCoder Regular',Grand:'AtCoder Grand',Heuristic:'AtCoder Heuristic',
 'Другие турниры':'Другие турниры AtCoder'
}
const problemTag=s=>problemTags[s]||s
function topicGrid(rows,filter=false){
 const symbols=[
  [/граф|дерев|связ|паросочет|множеств/i,'network'],[/чис|матем|арифм/i,'fraction'],
  [/динамич|матриц|массив/i,'table'],[/поиск|перебор/i,'lens'],[/жадн|игр/i,'target'],
  [/геом/i,'ruler'],[/пут|обход|поток|указат/i,'path'],[/строк|хеш|выраж/i,'brackets'],
  [/структур|сортир/i,'lines'],[/алгоритм|разделяй/i,'split'],[/AtCoder|Typical/i,'bolt']
 ]
 return '<section class="grid topicGrid">'+rows.map(([title,count],i)=>{
  const mark=symbols.find(([pattern])=>pattern.test(title))?.[1]||'code'
  return `<button class="card c${i%6}" ${filter?'':"onclick=\"openTopic(this.querySelector('b').textContent)\""}><span><i>${icon(mark)}</i><small>${count.toLocaleString('ru-RU')}</small></span><b${title.split(" ").some(w=>w.length>15)?' class="longTopic"':''}>${escapeText(title)}</b></button>`
 }).join('')+'</section>'
}
function problemLink([origin,id]){
 const [contest,key]=id.split('/').map(encodeURIComponent)
 if(id==='practice/practice_1')return 'https://atcoder.jp/contests/abs/tasks/practice_1'
 if(id==='practice/practice_2')return 'https://atcoder.jp/contests/language-test-202505/tasks/practice_2'
 if(origin==='ACMP')return 'https://acmp.ru/index.asp?main=task&id_task='+contest
 return 'https://atcoder.jp/contests/'+contest+'/tasks/'+key
}
function problemBank(initial='',samplesOnly=false){
 page('Задачник',`<div class="wrap" id="sources">${['Все','ACMP','AtCoder'].map(s=>'<button>'+s+'</button>').join('')}</div>
 <label class="samplesOnly"><input type="checkbox" id="samplesOnly"> С примерами ввода и вывода</label>
 <input id="lookup" type="search" aria-label="Поиск задач" placeholder="Название или номер">
 <div class="between"><button id="category">Все категории</button><button id="random">Случайная</button></div>
 <p id="count"></p><section id="problems"></section>`)
 const categories=main.querySelector('#category'),list=main.querySelector('#problems'),input=main.querySelector('#lookup'),sources=main.querySelectorAll('#sources button')
 let rows,filtered,tag='',pos
 function show(){
  list.querySelector('.more')?.remove()
  for(const row of filtered.slice(pos,pos+40)){
   const [site,id,name,tags,rating]=row
   const b=document.createElement('button')
   b.className='entry'
   b.innerHTML='<small>'+escapeText(site+' '+id.split('/').at(-1)+(rating!=null?'  '+rating+(site==='ACMP'?'%':''):''))+'</small><b>'+escapeText(name)+'</b><small>'+escapeText(tags.map(problemTag).join('  '))+'</small>'
   b.onclick=()=>openProblem(row)
   list.append(b)
  }
  pos+=40
  if(pos<filtered.length){
   const b=document.createElement('button')
   b.textContent='Показать ещё';b.className='row more';b.onclick=show;list.append(b)
  }
 }
 function filter(){
  const needle=norm(input.value)
  const samples=main.querySelector('#samplesOnly').checked
  filtered=(samples?rows.filter(hasSamples):rows).filter(([origin,id,name,tags])=>(!tag||tags.some(t=>problemTag(t)===tag))&&(!needle||norm(origin+id.replace('/','')+name+tags.map(problemTag).join()).includes(needle)))
  main.querySelector('#count').textContent='Найдено задач '+filtered.length
  main.querySelector('#random').disabled=!filtered.length
  if(needle)filtered.sort((a,b)=>Number(norm(b[1].replace('/',''))===needle)-Number(norm(a[1].replace('/',''))===needle))
  list.replaceChildren();pos=0;show()
 }
 sources.forEach((b,i)=>b.onclick=()=>{
  for(const s of sources)s.setAttribute('aria-pressed',s===b)
  rows=i?localProblems.filter(x=>x[0]===b.textContent):localProblems
  if(initial)tag=initial
  initial=''
  if(tag&&!rows.some(r=>r[3].some(t=>problemTag(t)===tag)))tag=''
  categories.textContent=tag||'Все категории';filter()
 })
 categories.onclick=()=>{
  dialog.innerHTML='<div class="between"><h2>Категории</h2>'+button('Закрыть','dialog.close()')+'</div>'
  const counts=new Map()
  const available=main.querySelector('#samplesOnly').checked?rows.filter(hasSamples):rows
  for(const row of available)for(const t of new Set(row[3].map(problemTag)))counts.set(t,(counts.get(t)||0)+1)
  dialog.insertAdjacentHTML('beforeend','<button class="row">Все категории</button>'+topicGrid([...counts].sort(([a],[b])=>a.localeCompare(b,'ru')),true))
  for(const b of dialog.querySelectorAll('.row,.card')){
   const t=b.querySelector('b')?.textContent||''
   if(t===tag)b.setAttribute('aria-current','true')
   b.onclick=()=>{tag=t;categories.textContent=t||'Все категории';dialog.close();filter()}
  }
  dialog.showModal();dialog.scrollTop=0
 }
 main.querySelector('#samplesOnly').onchange=filter
 input.oninput=filter
 main.querySelector('#random').onclick=()=>openProblem(pick(filtered))
 main.querySelector('#samplesOnly').checked=samplesOnly
 sources[0].click()
}
function openProblem(row){
 const [origin,id,name,tags]=row
 rememberScreen()
 const draftKey=()=>storageKey+':source:'+origin+':'+id+':'+ui.lang
 const task=practiceNotes[id]
 const q=current={archive:true,chat:{turns:[],draft:''},source:'',statement:task.text}
 page('Практикум',`<section class="exercise practice workshop"><small>${escapeText(origin+' '+id.split('/').at(-1)+'  '+tags.map(problemTag).join('  '))}</small><h2 class="prompt">${escapeText(name)}</h2>
 ${problemContent(task)}
 <div class="wrap languages"><button>Python</button><button>C++</button></div><div id="source"></div><div class="runPanel"></div><div class="actions"><button id="copy">Скопировать код</button><button class="discuss">Обсудить решение</button></div>
 <small id="draft">Код хранится на этом устройстве. Судейские тесты доступны на площадке.</small><a href="${problemLink(row)}" target="_blank" rel="noopener noreferrer">Источник</a></section>`)
 let code
 function selectLanguage(lang){
  ui.lang=lang
  save()
  for(const button of main.querySelectorAll('.languages button'))button.setAttribute('aria-pressed',button.textContent===lang)
  q.source=localStorage.getItem(draftKey())||''
  code=editor(main.querySelector('#source'),q.source,text=>{
   if(q.source===text)return
   q.source=text
   try{localStorage.setItem(draftKey(),text)}catch{main.querySelector('#draft').textContent='Нет места для черновика. Скопируйте код.'}
  })
  runPanel(main.querySelector('.runPanel'),code,task.tests)
 }
 for(const button of main.querySelectorAll('.languages button'))button.onclick=()=>{
  if(button.textContent!==ui.lang)selectLanguage(button.textContent)
 }
 selectLanguage(ui.lang)
 main.querySelector('.discuss').onclick=()=>chat()
 main.querySelector('#copy').onclick=async e=>{
  const b=e.currentTarget
  try{await navigator.clipboard.writeText(code.value);b.textContent='Скопировано'}catch{code.select();b.textContent='Выделено'}
 }
}
function problemContent({text,tests=[],images=[]}){
 const sections=text.split(/^(Условие|Ввод|Вывод|Ограничения|Пояснение)\s*$/m)
 function block(title,value){
  if(!value.trim())return ''
  const body=escapeText(value.trim()).replace(/\[Рисунок (\d+)\]/g,(label,n)=>{
   const src=problemImages[images[n-1]]
   return src?`<img alt="${label}" src="${src}">`:label+' (см. источник)'
  })
  return `<section><h3>${title}</h3><div>${body}</div></section>`
 }
 let body=block('Условие',sections[0])
 for(let i=1;i<sections.length;i+=2)body+=block(sections[i],sections[i+1])
 const samples=tests.map(([input,output],i)=>`<details ${i?'':'open'}><summary>Пример ${i+1}</summary>
 <div class="sample"><div><small>Ввод</small><pre>${escapeText(input)}</pre></div>
 <div><small>Вывод</small><pre>${escapeText(output)}</pre></div></div></details>`).join('')
 return `<div class="abstract">${body}</div>${samples}`
}
