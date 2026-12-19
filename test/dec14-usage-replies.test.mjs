import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {classify,reclassifyEvents,validateEvent} from '../src/evidence.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';

const events=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
const expected=new Map([
 ['2132177882277662828',{kind:'usage',state:'information',reason:'reviewed-plan-usage'}],
 ['2131850404975788448',{kind:'commentary',state:'information',reason:'reviewed-product-commentary'}],
]);

test('only the two exact official replies are reclassified as non-reset information',()=>{
 for(const [id,status] of expected){
  const event=events.find(e=>e.id===id);
  assert.deepEqual(classify(event.fullText,event),status);
  for(const change of [{id:'123'},{author:'OpenAI'},{truncated:true}])
   assert.notEqual(classify(event.fullText,{...event,...change}).reason,status.reason);
  for(const text of [event.fullText+' ',event.fullText+' A reset might be coming.'])
   assert.notEqual(classify(text,event).reason,status.reason);
  const [corrected]=reclassifyEvents([event]);
  validateEvent(corrected);
  assert.equal(corrected.fullText,event.fullText);
  assert.equal(corrected.contentHash,event.contentHash);
  assert.equal(corrected.sourceUrl,event.sourceUrl);
  assert.deepEqual(reclassifyEvents([corrected]),[corrected]);
  assert.throws(()=>validateEvent({...corrected,state:'reported'}));
 }
});

test('usage replies cannot replace the December 12 completion, set a countdown, or grant a credit',()=>{
 const asOf=Date.parse('2026-12-14T02:00:00Z');
 const snapshot=events.filter(e=>Date.parse(e.publishedAt)<=asOf);
 const state=items=>syncPlatformState({codex:{},claude:{}},items,asOf);
 const baseline=state(reclassifyEvents(snapshot.filter(e=>!expected.has(e.id)))),fixed=state(reclassifyEvents(snapshot));
 assert.equal(fixed.codex.latestReset.id,'2131602423676641488');
 for(const platform of ['codex','claude'])
  for(const key of ['latestReset','lastReset','reset','latestGift'])
   assert.deepEqual(fixed[platform][key],baseline[platform][key],platform+'.'+key);
});
