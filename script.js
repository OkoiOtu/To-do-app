// ==============================
// SPA Navigation + Tasks + Calendar + Dashboard Tasks (Complete & Fixed)
// ==============================

document.addEventListener('DOMContentLoaded', () => {
  /* ---------------------------
     NAVIGATION (SPA-ish)
     --------------------------- */
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('.page-section');
  const menuToggle = document.getElementById('menu-toggle');
  const overlay = document.querySelector('.overlay');

  function showSectionById(id) {
    const target = document.getElementById(id);
    if (!target) return console.warn(`No section found with id="${id}"`);
    sections.forEach(s => s.classList.remove('active'));
    target.classList.add('active');
  }

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      const targetId = item.dataset.target;
      targetId ? showSectionById(targetId) : showSectionById(item.textContent.trim().toLowerCase().split(/\s+/)[0]);

      if (menuToggle && menuToggle.checked) menuToggle.checked = false;
    });
  });

  overlay?.addEventListener('click', () => (menuToggle.checked = false));

  // align nav highlight
  (function syncInitialNav() {
    const initiallyActive = document.querySelector('.page-section.active');
    if (!initiallyActive) return;
    const id = initiallyActive.id;
    const navMatch = document.querySelector(`.nav-item[data-target="${id}"]`);
    if (navMatch) {
      navItems.forEach(n => n.classList.remove('active'));
      navMatch.classList.add('active');
    }
  })();

  /* ---------------------------
     TASKS (Simple Tasks Section)
     --------------------------- */
  const addTaskBtn = document.getElementById('addTaskBtn');
  const newTaskInput = document.getElementById('newTaskInput');
  const taskList = document.getElementById('taskList');

  if (addTaskBtn && newTaskInput && taskList) {
    addTaskBtn.addEventListener('click', () => {
      const taskText = newTaskInput.value.trim();
      if (!taskText) return;
      const li = document.createElement('li');
      li.className = 'task-item';
      li.innerHTML = `
        <input type="checkbox" class="task-checkbox" />
        <span class="task-text">${escapeHtml(taskText)}</span>
        <span class="task-tag low">Low</span>
        <button class="delete-btn" aria-label="Delete task">✖</button>
      `;
      taskList.appendChild(li);
      newTaskInput.value = '';
      newTaskInput.focus();
    });

    newTaskInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addTaskBtn.click();
      }
    });

    taskList.addEventListener('click', (e) => {
      if (e.target.classList.contains('delete-btn')) {
        if (confirm('Are you sure you want to delete this task?')) {
          e.target.closest('.task-item')?.remove();
        }
      }
    });

    taskList.addEventListener('change', (e) => {
      if (e.target.classList.contains('task-checkbox')) {
        const textEl = e.target.closest('.task-item')?.querySelector('.task-text');
        if (textEl) {
          if (e.target.checked) {
            textEl.style.textDecoration = 'line-through';
            textEl.style.opacity = '0.6';
          } else {
            textEl.style.textDecoration = 'none';
            textEl.style.opacity = '1';
          }
        }
      }
    });
  }

  function escapeHtml(unsafe) {
    return String(unsafe).replace(/[&<>"'`=\/]/g, s =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s])
    );
  }

  /* ---------------------------
     CALENDAR
     --------------------------- */
  let calendarEvents = JSON.parse(localStorage.getItem('calendarEvents') || '{}');
  const daysContainer = document.getElementById('daysContainer');
  const monthYear = document.getElementById('monthYear');
  const prevMonth = document.getElementById('prevMonth');
  const nextMonth = document.getElementById('nextMonth');

  let currentDate = new Date();
  let selectedDate = null;

  function renderCalendar() {
    if (!daysContainer || !monthYear) return;
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    monthYear.textContent = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevLastDay = new Date(year, month, 0).getDate();
    const totalDays = lastDay.getDate();
    const startDay = firstDay.getDay();

    let daysHTML = '';

    for (let x = startDay; x > 0; x--) {
      daysHTML += `<div class="day inactive">${prevLastDay - x + 1}</div>`;
    }

    for (let d = 1; d <= totalDays; d++) {
      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const hasEvent = Array.isArray(calendarEvents[dateKey]) && calendarEvents[dateKey].length > 0;
      const today = new Date();
      const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
      const isSelected = selectedDate && formatDateKey(selectedDate) === dateKey;

      daysHTML += `
        <div class="day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}" data-date="${dateKey}">
          ${d}
          ${hasEvent ? '<span class="event-dot"></span>' : ''}
        </div>`;
    }

    const totalCells = startDay + totalDays;
    const nextDays = (totalCells % 7 === 0) ? 0 : (7 - (totalCells % 7));
    for (let n = 1; n <= nextDays; n++) {
      daysHTML += `<div class="day inactive">${n}</div>`;
    }

    daysContainer.innerHTML = daysHTML;
  }

  prevMonth?.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    selectedDate = null;
    updateSelectedTitle();
    renderCalendar();
  });

  nextMonth?.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    selectedDate = null;
    updateSelectedTitle();
    renderCalendar();
  });

  renderCalendar();

  const eventList = document.getElementById('eventList');
  const eventInput = document.getElementById('eventInput');
  const addEventBtn = document.getElementById('addEventBtn');
  const selectedDateTitle = document.getElementById('selectedDateTitle');

  function formatDateKey(date) {
    return date.toISOString().split('T')[0];
  }

  function updateSelectedTitle() {
    if (!selectedDate) {
      selectedDateTitle.textContent = 'Select a date';
      return;
    }
    selectedDateTitle.textContent = `Events for ${selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`;
  }

  function renderEventsForSelected() {
    if (!selectedDate) {
      eventList.innerHTML = `<li style="opacity:0.7">No date selected.</li>`;
      return;
    }
    const key = formatDateKey(selectedDate);
    const events = calendarEvents[key] || [];
    if (events.length === 0) {
      eventList.innerHTML = `<li style="opacity:0.6;">No events for this date.</li>`;
      return;
    }
    eventList.innerHTML = events.map((txt, i) => `<li><span>${escapeHtml(txt)}</span><button data-index="${i}">✖</button></li>`).join('');
  }

  function saveEvents() {
    localStorage.setItem('calendarEvents', JSON.stringify(calendarEvents));
  }

  daysContainer?.addEventListener('click', (e) => {
    const clickedDay = e.target.closest('.day');
    if (!clickedDay || clickedDay.classList.contains('inactive')) return;
    selectedDate = new Date(clickedDay.dataset.date + 'T00:00:00');
    updateSelectedTitle();
    document.querySelectorAll('.day').forEach(d => d.classList.remove('selected'));
    clickedDay.classList.add('selected');
    renderEventsForSelected();
  });

  addEventBtn?.addEventListener('click', () => {
    if (!selectedDate) return alert('Please select a date first!');
    const text = eventInput.value.trim();
    if (!text) return;
    const key = formatDateKey(selectedDate);
    if (!calendarEvents[key]) calendarEvents[key] = [];
    calendarEvents[key].push(text);
    saveEvents();
    eventInput.value = '';
    renderCalendar();
    renderEventsForSelected();
  });

  eventList?.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON') return;
    const idx = Number(e.target.dataset.index);
    const key = formatDateKey(selectedDate);
    if (!calendarEvents[key]) return;
    calendarEvents[key].splice(idx, 1);
    if (calendarEvents[key].length === 0) delete calendarEvents[key];
    saveEvents();
    renderCalendar();
    renderEventsForSelected();
  });

  updateSelectedTitle();
  renderEventsForSelected();
});

