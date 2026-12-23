const arduinoLevels=['Авто','Базовый','Средний','Сложный']
function arduinoMenu(){
 return `<button class="row" onclick="projectMenu()">${icon('code')} Практикум <small>100 задач</small> ${icon('arrow')}</button><button class="row" onclick="openLab()">${icon('bot')} Симулятор Arduino ${icon('arrow')}</button>`
}
function chooseArduino(n){
 if(n>=19&&n<=28)return projectMenu(n-19)
 if(n===29){
  dialog.innerHTML='<h2>Ток и цепи</h2>'+arduinoLevels.map((name,i)=>`<button class="row" onclick="ui.arduinoLevel=${i};save();start(29,\'exam\')">${name} ${difficultyStars(i)} ${icon('arrow')}</button>`).join('')
  dialog.showModal();return
 }
 dialog.innerHTML='<h2>'+(n?titleOf(n):'Робототехника')+'</h2><div class="wrap levels">'+arduinoLevels.map((name,i)=>`<button aria-pressed="${(ui.arduinoLevel||0)===i}">${name}</button>`).join('')+'</div>'+
 ['Все форматы','Что произойдёт','Дополнить код','Подключить компонент','Написать скетч'].map((name,i)=>`<button class="row" onclick="start(${n},'${['exam','predict','complete','wire','build'][i]}')">${name} ${icon('arrow')}</button>`).join('')
 const buttons=dialog.querySelectorAll('.levels button')
 buttons.forEach((b,i)=>b.onclick=()=>{
  ui.arduinoLevel=i;save()
  buttons.forEach(x=>x.setAttribute('aria-pressed',x===b))
 })
 dialog.showModal()
}
const boardTopics=[
 ['Светодиод','pinMode задаёт режим вывода. digitalWrite подаёт HIGH или LOW. Светодиод через резистор на землю загорается при HIGH.','Сопоставьте номер вывода на схеме с аргументом функции.','Номер вывода и уровень сигнала — разные аргументы.'],
 ['Кнопка','INPUT_PULLUP включает внутреннюю подтяжку. Кнопка соединяет D2 с землёй.','Подставьте LOW при нажатии и HIGH при отпускании. Затем примените отрицание или сравнение.','Не считайте нажатие единицей при внутренней подтяжке.'],
 ['Яркость и ШИМ','analogRead(A0) возвращает целое от 0 до 1023. analogWrite на ШИМ-выводе принимает 0…255.','Разделите показание на 4 или пересчитайте диапазон функцией map. Целочисленное деление отбрасывает дробную часть.','Деление на 4 и map из 0…1023 в 0…255 иногда дают разные результаты.'],
 ['Таймер','millis() возвращает время с запуска в миллисекундах. delay приостанавливает скетч.','Разделите время на длину интервала. Остаток от деления номера интервала на два чередует состояния.','Длительность одного состояния и период мигания отличаются вдвое.'],
 ['Сервопривод','Servo.attach задаёт сигнальный вывод. write принимает угол в градусах.','Для диапазона от a до b вычислите a + x × (b − a) / 1023. Дробную часть частного отбросьте к нулю.','map не ограничивает выход за пределами входного интервала. Для ограничения есть constrain.'],
 ['Управление по датчику','Пороговое управление сравнивает сигнал с уставкой. Несколько условий связывают операторами && и ||.','Проверьте значения до порога, на границе и после неё для обоих состояний кнопки.','Сравнения > и >= различаются на самом пороге.'],
 ['Встречные огни','Два выхода переключаются в противофазе.','Найдите номер интервала через millis() и целочисленное деление.','У пары разные состояния даже в момент переключения.'],
 ['Светофор','У каждого сигнала свой интервал в общем цикле.','Вычислите остаток времени по периоду и сравните с границами фаз.','В точке смены работает уже следующая фаза.'],
 ['Бегущий огонь','Номер активной лампы равен номеру шага по модулю количества ламп.','Заведите массив выводов и перебирайте его в цикле.','Индекс массива начинается с нуля.'],
 ['Логика кнопок','Нажатая кнопка с подтяжкой даёт LOW.','Сначала переведите уровни в признаки нажатия, затем примените логические операции.','Исключающее ИЛИ ложно, когда нажаты обе кнопки.'],
 ['Пульт','У каждой клавиши свой выход.','Запишите для каждого выхода условие включения и проверьте одновременные нажатия.','Независимые выходы нельзя объединять в цепочку else if.'],
 ['Шкала уровня','Каждый пройденный порог зажигает очередную лампу.','Сравните измерение с возрастающими порогами.','На верхнем уровне горят все пройденные ступени.'],
 ['Два канала ШИМ','Каждый канал управляет своей яркостью от 0 до 255.','Сначала переведите оба значения из шкалы АЦП.','Инвертируйте значение после деления на четыре.'],
 ['Баланс датчиков','Разность показаний задаёт направление отклонения.','Сравните разность с допуском в обе стороны.','Внутри зоны нечувствительности оба выхода погашены.'],
 ['Парные приводы','Два объекта Servo получают независимые команды.','Вычислите угол каждого привода, затем учтите зеркальную установку.','Для отражения вычтите угол из 180.'],
 ['Двоичный индикатор','Каждый выход представляет один разряд числа.','Сдвиньте число вправо на номер разряда и выделите младший бит.','Младший разряд имеет вес 1.'],
 ['Голосование','Сумма логических значений равна числу нажатий.','Проверьте все восемь комбинаций трёх входов.','Различайте «не менее» и «ровно».'],
 ['Робот-манипулятор','Для каждой оси нужны свой привод и свой источник команды.','Отдельно проверьте углы осей и условие блокировки.','При блокировке явно задайте нейтральное положение.']
]
const pinGroups={button:[2,4,7],pot:[14,15,16],led:[3,5,6,9,10,11],servo:[8,12,13]}
const pinLabel=p=>p>=14?'A'+(p-14):'D'+p
const device=p=>Object.keys(pinGroups).find(k=>pinGroups[k].includes(p))
const boardInputs=[14,15,16,2,4,7]
const outputsOf=c=>c.pins.filter(p=>!boardInputs.includes(p))
const inputLabel=(c,values)=>boardInputs.map((p,i)=>c.pins.includes(p)?pinLabel(p)+(i<3?' = '+values[i]:values[i]?' нажата':' отпущена'):'').filter(Boolean).join(', ')
function sketchFor(pins,body){
 const servos=pins.filter(p=>device(p)==='servo')
 const top=servos.length?'#include <Servo.h>\n'+servos.map(p=>'Servo s'+p+';').join('\n')+'\n':''
 const setup=pins.map(p=>({button:`pinMode(${p}, INPUT_PULLUP);`,led:`pinMode(${p}, OUTPUT);`,servo:`s${p}.attach(${p});`})[device(p)]).filter(Boolean)
 return top+'void setup() {\n  '+setup.join('\n  ')+'\n}\n\nvoid loop() {\n  '+body.join('\n  ')+'\n}'
}
function multiCircuit(n,level,preset=false){
 const scale=level+1,step=preset?300:pick([150,200,250,300,400]),cut=preset?60:rnd(2,9)*10
 const lamps=preset?[3,5,6,9]:shuffle([3,5,6,9,10,11])
 const keys=[2,4,7],axes=[8,12,13]
 let cutoffs=[],pins,body,target,expected,duration=0
 const names=ps=>ps.map(pinLabel).join(', ')
 const digital=expr=>outs.map((p,i)=>`digitalWrite(${p}, ${expr(i)});`)
 const outs=lamps.slice(0,({7:2,8:3,9:scale,10:1,11:Math.min(3,scale),12:scale,13:2,14:2,16:scale,17:1})[n]||0)
 const on=condition=>condition?255:0
 const deg=v=>Math.floor(v*180/1023)
 const ordered=names(outs)
 if(n===7){
  pins=outs
  const k=level+1
  duration=step*k*2
  target=`Чередуйте ${ordered}. Первый горит ${step} мс, второй ${step*level} мс. Начните с первого.`
  body=[`bool first = millis() / ${step} % ${k} == 0;`,...digital(i=>i?'!first':'first')]
  expected=(_,t)=>[on(t% (step*k)<step),on(t%(step*k)>=step)]
 }else if(n===8){
  pins=outs
  const r=step*level,g=step*(level+1),period=r+g+step
  duration=period+step
  target=`Повторяйте цикл по порядку ${ordered}. Длительности ${r}, ${step} и ${g} мс. В каждый момент горит один сигнал.`
  body=[`int t = millis() % ${period};`,...digital(i=>[`t < ${r}`,`t >= ${r} && t < ${r+step}`,`t >= ${r+step}`][i])]
  expected=(_,t)=>outs.map((_,i)=>on(i===(t%period<r?0:t%period<r+step?1:2)))
 }else if(n===9){
  pins=outs
  duration=step*scale*2
  target=`Зажигайте по одной лампе в порядке ${ordered}. Через каждые ${step} мс переходите к следующей, после последней вернитесь к первой.`
  body=[`int pins[] = {${outs.join(', ')}};`,`int pos = millis() / ${step} % ${scale};`,`for (int i=0; i<${scale}; i++)`,'  digitalWrite(pins[i], i == pos);']
  expected=(_,t)=>outs.map((_,i)=>on(i===Math.floor(t/step)%scale))
 }else if(n===10){
  pins=[2,4,...outs]
  target=`Включайте ${ordered}, когда нажаты ${['обе кнопки','хотя бы одна из кнопок','ровно одна из кнопок'][level-1]}.`
  body=['bool a = !digitalRead(2);','bool b = !digitalRead(4);',...digital(()=>['a && b','a || b','a != b'][level-1])]
  expected=([,,,a,b])=>[on([a&&b,a||b,a!==b][level-1])]
 }else if(n===11){
  const k=outs.length
  pins=[...keys.slice(0,k),...outs]
  target=`Кнопки ${names(keys.slice(0,k))} управляют выходами ${ordered} соответственно. ${level===3?'Лампа горит, только если нажата её кнопка и отпущена следующая по кругу.':'Лампа горит, пока нажата её кнопка.'}`
  body=digital(i=>`!digitalRead(${keys[i]})`+(level===3?` && digitalRead(${keys[(i+1)%k]})`:''))
  expected=v=>outs.map((_,i)=>on(v[3+i]&&(level!==3||!v[3+(i+1)%k])))
 }else if(n===12){
  pins=[14,...outs]
  const limits=outs.map((_,i)=>Math.floor(1024*(i+1)/(scale+1))+cut-50)
  target=`Для выходов ${ordered} пороги A0 равны ${limits.join(', ')} соответственно. Каждый выход включён при достижении своего порога и выше.`
  body=['int x = analogRead(A0);',...digital(i=>'x >= '+limits[i])]
  expected=([x])=>limits.map(k=>on(x>=k))
  cutoffs=limits
 }else if(n===13){
  pins=[14,15,...outs]
  target=`Яркости ${ordered} задаются целыми частями A0 / 4 и A1 / 4. ${['','Вторую яркость вычтите из 255.','Большую яркость подайте на первый выход, меньшую на второй.'][level-1]}`
  body=['int a = analogRead(A0) / 4;','int b = analogRead(A1) / 4;',...outs.map((p,i)=>`analogWrite(${p}, ${[['a','b'],['a','255-b'],['max(a,b)','min(a,b)']][level-1][i]});`)]
  expected=([x,y])=>[[x>>2,y>>2],[x>>2,255-(y>>2)],[Math.max(x,y)>>2,Math.min(x,y)>>2]][level-1]
 }else if(n===14){
  pins=[14,15,...outs]
  const d=level===1?0:cut*level
  target=`Если A0 больше A1 более чем на ${d}, включите первый выход из пары ${ordered}. При обратном перевесе включите второй. Иначе погасите оба.`
  body=['int delta = analogRead(A0) - analogRead(A1);',...digital(i=>(i?'-':'')+'delta > '+d)]
  expected=([x,y])=>[on(x-y>d),on(y-x>d)]
  cutoffs=[d]
 }else if(n===15||n===18){
  const dual=n===18||level===3,lock=n===18&&level>=2
  pins=[14,...dual?[15]:[],...lock?[2]:[],8,12]
  const mirror=n===15?level===2:level===3
  target=`Переведите ${dual?'A0 и A1':'A0'} из 0…1023 в 0…180° с округлением вниз для D8 и D12 ${dual?'соответственно':'одновременно'}.${mirror?' Для D12 вычтите угол из 180°.':''}${lock?' При нажатии D2 обе оси встают на 90°.':''}`
  body=axes.slice(0,2).map((p,i)=>`s${p}.write(${lock?'!digitalRead(2) ? 90 : ':''}${i&&mirror?'180 - ':''}map(analogRead(A${dual?i:0}), 0, 1023, 0, 180));`)
  expected=([x,y,,b])=>lock&&b?[90,90]:[deg(x),mirror?180-deg(dual?y:x):deg(dual?y:x)]
 }else if(n===16){
  pins=[14,...outs]
  const divisor=1024>>scale
  target=`Разделите A0 на ${divisor} нацело. Выведите двоичные разряды результата на ${ordered} от младшего к старшему.`
  body=['int x = analogRead(A0) / '+divisor+';',...digital(i=>`(x >> ${i}) & 1`)]
  expected=([x])=>outs.map((_,i)=>on((Math.floor(x/divisor)>>i)&1))
  cutoffs=range(scale).map(i=>divisor*(1<<i))
 }else{
  pins=[...keys,...outs]
  target=`Включайте ${ordered}, когда нажаты ${['все три кнопки','не менее двух кнопок','ровно две кнопки'][level-1]}.`
  body=['int votes = !digitalRead(2) + !digitalRead(4) + !digitalRead(7);',...digital(()=>['votes == 3','votes >= 2','votes == 2'][level-1])]
  expected=([,,,a,b,c])=>[on([a+b+c===3,a+b+c>=2,a+b+c===2][level-1])]
 }
 return {pins,n,level,step,duration,target,expected,cutoffs,sketch:sketchFor(pins,body),skeleton:sketchFor(pins,['']).slice(0,-2)}
}
courses.arduino=boardTopics.map(([name,rule],i)=>[name,'',rule,()=>arduinoQuestion(i+1,'predict')])
guides.arduino=boardTopics.map(t=>t.slice(2).join('|'))

