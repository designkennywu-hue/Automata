// Run node capital/tools/regress.mjs <new-log-directory> to check one immutable Capital source snapshot.
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, closeSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const game = fileURLToPath(new URL('../../', import.meta.url));
const suite = [
  ['routes', 'check.mjs', 'routes'],
  ['stairs', 'check.mjs', 'stairs'],
  ['drone', 'check-drone.mjs'],
  ['fleet', 'check-fleet.mjs'],
  ['flight', 'check-flight.mjs'],
  ['rails', 'check-rails.mjs'],
  ['environment', 'check-environment.mjs'],
  ['cave', 'tools/check-cave.mjs'],
  ['seams', 'tools/check-seams.mjs', '--extended']
];
const library = 'prototype/node_modules/three';
const folders = ['capital/src', 'drone/src', library];
const required = [...new Set([
  'capital/package.json', 'drone/package.json', 'capital/skeleton/versions/streets.json',
  ...suite.map(([, script]) => 'capital/' + script)
])];
const env = { ...process.env };
for (const name of ['CAPITAL_ROOT', 'AT', 'K', 'V', 'NODE_OPTIONS', 'NODE_PATH']) delete env[name];

function directories(root, onFile, onDirectory = () => {}) {
  onDirectory(root);
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) directories(path, onFile, onDirectory);
    else if (entry.isFile() && !/\.(?:html?)$/i.test(entry.name) && !entry.name.startsWith('.')) onFile(path);
    else if (entry.isSymbolicLink()) throw Error('Snapshot input must be a regular file: ' + path);
  }
}
function snapshotFiles() {
  const files = required.slice();
  for (const folder of folders) directories(join(game, folder), file => files.push(relative(game, file)));
  return files.sort();
}
function collectSnapshot(destination) {
  const files = snapshotFiles();
  const digest = createHash('sha256');
  for (const name of files) {
    const bytes = readFileSync(join(game, name));
    digest.update(JSON.stringify([name, bytes.length])).update(bytes);
    if (!destination) continue;
    const file = join(destination, name.startsWith(library) ? name.slice('prototype/'.length) : name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, bytes, { mode: 0o444 });
  }
  return { sha256: digest.digest('hex'), files: files.length };
}

function run(log, cwd, script, args) {
  const started = performance.now();
  const fd = openSync(log, 'wx');
  return new Promise(resolveRun => {
    const child = spawn(process.execPath, [script, ...args], { cwd, env, stdio: ['ignore', fd, fd] });
    child.once('close', (code, signal) => {
      closeSync(fd);
      resolveRun({ code, ...(signal ? { signal } : {}), seconds: Math.round((performance.now() - started) / 100) / 10 });
    });
    child.once('error', error => {
      writeFileSync(fd, error.message + '\n');
    });
  });
}

function notes(name, text, reported) {
  if (name === 'drone') return text.split('\n').flatMap(line => {
    const match = /^(?:pass|FAIL)\s+(.*?)\s+\d+ steps, (\d+) inside, (\d+) bumps, (\d+) stuck/.exec(line);
    if (match?.[1] === 'canal city') reported?.add('drone');
    if (!match || (+match[2] === 0 && +match[4] === 0)) return [];
    const [, area, inside, bumps, stuck] = match;
    return [{ check: name, area, inside: +inside, bumps: +bumps, stuck: +stuck }];
  });
  if (name === 'fleet') return text.split('\n').flatMap(line => {
    const match = /^(?:pass|FAIL)\s+(\S+)\s+(.*?)\s+\d+(?:\.\d+)? ms, worst \d+, slow (\d+), inside (\d+), under ground (\d+), jumps (\d+)/.exec(line);
    if (match?.[2] === 'canal city') reported?.add(match[1]);
    if (!match || !match.slice(3).some(Number)) return [];
    const [, vehicle, area, slow, inside, underGround, jumps] = match;
    return [{ check: name, vehicle, area, slow: +slow, inside: +inside, underGround: +underGround, jumps: +jumps }];
  });
  return [];
}

async function main() {
  const input = process.argv[2];
  // Recheck the raw diagnostics on a retained run, without rebuilding the world.
  if (input === '--review' && process.argv.length === 4) {
    const logs = resolve(process.argv[3]);
    const rows = ['fleet','drone'].flatMap(name => {
      const text = readFileSync(join(logs,name+'.log'),'utf8');
      if (!/^pass\s+/m.test(text) || /^FAIL\b/m.test(text))
        throw Error('Incomplete or failing '+name+' log');
      const required = name === 'fleet' ? ['crawl','prowl','strike','rover','dash'] : ['drone'];
      const reported = new Set();
      const flagged = notes(name, text, reported);
      if (required.some(kind => !reported.has(kind))) throw Error('Incomplete Canal City '+name+' results');
      return flagged;
    });
    const failures = rows.filter(r => r.area === 'canal city' || r.area === 'canal');
    return {logs, diagnosticOnly:true, flagged:rows.length, failures:failures.slice(0,20),
      other:rows.filter(r=>!failures.includes(r)).slice(0,Math.max(0,20-failures.length))};
  }
  if (!input || process.argv.length !== 3 || input.startsWith('-')) {
    throw Error('Usage: node capital/tools/regress.mjs <new-log-directory>');
  }
  const logs = resolve(input);
  mkdirSync(logs);
  const temporary = mkdtempSync(join(tmpdir(), 'capital-regress-'));
  const sources = join(temporary, 'source');
  const scratch = join(temporary, 'work');
  const started = new Date().toISOString();
  let head = null;
  try { head = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: game, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch {}
  try {
    const snapshot = collectSnapshot(sources);
    if (collectSnapshot().sha256 !== snapshot.sha256) throw Error('Source inputs changed while the snapshot was copied');
    const directoryPaths = [];
    directories(sources, () => {}, path => directoryPaths.push(path));
    for (const path of directoryPaths.reverse()) chmodSync(path, 0o555);
    mkdirSync(scratch);
    const capital = join(sources, 'capital');
    const failures = [], anomalies = [], results = {};
    for (const [name, script, ...args] of suite) {
      const cwd = name === 'routes' || name === 'stairs' ? scratch : capital;
      const log = join(logs, name + '.log');
      const result = await run(log, cwd, join(capital, script), args);
      const text = readFileSync(log, 'utf8');
      results[name] = result.code;
      anomalies.push(...notes(name, text));
      if (result.code !== 0) {
        const messages = text.split('\n').filter(line => /^(FAIL\b|(?:Assertion|Type|Reference|Syntax)?Error[ :])/.test(line));
        failures.push({ check: name, ...result, log, messages: messages.slice(0, 5) });
      }
    }
    return { started, finished: new Date().toISOString(), version: { head, node: process.version, ...snapshot },
      logs, results, failures, anomalies };
  } finally {
    directories(temporary, () => {}, path => chmodSync(path, 0o755));
    rmSync(temporary, { recursive: true, force: true });
  }
}

let summary;
try { summary = await main(); }
catch (error) { summary = { failures: [{ check: 'setup', message: error.message }] }; }
console.log(JSON.stringify(summary));
if (summary.failures.length) process.exitCode = 1;
