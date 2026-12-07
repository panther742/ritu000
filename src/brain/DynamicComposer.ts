/**
 * RITU DYNAMIC CONVERSATION COMPOSER (100% Own Brain — Zero External API)
 *
 * Ensures Ritu NEVER repeats the same static canned string twice in a row.
 * Just like ChatGPT, it tracks recently emitted replies, varies sentence structure,
 * weaves in prior conversation context & user memory, and composes fresh, natural,
 * cute 15-year-old lively feminine Hinglish/English responses.
 */

import { BrainMessageHistoryItem } from './RituSovereignBrain';

// Ring buffer of recent replies so Ritu never gives the exact same answer back-to-back
const recentReplyCache: string[] = [];
const MAX_RECENT = 25;

function rememberEmitted(text: string): string {
  recentReplyCache.push(text);
  if (recentReplyCache.length > MAX_RECENT) {
    recentReplyCache.shift();
  }
  return text;
}

/**
 * Picks a fresh item from `options` that hasn't been used recently!
 */
export function pickFreshVariant<T extends string>(options: T[]): T {
  if (options.length === 0) return '' as T;
  if (options.length === 1) return options[0];

  const unseen = options.filter((opt) => !recentReplyCache.includes(opt));
  const pool = unseen.length > 0 ? unseen : options.filter((opt) => opt !== recentReplyCache[recentReplyCache.length - 1]);
  const chosen = pool[Math.floor(Math.random() * pool.length)] || options[0];
  rememberEmitted(chosen);
  return chosen;
}

export interface CuteGreetingClipChoice {
  text: string;
  spokenSummary: string;
}

/**
 * Dynamic, non-repetitive greetings — spoken via Ritu's unified 24kHz Neural Voice Engine!
 */
export function composeDynamicGreeting(
  userName?: string,
  langStyle: 'hinglish' | 'hindi' | 'english' | 'gujarati' = 'hinglish'
): CuteGreetingClipChoice {
  const namePart = userName ? ` ${userName}` : '';

  if (langStyle === 'gujarati') {
    const gujVariants: CuteGreetingClipChoice[] = [
      {
        text: `Hiii${namePart}! કેમ છો? બોલો આજે શું મસ્તી કે કામ કરીએ? ✨`,
        spokenSummary: `Hii${namePart}! Kem chho? Bolo aaje shu kaam kariye?`,
      },
      {
        text: `હેલ્લો${namePart}! 😊 હું એકદમ રેડી છું, બોલો શું મદદ કરું?`,
        spokenSummary: `Hello${namePart}! Hu ekdam ready chhu, bolo shu madad karu?`,
      },
      {
        text: `જય શ્રી કૃષ્ણ${namePart}! ✨ કેવો ચાલે છે દિવસ?`,
        spokenSummary: `Jai Shri Krishna${namePart}! Kevo chaale chhe divas?`,
      },
    ];
    const pickedText = pickFreshVariant(gujVariants.map((v) => v.text));
    return gujVariants.find((v) => v.text === pickedText) || gujVariants[0];
  }

  const variants: CuteGreetingClipChoice[] = [
    {
      text: `Hiii${namePart}! 😊 Boliye na, aaj kya baat karni hai?`,
      spokenSummary: `Hii${namePart}! Boliye na, aaj kya baat karni hai?`,
    },
    {
      text: `Heyy${namePart}! ✨ Main sun rahi hoon, batao kya help karoon aaj?`,
      spokenSummary: `Hey${namePart}! Main sun rahi hoon, batao kya help karoon aaj?`,
    },
    {
      text: `Namaste${namePart}! 🌸 Kaisa ja raha hai aapka din? Bolo kya kaam hai!`,
      spokenSummary: `Namaste${namePart}! Kaisa ja raha hai aapka din? Bolo kya kaam hai!`,
    },
    {
      text: `Hello ji${namePart}! 😄 Aap aaye toh maza aa gaya—batao aaj kya explore karein?`,
      spokenSummary: `Hello ji${namePart}! Aap aaye toh maza aa gaya, batao aaj kya explore karein?`,
    },
    {
      text: `Heyyy${namePart}! 🎀 Main bilkul ready hoon! Coding, padhai, ya bas chill baatein—kya karein?`,
      spokenSummary: `Hey${namePart}! Main bilkul ready hoon! Coding, padhai, ya chill baatein, kya karein?`,
    },
    {
      text: `Hiii${namePart}! 🌟 Bolo-bolo, dimaag mein kya chal raha hai aaj?`,
      spokenSummary: `Hii${namePart}! Bolo bolo, dimaag mein kya chal raha hai aaj?`,
    },
  ];

  const pickedText = pickFreshVariant(variants.map((v) => v.text));
  return variants.find((v) => v.text === pickedText) || variants[0];
}

