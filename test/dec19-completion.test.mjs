import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {classify,evidenceExcerpt,mergeEvents,reclassifyEvents,validateEvent,RULES_VERSION} from '../src/evidence.mjs';
import {shouldCheckCandidate} from '../src/x-relay.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {reviewedTranslation,translationLanguages} from '../src/post-text.mjs';
const records=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url)));
const previous=records.find(x=>x.id==='2134162240869916889');
const body='Back to 100%. What will you do this weekend?';
const e={id:'2134413765903069224',author:'thsottiaux',publishedAt:'2026-12-19T22:21:11.938Z',sourceUrl:'https://x.com/thsottiaux/status/2134413765903069224',resetContext:{...previous,relation:'quote',relationProvenance:'x-web'}};
test('keywordless completion is fetched and confirms only its verified original quote',()=>{
 assert.equal(shouldCheckCandidate({url:e.sourceUrl,relay:{text:body+' https://t.co/gjEoQM5ZWq'}}),true);
 assert.equal(evidenceExcerpt(body,e),'Back to 100%.');
 assert.deepEqual(classify(body,e),{kind:'global',state:'reported',reason:'reviewed-dec19-completion'});
 assert.equal(classify(body+' https://t.co/gjEoQM5ZWq',{...e,resetContext:{...e.resetContext,relationProvenance:'fxembed'}}).state,'reported');
 for(const patch of [{id:'2134413765903069225'},{author:'OpenAIDevs'},{truncated:true},{publishedAt:'2026-12-19T22:22:11.938Z'},{resetContext:null},{resetContext:{...e.resetContext,id:'other'}},{resetContext:{...e.resetContext,fullText:'Global reset landing by EOD PST time.'}},{resetContext:{...e.resetContext,relation:'reply'}},{resetContext:{...e.resetContext,relationProvenance:'unverified'}}]){
  assert.notEqual(classify(body,{...e,...patch}).state,'reported');
 }
 for(const changed of [body+' Correction.',body+' https://t.co/other'])assert.notEqual(classify(changed,e).state,'reported');
});
test('saved completion closes deadline without inventing reset time or scope, and renders translations',()=>{
 const done=records.find(x=>x.id===e.id);
 assert.ok(done);
 assert.equal(validateEvent(done),true);
 assert.equal(done.contentHash,createHash('sha256').update(body).digest('hex'));
 // Reclassification advances only the rule-version marker on this historical source.
 assert.deepEqual(reclassifyEvents([done]),[{...done,rulesVersion:RULES_VERSION}]);
 const before=syncPlatformState({codex:{}},[previous],Date.parse('2026-12-19T22:30Z')).codex;
 const after=syncPlatformState({codex:{}},[done,previous],Date.parse('2026-12-19T22:30Z')).codex;
 assert.equal(before.reset.state,'announced');
 assert.equal(after.reset.state,'completed');
 assert.equal(after.lastReset.id,done.id);
 assert.equal(after.reset.resetAt,null);
 assert.equal(done.eligiblePlans,undefined);
 assert.equal(done.nextResetNotice,undefined);
 assert.deepEqual(Object.keys(reviewedTranslation(done).texts),translationLanguages);
 for(const p of [{resetAt:done.publishedAt},{eligiblePlans:['Pro']},{nextResetNotice:'tomorrow-eod'},{contentHash:'0'.repeat(64)}])assert.throws(()=>validateEvent({...done,...p}));
});

// Keep the ordering in this fixture independent of live collector refreshes.
const reviewedCompletion={
 ...records.find(x=>x.id===e.id),
 verifiedAt:'2026-12-21T04:30:00.000Z',
};
function completionWithoutContext(fullText,verifiedAt='2026-12-21T04:31:00.000Z'){
 const {resetContext,...base}=reviewedCompletion;
 return {...base,kind:'signal',state:'unconfirmed',reason:'ambiguous',verifiedAt,fullText,contentHash:createHash('sha256').update(fullText).digest('hex')};
}

test('newer matching completion without quote context preserves the verified record',()=>{
 const fresh=completionWithoutContext(body+' https://t.co/gjEoQM5ZWq');
 assert.deepEqual(mergeEvents([reviewedCompletion],[fresh]),[reviewedCompletion]);
});

test('newer changed wording without context cannot inherit confirmation',()=>{
 const changed=completionWithoutContext(body+' Correction.');
 assert.deepEqual(mergeEvents([reviewedCompletion],[changed]),[changed]);
});

test('older changed wording cannot replace the verified completion',()=>{
 const stale=completionWithoutContext(body+' Correction.','2026-12-21T04:00:00.000Z');
 assert.deepEqual(mergeEvents([reviewedCompletion],[stale]),[reviewedCompletion]);
});
