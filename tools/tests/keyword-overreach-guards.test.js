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
  assert.deepEqual(normalizeMihomoMrsProviderEntries('vpsdance-ai-coding', ['DOMAIN-KEYWORD,sift', 'DOMAIN-KEYWORD,openai', 'DOMAIN-SUFFIX,example.test']), [
    'DOMAIN-SUFFIX,example.test',
  ]);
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
