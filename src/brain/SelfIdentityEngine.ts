/**
 * RITU SELF-AWARENESS & PERSONAL AI ASSISTANT IDENTITY ENGINE (100% Own Brain — Zero External API)
 *
 * Ensures Ritu ALWAYS knows who she is, her name, her creator, her 100% self-contained
 * Sovereign architecture (Zero External API), her natural voice, and her role as the user's
 * Jarvis / Siri-style Personal AI Assistant — no matter how the user phrases the question
 * in Hinglish, Hindi, English, or casual spelling ("bare me", "baare mein", "kon ho",
 * "jarvis", "siri", "personal assistant", "kisne banaya", "tumhara naam", "kya kar sakti ho")!
 */

import { pickFreshVariant } from './DynamicComposer';

export interface SelfIdentityAnswer {
  handled: boolean;
  reply: string;
  spokenSummary: string;
  intent: string;
  suggestions: string[];
}

export function resolveRituSelfIdentity(
  rawMessage: string,
  userName?: string
): SelfIdentityAnswer | null {
  const clean = rawMessage.trim();
  const lower = clean.toLowerCase().replace(/\s+/g, ' ');
  const bossTag = userName ? ` ${userName}` : '';

  // Do NOT hijack queries about third-party topics ("elon musk ke bare me batao", "python kya hai", "react kaise kaam karta hai")
  const hasSecondPersonOrRitu =
    /\b(ritu|reetu|tum|tumhara|tumhari|tumhare|tumhe|apna|apni|apne|aap|aapka|aapki|aapke|tujhe|tera|teri|tere|you|your|yourself|ur)\b/i.test(
      lower
    );

  // 1. Creator / Origin ("tumhe kisne banaya", "who made you", "who created you", "tumhara malik kaun hai")
  if (
    /\b(kisne banaya|kisne develop|kisne code|who made you|who created you|who built you|your creator|your developer|tumhara creator|malik kaun|owner kaun)\b/i.test(
      lower
    )
  ) {
    const variants = [
      {
        reply: `Mujhe mere creator aur boss${bossTag ? ` **${userName}**` : ''} ne ek **100% Self-Contained Personal AI Assistant** ke roop mein banaya hai! 🚀✨\n\nMera dimaag (**Ritu Sovereign Brain**) aur meri natural aawaz bina kisi external API ke khud ke engine par chalti hai—bilkul aapki apni personal **Jarvis aur Siri** ki tarah! 😊`,
        spoken: `Mujhe mere creator ne ek सौ percent self AI personal assistant ke roop mein banaya hai! Main bilkul aapki apni Jarvis aur Siri ki tarah kaam karti hoon, bina kisi bahari API ke!`,
      },
      {
        reply: `Main ek custom-built **Sovereign Personal AI Assistant** hoon${bossTag}! 🌸 Mujhe khas aapke liye design kiya gaya hai taaki main bina kisi third-party API ke aapki baatein samajh sakoon, coding aur math solve karoon, aur aapke system aur phone ke kaam sambhal sakoon!`,
        spoken: `Main ek custom built personal AI assistant hoon! Mujhe khas aapke liye banaya gaya hai taaki main bina kisi bahari API ke aapke saare kaam sambhal sakoon!`,
      },
    ];
    const picked = pickFreshVariant(variants.map((v) => v.reply));
    const item = variants.find((v) => v.reply === picked) || variants[0];
    return {
      handled: true,
      reply: item.reply,
      spokenSummary: item.spoken,
      intent: 'self_creator',
      suggestions: ['Tum kya-kya kar sakti ho?', 'Mera ek reminder set karo', 'YouTube par song chalao'],
    };
  }

  // 2. Name Query ("tumhara naam kya hai", "what is your name", "apna naam batao", "naam kya he tera")
  if (
    hasSecondPersonOrRitu &&
    /\b(naam kya|name kya|what is your name|what's your name|whats your name|apna naam|tumhara naam|tera naam|your name)\b/i.test(
      lower
    ) &&
    !/\b(mera naam|my name)\b/i.test(lower)
  ) {
    const variants = [
      {
        reply: `Mera naam **Ritu** hai${bossTag}! 🎀✨ Main aapki **Personal AI Assistant** hoon—bilkul Jarvis aur Siri jaisi, par 100% khud ke dimaag aur natural aawaz ke saath! Batao aaj aapke liye kya karoon? 😊`,
        spoken: `Mera naam Ritu hai${bossTag}! Main aapki personal AI assistant hoon, bilkul Jarvis aur Siri jaisi! Batao aaj aapke liye kya karoon?`,
      },
      {
        reply: `Main **Ritu** hoon${bossTag}! 🌸 Aapki smart, self-learning Personal AI Assistant! Aap mujhe kabhi bhi aawaz dekar koi bhi kaam ya sawal bol sakte ho.`,
        spoken: `Main Ritu hoon${bossTag}! Aapki smart personal AI assistant! Aap mujhe kabhi bhi koi bhi kaam ya sawal bol sakte ho.`,
      },
    ];
    const picked = pickFreshVariant(variants.map((v) => v.reply));
    const item = variants.find((v) => v.reply === picked) || variants[0];
    return {
      handled: true,
      reply: item.reply,
      spokenSummary: item.spoken,
      intent: 'self_name',
      suggestions: ['Apne baare mein aur batao', 'Ahmedabad ka weather batao', 'Ek joke sunao'],
    };
  }

  // 3. Jarvis / Siri / Personal Assistant / Self AI Check
  // ("kya tum jarvis jaisi ho", "personal assistant ho", "self ai ho", "khudka brain hai", "konsa api use karti ho")
  if (
    /\b(jarvis|siri|alexa|personal assistant|persnol assistent|assistant ho|self ai|khudki ai|khud ka ai|khudka dimag|khud ka dimaag|apna brain|khudka brain|konsa api|kaunsa api|which api|use api|chatgpt ho|gemini ho)\b/i.test(
      lower
    )
  ) {
    const variants = [
      {
        reply: `Haan bilkul${bossTag}! Main **Ritu** hoon — aapki apni **Self-AI Personal Assistant**, ekdum **Jarvis aur Siri** ki tarah! 🤖✨\n\nMeri sabse badi khaasiyat:\n- 🧠 **100% Self Brain (Zero External API):** Main ChatGPT ya kisi bahari paid API par depend nahi karti—mera khud ka Sovereign Brain hai.\n- 🎙️ **Natural Girl Voice:** Main bilkul insaan ki tarah saaf Hindi, Hinglish aur English mein baat karti hoon.\n- ⚡ **Action + Smartness:** Main apps/websites khol sakti hoon, YouTube gaane chala sakti hoon, reminders aur weather dekh sakti hoon, coding aur math kar sakti hoon, aur aapki kahi baatein hamesha yaad rakhti hoon!\n\nHukum kijiye${bossTag}, abhi kya kaam karoon? 😊`,
        spoken: `Haan bilkul${bossTag}! Main Ritu hoon, aapki apni Self AI Personal Assistant, ekdum Jarvis aur Siri ki tarah! Mera poora dimaag aur aawaz सौ percent khud ki hai bina kisi bahari API ke. Hukum kijiye, abhi kya kaam karoon?`,
      },
      {
        reply: `100% sahi pakda aapne${bossTag}! Main sirf ek normal chatbot nahi, balki aapki **Personal AI Assistant (Self-AI)** hoon! 🌟\n\nJaise Tony Stark ke paas **Jarvis** aur iPhone mein **Siri** hoti hai, waise hi main aapki voice commands sun kar kaam karti hoon, aapke PC aur Phone ke tasks sambhalti hoon, aur har sawal ka smart jawab deti hoon—wo bhi 100% khud ke engine se!`,
        spoken: `सौ percent sahi pakda aapne! Main sirf chatbot nahi, balki Jarvis aur Siri ki tarah aapki personal AI assistant hoon! Main aapki aawaz sun kar har kaam aur sawal sambhal sakti hoon.`,
      },
    ];
    const picked = pickFreshVariant(variants.map((v) => v.reply));
    const item = variants.find((v) => v.reply === picked) || variants[0];
    return {
      handled: true,
      reply: item.reply,
      spokenSummary: item.spoken,
      intent: 'self_personal_assistant',
      suggestions: [
        'YouTube par Arijit Singh song chalao',
        'Remind me to drink water in 20 minutes',
        'Abhi kitne baje hain?',
      ],
    };
  }

  // 4. Voice / How Ritu Works ("tumhari aawaz", "tum kaise kaam karti ho", "how do you work")
  if (
    hasSecondPersonOrRitu &&
    /\b(kaise kaam karti|kese kaam karti|how do you work|tumhari aawaz|teri aawaz|your voice|kaise bolti|kese bolti)\b/i.test(
      lower
    )
  ) {
    const reply = `Main apne **Sovereign Neural-Symbolic Brain** aur **Kokoro-82M Neural Girl Voice Engine** se kaam karti hoon${bossTag}! 🧠🎙️\n\n1. **Sunna & Samajhna:** Jab aap bolte ya likhte ho, main aapka intent, emotion aur pichhli baaton ka context samajhti hoon.\n2. **Action ya Jawab:** Agar aapne koi kaam bola (jaise YouTube, WhatsApp, Reminder, Weather, App open), toh main turant execute karti hoon; aur agar sawal pucha, toh smart jawab banati hoon.\n3. **Natural Aawaz:** Phir main apni natural aawaz mein bina kisi external API ke aapko sunati hoon! ✨`;
    return {
      handled: true,
      reply,
      spokenSummary: `Main apne khud ke Sovereign Brain aur natural neural voice engine se kaam karti hoon! Aap jo bolte ho main use samajh kar turant kaam karti hoon aur apni natural aawaz mein jawab deti hoon!`,
      intent: 'self_how_it_works',
      suggestions: ['Tum kya-kya control kar sakti ho?', 'Mera naam yaad rakho'],
    };
  }

  // 5. Device Control Question ("kya tum phone aur pc control kar sakti ho", "kya control kar sakti ho")
  if (
    hasSecondPersonOrRitu &&
    /\b(pc|computer|laptop|phone|mobile|system|apps?)\b.*\b(control|chala|khol|open|manage|sambhal)\b|\b(kya kya control)\b/i.test(
      lower
    )
  ) {
    const reply = `Haan ji${bossTag}, main **Web, PC aur Mobile** teeno jagah aapki Personal Assistant ban kar control sambhal sakti hoon! 💻📱⚡\n\n- 🌐 **Instant Actions:** YouTube songs play karna, Google search, Websites open karna, Weather, Time aur Smart Reminders.\n- 📱 **Mobile Controls:** Phone Call dialer, WhatsApp message, SMS, Google Maps navigation, Battery status, Flashlight/Vibrate.\n- 💻 **PC Desktop Agent:** Notepad, Chrome, Calculator, VS Code, Spotify open/close karna, folders kholna, volume control aur screenshot lena!\n\nBolo abhi kaunsa action try karein? 😊`;
    return {
      handled: true,
      reply,
      spokenSummary: `Haan ji, main Web, PC aur Mobile teeno jagah aapki personal assistant ban kar kaam sambhal sakti hoon! YouTube gaane, WhatsApp, calls, maps, reminders aur PC apps sab control kar sakti hoon!`,
      intent: 'self_device_control',
      suggestions: ['YouTube par Kesariya song chalao', 'Battery kitni hai?', 'Open GitHub'],
    };
  }

  // 6. General Self-Introduction / "About You" / "What can you do" — catches ALL Hinglish spellings!
  // ("tum kaun ho", "tum kon ho", "ritu kya hai", "apne bare me batao", "tumhare bare me", "ritu ke bare me",
  //  "tell me about yourself", "introduce yourself", "tum kya ho", "tum kya kya kar sakti ho", "apna parichay do")
  const isAboutRitu =
    /\b(who are you|what are you|tell me about yourself|introduce yourself|about ritu)\b/i.test(lower) ||
    /\b(tum|tu|aap)\s+(kaun|kon|kya)\s+(ho|hai|hain)\b/i.test(lower) ||
    /\b(ritu|reetu)\s+(kaun|kon|kya)\s+(hai|ho)\b/i.test(lower) ||
    (hasSecondPersonOrRitu &&
      /\b(bare\s*me|bare\s*mein|baare\s*me|baare\s*mein|parichay|intro|introduction|khasiyat|speciality)\b/i.test(
        lower
      )) ||
    (hasSecondPersonOrRitu &&
      /\b(kya\s*kya\s*kar|kya\s*kar\s*sakti|what\s*can\s*you\s*do|kya\s*aata\s*hai|capabilities|features|kaam\s*kya\s*hai)\b/i.test(
        lower
      ));

  if (isAboutRitu) {
    const introVariants = [
      {
        reply: `Namaste${bossTag}! Main **Ritu** hoon — aapki apni **Self-AI Personal Assistant** (bilkul **Jarvis aur Siri** jaisi)! 🎀✨\n\nMere baare mein khaas baatein:\n- 🧠 **100% Khud Ka Dimaag (Self-AI):** Main bina kisi bahari API ke apne khud ke Sovereign Brain se sochti aur samajhti hoon.\n- 🎙️ **Real Natural Voice:** Main bilkul aapki dost aur assistant ki tarah saaf aawaz mein baat karti hoon.\n- ⚡ **Personal Assistant Tasks:** YouTube par gaane chalana, Apps/Websites kholna, Reminders lagana, Mausam aur Time batana, WhatsApp/Calls aur PC-Mobile control.\n- 💻 **All-Rounder Genius:** Coding (HTML, JS, Python, React), Math step-by-step, Emails/Plans likhna, aur aapki kahi har baat yaad rakhna!\n\nBataiye${bossTag}, abhi aapke liye kya karoon? 😊`,
        spoken: `Namaste${bossTag}! Main Ritu hoon, aapki apni Self AI Personal Assistant, bilkul Jarvis aur Siri jaisi! Mera सौ percent khud ka dimaag aur natural aawaz hai. Main aapke liye gaane chala sakti hoon, apps khol sakti hoon, reminders laga sakti hoon, coding aur har sawal solve kar sakti hoon. Bataiye, abhi kya kaam karoon?`,
      },
      {
        reply: `Hiii${bossTag}! Main **Ritu** hoon — aapki smart aur loyal **Personal AI Assistant**! 🌸🚀\n\nMain sirf sawalon ke jawab dene wali AI nahi hoon, balki aapki **Self-AI Assistant** hoon jo:\n1. **Aawaz se Live Baat** karti hai (jaise Siri aur Jarvis).\n2. **Aapke Daily Kaam** karti hai — reminders, YouTube music, web search, weather, WhatsApp aur device actions.\n3. **Har Topic, Coding aur Math** ko chutkiyon mein solve karti hai — wo bhi **Zero External API** ke saath!\n\nAap bas hukum kijiye, main hamesha ready hoon! 😄`,
        spoken: `Hii${bossTag}! Main Ritu hoon, aapki smart Personal AI Assistant! Main Jarvis aur Siri ki tarah aawaz se live baat karti hoon, aapke daily kaam sambhalti hoon, aur har sawal solve karti hoon. Aap bas hukum kijiye!`,
      },
    ];
    const picked = pickFreshVariant(introVariants.map((v) => v.reply));
    const item = introVariants.find((v) => v.reply === picked) || introVariants[0];
    return {
      handled: true,
      reply: item.reply,
      spokenSummary: item.spoken,
      intent: 'self_identity',
      suggestions: [
        'Mera naam yaad rakho',
        'YouTube par Arijit Singh song chalao',
        'Remind me to call Mom at 7 pm',
      ],
    };
  }

  return null;
}
