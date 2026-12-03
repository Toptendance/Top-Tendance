import fs from 'node:fs';
import path from 'node:path';

const handlerPath = path.resolve('.open-next/server-functions/default/handler.mjs');

if (!fs.existsSync(handlerPath)) {
  console.error(`Handler not found: ${handlerPath}`);
  process.exit(1);
}

const content = fs.readFileSync(handlerPath, 'utf8');

if (content.includes('getMiddlewareConfig(){return}') || content.includes('getMiddlewareConfig(){}')) {
  console.log('getMiddlewareConfig() already patched.');
  process.exit(0);
}

// Replace NextNodeServer.getMiddlewareConfig() so it never performs a dynamic require()
// on functions-config-manifest.json in Cloudflare Workers (workerd).
const pattern =
  /getMiddlewareConfig\(\)\{if\(!process\.env\.NEXT_MINIMAL\)try\{return require\([\s\S]*?FUNCTIONS_CONFIG_MANIFEST\)\)\.functions\["\/_middleware"\]\}catch\([^)]+\)\{[\s\S]*?throw [a-zA-Z_$][\w$]*\}\}/;

if (!pattern.test(content)) {
  console.error('Could not find expected getMiddlewareConfig() pattern in handler.mjs');
  process.exit(1);
}

const patched = content.replace(pattern, 'getMiddlewareConfig(){return}');
fs.writeFileSync(handlerPath, patched, 'utf8');
console.log('Patched getMiddlewareConfig() in', handlerPath);
