const express = require("express");
const { read, write } = require("../db");
const { broadcast } = require("../sse");

const router = express.Router();
const FILE = "useful_links.json";

// GET /api/useful-links
router.get("/", (req, res) => {
  res.json(read(FILE));
});

// POST /api/useful-links
router.post("/", (req, res) => {
  const data = read(FILE);
  const maxNum = data.reduce((m, item) => {
    const n = parseInt(item.id.replace("l", ""), 10);
    return isNaN(n) ? m : Math.max(m, n);
  }, 0);
  const item = { ...req.body, id: "l" + (maxNum + 1) };
  data.push(item);
  write(FILE, data);
  broadcast("useful_links");
  res.status(201).json(item);
});

// PUT /api/useful-links/:id
router.put("/:id", (req, res) => {
  const data = read(FILE);
  const idx = data.findIndex(item => item.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Link not found." });
  data[idx] = { ...data[idx], ...req.body, id: data[idx].id };
  write(FILE, data);
  broadcast("useful_links");
  res.json(data[idx]);
});

// DELETE /api/useful-links/:id
router.delete("/:id", (req, res) => {
  const data = read(FILE);
  const filtered = data.filter(item => item.id !== req.params.id);
  if (filtered.length === data.length) return res.status(404).json({ error: "Link not found." });
  write(FILE, filtered);
  broadcast("useful_links");
  res.status(204).end();
});

module.exports = router;
