'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { validateReadmeLocales, sha256 } = require('../validate-readme-locales');
function fixture() {
  const contents = {
    'README.md': '[English](README.en.md) | **中文**\n\n# 项目说明\n',
    'README.en.md': '[**English**](README.en.md) | [中文](README.md)\n\n# Project guide\n',
  };
  const manifest = { schema_version: 1, pairs: [{ english: 'README.en.md', chinese: 'README.md', english_sha256: sha256(contents['README.en.md']), chinese_sha256: sha256(contents['README.md']) }] };
  return { contents, manifest, files: Object.keys(contents), check() { return validateReadmeLocales(this.manifest, this.files, f => this.contents[f]); } };
}
test('complete reviewed bilingual root pair passes with Chinese default', () => assert.deepEqual(fixture().check(), []));
test('child README pair keeps English default and explicit Chinese path', () => {
  const f = fixture();
  const en = 'Client/README.md', zh = 'Client/README.zh-CN.md';
  f.contents[zh] = '[English](README.md) | **中文**\n\n# 教程\n';
  f.contents[en] = '[**English**](README.md) | [中文](README.zh-CN.md)\n\n# Guide\n';
  f.files.push(en, zh);
  f.manifest.pairs.push({ english: en, chinese: zh, english_sha256: sha256(f.contents[en]), chinese_sha256: sha256(f.contents[zh]) });
  assert.deepEqual(f.check(), []);
});
test('CRLF checkouts preserve the reviewed hashes without hiding content changes', () => {
  const f = fixture();
  for (const name of f.files) f.contents[name] = f.contents[name].replace(/\n/g, '\r\n');
  assert.deepEqual(f.check(), []);
  f.contents['README.md'] = f.contents['README.md'].replace('项目说明', '安装说明');
  assert.match(f.check().join('\n'), /review is stale/);
});
test('a new client README cannot silently escape coverage', () => {
  const f = fixture();
  f.files.push('New Client/README.md');
  assert.match(f.check().join('\n'), /New README needs/);
});
test('either translation changing invalidates the shared review receipt', () => {
  for (const name of ['README.md', 'README.en.md']) {
    const f = fixture();
    f.contents[name] += 'changed';
    assert.match(f.check().join('\n'), /review is stale/);
  }
});
test('missing English edition and explicit language choice fail', () => {
  const f = fixture();
  f.files = f.files.filter(name => name !== 'README.en.md');
  delete f.contents['README.en.md'];
  f.contents['README.md'] = '# 中文默认\n';
  assert.match(f.check().join('\n'), /Missing tracked English/);
  assert.match(f.check().join('\n'), /Chinese navigation missing/);
});
test('root English edition cannot use Chinese visual catalogs', () => {
  const f = fixture();
  f.contents['README.en.md'] += '![image](docs/assets/readme/zh-CN/hero.svg)';
  assert.match(f.check().join('\n'), /Chinese visual/);
});
test('duplicate and path-traversal entries fail closed', () => {
  const f = fixture();
  f.manifest.pairs.push({ ...f.manifest.pairs[0] }, { english: '../README.md', chinese: '../README.zh-CN.md' });
  assert.match(f.check().join('\n'), /Duplicate pair/);
  assert.match(f.check().join('\n'), /Invalid locale pair/);
});
test('unpaired legacy root Chinese file fails closed', () => {
  const f = fixture();
  f.files.push('README.zh-CN.md');
  assert.match(f.check().join('\n'), /Untracked or stale Chinese/);
});
