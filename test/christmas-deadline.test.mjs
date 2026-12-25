import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {classify,reclassifyEvents,validateEvent} from '../src/evidence.mjs';
import {announcementTime} from '../src/announcement-time.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {resetStatus} from '../src/reset-status.mjs';
import {assertTrackingSync} from '../src/tracking-audit.mjs';
const stored=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url))).find(e=>e.id==='2136547424890200433');
// The collector legitimately advances verifiedAt. Historical-clock tests use the
// first complete official embed observation, never a later mutable collection timestamp.
const source={...stored,verifiedAt:'2026-12-25T20:52:36.062Z'};
const deadline='2026-12-25T21:00:00.000Z';
test('Christmas official before-clock wording is an announced upper bound, never execution or plan coverage',()=>{
 assert.equal(source.fullText,'Reset lands before 1pm PST today. Hope you have a fabulous day.');
 const [event]=reclassifyEvents([source]);
 assert.equal(event.kind,'global');assert.equal(event.state,'announced');
 assert.equal(event.resetAt,deadline);assert.equal(event.timeKind,'deadline');
 assert.equal(event.sourceTimezone,'PST');assert.equal(event.approximate,false);
 assert.equal(event.eligiblePlans,undefined);
 assert.equal(validateEvent(event),true);
 assert.deepEqual(reclassifyEvents([event]),[event]);
 for(const time of ['2026-12-25T20:59:59Z','2026-12-25T21:00:01Z']){
  const now=Date.parse(time),platforms=syncPlatformState({codex:{},claude:{}},[event],now);
  assert.equal(platforms.codex.lastReset,null);assert.equal(platforms.codex.reset.state,'announced');
  assert.equal(resetStatus(platforms.codex.reset,now).state,now<Date.parse(deadline)?'announced':'awaitingConfirmation');
  assertTrackingSync(platforms,[event]);
 }
});
test('No inferred Christmas schedule from truncation, questions, quotes, conditions, jokes, invalid or nonofficial wording',()=>{
 for(const [text,patch] of [
  [source.fullText,{truncated:true}],[source.fullText,{author:'OpenAI'}],
  ['Reset lands before 1pm PST today?',{}],
  ['Reset lands before 1pm PST today if ready.',{}],
  ['Someone said: Reset lands before 1pm PST today.',{}],
  ['Reset lands before 1pm today.',{}],
  ['Reset lands before 13pm PST today.',{}],
  ['Reset lands before 1:60pm PST today.',{}],
  ['Sound on. generating one for my reset button right now.',{}]
 ]){
  const context={...source,...patch};
  assert.notEqual(classify(text,context).state,'reported');
  assert.notEqual(classify(text,context).state,'announced');
  assert.equal(announcementTime(text,source.publishedAt,context),null);
 }
 assert.equal(announcementTime(source.fullText,'2026-12-25T21:01:00Z',source),null);
});
test('Before-clock time uses an exclusive upper bound and a valid publication date',()=>{
 assert.equal(announcementTime(source.fullText,deadline,source),null);
 assert.equal(announcementTime(source.fullText,'2026-02-30T19:39:35.882Z',source),null);
 assert.equal(announcementTime(source.fullText,undefined,source),null);
 assert.equal(announcementTime('Reset lands before 12:15am PDT today.','2026-06-24T07:01:00Z',source).resetAt,'2026-06-24T07:15:00.000Z');
});

test('Later collection verification cannot backdate a countdown and still awaits confirmation',()=>{
 const refreshed='2026-12-25T22:05:00.000Z';
 const [event]=reclassifyEvents([{...source,verifiedAt:refreshed}]);
 const earlier=Date.parse('2026-12-25T20:59:59Z'),later=Date.parse(refreshed)+1000;
 assert.equal(resetStatus(syncPlatformState({codex:{},claude:{}},[event],earlier).codex.reset,earlier).state,'unknown');
 assert.equal(resetStatus(syncPlatformState({codex:{},claude:{}},[event],later).codex.reset,later).state,'awaitingConfirmation');
 assert.equal(event.resetAt,deadline);assert.equal(event.state,'announced');
});
