const programming=[
 ['Деление и остаток','%','Для неотрицательных целых частное без остатка получают через // в Python и / в C++. Остаток даёт %.',()=>{
  const x=rnd(123,987),d=rnd(3,12)
  return output(`x = ${x}\nprint(x // ${d} + x % ${d})`,`int x = ${x};\ncout << x / ${d} + x % ${d};`,Math.floor(x/d)+x%d,`Частное равно ${Math.floor(x/d)}, остаток — ${x%d}. Сначала выполните деление и взятие остатка.`)
 }],
 ['Условия','if','В цепочке if…elif или if…else if выполняется только первая подходящая ветвь. Независимые if проверяются по очереди.',()=>{
  const x=rnd(4,21),y=x%2?x:x+3,k=rnd(8,18)
  return output(`x = ${x}\nif x % 2 == 0:\n    x += 3\nif x > ${k}:\n    x *= 2\nelse:\n    x -= 1\nprint(x)`,`int x = ${x};\nif (x % 2 == 0) x += 3;\nif (x > ${k}) x *= 2;\nelse x -= 1;\ncout << x;`,y>k?2*y:y-1,`После первой проверки x = ${y}. Условие x > ${k} ${y>k?'истинно':'ложно'}. Иначе относится ко второй проверке.`)
 }],
 ['Цикл со счётчиком','for','При строгом неравенстве верхняя граница не входит в последовательность. Сначала выпишите все значения счётчика.',()=>{
  const start=rnd(1,5),end=rnd(16,32),step=rnd(2,5),xs=range(Math.ceil((end-start)/step)).map(i=>start+i*step)
  return output(`s = 0\nfor i in range(${start}, ${end}, ${step}):\n    s += i\nprint(s)`,`int s = 0;\nfor (int i = ${start}; i < ${end}; i += ${step})\n    s += i;\ncout << s;`,sum(xs),'Счётчик принимает значения '+xs.join(', ')+'. Сложите их.')
 }],
 ['Цифры числа','while','Остаток от деления на 10 — последняя цифра. Целочисленное деление на 10 отбрасывает её.',()=>{
  const x=rnd(1100,99999),digits=[...String(x)].map(Number)
  return output(`n = ${x}\ns = 0\nwhile n > 0:\n    s += n % 10\n    n //= 10\nprint(s)`,`int n = ${x}, s = 0;\nwhile (n > 0) {\n    s += n % 10;\n    n /= 10;\n}\ncout << s;`,sum(digits),'Разбирайте число справа налево. Получается '+digits.reverse().join(' + ')+'.')
 }],
 ['Массивы','[ ]','Первый индекс равен нулю. Изменения элемента видны последующим итерациям цикла.',()=>{
  const xs=numbers(6),k=rnd(2,5)
  return output(`a = [${xs.join(', ')}]\nfor i in range(1, ${k+1}):\n    a[i] += a[i-1]\nprint(a[${k}])`,`int a[] = {${xs.join(', ')}};\nfor (int i = 1; i <= ${k}; ++i)\n    a[i] += a[i-1];\ncout << a[${k}];`,sum(xs.slice(0,k+1)),`К элементу прибавляется уже изменённый сосед. Выводится сумма первых ${k+1} чисел.`)
 }],
 ['Строки','str','Для поиска соседних символов начните со второго элемента, чтобы индекс предыдущего не был отрицательным.',()=>{
  const s=range(16).map(()=>pick('ABC')).join(''),hits=range(s.length-1,1).filter(i=>s[i]===s[i-1])
  return output(`s = "${s}"\nk = 0\nfor i in range(1, len(s)):\n    if s[i] == s[i-1]:\n        k += 1\nprint(k)`,`string s = "${s}";\nint k = 0;\nfor (int i = 1; i < s.size(); ++i)\n    if (s[i] == s[i-1]) ++k;\ncout << k;`,hits.length,'Считаем равные соседние символы. Индексы вторых символов пар — '+(hits.join(', ')||'совпадений нет')+'.')
 }],
 ['Функции','f(x)','При вложенном вызове сначала вычисляется аргумент внутренней функции, затем её результат передаётся наружу.',()=>{
  const x=rnd(2,9),k=rnd(2,5),d=rnd(1,6),y=k*x+d
  return output(`def f(x):\n    return ${k} * x + ${d}\nprint(f(f(${x})))`,`auto f = [](int x) {\n    return ${k} * x + ${d};\n};\ncout << f(f(${x}));`,k*y+d,`Внутренний вызов даёт ${y}, внешний — ${k} × ${y} + ${d}.`)
 }],
 ['Допиши условие','…','Чтобы выделить кратные d числа, сравнивайте остаток от деления на d с нулём. Важны порядок операндов и знак сравнения.',()=>{
  const d=rnd(3,12),r=rnd(0,d-1)
  return task(`Вставьте выражение вместо …, чтобы посчитать числа с остатком ${r} при делении на ${d}. Слева от == запишите остаток от деления x через %.`+snippet('k = 0\nfor x in range(100):\n    if …:\n        k += 1','int k = 0;\nfor (int x = 0; x < 100; ++x)\n    if (…) ++k;'),`x % ${d} == ${r}`,'Слева вычислите остаток, затем сравните его с нужным значением.',[`x % ${d} != ${r}`,`x % ${d} == ${r+1}`,`x % ${d+1} == ${r}`])
 }],
 ['Границы цикла','≤','Если обращаетесь к элементу i + k, максимальный допустимый индекс i равен длине массива минус k минус один.',()=>{
  const n=rnd(9,24),k=rnd(1,5)
  return task(`В массиве a ровно ${n} чисел. Вставьте целую верхнюю границу, чтобы перебрать все пары на расстоянии ${k} без выхода за массив.`+snippet(`for i in range(…):\n    print(a[i] + a[i+${k}])`,`for (int i = 0; i < …; ++i)\n    cout << a[i] + a[i+${k}] << " ";`),n-k,`Последний индекс равен ${n-1}, значит i ≤ ${n-1-k}. Верхняя граница исключается.`)
 }],
 ['Вложенные циклы','i,j','Для каждого значения внешнего счётчика подсчитайте число проходов внутреннего цикла. Когда граница зависит от i, число проходов меняется.',()=>{
  const n=rnd(5,14),d=rnd(1,3),counts=range(n,1).map(i=>Math.ceil(i/d))
  return output(`k = 0\nfor i in range(1, ${n+1}):\n    for j in range(0, i, ${d}):\n        k += 1\nprint(k)`,`int k = 0;\nfor (int i = 1; i <= ${n}; ++i)\n    for (int j = 0; j < i; j += ${d})\n        ++k;\ncout << k;`,sum(counts),'Число проходов для каждого i — '+counts.join(', ')+'. Сложите их.')
 }],
 ['Исправь оператор','!=','Оператор сравнения возвращает логическое значение. Проверьте числа меньше границы, равные ей и больше неё.',()=>{
  const [label,a]=pick([['не меньше','>='],['строго меньше','<'],['строго больше','>'],['не больше','<='],['отличных от','!='],['равных','==']])
  const k=rnd(2,8)
  return task(`Какой оператор вместо … позволит подсчитать количество чисел ${label} ${k} в массиве a?`+snippet(`k = 0\nfor x in a:\n    if x … ${k}:\n        k += 1`,`int k = 0;\nfor (int x : a)\n    if (x … ${k}) ++k;`),a,`Требуемое условие — x ${a} ${k}. `+(['>=','<=','=='].includes(a)?'Граница входит в ответ.':'Значение на границе не учитывается.'),['>=','<=','==','!=','>','<'])
 }],
 ['Накопление суммы','+=','Сумму инициализируют нулём до цикла. Составное присваивание += добавляет значение к уже накопленной сумме.',()=>{
  const d=rnd(2,9)
  return task(`Вставьте одну команду с +=, которая прибавляет квадрат x. Запишите квадрат как x * x.`+snippet(`s = 0\nfor x in a:\n    if x % ${d} == 0:\n        …`,`int s = 0;\nfor (int x : a)\n    if (x % ${d} == 0) { … }`),ui.lang==='C++'?'s += x * x;':'s += x * x','Добавляйте произведение x на себя, сохраняя значение суммы предыдущих итераций.',['s = x * x','s += x + x','s *= x * x'].map(s=>s+(ui.lang==='C++'?';':'')))
 }]
]
const bugTopics=[
 ['Типы и ограничения','Оцените наибольшее значение промежуточного результата. В C++ расширяйте тип до вычисления. В Python целые не ограничены 32 битами, но float теряет точность.'],
 ['Границы массива','Для n элементов допустимы индексы от 0 до n − 1. Если читается сосед справа, последний допустимый индекс цикла уменьшается ещё на один.'],
 ['Нумерация с единицы','Номер позиции в условии и индекс в массиве отличаются на единицу. Переводите один раз, проверяйте первую и последнюю позиции.'],
 ['Опечатки в коде','Сформулируйте назначение каждой переменной. Проверьте код на двух разных значениях, чтобы заметить подмену индекса или накопителя.']
]
function bugQuestion(kind){
 const cpp=ui.lang==='C++',n=rnd(4,9),k=rnd(2,n),x=rnd(2,7)
 const squares='Сложите квадраты целых от 1 до n включительно. На входе 1 ≤ n ≤ 100.'
 const rows=cpp?[
  ['Найдите сумму n чисел до 10⁹ при n ≤ 10⁸. Исправьте тип накопителя.', 'int n; cin >> n;\nint s = 0;\nfor(int i=0;i<n;i++){\n  int x; cin >> x;\n  s += x;\n}\ncout << s;',1,'long long s = 0;','Максимальная сумма 10¹⁷. Она помещается в 64-битное знаковое целое.'],
  ['Выведите все суммы соседей. В a находится '+n+' элементов.', 'int n = '+n+';\nfor(int i=0;i<n;i++)\n  cout << a[i]+a[i+1] << " ";',1,'for(int i=0;i<n-1;i++)','На последнем шаге i+1 равно n. Исключите этот шаг.'],
  ['Выведите элемент с порядковым номером '+k+'. Позиции считаются с единицы.', 'int pos = '+k+';\nint index = pos;\ncout << a[index];',1,'int index = pos - 1;','Позиция '+k+' имеет индекс '+(k-1)+'.'],
  [squares,'int s = 0;\nfor(int i=1;i<=n;i++){\n  s += i*s;\n}\ncout << s;',2,'s += i*i;','Вместо квадрата получается произведение на накопитель. При s = 0 сумма навсегда останется нулевой.']
 ]:[
  ['Нужно точно прибавить '+x+' к целому из ввода, которое может превышать 10²⁰.', 's = input()\nn = float(s)\nprint(n + '+x+')',1,'n = int(s)','При таком порядке числа расстояние между соседними значениями float уже больше единицы. Читайте целое сразу через int.'],
  ['Выведите суммы соседних элементов списка a длины '+n+'.','n = len(a)\nfor i in range(n):\n    print(a[i] + a[i+1])',1,'for i in range(n-1):','При i = n − 1 попытка прочитать a[n] даст IndexError.'],
  ['Выведите элемент с порядковым номером '+k+'. Номера начинаются с единицы.','pos = '+k+'\nindex = pos\nprint(a[index])',1,'index = pos - 1','Номер '+k+' соответствует индексу '+(k-1)+'.'],
  [squares,'s = 0\nfor i in range(1, n+1):\n    s += i*s\nprint(s)',2,'s += i*i','Нужен квадрат счётчика. Нулевой накопитель в произведении обнулит каждый вклад.']
 ]
 const arraySum=kind===3&&rnd(0,1)
 if(arraySum)rows[3]=cpp?
 ['Найдите сумму всех элементов a.','int s = 0;\nfor(int i=0;i<'+n+';i++)\n  s += a[0];\ncout << s;',2,'s += a[i];','При каждом проходе берётся первый элемент. Нужен текущий индекс.']:
 ['Найдите сумму всех элементов a.','s = 0\nfor i in range(len(a)):\n    s += a[0]\nprint(s)',2,'s += a[i]','При каждом проходе берётся первый элемент. Нужен текущий индекс.']
 let [goal,src,line,a,r]=rows[kind]
 let tests,prefix=''
 if(kind===0){
  tests=cpp?[['3\n1000000000 999999999 999999998','2999999997'],['2\n17 5','22']]:
   ['100000000000000000003','9007199254740993'].map(v=>[v,String(BigInt(v)+BigInt(x))])
 }else if(kind===3&&!arraySum){
  prefix=cpp?'int n; cin >> n;':'n = int(input())'
  tests=[1,n].map(v=>[String(v),String(v*(v+1)*(2*v+1)/6)])
 }else{
  prefix=cpp?`vector<int> a(${n}); for(auto &v:a) cin >> v;`:'a = list(map(int, input().split()))'
  tests=[range(n,1),range(n).map(i=>7-3*i)].map(xs=>{
   const expected=kind===1?xs.slice(1).map((v,i)=>xs[i]+v).join(' '):kind===2?xs[k-1]:sum(xs)
   return [xs.join(' '),String(expected)]
  })
 }
 if(prefix){src=prefix+'\n'+src;line++}
 return {p:goal+'<p>Нажмите на ошибочную строку и исправьте её.</p>'+codeBlock(src),line,a,r,fix:true,src,tests}
}
function correctedSource(q,line,value){
 const lines=q.src.split('\n'),indent=lines[line].match(/^ */)[0]
 lines[line]=value.trim().split('\n').map(s=>indent+s).join('\n')
 return lines.join('\n')
}
function fixFeedback(q){
 return `<h2>Проверка не пройдена</h2><pre style="white-space:pre-wrap">${escapeText(q.failure.slice(0,500))}</pre>
 <b>Эталонное решение</b><pre class="syntax" style="white-space:pre-wrap">${highlight(correctedSource(q,q.line,q.a))}</pre>`
}
async function checkFix(q,value){
 if(q.selected==null||q.running)return
 const form=main.querySelector('form'),button=form.querySelector('.primary')
 const body=correctedSource(q,q.selected,value)
 const source=ui.lang==='C++'?cppTemplate.replace('    \n',()=>body+'\n'):body
 q.running=true
 const fields=form.closest('.exercise').querySelectorAll('button:not(.primary),textarea')
 for(const field of fields)field.disabled=true
 let result
 try{
  result=await runProgram(button,source,q.tests.map(([input])=>input+'\n'))
 }catch{
  if(button.isConnected)button.textContent='Повторить запуск'
 }finally{
  q.running=false
  for(const field of fields)field.disabled=false
 }
 if(!result||current!==q||!button.isConnected)return
 const clean=s=>s.trim().replace(/\s+/g,' ')
 const failed=result.error?-1:q.tests.findIndex(([,expected],i)=>clean(result.output[i])!==clean(expected))
 q.failure=result.error|| (failed<0?'':`Вход\n${q.tests[failed][0]}\nОжидалось\n${q.tests[failed][1]}\nПолучено\n${result.output[failed].trim()||'Нет вывода'}`)
 recordResult(!q.failure)
}
const pythonTricks=[
 ['a = [1, 2]\nb = a\nb += [3]\nprint(len(a))','3','Оба имени ссылаются на один изменяемый список.'],
 ['a = [1, 2]\nb = a\nb = b + [3]\nprint(len(a))','2','Оператор + создаёт новый список, прежний объект остаётся у a.'],
 ['a = [[0]] * 3\na[0][0] = 7\nprint(a[2][0])','7','Умножение повторяет ссылки на общий вложенный список.'],
 ['a = ([],)\na[0].append(4)\nprint(a[0][0])','4','Сам кортеж неизменяем, вложенный список можно менять.'],
 ['a = [1]\na += "23"\nprint(len(a))','3','Список расширяется символами итерируемой строки. Выражение a + "23" вызвало бы TypeError.'],
 ['print(-7 // 3)','-3','Целочисленное деление в Python округляет вниз.']
]
const cppTricks=[
 ['int x=4;\nint &y=x;\ny+=3;\ncout << x;',7,'Ссылка y обозначает тот же объект.'],
 ['vector<int> a{1,2,3};\nfor(auto x:a) x*=2;\ncout << a[1];',2,'Переменная цикла получает копию. Для изменения нужен auto&.'],
 ['vector<int> a{1,2,3};\nfor(auto &x:a) x*=2;\ncout << a[1];',4,'Ссылка меняет сам элемент.'],
 ['cout << -7 / 3;',-2,'Деление целых в C++ отбрасывает дробную часть к нулю.'],
 ['int x=5;\nauto f=[x](int y){return x+y;};\nx=10;\ncout << f(3);',8,'Захват по значению сохраняет копию x в момент создания лямбды.'],
 ['int x=1;\nif(false && ++x) x=8;\ncout << x;',1,'Правый операнд && не вычисляется, если левый ложен.']
]
courses.coding=[...bugTopics.map(([name,rule],i)=>[name,'',rule,()=>bugQuestion(i)]),
 ['Что выведет код?','','Следите за типами, порядком вычислений, копиями и ссылками. Запишите значения после каждой строки.',()=>{
  const [src,a,r]=pick(ui.lang==='Python'?pythonTricks:cppTricks)
  return task('Что выведет фрагмент?'+codeBlock(src),a,r)
 }],...programming]
