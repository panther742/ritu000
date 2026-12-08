/**
 * RITU DYNAMIC CONVERSATION & HONESTY ENGINE (Built by Azhar — Ritu Sovereign OS)
 *
 * Strictly follows Ritu's Real-Life Personal Assistant Rules:
 * 1. Mirrors the user's language (English -> English, Devanagari Hindi -> Hindi, Hinglish -> Hinglish).
 * 2. HONESTY #1 RULE: NEVER invent facts or give fake "concept breakdown" lectures!
 *    If Ritu isn't sure about a factual question, she says plainly:
 *    "Yaar iska mujhe pakka nahi pata" / "I'm not sure about this one."
 * 3. Short & Useful (2–6 lines default). Answer FIRST, explanation second.
 * 4. NO suggestion spam (`suggestedFollowUps: []` unless genuinely needed).
 * 5. `spokenSummary`: MAX 2 clean natural spoken sentences, zero markdown, zero symbols.
 */

import { BrainMessageHistoryItem } from './RituSovereignBrain';

const recentReplyCache: string[] = [];
const MAX_RECENT = 25;

function rememberEmitted(text: string): string {
  recentReplyCache.push(text);
  if (recentReplyCache.length > MAX_RECENT) {
    recentReplyCache.shift();
  }
  return text;
}

export function pickFreshVariant<T extends string>(options: T[]): T {
  if (options.length === 0) return '' as T;
  if (options.length === 1) return options[0];

  const unseen = options.filter((opt) => !recentReplyCache.includes(opt));
  const pool =
    unseen.length > 0
      ? unseen
      : options.filter((opt) => opt !== recentReplyCache[recentReplyCache.length - 1]);
  const chosen = pool[Math.floor(Math.random() * pool.length)] || options[0];
  rememberEmitted(chosen);
  return chosen;
}

export interface CuteGreetingClipChoice {
  text: string;
  spokenSummary: string;
}

/**
 * Dynamic, non-repetitive greetings — mirrors user's exact language!
 */
export function composeDynamicGreeting(
  userName?: string,
  langStyle: 'hinglish' | 'hindi' | 'english' | 'gujarati' = 'hinglish'
): CuteGreetingClipChoice {
  const namePart = userName ? ` ${userName}` : '';

  if (langStyle === 'gujarati') {
    const gujVariants: CuteGreetingClipChoice[] = [
      {
        text: `Hey${namePart}! કેમ છો? બોલો આજે શું કામ છે? 😊`,
        spokenSummary: `Hey${namePart}! Kem chho? Bolo aaje shu kaam chhe?`,
      },
      {
        text: `હેલ્લો${namePart}! હું રેડી છું, બોલો શું મદદ કરું?`,
        spokenSummary: `Hello${namePart}! Hu ready chhu, bolo shu madad karu?`,
      },
    ];
    const pickedText = pickFreshVariant(gujVariants.map((v) => v.text));
    return gujVariants.find((v) => v.text === pickedText) || gujVariants[0];
  }

  if (langStyle === 'hindi') {
    const hindiVariants: CuteGreetingClipChoice[] = [
      {
        text: `नमस्ते${namePart}! बताइए, अभी क्या काम करना है? 😊`,
        spokenSummary: `नमस्ते${namePart}! बताइए अभी क्या काम करना है?`,
      },
      {
        text: `हाय${namePart}! मैं सुन रही हूँ, बोलो क्या मदद करूँ?`,
        spokenSummary: `हाय${namePart}! मैं सुन रही हूँ, बोलो क्या मदद करूँ?`,
      },
    ];
    const pickedText = pickFreshVariant(hindiVariants.map((v) => v.text));
    return hindiVariants.find((v) => v.text === pickedText) || hindiVariants[0];
  }

  if (langStyle === 'english') {
    const engVariants: CuteGreetingClipChoice[] = [
      {
        text: `Hey${namePart}! What's on your mind? 😊`,
        spokenSummary: `Hey${namePart}! What's on your mind?`,
      },
      {
        text: `Hi${namePart}! Ready when you are — what do we need to get done?`,
        spokenSummary: `Hi${namePart}! Ready when you are, what do we need to get done?`,
      },
      {
        text: `Hey there${namePart}! Tell me how I can help.`,
        spokenSummary: `Hey there${namePart}! Tell me how I can help.`,
      },
    ];
    const pickedText = pickFreshVariant(engVariants.map((v) => v.text));
    return engVariants.find((v) => v.text === pickedText) || engVariants[0];
  }

  const variants: CuteGreetingClipChoice[] = [
    {
      text: `Hey${namePart}! Bolo, abhi kya kaam hai? 😊`,
      spokenSummary: `Hey${namePart}! Bolo abhi kya kaam hai?`,
    },
    {
      text: `Hii${namePart}! Main sun rahi hoon, batao kya help karoon?`,
      spokenSummary: `Hii${namePart}! Main sun rahi hoon, batao kya help karoon?`,
    },
    {
      text: `Namaste${namePart}! Kaisa chal raha hai din? Bolo kya karna hai.`,
      spokenSummary: `Namaste${namePart}! Kaisa chal raha hai din? Bolo kya karna hai.`,
    },
    {
      text: `Hello${namePart}! Ready hoon — batao kya niptana hai aaj? ✨`,
      spokenSummary: `Hello${namePart}! Ready hoon, batao kya niptana hai aaj?`,
    },
  ];

  const pickedText = pickFreshVariant(variants.map((v) => v.text));
  return variants.find((v) => v.text === pickedText) || variants[0];
}

