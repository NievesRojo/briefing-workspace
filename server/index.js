const express = require("express");
const cors    = require("cors");
const bcrypt  = require("bcryptjs");
const path    = require("path");
const { read, write } = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

// Hash _initPassword on first boot
(function seedPasswords() {
  const users = read("users.json");
  let dirty = false;
  const seeded = users.map(u => {
    if (!u.passwordHash && u._initPassword) {
      u.passwordHash = bcrypt.hashSync(u._initPassword, 10);
      delete u._initPassword;
      dirty = true;
    }
    return u;
  });
  if (dirty) write("users.json", seeded);
})();

app.use("/api/auth",         require("./routes/auth"));
app.use("/api/users",        require("./routes/users"));
app.use("/api/tasks",        require("./routes/tasks"));
app.use("/api/projects",     require("./routes/projects"));
app.use("/api/bugs",         require("./routes/bugs"));
app.use("/api/assets",       require("./routes/assets"));
app.use("/api/videos",       require("./routes/videos"));
app.use("/api/ideas",        require("./routes/ideas"));
app.use("/api/useful_links", require("./routes/useful_links"));

// ── Server-Sent Events endpoint ──────────────────────────
const { addClient, removeClient } = require("./sse");
app.get("/api/events", (req, res) => {
  res.setHeader("Content-Type",  "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection",    "keep-alive");
  res.flushHeaders();
  // Initial ping so the client knows the connection is live
  res.write("event: ping\ndata: {}\n\n");
  addClient(res);
  req.on("close", () => removeClient(res));
});
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ── Serve React frontend in production ───────────────────
const distPath = path.join(__dirname, "../pm-manager/dist");
app.use(express.static(distPath));
app.get(/(.*)/, (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API  →  http://localhost:${PORT}`));
