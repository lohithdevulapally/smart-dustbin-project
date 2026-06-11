// Simple frontend server using Node built-ins
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5000;

const server = http.createServer((req, res) => {
  let filePath = path.join(__dirname, req.url === "/" ? "login.html" : req.url);

  // Security: prevent directory traversal
  if (!filePath.startsWith(__dirname)) {
    res.statusCode = 403;
    res.end("Forbidden");
    return;
  }

  // Try to serve the file
  fs.readFile(filePath, (err, content) => {
    if (err) {
      // Serve login.html for any missing routes
      fs.readFile(path.join(__dirname, "login.html"), (err2, content2) => {
        res.statusCode = 200;
        res.setHeader("Content-Type", "text/html");
        res.end(content2);
      });
      return;
    }

    // Set correct MIME type
    let contentType = "text/html";
    if (filePath.endsWith(".js")) contentType = "application/javascript";
    if (filePath.endsWith(".css")) contentType = "text/css";
    if (filePath.endsWith(".json")) contentType = "application/json";
    if (filePath.endsWith(".png")) contentType = "image/png";
    if (filePath.endsWith(".jpg")) contentType = "image/jpeg";
    if (filePath.endsWith(".gif")) contentType = "image/gif";

    res.statusCode = 200;
    res.setHeader("Content-Type", contentType);
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`
✓ Frontend Server Started
  Port: ${PORT}
  URL: http://localhost:${PORT}
  `);
});
