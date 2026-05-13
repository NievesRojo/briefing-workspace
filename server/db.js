const fs   = require("fs");
const path = require("path");

const dir = path.join(__dirname, "data");

function read(file) {
  const filePath = path.join(dir, file);
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function write(file, data) {
  fs.writeFileSync(path.join(dir, file), JSON.stringify(data, null, 2));
}

module.exports = { read, write };
