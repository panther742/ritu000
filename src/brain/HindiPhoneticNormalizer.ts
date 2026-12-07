/**
 * RITU SOVEREIGN HINDI + HINGLISH PHONETIC NORMALIZER (TypeScript Edition)
 *
 * Mirrors `scripts/ritu_tts_worker.py` 1-to-1 so that both the local Python worker AND
 * Vercel Serverless Node.js (`@echogarden/espeak-ng-emscripten` + `onnxruntime-web` Kokoro-82M)
 * produce the EXACT SAME natural Hindi/Hinglish girl voice (`hf_alpha` @ 0.97x) with:
 * - ZERO emoji or markdown symbol reading
 * - 748-word exact Hinglish -> Devanagari dictionary
 * - Smart Roman-to-Devanagari phonetic transliteration + schwa deletion for unlisted words
 * - Math & symbol word expansion (`+` -> `प्लस`, `=` -> `बराबर`, `%` -> `परसेंट`)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HINGLISH_DICT: Record<string, string> = (() => {
  try {
    const dir =
      typeof __dirname !== 'undefined'
        ? __dirname
        : path.dirname(fileURLToPath(import.meta.url));
    const candidates = [
      path.join(dir, 'hinglishPhoneticDict.json'),
      path.join(process.cwd(), 'src', 'brain', 'hinglishPhoneticDict.json'),
    ];
    for (const p of candidates) {
      if (fs.existsSync(p)) {
        return JSON.parse(fs.readFileSync(p, 'utf-8'));
      }
    }
  } catch {}
  return {};
})();

const CORE_HINDI_MARKERS = new Set([
  'main', 'mein', 'maine', 'hoon', 'hu', 'hai', 'hain', 'kya', 'kaise', 'kaisi',
  'kaisa', 'aap', 'aapka', 'aapki', 'aapke', 'boliye', 'bolo', 'batao', 'bataiye',
  'mera', 'meri', 'mujhe', 'nahi', 'haan', 'yahin', 'karein', 'karo', 'namaste',
  'ji', 'chalo', 'dekho', 'samajh', 'diya', 'liya', 'gaya', 'gayi',
]);

const SHORT_CASUAL_MARKERS = new Set([
  'hi', 'hii', 'hiii', 'hey', 'heyy', 'hello', 'okay', 'ok', 'done', 'bye', 'byeee', 'thanks',
]);

export function stripAllEmojisAndSymbolsTS(raw: string): string {
  let out = raw
    .replace(/```[\s\S]*?```/g, ' मैंने पूरा कोड चैट में लिख दिया है। ')
    .replace(/https?:\/\/\S+/g, ' लिंक ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`#~>|•«»"“”‘’()[\]{}]/g, ' ')
    .replace(/\p{Extended_Pictographic}/gu, ' ')
    .replace(/\p{Symbol}/gu, (ch) => {
      if (ch === '+' || ch === '=') return ch;
      return ' ';
    })
    .replace(/[\uFE00-\uFE0F\u200D\u2600-\u27BF\u2300-\u23FF\u2B00-\u2BFF]/g, ' ');

  out = out.replace(/(\d)\s*([A-Za-z])\b/g, '$1 $2');
  out = out.replace(/\+/g, ' प्लस ');
  out = out.replace(/=/g, ' बराबर ');
  out = out.replace(/%/g, ' परसेंट ');
  out = out.replace(/(?<=\d)\s*-\s*(?=\d)/g, ' माइनस ');
  out = out.replace(/—|–|\.\.\.|…/g, ', ');
  out = out.replace(/[:;/\\]/g, ', ');
  out = out.replace(/!{2,}/g, '!');
  out = out.replace(/\?{2,}/g, '?');
  out = out.replace(/\s{2,}/g, ' ').trim();
  return out;
}

const CONSONANT_MAP: Array<[string, string]> = [
  ['ksh', 'क्ष'],
  ['chh', 'छ'],
  ['bh', 'भ'],
  ['ch', 'च'],
  ['dh', 'ध'],
  ['gh', 'घ'],
  ['jh', 'झ'],
  ['kh', 'ख'],
  ['ph', 'फ'],
  ['sh', 'श'],
  ['th', 'थ'],
  ['ng', 'ंग'],
  ['nk', 'ंक'],
  ['nt', 'ंट'],
  ['nd', 'ंड'],
  ['b', 'ब'],
  ['c', 'क'],
  ['d', 'ड'],
  ['f', 'फ'],
  ['g', 'ग'],
  ['h', 'ह'],
  ['j', 'ज'],
  ['k', 'क'],
  ['l', 'ल'],
  ['m', 'म'],
  ['n', 'न'],
  ['p', 'प'],
  ['q', 'क'],
  ['r', 'र'],
  ['s', 'स'],
  ['t', 'ट'],
  ['v', 'व'],
  ['w', 'व'],
  ['x', 'क्स'],
  ['y', 'य'],
  ['z', 'ज़'],
];

const VOWEL_INDEPENDENT: Array<[string, string]> = [
  ['aa', 'आ'],
  ['ee', 'ई'],
  ['ii', 'ई'],
  ['oo', 'ऊ'],
  ['uu', 'ऊ'],
  ['ai', 'ऐ'],
  ['au', 'औ'],
  ['ou', 'ओ'],
  ['a', 'अ'],
  ['e', 'ए'],
  ['i', 'इ'],
  ['o', 'ओ'],
  ['u', 'उ'],
];

const VOWEL_MATRA: Array<[string, string]> = [
  ['aa', 'ा'],
  ['ee', 'ी'],
  ['ii', 'ी'],
  ['oo', 'ू'],
  ['uu', 'ू'],
  ['ai', 'ै'],
  ['au', 'ौ'],
  ['ou', 'ो'],
  ['a', ''],
  ['e', 'े'],
  ['i', 'ि'],
  ['o', 'ो'],
  ['u', 'ु'],
];

/**
 * Clean Roman -> Devanagari phonetic transliterator with natural Hindi schwa handling
 * so unknown words never trigger foreign `(en)...(hi)` accent jumps in eSpeak!
 */
