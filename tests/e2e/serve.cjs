const http = require("http"), fs = require("fs"), path = require("path");
const T = { ".html": "text/html; charset=utf-8", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".js": "text/javascript", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml" };
module.exports = (dir, port) => new Promise((ok) => {
  const s = http.createServer((q, r) => {
    let f = path.join(dir, decodeURIComponent(q.url.split(/[?#]/)[0]));
    if (!f.startsWith(dir)) f = dir;
    if (!path.extname(f)) f = path.join(dir, "index.html");
    if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" });
    r.end(fs.readFileSync(f));
  });
  s.listen(port, () => ok(s));
});
