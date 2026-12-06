import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Clock, FastForward, Scissors } from 'lucide-react';
import { POWER_UPS } from '../data/shop';
import { t } from '../data/i18n';
import { PlayerProgress, PowerUpId } from '../types';
import { KoinIcon, OrnateFrame } from '../components/BatikDecor';

interface ShopScreenProps {
  progress: PlayerProgress;
  onBuyPowerUp: (id: PowerUpId) => boolean;
}

export function ShopScreen({ progress, onBuyPowerUp }: ShopScreenProps) {
  const lang = progress.language;
  const [justBought, setJustBought] = useState<PowerUpId | null>(null);

  const handleBuy = (id: PowerUpId) => {
    if (onBuyPowerUp(id)) {
      setJustBought(id);
      window.setTimeout(() => setJustBought((cur) => (cur === id ? null : cur)), 900);
    }
  };

  const renderIcon = (id: PowerUpId) => {
    switch (id) {
      case 'fiftyFifty':
        return <Scissors className="h-6 w-6" />;
      case 'extraTime':
        return <Clock className="h-6 w-6" />;
      case 'skip':
        return <FastForward className="h-6 w-6" />;
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 pb-24 pt-6 sm:px-6 md:pb-12 md:pt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.12em] text-[#EAC77A]">
            {t(lang, 'shopKicker')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#F5EFE0]">
            {t(lang, 'shopHeading')}
          </h1>
          <p className="mt-1 max-w-xl text-sm text-[#C8BEAB]">
            {t(lang, 'shopSubtitle')}
          </p>
        </div>

        <div className="inline-flex items-center gap-2.5 self-start rounded-xl border border-[#D4A446]/45 bg-[#142038] px-4 py-2.5 tabular-nums">
          <KoinIcon className="h-5 w-5" />
          <div>
            <p className="text-[11px] text-[#C8BEAB]">{t(lang, 'yourBalance')}</p>
            <p className="text-base font-bold text-[#EAC77A]">
              {progress.koin.toLocaleString()} {t(lang, 'koin')}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {POWER_UPS.map((item, idx) => {
          const owned = progress.inventory[item.id];
          const isFull = owned >= item.maxInventory;
          const canAfford = progress.koin >= item.cost;
          const boughtNow = justBought === item.id;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.05 }}
            >
              <OrnateFrame className="h-full" innerClassName="flex h-full flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D4A446]/50 bg-[#0D1526] text-[#EAC77A]">
                      {renderIcon(item.id)}
                    </div>
                    <span className="text-xs font-semibold text-[#C8BEAB] tabular-nums">
                      {t(lang, 'owned')}: <strong className="text-[#F5EFE0]">{owned}</strong>/{item.maxInventory}
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-xl font-semibold text-[#F5EFE0]">
                    {lang === 'id' ? item.nameId : item.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#C8BEAB]">
                    {lang === 'id' ? item.descriptionId : item.description}
                  </p>

                  {/* Inventory slots bar */}
                  <div className="mt-4 flex gap-1.5" aria-hidden="true">
                    {Array.from({ length: item.maxInventory }).map((_, slot) => (
                      <span
                        key={slot}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                          slot < owned ? 'bg-[#D4A446]' : 'bg-[#202F4D]'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isFull || !canAfford}
                  onClick={() => handleBuy(item.id)}
                  className={`mt-5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all tabular-nums ${
                    boughtNow
                      ? 'bg-[#1D6F4A] text-[#F5EFE0]'
                      : isFull || !canAfford
                      ? 'cursor-not-allowed border border-[#273A60] bg-[#101A30] text-[#7F8AA0]'
                      : 'bg-[#9B2030] text-[#F5EFE0] hover:bg-[#B02638] active:scale-[0.98]'
                  }`}
                >
                  {boughtNow ? (
                    <>
                      <Check className="h-4 w-4" />
                      +1 {item.shortLabel}
                    </>
                  ) : isFull ? (
                    t(lang, 'maxReached')
                  ) : !canAfford ? (
                    `${t(lang, 'notEnoughKoin')} (${item.cost})`
                  ) : (
                    <>
                      {t(lang, 'buy')} · <KoinIcon className="h-4 w-4" /> {item.cost}
                    </>
                  )}
                </button>
              </OrnateFrame>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
