// HAVA DURUMU
async function fetchWeather() {
    try {
        const res = await fetch('https://wttr.in/?format=j1');
        const data = await res.json();
        const city = data.nearest_area[0].areaName[0].value;
        const current = data.current_condition[0];
        document.getElementById('city').innerText = city.toUpperCase();
        document.getElementById('temp').innerText = `${current.temp_C}°C`;
        document.getElementById('desc').innerText = current.lang_tr?.[0]?.value || current.weatherDesc[0].value;
    } catch (err) { document.getElementById('city').innerText = "HATA"; }
}

// RADYO
const radio = document.getElementById('radioAudio');
const radioBtn = document.getElementById('radioPlayBtn');
const radioStatus = document.getElementById('radioStatus');
function toggleRadio() {
    if (radio.paused) { radio.play(); radioBtn.innerText = "■"; radioBtn.classList.add('playing'); radioStatus.innerText = "Canlı Yayın..."; }
    else { radio.pause(); radioBtn.innerText = "▶"; radioBtn.classList.remove('playing'); radioStatus.innerText = "Durdu"; }
}
function changeVolume(val) { radio.volume = val; }

// SAAT
function updateClock() {
    const now = new Date();
    document.getElementById('clock').innerText = now.toLocaleTimeString('tr-TR');
    document.getElementById('current-date').innerText = now.toLocaleDateString('tr-TR', { weekday:'long', day:'numeric', month:'long' });
}
setInterval(updateClock, 1000);

// SAYAÇ
let timeLeft = 25 * 60;
let timerId = null;
function toggleTimer() {
    const btn = document.getElementById('timerBtn');
    const display = document.getElementById('timer');
    if (timerId) {
        clearInterval(timerId); timerId = null;
        btn.innerText = "Devam Et"; btn.className = "btn btn-paused btn-lg w-100 rounded-pill py-3 fw-bold";
        display.classList.remove('timer-active');
    } else {
        btn.innerText = "Duraklat"; btn.className = "btn btn-running btn-lg w-100 rounded-pill py-3 fw-bold";
        display.classList.add('timer-active');
        timerId = setInterval(() => {
            if(timeLeft > 0) {
                timeLeft--;
                const mins = Math.floor(timeLeft / 60);
                const secs = timeLeft % 60;
                display.innerText = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
            }
        }, 1000);
    }
}
function resetTimer() {
    clearInterval(timerId); timerId = null; timeLeft = 25 * 60;
    document.getElementById('timer').innerText = "25:00";
    document.getElementById('timerBtn').innerText = "Süreci Başlat";
    document.getElementById('timerBtn').className = "btn btn-primary btn-lg w-100 rounded-pill py-3 fw-bold";
}

// GÖREVLER
let tasks = JSON.parse(localStorage.getItem('trTasksV2')) || [];
function renderTasks() {
    const list = document.getElementById('taskList');
    const bar = document.getElementById('progressBar');
    const txt = document.getElementById('progressText');
    if (tasks.length === 0) {
        list.innerHTML = `<div class="text-center py-4 opacity-25">Hedef ekle...</div>`;
        bar.style.width = "0%"; txt.innerText = "0/0 Tamamlandı"; return;
    }
    const done = tasks.filter(t => t.completed).length;
    bar.style.width = `${(done / tasks.length) * 100}%`;
    txt.innerText = `${done}/${tasks.length} Tamamlandı`;
    list.innerHTML = tasks.map((t, i) => `
        <li class="list-group-item ${t.completed ? 'task-done' : ''}">
            <div><span class="check-btn" onclick="toggleTask(${i})">${t.completed ? '✅' : '⭕'}</span><span>${t.text}</span></div>
            <button onclick="removeTask(${i})" class="btn btn-sm delete-btn">SİL</button>
        </li>`).join('');
}
function addTask() {
    const input = document.getElementById('taskInput');
    if (input.value.trim()) { tasks.push({ text: input.value, completed: false }); save(); input.value = ''; }
}
function toggleTask(i) { tasks[i].completed = !tasks[i].completed; save(); }
function removeTask(i) { tasks.splice(i, 1); save(); }
function save() { localStorage.setItem('trTasksV2', JSON.stringify(tasks)); renderTasks(); }

renderTasks(); fetchWeather(); updateClock();