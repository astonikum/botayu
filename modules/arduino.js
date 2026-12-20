const arduinoLevels=['Авто','Базовый','Средний','Сложный']
function arduinoMenu(){
 return `<button class="row" onclick="openLab()">${icon('bot')} Симулятор Arduino ${icon('arrow')}</button>`
}
function chooseArduino(n){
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
 ['Управление по датчику','Пороговое управление сравнивает сигнал с уставкой. Несколько условий связывают операторами && и ||.','Проверьте значения до порога, на границе и после неё для обоих состояний кнопки.','Сравнения > и >= различаются на самом пороге.']
]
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
 return {n,level,pin,led,button,pot,servo,pwm,pressed,x,t,cut,step,target,sketch,skeleton,expr,command,evaluate}
}

function arduinoQuestion(n,format,level){
 const recent=progress().stats[n]?.recent||[]
 level||=ui.arduinoLevel||(sum(recent)>=4?3:sum(recent)>=2?2:1)
 if(format==='exam')format=pick(race||plan?['predict','complete','wire']:['predict','complete','wire','build'])
 const c=circuit(n,level)
 const q={n,hint:arduinoLevels[level]+'　Arduino',r:boardTopics[n-1][1]}
 if(format==='wire'){
  const part=pick([c.led&&['LED','D'+c.pin,'светодиод'],c.servo&&['Серво','D8','сервопривод'],c.button&&['Кнопка','D2','кнопку'],c.pot&&['Регулятор','A0','регулятор']].filter(Boolean))
  const [label,pin,name]=part
  const pins=pin==='A0'?['A1','A2','A3']:['D2','D3','D5','D6','D8','D9','D10','D11'].filter(p=>p!==pin)
  q.a=pin
  q.choices=shuffle([pin,...shuffle(pins).slice(0,level)])
  q.p='К какому выводу подключить '+name+' для этого скетча?'+boardSVG(c,label)+codeBlock(c.sketch)
  q.r=label+' подключается к '+pin+'. '+q.r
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
 const parts=[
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
   <path d="M229 52H178" stroke="#ad3837"/><text x="137" y="56">5V</text>
   <path d="M261 52H326"/>
   <path d="M229 52V34m16 42V34m16 18V34" stroke="#726b58" stroke-width="5"/>
   <rect x="219" y="12" width="52" height="31" rx="6" fill="#9dccfc"/>
   <g class="knob" transform="translate(245 25)">
    <circle r="20" fill="#cfe6fc"/><circle r="15" fill="#fffdf3"/><path class="dial" d="M0 -3V-12" stroke-width="3"/>
   </g>
   <text x="207" y="45">1</text><text x="251" y="77">2</text><text x="277" y="45">3</text>`],
  [c.led,'D'+c.pin,'LED',76,`
   <path d="M237 39V76M253 39V57" stroke="#726b58" stroke-width="4"/>
   <path d="M253 57H326"/>
   <path class="lamp" d="M226 41V24a19 19 0 0 1 38 0v17Z" fill="#bce7c8"/>
   <path d="M237 40V29h5m5-5h10v7l-4 4v5" stroke="#416753" fill="#698575" stroke-width="1.5"/>
   <path d="M232 24q0-8 7-11" stroke="white" stroke-width="3"/>
   <path d="M223 38h41v7h-41q-4-4 0-7Z" fill="#e1f3df"/>
   <path class="rays" d="M218 17l-7-5m6 15h-9m64-10 7-5m-6 15h9" opacity="0"/>
   <rect x="139" y="69" width="49" height="14" rx="6" fill="#fff5d8"/>
   <path d="M149 70v12m9-12v12" stroke="#ed842e" stroke-width="5"/>
   <path d="M167 70v12" stroke="#724933" stroke-width="5"/>
   <path d="M180 70v12" stroke="#be9529" stroke-width="3"/>
   <text x="142" y="60">330 Ω</text>
   <text x="197" y="68">A +</text><text x="276" y="49">K −</text>`],
  [c.servo,'D8','Серво',22,`
   <path d="M202 22h12M202 43h12M202 64h12" stroke-width="6"/>
   <path d="M202 43H159" stroke="#ad3837"/><text x="125" y="47">5V</text>
   <path d="M202 64H165v18H326"/>
   <rect x="214" y="10" width="77" height="66" rx="9" fill="#91bdf8"/>
   <rect x="214" y="10" width="22" height="66" rx="6" fill="#fffdf3"/>
   <text x="220" y="27">S</text><text x="219" y="48">+</text><text x="219" y="69">−</text>
   <g transform="translate(263 43)"><circle r="19" fill="#cfe6fc"/><g class="arm">
    <rect x="-7" y="-6" width="32" height="12" rx="6" fill="#fffdf3"/><circle r="2" fill="#242421"/>
    <path d="M10 0h1m6 0h1"/></g></g>`]
 ].filter(a=>a[0])
 const contacts={'Кнопка':[61,215],'Регулятор':[52,245],'LED':[57,237],'Серво':[82,202]}
 const h=Math.max(152,parts.length*94+36),top=(h-30-parts.length*94)/2
 const name=parts.map(([,pin,label])=>label+' '+(missing===label?'не подключено':pin)).join(', ')
 return `<svg class="board" viewBox="0 0 340 ${h}" role="${live?'group':'img'}" aria-label="${name}">
 <g stroke="#242421" stroke-width="2.4" fill="none">
 <rect x="6" y="8" width="97" height="${h-12}" rx="14" fill="#242421"/>
 <rect x="6" y="4" width="97" height="${h-12}" rx="14" fill="#bcb1f8"/>
 <text x="15" y="27" font-size="16" font-weight="850">UNO</text>
 <rect x="1" y="40" width="29" height="24" rx="4" fill="#fffdf3"/>
 <path d="M7 46v12m7-12v12"/>
 <g transform="translate(0 ${h/2+12})">
 <path d="M17 0h30m-30 8h30m-30 8h30m-30 8h30" stroke-width="3"/>
 <rect x="22" y="-6" width="20" height="36" rx="4" fill="#242421"/>
 <circle cx="28" r="2.5" fill="#fffdf3" stroke="none"/></g>
 <circle cx="23" cy="${h-25}" r="5" fill="#91e1ac"/>
 <path d="M326 ${top+contacts[parts[0][2]][0]}V${h-25}H91"/>
 <circle cx="91" cy="${h-25}" r="5" fill="#fffdf3"/>
 <text x="80" y="${h-20}" text-anchor="end">GND</text>
 ${parts.map(([,pin,label,y,part],i)=>{
  const [ground,end]=contacts[label]
  return `<g transform="translate(0 ${top+i*94})">
   <path d="M91 ${y}H${end}" stroke="#4b4095" stroke-width="3" stroke-dasharray="${label===missing?'5 7':'none'}"/>
   <circle cx="91" cy="${y}" r="5" fill="#fffdf3"/>
   <text x="80" y="${y+5}" text-anchor="end">${label===missing?'?':pin}</text>
   ${part}<circle cx="326" cy="${ground}" r="3" fill="#242421"/></g>`
 }).join('')}</g></svg>`
}
const labStyles=document.createElement('style')
labStyles.textContent=`
.levels{display:flex;flex-wrap:wrap;gap:4px}
.levels button{flex:auto;font-size:.88rem;padding:.45rem .6rem;border-radius:14px}
.levels [aria-pressed=true],.labHost [aria-pressed=true]{background:#ffe287;color:#242421}
.board{display:block;width:100%;height:auto;max-width:440px;margin:12px auto;font:700 13px system-ui;stroke:none;fill:none;background:#ffe287;border-radius:24px;padding:8px;letter-spacing:-.3px}
.board text{stroke:none;fill:#242421}
.board .arm,.board .dial{transition:transform .12s}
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
.sim input[type=range]{padding:0;min-width:80px;flex:1;width:0;margin:0;accent-color:#242421;background:transparent}
.sim label{white-space:nowrap;display:flex;gap:12px;align-items:center;font-size:.94rem}
.sim label b{min-width:4ch;font-variant-numeric:tabular-nums}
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
.sim .knob{cursor:pointer}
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
function arduinoSource(code,pin){
 return `#include <cstdio>
#include <cmath>
#include <algorithm>
using std::min;
using std::max;
using byte=unsigned char;
using boolean=bool;
constexpr int LOW=0,HIGH=1,INPUT=0,OUTPUT=1,INPUT_PULLUP=2,A0=14,LED_BUILTIN=13;
namespace board {
 int adc,pressed,mode[20],pwm[20],angle=-1,frames;
 unsigned long ms;
 bool valid(int p){return p>=0&&p<20;}
 void frame(){
   if(frames++<160) printf("\\036%lu %d %d\\037",ms,mode[${pin}]==OUTPUT?pwm[${pin}]:-1,angle);
 }
}
void pinMode(int p,int m){if(board::valid(p))board::mode[p]=m;}
int digitalRead(int p){
 if(!board::valid(p))return LOW;
 if(board::mode[p]==OUTPUT)return board::pwm[p]>=128;
 if(p==2&&board::pressed)return LOW;
 return board::mode[p]==INPUT_PULLUP;
}
void digitalWrite(int p,int x){
 if(board::valid(p)){
   if(board::mode[p]==OUTPUT)board::pwm[p]=x?255:0;
   else pinMode(p,x?INPUT_PULLUP:INPUT);
 }
}
int analogRead(int p){return p==A0||p==0?board::adc:0;}
long constrain(long x,long a,long b){return x<a?a:x>b?b:x;}
void analogWrite(int p,int x){
 if(!board::valid(p))return;
 pinMode(p,OUTPUT);
 if(p==3||p==5||p==6||p==9||p==10||p==11)board::pwm[p]=constrain(x,0,255);
 else digitalWrite(p,x>=128);
}
long map(long x,long a,long b,long c,long d){return (x-a)*(d-c)/(b-a)+c;}
unsigned long millis(){return board::ms;}
void delay(unsigned long ms){board::frame();board::ms+=ms;}
class Servo {
 int pin=-1;
 public:
 int attach(int p){pin=p;return p;}
 void write(int a){if(pin==8)board::angle=constrain(a,0,180);}
 int read(){return board::angle;}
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
#line 1 "sketch.ino"
${code}
#line 1 "simulator"
int main(){
 if(scanf("%d%d",&board::adc,&board::pressed)!=2)return 1;
 setup();
 for(int i=0;i<120&&board::frames<150;i++){
   auto start=millis();
   loop();
   if(millis()==start)delay(50);
   else board::frame();
 }
}`
}
function parseFrames(output){
 const frames=[]
 const serial=output.replace(/\x1e(\d+) (-?\d+) (-?\d+)\x1f/g,(_,t,v,a)=>{
  frames.push([+t,+v,+a])
  return ''
 })
 if(!frames.length)throw Error(serial||'Нет данных с платы')
 return {frames,serial}
}
function checkCircuit(c,frames,x,b){
 const last=c.n===4?c.step*4:0
 for(let t=0,i=0;t<=last;t+=50){
  while(i+1<frames.length&&frames[i+1][0]<=t)i++
  const [,led,angle]=frames[i],expected=c.evaluate(x,b,t)
  const light=c.n===5?255*Number(x>=c.cut):expected
  const arm=c.n===6?90*Number(x>=c.cut):expected
  const inputs=[c.pot&&'A0 = '+x,c.button&&(b?'Кнопка нажата':'Кнопка отпущена'),c.n===4&&t+' мс'].filter(Boolean).join('  ')
  if(c.led&&led!==light)return inputs+`  D${c.pin}  ожидалось ${light}, получено ${led<0?'нет выхода':led}`
  if(c.servo&&angle!==arm)return inputs+`  D8  ожидалось ${arm}°, получено ${angle<0?'нет сигнала':angle+'°'}`
 }
 return ''
}
function openLab(index=0){
 if(!main.querySelector('.labHost'))rememberScreen()
 const presets=['Маяк','Кнопка','Диммер','Серво','Автоматика']
 dialog.close()
 main.innerHTML='<div class="labHost freeLab"><div class="bench"></div></div>'
 scrollTo(0,0)
 const c=circuit([4,2,3,5,6][index],[2,1,1,2,3][index],9)
 c.x=512;c.pressed=0
 if(!index)c.sketch=c.skeleton.split('void loop')[0]+'void loop() {\n  digitalWrite(9, HIGH);\n  delay(500);\n  digitalWrite(9, LOW);\n  delay(500);\n}'
 if(index===2)c.sketch=c.sketch.replace('void setup() {','void setup() {\n  Serial.begin(9600);').replace('void loop() {','void loop() {\n  Serial.println(analogRead(A0));')
 mountLab(main.querySelector('.bench'),null,c,index)
 const preset=main.querySelector('.preset')
 preset.innerHTML=presets[index]+icon('down')
 preset.onclick=()=>{
  dialog.innerHTML='<h2>Схемы</h2>'+presets.map((name,i)=>`<button class="row" onclick="openLab(${i})">${icon(['clock','check','wave','path','network'][i])} ${name} ${icon(index===i?'tick':'arrow')}</button>`).join('')
  dialog.showModal()
 }
}
function mountLab(host,q,c=q.sketch,index){
 const wires=ui.boardPins??={}
 if(!q&&c.led&&[3,5,6,9,10,11].includes(wires[index]))c.pin=wires[index]
 host.innerHTML=`<section class="sim"><div class="between">
 ${q?'<button type="button" class="verify">Проверить</button>':button('Закрыть','androidBack()')+'<button type="button" class="preset"></button>'}
 <button type="button" class="run">Запустить</button></div>
 ${boardSVG(c,null,true)}
 ${c.pot?'<label>A0<input type="range" min="0" max="1023" aria-label="Регулятор"><b></b></label>':''}
 <output aria-live="off"></output></section>
 <pre class="serial" role="status"></pre>
 <div class="codeHead"><b>Скетч</b>
 ${q?'':`<button class="icon reset" aria-label="Вернуть исходный код"><svg viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg></button>`}
 <button class="icon copy" aria-label="Копировать код"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="13" rx="3"/><path d="M15 5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v7a2 2 0 0 0 2 2"/></svg></button></div>
 <div class="sketch"></div>
 <details><summary>Схема и выводы</summary>
 ${!q&&c.led?`<div class="levels wiring">${[3,5,6,9,10,11].map(p=>`<button aria-label="LED D${p}" aria-pressed="${c.pin===p}">D${p}</button>`).join('')}</div>`:''}
 Сигнальные линии Uno. ${c.button?'1 и 2 соединены внутри кнопки, как 3 и 4. При нажатии D2 соединяется с GND. Используйте INPUT_PULLUP. ':''}${c.pot?'На схеме крайние контакты 1 и 3 подключены к 5V и GND, движок 2 к A0. ':''}${c.led?`D${c.pin} через 330 Ом подключён к аноду A (длинная ножка). Катод K у плоской грани подключён к GND. `:''}${c.servo?'D8 идёт на S. Питание привода на схеме от отдельного источника 5V с общей землёй. Сверяйте распиновку по маркировке своего компонента. ':''}
 Виртуальная плата запускает setup один раз, затем до 120 проходов loop. Без delay шаг равен 50 мс. Смена входа перезапускает скетч. Поддерживаются pinMode, digitalRead, digitalWrite, analogRead, analogWrite, map, constrain, millis, delay, Servo и Serial. Функции объявляйте до вызова.</details>`
 const get=s=>host.querySelector(s),run=get('.run'),verify=get('.verify'),serial=get('.serial')
 const slider=get('input'),key=get('.switch'),output=get('output')
 let x=c.x,b=c.pressed,worker,timer,animation,observer,checking=false,pending=false,dirty=false
 const stop=(message='')=>{
  worker?.terminate();worker=null
  clearTimeout(timer);cancelAnimationFrame(animation);observer?.disconnect()
  checking=pending=dirty=false
  run.classList.remove('busy')
  run.textContent='Запустить'
  if(verify)verify.disabled=false
  serial.textContent=message
 }
 const drafts=ui.boardDrafts??={}
 const field=editor(get('.sketch'),q?(q.draft??c.skeleton+'// Ваш код\n}'):(drafts[index]??c.sketch),value=>{
  if(worker)stop()
  if(q)q.draft=value
  else{drafts[index]=value;save()}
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
    delete drafts[index];delete wires[index];save();openLab(index)
   }
  }
  for(const btn of host.querySelectorAll('.wiring button'))btn.onclick=()=>{
   wires[index]=Number(btn.textContent.slice(1));save()
   openLab(index)
   main.querySelector('.bench details').open=true
  }
 }
 function refresh(){
  if(slider){
   slider.value=x;get('label b').textContent=x
   get('.dial').setAttribute('transform','rotate('+(x/1023*270-135)+')')
  }
  if(key){
   key.setAttribute('aria-pressed',!!b)
   key.setAttribute('aria-label',b?'Отпустить кнопку':'Нажать кнопку')
  }
 }
 function paint([t,v,a]){
  if(c.led){
   get('.lamp').setAttribute('fill',v>0?'hsl(146 70% '+(28+v/9)+'%)':'#bce7c8')
   get('.rays').setAttribute('opacity',v>0?1:0)
  }
  if(c.servo)get('.arm').setAttribute('transform','rotate('+(-Math.max(0,a))+')')
  output.textContent=[c.led&&'D'+c.pin+' '+(v<0?'нет сигнала':Math.round(v/255*100)+'%'),c.servo&&'D8 '+(a<0?'нет сигнала':a+'°'),t+' мс'].filter(Boolean).join('　')
 }
 refresh()
 function simulate(){
  if(pending){dirty=true;return}
  pending=true
  const cases=checking?(c.pot?[0,1,4,255,c.cut-1,c.cut,c.cut+1,511,512,1022,1023]:[0]).flatMap(v=>(c.button?[0,1]:[0]).map(k=>[v,k])):[[x,b]]
  worker.onmessage=({data})=>{
   clearTimeout(timer)
   pending=false
   if(data.error)return stop(data.error)
   if(dirty){dirty=false;return simulate()}
   try{
    if(checking){
     for(const [i,[v,k]] of cases.entries()){
      const {frames}=parseFrames(data.outputs[i])
      const error=checkCircuit(c,frames,v,k)
      if(error){
       x=v;b=k;refresh();paint(frames[0])
       stop(error);q.label=error
       return recordResult(false)
      }
     }
     stop();return recordResult(true)
    }
    const {serial:log,frames}=parseFrames(data.outputs[0])
    serial.textContent=log
    cancelAnimationFrame(animation)
    let i=0,lastFrame=-1
    const start=performance.now()
    function tick(now){
     while(i+1<frames.length&&frames[i+1][0]<=now-start)i++
     if(i!==lastFrame){paint(frames[i]);lastFrame=i}
     if(i+1<frames.length)animation=requestAnimationFrame(tick)
     else{run.classList.remove('busy');run.textContent='Повторить'}
    }
    tick(start)
   }catch(e){stop(e.message)}
  }
  run.classList.add('busy')
  run.textContent='Остановить'
  timer=setTimeout(()=>stop('Превышено время выполнения'),30000)
  worker.postMessage({cases})
 }
 function startBoard(check){
  stop(check?'Проверка…':'Компиляция…')
  checking=check
  if(verify)verify.disabled=check
  const script=`let ready
   onmessage=async({data})=>{
    if(data.source){ready=(${executeProgram})(${cppEngine},data);return}
    try{
     const run=await ready,outputs=[]
     for(const pair of data.cases)outputs.push(await run(pair.join(' ')+'\\n'))
     postMessage({outputs})
    }catch(e){postMessage({error:e.message})}
   }`
  const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
  try{
   worker=new Worker(url)
   worker.onerror=()=>stop('Не удалось запустить симулятор')
   observer=new MutationObserver(()=>{if(!host.isConnected)stop()})
   observer.observe(main,{childList:true})
   worker.postMessage({lang:'Arduino',files:cppFiles,source:arduinoSource(field.value,c.pin)})
   simulate()
  }catch(e){stop(e.message)}
  finally{URL.revokeObjectURL(url)}
 }
 function change(){
  refresh()
  if(worker&&!checking)simulate()
 }
 if(slider)slider.oninput=()=>{x=+slider.value;change()}
 if(slider){
  const dial=get('.dial').parentNode
  dial.style.cursor='pointer'
  dial.onclick=()=>{slider.value=x>=1023?0:Math.min(x+128,1023);slider.oninput()}
 }
 if(key){
  key.onclick=()=>{b=1-b;change()}
  key.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();key.onclick()}}
 }
 run.onclick=()=>worker&&run.textContent==='Остановить'?stop('Остановлено'):startBoard(false)
 if(verify)verify.onclick=()=>startBoard(true)
}
