import {dec31NextReset,dec31TomorrowReply,dec31ClockClarification} from '../src/announcement-time.mjs';
import {assertTrackingSync} from '../src/tracking-audit.mjs';
import {refreshTopicHeat} from './topic-heat-refresh.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { announcementTime } from '../src/announcement-time.mjs';
import { readAuthorTimeline, timelineCandidates, mergeDiscoveryCandidates, corroborateRelay, resolveResetContext, shouldCheckCandidate } from '../src/x-relay.mjs';
import {collectionRequest} from '../src/collection-request.mjs';
import { jan1FullReset, ALLOWED_AUTHORS, reclassifyEvents, RULES_VERSION, parsePostUrl, extractEmbed, classify, evidenceExcerpt, mergeEvents, postPlatform, needsResetContext, validateEvent } from '../src/evidence.mjs';

import {syncPlatformState} from '../src/platform-state.mjs';

const root = new URL('../', import.meta.url);
const now = new Date().toISOString();
const existing = JSON.parse(await readFile(new URL('data/events.json', root), 'utf8'));
const previousHealth = JSON.parse(await readFile(new URL('data/health.json', root), 'utf8'));
const health = { ...previousHealth, lastAttemptAt: now, sources: [], failedPosts: [], status: 'degraded', mode: 'community-discovery' };
const fresh = [];
const rejected = new Set();
const platformChecks = Object.fromEntries(['codex','claude'].map(id=>[id,{lastAttemptAt:now, status:'degraded', checked:0, failed:0, discovered:0, authors:[], lastSuccessAt:previousHealth.platforms?.[id]?.lastSuccessAt || null}]));
const collectionDeadline=Date.now()+120000;
const request = (url, headers = {}, format = 'json') => collectionRequest(url,{headers,format,budgetMs:Math.min(18000,collectionDeadline-Date.now())});

