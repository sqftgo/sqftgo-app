/**
 * Regenerate .expo/types/router.d.ts for typedRoutes (app.json experiments).
 * CI and `npm run typecheck` run this so tsc matches src/app — stale types cause false errors.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const appRoot = path.join(root, "src", "app");
const outputDir = path.join(root, ".expo", "types");

if (!fs.existsSync(appRoot)) {
  console.error("generate-expo-router-types: missing", appRoot);
  process.exit(1);
}

process.env.EXPO_ROUTER_APP_ROOT = appRoot;
fs.mkdirSync(outputDir, { recursive: true });

const require = createRequire(import.meta.url);
const { regenerateDeclarations } = require("expo-router/build/typed-routes");

await new Promise((resolve, reject) => {
  try {
    regenerateDeclarations(outputDir);
    setTimeout(resolve, 800);
  } catch (err) {
    reject(err);
  }
});

const outFile = path.join(outputDir, "router.d.ts");
if (!fs.existsSync(outFile)) {
  console.error("generate-expo-router-types: router.d.ts was not written");
  process.exit(1);
}

console.log("generate-expo-router-types: wrote", path.relative(root, outFile));