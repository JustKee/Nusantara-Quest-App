import { useMemo } from 'react';
import { NotebookEntry, Question } from '../types';
import { QUESTIONS } from '../data/questions';
import { addDaysToDateKey, getTodayDateKey } from '../utils/storage';

/** Leitner-box review intervals in days */
export const LEITNER_INTERVALS: Record<1 | 2 | 3 | 4, number> = {
  1: 0, // Review immediately / every session
  2: 1, // Review after 1 day
  3: 3, // Review after 3 days
  4: 7, // Mastered — review after 7 days
};

export function createOrResetNotebookEntry(
  questionId: string,
  prev?: NotebookEntry
): NotebookEntry {
  const today = getTodayDateKey();
  return {
    questionId,
    box: 1,
    nextReviewDate: today,
    wrongCount: (prev?.wrongCount ?? 0) + 1,
    correctStreak: 0,
    lastSeen: new Date().toISOString(),
  };
}

export function reviewNotebookEntry(
  entry: NotebookEntry,
  wasCorrect: boolean
): NotebookEntry {
  const today = getTodayDateKey();
  if (wasCorrect) {
    const nextBox = Math.min(4, entry.box + 1) as 1 | 2 | 3 | 4;
    return {
      ...entry,
      box: nextBox,
      nextReviewDate: addDaysToDateKey(today, LEITNER_INTERVALS[nextBox]),
      correctStreak: entry.correctStreak + 1,
      lastSeen: new Date().toISOString(),
    };
  }
  return {
    ...entry,
    box: 1,
    nextReviewDate: today,
    wrongCount: entry.wrongCount + 1,
    correctStreak: 0,
    lastSeen: new Date().toISOString(),
  };
}

/**
 * Custom hook surfacing Leitner-box counts, due cards, and matched Question objects.
 */
export function useSpacedRepetition(notebook: Record<string, NotebookEntry>) {
  return useMemo(() => {
    const today = getTodayDateKey();
    const questionMap = new Map<string, Question>();
    for (const q of QUESTIONS) {
      questionMap.set(q.id, q);
    }

    const items: Array<{ entry: NotebookEntry; question: Question; isDue: boolean }> = [];
    const boxCounts: Record<1 | 2 | 3 | 4, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };

    for (const entry of Object.values(notebook)) {
      const q = questionMap.get(entry.questionId);
      if (!q) continue;
      boxCounts[entry.box] += 1;
      const isDue = entry.box === 1 || entry.nextReviewDate <= today;
      items.push({ entry, question: q, isDue });
    }

    items.sort((a, b) => a.entry.box - b.entry.box || a.entry.nextReviewDate.localeCompare(b.entry.nextReviewDate));

    const dueItems = items.filter((i) => i.isDue);

    return {
      items,
      dueItems,
      boxCounts,
      totalSaved: items.length,
      dueCount: dueItems.length,
      masteredCount: boxCounts[4],
    };
  }, [notebook]);
}
