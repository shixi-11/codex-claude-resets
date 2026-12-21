import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {offers} from '../src/offers.mjs';
import {publicPlatforms} from '../src/platform-public.mjs';
import {locales} from '../src/locales.mjs';

const raw=JSON.parse(await readFile(new URL('../data/platforms.json',import.meta.url),'utf8'));
const {claude}=publicPlatforms(raw);
const [boost,manual]=claude.gifts.filter(g=>g.offerId);
const start=Date.parse('2026-12-21T19:00:00Z');
const resetEnd=Date.parse('2026-12-25T07:59:00Z');
const boostEnd=Date.parse('2027-01-04T00:00:00Z');
const render=(at,lang='en')=>offers({claude},lang,at);
test('Claude holiday offer records do not touch the global countdown',()=>{
 assert.equal(claude.reset.state,'unknown');
 assert.equal(claude.reset.resetAt,null);
 assert.equal(new Set([boost.offerId,manual.offerId]).size,2);
 assert.equal(boost.isResetCard,false);
 assert.equal(manual.isResetCard,true);
 for(const offer of [boost,manual]){
  assert.equal(offer.eligibilityCutoff,'2026-12-21T18:00:00.000Z');
  assert.match(offer.sourceUrl,/^https:\/\/support\.claude\.com\/en\/articles\/19096155-/);
 }
});
test('manual reset and usage offer expire at separate exact boundaries across all locales',()=>{
 for(const lang of Object.keys(locales)){
  const n=at=>(render(at,lang).match(/data-holiday-ends/g)||[]).length;
  assert.equal(n(start-1),0,lang);
  assert.equal(n(start),2,lang);
  assert.equal(n(resetEnd-1),2,lang);
  assert.equal(n(resetEnd),1,lang);
  assert.equal(n(boostEnd-1),1,lang);
  assert.equal(n(boostEnd),0,lang);
 }
 assert.match(render(start),/No automatic reset/);
 assert.match(render(start),/One free manual reset/);
 assert.match(render(start),/not API or usage credits/);
 assert.match(render(start),/2026-12-25T07:59:00.000Z/);
 assert.match(render(start),/2027-01-04T00:00:00.000Z/);
 assert.match(render(start),/25%/);
});