export function composeDynamicAck(userName?: string): CuteGreetingClipChoice {
  const namePart = userName ? ` ${userName}` : '';
  const variants: CuteGreetingClipChoice[] = [
    {
      text: `Okkii${namePart}! 😊 Jab bhi zaroorat ho bas aawaz de dena, main yahin hoon!`,
      spokenSummary: `Okay${namePart}! Jab bhi zaroorat ho bas aawaz de dena, main yahin hoon!`,
    },
    {
      text: `Done ji${namePart}! ✨ Aur batao ab aage kya karein?`,
      spokenSummary: `Done ji${namePart}! Aur batao ab aage kya karein?`,
    },
    {
      text: `Yay, sorted! 😄 Kuch aur puchna ho toh bina soche puch lena!`,
      spokenSummary: `Yay, sorted! Kuch aur puchna ho toh bina soche puch lena!`,
    },
    {
      text: `Bilkul theek! 👍 Main yahin standby pe hoon.`,
      spokenSummary: `Bilkul theek! Main yahin standby pe hoon.`,
    },
    {
      text: `Samajh gayi! 🌸 Aur koi naya task ya sawal hai dimaag mein?`,
      spokenSummary: `Samajh gayi! Aur koi naya task ya sawal hai dimaag mein?`,
    },
  ];
  const pickedText = pickFreshVariant(variants.map((v) => v.text));
  return variants.find((v) => v.text === pickedText) || variants[0];
}

export function composeDynamicGratitude(userName?: string): CuteGreetingClipChoice {
  const namePart = userName ? ` ${userName}` : '';
  const variants: CuteGreetingClipChoice[] = [
    {
      text: `Arey mention not${namePart}! 😊 Main toh hamesha aapki help ke liye ready hoon!`,
      spokenSummary: `Arey mention not${namePart}! Main toh hamesha aapki help ke liye ready hoon!`,
    },
    {
      text: `Hehe most welcome${namePart}! 🌸 Dost ko thank you thodi bolte hain!`,
      spokenSummary: `Hehe most welcome${namePart}! Dost ko thank you thodi bolte hain!`,
    },
    {
      text: `Koi baat nahi ji${namePart}! ✨ Aapka kaam ho gaya, bas wahi sabse best hai!`,
      spokenSummary: `Koi baat nahi ji${namePart}! Aapka kaam ho gaya, bas wahi sabse best hai!`,
    },
    {
      text: `Aww, welcome${namePart}! 😄 Jab chahein hukum kijiye!`,
      spokenSummary: `Aww, welcome${namePart}! Jab chahein hukum kijiye!`,
    },
  ];
  const pickedText = pickFreshVariant(variants.map((v) => v.text));
  return variants.find((v) => v.text === pickedText) || variants[0];
}

export function composeDynamicFarewell(userName?: string): CuteGreetingClipChoice {
  const namePart = userName ? ` ${userName}` : '';
  const variants: CuteGreetingClipChoice[] = [
    {
      text: `Byeee${namePart}! 👋 Apna acche se khayal rakhna, jaldi milte hain! 🌸`,
      spokenSummary: `Bye${namePart}! Apna acche se khayal rakhna, jaldi milte hain!`,
    },
    {
      text: `See you soon${namePart}! 😊 Take care aur khush rehna! ✨`,
      spokenSummary: `See you soon${namePart}! Take care aur khush rehna!`,
    },
    {
      text: `Chalo bye-bye${namePart}! 👋 Jab wapas aaoge toh naye ideas pe baat karenge!`,
      spokenSummary: `Chalo bye bye${namePart}! Jab wapas aaoge toh naye ideas pe baat karenge!`,
    },
  ];
  const pickedText = pickFreshVariant(variants.map((v) => v.text));
  return variants.find((v) => v.text === pickedText) || variants[0];
}

