import {dec31NextReset,isDec31NextResetSource,isDec31NextReset,dec31TomorrowReply,isDec31TomorrowReply,dec31ClockClarification,isDec31ClockClarification} from './announcement-time.mjs';
import {announcementTime,isBeforeTenPacificDeadline,isMidnightPacificDeadline,shortGlobalReset, shortResetDeadline, shortBeforeTodayDeadline,dec25SecondReset,isDec25SecondReset,dec25SecondResetHash,dec27PlusCompletionNext,isDec27PlusCompletionNext,isDec29ResetAnnouncementSource,reviewedDec29ResetAnnouncement} from './announcement-time.mjs';
// Reviewed original: a public quota reset deadline, not confirmation or plan scope.
const dec12AnnouncementId = '2131494304573215049';
const dec12AnnouncementBody = "Fun fact, 3X usage for GPT-6.3 Astra means that the resets hit 3X harder 👀 Another fun fact, today is OpenAI's 11th birthday. It's December 11. Tweet went out at 11:11. Two reasons to celebrate. Reset lands by 8pm PST. Enjoy.";
const dec12CompletionId = '2131602423676641488';
const dec12CompletionBody = 'Happy GPT-6.3 Astra day. Reset landed.';
const isDec12Completion = (text, {id,author}={}) => id===dec12CompletionId && author?.toLowerCase()==='thsottiaux' && (text===dec12CompletionBody || text===dec12CompletionBody+' https://t.co/OX5wriCWkq');
// The short completion has no reset keyword. Accept only this exact post and the
// confirmed quote of the original deadline, not similar posts or a new rollout.
export const dec19Completion = {
  id:'2134413765903069224', author:'thsottiaux', publishedAt:'2026-12-19T22:21:11.938Z',
  body:'Back to 100%. What will you do this weekend?',
  quoteSuffix:' https://t.co/gjEoQM5ZWq',
  bodyHash:'fd8f3d17639db7b2b568ab54d749c46da2afe76c3a236a66a5376965a653e7ed', quoteBodyHash:'9d9564bda5cebbb153d120ec9278924a12fe7ec4ca0bef7e114004d2f5b64abe',
  announcementId:'2134162240869916889',
  announcementBody:'OK fine. Reset landing tomorrow by 4pm PST. Merry GPT-6.3 Astra.',
  announcementHash:'aff1e34041da8c3295d1df064bd33f355e3e28963346cf03b9c8e81ee0085955',
};
const isDec19Completion = (text,{id,author}={}) =>
  id===dec19Completion.id && author?.toLowerCase()===dec19Completion.author &&
  (text===dec19Completion.body || text===dec19Completion.body+dec19Completion.quoteSuffix);
// Verified X reply thread: the proposal and response to a user calling it a joke.
// They are related commentary, not a scheduled reset, completion, or credit grant.
export const dec26DailyResetReplies = [
 {
  "id": "2136713824992731588",
  "author": "thsottiaux",
  "publishedAt": "2026-12-26T06:40:48.758Z",
  "body": "How about I reset every single day for a few days. Also, merry Christmas Chubby.",
  "contentHash": "767d9d2eef3aa2d99a3b93a0547462371671eec3b9f61d6caa05a4aebd4a3ff4"
 },
 {
  "id": "2136714611739308541",
  "author": "thsottiaux",
  "publishedAt": "2026-12-26T06:43:56.333Z",
  "body": "Watch me",
  "contentHash": "f02427df986eb4eec31ae108d868ae685e3592cc36ff49f1a4d9583c76d8fab4"
 }
];
export const isDec26DailyResetReplySource = source => source?.author?.toLowerCase()==='thsottiaux' && dec26DailyResetReplies.some(post=>post.id===source.id);
export const reviewedDec26DailyResetReply = (text,source={}) => !source.truncated && isDec26DailyResetReplySource(source) ? dec26DailyResetReplies.find(post=>post.id===source.id && post.publishedAt===source.publishedAt && post.body===text) : undefined;
// Exact official reply to the Dec 26 “It is time” post: progress estimate,
 // not a completion or a new reset deadline.
export const dec26ResetProgress={id:'2136950577896870018',author:'thsottiaux',publishedAt:'2026-12-26T22:21:35.049Z',body:'Give it 15 mins, should be all set',contentHash:'04d6a5e861df5b16f187e4f5f1b5b926aa40485cbb4acab03eb772a5200e55ad'};
export const isDec26ResetProgress=(text,{id,author='',publishedAt,truncated=false}={})=>!truncated&&id===dec26ResetProgress.id&&author.toLowerCase()===dec26ResetProgress.author&&publishedAt===dec26ResetProgress.publishedAt&&text===dec26ResetProgress.body;
// Verified primary post: explicit rollout initiation, not full completion or eligibility.
export const dec28ResetStart={id:'2137338978378641753',author:'thsottiaux',publishedAt:'2026-12-28T00:04:56.940Z',body:'At 4pm PST today, something was pressed. It takes 10-15 minutes for the world to notice.',contentHash:'e67c4b4aa518d369aef5d36f5f837d1ee51ae1e9160d0a880ec1cfcce869ee87',startedAt:'2026-12-28T00:00:00.000Z'};
export const isDec28ResetStartSource=source=>source?.id===dec28ResetStart.id&&source.author?.toLowerCase()===dec28ResetStart.author;
export const isDec28ResetStart=(text,source={})=>!source.truncated&&isDec28ResetStartSource(source)&&source.publishedAt===dec28ResetStart.publishedAt&&text===dec28ResetStart.body;
// Exact primary rollout notice; the stated time is a propagation deadline,
// not a precise initiation instant or a confirmation of any account's receipt.
export const dec30ResetRollout={"id":"2138086935554113935","author":"thsottiaux","publishedAt":"2026-12-30T01:37:03.827Z","body":"OK. We're going, will be propagated by 6pm PST. Last one for a bit, make it count and happy holidays to you all.","excerpt":"OK. We're going, will be propagated by 6pm PST.","contentHash":"1ef63f98057be84ece25520a79bb48e9a5e9527d39bc1566c15ed171abdbff7a","schedule":{"resetAt":"2026-12-30T02:00:00.000Z","sourceTimezone":"PST","approximate":false,"timeBasis":"literal-source-offset","timeKind":"deadline"}};
export const isDec30ResetRolloutSource=source=>source?.id===dec30ResetRollout.id&&source.author?.toLowerCase()===dec30ResetRollout.author;
export const isDec30ResetRollout=(text,source={})=>!source.truncated&&isDec30ResetRolloutSource(source)&&source.publishedAt===dec30ResetRollout.publishedAt&&text===dec30ResetRollout.body;
// Verified short reply to Tim Jayas's speculation of another reset (parent
// 2138402112426164726). This is an informational denial, not a reset
// announcement, completion, cancellation of the previous rollout, or a
// specific calendar day in any assumed timezone.
export const dec31NoResetReply={id:'2138427656140116438',author:'thsottiaux',publishedAt:'2026-12-31T00:10:57.945Z',body:'Not today, not today',contentHash:'bd9b7c4349b7e9442d30152d6fc7149a9820b1cfe0a253c5c7f42e3d80a2ed60'};
export const isDec31NoResetReplySource=source=>source?.id===dec31NoResetReply.id&&source.author?.toLowerCase()===dec31NoResetReply.author;
export const isDec31NoResetReply=(text,source={})=>!source.truncated&&isDec31NoResetReplySource(source)&&source.publishedAt===dec31NoResetReply.publishedAt&&text===dec31NoResetReply.body;
// Tibo's New Year post explicitly offers a full reset and quotes the 5pm PST
// clarification (2138759663550452084, verified via public status detail).
// The timestamp is the publication, not an exact execution time or account scope.
export const jan1FullReset={id:'2138805081932001443',author:'thsottiaux',sourceUrl:'https://x.com/thsottiaux/status/2138805081932001443',publishedAt:'2027-01-01T01:10:43.266Z',body:'Happy new year to everyone in Europe and Asia. And soon to the rest of the world. Here is to an amazing 2027 ahead of us. Enjoy a full usage reset to start the year in style.',excerpt:'Enjoy a full usage reset to start the year in style.',contentHash:'33166649c89b941f0b4904b52acadf73da3f1d6fbe257b3b153b9227af4176eb'};
export const isJan1FullReset=(text,source={})=>!source.truncated&&source.id===jan1FullReset.id&&source.author?.toLowerCase()===jan1FullReset.author&&source.publishedAt===jan1FullReset.publishedAt&&text===jan1FullReset.body;
export const RULES_VERSION = '1.4.48';
export const ALLOWED_AUTHORS = ['thsottiaux', 'OpenAIDevs', 'OpenAI', 'ClaudeDevs', 'AnthropicAI', 'claudeai'];
export const postPlatform = author => ['claudedevs','anthropicai','claudeai'].includes(author.toLowerCase()) ? 'claude' : 'codex';

