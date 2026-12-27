const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');

const membership = import('../../SubStore/scripts/fusion-membership.mjs');
const guard = import('../../SubStore/scripts/fusion-publication-guard.mjs');
const renameLink = 'https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/SubStore/scripts/local/flag-airport-rename.js';

function inlineRename(brand, separator = '-', args = {}) {
  return {
    type: 'Script Operator',
    args: {
      mode: 'script',
      arguments: args,
      content: [
        'const args = $arguments || {};',
        `const airport = String(args.name || '${brand}').trim();`,
        `const separator = args.separator !== undefined ? String(args.separator) : '${separator}';`,
      ].join('\r\n'),
    },
  };
}

function publicationGuard(contract) {
  return {
    type: 'Script Operator',
    args: {
      mode: 'script',
      content: [
        '// Stored operator.',
        'function operator(proxies = []) {',
        `  const contract = ${JSON.stringify(contract)};`,
        '  validateFusionPublication({proxies:proxies.map(p=>({name:p.name.replace(/^(?:\\p{Regional_Indicator}{2}|🏳\\uFE0F?|🌐)\\s+/u, "" )}))},contract);',
        '  return proxies;',
        '}',
        '',
      ].join('\r\n'),
    },
  };
}

function contract(requiredNamePrefixes, minimumNodes = 150) {
  return { schemaVersion: 1, minimumNodes, requiredNamePrefixes };
}

test('uses explicit and tag memberships, ignores unselected inputs, merges copies and honors rename arguments', async () => {
  const { buildFusionContract } = await membership;
  const collection = { subscriptions: ['primary', 'mirror', 'primary'], subscriptionTags: ['fusion'] };
  const subs = [
    { name: 'excluded', tag: ['other'], process: [{ type: 'irrelevant' }] },
    { name: 'primary', tag: ['fusion'], process: [inlineRename('Example')] },
    { name: 'mirror', displayName: 'unrelated', process: [inlineRename('Override', '.', { name: 'Example', separator: '-' })] },
    {
      name: 'linked',
      tag: ['fusion'],
      process: [
        { type: 'Script Operator', disabled: true, args: { mode: 'script', content: 'const airport = unknown();' } },
        { type: 'Script Operator', args: { mode: 'link', content: `${renameLink}#name=Second%20Brand&separator=%20%7C%20` } },
      ],
    },
    { name: 'plain', displayName: 'Plain', tag: ['fusion'] },
    { name: 'no-display-name', tag: ['fusion'] },
  ];
  assert.deepEqual(buildFusionContract(collection, subs), contract(['Example-', 'Second Brand | ', 'plain-', 'no-display-name-']));
  assert.deepEqual(buildFusionContract({ subscriptions: ['mirror'] }, subs), contract(['Example-']));
  const jsonArgs = encodeURIComponent(JSON.stringify({ name: 'Linked brand' }));
  subs[3].process[1].args.content = `${renameLink}#${jsonArgs}`;
  assert.deepEqual(buildFusionContract({ subscriptionTags: ['fusion'] }, subs),
    contract(['Example-', 'Linked brand - ', 'plain-', 'no-display-name-']));
});

test('fails closed on empty, missing, invalid and ambiguous collection inputs', async () => {
  const { buildFusionContract } = await membership;
  assert.throws(() => buildFusionContract({}, []), /nonempty/);
  assert.throws(() => buildFusionContract({ subscriptions: ['absent'] }, []), /Missing fusion membership/);
  assert.throws(() => buildFusionContract({ subscriptions: 'example' }, []), /Invalid fusion collection membership/);
  const collection = { subscriptions: ['example'] };
  assert.throws(() => buildFusionContract(collection, [{ name: 'example' }, { name: 'example' }]), /Ambiguous.*identity/);
  assert.throws(() => buildFusionContract(collection, [{ name: 'example', process: [inlineRename(' ')] }]), /Invalid.*label/);
  assert.throws(() => buildFusionContract(collection, [{ name: 'example', process: [inlineRename('Example', '')] }]), /Invalid.*separator/);
  assert.throws(() => buildFusionContract(collection, [{ name: 'example', process: [inlineRename('A'), inlineRename('B')] }]), /Ambiguous.*operators/);
  const broken = inlineRename('Example');
  broken.args.content = 'const airport = globalThis.executed = true;';
  assert.throws(() => buildFusionContract(collection, [{ name: 'example', process: [broken] }]), /Unsupported or ambiguous/);
  assert.equal(globalThis.executed, undefined);
  const badLink = { type: 'Script Operator', args: { mode: 'link', content: `${renameLink}#name=First&name=Second` } };
  assert.throws(() => buildFusionContract(collection, [{ name: 'example', process: [badLink] }]), /ambiguous.*arguments/);
  assert.throws(() => buildFusionContract(collection, [{ name: 'example' }], 0), /minimumNodes/);
  assert.throws(() => buildFusionContract({ subscriptions: ['a', 'b'] }, [
    { name: 'a', process: [inlineRename('Brand', '-')] },
    { name: 'b', process: [inlineRename('Brand', ' - ')] },
  ]), /Ambiguous.*separators/);
});

