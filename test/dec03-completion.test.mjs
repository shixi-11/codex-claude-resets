import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {classify,reclassifyEvents,validateEvent,RULES_VERSION} from '../src/evidence.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {assertTrackingSync} from '../src/tracking-audit.mjs';

const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url)));
const completion=records.find(e=>e.id==='2128395632465576043');
const notice=records.find(e=>e.id==='2127987172976529572');
test('verified Dec 3 report closes the untimed next reset without guessing time or scope',()=>{
 assert.equal(validateEvent(completion),true);
 // Reclassification advances only the rule-version marker on this historical source.
 assert.deepEqual(reclassifyEvents([completion]),[{...completion,rulesVersion:RULES_VERSION}]);
 const now=Date.parse('2026-12-03T08:00:00Z');
 const before=syncPlatformState({codex:{}},[notice],now).codex;
 assert.equal(before.reset.state,'announced');
 const history=records.filter(e=>Date.parse(e.publishedAt)<=now);
 const after=syncPlatformState({codex:{}},history,now);
 assert.equal(after.codex.reset.state,'completed');
 assert.equal(after.codex.reset.resetAt,null);
 assert.equal(after.codex.reset.sourceUrl,completion.sourceUrl);
 assert.equal(after.codex.lastReset.id,completion.id);
 assert.equal(completion.eligiblePlans,undefined);
 assert.equal(completion.resetContext,undefined);
 assert.equal(assertTrackingSync(after,history),true);
 const newer={...notice,kind:'global',state:'announced',id:'synthetic-new-cycle',publishedAt:'2026-12-03T07:55:00Z'};
 assert.equal(syncPlatformState({codex:{}},[completion,newer],now).codex.latestReset.id,newer.id);
});
test('identical wording from another post or amended source does not confirm a reset',()=>{
 for(const patch of [{id:'2128395632465576044'},{author:'OpenAIDevs'},{truncated:true},{publishedAt:'2026-12-03T07:47:18.115Z'}]){
  assert.notEqual(classify(completion.fullText,{...completion,...patch}).state,'reported');
 }
 assert.notEqual(classify(completion.fullText+'?',completion).state,'reported');
 for(const patch of [{resetAt:completion.publishedAt},{eligiblePlans:['Pro']},{provenance:'manual-primary'},{contentHash:'0'.repeat(64)}]){
  assert.throws(()=>validateEvent({...completion,...patch}));
 }
});
