// Fusion collection membership and publication contract v1.1.0.
// Subscription publication only. Change history: SubStore/CHANGELOG.md.
import { validateFusionContract, validateFusionPublication } from './fusion-publication-guard.mjs';

export const DEFAULT_MINIMUM_NODES = 150;
const DEFAULT_SEPARATOR = '-';
const DEFAULT_LINK_LABEL = '机场';
const STANDARD_FLAG = /^(?:\p{Regional_Indicator}{2}|🏳\uFE0F?|🌐)$/u;
const RENAME_LINK = /^https:\/\/raw\.githubusercontent\.com\/IvanSolis1989\/Smart-Config-Kit\/(?:refs\/heads\/)?[^/]+\/SubStore\/scripts\/local\/flag-airport-rename\.js$/i;
const LABEL_DECLARATION = /^[ \t]*const[ \t]+airport\b[^\r\n]*$/gm;
const SEPARATOR_DECLARATION = /^[ \t]*const[ \t]+separator\b[^\r\n]*$/gm;
const STRING_LITERAL = String.raw`(?:"([^"\\\r\n]*)"|'([^'\\\r\n]*)')`;
const AIRPORT_FALLBACK = new RegExp(String.raw`^\s*const\s+airport\s*=\s*(?:String\(\s*args\.name\s*\|\|\s*${STRING_LITERAL}\s*\)\.trim\(\)|args\.name\s*\|\|\s*${STRING_LITERAL})\s*;?\s*$`);
const SEPARATOR_FALLBACK = new RegExp(String.raw`^\s*const\s+separator\s*=\s*(?:args\.separator\s*!==\s*undefined\s*\?\s*String\(args\.separator\)\s*:\s*|args\.separator\s*\|\|\s*)?${STRING_LITERAL}\s*;?\s*$`);
const OPERATOR_END = /(^[ \t]*function[ \t]+operator\(proxies(?:[ \t]*=[ \t]*\[\])?\)[ \t]*\{\s*const[ \t]+contract[ \t]*=[ \t]*)(\{(?:[^{}"]|"(?:[^"\\\r\n]|\\.)*")*\})(;\r?\n[ \t]*validateFusionPublication\([^\r\n]*,[ \t]*contract\);\r?\n[ \t]*return[ \t]+proxies;\r?\n[ \t]*\}\s*(?![\s\S]))/m;
const MANAGED_GUARD = 'Smart-Config-Kit Fusion publication validation';
const MANAGED_RENAME = 'Smart-Config-Kit Fusion membership prefix';
const MANAGED_RENAME_SOURCE = String.raw`function operator(proxies) {
  const prefixes = new Map($arguments.prefixes);
  for (const proxy of proxies) {
    const rename = prefixes.get(proxy._subName);
    if (!rename || typeof proxy.name !== 'string' || !proxy.name.trim()) continue;
    const { prefix, originalPrefix, fallback } = rename;
    let flag = proxy.name.match(/^(?:\p{Regional_Indicator}{2}|🏳\uFE0F?|🌐)\s+/u)?.[0] ?? '';
    let name = proxy.name.slice(flag.length);
    if (originalPrefix) {
      if (!flag && fallback && name.startsWith(fallback + ' ' + originalPrefix)) {
        flag = '🌐 ';
        name = name.slice(fallback.length + 1);
      }
      if (name.startsWith(originalPrefix)) proxy.name = flag + prefix + name.slice(originalPrefix.length);
      continue;
    }
    if (!name.startsWith(prefix)) proxy.name = flag + prefix + name;
  }
  return proxies;
}`;

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonblank(value) {
  return typeof value === 'string' && value.trim().length !== 0;
}

function stringArray(value) {
  return Array.isArray(value) && [...value].every(isNonblank);
}

function isEnabledScript(step) {
  return step?.type === 'Script Operator' && !step.disabled;
}

function literalFallback(lines, pattern, field) {
  if (lines.length === 0) return undefined;
  const match = lines.length === 1 && lines[0].match(pattern);
  if (!match) throw new Error(`Unsupported or ambiguous fusion rename ${field}`);
  return match.slice(1).find((part) => part !== undefined);
}

function renameLinkOptions(content) {
  const fragment = content.split('#')[1] ?? '';
  if (!fragment) return {};
  try {
    let options;
    try {
      options = JSON.parse(decodeURIComponent(fragment));
    } catch {
      options = Object.create(null);
      for (const pair of fragment.split('&')) {
        if (!pair) continue;
        const [key, value] = pair.split('=');
        if (['name', 'separator', 'fallback'].includes(key) && Object.hasOwn(options, key)) throw new Error();
        options[key] = value ? decodeURIComponent(value) : true;
      }
    }
    if (!isRecord(options)) throw new Error();
    return options;
  } catch {
    throw new Error('Invalid or ambiguous fusion rename link arguments');
  }
}

function getRename(step) {
  const { mode, content, arguments: operatorOptions } = step.args ?? {};
  if (typeof content !== 'string') return undefined;
  if (mode === 'link') {
    if (!RENAME_LINK.test(content.split('#')[0])) return undefined;
    return {
      options: renameLinkOptions(content),
      defaultAirport: DEFAULT_LINK_LABEL,
      defaultSeparator: ' - ',
      knownLink: true,
    };
  }
  if (mode !== 'script') return undefined;
  const airportLines = content.match(LABEL_DECLARATION) ?? [];
  if (!airportLines.length && !content.includes('${airport}${separator}')) return undefined;
  if (operatorOptions !== undefined && !isRecord(operatorOptions)) {
    throw new Error('Invalid fusion rename script arguments');
  }
  return {
    options: operatorOptions ?? {},
    defaultAirport: literalFallback(airportLines, AIRPORT_FALLBACK, 'label'),
    defaultSeparator: literalFallback(content.match(SEPARATOR_DECLARATION) ?? [], SEPARATOR_FALLBACK, 'separator'),
  };
}

function getMembershipLabel(subscription) {
  if (subscription.process !== undefined && !Array.isArray(subscription.process)) {
    throw new Error('Invalid fusion membership subscription operators');
  }
  const renames = (subscription.process ?? []).filter(isEnabledScript).map(getRename).filter(Boolean);
  if (renames.length > 1) throw new Error('Ambiguous fusion membership rename operators');
  const { options, defaultAirport, defaultSeparator, knownLink } = renames[0] ?? { options: {} };
  const hasExplicitName = Object.hasOwn(options, 'name');
  const usesGenericLabel = defaultAirport === DEFAULT_LINK_LABEL && !hasExplicitName;
  const requiresUniqueLabel = usesGenericLabel || renames.length === 0;
  const fallbackLabel = requiresUniqueLabel ? subscription.name : defaultAirport ?? subscription.name;
  const airport = hasExplicitName ? options.name : fallbackLabel;
  const separator = Object.hasOwn(options, 'separator')
    ? options.separator : defaultSeparator ?? DEFAULT_SEPARATOR;
  if (!isNonblank(airport) || typeof separator !== 'string' || !separator.length
    || /[\u0000-\u001f\u007f\u2028\u2029]/u.test(airport + separator)) {
    throw new Error('Invalid fusion membership label or separator');
  }
  const label = airport.trim();
  const prefix = label + separator;
  let rename;
  if (usesGenericLabel || knownLink) {
    const fallback = options.fallback || '🌐';
    if (!isNonblank(fallback) || /[\u0000-\u001f\u007f\u2028\u2029]/u.test(fallback)) {
      throw new Error('Invalid fusion membership rename fallback flag');
    }
    if (usesGenericLabel || !STANDARD_FLAG.test(fallback)) {
      const originalPrefix = usesGenericLabel ? DEFAULT_LINK_LABEL + separator : prefix;
      rename = { prefix, originalPrefix, fallback };
    }
  } else if (renames.length === 0) {
    rename = { prefix };
  }
  return { label, prefix, rename, requiresUniqueLabel };
}

function resolveMembership(collection, subs, minimumNodes) {
  if (!isRecord(collection) || !Array.isArray(subs)
    || !stringArray(collection.subscriptions ?? [])
    || !stringArray(collection.subscriptionTags ?? [])) {
    throw new Error('Invalid fusion collection membership data');
  }
  if (subs.some((sub) => !isRecord(sub) || !isNonblank(sub.name)
    || !stringArray(sub.tag ?? []))) {
    throw new Error('Invalid fusion membership subscription inventory');
  }

  // Follow Sub-Store's collection order: explicit subscriptions, then matching tags in inventory order.
  const members = new Set(collection.subscriptions ?? []);
  const tags = new Set(collection.subscriptionTags ?? []);
  for (const sub of subs) {
    if (sub.tag?.some((tag) => tags.has(tag))) members.add(sub.name);
  }
  const inventory = new Map();
  for (const sub of subs) {
    if (!members.has(sub.name)) continue;
    if (inventory.has(sub.name)) throw new Error('Ambiguous fusion membership subscription identity');
    inventory.set(sub.name, sub);
  }
  if (inventory.size !== members.size) throw new Error('Missing fusion membership subscription');
  const prefixesByLabel = new Map();
  const membersByPrefix = new Map();
  const uniqueLabels = new Set();
  const pendingRenames = [];
  for (const name of members) {
    const { label, prefix, rename, requiresUniqueLabel } = getMembershipLabel(inventory.get(name));
    if ((prefixesByLabel.has(label) && prefixesByLabel.get(label) !== prefix)
      || (membersByPrefix.has(prefix) && membersByPrefix.get(prefix).label !== label)) {
      throw new Error('Ambiguous fusion membership brand labels or separators');
    }
    if (uniqueLabels.has(label) || (requiresUniqueLabel && prefixesByLabel.has(label))) {
      throw new Error('Ambiguous fusion membership names for labels derived from subscription identity');
    }
    prefixesByLabel.set(label, prefix);
    if (!membersByPrefix.has(prefix)) membersByPrefix.set(prefix, { label, names: [] });
    membersByPrefix.get(prefix).names.push(name);
    if (requiresUniqueLabel) uniqueLabels.add(label);
    if (rename) pendingRenames.push([name, rename]);
  }
  const contract = { schemaVersion: 1, minimumNodes, requiredNamePrefixes: [...membersByPrefix.keys()] };
  validateFusionContract(contract);
  const mirrorMemberNames = [...membersByPrefix.values()].filter(({ names }) => names.length > 1).flatMap(({ names }) => names);
  return { contract, pendingRenames, memberNames: [...members], mirrorMemberNames };
}

export function buildFusionContract(collection, subs, minimumNodes = DEFAULT_MINIMUM_NODES) {
  return resolveMembership(collection, subs, minimumNodes).contract;
}

function updateManagedRename(steps, pendingRenames) {
  const managed = steps.filter((step) => step?.customName === MANAGED_RENAME);
  const [existing] = managed;
  if (managed.length > 1 || (existing && (existing !== steps[0] || !isEnabledScript(existing)
    || existing.args?.mode !== 'script' || existing.args.content !== MANAGED_RENAME_SOURCE))) {
    throw new Error('Unsupported or ambiguous managed fusion membership rename');
  }
  if (pendingRenames.length === 0) {
    if (existing) steps.shift();
    return;
  }
  if (existing) {
    existing.args.arguments = { prefixes: pendingRenames };
  } else {
    steps.unshift({
      type: 'Script Operator',
      customName: MANAGED_RENAME,
      args: { mode: 'script', content: MANAGED_RENAME_SOURCE, arguments: { prefixes: pendingRenames } },
    });
  }
}

function getPublicationOperator(steps, allowMissing) {
  if (!Array.isArray(steps)) throw new Error('Missing fusion publication Script Operator');
  const guards = steps.filter((step) => isEnabledScript(step)
    && typeof step.args?.content === 'string'
    && /\bvalidateFusionPublication\s*\(/.test(step.args.content));
  if (!guards.length && allowMissing) return undefined;
  if (guards.length !== 1 || guards[0] !== steps.filter((step) => !step?.disabled).at(-1)
    || guards[0].args.mode !== 'script') {
    throw new Error('Missing, ambiguous or non-final fusion publication Script Operator');
  }

  const args = guards[0].args;
  const target = args.content.match(OPERATOR_END);
  if (!target || (args.content.match(/\bconst\s+contract\s*=/g) ?? []).length !== 1) {
    throw new Error('Unsupported or ambiguous fusion publication contract declaration');
  }
  let current;
  try {
    current = JSON.parse(target[2]);
    validateFusionContract(current);
    const tokens = [...target[2].matchAll(/"(?:[^"\\]|\\.)*"\s*(:)?/gu)];
    if (tokens.filter((token) => token[1]).length !== Object.keys(current).length) throw new Error();
  } catch {
    throw new Error('Fusion publication Script Operator must contain a valid static JSON contract');
  }
  return { args, target, current };
}

function createPublicationOperator(contract) {
  // Inline scripts run in Sub-Store's own script environment, separately from the Worker module.
  const content = [
    validateFusionContract.toString(),
    validateFusionPublication.toString(),
    'function operator(proxies = []) {',
    `  const contract = ${JSON.stringify(contract)};`,
    String.raw`  validateFusionPublication({ proxies: proxies.map(({ name }) => ({ name: typeof name === 'string' ? name.replace(/^(?:\p{Regional_Indicator}{2}|🏳\uFE0F?|🌐)\s+/u, '') : name })) }, contract);`,
    '  return proxies;',
    '}',
  ].join('\n');
  return { type: 'Script Operator', customName: MANAGED_GUARD, args: { mode: 'script', content } };
}

export function planFusionMembership(collection, subs, {
  minimumNodes = DEFAULT_MINIMUM_NODES, preserveMinimum = false, allowMissingGuard = false,
} = {}) {
  const updated = structuredClone(collection);
  if (allowMissingGuard && isRecord(updated) && updated.process === undefined) updated.process = [];
  const steps = updated?.process;
  const guard = getPublicationOperator(steps, allowMissingGuard);
  const { args, target, current } = guard ?? {};
  const floor = preserveMinimum && current ? Math.max(current.minimumNodes, minimumNodes) : minimumNodes;
  const { contract, pendingRenames, memberNames, mirrorMemberNames } = resolveMembership(collection, subs, floor);
  if (!guard) steps.push(createPublicationOperator(contract));
  else if (current.minimumNodes !== contract.minimumNodes
    || JSON.stringify(current.requiredNamePrefixes) !== JSON.stringify(contract.requiredNamePrefixes)) {
    const offset = target.index + target[1].length;
    args.content = args.content.slice(0, offset) + JSON.stringify(contract)
      + args.content.slice(offset + target[2].length);
  }
  updateManagedRename(steps, pendingRenames);
  return { collection: updated, contract, memberNames, mirrorMemberNames, previousContract: current };
}

export function updateFusionOperator(collection, subs, minimumNodes = DEFAULT_MINIMUM_NODES) {
  return planFusionMembership(collection, subs, { minimumNodes }).collection;
}

export function validateCandidateNames(names, contract) {
  if (!stringArray(names)) throw new Error('Fusion publication has invalid candidate names');
  const receipt = validateFusionPublication({ proxies: names.map((name) => ({ name })) }, contract);
  const prefixes = [...contract.requiredNamePrefixes].sort((a, b) => b.length - a.length);
  const covered = new Set();
  for (const name of names) {
    const prefix = prefixes.find((candidate) => name.startsWith(candidate));
    if (prefix === undefined) throw new Error('Fusion publication contains an unconfigured name prefix');
    if (!name.slice(prefix.length).trim()) throw new Error('Fusion publication contains a name without a node label');
    covered.add(prefix);
  }
  if (covered.size !== prefixes.length) {
    throw new Error(`Fusion publication is missing required name prefixes: covered ${covered.size} of ${prefixes.length}`);
  }
  return receipt;
}
