const STORAGE_KEY = "tasks_v1";
let tasks = [];
let filter = "all";

const form = document.getElementById("taskForm");
const titleInput = document.getElementById("title");
const categoryInput = document.getElementById("category");
const dueInput = document.getElementById("due");
const taskList = document.getElementById("taskList");
const progress = document.getElementById("progress");
const stats = document.getElementById("stats");
const searchInput = document.getElementById("search");
const filters = document.querySelectorAll(".filter");

// Load tasks
window.onload = () => {
  tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  render();
  updateClock();
  setInterval(updateClock, 1000);
};

// Add task
form.addEventListener("submit", e => {
  e.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return alert("Please enter a task");

  tasks.push({
    id: Date.now(),
    title,
    category: categoryInput.value,
    due: dueInput.value || null,
    completed: false,
  });
  titleInput.value = "";
  dueInput.value = "";
  save();
});

// Toggle completion
function toggleComplete(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    save();
  }
}

// Edit
function editTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  const newTitle = prompt("Edit Task Title:", task.title);
  if (newTitle) {
    task.title = newTitle;
    save();
  }
}

// Delete
function deleteTask(id) {
  if (confirm("Delete this task?")) {
    tasks = tasks.filter(t => t.id !== id);
    save();
  }
}

// Save to storage
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  render();
}

// Render list
function render() {
  const search = searchInput.value.toLowerCase();
  let filtered = tasks.filter(t =>
    t.title.toLowerCase().includes(search)
  );

  if (filter === "active") filtered = filtered.filter(t => !t.completed);
  if (filter === "completed") filtered = filtered.filter(t => t.completed);
  if (filter === "today") {
    const today = new Date().toISOString().split("T")[0];
    filtered = filtered.filter(t => t.due === today);
  }

  taskList.innerHTML = "";
  filtered.forEach(t => {
    const li = document.createElement("li");
    li.className = "task" + (t.completed ? " completed" : "");
    li.innerHTML = `
      <div>
        <div class="title">${t.title}</div>
        <div class="meta">${t.category}${t.due ? " • Due: " + t.due : ""}</div>
      </div>
      <div>
        <button onclick="toggleComplete(${t.id})">✔</button>
        <button onclick="editTask(${t.id})">✎</button>
        <button onclick="deleteTask(${t.id})">🗑</button>
      </div>
    `;
    taskList.appendChild(li);
  });
  updateProgress();
}

// Update progress
function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  progress.style.width = percent + "%";
  stats.textContent = `${done} / ${total} tasks completed`;
}

// Filters
filters.forEach(btn =>
  btn.addEventListener("click", () => {
    filters.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    filter = btn.dataset.filter;
    render();
  })
);

// Clear completed
document.getElementById("clearCompleted").onclick = () => {
  tasks = tasks.filter(t => !t.completed);
  save();
};

// Clear all
document.getElementById("clearAll").onclick = () => {
  if (confirm("Delete all tasks?")) {
    tasks = [];
    save();
  }
};

// Export JSON
document.getElementById("exportBtn").onclick = () => {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], {
    type: "application/json",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "tasks.json";
  a.click();
};

// Search
searchInput.addEventListener("input", render);

// Clock
function updateClock() {
  document.getElementById("clock").textContent = new Date().toLocaleString();
}
