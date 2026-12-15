'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const { normalizeMihomoMrsProviderEntries } = require('../../rulesets/source/routing-graph');
const { firstMatch, loadRepository } = require('../lib/ordered-rule-semantics');
const model = loadRepository();
const route = host => firstMatch(model, { host }, { mode: 'domain-projection', collectOverlaps: true });
const policy = host => {
  const result = route(host);
  return result.policy ?? result.firstDecidableMatch?.policy ?? null;
};

test('replaceDomainKeywords expands broad fintech keywords into explicit official suffixes', () => {
  assert.deepEqual(normalizeMihomoMrsProviderEntries('stripe', ['DOMAIN-KEYWORD,stripe', 'DOMAIN-SUFFIX,example.test']), [
    'DOMAIN-SUFFIX,stripe.com',
    'DOMAIN-SUFFIX,stripe.network',
    'DOMAIN-SUFFIX,stripecdn.com',
    'DOMAIN-SUFFIX,stripeassets.com',
    'DOMAIN-SUFFIX,stripe-terminal-local-reader.net',
    'DOMAIN-SUFFIX,stripe.dev',
    'DOMAIN-SUFFIX,stripe.events',
    'DOMAIN-SUFFIX,stripe.jobs',
    'DOMAIN-SUFFIX,stripe.partners',
    'DOMAIN-SUFFIX,example.test',
  ]);
  assert.deepEqual(normalizeMihomoMrsProviderEntries('acc-bank-us', ['DOMAIN-KEYWORD , zelle', 'DOMAIN-KEYWORD , zellepay']), [
    'DOMAIN-SUFFIX,zelle.com',
    'DOMAIN-SUFFIX,zellepay.com',
  ]);
  assert.deepEqual(normalizeMihomoMrsProviderEntries('acc-vf-revolut', ['DOMAIN-KEYWORD , revolut', 'DOMAIN-SUFFIX,revolut.com']), [
    'DOMAIN-SUFFIX,revolut.com',
  ]);
  assert.deepEqual(normalizeMihomoMrsProviderEntries('acc-vf-monzo', ['DOMAIN-KEYWORD , monzo', 'DOMAIN-SUFFIX,monzo.com']), [
    'DOMAIN-SUFFIX,monzo.com', 'DOMAIN-SUFFIX,monzo.me', 'DOMAIN-SUFFIX,monzo.com',
  ]);
  assert.deepEqual(normalizeMihomoMrsProviderEntries('acc-vf-wise', ['DOMAIN-KEYWORD,transferwise', 'DOMAIN-SUFFIX,wise.com']), [
    'DOMAIN-SUFFIX,transferwise.com', 'DOMAIN-SUFFIX,wise.com', 'DOMAIN-SUFFIX,wise.com',
  ]);
  assert.deepEqual(normalizeMihomoMrsProviderEntries('gemini', ['DOMAIN-KEYWORD,colab', 'DOMAIN-SUFFIX,gemini.google.com']), [
    'DOMAIN-SUFFIX,colab.google', 'DOMAIN-SUFFIX,colab.research.google.com', 'DOMAIN-SUFFIX,gemini.google.com',
  ]);
  assert.deepEqual(normalizeMihomoMrsProviderEntries('szkane-ai', ['DOMAIN-KEYWORD,grok', 'DOMAIN-KEYWORD,openai', 'DOMAIN-KEYWORD,colab', 'bing.com.', '+.bing.com.', '*.bing.com.']), []);
  assert.deepEqual(normalizeMihomoMrsProviderEntries('vpsdance-ai-coding', ['DOMAIN-KEYWORD,sift', 'DOMAIN-KEYWORD,openai', 'DOMAIN-KEYWORD,datadog', 'DOMAIN-SUFFIX,example.test']), [
    'DOMAIN-SUFFIX,example.test',
  ]);
  assert.deepEqual(normalizeMihomoMrsProviderEntries('szkane-ai', [
    'DOMAIN-KEYWORD,gmail', 'DOMAIN-KEYWORD,datadoghq', 'DOMAIN-KEYWORD,antigravity', 'DOMAIN-KEYWORD,claude',
  ]), ['DOMAIN-SUFFIX,claudeassets.com', 'DOMAIN-SUFFIX,claudecdn.com']);
  assert.deepEqual(normalizeMihomoMrsProviderEntries('cn', ['+.ms', '+.full', '+.cn']), ['+.cn']);
  assert.deepEqual(normalizeMihomoMrsProviderEntries('cn', ['DOMAIN-SUFFIX,ms.', 'DOMAIN-SUFFIX,cn.']), ['DOMAIN-SUFFIX,cn.']);
  assert.deepEqual(normalizeMihomoMrsProviderEntries('advertising', ['DOMAIN-KEYWORD,pancakeswap', 'DOMAIN-SUFFIX,example.test']), [
    'DOMAIN-SUFFIX,example.test',
  ]);
});
test('v6.0.32 TLD and keyword roots keep generic domains out of unrelated business buckets', () => {
  const expected = [
    ['datadoghq.com', '🔧 工具与服务'], ['www.datadoghq.com', '🔧 工具与服务'],
    ['browser-intake-datadoghq.com', '🤖 AI 服务'],
    ['registry.helm.sh', '🔧 工具与服务'],
    ['pancakeswap.finance', '💰 加密货币'], ['pancakeswap.com', '💰 加密货币'],
    ['claude.app', '🤖 AI 服务'], ['claude.ai', '🤖 AI 服务'], ['claude.com', '🤖 AI 服务'],
    ['claudeassets.com', '🤖 AI 服务'], ['claudecdn.com', '🤖 AI 服务'],
    ['antigravity.google', '🔍 Google 服务'],
    ['skygo.co.nz', '🇪🇺 欧洲流媒体'], ['skygo.sky.de', '🇪🇺 欧洲流媒体'],
    ['skygo.sky.it', '🇪🇺 欧洲流媒体'], ['skygo.com', '🇪🇺 欧洲流媒体'],
    ['bbc.co.uk', '🇪🇺 欧洲流媒体'],
    ['landregistry.gov.uk', '🌐 国外网站'], ['gov.uk', '🌐 国外网站'], ['ac.uk', '🌐 国外网站'],
    ['voip.ms', '🌐 国外网站'], ['whiteboard.ms', '🌐 国外网站'], ['1u.ms', '🌐 国外网站'],
    ['aka.ms', 'Ⓜ️ 微软服务'], ['google.ms', '🔍 Google 服务'],
  ];
  for (const [host, expectedPolicy] of expected) assert.equal(policy(host), expectedPolicy, host);
  for (const host of ['analyticsinsight.net', 'analyticsindiamag.com', 'analyticsvidhya.com']) {
    assert.ok(!['🛑 广告拦截', '🤖 AI 服务'].includes(policy(host)), `${host} -> ${policy(host)}`);
  }
  for (const host of ['gmail.org', 'christojeanneclaude.net', 'antigravity.tech', 'myregistry.com',
    'dupontregistry.com', 'skygolf.com', 'seatoskygondola.com']) {
    assert.ok(!['🤖 AI 服务', '🔧 工具与服务', '🇪🇺 欧洲流媒体', '🔍 Google 服务'].includes(policy(host)), `${host} -> ${policy(host)}`);
  }
  assert.equal(policy('datadog.com'), '🛑 广告拦截');
  assert.equal(policy('datadoghq.eu'), '🛑 广告拦截');
});
test('v6.0.33 AI/Apple endpoints and carrier portals keep their reviewed routes', () => {
  const expected = [
    ['geller-pa.googleapis.com', '🤖 AI 服务'], ['sub.geller-pa.googleapis.com', '🤖 AI 服务'],
    ['g.ai', '🤖 AI 服务'], ['openart.ai', '🤖 AI 服务'],
    ['groq.com', '🤖 AI 服务'], ['jasper.ai', '🤖 AI 服务'], ['livekit.cloud', '🤖 AI 服务'],
    ['apple-cloudkit.com', '🍎 苹果服务'], ['cdn.apple-cloudkit.com', '🍎 苹果服务'],
    ['apple-mapkit.com', '🍎 苹果服务'], ['push-apple.com.akadns.net', '🍎 苹果服务'],
    ['id6.me', 'DIRECT'], ['cmpassport.com', 'DIRECT'], ['www.cmpassport.com', 'DIRECT'],
    ['open.e.189.cn', 'DIRECT'], ['mdn.open.wo.cn', 'DIRECT'],
    ['opencloud.wostore.cn', 'DIRECT'], ['auth.wosms.cn', 'DIRECT'],
    ['10099.com.cn', 'DIRECT'], ['wo.com.cn', 'DIRECT'],
    ['ark.cn-beijing.volces.com', 'DIRECT'], ['prod-chat-kimi.tos-cn-beijing.volces.com', 'DIRECT'],
  ];
  for (const [host, expectedPolicy] of expected) assert.equal(policy(host), expectedPolicy, host);
});
test('v6.0.34 corpus audit keeps Wix, Qianfan, EZVIZ, HTTPDNS and Gandi on reviewed routes', () => {
  const expected = [
    ['wixsite.com', '🔧 工具与服务'], ['foo.wixsite.com', '🔧 工具与服务'],
    ['qianfan.baidubce.com', '🏠 国内网站'],
    ['ezviz7.com', '🏠 国内网站'], ['hicloudcam.com', '🏠 国内网站'], ['ezvizlife.com', '🏠 国内网站'],
    ['dnsapi12.com', 'DIRECT'], ['okx-httpdns.com', 'DIRECT'], ['market.xiaomi.com', 'DIRECT'],
    ['gandi.net', '🌐 国外网站'],
  ];
  for (const [host, expectedPolicy] of expected) assert.equal(policy(host), expectedPolicy, host);
});

