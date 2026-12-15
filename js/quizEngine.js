/**
 * Quiz- & provmotor samt lokal resultathistorik (localStorage)
 * Stöder både klubbens egna källor (Graderingshäfte v4.02 + Dan-krav)
 * och externa källor (WT Kyorugi, WT Poomsae & Kukkiwon-tekniker) med 50/50-balansering.
 */

import { GRADES, getItemsForGrade } from '../data/grades.js';
import { EXTERNAL_QUIZ_BANK } from '../data/rules.js';

const STORAGE_KEY = 'chae_angelholm_akademi_history_v1';

export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const ALL_POOL = getItemsForGrade(GRADES[GRADES.length - 1].id, {
  cumulative: true,
  category: 'all'
});

/**
 * Skapar flervalsfrågor utifrån klubbens termer (glosor + tekniker + poomsae).
 */
export function buildQuestions(items, direction = 'ko-sv', limit = 15) {
  const selected = shuffle(items).slice(0, Math.min(limit, items.length));

  return selected.map((item, idx) => {
    const dir =
      direction === 'mixed' ? (Math.random() < 0.5 ? 'ko-sv' : 'sv-ko') : direction;
    const prompt = dir === 'ko-sv' ? item.ko : item.sv;
    const answer = dir === 'ko-sv' ? item.sv : item.ko;

    const sameCat = ALL_POOL.filter(
      (c) =>
        c.category === item.category &&
        (dir === 'ko-sv' ? c.sv : c.ko).toLowerCase() !== answer.toLowerCase()
    );
    const otherCat = ALL_POOL.filter(
      (c) =>
        c.category !== item.category &&
        (dir === 'ko-sv' ? c.sv : c.ko).toLowerCase() !== answer.toLowerCase()
    );

    const distractorValues = [];
    const usedLower = new Set([answer.toLowerCase()]);

    for (const candidate of [...shuffle(sameCat), ...shuffle(otherCat)]) {
      const val = dir === 'ko-sv' ? candidate.sv : candidate.ko;
      const lower = val.toLowerCase();
      if (!usedLower.has(lower)) {
        usedLower.add(lower);
        distractorValues.push(val);
      }
      if (distractorValues.length === 3) break;
    }

    const options = shuffle([answer, ...distractorValues]);
    const isDan = item.gradeId?.includes('dan');

    return {
      index: idx,
      direction: dir,
      promptLabel:
        dir === 'ko-sv'
          ? 'Vad betyder detta på svenska?'
          : 'Vad heter detta på koreanska?',
      prompt,
      answer,
      options,
      category: item.category,
      gradeCode: item.gradeCode,
      sourceLabel: isDan
        ? `Klubbens Dan-krav (${item.gradeCode})`
        : `Graderingshäfte v4.02 (${item.gradeCode})`,
      sourceItem: item
    };
  });
}

/**
 * Skapar flervalsfrågor från den externa frågebanken (WT Kyorugi, WT Poomsae, Kukkiwon).
 * @param {string[]} topics - t.ex. ['kyorugi', 'poomsae', 'kukkiwon']
 * @param {number} limit
 */
export function buildExternalQuestions(topics = [], limit = 15) {
  if (!topics || !topics.length) return [];
  const pool = EXTERNAL_QUIZ_BANK.filter((q) => topics.includes(q.topic));
  return shuffle(pool)
    .slice(0, Math.min(limit, pool.length))
    .map((q, idx) => ({
      index: idx,
      direction: 'external',
      promptLabel: 'Tävlingsregler & teknikreferens',
      prompt: q.prompt,
      answer: q.answer,
      options: shuffle(q.options),
      category: q.source,
      gradeCode: q.topic === 'kyorugi' ? 'WT Fight' : q.topic === 'poomsae' ? 'WT Poomsae' : 'Kukkiwon',
      sourceLabel: q.source,
      sourceItem: q,
      isExternal: true
    }));
}

/**
 * Bygger ett avancerat quiz som kan kombinera klubbens egna termer med valda externa källor.
 */
