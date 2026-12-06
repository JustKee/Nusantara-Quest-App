import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock, X } from 'lucide-react';
import { CATEGORY_MAP, QUESTIONS } from '../data/questions';
import { RARE_CARDS } from '../data/rareCards';
import { t } from '../data/i18n';
import { CategoryId, PlayerProgress, Question, RareCardDefinition } from '../types';
import { BatikDivider, CategoryIcon, OrnateFrame, RareArtifactGlyph } from '../components/BatikDecor';

type MuseumFilter = 'all' | 'unlocked' | 'locked' | 'rare';

interface MuseumScreenProps {
  progress: PlayerProgress;
}

export function MuseumScreen({ progress }: MuseumScreenProps) {
  const lang = progress.language;
  const [filter, setFilter] = useState<MuseumFilter>('all');
  const [catFilter, setCatFilter] = useState<CategoryId | 'all'>('all');
  const [selectedCard, setSelectedCard] = useState<Question | null>(null);
  const [selectedRare, setSelectedRare] = useState<RareCardDefinition | null>(null);

  const unlockedCardCount = Object.keys(progress.unlockedCards).length;
  const unlockedRareCount = Object.keys(progress.unlockedRareCards).length;
  const totalItems = QUESTIONS.length + RARE_CARDS.length;
  const totalUnlocked = unlockedCardCount + unlockedRareCount;
  const completionPct = Math.round((totalUnlocked / totalItems) * 100);

  const visibleRare = RARE_CARDS.filter((rc) => {
    const isUnlocked = Boolean(progress.unlockedRareCards[rc.id]);
    if (filter === 'unlocked') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  const visibleStandard =
    filter === 'rare'
      ? []
      : QUESTIONS.filter((q) => {
          const isUnlocked = Boolean(progress.unlockedCards[q.id]);
          if (filter === 'unlocked' && !isUnlocked) return false;
          if (filter === 'locked' && isUnlocked) return false;
          if (catFilter !== 'all' && q.category !== catFilter) return false;
          return true;
        });

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 pb-24 pt-6 sm:px-6 md:pb-12 md:pt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.12em] text-[#EAC77A]">
            {t(lang, 'museumKicker')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#F5EFE0]">
            {t(lang, 'museumHeading')}
          </h1>
          <p className="mt-1 max-w-xl text-sm text-[#C8BEAB]">
            {t(lang, 'museumSubtitle')}
          </p>
        </div>

        <div className="w-full sm:w-64">
          <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
            <span className="text-[#C8BEAB]">{t(lang, 'completion')}</span>
            <span className="text-[#EAC77A]">
              {totalUnlocked}/{totalItems} ({completionPct}%)
            </span>
          </div>
          <div
            className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#101A30] ring-1 ring-[#D4A446]/30"
            role="progressbar"
            aria-valuenow={totalUnlocked}
            aria-valuemin={0}
            aria-valuemax={totalItems}
          >
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: Math.max(0.01, completionPct / 100) }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'left' }}
              className="h-full w-full rounded-full bg-gradient-to-r from-[#B8842B] via-[#D4A446] to-[#F2D58E]"
            />
          </div>
        </div>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 rounded-xl border border-[#D4A446]/25 bg-[#142038] p-1"
          role="tablist"
          aria-label="Filter collection"
        >
          {(
            [
              { id: 'all', label: t(lang, 'filterAll') },
              { id: 'unlocked', label: `${t(lang, 'filterUnlocked')} (${totalUnlocked})` },
              { id: 'locked', label: t(lang, 'filterLocked') },
              { id: 'rare', label: `${t(lang, 'filterRare')} (${unlockedRareCount}/${RARE_CARDS.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                filter === tab.id
                  ? 'bg-[#9B2030] text-[#F5EFE0]'
                  : 'text-[#C8BEAB] hover:text-[#F5EFE0]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filter !== 'rare' && (
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#273A60] bg-[#101A30] p-1">
            {(['all', 'food', 'clothing', 'instruments', 'dance'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  catFilter === cat
                    ? 'bg-[#1F3358] text-[#EAC77A]'
                    : 'text-[#978E7D] hover:text-[#F5EFE0]'
                }`}
              >
                {cat === 'all'
                  ? t(lang, 'filterAll')
                  : lang === 'id'
                  ? CATEGORY_MAP[cat].indonesianName
                  : CATEGORY_MAP[cat].name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Rare Golden Shimmer Artifacts */}
      {visibleRare.length > 0 && (catFilter === 'all' || filter === 'rare') && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#EAC77A]">
            {t(lang, 'rareArtifacts')}
          </h2>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleRare.map((rc) => {
              const unlocked = Boolean(progress.unlockedRareCards[rc.id]);
              return (
                <button
                  key={rc.id}
                  type="button"
                  onClick={() => setSelectedRare(rc)}
                  className={`relative overflow-hidden rounded-2xl border p-4 text-left transition-all ${
                    unlocked
                      ? 'rare-card-shimmer border-[#EAC77A] bg-gradient-to-br from-[#2B2012] via-[#1B1A2F] to-[#142038] hover:-translate-y-0.5'
                      : 'border-[#2D4066] bg-[#111B30]/80 hover:border-[#D4A446]/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${
                        unlocked
                          ? 'border-[#EAC77A] bg-[#9B2030]/40 text-[#F6DA93]'
                          : 'border-[#2D4066] bg-[#0D1526] text-[#5B6B8A]'
                      }`}
                    >
                      <RareArtifactGlyph glyph={rc.glyph} className="h-7 w-7" />
                    </div>
                    {!unlocked && <Lock className="h-4 w-4 text-[#6B768C]" />}
                  </div>

                  <p className="mt-3 text-[11px] font-medium text-[#EAC77A]">
                    {unlocked ? `${t(lang, 'filterRare')} · ${rc.region}` : t(lang, 'filterLocked')}
                  </p>
                  <h3
                    className={`mt-0.5 font-display text-lg font-semibold ${
                      unlocked ? 'text-[#F5EFE0]' : 'text-[#978E7D]'
                    }`}
                  >
                    {lang === 'id' ? rc.titleId : rc.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#C8BEAB]">
                    {unlocked
                      ? lang === 'id'
                        ? rc.descriptionId
                        : rc.description
                      : lang === 'id'
                      ? rc.requirementId
                      : rc.requirement}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Standard Collectible Cultural Cards */}
      {filter !== 'rare' && (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-[#F5EFE0]">
              {t(lang, 'standardCards')}
            </h2>
            <span className="text-xs text-[#978E7D]">{t(lang, 'tapToInspect')}</span>
          </div>

          {visibleStandard.length === 0 ? (
            <div className="rounded-2xl border border-[#273A60] bg-[#142038]/75 px-6 py-10 text-center text-sm text-[#C8BEAB]">
              {lang === 'id'
                ? 'Belum ada kartu pada filter ini.'
                : 'No cultural cards match this filter yet.'}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {visibleStandard.map((q) => {
                const unlocked = Boolean(progress.unlockedCards[q.id]);
                const catMeta = CATEGORY_MAP[q.category];
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => unlocked && setSelectedCard(q)}
                    aria-disabled={!unlocked}
                    className={`flex min-h-[126px] flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                      unlocked
                        ? 'border-[#D4A446]/45 bg-[#142038]/95 hover:-translate-y-0.5 hover:border-[#EAC77A]'
                        : 'cursor-default border-[#202F4D] bg-[#0F192D]/75'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                          unlocked
                            ? 'border-[#D4A446]/45 bg-[#0D1526] text-[#EAC77A]'
                            : 'border-[#273A60] bg-[#0B1221] text-[#4E5E7C]'
                        }`}
                      >
                        <CategoryIcon category={q.category} className="h-5 w-5" />
                      </span>
                      {!unlocked && <Lock className="h-3.5 w-3.5 text-[#53627E]" />}
                    </div>

                    <div className="mt-3">
                      <p
                        className={`line-clamp-1 font-display text-sm font-semibold ${
                          unlocked ? 'text-[#F5EFE0]' : 'text-[#6E7A91]'
                        }`}
                      >
                        {unlocked ? q.cardTitle : '???'}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[#978E7D]">
                        {lang === 'id' ? catMeta.indonesianName : catMeta.name} · {q.region}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Inspect Standard Card Modal */}
      <AnimatePresence>
        {selectedCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#070C17]/80 p-5 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            onClick={() => setSelectedCard(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <OrnateFrame innerClassName="p-6">
                <button
                  type="button"
                  onClick={() => setSelectedCard(null)}
                  aria-label={t(lang, 'close')}
                  className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-lg text-[#C8BEAB] hover:bg-white/5 hover:text-[#F5EFE0]"
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D4A446]/60 bg-[#0D1526] text-[#EAC77A]">
                  <CategoryIcon category={selectedCard.category} className="h-8 w-8" />
                </div>

                <p className="mt-4 text-xs font-medium text-[#EAC77A]">
                  {lang === 'id'
                    ? CATEGORY_MAP[selectedCard.category].indonesianName
                    : CATEGORY_MAP[selectedCard.category].name}{' '}
                  · {selectedCard.region}
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#F5EFE0]">
                  {selectedCard.cardTitle}
                </h3>

                <BatikDivider className="my-4" />

                <p className="text-sm leading-relaxed text-[#E7E0D2]">
                  {selectedCard.funFact}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedCard(null)}
                  className="mt-6 min-h-[44px] w-full rounded-xl bg-[#9B2030] px-4 py-2.5 text-sm font-semibold text-[#F5EFE0] hover:bg-[#B02638]"
                >
                  {t(lang, 'close')}
                </button>
              </OrnateFrame>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inspect Rare Card Modal */}
      <AnimatePresence>
        {selectedRare && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#070C17]/80 p-5 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            onClick={() => setSelectedRare(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <OrnateFrame
                className={progress.unlockedRareCards[selectedRare.id] ? 'rare-card-shimmer overflow-hidden' : ''}
                innerClassName="p-6 text-center"
              >
                <button
                  type="button"
                  onClick={() => setSelectedRare(null)}
                  aria-label={t(lang, 'close')}
                  className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-lg text-[#C8BEAB] hover:bg-white/5 hover:text-[#F5EFE0]"
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#EAC77A] bg-gradient-to-br from-[#9B2030] to-[#1A2946] text-[#F6DA93]">
                  <RareArtifactGlyph glyph={selectedRare.glyph} className="h-8 w-8" />
                </div>

                <p className="mt-4 text-xs font-semibold tracking-[0.12em] text-[#EAC77A]">
                  {t(lang, 'filterRare')} · {selectedRare.region}
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#F5EFE0]">
                  {lang === 'id' ? selectedRare.titleId : selectedRare.title}
                </h3>

                <BatikDivider className="my-4" />

                {progress.unlockedRareCards[selectedRare.id] ? (
                  <p className="text-sm leading-relaxed text-[#E7E0D2]">
                    {lang === 'id' ? selectedRare.descriptionId : selectedRare.description}
                  </p>
                ) : (
                  <p className="text-sm leading-relaxed text-[#C8BEAB]">
                    {lang === 'id' ? selectedRare.requirementId : selectedRare.requirement}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedRare(null)}
                  className="mt-6 min-h-[44px] w-full rounded-xl bg-[#9B2030] px-4 py-2.5 text-sm font-semibold text-[#F5EFE0] hover:bg-[#B02638]"
                >
                  {t(lang, 'close')}
                </button>
              </OrnateFrame>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
