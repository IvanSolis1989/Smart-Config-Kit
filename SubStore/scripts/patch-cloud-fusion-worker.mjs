// Cloud Fusion Worker patch v1.0.0.
// Applies to the reviewed legacy owner Worker. Change history: SubStore/CHANGELOG.md.
import { createHash } from 'node:crypto';

export const VERSION = '1.0.0';
export const BASELINE_SHA256 = '731f1fe01a348a0f0a1ec26c9ad07b93a126d8bf790014246aac88a76dfd8107';

const imports = 'import { cloudFusionEnabled, cloudFusionInput, cloudFusionNativeError, disableLegacyFusionSync, readCloudFusionDownload, receiptSummary, routeCloudFusionRequest, runCloudFusionPublication } from "./SubStore/scripts/cloud-fusion-publisher.mjs";';

const ownerMethods = `  queueCloudFusion(mode) {
    if (!cloudFusionEnabled(this.env)) return;
    this.ctx.waitUntil(this.runCloudFusion(mode).then(result => {
      if (result.status === "retained") console.warn("Cloud Fusion publication retained:", result.code);
    }).catch(() => console.warn("Cloud Fusion publication unconfirmed")));
  }
  async runCloudFusion(mode) {
    const receiptKey = "scki:cloud-fusion:receipt:v1";
    const attemptKey = "scki:cloud-fusion:attempt:v1";
    if (mode === "status") {
      const [receipt, attempt] = await Promise.all([this.ctx.storage.get(receiptKey), this.ctx.storage.get(attemptKey)]);
      return { status: "ok", enabled: cloudFusionEnabled(this.env), publication: receiptSummary(receipt), attempt };
    }
    if (mode !== "preview" && !cloudFusionEnabled(this.env)) return { status: "disabled" };
    return await this.enqueue(async () => {
      const [receipt, prior] = await Promise.all([this.ctx.storage.get(receiptKey), this.ctx.storage.get(attemptKey)]);
      const failures = prior?.consecutiveFailures ?? 0;
      let needsReconcile = prior?.needsReconcile === true;
      const result = await runCloudFusionPublication({
        env: this.env, mode, wrapped: await this.loadUserData(), receipt, needsReconcile,
        parseYaml: sckiYaml.parse, gistRawUrl: SCKI_FUSION_GIST,
        generate: async (wrapped, path) => {
          let phase = "native_owner_run";
          try {
            const run = this.createRun(wrapped);
            phase = "native_request";
            const request = new Request("https://fusion-publisher.invalid" + path, { redirect: "manual" });
            phase = "native_runtime";
            return await runSubStoreHttpForUser({ user: run.user, env: run.env, request, subStorePath: new URL(request.url).pathname });
          } catch (error) {
            throw cloudFusionNativeError(error, phase);
          }
        },
        begin: async () => {
          // Retain the retry intent through a reset or an unconfirmed final status write.
          await this.ctx.storage.put(attemptKey, {
            mode, status: "publishing", at: Date.now(), consecutiveFailures: failures, needsReconcile: true
          });
          needsReconcile = true;
        },
        save: async (wrapped, publication) => {
          await this.ctx.storage.transaction(async transaction => {
            await transaction.put(STATE_KEY, wrapped);
            await transaction.put(receiptKey, publication);
          });
        }
      });
      if (mode !== "preview") {
        try {
          await this.ctx.storage.put(attemptKey, {
            mode, status: result.status, at: Date.now(), code: result.code, detail: result.detail,
            consecutiveFailures: result.status === "retained" ? failures + 1 : 0,
            needsReconcile: needsReconcile && result.status !== "published"
          });
        } catch {
          return { ...result, warning: "attempt_write_unconfirmed" };
        }
      }
      return result;
    });
  }
`;

const scheduled = `  async scheduled(_event, env2, ctx) {
    initLogger(env2);
    if (!cloudFusionEnabled(env2)) return;
    ctx.waitUntil((async () => {
      const result = await owner(env2).runCloudFusion("scheduled");
      if (result.status === "retained") throw new Error("Cloud Fusion publication retained: " + result.code);
    })());
  }
`;

function replaceOnce(source, anchor, replacement) {
  if (source.split(anchor).length !== 2) throw new Error('Cloud Fusion Worker anchor missing or duplicated');
  return source.replace(anchor, () => replacement);
}