export function buildMixedQuiz({
  items = [],
  direction = 'mixed',
  externalTopics = [],
  totalLimit = 25,
  clubRatio = 50
}) {
  if (!externalTopics.length) {
    return buildQuestions(items, direction, totalLimit);
  }
  if (!items.length) {
    return buildExternalQuestions(externalTopics, totalLimit);
  }

  const extPoolCount = EXTERNAL_QUIZ_BANK.filter((q) => externalTopics.includes(q.topic)).length;
  const desiredClub = Math.round((totalLimit * clubRatio) / 100);
  const clubCount = Math.min(items.length, desiredClub);
  const extCount = Math.min(extPoolCount, Math.max(1, totalLimit - clubCount));

  const clubQs = buildQuestions(items, direction, clubCount);
  const extQs = buildExternalQuestions(externalTopics, extCount);
  return shuffle([...clubQs, ...extQs]);
}

/**
 * Skapar ett graderingsprov för vald grad.
 * - För GUP 9,5–5: klubbens källor (nuvarande grad + tidigare grader).
 * - För Avancerad nivå (4–1 Gup) med tillval, samt 1–3 Dan med Stefans obligatoriska inställningar:
 *   balanserar exakt t.ex. 50 % från klubbens källor + 50 % från valda externa källor (WT Fight/Poomsae/Kukkiwon).
 */
export function buildExam(gradeId, { externalTopics = [], questionCount = null, clubRatio = 50 } = {}) {
  const grade = GRADES.find((g) => g.id === gradeId);
  if (!grade) return { grade: null, questions: [] };

  const allUpToGrade = getItemsForGrade(gradeId, { cumulative: true, category: 'all' });
  const currentOnly = allUpToGrade.filter((i) => i.isCurrentGrade);
  const earlierOnly = allUpToGrade.filter((i) => !i.isCurrentGrade);

  const totalTarget = questionCount || grade.examQuestions;
  const hasExternal = Array.isArray(externalTopics) && externalTopics.length > 0;

  const extPoolSize = hasExternal
    ? EXTERNAL_QUIZ_BANK.filter((q) => externalTopics.includes(q.topic)).length
    : 0;

  const clubTarget = hasExternal
    ? Math.min(allUpToGrade.length, Math.round((totalTarget * clubRatio) / 100))
    : Math.min(allUpToGrade.length, totalTarget);

  const extTarget = hasExternal
    ? Math.min(extPoolSize, Math.max(0, totalTarget - clubTarget))
    : 0;

  // Prioritera nuvarande grad bland klubbfrågorna
  const currentTarget = Math.min(
    currentOnly.length,
    earlierOnly.length === 0 ? clubTarget : Math.ceil(clubTarget * 0.55)
  );
  const earlierTarget = Math.max(0, clubTarget - currentTarget);

  const chosenClub = [
    ...shuffle(currentOnly).slice(0, currentTarget),
    ...shuffle(earlierOnly).slice(0, earlierTarget)
  ];

  if (chosenClub.length < clubTarget) {
    const usedKeys = new Set(chosenClub.map((i) => `${i.ko}|${i.sv}`));
    for (const item of shuffle(allUpToGrade)) {
      if (chosenClub.length >= clubTarget) break;
      const k = `${item.ko}|${item.sv}`;
      if (!usedKeys.has(k)) {
        usedKeys.add(k);
        chosenClub.push(item);
      }
    }
  }

  const clubQs = buildQuestions(chosenClub, 'mixed', clubTarget);
  const extQs = hasExternal ? buildExternalQuestions(externalTopics, extTarget) : [];

  return {
    grade,
    questions: shuffle([...clubQs, ...extQs]),
    breakdown: {
      clubCount: clubQs.length,
      externalCount: extQs.length,
      externalPoolSize: extPoolSize
    }
  };
}

export function getHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveResult(entry) {
  try {
    const list = getHistory();
    list.unshift({
      ...entry,
      timestamp: new Date().toISOString()
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 15)));
  } catch {
    // Ignorera
  }
}

export function clearHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignorera
  }
}

export function formatShortDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('sv-SE', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return '';
  }
}
