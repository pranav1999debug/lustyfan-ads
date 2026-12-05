const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, 'public');
const port = Number(process.env.PORT || 3000);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.css': 'text/css; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const requestPath = (req.url || '/').split('?')[0];
  const relative = requestPath === '/' ? 'index.html' : requestPath.replace(/^\/+/, '');
  const filePath = path.resolve(root, relative);
  if (!filePath.startsWith(root + path.sep)) {
    res.writeHead(400);
    res.end('Bad request');
    return;
  }
  fs.stat(filePath, (statError, stat) => {
    const target = !statError && stat.isFile() ? filePath : path.join(root, 'index.html');
    fs.readFile(target, (error, data) => {
      if (error) {
        res.writeHead(500);
        res.end('Server error');
        return;
      }
      const contentType = types[path.extname(target)] || 'text/plain; charset=utf-8';
      res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-store' });
      res.end(data);
    });
  });
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Static site listening on ${port}`);
});
