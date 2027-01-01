import {dec31NextReset,isDec31NextReset,dec31TomorrowReply,isDec31TomorrowReply,dec31ClockClarification,isDec31ClockClarification} from './announcement-time.mjs';
const dec31NextResetTranslations={
  "zh": [
    "在宣布今年最后一次重置时，我已经安排好另一次重置了。明天见。",
    "我想向大家说声抱歉。\n\n12 月我们推出了这么多东西，本来应该更加透明地和大家沟通。在短短几周内推出 GPT-6.3 Astra、原生音视频理解、Codex 的 Persistent 模式、Skydive、GPT-Live-1.2 和 GPT-Ada，确实太多了。不管当时的理由是什么。\n\n我们给了大家 3 倍的 Astra 使用额度。后来我注意到，随着大家使用它，这个数字在下降，于是几次出手干预。\n\n你们不应该非得打开 X 的通知，才能知道今晚还睡不睡觉。我认为这不对，大家值得拥有更好的开发者体验。\n\n很多人问这件事是怎么发生的。是我们这里的人决定何时重置你们的使用额度。这一次，作出决定的人就是我。\n\n看过日志后，我可以确认，在我禁用额度限制之前，它一直完全按预期运行。\n\n我知道，现在我说那是今年最后一次重置时，有些人已经不那么信任我了。我理解，光道歉并不能弥补这一切。为了做到完全透明，在宣布今年最后一次重置时，我已经安排好另一次重置了。明天见。"
  ],
  "zh-Hant": [
    "在宣布今年最後一次重置時，我已經安排好另一次重置了。明天見。",
    "我想向大家說聲抱歉。\n\n12 月我們推出了這麼多東西，本來應該更透明地和大家溝通。在短短幾週內推出 GPT-6.3 Astra、原生音訊與影片理解、Codex 的 Persistent 模式、Skydive、GPT-Live-1.2 和 GPT-Ada，確實太多了。不管當時的理由是什麼。\n\n我們給了大家 3 倍的 Astra 使用額度。後來我注意到，隨著大家使用它，這個數字在下降，於是幾次出手干預。\n\n你們不應該非得打開 X 的通知，才能知道今晚還睡不睡覺。我認為這不對，大家值得擁有更好的開發者體驗。\n\n很多人問這件事是怎麼發生的。是我們這裡的人決定何時重置你們的使用額度。這一次，作出決定的人就是我。\n\n看過日誌後，我可以確認，在我停用額度限制之前，它一直完全按預期運作。\n\n我知道，現在我說那是今年最後一次重置時，有些人已經不那麼信任我了。我理解，光道歉並不能彌補這一切。為了做到完全透明，在宣布今年最後一次重置時，我已經安排好另一次重置了。明天見。"
  ],
  "ja": [
    "今年最後のリセットを発表した時点で、すでにもう一度リセットする予定を入れていました。また明日。",
    "まず、お詫びしたいと思います。\n\n12月にこれほど多くのものをリリースしたことについて、もっと透明性をもって伝えるべきでした。GPT-6.3 Astra、ネイティブの音声・動画理解、CodexのPersistentモード、Skydive、GPT-Live-1.2、GPT-Adaをわずか数週間のうちにリリースしたのは、あまりにも多すぎました。どんな理由があったにせよ。\n\nAstraの利用枠を3倍にしました。その後、皆さんが利用するにつれてその数字が下がっていることに気づき、何度か介入しました。\n\n今夜寝ることになるのかどうかを知るために、Xの通知をオンにしなければならないなんて、おかしいと思います。皆さんには、もっと良い開発者体験が提供されるべきです。\n\nなぜこんなことが起きたのか、多くの方から質問をいただきました。皆さんのレート制限をいつリセットするかは、ここにいる人間が決めています。今回、その人間は私でした。\n\nログを確認した結果、私が制限を無効にするまでは、レート制限が意図どおりに機能していたことを確認できました。\n\n今年最後のリセットだと言った私を、以前ほど信頼できなくなった方もいると思います。その気持ちは分かりますし、謝罪だけでは解決しません。すべてを明らかにすると、今年最後のリセットを発表した時点で、すでにもう一度リセットする予定を入れていました。また明日。"
  ],
  "ko": [
    "올해 마지막 리셋을 발표했을 때 이미 또 한 번의 리셋을 예정해 두었습니다. 내일 뵙겠습니다.",
    "먼저 죄송하다는 말씀을 드리고 싶습니다.\n\n12월에 그토록 많은 것을 출시하면서, 훨씬 더 투명하게 소통했어야 했습니다. 불과 몇 주 만에 GPT-6.3 Astra, 네이티브 오디오 및 영상 이해, Codex의 Persistent 모드, Skydive, GPT-Live-1.2, GPT-Ada를 출시한 것은 과도했습니다. 어떤 이유가 있었든 말입니다.\n\nAstra의 사용 한도를 3배로 늘려 드렸습니다. 그런데 여러분이 사용하면서 그 수치가 내려가고 있다는 사실을 알아차렸고, 여러 차례 개입했습니다.\n\n오늘 밤 잠자리에 들 수 있을지를 알려고 X 알림까지 켜 두어야 해서는 안 됩니다. 그건 옳지 않다고 생각하며, 여러분은 더 나은 개발자 경험을 누릴 자격이 있습니다.\n\n왜 이런 일이 생겼는지 많은 분이 물으셨습니다. 여러분의 사용 한도를 언제 리셋할지는 이곳의 사람이 결정합니다. 이번 경우 그 사람은 저였습니다.\n\n로그를 검토한 결과, 제가 한도를 비활성화하기 전까지는 사용 한도가 의도한 대로 정확하게 작동했음을 확인할 수 있었습니다.\n\n올해 마지막 리셋이라고 말한 저를 이제 덜 믿는 분들도 있다는 것을 압니다. 이해합니다. 사과만으로는 해결되지 않을 것입니다. 완전히 투명하게 말씀드리자면, 올해 마지막 리셋을 발표했을 때 이미 또 한 번의 리셋을 예정해 두었습니다. 내일 뵙겠습니다."
  ],
  "es": [
    "Cuando anuncié el último restablecimiento del año, ya había programado otro. Hasta mañana.",
    "Quiero decirles que lo sentimos.\n\nDeberíamos haber sido mucho más transparentes sobre la cantidad de cosas que lanzamos en diciembre. Lanzar GPT-6.3 Astra, comprensión nativa de audio y vídeo, el modo Persistent de Codex, Skydive, GPT-Live-1.2 y GPT-Ada en apenas un par de semanas fue excesivo. Sean cuales fueran nuestras razones.\n\nLes dimos el triple de uso en Astra. Después noté que esa cifra iba bajando a medida que lo usaban, e intervine en varias ocasiones.\n\nNo deberían tener que activar las notificaciones de X para saber si esta noche se van a ir a dormir. No creo que eso esté bien y merecen una mejor experiencia como desarrolladores.\n\nMuchos de ustedes han preguntado cómo ocurrió esto. Aquí son personas quienes deciden cuándo restablecer sus límites de uso. En este caso concreto, esa persona fui yo.\n\nTras revisar los registros, puedo confirmar que el límite de uso funcionaba exactamente como estaba previsto hasta que lo desactivé.\n\nSé que algunos de ustedes confían menos en mí ahora cuando digo que ese fue el último restablecimiento del año. Lo entiendo, y una disculpa por sí sola no lo va a arreglar. En aras de la total transparencia, cuando anuncié el último restablecimiento del año, ya había programado otro. Hasta mañana."
  ],
  "fr": [
    "Au moment d’annoncer la dernière réinitialisation de l’année, j’en avais déjà programmé une autre. À demain.",
    "Je tiens à vous dire que nous sommes désolés.\n\nNous aurions dû être beaucoup plus transparents sur tout ce que nous avons lancé en décembre. Sortir GPT-6.3 Astra, la compréhension native de l’audio et de la vidéo, le mode Persistent dans Codex, Skydive, GPT-Live-1.2 et GPT-Ada en l’espace de quelques semaines, c’était excessif. Quelles qu’en aient été nos raisons.\n\nNous avons triplé votre quota d’utilisation d’Astra. J’ai ensuite remarqué que ce chiffre diminuait à mesure que vous l’utilisiez, et je suis intervenu à plusieurs reprises.\n\nVous ne devriez pas avoir à activer les notifications sur X pour savoir si vous allez vous coucher ce soir. Je ne trouve pas ça normal et vous méritez une meilleure expérience de développement.\n\nBeaucoup d’entre vous ont demandé comment cela s’était produit. Ce sont des personnes ici qui décident quand réinitialiser vos limites d’utilisation. Dans ce cas précis, cette personne, c’était moi.\n\nAprès avoir examiné les journaux, je peux confirmer que la limite d’utilisation a fonctionné exactement comme prévu jusqu’à ce que je la désactive.\n\nJe sais que certains d’entre vous me font moins confiance maintenant quand je dis que c’était la dernière réinitialisation de l’année. Je le comprends, et des excuses ne suffiront pas à elles seules à y remédier. En toute transparence, au moment d’annoncer la dernière réinitialisation de l’année, j’en avais déjà programmé une autre. À demain."
  ],
  "de": [
    "Als ich den letzten Reset des Jahres ankündigte, hatte ich bereits einen weiteren angesetzt. Bis morgen.",
    "Ich möchte sagen, dass es uns leidtut.\n\nWir hätten viel transparenter kommunizieren müssen, wie viel wir im Dezember veröffentlicht haben. GPT-6.3 Astra, natives Audio- und Videoverständnis, den Persistent-Modus in Codex, Skydive, GPT-Live-1.2 und GPT-Ada innerhalb weniger Wochen herauszubringen, war zu viel. Aus welchen Gründen auch immer.\n\nWir haben euch das Dreifache an Nutzungskontingent für Astra gegeben. Dann fiel mir auf, dass diese Zahl bei der Nutzung sank, und ich habe mehrmals eingegriffen.\n\nIhr solltet nicht die Benachrichtigungen auf X aktivieren müssen, um zu wissen, ob ihr heute Nacht ins Bett gehen werdet. Ich finde das nicht richtig, und ihr verdient eine bessere Erfahrung als Entwickler.\n\nViele von euch haben gefragt, wie es dazu kam. Menschen hier entscheiden, wann eure Nutzungslimits zurückgesetzt werden. In diesem konkreten Fall war ich dieser Mensch.\n\nNach Prüfung der Protokolle kann ich bestätigen, dass das Nutzungslimit genau wie vorgesehen funktionierte, bis ich es deaktivierte.\n\nIch weiß, dass einige von euch mir inzwischen weniger vertrauen, wenn ich sage, das sei der letzte Reset des Jahres gewesen. Das verstehe ich, und eine Entschuldigung allein wird das nicht beheben. Der vollständigen Transparenz halber: Als ich den letzten Reset des Jahres ankündigte, hatte ich bereits einen weiteren angesetzt. Bis morgen."
  ],
  "ar": [
    "عندما أعلنت عن آخر إعادة ضبط في العام، كنت قد جدولت بالفعل إعادة ضبط أخرى. أراكم غدًا.",
    "أود أن أقول لكم إننا آسفون.\n\nكان ينبغي أن نكون أكثر شفافية بكثير بشأن حجم ما أطلقناه في ديسمبر. فقد كان إطلاق GPT-6.3 Astra والفهم المدمج للصوت والفيديو ووضع Persistent في Codex وSkydive وGPT-Live-1.2 وGPT-Ada خلال بضعة أسابيع فقط أمرًا مبالغًا فيه. مهما كانت أسبابنا.\n\nمنحناكم ثلاثة أضعاف حصة الاستخدام على Astra. ثم لاحظت أن هذا الرقم كان ينخفض مع استخدامكم له، فتدخلت في عدة مناسبات.\n\nلا ينبغي أن تضطروا إلى تفعيل الإشعارات على X لكي تعرفوا ما إذا كنتم ستخلدون إلى النوم الليلة. لا أرى أن ذلك صائب، وأنتم تستحقون تجربة تطوير أفضل.\n\nسأل كثيرون منكم كيف حدث هذا. أشخاص هنا يقررون متى تُعاد تهيئة حدود استخدامكم. وفي هذه الحالة تحديدًا، كنت أنا ذلك الشخص.\n\nبعد مراجعة السجلات، يمكنني تأكيد أن حد الاستخدام عمل تمامًا كما كان مقررًا له إلى أن عطّلته.\n\nأعلم أن بعضكم بات يثق بي أقل عندما أقول إن تلك كانت آخر إعادة ضبط في العام. أتفهم ذلك، ولن يصلح الاعتذار وحده الأمر. ومن باب الشفافية التامة، عندما أعلنت عن آخر إعادة ضبط في العام، كنت قد جدولت بالفعل إعادة ضبط أخرى. أراكم غدًا."
  ]
};
import {jan1FullReset,isJan1FullReset,dec19Completion,reviewedDec26DailyResetReply,dec26ResetProgress,isDec26ResetProgress,dec28ResetStart,isDec28ResetStart,dec30ResetRollout,isDec30ResetRollout,dec31NoResetReply,isDec31NoResetReply} from './evidence.mjs';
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
 if(event&&isJan1FullReset(event.fullText,event)&&event.contentHash===jan1FullReset.contentHash&&event.excerpt===jan1FullReset.excerpt){
  const texts={zh:'来一次完整的额度重置，尽情开启新的一年吧。','zh-Hant':'來一次完整的額度重置，盡情開啟新的一年吧。',ja:'利用枠をフルリセットして、最高のスタートを切ってください。',ko:'사용량 한도를 완전히 초기화하고 멋지게 새해를 시작하세요.',es:'Disfruten de un restablecimiento completo de sus cuotas para empezar el año por todo lo alto.',fr:'Profitez d’une réinitialisation complète de vos quotas pour commencer l’année en beauté.',de:'Startet mit einem vollständigen Reset eurer Nutzungslimits stilvoll ins neue Jahr.',ar:'استمتعوا بإعادة تعيين كاملة لحصص الاستخدام لتبدؤوا العام بأفضل حال.'};
  const fullTexts={zh:'祝欧洲和亚洲的每一位朋友新年快乐。世界其他地方的朋友也马上要迎来新年了。愿我们拥有美好的2027年。'+texts.zh,'zh-Hant':'祝歐洲和亞洲的每一位朋友新年快樂。世界其他地方的朋友也馬上要迎來新年了。願我們擁有美好的2027年。'+texts['zh-Hant'],ja:'ヨーロッパとアジアの皆さん、明けましておめでとうございます。世界のほかの地域の皆さんも、もうすぐ新年ですね。素晴らしい2027年になりますように。'+texts.ja,ko:'유럽과 아시아의 모든 분들, 새해 복 많이 받으세요. 세계 다른 지역도 곧 새해를 맞겠네요. 모두에게 멋진 2027년이 되기를 바랍니다. '+texts.ko,es:'Feliz año nuevo a todos en Europa y Asia. Y muy pronto al resto del mundo. Brindemos por un 2027 increíble. '+texts.es,fr:'Bonne année à toutes et à tous en Europe et en Asie. Et bientôt au reste du monde. À une merveilleuse année 2027 ! '+texts.fr,de:'Frohes neues Jahr an alle in Europa und Asien. Und schon bald auch an den Rest der Welt. Auf ein großartiges Jahr 2027! '+texts.de,ar:'عام جديد سعيد للجميع في أوروبا وآسيا، وقريبًا لبقية العالم أيضًا. لنتطلع إلى عام 2027 رائع. '+texts.ar};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts,provider:'editorial-review'};
 }

 if(event&&isDec31ClockClarification(event.fullText,event)&&event.contentHash===dec31ClockClarification.contentHash&&event.excerpt===dec31ClockClarification.excerpt){
  const texts={zh:'太平洋标准时间下午5点','zh-Hant':'太平洋標準時間下午5點',ja:'太平洋標準時の午後5時',ko:'태평양 표준시 오후 5시',es:'5 p. m. (hora estándar del Pacífico)',fr:'17 h (heure normale du Pacifique)',de:'17 Uhr (Pazifische Standardzeit)',ar:'الخامسة مساءً بتوقيت المحيط الهادئ القياسي'};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:{...texts},provider:'editorial-review'};
 }
 if(event&&isDec31TomorrowReply(event.fullText,event)&&event.contentHash===dec31TomorrowReply.contentHash&&event.excerpt===dec31TomorrowReply.excerpt){
  const texts={zh:'明天 = 重置','zh-Hant':'明天 = 重置',ja:'明日 = リセット',ko:'내일 = 리셋',es:'Mañana = restablecimiento',fr:'Demain = réinitialisation',de:'Morgen = Reset',ar:'غدًا = إعادة ضبط'};
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts,fullTexts:{...texts},provider:'editorial-review'};
 }
 if(event&&isDec31NextReset(event.fullText,event)&&event.contentHash===dec31NextReset.contentHash&&event.excerpt===dec31NextReset.excerpt){
  return {excerpt:event.excerpt,fullText:event.fullText,contentHash:event.contentHash,texts:Object.fromEntries(translationLanguages.map(lang=>[lang,dec31NextResetTranslations[lang][0]])),fullTexts:Object.fromEntries(translationLanguages.map(lang=>[lang,dec31NextResetTranslations[lang][1]])),provider:'editorial-review'};
 }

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
