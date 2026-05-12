const express  = require("express");
const bcrypt   = require("bcryptjs");
const { read, write } = require("../db");

const router = express.Router();

function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0].slice(0, 2).toUpperCase();
}

function safeUser(u, { includePassword = false } = {}) {
  const { passwordHash, _initPassword, _plainPw, ...safe } = u;
  safe.avatar     = getInitials(safe.name);
  safe.title      = safe.title      || "";
  safe.department = safe.department || "";
  safe.capacity   = safe.capacity   ?? 40;
  if (includePassword) safe.plainPw = _plainPw || null;
  return safe;
}

// GET /api/users — list all users
// Pass ?pw=1&requesterId=N to include plainPw; only allowed for admin users
router.get("/", (req, res) => {
  const users = read("users.json");
  let withPw = false;
  if (req.query.pw === "1") {
    const requesterId = Number(req.query.requesterId);
    const requester   = users.find(u => u.id === requesterId);
    withPw = requester?.role === "Admin";
  }
  res.json(users.map(u => safeUser(u, { includePassword: withPw })));
});

// GET /api/users/me?id=N — current user by id
router.get("/me", (req, res) => {
  const id    = Number(req.query.id);
  const users = read("users.json");
  const user  = users.find(u => u.id === id);
  if (!user) return res.status(404).json({ error: "User not found." });
  res.json(safeUser(user));
});

// GET /api/users/:id
router.get("/:id", (req, res) => {
  const users = read("users.json");
  const user  = users.find(u => u.id === Number(req.params.id));
  if (!user) return res.status(404).json({ error: "User not found." });
  res.json(safeUser(user));
});

// PUT /api/users/me — update profile fields (id passed in body)
router.put("/me", (req, res) => {
  const { id: userId, name, color, title, department, capacity } = req.body;
  const users = read("users.json");
  const user  = users.find(u => u.id === Number(userId));
  if (!user) return res.status(404).json({ error: "User not found." });

  if (name       && typeof name       === "string") user.name       = name.trim();
  if (color      && typeof color      === "string") user.color      = color;
  if (title      !== undefined)                     user.title      = String(title).trim();
  if (department !== undefined)                     user.department = String(department).trim();
  if (capacity   !== undefined && !isNaN(capacity)) user.capacity   = Number(capacity);

  write("users.json", users);
  res.json(safeUser(user));
});

// PUT /api/users/me/password (id passed in body)
router.put("/me/password", (req, res) => {
  const { id: userId, currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: "Both current and new password are required." });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: "New password must be at least 6 characters." });
  }

  const users = read("users.json");
  const user  = users.find(u => u.id === Number(userId));
  if (!user) return res.status(404).json({ error: "User not found." });

  const valid = user.passwordHash
    ? bcrypt.compareSync(currentPassword, user.passwordHash)
    : currentPassword === (user._initPassword || "changeme");

  if (!valid) return res.status(401).json({ error: "Current password is incorrect." });

  user.passwordHash = bcrypt.hashSync(newPassword, 10);
  user._plainPw     = newPassword;
  delete user._initPassword;
  write("users.json", users);

  res.json({ ok: true });
});

// POST /api/users — create a new user
router.post("/", (req, res) => {
  const { name, email, role, color, password } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: "name and email are required." });
  }

  const users = read("users.json");
  if (users.find(u => u.email === email)) {
    return res.status(409).json({ error: "A user with that email already exists." });
  }

  const plainPw = password || "changeme";
  const newUser = {
    id:           (Math.max(0, ...users.map(u => u.id)) + 1),
    name:         name.trim(),
    email:        email.trim().toLowerCase(),
    role:         role  || "Member",
    color:        color || "#8a8af0",
    passwordHash: bcrypt.hashSync(plainPw, 10),
    _plainPw:     plainPw,
  };

  users.push(newUser);
  write("users.json", users);
  res.status(201).json(safeUser(newUser, { includePassword: true }));
});

// PUT /api/users/:id — update any user
router.put("/:id", (req, res) => {
  const { name, email, role, color, title, department, capacity, password } = req.body;
  const users = read("users.json");
  const user  = users.find(u => u.id === Number(req.params.id));
  if (!user) return res.status(404).json({ error: "User not found." });

  if (name       && typeof name       === "string") user.name       = name.trim();
  if (email      && typeof email      === "string") user.email      = email.trim().toLowerCase();
  if (role       && typeof role       === "string") user.role       = role;
  if (color      && typeof color      === "string") user.color      = color;
  if (title      !== undefined)                     user.title      = String(title).trim();
  if (department !== undefined)                     user.department = String(department).trim();
  if (capacity   !== undefined && !isNaN(capacity)) user.capacity   = Number(capacity);
  if (password   && typeof password   === "string" && password.trim()) {
    user.passwordHash = bcrypt.hashSync(password.trim(), 10);
    user._plainPw     = password.trim();
    delete user._initPassword;
  }

  write("users.json", users);
  res.json(safeUser(user, { includePassword: true }));
});

module.exports = router;
