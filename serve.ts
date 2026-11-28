// FridayFinds dev server: serves app/ at http://localhost:8080
// (`node serve.ts --port 9000` for another port). Static files only.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const port = Number(process.argv.find(a => a.startsWith("--port="))?.split("=")[1] || 8080);
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg" };

createServer(async (req, res) => {
  const path = (req.url || "/").split("?")[0].split("#")[0];
  const file = join(process.cwd(), "app", path === "/" ? "index.html" : path);
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  }
}).listen(port, () => console.log(`FridayFinds at http://localhost:${port}/`));