function circuit(n,level,pin=pick([3,5,6,9,10,11])){
 const step=pick([100,150,200,250,300]),cut=rnd(2,8)*100
 const low=rnd(1,5)*5,high=180-low
 const pot=[3,5,6].includes(n)||n===2&&level===3
 const button=n===2||n===6&&level>1
 const led=n!==5||level===3,servo=n===5||n===6&&level===3
 const pwm=n===3||n===6&&level===3
 const pressed=pick([0,1]),x=rnd(0,1023),t=step*rnd(0,8)
 const setup=[led&&`pinMode(${pin}, OUTPUT);`,button&&'pinMode(2, INPUT_PULLUP);',servo&&'arm.attach(8);'].filter(Boolean).join('\n  ')
 let target,expr,evaluate
 if(n===1){
  const a=rnd(1,15),b=rnd(1,15)
  expr=[pick(['HIGH','LOW']),a+' > '+b,`(${a} + ${b}) % 2`][level-1]
  target=[expr==='HIGH'?'Включите светодиод.':'Установите LOW на выводе светодиода.',`Включите светодиод, если ${a} больше ${b}. Иначе выключите.`,`Включите светодиод, если сумма ${a} и ${b} нечётна. Иначе выключите.`][level-1]
  evaluate=()=>255*Number([expr==='HIGH',a>b,(a+b)%2][level-1])
 }else if(n===2){
  expr=['!digitalRead(2)','digitalRead(2)','!digitalRead(2) && analogRead(A0) >= '+cut][level-1]
  target='Светодиод горит только когда кнопка '+(level===2?'отпущена':'нажата')+(level===3?' и A0 не меньше '+cut:'')+'.'
  evaluate=(v,b)=>255*Number(level===2?!b:b&&(level===1||v>=cut))
 }else if(n===3){
  expr=['analogRead(A0) / 4','255 - analogRead(A0) / 4','map(analogRead(A0), 0, 1023, 0, 255)'][level-1]
  target=['Подайте на светодиод целую часть A0 / 4.','Вычтите целую часть A0 / 4 из 255 и задайте эту яркость.','Линейно переведите A0 из 0…1023 в 0…255 с округлением вниз.'][level-1]
  evaluate=v=>[v>>2,255-(v>>2),Math.floor(v*255/1023)][level-1]
 }else if(n===4){
  const k=level===3?3:2
  expr=level===1?'millis() >= '+step:`millis() / ${step} % ${k} == 0`
  target=level===1?`Включите светодиод с ${step} мс навсегда.`:`С запуска повторяйте цикл. Светодиод горит ${step} мс и погашен ${step*(k-1)} мс.`
  evaluate=(v,b,ms)=>255*Number(level===1?ms>=step:Math.floor(ms/step)%k===0)
 }else if(n===5){
  expr=['analogRead(A0) / 6',`map(analogRead(A0), 0, 1023, ${low}, ${high})`,`constrain(analogRead(A0) / 5, ${low}, ${high})`][level-1]
  target=['Угол равен целой части A0 / 6.',`Переведите A0 из 0…1023 в ${low}…${high}° функцией map.`,`Ограничьте целую часть A0 / 5 диапазоном ${low}…${high}°. Включайте светодиод при A0 ≥ ${cut}.`][level-1]
  evaluate=v=>[Math.floor(v/6),low+Math.floor(v*(high-low)/1023),Math.min(high,Math.max(low,Math.floor(v/5)))][level-1]
 }else{
  expr=['analogRead(A0) >= '+cut,'!digitalRead(2) && analogRead(A0) < '+cut,'digitalRead(2) ? 0 : analogRead(A0) / 4'][level-1]
  target=[`Включайте светодиод при A0 ≥ ${cut}.`,`Включайте светодиод только при нажатой кнопке и A0 < ${cut}.`,`Пока кнопка нажата, яркость равна целой части A0 / 4, иначе нулю. Поверните привод на 90° при A0 ≥ ${cut}, иначе на 0°.`][level-1]
  evaluate=(v,b)=>level===3?(b?v>>2:0):255*Number(level===1?v>=cut:b&&v<cut)
 }
 const command=n===5?'arm.write(':(pwm?'analogWrite(':'digitalWrite(')+pin+', '
 const extra=n===5&&led?`\n  digitalWrite(${pin}, analogRead(A0) >= ${cut});`:n===6&&servo?`\n  arm.write(analogRead(A0) >= ${cut} ? 90 : 0);`:''
 const skeleton=(servo?'#include <Servo.h>\nServo arm;\n':'')+'void setup() {\n  '+setup+'\n}\n\nvoid loop() {\n  '
 const sketch=skeleton+command+expr+');'+extra+'\n}'
 const pins=[button&&2,pot&&14,led&&pin,servo&&8].filter(Boolean)
 const expected=([v,,,b],ms)=>pins.filter(p=>p!==2&&p!==14).map(p=>p===8&&n===6?90*Number(v>=cut):p!==8&&n===5?255*Number(v>=cut):evaluate(v,b,ms))
 return {pins,expected,duration:n===4?step*4:0,cutoffs:[cut],n,level,pin,led,button,pot,servo,pwm,pressed,x,t,cut,step,target,sketch,skeleton,expr,command,evaluate}
}

