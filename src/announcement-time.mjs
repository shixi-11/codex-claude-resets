// Exact independently verified long-form X announcement; no clock or plan scope.
export const dec31NextReset={
  "id": "2138488687654748540",
  "author": "thsottiaux",
  "sourceUrl": "https://x.com/thsottiaux/status/2138488687654748540",
  "publishedAt": "2026-12-31T04:13:28.992Z",
  "body": "I want to say that we’re sorry.\n\nThe amount of stuff we shipped in December is something we should have been way more transparent about. Shipping GPT-6.3 Astra, native audio and video understanding, Persistent mode in Codex, Skydive, GPT-Live-1.2 and GPT-Ada all within a couple of weeks was excessive. Whatever our reasons were.\n\nWe gave you 3X the usage on Astra. I then noticed that number was going down as you used it and intervened on several occasions.\n\nYou shouldn’t have to turn on notifications on X to understand whether you’re going to bed tonight. I don’t think that’s right and you deserve a better developer experience.\n\nMany of you have asked how this happened. Humans here decide when to reset your rate limits. In this particular case, that human was me.\n\nHaving reviewed the logs, I can confirm the rate limit worked exactly as intended until I disabled it.\n\nI know some of you trust me less now when I say that was the last reset of the year. I get it and an apology won’t fix that alone. In the interest of full transparency, at the time of announcing the last reset of the year, I had already scheduled another one. See you tomorrow.",
  "excerpt": "at the time of announcing the last reset of the year, I had already scheduled another one. See you tomorrow.",
  "contentHash": "3bd690658f36befa986af5b5ac530195dfbca9c873b56e11ce05ff287012de94"
};
export const isDec31NextResetSource=source=>source?.id===dec31NextReset.id&&source.author?.toLowerCase()===dec31NextReset.author;
export const isDec31NextReset=(text,source={})=>!source.truncated&&isDec31NextResetSource(source)&&source.publishedAt===dec31NextReset.publishedAt&&text===dec31NextReset.body;
// Reviewed clarification of that same announcement, not another reset:
// Tibo's reply to @Cowsep 2138489810193146206, whose reply points to
// dec31NextReset. X's complete oEmbed omits the leading recipient mention;
// FxEmbed's two reply links independently verified the relationship.
// The relative word "Tomorrow" does not establish a timezone or clock time.
export const dec31TomorrowReply={
 id:'2138509638547222619',author:'thsottiaux',sourceUrl:'https://x.com/thsottiaux/status/2138509638547222619',
 publishedAt:'2026-12-31T05:36:44.074Z',body:'Tomorrow = Reset',excerpt:'Tomorrow = Reset',
 contentHash:'e4d66dfd136e04f169e56b39a70a48badae9e08a4c616612be002d6b7ad594c6',
 viaReplyId:'2138489810193146206',viaReplyAuthor:'Cowsep',announcementId:dec31NextReset.id
};
export const isDec31TomorrowReplySource=source=>source?.id===dec31TomorrowReply.id&&source.author?.toLowerCase()===dec31TomorrowReply.author;
export const isDec31TomorrowReply=(text,source={})=>!source.truncated&&isDec31TomorrowReplySource(source)&&source.publishedAt===dec31TomorrowReply.publishedAt&&text===dec31TomorrowReply.body;
// Exact standalone clock clarification of the previously reviewed Dec 31 cycle.
export const dec31ClockClarification={
 id:'2138759663550452084',author:'thsottiaux',sourceUrl:'https://x.com/thsottiaux/status/2138759663550452084',
 publishedAt:'2026-12-31T22:10:14.680Z',body:'5pm PST',excerpt:'5pm PST',
 contentHash:'224469536d91cf537fd19e90869e362340a0633783700b47d5f776c6f97d1295',
 announcementId:dec31NextReset.id,
 schedule:{resetAt:'2027-01-01T01:00:00.000Z',sourceTimezone:'PST',approximate:false,timeBasis:'literal-source-offset',timeKind:'scheduled'}
};
export const isDec31ClockClarificationSource=source=>source?.id===dec31ClockClarification.id&&source.author?.toLowerCase()===dec31ClockClarification.author;
export const isDec31ClockClarification=(text,source={})=>!source.truncated&&isDec31ClockClarificationSource(source)&&source.publishedAt===dec31ClockClarification.publishedAt&&text===dec31ClockClarification.body;
// Parse only explicit clock times with a named offset from complete originals.
// Ambiguous wall-clock times and relative durations intentionally remain unset.
export const isBeforeTenPacificDeadline = text => /^(?:Lands|Landing) tomorrow before 10am PST(?: together with a small ship)?[.!]?$/i.test(text.trim());
export const isMidnightPacificDeadline = text => /^(?:Lands )?by midnight PST[.!]?$/i.test(text.trim());
// The complete short-form announcement can put the relative day before the clock.
export const shortGlobalReset = text => text.trim().match(/^Global reset (today|tomorrow) (around\s+)?(1[0-2]|[1-9])(?::([0-5]\d))?\s*(am|pm)\s*(PST|PDT|UTC|GMT)(?:[.!]\s+We['’]re so back[.!]?)?[.!]?$/i);
// Only the complete first-person wording, not queries or reported completion.
export const shortResetDeadline = text => text.trim().match(/^(?:OK fine\.\s+)?Reset landing (today|tomorrow) by (1[0-2]|[1-9])(?::([0-5]\d))?\s*(am|pm)\s*(PST|PDT)[.!](?:\s+Merry GPT-6\.3 Astra[.!])?(?:\s+https:\/\/t\.co\/[A-Za-z0-9]+)?$/i);
// A complete before-clock announcement gives an upper bound on the source-local posting day.
export const shortBeforeTodayDeadline = text => text.trim().match(/^Reset lands before (1[0-2]|[1-9])(?::([0-5]\d))?\s*(am|pm)\s*(PST|PDT) today\.(?:\s+Hope you have a fabulous day\.)?$/i);
// Verified Christmas follow-up: mostly propagated describes the previous
// cycle, while the second reset has its own deadline. Never treat it as a
// completed reset or inherit the previous deadline.
export const dec25SecondReset = {
 id:'2136595292728484104',author:'thsottiaux',publishedAt:'2026-12-25T22:49:48.464Z',
 body:'Mostly propagated. Second reset landing tomorrow by 4pm PST. Enjoy the holidays.',
 excerpt:'Mostly propagated. Second reset landing tomorrow by 4pm PST.',
 contentHash:'5705cc55a51460cb2ca2c60062f8ced55bddb522394b27d84b09fb0dc048403f',
 quoteSuffix:' https://t.co/eERjrvivMD',quoteContentHash:'f7545c0d45af630482f38b27557b0cd2d2aa9ccd260846fa0f496b91a8277e54',
};
export const isDec25SecondReset = (text,{id,author='',truncated=false}={}) =>
 !truncated&&id===dec25SecondReset.id&&author.toLowerCase()===dec25SecondReset.author&&(text===dec25SecondReset.body||text===dec25SecondReset.body+dec25SecondReset.quoteSuffix);
export const dec25SecondResetHash = text => text===dec25SecondReset.body?dec25SecondReset.contentHash:dec25SecondReset.quoteContentHash;
// The previous Plus report is plan-specific. The same post announces a new
// reset by a source-local deadline, with no stated eligibility for that cycle.
export const dec27PlusCompletionNext = {
 id:'2136995950824673692',author:'thsottiaux',publishedAt:'2026-12-27T01:21:52.798Z',
 body:'Plus reset got a bit stuck, but done now. Tomorrow there is another one to celebrate the holidays. Lands by 4pm PST.',
 excerpt:'Plus reset got a bit stuck, but done now. Tomorrow there is another one to celebrate the holidays. Lands by 4pm PST.',
 contentHash:'1476110753240acbe5ab25e52b629e795b7d822a3a3c4966a22c5152034d365a',
};
export const isDec27PlusCompletionNext=(text,{id,author='',publishedAt,truncated=false}={})=>
 !truncated&&id===dec27PlusCompletionNext.id&&author.toLowerCase()===dec27PlusCompletionNext.author&&publishedAt===dec27PlusCompletionNext.publishedAt&&text===dec27PlusCompletionNext.body;
// Verified holiday-cycle announcements: the fourth is a deadline; the fifth is untimed.
export const dec29ResetAnnouncements=[
 {id:'2137685978311720999',author:'thsottiaux',publishedAt:'2026-12-28T23:03:48.171Z',body:"We thought about shipping some spyware, but instead we're going to stick to the script and ship a reset by 4pm PST. Enjoy.",excerpt:"We thought about shipping some spyware, but instead we're going to stick to the script and ship a reset by 4pm PST.",contentHash:'08203a7c5ff6e9222efee60ba914270e27edfeaf0dd8a216ac39591e8432a5da',schedule:{resetAt:'2026-12-29T00:00:00.000Z',sourceTimezone:'PST',approximate:false,timeBasis:'literal-source-offset',timeKind:'deadline'}},
 {id:'2137714741552595054',author:'thsottiaux',publishedAt:'2026-12-29T00:58:05.862Z',body:'We will reset again tomorrow',excerpt:'We will reset again tomorrow',contentHash:'450627abf8e8721452ab9771f48eede46d7f5cc462c17ed681a23cd5f83fef03',schedule:null},
];
export const isDec29ResetAnnouncementSource=source=>source?.author?.toLowerCase()==='thsottiaux'&&dec29ResetAnnouncements.some(post=>post.id===source.id);
export const reviewedDec29ResetAnnouncement=(text,source={})=>!source.truncated&&isDec29ResetAnnouncementSource(source)?dec29ResetAnnouncements.find(post=>post.id===source.id&&post.publishedAt===source.publishedAt&&post.body===text):undefined;
export function announcementTime(text, publishedAt, {id,truncated=false,author=""}={}) {
 if(id===dec31NextReset.id)return isDec31NextReset(text,{id,author,publishedAt,truncated})?{resetAt:null}:null;
 if(id===dec31ClockClarification.id)return isDec31ClockClarification(text,{id,author,publishedAt,truncated})?{...dec31ClockClarification.schedule}:null;
 if(id===dec31TomorrowReply.id)return isDec31TomorrowReply(text,{id,author,publishedAt,truncated})?{resetAt:null}:null;
 if(isDec29ResetAnnouncementSource({id,author}))return reviewedDec29ResetAnnouncement(text,{id,author,publishedAt,truncated})?.schedule??null;
 if(truncated) return null;
 if(isDec27PlusCompletionNext(text,{id,author,publishedAt})){
  // Posted Dec 26 17:21 PST, tomorrow 16:00 PST = Dec 28 00:00 UTC.
  return {resetAt:'2026-12-28T00:00:00.000Z',sourceTimezone:'PST',approximate:false,timeBasis:'literal-source-offset',timeKind:'deadline'};
 }
 if(isDec25SecondReset(text,{id,author})&&publishedAt===dec25SecondReset.publishedAt){
  // 14:49 PST Dec 25 + one local calendar day, 16:00 PST = Dec 27 00:00 UTC.
  return {resetAt:'2026-12-27T00:00:00.000Z',sourceTimezone:'PST',approximate:false,timeBasis:'literal-source-offset',timeKind:'deadline'};
 }
 // Preserve literal PST when daylight-time usage makes the intended offset ambiguous.
 if(author.toLowerCase()==='thsottiaux'&&isMidnightPacificDeadline(text))return {resetAt:null,sourceTimezone:'PST',deadlineText:'by midnight PST',timeBasis:'source-timezone-ambiguous',timeKind:'deadline',approximate:true};
 // "Before" gives an upper bound. The author's literal PST during daylight
 // time does not resolve whether PST or colloquial Pacific time was intended.
 if(author.toLowerCase()==='thsottiaux'&&isBeforeTenPacificDeadline(text))return {resetAt:null,sourceTimezone:'PST',deadlineText:'tomorrow before 10am PST',timeBasis:'source-timezone-ambiguous',timeKind:'deadline',approximate:true};
 if(author.toLowerCase()==='thsottiaux'&&/^Landing sometime today by EOD PST[.!]?$/i.test(text.trim()))return {resetAt:null,sourceTimezone:'PST',deadlineText:'sometime today by EOD PST',timeBasis:'literal-source-offset',timeKind:'deadline',approximate:true};
 if(author.toLowerCase()==='thsottiaux'&&/^Global reset (?:is )?landing by EOD PST time[.!]?(?:\s+Enjoy[.!]?)?$/i.test(text.trim()))return {resetAt:null,sourceTimezone:'PST',deadlineText:'by EOD PST time',timeBasis:'literal-source-offset',timeKind:'deadline',approximate:true};
 // An explicit "by" clock is a deadline on the source-local posting date.
 const relativeDeadline=author.toLowerCase()==='thsottiaux'&&shortResetDeadline(text);
 if(relativeDeadline) {
  const [,day,hour,minute,half,zone]=relativeDeadline;
  const published=Date.parse(publishedAt);
  if(!Number.isFinite(published))return null;
  const sourceTimezone=zone.toUpperCase(),offset=(sourceTimezone==='PST'?-8:-7)*3600000;
  const local=new Date(published+offset);
  const deadline=Date.UTC(local.getUTCFullYear(),local.getUTCMonth(),local.getUTCDate()+(day.toLowerCase()==='tomorrow'?1:0),Number(hour)%12+(half.toLowerCase()==='pm'?12:0),Number(minute||0))-offset;
  if(deadline<published)return null;
  return {resetAt:new Date(deadline).toISOString(),sourceTimezone,approximate:false,timeBasis:'literal-source-offset',timeKind:'deadline'};
 }
 const beforeToday=author.toLowerCase()==='thsottiaux' && shortBeforeTodayDeadline(text);
 if(beforeToday){
  const [,hour,minute,half,zone]=beforeToday,published=Date.parse(publishedAt);
  if(!Number.isFinite(published)||typeof publishedAt!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(publishedAt)||new Date(published).toISOString()!==publishedAt.replace(/(?<!\.\d{3})Z$/,'.000Z'))return null;
  const sourceTimezone=zone.toUpperCase(),offset=(sourceTimezone==='PST'?-8:-7)*3600000,local=new Date(published+offset);
  const deadline=Date.UTC(local.getUTCFullYear(),local.getUTCMonth(),local.getUTCDate(),Number(hour)%12+(half.toLowerCase()==='pm'?12:0),Number(minute||0))-offset;
  if(deadline<=published)return null;
  return {resetAt:new Date(deadline).toISOString(),sourceTimezone,approximate:false,timeBasis:'literal-source-offset',timeKind:'deadline'};
 }
 const byClock=author.toLowerCase()==='thsottiaux' && text.match(/\bReset lands by (1[0-2]|[1-9])(?::([0-5]\d))?\s*(am|pm)\s*(PST|PDT)\.\s*(?:Enjoy\.\s*)?$/i);
 if (byClock) {
  const published=Date.parse(publishedAt);
  if (!Number.isFinite(published)) return null;
  const sourceTimezone=byClock[4].toUpperCase(), offset=(sourceTimezone==='PST'?-8:-7)*3600000;
  const local=new Date(published+offset);
  const deadline=Date.UTC(local.getUTCFullYear(),local.getUTCMonth(),local.getUTCDate(),Number(byClock[1])%12+(byClock[3].toLowerCase()==='pm'?12:0),Number(byClock[2]||0))-offset;
  if (deadline<published) return null;
  return {resetAt:new Date(deadline).toISOString(),sourceTimezone,approximate:false,timeBasis:'literal-source-offset',timeKind:'deadline'};
 }
 const leadingDay=(author.toLowerCase()==='thsottiaux'&&shortGlobalReset(text))||text.match(/\b(?:lands?|landing)\s+(today|tomorrow)\s+(around\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\s*(PST|PDT|UTC|GMT)\b/i);
 const match=leadingDay ? [leadingDay[0],leadingDay[2],leadingDay[3],leadingDay[4],leadingDay[5],leadingDay[6],leadingDay[1]] : text.match(/\b(?:lands?|landing|reset.{0,30}(?:at|around))\s+(around\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\s*(PST|PDT|UTC|GMT)\s*(today|tomorrow)?\b/i);
 if(!match) {
  // User-approved fallback to Tibo's literal PST convention, not a claim
  // about his live location. Prior originals: 2097043464538264003, 2094144275957350900.
  if(author.toLowerCase()!=='thsottiaux'||!/a reset is (?:also )?landing by midnight today\./i.test(text))return null;
  const published=Date.parse(publishedAt);if(!Number.isFinite(published))return null;
  const local=new Date(published-8*3600000);
  const deadline=Date.UTC(local.getUTCFullYear(),local.getUTCMonth(),local.getUTCDate()+1)+8*3600000;
  return {resetAt:new Date(deadline).toISOString(),sourceTimezone:'PST',approximate:true,timeBasis:'author-usual-PST',timeKind:'deadline'};
 }
 let hour=Number(match[2]);const minute=Number(match[3]||0);
 if(hour<1||hour>12||minute>59) return null;
 hour=hour%12+(match[4].toLowerCase()==='pm'?12:0);
 const zone=match[5].toUpperCase();const offset={PST:-8,PDT:-7,UTC:0,GMT:0}[zone];
 const published=Date.parse(publishedAt);if(!Number.isFinite(published))return null;
 const date=new Date(published+offset*3600000);
 const days=match[6]?.toLowerCase()==='tomorrow'?1:0;
 const instant=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()+days,hour,minute)-offset*3600000;
 // No bare clock inferred to mean tomorrow because it has passed.
 return {resetAt:new Date(instant).toISOString(),sourceTimezone:zone,approximate:!!match[1],timeBasis:'literal-source-offset'};
}
