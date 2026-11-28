// Test-only server that behaves like project-scoped GitHub Pages, not an SPA.
import express from "express";
import path from "node:path";
const app = express();
app.use("/periodic-properties2", express.static("dist"));
app.use((req, res) => res.status(404).sendFile(path.resolve("dist/404.html")));
app.listen(3193, "0.0.0.0", () => console.log("Pages test server on 3193"));
