import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mkdtemp,mkdir,cp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {classify,validateEvent,reclassifyEvents,evidenceExcerpt,RULES_VERSION} from '../src/evidence.mjs';
import {shouldCheckCandidate} from '../src/x-relay.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {resetStatus,localResetTime} from '../src/reset-status.mjs';
import {assertTrackingSync} from '../src/tracking-audit.mjs';
import {reviewedTranslation,translationLanguages,indexableEventLanguage} from '../src/post-text.mjs';
const publishedAt='2026-12-30T01:37:03.827Z',verifiedAt='2026-12-30T02:01:00Z',resetAt='2026-12-30T02:00:00.000Z';
const fullText="OK. We're going, will be propagated by 6pm PST. Last one for a bit, make it count and happy holidays to you all.";
const raw={id:'2138086935554113935',author:'thsottiaux',platform:'codex',sourceUrl:'https://x.com/thsottiaux/status/2138086935554113935',publishedAt,verifiedAt,fullText,excerpt:evidenceExcerpt(fullText,{id:'2138086935554113935',author:'thsottiaux',publishedAt}),contentHash:'1ef63f98057be84ece25520a79bb48e9a5e9527d39bc1566c15ed171abdbff7a',truncated:false,provenance:'x-oembed',rulesVersion:RULES_VERSION};
const event={...raw,...classify(fullText,raw)};
test('exact fifth-round rollout is discoverable and carries deadline without claiming precise start, completion or scope',()=>{
 assert.equal(shouldCheckCandidate({url:raw.sourceUrl,relay:{text:raw.fullText}}),true);
 assert.equal(event.state,'started');assert.equal(event.resetAt,resetAt);assert.equal(event.timeKind,'deadline');assert.equal(event.startedAt,undefined);assert.equal(validateEvent(event),true);
 assert.equal(reclassifyEvents([event])[0].resetAt,resetAt);
 for(const patch of [{truncated:true},{id:'1'},{author:'OpenAI'},{publishedAt:'2026-12-30T01:37:04Z'}])assert.notEqual(classify(fullText,{...raw,...patch}).state,'started');
 assert.notEqual(classify(fullText+' maybe.',raw).state,'started');
 for(const patch of [{state:'reported'},{state:'announced'},{eligiblePlans:['Pro']},{startedAt:publishedAt},{resetAt:publishedAt},{contentHash:'0'.repeat(64)},{timeKind:'started'}])assert.throws(()=>validateEvent({...event,...patch}));
});
test('rollout shows deadline before and after time, but never countdown or completion',()=>{
 const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
 const prior=records.find(e=>e.id==='2137714741552595054'),last=records.find(e=>e.id==='2134413765903069224');assert.ok(prior&&last);
 for(const now of [Date.parse('2026-12-30T01:40:00Z'),Date.parse('2026-12-30T02:01:00Z')]){
  const all=[event,prior,last],p=syncPlatformState({codex:{}},all,now).codex;
  assert.equal(p.latestReset.id,event.id);assert.equal(p.lastReset.id,last.id);assert.equal(p.reset.state,'started');assert.equal(p.reset.resetAt,resetAt);assert.equal(p.reset.timeKind,'deadline');
  assert.deepEqual(resetStatus(p.reset,now),{state:'started',remainingMs:null,at:resetAt});
  assert.equal(assertTrackingSync({codex:p},all),true);
 }
 assert.match(localResetTime(resetAt,'en-US','Asia/Shanghai'),/Dec 30(?:, 2026)?,? 10:00 AM/);
 const localized={...event,localized:reviewedTranslation(event,null)};for(const lang of ['en',...translationLanguages])assert.ok(indexableEventLanguage(localized,lang),lang);
});

