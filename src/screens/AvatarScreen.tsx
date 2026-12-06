import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Info, Lock, MapPin } from 'lucide-react';
import { AvatarItem, AvatarSlot, Language, PlayerProgress } from '../types';
import { AVATAR_ITEMS, isAvatarItemUnlocked } from '../data/avatar';
import { BADGES } from '../data/badges';
import { getTitleById } from '../data/titles';
import { getLevelInfo } from '../utils/storage';
import { OrnateFrame } from '../components/BatikDecor';
import { WayangAvatar } from '../components/WayangAvatar';

interface AvatarScreenProps {
  progress: PlayerProgress;
  language: Language;
  onEquip: (slot: AvatarSlot, itemId: string) => void;
  onBack: () => void;
}

const SLOTS: Array<{ id: AvatarSlot; en: string; idLabel: string }> = [
  { id: 'headpiece', en: 'Headpiece', idLabel: 'Penutup Kepala' },
  { id: 'clothing', en: 'Clothing', idLabel: 'Busana' },
  { id: 'accessory', en: 'Accessory', idLabel: 'Aksesori' },
];

export function AvatarScreen({ progress, language, onEquip, onBack }: AvatarScreenProps) {
  const isId = language === 'id';
  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);
  const [activeSlot, setActiveSlot] = useState<AvatarSlot>('headpiece');
  const [inspectedId, setInspectedId] = useState<string>(progress.avatar.headpiece);

  const slotItems = useMemo(
    () => AVATAR_ITEMS.filter((item) => item.slot === activeSlot),
    [activeSlot]
  );

  const inspectedItem: AvatarItem = useMemo(
    () =>
      AVATAR_ITEMS.find((i) => i.id === inspectedId) ??
      AVATAR_ITEMS.find((i) => i.id === progress.avatar[activeSlot]) ??
      slotItems[0],
    [inspectedId, progress.avatar, activeSlot, slotItems]
  );

  const totalUnlocked = useMemo(
    () => AVATAR_ITEMS.filter((i) => isAvatarItemUnlocked(i, progress, levelInfo.level)).length,
    [progress, levelInfo.level]
  );

  const equippedTitle = getTitleById(progress.selectedTitleId);

  const getUnlockRequirementText = (item: AvatarItem) => {
    if (item.unlockType === 'free') return isId ? 'Gratis' : 'Starter item';
    if (item.unlockType === 'level') {
      return isId ? `Capai Level ${item.unlockLevel}` : `Reach Level ${item.unlockLevel}`;
    }
    if (item.unlockType === 'badge' && item.unlockBadgeId) {
      const b = BADGES.find((x) => x.id === item.unlockBadgeId);
      const bName = b ? (isId ? b.titleId : b.title) : item.unlockBadgeId;
      return isId ? `Lencana: ${bName}` : `Badge: ${bName}`;
    }
    return '';
  };

  const handleSelectSlot = (slot: AvatarSlot) => {
    setActiveSlot(slot);
    setInspectedId(progress.avatar[slot]);
  };

  const handleItemPress = (item: AvatarItem, unlocked: boolean) => {
    setInspectedId(item.id);
    if (unlocked) {
      onEquip(item.slot, item.id);
    }
  };

  const previewAvatar = useMemo(
    () => ({
      ...progress.avatar,
      [inspectedItem.slot]: inspectedItem.id,
    }),
    [progress.avatar, inspectedItem]
  );

  const inspectedUnlocked = isAvatarItemUnlocked(inspectedItem, progress, levelInfo.level);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4A446]/30 bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[#EAC77A] hover:border-[#EAC77A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isId ? 'Beranda' : 'Home'}</span>
        </button>
        <span className="text-xs font-medium text-[#C8BEAB] tabular-nums">
          {totalUnlocked}/{AVATAR_ITEMS.length} {isId ? 'Kostum Terbuka' : 'Unlocked'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Live Preview & Origin Card */}
        <div className="space-y-4 lg:col-span-5">
          <OrnateFrame innerClassName="p-6 flex flex-col items-center text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EAC77A]">
              {isId ? 'Avatar Wayang & Kostum' : 'Wayang Avatar & Costumes'}
            </p>
            <div className="mt-4">
              <WayangAvatar avatar={previewAvatar} size="lg" />
            </div>
            <p className="font-display mt-4 text-xl font-bold text-[#F5EFE0]">
              {isId ? equippedTitle.nameId : equippedTitle.nameEn}
            </p>
            <p className="mt-1 text-xs text-[#C8BEAB] tabular-nums">
              Level {levelInfo.level} · {isId ? levelInfo.titleId : levelInfo.title}
            </p>
            {!inspectedUnlocked && (
              <p className="mt-2 text-xs font-medium text-amber-300">
                {isId ? 'Pratinjau terkunci — ' : 'Locked preview — '}
                {getUnlockRequirementText(inspectedItem)}
              </p>
            )}
          </OrnateFrame>

          {/* Origin Info Card */}
          <div className="rounded-2xl border border-[#D4A446]/35 bg-[var(--bg-surface)]/95 p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EAC77A]">
                  <Info className="h-3.5 w-3.5" />
                  {isId ? 'Asal Usul Busana' : 'Cultural Origin'}
                </p>
                <h2 className="font-display mt-1 text-lg font-bold text-[#F5EFE0]">
                  {isId ? inspectedItem.nameId : inspectedItem.name}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-[#C8BEAB]">
                <MapPin className="h-3.5 w-3.5 text-[#D4A446]" />
                {inspectedItem.region}
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#E3DAC7]">
              {isId ? inspectedItem.originInfoId : inspectedItem.originInfo}
            </p>
          </div>
        </div>

        {/* Wardrobe Picker */}
        <div className="space-y-4 lg:col-span-7">
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#D4A446]/30 bg-[#0B1221]/80 p-1.5">
            {SLOTS.map((slot) => {
              const active = slot.id === activeSlot;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => handleSelectSlot(slot.id)}
                  className={`min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'skin-accent-btn text-[#F5EFE0]'
                      : 'text-[#C8BEAB] hover:bg-white/5 hover:text-[#F5EFE0]'
                  }`}
                >
                  {isId ? slot.idLabel : slot.en}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {slotItems.map((item) => {
              const unlocked = isAvatarItemUnlocked(item, progress, levelInfo.level);
              const equipped = progress.avatar[item.slot] === item.id;
              const selected = inspectedItem.id === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemPress(item, unlocked)}
                  className={`flex min-h-[82px] flex-col justify-between rounded-2xl border p-4 text-left transition-colors ${
                    equipped
                      ? 'border-[#EAC77A] bg-[var(--bg-elevated)] shadow-[0_0_20px_-10px_rgba(212,164,70,0.65)]'
                      : selected
                      ? 'border-[#D4A446]/70 bg-[var(--bg-surface)]'
                      : unlocked
                      ? 'border-[#D4A446]/25 bg-[var(--bg-surface)]/85 hover:border-[#D4A446]/60'
                      : 'border-[#2B3B5C]/70 bg-[#0E1729]/75 opacity-80 hover:border-[#496294]'
                  }`}
                >
                  <div className="flex w-full items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#F5EFE0]">
                        {isId ? item.nameId : item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#9AA8C5]">{item.region}</p>
                    </div>
                    {equipped ? (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAC77A] text-[#0D1526]">
                        <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                      </span>
                    ) : !unlocked ? (
                      <Lock className="h-4 w-4 shrink-0 text-[#7F8FAE]" />
                    ) : null}
                  </div>
                  <p
                    className={`mt-2.5 text-[11px] font-medium ${
                      equipped
                        ? 'text-[#EAC77A]'
                        : unlocked
                        ? 'text-emerald-300/90'
                        : 'text-[#8A99B8]'
                    }`}
                  >
                    {equipped
                      ? isId
                        ? 'Dipakai'
                        : 'Equipped'
                      : unlocked
                      ? isId
                        ? 'Ketuk untuk memakai'
                        : 'Tap to equip'
                      : getUnlockRequirementText(item)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
