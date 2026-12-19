regionalTasks.olcode=[
 ['Сортировка и суммы','1','Итоги олимпиады. Для каждой пары участников с разными баллами лучший получает столько конфет, какова разность баллов. Найдите общую сумму при n ≤ 500 000, баллах до 10⁷.','После сортировки все предыдущие элементы не больше текущего.','Отсортируйте баллы по возрастанию. Перед индексом i накоплена сумма prefix. Вклад текущего балла x равен i×x − prefix. При равных баллах вклад нулевой. Обновляйте prefix после подсчёта. Время O(n log n), для суммы в C++ нужен long long.'],
 ['Комбинаторика','5','Покраска бруска. Брусок a × b × c (размеры от 1 до 10⁵) покрасили снаружи и разрезали на единичные кубики. Сколько кубиков имеют ровно k окрашенных граней?','Для каждой координаты отдельно подсчитайте число касаний с границей. Не забудьте размер 1.','Для длины d > 1 есть d−2 внутренних и 2 крайних позиций. Для d = 1 единственная позиция даёт две грани. Постройте массивы количеств [d−2,2,0] либо [0,0,1]. Переберите тройки индексов с суммой k и сложите произведения соответствующих количеств. Всего 27 комбинаций.'],
 ['Битовая динамика','6','Битовая магия. Для больших шестнадцатеричных l, r и b посчитайте по модулю 10⁹+7 количество x из [l,r], для которых (x & b) = b. Объясните алгоритм без перебора x.','Выделите два состояния префикса — он уже меньше границы или пока равен ей.','Считайте F(r) − F(l−1), где F(−1)=0. Выровняйте числа нулями слева. Идите от старшего бита к младшему. Если бит b равен 1, разрешена только 1. Если префикс равен границе, не превосходите текущий бит границы. Суммируйте количества переходов по модулю. Ответ F — сумма двух состояний. Время линейно по длине.'],
 ['Монотонная очередь','7','Скользящие окна. Даны массив и один запрос l, r, k. Найдите сумму минимумов всех непрерывных окон длины k на [l,r] за линейное время. Это подзадача оригинала с несколькими запросами.','Поддерживайте очередь индексов по возрастанию значений.','Удаляйте из начала индексы левее окна, с конца — элементы не меньше нового. Новый индекс добавляйте справа. Для каждого полного окна прибавляйте значение первого индекса. Удалённый с конца элемент больше не понадобится, ведь новый живёт дольше. Каждый индекс входит и выходит не более одного раза.']
 ]
