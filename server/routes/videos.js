const express = require("express");
const { read, write } = require("../db");
const { broadcast } = require("../sse");

const router = express.Router();
const FILE = "videos.json";

// GET /api/videos
router.get("/", (req, res) => {
  res.json(read(FILE));
});

// GET /api/videos/:id
router.get("/:id", (req, res) => {
  const item = read(FILE).find(v => v.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Video not found." });
  res.json(item);
});

// POST /api/videos
router.post("/", (req, res) => {
  const data = read(FILE);
  const maxNum = data.reduce((m, v) => {
    const n = parseInt(v.id.replace("v", ""), 10);
    return isNaN(n) ? m : Math.max(m, n);
  }, 0);
  const now = new Date().toISOString();
  const item = {
    sources: [],
    comments: [],
    ...req.body,
    id: "v" + (maxNum + 1),
    createdAt: now,
    updatedAt: now,
  };
  data.push(item);
  write(FILE, data);
  broadcast("videos");
  res.status(201).json(item);
});

// PUT /api/videos/:id
router.put("/:id", (req, res) => {
  const data = read(FILE);
  const idx = data.findIndex(v => v.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Video not found." });
  data[idx] = { ...data[idx], ...req.body, id: data[idx].id, updatedAt: new Date().toISOString() };
  write(FILE, data);
  broadcast("videos");
  res.json(data[idx]);
});

// DELETE /api/videos/:id
router.delete("/:id", (req, res) => {
  const data = read(FILE);
  const filtered = data.filter(v => v.id !== req.params.id);
  if (filtered.length === data.length) return res.status(404).json({ error: "Video not found." });
  write(FILE, filtered);
  broadcast("videos");
  res.status(204).end();
});

// POST /api/videos/:id/comments
router.post("/:id/comments", (req, res) => {
  const data = read(FILE);
  const idx = data.findIndex(v => v.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Video not found." });
  const { authorName, authorEmail, body } = req.body;
  const comment = {
    id: "c" + Date.now(),
    authorName: authorName || null,
    authorEmail: authorEmail || null,
    body: body || "",
    createdAt: new Date().toISOString(),
  };
  data[idx].comments = [...(data[idx].comments || []), comment];
  data[idx].updatedAt = new Date().toISOString();
  write(FILE, data);
  broadcast("videos");
  res.status(201).json(data[idx]);
});

// DELETE /api/videos/:id/comments/:commentId
router.delete("/:id/comments/:commentId", (req, res) => {
  const data = read(FILE);
  const idx = data.findIndex(v => v.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Video not found." });
  const before = (data[idx].comments || []).length;
  data[idx].comments = (data[idx].comments || []).filter(c => c.id !== req.params.commentId);
  if (data[idx].comments.length === before) return res.status(404).json({ error: "Comment not found." });
  data[idx].updatedAt = new Date().toISOString();
  write(FILE, data);
  broadcast("videos");
  res.json(data[idx]);
});

module.exports = router;
