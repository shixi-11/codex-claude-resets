import {isDec31NextResetSource,isDec31TomorrowReplySource,isDec31ClockClarificationSource} from './announcement-time.mjs';
import {createHash} from 'node:crypto';
import {collectionRequest} from './collection-request.mjs';
import {isDec29ResetAnnouncementSource} from './announcement-time.mjs';
import { parsePostUrl, classify, needsResetContext, isResetTiming, validResetContext, extractEmbed, reviewedResetAnnouncement, isReviewedResetSource, isDec26DailyResetReplySource, isDec28ResetStartSource, isDec30ResetRolloutSource, isDec31NoResetReplySource, isCacheAllowanceUpdate, decodeHtml } from './evidence.mjs';
const normalize=text=>text.replace(/https?:\/\/\S+/g,'').replace(/[’‘]/g,"'").replace(/(?:…|\.\.\.)\s*$/,'').replace(/\s+/g,' ').trim();
export function shouldCheckCandidate(candidate) {
 const text=candidate.relay?.raw_text?.text||candidate.relay?.text;
 const post=parsePostUrl(candidate.url);
 // Always recheck this reviewed identity, even if its text gains an exception.
 return isDec31ClockClarificationSource(post) || isDec31NextResetSource(post) || isDec31TomorrowReplySource(post) || isDec31NoResetReplySource(post) || isDec29ResetAnnouncementSource(post) || isDec28ResetStartSource(post) || isDec30ResetRolloutSource(post) || isReviewedResetSource(post) || isDec26DailyResetReplySource(post) || !text || /(?:…|\.\.\.)\s*$/.test(text) || /reset|usage|allowance|quota|limit|credit/i.test(text) || isCacheAllowanceUpdate(text.replace(/&amp;/g,'&')) || (post?.author.toLowerCase()==='thsottiaux' && needsResetContext(normalize(text),post));
}
export function timelineCandidates(payload,author){
 if(payload.code!==200||!Array.isArray(payload.results))throw new Error('Invalid relay timeline');
 const found=new Map();
 const visit=item=>{
  if(!item||typeof item!=='object')return;
  const post=parsePostUrl(item.url);
  if(post&&post.author.toLowerCase()===author.toLowerCase()&&item.author?.screen_name?.toLowerCase()===author.toLowerCase()&&String(item.id)===post.id&&!item.author.protected){found.set(post.id,{url:post.url,relay:item});}
  if(item.quote)visit(item.quote);
  if(item.status)visit(item.status);
  if(Array.isArray(item.thread))item.thread.forEach(visit);
 };
 payload.results.forEach(visit);
 return [...found.values()];
}

