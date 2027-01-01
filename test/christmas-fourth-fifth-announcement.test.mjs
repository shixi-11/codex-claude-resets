import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {mkdtemp,mkdir,cp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {dec29ResetAnnouncements,announcementTime} from '../src/announcement-time.mjs';
import {classify,validateEvent,reclassifyEvents,evidenceExcerpt,RULES_VERSION} from '../src/evidence.mjs';
import {shouldCheckCandidate} from '../src/x-relay.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {resetStatus,localResetTime} from '../src/reset-status.mjs';
import {assertTrackingSync} from '../src/tracking-audit.mjs';
import {reviewedTranslation,translationLanguages,indexableEventLanguage} from '../src/post-text.mjs';
const time='2026-12-29T03:00:00Z';
const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
const lastGlobal=records.find(e=>e.id==='2134413765903069224');
const oldBank=records.find(e=>e.id==='2117035794678546764');
const events=dec29ResetAnnouncements.map(source=>{
 const raw={id:source.id,author:source.author,platform:'codex',sourceUrl:`https://x.com/${source.author}/status/${source.id}`,publishedAt:source.publishedAt,verifiedAt:time,fullText:source.body,excerpt:evidenceExcerpt(source.body,source),contentHash:createHash('sha256').update(source.body).digest('hex'),truncated:false,provenance:'x-oembed',rulesVersion:RULES_VERSION};
 return {...raw,...classify(raw.fullText,raw),...(announcementTime(raw.fullText,raw.publishedAt,raw)||{})};
});
const [fourth,fifth]=events;
test('exact fourth holiday deadline and fifth untimed notice cannot claim completion, timing or plan coverage beyond the official wording',()=>{
 for(const event of events){
  assert.equal(shouldCheckCandidate({url:event.sourceUrl,relay:{text:'replaced'}}),true);
  assert.equal(event.kind,'global');assert.equal(event.state,'announced');assert.equal(event.reason,'reviewed-holiday-reset-announcement');assert.equal(validateEvent(event),true);
  assert.equal(reclassifyEvents([event])[0].state,'announced');assert.equal(event.eligiblePlans,undefined);
  for(const patch of [{truncated:true},{id:'1'},{author:'OpenAI'},{publishedAt:'2026-12-29T00:00:00.000Z'}])assert.notEqual(classify(event.fullText,{...event,...patch}).state,'announced');
  assert.notEqual(classify(event.fullText+' maybe.',event).state,'announced');assert.equal(announcementTime(event.fullText+' maybe.',event.publishedAt,event),null);
  for(const patch of [{state:'reported'},{state:'started'},{eligiblePlans:['Pro']},{contentHash:'0'.repeat(64)},{nextResetNotice:'tomorrow-eod'},{startedAt:fourth.resetAt},{fullText:event.fullText+' maybe.'}])assert.throws(()=>validateEvent({...event,...patch}));
  const localized={...event,localized:reviewedTranslation(event,null)};assert.deepEqual(Object.keys(localized.localized.texts),translationLanguages);
  for(const lang of ['en',...translationLanguages])assert.ok(indexableEventLanguage(localized,lang),lang);
 }
 assert.equal(fourth.resetAt,'2026-12-29T00:00:00.000Z');assert.equal(fourth.timeKind,'deadline');assert.match(localResetTime(fourth.resetAt,'en-US','Asia/Shanghai'),/Dec 29(?:, 2026)?,? 08:00 AM/);
 for(const key of ['resetAt','sourceTimezone','timeBasis','timeKind','approximate','deadlineText'])assert.equal(fifth[key],undefined);
 for(const patch of [{resetAt:fourth.resetAt},{sourceTimezone:'PST'},{deadlineText:'tomorrow'},{timeKind:'deadline'},{approximate:true}])assert.throws(()=>validateEvent({...fifth,...patch}));
 const prior={...fourth,verifiedAt:'2026-12-28T23:10:00Z'};
 const before=syncPlatformState({codex:{}},[prior,lastGlobal],Date.parse('2026-12-28T23:20:00Z')).codex;
 assert.equal(resetStatus(before.reset,Date.parse('2026-12-28T23:20:00Z')).state,'announced');
 assert.equal(resetStatus(before.reset,Date.parse('2026-12-29T00:01:00Z')).state,'awaitingConfirmation');
 assert.ok(lastGlobal);const all=[fourth,fifth,lastGlobal];const p=syncPlatformState({codex:{}},all,Date.parse(time)).codex;
 assert.equal(p.latestReset.id,fifth.id);assert.equal(p.lastReset.id,lastGlobal.id);assert.equal(resetStatus(p.reset,Date.parse(time)).state,'announcedUntimed');assert.equal(p.reset.resetAt,null);assert.equal(assertTrackingSync({codex:p},all),true);
 assert.equal(resetStatus(p.reset,Date.parse(time)+3*3600000+1).state,'unknown');assert.equal(p.latestReset.state,'announced');
});
test('scheduled collector stores both exact announcements without turning elapsed deadlines or later remarks into completion',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'holiday-collector-'));
 try{
  for(const part of ['src','scripts'])await cp(new URL('../'+part+'/',import.meta.url),join(dir,part),{recursive:true});
  await mkdir(join(dir,'data'));assert.ok(oldBank);assert.ok(lastGlobal);
  await writeFile(join(dir,'data/events.json'),JSON.stringify([oldBank,lastGlobal]));await writeFile(join(dir,'data/platforms.json'),JSON.stringify({codex:{},claude:{}}));await writeFile(join(dir,'data/health.json'),JSON.stringify({lastSuccessAt:'2026-12-28T16:46:22.846Z'}));
  await writeFile(join(dir,'mock.mjs'),`const RealDate=Date;globalThis.Date=class extends RealDate{constructor(...args){super(...(args.length?args:['${time}']));}static now(){return RealDate.parse('${time}');}};const posts=${JSON.stringify(dec29ResetAnnouncements)};
    globalThis.fetch=async input=>{const u=new URL(input);if(u.pathname.includes('/profile/')){const a=u.pathname.split('/')[3];return Response.json({code:200,results:a==='thsottiaux'?posts.map(p=>({id:p.id,url:'https://x.com/'+a+'/status/'+p.id,author:{screen_name:a},text:p.body})):[{id:'999',url:'https://x.com/'+a+'/status/999',author:{screen_name:a},text:'Hello world'}]});}
    if(u.hostname==='publish.twitter.com'){const p=posts.find(p=>u.searchParams.get('url')==='https://x.com/'+p.author+'/status/'+p.id);if(p){const url='https://x.com/'+p.author+'/status/'+p.id;return Response.json({url,author_url:'https://x.com/'+p.author,html:'<blockquote class="twitter-tweet"><p lang="en" dir="ltr">'+p.body+'</p>&mdash; Tibo (@thsottiaux) <a href="'+url+'">December 29, 2026</a></blockquote>'})}}
    throw Error('Unexpected request '+u.hostname);};`);
  for(let i=0;i<2;i++){
   const r=spawnSync(process.execPath,['--import',pathToFileURL(join(dir,'mock.mjs')).href,join(dir,'scripts/collect.mjs')],{encoding:'utf8',timeout:15000,env:{...process.env,ENABLE_PAID_X_API:'false',COLLECT_POST_URLS:''}});assert.equal(r.status,0,r.stderr);
   const h=JSON.parse(await readFile(join(dir,'data/health.json'),'utf8'));assert.equal(h.platforms.codex.status,'ok',JSON.stringify(h.failedPosts));
   const stored=JSON.parse(await readFile(join(dir,'data/events.json'),'utf8'));for(const e of events){const matches=stored.filter(x=>x.id===e.id);assert.equal(matches.length,1);assert.equal(matches[0].state,'announced');assert.equal(matches[0].resetAt,e.resetAt);assert.equal(validateEvent(matches[0]),true);}
   const p=JSON.parse(await readFile(join(dir,'data/platforms.json'),'utf8')).codex;assert.equal(p.latestReset.id,fifth.id);assert.equal(p.reset.resetAt,null);assert.equal(p.lastReset.id,lastGlobal.id);
  }
 }finally{await rm(dir,{recursive:true,force:true});}
});
