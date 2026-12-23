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
const outFile = path.join(outputDir, "router.d.ts");

if (!fs.existsSync(appRoot)) {
  console.error("generate-expo-router-types: missing", appRoot);
  process.exit(1);
}

process.env.EXPO_ROUTER_APP_ROOT = appRoot;
fs.mkdirSync(outputDir, { recursive: true });

// SDK 58: route type codegen ships with @expo/router-server (nested under @expo/cli).
const expoRoot = path.dirname(createRequire(import.meta.url).resolve("expo/package.json"));
const requireFromExpoCli = createRequire(
  path.join(expoRoot, "node_modules", "@expo", "cli", "package.json"),
);

const { EXPO_ROUTER_CTX_IGNORE } = requireFromExpoCli("expo-router/_ctx-shared");
const { requireContext } = requireFromExpoCli("expo-router/internal/testing");
const { getTypedRoutesDeclarationFile } = requireFromExpoCli(
  "@expo/router-server/build/typed-routes/generate",
);

// Write synchronously — regenerateDeclarations() is debounced (1s) and is unreliable in CI.
const ctx = requireContext(appRoot, true, EXPO_ROUTER_CTX_IGNORE);
let file;
try {
  file = getTypedRoutesDeclarationFile(ctx, {});
} catch (err) {
  console.error("generate-expo-router-types: failed to generate routes", err);
  process.exit(1);
}

if (!file) {
  console.error("generate-expo-router-types: no route declarations (empty app tree?)");
  process.exit(1);
}

fs.writeFileSync(outFile, file);

if (!fs.existsSync(outFile)) {
  console.error("generate-expo-router-types: router.d.ts was not written");
  process.exit(1);
}

console.log("generate-expo-router-types: wrote", path.relative(root, outFile));