const references={
 Python:{
 'Базовые функции':['range(2, 8, 2) → 2, 4, 6','enumerate("ab", 1) → пары (1, "a"), (2, "b")','zip(a, b) останавливается по кратчайшему аргументу','sorted(a) создаёт новый список, a.sort() меняет исходный','divmod(17, 5) → (3, 2)','sum([2, 3]) → 5','any([]) → False, all([]) → True'],
 'math  Целые числа':['isqrt(27) → 5 — точный целый корень вниз','gcd(12, 18) → 6 — НОД','lcm(12, 18) → 36 — НОК','factorial(5) → 120','comb(5, 2) → 10 — сочетания','perm(5, 2) → 20 — размещения'],
 'math  Округление и точность':['floor(-1.2) → -2','ceil(-1.2) → -1','trunc(-1.9) → -1','fsum([1e16, 1, -1e16]) → 1.0','isclose(0.1 + 0.2, 0.3) → True','isfinite(inf) → False','Для окрестности нуля укажите abs_tol, например 1e-9'],
 'math  Геометрия и степени':['hypot(3, 4) → 5.0','dist((0, 0), (3, 4)) → 5.0','radians(180) → π','degrees(pi / 2) → 90.0','sin, cos, tan принимают радианы','log2(8) → 3.0','sqrt(9) → 3.0','Для точной целой степени используйте ** вместо math.pow'],
 'collections и itertools':['Counter("aba")["a"] → 2','deque.popleft() удаляет и возвращает первый элемент','list(accumulate([1, 2, 3])) → [1, 3, 6]','combinations(a, 2) перебирает пары позиций без повторений']},
 'C++':{
 'Базовые функции':['std::min(a,b) и std::max(a,b) сравнивают два значения','std::swap(a,b) меняет значения местами','std::getline(cin,s) читает строку до перевода строки','После cin >> n используйте getline(cin >> ws,s), если начальные пробелы не важны'],
 '<algorithm>':['sort(a.begin(),a.end()) сортирует на месте','reverse(l,r) разворачивает полуинтервал [l,r)','lower_bound(l,r,x) ищет первый элемент ≥ x в отсортированном диапазоне','upper_bound(l,r,x) ищет первый элемент > x','Если ничего не найдено, результат равен r. Его нельзя разыменовывать.'],
 '<numeric>':['gcd(12,18) → 6 и lcm(12,18) → 36 доступны с C++17','accumulate(a.begin(),a.end(),0LL) суммирует в long long','iota(a.begin(),a.end(),1) записывает последовательные числа от 1'],
 '<cmath>':['sqrt(9) → 3','hypot(3,4) → 5','floor(-1.2) → -2','ceil(-1.2) → -1','round(-1.5) → -2','pow может округлять. При возведении целых в квадрат учитывайте тип произведения.'],
 'Контейнеры':['vector.at(i) проверяет границы, оператор [] требует допустимый индекс','push_back(x) добавляет элемент в конец','map.count(x) проверяет наличие ключа без вставки','priority_queue.top() по умолчанию возвращает наибольший элемент']}}
function library(){
 page('Справочник','<h1>'+ui.lang+'</h1><p>'+(ui.lang==='Python'?'Для примеров math используйте import math и префикс math. перед именем функции.':'Функции стандартной библиотеки приведены в пространстве имён std.')+'</p>'+Object.entries(references[ui.lang]).map(([name,lines])=>'<details><summary>'+escapeText(name)+'</summary>'+lines.map(x=>'<p>'+escapeText(x).split(/ [→—] /).join('<br>')+'</p>').join('')+'</details>').join(''))
}
