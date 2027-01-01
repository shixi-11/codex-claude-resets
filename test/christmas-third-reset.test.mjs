import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dec27PlusCompletionNext as source,announcementTime} from '../src/announcement-time.mjs';
import {dec26ResetProgress as progress,classify,reclassifyEvents,validateEvent,evidenceExcerpt} from '../src/evidence.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {resetStatus,localResetTime} from '../src/reset-status.mjs';
import {assertTrackingSync} from '../src/tracking-audit.mjs';
import {priorityDetails} from '../src/priority-details.mjs';
import {reviewedTranslation,translationLanguages,indexableEventLanguage} from '../src/post-text.mjs';
const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
const previous=records.find(e=>e.id==='2136595292728484104');
const lastGlobal=records.find(e=>e.id==='2134413765903069224');
const raw=s=>({id:s.id,author:s.author,platform:'codex',sourceUrl:'https://x.com/'+s.author+'/status/'+s.id,publishedAt:s.publishedAt,verifiedAt:'2026-12-27T02:20:00Z',fullText:s.body,excerpt:evidenceExcerpt(s.body,s),contentHash:createHash('sha256').update(s.body).digest('hex'),truncated:false,provenance:'x-oembed',state:'unconfirmed',kind:'signal'});
const [event,estimate]=reclassifyEvents([raw(source),raw(progress)]);
const deadline={resetAt:'2026-12-28T00:00:00.000Z',sourceTimezone:'PST',approximate:false,timeBasis:'literal-source-offset',timeKind:'deadline'};
test('Plus confirmation announces the third cycle deadline but never establishes completion for all users',()=>{
 assert.deepEqual(classify(source.body,raw(source)),{kind:'global',state:'announced',reason:'reviewed-plus-completion-next-deadline'});
 assert.deepEqual(announcementTime(source.body,source.publishedAt,source),deadline);
 assert.equal(event.excerpt,source.excerpt);assert.equal(validateEvent(event),true);
 assert.equal(event.eligiblePlans,undefined);assert.equal(event.resetContext,undefined);
 assert.match(localResetTime(event.resetAt,'en-US','Asia/Shanghai'),/Dec 28(?:, 2026)?,? 08:00 AM/);
 const events=[event,estimate,previous,lastGlobal];
 const platform=syncPlatformState({codex:{}},events,Date.parse('2026-12-27T02:22:00Z')).codex;
 assert.equal(platform.latestReset.id,event.id);assert.equal(platform.lastReset.id,lastGlobal.id);
 assert.equal(platform.reset.resetAt,deadline.resetAt);assert.equal(platform.reset.state,'announced');assertTrackingSync({codex:platform},events);
 assert.equal(resetStatus(platform.reset,Date.parse('2026-12-27T02:22:00Z')).state,'announced');
 // Refreshed evidence after deadline stays awaiting confirmation, never completed.
 const later={...event,verifiedAt:'2026-12-28T00:01:00Z'};
 const p=syncPlatformState({codex:{}},[later,estimate,previous,lastGlobal],Date.parse('2026-12-28T00:01:01Z')).codex;
 assert.equal(resetStatus(p.reset,Date.parse('2026-12-28T00:01:01Z')).state,'awaitingConfirmation');
});
test('15 minute progress is informational and exact source pinning rejects fabricated or amended completion',()=>{
 assert.equal(estimate.kind,'commentary');assert.equal(estimate.state,'information');assert.equal(validateEvent(estimate),true);assert.equal(estimate.resetAt,undefined);
 for(const patch of [{truncated:true},{author:'OpenAI'},{id:'123'},{publishedAt:'2026-12-27T01:21:53Z'}])assert.notEqual(classify(source.body,{...raw(source),...patch}).state,'announced');
 assert.notEqual(classify(source.body+' Maybe.',raw(source)).state,'announced');
 for(const patch of [{state:'reported'},{eligiblePlans:['Plus']},{resetAt:'2026-12-27T00:00:00.000Z'},{contentHash:'0'.repeat(64)},{nextResetNotice:'tomorrow-eod'}])assert.throws(()=>validateEvent({...event,...patch}));
 assert.throws(()=>validateEvent({...estimate,state:'reported'}));
});
test('nine languages display both clauses, scope-specific elapsed label, no universal confirmation',()=>{
 const localized={...event,localized:reviewedTranslation(event,null)},localizedEstimate={...estimate,localized:reviewedTranslation(estimate,null)};
 assert.deepEqual(Object.keys(localized.localized.texts),translationLanguages);assert.deepEqual(Object.keys(localizedEstimate.localized.texts),translationLanguages);
 const events=[localized,localizedEstimate,previous,lastGlobal],now=Date.parse('2026-12-27T02:22:00Z');
 const p=syncPlatformState({codex:{}},events,now).codex;
 for(const lang of ['en',...translationLanguages]){
  assert.equal(indexableEventLanguage(localized,lang),true);assert.equal(indexableEventLanguage(localizedEstimate,lang),true);
  const html=priorityDetails(p,'codex',events,lang,now);
  assert.ok(html.includes(event.sourceUrl),lang);assert.ok(html.includes('data-plan-scope="Plus"'),lang);
  assert.ok(html.includes('data-reset-elapsed="'+event.publishedAt+'"'),lang);
  assert.ok(html.includes(lang==='en'?source.body:localized.localized.fullTexts[lang]),lang);
 }
});