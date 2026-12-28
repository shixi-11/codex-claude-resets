import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dec28ResetStart as source,classify,validateEvent,reclassifyEvents,evidenceExcerpt,RULES_VERSION} from '../src/evidence.mjs';
import {shouldCheckCandidate} from '../src/x-relay.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {resetStatus,localResetTime} from '../src/reset-status.mjs';
import {assertTrackingSync} from '../src/tracking-audit.mjs';
import {priorityDetails} from '../src/priority-details.mjs';
import {eventStateLabel} from '../src/locales.mjs';
import {platformCopy} from '../src/platform-copy.mjs';
import {reviewedTranslation,translationLanguages,indexableEventLanguage} from '../src/post-text.mjs';
const time='2026-12-28T01:01:00Z', now=Date.parse(time);
const raw={id:source.id,author:source.author,sourceUrl:'https://x.com/'+source.author+'/status/'+source.id,publishedAt:source.publishedAt,verifiedAt:time,fullText:source.body,excerpt:evidenceExcerpt(source.body,source),contentHash:source.contentHash,truncated:false,provenance:'x-oembed',rulesVersion:RULES_VERSION};
const event={...raw,...classify(raw.fullText,raw)};
test('pinned keywordless start announcement is discoverable, exact and not completion',()=>{
 assert.equal(shouldCheckCandidate({url:raw.sourceUrl,relay:{text:raw.fullText}}),true);
 assert.deepEqual(classify(raw.fullText,raw),{kind:'global',state:'started',reason:'reviewed-reset-start',startedAt:source.startedAt});
 assert.equal(validateEvent(event),true);
 assert.equal(reclassifyEvents([event])[0].startedAt,source.startedAt);
 for(const patch of [{truncated:true},{id:'1'},{author:'OpenAI'},{publishedAt:'2026-12-28T00:04:57Z'}])assert.notEqual(classify(raw.fullText,{...raw,...patch}).state,'started');
 assert.notEqual(classify(raw.fullText+' maybe.',raw).state,'started');
 for(const patch of [{state:'reported'},{state:'announced'},{eligiblePlans:['Pro']},{startedAt:'2026-12-28T00:15:00Z'},{resetAt:source.startedAt},{contentHash:'0'.repeat(64)},{nextResetNotice:'tomorrow-eod'}])assert.throws(()=>validateEvent({...event,...patch}));
});
test('third round replaces expired countdown without altering last completion or claiming credit',()=>{
 const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8')).filter(e=>e.id!==source.id);
 const previous=records.find(e=>e.id==='2136995950824673692');
 const lastGlobal=records.find(e=>e.kind==='global'&&e.state==='reported'&&e.id==='2134413765903069224');
 const all=[event,previous,lastGlobal],p=syncPlatformState({codex:{}},all,now).codex;
 assert.equal(p.latestReset.id,event.id);assert.equal(p.lastReset.id,lastGlobal.id);
 assert.equal(p.reset.state,'started');assert.equal(p.reset.resetAt,source.startedAt);
 assert.deepEqual(resetStatus(p.reset,now),{state:'started',remainingMs:null,at:source.startedAt});
 assert.match(localResetTime(source.startedAt,'en-US','Asia/Shanghai'),/Dec 28,? 08:00 AM/);
 assert.equal(assertTrackingSync({codex:p},all),true);
 assert.throws(()=>assertTrackingSync({codex:{...p,reset:{...p.reset,state:'completed'}}},all));
 const localized={...event,localized:reviewedTranslation(event,null)};
 assert.deepEqual(Object.keys(localized.localized.texts),translationLanguages);
 for(const lang of ['en',...translationLanguages]){
  assert.ok(indexableEventLanguage(localized,lang),lang);
  const html=priorityDetails(p,'codex',[localized,previous,lastGlobal],lang,now);
  assert.ok(html.includes(event.sourceUrl),lang);assert.ok(html.includes(eventStateLabel(event,lang)),lang);
  assert.equal(eventStateLabel(event,lang),platformCopy[lang].started);
  assert.ok(html.includes(lang==='en'?raw.fullText:localized.localized.fullTexts[lang]),lang);
 }
});
