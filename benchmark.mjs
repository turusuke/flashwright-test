import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { startStoreServer } from './store-server.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const requestedRuns = Number(process.argv[process.argv.indexOf('--runs') + 1]);
const runs = Number.isInteger(requestedRuns) && requestedRuns > 0 ? requestedRuns : 7;
const { server: storeServer, url: storeUrl } = await startStoreServer();

function command(cwd, args, extraEnv = {}) {
  return new Promise(resolve => {
    const child = spawn('npx', args, {
      cwd,
      env: { ...process.env, CI: '1', FLASHWRIGHT_SESSION: '0', STORE_URL: storeUrl, ...extraEnv },
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', chunk => { stdout += chunk; });
    child.stderr.on('data', chunk => { stderr += chunk; });
    child.on('close', status => resolve({ status, stdout, stderr }));
  });
}

const browserProbe = spawnSync(
  process.execPath,
  ['--input-type=module', '-e', "import { chromium } from '@playwright/test'; console.log(chromium.executablePath())"],
  { cwd: path.join(root, 'flash'), encoding: 'utf8' },
);
if (browserProbe.status !== 0) {
  console.error(browserProbe.stderr || 'Could not resolve Flashwright Chromium. Run npm run install:bench first.');
  process.exit(1);
}
const chromium = browserProbe.stdout.trim();

const variants = {
  playwright: { cwd: path.join(root, 'stock'), args: ['playwright', 'test'] },
  flashwright: { cwd: path.join(root, 'flash'), args: ['playwright', 'test'] },
  'flashwright-strict': {
    cwd: path.join(root, 'flash'),
    args: ['playwright', 'test', '--config=playwright.strict.config.js'],
  },
};

async function measure(name) {
  const variant = variants[name];
  const started = performance.now();
  const result = await command(variant.cwd, variant.args, { BENCH_CHROMIUM: chromium });
  const milliseconds = performance.now() - started;
  if (result.status !== 0) {
    console.error(result.stdout);
    console.error(result.stderr);
    throw new Error(`${name} failed with exit code ${result.status}`);
  }
  return Math.round(milliseconds * 100) / 100;
}

console.log(`Chromium: ${chromium}`);
console.log(`Store: ${storeUrl}`);
console.log('Warm-up runs (excluded)');
for (const name of Object.keys(variants)) {
  await measure(name);
  console.log(`  ${name}: done`);
}

const samples = [];
for (let round = 0; round < runs; round += 1) {
  const order = round % 2 === 0
    ? ['playwright', 'flashwright', 'flashwright-strict']
    : ['flashwright-strict', 'flashwright', 'playwright'];
  for (const name of order) {
    const milliseconds = await measure(name);
    samples.push({ round: round + 1, implementation: name, milliseconds });
    console.log(`round ${round + 1}/${runs} ${name}: ${(milliseconds / 1000).toFixed(3)} s`);
  }
}

const median = values => {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

const summary = Object.keys(variants).map(implementation => {
  const values = samples
    .filter(sample => sample.implementation === implementation)
    .map(sample => sample.milliseconds);
  return {
    implementation,
    runs: values.length,
    medianMs: Math.round(median(values) * 100) / 100,
    minMs: Math.min(...values),
    maxMs: Math.max(...values),
    meanMs: Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 100) / 100,
  };
});
const stockMedian = summary.find(item => item.implementation === 'playwright').medianMs;
for (const item of summary) {
  item.speedupVsPlaywright = Math.round((stockMedian / item.medianMs) * 100) / 100;
}

const timestamp = new Date().toISOString();
const output = { timestamp, runs, chromium, node: process.version, summary, samples };
mkdirSync(path.join(root, 'results'), { recursive: true });
writeFileSync(path.join(root, 'results', 'latest.json'), `${JSON.stringify(output, null, 2)}\n`);
writeFileSync(
  path.join(root, 'results', 'latest.csv'),
  ['round,implementation,milliseconds', ...samples.map(s => `${s.round},${s.implementation},${s.milliseconds}`)].join('\n') + '\n',
);
const markdown = [
  '# Benchmark result',
  '',
  `- Date: ${timestamp}`,
  `- Node.js: ${process.version}`,
  `- Measured runs: ${runs}`,
  `- Chromium: \`${chromium}\``,
  '',
  '| Implementation | Median | Min | Max | Mean | Speedup vs Playwright |',
  '|---|---:|---:|---:|---:|---:|',
  ...summary.map(item => `| ${item.implementation} | ${(item.medianMs / 1000).toFixed(3)} s | ${(item.minMs / 1000).toFixed(3)} s | ${(item.maxMs / 1000).toFixed(3)} s | ${(item.meanMs / 1000).toFixed(3)} s | ${item.speedupVsPlaywright.toFixed(2)}x |`),
  '',
].join('\n');
writeFileSync(path.join(root, 'results', 'latest.md'), markdown);
console.log('\n' + markdown);
storeServer.close();
