import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { hasValidImageSignature } from '../src/utils/fileSignature.js';

const BASE = 'http://127.0.0.1:5000/api/v1';
let passed = 0;
let failed = 0;

function assert(cond, label, detail = '') {
  if (cond) {
    console.log(`PASS  ${label}`);
    passed += 1;
  } else {
    console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ''}`);
    failed += 1;
  }
}

try {
  // 1. Security headers + X-Request-Id + no X-Powered-By
  const healthRes = await fetch(`${BASE}/health`);
  assert(healthRes.status === 200, 'Health check returns 200', `got ${healthRes.status}`);
  assert(Boolean(healthRes.headers.get('x-request-id')), 'X-Request-Id header present');
  assert(!healthRes.headers.get('x-powered-by'), 'X-Powered-By header disabled');
  assert(Boolean(healthRes.headers.get('x-content-type-options')), 'Helmet X-Content-Type-Options header present');
  assert(
    healthRes.headers.get('referrer-policy') === 'strict-origin-when-cross-origin',
    'Strict Referrer-Policy header present',
    `got ${healthRes.headers.get('referrer-policy')}`
  );

  // 2. Custom safe X-Request-Id echoed back
  const customId = 'req-smoke-12345678';
  const echoRes = await fetch(`${BASE}/health`, { headers: { 'X-Request-Id': customId } });
  assert(echoRes.headers.get('x-request-id') === customId, 'Safe incoming X-Request-Id preserved');

  // 3. Private routes send Cache-Control: no-store
  const privRes = await fetch(`${BASE}/admin/overview`);
  assert(privRes.status === 401, 'Unauthenticated /admin/overview returns 401');
  assert(
    (privRes.headers.get('cache-control') || '').includes('no-store'),
    'Private /admin route sets Cache-Control: no-store',
    `got ${privRes.headers.get('cache-control')}`
  );

  // 4. Malformed JSON returns 400 INVALID_JSON with requestId
  const badJsonRes = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad json',
  });
  const badJson = await badJsonRes.json().catch(() => ({}));
  assert(
    badJsonRes.status === 400 && badJson?.error?.code === 'INVALID_JSON' && Boolean(badJson?.requestId),
    'Malformed JSON returns 400 INVALID_JSON + requestId',
    `got ${badJsonRes.status} ${JSON.stringify(badJson)}`
  );

  // 5. Untrusted CORS origin rejected
  const corsRes = await fetch(`${BASE}/health`, {
    headers: { Origin: 'https://evil.example.com' },
  });
  assert(corsRes.status === 403, 'Untrusted CORS origin rejected (403)', `got ${corsRes.status}`);

  // 6. Magic-byte image signature validator
  const tmpDir = os.tmpdir();
  const fakePngPath = path.join(tmpDir, `fake_${Date.now()}.png`);
  const realPngPath = path.join(tmpDir, `real_${Date.now()}.png`);
  const svgPath = path.join(tmpDir, `evil_${Date.now()}.svg`);

  await fs.writeFile(fakePngPath, Buffer.from('<html><script>alert(1)</script></html>'));
  await fs.writeFile(realPngPath, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]));
  await fs.writeFile(svgPath, Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'));

  try {
    assert(!(await hasValidImageSignature(fakePngPath)), 'Magic-byte check rejects spoofed HTML disguised as PNG');
    assert(!(await hasValidImageSignature(svgPath)), 'Magic-byte check rejects SVG payload');
    assert(await hasValidImageSignature(realPngPath), 'Magic-byte check accepts valid PNG signature');
  } finally {
    await fs.unlink(fakePngPath).catch(() => {});
    await fs.unlink(realPngPath).catch(() => {});
    await fs.unlink(svgPath).catch(() => {});
  }
} catch (err) {
  console.error('UNEXPECTED ERROR:', err);
  failed += 1;
}

console.log(`\nResult: ${passed}/${passed + failed} passed`);
if (failed > 0) process.exit(1);
