// Display names for each page, shown in the top heading.
const pageNames = {dashboard:"Dashboard",subjects:"My Subjects",routine:"Class Routine",assignments:"Assignments",projects:"Projects",exams:"Exam Routine",marks:"Marks & Results","exam-overview":"Exam Overview",settings:"Settings"};
// Settings for each add/edit form: the title, the data list it saves to, and its fields.
const configs = {
  subjects:{title:"Subject",collection:"subjects",fields:subjectFields},
  routine:{title:"Class",collection:"routine",fields:routineFields},
  assignments:{title:"Assignment",collection:"assignments",fields:taskFields},
  projects:{title:"Project",collection:"projects",fields:taskFields},
  exams:{title:"Exam",collection:"exams",fields:examFields},
  marks:{title:"Marks",collection:"marks",fields:markFields}
};
// The item currently being added or edited. null when no form is open.
let editing = null;

// Show one page, highlight its menu link, update the heading and set the URL hash.
function navigate(page) {
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+page));
  document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  document.getElementById("pageHeading").textContent = pageNames[page] || "Dashboard";
  document.getElementById("sidebar").classList.remove("open");
  location.hash = page;
}
// Build the HTML for one form field (text, date, dropdown or multi-line text box).
function fieldHTML(f) {
  const id = "field-"+f.name, required = f.required ? "required" : "";
  let control = "";
  if (f.type === "select") {
    control = `<select id="${id}" name="${f.name}" ${required}><option value="">Choose...</option>${(f.options||[]).map(o=>`<option value="${escapeHTML(o.value)}" ${String(o.value)===String(f.value)?"selected":""}>${escapeHTML(o.label)}</option>`).join("")}</select>`;
  } else if (f.type === "textarea") {
    control = `<textarea id="${id}" name="${f.name}" ${required}>${escapeHTML(f.value)}</textarea>`;
  } else {
    control = `<input id="${id}" name="${f.name}" type="${f.type||"text"}" value="${escapeHTML(f.value)}" ${required} ${f.min!==undefined?`min="${f.min}"`:""}>`;
  }
  return `<label class="${f.full?"form-full":""}">${escapeHTML(f.label)}${control}</label>`;
}
// Open the add/edit dialog. Most pages need at least one subject to exist first.
function openForm(kind,id=null) {
  const config = configs[kind], collection = config.collection;
  if ((kind==="routine"||kind==="assignments"||kind==="projects"||kind==="exams"||kind==="marks") && !appData.subjects.length) {
    showToast("Please add a subject first."); navigate("subjects"); return;
  }
  const item = id ? appData[collection].find(x=>x.id===id) : {};
  editing = {kind,id};
  document.getElementById("dialogTitle").textContent = `${id?"Edit":"Add"} ${config.title.toLowerCase()}`;
  document.getElementById("formFields").innerHTML = config.fields(item||{}).map(fieldHTML).join("");
  document.getElementById("entryDialog").showModal();
}
// Close the dialog and clear the editing state.
function closeForm(){document.getElementById("entryDialog").close();editing=null;}
// Refresh every part of the app with the latest data.
function renderApp() {
  renderSubjects(); renderRoutine(); renderRoutineDay(0); renderTasks("assignments"); renderTasks("projects"); renderExams(); renderMarks(); renderDashboard(); renderProfile();
}
// Fill the dashboard cards and lists with summary information.
function renderDashboard() {
  const today = new Date(), day = weekdays[today.getDay()];
  document.getElementById("statSubjects").textContent = appData.subjects.length;
  document.getElementById("statPending").textContent = appData.assignments.filter(x=>x.status!=="Completed").length;
  document.getElementById("statProjects").textContent = appData.projects.filter(x=>x.status!=="Completed").length;
  document.getElementById("statExams").textContent = appData.exams.filter(x=>x.date>=today.toISOString().slice(0,10)).length;
  renderDayClasses(0);
  const tasks = [...appData.assignments,...appData.projects].filter(x=>x.status!=="Completed" && x.due>=today.toISOString().slice(0,10)).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,4);
  document.getElementById("dashboardDeadlines").innerHTML = tasks.length ? tasks.map(x=>`<p class="list-row"><b>${escapeHTML(x.title)}</b><span>${escapeHTML(x.due)}</span></p>`).join("") : "No upcoming deadlines.";
  const marks = appData.marks.slice(-4).reverse();
  document.getElementById("dashboardMarks").innerHTML = marks.length ? marks.map(x=>`<p class="list-row"><b>${escapeHTML(subjectName(x.subjectId))} · ${escapeHTML(x.type)}</b><span>${x.obtained}/${x.full}</span></p>`).join("") : "No marks entered yet.";
  document.getElementById("pendingTasks").textContent = appData.assignments.concat(appData.projects).filter(x=>x.status!=="Completed").length;
  document.getElementById("completedTasks").textContent = appData.assignments.concat(appData.projects).filter(x=>x.status==="Completed").length;
}
// Show yesterday, today or tomorrow's classes from the weekly routine.
function renderDayClasses(offset) {
  const date = new Date(); date.setDate(date.getDate() + Number(offset));
  const day = weekdays[date.getDay()];
  const host = document.getElementById("todayClasses");
  const dateLabel = document.getElementById("classDayDate");
  const label = offset === -1 ? "Yesterday" : offset === 1 ? "Tomorrow" : "Today";
  dateLabel.textContent = `${label} · ${date.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}`;
  document.querySelectorAll(".day-tab").forEach(b=>b.classList.toggle("active",Number(b.dataset.dayOffset)===Number(offset)));
  const classes = appData.routine.filter(x=>x.day===day).sort((a,b)=>a.start.localeCompare(b.start));
  host.className = classes.length ? "day-class-list" : "empty";
  host.innerHTML = classes.length ? classes.map(x=>`<p class="list-row"><b>${escapeHTML(subjectName(x.subjectId))}</b><span>${escapeHTML(x.start)} – ${escapeHTML(x.end)}</span></p>`).join("") : `No classes scheduled for ${label.toLowerCase()}.`;
}
// Show the selected day on the Class Routine page while keeping the full weekly timetable below.
function renderRoutineDay(offset) {
  const date = new Date();
  date.setDate(date.getDate() + Number(offset));
  const day = weekdays[date.getDay()];
  const label = offset === -1 ? "Yesterday" : offset === 1 ? "Tomorrow" : "Today";
  const dateLabel = document.getElementById("routineDayDate");
  const host = document.getElementById("routineDayClasses");
  if (!dateLabel || !host) return;
  dateLabel.textContent = `${label} · ${date.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}`;
  document.querySelectorAll("[data-routine-day-offset]").forEach(button => {
    const active = Number(button.dataset.routineDayOffset) === Number(offset);
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
  const classes = appData.routine.filter(item => item.day === day).sort((a,b) => a.start.localeCompare(b.start));
  host.className = classes.length ? "day-class-list" : "empty";
  host.innerHTML = classes.length
    ? classes.map(item => `<p class="list-row"><b>${escapeHTML(subjectName(item.subjectId))}</b><span>${escapeHTML(item.start)} – ${escapeHTML(item.end)}${item.room ? ` · ${escapeHTML(item.room)}` : ""}</span></p>`).join("")
    : `No classes scheduled for ${label.toLowerCase()}.`;
}

// Fill the profile fields in Settings and the name and avatar shown in the top bar.
function renderProfile() {
  const p=appData.profile;
  document.getElementById("studentName").value=p.name||"";
  document.getElementById("institutionName").value=p.institution||"";
  document.getElementById("studentLevel").value=p.level||"";
  document.getElementById("topStudentName").textContent=p.name||"Student";
  document.getElementById("avatar").textContent=(p.name||"S").trim().charAt(0).toUpperCase();
  document.getElementById("welcomeTitle").textContent=`Welcome${p.name?", "+p.name:" to EduTrack"}! 👋`;
}
// Sidebar menu clicks switch pages.
document.getElementById("navigation").addEventListener("click",e=>{const b=e.target.closest("[data-page]");if(b)navigate(b.dataset.page);});
// Buttons with data-go (such as 'View routine') switch pages too.
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.go)));
// Open or close the sidebar on mobile.
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
// Show today's date in the top bar.
document.getElementById("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",year:"numeric",month:"long",day:"numeric"});
// Each Add button opens the matching form.
document.getElementById("addSubject").onclick=()=>openForm("subjects");
document.getElementById("addRoutine").onclick=()=>openForm("routine");
document.getElementById("addAssignment").onclick=()=>openForm("assignments");
document.getElementById("addProject").onclick=()=>openForm("projects");
document.getElementById("addExam").onclick=()=>openForm("exams");
document.getElementById("addMark").onclick=()=>openForm("marks");
// Close the dialog with the close (×) or Cancel button.
document.getElementById("closeDialog").onclick=closeForm;
document.getElementById("cancelDialog").onclick=closeForm;
// Save the add/edit form.
document.getElementById("entryForm").addEventListener("submit",e=>{
  e.preventDefault(); if(!editing)return;
  const {kind,id}=editing, config=configs[kind], values=Object.fromEntries(new FormData(e.target).entries());
  // Validation: obtained marks cannot be more than the full marks.
  if(kind==="marks" && Number(values.obtained)>Number(values.full)){showToast("Obtained marks cannot exceed full marks.");return;}
  // Validation: a class must end after it starts.
  if(kind==="routine" && values.end<=values.start){showToast("End time must be after start time.");return;}
  const list=appData[config.collection];
  // Editing replaces the existing item. Otherwise add a new item with a new ID.
  if(id){const index=list.findIndex(x=>x.id===id);list[index]={...list[index],...values};}
  else list.push({id:makeId(),...values});
  saveData();closeForm();showToast(`${config.title} saved successfully.`);
});
// Handle Edit and Delete clicks anywhere on the page (event delegation).
document.addEventListener("click",e=>{
  const dayTab=e.target.closest("[data-day-offset]"); if(dayTab){renderDayClasses(Number(dayTab.dataset.dayOffset));return;}
  const routineDayTab = e.target.closest("[data-routine-day-offset]");
  if (routineDayTab) { renderRoutineDay(Number(routineDayTab.dataset.routineDayOffset)); return; }
  const edit=e.target.closest("[data-edit]"), del=e.target.closest("[data-delete]");
  if(edit)openForm(edit.dataset.edit,edit.dataset.id);
  // Ask for confirmation, then remove the item from the list.
  if(del){const kind=del.dataset.delete,config=configs[kind];if(confirm(`Delete this ${config.title.toLowerCase()}?`)){appData[config.collection]=appData[config.collection].filter(x=>x.id!==del.dataset.id);saveData();showToast("Item deleted.");}}
});
// Save the student profile from the Settings form.
document.getElementById("profileForm").addEventListener("submit",e=>{
  e.preventDefault();appData.profile={name:document.getElementById("studentName").value.trim(),institution:document.getElementById("institutionName").value.trim(),level:document.getElementById("studentLevel").value};saveData();showToast("Profile saved.");
});
// Delete all data after the user confirms.
document.getElementById("clearData").onclick=()=>{
  if(confirm("This will permanently delete all EduTrack data saved in this browser. Continue?")){appData=emptyData();saveData();showToast("All local data cleared.");}
};
// Support browser Back/Forward by responding to URL hash changes.
window.addEventListener("hashchange",()=>{const page=location.hash.replace("#","");if(pageNames[page])navigate(page);});
// Draw the app when it starts, then open the page given in the URL hash, if any.
renderApp();
if(pageNames[location.hash.replace("#","")])navigate(location.hash.replace("#",""));
