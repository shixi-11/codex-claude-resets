import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,mkdir,cp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {dec31NextReset as source} from '../src/announcement-time.mjs';
import {classify,validateEvent,reclassifyEvents,evidenceExcerpt,extractEmbed} from '../src/evidence.mjs';
import {announcementTime} from '../src/announcement-time.mjs';
import {shouldCheckCandidate,corroborateRelay} from '../src/x-relay.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {resetStatus} from '../src/reset-status.mjs';
import {assertTrackingSync} from '../src/tracking-audit.mjs';
import {reviewedTranslation,translationLanguages,indexableEventLanguage} from '../src/post-text.mjs';
const fixture=JSON.parse(readFileSync(new URL('./fixtures/dec31-next-reset.json',import.meta.url)));
const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url)));
const event=records.find(e=>e.id===source.id),verifiedAt='2026-12-31T04:53:57.628Z';
function assertUntimedFreshness(record,checked) {
 const announced={state:'announcedUntimed',remainingMs:null,at:null},unknown={state:'unknown',remainingMs:null,at:null};
 // Exercise both inclusive freshness limits and the first millisecond
 // outside each. No countdown, completion, or invented time at any boundary.
 for(const offset of [-300000,0,180000,3*3600000])assert.deepEqual(resetStatus(record,checked+offset),announced);
 for(const offset of [-300001,3*3600000+1])assert.deepEqual(resetStatus(record,checked+offset),unknown);
}
test('corroborated exact original is a new untimed announcement, never a completion or eligibility claim',()=>{
 const primary=extractEmbed(fixture.official,source.sourceUrl);
 assert.ok(primary.truncated);
 const complete=corroborateRelay(primary,fixture.relay);
 assert.equal(complete.text,source.body);assert.equal(complete.truncated,false);
 assert.equal(createHash('sha256').update(complete.text).digest('hex'),source.contentHash);
 assert.equal(new Date(Number((BigInt(source.id)>>22n)+1288834974657n)).toISOString(),source.publishedAt);
 assert.ok(event);assert.equal(event.fullText,source.body);
 assert.deepEqual(classify(source.body,event),{kind:'global',state:'announced',reason:'reviewed-untimed-next-reset'});
 assert.deepEqual(announcementTime(source.body,source.publishedAt,event),{resetAt:null});
 assert.equal(evidenceExcerpt(source.body,complete),source.excerpt);
 assert.equal(shouldCheckCandidate({url:event.sourceUrl,relay:{text:'Unrelated wording'}}),true);
 assert.equal(validateEvent(event),true);assert.equal(reclassifyEvents([event])[0].resetAt,null);
 for(const patch of [{author:'OpenAI'},{publishedAt:'2026-12-31T04:13:29Z'},{truncated:true}])assert.equal(classify(source.body,{...event,...patch}).state,'unconfirmed');
 assert.equal(classify(source.body+' Changed.',event).state,'unconfirmed');
 for(const patch of [{state:'started'},{state:'reported'},{resetAt:source.publishedAt},{resetAt:undefined},{eligiblePlans:['Pro']},{startedAt:source.publishedAt},{sourceTimezone:'PST'},{contentHash:'0'.repeat(64)},{provenance:'manual-primary'}])assert.throws(()=>validateEvent({...event,...patch}));
});
test('all nine language pages use exact source-version translations, and public status has no countdown',()=>{
 const all=records.filter(e=>Date.parse(e.publishedAt)<=Date.parse(verifiedAt));
 // Evidence timestamps are refreshed by collection, even for this same
 // announcement. Keep the historical publication cutoff, but evaluate the
 // status at the actual verification instant of the stored event.
 const checked=Date.parse(event.verifiedAt);
 assert.ok(Number.isFinite(checked));
 const p=syncPlatformState({codex:{}},all,checked).codex;
 assert.equal(p.latest.id,source.id);assert.equal(p.latestReset.id,source.id);assert.equal(p.lastReset.id,'2134413765903069224');
 assert.equal(assertTrackingSync({codex:p},all),true);
 assert.equal(p.reset.verifiedAt,event.verifiedAt);
 assertUntimedFreshness(p.reset,checked);
 const t=reviewedTranslation(event,null);
 assert.deepEqual(Object.keys(t.fullTexts),translationLanguages);
 for(const lang of ['en',...translationLanguages])assert.ok(indexableEventLanguage({...event,localized:t},lang),lang);
 for(const lang of translationLanguages)assert.equal(t.fullTexts[lang].split('\n\n').length,source.body.split('\n\n').length,lang);
 for(const patch of [{contentHash:'0'.repeat(64)},{fullText:source.body+' Changed.'},{excerpt:'Changed'},{truncated:true}])assert.equal(reviewedTranslation({...event,...patch},null),null);
});
test('scheduled collection recovers the reviewed URL missed by timelines without duplicating it',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'dec31-next-reset-collector-'));
 try{
  for(const part of ['src','scripts'])await cp(new URL('../'+part+'/',import.meta.url),join(dir,part),{recursive:true});
  await mkdir(join(dir,'data'));
  const old=records.filter(e=>['2138427656140116438','2117035794678546764','2138086935554113935','2134413765903069224'].includes(e.id));
  await writeFile(join(dir,'data/events.json'),JSON.stringify(old));
  await writeFile(join(dir,'data/platforms.json'),JSON.stringify({codex:{},claude:{}}));
  await writeFile(join(dir,'data/health.json'),JSON.stringify({lastSuccessAt:'2026-12-31T00:10:00Z'}));
  // First recover the reviewed URL despite a missing timeline entry;
  // subsequently rediscover and verify that same post thirty minutes later.
  // This executes the real collector against source-bound local responses,
  // including the timestamp mutation that originally broke post-collect CI.
  for(let i=0;i<2;i++){
   const checkTime=new Date(Date.parse(verifiedAt)+i*1800000).toISOString();
   const mock='const R=Date;globalThis.Date=class extends R{constructor(...a){super(...(a.length?a:['+JSON.stringify(checkTime)+']));}static now(){return R.parse('+JSON.stringify(checkTime)+');}};\nconst fixture='+JSON.stringify(fixture)+',source='+JSON.stringify(source)+',rediscovered='+JSON.stringify(i>0)+';\nglobalThis.fetch=async input=>{const u=new URL(input);if(u.pathname.includes("/profile/")){const a=u.pathname.split("/")[3];return Response.json({code:200,results:[rediscovered&&a==="thsottiaux"?fixture.relay:{id:"999",url:"https://x.com/"+a+"/status/999",author:{screen_name:a},text:"Hello world"}]});}if(u.hostname==="publish.twitter.com"&&u.searchParams.get("url")===source.sourceUrl)return Response.json(fixture.official);if(u.hostname==="api.fxtwitter.com"&&u.pathname.endsWith("/"+source.id))return Response.json({tweet:fixture.relay});throw Error("Unexpected fixture request "+u.hostname);};';
   await writeFile(join(dir,'mock.mjs'),mock);
   const run=spawnSync(process.execPath,['--import',pathToFileURL(join(dir,'mock.mjs')).href,join(dir,'scripts/collect.mjs')],{encoding:'utf8',timeout:15000,env:{...process.env,ENABLE_PAID_X_API:'false',COLLECT_POST_URLS:''}});
   assert.equal(run.status,0,run.stderr);
   const rows=JSON.parse(await readFile(join(dir,'data/events.json'),'utf8')).filter(e=>e.id===source.id);
   assert.equal(rows.length,1);assert.equal(rows[0].state,'announced');assert.equal(rows[0].resetAt,null);assert.equal(rows[0].provenance,'x-oembed+fxembed');assert.ok(validateEvent(rows[0]));
   assert.equal(rows[0].verifiedAt,checkTime);assert.equal(rows[0].contentHash,source.contentHash);
   const p=JSON.parse(await readFile(join(dir,'data/platforms.json'),'utf8')).codex;
   assert.equal(p.reset.state,'announced');assert.equal(p.reset.resetAt,null);assert.equal(p.latestReset.id,source.id);
   assert.equal(p.reset.verifiedAt,checkTime);assertUntimedFreshness(p.reset,Date.parse(checkTime));
  }
 }finally{await rm(dir,{recursive:true,force:true});}
});
