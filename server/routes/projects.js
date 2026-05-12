const express = require("express");
const { read, write } = require("../db");

const router = express.Router();

router.get("/", (req, res) => {
  res.json(read("projects.json"));
});

router.post("/", (req, res) => {
  const projects = read("projects.json");
  const maxId    = projects.reduce((m, p) => Math.max(m, p.id), 0);
  const project  = { id: maxId + 1, billing: "none", color: "#8a8af0", ...req.body };
  projects.push(project);
  write("projects.json", projects);
  res.status(201).json(project);
});

router.put("/:id", (req, res) => {
  const projects = read("projects.json");
  const idx      = projects.findIndex(p => p.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: "Project not found." });
  projects[idx] = { ...projects[idx], ...req.body, id: projects[idx].id };
  write("projects.json", projects);
  res.json(projects[idx]);
});

router.delete("/:id", (req, res) => {
  let projects = read("projects.json");
  const len    = projects.length;
  projects     = projects.filter(p => p.id !== Number(req.params.id));
  if (projects.length === len) return res.status(404).json({ error: "Project not found." });
  write("projects.json", projects);
  res.json({ ok: true });
});

module.exports = router;
