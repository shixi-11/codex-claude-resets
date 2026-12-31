import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,mkdir,cp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {dec31NextReset as ancestor,dec31TomorrowReply as source,announcementTime} from '../src/announcement-time.mjs';
import {classify,validateEvent,reclassifyEvents,extractEmbed,validDec31TomorrowContext} from '../src/evidence.mjs';
import {shouldCheckCandidate} from '../src/x-relay.mjs';
import {latestResetRecord,syncPlatformState} from '../src/platform-state.mjs';
import {resetStatus} from '../src/reset-status.mjs';
import {trackingAudit,assertTrackingSync} from '../src/tracking-audit.mjs';
import {reviewedTranslation,indexableEventLanguage,translationLanguages} from '../src/post-text.mjs';
import {eventStateLabel,locales} from '../src/locales.mjs';

const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url)));
const stored=records.find(e=>e.id===source.id),parent=records.find(e=>e.id===ancestor.id);
const verifiedAt='2026-12-31T05:42:10.762Z',clock=Date.parse(verifiedAt);
const hash=text=>createHash('sha256').update(text).digest('hex');
const {resetContext,resetAt,...rest}=stored;
const raw={...rest,kind:'signal',state:'unconfirmed',reason:'ambiguous'};
const reviewKey='review:'+source.id+':'+source.contentHash;
const healthy=now=>({lastSuccessAt:new Date(now).toISOString(),platforms:Object.fromEntries(['codex','claude'].map(id=>[id,{status:'ok',lastSuccessAt:new Date(now).toISOString()}]))});
// Deterministic mock responses contain only selected fields observed in
// primary oEmbed and FX details by editorial review; not a full wire capture.
// The recipient mention belongs to the FX reply metadata, not the complete
// official oEmbed's visible text.
const mockFixture={
 official:{url:source.sourceUrl,author_name:'Tibo',author_url:'https://x.com/thsottiaux',
  html:'<blockquote class="twitter-tweet"><p lang="en" dir="ltr">Tomorrow = Reset</p>&mdash; Tibo (@thsottiaux) <a href="'+source.sourceUrl+'">December 31, 2026</a></blockquote>'},
 relay:{id:source.id,url:source.sourceUrl,author:{screen_name:'thsottiaux'},text:'@Cowsep Tomorrow = Reset',
  created_at:'Thu Dec 31 05:36:44 +0000 2026',replying_to:'Cowsep',replying_to_status:'2138489810193146206'},
 intermediary:{id:'2138489810193146206',author:{screen_name:'Cowsep'},text:"@thsottiaux bro Im so tired that I can't understand if your tweet is sarcastic or not so now I have chatgpt summarizing it for me",
  created_at:'Thu Dec 31 04:17:56 +0000 2026',replying_to:'thsottiaux',replying_to_status:ancestor.id}
};
const reclassified=()=>reclassifyEvents([raw,parent]);
const state=(events,now)=>syncPlatformState({codex:{},claude:{}},events,now);
const unknown={state:'unknown',remainingMs:null,at:null};
const announced={state:'announcedUntimed',remainingMs:null,at:null};

test('exact official short reply reconfirms the same untimed reset through a reviewed two-hop relationship',()=>{
 const primary=extractEmbed(mockFixture.official,source.sourceUrl);
 assert.equal(primary.text,source.body);assert.equal(primary.truncated,false);
 assert.equal(hash(primary.text),source.contentHash);
 assert.equal(new Date(Number((BigInt(source.id)>>22n)+1288834974657n)).toISOString(),source.publishedAt);
 assert.equal(mockFixture.relay.replying_to_status,mockFixture.intermediary.id);
 assert.equal(mockFixture.relay.replying_to,mockFixture.intermediary.author.screen_name);
 assert.equal(mockFixture.intermediary.replying_to_status,ancestor.id);assert.equal(mockFixture.intermediary.replying_to,ancestor.author);
 assert.equal(stored.fullText,source.body);assert.equal(stored.contentHash,source.contentHash);
 assert.equal(parent.fullText,ancestor.body);assert.equal(parent.contentHash,ancestor.contentHash);assert.ok(validateEvent(parent));
 const [event,old]=reclassified();
 assert.deepEqual({...old,rulesVersion:parent.rulesVersion},parent);
 assert.deepEqual(classify(source.body,event),{kind:'global',state:'announced',reason:'reviewed-same-reset-clarification'});
 assert.equal(event.resetContext.id,ancestor.id);assert.equal(event.resetContext.viaReplyId,mockFixture.intermediary.id);
 assert.equal(event.resetContext.viaReplyAuthor,mockFixture.intermediary.author.screen_name);
 assert.equal(event.resetContext.relation,'reviewed-sequence');assert.equal(event.resetContext.relationProvenance,'editorial-primary');
 assert.ok(validDec31TomorrowContext(event.resetContext));assert.ok(validateEvent(event));
 assert.deepEqual(announcementTime(source.body,source.publishedAt,event),{resetAt:null});
 for(const key of ['sourceTimezone','timeBasis','timeKind','deadlineText','approximate','eligiblePlans','startedAt','nextResetNotice'])assert.equal(event[key],undefined,key);
 assert.equal(event.resetAt,null);assert.equal(event.verifiedAt,raw.verifiedAt);assert.equal(event.contentHash,raw.contentHash);
 assert.ok(shouldCheckCandidate({url:source.sourceUrl,relay:{text:'Unrelated edited wording'}}));
 // Older completion that is linked to this exact ancestor remains the same
 // cycle when compared with the clarification; it cannot be misread as a
 // second announcement. This is a synthetic future record, not a real reset.
 const syntheticDone={id:'synthetic',kind:'global',state:'reported',publishedAt:'2026-12-31T06:00:00.000Z',resetContext:event.resetContext};
 assert.equal(latestResetRecord([syntheticDone,event,old]),syntheticDone);
 const p=state([event,old],Date.parse(event.verifiedAt));assert.equal(p.codex.latestReset.id,source.id);
 assert.equal(p.codex.lastReset,null);assert.deepEqual(resetStatus(p.codex.reset,Date.parse(event.verifiedAt)),announced);
 assert.deepEqual(resetStatus(p.codex.reset,Date.parse(event.verifiedAt)-300001),unknown);
 assert.deepEqual(resetStatus(p.codex.reset,Date.parse(event.verifiedAt)+10800001),unknown);
 assert.ok(assertTrackingSync(p,[event,old]));
});

