const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const source = path.join(__dirname, '..', 'app', 'generate-render-config.js');
const validEnv = {
  PATH: process.env.PATH || '',
  TIKORA_PLATFORM_ORIGIN: 'https://tikora-main.onrender.com',
  TIKORA_API_BASE_URL: 'https://tikora-api-gateway-v2-qec5.onrender.com',
  TIKORA_SUPABASE_URL: 'https://wqakxkumflxptmhwktoz.supabase.co',
  TIKORA_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_GFKf1lypvIpL92Ao-CLj2Q_Y_loD2SV',
  TIKORA_ACADEMY_REQUIRE_PLATFORM_AUTH: 'true',
  TIKORA_ACADEMY_FEATURE_KEY: 'academy',
  TIKORA_ACADEMY_PROTOCOL_VERSION: '1'
};

function runWith(env) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'tikora-academy-render-config-'));
  const script = path.join(directory, 'generate-render-config.js');
  fs.copyFileSync(source, script);
  const result = spawnSync(process.execPath, [script], { cwd: directory, env, encoding: 'utf8' });
  return { directory, result };
}

test('Render config generation emits only the validated public TIKORA Academy settings', () => {
  const { directory, result } = runWith(validEnv);
  try {
    assert.equal(result.status, 0, result.stderr);
    const output = fs.readFileSync(path.join(directory, 'tikora-academy-config.js'), 'utf8');
    assert.ok(output.includes('https://tikora-main.onrender.com'));
    assert.ok(output.includes('https://tikora-api-gateway-v2-qec5.onrender.com'));
    assert.ok(output.includes('https://wqakxkumflxptmhwktoz.supabase.co'));
    assert.ok(output.includes('sb_publishable_'));
    assert.ok(output.includes('"requirePlatformAuth": true'));
    assert.ok(output.includes('"featureKey": "academy"'));
    assert.doesNotMatch(output, /SERVICE_ROLE|LIVEKIT_API_SECRET|SUPABASE_DB_URL/);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('Render config generation fails closed when required public configuration is missing', () => {
  const incomplete = { ...validEnv };
  delete incomplete.TIKORA_SUPABASE_PUBLISHABLE_KEY;
  const { directory, result } = runWith(incomplete);
  try {
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /TIKORA_SUPABASE_PUBLISHABLE_KEY is required/);
    assert.equal(fs.existsSync(path.join(directory, 'tikora-academy-config.js')), false);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
