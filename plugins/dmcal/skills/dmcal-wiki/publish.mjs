#!/usr/bin/env node
// dmcal-wiki publisher. Preview:  node publish.mjs <notes-folder>
// Pages for the dmcal connector's publish_wiki:  node publish.mjs <notes-folder> --json
// Publish:  DMCAL_WIKI_KEY=dmcal_wk_… node publish.mjs <notes-folder> --push [--yes]
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { filterWiki } from './wikiFilter.mjs';

const args = process.argv.slice(2);
const folder = args.find((a) => !a.startsWith('--'));
const push = args.includes('--push');
const yes = args.includes('--yes');
const asJson = args.includes('--json');
if (!folder) {
  console.error('Usage: node publish.mjs <notes-folder> [--json | --push [--yes]]');
  process.exit(1);
}
if (asJson && push) {
  console.error('Use --json and --push separately: --json prints pages for the connector, --push sends them with a key.');
  process.exit(1);
}
const say = asJson ? console.error : console.log;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules') continue;
    const full = join(dir, name);
    const st = lstatSync(full);
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) walk(full, out);
    else if (/\.md$/i.test(name)) out.push({ path: relative(folder, full).split(sep).join('/'), text: readFileSync(full, 'utf8') });
  }
  return out;
}

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
let files;
try {
  files = walk(folder);
} catch {
  console.error(`Cannot read the notes folder: ${folder}`);
  process.exit(1);
}
const result = filterWiki(files);
const strippedCount = Object.values(result.stripped).reduce((a, b) => a + b, 0);
say(`${plural(result.pages.length, 'page')} will publish · ${result.privateCount} private · ${plural(strippedCount, 'DM section')} stripped`);
for (const p of result.pages) say(`  + ${p.path}  (${p.title})`);
if (result.droppedLinks.length) {
  say(`Links that become plain text (${result.droppedLinks.length}):`);
  for (const l of result.droppedLinks) say(`  ${l.from}: "${l.text}" → ${l.target}`);
}
if (result.errors.length) {
  console.error('Cannot publish:');
  for (const e of result.errors) console.error(`  ${[e.path, e.line !== null ? `line ${e.line}` : ''].filter(Boolean).join(' ')}: ${e.message}`);
  process.exit(1);
}
if (asJson) {
  const json = JSON.stringify({ pages: result.pages });
  console.error(`JSON size: ${(Buffer.byteLength(json) / 1024).toFixed(1)} KB`);
  process.stdout.write(json, () => process.exit(0));
  await new Promise(() => {});
}
if (!push) process.exit(0);
if (result.pages.length === 0) {
  console.error('Nothing to publish — no page is marked player: true.');
  process.exit(1);
}

const key = process.env.DMCAL_WIKI_KEY ?? '';
if (!key) {
  console.error('Set DMCAL_WIKI_KEY to the publish key from Campaign settings → Other → Player wiki.');
  process.exit(1);
}
const campaignId = key.replace(/^dmcal_wk_/, '').slice(0, -44);
if (!yes && !process.stdin.isTTY) {
  console.error('Confirmation needed: re-run with --yes once the DM has approved.');
  process.exit(1);
}
if (!yes) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(`Publish ${plural(result.pages.length, 'page')} to campaign ${campaignId}? [y/N] `);
  rl.close();
  if (!/^y(es)?$/i.test(answer.trim())) { console.log('Cancelled.'); process.exit(1); }
}
const origin = (process.env.DMCAL_URL ?? 'https://dmcal.lukantan.com').replace(/\/$/, '');
let res;
try {
  res = await fetch(`${origin}/api/publishWikiByKey`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ pages: result.pages }),
  });
} catch {
  console.error(`Publish failed: could not reach ${origin}.`);
  process.exit(1);
}
const json = await res.json().catch(() => ({}));
if (!res.ok) {
  console.error(`Publish failed (${res.status}): ${json.error ?? res.statusText}`);
  process.exit(1);
}
if (typeof json.pageCount !== 'number' || typeof json.url !== 'string') {
  console.error('Publish failed: unexpected response');
  process.exit(1);
}
console.log(`Published ${plural(json.pageCount, 'page')} → ${json.url}`);
