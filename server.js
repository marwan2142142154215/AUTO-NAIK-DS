/**
 * CekBonus Web Server
 * Serves the index.html UI so it can be accessed via browser
 * and communicate with the Chrome extension via bridge-scatter.js
 *
 * Deploy: Railway (https://railway.com)
 * Port: process.env.PORT (Railway sets this automatically)
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const STATIC_DIR = path.join(__dirname, "public");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

const server = http.createServer((req, res) => {
  // Security headers
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");

  // Normalize URL: remove query string, default to index.html
  let urlPath = req.url.split("?")[0].replace(/\.\./g, "");
  if (urlPath === "/" || urlPath === "") urlPath = "/index.html";

  const filePath = path.join(STATIC_DIR, urlPath);

  // Prevent path traversal outside public dir
  if (!filePath.startsWith(STATIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === "ENOENT") {
        // Try serving index.html for any unknown path (SPA fallback)
        fs.readFile(path.join(STATIC_DIR, "index.html"), (e2, d2) => {
          if (e2) {
            res.writeHead(404);
            res.end("Not found");
          } else {
            res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
            res.end(d2);
          }
        });
      } else {
        res.writeHead(500);
        res.end("Server error");
      }
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`[CekBonus] Server running on port ${PORT}`);
  console.log(`[CekBonus] Serving files from: ${STATIC_DIR}`);
});
