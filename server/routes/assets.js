const express = require("express");
const multer  = require("multer");
const path    = require("path");
const fs      = require("fs");
const { read, write } = require("../db");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "../uploads")),
  filename:    (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

router.get("/", (req, res) => {
  res.json(read("assets.json"));
});

router.post("/", upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded." });

  const assets = read("assets.json");
  const maxId  = assets.reduce((m, a) => Math.max(m, a.id), 0);

  const ext  = path.extname(req.file.originalname).slice(1).toUpperCase();
  const type = ["JPG","JPEG","PNG","GIF","WEBP","SVG"].includes(ext) ? "Image"
             : ["MP4","MOV","AVI","MKV","WEBM"].includes(ext)         ? "Video"
             : ["PDF"].includes(ext)                                   ? "PDF"
             : ["PSD","AI","SKETCH","FIGMA"].includes(ext)             ? "PSD"
             : ["ZIP","RAR","7Z","TAR","GZ"].includes(ext)             ? "ZIP"
             : ext || "File";

  const bytes = req.file.size;
  const size  = bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.round(bytes / 1024)} KB`;

  const asset = {
    id:         maxId + 1,
    name:       req.file.originalname,
    filename:   req.file.filename,
    type,
    size,
    uploadedAt: new Date().toISOString().slice(0, 10),
    uploaderId: Number(req.body.uploaderId) || null,
  };

  assets.push(asset);
  write("assets.json", assets);
  res.status(201).json(asset);
});

router.delete("/:id", (req, res) => {
  let assets  = read("assets.json");
  const asset = assets.find(a => a.id === Number(req.params.id));
  if (!asset) return res.status(404).json({ error: "Asset not found." });

  const filePath = path.join(__dirname, "../uploads", asset.filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  assets = assets.filter(a => a.id !== Number(req.params.id));
  write("assets.json", assets);
  res.json({ ok: true });
});

module.exports = router;