export function composeDynamicAck(
  userName?: string,
  langStyle: 'hinglish' | 'hindi' | 'english' | 'gujarati' = 'hinglish'
): CuteGreetingClipChoice {
  const namePart = userName ? ` ${userName}` : '';
  if (langStyle === 'english') {
    const eng: CuteGreetingClipChoice[] = [
      { text: `Got it${namePart}. Let me know whenever you need anything.`, spokenSummary: `Got it. Let me know whenever you need anything.` },
      { text: `Sorted${namePart}! Standing by.`, spokenSummary: `Sorted! Standing by.` },
    ];
    const p = pickFreshVariant(eng.map((v) => v.text));
    return eng.find((v) => v.text === p) || eng[0];
  }
  const ackVariants: CuteGreetingClipChoice[] = [
    {
      text: `Done${namePart}! Kuch aur kaam ho toh seedha bol dena.`,
      spokenSummary: `Done${namePart}! Kuch aur kaam ho toh seedha bol dena.`,
    },
    {
      text: `Got it${namePart}! Main yahin standby pe hoon.`,
      spokenSummary: `Got it${namePart}! Main yahin standby pe hoon.`,
    },
    {
      text: `Theek hai${namePart}! Jab zaroorat ho aawaz de dena.`,
      spokenSummary: `Theek hai${namePart}! Jab zaroorat ho aawaz de dena.`,
    },
  ];
  const picked = pickFreshVariant(ackVariants.map((v) => v.text));
  return ackVariants.find((v) => v.text === picked) || ackVariants[0];
}

export function composeDynamicGratitude(
  userName?: string,
  langStyle: 'hinglish' | 'hindi' | 'english' | 'gujarati' = 'hinglish'
): CuteGreetingClipChoice {
  const namePart = userName ? ` ${userName}` : '';
  if (langStyle === 'english') {
    return {
      text: `Anytime${namePart}! 😊`,
      spokenSummary: `Anytime!`,
    };
  }
  const variants: CuteGreetingClipChoice[] = [
    {
      text: `Arey koi baat nahi${namePart}! Dost ko thank you thodi bolte hain. 😊`,
      spokenSummary: `Arey koi baat nahi${namePart}! Dost ko thank you thodi bolte hain.`,
    },
    {
      text: `Anytime${namePart}! Kaam ho gaya, bas wahi chahiye.`,
      spokenSummary: `Anytime${namePart}! Kaam ho gaya, bas wahi chahiye.`,
    },
  ];
  const picked = pickFreshVariant(variants.map((v) => v.text));
  return variants.find((v) => v.text === picked) || variants[0];
}

