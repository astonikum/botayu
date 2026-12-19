const problemTags={'dp':'Динамическое программирование','graphs':'Графы','greedy':'Жадные алгоритмы','trees':'Деревья','math':'Математика','implementation':'Реализация','binary search':'Двоичный поиск','sortings':'Сортировки','strings':'Строки','brute force':'Перебор','two pointers':'Два указателя','data structures':'Структуры данных','geometry':'Геометрия','number theory':'Теория чисел','bitmasks':'Битовые маски','combinatorics':'Комбинаторика','shortest paths':'Кратчайшие пути','dfs and similar':'Обходы графа','games':'Игры','constructive algorithms':'Конструктивные алгоритмы','probabilities':'Вероятности','hashing':'Хеширование','flows':'Потоки','matrices':'Матрицы','interactive':'Интерактивные'}
Object.assign(problemTags,{
 'Теория графов':'Графы','Бинарный поиск':'Двоичный поиск','Жадный алгоритм':'Жадные алгоритмы',
 'Разбор строк':'Строки','Рекурсия, перебор':'Перебор','Сортировка и последовательности':'Сортировки',
 'dsu':'Система непересекающихся множеств','graph matchings':'Паросочетания','divide and conquer':'Разделяй и властвуй',
 'meet-in-the-middle':'Встреча посередине','fft':'Преобразование Фурье','communication':'Обмен данными',
 'expression parsing':'Разбор выражений','ternary search':'Тернарный поиск','schedules':'Расписания',
 'string suffix structures':'Суффиксные структуры','*special':'Специальные задачи','chinese remainder theorem':'Китайская теорема об остатках',
 Beginner:'AtCoder Beginner',Regular:'AtCoder Regular',Grand:'AtCoder Grand',Heuristic:'AtCoder Heuristic',
 'Другие турниры':'Другие турниры AtCoder'
})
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
 if(origin==='ACMP')return 'https://acmp.ru/index.asp?main=task&id_task='+contest
 if(origin==='Codeforces')return 'https://codeforces.com/problemset/problem/'+contest+'/'+key
 return 'https://atcoder.jp/contests/'+contest+'/tasks/'+key
}
function problemBank(initial='',localOnly=false){
 const index=hasPack('problems')?problemIndex:olIndex.local
 if(sessionStorage.openPack==='problems'&&sessionStorage.problemTopic){
  initial=sessionStorage.problemTopic
  delete sessionStorage.problemTopic
 }

 page('Архив задач',`<div class="wrap" id="sources">${['Все','ACMP','Codeforces','AtCoder'].map(s=>'<button>'+s+'</button>').join('')}</div>
 <label class="localOnly"><input type="checkbox" id="localOnly"> С условием в приложении</label>
 <input id="lookup" type="search" aria-label="Поиск задач" placeholder="Название или номер">
 <div class="between"><button id="category">Все категории</button><button id="random">Случайная</button></div>
 <p id="count"></p><small>Оригиналы открываются на площадках. Поиск, редактор и ${Object.keys(practiceNotes).length} учебная версия доступны офлайн.</small><section id="problems"></section>`)
 const categories=main.querySelector('#category'),list=main.querySelector('#problems'),input=main.querySelector('#lookup'),sources=main.querySelectorAll('#sources button')
 let rows,filtered,tag='',pos
 function show(){
  list.querySelector('.more')?.remove()
  for(const row of filtered.slice(pos,pos+40)){
   const [site,id,name,tags,rating]=row
   const b=document.createElement('button')
   b.className='entry'
   b.innerHTML='<small>'+escapeText(site+' '+id.replace('/','')+(rating!=null?' / '+rating+(site==='ACMP'?'%':''):''))+'</small><b>'+escapeText(name)+'</b><small>'+escapeText(tags.map(problemTag).join(', '))+'</small>'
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
  const local=main.querySelector('#localOnly').checked
  filtered=rows.filter(([origin,id,name,tags])=>(!local||Object.hasOwn(practiceNotes,id))&&(!tag||tags.some(t=>problemTag(t)===tag))&&(!needle||norm(origin+id.replace('/','')+name+tags.map(problemTag).join()).includes(needle)))
  main.querySelector('#count').textContent='Найдено задач: '+filtered.length
  main.querySelector('#random').disabled=!filtered.length
  if(needle)filtered.sort((a,b)=>Number(norm(b[1].replace('/',''))===needle)-Number(norm(a[1].replace('/',''))===needle))
  list.replaceChildren();pos=0;show()
 }
 sources.forEach((b,i)=>b.onclick=()=>{
  for(const s of sources)s.setAttribute('aria-pressed',s===b)
  rows=i?index.filter(x=>x[0]===b.textContent):index
  if(initial)tag=initial
  initial=''
  if(tag&&!rows.some(r=>r[3].some(t=>problemTag(t)===tag)))tag=''
  categories.textContent=tag||'Все категории';filter()
 })
 categories.onclick=()=>{
  dialog.innerHTML='<div class="between"><h2>Категории</h2>'+button('Закрыть','dialog.close()')+'</div>'
  const counts=new Map()
  const available=main.querySelector('#localOnly').checked?rows.filter(row=>Object.hasOwn(practiceNotes,row[1])):rows
  for(const row of available)for(const t of new Set(row[3].map(problemTag)))counts.set(t,(counts.get(t)||0)+1)
  dialog.insertAdjacentHTML('beforeend','<button class="row">Все категории</button>'+topicGrid([...counts].sort(([a],[b])=>a.localeCompare(b,'ru')),true))
  for(const b of dialog.querySelectorAll('.row,.card')){
   const t=b.querySelector('b')?.textContent||''
   if(t===tag)b.setAttribute('aria-current','true')
   b.onclick=()=>{tag=t;categories.textContent=t||'Все категории';dialog.close();filter()}
  }
  dialog.showModal();dialog.scrollTop=0
 }
 main.querySelector('#localOnly').onchange=filter
 input.oninput=filter
 main.querySelector('#random').onclick=()=>openProblem(pick(filtered))
 main.querySelector('#localOnly').checked=localOnly
 if(!hasPack('problems'))main.querySelector('.localOnly').style.display='none'
 sources[0].click()
}
function openProblem(row){
 const [origin,id,name,tags]=row
 rememberScreen()
 const key=storageKey+':source:'+origin+':'+id+':'+ui.lang
 const q=current={archive:true,chat:{turns:[],draft:''},source:localStorage.getItem(key)||'',statement:practiceNotes[id]||''}
 page('Практикум',`<section class="exercise practice workshop"><small>${escapeText(origin+' '+id+' / '+tags.map(problemTag).join(', '))}</small><h2 class="prompt">${escapeText(name)}</h2>
 <a href="${problemLink(row)}" target="_blank" rel="noopener noreferrer">Открыть условие ↗</a>
 ${q.statement?'<p class="abstract">'+escapeText(q.statement)+'</p><small>Учебная версия условия</small>':'<textarea rows="2" maxlength="6000" aria-label="Условие" placeholder="Вставьте условие для обсуждения с ИИ"></textarea>'}
 <div id="source"></div><div class="actions"><button id="copy">Скопировать код</button><button class="discuss">Обсудить решение</button></div>
 <small id="draft">Код хранится на этом устройстве. Проверка тестами доступна на площадке.</small></section>`)
 const field=main.querySelector('textarea')
 if(field)field.oninput=()=>q.statement=field.value
 const code=editor(main.querySelector('#source'),q.source,text=>{
  if(q.source===text)return
  q.source=text
  try{localStorage.setItem(key,text)}catch{main.querySelector('#draft').textContent='Нет места для черновика. Скопируйте код.'}
 })
 main.querySelector('.discuss').onclick=()=>{if(!q.statement.trim()){field.focus();field.placeholder='Добавьте условие, чтобы советник понял задачу';return}chat()}
 main.querySelector('#copy').onclick=async e=>{
  const b=e.currentTarget
  try{await navigator.clipboard.writeText(code.value);b.textContent='Скопировано'}catch{code.select();b.textContent='Выделено'}
 }
}
// Короткие учебные версии. Точные ограничения и формат сдачи указаны у организаторов.
const practiceNotes={
 '1':'Прочитайте два целых числа и выведите их сумму. Проверьте программу на паре −8 и 3.',
 '2':'Найдите сумму всех целых между 1 и N включительно. Учитывайте, что N может оказаться отрицательным. Решите без цикла.',
 '3':'Возведите в квадрат натуральное число с последней цифрой 5. Найдите способ обойтись одним умножением меньших чисел.',
 '7':'Даны три целых числа. Найдите самое большое. В усложнённой версии числа длиннее машинного целого.',
 '8':'Даны три числа A, B и C. Проверьте, совпадает ли произведение первых двух с третьим.',
 '13':'Сравните две четырёхзначные записи без повторов внутри каждой. Посчитайте совпадения на своих местах и совпадения на других позициях.',
 '14':'Найдите минимальное положительное целое, которое делится без остатка на оба данных положительных числа.',
 '15':'Получена симметричная матрица смежности простого неориентированного графа. Сколько в нём рёбер?',
 '18':'Для неотрицательного N вычислите N! без округления. Обработайте N = 0.',
 '4/A':'Можно ли разделить целое w на два положительных чётных слагаемых? Выведите YES либо NO. Проверьте отдельно w = 2.',
 '71/A':'Если слово длиннее десяти букв, сохраните его первую и последнюю буквы и поставьте между ними число удалённых символов. Короткие слова не меняйте.',
 '231/A':'Для каждой задачи известны три ответа 0 или 1. Посчитайте задачи, в которых как минимум два участника ответили 1.',
 '158/A':'Баллы уже упорядочены по убыванию. Посчитайте положительные результаты не ниже результата участника на позиции k. Все равные результаты учитываются.',
 '50/A':'На прямоугольном поле n на m клеток разместите максимум непересекающихся домино размером 1 на 2. Домино можно поворачивать.',
 '282/A':'Переменная X равна нулю. Каждая команда увеличивает или уменьшает X на единицу, знак стоит до или после буквы. Найдите итоговое значение.',
 '112/A':'Сравните две строки латинских букв в лексикографическом порядке без учёта регистра. Выведите −1, 0 или 1.',
 '339/A':'Дана запись суммы из единиц, двоек и троек. Переставьте слагаемые по возрастанию и выведите выражение со знаками плюс.',
 '281/A':'Сделайте первую букву слова заглавной, оставив все остальные символы без изменений.',
 '236/A':'Определите чётность количества различных букв в имени. Выведите CHAT WITH HER! для чётного количества и IGNORE HIM! для нечётного.',
 '617/A':'За шаг можно продвинуться на любое целое расстояние от 1 до 5. Сколько минимум шагов потребуется, чтобы пройти ровно x?',
 '791/A':'Даны положительные a ≤ b. На каждом шаге первое число утраивается, второе удваивается. Когда первое впервые станет строго больше второго?',
 'abc086/abc086_a':'Определите чётность произведения двух целых чисел. Для чётного выведите Even, иначе Odd.',
 'abc081/abc081_a':'Строка из трёх символов состоит из нулей и единиц. Сколько позиций содержат единицу?',
 'abc081/abc081_b':'Пока все числа положительного целочисленного массива чётны, делите каждое пополам. Найдите число выполненных шагов.',
 'abc083/abc083_b':'Сложите все числа от 1 до N, у которых сумма цифр попадает в отрезок от A до B включительно.',
 'abc088/abc088_b':'Игроки по очереди забирают по одной карточке с числом. Очки равны сумме выбранных чисел. Найдите разность очков первого и второго при оптимальной игре.',
 'abc085/abc085_b':'Составьте максимально высокую стопку кругов, в которой каждый следующий диаметр строго меньше предыдущего. Выведите её высоту в кругах.',
 'abc085/abc085_c':'Нужно набрать Y иен ровно N купюрами номиналов 10 000, 5 000 и 1 000. Выведите любую подходящую тройку количеств или три числа −1.',
 'abc087/abc087_b':'Имеются A монет по 500, B по 100 и C по 50. Сколько разных троек количеств этих монет дают ровно X?',
 'abc049/arc065_a':'Проверьте, можно ли полностью составить данную строку последовательным соединением слов dream, dreamer, erase и eraser.',
 'abc086/arc089_a':'Из начала координат двигайтесь каждую секунду в одну из четырёх соседних клеток без остановок. Можно ли пройти через все заданные координаты в указанные моменты времени?'
}
