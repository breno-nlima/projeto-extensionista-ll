const path = require("path");
const fs = require("fs");

// Adiciona obras-sociais-padre-romeu/node_modules ao path de módulos caso o script rode na raiz
const subprojectModules = path.join(__dirname, "obras-sociais-padre-romeu", "node_modules");
if (fs.existsSync(subprojectModules)) {
  module.paths.unshift(subprojectModules);
}

const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");

// Detecta o diretório do Next.js
const appDir = fs.existsSync(path.join(__dirname, "obras-sociais-padre-romeu"))
  ? path.join(__dirname, "obras-sociais-padre-romeu")
  : __dirname;

const dev = process.env.NODE_ENV !== "production";
const hostname = "0.0.0.0";
const port = parseInt(process.env.PORT, 10) || 3000;

const app = next({ dev, dir: appDir, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error("Error handling request:", req.url, err);
      res.statusCode = 500;
      res.end("Internal Server Error");
    }
  }).listen(port, () => {
    console.log(`> Server listening on port ${port}`);
  });
}).catch((err) => {
  console.error("Error starting server:", err);
  process.exit(1);
});
