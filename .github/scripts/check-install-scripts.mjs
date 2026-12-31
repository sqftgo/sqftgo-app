#!/usr/bin/env node
/**
 * Fails on lifecycle scripts and workflow steps that download/execute remote
 * payloads. Reads package.json only — never runs npm/pnpm install.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const LIFECYCLE = [
  "preinstall",
  "install",
  "postinstall",
  "preuninstall",
  "postuninstall",
  "prepublish",
  "prepare",
];
const SUSPICIOUS =
  /curl\s|wget\s|invoke-webrequest|bitsadmin|certutil\s+-urlcache|powershell\s+-[eE]nc|fromCharCode|child_process|eval\s*\(|new\s+Function|atob\s*\(|Buffer\.from\s*\([^,]+,\s*['"]base64|https?:\/\/[^\s'"]+\.(?:sh|exe|ps1|bat)|\/dev\/tcp|\|\s*(?:ba)?sh\b|iex\s*\(|downloadstring/i;

let failed = 0;

function error(file, message) {
  failed += 1;
  console.error(`::error file=${file}::${message}`);
}

function checkPackageJson(file) {
  if (!fs.existsSync(file)) return;
  const rel = path.relative(ROOT, file) || file;
  let pkg;
  try {
    pkg = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    error(rel, "Could not parse package.json");
    return;
  }
  const scripts = pkg.scripts ?? {};
  for (const name of LIFECYCLE) {
    const val = scripts[name];
    if (typeof val !== "string" || !val.trim()) continue;
    if (SUSPICIOUS.test(val)) {
      error(rel, `Lifecycle script "${name}" looks like a remote download or encoded payload: ${val}`);
    }
  }
}

function walkWorkflows(dir) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) {
      walkWorkflows(full);
      continue;
    }
    if (!/\.ya?ml$/i.test(name)) continue;
    const rel = path.relative(ROOT, full);
    const text = fs.readFileSync(full, "utf8");
    const lines = text.split(/\r?\n/);
    lines.forEach((line, i) => {
      if (SUSPICIOUS.test(line) && /\|\s*(?:ba)?sh\b|curl\s+[^\n]+\|\s*|iex\s*\(/i.test(line)) {
        error(rel, `Line ${i + 1}: workflow step pipes a remote download into a shell`);
      }
    });
  }
}

checkPackageJson(path.join(ROOT, "package.json"));
walkWorkflows(path.join(ROOT, ".github", "workflows"));

if (failed) {
  console.error(`Install-script check failed (${failed} finding(s)).`);
  process.exit(1);
}
console.log("Install-script check passed.");
