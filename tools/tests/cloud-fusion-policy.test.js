const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');

const policy = import('../../SubStore/scripts/cloud-fusion-policy.mjs');
const renameScript = 'https://raw.githubusercontent.com/IvanSolis1989/Smart-Config-Kit/main/SubStore/scripts/local/flag-airport-rename.js';

function source(name, brand, tag = []) {
  const process = brand ? [{
    type: 'Script Operator',
    args: { mode: 'link', content: `${renameScript}#name=${encodeURIComponent(brand)}` },
  }] : [];
  return { name, tag, process };
}

function nodes(prefixes, count = 150) {
  return Array.from({ length: count }, (_, index) => `🇭🇰 ${prefixes[index % prefixes.length]}HK ${index}`);
}

function runOperator(step, proxies) {
  return vm.runInNewContext(`${step.args.content}\noperator(proxies)`, { proxies, $arguments: step.args.arguments });
}

test('a legacy collection gets a runnable final guard with five brands and three interchangeable mirrors', async () => {
  const { planCloudFusionPolicy, validateCloudFusionCandidateNames } = await policy;
  const legacy = { type: 'Script Operator', args: { arguments: {} } };
  const collection = { subscriptions: ['edge', 'copy 1', 'copy 2'], subscriptionTags: ['fusion'], process: [legacy] };
  const subs = [
    source('edge', 'Edge'),
    source('copy 1', 'Mirror', ['fusion']),
    source('copy 2', 'Mirror'),
    source('copy 3', 'Mirror', ['fusion']),
    source('north', 'North', ['fusion']),
    source('south', 'South', ['fusion']),
    source('west', 'West', ['fusion']),
    source('excluded', 'Excluded', ['different']),
  ];
  const plan = planCloudFusionPolicy({ collection, subs });
  assert.deepEqual(plan.memberNames, ['edge', 'copy 1', 'copy 2', 'copy 3', 'north', 'south', 'west']);
  assert.deepEqual(plan.mirrorMemberNames, ['copy 1', 'copy 2', 'copy 3']);
  assert.deepEqual(plan.contract, {
    schemaVersion: 1, minimumNodes: 150, requiredNamePrefixes: ['Edge - ', 'Mirror - ', 'North - ', 'South - ', 'West - '],
  });
  assert.deepEqual(collection.process, [legacy]);
  assert.deepEqual(plan.collection.process[0], legacy);
  const finalStep = plan.collection.process.at(-1);
  const candidate = nodes(plan.contract.requiredNamePrefixes);
  const proxies = candidate.map((name) => ({ name }));
  assert.equal(runOperator(finalStep, proxies), proxies);
  assert.deepEqual(validateCloudFusionCandidateNames(candidate, plan.contract), { nodes: 150, coveredPrefixes: 5 });
  const missing = nodes(plan.contract.requiredNamePrefixes.slice(1));
  assert.throws(() => runOperator(finalStep, missing.map((name) => ({ name }))), /missing required name prefixes/);
  assert.throws(() => validateCloudFusionCandidateNames(missing, plan.contract), /missing required name prefixes/);
  assert.deepEqual(planCloudFusionPolicy({ collection: plan.collection, subs, previousContracts: [plan.contract] }), plan);
});

test('adding an unrenamed tagged subscription and dropping a mirror updates both collection and publication', async () => {
  const { planCloudFusionPolicy, validateCloudFusionCandidateNames } = await policy;
  const oldSubs = [source('existing', 'Edge', ['selected']), source('copy', 'Edge', ['selected'])];
  const oldPlan = planCloudFusionPolicy({ collection: { subscriptionTags: ['selected'] }, subs: oldSubs });
  const subs = [oldSubs[0], source('Fresh', undefined, ['selected']), { ...oldSubs[1], tag: ['other'] }];
  const updated = planCloudFusionPolicy({ collection: oldPlan.collection, subs, previousContracts: [oldPlan.contract] });
  assert.deepEqual(updated.memberNames, ['existing', 'Fresh']);
  assert.deepEqual(updated.mirrorMemberNames, []);
  assert.deepEqual(updated.contract.requiredNamePrefixes, ['Edge - ', 'Fresh-']);
  const fresh = { _subName: 'Fresh', name: '🇸🇬 SG original' };
  runOperator(updated.collection.process[0], [fresh]);
  assert.equal(fresh.name, '🇸🇬 Fresh-SG original');
  assert.throws(() => validateCloudFusionCandidateNames(nodes(['Edge - '], 300), updated.contract), /missing required name prefixes/);
  assert.doesNotThrow(() => validateCloudFusionCandidateNames(nodes(updated.contract.requiredNamePrefixes), updated.contract));

  const removed = planCloudFusionPolicy({
    collection: updated.collection, subs: [oldSubs[0]], previousContracts: [updated.contract],
  });
  assert.deepEqual(removed.contract.requiredNamePrefixes, ['Edge - ']);
  assert.equal(removed.collection.process.length, 1);
  const candidate = nodes(['Edge - ']);
  assert.doesNotThrow(() => validateCloudFusionCandidateNames(candidate, removed.contract));
  assert.throws(() => validateCloudFusionCandidateNames([...candidate, fresh.name], removed.contract), /unconfigured name prefix/);
});

