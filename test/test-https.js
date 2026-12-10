// Checks that a server behind a proxy only works over HTTPS.
//
//   node test/test-https.js

import path from "path";
import { spawn } from "child_process";
import { fileURLToPath } from "url";
import { WebSocket } from "ws";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORT = 8096;
const BASE = `http://127.0.0.1:${PORT}`;

const results = [];
const check = (name, passed) => {
  results.push(passed);
  console.log(`  ${passed ? "PASS" : "FAIL"}  ${name}`);
};

const server = spawn(process.execPath, [path.join(HERE, "../src/index.js")], {
  env: {
    PATH: process.env.PATH, HOME: process.env.HOME, PORT: String(PORT), ZM_RTMS_CLIENT: "c",
    ZM_RTMS_SECRET: "s", ZM_RTMS_SECRET_TOKEN: "t", ANTHROPIC_API_KEY: "k", VISION_MODEL: "m",
  },
});

const get = (url, proto, method = "GET") =>
  fetch(BASE + url, { method, redirect: "manual", headers: proto ? { "x-forwarded-proto": proto } : {} });

const opens = (proto) => new Promise((resolve) => {
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}/ws`, { headers: { "x-forwarded-proto": proto } });
  ws.on("open", () => { ws.close(); resolve(true); });
  ws.on("error", () => resolve(false));
});

for (let i = 0; i < 100; i++) {
  if (await get("/healthz").then((r) => r.ok, () => false)) break;
  await new Promise((r) => setTimeout(r, 100));
}

const page = await get("/healthz?a=1", "http");
check("A page asked for over HTTP moves to HTTPS",
      page.status === 301 && page.headers.get("location") === `https://127.0.0.1:${PORT}/healthz?a=1`);
check("A webhook over HTTP is refused", (await get("/", "http", "POST")).status === 403);
check("A panel can't connect over HTTP", !(await opens("http")));
check("Pages work over HTTPS", (await get("/", "https")).status === 200);
check("A panel can connect over HTTPS", await opens("https"));
check("A laptop without a proxy still works", (await get("/")).status === 200);

server.kill();

const failed = results.filter((r) => !r).length;
console.log("\n" + "-".repeat(70));
console.log(`  ${results.length - failed} of ${results.length} cases passed.`);
console.log("-".repeat(70) + "\n");
process.exit(failed ? 1 : 0);