export function fallbackRomanToDevanagariTS(word: string): string {
  const w = word.toLowerCase();
  if (w.length === 1) {
    const singleMap: Record<string, string> = {
      x: 'एक्स', y: 'वाई', z: 'ज़ेड', a: 'ए', b: 'बी', c: 'सी', n: 'एन', k: 'के', o: 'ओ',
    };
    return singleMap[w] || w;
  }

  let i = 0;
  let result = '';
  let prevWasConsonant = false;

  while (i < w.length) {
    let matchedConsonant = false;
    for (const [rom, dev] of CONSONANT_MAP) {
      if (w.startsWith(rom, i)) {
        if (prevWasConsonant) {
          // Consonant cluster -> add halant unless word boundary
          result += '्';
        }
        result += dev;
        i += rom.length;
        prevWasConsonant = true;
        matchedConsonant = true;
        break;
      }
    }
    if (matchedConsonant) continue;

    let matchedVowel = false;
    const table = prevWasConsonant ? VOWEL_MATRA : VOWEL_INDEPENDENT;
    for (const [rom, dev] of table) {
      if (w.startsWith(rom, i)) {
        // Word-final 'a' in Hindi ('chala', 'bada') is long 'ा'
        if (prevWasConsonant && rom === 'a' && i === w.length - 1 && w.length > 2) {
          result += 'ा';
        } else {
          result += dev;
        }
        i += rom.length;
        prevWasConsonant = false;
        matchedVowel = true;
        break;
      }
    }
    if (matchedVowel) continue;

    i += 1;
    prevWasConsonant = false;
  }

  return result || word;
}