test('scheduled collector preserves exact rollout on repeated source reads, and production data includes it',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'fifth-rollout-collector-'));
 try{
  for(const part of ['src','scripts'])await cp(new URL('../'+part+'/',import.meta.url),join(dir,part),{recursive:true});
  await mkdir(join(dir,'data'));
  const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
  const prior=records.find(e=>e.id==='2137714741552595054'),stored=records.find(e=>e.id===raw.id);
  assert.ok(prior&&stored);assert.equal(stored.state,'started');assert.equal(stored.resetAt,resetAt);assert.equal(validateEvent(stored),true);
  const oldBank=records.find(e=>e.id==='2117035794678546764');assert.ok(oldBank);
  await writeFile(join(dir,'data/events.json'),JSON.stringify([prior,oldBank]));
  await writeFile(join(dir,'data/platforms.json'),JSON.stringify({codex:{},claude:{}}));
  await writeFile(join(dir,'data/health.json'),JSON.stringify({lastSuccessAt:'2026-12-30T01:20:00Z'}));
  const mock = `const RealDate=Date;globalThis.Date=class extends RealDate{constructor(...args){super(...(args.length?args:['${verifiedAt}']));}static now(){return RealDate.parse('${verifiedAt}');}};
  const fullText=${JSON.stringify(fullText)},sourceUrl=${JSON.stringify(raw.sourceUrl)};
  globalThis.fetch=async input=>{const u=new URL(input);
    if(u.pathname.includes('/profile/')){const a=u.pathname.split('/')[3];return Response.json({code:200,results:[a==='thsottiaux'?{id:'${raw.id}',url:sourceUrl,author:{screen_name:a},text:fullText}:{id:'999',url:'https://x.com/'+a+'/status/999',author:{screen_name:a},text:'Hello world'}]});}
    if(u.hostname==='publish.twitter.com'&&u.searchParams.get('url')===sourceUrl)return Response.json({url:sourceUrl,author_url:'https://x.com/thsottiaux',html:'<blockquote class="twitter-tweet"><p lang="en" dir="ltr">'+fullText.replace("'",'&#39;')+' <a href="https://t.co/y5lmYA8Vbw">https://t.co/y5lmYA8Vbw</a></p>&mdash; Tibo (@thsottiaux) <a href="'+sourceUrl+'">December 30, 2026</a></blockquote>'});
    throw Error('Unexpected request '+u.hostname);
  };`;
  await writeFile(join(dir,'mock.mjs'),mock);
  for(let i=0;i<2;i++){
   const r=spawnSync(process.execPath,['--import',pathToFileURL(join(dir,'mock.mjs')).href,join(dir,'scripts/collect.mjs')],{encoding:'utf8',timeout:15000,env:{...process.env,ENABLE_PAID_X_API:'false',COLLECT_POST_URLS:''}});
   assert.equal(r.status,0,r.stderr);
   const h=JSON.parse(await readFile(join(dir,'data/health.json'),'utf8'));assert.equal(h.platforms.codex.status,'ok',JSON.stringify(h.failedPosts));assert.equal(h.failedPosts.length,0);
   const records=JSON.parse(await readFile(join(dir,'data/events.json'),'utf8')).filter(e=>e.id===raw.id);
   assert.equal(records.length,1);assert.equal(records[0].state,'started');assert.equal(records[0].resetAt,resetAt);assert.equal(validateEvent(records[0]),true);
   const p=JSON.parse(await readFile(join(dir,'data/platforms.json'),'utf8')).codex;
   assert.equal(p.reset.state,'started');assert.equal(p.reset.resetAt,resetAt);assert.equal(p.reset.timeKind,'deadline');
  }
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('real client refresh accepts verified rollout deadline but rejects tampered timing and source',async()=>{
 // This historical client regression must retain its own as-of snapshot;
 // newer production evidence or the 24-hour freshness window cannot change it.
 const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'))
  .filter(e=>Date.parse(e.publishedAt)<=Date.parse(verifiedAt)).map(e=>e.id===raw.id?event:e);
 const platforms=syncPlatformState(JSON.parse(readFileSync(new URL('../data/platforms.json',import.meta.url),'utf8')),records,Date.parse(verifiedAt));
 const health=JSON.parse(readFileSync(new URL('../data/health.json',import.meta.url),'utf8'));
 assert.equal(platforms.codex.latestReset.id,raw.id);
 const original={document:globalThis.document,window:globalThis.window,fetch:globalThis.fetch,setInterval:globalThis.setInterval};
 const label={hidden:true,textContent:''},button={disabled:false};
 let data=structuredClone(platforms),dispatches=0,resolveInitial;
 const first=new Promise(r=>resolveInitial=r);
 const bootstrap=structuredClone(platforms);bootstrap.codex.reset={state:'unknown',resetAt:null};
 globalThis.document={querySelector(s){return s==='#page-data'?{textContent:JSON.stringify({lang:'en',platforms:bootstrap,events:[],health:{}})}:s==='[data-refresh]'?button:s==='[data-live-status]'?label:null;},addEventListener(){},hidden:false};
 globalThis.window={dispatchEvent(e){assert.equal(e.type,'reset-data-updated');dispatches++;resolveInitial();}};
 globalThis.fetch=async input=>{const p=new URL(input).pathname;return Response.json(p.endsWith('/platforms.json')?data:p.endsWith('/health.json')?health:records);};
 globalThis.setInterval=()=>0;
 try{
  const client=await import('../src/live-data.mjs?fifth-rollout-regression');
  // Auto-refresh on module load: allow it to settle, then prove actual client updated.
  await Promise.race([first,new Promise((_,reject)=>setTimeout(()=>reject(Error('client rejected valid rollout')),1000))]);
  assert.equal(client.pageData.platforms.codex.reset.state,'started');assert.equal(client.pageData.platforms.codex.reset.resetAt,resetAt);assert.equal(client.pageData.platforms.codex.reset.timeKind,'deadline');assert.equal(label.hidden,true);assert.equal(button.disabled,false);
  for(const bad of [{resetAt:publishedAt},{timeKind:'started'},{sourceUrl:'https://x.com/thsottiaux/status/2137714741552595054'},{verifiedAt:publishedAt},{publishedAt:verifiedAt}]){
   data=structuredClone(platforms);Object.assign(data.codex.reset,bad);await client.refreshLiveData();
   assert.equal(dispatches,1);assert.equal(label.hidden,false);assert.equal(client.pageData.platforms.codex.reset.resetAt,resetAt);
  }
 }finally{Object.assign(globalThis,original);}
});
