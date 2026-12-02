import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {classify,reclassifyEvents,validateEvent,needsResetContext} from '../src/evidence.mjs';
import {announcementTime} from '../src/announcement-time.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {resetStatus} from '../src/reset-status.mjs';
import {assertTrackingSync} from '../src/tracking-audit.mjs';

const source = {
 id:'2127647342405054646', author:'thsottiaux', platform:'codex',
 sourceUrl:'https://x.com/thsottiaux/status/2127647342405054646',
 publishedAt:'2026-12-01T06:13:50.862Z', verifiedAt:'2026-12-01T22:37:02.139Z',
 excerpt:'Global reset tomorrow around 4pm PST.',
 fullText:"Global reset tomorrow around 4pm PST. We're so back",
 truncated:false, provenance:'x-oembed',
 kind:'signal', state:'unconfirmed', reason:'ambiguous',
};
source.contentHash=createHash('sha256').update(source.fullText).digest('hex');

test('Dec 2 UTC scheduled reset: tomorrow is relative to publication in PST and remains approximate',()=>{
 const [event]=reclassifyEvents([source]);
 assert.equal(validateEvent(event),true);
 assert.deepEqual(reclassifyEvents([event]),[event]);
 assert.equal(event.kind,'global');
 assert.equal(event.state,'announced');
 assert.equal(event.resetAt,'2026-12-02T00:00:00.000Z');
 assert.equal(event.approximate,true);
 assert.equal(event.sourceTimezone,'PST');
 for(const time of ['2026-12-01T23:59:59Z','2026-12-02T00:00:01Z']){
  const platform=syncPlatformState({codex:{},claude:{}},[event],Date.parse(time)).codex;
  assert.equal(platform.latestReset.id,source.id);
  assert.equal(platform.lastReset,null);
  assert.equal(platform.reset.state,'announced');
  assert.equal(resetStatus(platform.reset,Date.parse(time)).state,time<'2026-12-02'?'announced':'awaitingConfirmation');
 }
});
test('short-form announcement does not promote incomplete, unverified, conditional or invalid wording',()=>{
 for(const [text,options] of [
  [source.fullText,{truncated:true}],[source.fullText,{author:'OpenAI'}],
  ['Global reset tomorrow around 4pm PST?',{}],['Global reset tomorrow around 4pm PST if ready.',{}],
  ['Global reset tomorrow around 4pm.',{}],['Global reset tomorrow around 13pm PST.',{}],
  ['Global reset tomorrow around 4:60pm PST.',{}],
 ]){
  assert.notEqual(classify(text,{...source,...options}).kind,'global');
 }
 assert.equal(announcementTime('Global reset today 4pm PST.',source.publishedAt,source).resetAt,'2026-12-01T00:00:00.000Z');
});

test('verified completion quote closes the first reset and leaves the next untimed',()=>{
 const text='Took a while longer to propagate, but all done. Tomorrow, we reset again. Will just say that it will by by EOD and not a specific time to give a little more flexibility.';
 const context={...source,relation:'quote',relationProvenance:'fxembed'};
 const completion={id:'2127987172976529572',author:'thsottiaux',platform:'codex',
  sourceUrl:'https://x.com/thsottiaux/status/2127987172976529572',
  publishedAt:'2026-12-02T04:44:12.784Z',verifiedAt:'2026-12-02T05:07:00Z',
  fullText:text,excerpt:'Took a while longer to propagate, but all done. Tomorrow, we reset again.',
  truncated:false,provenance:'x-oembed',resetContext:context,
  contentHash:createHash('sha256').update(text).digest('hex'),
 };
 assert.equal(needsResetContext(text,completion),true);
 const [event,previous]=reclassifyEvents([completion,source]);
 assert.equal(event.state,'reported');
 assert.equal(event.nextResetNotice,'tomorrow-eod');
 assert.equal(event.resetAt,undefined);
 assert.deepEqual(reclassifyEvents([event]),[event]);
 assert.equal(validateEvent(event),true);
 const platforms=syncPlatformState({codex:{},claude:{}},[event,previous],Date.parse('2026-12-02T05:08:00Z'));
 assert.equal(platforms.codex.lastReset.id,event.id);
 assert.equal(platforms.codex.reset.sourceUrl,event.sourceUrl);
 assert.equal(platforms.codex.reset.resetAt,null);
 assert.equal(platforms.codex.reset.deadlineText,'tomorrow by EOD');
 assert.equal(resetStatus(platforms.codex.reset,Date.parse('2026-12-02T05:08:00Z')).state,'announcedUntimed');
 assertTrackingSync(platforms,[event,previous]);
 for(const patch of [{resetContext:undefined},{truncated:true},{author:'OpenAI'},{resetContext:{...context,relation:'reply'}}]){
  assert.notEqual(classify(text,{...completion,...patch}).state,'reported');
 }
 assert.equal(classify(text+' Maybe.',completion).state,'unconfirmed');
});
