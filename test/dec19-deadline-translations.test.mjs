import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewedTranslation,postText,translationLanguages} from '../src/post-text.mjs';
const source={id:'2134162240869916889',author:'thsottiaux',contentHash:'aff1e34041da8c3295d1df064bd33f355e3e28963346cf03b9c8e81ee0085955',excerpt:'Reset landing tomorrow by 4pm PST.',fullText:'OK fine. Reset landing tomorrow by 4pm PST. Merry GPT-6.3 Astra.',state:'announced',timeKind:'deadline'};
test('Dec 19 deadline translation does not imply a reschedule or a completed reset',()=>{
 const cached={...source,texts:{zh:'重置落地时间改为明天'},fullTexts:{zh:'重置落地时间改为明天'}};
 const localized=reviewedTranslation(source,cached);
 assert.deepEqual(Object.keys(localized.texts),translationLanguages);
 assert.deepEqual(Object.keys(localized.fullTexts),translationLanguages);
 assert.equal(localized.texts.zh,'重置最迟将于明天下午 4 点（太平洋标准时间）生效。');
 assert.match(postText({...source,localized},'zh'),/最迟将于/);
 assert.doesNotMatch(postText({...source,localized},'zh'),/改为|已生效/);
 assert.match(localized.texts.es,/a más tardar.*4 p. m./);
 assert.match(postText({...source,localized},'en'),/Reset landing tomorrow by 4pm PST/);
 assert.equal(source.state,'announced');
 assert.equal(source.timeKind,'deadline');
});
test('Dec 19 reviewed wording requires the exact author, ID and source version',()=>{
 for(const change of [{id:'123'},{author:'OpenAI'},{contentHash:'0'.repeat(64)},{excerpt:'Changed'},{fullText:source.fullText+' Correction.'}])assert.equal(reviewedTranslation({...source,...change}),null);
});
