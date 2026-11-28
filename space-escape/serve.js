// เซิร์ฟเวอร์ไฟล์ static เล็ก ๆ สำหรับทดสอบเกมในเครื่อง
// วิธีใช้:  node serve.js [port] [root]
//   ไม่ใส่ root = เสิร์ฟ web/ และดึง _framework จากผลการ publish ของคอมไพเลอร์ (ใช้ตอนพัฒนา)
const http = require("http");
const fs = require("fs");
const path = require("path");

const port = +process.argv[2] || 5173;
const roots = process.argv[3]
  ? [path.resolve(process.argv[3])]
  : [path.join(__dirname, "web"), path.join(__dirname, "build", "compiler", "wwwroot")];

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".wasm": "application/wasm",
  ".dat": "application/octet-stream", ".dll": "application/octet-stream", ".png": "image/png", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8",
};

http.createServer((req, res) => {
  let rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (rel.endsWith("/")) rel += "index.html";
  for (const root of roots) {
    const file = path.join(root, rel);
    if (!file.startsWith(root)) break;
    if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-cache" });
      fs.createReadStream(file).pipe(res);
      return;
    }
  }
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("not found: " + rel);
}).listen(port, () => console.log(`http://localhost:${port}/  (roots: ${roots.join(", ")})`));