function replaceBlock(source, begin, end, replacement) {
  const from = source.indexOf(begin);
  const to = source.indexOf(end, from);
  if (from < 0 || to < from || source.indexOf(begin, from + 1) >= 0) {
    throw new Error('Cloud Fusion Worker block missing or duplicated');
  }
  return source.slice(0, from) + replacement + source.slice(to);
}

/** Patch the deployment index.js part. The full baseline hash pins unrelated behavior. */
export function patchCloudFusionWorker(source) {
  if (typeof source !== 'string' || createHash('sha256').update(source).digest('hex') !== BASELINE_SHA256) {
    throw new Error('Unsupported Cloud Fusion Worker baseline');
  }
  let patched = replaceOnce(source,
    'import { validateFusionPublication, validateFusionContract } from "./scki-fusion-publication-guard.mjs";', imports);
  patched = replaceOnce(patched, '    const pathname = new URL(request.url).pathname;\n    if (!pathname.startsWith("/api/")',
    `    const pathname = new URL(request.url).pathname;
    let decodedPath;
    try { decodedPath = decodeURIComponent(pathname); } catch { return new Response("Invalid path", { status: 400 }); }
    if (/^\\/api\\/sync\\/artifact\\/Fusion\\/?$/i.test(decodedPath)) {
      return json({ status: "failed", message: "Fusion is managed by its Cloudflare publisher" }, 409);
    }
    if (!pathname.startsWith("/api/")`);
  patched = replaceOnce(patched, '      ...this.env,\n      __saveUserData:', `      ...this.env,
      SUB_STORE_FUSION_GIST_TOKEN: undefined,
      SUB_STORE_FUSION_CONTROL_TOKEN: undefined,
      __saveUserData:`);
  patched = replaceOnce(patched, '        if (stagedSave !== void 0) await this.ctx.storage.put(STATE_KEY, stagedSave);',
    `        if (stagedSave === void 0) return;
        stagedSave = disableLegacyFusionSync(stagedSave);
        await this.ctx.storage.put(STATE_KEY, stagedSave);
        return stagedSave;`);
  patched = replaceOnce(patched, '      const run = this.createRun(wrapped);\n      const response2 =',
    '      const run = this.createRun(disableLegacyFusionSync(wrapped));\n      const response2 =');
  patched = replaceOnce(patched, '      await run.commit();\n      return response2;',
    `      const saved = await run.commit();
      if (saved && !["GET", "HEAD"].includes(request.method)
        && cloudFusionInput(saved).basis !== cloudFusionInput(wrapped).basis) this.queueCloudFusion("change");
      return response2;`);
  patched = replaceOnce(patched, '          await result.run.commit();', '          await result.run.commit();\n          this.queueCloudFusion("capture");');
  patched = replaceBlock(patched, '  // RPC only: payload comes from the owner\'s authenticated KV write, never HTTP input.\n',
    '\n}\nconst cors = {', ownerMethods.trimEnd());
  patched = replaceBlock(patched, '// Personal SubStore recovery, 2026-10-11.',
    'const SCKI_FUSION_GIST =', '// Original Gist address remains the fixed Cloud Fusion publication target.\n');
  patched = replaceBlock(patched, 'function sckiValidFusion(content, contract) {',
    'const legacyWorkers = {', '');
  patched = replaceOnce(patched, '      const sckiReadSourceSubscription = async (name) => {',
    `      const fusionControl = await routeCloudFusionRequest(request, env2, mode => owner(env2).runCloudFusion(mode));
      if (fusionControl) return fusionControl;
      const sckiReadSourceSubscription = async (name) => {`);
  const localSync = '        await owner(env2).syncLocalReplica();\n';
  if (patched.split(localSync).length !== 3) throw new Error('Unexpected local replica callbacks');
  patched = patched.replaceAll(localSync, '');
  patched = replaceOnce(patched, [
    '      let receipt;',
    '      try { receipt = await owner(env2).syncLocalReplica(); } catch { console.warn("Local SubStore replica sync unavailable"); }',
    '      if (sckiFusionRequest(route.request)) return await sckiPublishedFusion(route.request, env2, receipt);',
  ].join('\n'), '      if (sckiFusionRequest(route.request)) return await readCloudFusionDownload(route.request, env2, sckiYaml.parse, cors);');
  patched = replaceBlock(patched, '  async scheduled(_event, env2, ctx) {', '};\nconst workerEntry', scheduled);
  return patched;
}