// Public relay profile/detail evidence pins these IDs, not an authenticated X API.
export const TIBO_ID='1953337039510003712';
export const CLAUDE_DEVS_ID='2024518793679294464';
export const OPENAI_ID='4398626122';
export const ANTHROPIC_AI_ID='1353836358901501952';
export const OPENAI_DEVS_ID='1633874951508721686';
export async function readAuthorTimeline(author,{budgetMs=18000,fetcher=fetch,now=Date.now,sleep=ms=>new Promise(r=>setTimeout(r,ms))}={}) {
 const endpoint=handle=>`https://api.fxtwitter.com/2/profile/${handle}/statuses?count=40&with_replies=1`;
 const original=endpoint(author);
 const pinnedId=author==='thsottiaux'?TIBO_ID:author==='ClaudeDevs'?CLAUDE_DEVS_ID:author==='OpenAI'?OPENAI_ID:author==='AnthropicAI'?ANTHROPIC_AI_ID:author==='OpenAIDevs'?OPENAI_DEVS_ID:null;
 const expectedHandle=author.toLowerCase();
 if(!pinnedId){
  const payload=await collectionRequest(original,{budgetMs,fetcher,now,sleep,retryStatuses:[404,429,500,502,503,504],maxAttempts:3,retryDelayMs:500});
  const posts=timelineCandidates(payload,author);if(!posts.length)throw Error('No matching author posts returned');
  return {posts,url:original};
 }
 const deadline=now()+budgetMs,attempts=[];let useId=false,lastError,handleServerFailures=0;
 for(let i=0;i<3;i++){
  const remaining=deadline-now();if(remaining<=0)break;
  const url=endpoint(useId?'id:'+pinnedId:author),attempt={url,ok:false};let retryAfter=null,emptyRecoverableHandle=false;attempts.push(attempt);
  try{
   const response=await fetcher(url,{headers:{'User-Agent':'CodexResetTracker/1.0 (public announcement monitoring)'},signal:AbortSignal.timeout(Math.max(1,Math.floor(remaining/(3-i))))});
   attempt.status=response.status;
   retryAfter=response.headers.get('retry-after');
   let payload;
   if(response.ok){payload=await response.json();if(payload?.code!==200){attempt.status=payload?.code;throw Error('Invalid relay timeline');}}
   else throw Error(`HTTP ${response.status}`);
   let posts=timelineCandidates(payload,author);
   if(!posts.length){
    // A valid but empty handle response is not coverage. These accounts'
    // known IDs may resolve within the same attempts and shared budget.
    emptyRecoverableHandle=['thsottiaux','ClaudeDevs'].includes(author)&&!useId;
    throw Error('No matching author posts returned');
   }
   if(useId){
    // Coverage requires own root posts; a matching quote inside
    // another author's timeline does not establish coverage.
    const roots=payload.results.flatMap(row=>Array.isArray(row.thread)?row.thread:row.status?[row.status]:[row]);
    const matching=roots.filter(row=>row.author?.screen_name?.toLowerCase()===expectedHandle&&String(row.author?.id)===pinnedId&&!row.author?.protected&&parsePostUrl(row.url)?.author.toLowerCase()===expectedHandle&&String(row.id)===parsePostUrl(row.url)?.id);
    if(!matching.length||roots.some(row=>(row.author?.screen_name?.toLowerCase()===expectedHandle&&String(row.author?.id)!==pinnedId)||(String(row.author?.id)===pinnedId&&row.author?.screen_name?.toLowerCase()!==expectedHandle)))throw Error('ID timeline identity mismatch');
    // Replies may include other authors as context rows. Never discover their
    // posts or their quotes as proof of this account's timeline coverage.
    posts=[...new Map(matching.map(row=>[row.id,{url:parsePostUrl(row.url).url,relay:row}])).values()];
   }
   if(now()>=deadline)throw Error('Request budget exhausted');
   attempt.ok=true;return {posts,url,attempts};
  }catch(error){
   lastError=error;attempt.error=error.message;
   const status=attempt.status;
   // Keep one handle retry for transient server errors. If both attempts
   // fail at the relay, try its existing numeric route once, without
   // changing the delay, request budget, or identity checks.
   if(!useId)handleServerFailures=[500,502,503,504].includes(status)?handleServerFailures+1:0;
   if(status===404||emptyRecoverableHandle||handleServerFailures>=2)useId=true;
   const retryable=emptyRecoverableHandle||[404,429,500,502,503,504].includes(status)||['TypeError','TimeoutError','AbortError'].includes(error.name);
   if(!retryable||i===2)break;
   const wait=retryAfter===null?Math.min(1500,500*2**i):/^\d+(?:\.\d+)?$/.test(retryAfter)?Number(retryAfter)*1000:Math.max(0,Date.parse(retryAfter)-now());
   // A server's Retry-After is authoritative: do not evade it by switching paths.
   if(!Number.isFinite(wait)||wait>1500)break;
   if(deadline-now()<=wait)break;
   await sleep(wait);
  }
 }
 const error=lastError||Error('Request budget exhausted');error.timelineAttempts=attempts;throw error;
}

// Community indexes can contain an entire archive. Bound fallback work per
// uncovered author, and never replace timeline evidence with a URL-only entry.
export function mergeDiscoveryCandidates(candidates,coveredAuthors=[]) {
 const covered=new Set(coveredAuthors.map(author=>author.toLowerCase()));
 const found=new Map(),counts=new Map();
 for(const candidate of candidates.filter(candidate=>!candidate.discoveryOnly)) {
  const post=parsePostUrl(candidate.url);if(!post)continue;
  const previous=found.get(post.id);
  found.set(post.id,{...candidate,...previous,...(candidate.relay&&!previous?.relay?{relay:candidate.relay}:{}),...(candidate.fullText&&!previous?.fullText?{fullText:candidate.fullText}:{})});
 }
 const fallback=candidates.filter(candidate=>candidate.discoveryOnly&&parsePostUrl(candidate.url)).sort((a,b)=>BigInt(parsePostUrl(a.url).id)>BigInt(parsePostUrl(b.url).id)?-1:1);
 for(const candidate of fallback) {
  const post=parsePostUrl(candidate.url),author=post.author.toLowerCase();
  if(found.has(post.id)||covered.has(author)||(counts.get(author)||0)>=40)continue;
  found.set(post.id,candidate);counts.set(author,(counts.get(author)||0)+1);
 }
 return [...found.values()];
}
export function corroborateRelay(official,relay){
 const post=parsePostUrl(relay?.url);
 if(!post||post.id!==official.id||post.author.toLowerCase()!==official.author.toLowerCase()||relay.author?.screen_name?.toLowerCase()!==official.author.toLowerCase()||String(relay.id)!==official.id||relay.author?.protected)throw new Error('Relay identity mismatch');
 const expected=Number((BigInt(post.id)>>22n)+1288834974657n);
 if(!Number.isFinite(relay.created_timestamp)||Math.abs(relay.created_timestamp*1000-expected)>1000)throw new Error('Relay timestamp mismatch');
 let text=relay.raw_text?.text||relay.text;
 if(typeof text!=='string'||text.length>20000||/(?:…|\.\.\.)\s*$/.test(text))throw new Error('Relay text incomplete');
 const prefix=normalize(official.text);let full=normalize(text);
 // Some raw_text responses HTML-encode ampersands. Decode once only when the
 // raw form fails the primary excerpt; identity, time and text checks still apply.
 if(!full.startsWith(prefix)){text=decodeHtml(text);full=normalize(text);}
 // Short complete posts can be corroborated only by exact text equality.
 if((prefix.length<24 && (official.truncated||full!==prefix))||!full.startsWith(prefix))throw new Error('Relay does not match official excerpt');
 return {...official,text,truncated:false,relayUrl:`https://api.fxtwitter.com/${post.author}/status/${post.id}`};
}