function arduinoQuestion(n,format,level){
 const recent=progress().stats[n]?.recent||[]
 level||=ui.arduinoLevel||(sum(recent)>=4?3:sum(recent)>=2?2:1)
 if(format==='exam')format=pick(race||plan?['predict','complete','wire']:['predict','complete','wire','build'])
 if(n===29)return electricalTask(level)
 if(n>=19){
  if(race)return arduinoQuestion(rnd(1,18),'predict',level)
  if(format.startsWith('project'))return projectQuestion(Number(format.slice(7)))
  if(!group&&!plan&&format!=='build')return arduinoQuestion(rnd(1,18),format,level)
  return projectQuestion((n-19)*10+rnd(0,9))
 }
 const c=n>6?multiCircuit(n,level):circuit(n,level)
 const q={n,level,hint:'Arduino',r:boardTopics[n-1][1]}
 if(format==='wire'){
  const p=pick(c.pins),pin=pinLabel(p)
  const pins=(p>=14?['A0','A1','A2','A3']:range(12,2).map(pinLabel)).filter(x=>x!==pin)
  q.a=pin
  q.choices=shuffle([pin,...shuffle(pins).slice(0,level)])
  q.p='Какой вывод пропущен на схеме? Порядок одинаковых компонентов совпадает с порядком их первого использования в коде.'+boardSVG(c,pin)+codeBlock(c.sketch)
  q.r='Пропущен вывод '+pin+'. '+q.r
  return q
 }
 const diagram=boardSVG(c)
 if(format==='build'){
  return {...q,sketch:c,p:escapeText(c.target),a:c.sketch,r:q.r+'\n'+c.target}
 }
 if(format==='complete'){
  const tokens=c.sketch.match(/\b(?:analogRead|analogWrite|digitalRead|digitalWrite|INPUT_PULLUP|OUTPUT|pinMode|map|millis|constrain|attach|write)\b/g)
  const name=pick(tokens)
  const pin=c.led&&rnd(0,3)===0
  q.a=pin?String(c.pin):name
  const code=pin?c.sketch.replaceAll('('+c.pin+',','(___,'):c.sketch.replaceAll(name+'(', '___(').replace(', '+name+');',', ___);')
  q.p=c.target+diagram+'Вставьте '+(pin?'номер вывода светодиода':'имя функции или константы')+' вместо ___.'+codeBlock(code)
  q.fragment=true
  q.accept=s=>s.trim()===q.a
  q.r+=' В пропуске требуется '+q.a+'.'
  return q
 }
 if(n>6){
  const values=[rnd(0,1023),rnd(0,1023),0,rnd(0,1),rnd(0,1),rnd(0,1)]
  const t=c.duration?rnd(0,c.duration/50)*50:0
  const i=rnd(0,outputsOf(c).length-1),pin=outputsOf(c)[i],binary=device(pin)==='led'&&n!==13
  const v=c.expected(values,t)[i]
  const input=c.duration?'Время '+t+' мс':inputLabel(c,values)
  q.p=input+diagram+(binary?'Что произойдёт на ':n===13?'Какое значение ШИМ получит ':'Какой угол задан на ')+pinLabel(pin)+'?'+codeBlock(c.sketch)
  if(binary)q.choices=['Горит','Не горит']
  q.a=binary?q.choices[v?0:1]:String(v)
  q.r+=' '+c.target+' '+input+'. '+pinLabel(pin)+' '+q.a+'.'
  return q
 }
 const result=c.evaluate(c.x,c.pressed,c.t)
 const binary=!c.pwm&&n!==5
 const serial=n!==5&&rnd(0,2)===0
 const code=serial?c.sketch.replace('void setup() {','void setup() {\n  Serial.begin(9600);').replace(c.command,'Serial.println('):c.sketch
 const input=[c.button&&(c.pressed?'Кнопка нажата.':'Кнопка отпущена.'),c.pot&&'A0 = '+c.x+'.',n===4&&'Время '+c.t+' мс.'].filter(Boolean).join(' ')
 q.p=input+diagram+(serial?'Что напечатает Serial за один проход loop()?':n===5?'На какой угол повернётся привод?':binary?'Что произойдёт со светодиодом?':'Какое значение ШИМ получит светодиод?')+codeBlock(code)
 q.a=String(binary?Number(result>0):result)
 if(binary&&!serial){
  q.choices=['Горит','Не горит']
  q.a=q.choices[result?0:1]
 }
 q.r+=`\n${input} Выражение ${c.expr} даёт ${binary?Number(result>0):result}.`
 return q
}