export function prepareNaturalSpeechTS(rawText: string): { preparedText: string; lang: 'hi' | 'en-us' } {
  const cleaned = stripAllEmojisAndSymbolsTS(rawText);
  if (!cleaned) {
    return { preparedText: '', lang: 'hi' };
  }

  const tokens = (cleaned.match(/[A-Za-z]+/g) || []).map((t) => t.toLowerCase());
  const hasDevanagari = /[\u0900-\u097F]/.test(cleaned);
  let isHinglish = hasDevanagari || tokens.some((t) => CORE_HINDI_MARKERS.has(t));

  if (!isHinglish && tokens.length <= 5 && tokens.some((t) => SHORT_CASUAL_MARKERS.has(t))) {
    isHinglish = true;
  }

  if (!isHinglish) {
    return { preparedText: cleaned, lang: 'en-us' };
  }

  const devText = cleaned.replace(/[A-Za-z]+/g, (word, offset) => {
    const low = word.toLowerCase();
    if (low === 'hi' && offset === 0) return 'हाय';
    if (HINGLISH_DICT[low]) return HINGLISH_DICT[low];
    return fallbackRomanToDevanagariTS(word);
  });

  return {
    preparedText: devText.replace(/\s{2,}/g, ' ').trim(),
    lang: 'hi',
  };
}

/**
 * Converts clause-by-clause text into IPA using `@echogarden/espeak-ng-emscripten` while preserving
 * natural prosody punctuation (`,`, `!`, `?`, `.`) so Kokoro-82M speaks with human intonation!
 */
export function espeakClausesToKokoroIpa(espeakWorker: any, text: string, lang: 'hi' | 'en-us'): string {
  espeakWorker.set_voice(lang === 'hi' ? 'hi' : 'en-us');

  // Split keeping punctuation delimiters so Kokoro gets natural breath & rising/falling pitch!
  const segments = text.split(/([,!.?।]+)/);
  let fullIpa = '';

  for (let i = 0; i < segments.length; i += 2) {
    const clause = (segments[i] || '').trim();
    const punct = (segments[i + 1] || '').replace(/।/g, '.').trim();
    if (!clause) continue;

    const res = espeakWorker.synthesize_ipa(clause);
    if (res && res.code === 0 && res.ipa) {
      const clauseIpa = String(res.ipa)
        .replace(/_/g, '')
        .replace(/\([a-z-]+\)/gi, '')
        .replace(/\n+/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim();
      if (clauseIpa) {
        fullIpa += (fullIpa ? ' ' : '') + clauseIpa + (punct ? punct[0] : '');
      }
    }
  }

  return fullIpa.trim();
}

export function cleanNaturalStudioTrimTS(rawWave: Float32Array, sr = 24000): Float32Array {
  if (rawWave.length < 200) return rawWave;

  const n = rawWave.length;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const v = Number.isFinite(rawWave[i]) ? rawWave[i] : 0;
    sum += v;
  }
  const mean = sum / n;

  const centered = new Float32Array(n);
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const v = (Number.isFinite(rawWave[i]) ? rawWave[i] : 0) - mean;
    centered[i] = v;
    const av = Math.abs(v);
    if (av > peak) peak = av;
  }

  let trimmed = centered;
  if (peak > 0.004) {
    const thresh = peak * 0.012;
    let firstIdx = 0;
    let lastIdx = n - 1;
    while (firstIdx < n && Math.abs(centered[firstIdx]) <= thresh) firstIdx++;
    while (lastIdx > firstIdx && Math.abs(centered[lastIdx]) <= thresh) lastIdx--;

    const start = Math.max(0, firstIdx - Math.floor(0.03 * sr));
    const end = Math.min(n, lastIdx + Math.floor(0.08 * sr));
    trimmed = centered.slice(start, end);

    let subPeak = 0;
    for (let i = 0; i < trimmed.length; i++) {
      const av = Math.abs(trimmed[i]);
      if (av > subPeak) subPeak = av;
    }
    if (subPeak > 0.004) {
      const gain = 0.86 / subPeak;
      for (let i = 0; i < trimmed.length; i++) {
        trimmed[i] *= gain;
      }
    }
  }

  const fadeIn = Math.min(Math.floor(0.012 * sr), Math.floor(trimmed.length / 6));
  const fadeOut = Math.min(Math.floor(0.020 * sr), Math.floor(trimmed.length / 6));

  for (let i = 0; i < fadeIn; i++) {
    trimmed[i] *= 0.5 * (1 - Math.cos((Math.PI * i) / fadeIn));
  }
  for (let i = 0; i < fadeOut; i++) {
    const idx = trimmed.length - fadeOut + i;
    trimmed[idx] *= 0.5 * (1 + Math.cos((Math.PI * i) / fadeOut));
  }

  return trimmed;
}
