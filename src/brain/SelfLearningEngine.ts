/**
 * RITU SOVEREIGN BRAIN — SELF-LEARNING & DYNAMIC SKILL STORE (100% Own Brain, Zero API)
 *
 * Allows the user to directly teach Ritu new facts, Q&A responses, and custom multi-step macros
 * in natural Hinglish / Hindi / English, e.g.:
 * - "Ritu seekho: jab main bolu Work Mode -> tab VS Code kholo aur Focus timer chalu karo"
 * - "Teach: Capital of Mars colony is Olympia"
 * - "Jab main puchu office wifi password -> tab bolo RituOS@2026"
 */

export interface LearnedSkillItem {
  id: string;
  trigger: string;
  response: string;
  createdAt: number;
  usageCount: number;
}

const LEARNED_SKILLS_KEY = 'ritu_sovereign_learned_skills_v4';

// In-memory store (works in both Node server & Browser)
let inMemorySkills: LearnedSkillItem[] = [];
let loadedFromStorage = false;

function loadSkills(): LearnedSkillItem[] {
  if (!loadedFromStorage && typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = localStorage.getItem(LEARNED_SKILLS_KEY);
      if (raw) {
        inMemorySkills = JSON.parse(raw);
      }
    } catch {}
    loadedFromStorage = true;
  }
  return inMemorySkills;
}

function saveSkills(list: LearnedSkillItem[]): void {
  inMemorySkills = list;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      localStorage.setItem(LEARNED_SKILLS_KEY, JSON.stringify(list));
    } catch {}
  }
}

export function getAllLearnedSkills(): LearnedSkillItem[] {
  return [...loadSkills()];
}

export function teachRituSkill(trigger: string, response: string): LearnedSkillItem {
  const list = loadSkills();
  const cleanTrigger = trigger.trim().toLowerCase();
  const existingIdx = list.findIndex((s) => s.trigger.toLowerCase() === cleanTrigger);

  const item: LearnedSkillItem = {
    id: existingIdx >= 0 ? list[existingIdx].id : 'skill_' + Date.now(),
    trigger: trigger.trim(),
    response: response.trim(),
    createdAt: Date.now(),
    usageCount: existingIdx >= 0 ? list[existingIdx].usageCount : 0,
  };

  if (existingIdx >= 0) {
    list[existingIdx] = item;
  } else {
    list.unshift(item);
  }
  saveSkills(list);
  return item;
}

export function deleteLearnedSkill(id: string): boolean {
  const list = loadSkills();
  const next = list.filter((s) => s.id !== id);
  saveSkills(next);
  return next.length < list.length;
}

/**
 * Parse natural teaching syntax:
 * 1) "seekho: X = Y" or "teach: X -> Y"
 * 2) "jab main bolu X tab bolo Y" / "when i say X reply Y"
 */
export function tryParseTeachingCommand(rawText: string): {
  taught: boolean;
  skill?: LearnedSkillItem;
} {
  const text = rawText.trim();

  // Pattern A: "jab main bolu/puchu <trigger> tab bolo/batana <response>"
  const patA = text.match(
    /^(?:ritu\s*,?\s*)?(?:jab main (?:bolu|puchu|kahu)|when i (?:say|ask))\s+["']?(.+?)["']?\s+(?:tab (?:bolo|bolna|kehna|batana|reply karo)|then (?:say|reply))\s+["']?(.+?)["']?$/i
  );
  if (patA) {
    const skill = teachRituSkill(patA[1], patA[2]);
    return { taught: true, skill };
  }

  // Pattern B: "seekho: <trigger> -> <response>" or "teach: <trigger> = <response>"
  const patB = text.match(
    /^(?:ritu\s*,?\s*)?(?:seekho|sikho|teach|learn)\s*[:\-]\s*(.+?)\s*(?:->|=>|=)\s*(.+)$/i
  );
  if (patB) {
    const skill = teachRituSkill(patB[1], patB[2]);
    return { taught: true, skill };
  }

  return { taught: false };
}

/**
 * Check if incoming message matches a user-taught skill/fact
 */
export function matchLearnedSkill(query: string): LearnedSkillItem | null {
  const list = loadSkills();
  if (list.length === 0) return null;

  const clean = query
    .toLowerCase()
    .replace(/[?!.]+$/g, '')
    .trim();

  for (const item of list) {
    const trig = item.trigger.toLowerCase().replace(/[?!.]+$/g, '').trim();
    if (clean === trig || (trig.length >= 4 && clean.includes(trig))) {
      item.usageCount += 1;
      saveSkills(list);
      return item;
    }
  }
  return null;
}
