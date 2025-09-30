import express from "express";
import { WebSocketServer } from "ws"; // WebSocket server library
import path from "path";
import { fileURLToPath } from "url";
import { workFlow } from "./engine.js";

const app = express();
const port = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static files
app.use(express.static(__dirname));

const server = app.listen(port, () => {
  console.log(`✅ Server running at http://localhost:${port}`);
});

// ✅ WebSocket server (attached to same HTTP server)
const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  console.log("🔌 WebSocket client connected");
  workFlow(); // Run workflow at startup
});

// ✅ Broadcast helper (available globally)
globalThis.emitProgress = (event) => {       // globalThis - standard way to access the global object in any JavaScript environment and emitProgress - emitProgress is a function you attach to globalThis to broadcast workflow updates to all WebSocket clients.
  const message = JSON.stringify({ type: "workflow-progress", event });
  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(message);
  });
};