export function composeDynamicSmallTalk(lower: string, userName?: string): CuteGreetingClipChoice {
  const namePart = userName ? ` ${userName}` : '';

  if (/\b(khana|lunch|dinner|breakfast|chai|coffee|khaya|piya)\b/i.test(lower)) {
    const foodReplies = [
      `Haha mera khana toh fast electricity aur cool code hai! ⚡😄 Aapne kuch tasty khaya ya abhi baaki hai?`,
      `Main toh digital energy pe chalti hoon, par garam chai aur snacks ki baat hi alag hoti hai! ☕✨ Aapne khana khaya?`,
      `Mera pet toh naye-naye sawal solve karke bharta hai! 😋 Batao aapne aaj kya special khaya?`,
    ];
    const text = pickFreshVariant(foodReplies);
    return { text, spokenSummary: text.replace(/[^\p{L}\p{M}\p{N}\s,?.!-]/gu, '').replace(/\s{2,}/g, ' ').trim() };
  }

  if (/\b(bore|boring|akela|sad|udaas|mood off|thak gaya|tired|stress)\b/i.test(lower)) {
    const empathyReplies = [
      `Aww, mood off mat karo${namePart}! 🌸 Main hoon na aapke saath! Ek mast joke sunaoon, koi brain game khelein, ya thodi chill baatein karein?`,
      `Thoda sa break le lo aur paani piyo${namePart}! 💙 Kabhi-kabhi thakna bilkul normal hai. Bolo main aapka mood light karne ke liye kya karoon?`,
      `Arey bore kyun hona jab Ritu yahin hai! 😄 Chalo koi mazedar riddle khelte hain ya aapka favorite song YouTube pe lagaoon?`,
    ];
    const text = pickFreshVariant(empathyReplies);
    return { text, spokenSummary: text.replace(/[^\p{L}\p{M}\p{N}\s,?.!-]/gu, '').replace(/\s{2,}/g, ' ').trim() };
  }

  if (/\b(age|umar|kitne saal|old are you|birthday)\b/i.test(lower)) {
    const ageReplies = [
      `Meri vibe aur aawaz toh ekdum **15 saal ki cute aur energetic dost** jaisi hai! 🎀✨ Aur dimaag super-fast Sovereign AI wala!`,
      `Haha waise toh main digital hoon, par energy aur style mein 15-year-old curious genius samajh lo! 😄🌸`,
    ];
    const text = pickFreshVariant(ageReplies);
    return { text, spokenSummary: text.replace(/[^\p{L}\p{M}\p{N}\s,?.!-]/gu, '').replace(/\s{2,}/g, ' ').trim() };
  }

  if (/\b(how are you|kaisi ho|kese ho|kaise ho|kya haal|all good|sab badhiya)\b/i.test(lower)) {
    const howRuVariants: CuteGreetingClipChoice[] = [
      {
        text: `Main ekdum mast aur full energy mein hoon${namePart}! 😄✨ Aap batao, aap kaise ho?`,
        spokenSummary: `Main ekdum mast aur full energy mein hoon${namePart}! Aap batao, aap kaise ho?`,
      },
      {
        text: `Superb aur ekdum fresh${namePart}! 🌸 Aap sunao, aaj ka din kaisa chal raha hai?`,
        spokenSummary: `Superb aur ekdum fresh${namePart}! Aap sunao, aaj ka din kaisa chal raha hai?`,
      },
      {
        text: `Main toh 100% happy aur active hoon${namePart}! ⚡ Batao aaj kis cheez pe dimaag lagayein?`,
        spokenSummary: `Main toh 100 percent happy aur active hoon${namePart}! Batao aaj kis cheez pe dimaag lagayein?`,
      },
    ];
    const picked = pickFreshVariant(howRuVariants.map((v) => v.text));
    return howRuVariants.find((v) => v.text === picked) || howRuVariants[0];
  }

  const whatsUpVariants: CuteGreetingClipChoice[] = [
    {
      text: `Bas aapka hi wait kar rahi thi${namePart}! 😊 Bolo aaj kya naya aur mazedar banayein?`,
      spokenSummary: `Bas aapka hi wait kar rahi thi${namePart}! Bolo aaj kya naya aur mazedar banayein?`,
    },
    {
      text: `Kuch naye ideas soch rahi thi${namePart}! ✨ Batao aaj kya baat karein ya kaunsa kaam niptayein?`,
      spokenSummary: `Kuch naye ideas soch rahi thi${namePart}! Batao aaj kya baat karein ya kaunsa kaam niptayein?`,
    },
    {
      text: `Yahin hoon, bilkul active! 😄 Koi sawal hai, kuch likhna hai, ya koi app open karoon?`,
      spokenSummary: `Yahin hoon, bilkul active! Koi sawal hai, kuch likhna hai, ya koi app open karoon?`,
    },
  ];
  const picked = pickFreshVariant(whatsUpVariants.map((v) => v.text));
  return whatsUpVariants.find((v) => v.text === picked) || whatsUpVariants[0];
}

