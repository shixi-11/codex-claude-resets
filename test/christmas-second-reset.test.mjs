import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {dec25SecondReset as source,announcementTime} from '../src/announcement-time.mjs';
import {classify,reclassifyEvents,validateEvent,evidenceExcerpt,extractEmbed} from '../src/evidence.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {resetStatus,localResetTime} from '../src/reset-status.mjs';
import {assertTrackingSync} from '../src/tracking-audit.mjs';
import {priorityDetails} from '../src/priority-details.mjs';
import {reviewedTranslation,translationLanguages,indexableEventLanguage} from '../src/post-text.mjs';

// Public source fixture; verifiedAt is a synthetic check time, not a new fetch.
const raw={id:source.id,author:source.author,platform:'codex',sourceUrl:`https://x.com/${source.author}/status/${source.id}`,
 publishedAt:source.publishedAt,verifiedAt:'2026-12-26T23:59:00Z',fullText:source.body,
 excerpt:'Second reset landing tomorrow by 4pm PST.',provenance:'x-oembed',truncated:false,
 contentHash:createHash('sha256').update(source.body).digest('hex'),kind:'signal',state:'unconfirmed',reason:'ambiguous',};
const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
const previous=records.find(e=>e.id==='2136547424890200433');
const lastCompleted=records.find(e=>e.id==='2134413765903069224');
const [event]=reclassifyEvents([raw]);
const deadline={resetAt:'2026-12-27T00:00:00.000Z',sourceTimezone:'PST',approximate:false,timeBasis:'literal-source-offset',timeKind:'deadline'};

test('Christmas compound update announces an independent second deadline, not full completion of the first',()=>{
 assert.ok(previous&&lastCompleted);
 assert.equal(previous.resetAt,'2026-12-25T21:00:00.000Z');
 assert.deepEqual(classify(source.body,raw),{kind:'global',state:'announced',reason:'reviewed-second-reset-deadline'});
 assert.deepEqual(announcementTime(source.body,raw.publishedAt,raw),deadline);
 assert.equal(event.excerpt,source.excerpt);assert.equal(evidenceExcerpt(source.body,raw),source.excerpt);
 assert.equal(validateEvent(event),true);assert.deepEqual(reclassifyEvents([event]),[event]);
 assert.equal(event.eligiblePlans,undefined);assert.equal(event.resetContext,undefined);assert.equal(event.nextResetNotice,undefined);
 assert.match(localResetTime(event.resetAt,'en-US','Asia/Shanghai'),/Dec 27(?:, 2026)?,? 08:00 AM/);
 for(const [now,status] of [['2026-12-26T23:59:59Z','announced'],['2026-12-27T00:00:01Z','awaitingConfirmation']]){
   const events=reclassifyEvents([event,previous,lastCompleted]);
   const platforms=syncPlatformState({codex:{},claude:{}},events,Date.parse(now));
   assert.equal(platforms.codex.latestReset.id,event.id);
   assert.equal(platforms.codex.lastReset.id,lastCompleted.id);
   assert.equal(platforms.codex.reset.sourceUrl,event.sourceUrl);
   assert.equal(platforms.codex.reset.resetAt,deadline.resetAt);
   assert.equal(platforms.codex.reset.timeKind,'deadline');
   assert.equal(resetStatus(platforms.codex.reset,Date.parse(now)).state,status);
   assert.equal(platforms.codex.reset.accountReport,undefined);
   assertTrackingSync(platforms,events);
 }
});

test('the verified official embed quote shortlink is accepted, but an arbitrary suffix is not',()=>{
 const html='<blockquote><p>'+source.body+' <a href="https://t.co/eERjrvivMD">https://t.co/eERjrvivMD</a></p></blockquote>';
 const embedded=extractEmbed({url:raw.sourceUrl,author_url:'https://x.com/thsottiaux',html},raw.sourceUrl);
 const body=embedded.text;
 assert.equal(body,source.body+source.quoteSuffix);
 const [withQuote]=reclassifyEvents([{...raw,fullText:body,contentHash:createHash('sha256').update(body).digest('hex')}]);
 assert.equal(withQuote.state,'announced');assert.equal(validateEvent(withQuote),true);
 assert.equal(reviewedTranslation(withQuote,null).fullTexts.zh,reviewedTranslation(event,null).fullTexts.zh);
 assert.equal(classify(source.body+' https://t.co/Other',raw).state,'unconfirmed');
});

test('unverified variations stay unconfirmed; invalid partial completion or scope records are rejected',()=>{
 for(const [text,patch] of [
  [source.body,{truncated:true}],[source.body,{author:'OpenAI'}],[source.body,{id:'12345'}],
  [source.body,{publishedAt:'2026-12-26T22:49:48.464Z'}],['Mostly propagated. Second reset landing tomorrow by 4pm PST?',{}],
  ['Maybe '+source.body,{}],[source.body+' If ready.',{}],['All propagated. Second reset landing tomorrow by 4pm PST. Enjoy the holidays.',{}],
 ]){
  const info={...raw,...patch};assert.notEqual(classify(text,info).state,'announced',text);
  assert.notEqual(classify(text,info).state,'reported',text);assert.equal(announcementTime(text,info.publishedAt,info),null,text);
 }
 for(const patch of [{state:'reported'},{eligiblePlans:['Plus','Pro']},{resetContext:previous},{resetAt:previous.resetAt},{excerpt:'Second reset landing tomorrow by 4pm PST.'},{timeKind:undefined},{contentHash:'0'.repeat(64)}])assert.throws(()=>validateEvent({...event,...patch}));
});

test('a later completion quoting the previous reset does not displace the second announcement',()=>{
 const earlierDone={...lastCompleted,id:'2136600000000000000',publishedAt:'2026-12-25T23:00:00Z',resetContext:previous};
 const list=[earlierDone,event,previous,lastCompleted];
 const platforms=syncPlatformState({codex:{}},list,Date.parse('2026-12-26T00:00:00Z'));
 assert.equal(platforms.codex.latestReset.id,event.id);
 assert.equal(platforms.codex.lastReset.id,earlierDone.id);
 assertTrackingSync(platforms,list);
});

test('all nine visitors see the new source with both clauses and no completion badge',()=>{
 const translation=reviewedTranslation(event,null);
 const localized={...event,localized:translation};
 assert.deepEqual(Object.keys(translation.texts),translationLanguages);
 const now=Date.parse('2026-12-26T23:59:59Z');
 const platforms=syncPlatformState({codex:{}},[localized,previous,lastCompleted],now);
 for(const lang of ['en',...translationLanguages]){
   assert.equal(indexableEventLanguage(localized,lang),true,lang);
   const html=priorityDetails(platforms.codex,'codex',[localized,previous,lastCompleted],lang,now);
   assert.ok(html.includes(event.sourceUrl),lang);
   assert.ok(html.includes(lang==='en'?source.body:translation.fullTexts[lang]),lang);
   assert.ok(!html.includes('data-reset-elapsed="'+event.publishedAt+'"'),lang);
 }
 assert.match(translation.fullTexts.zh,/基本生效。第二次重置.*前生效/);
 assert.match(translation.fullTexts['zh-Hant'],/基本生效。第二次重置.*前生效/);
});