// ==============================
// 🧾 Dashboard Dynamic Tasks with Completed Section
// ==============================
const taskModal = document.getElementById('taskModal');
const addTaskBtn = document.getElementById('addDashboardTask');
const closeTaskModal = document.getElementById('closeTaskModal');
const saveTaskBtn = document.getElementById('saveTaskBtn');
const taskContainer = document.getElementById('dashboardTaskContainer');
const completedTaskContainer = document.getElementById('completedTaskContainer');

const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalPriority = document.getElementById('modalPriority');
const modalStatus = document.getElementById('modalStatus');
const modalImage = document.getElementById('modalImage');

let dashboardTasks = JSON.parse(localStorage.getItem('dashboardTasks')) || [];

// 🧩 Render both active and completed tasks
function renderDashboardTasks() {
  taskContainer.innerHTML = '';
  completedTaskContainer.innerHTML = '';

  dashboardTasks.forEach((task, index) => {
    const isCompleted = task.status === 'Completed';
    const taskHTML = `
      <div class="task ${isCompleted ? 'completed-grey' : ''}" data-index="${index}">
        <div class="task-left">
          <input type="checkbox" class="task-check" ${isCompleted ? 'checked' : ''} title="Mark as completed">
          <div class="status-dot ${task.status.replace(/\s+/g, '-').toLowerCase()}"></div>
          <div class="task-content">
            <h4>${task.title}</h4>
            <p class="muted">${task.desc}</p>
            <p class="meta">Priority: <strong>${task.priority}</strong> • Status: <em>${task.status}</em></p>
          </div>
        </div>
        <div class="task-right">
          <img src="${task.image}" alt="Task image" />
          <div class="task-actions">
            <button class="delete-task" title="Delete Task">🗑️</button>
          </div>
        </div>
      </div>
    `;

    if (isCompleted) {
      completedTaskContainer.insertAdjacentHTML('beforeend', taskHTML);
    } else {
      taskContainer.insertAdjacentHTML('beforeend', taskHTML);
    }
  });

  updateTaskStatus();
}