export function corroborateResetQuote(official,relay,quoteOfficial,verifiedAt) {
 const own=corroborateRelay(official,relay),quoted=relay?.quote,post=parsePostUrl(quoted?.url);
 if(!post||post.author.toLowerCase()!==own.author.toLowerCase()||post.id===own.id)throw new Error('Reset quote identity mismatch');
 const source=corroborateRelay(quoteOfficial,quoted);
 const classification=classify(source.text,source);
 const ownAt=Number((BigInt(own.id)>>22n)+1288834974657n),at=Number((BigInt(post.id)>>22n)+1288834974657n);
 if(classification.kind!=='global'||classification.state!=='announced'||ownAt<at||ownAt-at>48*3600000)throw new Error('Reset quote is not a recent announcement');
 return {id:source.id,author:source.author,sourceUrl:source.url,fullText:source.text,publishedAt:new Date(at).toISOString(),verifiedAt,truncated:false,provenance:quoteOfficial.truncated?'x-oembed+fxembed':'x-oembed',relation:'quote',relationProvenance:'fxembed'};
}

// Follow at most a completion -> timing reply -> reset-day signal chain.
// Fetch detail endpoints: timeline quotes can omit the quoted post's reply ID.
export async function resolveResetContext(official,request,verifiedAt,depth=0) {
 if(depth>1 || official.author.toLowerCase()!=='thsottiaux')throw new Error('Unsupported reset context chain');
 const relay=(await request(`https://api.fxtwitter.com/${official.author}/status/${official.id}`)).tweet;
 const own=corroborateRelay(official,relay);
 const reviewed=reviewedResetAnnouncement(own);
 if(reviewed && (relay.quote || relay.replying_to || relay.replying_to_status))throw new Error('Reviewed completion is no longer standalone');
 let parent=parsePostUrl(relay?.quote?.url),relation='quote';
 if(!parent){
  const reply=relay?.replying_to;
  parent=typeof reply==='object'&&reply?parsePostUrl(reply.url):parsePostUrl(`https://x.com/${reply}/status/${relay?.replying_to_status}`);
  relation='reply';
 }
 if(!parent && reviewed){parent=parsePostUrl(`https://x.com/${own.author}/status/${reviewed}`);relation='reviewed-sequence';}
 if(!parent || parent.author.toLowerCase()!==own.author.toLowerCase() || parent.id===own.id)throw new Error('No matching reset relation');
 const parentOfficial=extractEmbed(await request(`https://publish.twitter.com/oembed?url=${encodeURIComponent(parent.url)}&omit_script=true`),parent.url);
 const parentRelay=relation==='quote'?relay.quote:(await request(`https://api.fxtwitter.com/${parent.author}/status/${parent.id}`)).tweet;
 const source=corroborateRelay(parentOfficial,parentRelay);
 const at=new Date(Number((BigInt(parent.id)>>22n)+1288834974657n)).toISOString();
 const context={id:source.id,author:source.author,sourceUrl:source.url,fullText:source.text,publishedAt:at,verifiedAt,truncated:false,provenance:parentOfficial.truncated?'x-oembed+fxembed':'x-oembed',relation,relationProvenance:reviewed?'editorial-primary':'fxembed',contentHash:createHash('sha256').update(source.text).digest('hex')};
 if(isResetTiming(source.text))context.resetContext=await resolveResetContext(source,request,verifiedAt,depth+1);
 const ownAt=new Date(Number((BigInt(own.id)>>22n)+1288834974657n)).toISOString();
 if(!validResetContext(context,own.author,ownAt,{allowDaySignal:isResetTiming(own.text),allowBanked:['2116692529970311254','2117035794678546764'].includes(own.id) && reviewed==='2116405414921384099'}))throw new Error('Reset relation is not a recent announcement');
 return context;
}
