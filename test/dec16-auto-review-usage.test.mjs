import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {classify,reclassifyEvents,validateEvent,RULES_VERSION} from '../src/evidence.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';

const events=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
const id='2133268232807358505';
const event=events.find(e=>e.id===id);
const expected={kind:'usage',state:'information',reason:'reviewed-auto-review-usage'};

test('the exact OpenAI Developers notice describes usage accounting, not a reset',()=>{
 assert.deepEqual(classify(event.fullText,event),expected);
 for(const field of [{id:'123'},{author:'OpenAI'},{truncated:true},{publishedAt:'2026-12-17T00:00:00Z'}])
  assert.notEqual(classify(event.fullText,{...event,...field}).reason,expected.reason);
 assert.notEqual(classify(event.fullText+' A reset landed.',event).reason,expected.reason);
 const [corrected]=reclassifyEvents([event]);
 // Reclassification advances only the rule-version marker on this historical source.
 assert.deepEqual(corrected,{...event,rulesVersion:RULES_VERSION});
 assert.equal(event.contentHash,createHash('sha256').update(event.fullText).digest('hex'));
 assert.equal(validateEvent(event),true);
 assert.throws(()=>validateEvent({...event,state:'unconfirmed'}));
 assert.throws(()=>validateEvent({...event,resetAt:event.publishedAt}));
});

test('this usage item does not affect the current reset, countdown, or grant',()=>{
 const asOf=Date.parse('2026-12-17T16:00:00Z');
 const snapshot=events.filter(e=>Date.parse(e.publishedAt)<=asOf);
 const state=items=>syncPlatformState({codex:{},claude:{}},reclassifyEvents(items),asOf);
 const before=state(snapshot.filter(e=>e.id!==id)),after=state(snapshot);
 assert.equal(after.codex.latestReset.id,'2131602423676641488');
 for(const platform of ['codex','claude'])
  for(const key of ['latestReset','lastReset','reset','latestGift'])
   assert.deepEqual(after[platform][key],before[platform][key],`${platform}.${key}`);
});
