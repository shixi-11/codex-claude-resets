import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {classify,reclassifyEvents,validateEvent,evidenceExcerpt} from '../src/evidence.mjs';
import {shouldCheckCandidate} from '../src/x-relay.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {reviewedTranslation,translationLanguages,indexableEventLanguage} from '../src/post-text.mjs';
import {assertTrackingSync,trackingAudit} from '../src/tracking-audit.mjs';
const sources=[
 ['2136713824992731588','2026-12-26T06:40:48.758Z','How about I reset every single day for a few days. Also, merry Christmas Chubby.'],
 ['2136714611739308541','2026-12-26T06:43:56.333Z','Watch me'],
];
const raw=sources.map(([id,publishedAt,fullText])=>({id,author:'thsottiaux',platform:'codex',sourceUrl:'https://x.com/thsottiaux/status/'+id,publishedAt,verifiedAt:'2026-12-26T09:16:00Z',fullText,excerpt:evidenceExcerpt(fullText,{id,author:'thsottiaux'}),truncated:false,provenance:'x-oembed',contentHash:createHash('sha256').update(fullText).digest('hex'),kind:'signal',state:'unconfirmed',rulesVersion:'1.4.39',reason:'ambiguous'}));
const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
const second=records.find(e=>e.id==='2136595292728484104');
const previous=records.find(e=>e.id==='2134413765903069224');
test('reviewed daily-reset discussion is discoverable, informational only and preserves the second deadline',()=>{
 const events=reclassifyEvents(raw);assert.equal(events.length,2);
 for(const event of events){
  assert.equal(shouldCheckCandidate({url:event.sourceUrl,relay:{text:event.fullText}}),true);
  assert.deepEqual(classify(event.fullText,event),{kind:'commentary',state:'information',reason:'reviewed-daily-reset-commentary'});
  assert.equal(validateEvent(event),true);
  assert.equal(event.resetAt,undefined); assert.equal(event.eligiblePlans,undefined);
  assert.equal(event.nextResetNotice,undefined); assert.equal(event.resetContext,undefined);
  const entry=reviewedTranslation(event,null);
  assert.deepEqual(Object.keys(entry.fullTexts),translationLanguages);
  for(const lang of translationLanguages)assert.equal(indexableEventLanguage({...event,localized:entry},lang),true);
 }
 const list=[...events,second,previous];
 const now=Date.parse('2026-12-26T10:00:00Z');
 const platform=syncPlatformState({codex:{}},list,now);
 assert.equal(platform.codex.latest.id,raw[1].id);
 assert.equal(platform.codex.latestReset.id,second.id);
 assert.equal(platform.codex.lastReset.id,previous.id);
 assert.equal(platform.codex.reset.resetAt,'2026-12-27T00:00:00.000Z');
 assertTrackingSync(platform,list);
 assert.equal(trackingAudit({platforms:platform,events:list,health:{},now}).queue.length,0);
});
test('changed text, timestamp, author, truncated or unrelated replies cannot acquire reviewed status',()=>{
 for(const x of raw){
  for(const patch of [{id:'999999'},{author:'OpenAI'},{publishedAt:'2026-12-26T00:00:00Z'},{truncated:true},{fullText:x.fullText+'!'}]){
   const altered={...x,...patch};assert.notEqual(classify(altered.fullText,altered).reason,'reviewed-daily-reset-commentary');
  }
  const [event]=reclassifyEvents([x]);
  for(const patch of [{state:'reported'},{kind:'global',state:'reported',reason:'reset-completion'},{resetAt:'2026-12-27T00:00:00Z'},{eligiblePlans:['Pro']},{contentHash:'0'.repeat(64)}])assert.throws(()=>validateEvent({...event,...patch}));
 }
 assert.equal(classify('Watch me',{id:'999999',author:'thsottiaux'}).kind,'other');
});
