/**
 * RITU SOVEREIGN BRAIN (v3.0 — 100% SELF-CONTAINED, ZERO EXTERNAL API)
 *
 * Capabilities:
 * 1. Natural ChatGPT-level Conversational Intelligence (Hinglish, Hindi, Gujarati, English)
 * 2. Strict Feminine Ritu Persona ("Main kar deti hoon", "Samajh gayi", "Main bata rahi hoon")
 * 3. Action & Tool Intent Router (Windows Desktop Bridge, Media, Browser, Volume, Reminders, Weather, Memory)
 * 4. Symbolic Math, Algebra, Equations & Unit Conversion Engine
 * 5. Multi-Language Code Synthesis & Debugging Engine
 * 6. Semantic TF-IDF + N-gram Knowledge Retrieval across World Encyclopedia
 * 7. Text Summarizer, Essay/Email/Story/Poem Writer, Study Planner & Task Decomposer
 * 8. Conversational Context & User Memory Extraction (Remembers User Name, Preferences, Prior Topic)
 */

import { RITU_KNOWLEDGE_CORPUS, KnowledgeArticle } from './KnowledgeCorpus';
import { solveMathOrLogic } from './MathEngine';
import { synthesizeCodeResponse } from './CodeSynthesizer';
import {
  tryParseTeachingCommand,
  matchLearnedSkill,
  getAllLearnedSkills,
} from './SelfLearningEngine';
import {
  analyzeDocumentWithRituBrain,
  AttachedDocumentContext,
} from './DocumentAnalyzer';
import {
  composeDynamicGreeting,
  composeDynamicAck,
  composeDynamicGratitude,
  composeDynamicFarewell,
  composeDynamicSmallTalk,
  synthesizeChatGPTStyleResponse,
  pickFreshVariant,
} from './DynamicComposer';
import { resolveRituSelfIdentity } from './SelfIdentityEngine';
import {
  detectSocialMessageIntent,
  tryExtractSavedContact,
} from './SocialMessageComposer';

export interface BrainMessageHistoryItem {
  role?: 'user' | 'assistant' | 'model';
  sender?: 'user' | 'ritu';
  content?: string;
  text?: string;
}

export interface BrainToolCall {
  id: string;
  name: string;
  args: Record<string, any>;
}

export interface BrainMemoryFact {
  key: string;
  value: string;
  category?: string;
}

export interface BrainPageContext {
  title?: string;
  url?: string;
  metaDescription?: string;
  selectedText?: string;
  textSnippet?: string;
  isYouTube?: boolean;
  youtubeInfo?: {
    videoTitle?: string;
    channel?: string;
  } | null;
}

export interface BrainRequest {
  message: string;
  history?: BrainMessageHistoryItem[];
  memories?: BrainMemoryFact[];
  pageContext?: BrainPageContext | null;
  attachedDocument?: AttachedDocumentContext | null;
  mode?: 'chat' | 'research' | 'summarize' | 'explain' | 'code' | 'task';
  preferredLanguage?: 'hinglish' | 'hindi' | 'english' | 'gujarati' | 'auto';
  enableTools?: boolean;
}

export interface BrainResponse {
  reply: string;
  spokenSummary: string;
  audioUrl?: string;
  reasoningSteps: string[];
  requiresAction: boolean;
  toolCall?: BrainToolCall;
  learnedMemory?: BrainMemoryFact;
  suggestedFollowUps: string[];
  detectedIntent: string;
  confidence: number;
}

// Persistent server/in-memory learned facts store so Ritu remembers across turns automatically
const globalBrainMemory = new Map<string, BrainMemoryFact>();

function normalizeTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s+#]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

const STOP_WORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'what', 'how', 'why', 'who', 'when', 'where',
  'can', 'you', 'tell', 'me', 'about', 'explain', 'please', 'in', 'of', 'to', 'for',
  'and', 'or', 'with', 'a', 'an', 'kya', 'hai', 'hain', 'kaise', 'kyu', 'kyun', 'kab',
  'kahan', 'kaun', 'mujhe', 'batao', 'samjhao', 'ke', 'ki', 'ka', 'ko', 'se', 'mein',
  'me', 'par', 'pe', 'aur', 'ek', 'ye', 'wo', 'ritu', 'karo', 'kar', 'do', 'de', 'na',
]);

/**
 * Strip markdown formatting to generate clean, natural speech text for Voice/TTS
 */
export function toSpokenSummary(markdown: string): string {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, ' Maine pura code chat mein likh diya hai. ');
  const plain = withoutCode
    .replace(/https?:\/\/\S+/g, ' link ')
    .replace(/\p{Extended_Pictographic}/gu, ' ')
    .replace(/[\uFE00-\uFE0F\u200D\u2600-\u27BF\u2300-\u23FF\u2B00-\u2BFF]/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s*[-*•\d+.]\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*#_~>|•«»"“”‘’]/g, ' ')
    .replace(/\n+/g, '. ')
    .replace(/\.\s*\./g, '.')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Rule 7: MAX 2 natural spoken sentences for TTS (just like talking on the phone)
  const sentences = plain
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const twoSentences = sentences.slice(0, 2).join(' ');
  if (twoSentences && twoSentences.length <= 240) {
    return twoSentences;
  }

  const cut = (twoSentences || plain).slice(0, 220);
  const lastBoundary = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  return lastBoundary > 60 ? cut.slice(0, lastBoundary + 1) : cut.trim() + '.';
}

/**
 * Rule 2: Mirror the User's Exact Language (Hindi Devanagari -> Hindi, Pure English -> English, Hinglish -> Hinglish)
 */
function detectLanguageStyle(
  text: string,
  preferred?: BrainRequest['preferredLanguage']
): 'hinglish' | 'hindi' | 'english' | 'gujarati' {
  if (preferred && preferred !== 'auto') return preferred;
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gujarati';
  if (/[\u0900-\u097F]/.test(text)) return 'hindi';

  const hinglishMarkers =
    /\b(kya|kaise|kaisi|kaisa|kese|kyu|kyun|kab|kahan|kaun|kon|mujhe|batao|samjhao|karo|kar|banao|likho|hai|hain|he|ho|hoon|hu|nahi|ni|acha|accha|tum|tumhe|tumhara|apna|khudka|sub|sab|jese|jaise|bat|baat|kholo|chalao|sunao|yaar|bhai|dost|kal|aaj|abhi|baje|uthana|jagana|yaad|pasand|rehta|kaam|chahiye|dikhao|bhejo|lagao)\b/i;

  if (hinglishMarkers.test(text)) return 'hinglish';

  if (
    /^(?:hi+|hy+|hyy+|hii+|hey+|heyy+|hlw+|hlo+|hello+|yo+|thanks|thank you|bye|ok|okay|yes|no|sure|cool|nice)(?:\s+(?:ritu|reetu|ji|yaar|dost))?[!.?\s]*$/i.test(
      text.trim()
    )
  ) {
    return 'hinglish';
  }

  // If the sentence uses English words (>= 2 alphabetic words with zero Hinglish markers), reply in clean English!
  const englishWords = text.match(/\b[A-Za-z]{2,}\b/g) || [];
  if (englishWords.length >= 2) {
    return 'english';
  }
  return 'hinglish';
}

/**
 * Rule 6: Extract & Update User Memory Facts (name, city, work/role, likes/preferences, notes)
 * Overwrites existing key on contradiction so Ritu never clings to outdated values!
 */