let candidates = (process.env.COLLECT_POST_URLS||'').split(',').filter(Boolean).map(url=>{const post=parsePostUrl(url.trim());if(!post)throw new Error('Invalid explicit post URL');return {url:post.url};});
// Reviewed primary URL missing during a relay outage. Verify normally; this is
// an explicit recovery, not timeline coverage. Keep retrying until stored.
if(!existing.some(event=>event.id==='2117035794678546764'&&event.state==='reported'))candidates.push({url:'https://x.com/thsottiaux/status/2117035794678546764'});
// Recover the exact reviewed subsequent announcement if timeline discovery misses it.
if(existing.some(event=>event.id==='2138427656140116438')&&!existing.some(event=>event.id===dec31NextReset.id&&event.state==='announced'&&event.contentHash===dec31NextReset.contentHash))candidates.push({url:dec31NextReset.sourceUrl});
// Recover the exact clarification if it is absent. Existing complete
// official evidence is reclassified against the reviewed ancestor below.
if(Date.now()>=Date.parse(dec31TomorrowReply.publishedAt)&&existing.some(event=>event.id===dec31NextReset.id&&event.contentHash===dec31NextReset.contentHash)&&!existing.some(event=>event.id===dec31TomorrowReply.id&&event.contentHash===dec31TomorrowReply.contentHash&&!event.truncated))candidates.push({url:dec31TomorrowReply.sourceUrl});
if(Date.now()>=Date.parse(dec31ClockClarification.publishedAt)&&existing.some(event=>event.id===dec31NextReset.id&&event.contentHash===dec31NextReset.contentHash)&&!existing.some(event=>event.id===dec31ClockClarification.id&&event.contentHash===dec31ClockClarification.contentHash&&!event.truncated))candidates.push({url:dec31ClockClarification.sourceUrl});
// Recover the reviewed New Year report when a timeline omits it.
if(Date.now()>=Date.parse(jan1FullReset.publishedAt)&&existing.some(event=>event.id===dec31ClockClarification.id&&event.contentHash===dec31ClockClarification.contentHash&&!event.truncated)&&!existing.some(event=>event.id===jan1FullReset.id&&event.contentHash===jan1FullReset.contentHash&&!event.truncated))candidates.push({url:jan1FullReset.sourceUrl});
let scanCompleted = false;
try {
  if (process.env.X_BEARER_TOKEN && process.env.ENABLE_PAID_X_API === 'true') {
    health.mode = 'x-api';
    const headers = { Authorization: `Bearer ${process.env.X_BEARER_TOKEN}` };
    for (const author of ALLOWED_AUTHORS) {
      try {
        const user = await request(`https://api.x.com/2/users/by/username/${author}`, headers);
        const timeline = await request(`https://api.x.com/2/users/${user.data.id}/tweets?max_results=40&tweet.fields=created_at,note_tweet`, headers);
        candidates.push(...(timeline.data || []).map(post => ({id:post.id,url:`https://x.com/${author}/status/${post.id}`,fullText:post.note_tweet?.text || post.text})));
        health.sources.push({name:`@${author} timeline via X API`,author,platform:postPlatform(author),ok:true});
      } catch(error) { health.sources.push({name:`@${author} timeline via X API`,author,platform:postPlatform(author),ok:false,error:error.message}); }
    }
    health.discoveryAt = now;
  } else {
    // Poll each author's actual timeline through a public relay. Official X
    // embeds independently check identities and visible text below.
    for(const author of ALLOWED_AUTHORS){
      const url=`https://api.fxtwitter.com/2/profile/${author}/statuses?count=40&with_replies=1`;
      try{
        // FxEmbed can transiently return an empty-timeline 404 for existing
        // accounts. Retry only these monitored timelines, inside the same
        // request/collection budgets; never treat an empty response as coverage.
        const result=await readAuthorTimeline(author,{budgetMs:Math.min(18000,collectionDeadline-Date.now())});
        const posts=result.posts;
        candidates.push(...posts);health.sources.push({name:`@${author} timeline via FxEmbed`,url:result.url,author,platform:postPlatform(author),ok:true,candidates:posts.length,...(result.attempts?{attempts:result.attempts}:{})});
      }catch(error){health.sources.push({name:`@${author} timeline via FxEmbed`,url,author,platform:postPlatform(author),ok:false,error:error.message,...(error.timelineAttempts?{attempts:error.timelineAttempts}:{})});}
    }
    health.mode=candidates.length?'profile-relay':'community-discovery';
    // Independent public pages are discovery indexes only. Never accept their classifications or text as evidence.
    // Reserve time to verify known URLs (including a relay detail lookup for
    // incomplete evidence). Optional indexes share the same cutoff.
    const retained=existing.filter(event=>event.truncated&&Date.parse(event.publishedAt)>Date.now()-14*86400000);
    const discoveryDeadline=collectionDeadline-(candidates.length||retained.length?36000:0);
    const primaryIds=new Set([...candidates,...retained.map(event=>({url:event.sourceUrl}))]
      .filter(candidate=>!candidate.relay&&!candidate.discoveryOnly).map(candidate=>parsePostUrl(candidate.url)?.id));
    const discover=(url,format)=>collectionRequest(url,{format,budgetMs:Math.min(5000,discoveryDeadline-Date.now())});
    for (const source of [
      { name: 'Codex Reset Monitor · discovery only', url: 'https://codexreset.org/' },
      { name: 'Codex Resets · discovery only', url: 'https://codex-resets.com/' },
      { name: 'Reset Radar · Claude link discovery only', url: 'https://www.resetradar.com/data/events.json' },
    ]) {
      if(health.sources.filter(source=>source.name.endsWith('timeline via FxEmbed')&&source.ok).length===ALLOWED_AUTHORS.length)break;
      try {
        const html = await discover(source.url,'text');
        const urls = [...new Set(html.match(/https:\/\/(?:x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+/g) || [])].filter(url => parsePostUrl(url));
        if (!urls.length) throw new Error('No allowed source links');
        candidates.push(...urls.map(url => ({ url, discoveryOnly:true })));
        health.sources.push({ ...source, ok: true, candidates: urls.length });
      } catch (error) { health.sources.push({ ...source, ok: false, error: error.message.slice(0, 100) }); }
    }
    if (!health.sources.some(source => source.ok && source.candidates > 0)) {
      const url='https://www.codexrunway.com/api/status.json';
      const name='CodexRunway · discovery only';
      try {
        const feed=await discover(url,'json');
        const checked=Date.parse(feed.lastSuccessfulCheckAt);
        if (!Array.isArray(feed.events) || !Number.isFinite(checked) || Date.now() - checked > 3 * 3600000 || checked > Date.now() + 300000) throw new Error('Fallback discovery is stale');
        const urls=[...new Set(JSON.stringify(feed).match(/https:\/\/(?:x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+/g) || [])].filter(url=>parsePostUrl(url));
        if (!urls.length) throw new Error('No allowed source links');
        candidates.push(...urls.map(url=>({url,discoveryOnly:true})));
        health.sources.push({name,url,ok:true,candidates:urls.length});
      } catch(error) {
        // Discovery is optional. Still verify explicit URLs and retry recent
        // incomplete evidence, without advancing any full-coverage timestamp.
        health.sources.push({name,url,ok:false,error:error.message.slice(0,100)});
      }
    }
    candidates=mergeDiscoveryCandidates(candidates,health.sources.filter(source=>source.author&&source.ok).map(source=>source.author));
    for(const event of retained)if(!candidates.some(post=>parsePostUrl(post.url)?.id===event.id))candidates.push({url:event.sourceUrl});
    const sorted = [...new Map(candidates.map(post => [parsePostUrl(post.url).id, post])).values()].sort((a,b) => {const x=parsePostUrl(a.url).id,y=parsePostUrl(b.url).id;return Number(primaryIds.has(y))-Number(primaryIds.has(x))||(x===y?0:BigInt(x)>BigInt(y)?-1:1);});
    candidates = sorted; // Do not let busy accounts crowd out another author's posts.
    health.discoveryAt = now;
  }
  let verified = 0;
  let failed = 0;
  const checkCandidate = async candidate => {
    const post = parsePostUrl(candidate.url);
    if (!post) return;
    const check = platformChecks[postPlatform(post.author)];
    check.discovered++;
    if(!shouldCheckCandidate(candidate))return;
    // Snowflake creation time comes from the verified post ID, never from the discovery feed.
    const publishedAt = new Date(Number((BigInt(post.id) >> 22n) + 1288834974657n)).toISOString();
    if (Date.parse(publishedAt) > Date.now() + 300000) return;
    try {
      let source = candidate.fullText
        ? { ...post, text: candidate.fullText, truncated: /(?:…|\.\.\.)\s*$/.test(candidate.fullText) }
        : extractEmbed(await request(`https://publish.twitter.com/oembed?url=${encodeURIComponent(post.url)}&omit_script=true`), post.url);
      let provenance=candidate.fullText?'x-api':'x-oembed';
      if(source.truncated){
        try{
          const relay=candidate.relay||(await request(`https://api.fxtwitter.com/${post.author}/status/${post.id}`)).tweet;
          source=corroborateRelay(source,relay);provenance='x-oembed+fxembed';
        }catch{/* Keep incomplete official evidence unconfirmed. */}
      }
      verified++; check.checked++;
      let resetContext;
      if(needsResetContext(source.text,source)&&!source.truncated) {
        try {
          resetContext=await resolveResetContext(source,request,now);
        }catch(error){
          failed++;check.failed++;(health.failedPosts||=[]).push({url:post.url,error:`Reset context: ${error.message}`.slice(0,120)});
          const previous=existing.find(event=>event.id===post.id&&event.fullText===source.text&&!event.truncated);
          resetContext=previous?.resetContext;
        }
      }
      const classification = classify(source.text, {...source,publishedAt,resetContext});
      if (classification.kind === 'other') { if(!source.truncated)rejected.add(post.id); return; }
      const schedule = classification.kind==='global' && classification.state==='announced' ? announcementTime(source.text,publishedAt,source) : classification.reason==='reviewed-reset-rollout'?Object.fromEntries(['resetAt','sourceTimezone','approximate','timeBasis','timeKind'].map(key=>[key,classification[key]])):null;
      const eligiblePlans=classification.kind==='banked'&&!source.truncated&&/for all Plus, Pro and Business users/i.test(source.text)&&!/not for all Plus/i.test(source.text)?['Plus','Pro','Business']:null;
      const event = { id: post.id, kind: classification.kind, state: classification.state, reason: classification.reason, author: post.author, platform:postPlatform(post.author), sourceUrl: post.url, publishedAt, verifiedAt: now, excerpt: evidenceExcerpt(source.text,source), ...(!source.truncated?{fullText:source.text}:{}), truncated: source.truncated, provenance, ...(resetContext?{resetContext}:{}), ...(source.relayUrl?{relayUrl:source.relayUrl}:{}), ...(eligiblePlans?{eligiblePlans}:{}), rulesVersion: RULES_VERSION, contentHash: createHash('sha256').update(source.text).digest('hex'), ...(schedule||{}), ...(classification.startedAt?{startedAt:classification.startedAt}:{}) };
      validateEvent(event); // Isolate failures before strict batch merge.
      fresh.push(event);
    } catch (error) { failed++; check.failed++;(health.failedPosts||=[]).push({url:post.url,error:error.message.slice(0,120)}); }
  }
  scanCompleted = true;
  for(let offset=0;offset<candidates.length;offset+=4){
    if(Date.now()>=collectionDeadline){scanCompleted=false;health.sources.push({name:'Collection budget',ok:false,error:'Two-minute collection budget exhausted; remaining candidates deferred'});break;}
    await Promise.all(candidates.slice(offset,offset+4).map(checkCandidate));
  }
  health.sources.push({ name: health.mode === 'x-api' ? 'X official API' : 'X official embed', url: 'https://publish.twitter.com/', ok: failed === 0 && verified > 0, checked: verified, failed });

} catch (error) {
  health.sources.push({ name: 'Announcement discovery', ok: false, error: error.message.replace(/https?:\/\/\S+/g, '[url]').slice(0, 160) });
}

for(const [id,check] of Object.entries(platformChecks)) {
  const sources = health.sources.filter(source=>source.platform===id && source.author);
  check.authors = sources.map(({author,ok})=>({author,ok}));
  const covered = ALLOWED_AUTHORS.filter(author=>postPlatform(author)===id).every(author=>sources.some(source=>source.author===author&&source.ok));
  check.status = scanCompleted && covered && check.failed===0 ? 'ok' : 'degraded';
  if(check.status==='ok')check.lastSuccessAt=now;
}
health.platforms=platformChecks;
health.status=Object.values(platformChecks).every(check=>check.status==='ok')?'ok':'degraded';
if(health.status==='ok')health.lastSuccessAt=now;
const merged = reclassifyEvents(mergeEvents(existing.filter(event=>!rejected.has(event.id)), fresh));
const platformFile = new URL('data/platforms.json',root);
const platforms = JSON.parse(await readFile(platformFile,'utf8'));
syncPlatformState(platforms, merged);
assertTrackingSync(platforms, merged);
for(const [key,platform] of Object.entries(platforms)){
 platform.discoveryMode=health.mode;
 platform.trackingState=platformChecks[key].status==='ok'?'timeline-checked':'partial-coverage';
}
await writeFile(platformFile,JSON.stringify(platforms,null,2)+'\n');
await writeFile(new URL('data/events.json', root), JSON.stringify(merged, null, 2) + '\n');
await writeFile(new URL('data/health.json', root), JSON.stringify(health, null, 2) + '\n');
console.log(JSON.stringify({ status: health.status, records: merged.length, checked: fresh.length, lastSuccessAt: health.lastSuccessAt }));
// Keep the last-known-good website publishable. Health is rendered to visitors; no false green status.

try{const heat=await refreshTopicHeat(root,request);console.log(JSON.stringify({topicHeat:"updated",observedAt:heat.observedAt}));}catch(error){console.warn("Topic views retained from last successful check: "+error.message);}
