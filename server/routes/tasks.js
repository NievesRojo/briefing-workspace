const express = require("express");
const { read, write } = require("../db");

const router = express.Router();

// GET /api/tasks
router.get("/", (req, res) => {
  res.json(read("tasks.json"));
});

// POST /api/tasks
router.post("/", (req, res) => {
  const tasks   = read("tasks.json");
  const maxId   = tasks.reduce((m, t) => Math.max(m, t.id), 0);
  const newTask = {
    id: maxId + 1,
    createdAt: new Date().toISOString().slice(0, 10),
    description: "",
    ...req.body,
  };
  tasks.push(newTask);
  write("tasks.json", tasks);
  res.status(201).json(newTask);
});

// PUT /api/tasks/:id
router.put("/:id", (req, res) => {
  const tasks = read("tasks.json");
  const idx   = tasks.findIndex(t => t.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Task not found." });
  tasks[idx] = { ...tasks[idx], ...req.body, id: tasks[idx].id };
  write("tasks.json", tasks);
  res.json(tasks[idx]);
});

// DELETE /api/tasks/:id
router.delete("/:id", (req, res) => {
  let tasks = read("tasks.json");
  const len = tasks.length;
  tasks = tasks.filter(t => t.id !== Number(req.params.id));
  if (tasks.length === len) return res.status(404).json({ error: "Task not found." });
  write("tasks.json", tasks);
  res.json({ ok: true });
});

module.exports = router;
