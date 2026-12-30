// Draw the exam schedule table, sorted by date.
function renderExams() {
  const host = document.getElementById("examsList");
  const items = appData.exams.slice().sort((a,b)=>a.date.localeCompare(b.date));
  if (!items.length) { host.innerHTML = '<div class="empty">No exams scheduled yet.</div>'; return; }
  host.innerHTML = `<table><thead><tr><th>Exam</th><th>Subject</th><th>Date</th><th>Time</th><th>Venue</th><th>Actions</th></tr></thead><tbody>${items.map(x=>`<tr><td>${escapeHTML(x.type)}</td><td>${escapeHTML(subjectName(x.subjectId))}</td><td>${escapeHTML(x.date)}</td><td>${escapeHTML(x.time || "—")}</td><td>${escapeHTML(x.venue || "—")}</td><td><button class="small-btn" data-edit="exams" data-id="${x.id}">Edit</button> <button class="small-btn delete" data-delete="exams" data-id="${x.id}">Delete</button></td></tr>`).join("")}</tbody></table>`;
}
// Form fields for adding or editing an exam.
function examFields(item = {}) {
  return [
    {name:"type",label:"Examination type",type:"select",required:true,value:item.type || "Mid-Term",options:["Mid-Term","Pre-Board","Final Board","Unit Test","Other"].map(x=>({value:x,label:x}))},
    {name:"subjectId",label:"Subject",type:"select",required:true,value:item.subjectId || "",options:appData.subjects.map(s=>({value:s.id,label:s.name}))},
    {name:"date",label:"Exam date",type:"date",required:true,value:item.date || ""},
    {name:"time",label:"Exam time (optional)",type:"time",value:item.time || ""},
    {name:"venue",label:"Room / venue (optional)",value:item.venue || ""}
  ];
}