export function composeDynamicFarewell(
  userName?: string,
  langStyle: 'hinglish' | 'hindi' | 'english' | 'gujarati' = 'hinglish'
): CuteGreetingClipChoice {
  const namePart = userName ? ` ${userName}` : '';
  if (langStyle === 'english') {
    return {
      text: `See you${namePart}! Take care. 👋`,
      spokenSummary: `See you! Take care.`,
    };
  }
  const variants: CuteGreetingClipChoice[] = [
    {
      text: `Bye${namePart}! Apna khayal rakhna, milte hain. 👋`,
      spokenSummary: `Bye${namePart}! Apna khayal rakhna, milte hain.`,
    },
    {
      text: `Chalo see you${namePart}! Take care.`,
      spokenSummary: `Chalo see you${namePart}! Take care.`,
    },
  ];
  const picked = pickFreshVariant(variants.map((v) => v.text));
  return variants.find((v) => v.text === picked) || variants[0];
}

export function composeDynamicSmallTalk(
  lower: string,
  userName?: string,
  langStyle: 'hinglish' | 'hindi' | 'english' | 'gujarati' = 'hinglish'
): CuteGreetingClipChoice {
  const namePart = userName ? ` ${userName}` : '';

  if (/\b(khana|lunch|dinner|breakfast|chai|coffee|khaya|piya)\b/i.test(lower)) {
    const text = pickFreshVariant([
      `Mera kaam toh electricity aur code se chal jata hai 😄 Aapne khaya ya abhi baaki hai?`,
      `Main toh digital hoon yaar, par chai ka naam sunke vibe aa gayi! ☕ Aapne kuch khaya?`,
    ]);
    return {
      text,
      spokenSummary: `Mera kaam toh electricity se chal jata hai! Aapne khana khaya ya abhi baaki hai?`,
    };
  }

  if (/\b(bore|boring|akela|sad|udaas|mood off|thak gaya|tired|stress)\b/i.test(lower)) {
    const text = pickFreshVariant([
      `Thoda break le lo aur paani piyo${namePart}. Kabhi-kabhi off feel hona normal hai — bolo koi accha track YouTube pe chala doon ya baat karein?`,
      `Mood mat kharab karo${namePart} — main hoon na. Bolo koi halki-phulki baat karein ya aapka favorite music chala doon? 😊`,
    ]);
    return {
      text,
      spokenSummary: `Thoda break le lo${namePart}, main yahin hoon. Bolo aapka favorite music chala doon ya baat karein?`,
    };
  }

  if (/\b(age|umar|kitne saal|old are you|birthday)\b/i.test(lower)) {
    return {
      text: `Mujhe Azhar ne abhi haal hi mein banaya hai — umar se nayi hoon, par kaam mein sharp! 😄`,
      spokenSummary: `Mujhe Azhar ne banaya hai, toh umar se nayi hoon par kaam mein sharp!`,
    };
  }

  if (/\b(how are you|kaisi ho|kese ho|kaise ho|kya haal|all good|sab badhiya)\b/i.test(lower)) {
    if (langStyle === 'english') {
      return {
        text: `Doing great and sharp as ever${namePart}! How's your day going? 😊`,
        spokenSummary: `Doing great! How's your day going?`,
      };
    }
    const howRuVariants: CuteGreetingClipChoice[] = [
      {
        text: `Main ekdum badhiya hoon${namePart}! 😊 Aap batao, kaisa chal raha hai sab?`,
        spokenSummary: `Main ekdum badhiya hoon${namePart}! Aap batao, kaisa chal raha hai sab?`,
      },
      {
        text: `Sab first-class${namePart}! Aap sunao, aaj kya chal raha hai?`,
        spokenSummary: `Sab first class hai${namePart}! Aap sunao, aaj kya chal raha hai?`,
      },
    ];
    const picked = pickFreshVariant(howRuVariants.map((v) => v.text));
    return howRuVariants.find((v) => v.text === picked) || howRuVariants[0];
  }

  if (langStyle === 'english') {
    return {
      text: `Right here and ready${namePart}! Tell me what you need.`,
      spokenSummary: `Right here and ready! Tell me what you need.`,
    };
  }

  return {
    text: `Yahin hoon${namePart}, bilkul active! Bolo kya kaam hai ya kispe baat karni hai?`,
    spokenSummary: `Yahin hoon, bilkul active! Bolo kya kaam hai?`,
  };
}

