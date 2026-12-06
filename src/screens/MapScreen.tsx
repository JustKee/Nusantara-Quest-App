import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Lock, Play } from 'lucide-react';
import { REGIONS, REGION_MAP, REGION_QUEST_LENGTH, REGION_STAMP_PASS_SCORE } from '../data/regions';
import { QUESTIONS } from '../data/questions';
import { t } from '../data/i18n';
import { PlayerProgress, RegionId } from '../types';
import { getLevelInfo } from '../utils/storage';
import { IndonesiaMapSvg } from '../components/IndonesiaMapSvg';
import { KoinIcon, OrnateFrame, StampSeal } from '../components/BatikDecor';

interface MapScreenProps {
  progress: PlayerProgress;
  onStartRegionQuiz: (regionId: RegionId) => void;
}

export function MapScreen({ progress, onStartRegionQuiz }: MapScreenProps) {
  const lang = progress.language;
  const levelInfo = getLevelInfo(progress.xp);
  const [selectedId, setSelectedId] = useState<RegionId>('sumatra');

  const selected = REGION_MAP[selectedId];
  const isUnlocked = levelInfo.level >= selected.unlockLevel;
  const stamp = progress.regionStamps[selected.id];
  const stampsEarned = Object.keys(progress.regionStamps).length;
  const regionQuestionCount = QUESTIONS.filter((q) => q.regionId === selected.id).length;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 pb-24 pt-6 sm:px-6 md:pb-12 md:pt-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.12em] text-[#EAC77A]">
            {t(lang, 'mapKicker')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#F5EFE0]">
            {t(lang, 'mapHeading')}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#C8BEAB]">
            {t(lang, 'mapSubtitle')}
          </p>
        </div>
        <p className="text-sm font-semibold text-[#EAC77A] tabular-nums whitespace-nowrap shrink-0">
          {stampsEarned} / {REGIONS.length} {t(lang, 'stampsEarned')} · {t(lang, 'level')}{' '}
          {levelInfo.level}
        </p>
      </div>

      {/* Stylized Interactive SVG Map of Indonesia */}
      <IndonesiaMapSvg
        playerLevel={levelInfo.level}
        selectedRegion={selectedId}
        stamps={progress.regionStamps}
        language={lang}
        onSelectRegion={setSelectedId}
      />

      {/* Selected Island Detail Panel */}
      <motion.div
        key={selected.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        <OrnateFrame
          accent={stamp ? 'crimson' : 'gold'}
          innerClassName="p-5 sm:p-6"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <StampSeal
                earned={Boolean(stamp)}
                label={lang === 'id' ? selected.stampTitleId : selected.stampTitle}
              />
              <div>
                <p className="text-xs font-medium text-[#EAC77A]">
                  {stamp
                    ? `${t(lang, 'stamped')} · ${lang === 'id' ? selected.stampTitleId : selected.stampTitle}`
                    : isUnlocked
                    ? `${t(lang, 'unlocked')} · ${REGION_QUEST_LENGTH} ${lang === 'id' ? 'soal' : 'questions'} (${regionQuestionCount} ${lang === 'id' ? 'bank soal' : 'in pool'})`
                    : `${t(lang, 'unlocksAtLevel')} ${selected.unlockLevel}`}
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#F5EFE0]">
                  {lang === 'id' ? selected.nameId : selected.name}
                </h2>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#C8BEAB]">
                  {lang === 'id' ? selected.descriptionId : selected.description}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#C8BEAB] tabular-nums">
                  <span>
                    {t(lang, 'reward')}:{' '}
                    <strong className="text-[#EAC77A]">+{selected.rewardXp} XP</strong>
                  </span>
                  <span aria-hidden="true" className="text-[#D4A446]/45">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#EAC77A]">
                    <KoinIcon className="h-3.5 w-3.5" />+{selected.rewardKoin} {t(lang, 'koin')}
                  </span>
                  <span aria-hidden="true" className="text-[#D4A446]/45">·</span>
                  <span>
                    {stamp
                      ? `${t(lang, 'best')} ${stamp.bestScore}/${REGION_QUEST_LENGTH}`
                      : `${lang === 'id' ? 'Lulus' : 'Pass'}: ${REGION_STAMP_PASS_SCORE}/${REGION_QUEST_LENGTH}`}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!isUnlocked}
              onClick={() => onStartRegionQuiz(selected.id)}
              className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all whitespace-nowrap shrink-0 sm:w-auto ${
                isUnlocked
                  ? 'bg-[#9B2030] text-[#F5EFE0] hover:bg-[#B02638] active:scale-[0.98]'
                  : 'cursor-not-allowed border border-[#2D4066] bg-[#101A30] text-[#7F8AA0]'
              }`}
            >
              {isUnlocked ? (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  {stamp ? t(lang, 'replayRegionQuest') : t(lang, 'startRegionQuest')}
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  {t(lang, 'level')} {selected.unlockLevel}
                </>
              )}
            </button>
          </div>
        </OrnateFrame>
      </motion.div>

      {/* Touch-friendly 7-Island Directory Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {REGIONS.map((region) => {
          const unlocked = levelInfo.level >= region.unlockLevel;
          const earned = progress.regionStamps[region.id];
          const active = region.id === selectedId;

          return (
            <button
              key={region.id}
              type="button"
              onClick={() => setSelectedId(region.id)}
              className={`flex min-h-[72px] items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                active
                  ? 'border-[#EAC77A] bg-[#1A2946]'
                  : earned
                  ? 'border-[#D4A446]/40 bg-[#142038]/95 hover:border-[#EAC77A]/70'
                  : unlocked
                  ? 'border-[#2D4066] bg-[#142038]/80 hover:border-[#D4A446]/50'
                  : 'border-[#202F4D] bg-[#101A30]/70 opacity-75'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <StampSeal
                  earned={Boolean(earned)}
                  label={region.stampTitle}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-semibold text-[#F5EFE0]">
                    {lang === 'id' ? region.nameId : region.name}
                  </p>
                  <p className="truncate text-xs text-[#C8BEAB] tabular-nums">
                    {earned
                      ? `${earned.bestScore}/${REGION_QUEST_LENGTH} · ${lang === 'id' ? region.stampTitleId : region.stampTitle}`
                      : unlocked
                      ? `${REGION_QUEST_LENGTH} ${lang === 'id' ? 'soal siap' : 'questions ready'}`
                      : `${t(lang, 'unlocksAtLevel')} ${region.unlockLevel}`}
                  </p>
                </div>
              </div>

              <span className="shrink-0">
                {earned ? (
                  <Check className="h-4 w-4 text-[#6EE7B7]" />
                ) : !unlocked ? (
                  <Lock className="h-4 w-4 text-[#7F8AA0]" />
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
