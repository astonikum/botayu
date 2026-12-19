for(const [id,rows] of Object.entries(regionalTasks)){
 courses[id]=rows.map(([name,num,p,hint,r])=>[name,'',hint,()=>{
  const path={olmath:'math/tasks-math-9-11-day'+(num==='9.7'?2:1)+'-reg',olphys:'phys/tasks-phys-9-teor-reg',robot:'robo/tasks-robo-9-teor',olcode:'iikt/tasks-iikt-9-11-day'+(Number(num)<5?1:2)+'-reg'}[id]
  return {p:escapeText(p)+`<p><a target="_blank" rel="noopener noreferrer" href="${archive+path}-25-26.pdf">Источник за 2025–2026 год  Задача ${num}</a></p>`,a:'Проверьте вывод и все граничные случаи.',r,extended:true,hint:'Адаптация ВсОШ РО  '+name}
 }])
}
