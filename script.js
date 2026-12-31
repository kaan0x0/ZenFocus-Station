const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;
const STORAGE_KEY = "zenfocus.tasks.v3";

const clockEl = document.getElementById("clock");
const dateEl = document.getElementById("currentDate");
const timerEl = document.getElementById("timer");
const timerBtn = document.getElementById("timerBtn");
const resetBtn = document.getElementById("resetBtn");
const modeLabel = document.getElementById("modeLabel");
const focusModeBtn = document.getElementById("focusMode");
const breakModeBtn = document.getElementById("breakMode");
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const cityEl = document.getElementById("city");
const tempEl = document.getElementById("temp");
const weatherDescEl = document.getElementById("weatherDesc");
const weatherRetry = document.getElementById("weatherRetry");
const radio = document.getElementById("radioAudio");
const radioBtn = document.getElementById("radioPlayBtn");
const radioStatus = document.getElementById("radioStatus");
const volumeSlider = document.getElementById("volumeSlider");

let mode = "focus";
let remaining = FOCUS_SECONDS;
let timerId = null;
let tasks = loadTasks();

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatTime(total) {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function updateClock() {
  const now = new Date();
  clockEl.textContent = now.toLocaleTimeString("tr-TR");
  dateEl.textContent = now.toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function renderTimer() {
  timerEl.textContent = formatTime(remaining);
  modeLabel.textContent = mode === "focus" ? "Odak" : "Mola";
  focusModeBtn.classList.toggle("active", mode === "focus");
  breakModeBtn.classList.toggle("active", mode === "break");
  document.title = `${formatTime(remaining)} · ZenFocus`;
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
  timerBtn.textContent = remaining === durationFor(mode) ? "Başlat" : "Devam et";
}

function durationFor(nextMode) {
  return nextMode === "focus" ? FOCUS_SECONDS : BREAK_SECONDS;
}

function setMode(nextMode) {
  mode = nextMode;
  remaining = durationFor(mode);
  stopTimer();
  renderTimer();
}

function completeTimer() {
  stopTimer();
  const nextMode = mode === "focus" ? "break" : "focus";
  setMode(nextMode);
  timerBtn.textContent = "Başlat";
}

function tick() {
  if (remaining <= 1) {
    remaining = 0;
    renderTimer();
    completeTimer();
    return;
  }
  remaining -= 1;
  renderTimer();
}

function toggleTimer() {
  if (timerId) {
    stopTimer();
    return;
  }
  timerBtn.textContent = "Duraklat";
  timerId = setInterval(tick, 1000);
}

function renderTasks() {
  taskList.replaceChildren();

  if (!tasks.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Henüz hedef yok. İlkini ekleyerek başlayın.";
    taskList.append(empty);
    progressBar.style.width = "0%";
    progressText.textContent = "0/0 tamamlandı";
    return;
  }

  const done = tasks.filter((task) => task.completed).length;
  progressBar.style.width = `${(done / tasks.length) * 100}%`;
  progressText.textContent = `${done}/${tasks.length} tamamlandı`;

  tasks.forEach((task, index) => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " done" : ""}`;

    const toggle = document.createElement("button");
    toggle.className = "task-main";
    toggle.type = "button";
    toggle.textContent = `${task.completed ? "✓" : "○"}  ${task.text}`;
    toggle.addEventListener("click", () => {
      tasks[index].completed = !tasks[index].completed;
      saveTasks();
      renderTasks();
    });

    const remove = document.createElement("button");
    remove.className = "text-btn";
    remove.type = "button";
    remove.textContent = "Sil";
    remove.addEventListener("click", () => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    });

    item.append(toggle, remove);
    taskList.append(item);
  });
}

async function fetchWeather() {
  cityEl.textContent = "Yükleniyor";
  tempEl.textContent = "--°";
  weatherDescEl.textContent = "Konumunuza göre bakılıyor";
  weatherRetry.hidden = true;

  try {
    const response = await fetch("https://wttr.in/?format=j1");
    if (!response.ok) throw new Error("weather failed");
    const data = await response.json();
    const city = data.nearest_area?.[0]?.areaName?.[0]?.value || "Yakın çevre";
    const current = data.current_condition?.[0];
    cityEl.textContent = city;
    tempEl.textContent = `${current.temp_C}°`;
    weatherDescEl.textContent = current.lang_tr?.[0]?.value || current.weatherDesc?.[0]?.value || "Durum yok";
  } catch {
    cityEl.textContent = "Hava alınamadı";
    weatherDescEl.textContent = "Bağlantıyı kontrol edip yeniden deneyin.";
    weatherRetry.hidden = false;
  }
}

async function toggleRadio() {
  if (radio.paused) {
    try {
      await radio.play();
      radioBtn.textContent = "■";
      radioStatus.textContent = "Canlı yayın";
    } catch {
      radioStatus.textContent = "Yayın açılamadı";
    }
  } else {
    radio.pause();
    radioBtn.textContent = "▶";
    radioStatus.textContent = "Kapalı";
  }
}

timerBtn.addEventListener("click", toggleTimer);
resetBtn.addEventListener("click", () => setMode(mode));
focusModeBtn.addEventListener("click", () => setMode("focus"));
breakModeBtn.addEventListener("click", () => setMode("break"));
weatherRetry.addEventListener("click", fetchWeather);
radioBtn.addEventListener("click", toggleRadio);
volumeSlider.addEventListener("input", (event) => {
  radio.volume = Number(event.target.value);
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.push({ text, completed: false });
  taskInput.value = "";
  saveTasks();
  renderTasks();
});

radio.volume = Number(volumeSlider.value);
updateClock();
setInterval(updateClock, 1000);
renderTimer();
renderTasks();
fetchWeather();
