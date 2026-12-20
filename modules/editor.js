function highlight(code){
 const cpp=subject==='arduino'||ui.lang==='C++'
 const words=/("(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?|#.*$|\/\/.*$|\b(?:if|elif|else|for|while|in|return|lambda|import|from|def|break|continue|and|or|not|class|const|auto|using|namespace|true|false|True|False|None|void|long|unsigned|static)\b|\b(?:int|str|float|double|bool|range|len|sum|print|input|enumerate|list|map|sorted|vector|string|cout|cin|sort|size_t|std|abs|min|max|append)\b|\b\d+(?:\.\d+)?\b)/gm
 const pattern=cpp?words:new RegExp(words.source.replace(String.raw`\/\/.*$|`,''),'gm')
 return code.split(pattern).map((token,i)=>{
  if(!(i%2))return escapeText(token)
  const kind=/^["']/.test(token)?'str':/^#/.test(token)||token.startsWith('//')&&cpp?'comment':/^\d/.test(token)?'num':/^(int|float|range|str|sum|input|print|len|vector|cout|cin|map|sorted|enumerate|list|std|sort|bool|append|double|string|min|max|abs|size_t)$/.test(token)?'fn':'kw'
  return '<span class="tok-'+kind+'">'+escapeText(token)+'</span>'
 }).join('')
}
function editor(host,value,onedit,compact=false){
 host.innerHTML=`<div class="editor"><div class="editbar"><small>${subject==='arduino'?'Arduino C++':ui.lang}</small><button type="button" aria-label="Отступ">⇥</button>${['(',')','[',']',':','=',';'].map(c=>'<button type="button">'+c+'</button>').join('')}</div>
 <div class="pad"><div class="numbers" aria-hidden="true"></div><pre aria-hidden="true"></pre><textarea rows="1" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" wrap="off" aria-label="Редактор кода" maxlength="16000"></textarea></div></div>`
 const field=host.querySelector('textarea'),mirror=host.querySelector('pre'),nums=host.querySelector('.numbers')
 const wrap=host.classList.contains('sketch')
 if(wrap)field.wrap='soft'
 const scroll=()=>{mirror.scrollTop=nums.scrollTop=field.scrollTop;mirror.scrollLeft=field.scrollLeft}
 field.oninput=()=>{
  const count=field.value.split('\n').length
  field.rows=Math.min(14,Math.max(compact?1:6,count))
  mirror.innerHTML=wrap?field.value.split('\n').map(line=>'<span>'+highlight(line)+'</span>').join(''):highlight(field.value)+'\n'
  nums.textContent=range(count,1).join('\n')
  if(wrap){
   field.style.height='auto'
   field.style.height=Math.min(520,field.scrollHeight)+'px'
  }
  scroll();onedit(field.value)
 }
 field.onscroll=scroll
 const insert=s=>{
  if(field.readOnly)return
  field.setRangeText(s,field.selectionStart,field.selectionEnd,'end')
  field.focus();field.oninput()
 }
 field.onkeydown=e=>{
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();insert('    ')}
  if(e.key==='Enter'&&!e.ctrlKey&&!e.metaKey){
   e.preventDefault()
   const line=field.value.slice(0,field.selectionStart).split('\n').pop()
   insert('\n'+line.match(/^ */)[0]+(/[:{]\s*$/.test(line)?'    ':''))
  }
 }
 host.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>insert(i?btn.textContent:'    '))
 field.value=value;field.oninput()
 return field
}
