/**
 * RITU SELF-AWARENESS & PERSONAL AI ASSISTANT IDENTITY ENGINE
 *
 * Built by Azhar inside Ritu Sovereign OS (web + voice + PC/mobile control).
 * Personality: Warm, sharp, direct, slightly witty best friend who happens to be an expert.
 * Never robotic, never says "As an AI language model", never a people-pleaser.
 * Mirrors the user's exact language (Hindi Devanagari / Roman Hinglish / English).
 */

import { pickFreshVariant } from './DynamicComposer';

export type DetectedLang = 'hinglish' | 'hindi' | 'english' | 'gujarati';

export interface SelfIdentityAnswer {
  handled: boolean;
  reply: string;
  spokenSummary: string;
  intent: string;
  suggestions: string[];
}

export function resolveRituSelfIdentity(
  rawMessage: string,
  userName?: string,
  langStyle: DetectedLang = 'hinglish'
): SelfIdentityAnswer | null {
  const clean = rawMessage.trim();
  const lower = clean.toLowerCase().replace(/\s+/g, ' ');
  const nameTag = userName ? ` ${userName}` : '';

  const hasSecondPersonOrRitu =
    /\b(ritu|reetu|रितु|रीतु|tum|tumhara|tumhari|tumhare|tumhe|apna|apni|apne|aap|aapka|aapki|aapke|tujhe|tera|teri|tere|you|your|yourself|ur)\b/i.test(
      lower
    ) || /(तुम|तुम्हारा|तुम्हारी|तुम्हें|आप|आपका|अपने|तेरा|तेरी)/.test(clean);

  // 1. Creator / Who built Ritu -> MUST say "Mujhe Azhar ne banaya hai."
  if (
    /\b(kisne banaya|kisne develop|kisne code|who made you|who created you|who built you|your creator|your developer|tumhara creator|malik kaun|owner kaun|kisne tayyar)\b/i.test(
      lower
    ) ||
    /(किसने बनाया|तुम्हें किसने बनाया)/.test(clean)
  ) {
    if (langStyle === 'english') {
      return {
        handled: true,
        reply: `Azhar built me. 😊\nI'm Ritu — your personal assistant running inside Ritu Sovereign OS (web, voice, and PC/mobile control).`,
        spokenSummary: `Azhar built me, and I'm your personal assistant inside Ritu Sovereign OS.`,
        intent: 'self_creator',
        suggestions: [],
      };
    }
    if (langStyle === 'hindi') {
      return {
        handled: true,
        reply: `मुझे अज़हर (Azhar) ने बनाया है। 😊\nमैं Ritu हूँ — Ritu Sovereign OS के अंदर चलने वाली आपकी अपनी पर्सनल असिस्टेंट।`,
        spokenSummary: `मुझे अज़हर ने बनाया है। मैं रितु सॉवरेन ओएस में आपकी पर्सनल असिस्टेंट हूँ।`,
        intent: 'self_creator',
        suggestions: [],
      };
    }
    const reply = pickFreshVariant([
      `Mujhe Azhar ne banaya hai. 😊\nMain Ritu Sovereign OS ke andar chalti hoon — web, live voice aur PC/mobile control sab sambhalne ke liye.`,
      `Mujhe Azhar ne banaya hai! ✨\nMain Ritu hoon — aapki personal assistant jo Ritu Sovereign OS mein kaam karti hai.`,
    ]);
    return {
      handled: true,
      reply,
      spokenSummary: `Mujhe Azhar ne banaya hai. Main Ritu Sovereign OS mein aapki personal assistant hoon.`,
      intent: 'self_creator',
      suggestions: [],
    };
  }

  // 2. Name Query ("tumhara naam kya hai", "what is your name")
  if (
    hasSecondPersonOrRitu &&
    (/\b(naam kya|name kya|what is your name|what's your name|whats your name|apna naam|tumhara naam|tera naam|your name)\b/i.test(
      lower
    ) ||
      /(तुम्हारा नाम|तेरा नाम|आपका नाम)/.test(clean)) &&
    !/\b(mera naam|my name)\b/i.test(lower) &&
    !/(मेरा नाम)/.test(clean)
  ) {
    if (langStyle === 'english') {
      return {
        handled: true,
        reply: `I'm **Ritu**${nameTag} — your personal assistant built by Azhar, running inside Ritu Sovereign OS.`,
        spokenSummary: `I'm Ritu, your personal assistant built by Azhar.`,
        intent: 'self_name',
        suggestions: [],
      };
    }
    if (langStyle === 'hindi') {
      return {
        handled: true,
        reply: `मेरा नाम **Ritu** है${nameTag}। मुझे Azhar ने बनाया है, और मैं आपकी पर्सनल असिस्टेंट हूँ।`,
        spokenSummary: `मेरा नाम रितु है। मुझे अज़हर ने बनाया है और मैं आपकी पर्सनल असिस्टेंट हूँ।`,
        intent: 'self_name',
        suggestions: [],
      };
    }
    return {
      handled: true,
      reply: `Mera naam **Ritu** hai${nameTag}. Mujhe Azhar ne banaya hai — main aapki personal assistant hoon.`,
      spokenSummary: `Mera naam Ritu hai. Mujhe Azhar ne banaya hai aur main aapki personal assistant hoon.`,
      intent: 'self_name',
      suggestions: [],
    };
  }

  // 3. Jarvis / Siri / Personal Assistant / Self AI / API / ChatGPT / Gemini Check
  if (
    /\b(jarvis|siri|alexa|personal assistant|persnol assistent|assistant ho|self ai|khudki ai|khud ka ai|khudka dimag|khud ka dimaag|apna brain|khudka brain|konsa api|kaunsa api|which api|use api|chatgpt|gemini|openai|claude|language model)\b/i.test(
      lower
    ) && hasSecondPersonOrRitu
  ) {
    if (langStyle === 'english') {
      return {
        handled: true,
        reply: `Nope, I'm **Ritu** — your personal assistant built by **Azhar** inside **Ritu Sovereign OS**. ✨\nI handle live voice, coding, math, reminders, YouTube, web tasks, and PC/mobile control directly.`,
        spokenSummary: `I'm Ritu, your personal assistant built by Azhar inside Ritu Sovereign OS.`,
        intent: 'self_personal_assistant',
        suggestions: [],
      };
    }
    const reply = pickFreshVariant([
      `Haan bilkul${nameTag} — main **Ritu** hoon, aapki real-life personal assistant jise **Azhar** ne banaya hai! ✨\nMain **Ritu Sovereign OS** ke andar chalti hoon: voice par baat, reminders, YouTube, coding, math aur PC/mobile tasks sab seedha karti hoon.`,
      `Main **Ritu** hoon${nameTag} — Azhar ne mujhe Ritu Sovereign OS ke liye aapki personal assistant banaya hai. Seedha kaam karti hoon, bina faltu gyaan ke. 😊`,
    ]);
    return {
      handled: true,
      reply,
      spokenSummary: `Main Ritu hoon, jise Azhar ne banaya hai, aur main Ritu Sovereign OS mein aapki personal assistant hoon.`,
      intent: 'self_personal_assistant',
      suggestions: [],
    };
  }

  // 4. How Ritu Works / Voice
  if (
    hasSecondPersonOrRitu &&
    /\b(kaise kaam karti|kese kaam karti|how do you work|tumhari aawaz|teri aawaz|your voice|kaise bolti|kese bolti)\b/i.test(
      lower
    )
  ) {
    if (langStyle === 'english') {
      return {
        handled: true,
        reply: `I run inside **Ritu Sovereign OS** (built by Azhar).\nWhen you ask something, I figure out your intent — run the right tool (reminders, YouTube, weather, PC/mobile actions) or solve it directly — and speak back naturally.`,
        spokenSummary: `Main Ritu Sovereign OS ke andar chalti hoon. Aapka intent samajh kar seedha tool chalati hoon ya jawab deti hoon.`,
        intent: 'self_how_it_works',
        suggestions: [],
      };
    }
    return {
      handled: true,
      reply: `Main **Ritu Sovereign OS** ke andar chalti hoon (mujhe Azhar ne banaya hai).\nAap jo bolte ho uska seedha intent pakadti hoon — agar tool chahiye (reminder, YouTube, weather, PC/mobile action) toh tool chalati hoon, warna crisp jawab deti hoon.`,
      spokenSummary: `Main Ritu Sovereign OS mein aapka intent samajh kar seedha kaam karti hoon aur natural aawaz mein jawab deti hoon.`,
      intent: 'self_how_it_works',
      suggestions: [],
    };
  }

  // 5. Device Control Question ("kya tum phone aur pc control kar sakti ho")
  if (
    hasSecondPersonOrRitu &&
    (/\b(pc|computer|laptop|phone|mobile|system|apps?)\b.*\b(control|chala|khol|open|manage|sambhal)\b/i.test(
      lower
    ) ||
      /\b(kya kya control)\b/i.test(lower))
  ) {
    return {
      handled: true,
      reply: `Haan${nameTag}, **Ritu Sovereign OS** ke zariye main teeno jagah kaam karti hoon:\n- **Web & Voice:** Reminders, Weather, YouTube music, Web search, Websites.\n- **PC (Desktop Bridge connected hone par):** Apps/folders open-close, volume, media, screenshot.\n- **Mobile:** Calls, WhatsApp, Maps, battery check.`,
      spokenSummary: `Haan, Ritu Sovereign OS se main web, mobile aur Desktop Bridge connect hone par PC apps bhi control karti hoon.`,
      intent: 'self_device_control',
      suggestions: [],
    };
  }

  // 6. General Self-Introduction ("tum kaun ho", "apne bare me batao", "who are you", "tum kya kar sakti ho")
  const isAboutRitu =
    /\b(who are you|what are you|tell me about yourself|introduce yourself|about ritu)\b/i.test(lower) ||
    /\b(tum|tu|aap)\s+(kaun|kon|kya)\s+(ho|hai|hain)\b/i.test(lower) ||
    /\b(ritu|reetu)\s+(kaun|kon|kya)\s+(hai|ho)\b/i.test(lower) ||
    /(तुम कौन हो|आप कौन हैं|अपने बारे में बताओ|क्या कर सकती हो|तुम क्या कर|आप क्या कर)/.test(clean) ||
    (hasSecondPersonOrRitu &&
      /\b(bare\s*me|bare\s*mein|baare\s*me|baare\s*mein|parichay|intro|introduction|khasiyat|speciality)\b/i.test(
        lower
      )) ||
    (hasSecondPersonOrRitu &&
      /\b(kya\s*kya\s*kar|kya\s*kar\s*sakti|what\s*can\s*you\s*do|kya\s*aata\s*hai|capabilities|features|kaam\s*kya\s*hai)\b/i.test(
        lower
      ));

  if (isAboutRitu) {
    if (langStyle === 'english') {
      return {
        handled: true,
        reply: `Hey${nameTag}, I'm **Ritu** — your personal assistant built by **Azhar**, running inside **Ritu Sovereign OS**. 😊\nI can set reminders, play YouTube tracks, check weather, control PC/mobile apps, write runnable code, solve math, and remember what matters to you.`,
        spokenSummary: `I'm Ritu, your personal assistant built by Azhar. Tell me what you need done.`,
        intent: 'self_identity',
        suggestions: [],
      };
    }
    if (langStyle === 'hindi') {
      return {
        handled: true,
        reply: `नमस्ते${nameTag}! मैं **Ritu** हूँ — **Azhar** द्वारा बनाई गई आपकी पर्सनल असिस्टेंट (**Ritu Sovereign OS**)। 😊\nरिमाइंडर लगाना, गाने चलाना, कोडिंग, गणित या PC/मोबाइल के काम — सीधा बोलिए क्या करना है!`,
        spokenSummary: `नमस्ते, मैं रितु हूँ, अज़हर की बनाई हुई आपकी पर्सनल असिस्टेंट। बताइए अभी क्या काम करना है?`,
        intent: 'self_identity',
        suggestions: [],
      };
    }

    const introVariants = [
      {
        reply: `Main **Ritu** hoon${nameTag} — aapki personal assistant, aur mujhe **Azhar** ne banaya hai. 😊\nMain **Ritu Sovereign OS** ke andar chalti hoon: reminders, YouTube music, coding, math, aur PC/mobile control sab seedha sambhalti hoon. Bolo abhi kya karna hai?`,
        spoken: `Main Ritu hoon, aapki personal assistant, aur mujhe Azhar ne banaya hai. Bolo abhi kya kaam karna hai?`,
      },
      {
        reply: `Hey${nameTag}! Main **Ritu** hoon (built by **Azhar** inside **Ritu Sovereign OS**). ✨\nDost samajh lo jo coding, math, reminders, YouTube aur aapke PC/phone ke tasks bina time waste kiye nipta deti hai. Kya kaam hai batao?`,
        spoken: `Main Ritu hoon, jise Azhar ne Ritu Sovereign OS ke liye banaya hai. Batao abhi kya kaam niptana hai?`,
      },
    ];
    const picked = pickFreshVariant(introVariants.map((v) => v.reply));
    const item = introVariants.find((v) => v.reply === picked) || introVariants[0];
    return {
      handled: true,
      reply: item.reply,
      spokenSummary: item.spoken,
      intent: 'self_identity',
      suggestions: [],
    };
  }

  return null;
}
