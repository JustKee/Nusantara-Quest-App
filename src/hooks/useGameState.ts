import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActiveQuizConfig,
  AnswerRecord,
  AvatarSlot,
  BadgeDefinition,
  CategoryId,
  GameScreen,
  Language,
  LeaderboardEntry,
  PlayerProgress,
  PowerUpId,
  QuizModeCategory,
  QuizResult,
  RegionId,
  ThemeSkinId,
} from '../types';
import { buildDailyDeck, buildQuizDeck, buildRegionDeck } from '../data/questions';
import { buildVariedChallengeDeck } from '../data/specialQuestions';
import { evaluateNewBadges, evaluateNewRareCards } from '../data/badges';
import { REGION_MAP, REGION_QUEST_LENGTH, REGION_STAMP_PASS_SCORE } from '../data/regions';
import { POWER_UP_MAP } from '../data/shop';
import { STORY_CHAPTERS } from '../data/story';
import { applyThemeSkin, getActiveSeasonalEvent } from '../data/themes';
import {
  applyDailyLoginCheck,
  clearProgress,
  DAILY_BONUS_KOIN,
  DAILY_BONUS_XP,
  DAILY_QUEST_LENGTH,
  exportProgressJson,
  getLevelInfo,
  getTodayDateKey,
  loadAndMigrateProgress,
  parseImportedProgress,
  QUESTIONS_PER_SESSION,
  STORAGE_KEY_V3,
} from '../utils/storage';
import {
  createOrResetNotebookEntry,
  reviewNotebookEntry,
} from './useSpacedRepetition';
import { useLocalStorage } from './useLocalStorage';
import { useAudio } from './useAudio';

