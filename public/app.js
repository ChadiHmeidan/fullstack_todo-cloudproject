const taskListEl = document.getElementById('task-list');
const taskFormEl = document.getElementById('task-form');
const taskInputEl = document.getElementById('task-input');
const statusEl = document.getElementById('status');

const API_BASE = '/api'; // same origin as backend

async function fetchTasks() {
  setStatus('Loading tasks...');
  try {
    const res = await fetch(`${API_BASE}/tasks`);
    const tasks = await res.json();
    renderTasks(tasks);
    setStatus(`Loaded ${tasks.length} tasks`);
  } catch (err) {
    console.error(err);
    setStatus('Error loading tasks');
  }
}

function renderTasks(tasks) {
  taskListEl.innerHTML = '';
  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item';

    const titleSpan = document.createElement('span');
    titleSpan.className = 'task-title';
    if (task.done) titleSpan.classList.add('done');
    titleSpan.textContent = task.title;
    titleSpan.addEventListener('click', () => toggleTask(task.id));

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'task-actions';

    const toggleBtn = document.createElement('button');
    toggleBtn.textContent = task.done ? 'Undo' : 'Done';
    toggleBtn.addEventListener('click', () => toggleTask(task.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    actionsDiv.appendChild(toggleBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(titleSpan);
    li.appendChild(actionsDiv);

    taskListEl.appendChild(li);
  });
}

async function addTask(title) {
  setStatus('Adding task...');
  try {
    const res = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || 'Failed to add task');
    }
    await fetchTasks();
    setStatus('Task added!');
  } catch (err) {
    console.error(err);
    setStatus('Error adding task');
  }
}

async function toggleTask(id) {
  setStatus('Updating task...');
  try {
    const res = await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'PATCH'
    });
    if (!res.ok) throw new Error('Failed to toggle task');
    await fetchTasks();
    setStatus('Task updated');
  } catch (err) {
    console.error(err);
    setStatus('Error updating task');
  }
}

async function deleteTask(id) {
  setStatus('Deleting task...');
  try {
    const res = await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Failed to delete task');
    await fetchTasks();
    setStatus('Task deleted');
  } catch (err) {
    console.error(err);
    setStatus('Error deleting task');
  }
}

function setStatus(msg) {
  statusEl.textContent = msg;
}

taskFormEl.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = taskInputEl.value.trim();
  if (!title) return;
  await addTask(title);
  taskInputEl.value = '';
  taskInputEl.focus();
});

fetchTasks();

