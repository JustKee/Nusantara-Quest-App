import React from 'react';
import {
  Award,
  BookOpen,
  Compass,
  Map as MapIcon,
  Music,
  Settings,
  ShoppingBag,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { t } from './data/i18n';
import { THEME_SKIN_MAP } from './data/themes';
import { GameScreen } from './types';
import { useGameState } from './hooks/useGameState';
import { BatikBackground, BatikFlameIcon } from './components/BatikDecor';
import { BadgePopup } from './components/BadgePopup';
import { OfflineIndicator } from './components/PWAInstallButton';
import { HomeScreen } from './screens/HomeScreen';
import { MapScreen } from './screens/MapScreen';
import { MuseumScreen } from './screens/MuseumScreen';
import { ShopScreen } from './screens/ShopScreen';
import { SusunBatikScreen } from './screens/SusunBatikScreen';
import { BadgesScreen } from './screens/BadgesScreen';
import { QuizScreen } from './screens/QuizScreen';
import { ResultScreen } from './screens/ResultScreen';
import { StoryScreen } from './screens/StoryScreen';
import { AvatarScreen } from './screens/AvatarScreen';
import { DuelScreen } from './screens/DuelScreen';
import { VirtualInstrumentScreen } from './screens/VirtualInstrumentScreen';
import { NotebookScreen } from './screens/NotebookScreen';
import { StatsScreen } from './screens/StatsScreen';
import { SettingsScreen } from './screens/SettingsScreen';

export default function App() {
  const {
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
    dismissStreakBanner,
    resetAllProgress,
  } = useGameState();

  const lang = progress.language;
  const unlockedBadgesCount = Object.keys(progress.unlockedBadges).length;
  const showBottomNav = screen !== 'QUIZ' && screen !== 'RESULTS';
  const skinMotif = THEME_SKIN_MAP[progress.themeSkin]?.motif ?? 'kawung';
  const bgVariant =
    screen === 'QUIZ' || screen === 'MINIGAME' || screen === 'DUEL' ? 'parang' : skinMotif;

  const navItems: Array<{ id: GameScreen; label: string; icon: React.ReactNode }> = [
    { id: 'HOME', label: t(lang, 'navHome'), icon: <Compass className="h-5 w-5" /> },
    { id: 'MAP', label: t(lang, 'navMap'), icon: <MapIcon className="h-5 w-5" /> },
    { id: 'MUSEUM', label: t(lang, 'navMuseum'), icon: <BookOpen className="h-5 w-5" /> },
    { id: 'SHOP', label: t(lang, 'navShop'), icon: <ShoppingBag className="h-5 w-5" /> },
    { id: 'BADGES', label: t(lang, 'navBadges'), icon: <Award className="h-5 w-5" /> },
  ];

  const subpageWrap =
    'mx-auto w-full max-w-5xl px-4 pb-24 pt-6 sm:px-6 md:pb-12 md:pt-8';

  return (
    <div className="relative min-h-dvh bg-[var(--bg-deep)] text-[#F5EFE0] transition-colors duration-300">
      <BatikBackground variant={bgVariant} />

      {/* Compact single-row Top Bar (52px high) */}
      <header className="sticky top-0 z-30 h-[52px] border-b border-[#D4A446]/25 bg-[var(--bg-deep)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
          {/* Zone 1: Wordmark */}
          <button
            type="button"
            onClick={() => navigate('HOME')}
            className="font-display text-lg font-semibold tracking-tight text-[#EAC77A] transition-colors hover:text-[#F5EFE0] whitespace-nowrap shrink-0"
          >
            {t(lang, 'brand')}
          </button>

          {/* Zone 2: 5 concise desktop navigation links */}
          <nav
            className="hidden items-center gap-6 text-sm font-medium md:flex"
            aria-label="Primary navigation"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`min-h-[40px] border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  screen === item.id
                    ? 'border-[#D4A446] text-[#F5EFE0]'
                    : 'border-transparent text-[#C8BEAB] hover:text-[#F5EFE0]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Language, Web Audio & Settings controls */}
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={
                lang === 'en' ? 'Switch language to Bahasa Indonesia' : 'Ganti bahasa ke English'
              }
              className="flex h-11 min-w-[40px] items-center justify-center rounded-lg px-2 text-xs font-semibold text-[#EAC77A] transition-colors hover:bg-white/5 hover:text-[#F5EFE0] whitespace-nowrap"
            >
              {lang === 'en' ? 'ID' : 'EN'}
            </button>
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={progress.musicEnabled ? t(lang, 'musicOn') : t(lang, 'musicOff')}
              aria-pressed={progress.musicEnabled}
              className={`flex h-11 w-10 items-center justify-center rounded-lg transition-colors hover:bg-white/5 ${
                progress.musicEnabled ? 'text-[#EAC77A]' : 'text-[#7F8AA0]'
              }`}
            >
              <Music className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={progress.soundEnabled ? t(lang, 'soundOn') : t(lang, 'soundOff')}
              aria-pressed={progress.soundEnabled}
              className={`flex h-11 w-10 items-center justify-center rounded-lg transition-colors hover:bg-white/5 ${
                progress.soundEnabled ? 'text-[#C8BEAB] hover:text-[#EAC77A]' : 'text-[#7F8AA0]'
              }`}
            >
              {progress.soundEnabled ? (
                <Volume2 className="h-5 w-5" />
              ) : (
                <VolumeX className="h-5 w-5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('SETTINGS')}
              aria-label={lang === 'id' ? 'Pengaturan & Tema' : 'Settings & Skins'}
              className={`flex h-11 w-10 items-center justify-center rounded-lg transition-colors hover:bg-white/5 ${
                screen === 'SETTINGS' ? 'text-[#EAC77A]' : 'text-[#C8BEAB] hover:text-[#EAC77A]'
              }`}
            >
              <Settings className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Daily Streak Milestone Toast Banner */}
      {streakBanner && (
        <div className="relative z-20 mx-auto max-w-5xl px-4 pt-3 sm:px-6">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EAC77A]/60 bg-[#2A1F12]/90 px-4 py-2.5 text-xs font-semibold text-[#F6DA93] sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <BatikFlameIcon className="h-5 w-5 shrink-0" />
              {t(lang, 'streakMilestoneBanner', {
                days: streakBanner.days,
                xp: streakBanner.xpBonus,
                koin: streakBanner.koinBonus,
              })}
            </span>
            <button
              type="button"
              onClick={dismissStreakBanner}
              aria-label={t(lang, 'dismiss')}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#F6DA93] hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Active Screen */}
      <main className="relative z-10">
        {screen === 'HOME' && (
          <HomeScreen
            progress={progress}
            seasonalEvent={seasonalEvent}
            onStartQuiz={startStandardQuiz}
            onStartVaried={startVariedQuiz}
            onStartDaily={startDailyQuiz}
            onNavigate={navigate}
          />
        )}

        {screen === 'MAP' && (
          <MapScreen progress={progress} onStartRegionQuiz={startRegionQuiz} />
        )}

        {screen === 'MUSEUM' && <MuseumScreen progress={progress} />}

        {screen === 'SHOP' && (
          <ShopScreen progress={progress} onBuyPowerUp={buyPowerUp} />
        )}

        {screen === 'MINIGAME' && (
          <SusunBatikScreen
            progress={progress}
            onTapSound={audio.tap}
            onSuccessSound={audio.correct}
            onTickSound={audio.tick}
            onFinishRun={finishBatikMiniGame}
            onGoHome={() => navigate('HOME')}
          />
        )}

        {screen === 'STORY' && (
          <div className={subpageWrap}>
            <StoryScreen
              progress={progress}
              language={lang}
              onCompleteChapter={completeStoryChapter}
              onSoundCorrect={() => audio.correct(1)}
              onSoundWrong={audio.wrong}
              onSoundTap={audio.tap}
              onBack={() => navigate('HOME')}
            />
          </div>
        )}

        {screen === 'AVATAR' && (
          <div className={subpageWrap}>
            <AvatarScreen
              progress={progress}
              language={lang}
              onEquip={equipAvatarItem}
              onBack={() => navigate('HOME')}
            />
          </div>
        )}

        {screen === 'DUEL' && (
          <div className={subpageWrap}>
            <DuelScreen
              language={lang}
              onSoundCorrect={() => audio.correct(1)}
              onSoundWrong={audio.wrong}
              onSoundTick={audio.tick}
              onSoundVictory={audio.levelUp}
              onSoundTap={audio.tap}
              onBack={() => navigate('HOME')}
            />
          </div>
        )}

        {screen === 'MUSIC_GAME' && (
          <div className={subpageWrap}>
            <VirtualInstrumentScreen
              progress={progress}
              language={lang}
              onPlayNote={audio.playNote}
              onSoundWrong={audio.wrong}
              onFinishChallenge={finishMusicMiniGame}
              onBack={() => navigate('HOME')}
            />
          </div>
        )}

        {screen === 'NOTEBOOK' && (
          <div className={subpageWrap}>
            <NotebookScreen
              progress={progress}
              language={lang}
              onReview={recordNotebookReview}
              onRemove={removeNotebookItem}
              onSoundCorrect={() => audio.correct(1)}
              onSoundWrong={audio.wrong}
              onSoundTap={audio.tap}
              onBack={() => navigate('HOME')}
            />
          </div>
        )}

        {screen === 'STATS' && (
          <div className={subpageWrap}>
            <StatsScreen
              progress={progress}
              language={lang}
              onSelectTitle={selectTitle}
              onBack={() => navigate('HOME')}
            />
          </div>
        )}

        {screen === 'SETTINGS' && (
          <div className={subpageWrap}>
            <SettingsScreen
              progress={progress}
              language={lang}
              seasonalEvent={seasonalEvent}
              onSetThemeSkin={setThemeSkin}
              onToggleSound={toggleSound}
              onToggleMusic={toggleMusic}
              onToggleSpeech={toggleSpeech}
              onSetLanguage={setLanguage}
              onExportSave={exportSave}
              onImportSave={importSave}
              onResetProgress={resetAllProgress}
              onBack={() => navigate('HOME')}
            />
          </div>
        )}

        {screen === 'BADGES' && (
          <BadgesScreen progress={progress} onResetProgress={resetAllProgress} />
        )}

        {screen === 'QUIZ' && activeQuiz && (
          <QuizScreen
            key={quizKey}
            config={activeQuiz}
            inventory={progress.inventory}
            language={lang}
            speechEnabled={progress.speechEnabled}
            onConsumePowerUp={consumePowerUp}
            onPlaySample={audio.playSample}
            onCorrectSound={audio.correct}
            onWrongSound={audio.wrong}
            onTickSound={audio.tick}
            onExit={() => navigate('HOME')}
            onFinish={finishQuiz}
          />
        )}

        {screen === 'RESULTS' && lastResult && (
          <ResultScreen
            result={lastResult}
            totalUnlockedBadges={unlockedBadgesCount}
            language={lang}
            speechEnabled={progress.speechEnabled}
            onPlayAgain={replayLastQuiz}
            onGoHome={() => navigate('HOME')}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar (56px, hidden during active quiz/results) */}
      {showBottomNav && (
        <nav
          aria-label="Mobile navigation"
          className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#D4A446]/25 bg-[var(--bg-deep)]/95 backdrop-blur-md pb-safe md:hidden"
        >
          <div className="grid h-14 grid-cols-5 items-center">
            {navItems.map((item) => {
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                    active ? 'text-[#EAC77A]' : 'text-[#978E7D]'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Offline Status Toast */}
      <OfflineIndicator language={lang} />

      {/* Celebratory Badge Unlock Pop-up */}
      <BadgePopup
        badge={badgeQueue[0] ?? null}
        remainingCount={Math.max(0, badgeQueue.length - 1)}
        language={lang}
        onDismiss={dismissCurrentBadge}
      />
    </div>
  );
}
