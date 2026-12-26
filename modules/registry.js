function registerCourses(){
for(const [id,rows] of Object.entries(regionalTasks)){
 courses[id]=rows.map(([name,num,p,hint,r],i)=>[name,'',hint,()=>{
  if(!num)return {...p(),hint:'Тренировка  '+name,numeric:true,level:2}
  const path={olmath:'math/tasks-math-9-11-day'+(num==='9.7'?2:1)+'-reg',olphys:'phys/tasks-phys-9-teor-reg',robot:num.startsWith('10-')?'robo/tasks-robo-10-11-teor':'robo/tasks-robo-9-teor',olcode:'iikt/tasks-iikt-9-11-day'+(Number(num)<5?1:2)+'-reg'}[id]
  return {p:escapeText(p)+`<p><a target="_blank" rel="noopener noreferrer" href="${archive+path}-25-26.pdf">Источник за 2025–2026 год  Задача ${num}</a></p>`,a:id==='robot'?String(robotAnswers[i]):'Проверьте вывод и все граничные случаи.',r,extended:id!=='robot',numeric:id==='robot',hint:'Адаптация ВсОШ РО  '+name}
 }])
}
}
registerCourses()