function boardSVG(c,missing,live=false){
 const drawings=[
  [c.button,'D2','Кнопка',27,`
   <path d="M215 27h60m-60 34h60" stroke="#84795c" stroke-width="5"/>
   <path d="M275 61H326"/>
   <g ${live?'class="switch" role="button" aria-label="Кнопка" tabindex="0"':''}>
    <rect x="218" y="16" width="54" height="56" rx="8" fill="#242421"/>
    <rect x="218" y="13" width="54" height="55" rx="8" fill="#fffdf3"/>
    <path d="M225 21h40M225 60h40" stroke="#9d9781" stroke-width="2"/>
    <circle cx="245" cy="42" r="15" fill="#242421"/>
    <circle class="cap" cx="245" cy="38" r="15" fill="#fa8f86"/>
   </g>
   <text x="192" y="20">1</text><text x="282" y="31">2</text>
   <text x="201" y="65">3</text><text x="282" y="54">4</text>`],
  [c.pot,'A0','Регулятор',76,`
   <path d="M229 52H178" stroke="#ad3837"/><text x="153" y="56">5V</text>
   <path d="M261 52H326"/>
   <path d="M229 52V34m16 42V34m16 18V34" stroke="#726b58" stroke-width="5"/>
   <rect x="219" y="12" width="52" height="31" rx="6" fill="#9dccfc"/>
   <g class="knob" transform="translate(245 25)">
    <circle r="28" fill="transparent" stroke="none"/>
    <circle r="20" fill="#cfe6fc"/><circle r="15" fill="#fffdf3"/><path class="dial" d="M0 -3V-12" stroke-width="3"/>
   </g>
   ${live?'<text x="301" y="28" text-anchor="middle" class="reading"></text>':''}
   <text x="207" y="45">1</text><text x="251" y="77">2</text><text x="277" y="45">3</text>`],
  [c.led,'D'+c.pin,'LED',76,`
   <path d="M237 39V76M253 39V57" stroke="#726b58" stroke-width="4"/>
   <path d="M253 57H326"/>
   <g class="bulb"><rect x="216" y="-3" width="58" height="55" fill="transparent" stroke="none"/>
   <path class="lamp" d="M226 41V24a19 19 0 0 1 38 0v17Z" fill="#bce7c8"/>
   <path d="M237 40V29h5m5-5h10v7l-4 4v5" stroke="#416753" fill="#698575" stroke-width="1.5"/>
   <path d="M232 24q0-8 7-11" stroke="white" stroke-width="3"/>
   <path d="M223 38h41v7h-41q-4-4 0-7Z" fill="#e1f3df"/>
   <path class="rays" d="M218 17l-7-5m6 15h-9m64-10 7-5m-6 15h9" opacity="0"/></g>
   <g transform="translate(15 0)"><rect x="139" y="69" width="49" height="14" rx="6" fill="#fff5d8"/>
   <path d="M149 70v12m9-12v12" stroke="#ed842e" stroke-width="5"/>
   <path d="M167 70v12" stroke="#724933" stroke-width="5"/>
   <path d="M180 70v12" stroke="#be9529" stroke-width="3"/>
   <text x="142" y="60">330 Ω</text></g>
   <text x="206" y="68">A +</text><text x="276" y="49">K −</text>`],
  [c.servo,'D8','Серво',22,`
   <path d="M202 22h12M202 43h12M202 64h12" stroke-width="6"/>
   <path d="M202 43H182" stroke="#ad3837"/><text x="154" y="47">5V</text>
   <path d="M202 64H165v18H326"/>
   <rect x="214" y="10" width="77" height="66" rx="9" fill="#91bdf8"/>
   <rect x="214" y="10" width="22" height="66" rx="6" fill="#fffdf3"/>
   <text x="220" y="27">S</text><text x="219" y="48">+</text><text x="219" y="69">−</text>
   <g class="rotor" transform="translate(263 43)"><circle r="28" fill="transparent" stroke="none"/><circle r="19" fill="#cfe6fc"/><g class="arm">
    <rect x="-7" y="-6" width="32" height="12" rx="6" fill="#fffdf3"/><circle r="2" fill="#242421"/>
    <path d="M10 0h1m6 0h1"/></g></g>${live?'<text class="angle" x="307" y="49" text-anchor="middle"></text>':''}`]
 ]
 const parts=c.pins.map(p=>{
  const drawing=drawings[['button','pot','led','servo'].indexOf(device(p))]
  return [true,pinLabel(p),...drawing.slice(2)]
 })
 const contacts={'Кнопка':[61,215],'Регулятор':[52,245],'LED':[57,237],'Серво':[82,202]}
 const h=Math.max(170,parts.length*94+36),top=(h-30-parts.length*94)/2
 const height=Math.max(146,parts.length*17+42),offset=Math.round((h-height)/2)
 const spacing=Math.min(23,(height-44)/Math.max(1,parts.length-1))
 const name=parts.map(([,pin,label])=>label+' '+(missing===pin?'не подключено':pin)).join(', ')
 return `<svg class="board" viewBox="0 0 340 ${h}" role="${live?'group':'img'}" aria-label="${name}">
 <g stroke="#242421" stroke-width="2.4" fill="none">
 <g transform="translate(0 ${offset})">\n <rect x="6" y="8" width="97" height="${height-4}" rx="14" fill="#242421"/>
 <rect x="6" y="4" width="97" height="${height-4}" rx="14" fill="#bcb1f8"/>
 <text x="15" y="27" font-size="16" font-weight="850">UNO</text>
 <rect x="1" y="40" width="29" height="24" rx="4" fill="#fffdf3"/>
 <path d="M7 46v12m7-12v12"/>
 <g transform="translate(0 ${height/2+3})">
 <path d="M17 0h30m-30 8h30m-30 8h30m-30 8h30" stroke-width="3"/>
 <rect x="22" y="-6" width="20" height="36" rx="4" fill="#242421"/>
 <circle cx="28" r="2.5" fill="#fffdf3" stroke="none"/></g>
 <circle cx="23" cy="${height-17}" r="5" fill="#91e1ac"/>
 <circle cx="91" cy="${height-17}" r="5" fill="#fffdf3"/>
 <text x="80" y="${height-12}" text-anchor="end">GND</text>
 </g>
 <path d="M326 ${top+contacts[parts[0][2]][0]}V${h-20}H109V${offset+height-17}H96"/>
 ${parts.map(([,pin,label,y,part],i)=>{
  const [ground,end]=contacts[label]
  const row=top+i*94
  const dy=offset+(height-17)/2+(i-(parts.length-1)/2)*spacing-row
  const ledIndex=c.pins.filter(p=>device(p)==='led').indexOf(c.pins[i])
  const hue=ledIndex<0?'':c.n===8?[4,45,144][ledIndex]:[146,202,5,45,280,178][ledIndex]
  return `<g data-pin="${pin}" data-hue="${hue}" transform="translate(0 ${row})">
   <path d="M91 ${dy}H105C131 ${dy} 127 ${y} 155 ${y}H${end}" stroke="#4b4095" stroke-width="2.6" stroke-dasharray="${pin===missing?'5 7':'none'}"/>
   <g class="terminal"><circle cx="91" cy="${dy}" r="5" fill="#fffdf3"/>
   <text x="80" y="${dy+5}" text-anchor="end">${pin===missing?'?':pinGroups.led.includes(c.pins[i])?'~'+pin:pin}</text></g>
   ${label==='LED'?part.replace('#bce7c8',`hsl(${hue} 52% 82%)`):part}<circle cx="326"  cy="${ground}" r="3" fill="#242421"/></g>`
 }).join('')}</g></svg>`
}
const labStyles=document.createElement('style')
labStyles.textContent=`
.levels{display:flex;flex-wrap:wrap;gap:4px}
.levels button{flex:auto;font-size:.88rem;padding:.45rem .6rem;border-radius:14px}
.levels [aria-pressed=true],.labHost [aria-pressed=true]{background:#ffe287;color:#242421}
.board{display:block;width:100%;height:auto;max-width:440px;margin:12px auto;font:700 13px system-ui;stroke:none;fill:none;background:#ffe287;border-radius:24px;padding:8px;letter-spacing:-.3px}
.board text{stroke:none;fill:#242421}
.sim .board{user-select:none;-webkit-user-select:none}
.sim .board [role=slider]{cursor:grab;touch-action:none}
.sim .board [role=slider]:active{cursor:grabbing}
.sim .board [aria-disabled=true]{cursor:default;touch-action:pan-y}
.sim .board [role=button]{cursor:pointer;touch-action:manipulation}
.sim .board :focus-visible{outline:2px solid #4b4095;outline-offset:2px}
.board .reading,.board .angle{font-size:12px;font-variant-numeric:tabular-nums}
.board .switch{cursor:pointer;touch-action:manipulation}
.board .switch[aria-pressed=true] .cap{transform:translateY(3px);fill:#90dfae}
.labHost{width:100%;max-width:580px;margin:auto;text-align:left}
.labHost .sim{background:#ffe287;border-radius:24px;color:#242421;padding:12px 14px}
.sim .board{padding:0;margin:6px auto}
.sim .between{flex-wrap:wrap;scroll-margin-top:12px}.sim .verify,.sim .run{scroll-margin:20px}
.sim .preset,.sim .run,.sim .verify{display:flex;align-items:center;gap:6px;padding:0;background:none;font-weight:750;letter-spacing:-.04em}
.sim .preset{font-size:clamp(1.05rem,5vw,1.35rem)}
.sim .preset svg{width:18px;stroke-width:2.6}
.sim .run,.sim .verify{background:#242421;color:#fffdf3;border-radius:24px;padding:0 16px;font-size:.94rem;justify-content:center}
.sim .run:before{content:'';border:6px solid transparent;border-left:9px solid;width:0;margin-right:-4px}
.sim .run.busy:before{border:5px solid;border-radius:2px;margin:0}
.sim .verify{background:#fffaf0;color:#242421}
.sim output{display:block;font-variant-numeric:tabular-nums;font-weight:600;font-size:.87rem}
.sim output:empty{display:none}
.labHost .serial{white-space:pre-wrap;max-height:160px;overflow:auto;text-align:left}
.labHost .serial:empty{display:none}
.labHost .codeHead{margin:10px 0 4px;display:flex;align-items:center;gap:4px}
.codeHead b{margin-right:auto;font-size:1.16rem}
.labHost summary{padding:12px 0;font-weight:650}
.labHost .editbar{border:0;border-top:1px solid var(--soft)}
.freeLab{padding-top:calc(12px + env(safe-area-inset-top))}
.freeLab .sim .between{gap:2px;flex-wrap:nowrap}
.freeLab .sim .icon{margin-left:-10px}
.freeLab .sim .preset{margin-right:auto;min-width:0}
.freeLab .sim .run{flex-shrink:0}
.freeLab .preset span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.freeLab .preset svg{flex:none}
.labHost .meter{display:block;min-height:1.55em;font-variant-numeric:tabular-nums}
.labHost .monitor{position:fixed;bottom:calc(78px + env(safe-area-inset-bottom));right:5%;z-index:5;max-width:90vw;background:var(--panel);box-shadow:0 6px 24px #0002;padding:0 12px;border-radius:16px}
.monitor pre{max-height:22dvh;overflow:auto;white-space:pre-wrap}
.freeLab .sim:has(.editParts) .preset{font-size:clamp(.87rem,4vw,1.08rem);gap:2px}
.freeLab .sim:has(.editParts) .run{padding:0 10px}
@media(max-width:365px){.freeLab .sim:has(.editParts) .preset span{white-space:normal;line-height:1.08;text-align:left}}
.fixedPreset{position:sticky;top:0;background:var(--panel)!important;z-index:2}.sim output[hidden]{display:none}.sim output{display:flex;flex-wrap:wrap;gap:4px 12px}
.sim output span{white-space:nowrap}
@media(max-width:365px){.freeLab .sim .preset{font-size:.93rem;gap:2px}.freeLab .sim .run{padding:0 10px}}
.labHost .editor{border-radius:20px;display:flex;flex-direction:column-reverse}
.labHost .pad pre,.labHost .pad textarea{white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal;padding:14px 10px 14px 36px;font-size:clamp(.77rem,3.55vw,.9rem);grid-column:1/-1}
.labHost .pad pre{counter-reset:sketchLine}
.labHost .pad pre>span{display:block;position:relative;min-height:1.6em}
.labHost .pad pre>span:before{counter-increment:sketchLine;content:counter(sketchLine);color:var(--dim);position:absolute;left:-32px;width:22px;text-align:right;font-size:.85em}
.labHost .numbers{display:none}
@media(max-width:365px){.sim .run,.sim .verify{padding:0 11px;font-size:.86rem}.labHost .sim{padding:10px}}
`
document.head.append(labStyles)

