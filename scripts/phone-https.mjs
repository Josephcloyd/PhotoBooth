/**
 * HTTPS front door for testing the booth on a phone over Wi-Fi.
 *
 * Phones only allow the camera on https:// pages, so this proxies
 * https://<your-LAN-IP>:3444 → http://localhost:<target> (a running `next start` or `next dev`).
 * A self-signed certificate for your LAN IP is created once in ./.certs (gitignored).
 *
 * Usage:
 *   npm run build && npx next start -p 3123      # in one terminal
 *   npm run phone                                 # in another → prints the URL to open on your phone
 * Env: PHONE_PORT (default 3444), TARGET_PORT (default 3123)
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:https";
import { request as httpRequest } from "node:http";
import { networkInterfaces } from "node:os";
import { join } from "node:path";

const PHONE_PORT = Number(process.env.PHONE_PORT ?? 3444);
const TARGET_PORT = Number(process.env.TARGET_PORT ?? 3123);

function lanIps() {
  return Object.values(networkInterfaces())
    .flat()
    .filter((n) => n && n.family === "IPv4" && !n.internal)
    .map((n) => n.address);
}

function ensureCert(ips) {
  const dir = join(process.cwd(), ".certs");
  const key = join(dir, "phone-key.pem");
  const cert = join(dir, "phone-cert.pem");
  const stamp = join(dir, "ips.txt");
  const wanted = ips.join(",");
  if (existsSync(key) && existsSync(cert) && existsSync(stamp) && readFileSync(stamp, "utf8") === wanted) {
    return { key: readFileSync(key), cert: readFileSync(cert) };
  }
  mkdirSync(dir, { recursive: true });
  const san = ["DNS:localhost", "IP:127.0.0.1", ...ips.map((ip) => `IP:${ip}`)].join(",");
  const args = [
    "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-sha256", "-days", "30",
    "-keyout", key, "-out", cert, "-subj", "/CN=Fiesta Booth local test", "-addext", `subjectAltName=${san}`,
  ];
  // OpenSSL ships with Git for Windows but isn't on PowerShell's PATH by default.
  const candidates = ["openssl", "C:\\Program Files\\Git\\usr\\bin\\openssl.exe", "C:\\Program Files\\Git\\mingw64\\bin\\openssl.exe"];
  const made = candidates.some((bin) => {
    try {
      execFileSync(bin, args, { stdio: "ignore" });
      return true;
    } catch {
      return false;
    }
  });
  if (!made) throw new Error("Could not create a certificate. Install OpenSSL (it ships with Git for Windows) and try again.");
  writeFileSync(stamp, wanted);
  return { key: readFileSync(key), cert: readFileSync(cert) };
}

const ips = lanIps();
const tls = ensureCert(ips);

const server = createServer(tls, (req, res) => {
  const upstream = httpRequest(
    { host: "127.0.0.1", port: TARGET_PORT, path: req.url, method: req.method, headers: { ...req.headers, host: `localhost:${TARGET_PORT}` } },
    (up) => {
      res.writeHead(up.statusCode ?? 502, up.headers);
      up.pipe(res);
    },
  );
  upstream.on("error", () => {
    res.writeHead(502, { "content-type": "text/plain" });
    res.end(`Nothing is running on http://localhost:${TARGET_PORT}. Start the app first (npx next start -p ${TARGET_PORT}).`);
  });
  req.pipe(upstream);
});

server.listen(PHONE_PORT, "0.0.0.0", () => {
  process.stdout.write(`\nFiesta Booth over HTTPS → open one of these on your phone (same Wi-Fi):\n`);
  for (const ip of ips) process.stdout.write(`   https://${ip}:${PHONE_PORT}/booth\n`);
  process.stdout.write(`\nYour phone will warn the certificate isn't trusted (it's self-made). Choose Advanced → Proceed.\n`);
});