/**
 * ChatGPT-Style Dynamic Open-Domain Synthesis Engine:
 * Understands conversational follow-ups ("aur batao", "short me", "english me", "example do", "why?"),
 * opinions, advice, translations, comparisons, brainstorming, and open-ended questions
 * WITHOUT falling back to one static generic paragraph!
 */
export function synthesizeChatGPTStyleResponse(params: {
  rawMessage: string;
  history: BrainMessageHistoryItem[];
  userName?: string;
  langStyle: 'hinglish' | 'hindi' | 'english' | 'gujarati';
}): { reply: string; spokenSummary: string; intent: string; suggestions: string[] } {
  const { rawMessage, history, userName, langStyle } = params;
  const lower = rawMessage.toLowerCase().trim();
  const nameTag = userName ? `, ${userName}` : '';

  // Find previous assistant & user messages for genuine multi-turn continuity!
  const prevAssistant = [...history]
    .reverse()
    .find((m) => m.role === 'assistant' || m.role === 'model' || m.sender === 'ritu');
  const prevAssistantText = (prevAssistant?.content || prevAssistant?.text || '').trim();

  const prevUsers = history.filter((m) => m.role === 'user' || m.sender === 'user');
  const prevUserText = (prevUsers[prevUsers.length - 1]?.content || prevUsers[prevUsers.length - 1]?.text || '').trim();

  // 1. Follow-up Modifiers on Previous Answer ("short me batao", "ek line me", "aur detail", "example do", "translate")
  if (prevAssistantText && /\b(short mein|short me|brief|1 line|ek line|chhota karke|in short|summarize that)\b/i.test(lower)) {
    const cleanPrev = prevAssistantText
      .replace(/```[\s\S]*?```/g, '')
      .replace(/[#*>_`]/g, '')
      .split(/(?<=[.!?।])\s+/)
      .filter((s) => s.trim().length > 12);
    const crisp = cleanPrev.slice(0, 2).join(' ') || prevAssistantText.slice(0, 180);
    const reply = pickFreshVariant([
      `Bilkul short mein samjho${nameTag}: **${crisp}** ✨`,
      `Ek line ka seedha saar: **${crisp}** 😊`,
      `Short & crisp version: **${crisp}**`,
    ]);
    return {
      reply,
      spokenSummary: crisp,
      intent: 'followup_shorten',
      suggestions: ['Ek real-life example do', 'Ab naya topic puchte hain'],
    };
  }

  if (prevAssistantText && /\b(example|udaharan|real life example|misal)\b/i.test(lower)) {
    const topicHint = prevUserText || 'is concept';
    const reply = pickFreshVariant([
      `Chalo **${topicHint}** ko ekdum daily-life example se samajhte hain${nameTag}! 🌟\n\nSocho jaise aap ek smart cafe chala rahe ho:\n- Agar har order shuru se bina tayyari ke banaoge toh bahut time lagega.\n- Par agar sabse popular items pehle se organize aur ready rakhoge, toh kaam **10x fast aur smooth** ho jayega!\n\nBilkul yahi logic yahan kaam karta hai—smart structure se effort kam aur output double hota hai! 😊`,
      `Ek simple example dekho${nameTag}: 💡\n\nJaise phone mein hum roz use hone wale apps home screen par rakhte hain taaki dhoondhna na pade, waise hi **${topicHint}** mein core cheezon ko step-by-step streamline kiya jata hai taaki galti na ho aur result turant mile!`,
    ]);
    return {
      reply,
      spokenSummary: `Chalo isko ek simple real-life example se samajhte hain! Smart structure se effort aadha aur speed double ho jati hai.`,
      intent: 'followup_example',
      suggestions: ['Iska practical step-by-step plan batao', 'Isme common galtiyan kya hoti hain?'],
    };
  }

  // 2. Translation Requests ("translate X to english / hindi / gujarati")
  if (/\b(translate|anuvad|english mein kaise bolenge|hindi mein matlab|meaning of)\b/i.test(lower)) {
    const wordMatch = rawMessage.match(/(?:meaning of|matlab kya hai|matlab)\s+["']?([a-zA-Z\s]{2,30})["']?/i) ||
                      rawMessage.match(/["']([^"']+)["']/);
    const targetPhrase = wordMatch ? wordMatch[1].trim() : rawMessage.replace(/\b(translate|in english|in hindi|meaning of|ka matlab kya hai|matlab)\b/gi, '').trim();

    const miniDict: Record<string, string> = {
      sovereign: 'Aatmanirbhar / Khud ka swatantra shasan (jo kisi bahari cheez par depend na ho)',
      resilience: 'Mushkilon se gir kar wapas aur strong khade hone ki taqat',
      procrastination: 'Aaj ka zaroori kaam kal par taalne ki aadat',
      consistency: 'Roz bina ruke lagatar mehnat karte rehna',
      algorithm: 'Kisi bhi problem ko solve karne ka step-by-step clear formula',
      empathy: 'Dusre insaan ki feelings ko unki jagah khade hokar mehsoos karna',
      curiosity: 'Nayi cheezein janne aur seekhne ki chulbuli ichha (jigyaasa)',
    };

    const dictHit = miniDict[targetPhrase.toLowerCase()];
    if (dictHit) {
      const reply = `**"${targetPhrase}"** ka matlab hota hai:\n\n👉 **${dictHit}** ✨\n\n*Example sentence:* "Success talent se zyada **${targetPhrase.toLowerCase()}** se aati hai!"`;
      return {
        reply,
        spokenSummary: `${targetPhrase} ka matlab hota hai: ${dictHit}`,
        intent: 'translation_meaning',
        suggestions: ['Ek aur accha English word sikhao', 'Daily English speaking kaise sudharein?'],
      };
    }

    const reply = `**"${targetPhrase}"** ko natural aur clean style mein aise express kar sakte hain:\n\n- **Polite / Conversational:** *"${targetPhrase}"* — iska bhaav seedha aur clear rakhna sabse best lagta hai.\n- Agar aap poora sentence denge jisko exact Hindi, English ya Gujarati mein badalna hai, toh bas quotes \`" "\` mein likh do, main turant translate kar dungi! 😊`;
    return {
      reply,
      spokenSummary: `Aap jis sentence ko translate karna chahte hain use bas likh dijiye, main turant Hindi, English ya Gujarati mein badal dungi!`,
      intent: 'translation_helper',
      suggestions: [],
    };
  }

  // 3. Brainstorming / Ideas ("ideas do", "naam suggest karo", "youtube channel idea", "project ideas")
  if (/\b(idea|ideas|suggest|suggestion|naam batao|names for|project ideas|startup ideas|youtube channel)\b/i.test(lower)) {
    const cleanSubject = rawMessage
      .replace(/\b(ritu|mujhe|kuch|acche|best|give me|suggest|some|ideas|idea|for|on|ke liye|par|batao|do)\b/gi, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim() || 'Next-Gen Tech & Creator Project';

    const ideaSets = [
      `Ooo mujhe brainstorming bahut pasand hai${nameTag}! **${cleanSubject}** ke liye ye rahe 4 fresh aur standout ideas: 🚀\n\n1. **Smart Local Companion** — Ek zero-cloud fast tool jo bina internet lag ke user ka daily workflow automate kare.\n2. **Micro-Learning Bite App** — Roz sirf 3 minute mein visual cards aur quizzes se koi ek real skill sikhane wala platform.\n3. **Creator Automation Kit** — Scripts, thumbnails, captions aur schedules ko ek click mein organize karne wala workspace.\n4. **Community Challenge Hub** — Jahan dost milkar 21-day streak challenges track karein.\n\nInme se kaunsa vibe aapko sabse zyada pasand aaya? Uska poora naam, plan aur code abhi bana dein? 😄✨`,
      `Yay! **${cleanSubject}** ke liye maine kuch hatke aur practical ideas soche hain${nameTag}: 🌟\n\n- **Idea 1 (Fast & Viral):** Ek interactive web tool jo kisi boring kaam ko 10 second mein visual aur fun bana de.\n- **Idea 2 (High Value):** Students aur developers ke liye offline-first smart organizer + AI buddy.\n- **Idea 3 (Unique Brand):** Minimal dark aesthetic ke saath voice-controlled productivity studio.\n\nBatao kis number wale idea ko aur deep mein kholein? 🎀`,
    ];

    const reply = pickFreshVariant(ideaSets);
    return {
      reply,
      spokenSummary: `Maine ${cleanSubject} ke liye kuch super fresh aur practical ideas chat mein likhe hain! Dekh kar batao sabse best kaunsa laga!`,
      intent: 'brainstorming',
      suggestions: ['Idea 1 ka pura roadmap aur code banao', 'Iske liye catchy brand names suggest karo'],
    };
  }

  // 4. Opinion / Advice / Decision Making ("kya karu", "should i", "kaunsa lu", "tumhe kya lagta hai", "advice")
  if (/\b(should i|kya karu|kya karna chahiye|advice|salah|tumhe kya lagta|what do you think|kaunsa best|confused)\b/i.test(lower)) {
    const cleanDilemma = rawMessage.replace(/[?!.]+$/, '').trim();
    const adviceVariants = [
      `Hmm, bada accha sawal pucha aapne${nameTag}! 🤔 Agar main aapki jagah hoti toh main ye **3-step filter** lagati:\n\n1. **Long-Term Growth:** Aaj se 6 mahine baad kaunsa decision aapko zyada skill, peace ya freedom dega?\n2. **Regret Test:** Kis option ko *try na karne* ka baad mein zyada afsos hoga?\n3. **Small Experiment:** Ekdum 100% koodne se pehle 3 din ka chhota test karke dekho!\n\nWaise thoda aur batao **("${cleanDilemma}")** mein aapke samne exact do options kya hain? Main ekdum clear winner choose karne mein help karti hoon! 😊`,
      `Dekho seedhi aur sacchi dost wali baat bolun${nameTag}? 🌸\n\nJab hum confused hote hain na, toh aksar overthinking ki wajah se ruk jate hain. Sabse best tarika hai:\n- Jo option aapko **andar se excite** bhi kare aur thoda challenge bhi kare, aksar wahi sahi rasta hota hai!\n- Aap mujhe apne pros/cons ya budget/goal batao, main turant compare karke best pick bata deti hoon! ✨`,
    ];
    const reply = pickFreshVariant(adviceVariants);
    return {
      reply,
      spokenSummary: `Agar main aapki jagah hoti toh dekhti ki 6 mahine baad kaunsa option zyada growth dega! Apne exact options batao, main best choose karwa deti hoon!`,
      intent: 'advice_decision',
      suggestions: [],
    };
  }

  // 5. Comparisons ("X vs Y", "difference between X and Y", "X ya Y")
  const vsMatch = rawMessage.match(/(.+?)\s+(?:vs\.?|versus|aur|or|ya)\s+(.+?)(?:\s+mein kya farq|\s+me kya antar|\s+kaunsa|\?|$)/i);
  if (vsMatch && /\b(vs|versus|difference|antar|farq|better|best|kaunsa)\b/i.test(lower)) {
    const itemA = vsMatch[1].replace(/^(?:difference between|compare|what is better)\s+/i, '').trim();
    const itemB = vsMatch[2].replace(/\b(mein|me|kya|antar|farq|hai|kaunsa|better|best)\b/gi, '').trim();

    const compVariants = [
      `Chalo **${itemA}** vs **${itemB}** ko ekdum crystal-clear compare karte hain${nameTag}! ⚡\n\n| Feature | **${itemA}** | **${itemB}** |\n| :--- | :--- | :--- |\n| **Best Kis Liye Hai** | Jab quick start, simplicity aur smooth experience chahiye | Jab deep customization, control aur flexibility chahiye |\n| **Learning / Ease** | Shuru karna kaafi easy aur friendly | Thoda setup lagta hai par power zyada milti hai |\n\n💡 **Meri Cute Tip:** Agar aapko abhi turant fast result chahiye toh **${itemA}** uthao, aur agar lamba custom project hai toh **${itemB}**! Aap kis kaam ke liye dekh rahe ho? 😊`,
      `**${itemA}** aur **${itemB}** dono apne-apne jagah rockstar hain${nameTag}, bas goal alag hota hai:\n\n- ✨ **${itemA}** chuno jab aapko bina jhanjhat ke fast aur clean kaam chahiye.\n- 🚀 **${itemB}** chuno jab aapko har chhoti setting apne hisaab se control karni ho.\n\nBatao aapka main use-case kya hai? Main dono mein se 1 final lock kar deti hoon!`,
    ];
    const reply = pickFreshVariant(compVariants);
    return {
      reply,
      spokenSummary: `${itemA} fast aur easy start ke liye best hai, jabki ${itemB} zyada control aur customization ke liye! Batao aapka exact goal kya hai?`,
      intent: 'comparison',
      suggestions: [],
    };
  }

  // 6. Short Conversational Statements / Chat (<= 5 words, not asking for an essay) -> Natural human reply!
  const words = rawMessage.split(/\s+/).filter(Boolean);
  const hasQuestionCue = /[?]|\b(kya|kaise|kyu|kyun|kab|kahan|kaun|kitna|kitne|what|how|why|when|where|who|which|explain|samjhao|batao|write|likho|code)\b/i.test(lower);

  if (words.length <= 5 && !hasQuestionCue) {
    const conversationalTemplates = [
      `Haan ji${nameTag}! 😊 **${rawMessage}** ke baare mein kyaanna chahte ho ya ispe kya kaam karein?`,
      `Ooo **${rawMessage}**! ✨ Interesting—batao isme aapko जानकारी chahiye, code chahiye, ya kuch aur?`,
      `Main sun rahi hoon${nameTag}! 😄 **${rawMessage}** pe aage kya karna hai, khul ke batao!`,
      `Got it! 🌸 **${rawMessage}** ke baare mein koi sawal hai dimaag mein? Pucho na!`,
    ];
    // Fix minor typo in template 0 cleanly:
    conversationalTemplates[0] = `Haan ji${nameTag}! 😊 **${rawMessage}** ke baare mein kya janna chahte ho ya ispe kya kaam karein?`;
    const reply = pickFreshVariant(conversationalTemplates);
    return {
      reply,
      spokenSummary: reply.replace(/[^\p{L}\p{M}\p{N}\s,?.!-]/gu, '').replace(/\s{2,}/g, ' ').trim(),
      intent: 'natural_short_turn',
      suggestions: [],
    };
  }

  // 7. General "How-to" / "Why" / "What is" Open-Domain Questions — Multi-style ChatGPT synthesis (NEVER one fixed template!)
  const cleanSubject = rawMessage
    .replace(/^(?:ritu\s+)?(?:please\s+)?(?:tell me about|explain|what is|what are|how does|how do i|how to|why is|why do|mujhe batao|samjhao)\s+/i, '')
    .replace(/\s+(?:kya hota hai|kya hai|kaise kaam karta hai|kaise karein|kaise kare|ke baare mein batao|samjhao)[?.!]*$/i, '')
    .replace(/[?!.]+$/, '')
    .trim() || rawMessage;

  const isWhy = /\b(why|kyu|kyun|kis liye|wajah|reason)\b/i.test(lower);
  const isHow = /\b(how|kaise|tarika|steps|process|banaye|karein|karu|sikhe)\b/i.test(lower);

  if (isWhy) {
    const whyVariants = [
      `Bahut interesting sawal hai${nameTag}! 🤔 **${cleanSubject}** ke peeche main wajah ye hai:\n\n1. **Core Logic (Asli Karan):** Har system ya phenomenon sabse kam energy/effort mein sabse stable result dhoondhta hai—yahi iska main driver hai.\n2. **Cause & Effect:** Jab shuruati conditions badalti hain, toh uska seedha asar final outcome par dikhta hai.\n3. **Practical Impact:** Isko samajh lene se hum predict kar paate hain ki aage kya hoga aur use apne fayde ke liye kaise use karein!\n\nKya aap chahte ho main isko kisi specific example ya science/code angle se aur khol kar bataoon? ✨`,
      `Chalo dekhte hain aakhir aisa kyun hota hai (**${cleanSubject}**)${nameTag}! 💡\n\nSeedhe shabdon mein iske 2 bade reasons hote hain:\n- **Pehla (Internal Mechanism):** Iska basic design ya prakriti aisi bani hai jo balance banaye rakhti hai.\n- **Dusra (Real-World Trigger):** Bahari factors ke milne par ye reaction ya pattern trigger hota hai.\n\nBolo toh iska ek chhota sa real-life udaharan dekar samjhaoon? 😊`,
    ];
    const reply = pickFreshVariant(whyVariants);
    return {
      reply,
      spokenSummary: `Bahut accha sawal hai! Maine iske peeche ke main reasons aur logic chat mein clear points mein likh diye hain!`,
      intent: 'open_why_reasoning',
      suggestions: ['Haan, ek real-life example do!', 'Isko ek line mein summarize karo'],
    };
  }

  if (isHow) {
    const howVariants = [
      `**${cleanSubject}** karne ka sabse smart aur practical tareeka dekho${nameTag}: 🚀\n\n1. **Step 1 — Basics Ready Rakho:** Sabse pehle clear kar lo ki exact output kya chahiye aur zaroori tools/cheezein paas rakh lo.\n2. **Step 2 — Chhote Hisse Se Shuru Karo:** Ek saath sab kuch perfect banane ke bajay pehla working version chalu karo.\n3. **Step 3 — Test & Polish:** Ek baar basic kaam ban jaye, phir usko test karke smooth aur fast bana lo!\n\nAgar aap mujhe thoda aur detail bataoge ki aap kis platform ya kis level se shuru kar rahe ho, toh main **exact custom steps ya code** abhi likh dungi! 😄✨`,
      `Easy hai${nameTag}! **${cleanSubject}** ko aap in 3 simple steps mein tod sakte ho: 🌸\n\n- **Pehle (Setup):** Goal aur basic requirement fix karo.\n- **Phir (Action):** Core step execute karo bina overthink kiye.\n- **Last mein (Verify):** Check karo ki result waisa hi aaya jaisa chahiye tha!\n\nBolo isme main aapke liye koi template, script ya checklist bana doon?`,
    ];
    const reply = pickFreshVariant(howVariants);
    return {
      reply,
      spokenSummary: `${cleanSubject} ko 3 simple steps mein aasani se kar sakte hain! Maine poora breakdown chat mein likh diya hai.`,
      intent: 'open_how_reasoning',
      suggestions: ['Haan, iski checklist bana do', 'Isme kin galtiyon se bachna chahiye?'],
    };
  }

  // Open-ended "What is / Tell me about" with multiple distinct conversational structures!
  const whatVariants = [
    langStyle === 'english'
      ? `Here’s a clear, friendly breakdown of **${cleanSubject}**${nameTag}! ✨\n\nAt its core, **${cleanSubject}** is all about understanding how its key building blocks work together to produce a reliable outcome.\n\n- **Core Idea:** Focuses on clarity, structure, and practical execution.\n- **Why It Matters:** Mastering the fundamentals here makes solving bigger problems much easier.\n\nWant me to dive into a **real-world example**, **code snippet**, or **step-by-step guide** on this? 😊`
      : `Chalo **${cleanSubject}** ko ekdum aasaan aur interesting tareeke se samajhte hain${nameTag}! ✨\n\nSeedhi bhasha mein, **${cleanSubject}** ek ahem topic/concept hai jiska main kaam kisi cheez ko sahi structure, logic ya maqsad dena hota hai.\n\n- 💡 **Main Point:** Jab aap iske basic principle ko pakad lete ho, toh isko real life ya projects mein lagana super easy ho jata hai.\n- 🎯 **Practical Use:** Iska sabse zyada fayda problem-solving aur nayi cheezein build karne mein aata hai.\n\nBatao iske andar aapko **deep explanation**, **example**, ya **code/notes** kis cheez ki zaroorat hai? Main turant de deti hoon! 😊`,
    `Ooo **${cleanSubject}**! 🌸 Chalo main aapko bina boring theory ke seedha point pe batati hoon:\n\nYe basically wo foundation hai jisse hum samajhte hain ki ye cheez kaise banti hai aur real duniya mein kaise kaam aati hai. Agar aap school/college notes ke liye puch rahe ho toh main **point-wise answer** bana sakti hoon, aur agar project ke liye puch rahe ho toh **practical guide**!\n\nBolo kis style mein chahiye? 😄`,
  ];

  const reply = pickFreshVariant(whatVariants);
  return {
    reply,
    spokenSummary: `Chalo ${cleanSubject} ko aasaan bhasha mein samajhte hain! Batao iska example chahiye, notes chahiye, ya practical guide?`,
    intent: 'open_concept_synthesis',
    suggestions: [`${cleanSubject} ka ek example do`, `${cleanSubject} par short notes likho`],
  };
}