test('patches only the static JSON declaration and preserves a complete independent clone', async () => {
  const { updateFusionOperator } = await membership;
  const previous = contract(['Old-']);
  const next = contract(['{New}-']);
  const initial = {
    name: 'synthetic',
    subscriptions: ['new'],
    icon: { inner: ['preserve'] },
    process: [{ type: 'Quick Setting Operator', args: { udp: true } }, publicationGuard(previous)],
  };
  const subs = [{ name: 'new', process: [inlineRename('{New}')] }];
  const updated = updateFusionOperator(initial, subs);
  assert.notStrictEqual(updated, initial);
  assert.notStrictEqual(updated.icon, initial.icon);
  assert.deepEqual(updated, {
    ...initial,
    process: [
      initial.process[0],
      { ...initial.process[1], args: {
        ...initial.process[1].args,
        content: initial.process[1].args.content.replace(JSON.stringify(previous), JSON.stringify(next)),
      } },
    ],
  });
  assert.deepEqual(updateFusionOperator(updated, subs), updated);
  assert.deepEqual(initial.process[1], publicationGuard(previous));
});

test('refuses missing, nonfinal, dynamic, duplicate and malformed operator declarations', async () => {
  const { updateFusionOperator } = await membership;
  const collection = { subscriptions: ['a'], process: [] };
  const subs = [{ name: 'a', process: [inlineRename('A')] }];
  const original = publicationGuard(contract(['A-']));
  assert.throws(() => updateFusionOperator(collection, subs), /Script Operator/);
  assert.throws(() => updateFusionOperator({ ...collection, process: [original, original] }, subs), /ambiguous/);
  assert.throws(() => updateFusionOperator({
    ...collection, process: [original, { type: 'Quick Setting Operator' }],
  }, subs), /non-final/);
  const content = original.args.content;
  for (const source of [
    content.replace(JSON.stringify(contract(['A-'])), 'getCurrentContract()'),
    content.replace('"schemaVersion":1', '"schemaVersion":0,"schemaVersion":1'),
    content.replace('"minimumNodes":150', '"minimumNodes":0'),
    content.replace('// Stored operator.', 'const contract = {};'),
    content + 'postprocess();\n',
  ]) {
    const process = [{ ...original, args: { ...original.args, content: source } }];
    assert.throws(() => updateFusionOperator({ ...collection, process }, subs), /contract/);
  }
});

test('candidate validation rejects old prefixes, subset matches, malformed names and error placeholders', async () => {
  const { validateCandidateNames } = await membership;
  const policy = contract(['A-', 'A-Plus-'], 2);
  assert.deepEqual(validateCandidateNames(['A-01', 'A-Plus-01'], policy), { nodes: 2, coveredPrefixes: 2 });
  assert.throws(() => validateCandidateNames(['A-Plus-01', 'A-Plus-02'], policy), /covered 1 of 2/);
  assert.throws(() => validateCandidateNames(['A-01', 'A-Plus-02', 'Old-01'], policy), /unconfigured/);
  assert.throws(() => validateCandidateNames(['A-01', 'A-Plus-'], policy), /without a node label/);
  assert.throws(() => validateCandidateNames(['A-01', 'A-Plus-使用的设备过多'], policy), /placeholder/);
  assert.throws(() => validateCandidateNames(['A-01', null], policy), /invalid candidate names/);
  assert.throws(() => validateCandidateNames(['A-01'], policy), /below minimumNodes 2/);
});

