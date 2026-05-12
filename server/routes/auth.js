const router  = require("express").Router();
const bcrypt  = require("bcryptjs");
const { read } = require("../db");

// POST /api/auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ error: "Email and password are required." });

  const users = read("users.json");
  const user  = users.find(u => u.email?.toLowerCase() === email.toLowerCase());
  if (!user)
    return res.status(401).json({ error: "Invalid email or password." });

  const valid = user.passwordHash
    ? bcrypt.compareSync(password, user.passwordHash)
    : user._initPassword === password;

  if (!valid)
    return res.status(401).json({ error: "Invalid email or password." });

  // Return safe user object — never expose the hash or stored plain password
  const { passwordHash, _initPassword, _plainPw, ...safeUser } = user;
  res.json(safeUser);
});

module.exports = router;
