import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {classify,reclassifyEvents,validateEvent} from '../src/evidence.mjs';
import {announcementTime} from '../src/announcement-time.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {resetStatus} from '../src/reset-status.mjs';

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
