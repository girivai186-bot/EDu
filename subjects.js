// Draw the subject cards, or a message when no subjects exist yet.
function renderSubjects() {
  const host = document.getElementById("subjectsList");
  if (!appData.subjects.length) { host.innerHTML = '<div class="panel empty">No subjects yet. Select “Add subject” to begin.</div>'; return; }
  host.innerHTML = appData.subjects.map(s => `<article class="item-card"><span class="badge">${escapeHTML(s.code || "Subject")}</span><h3>${escapeHTML(s.name)}</h3><p>Teacher: ${escapeHTML(s.teacher || "Not added")}</p><p>Class / room: ${escapeHTML(s.room || "Not added")}</p><div class="item-actions"><button class="small-btn" data-edit="subjects" data-id="${s.id}">Edit</button><button class="small-btn delete" data-delete="subjects" data-id="${s.id}">Delete</button></div></article>`).join("");
}
// Form fields for adding or editing a subject.
function subjectFields(item = {}) {
  return [
    {name:"name",label:"Subject name",required:true,value:item.name || ""},
    {name:"code",label:"Subject code (optional)",value:item.code || ""},
    {name:"teacher",label:"Teacher name (optional)",value:item.teacher || ""},
    {name:"room",label:"Classroom / room (optional)",value:item.room || ""}
  ];
}