test('changed text, identity, ancestry and timing cannot reuse editorial confirmation',()=>{
 const [event]=reclassified();
 for(const patch of [{author:'OpenAI'},{publishedAt:'2026-12-31T05:36:45Z'},{truncated:true},{resetContext:undefined},{resetContext:{...event.resetContext,viaReplyId:'1'}},{resetContext:{...event.resetContext,contentHash:'0'.repeat(64)}},{resetContext:{...event.resetContext,relation:'reply'}}])assert.equal(classify(source.body,{...event,...patch}).state,'unconfirmed');
 for(const changed of ['Tomorrow = Reset?',source.body+' at 4pm PST','Different wording.'])assert.equal(classify(changed,event).state,'unconfirmed');
 for(const patch of [{state:'started'},{state:'reported'},{resetAt:source.publishedAt},{resetAt:undefined},{eligiblePlans:['Pro']},{sourceTimezone:'PST'},{startedAt:source.publishedAt},{deadlineText:'tomorrow'},{contentHash:'0'.repeat(64)},{provenance:'manual-primary'},{resetContext:{...event.resetContext,viaReplyAuthor:'other'}}])assert.throws(()=>validateEvent({...event,...patch}));
 const badParent={...parent,fullText:parent.fullText+' Changed.'};
 assert.equal(reclassifyEvents([raw,badParent])[0].state,'unconfirmed');
 assert.equal(reclassifyEvents([{...raw,contentHash:'0'.repeat(64)},parent])[0].state,'unconfirmed');
 assert.equal(reclassifyEvents([raw])[0].state,'unconfirmed');
 assert.equal(reclassifyEvents([event,badParent])[0].state,'unconfirmed');
});

test('review queue resolves only this source version, and nine locales explicitly describe the same announcement',()=>{
 const now=Math.max(clock,Date.parse(raw.verifiedAt),Date.parse(parent.verifiedAt));
 const unrelated={...raw,id:'999',sourceUrl:'https://x.com/thsottiaux/status/999',fullText:'An unrelated reset?',excerpt:'An unrelated reset?',contentHash:hash('An unrelated reset?')};
 const pending=[raw,parent,unrelated],h=healthy(now);
 const first=trackingAudit({events:pending,platforms:state(pending,now),health:h,now});
 assert.ok(first.openKeys.includes(reviewKey));assert.equal(first.queue.length,2);
 const next=reclassifyEvents(pending),event=next[0];
 const report=trackingAudit({events:next,platforms:state(next,now),health:h,now:now+1000,previous:first});
 assert.ok(!report.openKeys.includes(reviewKey));assert.ok(report.queue.some(e=>e.id==='999'));assert.ok(!report.queue.some(e=>e.id===source.id));
 assert.ok(report.openKeys.includes('review:999:'+unrelated.contentHash));assert.equal(report.newIssues.length,0);
 const t=reviewedTranslation(event,null);
 assert.deepEqual(Object.keys(t.fullTexts),translationLanguages);
 for(const lang of Object.keys(locales)){
  assert.ok(indexableEventLanguage({...event,localized:t},lang),lang);
  assert.notEqual(eventStateLabel(event,lang),eventStateLabel(parent,lang));
  assert.ok(eventStateLabel(event,lang));
 }
 assert.equal(t.fullTexts.zh,'明天 = 重置');assert.equal(eventStateLabel(event,'zh'),'同轮重置预告');
 for(const patch of [{contentHash:'0'.repeat(64)},{fullText:source.body+' Changed.'},{excerpt:'Changed'},{truncated:true}])assert.equal(reviewedTranslation({...event,...patch},null),null);
});

