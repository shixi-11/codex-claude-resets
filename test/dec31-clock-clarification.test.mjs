import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dec31ClockClarification as post,dec31NextReset as parent,announcementTime} from '../src/announcement-time.mjs';
import {classify,reclassifyEvents,validateEvent,extractEmbed} from '../src/evidence.mjs';
import {shouldCheckCandidate} from '../src/x-relay.mjs';
import {syncPlatformState,latestResetRecord} from '../src/platform-state.mjs';
import {resetStatus} from '../src/reset-status.mjs';
import {reviewedTranslation,translationLanguages} from '../src/post-text.mjs';
import {eventStateLabel} from '../src/locales.mjs';
const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url)));
const ancestor=records.find(e=>e.id===parent.id);
const verifiedAt='2026-12-31T23:09:00.000Z';
const raw={id:post.id,author:post.author,platform:'codex',sourceUrl:post.sourceUrl,publishedAt:post.publishedAt,verifiedAt,kind:'signal',state:'unconfirmed',reason:'ambiguous',excerpt:post.body,fullText:post.body,truncated:false,provenance:'x-oembed',contentHash:post.contentHash,rulesVersion:'1.4.47'};
test('exact official 5pm PST announces the same cycle and the correct New Year Beijing time',()=>{
 const source=extractEmbed({url:post.sourceUrl,author_name:'Tibo',author_url:'https://x.com/thsottiaux',html:'<blockquote class="twitter-tweet"><p lang="en" dir="ltr">5pm PST</p>&mdash; Tibo (@thsottiaux) <a href="'+post.sourceUrl+'">December 31, 2026</a></blockquote>'},post.sourceUrl);
 assert.equal(source.text,post.body);
 assert.equal(createHash('sha256').update(source.text).digest('hex'),post.contentHash);
 assert.equal(new Date(Number((BigInt(post.id)>>22n)+1288834974657n)).toISOString(),post.publishedAt);
 const [e]=reclassifyEvents([raw,ancestor]);
 assert.equal(e.kind,'global');assert.equal(e.state,'announced');assert.equal(e.resetAt,'2027-01-01T01:00:00.000Z');
 assert.equal(e.resetContext.id,parent.id);assert.equal(e.resetContext.relation,'reviewed-sequence');
 assert.equal(e.resetContext.viaReplyId,undefined);assert.equal(e.eligiblePlans,undefined);assert.equal(e.startedAt,undefined);assert.ok(validateEvent(e));
 assert.deepEqual(announcementTime(post.body,post.publishedAt,e),post.schedule);
 assert.equal(shouldCheckCandidate({url:post.sourceUrl,relay:{text:'5pm PST'}}),true);
 const p=syncPlatformState({codex:{},claude:{}},[e,ancestor],Date.parse(verifiedAt));
 assert.equal(p.codex.latestReset.id,post.id);assert.equal(p.codex.lastReset,null);
 assert.equal(resetStatus(p.codex.reset,Date.parse(verifiedAt)).state,'announced');
 assert.equal(resetStatus(p.codex.reset,Date.parse(e.resetAt)+1000).state,'awaitingConfirmation');
 const completion={id:'synthetic',kind:'global',state:'reported',publishedAt:'2027-01-01T01:01:00Z',resetContext:e.resetContext};
 assert.equal(latestResetRecord([completion,e,ancestor]),completion);
 assert.deepEqual(Object.keys(reviewedTranslation(e,null).fullTexts),translationLanguages);
 assert.equal(eventStateLabel(e,'zh'),'同轮重置预告');
});
test('unrelated time, changed source, invalid or absent ancestry never promote',()=>{
 const [e]=reclassifyEvents([raw,ancestor]);
 for(const patch of [{fullText:'6pm PST'},{author:'OpenAI'},{id:'999'},{truncated:true},{publishedAt:'2026-12-31T22:10:15Z'},{resetContext:undefined},{resetContext:{...e.resetContext,contentHash:'0'.repeat(64)}}]){
  const v={...e,...patch};assert.notEqual(classify(v.fullText,v).state,'announced');
 }
 assert.equal(reclassifyEvents([raw])[0].state,'unconfirmed');
 assert.equal(reclassifyEvents([raw,{...ancestor,fullText:'changed'}])[0].state,'unconfirmed');
 for(const patch of [{resetAt:'2027-01-01T02:00:00Z'},{state:'started'},{state:'reported'},{eligiblePlans:['Pro']},{sourceTimezone:'PDT'},{timeKind:'deadline'},{resetContext:{...e.resetContext,viaReplyId:'1'}}])assert.throws(()=>validateEvent({...e,...patch}));
});
