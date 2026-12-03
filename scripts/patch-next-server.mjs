import fs from 'node:fs';
import path from 'node:path';

const nextServerPath = path.resolve('node_modules/next/dist/server/next-server.js');

if (!fs.existsSync(nextServerPath)) {
  console.log(`next-server.js not found at ${nextServerPath}, skipping patch.`);
  process.exit(0);
}

let content = fs.readFileSync(nextServerPath, 'utf8');

// Repair earlier over-short match if an extra closing brace remained
const brokenPattern = /getMiddlewareConfig\(\)\s*\{\s*return;\s*\}\s*\r?\n\s*\}(?=\s*\r?\n\s*async loadNodeMiddleware)/;
if (brokenPattern.test(content)) {
  content = content.replace(brokenPattern, 'getMiddlewareConfig() { return; }');
  fs.writeFileSync(nextServerPath, content, 'utf8');
  console.log('Repaired and patched getMiddlewareConfig() in', nextServerPath);
  process.exit(0);
}

if (content.includes('getMiddlewareConfig() { return; }')) {
  console.log('next-server.js getMiddlewareConfig() already patched.');
  process.exit(0);
}

const pattern =
  /getMiddlewareConfig\(\)\s*\{\s*if\s*\(process\.env\.NEXT_MINIMAL\)\s*return;\s*try\s*\{[\s\S]*?FUNCTIONS_CONFIG_MANIFEST[\s\S]*?\}\s*catch\s*\([^)]+\)\s*\{[\s\S]*?throw\s+err;\s*\}\s*\}\s*\}/;

if (!pattern.test(content)) {
  console.error('Could not find expected getMiddlewareConfig() pattern in next-server.js');
  process.exit(1);
}

const patched = content.replace(pattern, 'getMiddlewareConfig() { return; }');
fs.writeFileSync(nextServerPath, patched, 'utf8');
console.log('Patched getMiddlewareConfig() in', nextServerPath);
