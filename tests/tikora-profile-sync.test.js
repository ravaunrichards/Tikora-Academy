'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');

const bridge = fs.readFileSync('app/tikora-platform-bridge.js', 'utf8');
const app = fs.readFileSync('app/app.js', 'utf8');

assert.match(bridge, /event\.origin !== origin \|\| event\.source !== global\.parent/, 'Only the configured TIKORA host may provide the embedded identity');
assert.match(bridge, /avatarUrl: String\(data\.user\.avatarUrl \|\| ''\)/, 'Bridge must accept the canonical TIKORA avatar');
assert.match(bridge, /coverUrl: String\(data\.user\.coverUrl \|\| ''\)/, 'Bridge must accept the canonical TIKORA cover');
assert.match(bridge, /profileRevision: String\(data\.user\.profileRevision \|\| ''\)/, 'Bridge must carry a profile revision');
assert.match(bridge, /TIKORA_ACADEMY_PROFILE_SYNC_ACK/, 'Bridge must acknowledge the applied profile revision');
assert.match(app, /avatarUrl: identity\.avatarUrl \|\| ''/, 'Cached Academy profile must never override the canonical avatar');
assert.match(app, /coverUrl: identity\.coverUrl \|\| ''/, 'Cached Academy profile must never override the canonical cover');
assert.match(app, /const pic = identity && identity\.source === 'tikora' \? \(identity\.avatarUrl \|\| ''\) : localStorage\.getItem\('chcn_avatar'\)/, 'Embedded profile photo must render from the canonical TIKORA profile');
assert.match(app, /Change your profile photo in TIKORA\. Academy uses your synchronized TIKORA photo\./, 'Academy must not offer a conflicting local profile photo');
assert.match(app, /if \(!\(u\.source === 'tikora'\) && name\) u\.name = name/, 'Academy must not override the canonical display name');
console.log('TIKORA canonical profile bridge checks passed.');
