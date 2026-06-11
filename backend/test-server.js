const express = require("express");
const app = express();

app.use((req, res, next) => {
  console.log(`REQUEST: ${req.method} ${req.path}`);
  next();
});

app.get("/health", (req, res) => {
  console.log("Health route hit");
  res.json({ status: "OK", time: new Date() });
});

app.listen(3001, () => {
  console.log("Test server listening on port 3001");
});