export function parsePostUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !['x.com', 'twitter.com', 'www.x.com', 'www.twitter.com'].includes(url.hostname)) return null;
    const match = url.pathname.match(/^\/([A-Za-z0-9_]+)\/status\/(\d+)\/?$/);
    if (!match || !ALLOWED_AUTHORS.some(author => author.toLowerCase() === match[1].toLowerCase())) return null;
    return { id: match[2], author: match[1], url: `https://x.com/${match[1]}/status/${match[2]}` };
  } catch { return null; }
}

export function decodeHtml(text) {
  return text.replace(/&#(x[0-9a-f]+|\d+);/gi, (_, code) => {
    const n = code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : Number(code);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
  }).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
}

// Reviewed in its primary reply context: embedding X in Codex is product
// communication, not a new reset. The exact embed body binds the shortlink
// expansion to the link label verified on X and in the relay URL facet.
const productCommentary = {
  id: '2119308687676432672', author: 'thsottiaux',
  text: 'We hesitated to embed x.com into the codex app to make sense of the resets, but decided against it.',
  embedBody: 'We hesitated to embed <a href="https://t.co/TnRNoyTR5X">https://t.co/TnRNoyTR5X</a> into the codex app to make sense of the resets, but decided against it.',
};
const isProductCommentarySource = source => source.id===productCommentary.id && source.author?.toLowerCase()===productCommentary.author;

export function extractEmbed(embed, requestedUrl) {
  const post = parsePostUrl(requestedUrl);
  if (!post || typeof embed?.html !== 'string') throw new Error('Invalid embed');
  const author = new URL(embed.author_url);
  if (!['x.com', 'twitter.com'].includes(author.hostname) || author.pathname.replace(/\//g, '').toLowerCase() !== post.author.toLowerCase()) throw new Error('Author mismatch');
  const embeddedPost = parsePostUrl(embed.url);
  if (!embeddedPost || embeddedPost.id !== post.id || embeddedPost.author.toLowerCase() !== post.author.toLowerCase()) throw new Error('Post mismatch');
  const body = embed.html.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1];
  if (!body) throw new Error('Missing post text');
  let text = decodeHtml(body.replace(/<br\s*\/?\s*>/gi, '\n').replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, '').replace(/<[^>]*>/g, '')).trim();
  if (isProductCommentarySource(post) && body===productCommentary.embedBody) text=productCommentary.text;
  // Keep this exact verified quote link, without treating the first cycle as
  // the second reset's context. A different link is not the reviewed version.
  if (post.id===dec25SecondReset.id&&post.author.toLowerCase()===dec25SecondReset.author&&text===dec25SecondReset.body) {
    const url=dec25SecondReset.quoteSuffix.trim();
    if(body===dec25SecondReset.body+` <a href="${url}">${url}</a>`)text+=dec25SecondReset.quoteSuffix;
    else if(body!==dec25SecondReset.body)throw new Error('Second reset embed wording or quote changed');
  }
  if (!text) throw new Error('Empty post');
  return { ...post, text, truncated: /(?:…|\.\.\.)\s*$/.test(text) };
}

