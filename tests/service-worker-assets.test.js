const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const appRoot = path.resolve(__dirname, '..', 'app');
const html = fs.readFileSync(path.join(appRoot, 'index.html'), 'utf8');
const serviceWorker = fs.readFileSync(path.join(appRoot, 'service-worker.js'), 'utf8');

function localReference(value) {
  return value && !/^(?:https?:|mailto:|tel:|data:|#|\/\/)/i.test(value) && !value.startsWith('/');
}

const htmlReferences = [...html.matchAll(/(?:src|href)=["']([^"'#?]+)["']/g)]
  .map(match => match[1])
  .filter(localReference);

const missingHtml = [...new Set(htmlReferences)].filter(reference => {
  const target = path.resolve(appRoot, reference);
  return !target.startsWith(appRoot + path.sep) || !fs.existsSync(target);
});
assert.deepEqual(missingHtml, [], 'Every local HTML asset reference must exist in app/.');

const assetBlock = serviceWorker.match(/const ASSETS = \[([\s\S]*?)\n\];/);
assert.ok(assetBlock, 'Service worker must declare its precache asset list.');
const precache = [...assetBlock[1].matchAll(/["']\.\/([^"']+)["']/g)]
  .map(match => match[1]);
const missingPrecache = [...new Set(precache)].filter(reference => {
  const target = path.resolve(appRoot, reference);
  return !target.startsWith(appRoot + path.sep) || !fs.existsSync(target);
});
assert.deepEqual(missingPrecache, [], 'Every service-worker precache entry must exist in app/.');
assert.equal(precache.length, new Set(precache).size, 'Service-worker precache entries must be unique.');

console.log('PASS Academy HTML references and service-worker precache assets resolve; no missing or duplicate precache entries.');
