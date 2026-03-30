const express = require('express');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3000;
const TASKS_FILE = './tasks.json';

// Middleware para parsear JSON
app.use(express.json());

// Função para ler tarefas do arquivo
async function readTasks() {
  try {
    const data = await fs.readFile(TASKS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Função para escrever tarefas no arquivo
async function writeTasks(tasks) {
  await fs.writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2));
}

// POST /tasks - Criar nova tarefa
app.post('/tasks', async (req, res) => {
  const { title, description } = req.body;

  if (!title || !description) {
    return res.status(400).json({ error: 'Title and description are required' });
  }

  const tasks = await readTasks();
  const newTask = {
    id: uuidv4(),
    title,
    description,
    completed_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  tasks.push(newTask);
  await writeTasks(tasks);

  res.status(201).json(newTask);
});

// GET /tasks - Listar tarefas com busca opcional
app.get('/tasks', async (req, res) => {
  const { title, description } = req.query;
  let tasks = await readTasks();

  if (title) {
    tasks = tasks.filter(task => task.title.toLowerCase().includes(title.toLowerCase()));
  }

  if (description) {
    tasks = tasks.filter(task => task.description.toLowerCase().includes(description.toLowerCase()));
  }

  res.json(tasks);
});

// PUT /tasks/:id - Atualizar tarefa
app.put('/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;

  if (!title || !description) {
    return res.status(400).json({ error: 'Title and description are required' });
  }

  const tasks = await readTasks();
  const taskIndex = tasks.findIndex(task => task.id === id);

  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  tasks[taskIndex].title = title;
  tasks[taskIndex].description = description;
  tasks[taskIndex].updated_at = new Date().toISOString();

  await writeTasks(tasks);
  res.json(tasks[taskIndex]);
});

// DELETE /tasks/:id - Remover tarefa
app.delete('/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const tasks = await readTasks();
  const taskIndex = tasks.findIndex(task => task.id === id);

  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const deletedTask = tasks.splice(taskIndex, 1)[0];
  await writeTasks(tasks);
  res.json(deletedTask);
});

// PATCH /tasks/:id/complete - Alternar status de conclusão
app.patch('/tasks/:id/complete', async (req, res) => {
  const { id } = req.params;
  const tasks = await readTasks();
  const taskIndex = tasks.findIndex(task => task.id === id);

  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const task = tasks[taskIndex];
  task.completed_at = task.completed_at ? null : new Date().toISOString();
  task.updated_at = new Date().toISOString();

  await writeTasks(tasks);
  res.json(task);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});