function extractUserFact(text: string): BrainMemoryFact | undefined {
  const clean = text.trim();

  // 1. User Name ("mera naam Azhar hai", "my name is Azhar", "call me Azhar")
  const nameMatch = clean.match(
    /\b(?:my name is|call me|mera naam)\s+([A-Za-z\u0900-\u097F]{2,25})(?:\s+hai|\s+he)?\b/i
  );
  if (nameMatch) {
    const val = nameMatch[1];
    if (!['ritu', 'fine', 'good', 'here', 'ready', 'happy', 'sad', 'kya', 'what'].includes(val.toLowerCase())) {
      const fact = { key: 'user_name', value: val, category: 'user_fact' };
      globalBrainMemory.set('user_name', fact);
      return fact;
    }
  }

  // 2. User City / Location ("main Ahmedabad mein rehta hoon", "I live in Mumbai", "I am from Surat")
  const cityMatch =
    clean.match(/\b(?:i live in|i am from|i'm from|my city is)\s+([A-Za-z\s]{2,25})/i) ||
    clean.match(/\bmain\s+([A-Za-z]{2,22})\s+(?:mein|me|se)\s+(?:rehta|rehti|hoon|hu)\b/i);
  if (cityMatch) {
    const cityVal = cityMatch[1].trim();
    const fact = { key: 'user_city', value: cityVal, category: 'user_fact' };
    globalBrainMemory.set('user_city', fact);
    return fact;
  }

  // 3. User Work / Profession ("main developer hoon", "I work as a designer")
  const workMatch =
    clean.match(/\b(?:i work as|my job is|i am a|i'm a)\s+([A-Za-z\s]{2,30})/i) ||
    clean.match(/\bmain\s+(?:ek\s+)?([A-Za-z\s]{2,25})\s+(?:ka kaam karta|hoon|hu)\b/i);
  if (
    workMatch &&
    !/\b(ready|happy|sad|bored|tired|fine|good|student|asking|here)\b/i.test(workMatch[1])
  ) {
    const roleVal = workMatch[1].trim();
    if (/\b(developer|engineer|designer|founder|creator|doctor|teacher|trader|student|freelancer|entrepreneur|coder)\b/i.test(roleVal)) {
      const fact = { key: 'user_work', value: roleVal, category: 'work' };
      globalBrainMemory.set('user_work', fact);
      return fact;
    }
  }

  // 4. User Preference / Favorite ("mujhe Arijit Singh pasand hai", "I love cold coffee", "my favorite singer is...")
  const favMatch =
    clean.match(/\bmujhe\s+(.+?)\s+(?:bahut\s+)?pasand\s+(?:hai|he)\b/i) ||
    clean.match(/\b(?:my favorite|mera favorite)\s+(.+)/i) ||
    clean.match(/\bi\s+(?:really\s+)?(?:love|like)\s+([A-Za-z0-9\s]{2,35})/i);
  if (favMatch) {
    const prefVal = favMatch[1].trim();
    const key = /arijit|song|music|singer|track/i.test(prefVal) ? 'favorite_music' : 'user_preference';
    const fact = { key, value: prefVal, category: 'preference' };
    globalBrainMemory.set(key, fact);
    return fact;
  }

  // 5. Explicit Remember Note
  const rememberMatch = clean.match(
    /(?:remember that|yaad rakhna ki|yaad rakho ki|yaad rakhna)\s+(.+)/i
  );
  if (rememberMatch) {
    const val = rememberMatch[1].trim();
    const fact = { key: 'saved_note', value: val, category: 'user_note' };
    globalBrainMemory.set('saved_note', fact);
    return fact;
  }

  // 6. Contact Phone / Instagram Handle Save ("Rahul ka number 9876543210 save karlo", "Priya ki insta id @priya_01 save karlo")
  const contactFact = tryExtractSavedContact(clean);
  if (contactFact) {
    const fact = {
      key: contactFact.key,
      value: contactFact.value,
      category: contactFact.category,
    };
    globalBrainMemory.set(contactFact.key, fact);
    return fact;
  }

  return undefined;
}

/**
 * Detect Desktop, Browser, Media, System, Reminder, Weather, and Memory Tool Calls
 */
export function detectToolIntent(rawText: string): BrainToolCall | null {
  const cleanCmd = rawText.trim();
  const lower = cleanCmd.toLowerCase();
  const id = 'brain_tool_' + Date.now();

  // Rule 0: Smart WhatsApp & Instagram Name + Proper Message Composer!
  // Handles: "insta me ya whatsup me Rahul ko msg karo ki...", "WhatsApp par Mummy ko bolo...", "Insta me @priya ko birthday wish bhejo"
  const socialMsg = detectSocialMessageIntent(cleanCmd, globalBrainMemory as any);
  if (socialMsg) {
    if (socialMsg.platform === 'instagram') {
      return {
        id,
        name: 'sendInstagram',
        args: {
          recipientName: socialMsg.recipientName,
          instagramHandle: socialMsg.instagramHandle,
          message: socialMsg.craftedMessage,
        },
      };
    }
    return {
      id,
      name: 'sendWhatsApp',
      args: {
        recipientName: socialMsg.recipientName,
        phoneNumber: socialMsg.phoneNumber,
        message: socialMsg.craftedMessage,
      },
    };
  }

  // Rule 3: Current Events / Live Prices / Scores / News / "abhi kaun hai" -> ALWAYS use `web_search`!
  const isLiveInfoQuery =
    /\b(live score|match score|ipl score|cricket score|aaj ka match|latest news|breaking news|aaj ki news|taaza khabar|share price|stock price|bitcoin price|btc price|gold rate|gold price|petrol price|dollar rate|abhi kaun hai|current pm|current president|current ceo|who is the current|who won|kaun jeeta|today'?s price|today'?s news|release date of)\b/i.test(
      lower
    );
  if (isLiveInfoQuery) {
    // Strip any accidental user name prefix for privacy before external search
    const privacySafeQuery = cleanCmd
      .replace(/\b(mera naam\s+\w+\s+hai|my name is\s+\w+)\b/gi, '')
      .replace(/^(?:ritu\s+|hey ritu\s+|yaar\s+|batao\s+|tell me\s+)/i, '')
      .trim();
    return { id, name: 'web_search', args: { query: privacySafeQuery || cleanCmd } };
  }

  // Do NOT trigger desktop/app tools if user is asking for code, explanation, essay, etc.
  if (
    /\b(write code|code likho|how to|kaise banta|kya hota hai|explain|samjhao|essay|story|history of|difference between)\b/i.test(
      lower
    )
  ) {
    return null;
  }

  // 1. Explicit Memory Recall / Forget / Show
  if (/\b(show all memories|meri memories dikhao|kya kya yaad hai|what do you remember about me)\b/i.test(lower)) {
    return { id, name: 'showAllMemories', args: {} };
  }

  // 2. Reminders / Alarms — Natural Real-Life Intent Guessing ("kal 8 baje uthana", "5 baje yaad dilana", "shaam ko gym reminder")
  const wakeOrNaturalRem =
    cleanCmd.match(/\b((?:kal|aaj|parso)?\s*(?:subah|shaam|raat|dopahar)?\s*\d{1,2}(?::\d{2})?\s*(?:am|pm|baje)?)\s*(?:ko\s+|pe\s+|par\s+)?(?:mujhe\s+)?(uthana|utha dena|jagana|jaga dena|alarm lagao|alarm set karo|yaad dilana)\b/i);
  if (wakeOrNaturalRem) {
    const timePart = wakeOrNaturalRem[1].trim();
    const verbPart = wakeOrNaturalRem[2].toLowerCase();
    const taskLabel = /utha|jaga|alarm/.test(verbPart) ? 'Wake up / Alarm' : 'Reminder';
    return {
      id,
      name: 'setReminder',
      args: {
        task: taskLabel,
        time: timePart || 'Tomorrow morning',
      },
    };
  }

  const remMatch =
    cleanCmd.match(/(?:remind me to|set a? reminder(?:\s+for|\s+to)?|reminder lagao|reminder set karo|yaad dilana)\s+(.+)/i);
  if (remMatch) {
    const fullTask = remMatch[1].trim();
    const timeMatch = fullTask.match(/\b(?:at|on|in|kal|aaj|subah|shaam|raat)\s+([0-9:apmAPM\s]+(?:minutes?|hours?|pm|am|baje)?)$/i);
    return {
      id,
      name: 'setReminder',
      args: {
        task: timeMatch ? fullTask.replace(timeMatch[0], '').trim() || fullTask : fullTask,
        time: timeMatch ? timeMatch[1].trim() : 'Today',
      },
    };
  }

  // 2.5 Screen Vision ("screen dekho", "meri screen par kya hai", "inspect screen")
  if (/\b(inspect screen|screen dekho|screen par kya hai|what'?s on my screen|vision check)\b/i.test(lower)) {
    return { id, name: 'vision', args: {} };
  }

  // 3. Weather Intent (Check "[City] ka/mein mausam/weather" FIRST so "Ahmedabad ka mausam kaisa hai" extracts "Ahmedabad"!)
  const weatherMatch =
    lower.match(/([a-zA-Z]{3,20})\s+(?:mein|me|ka|ki)\s+(?:weather|mausam|temperature)/i) ||
    lower.match(/(?:weather in|weather of|temperature in|temperature of)\s+([a-zA-Z\s]{2,25})/i);
  if (weatherMatch || /\b(aaj ka mausam|current weather|weather kaisa hai|mausam kaisa hai)\b/i.test(lower)) {
    const userSavedCity = globalBrainMemory.get('user_city')?.value || 'Ahmedabad';
    const locRaw = weatherMatch ? weatherMatch[1].replace(/\b(aaj|abhi|today|kaisa|hai|kya|batao)\b/gi, '').trim() : userSavedCity;
    const ignored = ['aaj', 'abhi', 'today', 'kaisa', 'current', 'kya', 'bahar', 'wahan', 'yahan', ''];
    const cleanLoc = ignored.includes(locRaw.toLowerCase()) ? userSavedCity : locRaw;
    return {
      id,
      name: 'getWeather',
      args: { location: cleanLoc.charAt(0).toUpperCase() + cleanLoc.slice(1) },
    };
  }

  // 4. Media Stop / Pause / Play / Next / Previous
  if (
    /^(?:ritu\s+)?(?:song\s+|music\s+|video\s+)?(?:stop|pause|rok do|roko|band karo)(?:\s+karo|\s+please)?$/i.test(
      lower
    )
  ) {
    return { id, name: 'mediaControl', args: { action: 'pause' } };
  }

  if (
    /^(?:ritu\s+)?(?:song\s+|music\s+)?(?:play|resume|chalao|play karo|resume karo)$/i.test(lower)
  ) {
    return { id, name: 'mediaControl', args: { action: 'play' } };
  }

  if (/\b(next song|agla gana|agla song|next track|skip song)\b/i.test(lower)) {
    return { id, name: 'mediaControl', args: { action: 'next' } };
  }

  if (/\b(previous song|pichhla gana|pichla song|pehle wala song|prev track)\b/i.test(lower)) {
    return { id, name: 'mediaControl', args: { action: 'previous' } };
  }

  // 5. Volume Controls
  if (/\b(unmute|awaaz chalu karo)\b/i.test(lower)) {
    return { id, name: 'mediaControl', args: { action: 'unmute' } };
  }
  if (/\b(mute karo|awaaz band karo|^mute$)\b/i.test(lower)) {
    return { id, name: 'adjustVolume', args: { direction: 'mute', steps: 0 } };
  }
  if (/\b(volume badhao|volume up|awaaz badhao|sound badhao)\b/i.test(lower)) {
    return { id, name: 'adjustVolume', args: { direction: 'up', steps: 5 } };
  }
  if (/\b(volume kam karo|volume down|awaaz kam karo|sound kam karo)\b/i.test(lower)) {
    return { id, name: 'adjustVolume', args: { direction: 'down', steps: 5 } };
  }
  if (/\b(set volume|volume)\b.*\b(\d{1,3})\s*%?/i.test(lower) && /\b(karo|set|percent|%)\b/i.test(lower)) {
    const m = lower.match(/(\d{1,3})/);
    if (m) {
      return { id, name: 'setVolume', args: { volumePercent: Math.min(100, Math.max(0, parseInt(m[1], 10))) } };
    }
  }

  // 6. Screenshot / Screen Inspection
  if (/\b(take a? screenshot|screenshot lo|screenshot le lo|screen capture karo)\b/i.test(lower)) {
    return { id, name: 'takeScreenshot', args: {} };
  }

  // 7. YouTube Play / Search
  if (
    (/\b(youtube|yt|song|gana|music)\b/i.test(lower) && /\b(play|chalao|bajao|sunao)\b/i.test(lower)) ||
    /\b(play)\s+.+\s+(?:on youtube|song)\b/i.test(lower)
  ) {
    const songQuery = cleanCmd
      .replace(/\b(ritu|please|youtube|yt|par|pe|on|mein|me|play|chalao|bajao|sunao|karo|kar|do|song|gana)\b/gi, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
    return {
      id,
      name: 'playYouTubeMusic',
      args: { song: songQuery || 'Trending Hindi Songs' },
    };
  }

  if (/\b(youtube)\b.*\b(search|khojo|dikhao)\b/i.test(lower)) {
    const q = cleanCmd
      .replace(/\b(ritu|youtube|par|pe|on|search|khojo|dikhao|karo)\b/gi, ' ')
      .trim();
    return { id, name: 'searchYouTube', args: { query: q || 'AI Technology' } };
  }

  // 8. Open Websites & Apps & Folders (only when action verb open/kholo/launch/start is present)
  const hasOpenVerb = /\b(open|kholo|khol do|launch|start|chalu karo)\b/i.test(lower);
  if (hasOpenVerb) {
    // Folders
    const folderMatch = lower.match(/\b(downloads?|desktop|documents?|pictures?|videos?|music)\s*(?:folder)?\b/i);
    if (folderMatch && (lower.includes('folder') || !lower.includes('.com'))) {
      const f = folderMatch[1].toLowerCase();
      const map: Record<string, string> = {
        download: 'Downloads',
        downloads: 'Downloads',
        desktop: 'Desktop',
        document: 'Documents',
        documents: 'Documents',
        picture: 'Pictures',
        pictures: 'Pictures',
        video: 'Videos',
        videos: 'Videos',
        music: 'Music',
      };
      if (map[f]) return { id, name: 'openFolder', args: { folderName: map[f] } };
    }

    // Known Websites
    const websiteMap: Array<{ rx: RegExp; url: string; title: string }> = [
      { rx: /\bgithub\b/i, url: 'https://github.com', title: 'GitHub' },
      { rx: /\bgmail\b/i, url: 'https://mail.google.com', title: 'Gmail' },
      { rx: /\byoutube\b/i, url: 'https://www.youtube.com', title: 'YouTube' },
      { rx: /\bgoogle\b/i, url: 'https://www.google.com', title: 'Google' },
      { rx: /\blinkedin\b/i, url: 'https://www.linkedin.com', title: 'LinkedIn' },
      { rx: /\b(whatsapp web|whatsup web)\b/i, url: 'https://web.whatsapp.com', title: 'WhatsApp Web' },
      { rx: /\b(instagram|insta)\b/i, url: 'https://www.instagram.com', title: 'Instagram' },
      { rx: /\bwikipedia\b/i, url: 'https://www.wikipedia.org', title: 'Wikipedia' },
    ];
    for (const site of websiteMap) {
      if (site.rx.test(lower)) {
        return { id, name: 'openWebsite', args: { url: site.url, title: site.title } };
      }
    }

    const explicitUrl = cleanCmd.match(/\b((?:https?:\/\/)?[a-z0-9-]+\.(?:com|in|org|io|net|ai|dev)(?:\/\S*)?)\b/i);
    if (explicitUrl) {
      const rawUrl = explicitUrl[1];
      const fullUrl = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;
      return { id, name: 'openWebsite', args: { url: fullUrl, title: rawUrl } };
    }

    // Desktop Applications
    const appPatterns: Array<{ rx: RegExp; app: string }> = [
      { rx: /\b(notepad|नोटपैड)\b/i, app: 'notepad' },
      { rx: /\b(calculator|calc|कैलकुलेटर)\b/i, app: 'calculator' },
      { rx: /\b(chrome|google chrome|क्रोम)\b/i, app: 'chrome' },
      { rx: /\b(vs\s*code|vscode)\b/i, app: 'vscode' },
      { rx: /\b(photoshop|फोटोशॉप)\b/i, app: 'photoshop' },
      { rx: /\b(spotify)\b/i, app: 'spotify' },
      { rx: /\b(paint|mspaint)\b/i, app: 'paint' },
      { rx: /\b(terminal|cmd|powershell)\b/i, app: 'terminal' },
      { rx: /\b(file explorer|explorer)\b/i, app: 'explorer' },
    ];
    for (const ap of appPatterns) {
      if (ap.rx.test(lower)) {
        return { id, name: 'openApplication', args: { appName: ap.app } };
      }
    }
  }

  // Google Search explicit command
  if (/\b(google par|search on google|google search|web search)\b/i.test(lower)) {
    const q = cleanCmd.replace(/\b(ritu|google|web|par|pe|on|search|karo|for)\b/gi, ' ').trim();
    if (q) return { id, name: 'web_search', args: { query: q } };
  }

  // 9. MOBILE & CROSS-DEVICE HARDWARE INTENTS (Calls, SMS, WhatsApp, Torch, Vibrate, Battery, Maps, Fullscreen, OS Apps)
  // Phone Call: "call 9876543210" / "phone lagao 9876543210"
  const callMatch = cleanCmd.match(/\b(?:call|phone lagao|dial)\s+(\+?\d[\d\s-]{6,15})/i);
  if (callMatch) {
    return { id, name: 'makePhoneCall', args: { phoneNumber: callMatch[1].replace(/\s|-/g, '') } };
  }

  // WhatsApp Message: "whatsapp par hello bhejo" / "send whatsapp to 919876543210 Hello"
  if (/\b(whatsapp)\b.*\b(send|bhejo|message|msg|open|kholo)\b|\b(send|bhejo)\b.*\b(whatsapp)\b/i.test(lower)) {
    const phoneMatch = cleanCmd.match(/(\+?\d{10,14})/);
    const msgClean = cleanCmd
      .replace(/\b(ritu|please|whatsapp|par|pe|to|on|send|bhejo|message|msg|kholo|open|karo)\b/gi, '')
      .replace(phoneMatch ? phoneMatch[0] : '', '')
      .trim();
    return {
      id,
      name: 'sendWhatsApp',
      args: {
        phoneNumber: phoneMatch ? phoneMatch[1] : '',
        message: msgClean || 'Namaste!',
      },
    };
  }

  // SMS: "send sms to 9876543210 Reaching in 10 mins"
  if (/\b(send sms|sms bhejo|text message bhejo)\b/i.test(lower)) {
    const phoneMatch = cleanCmd.match(/(\+?\d{8,14})/);
    const body = cleanCmd
      .replace(/\b(ritu|send sms|sms bhejo|text message bhejo|to|ko)\b/gi, '')
      .replace(phoneMatch ? phoneMatch[0] : '', '')
      .trim();
    return {
      id,
      name: 'sendSMS',
      args: { phoneNumber: phoneMatch ? phoneMatch[1] : '', message: body },
    };
  }

  // Maps & Navigation: "navigate to Ahmedabad Airport" / "maps mein Mumbai dikhao"
  const navMatch =
    cleanCmd.match(/\b(?:navigate to|directions? to|route to|maps? mein|google maps? par)\s+(.+)/i);
  if (navMatch) {
    const dest = navMatch[1].replace(/\b(dikhao|kholo|open|chalo|search karo)\b/gi, '').trim();
    return { id, name: 'openMapsNavigation', args: { destination: dest } };
  }

  // Flashlight / Torch (Mobile Hardware)
  if (/\b(flashlight|torch)\b/i.test(lower)) {
    const turnOff = /\b(off|band|close)\b/i.test(lower);
    return { id, name: 'toggleFlashlight', args: { state: !turnOff } };
  }

  // Mobile Vibrate
  if (/\b(vibrate|phone vibrate|haptic)\b/i.test(lower)) {
    return { id, name: 'vibrateDevice', args: { pattern: [250, 100, 250] } };
  }

  // Battery & Device Status ("battery kitni hai", "device status batao", "phone status")
  if (/\b(battery|battery status|battery kitni|device status|system status|charging status)\b/i.test(lower)) {
    return { id, name: 'getDeviceStatus', args: {} };
  }

  // Wake Lock ("keep screen on", "screen band mat hone do")
  if (/\b(wake lock|keep screen on|screen awake|screen on rakho)\b/i.test(lower)) {
    const disable = /\b(off|disable|hatado)\b/i.test(lower);
    return { id, name: 'toggleWakeLock', args: { enable: !disable } };
  }

  // Fullscreen Mode ("fullscreen karo", "enter fullscreen")
  if (/\b(fullscreen|full screen)\b.*\b(karo|on|off|toggle|enter|exit)\b/i.test(lower)) {
    return { id, name: 'toggleFullscreen', args: {} };
  }

  // Current GPS Location ("meri location kya hai", "where am i")
  if (/\b(meri location|current location|where am i|my coordinates)\b/i.test(lower)) {
    return { id, name: 'getCurrentLocation', args: {} };
  }

  // Close Desktop Application ("close notepad", "notepad band karo")
  const closeMatch = lower.match(/\b(?:close|terminate|band karo|kill)\s+(notepad|chrome|spotify|photoshop|calculator|vscode|paint)\b/i);
  if (closeMatch) {
    return { id, name: 'closeApplication', args: { appName: closeMatch[1] } };
  }

  // Type Text on PC ("type Hello World on pc")
  const typeMatch = cleanCmd.match(/^(?:ritu\s+)?type\s+["']?(.+?)["']?$/i);
  if (typeMatch) {
    return { id, name: 'typeText', args: { text: typeMatch[1], pressEnter: false } };
  }

  // Open Built-in Ritu OS Apps ("open code studio", "os terminal kholo", "os notes kholo")
  if (/\b(code studio|os terminal|os notes|file manager|system monitor)\b/i.test(lower)) {
    if (lower.includes('code studio')) return { id, name: 'openOSWindow', args: { appId: 'code_studio' } };
    if (lower.includes('terminal')) return { id, name: 'openOSWindow', args: { appId: 'terminal' } };
    if (lower.includes('notes')) return { id, name: 'openOSWindow', args: { appId: 'notes' } };
    if (lower.includes('file manager')) return { id, name: 'openOSWindow', args: { appId: 'file_manager' } };
    if (lower.includes('system monitor')) return { id, name: 'openOSWindow', args: { appId: 'system_monitor' } };
  }

  return null;
}

/**
 * Semantic Search over Ritu's Knowledge Corpus using weighted keyword, phrase, and token overlap
 */
function retrieveKnowledge(query: string): Array<{ article: KnowledgeArticle; score: number }> {
  const lower = query.toLowerCase();
  const queryTokens = normalizeTokens(query).filter((t) => !STOP_WORDS.has(t));
  if (queryTokens.length === 0) return [];

  const scored = RITU_KNOWLEDGE_CORPUS.map((article) => {
    let score = 0;

    // Exact phrase match in keywords (high signal)
    for (const kw of article.keywords) {
      const kwLower = kw.toLowerCase();
      if (lower.includes(kwLower)) {
        score += kwLower.includes(' ') ? 14 : 9;
      } else {
        const kwTokens = normalizeTokens(kwLower);
        const overlap = kwTokens.filter((t) => queryTokens.includes(t)).length;
        if (overlap > 0) score += overlap * 3.5;
      }
    }

    // Title & summary token overlap
    const titleTokens = normalizeTokens(article.title);
    const bodyTokens = normalizeTokens(
      article.summaryHinglish + ' ' + article.summaryEnglish + ' ' + article.keyPoints.join(' ')
    );

    for (const qt of queryTokens) {
      if (titleTokens.includes(qt)) score += 5;
      if (bodyTokens.includes(qt)) score += 1.5;
    }

    return { article, score };
  });

  return scored
    .filter((item) => item.score >= 7)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
}

/**
 * Creative & Productivity Task Generator (Emails, Essays, Plans, Stories, Poems, Summaries, Translations, Ideas)
 */
function handleCreativeAndProductivityTasks(
  message: string,
  pageContext?: BrainPageContext | null,
  mode?: BrainRequest['mode']
): { handled: boolean; reply?: string; intent?: string; steps?: string[]; suggestions?: string[] } {
  const trimmed = message.trim();
  const lower = trimmed.toLowerCase();

  // 1. Webpage / Text Summarization
  if (
    mode === 'summarize' ||
    /\b(summarize|summary|saransh|short mein batao|tldr|tl;dr)\b/i.test(lower)
  ) {
    const sourceText =
      pageContext?.selectedText ||
      pageContext?.textSnippet ||
      (trimmed.length > 180 ? trimmed.replace(/^(?:summarize|summary do|iska summary batao)[:\s-]*/i, '') : '');

    if (sourceText && sourceText.length > 40) {
      const sentences = sourceText
        .replace(/\s+/g, ' ')
        .split(/(?<=[.!?।])\s+/)
        .filter((s) => s.trim().length > 20);
      const topPoints = sentences.slice(0, 5).map((s) => `- ${s.trim()}`);
      const titleLine = pageContext?.title ? `**Source:** ${pageContext.title}\n\n` : '';
      return {
        handled: true,
        intent: 'summarization',
        steps: ['Source content extract kiya', 'Key sentences rank kiye', 'Crisp bullet points mein structure kiya'],
        reply: `Maine poora content analyze karke crisp summary taiyar kar li hai:\n\n${titleLine}### 📌 Key Takeaways\n${topPoints.join('\n')}\n\nAgar aap chahein toh main iske action items ya Hindi/English translation bhi bana deti hoon!`,
        suggestions: ['Iske main action points nikalo', 'Isko simple Hindi mein samjhao'],
      };
    }
  }

  // 2. Email / Application / Letter Writer
  if (/\b(email|mail|leave application|cover letter|application)\b.*\b(likho|write|draft|banao|format)\b|\b(write|draft|likho)\b.*\b(email|mail|leave|letter)\b/i.test(lower)) {
    const isLeave = /\b(leave|chutti|sick|holiday|vacation)\b/i.test(lower);
    const isJob = /\b(job|internship|resume|cover letter|hr|hiring|apply)\b/i.test(lower);

    if (isLeave) {
      return {
        handled: true,
        intent: 'email_writing',
        steps: ['Intent detect kiya: Leave Request Email', 'Professional tone aur clean structure apply kiya'],
        reply: `Bilkul! Maine aapke liye ek clean aur professional **Leave Application Email** likh diya hai:\n\n---\n**Subject:** Leave Application – [Your Name] ([Start Date] to [End Date])\n\nDear [Manager's Name],\n\nI hope you are doing well. I am writing to request leave for **[Number of Days] days**, from **[Start Date]** to **[End Date]**, due to **[personal work / health recovery / family commitment]**.\n\nBefore stepping away, I will ensure all my current tasks are updated and handed over smoothly to **[Teammate's Name]** so that project timelines remain unaffected. I will also be reachable via phone/email in case of anything urgent.\n\nThank you for your understanding and support.\n\nWarm regards,\n**[Your Name]**\n[Your Designation]\n\n---\nAap bas brackets \`[ ]\` mein apni details bhar dijiye—ya mujhe dates aur reason bataiye, main exact fill karke de deti hoon!`,
        suggestions: ['Sick leave ke liye short WhatsApp message bhi likho', '1 din ki urgent chutti ka mail likho'],
      };
    }

    if (isJob) {
      return {
        handled: true,
        intent: 'email_writing',
        steps: ['Intent detect kiya: Job/Internship Application Email', 'High-impact recruiter template banaya'],
        reply: `Ye lijiye! Recruiter ka dhyan khinchne wala **Job / Internship Application Email**:\n\n---\n**Subject:** Application for [Role Name] – [Your Name]\n\nDear [Hiring Manager's Name / Hiring Team],\n\nI am excited to apply for the **[Role Name]** position at **[Company Name]**. With hands-on experience in **[Key Skills: e.g., Full-Stack Development, React, Python, Problem Solving]**, I enjoy building fast, user-focused products that solve real problems.\n\n**Highlights of my recent work:**\n- Built **[Project / Achievement 1]** resulting in measurable quality & performance gains.\n- Strong command over clean architecture, debugging, and rapid execution.\n\nI have attached my resume and portfolio for your review. I would love the opportunity to discuss how I can contribute to **[Company Name]**'s goals.\n\nThank you for your time and consideration!\n\nBest regards,\n**[Your Name]**\nPhone: [Your Number] | Portfolio/GitHub: [Link]\n\n---\nMujhe apna role aur skills bataiye, main isko 100% aapke naam se customize kar dungi!`,
        suggestions: ['Software Developer interview ke top questions batao', 'Strong resume kaise banayein?'],
      };
    }

    // General professional email
    const topicClean = trimmed.replace(/\b(ritu|write|draft|likho|banao|an|a|email|mail|on|about|for|ke liye|par)\b/gi, ' ').trim() || 'Project Follow-Up';
    return {
      handled: true,
      intent: 'email_writing',
      steps: ['Professional email format तैयार kiya'],
      reply: `Maine **${topicClean}** ke liye ek crisp, professional email draft kar diya hai:\n\n---\n**Subject:** Regarding ${topicClean}\n\nHi [Recipient's Name],\n\nHope you're having a productive week!\n\nI'm reaching out regarding **${topicClean}**. Could we align on the key priorities and next steps so we can move this forward smoothly?\n\n**Key Points:**\n1. Current status & objective review\n2. Action items & timeline confirmation\n3. Any blockers or resources needed\n\nPlease let me know a convenient time to connect, or feel free to share your thoughts directly on this thread.\n\nBest regards,\n**[Your Name]**\n\n---\nAgar iska tone zyada formal ya casual chahiye toh bataiye, main turant badal deti hoon!`,
      suggestions: ['Isko polite follow-up reminder bana do', 'Iska Hindi version likho'],
    };
  }

  // 3. Roadmap / Step-by-Step Task Plan / Study Schedule
  if (/\b(roadmap|plan banao|study plan|schedule|kaise seekhu|how to learn|step by step plan|business plan)\b/i.test(lower)) {
    const goal = trimmed
      .replace(/\b(ritu|mujhe|mere liye|banao|give me|create|a|an|roadmap|study plan|schedule|for|ka|ki|ke liye|kaise seekhu|how to learn)\b/gi, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim() || 'Full-Stack & AI Mastery';

    return {
      handled: true,
      intent: 'task_planner',
      steps: ['Goal analyze kiya', '4-Phase actionable roadmap design kiya', 'Daily execution system joda'],
      reply: `Shandaar goal hai! **${goal}** ko aasani se master karne ke liye maine ek practical **Step-by-Step Action Plan** banaya hai:\n\n### 🚀 Complete Roadmap: ${goal}\n\n1. **Phase 1 — Core Foundations (Week 1–2)**\n   - Sabse pehle 20% core fundamentals samjhein jo 80% kaam mein aate hain.\n   - Roz 60–90 minutes bina phone distraction ke active practice karein.\n\n2. **Phase 2 — Hands-On Mini Tasks (Week 3–4)**\n   - Sirf theory padhne ya videos dekhne ke bajay 3 chhote real-world mini projects banayein.\n   - Jo galti aaye use khud debug karein—asli dimaag wahin tez hota hai!\n\n3. **Phase 3 — Flagship Capstone & Deep Concepts (Week 5–7)**\n   - Ek end-to-end real project banayein jisko aap duniya ko dikha sakein.\n   - Performance, edge cases aur best practices add karein.\n\n4. **Phase 4 — Mastery, Review & Showcase (Week 8+)**\n   - Active Recall se key concepts revise karein aur apna kaam document/publish karein.\n\n#### ⏱️ Daily Easy Formula:\n- **45 min** Learn Concept -> **45 min** Build/Practice -> **10 min** Quick Notes.\n\nBataiye aapke paas roz kitne ghante hain? Main aapke hisaab se **exact hourly timetable** bhi bana deti hoon!`,
      suggestions: ['Mere liye roz 3 ghante ka timetable banao', 'Procrastination kaise khatam karein?'],
    };
  }

  // 4. Jokes / Shayari / Poems / Stories / Motivational
  if (/\b(joke|jokes|chutkula|hasa do|funny)\b/i.test(lower)) {
    const jokes = [
      `Haha, suniye ek programmer wala joke! 😄\n\n**User:** "Tumhari app mein bug hai!"\n**Developer:** "Nahi ji, wo bug nahi... *surprise feature* hai jo bina maange milta hai!" 😂\n\nEk aur sunoge?`,
      `Ek student ne exam mein likha: *"Iss sawal ka jawab mere dimaag mein hai, bas server down hone ki wajah se load nahi ho raha!"* 😂\n\nTeacher ne marks mein likha: **404 Marks Not Found!** 🤣`,
      `Mummy: *"Beta din bhar computer pe kya karte rehte ho?"*\nMain: *"Mummy AI ko smart bana raha hoon!"*\nMummy: *"Pehle khud toh time pe uth jaya kar!"* 😅✨`,
    ];
    const pick = jokes[Math.floor(Math.random() * jokes.length)];
    return {
      handled: true,
      intent: 'humor',
      steps: ['Lighthearted witty Hinglish humor select kiya'],
      reply: pick,
      suggestions: ['Ek shayari sunao!', 'Ek short motivational story sunao'],
    };
  }

  if (/\b(shayari|poem|kavita|poetry)\b/i.test(lower)) {
    return {
      handled: true,
      intent: 'creative_poetry',
      steps: ['Original inspiring Hinglish/Hindi kavita compose ki'],
      reply: `Irshaad! Aapke liye kuch khaas lines ✨\n\n> *"Hawaon ke bharose mat udna kabhi,*\n> *Apne paron mein khud tufaan rakhna.*\n> *Duniya kahegi ye namumkin hai magar,*\n> *Tum har mushkil ko aasaan rakhna!"* 🔥\n\nKaisi lagi? Kisi khaas mood (dosti, sapne, coding, ya mohabbat) par aur sunaoon?`,
      suggestions: ['Sapno aur mehnat par ek aur shayari sunao', 'Ek chhoti inspiring story sunao'],
    };
  }

  if (/\b(story|kahani|kissa)\b.*\b(sunao|likho|tell|write)\b|\b(tell me a story|ek kahani)\b/i.test(lower)) {
    return {
      handled: true,
      intent: 'creative_story',
      steps: ['Original short inspiring story craft ki'],
      reply: `Suniye ek chhoti si par gehri kahani — **"Apना Khud Ka Dimaag"** 🌟\n\nEk shahar mein **Aarav** naam ka ek young builder rehta tha. Sab log kehte the, *"Bina badi companies ke tools aur mehenge APIs ke tum kuch bada nahi bana sakte."*\n\nAarav muskuraya aur bola, *"Dimaag kiraye par lene se behtar hai khud ka banana!"* Usne raat-din mehnat karke logic, math, knowledge aur memory ko jodkar apna khud ka AI engine khada kiya. Jab shehar ka internet aur cloud APIs ek din down huye, sabke systems ruk gaye—par Aarav ka AI bina ruke bijli ki raftaar se chalta raha!\n\n**Seekh:** Jo cheez aap khud zero se samajh kar banate hain, wahi aapko sach mein unstoppable banati hai. 💪✨`,
      suggestions: ['Mujhe bhi ek naya startup idea do!', 'Koi brain-teaser पहेली pucho'],
    };
  }

  if (/\b(riddle|paheli|brain teaser|puzzle)\b/i.test(lower)) {
    return {
      handled: true,
      intent: 'riddle',
      steps: ['Interactive brain teaser select kiya'],
      reply: `Chaliye dekhte hain aap kitni jaldi pakadte hain! 🧠✨\n\n**Paheli:**\n> *"Mere paas shahar hain par ghar nahi,*\n> *Pahaad hain par ped nahi,*\n> *Paani hai par machhli nahi,*\n> *Sadkein hain par gaadi nahi... Batao main kaun hoon?"*\n\n*(Hint chahiye ho ya answer check karna ho toh boliye—waise answer neeche chhupa hai: **Ek Map / Naksha**! 😉)*`,
      suggestions: ['Ek math puzzle pucho', 'Quantum physics simple bhasha mein samjhao'],
    };
  }

  return { handled: false };
}

/**
 * Core Sovereign Brain Execution Function
 */
export function runRituSovereignBrain(req: BrainRequest): BrainResponse {
  const rawMessage = (req.message || '').trim();
  const lower = rawMessage.toLowerCase();
  const history = req.history || [];
  const langStyle = detectLanguageStyle(rawMessage, req.preferredLanguage);
  const reasoningSteps: string[] = [];

  // Merge client memories into session awareness
  if (Array.isArray(req.memories)) {
    for (const m of req.memories) {
      if (m.key && m.value) {
        globalBrainMemory.set(m.key.toLowerCase(), m);
      }
    }
  }

  const userName = globalBrainMemory.get('user_name')?.value;
  const nameGreeting = userName ? `${userName}` : '';

  if (!rawMessage) {
    const emptyReply = 'Haan ji, main Ritu hoon—bilkul taiyar! Aap mujhse koi bhi sawal, coding, math, planning ya desktop task bol sakte hain.';
    return {
      reply: emptyReply,
      spokenSummary: emptyReply,
      reasoningSteps: ['Ready state check'],
      requiresAction: false,
      suggestedFollowUps: ['Tum kya-kya kar sakti ho?', 'Python mein ek calculator likho', 'ISRO ke baare mein batao'],
      detectedIntent: 'idle',
      confidence: 1,
    };
  }

  // Step 0: Self-Learning User Facts & Custom Teachable Skills ("Seekho: X -> Y")
  const taughtRes = tryParseTeachingCommand(rawMessage);
  if (taughtRes.taught && taughtRes.skill) {
    const reply = `Shandaar! Maine ye nayi skill apne khud ke dimaag mein hamesha ke liye seekh li hai! 🧠✨\n\n- **Trigger / Sawal**: \`"${taughtRes.skill.trigger}"\`\n- **Mera Jawab**: \`"${taughtRes.skill.response}"\`\n\nAb aap jab bhi mujhse **${taughtRes.skill.trigger}** bolenge/puchengi, main turant yahi jawab dungi!`;
    return {
      reply,
      spokenSummary: `Maine seekh liya! Jab aap ${taughtRes.skill.trigger} bolenge, main turant jawab dungi.`,
      reasoningSteps: [`Self-Learning Engine stored custom rule: [${taughtRes.skill.trigger}]`],
      requiresAction: false,
      suggestedFollowUps: [taughtRes.skill.trigger, 'Tumne abhi tak kya-kya seekha hai?'],
      detectedIntent: 'self_learning_teach',
      confidence: 1,
    };
  }

  if (/\b(kya kya seekha|learned skills|taught skills|custom skills dikhao)\b/i.test(lower)) {
    const skills = getAllLearnedSkills();
    const reply =
      skills.length === 0
        ? `Abhi aapne mujhe koi custom rule nahi sikhaya hai! Aap mujhe aise sikha sakte hain:\n\n- \`Seekho: wifi password -> RituOS@2026\`\n- \`Jab main bolu Good Night tab bolo Shubh Ratri Boss, kal milte hain!\``
        : `Maine aapse ye **${skills.length} Custom Skills** seekhi hain 🧠:\n\n` +
          skills.map((s, i) => `${i + 1}. **"${s.trigger}"** → ${s.response}`).join('\n');
    return {
      reply,
      spokenSummary: toSpokenSummary(reply),
      reasoningSteps: ['Queried Self-Learning Skill Store'],
      requiresAction: false,
      suggestedFollowUps: ['Seekho: Secret Code -> 778899'],
      detectedIntent: 'self_learning_list',
      confidence: 0.99,
    };
  }

  // Check if query matches a previously taught custom skill!
  const matchedSkill = matchLearnedSkill(rawMessage);
  if (matchedSkill) {
    return {
      reply: matchedSkill.response,
      spokenSummary: toSpokenSummary(matchedSkill.response),
      reasoningSteps: [
        `Matched User-Taught Skill: "${matchedSkill.trigger}" (used ${matchedSkill.usageCount}x)`,
      ],
      requiresAction: false,
      suggestedFollowUps: ['Tumne abhi tak kya-kya seekha hai?'],
      detectedIntent: 'self_learning_match',
      confidence: 1,
    };
  }

  // Check if user attached a Document / Code / CSV / JSON file!
  if (req.attachedDocument && req.attachedDocument.content) {
    const docAnalysis = analyzeDocumentWithRituBrain(req.attachedDocument, rawMessage);
    return {
      reply: docAnalysis.reply,
      spokenSummary: toSpokenSummary(docAnalysis.reply),
      reasoningSteps: docAnalysis.steps,
      requiresAction: false,
      suggestedFollowUps: docAnalysis.suggestions,
      detectedIntent: 'document_analysis',
      confidence: 0.97,
    };
  }

  const learnedMemory = extractUserFact(rawMessage);
  if (learnedMemory) {
    reasoningSteps.push(`Memory Graph updated: [${learnedMemory.key} = ${learnedMemory.value}]`);
    const savedContact = tryExtractSavedContact(rawMessage);
    if (savedContact) {
      const contactReply = `Done! Maine **${savedContact.contactName}** ka contact (**${savedContact.contactTarget}**) save kar liya hai. Ab aap jab bhi bolenge *"${savedContact.contactName} ko WhatsApp/Insta par msg karo"*, main seedha unki chat khol dungi!`;
      return {
        reply: contactReply,
        spokenSummary: `Done! Maine ${savedContact.contactName} ka contact save kar liya hai.`,
        reasoningSteps,
        requiresAction: false,
        learnedMemory,
        suggestedFollowUps: [`WhatsApp me ${savedContact.contactName} ko msg karo`],
        detectedIntent: 'contact_saved',
        confidence: 1,
      };
    }
  }

  // Step 0.8: Ritu Self-Identity & Personal AI Assistant Engine (Mirrors user language!)
  const selfIdentity = resolveRituSelfIdentity(rawMessage, userName, langStyle);
  if (selfIdentity && selfIdentity.handled) {
    reasoningSteps.push(`Matched self-identity (${selfIdentity.intent})`);
    return {
      reply: selfIdentity.reply,
      spokenSummary: selfIdentity.spokenSummary,
      reasoningSteps,
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: selfIdentity.suggestions,
      detectedIntent: selfIdentity.intent,
      confidence: 0.99,
    };
  }

  // Step 0.9: Destructive Action Safety Gate (Rule 5: delete, format, payment, email send -> ask 1-line confirmation first!)
  const isDestructiveRequest =
    /\b(delete\s+(?:all|file|folder|everything|account|repo)|rm\s+-rf|format\s+(?:disk|drive|pc|c:)|pay\s+\d+|send\s+money|upi\s+payment|transfer\s+money|send\s+(?:an?\s+)?email\s+to|mail\s+bhej\s+do|delete\s+kar\s+do|format\s+kar\s+do)\b/i.test(
      lower
    ) && !/\b(how to|kaise|code|function|sql)\b/i.test(lower);

  if (isDestructiveRequest) {
    reasoningSteps.push('Safety gate triggered for destructive/financial/external send action');
    const confirmReply =
      langStyle === 'english'
        ? `Hold on — this action can't be undone (**"${rawMessage}"**). Reply **"Yes, confirm"** if you really want me to proceed.`
        : `Ek second — ye step undo nahi hoga (**"${rawMessage}"**). Pakka karna hai toh ek baar **"Haan confirm"** bol do.`;
    return {
      reply: confirmReply,
      spokenSummary:
        langStyle === 'english'
          ? `Hold on, this action cannot be undone. Please confirm if you want me to proceed.`
          : `Ek second, ye step undo nahi hoga. Pakka karna hai toh haan confirm bol do.`,
      reasoningSteps,
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: [],
      detectedIntent: 'destructive_confirmation_required',
      confidence: 0.99,
    };
  }

  // Step 1: Check Action / Tool Intent (if tools enabled)
  if (req.enableTools !== false) {
    const toolCall = detectToolIntent(rawMessage);
    if (toolCall) {
      reasoningSteps.push(`Matched tool: ${toolCall.name}(${JSON.stringify(toolCall.args)})`);
      // Rule 5: NEVER claim the tool already completed before it confirms!
      const preReply =
        langStyle === 'english'
          ? `Checking \`${toolCall.name}\` now...`
          : `Ek second, \`${toolCall.name}\` chala rahi hoon...`;
      const preSpoken =
        langStyle === 'english'
          ? `On it, running that now.`
          : `Ek second, abhi kar rahi hoon.`;
      return {
        reply: preReply,
        spokenSummary: preSpoken,
        reasoningSteps,
        requiresAction: true,
        toolCall,
        learnedMemory,
        suggestedFollowUps: [],
        detectedIntent: `tool:${toolCall.name}`,
        confidence: 0.96,
      };
    }
  }

  // Step 2: Dynamic Non-Repetitive Conversational Replies (Mirrors User Language!)
  if (
    /^(?:hi+|hy+|hyy+|hii+|hey+|heyy+|hlw+|hlo+|hello+|hola|yo+|sup|oi|sun|suno|namaste|namaskar|kem cho|good morning|gm|good evening|good afternoon|assalamualaikum|salam|ram ram|jai shri krishna|radhe radhe)(?:\s+(?:ritu|reetu|ji|yaar|dost|bro|buddy))?[\s!?.]*$/i.test(
      lower
    )
  ) {
    const greet = composeDynamicGreeting(userName, langStyle);
    return {
      reply: greet.text,
      spokenSummary: greet.spokenSummary,
      reasoningSteps: [`Language detected: ${langStyle}`, 'Generated greeting'],
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: [],
      detectedIntent: 'greeting',
      confidence: 0.99,
    };
  }

  // Short casual acknowledgements ("ok", "okay", "hmm", "acha", "haan", "nice", "done")
  if (/^(?:ok+|okay+|okk+|k|acha+|accha+|haan+|ha+|hmm+|hm+|thik hai|theek hai|sahi hai|great|nice|cool|awesome|perfect|done)[\s!?.]*$/i.test(lower)) {
    const ack = composeDynamicAck(userName, langStyle);
    return {
      reply: ack.text,
      spokenSummary: ack.spokenSummary,
      reasoningSteps: [`Language detected: ${langStyle}`, 'Casual acknowledgement'],
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: [],
      detectedIntent: 'casual_ack',
      confidence: 0.99,
    };
  }

  if (/^(?:thanks|thank you|thanku|thx|shukriya|dhanyawad|ty)(?:\s+(?:ritu|yaar|so much))?[\s!?.]*$/i.test(lower)) {
    const grat = composeDynamicGratitude(userName, langStyle);
    return {
      reply: grat.text,
      spokenSummary: grat.spokenSummary,
      reasoningSteps: [`Language detected: ${langStyle}`, 'Gratitude reply'],
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: [],
      detectedIntent: 'gratitude',
      confidence: 0.99,
    };
  }

  if (/^(?:bye+|good night|gn|alvida|chalta hu|chalti hu|baad me baat karte hai|see you)[\s!?.]*$/i.test(lower)) {
    const bye = composeDynamicFarewell(userName, langStyle);
    return {
      reply: bye.text,
      spokenSummary: bye.spokenSummary,
      reasoningSteps: [`Language detected: ${langStyle}`, 'Farewell reply'],
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: [],
      detectedIntent: 'farewell',
      confidence: 0.99,
    };
  }

  if (
    /\b(kya kar rahi ho|what are you doing|kya chal raha hai|whats up|what's up|wassup|how are you|kaisi ho|kese ho|kaise ho|kya haal|all good|sab badhiya|khana khaya|bore ho raha|sad hu|mood off|kitne saal ki|your age|umar kya hai)\b/i.test(
      lower
    )
  ) {
    const smallTalk = composeDynamicSmallTalk(lower, userName, langStyle);
    return {
      reply: smallTalk.text,
      spokenSummary: smallTalk.spokenSummary,
      reasoningSteps: [`Language detected: ${langStyle}`, 'Conversational small-talk'],
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: [],
      detectedIntent: 'smalltalk',
      confidence: 0.98,
    };
  }

  // If user just shared or updated a personal fact (name, city, work, preference)
  if (learnedMemory && rawMessage.split(/\s+/).length <= 10) {
    let reply = '';
    if (learnedMemory.key === 'user_name') {
      reply =
        langStyle === 'english'
          ? `Nice to meet you, **${learnedMemory.value}**! 😊 Got it saved — what are we working on?`
          : `Done **${learnedMemory.value}**! 😊 Naam yaad rakh liya — bolo abhi kya karna hai?`;
    } else if (learnedMemory.key === 'user_city') {
      reply =
        langStyle === 'english'
          ? `Got it — noted that you're in **${learnedMemory.value}**!`
          : `Sahi hai! Yaad rakh liya ki aap **${learnedMemory.value}** se ho.`;
    } else {
      reply =
        langStyle === 'english'
          ? `Noted: **"${learnedMemory.value}"** — saved to memory.`
          : `Done, yaad rakh liya: **"${learnedMemory.value}"**.`;
    }
    return {
      reply,
      spokenSummary: toSpokenSummary(reply),
      reasoningSteps,
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: [],
      detectedIntent: 'memory_saved',
      confidence: 0.97,
    };
  }

  // Recall user name / city / work / preferences naturally
  if (/\b(what is my name|mera naam kya hai|do you know my name)\b/i.test(lower)) {
    const reply = userName
      ? langStyle === 'english'
        ? `Your name is **${userName}**.`
        : `Aapka naam **${userName}** hai!`
      : langStyle === 'english'
      ? `You haven't told me your name yet — tell me and I'll remember it!`
      : `Abhi tak aapne apna naam nahi bataya — bata do, yaad rakh lungi!`;
    return {
      reply,
      spokenSummary: toSpokenSummary(reply),
      reasoningSteps: ['Looked up user_name in memory'],
      requiresAction: false,
      suggestedFollowUps: [],
      detectedIntent: 'memory_recall',
      confidence: 0.98,
    };
  }

  if (/\b(where do i live|main kahan rehta|mera shehar|my city)\b/i.test(lower)) {
    const cityFact = globalBrainMemory.get('user_city')?.value;
    const reply = cityFact
      ? langStyle === 'english'
        ? `You live in **${cityFact}**.`
        : `Aap **${cityFact}** mein rehte ho!`
      : langStyle === 'english'
      ? `You haven't mentioned your city yet.`
      : `Aapne abhi tak apni city nahi batayi hai.`;
    return {
      reply,
      spokenSummary: toSpokenSummary(reply),
      reasoningSteps: ['Looked up user_city in memory'],
      requiresAction: false,
      suggestedFollowUps: [],
      detectedIntent: 'memory_recall_city',
      confidence: 0.98,
    };
  }

  // Date & Time queries
  if (/\b(what time is it|current time|kitne baje|aaj kya date hai|today'?s date|aaj kaunsa din hai|tarikh kya hai)\b/i.test(lower)) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const reply =
      langStyle === 'english'
        ? `It's **${timeStr}** right now (**${dateStr}**).`
        : `Abhi **${timeStr}** baje hain, aur aaj **${dateStr}** hai.`;
    return {
      reply,
      spokenSummary: toSpokenSummary(reply),
      reasoningSteps: ['Read local system clock & date'],
      requiresAction: false,
      suggestedFollowUps: [],
      detectedIntent: 'date_time',
      confidence: 0.99,
    };
  }

  // Step 3: Math, Equations & Unit Conversion Engine
  const mathRes = solveMathOrLogic(rawMessage);
  if (mathRes.handled) {
    reasoningSteps.push(`Calculated: ${mathRes.expression} = ${mathRes.answer}`);
    const wantsDetail = /\b(step|explain|samjhao|kaise|detail|poora)\b/i.test(lower);
    const stepLines =
      wantsDetail && mathRes.steps ? `\n\n` + mathRes.steps.map((s) => `- ${s}`).join('\n') : '';
    const reply =
      langStyle === 'english' && mathRes.answer
        ? `**${mathRes.answer}**${stepLines}`
        : `${mathRes.explanationHinglish}${stepLines}`;
    return {
      reply,
      spokenSummary: toSpokenSummary(
        langStyle === 'english' && mathRes.answer
          ? `The answer is ${mathRes.answer}.`
          : mathRes.explanationHinglish || `Answer hai ${mathRes.answer}.`
      ),
      reasoningSteps,
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: [],
      detectedIntent: 'math_logic',
      confidence: 0.99,
    };
  }

  // Step 4: Code Synthesis Engine
  const codeRes = synthesizeCodeResponse(rawMessage);
  if (codeRes.handled && codeRes.responseMarkdown) {
    reasoningSteps.push('Generated runnable code snippet');
    return {
      reply: codeRes.responseMarkdown,
      spokenSummary: toSpokenSummary(codeRes.responseMarkdown),
      reasoningSteps,
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: [],
      detectedIntent: 'code_synthesis',
      confidence: 0.96,
    };
  }

  // Step 5: Creative Writing, Email, Summarization, Roadmaps, Jokes, Stories
  const creativeRes = handleCreativeAndProductivityTasks(rawMessage, req.pageContext, req.mode);
  if (creativeRes.handled && creativeRes.reply) {
    reasoningSteps.push(...(creativeRes.steps || ['Drafted requested content']));
    return {
      reply: creativeRes.reply,
      spokenSummary: toSpokenSummary(creativeRes.reply),
      reasoningSteps,
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: [],
      detectedIntent: creativeRes.intent || 'creative_task',
      confidence: 0.94,
    };
  }

  // Step 5.5: Follow-Up Modifiers, Comparisons ("X vs Y"), Brainstorming Ideas & Advice
  const isExplicitComparison =
    /\b(vs\.?|versus|difference between|kya farq|kya antar|compare)\b/i.test(lower);
  const isBrainstormOrAdvice =
    /\b(ideas?\b|suggest|naam batao|should i|kya karu|kya karna chahiye|advice|salah)\b/i.test(lower);
  const isFollowUpModifier =
    history.length >= 2 &&
    /\b(short mein|short me|brief|1 line|ek line|chhota karke|in short|summarize that|example|udaharan|real life example|misal)\b/i.test(
      lower
    ) &&
    rawMessage.split(/\s+/).length <= 7;

  if (isFollowUpModifier || isExplicitComparison || isBrainstormOrAdvice) {
    const dynamicSpecial = synthesizeChatGPTStyleResponse({
      rawMessage,
      history,
      userName,
      langStyle,
    });
    return {
      reply: dynamicSpecial.reply,
      spokenSummary: dynamicSpecial.spokenSummary,
      reasoningSteps: [`Handled ${dynamicSpecial.intent}`],
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: dynamicSpecial.suggestions,
      detectedIntent: dynamicSpecial.intent,
      confidence: 0.96,
    };
  }

  // Step 6: Verified Knowledge Corpus Retrieval (High precision threshold >= 10 so weak token overlaps NEVER trigger irrelevant essays!)
  let effectiveQuery = rawMessage;
  if (rawMessage.split(/\s+/).length <= 5 && history.length >= 2) {
    const lastUser = [...history]
      .reverse()
      .find((h) => h.role === 'user' || h.sender === 'user');
    const prevText = lastUser?.content || lastUser?.text || '';
    if (prevText && /\b(aur batao|detail|example|code|more|elaborate)\b/i.test(lower)) {
      effectiveQuery = `${prevText} ${rawMessage}`;
      reasoningSteps.push(`Carried context from previous turn: "${prevText.slice(0, 50)}"`);
    }
  }

  // If the user is asking for a super-specific numeric constant, secret, or exact obscure figure NOT explicitly in our corpus, be honest instead of dumping a generic overview!
  const asksSpecificConstant =
    /\b(coupling constant|exact value|population of|pin code of|phone number of|net worth of|birth time of|blood group of)\b/i.test(
      lower
    );

  const matches = asksSpecificConstant
    ? []
    : retrieveKnowledge(effectiveQuery).filter((m) => m.score >= 12);
  if (matches.length > 0) {
    const primary = matches[0].article;
    reasoningSteps.push(
      `Matched verified knowledge topic "${primary.title}" (score: ${matches[0].score.toFixed(1)})`
    );

    const wantsDetail = /\b(detail|deep|elaborate|essay|full|step by step|poora|vistar)\b/i.test(lower);
    const summary = langStyle === 'english' ? primary.summaryEnglish : primary.summaryHinglish;
    const topBullets = (wantsDetail ? primary.keyPoints : primary.keyPoints.slice(0, 3))
      .map((p) => `- ${p}`)
      .join('\n');
    const codeBlock =
      (wantsDetail || /\b(code|example|syntax)\b/i.test(lower)) && primary.codeExample
        ? `\n\n\`\`\`${primary.codeExample.language}\n${primary.codeExample.code}\n\`\`\``
        : '';

    // Rule 4: Direct answer FIRST in line 1, concise 2-6 lines by default!
    const reply = `**${primary.title}:** ${summary}\n\n${topBullets}${codeBlock}`;

    return {
      reply,
      spokenSummary: toSpokenSummary(summary),
      reasoningSteps,
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: [],
      detectedIntent: `knowledge:${primary.category}`,
      confidence: Math.min(0.98, 0.72 + matches[0].score / 60),
    };
  }

  // Step 7: Webpage Context Grounding (if attached from Chrome Extension or Context)
  if (req.pageContext && (req.pageContext.selectedText || req.pageContext.textSnippet)) {
    const snippet = (req.pageContext.selectedText || req.pageContext.textSnippet || '').slice(0, 600);
    reasoningSteps.push('Read attached webpage snippet');
    const reply = `**${req.pageContext.title || 'Page'}** ke hisaab se:\n> ${snippet.slice(0, 280)}${snippet.length > 280 ? '...' : ''}`;
    return {
      reply,
      spokenSummary: toSpokenSummary(reply),
      reasoningSteps,
      requiresAction: false,
      learnedMemory,
      suggestedFollowUps: [],
      detectedIntent: 'page_context_qa',
      confidence: 0.88,
    };
  }

  // Step 8: Honesty & Direct Assistant Fallback (NEVER invent facts!)
  const dynamicOut = synthesizeChatGPTStyleResponse({
    rawMessage,
    history,
    userName,
    langStyle,
  });
  reasoningSteps.push(
    dynamicOut.intent === 'honest_uncertainty'
      ? 'No verified offline match — returned honest uncertainty instead of guessing'
      : `Handled conversational intent: ${dynamicOut.intent}`
  );

  return {
    reply: dynamicOut.reply,
    spokenSummary: dynamicOut.spokenSummary,
    reasoningSteps,
    requiresAction: false,
    learnedMemory,
    suggestedFollowUps: dynamicOut.suggestions,
    detectedIntent: dynamicOut.intent,
    confidence: dynamicOut.intent === 'honest_uncertainty' ? 0.5 : 0.9,
  };
}

/**
 * Generates crisp, honest, real-life assistant confirmation AFTER a tool executes (Rule 5)
 */
export function generateSovereignToolConfirmation(
  toolCall: { name: string; args?: Record<string, any> },
  toolResult: any
): string {
  if (toolResult?.noMedia || String(toolResult?.error || '').includes('Abhi koi song play nahi ho raha')) {
    return 'Abhi koi song play nahi ho raha.';
  }

  const isSuccess = Boolean(toolResult?.success);
  const args = toolCall?.args || {};

  // Rule 5: Report failures plainly & crisply — NO promotional excuse lecture!
  if (!isSuccess) {
    const errMsg = String(toolResult?.error || '').toLowerCase();
    const rawTarget = String(args.appName || args.folderName || toolCall.name);
    const prettyTarget = rawTarget.charAt(0).toUpperCase() + rawTarget.slice(1);
    if (errMsg.includes('bridge') || errMsg.includes('connect') || toolResult?.verified === false) {
      return `${prettyTarget} open nahi kar payi — bridge connected hai?`;
    }
    if (toolCall.name === 'getWeather') {
      return `${args.location || 'City'} ka live weather abhi mil nahi paya — network check kar lo.`;
    }
    return `Ye kaam abhi ho nahi paya${toolResult?.error ? ` — ${toolResult.error}` : '.'}`;
  }

  switch (toolCall.name) {
    case 'mediaControl': {
      const act = String(args.action || 'pause').toLowerCase();
      if (act === 'pause' || act === 'stop') return 'Media pause kar diya.';
      if (act === 'play' || act === 'resume') return 'Play kar diya!';
      if (act === 'next') return 'Next track laga diya.';
      if (act === 'previous') return 'Previous track laga diya.';
      if (act === 'mute') return 'Audio mute kar diya.';
      if (act === 'unmute') return 'Audio unmute kar diya.';
      return 'Media update kar diya.';
    }
    case 'adjustVolume': {
      const dir = String(args.direction || 'up').toLowerCase();
      if (dir === 'mute') return 'Volume mute kar diya.';
      return `Volume ${dir === 'up' ? 'badha' : 'kam'} kar diya.`;
    }
    case 'setVolume':
      return `Volume **${args.volumePercent ?? 50}%** par set kar diya.`;
    case 'openApplication':
      return `**${args.appName || 'App'}** open kar diya.`;
    case 'openFolder':
      return `**${args.folderName || 'Folder'}** open kar diya.`;
    case 'openWebsite':
      return `**${args.title || args.url || 'Website'}** naye tab mein open kar diya.`;
    case 'playYouTubeMusic':
      return `YouTube par **${args.song || 'music'}** chala diya. 🎵`;
    case 'searchYouTube':
      return `YouTube par **"${args.query}"** search kar diya.`;
    case 'web_search':
    case 'searchWeb':
      if (toolResult?.summary) {
        return `${toolResult.summary}`;
      }
      return `Browser mein **"${args.query}"** search khol diya hai.`;
    case 'getWeather':
      return `**${toolResult.location || args.location}** mein abhi **${toolResult.temperature}** (${toolResult.condition}) hai, humidity ${toolResult.humidity || 'N/A'}.`;
    case 'setReminder':
      return `Done — **${args.time || 'Today'}** ke liye **"${args.task}"** reminder set kar diya. 🔔`;
    case 'showAllMemories':
      return toolResult.message || 'Ye rahi aapki saved memories.';
    case 'takeScreenshot':
      return 'Screenshot save kar liya.';
    case 'vision':
    case 'inspectScreen':
      return toolResult?.message || 'Screen check kar liya.';
    case 'makePhoneCall':
      return `**${args.phoneNumber || 'Number'}** dialer mein khol diya.`;
    case 'sendWhatsApp': {
      const targetWho = args.recipientName
        ? `**${args.recipientName}**${args.phoneNumber ? ` (+${args.phoneNumber})` : ''}`
        : args.phoneNumber
          ? `**+${args.phoneNumber}**`
          : 'WhatsApp';
      const tip = !args.phoneNumber && args.recipientName
        ? `\n*(Chat select karke Send dabayein — message pehle se likh diya hai aur clipboard mein bhi copy hai!)*`
        : '';
      return `${targetWho} ke liye WhatsApp par message ready kar diya hai:\n> "${args.message}"${tip}`;
    }
    case 'sendInstagram': {
      const targetInsta = args.recipientName
        ? `**${args.recipientName}**${args.instagramHandle ? ` (@${args.instagramHandle})` : ''}`
        : args.instagramHandle
          ? `**@${args.instagramHandle}**`
          : 'Instagram';
      return `${targetInsta} ke liye Instagram DM khol diya hai aur ye message likh kar **copy** kar diya hai (bas Paste karke Send kar do):\n> "${args.message}"`;
    }
    case 'sendSMS':
      return `SMS screen khol diya.`;
    case 'openMapsNavigation':
      return `**${args.destination || 'Location'}** ke liye Google Maps khol diya.`;
    default:
      return toolResult?.message || 'Done, ho gaya.';
  }
}
