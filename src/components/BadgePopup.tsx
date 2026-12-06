import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { BadgeDefinition, Language } from '../types';
import { t } from '../data/i18n';
import { BadgeMedallion, BatikDivider, KoinIcon, OrnateFrame } from './BatikDecor';

interface BadgePopupProps {
  badge: BadgeDefinition | null;
  remainingCount: number;
  language: Language;
  onDismiss: () => void;
}

export function BadgePopup({ badge, remainingCount, language, onDismiss }: BadgePopupProps) {
  return (
    <AnimatePresence>
      {badge && (
        <motion.div
          key="badge-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#070C17]/80 p-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="badge-popup-title"
          onClick={onDismiss}
        >
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, scale: 0.88, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <OrnateFrame className="overflow-hidden" innerClassName="p-6 text-center">
              <button
                type="button"
                onClick={onDismiss}
                aria-label={t(language, 'close')}
                className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-lg text-[#C8BEAB] transition-colors hover:bg-white/5 hover:text-[#F5EFE0]"
              >
                <X className="h-5 w-5" />
              </button>

              <p className="text-xs font-medium tracking-[0.14em] text-[#EAC77A]">
                {t(language, 'badgeUnlocked')}
              </p>

              <div className="my-5 flex justify-center">
                <motion.div
                  initial={{ rotate: -10, scale: 0.8 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ delay: 0.08, type: 'spring', stiffness: 320, damping: 20 }}
                >
                  <BadgeMedallion icon={badge.icon} unlocked size="lg" />
                </motion.div>
              </div>

              <h2
                id="badge-popup-title"
                className="font-display text-2xl font-semibold text-[#F5EFE0]"
              >
                {language === 'id' ? badge.titleId : badge.title}
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-[#C8BEAB]">
                {language === 'id' ? badge.descriptionId : badge.description}
              </p>

              <BatikDivider className="my-4" />

              <div className="flex items-center justify-center gap-3 text-sm font-semibold text-[#EAC77A] tabular-nums">
                <span>+{badge.xpBonus} XP</span>
                <span aria-hidden="true" className="text-[#D4A446]/45">·</span>
                <span className="inline-flex items-center gap-1">
                  <KoinIcon className="h-4 w-4" />+{badge.koinBonus} {t(language, 'koin')}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#978E7D]">
                {language === 'id' ? badge.requirementId : badge.requirement}
              </p>

              <button
                type="button"
                onClick={onDismiss}
                className="mt-6 flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#9B2030] px-5 py-2.5 text-sm font-semibold text-[#F5EFE0] transition-colors hover:bg-[#B02638] active:scale-[0.98]"
              >
                {remainingCount > 0
                  ? `${t(language, 'nextBadge')} (${remainingCount} ${t(language, 'more')})`
                  : t(language, 'collectBadge')}
              </button>
            </OrnateFrame>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
