import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {buildEntries} from './build.mjs';
const root=new URL('.',import.meta.url);
const manifest=JSON.parse(fs.readFileSync(new URL('./manifest.json',import.meta.url),'utf8'));

test('Cloudflare-first release keeps external host access optional',()=>{
 assert.equal(manifest.version,'1.9.0');
 assert.equal(manifest.minimum_chrome_version,'111');
 assert.match(manifest.description,/本机/);
 assert.match(manifest.description,/Cloudflare/);
 assert.deepEqual(manifest.host_permissions,['http://127.0.0.1/*']);
 assert.equal(manifest.key,undefined);
 assert.equal(manifest.update_url,undefined);
 const background=fs.readFileSync(new URL('./background.js',root),'utf8');
 assert.match(background,/from ['"]\.\/durable-snapshot\.mjs['"]/);
 assert.ok(fs.existsSync(new URL('./durable-snapshot.mjs',root)));
});

test('fresh installation cannot inject or obtain external site access without an optional grant',()=>{
 assert.deepEqual(manifest.content_scripts,[{
   matches:['http://127.0.0.1/*'],js:['local-transport.js'],run_at:'document_start',all_frames:true,world:'ISOLATED',
 }]);
 buildEntries(undefined,{check:true});
 for(const file of [manifest.background.service_worker,manifest.action.default_popup,'site-access.mjs','page-main.bundle.js','page-bridge.bundle.js','offscreen.html','offscreen.js',...manifest.content_scripts.flatMap(s=>s.js)])assert.ok(fs.existsSync(new URL(file,root)),file);
 assert.deepEqual(manifest.permissions,['storage','activeTab','scripting','offscreen','declarativeNetRequestWithHostAccess']);assert.deepEqual(manifest.host_permissions,['http://127.0.0.1/*']);
 assert.equal(manifest.content_security_policy.extension_pages,"script-src 'self'; object-src 'self'; frame-src http://127.0.0.1:*");
 assert.deepEqual(manifest.optional_host_permissions,['http://*/*','https://*/*']);
 assert.equal(manifest.externally_connectable,undefined);assert.equal(manifest.web_accessible_resources,undefined);
});
test('a single helper source feeds both entries and stale generated artifacts fail the build check',()=>{
 const temporary=fs.mkdtempSync(path.join(os.tmpdir(),'scki-entry-test-'));
 try{
  for(const name of ['extractors.js','bridge.js','page-hook.js'])fs.copyFileSync(new URL(name,root),path.join(temporary,name));
  buildEntries(temporary);buildEntries(temporary,{check:true});
  fs.appendFileSync(path.join(temporary,'extractors.js'),'\n// fixture source change\n');
  assert.throws(()=>buildEntries(temporary,{check:true}),/Stale browser entry/);
  buildEntries(temporary);buildEntries(temporary,{check:true});
  for(const file of ['page-main.bundle.js','page-bridge.bundle.js'])assert.ok(fs.readFileSync(path.join(temporary,file),'utf8').includes('fixture source change'));
 }finally{fs.rmSync(temporary,{recursive:true,force:true});}
});
