const kit={
 button:['Кнопка','check'],pot:['Регулятор','wave'],led:['Светодиод','bolt'],servo:['Привод','path'],
 seven:['7 сегментов','table',0,[3,4,5,6,7,8,9]],motor:['L298N','bot',24,[3,5,6,9,10,11]],npn:['Транзистор','split',43,[3]],diode:['Диод','arrow',53,[3,5]],cap:['Конденсатор','lines',62,[3,15]],oled:['SSD1306','graph',82,[18,19]]
}
const socketLabels={seven:'a b c d e f g',motor:'ENA IN1 IN2 IN3 IN4 ENB',npn:'B',diode:'A K',cap:'R U',oled:'SDA SCL'}
function savedKinds(){
 const kinds=Array.isArray(ui.kitKinds)?ui.kitKinds:[ui.kitKind]
 return [...new Set(kinds.filter(k=>Object.hasOwn(socketLabels,k)))]
}
// Reserve fixed analog lines and PWM enables before routing digital signals.
function allocateKit(kinds,pins){
 const used=new Set(pins),layout={}
 const slots=kinds.flatMap(k=>{
  layout[k]=[]
  return kit[k][3].map((p,i)=>({k,i,p,priority:p>=14?0:k==='npn'||k==='motor'&&(i===0||i===5)?1:2}))
 })
 for(const {k,i,p,priority} of slots.sort((a,b)=>a.priority-b.priority)){
  const pool=priority===0?[]:priority===1?pinGroups.led:[4,7,8,12,13,...pinGroups.led]
  const pin=[p,...pool].find(x=>!used.has(x))
  if(pin===undefined)return null
  used.add(pin);layout[k][i]=pin
 }
 return layout
}
function buildProject(kinds,pins,layout){
 const blocks=kinds.map(kind=>{
  const c=electronicsProject(kit[kind][2])
  c.ports=layout[kind]
  c.model=peripheralModel(kind,c.ports)
  return c
 })
 const primary=blocks[0]
 const body=defaultOutputs(pins).concat(blocks.map(({loopBody})=>'{'+loopBody+'\n  }'))
 const sketch=sketchFor(pins,body).replace('void setup() {','void setup() {\n  '+blocks.map(b=>b.model.init).join('\n  '))
 return {...primary,blocks,custom:true,pins,sketch}
}
function editConnections(){
 const kinds=savedKinds()
 let parts=customLab().pins.map(pin=>({pin,type:device(pin)})),pending
 const layout=()=>allocateKit(kinds,parts.map(p=>p.pin))
 const reserved=()=>Object.values(layout()).flat()
 const names=Object.keys(kit)
 dialog.innerHTML=`<section class="builder">
 <div class="between"><b>Своя схема</b>${button('Закрыть','dialog.close()')}</div>
 <div class="partsRail">${names.map(k=>`<button data-kind="${k}">${icon(kit[k][1])}<small>${kit[k][0]}</small></button>`).join('')}</div>
 <div class="patch"></div><button class="primary applyParts">Применить</button>
 <div class="kitPopover" hidden></div></section>`
 const root=dialog.querySelector('.builder'),patch=root.querySelector('.patch'),pop=root.querySelector('.kitPopover')
 const apply=root.querySelector('.applyParts')
 function warn(msg){
  pop.hidden=false;pop.textContent=msg
  pop.onclick=()=>pop.hidden=true
 }
 function settings(i){
  const part=parts[i],type=part?.type||kinds[-i-1]
  pop.onclick=null;pop.hidden=false
  pop.innerHTML=`<div class="between"><strong>${kit[type][0]}</strong><button class="icon" aria-label="Закрыть">${icon('Закрыть')}</button></div>
  ${part?`<div class="levels">${pinGroups[type].map(p=>`<button data-slot="${p}" aria-pressed="${p===part.pin}" ${reserved().includes(p)?'disabled':''}>${pinLabel(p)}</button>`).join('')}</div>`:`<p>${socketLabels[type].split(' ').map((name,j)=>name+' '+pinLabel(layout()[type][j])).join('　')}</p>`}
  <button class="row removePart">Удалить ${icon('erase')}</button>`
  pop.querySelector('.icon').onclick=()=>pop.hidden=true
  pop.querySelector('.removePart').onclick=()=>{
   if(part&&kinds.length&&[2,14].includes(part.pin))return warn('D2 и A0 используются примерами расширенных блоков')
   if(part)parts.splice(i,1)
   else kinds.splice(-i-1,1)
   pop.hidden=true;pending=null;render()
  }
  for(const btn of pop.querySelectorAll('[data-slot]'))btn.onclick=()=>{pending=i;connect(+btn.dataset.slot)}
 }
 function connect(pin){
  if(pending==null){
   const i=parts.findIndex(p=>p.pin===pin)
   if(i<0){warn('Сначала нажмите контакт компонента');return}
   pending=i
  }else{
   const a=parts[pending]
   if(kinds.length&&[2,14].includes(a.pin)&&!parts.some(p=>p.pin===pin))return warn('Вывод используется блоком')
   if(!pinGroups[a.type].includes(pin)||reserved().includes(pin)){warn('Этот вывод недоступен для выбранного компонента');return}
   const old=parts.find(p=>p.pin===pin)
   if(old&&old!==a)old.pin=a.pin
   a.pin=pin;pending=null
  }
  pop.hidden=true;render()
 }
 function add(type){
  pop.hidden=true;pending=null
  if(kit[type][3]){
   if(kinds.includes(type))return warn('Этот блок уже на схеме')
   const inputs=[2,14].filter(pin=>!parts.some(part=>part.pin===pin))
   if(parts.length+inputs.length>8)return warn('Освободите место для входов D2 и A0')
   const trial=allocateKit([...kinds,type],[...parts.map(p=>p.pin),...inputs])
   if(!trial)return warn(type==='cap'&&parts.some(p=>p.pin===15)?'A1 занят. Переключите регулятор на A2.':'Недостаточно свободных выводов для '+kit[type][0])
   kinds.push(type)
   for(const pin of inputs)parts.unshift({type:device(pin),pin})
  }else{
   if(parts.length>=8)return warn('До восьми одиночных компонентов')
   const pin=pinGroups[type].find(p=>!reserved().includes(p)&&!parts.some(part=>part.pin===p))
   if(!pin)return warn('Все подходящие выводы заняты')
   parts.push({type,pin})
  }
  render();patch.scrollTop=patch.scrollHeight
 }
 function render(){
  const mapped=layout()
  const ports=[...new Set(parts.flatMap(p=>pinGroups[p.type]))].filter(p=>!reserved().includes(p))
  const height=Math.max(200,parts.length*61+20,ports.length*32+22)
  const py=i=>20+i*(height-40)/Math.max(1,ports.length-1)
  const cy=i=>40+i*61
  patch.innerHTML=`<div class="wireField" style="height:${height}px">
   <svg viewBox="0 0 300 ${height}" preserveAspectRatio="none" aria-hidden="true">
   ${parts.map(({pin},i)=>`<path d="M56 ${py(ports.indexOf(pin))} C110 ${py(ports.indexOf(pin))} 95 ${cy(i)} 145 ${cy(i)}" stroke="${pending===i?'#dd633c':'#635696'}" stroke-width="${pending===i?4:2}"/>`).join('')}</svg>
   ${ports.map((p,i)=>`<button class="port" data-port="${p}" style="top:${py(i)}px" aria-pressed="${pending!=null&&pinGroups[parts[pending].type].includes(p)}">${pinGroups.led.includes(p)?'~':''}${pinLabel(p)}</button>`).join('')}
   ${parts.map(({type,pin},i)=>`<div class="part" style="top:${cy(i)}px"><button class="jack" aria-label="Контакт ${pinLabel(pin)}" data-jack="${i}" aria-pressed="${pending===i}"></button><button class="partBody" data-body="${i}">${icon(kit[type][1])} ${pinLabel(pin)}</button></div>`).join('')}
  </div>${kinds.map(k=>`<button class="row kitBlock"><b>${kit[k][0]}</b><small>${mapped[k].map(pinLabel).join(' ')}</small>${icon('pen')}</button>`).join('')}`
  for(const b of patch.querySelectorAll('[data-port]'))b.onclick=()=>connect(+b.dataset.port)
  for(const b of patch.querySelectorAll('[data-jack]'))b.onclick=()=>{pop.hidden=true;pending=pending===+b.dataset.jack?null:+b.dataset.jack;render()}
  for(const b of patch.querySelectorAll('[data-body]'))b.onclick=()=>settings(+b.dataset.body)
  patch.querySelectorAll('.kitBlock').forEach((btn,i)=>btn.onclick=()=>settings(-i-1))
  apply.disabled=!kinds.length&&!parts.some(p=>!boardInputs.includes(p.pin))
 }
 for(const tile of root.querySelectorAll('[data-kind]')){
  let drag
  tile.onpointerdown=e=>{
   if(e.button!==0)return
   drag={x:e.clientX,y:e.clientY};tile.setPointerCapture(e.pointerId)
  }
  tile.onpointermove=e=>{
   if(!drag)return
   if(!drag.ghost&&e.clientY-drag.y>9){
    const ghost=drag.ghost=tile.cloneNode(true)
    ghost.className='dragPart';root.append(ghost)
   }
   if(drag.ghost){
    drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'
    patch.classList.toggle('over',patch.contains(document.elementFromPoint(e.clientX,e.clientY)))
   }
  }
  tile.onpointerup=e=>{
   if(drag?.ghost){
    if(patch.contains(document.elementFromPoint(e.clientX,e.clientY)))add(tile.dataset.kind)
    drag.ghost.remove();patch.classList.remove('over')
   }else if(drag&&Math.abs(e.clientX-drag.x)<8)add(tile.dataset.kind)
   drag=null
  }
  tile.onpointercancel=()=>{drag?.ghost?.remove();drag=null;patch.classList.remove('over')}
  tile.onclick=e=>{if(!e.detail&&e.pointerType!=='touch')add(tile.dataset.kind)}
 }
 apply.onclick=()=>{
  const original=customLab(),oldKey=boardDraftKey(original,5)
  ui.customPins=parts.map(p=>p.pin);ui.kitKinds=kinds;delete ui.kitKind
  if(ui.boardDrafts[oldKey]===original.sketch)delete ui.boardDrafts[oldKey]
  save();openLab(5)
 }
 render();dialog.showModal();dialog.scrollTop=0
}
labStyles.textContent+=`
dialog:has(.builder){padding:12px 14px calc(12px + env(safe-area-inset-bottom));width:min(100%,520px);overflow:visible}
.builder{position:relative}
.builder .kitBlock{margin-top:8px;padding:8px 12px;color:#242421;background:#ffefa9}
.builder .kitBlock small{color:#544c39;word-spacing:3px}
.builder .kitBlock svg{flex:none}
.partsRail{display:flex;gap:8px;overflow-x:auto;padding:6px 0 10px;scrollbar-width:none}
.partsRail button,.dragPart{display:grid;justify-items:center;gap:5px;flex:none;padding:10px 12px;touch-action:pan-x;background:#ddd6fc;color:#242421;user-select:none;-webkit-user-select:none}
.partsRail button:nth-child(3n){background:#ffdbca}
.partsRail button:nth-child(3n+2){background:#d3ebd9}
.partsRail small,.dragPart small{color:#242421;font-size:.8rem}
.dragPart{position:fixed;z-index:6;transform:translate(-50%,-50%);pointer-events:none}
.patch{border-radius:20px;overflow:auto;max-height:46dvh;background:#ffe287;padding:10px;color:#242421}
.patch.over{outline:3px solid #6bba8a}
.wireField{position:relative}
.wireField>svg{width:100%;height:100%}
.wireField:before{content:'';position:absolute;inset:0 auto 0 0;width:20%;background:#c9bdf7;border-radius:12px}
.wireField .port,.wireField .part{position:absolute;transform:translateY(-50%);display:flex;align-items:center}
.wireField .port{width:22%;left:0;padding:0 2px;justify-content:space-between;font-size:.8rem;color:#242421;background:none;min-height:32px}
.port:after,.jack:after{content:'';display:block;width:11px;height:11px;border:2px solid #242421;border-radius:50%;background:white}
.wireField .part{left:48%;right:0}
.wireField .part button{padding:0;background:none;color:#242421}
.wireField .part .jack{width:40px;margin-left:-20px;display:grid;place-items:center}
.wireField .part .partBody{background:#fffaf0;flex:1}
.port[aria-pressed=true]:after,.jack[aria-pressed=true]:after{background:#ef8254}
.builder .kitPopover{position:absolute;top:2px;left:0;right:0;background:var(--panel);border-radius:20px;box-shadow:0 8px 30px #0003;padding:12px 16px;z-index:3}
.builder .kitPopover .removePart{color:#c45349}
.kitPopover .levels button{min-width:42px}
.freeLab .sim .editParts{margin:0 4px 0 0;width:38px}
`
