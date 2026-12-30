// Day names. The index matches JavaScript's getDay() (0 = Sunday).
const weekdays = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
// Draw the weekly class table, sorted by day and then by start time.
function renderRoutine() {
  const host = document.getElementById("routineList");
  const rows = [...appData.routine].sort((a,b) => weekdays.indexOf(a.day)-weekdays.indexOf(b.day) || a.start.localeCompare(b.start));
  if (!rows.length) { host.innerHTML = '<div class="empty">No classes added. Add your weekly class timetable.</div>'; return; }
  host.innerHTML = `<table><thead><tr><th>Day</th><th>Time</th><th>Subject</th><th>Room</th><th>Teacher</th><th>Actions</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${escapeHTML(r.day)}</td><td>${escapeHTML(r.start)} – ${escapeHTML(r.end)}</td><td>${escapeHTML(subjectName(r.subjectId))}</td><td>${escapeHTML(r.room || "—")}</td><td>${escapeHTML(r.teacher || "—")}</td><td><button class="small-btn" data-edit="routine" data-id="${r.id}">Edit</button> <button class="small-btn delete" data-delete="routine" data-id="${r.id}">Delete</button></td></tr>`).join("")}</tbody></table>`;
}
// Form fields for adding or editing a class.
function routineFields(item = {}) {
  return [
    {name:"day",label:"Day",type:"select",required:true,value:item.day || "Sunday",options:weekdays.map(x=>({value:x,label:x}))},
    {name:"subjectId",label:"Subject",type:"select",required:true,value:item.subjectId || "",options:appData.subjects.map(s=>({value:s.id,label:s.name}))},
    {name:"start",label:"Start time",type:"time",required:true,value:item.start || ""},
    {name:"end",label:"End time",type:"time",required:true,value:item.end || ""},
    {name:"room",label:"Room (optional)",value:item.room || ""},
    {name:"teacher",label:"Teacher (optional)",value:item.teacher || ""}
  ];
}