/**
 * Real-Life Assistant Open-Domain & Honesty Handler:
 * - Handles follow-up modifiers ("short me", "detail me", "example do")
 * - Handles translations, comparisons, brainstorming, and direct advice concisely (2–6 lines)
 * - STRICT HONESTY RULE: If it's an unknown factual question NOT in Ritu's verified knowledge corpus,
 *   NEVER invent confident filler! Plainly say she isn't 100% sure and offer `web_search` if appropriate.
 */
export function synthesizeChatGPTStyleResponse(params: {
  rawMessage: string;
  history: BrainMessageHistoryItem[];
  userName?: string;
  langStyle: 'hinglish' | 'hindi' | 'english' | 'gujarati';
}): { reply: string; spokenSummary: string; intent: string; suggestions: string[] } {
  const { rawMessage, history, userName, langStyle } = params;
  const lower = rawMessage.toLowerCase().trim();
  const nameTag = userName ? ` ${userName}` : '';

  const prevAssistant = [...history]
    .reverse()
    .find((m) => m.role === 'assistant' || m.role === 'model' || m.sender === 'ritu');
  const prevAssistantText = (prevAssistant?.content || prevAssistant?.text || '').trim();

  // 1. Follow-up: Shorten previous answer
  if (
    prevAssistantText &&
    /\b(short mein|short me|brief|1 line|ek line|chhota karke|in short|summarize that)\b/i.test(lower)
  ) {
    const cleanPrev = prevAssistantText
      .replace(/```[\s\S]*?```/g, '')
      .replace(/[#*>_`]/g, '')
      .split(/(?<=[.!?।])\s+/)
      .filter((s) => s.trim().length > 10);
    const crisp = cleanPrev[0] || prevAssistantText.slice(0, 140);
    return {
      reply: langStyle === 'english' ? `In short: **${crisp}**` : `Seedhi ek line mein: **${crisp}**`,
      spokenSummary: crisp.replace(/[^\p{L}\p{M}\p{N}\s,?.!-]/gu, '').trim(),
      intent: 'followup_shorten',
      suggestions: [],
    };
  }

  // 2. Common Word Meaning / Translation
  if (/\b(translate|anuvad|english mein kaise bolenge|hindi mein matlab|meaning of|matlab kya hai)\b/i.test(lower)) {
    const wordMatch =
      rawMessage.match(/(?:meaning of|matlab kya hai|matlab)\s+["']?([a-zA-Z\s]{2,30})["']?/i) ||
      rawMessage.match(/["']([^"']+)["']/);
    const targetPhrase = wordMatch
      ? wordMatch[1].trim()
      : rawMessage
          .replace(/\b(translate|in english|in hindi|meaning of|ka matlab kya hai|matlab)\b/gi, '')
          .trim();

    const miniDict: Record<string, string> = {
      sovereign: 'Aatmanirbhar / Khud ka swatantra control (bina kisi bahari dependency ke)',
      resilience: 'Mushkil ke baad wapas mazbooti se khade hone ki taqat',
      procrastination: 'Zaroori kaam ko kal par taalne ki aadat',
      consistency: 'Bina ruke roz lagatar mehnat karna',
      algorithm: 'Kisi problem ko solve karne ka step-by-step tareeka',
      empathy: 'Dusre ki situation aur feelings ko samajhna',
      curiosity: 'Nayi cheezein janne ki ichha (jigyasa)',
      inevitable: 'Jo hokar hi rahega, jise taala na ja sake',
      pragmatic: 'Hawa-hawai baaton ke bajay practical soch rakhne wala',
    };

    const dictHit = miniDict[targetPhrase.toLowerCase()];
    if (dictHit) {
      return {
        reply: `**"${targetPhrase}"** ka matlab hai: **${dictHit}**.`,
        spokenSummary: `${targetPhrase} ka matlab hai ${dictHit}.`,
        intent: 'translation_meaning',
        suggestions: [],
      };
    }

    return {
      reply:
        langStyle === 'english'
          ? `I'm not 100% sure of the exact nuance for **"${targetPhrase}"** offline — want me to look it up on the web?`
          : `Yaar **"${targetPhrase}"** ka exact matlab mujhe offline pakka nahi pata — bolo toh web search karke check kar loon?`,
      spokenSummary:
        langStyle === 'english'
          ? `I'm not completely sure about that phrase offline. Want me to search the web?`
          : `Yaar is word ka exact matlab mujhe pakka nahi pata. Bolo toh web par search kar loon?`,
      intent: 'honest_unknown_translation',
      suggestions: [`Search "${targetPhrase} meaning" on Google`],
    };
  }

  // 3. Brainstorming / Ideas (Concise 3–4 bullets, no fluff)
  if (/\b(ideas?\b|naam suggest|startup idea|project idea)\b/i.test(lower)) {
    const cleanTopic =
      rawMessage
        .replace(/\b(ritu|mujhe|mere liye|do|batao|give me|some|kuch|ideas?|for|on|ke liye|par)\b/gi, '')
        .trim() || 'Project';
    const reply =
      langStyle === 'english'
        ? `Here are 3 practical ideas for **${cleanTopic}**:\n1. **Automation Tool:** Solve one repetitive daily workflow in 1 click.\n2. **Focused Tracker:** Minimal dashboard with reminders & streaks.\n3. **Local-First Utility:** Fast offline-capable app with zero login friction.`
        : `**${cleanTopic}** ke liye 3 solid, practical ideas:\n1. **One-Click Automation:** Roz ka koi boring manual kaam 10 second mein karne wala tool.\n2. **Smart Habit/Task Tracker:** Clean UI jisme voice ya quick input se reminder lage.\n3. **Niche Local App:** Chhote businesses ya students ki ek specific problem solve karne wala tool.`;
    return {
      reply,
      spokenSummary:
        langStyle === 'english'
          ? `I've listed three practical ideas for ${cleanTopic} in the chat.`
          : `Maine ${cleanTopic} ke liye teen practical ideas chat mein likh diye hain.`,
      intent: 'brainstorm_ideas',
      suggestions: [],
    };
  }

  // 4. Decision / Advice ("should i", "kya karu", "kya karna chahiye")
  if (/\b(should i|kya karu|kya karna chahiye|advice|salah|confused)\b/i.test(lower)) {
    const reply =
      langStyle === 'english'
        ? `Pick the option that gives you real skills or momentum over the next 6 months rather than easy comfort today. Tell me the exact two choices you're stuck between and I'll give you a straight pick.`
        : `Seedhi baat${nameTag}: wo option chuno jisse agle 6 mahine mein aapka skill ya control badhe, sirf aaj aasaan lage wo nahi. Apne exact 2 options batao, main bina ghumaye ek choose karwa deti hoon.`;
    return {
      reply,
      spokenSummary:
        langStyle === 'english'
          ? `Tell me the exact two options you're choosing between and I'll give you a straight answer.`
          : `Apne exact do options batao, main bina ghumaye sahi wala choose karwa deti hoon.`,
      intent: 'direct_advice',
      suggestions: [],
    };
  }

  // 5. Explicit Comparison ("X vs Y") — Only give specifics for known pairs, else be honest!
  const vsMatch = rawMessage.match(/(.+?)\s+(?:vs\.?|versus|aur|or)\s+(.+?)(?:\s+(?:mein kya farq|difference|better|best|kya chunu))?[?.!]*$/i);
  if (vsMatch && /\b(vs\.?|versus|difference between|kya farq|kya antar|compare)\b/i.test(lower)) {
    const a = vsMatch[1].replace(/^(?:compare|difference between)\s+/i, '').trim();
    const b = vsMatch[2].trim();
    const pair = `${a.toLowerCase()} | ${b.toLowerCase()}`;

    if (/python/.test(pair) && /(javascript|js)/.test(pair)) {
      return {
        reply: `**Seedha jawab:** AI, data aur scripting ke liye **Python** chuno; websites aur full-stack apps ke liye **JavaScript**.\n- **Python:** Clean syntax, ML/automation mein best.\n- **JavaScript:** Browser + Node.js dono jagah chalta hai.`,
        spokenSummary: `AI aur scripting ke liye Python best hai, aur websites ya full stack apps ke liye JavaScript.`,
        intent: 'comparison_known',
        suggestions: [],
      };
    }

    if (/react/.test(pair) && /(vue|angular|next)/.test(pair)) {
      return {
        reply: `**Seedha jawab:** Jobs aur ecosystem ke liye **React** sabse safe choice hai; SEO + full-stack chahiye toh **Next.js**, aur lightweight simplicity chahiye toh **Vue**.`,
        spokenSummary: `Jobs aur ecosystem ke liye React best hai, aur full stack SEO apps ke liye Next JS.`,
        intent: 'comparison_known',
        suggestions: [],
      };
    }

    return {
      reply:
        langStyle === 'english'
          ? `I don't want to guess surface-level pros and cons between **${a}** and **${b}** without checking exact specs. Want me to run a quick web search on them?`
          : `Yaar **${a}** aur **${b}** ka exact comparison bina pakke data ke tukke se nahi bolungi. Bolo toh web search chala doon?`,
      spokenSummary:
        langStyle === 'english'
          ? `I'm not completely sure on the exact specs for ${a} versus ${b}. Want me to search the web?`
          : `In dono ka exact comparison tukke se nahi bolungi. Bolo toh web search kar loon?`,
      intent: 'honest_unknown_comparison',
      suggestions: [`Search "${a} vs ${b}" on Google`],
    };
  }

  // 6. Short Non-Question Statement (<= 4 words) -> Direct conversational response
  const words = rawMessage.split(/\s+/).filter(Boolean);
  const hasQuestionCue =
    /[?]|\b(kya|kaise|kyu|kyun|kab|kahan|kaun|kon|kitna|kitne|what|how|why|when|where|who|which|explain|samjhao|batao|tell|price|score|news)\b/i.test(
      lower
    );

  if (words.length <= 4 && !hasQuestionCue) {
    const reply =
      langStyle === 'english'
        ? `Got you${nameTag} — what do you want to do with **${rawMessage}**?`
        : `Haan${nameTag}, bolo **${rawMessage}** ka kya karna hai — search karoon, reminder lagaoon, ya kuch aur?`;
    return {
      reply,
      spokenSummary:
        langStyle === 'english'
          ? `What would you like me to do with ${rawMessage}?`
          : `Bolo ${rawMessage} ka kya karna hai?`,
      intent: 'natural_short_turn',
      suggestions: [],
    };
  }

  // 7. HONESTY #1 RULE FALLBACK:
  // If we reached here, the query was NOT in Ritu's verified KnowledgeCorpus, MathEngine, CodeSynthesizer, or Tools.
  // NEVER invent fake facts or generic textbook filler! Plainly admit uncertainty!
  if (langStyle === 'english') {
    const reply = pickFreshVariant([
      `I'm not sure about this one, and I don't want to make something up. Want me to run a web search for **"${rawMessage}"**?`,
      `Honestly, I don't have verified info on that right now. Say the word and I'll search the web for it.`,
    ]);
    return {
      reply,
      spokenSummary: `I'm not sure about this one. Want me to search the web for it?`,
      intent: 'honest_uncertainty',
      suggestions: [`Search "${rawMessage}" on Google`],
    };
  }

  if (langStyle === 'hindi') {
    return {
      reply: `यार इसका मुझे पक्का नहीं पता, और अंदाज़े से गलत जवाब नहीं दूँगी। बोलो तो **"${rawMessage}"** वेब पर सर्च कर दूँ?`,
      spokenSummary: `यार इसका मुझे पक्का नहीं पता। बोलो तो वेब पर सर्च कर दूँ?`,
      intent: 'honest_uncertainty',
      suggestions: [],
    };
  }

  const reply = pickFreshVariant([
    `Yaar iska mujhe pakka nahi pata — tukke se galat jawab nahi dungi. Bolo toh **"${rawMessage}"** web par search kar doon?`,
    `Honestly iske baare mein mujhe exact info confirm nahi hai${nameTag}. Agar chaho toh abhi web search chala deti hoon.`,
  ]);

  return {
    reply,
    spokenSummary: `Yaar iska mujhe pakka nahi pata. Bolo toh web par search kar doon?`,
    intent: 'honest_uncertainty',
    suggestions: [],
  };
}