export function useGameState() {
  const [progress, setProgress, replaceProgress] = useLocalStorage<PlayerProgress>(
    STORAGE_KEY_V3,
    loadAndMigrateProgress
  );

  const [screen, setScreen] = useState<GameScreen>('HOME');
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizConfig | null>(null);
  const [quizKey, setQuizKey] = useState(0);
  const [lastResult, setLastResult] = useState<QuizResult | null>(null);
  const [badgeQueue, setBadgeQueue] = useState<BadgeDefinition[]>([]);
  const [streakBanner, setStreakBanner] = useState<{
    days: number;
    xpBonus: number;
    koinBonus: number;
  } | null>(null);

  const audio = useAudio(
    progress.soundEnabled,
    progress.musicEnabled,
    progress.speechEnabled,
    progress.language
  );

  const seasonalEvent = useMemo(() => getActiveSeasonalEvent(), []);

  // Apply selected Batik color skin CSS variables
  useEffect(() => {
    applyThemeSkin(progress.themeSkin);
  }, [progress.themeSkin]);

  // Daily login streak check once on mount
  useEffect(() => {
    const { updated, milestoneAwarded } = applyDailyLoginCheck(progress);
    if (updated !== progress) {
      setProgress(updated);
      if (milestoneAwarded) {
        setStreakBanner(milestoneAwarded);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track active play time (every 15 seconds while tab is visible)
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setProgress((prev) => ({
          ...prev,
          totalPlaySeconds: prev.totalPlaySeconds + 15,
        }));
      }
    }, 15000);
    return () => window.clearInterval(id);
  }, [setProgress]);

  const navigate = useCallback(
    (next: GameScreen) => {
      audio.stopSpeech();
      setScreen(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [audio]
  );

  const toggleSound = useCallback(() => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, [setProgress]);

  const toggleMusic = useCallback(() => {
    setProgress((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }));
  }, [setProgress]);

  const toggleSpeech = useCallback(() => {
    setProgress((prev) => {
      if (prev.speechEnabled) audio.stopSpeech();
      return { ...prev, speechEnabled: !prev.speechEnabled };
    });
  }, [audio, setProgress]);

  const setLanguage = useCallback(
    (lang: Language) => {
      setProgress((prev) => ({ ...prev, language: lang }));
    },
    [setProgress]
  );

  const toggleLanguage = useCallback(() => {
    setProgress((prev) => ({ ...prev, language: prev.language === 'en' ? 'id' : 'en' }));
  }, [setProgress]);

  const setThemeSkin = useCallback(
    (skin: ThemeSkinId) => {
      setProgress((prev) => ({ ...prev, themeSkin: skin }));
    },
    [setProgress]
  );

  const equipAvatarItem = useCallback(
    (slot: AvatarSlot, itemId: string) => {
      audio.tap();
      setProgress((prev) => ({
        ...prev,
        avatar: {
          ...prev.avatar,
          [slot]: itemId,
        },
      }));
    },
    [audio, setProgress]
  );

  const selectTitle = useCallback(
    (titleId: string) => {
      audio.tap();
      setProgress((prev) => ({ ...prev, selectedTitleId: titleId }));
    },
    [audio, setProgress]
  );

  const startStandardQuiz = useCallback((category: QuizModeCategory) => {
    const questions = buildQuizDeck(category, QUESTIONS_PER_SESSION);
    setActiveQuiz({ variant: 'standard', category, questions });
    setQuizKey((k) => k + 1);
    setLastResult(null);
    setScreen('QUIZ');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startVariedQuiz = useCallback(() => {
    const questions = buildVariedChallengeDeck();
    setActiveQuiz({ variant: 'varied', category: 'mixed', questions });
    setQuizKey((k) => k + 1);
    setLastResult(null);
    setScreen('QUIZ');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startRegionQuiz = useCallback((regionId: RegionId) => {
    const questions = buildRegionDeck(regionId, REGION_QUEST_LENGTH);
    setActiveQuiz({ variant: 'region', category: 'mixed', regionId, questions });
    setQuizKey((k) => k + 1);
    setLastResult(null);
    setScreen('QUIZ');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startDailyQuiz = useCallback(() => {
    const dateKey = getTodayDateKey();
    const questions = buildDailyDeck(dateKey, DAILY_QUEST_LENGTH);
    setActiveQuiz({ variant: 'daily', category: 'mixed', dateKey, questions });
    setQuizKey((k) => k + 1);
    setLastResult(null);
    setScreen('QUIZ');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const buyPowerUp = useCallback(
    (id: PowerUpId): boolean => {
      const def = POWER_UP_MAP[id];
      const owned = progress.inventory[id];
      if (owned >= def.maxInventory || progress.koin < def.cost) {
        return false;
      }
      audio.powerUp();
      setProgress((prev) => ({
        ...prev,
        koin: prev.koin - def.cost,
        inventory: {
          ...prev.inventory,
          [id]: prev.inventory[id] + 1,
        },
      }));
      return true;
    },
    [progress.inventory, progress.koin, setProgress, audio]
  );

  const consumePowerUp = useCallback(
    (id: PowerUpId): boolean => {
      if (progress.inventory[id] <= 0) return false;
      audio.powerUp();
      setProgress((prev) => ({
        ...prev,
        inventory: {
          ...prev.inventory,
          [id]: Math.max(0, prev.inventory[id] - 1),
        },
      }));
      return true;
    },
    [progress.inventory, setProgress, audio]
  );

  const finishQuiz = useCallback(
    (payload: {
      records: AnswerRecord[];
      livesRemaining: number;
      bestSessionStreak: number;
    }) => {
      if (!activeQuiz) return;

      const { records, livesRemaining, bestSessionStreak } = payload;
      const score = records.filter((r) => r.isCorrect).length;
      const totalQuestions = activeQuiz.questions.length;
      const completedAll = records.length === totalQuestions && livesRemaining > 0;
      const baseAndComboXp = records.reduce((sum, r) => sum + r.xpEarned, 0);
      const answerKoin = records.reduce((sum, r) => sum + r.koinEarned, 0);
      const answeredTimeSec = records
        .filter((r) => !r.skipped)
        .reduce((sum, r) => sum + Math.max(1, r.timeSpent), 0);

      const previousXp = progress.xp;
      const previousLevel = getLevelInfo(previousXp).level;
      const nowIso = new Date().toISOString();

      const nextCategoryStats = {
        food: { ...progress.categoryStats.food },
        clothing: { ...progress.categoryStats.clothing },
        instruments: { ...progress.categoryStats.instruments },
        dance: { ...progress.categoryStats.dance },
      };

      const nextUnlockedCards = { ...progress.unlockedCards };
      const nextNotebook = { ...progress.notebook };
      let newlyUnlockedCardsCount = 0;
      let savedToNotebookCount = 0;

      for (const rec of records) {
        const cat: CategoryId = rec.question.category;
        const isStandardMcq = !rec.question.type || rec.question.type === 'mcq';

        if (!rec.skipped) {
          nextCategoryStats[cat].totalAnswered += 1;
        }
        if (rec.isCorrect) {
          nextCategoryStats[cat].totalCorrect += 1;
          if (isStandardMcq && !nextUnlockedCards[rec.question.id]) {
            nextUnlockedCards[rec.question.id] = nowIso;
            newlyUnlockedCardsCount += 1;
          }
          // If it was in the Notebook, promote it in Leitner box!
          if (isStandardMcq && nextNotebook[rec.question.id]) {
            nextNotebook[rec.question.id] = reviewNotebookEntry(
              nextNotebook[rec.question.id],
              true
            );
          }
        } else if (!rec.skipped && isStandardMcq) {
          // Save wrong MCQ answers to Notebook (Box 1) for spaced repetition
          nextNotebook[rec.question.id] = createOrResetNotebookEntry(
            rec.question.id,
            nextNotebook[rec.question.id]
          );
          savedToNotebookCount += 1;
        }
      }

      if (activeQuiz.variant === 'standard' && activeQuiz.category !== 'mixed') {
        nextCategoryStats[activeQuiz.category].played += 1;
        nextCategoryStats[activeQuiz.category].bestScore = Math.max(
          nextCategoryStats[activeQuiz.category].bestScore,
          score
        );
      }

      let bonusXp = 0;
      let bonusKoin = completedAll ? 15 : 5;
      let earnedRegionStamp = false;
      const nextRegionStamps = { ...progress.regionStamps };

      if (activeQuiz.variant === 'region' && activeQuiz.regionId) {
        const regMeta = REGION_MAP[activeQuiz.regionId];
        const prevStamp = nextRegionStamps[activeQuiz.regionId];
        if (score >= REGION_STAMP_PASS_SCORE) {
          if (!prevStamp) {
            earnedRegionStamp = true;
            bonusXp += regMeta.rewardXp;
            bonusKoin += regMeta.rewardKoin;
            nextRegionStamps[activeQuiz.regionId] = { earnedAt: nowIso, bestScore: score };
          } else {
            nextRegionStamps[activeQuiz.regionId] = {
              earnedAt: prevStamp.earnedAt,
              bestScore: Math.max(prevStamp.bestScore, score),
            };
          }
        }
      }

      if (activeQuiz.variant === 'varied' && completedAll) {
        bonusXp += 90;
        bonusKoin += 30;
      }

      const nextDaily = {
        ...progress.daily,
        completedDates: { ...progress.daily.completedDates },
      };
      if (activeQuiz.variant === 'daily' && activeQuiz.dateKey) {
        const alreadyDone = Boolean(nextDaily.completedDates[activeQuiz.dateKey]);
        if (!alreadyDone) {
          bonusXp += DAILY_BONUS_XP;
          bonusKoin += DAILY_BONUS_KOIN;
          nextDaily.completedDates[activeQuiz.dateKey] = {
            score,
            total: totalQuestions,
            xpEarned: baseAndComboXp + DAILY_BONUS_XP,
          };
        }
      }

      const nextPersonalBests = {
        food: [...progress.personalBests.food],
        clothing: [...progress.personalBests.clothing],
        instruments: [...progress.personalBests.instruments],
        dance: [...progress.personalBests.dance],
        mixed: [...progress.personalBests.mixed],
      };
      let isNewPersonalBest = false;

      if (activeQuiz.variant === 'standard') {
        const boardKey = activeQuiz.category;
        const prevTop = nextPersonalBests[boardKey][0];
        const entry: LeaderboardEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          score,
          total: totalQuestions,
          accuracy: Math.round((score / totalQuestions) * 100),
          xp: baseAndComboXp,
          bestStreak: bestSessionStreak,
          date: nowIso,
        };
        if (
          !prevTop ||
          entry.score > prevTop.score ||
          (entry.score === prevTop.score && entry.xp > prevTop.xp)
        ) {
          isNewPersonalBest = score > 0;
        }
        nextPersonalBests[boardKey] = [...nextPersonalBests[boardKey], entry]
          .sort((a, b) => b.score - a.score || b.xp - a.xp || b.bestStreak - a.bestStreak)
          .slice(0, 5);
      }

      const draftProgress: PlayerProgress = {
        ...progress,
        xp: previousXp + baseAndComboXp + bonusXp,
        koin: progress.koin + answerKoin + bonusKoin,
        quizzesCompleted: progress.quizzesCompleted + 1,
        totalCorrect: progress.totalCorrect + score,
        totalAnswered: progress.totalAnswered + records.filter((r) => !r.skipped).length,
        totalAnswerSeconds: progress.totalAnswerSeconds + answeredTimeSec,
        bestStreak: Math.max(progress.bestStreak, bestSessionStreak),
        unlockedBadges: { ...progress.unlockedBadges },
        unlockedCards: nextUnlockedCards,
        unlockedRareCards: { ...progress.unlockedRareCards },
        regionStamps: nextRegionStamps,
        notebook: nextNotebook,
        categoryStats: nextCategoryStats,
        personalBests: nextPersonalBests,
        daily: nextDaily,
      };

      const newlyUnlockedBadges = evaluateNewBadges({
        variant: activeQuiz.variant,
        category: activeQuiz.category,
        records,
        score,
        totalQuestions,
        livesRemaining,
        bestSessionStreak,
        updatedProgress: draftProgress,
      });

      for (const b of newlyUnlockedBadges) {
        draftProgress.unlockedBadges[b.id] = nowIso;
        bonusXp += b.xpBonus;
        bonusKoin += b.koinBonus;
      }

      const newlyUnlockedRareCards = evaluateNewRareCards({
        variant: activeQuiz.variant,
        score,
        totalQuestions,
        bestSessionStreak,
        updatedProgress: draftProgress,
      });

      for (const rc of newlyUnlockedRareCards) {
        draftProgress.unlockedRareCards[rc.id] = nowIso;
      }

      // Seasonal event +50% XP bonus on quiz XP
      const seasonalBonusXp = seasonalEvent
        ? Math.round((baseAndComboXp + bonusXp) * (seasonalEvent.xpMultiplier - 1))
        : 0;

      const totalXpEarned = baseAndComboXp + bonusXp + seasonalBonusXp;
      const totalKoinEarned = answerKoin + bonusKoin;
      const finalXp = previousXp + totalXpEarned;
      draftProgress.xp = finalXp;
      draftProgress.koin = progress.koin + totalKoinEarned;

      const newLevel = getLevelInfo(finalXp).level;
      const leveledUp = newLevel > previousLevel;

      setProgress(draftProgress);
      setLastResult({
        variant: activeQuiz.variant,
        category: activeQuiz.category,
        regionId: activeQuiz.regionId,
        dateKey: activeQuiz.dateKey,
        records,
        score,
        totalQuestions,
        livesRemaining,
        completedAll,
        bestSessionStreak,
        baseAndComboXp,
        bonusXp,
        seasonalBonusXp,
        totalXpEarned,
        koinEarned: totalKoinEarned,
        previousXp,
        newXp: finalXp,
        leveledUp,
        previousLevel,
        newLevel,
        newlyUnlockedBadges,
        newlyUnlockedCardsCount,
        newlyUnlockedRareCards,
        earnedRegionStamp,
        isNewPersonalBest,
        savedToNotebookCount,
      });

      setScreen('RESULTS');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (newlyUnlockedBadges.length > 0) {
        setBadgeQueue(newlyUnlockedBadges);
        audio.badge();
      } else if (leveledUp) {
        audio.levelUp();
      }
    },
    [activeQuiz, progress, seasonalEvent, setProgress, audio]
  );

  const completeStoryChapter = useCallback(
    (chapterId: string) => {
      const ch = STORY_CHAPTERS.find((c) => c.id === chapterId);
      if (!ch) return { firstTime: false, xpEarned: 0, koinEarned: 0 };

      const already = progress.completedStoryChapters.includes(chapterId);
      const xpEarned = already ? 50 : ch.rewardXp;
      const koinEarned = already ? 15 : ch.rewardKoin;
      const nowIso = new Date().toISOString();

      setProgress((prev) => ({
        ...prev,
        xp: prev.xp + xpEarned,
        koin: prev.koin + koinEarned,
        completedStoryChapters: already
          ? prev.completedStoryChapters
          : [...prev.completedStoryChapters, chapterId],
        unlockedCards: {
          ...prev.unlockedCards,
          [ch.rewardCardQuestionId]: prev.unlockedCards[ch.rewardCardQuestionId] ?? nowIso,
        },
        selectedTitleId: already ? prev.selectedTitleId : ch.rewardTitleId,
      }));

      audio.levelUp();
      return { firstTime: !already, xpEarned, koinEarned };
    },
    [audio, progress.completedStoryChapters, setProgress]
  );

  const recordNotebookReview = useCallback(
    (questionId: string, wasCorrect: boolean) => {
      setProgress((prev) => {
        const entry = prev.notebook[questionId];
        if (!entry) return prev;
        const nextEntry = reviewNotebookEntry(entry, wasCorrect);
        return {
          ...prev,
          xp: prev.xp + (wasCorrect ? 25 : 0),
          koin: prev.koin + (wasCorrect ? 4 : 0),
          notebook: {
            ...prev.notebook,
            [questionId]: nextEntry,
          },
        };
      });
    },
    [setProgress]
  );

  const removeNotebookItem = useCallback(
    (questionId: string) => {
      setProgress((prev) => {
        const next = { ...prev.notebook };
        delete next[questionId];
        return { ...prev, notebook: next };
      });
    },
    [setProgress]
  );

  const finishBatikMiniGame = useCallback(
    (patternsSolved: number, bonusSpeedPoints: number) => {
      const xpEarned = patternsSolved * 45 + bonusSpeedPoints;
      const koinEarned = patternsSolved * 18 + Math.floor(bonusSpeedPoints / 5);
      const nowIso = new Date().toISOString();

      const nextBestPatterns = Math.max(progress.batikMiniGame.bestPatterns, patternsSolved);
      const nextBestScore = Math.max(progress.batikMiniGame.bestScore, xpEarned);

      const draft: PlayerProgress = {
        ...progress,
        xp: progress.xp + xpEarned,
        koin: progress.koin + koinEarned,
        unlockedBadges: { ...progress.unlockedBadges },
        unlockedRareCards: { ...progress.unlockedRareCards },
        batikMiniGame: {
          played: progress.batikMiniGame.played + 1,
          bestPatterns: nextBestPatterns,
          bestScore: nextBestScore,
        },
      };

      const newBadges = evaluateNewBadges({
        variant: 'standard',
        category: 'mixed',
        records: [],
        score: 0,
        totalQuestions: 0,
        livesRemaining: 3,
        bestSessionStreak: 0,
        updatedProgress: draft,
      });

      let extraXp = 0;
      let extraKoin = 0;
      for (const b of newBadges) {
        draft.unlockedBadges[b.id] = nowIso;
        extraXp += b.xpBonus;
        extraKoin += b.koinBonus;
      }

      const newRare = evaluateNewRareCards({ updatedProgress: draft });
      for (const rc of newRare) {
        draft.unlockedRareCards[rc.id] = nowIso;
      }

      draft.xp += extraXp;
      draft.koin += extraKoin;
      setProgress(draft);

      if (newBadges.length > 0) {
        setBadgeQueue(newBadges);
        audio.badge();
      } else if (patternsSolved > 0) {
        audio.levelUp();
      }

      return { xpEarned: xpEarned + extraXp, koinEarned: koinEarned + extraKoin, newRare };
    },
    [progress, setProgress, audio]
  );

  const finishMusicMiniGame = useCallback(
    (roundsCleared: number) => {
      const xpEarned = roundsCleared * 35;
      const koinEarned = roundsCleared * 14;
      setProgress((prev) => ({
        ...prev,
        xp: prev.xp + xpEarned,
        koin: prev.koin + koinEarned,
        musicMiniGame: {
          played: prev.musicMiniGame.played + 1,
          bestRound: Math.max(prev.musicMiniGame.bestRound, roundsCleared),
        },
      }));
      if (roundsCleared > 0) {
        audio.levelUp();
      }
      return { xpEarned, koinEarned };
    },
    [audio, setProgress]
  );

  const exportSave = useCallback(() => {
    exportProgressJson(progress);
  }, [progress]);

  const importSave = useCallback(
    (jsonText: string): boolean => {
      const parsed = parseImportedProgress(jsonText);
      if (!parsed) return false;
      replaceProgress(parsed);
      return true;
    },
    [replaceProgress]
  );

  const dismissCurrentBadge = useCallback(() => {
    setBadgeQueue((prev) => {
      const next = prev.slice(1);
      if (next.length > 0) {
        audio.badge();
      } else if (lastResult?.leveledUp) {
        audio.levelUp();
      }
      return next;
    });
  }, [lastResult?.leveledUp, audio]);

  const resetAllProgress = useCallback(() => {
    const fresh = clearProgress();
    const { updated } = applyDailyLoginCheck(fresh);
    replaceProgress(updated);
    setBadgeQueue([]);
    setStreakBanner(null);
    setLastResult(null);
  }, [replaceProgress]);

  const replayLastQuiz = useCallback(() => {
    if (!lastResult) return;
    if (lastResult.variant === 'region' && lastResult.regionId) {
      startRegionQuiz(lastResult.regionId);
    } else if (lastResult.variant === 'daily') {
      startDailyQuiz();
    } else if (lastResult.variant === 'varied') {
      startVariedQuiz();
    } else {
      startStandardQuiz(lastResult.category);
    }
  }, [lastResult, startDailyQuiz, startRegionQuiz, startStandardQuiz, startVariedQuiz]);

  return {
    progress,
    screen,
    activeQuiz,
    quizKey,
    lastResult,
    badgeQueue,
    streakBanner,
    seasonalEvent,
    audio,
    navigate,
    toggleSound,
    toggleMusic,
    toggleSpeech,
    setLanguage,
    toggleLanguage,
    setThemeSkin,
    equipAvatarItem,
    selectTitle,
    startStandardQuiz,
    startVariedQuiz,
    startRegionQuiz,
    startDailyQuiz,
    replayLastQuiz,
    buyPowerUp,
    consumePowerUp,
    finishQuiz,
    completeStoryChapter,
    recordNotebookReview,
    removeNotebookItem,
    finishBatikMiniGame,
    finishMusicMiniGame,
    exportSave,
    importSave,
    dismissCurrentBadge,
    dismissStreakBanner: () => setStreakBanner(null),
    resetAllProgress,
  };
}
