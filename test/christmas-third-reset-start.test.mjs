import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,mkdir,cp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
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
 assert.match(localResetTime(source.startedAt,'en-US','Asia/Shanghai'),/Dec 28(?:, 2026)?,? 08:00 AM/);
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

test('historical initiation remains recorded when the current 24-hour status expires',()=>{
 const expiration=Date.parse(source.publishedAt)+86400000;
 const before=syncPlatformState({codex:{}},[event],expiration-1).codex;
 assert.equal(before.reset.state,'started');assert.equal(before.latestReset.id,event.id);
 const at=syncPlatformState({codex:{}},[event],expiration).codex;
 assert.deepEqual(at.reset,{state:'unknown',resetAt:null});
 assert.equal(at.latestReset.id,event.id);assert.equal(at.latestReset.state,'started');
 assert.equal(at.latestReset.startedAt,source.startedAt);assert.equal(at.lastReset,null);
 assert.equal(validateEvent(at.latestReset),true);
});

test('scheduled collector persists exact initiation and refreshes verified coverage on repeat reads',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'dec28-start-collector-'));
 try{
  for(const part of ['src','scripts'])await cp(new URL('../'+part+'/',import.meta.url),join(dir,part),{recursive:true});
  await mkdir(join(dir,'data'));
  const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
  const oldBank=records.find(e=>e.id==='2117035794678546764');
  const previous=records.find(e=>e.id==='2136995950824673692');
  await writeFile(join(dir,'data/events.json'),JSON.stringify([previous,oldBank]));
  await writeFile(join(dir,'data/platforms.json'),JSON.stringify({codex:{},claude:{}}));
  await writeFile(join(dir,'data/health.json'),JSON.stringify({lastSuccessAt:'2026-12-27T23:48:00Z'}));
  await writeFile(join(dir,'mock.mjs'),`
    const RealDate=Date;globalThis.Date=class extends RealDate{constructor(...args){super(...(args.length?args:['${time}']));}static now(){return RealDate.parse('${time}');}};
    globalThis.fetch=async input=>{const u=new URL(input);
      if(u.pathname.includes('/profile/')){
        const author=u.pathname.split('/')[3];
        return Response.json({code:200,results:[author==='thsottiaux'?{id:'${source.id}',url:'${raw.sourceUrl}',author:{screen_name:author},text:${JSON.stringify(source.body)}}:{id:'999',url:'https://x.com/'+author+'/status/999',author:{screen_name:author},text:'Hello world'}]});
      }
      if(u.hostname==='publish.twitter.com'&&u.searchParams.get('url')==='${raw.sourceUrl}')return Response.json({url:'${raw.sourceUrl}',author_url:'https://twitter.com/thsottiaux',html:'<blockquote class="twitter-tweet"><p lang="en" dir="ltr">${source.body}</p>&mdash; Tibo (@thsottiaux) <a href="https://twitter.com/thsottiaux/status/${source.id}">December 28, 2026</a></blockquote>'});
      throw Error('Unexpected request '+u.hostname);
    };
  `);
  for(let i=0;i<2;i++){
   const r=spawnSync(process.execPath,['--import',pathToFileURL(join(dir,'mock.mjs')).href,join(dir,'scripts/collect.mjs')],{encoding:'utf8',timeout:15000,env:{...process.env,ENABLE_PAID_X_API:'false',COLLECT_POST_URLS:''}});
   assert.equal(r.status,0,r.stderr);
   const h=JSON.parse(await readFile(join(dir,'data/health.json'),'utf8'));
   assert.equal(h.platforms.codex.status,'ok',JSON.stringify(h.failedPosts));
   assert.equal(h.failedPosts.length,0);
   const stored=JSON.parse(await readFile(join(dir,'data/events.json'),'utf8')).filter(e=>e.id===source.id);
   assert.equal(stored.length,1);assert.equal(stored[0].startedAt,source.startedAt);assert.equal(validateEvent(stored[0]),true);
   assert.equal(stored[0].state,'started');assert.notEqual(stored[0].state,'reported');
   const p=JSON.parse(await readFile(join(dir,'data/platforms.json'),'utf8')).codex;
   assert.equal(p.reset.state,'started');assert.equal(p.reset.resetAt,source.startedAt);
  }
 }finally{await rm(dir,{recursive:true,force:true});}
});
