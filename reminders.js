// Draw assignments or projects. Projects are shown as cards, assignments as a table.
function renderTasks(type) {
  const isProject = type === "projects";
  const host = document.getElementById(isProject ? "projectsList" : "assignmentsList");
  const items = appData[type].slice().sort((a,b)=>a.due.localeCompare(b.due));
  if (!items.length) { host.innerHTML = `<div class="empty">${isProject ? "No projects added yet." : "No assignments added yet."}</div>`; return; }
  if (isProject) {
    host.innerHTML = items.map(x=>`<article class="item-card"><span class="badge">${escapeHTML(subjectName(x.subjectId))}</span><h3>${escapeHTML(x.title)}</h3><p>Due: ${escapeHTML(x.due)}</p><p>${escapeHTML(x.description || "No description")}</p><p>Status: <span class="badge ${x.status==="Completed"?"done":""}">${escapeHTML(x.status)}</span></p><div class="item-actions"><button class="small-btn" data-edit="projects" data-id="${x.id}">Edit</button><button class="small-btn delete" data-delete="projects" data-id="${x.id}">Delete</button></div></article>`).join("");
  } else {
    host.innerHTML = `<table><thead><tr><th>Assignment</th><th>Subject</th><th>Due date</th><th>Status</th><th>Actions</th></tr></thead><tbody>${items.map(x=>`<tr><td>${escapeHTML(x.title)}</td><td>${escapeHTML(subjectName(x.subjectId))}</td><td>${escapeHTML(x.due)}</td><td><span class="badge ${x.status==="Completed"?"done":""}">${escapeHTML(x.status)}</span></td><td><button class="small-btn" data-edit="assignments" data-id="${x.id}">Edit</button> <button class="small-btn delete" data-delete="assignments" data-id="${x.id}">Delete</button></td></tr>`).join("")}</tbody></table>`;
  }
}
// Form fields for assignments and projects.
function taskFields(item = {}) {
  return [
    {name:"title",label:"Title",required:true,value:item.title || ""},
    {name:"subjectId",label:"Subject",type:"select",required:true,value:item.subjectId || "",options:appData.subjects.map(s=>({value:s.id,label:s.name}))},
    {name:"due",label:"Due date",type:"date",required:true,value:item.due || ""},
    {name:"status",label:"Status",type:"select",value:item.status || "Pending",options:["Pending","In progress","Completed"].map(x=>({value:x,label:x}))},
    {name:"description",label:"Description (optional)",type:"textarea",full:true,value:item.description || ""}
  ];
}