test('adds and removes managed prefixes in a simulated collection pipeline before name deduplication', async () => {
  const { updateFusionOperator, buildFusionContract, validateCandidateNames } = await membership;
  const { validateFusionPublication } = await guard;
  const deduplicate = { type: 'Handle Duplicate Operator', args: { field: ['name'] } };
  const old = { name: 'old', process: [inlineRename('Old')] };
  const plain = { name: 'Added', displayName: 'Display name' };
  const original = {
    subscriptions: [old.name],
    process: [deduplicate, publicationGuard(contract(['Old-'], 2))],
  };
  const proposed = { ...original, subscriptions: [old.name, plain.name] };
  const added = updateFusionOperator(proposed, [old, plain], 2);
  const [rename, preservedDeduplication, validation] = added.process;
  assert.deepEqual(preservedDeduplication, deduplicate);
  assert.deepEqual(updateFusionOperator(added, [old, plain], 2), added);

  const proxies = [
    { _subName: old.name, name: '🇭🇰 Old-Same' },
    { _subName: plain.name, name: '🇭🇰 Same' },
    { _subName: plain.name, name: '🇭🇰 Added-Same' },
    { _subName: plain.name, name: 'Added-Already-Independent' },
  ];
  const named = vm.runInNewContext(`${rename.args.content}\noperator(proxies)`, {
    proxies,
    $arguments: rename.args.arguments,
  });
  assert.deepEqual(named.map((proxy) => proxy.name),
    ['🇭🇰 Old-Same', '🇭🇰 Added-Same', '🇭🇰 Added-Same', 'Added-Already-Independent']);
  const unique = [...new Map(named.map((proxy) => [proxy.name, proxy])).values()];
  vm.runInNewContext(`${validation.args.content}\noperator(unique)`, { unique, validateFusionPublication });
  const next = buildFusionContract(added, [old, plain], 2);
  assert.deepEqual(validateCandidateNames(unique.map((proxy) => proxy.name.replace(/^🇭🇰 /u, '')), next),
    { nodes: 3, coveredPrefixes: 2 });
  assert.throws(() => updateFusionOperator(added, [old], 2), /Missing fusion membership subscription/);
  assert.deepEqual(updateFusionOperator({ ...added, subscriptions: [old.name] }, [old], 2), original);
  const modified = structuredClone(added);
  modified.process[0].args.content += '\n// changed by another editor';
  assert.throws(() => updateFusionOperator(modified, [old, plain], 2), /ambiguous managed/);
});

test('unrenamed providers sharing a display name have independently required coverage', async () => {
  const { buildFusionContract, updateFusionOperator, validateCandidateNames } = await membership;
  const subs = [
    { name: 'fixture-one', displayName: 'Provider' },
    { name: '__proto__', displayName: 'Provider' },
  ];
  const collection = {
    subscriptions: subs.map((sub) => sub.name),
    process: [publicationGuard(contract(['Previous-'], 2))],
  };
  const policy = buildFusionContract(collection, subs, 2);
  assert.deepEqual(policy, contract(['fixture-one-', '__proto__-'], 2));
  const [managed] = updateFusionOperator(collection, subs, 2).process;
  const proxies = subs.map((sub) => ({ _subName: sub.name, name: 'Same' }));
  vm.runInNewContext(`${managed.args.content}\noperator(proxies)`, {
    proxies,
    $arguments: managed.args.arguments,
  });
  assert.deepEqual(proxies.map((proxy) => proxy.name), ['fixture-one-Same', '__proto__-Same']);
  assert.deepEqual(validateCandidateNames(proxies.map((proxy) => proxy.name), policy),
    { nodes: 2, coveredPrefixes: 2 });
  assert.throws(() => validateCandidateNames(['fixture-one-Same', 'fixture-one-Other'], policy), /missing required/);
});

