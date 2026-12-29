import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SUITES = [
  'securitySmoke.mjs',
  'authSmoke.mjs',
  'profileSmoke.mjs',
  'postSmoke.mjs',
  'mediaSmoke.mjs',
  'discoverySmoke.mjs',
  'commentSmoke.mjs',
  'engagementSmoke.mjs',
  'notificationSmoke.mjs',
  'dashboardSmoke.mjs',
  'adminSmoke.mjs',
];

let failedSuites = 0;

for (const suite of SUITES) {
  console.log(`\n========== RUNNING ${suite} ==========`);
  const result = spawnSync(process.execPath, [path.join(__dirname, suite)], {
    stdio: 'inherit',
    env: process.env,
  });
  if (result.status !== 0) {
    console.error(`SUITE FAILED: ${suite} (exit ${result.status})`);
    failedSuites += 1;
  }
}

console.log(`\n========== SUMMARY ==========`);
console.log(`Suites run: ${SUITES.length}, Passed: ${SUITES.length - failedSuites}, Failed: ${failedSuites}`);
if (failedSuites > 0) process.exit(1);