const gaps=[
 ['Итоги олимпиады','i * x - prefix','Суммарный вклад текущего участника равен сумме i разностей с предыдущими.','a.sort()\nprefix = total = 0\nfor i, x in enumerate(a):\n    total += …\n    prefix += x\nprint(total)','sort(a.begin(), a.end());\nlong long prefix=0, total=0;\nfor(long long i=0;i<n;++i){\n  long long x=a[i];\n  total += …;\n  prefix += x;\n}\ncout << total;',()=>{const i=rnd(1,20),x=rnd(1,50),prefix=rnd(0,i*x);return {i,x,prefix}}],
 ['Покраска бруска','a * b * c','Для фиксированного числа касаний на каждой оси выбор координат независим. Перемножьте количества.','ans = 0\nfor i, a in enumerate(X):\n    for j, b in enumerate(Y):\n        for h, c in enumerate(Z):\n            if i+j+h == k:\n                ans += …\nprint(ans)','long long ans=0;\nfor(int i=0;i<3;i++)\n for(int j=0;j<3;j++)\n  for(int h=0;h<3;h++){\n   long long a=X[i], b=Y[j], c=Z[h];\n   if(i+j+h==k) ans += …;\n  }\ncout << ans;',()=>{const [a,b,c]=numbers(3,0,20);return {a,b,c}}],
 ['Битовая магия','x & b','Для коротких чисел можно проверить обязательные биты напрямую. Нужна маска общей части.','count = 0\nfor x in range(l,r+1):\n    if (…) == b:\n        count += 1\nprint(count)','int count=0;\nfor(int x=l;x<=r;++x)\n  if ((…) == b) ++count;\ncout << count;',()=>({x:rnd(0,255),b:rnd(0,255)})],
 ['Скользящее окно','i - k','Левая граница окна равна i−k+1. Удалите все индексы не больше i−k.','for i, x in enumerate(a):\n    while q and q[0] <= …:\n        q.popleft()\n    while q and a[q[-1]] >= x:\n        q.pop()\n    q.append(i)','for(int i=0;i<n;++i){\n while(!q.empty() && q.front() <= …)\n  q.pop_front();\n while(!q.empty() && a[q.back()] >= a[i])\n  q.pop_back();\n q.push_back(i);\n}',()=>({i:rnd(0,40),k:rnd(1,15)})]
]
function codeGap(n){
 const [title,a,r,py,cpp,inputs]=gaps[n-1]
 return {n,a,r,inputs,gap:true,p:regionalTasks.olcode[n-1][2]+'<p>Восстановите выражение в учебном фрагменте. Используйте переменные, числа, скобки и операции + − * &amp;.</p>'+codeBlock(ui.lang==='Python'?py:cpp),hint:ui.lang+' / '+title}
}
function olympiadTopics(){
 const counts=new Map()
 for(const [tag,n] of Object.entries(olIndex.tags)){
  const label=problemTag(tag)
  counts.set(label,(counts.get(label)||0)+n)
 }
 return [...counts].sort((a,b)=>b[1]-a[1])
}
function olympiadLibrary(){
 const ready=hasPack('problems')
 const topics=olympiadTopics()
 const size=pack.files.problems.size
 const row=([title,count],i)=>`<button class="row" onclick="openTopic(${i})">${escapeText(title)}<small>${count}</small>${icon('arrow')}</button>`
 const series=([t])=>t.includes('AtCoder')||t==='Typical 90'
 const byTopic=topics.map((t,i)=>series(t)?'':row(t,i)).filter(Boolean)
 return `<h2>Задачник</h2>
 <button class="row" onclick="rememberScreen();problemBank('',true)">С условием офлайн <small>${olIndex.local.length}</small>${icon('arrow')}</button>
 <button class="row" onclick="openTopic()">${ready?'Все задачи':'Скачать архив'} <small>${olIndex.count}${ready?'':' / '+sizeText(size)}</small>${icon('arrow')}</button>
 <small>ACMP, Codeforces и AtCoder. Полные условия открываются на площадках.</small>
 <h2>Алгоритмы и темы</h2>${byTopic.slice(0,5).join('')}
 <details><summary>Ещё ${byTopic.length-5} тем</summary>${byTopic.slice(5).join('')}</details>
 <details><summary>Серии AtCoder</summary>${topics.map((t,i)=>series(t)?row(t,i):'').join('')}</details>
 <h2>ВсОШ / Региональный этап</h2>`
}
function openTopic(i){
 const topic=olympiadTopics()[i]?.[0]||''
 if(hasPack('problems')){rememberScreen();return problemBank(topic)}
 dialog.innerHTML=`<h2>${escapeText(topic||'Архив задач')}</h2><p>Скачать каталог ACMP, Codeforces и AtCoder? В него входят названия, категории и ссылки на условия.</p><small class="packNote" role="status"></small><div class="actions"><button onclick="dialog.close()">Отмена</button><button class="install">Скачать ${sizeText(pack.files.problems.size)}</button></div>`
 dialog.querySelector('.install').onclick=async e=>{
  if(statusInfo.busy)return
  e.currentTarget.disabled=true
  sessionStorage.problemTopic=topic
  await changePack('problems')
  if(!sessionStorage.openPack){delete sessionStorage.problemTopic;dialog.querySelector('.install')?.removeAttribute('disabled')}
 }
 dialog.showModal()
}
