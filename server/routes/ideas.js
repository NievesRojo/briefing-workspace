const express = require("express");
const { read, write } = require("../db");
const { broadcast } = require("../sse");

const router = express.Router();
const FILE = "ideas.json";

// GET /api/ideas
router.get("/", (req, res) => {
  res.json(read(FILE));
});

// POST /api/ideas
router.post("/", (req, res) => {
  const data = read(FILE);
  const maxNum = data.reduce((m, item) => {
    const n = parseInt(item.id.replace("i", ""), 10);
    return isNaN(n) ? m : Math.max(m, n);
  }, 0);
  const now = new Date().toISOString();
  const item = { ...req.body, id: "i" + (maxNum + 1), createdAt: now };
  data.push(item);
  write(FILE, data);
  broadcast("ideas");
  res.status(201).json(item);
});

// PUT /api/ideas/:id
router.put("/:id", (req, res) => {
  const data = read(FILE);
  const idx = data.findIndex(item => item.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Idea not found." });
  data[idx] = { ...data[idx], ...req.body, id: data[idx].id };
  write(FILE, data);
  broadcast("ideas");
  res.json(data[idx]);
});

// DELETE /api/ideas/:id
router.delete("/:id", (req, res) => {
  const data = read(FILE);
  const filtered = data.filter(item => item.id !== req.params.id);
  if (filtered.length === data.length) return res.status(404).json({ error: "Idea not found." });
  write(FILE, filtered);
  broadcast("ideas");
  res.status(204).end();
});

module.exports = router;