// This subscriber cache guarantee changes the cost of resuming a conversation.
// Generic API cache duration, performance and adoption posts remain unrelated.
export const isCacheAllowanceUpdate = text => /\blogged in users across Codex & Work\b/i.test(text) && /\bwe keep cache forever\b/i.test(text) && /\byou don['’]t have any penalty for coming back to an old conversation\b/i.test(text) && /\bguaranteed to hit the cache\b/i.test(text);

// Relevance is separate from evidence strength. "Usage" alone may mean adoption.
export function isRelevant(text, {author = ''} = {}) {
  const value = text.replace(/[’‘]/g, "'");
  const reset = /\breset(?:s|ting|ing|ed)?\b/i.test(value);
  if (reset && /\b(?:password|router|device|factory|conversation|context|settings)\s+reset|\breset\s+(?:your |the )?(?:password|router|device|context|settings)\b/i.test(value) && !/quota|usage|allowance|weekly|5.hour|banked/i.test(value)) return false;
  // A request is not an official announcement. Author identity alone cannot
  // place an unscoped reply (for example a T3 Connect reset) in the quota feed.
  if (reset && /\b(?:I|we)\s+(?:(?:really|also|just)\s+)*(?:demand|want|need|request|could use|would like)\b[^.!?]{0,80}\bresets?\b/i.test(value) && !/\b(?:codex|claude|usage|quotas?|allowance|banked|credits?|weekly|5.hour|5h)\b/i.test(value)) return false;
  if (reset && (author.toLowerCase()==='thsottiaux' || /codex|claude|usage|limits?|quotas?|allowance|banked|credits?|all users|everyone|\b(?:Pro|Max|Plus|Team|Business)\b/i.test(value))) return true;
  // Effective usage a subscriber gets is allowance efficiency, not product adoption.
  if (/\b(?:codex|chatgpt work)\b/i.test(value) && /\b(?:increase[sd]?|improv(?:e[sd]?|ing))\s+(?:the\s+)?effective usage you get\b/i.test(value)) return true;
  if (isCacheAllowanceUpdate(value)) return true;
  // API analytics observes existing limits; viewing them is not a quota change.
  // Strip only observational phrases in a dashboard announcement. Any other
  // allowance subject or change wording still goes through the normal guards.
  let quotaText = value;
  if (/\bAPI\b/i.test(value) && /\b(?:dashboard|analytics)\b/i.test(value) &&
      !/\b(?:reset\w*|increas\w*|decreas\w*|doubl\w*|tripl\w*|rais\w*|reduc\w*|lower\w*|higher|lift\w*|remov\w*|chang\w*|grant\w*|credit\w*|restor\w*|replenish\w*|unlimited|extra|more|less)\b|\b\d+(?:\.\d+)?(?:x|%)/i.test(value)) {
    quotaText = value.replace(/\b(?:check|monitor|track|view|inspect)\s+(?:(?:your|the|current)\s+)*(?:(?:usage|rate|weekly|daily|subscription)\s+(?:limits?|quotas?|allowance)|quotas?|allowance|weekly usage)\b/gi, '');
  }
  // The mobile camera tutorial says video consumption is unchanged. Only
  // ignore that clause; any independent quota change still qualifies.
  if (author.toLowerCase()==='openai') {
    quotaText = quotaText.replace(/\bTurning on video won['’]t use up your allowance any faster\b/gi, '');
  }
  return /\b(?:usage|rate|weekly|daily|5.hour|5h|subscription)\s+(?:limits?|quotas?|allowance|allocation)\b|\b(?:weekly|subscription)\s+usage\b|\busage\b.{0,60}\b(?:subscription|allocation|allowance)\b|\b(?:quota|allowance)\b|\b(?:codex|claude(?: code)?)(?:'s)?\s+(?:(?:weekly|usage|rate)\s+)?limits?\b|\b(?:usage consumption|usage optimizations)\b/i.test(quotaText);
}

// Match the verified earlier announcement exactly, including the reviewed
// two-hop relationship. This is editorial-primary, not a direct same-author
// reply. A changed or unverified ancestor cannot establish the same cycle.
export function validDec31TomorrowContext(context) {
 return !!context && context.truncated===false && isDec31NextReset(context.fullText,context) &&
  context.sourceUrl===dec31NextReset.sourceUrl && context.contentHash===dec31NextReset.contentHash &&
  ['x-oembed','x-oembed+fxembed','x-api'].includes(context.provenance) &&
  Number.isFinite(Date.parse(context.verifiedAt)) && Date.parse(context.verifiedAt)>=Date.parse(context.publishedAt) &&
  context.relation==='reviewed-sequence' && context.relationProvenance==='editorial-primary' &&
  context.viaReplyId===dec31TomorrowReply.viaReplyId && context.viaReplyAuthor===dec31TomorrowReply.viaReplyAuthor &&
  context.resetContext===undefined;
}
function dec31TomorrowContext(events,event) {
 const parent=events.find(row=>row.id===dec31TomorrowReply.announcementId);
 // A previously verified embedded ancestor can survive the history being
 // temporarily unavailable, but cannot override a changed stored ancestor.
 if(!parent)return validDec31TomorrowContext(event.resetContext)?event.resetContext:undefined;
 try {validateEvent(parent);} catch {return undefined;}
 if(parent.reason!=='reviewed-untimed-next-reset')return undefined;
 const {id,author,sourceUrl,fullText,publishedAt,verifiedAt,truncated,provenance,contentHash}=parent;
 const context={id,author,sourceUrl,fullText,publishedAt,verifiedAt,truncated,provenance,contentHash,
  relation:'reviewed-sequence',relationProvenance:'editorial-primary',
  viaReplyId:dec31TomorrowReply.viaReplyId,viaReplyAuthor:dec31TomorrowReply.viaReplyAuthor};
 return validDec31TomorrowContext(context)?context:undefined;
}

// Standalone 5pm PST has no reply relation. Bind the same cycle only to the
// exact reviewed preceding announcement; the primary embed and public detail
// independently verify the short post, while sequence is editorial context.
export function validDec31ClockContext(context) {
 return !!context && context.truncated===false && isDec31NextReset(context.fullText,context) &&
  context.sourceUrl===dec31NextReset.sourceUrl && context.contentHash===dec31NextReset.contentHash &&
  ['x-oembed','x-oembed+fxembed','x-api'].includes(context.provenance) &&
  Number.isFinite(Date.parse(context.verifiedAt)) && Date.parse(context.verifiedAt)>=Date.parse(context.publishedAt) &&
  context.relation==='reviewed-sequence' && context.relationProvenance==='editorial-primary' &&
  context.viaReplyId===undefined && context.viaReplyAuthor===undefined && context.resetContext===undefined;
}
function dec31ClockContext(events,event) {
 const parent=events.find(row=>row.id===dec31ClockClarification.announcementId);
 if(!parent)return validDec31ClockContext(event.resetContext)?event.resetContext:undefined;
 try {validateEvent(parent);} catch {return undefined;}
 if(parent.reason!=='reviewed-untimed-next-reset')return undefined;
 const {id,author,sourceUrl,fullText,publishedAt,verifiedAt,truncated,provenance,contentHash}=parent;
 const context={id,author,sourceUrl,fullText,publishedAt,verifiedAt,truncated,provenance,contentHash,
  relation:'reviewed-sequence',relationProvenance:'editorial-primary'};
 return validDec31ClockContext(context)?context:undefined;
}
// Re-evaluate complete stored evidence when rules change, even if it drops out of timelines.
// Incomplete records cannot be deleted on the strength of an excerpt alone.
export function reclassifyEvents(events) {
  return events.flatMap(event => {
    if (!event.fullText || event.truncated) return [event];
    if(event.id===dec31TomorrowReply.id){
      // Only derive the link for the exact stored full official wording. Do
      // not inherit the link if the post is edited or the ancestor is invalid.
      const exact=isDec31TomorrowReply(event.fullText,event)&&event.sourceUrl===dec31TomorrowReply.sourceUrl&&event.contentHash===dec31TomorrowReply.contentHash&&event.excerpt===dec31TomorrowReply.excerpt&&['x-oembed','x-oembed+fxembed','x-api'].includes(event.provenance);
      const context=exact?dec31TomorrowContext(events,event):undefined;
      const {resetContext,...record}=event;
      event={...record,...(context?{resetContext:context}:{})};
    }
    if(event.id===dec31ClockClarification.id){
      const exact=isDec31ClockClarification(event.fullText,event)&&event.sourceUrl===dec31ClockClarification.sourceUrl&&event.contentHash===dec31ClockClarification.contentHash&&event.excerpt===dec31ClockClarification.excerpt&&['x-oembed','x-oembed+fxembed','x-api'].includes(event.provenance);
      const context=exact?dec31ClockContext(events,event):undefined;
      const {resetContext,...record}=event;
      event={...record,...(context?{resetContext:context}:{})};
    }
    const result = classify(event.fullText, event);
    if (result.kind === 'other') return [];
    const {resetAt, approximate, sourceTimezone, timeBasis, timeKind, deadlineText, nextResetNotice, startedAt, ...record} = event;
    return [{...record, ...result, rulesVersion: RULES_VERSION,
      ...(result.reason==='reviewed-second-reset-deadline'?{excerpt:dec25SecondReset.excerpt}:result.reason==='reviewed-plus-completion-next-deadline'?{excerpt:dec27PlusCompletionNext.excerpt}:result.reason==='reviewed-untimed-next-reset'?{excerpt:dec31NextReset.excerpt}:{}),
      ...(result.kind==='global' && result.state==='announced' ? (announcementTime(event.fullText,event.publishedAt,event)||(resetAt?{resetAt,approximate,sourceTimezone,timeBasis,timeKind}:{})) : {})}];
  });
}

// Conservative by design: incomplete, quoted, negative or conditional claims need review.
export const isResetTiming = text => isBeforeTenPacificDeadline(text) || isMidnightPacificDeadline(text) || /^Landing (?:within the next [1-9]\d? hours|sometime today by EOD PST)[.!]?$/i.test(text.trim());
// A reviewed independent post is not a reply. Pin its identity and exact text;
// unrelated standalone "Done" posts must not inherit a nearby reset announcement.
export const isReviewedResetSource = source => ['2111566005684289735','2116692529970311254','2117035794678546764'].includes(source?.id) && source.author?.toLowerCase()==='thsottiaux';
export const reviewedResetAnnouncement = ({text='',...source}={}) => source.author?.toLowerCase()==='thsottiaux' ? (source.id==='2111566005684289735' && text.trim()==='Done' ? '2111492738025959922' : ((source.id==='2116692529970311254' && text.trim()==='Banked 1/2') || (source.id==='2117035794678546764' && text.trim()==='Day 28/ Banked 2/2')) ? '2116405414921384099' : null) : null;
// Keywordless propagation is meaningful only through a verified reset quote/reply.
export const isLinkedPropagation = text => /^It is (?:all|fully) propagated[.!](?:\s+Enjoy some mad codexing tomorrow[.!])?(?:\s+Fun week ahead(?: too)?[.!])?$/i.test(text.trim());
// A single official quote can close one cycle and announce the next.
export const isResetCompletionAndNext = text => /^Took a while longer to propagate, but all done\. Tomorrow, we reset again\. Will just say that it will (?:be by|by by) EOD and not a specific time to give a little more flexibility\.$/i.test(text.replace(/\s+/g,' ').trim());
export const needsResetContext = (text,source={}) => isDec19Completion(text,source) || isDec12Completion(text,source) || isResetCompletionAndNext(text) || isResetTiming(text) || isLinkedPropagation(text) || /^(?:What would you like with your side of reset\?\s+It's done[.!]?|Done and dusted[.!]?|And it's done\. See you tomorrow for some good news\.)$/i.test(text.replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim()) || !!reviewedResetAnnouncement({...source,text});
// Relay raw text retains a trailing media shortlink removed by the official embed.
const resetDaySignal = text => /^(?:The reports of my reset button being lost are greatly exaggerated\s+)?Day \d+\/\s*(?:Reset|Le limit reset|Rest (?:and|&) reset)[.!]?$/i.test(text.replace(/\s+https:\/\/t\.co\/[A-Za-z0-9]+\s*$/,'').trim());
export function validResetContext(context,author,publishedAt,{allowDaySignal=false,allowBanked=false,depth=0}={}) {
  if(depth>1)return false;
  const post=parsePostUrl(context?.sourceUrl),gap=Date.parse(publishedAt)-Date.parse(context?.publishedAt);
  if(!(post && post.id===context.id && post.author.toLowerCase()===author.toLowerCase() && context.author?.toLowerCase()===author.toLowerCase() && !context.truncated && ['x-oembed','x-oembed+fxembed','x-api'].includes(context.provenance) && /^[0-9a-f]{64}$/.test(context.contentHash||'') && Number.isFinite(Date.parse(context.verifiedAt)) && gap>=0 && gap<=48*3600000))return false;
  if(allowDaySignal && author.toLowerCase()==='thsottiaux' && resetDaySignal(context.fullText||'') && !context.resetContext)return true;
  if(isResetTiming(context.fullText||''))return author.toLowerCase()==='thsottiaux' && validResetContext(context.resetContext,author,context.publishedAt,{allowDaySignal:true,depth:depth+1});
  const result=classify(context.fullText||'',{id:context.id,author:context.author,publishedAt:context.publishedAt});
  return (allowBanked ? (result.kind==='banked' && result.reason==='explicit-bank-announcement') : result.kind==='global') && result.state==='announced';
}
// Independently reviewed official one-time manual reset grant. The deadline is
// a redemption cutoff, never a global reset instant or proof of account use.
export const manualResetGrant = {"id": "2120275296637321476", "author": "ClaudeDevs", "sourceUrl": "https://x.com/ClaudeDevs/status/2120275296637321476", "publishedAt": "2026-11-10T21:59:58.185Z", "contentHash": "cbc827f7ed501e02460819e2e6a33e2d8ee3bd9b4e2590162b5fcf4f3ece6208", "fullText": "We've given all Pro, Max, Ultra, and Team users one free full reset, across all models and limits. Use it anytime before December 10 at 2:00PM PT.\n\nWe recently fixed a few small issues that used more limits than intended, and the Fable resets didn't do much for those of you who'd already hit your weekly limits for all models. While these issues didn't affect everyone, we want to make up for the trouble.\n\nYou'll find it in Settings > Usage, or at https://t.co/5YRzheAZyQ.", "endsAt": "2026-12-10T22:00:00Z"};
export const isManualResetGrant = event => event?.id===manualResetGrant.id && event.author?.toLowerCase()===manualResetGrant.author.toLowerCase() && event.fullText===manualResetGrant.fullText && !event.truncated;
// Activation is not proof of receipt by every account or a global reset.
export const bankedActivation = {"id": "2120999993079451919", "author": "thsottiaux", "sourceUrl": "https://x.com/thsottiaux/status/2120999993079451919", "publishedAt": "2026-11-12T21:59:39.281Z", "contentHash": "b56e57c3cc846a217eeadf04a1316443c6f2fba996dc3e060f86e209426605e3", "fullText": "We shipped some good updates to dots today and the banked reset has been activated and should land in everyones accounts sometime soon!"};
export const isBankedActivation = event => event?.id===bankedActivation.id && event.author?.toLowerCase()===bankedActivation.author && event.fullText===bankedActivation.fullText && !event.truncated;
// The feature is online; this neither applies a global reset nor confirms personal receipt.
export const bankedOnline={id:'2125853628250599730',author:'thsottiaux',sourceUrl:'https://x.com/thsottiaux/status/2125853628250599730',publishedAt:'2026-11-26T07:26:16.082Z',contentHash:'ce2ea9d5f705da2ccf89e50ef821d24cc4d4fe831179d1cae1a67d409177f6cc',fullText:'Banked reset is online'};
export const isBankedOnline = event => event?.id===bankedOnline.id && event.author?.toLowerCase()===bankedOnline.author && event.fullText===bankedOnline.fullText && !event.truncated;
// The Business grant and its separate Fast offer do not establish account
// receipt, a global reset instant or a reset-credit redemption deadline.
export const businessBankedReset = {id:'2125299248782778588',author:'thsottiaux',sourceUrl:'https://x.com/thsottiaux/status/2125299248782778588',publishedAt:'2026-11-24T18:43:21.717Z',contentHash:'bcb8ce248b321738ed05b130c0e20af2c6faf9dc9856e6e9d1b0638bec1a563e',fullText:'To all the ChatGPT Business teams out there. We have two small things for you, a banked reset and fast mode at no extra charge through Dec 31. Have fun!'};
export const isBusinessBankedReset = event => event?.id===businessBankedReset.id && event.author?.toLowerCase()===businessBankedReset.author && event.fullText===businessBankedReset.fullText && !event.truncated;
// Reviewed standalone follow-up to the untimed Dec 2 notice. Without an
// explicit scope or reset instant, keep only the official completion report.
const dec3Completion = {id:'2128395632465576043',author:'thsottiaux',publishedAt:'2026-12-03T07:47:17.115Z',text:'My dot just confirmed that the reset is done',hash:'2a31b1ea7d1bd1922d9a7b235fda6e96f592e4a7483e4ac67a5342118203c0a1'};
const isDec3Completion = (text,{id,author,publishedAt}) => id===dec3Completion.id && author?.toLowerCase()===dec3Completion.author && publishedAt===dec3Completion.publishedAt && text===dec3Completion.text;
const reviewedProUsage = "Saw some confusions, but all Pro plans have no 5-hour limits, and give the following usage compared to Plus.\n\n✅ Pro 100 = 10X\n✅ Pro 200 = 20X\n✅ Pro 500 = 50X, access to ultrafast";
const reviewedAstraWeeklyUsage = 'Hey Stefano. The 3X applies to the weekly limit, while the 5h limit remains unchanged on Plus. On Pro plans, there is no 5h limit.';
const reviewedPlusLimitQuestion = 'Talking about 5h limit on Plus 20 plan?';
// Verified desktop approval default: the reviewer is excluded from usage, not a balance change.
const reviewedAutoReviewUsage = "Starting today, “Approve for me” is the default approval setting in the Codex desktop app.\n\nIf you or your ChatGPT Business or Enterprise admin already chose an approval setting, it won’t change.\n\nAuto-review doesn’t count against your usage limits when you sign in with ChatGPT.";
export function classify(text, { id, truncated = false, author = '', publishedAt, resetContext } = {}) {
  const value = text.replace(/[’‘]/g, "'").replace(/\bwe've\b/gi,'we have').replace(/\bwe'll\b/gi,'we will').replace(/\bwe're\b/gi,'we are').replace(/\s+/g, ' ').trim();
  const unknown = { kind: 'signal', state: 'unconfirmed', reason: 'ambiguous' };
  const reviewed=reviewedResetAnnouncement({id,author,text:value});
  const linked=author.toLowerCase()==='thsottiaux' && needsResetContext(value,{id,author});
  // Reviewed identities bypass generic keyword matching; changed/partial
  // source never promotes into scheduled or completed evidence.
  if(isDec29ResetAnnouncementSource({id,author}))return reviewedDec29ResetAnnouncement(text,{id,author,publishedAt,truncated})?{kind:'global',state:'announced',reason:'reviewed-holiday-reset-announcement'}:unknown;
  if(id===jan1FullReset.id)return isJan1FullReset(text,{id,author,publishedAt,truncated})?{kind:'global',state:'reported',reason:'reviewed-new-year-reset-report'}:unknown;
  if(id===dec31NextReset.id)return isDec31NextReset(text,{id,author,publishedAt,truncated})?{kind:'global',state:'announced',reason:'reviewed-untimed-next-reset'}:unknown;
  if(id===dec31ClockClarification.id)return isDec31ClockClarification(text,{id,author,publishedAt,truncated})&&validDec31ClockContext(resetContext)?{kind:'global',state:'announced',reason:'reviewed-same-reset-clock'}:unknown;
  if(id===dec31TomorrowReply.id)return isDec31TomorrowReply(text,{id,author,publishedAt,truncated})&&validDec31TomorrowContext(resetContext)?{kind:'global',state:'announced',reason:'reviewed-same-reset-clarification'}:unknown;
  if(isDec31NoResetReplySource({id,author}))return isDec31NoResetReply(text,{id,author,publishedAt,truncated})?{kind:'commentary',state:'information',reason:'reviewed-no-reset-clarification'}:unknown;
  if(isDec30ResetRolloutSource({id,author}))return isDec30ResetRollout(text,{id,author,publishedAt,truncated})?{kind:'global',state:'started',reason:'reviewed-reset-rollout',...dec30ResetRollout.schedule}:unknown;
  if(isDec28ResetStartSource({id,author}))
    return isDec28ResetStart(text,{id,author,publishedAt,truncated})?{kind:'global',state:'started',reason:'reviewed-reset-start',startedAt:dec28ResetStart.startedAt}:unknown;
  if(id===dec26ResetProgress.id&&author.toLowerCase()===dec26ResetProgress.author)
    return isDec26ResetProgress(text,{id,author,publishedAt,truncated})?{kind:'commentary',state:'information',reason:'reviewed-reset-progress'}:unknown;
  if(id===dec27PlusCompletionNext.id&&author.toLowerCase()===dec27PlusCompletionNext.author)
    return isDec27PlusCompletionNext(text,{id,author,publishedAt,truncated})?{kind:'global',state:'announced',reason:'reviewed-plus-completion-next-deadline'}:unknown;
  if(isDec26DailyResetReplySource({id,author}))return reviewedDec26DailyResetReply(text,{id,author,publishedAt,truncated}) ? {kind:'commentary',state:'information',reason:'reviewed-daily-reset-commentary'} : {...unknown,reason:truncated?'truncated':'reviewed-source-changed'};
  if(isReviewedResetSource({id,author}) && !reviewed)return {...unknown,reason:truncated?'truncated':'reviewed-source-changed'};
  if (!isRelevant(value, {author}) && !linked) return { kind: 'other', state: 'information', reason: 'unrelated' };
  if (truncated) return { ...unknown, reason: 'truncated' };
  // Pin the complete primary wording and identity. The first reset has only
  // mostly propagated; this is the new cycle's announcement, not completion.
  if (id===dec25SecondReset.id && author.toLowerCase()===dec25SecondReset.author)
    return isDec25SecondReset(text,{id,author})&&publishedAt===dec25SecondReset.publishedAt
      ? {kind:'global',state:'announced',reason:'reviewed-second-reset-deadline'} : unknown;
  if (author.toLowerCase()==='thsottiaux' && id===dec12AnnouncementId && publishedAt==='2026-12-11T21:00:18.116Z' && (value===dec12AnnouncementBody || value===dec12AnnouncementBody+' https://t.co/tEHTZRENg4')) return {kind:'global',state:'announced',reason:'reviewed-reset-deadline'};
  // The exact official completion quotes the earlier deadline. Its post time is
  // not the execution instant and the source gives no plan eligibility.
  if (isDec12Completion(text,{id,author})) return publishedAt==='2026-12-12T04:09:55.719Z' &&
    resetContext?.id===dec12AnnouncementId && resetContext.publishedAt==='2026-12-11T21:00:18.116Z' &&
    resetContext.relation==='quote' && resetContext.relationProvenance==='fxembed' &&
    classify(resetContext.fullText||'',{id:resetContext.id,author:resetContext.author,publishedAt:resetContext.publishedAt}).reason==='reviewed-reset-deadline' &&
    validResetContext(resetContext,author,publishedAt)
    ? {kind:'global',state:'reported',reason:'reviewed-deadline-completion'} : unknown;
  if (isDec19Completion(text,{id,author})) return publishedAt===dec19Completion.publishedAt &&
    resetContext?.id===dec19Completion.announcementId &&
    resetContext.fullText?.replace(/\s+https:\/\/t\.co\/[A-Za-z0-9]+$/,'')===dec19Completion.announcementBody &&
    (resetContext.relationProvenance!=='x-web' || resetContext.contentHash===dec19Completion.announcementHash) &&
    resetContext.relation==='quote' && ['x-web','fxembed'].includes(resetContext.relationProvenance) &&
    validResetContext(resetContext,author,publishedAt)
    ? {kind:'global',state:'reported',reason:'reviewed-dec19-completion'} : unknown;
  if (isDec3Completion(text,{id,author,publishedAt})) return {kind:'global',state:'reported',reason:'reviewed-standalone-completion'};
  if (isBankedOnline({id,author,fullText:text,truncated}) && publishedAt===bankedOnline.publishedAt) return {kind:'banked',state:'reported',reason:'reviewed-bank-online'};
  if (isBankedActivation({id,author,fullText:text,truncated})) return {kind:'banked',state:'announced',reason:'reviewed-bank-rollout'};
  if (isManualResetGrant({id,author,fullText:text,truncated})) return {kind:'banked',state:'reported',reason:'reviewed-manual-grant'};
  if (isBusinessBankedReset({id,author,fullText:text,truncated})) return {kind:'banked',state:'announced',reason:'reviewed-business-bank'};
  // Complete, reviewed plan comparison: no new reset or reset time.
  if (author.toLowerCase()==='thsottiaux' && id==='2119296267545419987' && text===reviewedProUsage) return {kind:'usage',state:'information',reason:'reviewed-plan-usage'};
  // The complete, source-verified replies describe or ask about plan limits,
  // without announcing a reset, a rollout, or a reset time.
  if (author.toLowerCase()==='thsottiaux' && id==='2132177882277662828' && text===reviewedAstraWeeklyUsage) return {kind:'usage',state:'information',reason:'reviewed-plan-usage'};
  if (author.toLowerCase()==='thsottiaux' && id==='2131850404975788448' && text===reviewedPlusLimitQuestion) return {kind:'commentary',state:'information',reason:'reviewed-product-commentary'};
  if (author.toLowerCase()==='openaidevs' && id==='2133268232807358505' && publishedAt==='2026-12-16T18:29:15.565Z' && text===reviewedAutoReviewUsage) return {kind:'usage',state:'information',reason:'reviewed-auto-review-usage'};
  // Primary parent: https://x.com/ForwardEditor/status/2119185994326905218.
  // Match raw complete text: changed, truncated or other identities stay guarded.
  if (isProductCommentarySource({id,author}) && text===productCommentary.text) return {kind:'commentary',state:'information',reason:'reviewed-product-commentary'};
  // Primary reply to @TokenGremlin (2116820985873571993): a request, not a grant.
  if(author.toLowerCase()==='thsottiaux' && id==='2116942192497533418' && value==='I demand a banked reset')return {kind:'commentary',state:'information',reason:'reviewed-reset-request'};
  // Reviewed Day 26 promises two banked credits, not a global reset or exact time.
  if (author.toLowerCase()==='thsottiaux' && id==='2116405414921384099' && value.replace(/\s+https:\/\/(?:t\.co\/[A-Za-z0-9]+|help\.openai\.com\/en\/articles\/20001068-using-multiple-chatgpt-accounts-on-web-and-mobile)$/,'')==='Day 26/ You can now easily switch between multiple accounts on mobile, and coming soon to desktop too. Next two days will be resets… banked… do with this what you may 👀.') return {kind:'banked',state:'announced',reason:'explicit-bank-announcement'};
  // Reviewed primary reply to Claude's plan rename: commentary, not a
  // Codex reset. Keep its source record without promoting it into a reset.
  if (author.toLowerCase()==='thsottiaux' && id==='2116256600436641887' && value==='Better announce 28 days of reset') return {kind:'commentary',state:'information',reason:'reviewed-policy-commentary'};
  // Complete official Ultra policy: conditional five-hour removal, not a reset.
  // Exact identity/text guard keeps amended, truncated or quoted claims in review.
  if (author.toLowerCase()==='claudeai' && id==='2116220869479428500' && value==="we are renaming our Max plans: Max 5x → Max Max 20x → Ultra Max is still $100/month, and Ultra is still $200. If you're a subscriber, there's nothing you need to do. we are also removing the 5-hour limit for verified Ultra accounts, starting today with most existing subscribers. Newer accounts keep a temporary limit until they're verified, which helps us prevent fraud and abuse. You'll get an email when it's removed. Weekly limits remain unchanged. View our plans here: https://t.co/niRpyGF5Me") return {kind:'usage',state:'information',reason:'usage-change'};
  // Reviewed in its primary X reply context: a joke answering @larsencc about
  // @bot/Grok (parent 2114462742757449730), not a Codex reset announcement.
  if (author.toLowerCase()==='thsottiaux' && id==='2114599388454481930' && value==='Not enough resets') return {kind:'other',state:'information',reason:'reviewed-unrelated-reply'};
  // Keywordless claims need a recent, independently verified same-author
  // announcement; a reviewed independent post also needs its editorial marker.
  if (linked) {
    if(isResetCompletionAndNext(value))return resetContext?.relation==='quote' && validResetContext(resetContext,author,publishedAt) ? {kind:'global',state:'reported',reason:'linked-completion',nextResetNotice:'tomorrow-eod'} : unknown;
    const timing=isResetTiming(value),banked=['2116692529970311254','2117035794678546764'].includes(id) && reviewed==='2116405414921384099';
    if(reviewed && (resetContext?.id!==reviewed || resetContext.relation!=='reviewed-sequence' || resetContext.relationProvenance!=='editorial-primary'))return unknown;
    if(banked)return validResetContext(resetContext,author,publishedAt,{allowBanked:true}) && resetContext.id===reviewed ? {kind:'banked',state:'reported',reason:'reviewed-bank-grant'} : unknown;
    return validResetContext(resetContext,author,publishedAt,{allowDaySignal:timing})?{kind:'global',state:timing?'announced':'reported',reason:timing?'linked-announcement':reviewed?'reviewed-completion':'linked-completion'}:unknown;
  }
  if (/\b(?:he|she|they|someone) (?:said|says)|\b(?:quote|quoted|correction|retraction|retracted|hypothetical|example)\b|[“”"`]/i.test(value.replace(/"you know when you try it"/gi,''))) return unknown;
  // This complete official formulation negates forgetting, not the reset.
  // Keep the exception narrow so genuine denials and amended claims stay guarded.
  if (author.toLowerCase()==='thsottiaux' && /^Day 17\/ Bet you thought we forgot, but no, it's reset day today\. Also good time to remind you to get Daybreak Blue access, it only takes 15 mins and you don't want to have to do it in the middle of an incident\.$/.test(value)) return {kind:'global',state:'announced',reason:'explicit-announcement'};
  if (/\b(?:not|no|never|won't|isn't|hasn't|didn't|don't|cannot|can't|if|might|maybe|could|would)\b[^.!?;)]{0,65}\breset|\breset\b.{0,55}\b(?:not today|not yet|joke|hypothetical)\b/i.test(value)) return unknown;
  // Secondary verification for terse official announcements, after all safety guards.
  // Day 15 announces a reset, without claiming completed propagation or a time.
  if (author.toLowerCase()==='thsottiaux' && /^Day 15\/ Nevermind, we are still cooking\.\.\. and reset\. Enjoy\.$/.test(value)) return {kind:'global',state:'announced',reason:'explicit-announcement'};
  // This complete Day 18 wording announces a reset alongside product news.
  // It supplies neither completed execution nor a reset instant or plan scope.
  if (author.toLowerCase()==='thsottiaux' && /^Day 18\/ Decisions API is GA, OpenResponses joined the Linux Foundation, we shipped some performance improvements and Uber is going all-in on codex & work\. But yes(?:…|\.\.\.) that's a reset!$/.test(value)) return {kind:'global',state:'announced',reason:'explicit-announcement'};
  // Complete reset-day wording announces a new cycle, not execution or plan scope.
  if (author.toLowerCase()==='thsottiaux' && /^Day \d+\/ Rest (?:and|&) reset[.!]?$/i.test(value)) return {kind:'global',state:'announced',reason:'explicit-announcement'};
  // Day 21 explicitly announces today's reset, without a completion or time claim.
  if (author.toLowerCase()==='thsottiaux' && /^Day 21\/ Wonder what happens the remaining seven days\. But today is a reset\.$/.test(value)) return {kind:'global',state:'announced',reason:'explicit-announcement'};
  // The plugin launch is the joke; the complete reviewed Day23 text announces
  // a reset without claiming execution, eligibility or an exact instant.
  if (author.toLowerCase()==='thsottiaux' && /^Day 23\/ Much requested iCloud Main & Calendar plugins\. Just kidding, today is a reset\. Still much requested though!$/.test(value)) return {kind:'global',state:'announced',reason:'explicit-announcement'};
  // Require a complete, direct official statement with an explicit named offset.
  if (author.toLowerCase()==='thsottiaux' && (shortGlobalReset(text)||shortResetDeadline(text)||shortBeforeTodayDeadline(text))) return {kind:'global',state:'announced',reason:'explicit-announcement'};
  // EOD states a deadline but does not establish a timezone or an exact clock time.
  if (author.toLowerCase()==='thsottiaux' && /^Global reset (?:is )?landing by EOD PST time[.!]?(?:\s+Enjoy[.!]?)?$/i.test(value)) return {kind:'global',state:'announced',reason:'explicit-announcement'};
  if (author.toLowerCase()==='thsottiaux' && /^Global reset by (?:EOD|end of (?:the )?day)[.!](?:\s+May the tokens do good things for you[.!])?$/i.test(value)) return {kind:'global',state:'announced',reason:'explicit-announcement'};
  if (author.toLowerCase()==='thsottiaux' && /^Loading (?:a|one) banked reset\b/i.test(value) && !/[?]/.test(value)) return {kind:'banked',state:'announced',reason:'explicit-bank-announcement'};
  if (/\b(?:users|subscribers|accounts) (?:now )?(?:get|receive|have received) (?:a|one) reset (?:to use|you can use) (?:anytime|later|at any time)\b/i.test(value)) return {kind:'banked',state:'reported',reason:'explicit-bank-grant'};
  if (/\bwe (?:have )?(?:already |also |just )?granted\b[^.!?]{0,100}\b(?:users|subscribers|accounts) a reset\b/i.test(value) && /\b(?:apply|use) it (?:whenever|anytime|later)|\breset (?:to use|you can use) (?:anytime|later)\b/i.test(value)) return {kind:'banked',state:'reported',reason:'explicit-bank-grant'};
  if (author.toLowerCase()==='thsottiaux' && /^Put the reset in the bag[.!]\s+All (?:(?:fully|successfully) )?propagated[.!]?$/i.test(value)) return {kind:'global',state:'reported',reason:'explicit-completion'};
  // Tibo's complete first-person announcement uses this exact short formulation.
  // Do not infer a global reset from jokes, replies about earlier resets, or other authors.
  if (author.toLowerCase()==='thsottiaux' && /(?:^|[.!?]\s+)(?:Therefore\s*(?:\.\.\.|…|,)\s*)?(?:the )?reset has been (?:processed|applied|completed|propagated)(?:[.!]|$)/i.test(value)) return {kind:'global',state:'reported',reason:'explicit-completion'};
  if (author.toLowerCase()==='thsottiaux' && /^(?:Resets? (?:(?:has|have) )?(?:(?:all|fully|successfully) )*(?:propagated|completed)|All reset for everyone)(?:[.!]|$)/i.test(value)) return {kind:'global',state:'reported',reason:'explicit-completion'};
  if (author.toLowerCase()==='thsottiaux' && /\b(?:Astra|Codex) users\b/i.test(value) && /(?:^|[.!?]\s+)(?:And of course,?\s+)?a reset is (?:also )?landing by midnight today\.$/i.test(value)) return {kind:'global',state:'announced',reason:'explicit-announcement'};
  if (/\bbanked\s+(?:usage\s+)?reset|\breset\s+credits?\b/i.test(value)) {
    if (/\b(?:affected|not fully applying)\b/i.test(value) && /getting another|replacement|replac|compensat/i.test(value)) return {kind:'banked',state:'announced',reason:'replacement-credit'};
    if (/\b(?:has|have) (?:now )?(?:landed|arrived)|\b(?:is|are) now available|\bwe (?:have )?(?:granted|added|deposited)/i.test(value)) return { kind: 'banked', state: 'reported', reason: 'explicit-bank-grant' };
    if (author.toLowerCase()==='thsottiaux' && /\bChatGPT Business teams\b/i.test(value) && /\bwe have\b[^.!?]{0,100}\ba banked reset\b/i.test(value)) return {kind:'banked',state:'announced',reason:'explicit-bank-announcement'};
    if (/\bwe (?:will|are going to|are (?:loading|granting|adding|giving|sending))|\bwill (?:give|land|arrive)|\blands?\b/i.test(value)) return { kind: 'banked', state: 'announced', reason: 'explicit-bank-announcement' };
    return { kind: 'usage', state: 'information', reason: 'bank-information' };
  }
  if (/\b(?:codex|claude|chatgpt work|everyone|all users|all subscribers|all paid|paid (?:users|plans|subscriptions)|global)\b/i.test(value)) {
    if (/\bglobal reset (?:is )?(?:landing|lands)\b/i.test(value) && /\ball paid (?:ChatGPT )?(?:users|accounts|subscribers)\b/i.test(value)) return {kind:'global',state:'announced',reason:'explicit-announcement'};
    if (/\bwe have (?:also |now |just )?reset (?:everyone's )?(?:5-hour and weekly|weekly|5-hour) (?:rate |usage )?limits\b/i.test(value)) return { kind:'global',state:'reported',reason:'explicit-completion' };
    if (/\bwe (?:have )?(?:now |just |already )?reset\s+(?:the )?(?:usage|limits?|quotas?)|\breset (?:has (?:been )?|is now )(?:applied|propagated|complete|completed)|\b(?:usage|limits?) (?:has|have) (?:been )?reset/i.test(value)) return { kind: 'global', state: 'reported', reason: 'explicit-completion' };
    if (/\bwe (?:will|are going to) (?:do |perform |apply )?(?:a |the )?(?:global )?reset|\b(?:reset|resets?) will (?:land|arrive|happen)|\bwe are reset(?:t)?ing usage/i.test(value)) return { kind: 'global', state: 'announced', reason: 'explicit-announcement' };
  }
  // Included plan features that do not consume weekly usage explain allowance
  // treatment; they do not announce a reset, credit grant or new reset time.
  if (/\bincluded in (?:the |your )?(?:Pro|Plus|Max|Team|Business) plan\b/i.test(value) && /\bdoes(?:n't| not) draw on (?:your |the )?weekly usage\b/i.test(value)) return {kind:'usage',state:'information',reason:'usage-inclusion'};
  // Existing usage accounting explains consumption without announcing a reset.
  if (/\b(?:calls?|requests?|building (?:the|an?) app)\b[^.!?]{0,100}\bcounts? (?:toward|towards|against) (?:your |the )?(?:existing )?usage limits?\b/i.test(value)) return {kind:'usage',state:'information',reason:'usage-accounting'};
  if (isCacheAllowanceUpdate(value) || /\b(?:usage|limits?|allowance|quota)\b/i.test(value) && /\b(?:improv|reduc|chang|increas|less|lower|more|return|lift|fix|correct|pricing)/i.test(value)) return { kind: 'usage', state: 'information', reason: 'usage-change' };
  return unknown;
}

export function evidenceExcerpt(text,source={}) {
  if(isDec31NextReset(text,{...source,publishedAt:source.publishedAt??dec31NextReset.publishedAt}))return dec31NextReset.excerpt;
  if(isDec30ResetRollout(text,{...source,publishedAt:dec30ResetRollout.publishedAt}))return dec30ResetRollout.excerpt;
  const holiday=reviewedDec29ResetAnnouncement(text,source);if(holiday)return holiday.excerpt;
  if (isDec19Completion(text,source)) return 'Back to 100%.';
  if (isDec25SecondReset(text,source)) return dec25SecondReset.excerpt;
  if(isDec27PlusCompletionNext(text,{...source,publishedAt:dec27PlusCompletionNext.publishedAt}))return dec27PlusCompletionNext.excerpt;
  const sentences = text.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/);
  const sentence = isResetCompletionAndNext(text)?sentences.slice(0,2).join(' '):sentences.find(part => /(?:global reset|banked reset|reset usage|reset (?:has|will)|usage.{0,45}(?:improv|less|reduc))/i.test(part)) || sentences.find(part => /reset|usage|quota|limit/i.test(part)) || text;
  const words = sentence.trim().split(/\s+/).filter(Boolean);
  return words.slice(0, 24).join(' ') + (words.length > 24 ? '…' : '');
}

export function validateEvent(event) {
  const post = parsePostUrl(event.sourceUrl);
  if (!post || post.id !== event.id) throw new Error('Invalid source');
  if (typeof event.author !== 'string' || event.author.toLowerCase() !== post.author.toLowerCase()) throw new Error('Event author mismatch');
  if (event.platform && event.platform !== postPlatform(event.author)) throw new Error('Event platform mismatch');
  if (!['global', 'banked', 'usage', 'signal', 'commentary'].includes(event.kind)) throw new Error('Invalid kind');
  if (!['reported', 'announced', 'started', 'information', 'unconfirmed'].includes(event.state)) throw new Error('Invalid state');
  if (!Number.isFinite(Date.parse(event.publishedAt)) || !Number.isFinite(Date.parse(event.verifiedAt))) throw new Error('Invalid date');
  if (event.truncated && event.state !== 'unconfirmed') throw new Error('Incomplete evidence cannot confirm a claim');
  if (!['x-oembed', 'x-oembed+fxembed', 'x-api', 'manual-primary'].includes(event.provenance)) throw new Error('Unsupported evidence provenance');
  if (typeof event.excerpt !== 'string' || !event.excerpt.trim() || event.excerpt.split(/\s+/).length > 25) throw new Error('Invalid excerpt');
  if (event.fullText!==undefined&&(typeof event.fullText!=='string'||!event.fullText.trim()||event.fullText.length>20000||event.truncated)) throw new Error('Invalid full text');
  if (!event.rulesVersion || !/^[0-9a-f]{64}$/.test(event.contentHash)) throw new Error('Missing version anchor');
  if (event.resetContext && !validResetContext(event.resetContext,event.author,event.publishedAt,{allowDaySignal:isResetTiming(event.fullText||''),allowBanked:event.reason==='reviewed-bank-grant'})) throw new Error('Invalid reset context');
  if (event.nextResetNotice && (event.nextResetNotice!=='tomorrow-eod' || event.kind!=='global' || event.state!=='reported' || classify(event.fullText||'',event).nextResetNotice!==event.nextResetNotice || event.resetAt)) throw new Error('Next reset notice needs a verified compound completion without an exact time');
  if (event.reason==='linked-announcement' && !validResetContext(event.resetContext,event.author,event.publishedAt,{allowDaySignal:true})) throw new Error('Announcement needs verified reset context');
  if (event.reason==='linked-completion' && !validResetContext(event.resetContext,event.author,event.publishedAt)) throw new Error('Completion needs verified reset context');
  if (event.reason==='reviewed-daily-reset-commentary' || (isDec26DailyResetReplySource(event) && (event.kind!=='signal'||event.state!=='unconfirmed'))) {
    const reviewed=reviewedDec26DailyResetReply(event.fullText,event);
    if(!reviewed||event.reason!=='reviewed-daily-reset-commentary'||event.kind!=='commentary'||event.state!=='information'||event.contentHash!==reviewed.contentHash||event.resetAt!=null||event.eligiblePlans!==undefined||event.nextResetNotice!==undefined||event.resetContext!==undefined)throw new Error('Daily reset commentary needs its exact reviewed source without a schedule or coverage claim');
  }
  if(event.reason==='reviewed-new-year-reset-report'||(event.id===jan1FullReset.id&&(event.kind!=='signal'||event.state!=='unconfirmed'))){
    if(event.reason!=='reviewed-new-year-reset-report'||event.kind!=='global'||event.state!=='reported'||!isJan1FullReset(event.fullText,event)||event.sourceUrl!==jan1FullReset.sourceUrl||event.contentHash!==jan1FullReset.contentHash||event.excerpt!==jan1FullReset.excerpt||!['x-oembed','x-oembed+fxembed','x-api'].includes(event.provenance)||event.resetAt!=null||event.startedAt!==undefined||event.eligiblePlans!==undefined||event.nextResetNotice!==undefined||event.resetContext!==undefined||event.timeKind!==undefined||event.sourceTimezone!==undefined||event.timeBasis!==undefined||event.approximate!==undefined||event.deadlineText!==undefined||Date.parse(event.verifiedAt)<Date.parse(event.publishedAt))throw new Error('New Year reset report requires exact verified original without execution time, scope, or propagation claim');
  }
  if(event.reason==='reviewed-untimed-next-reset'||(event.id===dec31NextReset.id&&(event.kind!=='signal'||event.state!=='unconfirmed'))){
    if(event.reason!=='reviewed-untimed-next-reset'||event.kind!=='global'||event.state!=='announced'||!isDec31NextReset(event.fullText,event)||event.sourceUrl!==dec31NextReset.sourceUrl||event.contentHash!==dec31NextReset.contentHash||event.excerpt!==dec31NextReset.excerpt||event.resetAt!==null||event.startedAt!==undefined||event.eligiblePlans!==undefined||event.nextResetNotice!==undefined||event.resetContext!==undefined||event.sourceTimezone!==undefined||event.timeBasis!==undefined||event.timeKind!==undefined||event.deadlineText!==undefined||event.approximate!==undefined||!['x-oembed','x-oembed+fxembed','x-api'].includes(event.provenance))throw new Error('Next reset announcement needs its exact reviewed source without a time, completion or coverage claim');
  }
  if(event.reason==='reviewed-same-reset-clock'||(event.id===dec31ClockClarification.id&&(event.kind!=='signal'||event.state!=='unconfirmed'))){
    const schedule=dec31ClockClarification.schedule;
    if(event.reason!=='reviewed-same-reset-clock'||event.kind!=='global'||event.state!=='announced'||!isDec31ClockClarification(event.fullText,event)||event.sourceUrl!==dec31ClockClarification.sourceUrl||event.contentHash!==dec31ClockClarification.contentHash||event.excerpt!==dec31ClockClarification.excerpt||!validDec31ClockContext(event.resetContext)||!['x-oembed','x-oembed+fxembed','x-api'].includes(event.provenance)||event.startedAt!==undefined||event.eligiblePlans!==undefined||event.nextResetNotice!==undefined||event.deadlineText!==undefined||Object.entries(schedule).some(([key,val])=>event[key]!==val))throw new Error('Same reset clock needs exact primary source, prior announcement and scheduled time without completion or coverage claim');
  }
  if(event.reason==='reviewed-same-reset-clarification'||(event.id===dec31TomorrowReply.id&&(event.kind!=='signal'||event.state!=='unconfirmed'))){
    if(event.reason!=='reviewed-same-reset-clarification'||event.kind!=='global'||event.state!=='announced'||!isDec31TomorrowReply(event.fullText,event)||event.sourceUrl!==dec31TomorrowReply.sourceUrl||event.contentHash!==dec31TomorrowReply.contentHash||event.excerpt!==dec31TomorrowReply.excerpt||event.resetAt!==null||!validDec31TomorrowContext(event.resetContext)||event.startedAt!==undefined||event.eligiblePlans!==undefined||event.nextResetNotice!==undefined||event.sourceTimezone!==undefined||event.timeBasis!==undefined||event.timeKind!==undefined||event.deadlineText!==undefined||event.approximate!==undefined||!['x-oembed','x-oembed+fxembed','x-api'].includes(event.provenance))throw new Error('Same-reset clarification needs its exact reviewed source and announcement context without a time, completion or coverage claim');
  }
  if(event.reason==='reviewed-no-reset-clarification'||(isDec31NoResetReplySource(event)&&(event.kind!=='signal'||event.state!=='unconfirmed'))){
    if(event.reason!=='reviewed-no-reset-clarification'||event.kind!=='commentary'||event.state!=='information'||!isDec31NoResetReply(event.fullText,event)||event.contentHash!==dec31NoResetReply.contentHash||event.excerpt!==dec31NoResetReply.body||event.resetAt!=null||event.startedAt!==undefined||event.eligiblePlans!==undefined||event.nextResetNotice!==undefined||event.resetContext!==undefined||event.sourceTimezone!==undefined||event.timeBasis!==undefined||event.timeKind!==undefined||event.deadlineText!==undefined||event.approximate!==undefined||!['x-oembed','x-oembed+fxembed','x-api'].includes(event.provenance))throw new Error('Reset clarification needs exact source without a new time or coverage claim');
  }
  if (event.reason==='reviewed-auto-review-usage' && (event.kind!=='usage' || event.state!=='information' || classify(event.fullText||'',event).reason!==event.reason || event.resetAt!=null || event.eligiblePlans!==undefined || event.nextResetNotice!==undefined)) throw new Error('Auto-review usage needs its exact reviewed source without a quota reset');
  if (event.reason==='reviewed-plan-usage' && (event.kind!=='usage' || event.state!=='information' || classify(event.fullText||'',event).reason!=='reviewed-plan-usage')) throw new Error('Plan usage needs its exact reviewed identity and complete text');
  if (event.reason==='reviewed-product-commentary' && (event.kind!=='commentary' || event.state!=='information' || classify(event.fullText||'',event).reason!=='reviewed-product-commentary')) throw new Error('Product commentary needs its exact reviewed identity and complete text');
  if (event.reason==='reviewed-business-bank' && (event.kind!=='banked' || event.state!=='announced' || !isBusinessBankedReset(event) || event.sourceUrl!==businessBankedReset.sourceUrl || event.contentHash!==businessBankedReset.contentHash || event.publishedAt!==businessBankedReset.publishedAt)) throw new Error('Business bank needs its exact reviewed identity and complete text');
  if (event.reason==='reviewed-bank-online' && (event.kind!=='banked' || event.state!=='reported' || !isBankedOnline(event) || event.sourceUrl!==bankedOnline.sourceUrl || event.contentHash!==bankedOnline.contentHash || event.publishedAt!==bankedOnline.publishedAt || event.resetAt || event.eligiblePlans || event.endsAt)) throw new Error('Bank availability needs its exact source and does not establish a reset time, deadline or eligibility');
  if (event.reason==='reviewed-bank-rollout' && (event.kind!=='banked' || event.state!=='announced' || !isBankedActivation(event))) throw new Error('Bank activation needs its exact reviewed identity and complete text');
  if (event.reason==='reviewed-manual-grant' && (event.kind!=='banked' || event.state!=='reported' || !isManualResetGrant(event))) throw new Error('Manual reset grant needs its exact reviewed identity and complete text');
  if (event.reason==='reviewed-bank-grant' && (event.kind!=='banked' || event.state!=='reported' || classify(event.fullText||'',event).reason!=='reviewed-bank-grant')) throw new Error('Bank grant needs its pinned source and verified editorial context');
  if (event.reason==='reviewed-completion' && (event.kind!=='global' || event.state!=='reported' || classify(event.fullText||'',event).reason!=='reviewed-completion')) throw new Error('Reviewed completion needs its pinned source and verified editorial context');
  if(event.reason==='reviewed-holiday-reset-announcement'||(isDec29ResetAnnouncementSource(event)&&(event.kind!=='signal'||event.state!=='unconfirmed'))){
    const reviewed=reviewedDec29ResetAnnouncement(event.fullText,event);
    if(!reviewed||event.reason!=='reviewed-holiday-reset-announcement'||event.kind!=='global'||event.state!=='announced'||event.contentHash!==reviewed.contentHash||event.excerpt!==reviewed.excerpt||event.eligiblePlans!==undefined||event.nextResetNotice!==undefined||event.resetContext!==undefined||event.startedAt!==undefined||!['x-oembed','x-oembed+fxembed','x-api'].includes(event.provenance))throw new Error('Holiday reset requires exact verified announcement without completion or scope claims');
    const schedule=reviewed.schedule||{};
    for(const key of ['resetAt','sourceTimezone','timeBasis','timeKind','approximate','deadlineText'])if(event[key]!==schedule[key])throw new Error('Holiday reset requires exact source timing; untimed announcement must stay untimed');
  }
  if(event.reason==='reviewed-reset-rollout'||(isDec30ResetRolloutSource(event)&&(event.kind!=='signal'||event.state!=='unconfirmed'))){
    if(event.reason!=='reviewed-reset-rollout'||event.kind!=='global'||event.state!=='started'||!isDec30ResetRollout(event.fullText,event)||event.contentHash!==dec30ResetRollout.contentHash||event.excerpt!==dec30ResetRollout.excerpt||event.startedAt!==undefined||event.eligiblePlans!==undefined||event.nextResetNotice!==undefined||event.resetContext!==undefined||!['x-oembed','x-oembed+fxembed','x-api'].includes(event.provenance))throw new Error('Rollout deadline requires exact source and does not establish precise initiation, completion or eligibility');
    for(const key of ['resetAt','sourceTimezone','timeBasis','timeKind','approximate','deadlineText'])if(event[key]!==dec30ResetRollout.schedule[key])throw new Error('Rollout deadline mismatch');
  } else if(event.state==='started'||event.reason==='reviewed-reset-start'||event.startedAt!==undefined||(isDec28ResetStartSource(event)&&event.kind!=='signal')){
    if(event.reason!=='reviewed-reset-start'||event.kind!=='global'||event.state!=='started'||!isDec28ResetStart(event.fullText,event)||event.contentHash!==dec28ResetStart.contentHash||event.startedAt!==dec28ResetStart.startedAt||event.resetAt!=null||event.eligiblePlans!==undefined||event.nextResetNotice!==undefined||event.resetContext!==undefined||!['x-oembed','x-oembed+fxembed','x-api'].includes(event.provenance))throw new Error('Reset initiation needs exact source and must not claim completion or eligibility');
  }
  if(event.reason==='reviewed-reset-progress'||(event.id===dec26ResetProgress.id&&event.kind==='commentary')){
    if(event.reason!=='reviewed-reset-progress'||event.kind!=='commentary'||event.state!=='information'||!isDec26ResetProgress(event.fullText,event)||event.contentHash!==dec26ResetProgress.contentHash||event.resetAt!=null||event.eligiblePlans!==undefined||event.nextResetNotice!==undefined||event.resetContext!==undefined)throw new Error('Reset progress requires its exact source, not confirmation or schedule');
  }
  if(event.reason==='reviewed-plus-completion-next-deadline'||(event.id===dec27PlusCompletionNext.id&&event.kind==='global')){
    const schedule=announcementTime(event.fullText||'',event.publishedAt,event);
    if(event.reason!=='reviewed-plus-completion-next-deadline'||event.kind!=='global'||event.state!=='announced'||!isDec27PlusCompletionNext(event.fullText,event)||event.contentHash!==dec27PlusCompletionNext.contentHash||event.excerpt!==dec27PlusCompletionNext.excerpt||event.eligiblePlans!==undefined||event.nextResetNotice!==undefined||event.resetContext!==undefined||!schedule||Object.entries(schedule).some(([key,val])=>event[key]!==val))throw new Error('Plus-only completion needs exact original and separate next deadline, without all-account claims or next eligibility');
  }
  if (event.reason==='reviewed-second-reset-deadline' || (event.id===dec25SecondReset.id&&event.kind==='global')) {
    const schedule=announcementTime(event.fullText||'',event.publishedAt,event);
    if(event.reason!=='reviewed-second-reset-deadline'||event.kind!=='global'||event.state!=='announced'||
       classify(event.fullText||'',event).reason!==event.reason||event.contentHash!==dec25SecondResetHash(event.fullText)||
       event.excerpt!==dec25SecondReset.excerpt||event.eligiblePlans!==undefined||event.nextResetNotice!==undefined||
       event.resetContext!==undefined||!schedule||Object.entries(schedule).some(([key,val])=>event[key]!==val))
      throw new Error('Second reset needs its reviewed announcement and deadline, without prior completion or plan coverage claims');
  }
  if (event.reason==='reviewed-deadline-completion' && (event.kind!=='global' || event.state!=='reported' || classify(event.fullText||'',event).reason!==event.reason || event.resetAt!=null || event.eligiblePlans!==undefined || event.nextResetNotice!==undefined)) throw new Error('Deadline completion needs the reviewed quote without timing, scope or a next notice');
  if ((event.id===dec19Completion.id && event.state==='reported') || event.reason==='reviewed-dec19-completion') {
    const hash=event.fullText===dec19Completion.body?dec19Completion.bodyHash:dec19Completion.quoteBodyHash;
    if(event.reason!=='reviewed-dec19-completion' || event.kind!=='global' || event.state!=='reported' ||
       classify(event.fullText||'',event).reason!==event.reason || event.contentHash!==hash ||
       event.resetAt!=null || event.eligiblePlans!==undefined || event.nextResetNotice!==undefined) {
      throw new Error('December 19 completion needs the verified quote without time or eligibility claims');
    }
  }
  if (event.reason==='reviewed-standalone-completion' && (event.kind!=='global' || event.state!=='reported' || event.truncated || !isDec3Completion(event.fullText,event) || event.contentHash!==dec3Completion.hash || !['x-oembed','x-oembed+fxembed','x-api'].includes(event.provenance) || event.resetAt!=null || event.eligiblePlans!==undefined || event.resetContext!==undefined)) throw new Error('Standalone completion needs its exact reviewed source without timing, scope or a formal post relation');
  return true;
}

export function mergeEvents(existing, incoming) {
  const records = new Map(existing.map(event => [event.id, event]));
  for (const event of incoming) {
    validateEvent(event);
    const previous = records.get(event.id);
    if(previous&&Date.parse(previous.verifiedAt)>Date.parse(event.verifiedAt))continue;
    // An unavailable or shorter embed must not overwrite already reviewed complete evidence.
    if (previous && !previous.truncated && event.truncated) continue;
    // The same complete wording with or without its quote URL is not a retraction.
    if (previous?.reason==='reviewed-dec19-completion' && event.state==='unconfirmed' &&
        !event.resetContext && isDec19Completion(event.fullText,event)) continue;
    records.set(event.id, event);
  }
  return [...records.values()].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

// Curated account reports stay separate from the official-author event feed.
// This reviewed reply concerns Day 18; it is not a Day 19 completion notice.
const reviewedAccountReport={id:'2113687857000812837',author:'skydev0h',announcementId:'2113492502355562875',publishedAt:'2026-10-23T17:43:50.187Z',fullText:'thank you ser for refueling the furnace, got it down to 2% before the Reset :)',contentHash:'ace9ba891efef478b60488894a9955a868374e53113ed00f8209fefeb8fa5819',imageHash:'9aa7423bb6e0037718b5c3ad2f0d131194ad58d4b3a843dc8ce75103cc8aa121'};
export function validateAccountReport(report) {
 const expected=reviewedAccountReport;
 if(!report||!['id','author','publishedAt','fullText','contentHash'].every(key=>report[key]===expected[key])||report.sourceUrl!==`https://x.com/${expected.author}/status/${expected.id}`||report.platform!=='codex'||report.kind!=='account-report'||report.state!=='user-reported'||report.official!==false||report.scope!=='individual-user-report'||report.resetAt!==null||report.eligiblePlans!==undefined||report.provenance!=='reviewed-x-oembed+fxembed+image'||!Number.isFinite(Date.parse(report.verifiedAt))||Date.parse(report.verifiedAt)<Date.parse(report.publishedAt))throw new Error('Invalid reviewed account report');
 if(report.replyTo!==`https://x.com/thsottiaux/status/${expected.announcementId}`||report.announcementContentHash!=='2a0136bee4f91125a61036478c0008f20a84d9dbf19ecb75ea1646b8305d6965'||report.relation!=='reply'||report.relationProvenance!=='fxembed'||report.image?.sourceUrl!=='https://pbs.twimg.com/media/HVVTkF4XgAAL8Og.jpg?name=orig'||report.image?.sha256!==expected.imageHash)throw new Error('Invalid account report evidence');
 return true;
}
export function accountReportForReset(reset,reports=[]) {
 if(reset?.state!=='announced')return null;
 return [...reports].filter(report=>{
  try{validateAccountReport(report);}catch{return false;}
  return report.replyTo===reset.sourceUrl&&report.announcementContentHash===reset.announcementContentHash&&Date.parse(report.publishedAt)>=Date.parse(reset.publishedAt);
 }).sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt))[0]||null;
}
