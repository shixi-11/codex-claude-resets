import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {jan1FullReset as source,classify,validateEvent,reclassifyEvents,evidenceExcerpt} from '../src/evidence.mjs';
import {syncPlatformState,latestResetRecord} from '../src/platform-state.mjs';
import {reviewedTranslation,translationLanguages,indexableEventLanguage} from '../src/post-text.mjs';
import {assertTrackingSync} from '../src/tracking-audit.mjs';
const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
const e=records.find(x=>x.id===source.id);
const clock=records.find(x=>x.id==='2138759663550452084');
test('New Year original closes the prior countdown without inventing time, scope or banked grant',()=>{
 assert.equal(validateEvent(e),true);assert.equal(e.state,'reported');assert.equal(e.kind,'global');assert.equal(e.excerpt,evidenceExcerpt(source.body,source));assert.equal(e.resetAt,undefined);assert.equal(e.eligiblePlans,undefined);assert.equal(reclassifyEvents([e])[0].state,'reported');
 assert.equal(latestResetRecord([e,clock]),e);const p=syncPlatformState({codex:{}},[e,clock],Date.parse(e.publishedAt)+1000);assert.equal(p.codex.reset.state,'completed');assert.equal(p.codex.reset.resetAt,null);assert.equal(p.codex.lastReset.id,e.id);assert.equal(p.codex.latestGift,null);assert.equal(assertTrackingSync(p,[e,clock]),true);
 for(const patch of [{author:'OpenAI'},{publishedAt:'2027-01-01T01:10:44Z'},{truncated:true}])assert.notEqual(classify(e.fullText,{...e,...patch}).state,'reported');assert.notEqual(classify(e.fullText+' maybe.',e).state,'reported');
 for(const patch of [{resetAt:e.publishedAt},{eligiblePlans:['Pro']},{startedAt:e.publishedAt},{state:'started'},{contentHash:'0'.repeat(64)}])assert.throws(()=>validateEvent({...e,...patch}));
 const translated={...e,localized:reviewedTranslation(e,null)};for(const lang of ['en',...translationLanguages])assert.ok(indexableEventLanguage(translated,lang),lang);
});
