/**
 * SocialMessageComposer — Natural Language Parser & Smart Message Writer for WhatsApp & Instagram DMs!
 *
 * Understands natural Hindi, Hinglish, and English voice/text commands such as:
 * - "Ritu WhatsApp pe Rahul ko msg karo ki main 10 min mein aa raha hoon"
 * - "Insta me @priya_01 ko birthday wish msg bhej do"
 * - "WhatsApp me mummy ko bolo khana bana ke rakhna main aa raha hoon"
 * - "Instagram par Aman ko sorry wala acha sa msg likh ke bhejo"
 * - "Save contact Rahul 9876543210" / "Rahul ka number 9876543210 save karlo"
 *
 * Also crafts polished, natural, warm messages when the user asks by topic/intent
 * ("birthday wish", "good morning", "sorry", "late ho jaunga", "call me", etc.)
 * or polishes dictated raw phrases into clean, ready-to-send messages!
 */

export interface SocialMessageIntent {
  platform: 'whatsapp' | 'instagram';
  recipientName: string;
  phoneNumber: string;
  instagramHandle: string;
  craftedMessage: string;
  rawIntentTopic: string;
}

export interface ContactSaveParsed {
  key: string;
  value: string;
  category: string;
  contactName: string;
  contactTarget: string;
}

