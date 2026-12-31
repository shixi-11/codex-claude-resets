import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {classify,reclassifyEvents,validateEvent,RULES_VERSION} from '../src/evidence.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {resolveResetContext} from '../src/x-relay.mjs';
import {assertTrackingSync} from '../src/tracking-audit.mjs';
import {resetStatus} from '../src/reset-status.mjs';

test('reviewed December 12 reset announcement is a deadline, not a completion or eligibility claim',()=>{
 const events=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
 const original=events.find(ev=>ev.id==='2131494304573215049');
 assert.ok(original);
 assert.ok(validateEvent(original));
 // Reclassification advances only the rule-version marker on this historical source.
 assert.deepEqual(reclassifyEvents([original]),[{...original,rulesVersion:RULES_VERSION}]);
 assert.equal(original.timeKind,'deadline');
 assert.equal(original.resetAt,'2026-12-12T04:00:00.000Z');
 assert.equal(original.eligiblePlans,undefined);
 for (const opts of [{truncated:true},{author:'OpenAI'},{id:'2131494304573215048'}]){
  assert.notEqual(classify(original.fullText,{...original,...opts}).reason,'reviewed-reset-deadline');
 }
 const before=Date.parse('2026-12-12T03:59:59Z');
 // Test the historical decision in its own time window; live collection
 // can refresh verifiedAt or add the later completion.
 const historical={...original,verifiedAt:'2026-12-12T03:55:00.000Z'};
 const platform=syncPlatformState({codex:{}},[historical],before).codex;
 const refreshed={...historical,verifiedAt:'2026-12-12T05:51:00.000Z'};
 assert.equal(resetStatus(syncPlatformState({codex:{}},[refreshed],before).codex.reset,before).state,'unknown');
 assert.notEqual(platform.lastReset?.id,original.id);
 assert.equal(platform.reset.sourceUrl,original.sourceUrl);
 assert.equal(resetStatus(platform.reset,before).state,'announced');
 assert.equal(resetStatus(platform.reset,before+2000).state,'awaitingConfirmation');
});

test('Dec 12 completion requires the exact verified quote, not just terse wording',()=>{
 const deadline=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8')).find(ev=>ev.id==='2131494304573215049');
 const context={...deadline,relation:'quote',relationProvenance:'fxembed'};
 const fullText='Happy GPT-6.3 Astra day. Reset landed.';
 const post={id:'2131602423676641488',author:'thsottiaux',publishedAt:'2026-12-12T04:09:55.719Z',resetContext:context};
 assert.equal(classify(fullText,post).state,'reported');
 for (const change of [{id:'2131602423676641489'},{author:'OpenAI'},{truncated:true},{resetContext:undefined},
  {resetContext:{...context,id:'2127647342405054646'}},{resetContext:{...context,relation:'reply'}},
  {resetContext:{...context,relationProvenance:'editorial-primary'}},{resetContext:{...context,fullText:'Global reset tomorrow'}}]) {
  assert.notEqual(classify(fullText,{...post,...change}).state,'reported');
 }
 assert.notEqual(classify(fullText+' Maybe.',post).state,'reported');
});

test('the published completion supersedes the forecast without inheriting its deadline or scope',()=>{
 const events=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
 const deadline=events.find(ev=>ev.id==='2131494304573215049');
 const completion=events.find(ev=>ev.id==='2131602423676641488');
 assert.ok(validateEvent(completion));
 // Reclassification advances only the rule-version marker on this historical source.
 assert.deepEqual(reclassifyEvents([completion]),[{...completion,rulesVersion:RULES_VERSION}]);
 assert.equal(completion.resetContext.id,deadline.id);
 assert.equal(deadline.state,'announced');
 assert.equal(completion.eligiblePlans,undefined);
 for (const patch of [{resetAt:completion.publishedAt},{eligiblePlans:['Pro']},{nextResetNotice:'tomorrow-eod'}]) assert.throws(()=>validateEvent({...completion,...patch}));
 const at=Date.parse('2026-12-12T07:00:00Z');
 const state=syncPlatformState({codex:{}},[deadline,completion],at);
 assert.equal(state.codex.lastReset.id,completion.id);
 assert.equal(state.codex.reset.sourceUrl,completion.sourceUrl);
 assert.equal(state.codex.reset.resetAt,null);
 assert.equal(resetStatus(state.codex.reset,at).state,'completed');
 assert.equal(assertTrackingSync(state,[deadline,completion]),true);
});

test('the collector resolves the actual quote shape even with the relay media shortlink',async()=>{
 const events=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
 const deadline=events.find(ev=>ev.id==='2131494304573215049');
 const completion=events.find(ev=>ev.id==='2131602423676641488');
 const relay=(e,link)=>({id:e.id,url:e.sourceUrl,author:{screen_name:e.author},
  created_timestamp:Math.floor(Date.parse(e.publishedAt)/1000),
  text:e.fullText,raw_text:{text:e.fullText+' '+link}});
 const embed={url:deadline.sourceUrl,author_url:'https://x.com/thsottiaux',
  html:'<blockquote><p>'+deadline.fullText.replaceAll('\n','<br>')+'</p></blockquote>'};
 const verifiedAt='2026-12-12T07:00:00.000Z';
 const context=await resolveResetContext({id:completion.id,author:completion.author,url:completion.sourceUrl,
  text:completion.fullText,truncated:false},async url=>{
  if(url==='https://api.fxtwitter.com/thsottiaux/status/'+completion.id)
   return {tweet:{...relay(completion,'https://t.co/OX5wriCWkq'),quote:relay(deadline,'https://t.co/tEHTZRENg4')}};
  assert.equal(url,'https://publish.twitter.com/oembed?url='+encodeURIComponent(deadline.sourceUrl)+'&omit_script=true');
  return embed;
 },verifiedAt);
 assert.equal(context.verifiedAt,verifiedAt);
 assert.equal(context.relation,'quote');
 assert.equal(context.fullText,deadline.fullText+' https://t.co/tEHTZRENg4');
 assert.equal(classify(completion.fullText,{...completion,resetContext:context}).state,'reported');
 assert.ok(validateEvent({...completion,verifiedAt,resetContext:context}));
});
