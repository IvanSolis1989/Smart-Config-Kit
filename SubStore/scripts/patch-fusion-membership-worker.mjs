// Fusion Worker membership patcher v1.0.1 — Build 2026-12-27.
// Change history: SubStore/CHANGELOG.md.
export const VERSION = '1.0.1';

const coverageBaseline = String.raw`    validateFusionPublication({
      proxies: parsed.proxies.map((proxy) => ({
        name: proxy.name.replace(/^(?:\p{Regional_Indicator}{2}|🏳\uFE0F?|🌐)\s+/u, "")
      }))
    }, contract);
    return true;`;

const validatorBaseline = String.raw`function sckiValidFusion(content, contract) {
  if (typeof content !== "string" || content.length < 256 || content.length > 5 * 1024 * 1024 || !/^\uFEFF?proxies:\s*\n/.test(content) || /<!doctype|<html/i.test(content)) return false;
  try {
    const parsed = sckiYaml.parse(content, { schema: "core", uniqueKeys: true, maxAliasCount: 20 });
    if (!Array.isArray(parsed?.proxies) || !parsed.proxies.length || parsed.proxies.length > 5000) return false;
    const names = new Set();
    for (const proxy of parsed.proxies) {
      if (!proxy || typeof proxy.name !== "string" || !proxy.name.trim() || names.has(proxy.name) || typeof proxy.type !== "string" || !proxy.type || typeof proxy.server !== "string" || !proxy.server.trim() || !Number.isInteger(proxy.port) || proxy.port < 1 || proxy.port > 65535) return false;
      names.add(proxy.name);
    }
${coverageBaseline}
  } catch { return false; }
}`;

const splitContract = `function sckiSplitFusionContract(contract) {
  const { retiredNamePrefixes, ...publicationContract } = contract;
  validateFusionContract(publicationContract);
  const active = publicationContract.requiredNamePrefixes;
  if (retiredNamePrefixes !== undefined && (!Array.isArray(retiredNamePrefixes) || !retiredNamePrefixes.length
    || new Set(retiredNamePrefixes).size !== retiredNamePrefixes.length
    || retiredNamePrefixes.some((retired) => typeof retired !== "string" || !retired.trim()
      || active.includes(retired) || !active.some((prefix) => retired.startsWith(prefix))))) {
    throw new Error("Invalid fusion publication retired name prefixes");
  }
  return { publicationContract, retired: new Set(retiredNamePrefixes) };
}`;

const membershipCheck = String.raw`    const normalizedProxies = parsed.proxies.map((proxy) => ({
      name: proxy.name.replace(/^(?:\p{Regional_Indicator}{2}|🏳\uFE0F?|🌐)\s+/u, "")
    }));
    const { publicationContract, retired } = sckiSplitFusionContract(contract);
    validateFusionPublication({ proxies: normalizedProxies }, publicationContract);
    const active = publicationContract.requiredNamePrefixes;
    const prefixes = [...active, ...retired].sort((a, b) => b.length - a.length);
    const covered = new Set();
    for (const { name } of normalizedProxies) {
      const prefix = prefixes.find((candidate) => name.startsWith(candidate));
      if (prefix === undefined || retired.has(prefix) || name.length === prefix.length) return false;
      covered.add(prefix);
    }
    return covered.size === active.length;`;

const publisher = `async function sckiPublishedFusion(request, env2, receipt) {
  let contract;
  try {
    contract = await env2.SUB_STORE_DATA.get("static:fusion:contract:v1", "json");
    validateFusionContract(contract);
  } catch {`;

const unavailable = 'return json({ status: "failed", message: "Fusion publication and saved replica unavailable" }, 503);';
const fallbackStart = String.raw`    if (!sckiValidFusion(content, contract)) throw new Error("Fusion publication invalid");
  } catch {
    let recoveryContract;
    try { recoveryContract = await env2.SUB_STORE_DATA.get("static:fusion:recovery-contract:v1", "json"); } catch { recoveryContract = null; }
    recoveryContract ??= contract;
    try { content = await env2.SUB_STORE_DATA.get(SCKI_FUSION_CACHE_KEY); } catch { content = null; }`;
const fallbackBaseline = `${fallbackStart}
    if (!sckiValidFusion(content, recoveryContract)) ${unavailable}
    source = "saved-replica";
  }
  if (source === "gist") {`;

const pairKey = 'static:fusion:verified-pair:v1';
const fallbackWithPair = `${fallbackStart}
    if (sckiValidFusion(content, recoveryContract)) {
      source = "saved-replica";
    } else {
      // Read the contract and YAML together because separate KV keys may show different revisions.
      let pair;
      try { pair = await env2.SUB_STORE_DATA.get("${pairKey}", "json"); } catch { pair = null; }
      if (!sckiValidFusion(pair?.content, pair?.contract)) ${unavailable}
      content = pair.content;
      source = "verified-pair";
    }
  }
  if (source === "gist") {`;

/** Patch the supported deployed Worker source in place in memory, preserving unrelated bytes. */
export function patchFusionMembershipWorker(source) {
  if (typeof source !== 'string' || !source.length) {
    throw new TypeError('Worker source must be a nonempty string');
  }
  if (source.includes(pairKey) || source.includes('sckiSplitFusionContract')) {
    throw new Error('Worker source is already patched or contains a conflicting membership guard');
  }

  const newline = source.includes('\r\n') ? '\r\n' : '\n';
  const localize = (block) => block.replace(/\n/g, newline);
  const validator = localize(validatorBaseline);
  const fallback = localize(fallbackBaseline);
  const primary = localize(publisher);
  if (source.split(validator + newline + newline + primary).length !== 2
    || source.split(fallback).length !== 2
    || (source.match(/\bfunction\s+sckiPublishedFusion\s*\(/g) ?? []).length !== 1
    || (source.match(/\bsckiValidFusion\s*\(/g) ?? []).length !== 3
    || source.indexOf(fallback) < source.indexOf(primary)) {
    throw new Error('Unsupported or ambiguous Worker baseline for membership patch');
  }

  const exactValidator = validator.replace(localize(coverageBaseline), () => localize(membershipCheck));
  return source.replace(validator, () => exactValidator + newline + newline + localize(splitContract))
    .replace(primary, () => primary.replace('validateFusionContract(contract);', 'sckiSplitFusionContract(contract);'))
    .replace(fallback, () => localize(fallbackWithPair));
}
