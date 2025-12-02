const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ----- In-memory "database" (for now, just in RAM) -----
let nextId = 3;
let tasks = [
  { id: 1, title: 'Learn Node.js', done: false },
  { id: 2, title: 'Build my first fullstack app', done: false },
];

// ----- Middleware -----
app.use(express.json()); // parse JSON body
app.use(express.static(path.join(__dirname, 'public'))); // serve files from /public

// ----- API ROUTES -----

// Get all tasks
app.get('/api/tasks', (req, res) => {
  res.json(tasks);
});

// Create new task
app.post('/api/tasks', (req, res) => {
  const title = (req.body.title || '').trim();
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }
  const newTask = { id: nextId++, title, done: false };
  tasks.push(newTask);
  res.status(201).json(newTask);
});

// Toggle task done/undone
app.patch('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find(t => t.id === id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  task.done = !task.done;
  res.json(task);
});

// Delete a task
app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }
  const deleted = tasks.splice(index, 1)[0];
  res.json(deleted);
});

// Optional health route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// ----- Start server -----
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
