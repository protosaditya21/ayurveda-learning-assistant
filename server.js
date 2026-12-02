// Ayu — Ayurveda Teaching Chatbot: tiny zero-dependency Node server.
// Serves /public and proxies chat to the Anthropic API so your API key stays secret.
// Requires Node 18+ (uses built-in fetch).
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");

// ---- tiny .env loader (no dependency) ----
try {
  fs.readFileSync(path.join(__dirname, ".env"), "utf8").split(/\r?\n/).forEach((l) => {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  });
} catch (_) {}

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.ANTHROPIC_API_KEY || "";
const MODEL = process.env.ANTHROPIC_MODEL || "claude-haiku-5-5";
const RATE_PER_MIN = parseInt(process.env.RATE_LIMIT_PER_MIN || "15", 10);
const MAX_TURNS = 10;
const MAX_CHARS = 1500;
const PUBLIC = path.join(__dirname, "public");

const SYSTEM = fs.readFileSync(path.join(__dirname, "system-prompt.txt"), "utf8");

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon",
};

// ---- naive in-memory rate limiter (per IP) ----
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > RATE_PER_MIN;
}
setInterval(() => { const n = Date.now(); for (const [k, v] of hits) if (!v.some((t) => n - t < 60000)) hits.delete(k); }, 60000).unref();

function send(res, code, body, type = "application/json") {
  res.writeHead(code, {
    "Content-Type": type,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

// Anthropic requires: first message is "user", roles alternate. Clean up whatever the browser sent.
function cleanMessages(raw) {
  if (!Array.isArray(raw)) return null;
  const out = [];
  for (const m of raw.slice(-MAX_TURNS)) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") continue;
    const content = m.content.slice(0, MAX_CHARS).trim();
    if (!content) continue;
    if (out.length && out[out.length - 1].role === m.role) out[out.length - 1].content += "\n" + content;
    else out.push({ role: m.role, content });
  }
  while (out.length && out[0].role !== "user") out.shift();
  if (!out.length || out[out.length - 1].role !== "user") return null;
  return out;
}

async function handleChat(req, res) {
  const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
  if (limited(ip)) return send(res, 429, { error: "rate_limited" });
  if (!API_KEY) return send(res, 503, { error: "no_api_key" });

  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 20000) return send(res, 413, { error: "too_large" });
  }
  let data;
  try { data = JSON.parse(body); } catch { return send(res, 400, { error: "bad_json" }); }
  const messages = cleanMessages(data.messages);
  if (!messages) return send(res, 400, { error: "bad_messages" });

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: MODEL, max_tokens: 450, system: SYSTEM, messages }),
    });
    if (!r.ok) {
      console.error("Anthropic API error", r.status, (await r.text()).slice(0, 300));
      return send(res, 502, { error: "upstream_error" });
    }
    const j = await r.json();
    const text = (j.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
    return send(res, 200, { text });
  } catch (e) {
    console.error("Chat failure:", e.message);
    return send(res, 502, { error: "upstream_unreachable" });
  }
}

function serveStatic(req, res) {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p === "/") p = "/index.html";
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC + path.sep)) return send(res, 403, "Forbidden", "text/plain");
  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, "Not found", "text/plain");
    send(res, 200, buf, MIME[path.extname(file)] || "application/octet-stream");
  });
}

http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  if (req.method === "GET" && url === "/health") return send(res, 200, { ok: true });
  if (req.method === "GET" && url === "/api/status") return send(res, 200, { ai: !!API_KEY });
  if (req.method === "POST" && url === "/api/chat") return handleChat(req, res);
  if (req.method === "GET" || req.method === "HEAD") return serveStatic(req, res);
  send(res, 405, { error: "method_not_allowed" });
}).listen(PORT, () => {
  console.log(`Ayu running on http://localhost:${PORT}  (AI mode: ${API_KEY ? "ON, model " + MODEL : "OFF — no ANTHROPIC_API_KEY, using offline tutor"})`);
});
