// Cloud Fusion membership and publication policy v1.0.0.
// Change history: SubStore/CHANGELOG.md.
import { DEFAULT_MINIMUM_NODES, planFusionMembership, validateCandidateNames } from './fusion-membership.mjs';
import { validateFusionContract } from './fusion-publication-guard.mjs';

const LEADING_FLAG = /^(?:\p{Regional_Indicator}{2}|🏳\uFE0F?|🌐)\s+/u;

function validateCloudContract(contract) {
  if (!contract || typeof contract !== 'object' || Array.isArray(contract)) {
    throw new Error('Invalid Cloud Fusion publication contract');
  }
  const { retiredNamePrefixes, ...base } = contract;
  validateFusionContract(base);

  if (Object.hasOwn(contract, 'retiredNamePrefixes') && (!Array.isArray(retiredNamePrefixes)
    || !retiredNamePrefixes.length || new Set(retiredNamePrefixes).size !== retiredNamePrefixes.length
    || [...retiredNamePrefixes].some((prefix) => typeof prefix !== 'string' || !prefix.trim()
      || base.requiredNamePrefixes.includes(prefix)
      || !base.requiredNamePrefixes.some((active) => prefix.startsWith(active))))) {
    throw new Error('Invalid Cloud Fusion retired name prefixes');
  }
  return base;
}

export function validateCloudFusionContract(contract) {
  validateCloudContract(contract);
}

export function planCloudFusionPolicy({ collection, subs, previousContracts = [], minimumNodes = DEFAULT_MINIMUM_NODES }) {
  if (!Number.isSafeInteger(minimumNodes) || minimumNodes <= 0 || !Array.isArray(previousContracts)) {
    throw new Error('Invalid Cloud Fusion policy inputs');
  }
  const previous = previousContracts.filter((contract) => contract != null);
  previous.forEach(validateCloudContract);
  const floor = Math.max(DEFAULT_MINIMUM_NODES, minimumNodes, ...previous.map(({ minimumNodes }) => minimumNodes));
  const plan = planFusionMembership(collection, subs, {
    minimumNodes: floor, preserveMinimum: true, allowMissingGuard: true,
  });
  if (plan.previousContract) previous.push(plan.previousContract);

  const active = new Set(plan.contract.requiredNamePrefixes);
  const known = new Set(previous.flatMap(({ requiredNamePrefixes, retiredNamePrefixes = [] }) => [
    ...requiredNamePrefixes, ...retiredNamePrefixes,
  ]));
  // Keep a removed longer prefix while it could still be mistaken for an active shorter prefix.
  const retiredNamePrefixes = [...known].filter((prefix) => !active.has(prefix)
    && plan.contract.requiredNamePrefixes.some((required) => prefix.startsWith(required))).sort();
  const contract = retiredNamePrefixes.length ? { ...plan.contract, retiredNamePrefixes } : plan.contract;
  return { collection: plan.collection, contract, memberNames: plan.memberNames, mirrorMemberNames: plan.mirrorMemberNames };
}

export function validateCloudFusionCandidateNames(names, contract) {
  const base = validateCloudContract(contract);
  if (!Array.isArray(names) || new Set(names).size !== names.length) {
    throw new Error('Fusion publication has invalid or duplicate candidate names');
  }
  const normalizedNames = names.map((name) => typeof name === 'string' ? name.replace(LEADING_FLAG, '') : name);
  const receipt = validateCandidateNames(normalizedNames, base);
  if (contract.retiredNamePrefixes) {
    const active = new Set(base.requiredNamePrefixes);
    const prefixes = [...active, ...contract.retiredNamePrefixes].sort((a, b) => b.length - a.length);
    if (normalizedNames.some((name) => !active.has(prefixes.find((prefix) => name.startsWith(prefix))))) {
      throw new Error('Fusion publication contains a retired name prefix');
    }
  }
  return receipt;
}
