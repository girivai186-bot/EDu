// Render marks grouped into separate examination-term sections and update the overview pie chart.
function renderMarks() {
  const host = document.getElementById("marksList");
  const items = appData.marks.slice().sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  const obtained = items.reduce((sum,x)=>sum+Number(x.obtained||0),0);
  const total = items.reduce((sum,x)=>sum+Number(x.full||0),0);
  const remaining = Math.max(0,total-obtained);
  const percentage = total ? Math.max(0,Math.min(100,obtained/total*100)) : 0;
  document.getElementById("totalObtained").textContent = obtained;
  document.getElementById("overallPercentage").textContent = percentage.toFixed(1)+"%";
  document.getElementById("piePercent").textContent = percentage.toFixed(1)+"%";
  document.getElementById("pieObtained").textContent = obtained;
  document.getElementById("pieRemaining").textContent = remaining;
  document.getElementById("marksPie").style.background = `conic-gradient(#2563eb 0 ${percentage}%, #e8edf5 ${percentage}% 100%)`;
  if (!items.length) { host.innerHTML = '<article class="panel empty">No marks recorded. Add an exam result to see your term-wise results.</article>'; return; }
  const terms = ["Mid-Term","Pre-Board","Final Board","Unit Test","Other"];
  host.innerHTML = terms.filter(term=>items.some(x=>(x.type||"Other")===term)).map(term=>{
    const rows=items.filter(x=>(x.type||"Other")===term);
    const termObtained=rows.reduce((sum,x)=>sum+Number(x.obtained||0),0);
    const termFull=rows.reduce((sum,x)=>sum+Number(x.full||0),0);
    const termPct=termFull?(termObtained/termFull*100).toFixed(1):"0.0";
    const termRemaining=Math.max(0,termFull-termObtained);
    const termPercentNumber=termFull?Math.max(0,Math.min(100,termObtained/termFull*100)):0;
    return `<article class="panel term-panel"><div class="term-heading"><div><h3>${escapeHTML(term)}</h3><p>${rows.length} result${rows.length===1?"":"s"} recorded</p></div><span class="term-percentage">${termPct}%</span></div><div class="term-chart-area"><div class="pie-chart term-pie" role="img" aria-label="${escapeHTML(term)} marks pie chart" style="background:conic-gradient(#2563eb 0 ${termPercentNumber}%, #e8edf5 ${termPercentNumber}% 100%)"><span>${termPct}%</span></div><div class="chart-legend"><p><span class="legend-dot obtained-dot"></span><b>Obtained marks</b><strong>${termObtained}</strong></p><p><span class="legend-dot remaining-dot"></span><b>Remaining marks</b><strong>${termRemaining}</strong></p><p class="term-chart-total">Full marks: <strong>${termFull}</strong></p></div></div><div class="table-wrap"><table><thead><tr><th>Subject</th><th>Date</th><th>Obtained</th><th>Full marks</th><th>Percentage</th><th>Actions</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${escapeHTML(subjectName(x.subjectId))}</td><td>${escapeHTML(x.date||"—")}</td><td>${Number(x.obtained)}</td><td>${Number(x.full)}</td><td>${Number(x.full)?(Number(x.obtained)/Number(x.full)*100).toFixed(1):"0.0"}%</td><td><button class="small-btn" data-edit="marks" data-id="${x.id}">Edit</button> <button class="small-btn delete" data-delete="marks" data-id="${x.id}">Delete</button></td></tr>`).join("")}</tbody></table></div></article>`;
  }).join("");
}
// Fields for adding or editing a result. The examination type determines its term section.
function markFields(item = {}) {
  return [
    {name:"type",label:"Term / examination type",type:"select",required:true,value:item.type || "Mid-Term",options:["Mid-Term","Pre-Board","Final Board","Unit Test","Other"].map(x=>({value:x,label:x}))},
    {name:"subjectId",label:"Subject",type:"select",required:true,value:item.subjectId || "",options:appData.subjects.map(s=>({value:s.id,label:s.name}))},
    {name:"date",label:"Exam date",type:"date",value:item.date || ""},
    {name:"obtained",label:"Obtained marks",type:"number",required:true,min:0,value:item.obtained ?? ""},
    {name:"full",label:"Full marks",type:"number",required:true,min:1,value:item.full ?? 100}
  ];
}
