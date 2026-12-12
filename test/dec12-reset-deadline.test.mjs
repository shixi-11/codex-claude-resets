import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {classify,reclassifyEvents,validateEvent} from '../src/evidence.mjs';
import {syncPlatformState} from '../src/platform-state.mjs';
import {resetStatus} from '../src/reset-status.mjs';

test('reviewed December 12 reset announcement is a deadline, not a completion or eligibility claim',()=>{
 const events=JSON.parse(readFileSync(new URL('../data/events.json',import.meta.url),'utf8'));
 const original=events.find(ev=>ev.id==='2131494304573215049');
 assert.ok(original);
 assert.ok(validateEvent(original));
 assert.deepEqual(reclassifyEvents([original]),[original]);
 assert.equal(original.timeKind,'deadline');
 assert.equal(original.resetAt,'2026-12-12T04:00:00.000Z');
 assert.equal(original.eligiblePlans,undefined);
 for (const opts of [{truncated:true},{author:'OpenAI'},{id:'2131494304573215048'}]){
  assert.notEqual(classify(original.fullText,{...original,...opts}).reason,'reviewed-reset-deadline');
 }
 const before=Date.parse('2026-12-12T03:59:59Z');
 const platform=syncPlatformState({codex:{}},events,before).codex;
 assert.notEqual(platform.lastReset?.id,original.id);
 assert.equal(platform.reset.sourceUrl,original.sourceUrl);
 assert.equal(resetStatus(platform.reset,before).state,'announced');
 assert.equal(resetStatus(platform.reset,before+2000).state,'awaitingConfirmation');
});
