import {dec19Completion,reviewedDec26DailyResetReply,dec26ResetProgress,isDec26ResetProgress,dec28ResetStart,isDec28ResetStart,dec30ResetRollout,isDec30ResetRollout,dec31NoResetReply,isDec31NoResetReply} from './evidence.mjs';
import {dec25SecondReset,isDec25SecondReset,dec25SecondResetHash,dec27PlusCompletionNext,isDec27PlusCompletionNext,reviewedDec29ResetAnnouncement} from './announcement-time.mjs';
import {escapeHtml as e} from './shared.mjs';

export const translationLanguages=['zh','zh-Hant','ja','ko','es','fr','de','ar'];
const labels={en:['Translation','Original text; translation pending'],zh:['译文','原文 · 译文待更新'],'zh-Hant':['譯文','原文 · 譯文待更新'],ja:['翻訳','原文・翻訳待ち'],ko:['번역','원문 · 번역 대기 중'],es:['Traducción','Original · traducción pendiente'],fr:['Traduction','Original · traduction en attente'],de:['Übersetzung','Original · Übersetzung ausstehend'],ar:['ترجمة','النص الأصلي · الترجمة قيد الانتظار']};

// Recognize provider failure boilerplate, not mentions of the provider itself.
// This shared guard protects both freshly returned text and old cached values.
export function isProviderErrorText(text){
 if(typeof text!=='string')return false;
 const value=text.normalize('NFKC').replace(/[’‘]/g,"'").trim();
 return [
  /\b(?:you're|you are) using an (?:older|old|outdated) version of DeepL\b/i,
  /您(?:正在)?使用[旧舊]版本的\s*DeepL/u,
  /\bSie verwenden eine (?:ältere|veraltete) Version von DeepL\b/iu,
  /\bVous utilisez une (?:ancienne|vieille) version de DeepL\b/iu,
  /\bEst[aá]s usando una versi[oó]n (?:antigua|anterior) de DeepL\b/iu,
  /DeepLの古いバージョンをご利用中/u,
  /^(?:error:\s*)?(?:translation (?:failed|unavailable)|(?:deepl|translation service) (?:error|unavailable|temporarily unavailable|rate limit exceeded|quota exceeded))(?:[.!:]\s*.*)?$/i,
 ].some(pattern=>pattern.test(value));
}

// A translation belongs to an exact source version, never just a post ID.
export function translatedText(event,lang){
 const entry=event?.localized;
 const text=entry?.texts?.[lang];
 const valid=entry?.excerpt===event?.excerpt&&entry?.contentHash===event?.contentHash&&typeof text==='string'&&text.trim()&&text.length<=1200&&!isProviderErrorText(text);
 return lang!=='en'&&valid?{text,lang,translated:true}:{text:event?.excerpt||'',lang:'en',translated:false};
}
// A localized event page is indexable only when its post text is really translated;
// otherwise it repeats the English original and points search engines there.
export function indexableEventLanguage(event,lang){return lang==='en'||translatedText(event,lang).translated;}
export function postText(event,lang,className='excerpt',tag='p'){
 const value=translatedText(event,lang),label=labels[lang]||labels.en;
 const preview=`<${tag} class="${className}" lang="${e(value.lang)}" dir="${value.lang==='ar'?'rtl':'ltr'}">${e(value.text)}</${tag}>${lang==='en'?'':`<small class="translation-note">${e(label[value.translated?0:1])}</small>`}`;
 if(!event.fullText||event.truncated)return preview;
 const entry=event.localized,translated=lang!=='en'&&entry?.contentHash===event.contentHash&&entry?.fullText===event.fullText&&typeof entry?.fullTexts?.[lang]==='string'&&entry.fullTexts[lang].trim()&&!isProviderErrorText(entry.fullTexts[lang]);
 const full=translated?entry.fullTexts[lang]:event.fullText,fullLang=translated?lang:'en',actions=expandLabels[lang]||expandLabels.en;
 const continuousPreview=`<${tag} class="${className} post-preview" lang="${e(fullLang)}" dir="${fullLang==='ar'?'rtl':'ltr'}">${e(full)}</${tag}>${lang==='en'?'':`<small class="translation-note">${e(label[translated?0:1])}</small>`}`;
 return `<div class="post-body">${continuousPreview}<details class="post-full" data-post-id="${e(event.id)}"><summary><span class="expand-label">${e(actions[0])}</span><span class="collapse-label">${e(actions[1])}</span></summary><${tag} class="full-post-text ${className}" lang="${e(fullLang)}" dir="${fullLang==='ar'?'rtl':'ltr'}">${e(full)}</${tag}>${lang==='en'?'':`<small class="translation-note">${e(label[translated?0:1])}</small>`}</details></div>`;
}
const expandLabels={en:['Read full post','Show less'],zh:['展开全文','收起全文'],'zh-Hant':['展開全文','收起全文'],ja:['全文を表示','折りたたむ'],ko:['전체 글 보기','접기'],es:['Leer publicación completa','Mostrar menos'],fr:['Lire la publication complète','Réduire'],de:['Vollständigen Beitrag lesen','Weniger anzeigen'],ar:['عرض المنشور كاملاً','عرض أقل']};

// Reviewed short progress wording, bound to the exact official source version.
// “Banked” means saved reset credit here, not a financial bank or a global reset.
export function reviewedTranslation(event,cached){
 if(event&&isDec31NoResetReply(event.fullText,event)&&event.contentHash===dec31NoResetReply.contentHash&&event.excerpt===dec31NoResetReply.body){
  const texts={zh:'今天不重置，今天不重置。','zh-Hant':'今天不重置，今天不重置。',ja:'今日はありません。今日はありません。',ko:'오늘은 아니에요, 오늘은 아니에요.',es:'Hoy no, hoy no.',fr:'Pas aujourd’hui, pas aujourd’hui.',de:'Heute nicht, heute nicht.',ar:'ليس اليوم، ليس اليوم.'};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:{...texts},provider:'editorial-review'};
 }

 if(event&&isDec30ResetRollout(event.fullText,event)&&event.contentHash===dec30ResetRollout.contentHash&&event.excerpt===dec30ResetRollout.excerpt){
  const texts={"zh":"好，已经开始了，最迟会在太平洋标准时间下午6点完成传播。","zh-Hant":"好，已經開始了，最遲會在太平洋標準時間下午6點完成傳播。","ja":"よし、始まりました。太平洋標準時の午後6時までに反映されます。","ko":"좋습니다. 시작했습니다. 태평양 표준시 오후 6시까지 반영될 예정입니다.","es":"Vale, ya estamos en marcha. Se propagará a más tardar a las 6 p. m. (hora estándar del Pacífico).","fr":"C’est parti. Le déploiement sera propagé d’ici 18 h (heure normale du Pacifique).","de":"Okay, es geht los. Bis 18 Uhr (Pazifische Standardzeit) wird es ausgerollt sein.","ar":"حسنًا، لقد بدأنا. سيكتمل الانتشار بحلول السادسة مساءً بتوقيت المحيط الهادئ القياسي."},fullTexts={"zh":"好，已经开始了，最迟会在太平洋标准时间下午6点完成传播。接下来一段时间就这最后一次了，好好利用，祝大家节日快乐！","zh-Hant":"好，已經開始了，最遲會在太平洋標準時間下午6點完成傳播。接下來一段時間就這最後一次了，好好利用，祝大家節日快樂！","ja":"よし、始まりました。太平洋標準時の午後6時までに反映されます。しばらくはこれが最後です。有効に使ってください。皆さん、よい休暇を！","ko":"좋습니다. 시작했습니다. 태평양 표준시 오후 6시까지 반영될 예정입니다. 당분간 마지막이니 잘 활용하시고 모두 즐거운 연휴 보내세요!","es":"Vale, ya estamos en marcha. Se propagará a más tardar a las 6 p. m. (hora estándar del Pacífico). Será el último por un tiempo; aprovéchenlo y felices fiestas a todos.","fr":"C’est parti. Le déploiement sera propagé d’ici 18 h (heure normale du Pacifique). Ce sera le dernier pour un moment : profitez-en bien et bonnes fêtes à toutes et à tous !","de":"Okay, es geht los. Bis 18 Uhr (Pazifische Standardzeit) wird es ausgerollt sein. Das ist der letzte Reset für eine Weile. Nutzt ihn gut und schöne Feiertage euch allen!","ar":"حسنًا، لقد بدأنا. سيكتمل الانتشار بحلول السادسة مساءً بتوقيت المحيط الهادئ القياسي. ستكون هذه المرة الأخيرة لفترة، فاستفيدوا منها جيدًا، وأعيادًا سعيدة للجميع!"};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts,provider:'editorial-review'};
 }
 const holiday=event&&reviewedDec29ResetAnnouncement(event.fullText,event);
 if(holiday&&event.contentHash===holiday.contentHash&&event.excerpt===holiday.excerpt){
  const fourth=holiday.id==='2137685978311720999';
  const texts=fourth?{zh:'我们原本想发布些间谍软件，不过还是照原计划来，在太平洋标准时间下午4点前执行一次额度重置。','zh-Hant':'我們原本想發布些間諜軟體，不過還是照原計畫來，在太平洋標準時間下午4點前執行一次額度重置。',ja:'スパイウェアを出そうかとも思いましたが、やはり予定どおり太平洋標準時の午後4時までにリセットを実施します。',ko:'스파이웨어를 배포할까 생각했지만, 그냥 예정대로 태평양 표준시 오후 4시까지 리셋을 진행하겠습니다.',es:'Pensamos en lanzar algún software espía, pero en vez de eso seguiremos con lo previsto y aplicaremos un restablecimiento a más tardar a las 4 p. m. (hora estándar del Pacífico).',fr:'On a pensé à sortir un logiciel espion, mais on va plutôt s’en tenir au programme et procéder à une réinitialisation d’ici 16 h (heure normale du Pacifique).',de:'Wir haben darüber nachgedacht, etwas Spionagesoftware auszuliefern, bleiben aber lieber beim Plan und führen bis 16 Uhr (Pazifische Standardzeit) einen Reset durch.',ar:'فكرنا في إطلاق بعض برامج التجسس، لكننا سنلتزم بالخطة بدلاً من ذلك ونُجري إعادة تعيين بحلول الرابعة مساءً بتوقيت المحيط الهادئ القياسي.'}:{zh:'明天我们还会再重置一次。','zh-Hant':'明天我們還會再重置一次。',ja:'明日もリセットします。',ko:'내일도 다시 리셋하겠습니다.',es:'Mañana volveremos a aplicar un restablecimiento.',fr:'Nous ferons une nouvelle réinitialisation demain.',de:'Morgen gibt es wieder einen Reset.',ar:'سنجري إعادة تعيين أخرى غداً.'};
  const outro={zh:'祝大家愉快！','zh-Hant':'祝大家愉快！',ja:'お楽しみに。',ko:' 즐겁게 이용하세요.',es:' ¡Que lo disfruten!',fr:' Profitez-en bien !',de:' Viel Spaß!',ar:' استمتعوا!'};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:Object.fromEntries(translationLanguages.map(lang=>[lang,texts[lang]+(fourth?outro[lang]:'')])),provider:'editorial-review'};
 }

 if(event&&isDec28ResetStart(event.fullText,event)&&event.contentHash===dec28ResetStart.contentHash){
  const texts={zh:'今天太平洋标准时间下午4点，某个东西被按下了。全世界需要10–15分钟才会察觉。','zh-Hant':'今天太平洋標準時間下午4點，某個東西被按下了。全世界需要10–15分鐘才會察覺。',ja:'今日の午後4時（太平洋標準時）、何かが押されました。世界が気づくまで10〜15分かかります。',ko:'오늘 오후 4시(태평양 표준시), 무언가가 눌렸습니다. 전 세계가 알아차리려면 10~15분 걸립니다.',es:'Hoy, a las 4 p. m. (hora estándar del Pacífico), se pulsó algo. El mundo tardará entre 10 y 15 minutos en darse cuenta.',fr:'Aujourd’hui à 16 h (heure normale du Pacifique), on a appuyé sur quelque chose. Il faut 10 à 15 minutes pour que le monde s’en aperçoive.',de:'Heute um 16 Uhr (Pazifische Standardzeit) wurde etwas gedrückt. Es dauert 10–15 Minuten, bis die Welt es bemerkt.',ar:'اليوم في الرابعة مساءً بتوقيت المحيط الهادئ القياسي، تم الضغط على شيء ما. يستغرق الأمر من 10 إلى 15 دقيقة حتى يلاحظ العالم ذلك.'};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:{...texts},provider:'editorial-review'};
 }
 if(event&&isDec27PlusCompletionNext(event.fullText,event)&&event.contentHash===dec27PlusCompletionNext.contentHash&&event.excerpt===dec27PlusCompletionNext.excerpt){
  const texts={
   zh:'Plus 额度重置遇到了一点卡顿，但现在已经完成了。明天还会再来一次庆祝节日，将于下午 4 点（太平洋标准时间）前生效。',
   'zh-Hant':'Plus 額度重置遇到了一點卡頓，但現在已經完成了。明天還會再來一次慶祝節日，將於下午 4 點（太平洋標準時間）前生效。',
   ja:'Plus の利用枠のリセットに少し遅れが出ましたが、完了しました。祝日を祝って、明日ももう一度リセットします。午後4時（太平洋標準時）までに反映されます。',
   ko:'Plus 한도 초기화에 약간의 지연이 있었지만 이제 완료됐습니다. 연휴를 기념해 내일 한 번 더 초기화합니다. 오후 4시(태평양 표준시)까지 적용됩니다.',
   es:'El restablecimiento de Plus sufrió un pequeño retraso, pero ya se ha completado. Mañana habrá otro para celebrar las fiestas. Se aplicará a más tardar a las 4 p. m. (hora estándar del Pacífico).',
   fr:'La réinitialisation de Plus a pris un peu de retard, mais elle est maintenant terminée. Une autre aura lieu demain pour célébrer les fêtes. Elle sera appliquée au plus tard à 16 h (heure normale du Pacifique).',
   de:'Beim Plus-Reset gab es eine kleine Verzögerung, aber er ist jetzt abgeschlossen. Zur Feier der Feiertage folgt morgen ein weiterer Reset, spätestens um 16 Uhr (Pazifische Standardzeit).',
   ar:'تأخرت إعادة تعيين حدود Plus قليلاً، لكنها اكتملت الآن. وغداً ستكون هناك إعادة تعيين أخرى احتفالاً بالأعياد، وستُطبَّق بحلول الرابعة مساءً بتوقيت المحيط الهادئ القياسي.',
  };
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:{...texts},provider:'editorial-review'};
 }
 if(event&&isDec26ResetProgress(event.fullText,event)&&event.contentHash===dec26ResetProgress.contentHash){
  const texts={zh:'再等 15 分钟，应该就都准备好了。','zh-Hant':'再等 15 分鐘，應該就都準備好了。',ja:'あと15分待ってください。準備が整うはずです。',ko:'15분만 기다려 주세요. 그러면 준비가 될 겁니다.',es:'Dale 15 minutos; debería estar todo listo.',fr:'Attendez encore 15 minutes, tout devrait être prêt.',de:'Gebt dem Ganzen 15 Minuten, dann sollte alles bereit sein.',ar:'انتظروا 15 دقيقة، يُفترض أن يصبح كل شيء جاهزاً.'};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:{...texts},provider:'editorial-review'};
 }
 const daily=event&&reviewedDec26DailyResetReply(event.fullText,event);
 if(daily&&event.contentHash===daily.contentHash){
  const texts=daily.id==='2136713824992731588'?{"zh": "要不接下来几天，我每天都重置一次？", "zh-Hant": "要不接下來幾天，我每天都重置一次？", "ja": "これから数日間、毎日リセットするのはどう？", "ko": "앞으로 며칠간 매일 리셋하는 건 어때요?", "es": "¿Y si hago un restablecimiento cada día durante unos días?", "fr": "Et si je faisais une réinitialisation chaque jour pendant quelques jours ?", "de": "Wie wäre es, wenn ich ein paar Tage lang jeden Tag einen Reset durchführe?", "ar": "ما رأيكم لو أعدت ضبط الحدود كل يوم لبضعة أيام؟"}:{"zh": "等着瞧吧。", "zh-Hant": "等著瞧吧。", "ja": "まあ見てて。", "ko": "두고 봐요.", "es": "Ya verás.", "fr": "Tu verras.", "de": "Warte nur ab.", "ar": "انتظر وسترى."};
  const outro={"zh": "另外，Chubby，圣诞快乐！", "zh-Hant": "另外，Chubby，聖誕快樂！", "ja": "それと、Chubby、メリークリスマス。", "ko": " 그리고 Chubby, 메리 크리스마스!", "es": " Además, ¡feliz Navidad, Chubby!", "fr": " Et joyeux Noël, Chubby !", "de": " Und frohe Weihnachten, Chubby!", "ar": " وأيضًا، عيد ميلاد مجيد يا Chubby!"};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:Object.fromEntries(translationLanguages.map(lang=>[lang,texts[lang]+(daily.id==='2136713824992731588'?outro[lang]:'')])),provider:'editorial-review'};
 }
 if(event&&isDec25SecondReset(event.fullText,event)&&event.contentHash===dec25SecondResetHash(event.fullText)&&event.excerpt===dec25SecondReset.excerpt){
  const texts={
   zh:'本轮重置已基本生效。第二次重置将于明天下午4点（太平洋标准时间）前生效。',
   'zh-Hant':'本輪重置已基本生效。第二次重置將於明天下午4點（太平洋標準時間）前生效。',
   ja:'今回のリセットはほぼ反映されました。2回目のリセットは明日の午後4時（太平洋標準時）までに反映されます。',
   ko:'이번 리셋은 대부분 반영됐습니다. 두 번째 리셋은 내일 오후 4시(태평양 표준시)까지 적용됩니다.',
   es:'El restablecimiento ya se ha aplicado en su mayor parte. El segundo se aplicará mañana a más tardar a las 4 p. m. (hora estándar del Pacífico).',
   fr:'La réinitialisation a été déployée en grande partie. La deuxième sera déployée demain au plus tard à 16 h (heure normale du Pacifique).',
   de:'Der Reset ist größtenteils ausgerollt. Der zweite Reset folgt morgen bis spätestens 16 Uhr (Pazifische Standardzeit).',
   ar:'تم تطبيق إعادة ضبط حدود الاستخدام إلى حد كبير. ستُطبق المرة الثانية غدًا بحلول الساعة الرابعة مساءً بتوقيت المحيط الهادئ القياسي.',
  };
  const outro={zh:'祝大家节日愉快！','zh-Hant':'祝大家佳節愉快！',ja:'よい休暇を。',ko:' 즐거운 연휴 보내세요.',es:' ¡Felices fiestas!',fr:' Bonnes fêtes !',de:' Schöne Feiertage!',ar:' أعياد سعيدة!'};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:Object.fromEntries(translationLanguages.map(lang=>[lang,texts[lang]+outro[lang]])),provider:'editorial-review'};
 }
 if(event?.id===dec19Completion.id && event.author===dec19Completion.author &&
    event.excerpt==='Back to 100%.' &&
    ((event.fullText===dec19Completion.body && event.contentHash===dec19Completion.bodyHash) ||
     (event.fullText===dec19Completion.body+dec19Completion.quoteSuffix && event.contentHash===dec19Completion.quoteBodyHash))){
  const texts={
   zh:'恢复到 100% 了。','zh-Hant':'恢復到 100% 了。',ja:'100%に戻りました。',ko:'100%로 돌아왔어요.',
   es:'De vuelta al 100 %.',fr:'De retour à 100 %.',de:'Wieder bei 100 %.',ar:'عادت إلى 100٪.',
  };
  const outro={zh:'这个周末你打算做什么？','zh-Hant':'這個週末你打算做什麼？',ja:'今週末は何をしますか？',ko:'이번 주말에 뭐 하실 건가요?',es:' ¿Qué vas a hacer este fin de semana?',fr:' Qu’allez-vous faire ce week-end ?',de:' Was machst du dieses Wochenende?',ar:' ماذا ستفعل في عطلة نهاية الأسبوع؟'};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:Object.fromEntries(translationLanguages.map(lang=>[lang,texts[lang]+outro[lang]])),provider:'editorial-review'};
 }
 const resetDeadline='Reset landing tomorrow by 4pm PST.';
 if(event?.id==='2134162240869916889'&&event.author==='thsottiaux'&&event.contentHash==='aff1e34041da8c3295d1df064bd33f355e3e28963346cf03b9c8e81ee0085955'&&event.excerpt===resetDeadline&&event.fullText==='OK fine. '+resetDeadline+' Merry GPT-6.3 Astra.'){
  const texts={
   zh:'重置最迟将于明天下午 4 点（太平洋标准时间）生效。',
   'zh-Hant':'重置最遲將於明天下午 4 點（太平洋標準時間）生效。',
   ja:'リセットは明日の午後4時（太平洋標準時）までに反映されます。',
   ko:'리셋은 내일 오후 4시(태평양 표준시)까지 적용됩니다.',
   es:'El restablecimiento se aplicará mañana a más tardar a las 4 p. m. (hora estándar del Pacífico).',
   fr:'La réinitialisation prendra effet demain au plus tard à 16 h (heure normale du Pacifique).',
   de:'Der Reset tritt morgen bis spätestens 16 Uhr (Pazifische Standardzeit) in Kraft.',
   ar:'ستتم إعادة تعيين حدود الاستخدام غدًا بحلول الساعة الرابعة مساءً بتوقيت المحيط الهادئ القياسي.',
  };
  const intro={zh:'好吧。','zh-Hant':'好吧。',ja:'わかりました。',ko:'좋아요. ',es:'Vale. ',fr:'D’accord. ',de:'Na gut. ',ar:'حسنًا. '};
  const outro={zh:'祝大家 GPT-6.3 Astra 快乐！','zh-Hant':'祝大家 GPT-6.3 Astra 快樂！',ja:'メリー GPT-6.3 Astra！',ko:'메리 GPT-6.3 Astra!',es:' ¡Feliz GPT-6.3 Astra!',fr:' Joyeux GPT-6.3 Astra !',de:' Frohes GPT-6.3 Astra!',ar:' GPT-6.3 Astra سعيدًا للجميع!'};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:Object.fromEntries(translationLanguages.map(lang=>[lang,intro[lang]+texts[lang]+outro[lang]])),provider:'editorial-review'};
 }
 if(event?.id==='2117035794678546764'&&event.author==='thsottiaux'&&event.contentHash==='2ce701372e9688500219169fcf0bb23c23b07bcf9c8ade9a05cd5b6b3179b96f'&&event.fullText==='Day 28/ Banked 2/2'&&event.excerpt===event.fullText){
  const texts={zh:'第 28 天 / 已储存 2/2','zh-Hant':'第 28 天 / 已儲存 2/2',ja:'28日目 / ストック済み 2/2',ko:'28일째 / 적립 완료 2/2',es:'Día 28/ Guardado 2/2',fr:'Jour 28/ Mis en réserve 2/2',de:'Tag 28/ Gespeichert 2/2',ar:'اليوم 28/ تم الادخار 2/2'};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:{...texts},provider:'editorial-review'};
 }
 const day26='Day 26/ You can now easily switch between multiple accounts on mobile, and coming soon to desktop too. Next two days will be resets… banked… do with this what you may 👀.';
 if(event?.id==='2116405414921384099'&&event.author==='thsottiaux'&&event.contentHash==='e2414b20f80c27ddb3f6ab34633d145fe83117f623f30b88cc9993e65fd6eee4'&&event.fullText===day26&&event.excerpt==='Next two days will be resets… banked… do with this what you may 👀.'){
  const base=cached?.contentHash===event.contentHash&&cached?.fullText===event.fullText&&cached?.excerpt===event.excerpt?cached:{};
  const texts={fr:'Les deux prochains jours, il y aura des réinitialisations à conserver pour plus tard… à vous d’en faire ce que vous voulez 👀.',ko:'앞으로 이틀 동안은 나중에 사용할 수 있도록 저장해 두는 리셋입니다… 이걸 어떻게 활용할지는 여러분에게 맡길게요 👀.'};
  const fullTexts={fr:'Jour 26/ Vous pouvez désormais passer facilement d’un compte à l’autre sur mobile ; cette fonction arrivera bientôt aussi sur ordinateur. '+texts.fr,ko:'26일째 / 이제 모바일에서 여러 계정 간에 쉽게 전환할 수 있으며, 데스크톱에서도 곧 지원될 예정입니다. '+texts.ko};
  return {...base,excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts:{...base.texts,...texts},fullTexts:{...base.fullTexts,...fullTexts},reviewedLanguages:['fr','ko']};
 }

 if(event?.id==='2116942192497533418'&&event.author==='thsottiaux'&&event.contentHash==='3406c8366e6f3c4fee5116f672dc271f41189762ec5b12d3a72d907633441600'&&event.fullText==='I demand a banked reset'&&event.excerpt===event.fullText){
  const texts={zh:'我要求来一次可储存的重置','zh-Hant':'我要求來一次可儲存的重置',ja:'ストックできるリセットを要求します',ko:'저장해 둘 수 있는 초기화를 요구합니다',es:'Exijo un restablecimiento que pueda guardar',fr:'Je réclame une réinitialisation à mettre en réserve',de:'Ich fordere einen Reset zum Aufsparen',ar:'أطالب بإعادة ضبط يمكن ادخارها'};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:{...texts},provider:'editorial-review'};
 }
 if(event?.id!=='2116692529970311254'||event.author!=='thsottiaux'||event.contentHash!=='5915a6e0f9c1c184eb0caed04eecc59fbe1f2da78ff5a27d7c826b55be5b9c06'||event.fullText!=='Banked 1/2'||event.excerpt!=='Banked 1/2')return null;
 const texts={zh:'已储存 1/2','zh-Hant':'已儲存 1/2',ja:'ストック済み 1/2',ko:'적립 완료 1/2',es:'Guardado 1/2',fr:'Mis en réserve 1/2',de:'Gespeichert 1/2',ar:'تم الادخار 1/2'};
 return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:{...texts},provider:'editorial-review'};
}
