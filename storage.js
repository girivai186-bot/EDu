// Central localStorage helper. Data stays in this browser on this device.
// Key used to save all EduTrack data in LocalStorage. Change the version suffix if the data format changes.
const STORAGE_KEY = "edutrack_data_v1";
// Empty data structure used for new users or when nothing has been saved yet.
const emptyData = () => ({
  profile: { name: "", institution: "", level: "" },
  subjects: [], routine: [], assignments: [], projects: [], exams: [], marks: []
});
// Load saved data when the page opens and keep it in memory as appData.
let appData = loadData();

// Read data from LocalStorage. Returns the defaults if nothing is saved or the data cannot be read.
function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    // Merge saved data with the defaults so missing fields never cause errors.
    return saved ? { ...emptyData(), ...JSON.parse(saved) } : emptyData();
  } catch (error) {
    console.error("Could not load saved data:", error);
    return emptyData();
  }
}
// Write appData to LocalStorage, then redraw every part of the page.
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
  renderApp();
}
// Create a simple unique ID from the current time and a random string.
function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
// Escape special HTML characters so user input is shown as plain text (prevents HTML injection).
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}
// Show a short notification message at the bottom of the screen.
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}
// Return the name of a subject from its ID, or a fallback text if it is not found.
function subjectName(id) {
  return appData.subjects.find(item => item.id === id)?.name || "No subject";
}
