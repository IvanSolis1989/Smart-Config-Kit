#!/usr/bin/env node
'use strict';
// Integrity and coverage guard, not a claim of semantic translation equivalence.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
// Review receipts use the LF Markdown stored by Git. A Windows checkout may
// present the same tracked content with CRLF.
const sha256 = value => crypto.createHash('sha256').update(value.replace(/\r\n/g, '\n')).digest('hex');
const isRootPair = pair => pair.english === 'README.en.md' && pair.chinese === 'README.md';
function validateReadmeLocales(manifest, files, read) {
  const failures = [];
  if (manifest.schema_version !== 1 || !Array.isArray(manifest.pairs) || manifest.pairs.length === 0) return ['Invalid README localization manifest'];
  const actualDefaults = files.filter(file => /(^|\/)README\.md$/.test(file));
  const actualChinese = files.filter(file => /(^|\/)README\.zh-CN\.md$/.test(file));
  const actualEnglish = files.filter(file => /(^|\/)README\.en\.md$/.test(file));
  const seenPairs = new Set();
  const seenPaths = new Set();
  const seenDefaults = new Set();
  for (const pair of manifest.pairs) {
    const en = pair.english;
    const zh = pair.chinese;
    if (typeof en !== 'string' || typeof zh !== 'string' || en.includes('..') || zh.includes('..') || path.isAbsolute(en) || path.isAbsolute(zh)) {
      failures.push('Invalid locale pair');
      continue;
    }
    const rootPair = isRootPair(pair);
    const childPair = /^(?:.+\/)?README\.md$/.test(en) && en !== 'README.md' && zh === en.replace(/README\.md$/, 'README.zh-CN.md');
    if (!rootPair && !childPair) {
      failures.push('Invalid locale pair');
      continue;
    }
    const pairKey = `${en}\0${zh}`;
    if (seenPairs.has(pairKey)) failures.push(`Duplicate pair: ${en}`);
    seenPairs.add(pairKey);
    for (const file of [en, zh]) {
      if (seenPaths.has(file)) failures.push(`Duplicate locale coverage: ${file}`);
      seenPaths.add(file);
      if (!files.includes(file)) {
        failures.push(file === en ? `Missing tracked English edition: ${file}` : `Missing tracked Chinese edition: ${file}`);
      }
    }
    seenDefaults.add(zh === 'README.md' && rootPair ? zh : en);
    for (const [file, key] of [[en, 'english_sha256'], [zh, 'chinese_sha256']]) {
      let content;
      try { content = read(file); } catch { content = undefined; }
      if (typeof content !== 'string') { failures.push(`Missing page: ${file}`); continue; }
      if (sha256(content) !== pair[key]) failures.push(`Locale review is stale: ${file}`);
      const opening = content.split(/\r?\n/)[0];
      if (file === en) {
        const expected = rootPair
          ? /^\[\*\*English\*\*\]\(README\.en\.md\) \| \[中文\]\(README\.md\)$/
          : /^\[\*\*English\*\*\]\(README\.md\) \| \[中文\]\(README\.zh-CN\.md\)$/;
        if (!expected.test(opening)) failures.push(`English navigation missing: ${en}`);
        if (/assets\/readme\/zh-CN\//.test(content)) failures.push(`English page selects Chinese visual assets: ${en}`);
      } else {
        const expected = rootPair
          ? /^\[English\]\(README\.en\.md\) \| \*\*中文\*\*$/
          : /^\[English\]\(README\.md\) \| \*\*中文\*\*$/;
        if (!expected.test(opening)) failures.push(`Chinese navigation missing: ${zh}`);
      }
    }
  }
  for (const file of actualDefaults) if (!seenDefaults.has(file)) failures.push(`New README needs paired localization review: ${file}`);
  for (const file of actualChinese) if (!seenPaths.has(file)) failures.push(`Untracked or stale Chinese edition: ${file}`);
  for (const file of actualEnglish) if (!seenPaths.has(file)) failures.push(`Untracked or stale English edition: ${file}`);
  return failures;
}
if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'docs/readme-localization.json'), 'utf8'));
  const failures = validateReadmeLocales(manifest, files, f => fs.readFileSync(path.join(root, f), 'utf8'));
  if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; } else console.log(`PASS ${manifest.pairs.length} README locale pairs: coverage, explicit navigation and reviewed-content hashes`);
}
module.exports = { validateReadmeLocales, sha256 };