test('keyword overreach fixes keep official services and guard unrelated brands', () => {
  const expected = [
    ['revolut.com', '🏦 金融支付'], ['monzo.com', '🏦 金融支付'], ['monzo.me', '🏦 金融支付'],
    ['wise.com', '🏦 金融支付'], ['transferwise.com', '🏦 金融支付'],
    ['zelle.com', '🏦 金融支付'], ['zellepay.com', '🏦 金融支付'],
    ['stripe.com', '🏦 金融支付'], ['stripe.network', '🏦 金融支付'], ['stripecdn.com', '🏦 金融支付'],
    ['stripe.dev', '🏦 金融支付'], ['stripe.events', '🏦 金融支付'],
    ['colab.research.google.com', '🔍 Google 服务'], ['colab.google', '🔍 Google 服务'],
    ['grokipedia.com', '🤖 AI 服务'],
    ['ngrok.com', '🔧 工具与服务'], ['ngrok-free.app', '🔧 工具与服务'],
    ['announcekit.app', '🔧 工具与服务'], ['announcekit.co', '🔧 工具与服务'],
    ['vkontakte.ru', '📱 社交媒体'], ['kwai.com', '📺 国内流媒体'],
    ['youtube-3rd-party.com', '📹 YouTube'],
    ['headspace.com', '🌐 国外网站'], ['koodomobile.com', '🌐 国外网站'],
    ['portalinmobiliario.com', '🌐 国外网站'], ['adverts.ie', '🌐 国外网站'],
    ['montgomeryadvertiser.com', '🌐 国外网站'], ['swindonadvertiser.co.uk', '🌐 国外网站'],
    ['theadvertiser.com', '🌐 国外网站'], ['honoluluadvertiser.com', '🌐 国外网站'],
    ['letelegramme.fr', '🌐 国外网站'], ['telegram.hr', '🌐 国外网站'], ['presstelegram.com', '🌐 国外网站'],
    ['stripes.com', '🌐 国外网站'], ['stripe-club.com', '🌐 国外网站'], ['3stripes.net', '🌐 国外网站'],
    ['groklaw.net', '🌐 国外网站'],
  ];
  for (const [host, expectedPolicy] of expected) assert.equal(policy(host), expectedPolicy, host);
  for (const host of ['ecolab.com', 'ciscolabs.com', 'colaboraread.com.br', 'twistedsifter.com', 'sifted.eu',
    'openaire.eu', 'openairinfo.com', 'groklaw.net', 'zao-agrokomplex.ru',
    'revolutionparts.io', 'marginalrevolution.com', 'revolutionehr.com', 'monzoo.net',
    'kotte-zeller.de', 'madmoizelle.com', '3stripes.net', 'stripes.com', 'stripe-club.com']) {
    const result = policy(host);
    assert.ok(!['🤖 AI 服务', '🔍 Google 服务', '🏦 金融支付'].includes(result), `${host} -> ${result}`);
  }
});
