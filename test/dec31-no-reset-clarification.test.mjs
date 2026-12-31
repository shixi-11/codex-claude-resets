import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {classify,validateEvent,reclassifyEvents,dec31NoResetReply} from '../src/evidence.mjs';
import {shouldCheckCandidate} from '../src/x-relay.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {assertTrackingSync} from '../src/tracking-audit.mjs';
import {reviewedTranslation,translationLanguages,indexableEventLanguage} from '../src/post-text.mjs';
const events=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
const event=events.find(e=>e.id===dec31NoResetReply.id);
test('exact official short response is collected as information, not a newly scheduled reset',()=>{
 assert.ok(event);assert.equal(event.fullText,'Not today, not today');
 assert.equal(shouldCheckCandidate({url:event.sourceUrl,relay:{text:event.fullText}}),true);
 assert.deepEqual(classify(event.fullText,event),{kind:'commentary',state:'information',reason:'reviewed-no-reset-clarification'});
 assert.equal(validateEvent(event),true);
 assert.equal(reclassifyEvents([event])[0].reason,event.reason);
 assert.equal(reclassifyEvents([event])[0].resetAt,undefined);
 const localized={...event,localized:reviewedTranslation(event,null)};
 for(const lang of ['en',...translationLanguages])assert.ok(indexableEventLanguage(localized,lang),lang);
 for(const change of [{id:'999999'},{author:'OpenAI'},{publishedAt:'2026-12-31T00:11:00Z'},{truncated:true},{fullText:'Not today, maybe tomorrow'}]){
  const altered={...event,...change};assert.notEqual(classify(altered.fullText,altered).reason,event.reason);
 }
 for(const change of [{kind:'global',state:'announced'},{kind:'global',state:'reported'},{resetAt:event.publishedAt},{eligiblePlans:['Pro']},{sourceTimezone:'PST'},{contentHash:'0'.repeat(64)}]){
  assert.throws(()=>validateEvent({...event,...change}));
 }
});
test('latest information retains the prior rollout, does not invent expiry, countdown or account receipt',()=>{
 for(const time of ['2026-12-31T00:11:00Z','2026-12-31T03:05:00Z']){
  const all=events.filter(e=>e.platform==='codex'&&Date.parse(e.publishedAt)<=Date.parse(time));
  const p=syncPlatformState({codex:{}},all,Date.parse(time)).codex;
  assert.equal(p.latest.id,event.id);
  assert.equal(p.latestReset.id,'2138086935554113935');
  assert.notEqual(p.lastReset.id,event.id);
  assert.equal(p.reset.state,time.endsWith('00:11:00Z')?'started':'unknown');
  assertTrackingSync({codex:p},all);
 }
});