test('gives each default-linked source a distinct identity before collection deduplication', async () => {
  const { buildFusionContract, updateFusionOperator, validateCandidateNames } = await membership;
  const suffix = '#separator=%20%7C%20&fallback=%F0%9F%92%A0';
  const subs = [
    { name: 'Alpha', displayName: 'Airport', process: [
      { type: 'Script Operator', args: { mode: 'link', content: renameLink } },
    ] },
    { name: 'Beta', displayName: 'Airport', process: [
      { type: 'Script Operator', args: { mode: 'link', content: renameLink + suffix } },
    ] },
  ];
  const collection = { subscriptions: ['Alpha', 'Beta'], process: [publicationGuard(contract(['Previous-'], 2))] };
  const policy = buildFusionContract(collection, subs, 2);
  assert.deepEqual(policy, contract(['Alpha - ', 'Beta | '], 2));
  const updated = updateFusionOperator(collection, subs, 2);
  assert.deepEqual(updateFusionOperator(updated, subs, 2), updated);
  const managed = updated.process[0];
  const linkedSource = readFileSync(require.resolve('../../SubStore/scripts/local/flag-airport-rename.js'), 'utf8');
  const proxies = [
    ...vm.runInNewContext(`${linkedSource}\noperator(proxies)`, {
      proxies: [{ _subName: 'Alpha', name: 'Japan 01' }],
      $arguments: {},
    }),
    ...vm.runInNewContext(`${linkedSource}\noperator(proxies)`, {
      proxies: [{ _subName: 'Beta', name: 'Unknown' }],
      $arguments: { separator: ' | ', fallback: '💠' },
    }),
  ];
  assert.deepEqual(proxies.map((proxy) => proxy.name), ['🇯🇵 机场 - Japan 01', '💠 机场 | Unknown']);
  vm.runInNewContext(`${managed.args.content}\noperator(proxies)`, {
    proxies,
    $arguments: managed.args.arguments,
  });
  assert.deepEqual(proxies.map((proxy) => proxy.name), ['🇯🇵 Alpha - Japan 01', '🌐 Beta | Unknown']);
  assert.deepEqual(validateCandidateNames(['Alpha - Japan 01', 'Beta | Unknown'], policy),
    { nodes: 2, coveredPrefixes: 2 });
  assert.throws(() => validateCandidateNames(['Alpha - Japan 01', 'Alpha - Japan 02'], policy), /missing required/);

  const ambiguous = [...subs, { name: 'different', process: [inlineRename('Alpha', ' - ')] }];
  assert.throws(() => buildFusionContract({ subscriptions: ['different', 'Alpha'] }, ambiguous),
    /Ambiguous fusion membership names/);
  assert.throws(() => buildFusionContract({ subscriptions: ['Alpha', 'different'] }, ambiguous),
    /Ambiguous fusion membership names/);
});

test('normalizes a linked explicit brand’s custom fallback without changing its region flags', async () => {
  const { buildFusionContract, updateFusionOperator, validateCandidateNames } = await membership;
  const args = { name: 'Brand', fallback: '🚀' };
  const linked = {
    name: 'internal',
    process: [{ type: 'Script Operator', args: {
      mode: 'link',
      content: `${renameLink}#name=Brand&fallback=${encodeURIComponent(args.fallback)}`,
    } }],
  };
  const collection = { subscriptions: [linked.name], process: [publicationGuard(contract(['Brand - '], 2))] };
  const policy = buildFusionContract(collection, [linked], 2);
  const updated = updateFusionOperator(collection, [linked], 2);
  assert.deepEqual(policy, contract(['Brand - '], 2));
  assert.deepEqual(updated.process.at(-1), collection.process.at(-1));
  assert.deepEqual(updateFusionOperator(updated, [linked], 2), updated);

  const linkedSource = readFileSync(require.resolve('../../SubStore/scripts/local/flag-airport-rename.js'), 'utf8');
  const proxies = [
    { _subName: linked.name, name: 'Unknown' },
    { _subName: linked.name, name: 'Japan 01' },
  ];
  vm.runInNewContext(`${linkedSource}\noperator(proxies)`, { proxies, $arguments: args });
  assert.deepEqual(proxies.map((proxy) => proxy.name), ['🚀 Brand - Unknown', '🇯🇵 Brand - Japan 01']);
  assert.throws(() => validateCandidateNames(['🚀 Brand - Unknown', 'Brand - Japan 01'], policy), /unconfigured/);

  const [managed] = updated.process;
  vm.runInNewContext(`${managed.args.content}\noperator(proxies)`, { proxies, $arguments: managed.args.arguments });
  assert.deepEqual(proxies.map((proxy) => proxy.name), ['🌐 Brand - Unknown', '🇯🇵 Brand - Japan 01']);
  assert.deepEqual(validateCandidateNames(proxies.map((proxy) => proxy.name.replace(/^(?:🌐|🇯🇵) /u, '')), policy),
    { nodes: 2, coveredPrefixes: 1 });

  linked.process[0].args.content = `${renameLink}#name=Brand&fallback=${encodeURIComponent('🇯🇵')}`;
  assert.deepEqual(updateFusionOperator(updated, [linked], 2), collection);
});