test('actual collector recovers exact clarification, refreshes verification, preserves same-cycle context, and audit clears only the reviewed key',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'dec31-tomorrow-reply-collector-'));
 try {
  for(const part of ['src','scripts'])await cp(new URL('../'+part+'/',import.meta.url),join(dir,part),{recursive:true});
  await mkdir(join(dir,'data'));await mkdir(join(dir,'monitoring'));
  // Reproduce the missed reply, then rediscover it. Freeze the verified
  // ancestor at the originally captured timestamp, not a changing live cache.
  const older=records.filter(e=>['2117035794678546764','2138086935554113935','2134413765903069224'].includes(e.id));
  const historicalParent={...parent,verifiedAt};
  const existing=[historicalParent,...older];
  await writeFile(join(dir,'data/events.json'),JSON.stringify(existing));
  await writeFile(join(dir,'data/platforms.json'),JSON.stringify({codex:{},claude:{}}));
  await writeFile(join(dir,'data/health.json'),JSON.stringify(healthy(clock)));
  await writeFile(join(dir,'monitoring/state.json'),JSON.stringify({checkedAt:verifiedAt,openKeys:[reviewKey]}));
  for(let i=0;i<2;i++){
   const checkTime=new Date(clock+i*1800000).toISOString();
   const mock='const R=Date;globalThis.Date=class extends R{constructor(...a){super(...(a.length?a:['+JSON.stringify(checkTime)+']));}static now(){return R.parse('+JSON.stringify(checkTime)+');}};\nconst fixture='+JSON.stringify(mockFixture)+',source='+JSON.stringify(source)+',rediscovered='+JSON.stringify(i>0)+';\nglobalThis.fetch=async input=>{const u=new URL(input);if(u.pathname.includes("/profile/")){const a=u.pathname.split("/")[3];return Response.json({code:200,results:[rediscovered&&a==="thsottiaux"?fixture.relay:{id:"999",url:"https://x.com/"+a+"/status/999",author:{screen_name:a},text:"Hello world"}]});}if(u.hostname==="publish.twitter.com"&&u.searchParams.get("url")===source.sourceUrl)return Response.json(fixture.official);throw Error("Unexpected fixture request "+u.hostname);};';
   await writeFile(join(dir,'mock.mjs'),mock);
   const launch=script=>spawnSync(process.execPath,['--import',pathToFileURL(join(dir,'mock.mjs')).href,join(dir,'scripts',script)],{encoding:'utf8',timeout:15000,env:{...process.env,ENABLE_PAID_X_API:'false',COLLECT_POST_URLS:'',GITHUB_OUTPUT:'',GITHUB_STEP_SUMMARY:''}});
   const run=launch('collect.mjs');assert.equal(run.status,0,run.stderr);
   const rows=JSON.parse(await readFile(join(dir,'data/events.json'),'utf8')),matches=rows.filter(e=>e.id===source.id);
   assert.equal(rows.length,existing.length+1);assert.equal(matches.length,1);const e=matches[0];
   assert.equal(e.state,'announced');assert.equal(e.resetAt,null);assert.equal(e.provenance,'x-oembed');
   assert.equal(e.contentHash,source.contentHash);assert.equal(e.verifiedAt,checkTime);assert.equal(e.resetContext.id,ancestor.id);
   assert.equal(e.resetContext.viaReplyId,source.viaReplyId);assert.ok(validateEvent(e));
   for(const old of existing){const current=rows.find(e=>e.id===old.id);assert.deepEqual({...current,rulesVersion:old.rulesVersion},old);}
   const p=JSON.parse(await readFile(join(dir,'data/platforms.json'),'utf8'));
   assert.ok(assertTrackingSync(p,rows));assert.equal(p.codex.latestReset.id,source.id);
   assert.equal(p.codex.lastReset.id,'2134413765903069224');assert.deepEqual(resetStatus(p.codex.reset,Date.parse(checkTime)),announced);
   const audit=launch('audit-tracking.mjs');assert.equal(audit.status,0,audit.stderr);
   const report=JSON.parse(await readFile(join(dir,'output/tracking-audit.json'),'utf8'));
   assert.ok(!report.openKeys.includes(reviewKey));assert.ok(!report.queue.some(x=>x.id===source.id));
   assert.ok(!(JSON.parse(await readFile(join(dir,'monitoring/state.json'),'utf8'))).openKeys.includes(reviewKey));
  }
 }finally{await rm(dir,{recursive:true,force:true});}
});