function capitalizeName(name: string): string {
  return name
    .replace(/^@/, '')
    .replace(/[._]+/g, ' ')
    .replace(/\d+$/g, '')
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

/**
 * Checks if user is saving a contact number or Instagram handle in memory:
 * e.g. "Rahul ka number 9876543210 save karlo", "Save Priya insta @priya_sharma"
 */
export function tryExtractSavedContact(text: string): ContactSaveParsed | null {
  const clean = text.trim();

  // Phone contact save: "Rahul ka number 9876543210 hai / save karlo" or "save contact Rahul 9876543210"
  const phoneSave =
    clean.match(
      /\b([a-zA-Z\u0900-\u097F]{2,22})\s+(?:ka|ki)\s+(?:phone\s+|mobile\s+|whatsapp\s+)?(?:number|no\.?)\s+(\+?\d[\d\s-]{8,14})/i
    ) ||
    clean.match(
      /\b(?:save|yaad\s+rakho|add)\s+(?:contact\s+|number\s+)?([a-zA-Z\u0900-\u097F]{2,22})\s+(\+?\d[\d\s-]{8,14})/i
    );

  if (phoneSave) {
    const cName = phoneSave[1].trim();
    const digits = phoneSave[2].replace(/[^\d]/g, '');
    const normalizedPhone = digits.length === 10 ? `91${digits}` : digits;
    return {
      key: `contact_phone_${cName.toLowerCase()}`,
      value: normalizedPhone,
      category: 'contact',
      contactName: capitalizeName(cName),
      contactTarget: `+${normalizedPhone}`,
    };
  }

  // Instagram handle save: "Priya ki insta id @priya_01 save karlo"
  const instaSave = clean.match(
    /\b([a-zA-Z\u0900-\u097F]{2,22})\s+(?:ka|ki)\s+(?:insta|instagram)\s+(?:id|handle|username)\s+@?([a-zA-Z0-9._]{2,30})/i
  );
  if (instaSave) {
    const cName = instaSave[1].trim();
    const handle = instaSave[2].trim().replace(/^@/, '');
    return {
      key: `contact_insta_${cName.toLowerCase()}`,
      value: handle,
      category: 'contact',
      contactName: capitalizeName(cName),
      contactTarget: `@${handle}`,
    };
  }

  return null;
}

/**
 * Crafts a well-written, natural, warm message based on either:
 * 1. Topic/occasion ("birthday wish", "good morning", "sorry", "thank you", "meeting", "late", "sick leave", "miss you", "eid/diwali/congrats")
 * 2. Dictated content ("main 10 min me aa raha hu" -> "Hey Rahul! Main 10 minute mein pahunch raha hoon.")
 * 3. General greeting when user just says "Rahul ko WhatsApp par ache se msg karo"
 */
export function composeSmartSocialMessage(
  recipientName: string,
  rawBody: string,
  fullCommand: string
): string {
  const displayName = recipientName ? capitalizeName(recipientName.replace(/^@/, '')) : '';
  const nameTag = displayName ? ` ${displayName}` : '';
  const lowerBody = rawBody.toLowerCase().trim();
  const lowerFull = fullCommand.toLowerCase();
  const isPureEnglish =
    /\b(tell|say|wish|send|message|him|her|that|please|happy|good|sorry|thank)\b/i.test(fullCommand) &&
    !/\b(ko|par|pe|mein|me|bhejo|karo|likho|bolo|kaho|ache|acche|ki|hai|hoon|raha|rahi)\b/i.test(fullCommand);

  // 1. Occasion / Smart Intent Templates (when user asks Ritu to write a nice message on a topic!)
  if (/\b(happy birthday|birthday|bday|janamdin)\b/i.test(lowerBody) || /\b(birthday|bday|janamdin)\b/i.test(lowerFull)) {
    return isPureEnglish
      ? `Happy Birthday${nameTag}! Wishing you a wonderful year ahead filled with happiness, good health, and great success. Have an amazing day!`
      : `Happy Birthday${nameTag}! 🎉 भगवान करे तुम्हारा ये नया साल ढेर सारी खुशियों, अच्छी सेहत और कामयाबी से भरा हो। पार्टी तो बनती है — हमेशा खुश रहो! ✨`;
  }

  if (/\b(good morning|gm|suprabhat)\b/i.test(lowerBody)) {
    return isPureEnglish
      ? `Good Morning${nameTag}! Hope you have a bright, positive, and productive day ahead!`
      : `Good Morning${nameTag}! ☀️ आशा है तुम्हारा आज का दिन बहुत शानदार और खुशियों से भरा रहे!`;
  }

  if (/\b(good night|gn|shubh ratri)\b/i.test(lowerBody)) {
    return isPureEnglish
      ? `Good Night${nameTag}! Take good rest and sweet dreams.`
      : `Good Night${nameTag}! 🌙 आराम से सो जाओ, कल बात करते हैं। टेक केयर!`;
  }

  if (/\b(sorry|maaf|apologize|maafi|galti)\b/i.test(lowerBody)) {
    return isPureEnglish
      ? `Hey${nameTag}, I'm really sorry about earlier. Didn't mean to upset you — let's catch up whenever you're free.`
      : `Hey${nameTag}, यार दिल से Sorry! मेरी तरफ से अनजाने में गलती हो गई — प्लीज बुरा मत मानना, फ्री होकर बात करते हैं। 🙏`;
  }

  if (/\b(congrats|congratulations|badhai|shabaash)\b/i.test(lowerBody)) {
    return isPureEnglish
      ? `Huge Congratulations${nameTag}! So proud of your achievement — wishing you many more milestones ahead!`
      : `बहुत-बहुत बधाई हो${nameTag}! 🎉 यह तो कमाल की खबर है — ऐसे ही आगे बढ़ते रहो और नई ऊंचाइयां छूते रहो! ✨`;
  }

  if (/\b(thank you|thanks|shukriya|dhanyawad)\b/i.test(lowerBody)) {
    return isPureEnglish
      ? `Hey${nameTag}, thank you so much for your help! Really appreciate it.`
      : `Hey${nameTag}, तुम्हारी मदद के लिए दिल से शुक्रिया! सच में बहुत काम आया। 🙏`;
  }

  if (/\b(diwali|deepawali)\b/i.test(lowerBody)) {
    return `Happy Diwali${nameTag}! 🪔 आपको और आपके पूरे परिवार को दिवाली की ढेर सारी शुभकामनाएं!`;
  }

  if (/\b(eid|eid mubarak)\b/i.test(lowerBody)) {
    return `Eid Mubarak${nameTag}! 🌙 दुआ है कि यह ईद आपके और आपके परिवार के लिए ढेर सारी खुशियां और बरकत लेकर आए!`;
  }

  if (/\b(holi)\b/i.test(lowerBody)) {
    return `Happy Holi${nameTag}! 🎨 रंगों का यह त्योहार आपकी ज़िंदगी में ढेर सारी खुशियां लेकर आए!`;
  }

  if (/\b(get well soon|tabiyat|sick|bimar|take care)\b/i.test(lowerBody) && /\b(wish|haal|kaisa|pooch|puch)\b/i.test(lowerFull)) {
    return `Hey${nameTag}! सुना तबीयत थोड़ी ठीक नहीं है — अपना अच्छे से ख्याल रखो और पूरा आराम करो। जल्दी ठीक हो जाओ! 🙏`;
  }

  if (/\b(haal\s*chaal|kaise\s*ho|kaisa\s*hai|kaisi\s*hai|what'?s\s*up|check\s*in)\b/i.test(lowerBody)) {
    return isPureEnglish
      ? `Hey${nameTag}! How have you been? Just checking in — let's catch up soon!`
      : `Hey${nameTag}! कैसे हो यार? काफी टाइम हो गया बात किए — बताओ सब कैसा चल रहा है? 😊`;
  }

  if (/\b(call\s*kar|call\s*me|baat\s*karni|free\s*ho\s*ke\s*call)\b/i.test(lowerBody)) {
    return isPureEnglish
      ? `Hey${nameTag}, please give me a quick call whenever you're free. Need to talk about something important.`
      : `Hey${nameTag}! जब भी थोड़े फ्री हो तो मुझे एक बार कॉल करना, एक ज़रूरी बात करनी है। 📞`;
  }

  if (/\b(late\s*ho|der\s*ho|traffic\s*mein|thoda\s*time\s*lagega)\b/i.test(lowerBody) && lowerBody.split(/\s+/).length <= 5) {
    return `Hey${nameTag}! थोड़ा ट्रैफिक है तो पहुंचने में बस थोड़ी सी देर हो जाएगी, मैं रास्ते में ही हूँ!`;
  }

  // 2. If user didn't give specific content (e.g. "WhatsApp me Rahul ko ache se msg karo")
  const strippedCheck = lowerBody
    .replace(/\b(ek|acha|accha|sa|ache|acche|se|badhiya|pyara|proper|nice|sweet|good|message|msg|text|dm)\b/gi, '')
    .trim();

  if (!strippedCheck) {
    return isPureEnglish
      ? `Hey${nameTag}! Hope you're doing great. Let me know whenever you're free to catch up!`
      : `Hey${nameTag}! कैसे हो? उम्मीद है सब बढ़िया चल रहा होगा — फ्री होकर बताना, बात करते हैं! 😊`;
  }

  // 3. User dictated an actual custom message ("main 10 min me aa raha hu", "kal subah milte hain", "files bhej dena")
  // Polish capitalization, punctuation, and add natural warm salutation if not already present!
  let polished = rawBody
    .replace(/^(?:ki|ke|that|to say|ye ki|yeh ki|ache se ki|acche se ki)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Clean trailing command verbs if the user spoke them at the end ("...aa raha hu bol do / msg kar do / likh do")
  polished = polished
    .replace(
      /\s+(?:bol\s*do|bol\s*dena|bhej\s*do|bhej\s*dena|msg\s*kar\s*do|message\s*kar\s*do|msg\s*karo|message\s*karo|likh\s*do|likh\s*ke\s*bhejo|send\s*kar\s*do|kar\s*dena)$/i,
      ''
    )
    .trim();

  if (!polished) {
    return `Hey${nameTag}! कैसे हो? फ्री होकर बात करते हैं! 😊`;
  }

  // Capitalize first letter
  polished = polished.charAt(0).toUpperCase() + polished.slice(1);
  if (!/[.!?।]$/.test(polished)) {
    polished += '!';
  }

  // Add warm greeting with recipient's name if not already starting with Hey/Hi/Hello/Namaste or recipient's name
  const startsWithGreeting = new RegExp(
    `^(?:hey|hi|hello|namaste|suno|dear|ارے|नमस्ते${displayName ? `|${displayName.toLowerCase()}` : ''})\\b`,
    'i'
  ).test(polished);

  if (displayName && !startsWithGreeting) {
    return `Hey ${displayName}, ${polished.charAt(0).toLowerCase() + polished.slice(1)}`;
  }

  return polished;
}

/**
 * Parses natural Hindi / Hinglish / English commands for WhatsApp & Instagram Messaging!
 */
export function detectSocialMessageIntent(
  rawText: string,
  memoryMap?: Map<string, { key: string; value: string; category: string }>
): SocialMessageIntent | null {
  const clean = rawText.trim();
  const lower = clean.toLowerCase();

  // Detect Platform: WhatsApp or Instagram
  const hasWhatsApp = /\b(whatsapp|whatsup|whtsapp|watsapp|whats\s*app|wa|व्हाट्सएप|व्हाट्सऐप)\b/i.test(lower);
  const hasInstagram = /\b(instagram|insta|ig|इंस्टाग्राम|इंस्टा)\b/i.test(lower);

  if (!hasWhatsApp && !hasInstagram) return null;

  // Distinguish "just open instagram/whatsapp" vs "message/bolo/wish someone on instagram/whatsapp"
  const hasMsgSignals =
    /\b(msg|message|messages|dm|text|bhejo|bhej|send|bolo|bol|kaho|likho|likh|wish|karo|karde|kar\s*do|kar\s*dena|ko)\b/i.test(
      lower
    ) || /(?:मैसेज|संदेश|भेजो|बोलो|लिखो|को)/.test(clean);

  const isPureOpenOnly =
    /^(?:ritu\s+|hey\s+ritu\s+|please\s+)?(?:open\s+)?(?:whatsapp(?:\s+web)?|whatsup|instagram|insta)(?:\s+(?:open\s+karo|kholo|khol\s+do|chalu\s+karo|open))?[\s!?.]*$/i.test(
      clean
    );

  if (isPureOpenOnly || !hasMsgSignals) {
    return null;
  }

  const platform: 'whatsapp' | 'instagram' = hasInstagram ? 'instagram' : 'whatsapp';

  // Extract explicit phone number if spoken/typed
  const phoneMatch = clean.match(/(\+?\d[\d\s-]{9,14}\d)/);
  const rawPhoneDigits = phoneMatch ? phoneMatch[1].replace(/[^\d]/g, '') : '';

  // Extract explicit @handle if given
  const handleMatch = clean.match(/@([a-zA-Z0-9._]{2,30})/);
  let explicitHandle = handleMatch ? handleMatch[1] : '';

  // Remove platform & polite wake prefixes to isolate `<Recipient> ko <Message>` or `to <Recipient> <Message>`
  let working = clean
    .replace(/^(?:hey\s+ritu|hi\s+ritu|hello\s+ritu|ritu|suno\s+ritu|yaar\s+ritu|please)\s*,?\s*/i, '')
    .replace(
      /\b(?:whatsapp|whatsup|whtsapp|watsapp|whats\s*app|instagram|insta|ig|व्हाट्सएप|व्हाट्सऐप|इंस्टाग्राम|इंस्टा)\s*(?:pe|par|mein|me|on|in|ke\s+andar|पर|में|पे)?\b/gi,
      ' '
    )
    .replace(/\s+/g, ' ')
    .trim();

  if (phoneMatch) {
    working = working.replace(phoneMatch[0], ' ').replace(/\s+/g, ' ').trim();
  }

  let recipientName = '';
  let rawMessagePart = '';

  // Pattern A (Hindi/Hinglish): "<Name> ko [ache se] [msg/bolo/bhejo] [ki] <message>"
  // Examples:
  // - "Rahul ko msg karo ki main 10 min me aa raha hu"
  // - "Mummy ko bolo khana bana ke rakhna"
  // - "Priya Sharma ko birthday wish msg likh ke bhejo"
  // - "Aman ko ache se msg karo"
  const koMatch = working.match(
    /^(?:ek\s+|zara\s+|please\s+|jaake\s+|jake\s+)?(@?[a-zA-Z0-9._\u0900-\u097F]+(?:\s+[a-zA-Z0-9._\u0900-\u097F]+)?)\s+(?:ko|को)\s*(.*)$/i
  );

  // Pattern A2 (anywhere before `ko`): e.g. "msg karo Rahul ko ki kal milte hain"
  const midKoMatch = !koMatch
    ? working.match(
        /(?:msg|message|dm|bhejo|karo|bolo)\s+(@?[a-zA-Z0-9._\u0900-\u097F]+)\s+(?:ko|को)\s*(.*)$/i
      )
    : null;

  // Pattern B (English): "(?:send\s+)?(?:a\s+)?(?:nice\s+)?(?:msg|message|dm|text)?\s*to\s+<Name>\s*(?:saying|that|:)?\s*<message>"
  const toMatch = working.match(
    /^(?:please\s+)?(?:send|write|drop)?\s*(?:a\s+)?(?:nice\s+|good\s+|proper\s+)?(?:message|msg|dm|text)?\s*(?:to|for)\s+(@?[a-zA-Z0-9._]+(?:\s+[a-zA-Z0-9._]+)?)\s*(?:saying|that|ki|:|-)?\s*(.*)$/i
  );

  const stopWords = new Set([
    'ek',
    'acha',
    'accha',
    'ache',
    'acche',
    'proper',
    'msg',
    'message',
    'dm',
    'text',
    'mujhe',
    'isko',
    'usko',
  ]);

  if (koMatch && !stopWords.has(koMatch[1].trim().toLowerCase())) {
    recipientName = koMatch[1].trim();
    rawMessagePart = koMatch[2] || '';
  } else if (midKoMatch && !stopWords.has(midKoMatch[1].trim().toLowerCase())) {
    recipientName = midKoMatch[1].trim();
    rawMessagePart = midKoMatch[2] || '';
  } else if (toMatch && !stopWords.has(toMatch[1].trim().toLowerCase())) {
    recipientName = toMatch[1].trim();
    rawMessagePart = toMatch[2] || '';
  } else {
    rawMessagePart = working;
  }

  // Clean action scaffolding from rawMessagePart so only the core topic or dictated text remains!
  rawMessagePart = rawMessagePart
    .replace(
      /^(?:ek\s+|zara\s+)?(?:acha\s+sa\s+|accha\s+sa\s+|ache\s+se\s+|acche\s+se\s+|badhiya\s+sa\s+|pyara\s+sa\s+|proper\s+|nice\s+)?(?:msg|message|dm|text|मैसेज|संदेश)?\s*(?:likh\s+ke\s+|likh\s+kar\s+|likho\s+aur\s+)?(?:karo|kar\s*do|kar\s*dena|karde|bhejo|bhej\s*do|bhej\s*dena|send\s*karo|send\s*kar\s*do|likho|likh\s*do|bolo|bol\s*do|kaho)?\s*(?:ki|ke|that|:|-)?\s*/i,
      ''
    )
    .trim();

  // Check if recipientName looks like an Instagram username (`rahul_01` or `@rahul`)
  if (!explicitHandle && recipientName) {
    if (recipientName.startsWith('@') || /[._\d]/.test(recipientName)) {
      explicitHandle = recipientName.replace(/^@/, '');
    }
  }

  // Lookup saved phone or Instagram handle in Ritu's Memory Vault!
  let resolvedPhone = rawPhoneDigits
    ? rawPhoneDigits.length === 10
      ? `91${rawPhoneDigits}`
      : rawPhoneDigits
    : '';
  let resolvedHandle = explicitHandle;

  if (memoryMap && recipientName) {
    const normKey = recipientName.replace(/^@/, '').toLowerCase().trim();
    const savedPhone = memoryMap.get(`contact_phone_${normKey}`)?.value;
    const savedInsta = memoryMap.get(`contact_insta_${normKey}`)?.value;
    if (!resolvedPhone && savedPhone) resolvedPhone = savedPhone.replace(/[^\d]/g, '');
    if (!resolvedHandle && savedInsta) resolvedHandle = savedInsta.replace(/^@/, '');
  }

  // For Instagram, if user said "Insta me rahul sharma ko msg karo", derive clean handle candidate if single word
  if (platform === 'instagram' && !resolvedHandle && recipientName) {
    const cleanSingle = recipientName.trim();
    if (/^[a-zA-Z0-9._]{2,30}$/.test(cleanSingle)) {
      resolvedHandle = cleanSingle.toLowerCase();
    }
  }

  const cleanRecipientDisplay = recipientName.replace(/^@/, '').trim();
  const craftedMessage = composeSmartSocialMessage(cleanRecipientDisplay, rawMessagePart, clean);

  return {
    platform,
    recipientName: cleanRecipientDisplay ? capitalizeName(cleanRecipientDisplay) : '',
    phoneNumber: resolvedPhone,
    instagramHandle: resolvedHandle,
    craftedMessage,
    rawIntentTopic: rawMessagePart,
  };
}
