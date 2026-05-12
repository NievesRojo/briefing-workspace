const express = require("express");
const { read, write } = require("../db");

const router = express.Router();

router.get("/", (req, res) => {
  res.json(read("bugs.json"));
});

router.post("/", (req, res) => {
  const bugs  = read("bugs.json");
  const maxId = bugs.reduce((m, b) => Math.max(m, b.id), 0);
  const bug   = {
    id: maxId + 1,
    severity: "medium",
    status: "open",
    color: "#e05252",
    assignedTo: [],
    createdAt: new Date().toISOString().slice(0, 10),
    ...req.body,
  };
  bugs.push(bug);
  write("bugs.json", bugs);
  res.status(201).json(bug);
});

router.put("/:id", (req, res) => {
  const bugs = read("bugs.json");
  const idx  = bugs.findIndex(b => b.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Bug not found." });
  bugs[idx] = { ...bugs[idx], ...req.body, id: bugs[idx].id };
  write("bugs.json", bugs);
  res.json(bugs[idx]);
});

router.delete("/:id", (req, res) => {
  let bugs    = read("bugs.json");
  const len   = bugs.length;
  bugs        = bugs.filter(b => b.id !== Number(req.params.id));
  if (bugs.length === len) return res.status(404).json({ error: "Bug not found." });
  write("bugs.json", bugs);
  res.json({ ok: true });
});

module.exports = router;