test('the published and embedded floor survive deletion and longest matching excludes retired overlapping prefixes', async () => {
  const { planCloudFusionPolicy, validateCloudFusionCandidateNames, validateCloudFusionContract } = await policy;
  const short = source('Cloud', undefined, ['selected']);
  const long = source('Cloud-North', undefined, ['selected']);
  const initial = planCloudFusionPolicy({ collection: { subscriptionTags: ['selected'] }, subs: [short, long], minimumNodes: 180 });
  const plan = planCloudFusionPolicy({ collection: initial.collection, subs: [short], minimumNodes: 1 });
  assert.deepEqual(plan.contract, {
    schemaVersion: 1, minimumNodes: 180, requiredNamePrefixes: ['Cloud-'], retiredNamePrefixes: ['Cloud-North-'],
  });
  validateCloudFusionContract(plan.contract);
  const candidate = nodes(['Cloud-'], 180);
  assert.throws(() => validateCloudFusionCandidateNames([...candidate, '🌐 Cloud-North-Old node'], plan.contract), /retired name prefix/);
  assert.throws(() => validateCloudFusionCandidateNames(candidate.slice(1), plan.contract), /below minimumNodes 180/);
  const priorContract = { ...plan.contract, minimumNodes: 190 };
  const later = planCloudFusionPolicy({ collection: plan.collection, subs: [short], previousContracts: [null, priorContract] });
  assert.deepEqual(later.contract, priorContract);
  const restored = planCloudFusionPolicy({ collection: plan.collection, subs: [short, long], previousContracts: [priorContract] });
  assert.equal(restored.contract.retiredNamePrefixes, undefined);
  assert.deepEqual(validateCloudFusionCandidateNames(nodes(['Cloud-', 'Cloud-North-'], 190), restored.contract), {
    nodes: 190, coveredPrefixes: 2,
  });
  assert.throws(() => validateCloudFusionCandidateNames(nodes(['Cloud-North-'], 190), restored.contract), /covered 1 of 2/);
});

test('rejects malformed prior policies and complete-looking candidates with placeholder or duplicate names', async () => {
  const { planCloudFusionPolicy, validateCloudFusionContract, validateCloudFusionCandidateNames } = await policy;
  const collection = { subscriptions: ['Edge'] };
  const subs = [source('Edge')];
  const { contract } = planCloudFusionPolicy({ collection, subs });
  assert.throws(() => validateCloudFusionContract({ ...contract, retiredNamePrefixes: ['Other-'] }), /Invalid Cloud Fusion retired/);
  assert.throws(() => planCloudFusionPolicy({ collection, subs, previousContracts: [false] }), /Invalid Cloud Fusion/);
  assert.throws(() => validateCloudFusionCandidateNames([...nodes(['Edge-']), '🏳️ Edge-使用的设备过多'], contract), /placeholder/);
  const candidate = nodes(['Edge-']);
  assert.throws(() => validateCloudFusionCandidateNames([...candidate, candidate[0]], contract), /duplicate/);
  assert.throws(() => validateCloudFusionCandidateNames([...candidate, '⚑ Edge-HK'], contract), /unconfigured name prefix/);
  assert.throws(() => validateCloudFusionCandidateNames([...candidate, 'Edge-  '], contract), /without a node label/);
});
