import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {classify, reclassifyEvents} from '../src/evidence.mjs';

const id = '2133960985832759588';
const author = 'OpenAI';
const fullText = 'To use live video, start a voice conversation in ChatGPT on iOS or Android and tap the video icon in the top right.\n\nOnce the session has started, you can have a conversation with ChatGPT about anything your camera sees.\n\nTurning on video won’t use up your allowance any faster for Plus, Pro, and Business users.';
const legacy = {id, author, fullText, truncated:false, kind:'signal', state:'unconfirmed', reason:'ambiguous'};
const events = JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url), 'utf8'));

test('OpenAI mobile live video tutorial is not reset evidence', () => {
  assert.equal(createHash('sha256').update(fullText).digest('hex'),'edcb36e0e67b6dd579d1d41118e32ab5b0dcfc5ba30d40e7f22d2133e2943051');
  assert.equal(classify(fullText,legacy).kind,'other');
  assert.deepEqual(reclassifyEvents([legacy]),[]);
  assert.ok(!events.some(event=>event.id===id));
});

test('video language does not discard an actual quota announcement', () => {
  assert.notEqual(classify(fullText+' We will reset Codex usage for all users tomorrow.',legacy).kind,'other');
  assert.notEqual(classify('Turning on video will use up your allowance faster.',{author}).kind,'other');
  const announced = events.find(event=>event.id==='2134162240869916889');
  assert.deepEqual([announced.kind,announced.state,announced.timeKind,announced.resetAt],
    ['global','announced','deadline','2026-12-20T00:00:00.000Z']);
});
