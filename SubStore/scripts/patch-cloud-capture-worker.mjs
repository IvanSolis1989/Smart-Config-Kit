// Cloud browser capture Worker patcher v1.0.0 — Build 2027-01-02.
// Change history: SubStore/CHANGELOG.md.
export const VERSION = '1.0.0';

const method = `  async cloudSourceSnapshotOperation(name, payload) {
    return this.enqueue(async () => {
      try {
        const wrapped = await this.loadUserData();
        const readSubscription = async () => JSON.parse(JSON.parse(await this.loadUserData())["sub-store"]).subs?.find(sub => sub.name === name);
        const storageKey = cloudSourceStorageKey(name);
        const readRecords = () => this.ctx.storage.get(storageKey);
        const native = async (httpMethod, path, body) => {
          const run = this.createRun(wrapped);
          const request = new Request("https://cloud-capture.invalid" + path, {
            method: httpMethod, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), redirect: "manual"
          });
          const response = await runSubStoreHttpForUser({ user: run.user, env: run.env, request, subStorePath: new URL(request.url).pathname });
          if (!response.ok) throw new Error("Cloud capture native request failed");
          const decoded = await response.json();
          if (decoded?.status !== "success" || !decoded.data) throw new Error("Cloud capture native request failed");
          return { data: decoded.data, run };
        };
        const previewSubscription = async (candidate) => (await native("POST", "/api/preview/sub?target=JSON&share=true", candidate)).data;
        const commit = async (updated, records) => {
          const current = await readSubscription();
          let patch;
          if (updated.url !== current.url) {
            patch = await native("PATCH", "/api/sub/" + encodeURIComponent(name) + "?share=true", { url: updated.url });
            if (await localSnapshotRevision(patch.data) !== await localSnapshotRevision(updated)) throw new Error("Cloud capture URL mismatch");
          }
          return this.ctx.storage.transaction(async txn => {
            if (await txn.get(STATE_KEY) !== wrapped) return false;
            await txn.put(storageKey, records);
            if (patch && !await patch.run.commit(txn)) throw new Error("Cloud capture URL was not staged");
            return true;
          });
        };
        const result = await executeCloudSourceOperation(this.env, name, payload, { readSubscription, readRecords, previewSubscription, commit });
        if (result.data?.status === "updated") this.queueCloudFusion("capture");
        return result;
      } catch {
        return { status: 503 };
      }
    });
  }
`;

/** Add a raw-capture RPC to the same owner queue used by normal HTTP and publication. */
export function patchCloudCaptureWorker(source) {
  if (typeof source !== 'string' || !source || /cloudSourceSnapshotOperation|executeCloudSourceOperation|__readCloudSourceSnapshot/.test(source)) {
    throw new Error('Unsupported or already patched cloud capture Worker');
  }
  const newline = source.includes('\r\n') ? '\r\n' : '\n';
  const block = text => text.replace(/\n/g, newline);
  const local = '  async localSnapshotOperation(name, payload) {';
  const route = '      const snapshotRoute = localSnapshotRoute || await routeSourceSnapshotRequest(request, env2, sckiReadSourceSubscription);';
  const environment = block('      ...this.env,\n      SUB_STORE_FUSION_GIST_TOKEN: undefined,');
  const stage = block('      commit: async () => {\n        if (stagedSave === void 0) return;\n        stagedSave = disableLegacyFusionSync(stagedSave);\n        await this.ctx.storage.put(STATE_KEY, stagedSave);');
  const sourceImport = /import \{ routeSourceSnapshotRequest, fetchWithSourceSnapshot \} from "(?:\.\/)?SubStore\/scripts\/source-snapshot\.mjs";/g;
  if (![local, route, environment, stage].every(anchor => source.split(anchor).length === 2)
    || (source.match(sourceImport) || []).length !== 1 || !source.includes('queueCloudFusion(')) {
    throw new Error('Unsupported or ambiguous cloud capture Worker baseline');
  }
  return source.replace(sourceImport, line => line.replace('fetchWithSourceSnapshot }', 'fetchWithSourceSnapshot, executeCloudSourceOperation, cloudSourceStorageKey }'))
    .replace(environment, block('      ...this.env,\n      __readCloudSourceSnapshot: (name) => this.ctx.storage.get(cloudSourceStorageKey(name)),\n      SUB_STORE_FUSION_GIST_TOKEN: undefined,'))
    .replace(stage, stage.replace('commit: async ()', 'commit: async (storage = this.ctx.storage)').replace('await this.ctx.storage.put', 'await storage.put'))
    .replace(local, block(method) + local)
    .replace(route, block(`      const snapshotRoute = localSnapshotRoute || await routeSourceSnapshotRequest(request, env2, sckiReadSourceSubscription, async (name, payload, signal) => {
        if (signal?.aborted) return { status: 408 };
        return owner(env2).cloudSourceSnapshotOperation(name, payload);
      });`));
}