// The simulated board samples outputs at delays and loop boundaries, not at CPU-cycle resolution.
function arduinoSource(code,pins,c={}){
 const values=pins.map(p=>device(p)==='servo'?`angle[${p}]`:`mode[${p}]==OUTPUT?pwm[${p}]:-1`)

 const blocks=c.blocks||(c.project?[c]:[])
 const cap=blocks.find(b=>b.kind==='cap')
 values.unshift(...blocks.map((_,i)=>`sample${i}()`))
 return `#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <algorithm>
using std::min;
using std::max;
using byte=unsigned char;
using boolean=bool;
constexpr int LOW=0,HIGH=1,INPUT=0,OUTPUT=1,INPUT_PULLUP=2,A0=14,A1=15,A2=16,LED_BUILTIN=13;
namespace board {
 int adc[3],pressed[20],mode[20],pwm[20],angle[20],frames;
 int live;
 double voltage;
 unsigned long ms;
 ${blocks.map((_,i)=>`int sample${i}();`).join(' ')}
 bool valid(int p){return p>=0&&p<20;}
 void frame(){
   if(live||frames++<1300) printf("\\036%lu${' %d'.repeat(values.length)}\\037",ms,${values.join(',')});
 }
}
void pinMode(int p,int m){if(board::valid(p))board::mode[p]=m;}
int digitalRead(int p){
 if(!board::valid(p))return LOW;
 if(board::mode[p]==OUTPUT)return board::pwm[p]>=128;
 if(board::pressed[p])return LOW;
 return board::mode[p]==INPUT_PULLUP;
}
void digitalWrite(int p,int x){
 if(board::valid(p)){
   if(board::mode[p]==OUTPUT)board::pwm[p]=x?255:0;
   else pinMode(p,x?INPUT_PULLUP:INPUT);
 }
}
int analogRead(int p){if(p>=A0)p-=A0;return p>=0&&p<3?board::adc[p]:0;}
long constrain(long x,long a,long b){return x<a?a:x>b?b:x;}
void analogWrite(int p,int x){
 if(!board::valid(p))return;
 pinMode(p,OUTPUT);
 if(p==3||p==5||p==6||p==9||p==10||p==11)board::pwm[p]=constrain(x,0,255);
 else digitalWrite(p,x>=128);
}
long map(long x,long a,long b,long c,long d){return (x-a)*(d-c)/(b-a)+c;}
unsigned long millis(){return board::ms;}
void delay(unsigned long ms){
 board::frame();
 ${cap?`double goal=digitalRead(${cap.ports?.[0]??3})?1023:0;board::voltage=goal+(board::voltage-goal)*exp(-double(ms)/1000);board::adc[1]=int(board::voltage+0.5);`:''}
 board::ms+=ms;
}
class Servo {
 int pin=-1;
 public:
 int attach(int p){pin=p;return p;}
 void write(int a){if(board::valid(pin))board::angle[pin]=constrain(a,0,180);}
 int read(){return board::valid(pin)?board::angle[pin]:-1;}
};
struct Monitor {
 void begin(long){}
 void print(const char* x){printf("%s",x);}
 void print(char x){putchar(x);}
 void print(double x){printf("%.2f",x);}
 template<class T> void print(T x){printf("%lld",(long long)x);}
 void println(){putchar('\\n');}
 template<class T> void println(T x){print(x);println();}
} Serial;
${blocks.map(({model},i)=>`${model.lib}\nint board::sample${i}(){${model.read}}`).join('\n')}
#line 1 "sketch.ino"
${code}
#line 1 "simulator"
extern "C" void board_step(int x,int y,int z,int b,int d,int f){
 board::adc[0]=x;
 ${cap?'':'board::adc[1]=y;'}
 board::adc[2]=z;
 board::pressed[2]=b;board::pressed[4]=d;board::pressed[7]=f;
 auto start=millis();
 loop();
 if(millis()==start)delay(50);
 else board::frame();
 if(board::live)printf("\\033T%lu",millis());
 fflush(stdout);
}
int main(){
 std::fill_n(board::angle,20,-1);
 int x,y,z,b,d,f,n=0;
 if(scanf("%d%d%d%d%d%d%d%d",&x,&y,&z,&b,&d,&f,&board::live,&n)<6)return 1;
 board::adc[0]=x;board::adc[1]=y;board::adc[2]=z;
 board::pressed[2]=b;board::pressed[4]=d;board::pressed[7]=f;
 setup();
 if(board::live){
  board_step(x,y,z,b,d,f);
  std::_Exit(0xC0C0A);
 }
 int at=-1,nextX=0,nextB=0;
 for(int i=0;i<1300&&millis()<=${c.project?20000:6000}&&board::frames<1299;i++){
  while(n>0||at>=0){
   if(at<0){if(scanf("%d%d%d",&at,&nextX,&nextB)!=3)return 1;n--;}
   if(millis()<(unsigned)at)break;
   x=nextX;b=nextB;at=-1;
  }
  board_step(x,y,z,b,d,f);
 }
}`
}
function parseFrames(output){
 const frames=[]
 const images=new Map()
 const serial=output.replace(/\x1d(\d+)((?: -?\d+)*)\x1c/g,(_,id,data)=>{
  images.set(+id,data?data.trim().split(' ').map(Number):[])
  return ''
 }).replace(/\x1e(\d+(?: -?\d+)+)\x1f/g,(_,row)=>{
  frames.push(row.split(' ').map(Number))
  return ''
 })
 if(!frames.length)throw Error(serial||'Нет данных с платы')
 return {frames,serial,images}
}
function boardCases(c){
 const samples=c.pins.includes(14)?[...new Set([0,1,4,255,511,512,1022,1023,...c.cutoffs.flatMap(x=>[x-1,x,x+1])])]:[0]
 const buttons=pinGroups.button.filter(p=>c.pins.includes(p))
 const pairs=samples.map(v=>[v,0])
 if(c.pins.includes(15))pairs.push(...samples.map(v=>[0,v]),[512,512],[383,789],[985,47],[1023,1023])
 return pairs.flatMap(([x,y])=>range(1<<buttons.length).map(mask=>[x,y,0,...pinGroups.button.map(p=>buttons.includes(p)?mask>>buttons.indexOf(p)&1:0)]))
}
function checkCircuit(c,frames,values){
 const outputs=outputsOf(c)
 for(let t=0,i=0;t<=c.duration;t+=50){
  while(i+1<frames.length&&frames[i+1][0]<=t)i++
  const expected=c.expected(values,t)
  for(const [j,p] of outputs.entries()){
   const actual=frames[i][1+j]
   if(actual!==expected[j]){
    const context=c.duration?t+' мс':inputLabel(c,values)
    return `${context}  D${p}  ожидалось ${expected[j]}, получено ${actual<0?'нет сигнала':actual}`
   }
  }
 }
 return ''
}
const labPresets=['Маяк','Кнопка','Диммер','Серво','Автоматика','Своя схема',...boardTopics.slice(6).map(t=>t[0])]
function boardDraftKey(c,index){
 if(index!==5||!c.custom)return index
 if(c.blocks.length===1&&c.blocks[0].ports.every((p,i)=>p===kit[c.kind][3][i]))return 'kit-'+c.kind
 return 'kit-'+c.blocks.map(b=>b.kind+'-'+b.ports.join('.')).join('-')+'-'+c.pins.join('.')
}
function customLab(){
 const kinds=savedKinds()
 const saved=ui.customPins
 const pins=Array.isArray(saved)&&saved.length<=8&&new Set(saved).size===saved.length&&saved.every(p=>device(p))&&(saved.some(p=>!boardInputs.includes(p))||kinds.length)?saved:[2,4,3,5]
 if(kinds.length){
  const all=[...new Set([2,14,...pins])],layout=allocateKit(kinds,all)
  if(layout)return buildProject(kinds,all,layout)
 }
 return {pins,sketch:sketchFor(pins,defaultOutputs(pins))}
}
function defaultOutputs(pins){
 const buttons=pins.filter(p=>device(p)==='button'),knobs=pins.filter(p=>device(p)==='pot')
 return outputsOf({pins}).map((p,i)=>{
  const key=buttons.length&&buttons[i%buttons.length],pot=knobs.length&&knobs[i%knobs.length]
  const read=pot?`analogRead(${pinLabel(pot)})`:''
  if(device(p)==='servo')return `s${p}.write(${key?'digitalRead('+key+') ? 0 : ':''}${pot?'map('+read+', 0, 1023, 0, 180)':'90'});`
  if(pot)return `analogWrite(${p}, ${key?'digitalRead('+key+') ? 0 : ':''}${read} / 4);`
  return `digitalWrite(${p}, ${key?'!digitalRead('+key+')':'HIGH'});`
 })
}
function openLab(index=0){
 if(!main.querySelector('.labHost'))rememberScreen()
 const presets=labPresets.concat(['Семисегментный','L298N','Транзистор','Диод','Конденсатор','SSD1306'])
 dialog.close()
 main.innerHTML='<div class="labHost freeLab"><div class="bench"></div></div>'
 scrollTo(0,0)
 const c=index>=18?electronicsProject([0,24,43,53,62,82][index-18]):index===5?customLab():index>5?multiCircuit(index+1,3,true):circuit([4,2,3,5,6][index],[2,1,1,2,3][index],9)
 c.x=512;c.pressed=0
 if(!index)c.sketch=c.skeleton.split('void loop')[0]+'void loop() {\n  digitalWrite(9, HIGH);\n  delay(500);\n  digitalWrite(9, LOW);\n  delay(500);\n}'
 if(index===2)c.sketch=c.sketch.replace('void setup() {','void setup() {\n  Serial.begin(9600);').replace('void loop() {','void loop() {\n  Serial.println(analogRead(A0));')
 mountLab(main.querySelector('.bench'),null,c,index)
 const preset=main.querySelector('.preset')
 preset.innerHTML='<span>'+(index===17?'Манипулятор':presets[index])+'</span>'+icon('down')
 preset.onclick=()=>{
  dialog.innerHTML='<h2>Схемы</h2>'+[5,18,19,20,21,22,23,...range(18).filter(i=>i!==5)].map(i=>`<button class="row ${i===5?'fixedPreset':''}" onclick="openLab(${i})">${icon(['clock','check','wave','path','network','brackets'][i]||illustrations.arduino.split(' ')[i]||'bot')} ${presets[i]} ${icon(index===i?'tick':'arrow')}</button>`).join('')
  dialog.showModal()
 }
}
function mountLab(host,q,c=q.sketch,index){
 const wires=ui.boardPins??={}
 if(!q&&c.led&&pinGroups.led.includes(wires[index])){
  c.pins[c.pins.indexOf(c.pin)]=wires[index]
  c.pin=wires[index]
 }
 const knobs=c.pins.filter(p=>device(p)==='pot'),buttons=c.pins.filter(p=>device(p)==='button')
 const leds=c.pins.filter(p=>device(p)==='led'),servos=c.pins.filter(p=>device(p)==='servo')
 const signals=outputsOf(c),blocks=c.blocks||(c.project?[c]:[])
 let values=[c.x??512,256,768,c.pressed??0,0,0]
 host.innerHTML=`<section class="sim"><div class="between">
 ${q?'<button type="button" class="verify">Проверить</button>':button('Закрыть','androidBack()')+'<button type="button" class="preset"></button>'}
 ${index===5?`<button class="icon editParts" aria-label="Настроить компоненты" onclick="editConnections()">${icon('pen')}</button>`:''}
 <button type="button" class="run">Запустить</button></div>
 ${boardSVG(c,null,true)}${blocks.map(b=>`<div class="peripheralSlot" data-kind="${b.kind}">${projectDiagram(b)}${['diode','npn','cap','motor'].includes(b.kind)?'<strong class="meter"></strong>':''}</div>`).join('')}
 <output hidden></output></section>
 <pre class="serial" role="status"></pre>
 <details class="monitor" hidden><summary>Serial</summary><pre></pre></details>
 <div class="codeHead"><b>Скетч</b>
 ${q?'':`<button class="icon reset" aria-label="Вернуть исходный код"><svg viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg></button>`}
 <button class="icon copy" aria-label="Копировать код"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="13" rx="3"/><path d="M15 5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v7a2 2 0 0 0 2 2"/></svg></button></div>
 <div class="sketch"></div>
 `
 const get=s=>host.querySelector(s),run=get('.run'),verify=get('.verify'),serial=get('.serial')
 const output=get('output'),monitor=get('.monitor')
 let hideNotice
 function notice(text,timeout=0){
  clearTimeout(hideNotice)
  serial.textContent=text
  if(timeout)hideNotice=setTimeout(()=>serial.textContent='',timeout)
 }
 serial.onclick=()=>notice('')
 const colors=q?(q.colors??={}):((ui.ledColors??={})[index]??={})
 const at=(p,selector)=>get(`[data-pin="${pinLabel(p)}"] ${selector}`)
 let worker,timer,animation,observer,checking=false
 const stop=(message='')=>{
  worker?.terminate();worker=null;lockServos(false)
  clearTimeout(timer);cancelAnimationFrame(animation);observer?.disconnect()
  checking=false
  run.classList.remove('busy')
  run.textContent='Запустить'
  if(verify)verify.disabled=false
  notice(message,message?8000:0)
 }
 const drafts=ui.boardDrafts??={}
 const draftKey=boardDraftKey(c,index)
 const field=editor(get('.sketch'),q?(q.draft??c.starter??c.skeleton+'// Ваш код\n}'):(drafts[draftKey]??c.sketch),value=>{
  if(worker)stop()
  if(q)q.draft=value
  else{drafts[draftKey]=value;save()}
 })
 get('.copy').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(field.value)
   get('.copy').innerHTML=icon('tick')
  }catch{field.focus();field.select()}
 }
 if(!q){
  get('.reset').onclick=()=>{
   dialog.innerHTML='<h2>Вернуть исходный код и подключение?</h2><button class="primary">Вернуть</button><button class="row" onclick="dialog.close()">Отмена</button>'
   dialog.showModal()
   dialog.querySelector('.primary').onclick=()=>{
    delete drafts[draftKey];delete wires[index];delete ui.ledColors?.[index];save();openLab(index)
   }
  }
  if(c.led){
   const port=at(c.pin,'.terminal')
   port.setAttribute('role','button')
   port.setAttribute('tabindex','0')
   port.setAttribute('aria-label','Переподключить D'+c.pin)
   port.onclick=()=>{
    wires[index]=pinGroups.led[(pinGroups.led.indexOf(c.pin)+1)%pinGroups.led.length]
    save();openLab(index)
   }
  }
 }
 function refresh(){
  knobs.forEach(p=>{
   const x=values[boardInputs.indexOf(p)]
   at(p,'.knob').setAttribute('aria-valuenow',x)
   at(p,'.reading').textContent=x
   at(p,'.dial').setAttribute('transform','rotate('+(x/1023*270-135)+')')
  })
  for(const p of buttons){
   const b=values[boardInputs.indexOf(p)],key=at(p,'.switch')
   key.setAttribute('aria-pressed',!!b)
   key.setAttribute('aria-label',(b?'Отпустить кнопку ':'Нажать кнопку ')+pinLabel(p))
  }
 }
 function paint([t,...states]){
  const readings=signals.map((p,i)=>{
   const v=states[i],servo=device(p)==='servo'
   if(servo)rotateServo(p,v)
   else light(p,v)
   return pinLabel(p)+' '+(v<0?'нет сигнала':servo?v+'°':Math.round(v/255*100)+'%')
  })
  output.innerHTML=[...readings,t+' мс'].map(s=>'<span>'+s+'</span>').join(' ')
 }
 refresh()
 function simulate(){
  lockServos(true)
  const cases=checking?(c.project?scenarioCases():boardCases(c)):null
  run.classList.add('busy')
  run.textContent='Остановить'
  let time=0,epoch,logText='',first=true
  function askStep(){
   timer=setTimeout(()=>stop('Превышено время выполнения'),first?60000:5000)
   worker.postMessage({cases,step:values,first})
   first=false
  }
  worker.onmessage=({data})=>{
   clearTimeout(timer)
   if(data.error)return stop(data.error)
   try{
    if(checking){
     for(const [i,inputs] of cases.entries()){
      const {frames}=parseFrames(data.outputs[i])
      const error=c.project?compareProject(frames,parseFrames(data.reference[i]).frames,inputs,c):checkCircuit(c,frames,inputs)
      if(error){
       values=inputs.slice(0,6);refresh()
       if(!c.project)paint(frames[0])
       stop(error);q.label=error
       return recordResult(false)
      }
     }
     stop();return recordResult(true)
    }
    const {serial:log,frames,images}=parseFrames(data.outputs[0])
    if(time===0)notice('')
    if(log){
     logText=(logText+log).slice(-4000)
     monitor.hidden=false;monitor.querySelector('pre').textContent=logText
    }
    let i=0
    epoch??=performance.now()
    function tick(now){
     if(now-epoch-time>1000)epoch=now-time
     const ms=now-epoch
     while(i<frames.length&&frames[i][0]<=ms){
      const frame=frames[i++]
      if(c.project){
       if(c.custom&&signals.length)paint([frame[0],...frame.slice(1+blocks.length)])
       const readings=blocks.map((block,i)=>{
        const slot=get(`.peripheralSlot[data-kind="${block.kind}"]`)
        showPeripheral(slot,block,frame[1+i],frame[0],images)
        const text=projectReading(block,frame[1+i])
        const meter=slot.querySelector('.meter')
        if(meter)meter.textContent=text
        return text
       })
       output.textContent=readings.join(' ')
      }else paint(frame)
     }
     if(ms<data.next)animation=requestAnimationFrame(tick)
     else{time=data.next;askStep()}
    }
    tick(performance.now())
   }catch(e){stop(e.message)}
  }
  askStep()
 }
 async function startBoard(check){
  stop();monitor.hidden=true;output.textContent='';notice(check?'Проверка…':'Компиляция…')
  checking=check
  if(verify)verify.disabled=check
  if(typeof needFile==='function'){
   run.disabled=true
   try{await needFile('cppRuntime')}
   catch{return stop('Не удалось открыть компилятор')}
   finally{run.disabled=false}
   if(!host.isConnected)return
  }
  const script=`let ready
   async function compile(data){
    const engine=${cppEngine},execute=${executeProgram}
    const run=await execute(engine,data)
    const reference=data.reference?await execute(engine,{...data,source:data.reference}):null
    return {run,reference}
   }
   onmessage=async({data})=>{
    if(data.source){ready=compile(data);return}
    try{
     const {run,reference}=await ready
     if(data.cases){
      const outputs=[],expected=[]
      for(const row of data.cases){
       const input=row.join(' ')+'\\n'
       outputs.push(await run(input))
       if(reference)expected.push(await reference(input))
      }
      postMessage({outputs,reference:expected})
     }else{
      const output=await run([...data.step,1,0].join(' ')+'\\n',data.first?null:data.step)
      const idx=output.lastIndexOf('\\x1bT')
      if(idx<0)throw Error(output||'Нет ответа от платы')
      postMessage({outputs:[output.slice(0,idx)],next:Number(output.slice(idx+2))})
     }
    }catch(e){postMessage({error:e.message})}
   }`
  const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
  try{
   worker=new Worker(url)
   worker.onerror=()=>stop('Не удалось запустить симулятор')
   observer=new MutationObserver(()=>{if(!host.isConnected)stop()})
   observer.observe(main,{childList:true})
   worker.postMessage({lang:'Arduino',files:cppFiles,source:arduinoSource(field.value,signals,c),reference:check&&c.project?arduinoSource(c.sketch,signals,c):null})
   simulate()
  }catch(e){stop(e.message)}
  finally{URL.revokeObjectURL(url)}
 }
 function change(){
  refresh()

 }
 const palette=[[146,'зелёный'],[202,'синий'],[5,'красный'],[45,'жёлтый'],[280,'фиолетовый'],[178,'бирюзовый'],[325,'розовый'],[24,'оранжевый']]
 function light(p,v){
  const bulb=at(p,'.bulb'),lamp=at(p,'.lamp')
  const fallback=Number(bulb.parentNode.dataset.hue)
  const [hue,name]=palette.find(([h])=>h===colors[p])||palette.find(([h])=>Math.abs(h-fallback)<=2)||palette[0]
  bulb.dataset.power=v
  bulb.dataset.color=hue
  bulb.setAttribute('aria-label',`D${p} ${name}. Изменить цвет`)
  lamp.setAttribute('fill',`hsl(${hue} ${v>0?96:62}% ${v>0?30+v/10:81}%)`)
  at(p,'.rays').setAttribute('opacity',v>0?1:0)
 }
 for(const p of leds){
  const bulb=at(p,'.bulb')
  bulb.setAttribute('role','button')
  bulb.setAttribute('tabindex','0')
  light(p,0)
  bulb.onclick=()=>{
   const next=palette.findIndex(([h])=>h===+bulb.dataset.color)+1
   colors[p]=palette[next%palette.length][0]
   light(p,+bulb.dataset.power)
   if(!q)save()
  }
 }
 function rotateServo(p,v){
  at(p,'.arm').setAttribute('transform','rotate('+(-Math.max(0,v))+')')
  at(p,'.rotor').setAttribute('aria-valuenow',Math.max(0,v))
  at(p,'.angle').textContent=v<0?'':v+'°'
 }
 function lockServos(locked){
  for(const p of servos)at(p,'.rotor').setAttribute('aria-disabled',locked)
 }
 for(const p of [...knobs,...servos]){
  const servo=device(p)==='servo',max=servo?180:1023
  const dial=at(p,servo?'.rotor':'.knob')
  dial.setAttribute('role','slider')
  dial.setAttribute('tabindex','0')
  dial.setAttribute('aria-label',(servo?'Угол ':'Регулятор ')+pinLabel(p))
  dial.setAttribute('aria-valuemin',0)
  dial.setAttribute('aria-valuemax',max)
  if(servo)rotateServo(p,0)
  const read=()=>+dial.getAttribute('aria-valuenow')
  function set(value){
   const next=Math.max(0,Math.min(max,Math.round(value)))
   if(next===read()||servo&&dial.getAttribute('aria-disabled')==='true')return
   if(servo){rotateServo(p,next);output.textContent=''}
   else{values[boardInputs.indexOf(p)]=next;change()}
  }
  let drag
  function move(e){
   if(!drag||drag.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=drag.y-e.clientY
   if(drag.center)set(drag.value+(dx+dy)*max/150)
   else{
    const angle=Math.atan2(e.clientX-drag.cx,drag.cy-e.clientY)*180/Math.PI
    const delta=(angle-drag.angle+540)%360-180
    drag.angle=angle
    drag.value=Math.max(0,Math.min(max,drag.value+delta*(servo?-1:max/270)))
    set(drag.value)
   }
  }
  dial.onpointerdown=e=>{
   if(e.button!==0||drag||servo&&dial.getAttribute('aria-disabled')==='true')return
   const {x:cx,y:cy}=new DOMPoint(0,0).matrixTransform(dial.getScreenCTM())
   const x=e.clientX,y=e.clientY
   const center=Math.hypot(x-cx,y-cy)<dial.getBoundingClientRect().width*.22
   drag={id:e.pointerId,x,y,cx,cy,center,value:read(),angle:Math.atan2(x-cx,cy-y)*180/Math.PI}
   dial.setPointerCapture(e.pointerId)
  }
  dial.onpointermove=move
  dial.onpointerup=e=>{move(e);if(drag?.id===e.pointerId)drag=null}
  dial.onlostpointercapture=dial.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null}
  dial.onkeydown=e=>{
   const value=read(),step=e.shiftKey?10:1
   const next={Home:0,End:max,PageUp:value+100,PageDown:value-100,ArrowUp:value+step,ArrowRight:value+step,ArrowDown:value-step,ArrowLeft:value-step}[e.key]
   if(typeof next==='number'){e.preventDefault();set(next)}
  }
 }
 for(const btn of host.querySelectorAll('.board [role=button]')){
  btn.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();btn.onclick()}}
 }
 for(const p of buttons){
  const key=at(p,'.switch'),slot=boardInputs.indexOf(p)
  if(c.project){
   const press=down=>{values[slot]=Number(down);change()}
   key.onpointerdown=e=>{key.setPointerCapture(e.pointerId);press(true)}
   key.onpointerup=key.onpointercancel=key.onlostpointercapture=()=>press(false)
   key.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();press(true)}}
   key.onkeyup=key.onblur=()=>press(false)
  }else key.onclick=()=>{values[slot]=1-values[slot];change()}
 }
 run.onclick=()=>worker&&run.textContent==='Остановить'?stop('Остановлено'):startBoard(false)
 if(verify)verify.onclick=()=>startBoard(true)
}