// 🧠 Convert uploaded image to Base64
function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// 🧩 Show modal
addTaskBtn?.addEventListener('click', () => {
  taskModal.classList.remove('hidden');
});

// ❌ Close modal
closeTaskModal?.addEventListener('click', () => {
  taskModal.classList.add('hidden');
});

// 💾 Save new task
saveTaskBtn?.addEventListener('click', async () => {
  const title = modalTitle.value.trim();
  const desc = modalDesc.value.trim();
  const priority = modalPriority.value;
  const status = modalStatus.value;
  const file = modalImage.files[0];

  if (!title) {
    alert('Please enter a task title.');
    return;
  }

  let imageData = 'https://via.placeholder.com/150';
  if (file) imageData = await toBase64(file);

  const newTask = { title, desc, priority, status, image: imageData };
  dashboardTasks.push(newTask);
  localStorage.setItem('dashboardTasks', JSON.stringify(dashboardTasks));

  renderDashboardTasks();
  taskModal.classList.add('hidden');

  modalTitle.value = '';
  modalDesc.value = '';
  modalPriority.value = 'Low';
  modalStatus.value = 'Not Started';
  modalImage.value = '';
});

// 🗑️ Delete task (with confirmation)
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('delete-task')) {
    const taskElement = e.target.closest('.task');
    const index = taskElement.dataset.index;

    const confirmed = confirm('🗑️ Are you sure you want to delete this task?');
    if (confirmed) {
      dashboardTasks.splice(index, 1);
      localStorage.setItem('dashboardTasks', JSON.stringify(dashboardTasks));
      renderDashboardTasks();
    }
  }
});

// ✅ Mark task as completed
document.addEventListener('change', (e) => {
  if (e.target.classList.contains('task-check')) {
    const taskElement = e.target.closest('.task');
    const index = taskElement.dataset.index;
    const task = dashboardTasks[index];

    if (e.target.checked) {
      task.status = 'Completed';
    } else {
      task.status = 'Not Started';
    }

    localStorage.setItem('dashboardTasks', JSON.stringify(dashboardTasks));
    renderDashboardTasks();
  }
});

// 🧮 Update Task Status summary
function updateTaskStatus() {
  const total = dashboardTasks.length;
  const completed = dashboardTasks.filter(t => t.status === 'Completed').length;
  const inProgress = dashboardTasks.filter(t => t.status === 'In Progress').length;
  const notStarted = dashboardTasks.filter(t => t.status === 'Not Started').length;

  const completedPercent = total ? Math.round((completed / total) * 100) : 0;
  const inProgressPercent = total ? Math.round((inProgress / total) * 100) : 0;
  const notStartedPercent = total ? Math.round((notStarted / total) * 100) : 0;

  const rings = document.querySelectorAll('.status-item .ring');
  if (rings[0]) {
    rings[0].style.setProperty('--p', completedPercent);
    rings[0].querySelector('span').textContent = `${completedPercent}%`;
  }
  if (rings[1]) {
    rings[1].style.setProperty('--p', inProgressPercent);
    rings[1].querySelector('span').textContent = `${inProgressPercent}%`;
  }
  if (rings[2]) {
    rings[2].style.setProperty('--p', notStartedPercent);
    rings[2].querySelector('span').textContent = `${notStartedPercent}%`;
  }
}

// Initial render
renderDashboardTasks();

// ==============================
// 📊 Update Task Status Summary (Dynamic)
// ==============================
function updateTaskStatus() {
  const total = dashboardTasks.length;
  const completed = dashboardTasks.filter(t => t.status === 'Completed').length;
  const inProgress = dashboardTasks.filter(t => t.status === 'In Progress').length;
  const notStarted = dashboardTasks.filter(t => t.status === 'Not Started').length;

  const completedPercent = total ? Math.round((completed / total) * 100) : 0;
  const inProgressPercent = total ? Math.round((inProgress / total) * 100) : 0;
  const notStartedPercent = total ? Math.round((notStarted / total) * 100) : 0;

  const rings = document.querySelectorAll('.status-item .ring');
  if (!rings.length) return;

  rings[0].style.setProperty('--p', completedPercent);
  rings[0].querySelector('span').textContent = `${completedPercent}%`;
  rings[1].style.setProperty('--p', inProgressPercent);
  rings[1].querySelector('span').textContent = `${inProgressPercent}%`;
  rings[2].style.setProperty('--p', notStartedPercent);
  rings[2].querySelector('span').textContent = `${notStartedPercent}%`;
}
