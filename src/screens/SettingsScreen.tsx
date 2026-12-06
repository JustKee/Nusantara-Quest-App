import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Download,
  Globe,
  Lock,
  Music,
  Palette,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language, PlayerProgress, SeasonalEventInfo, ThemeSkinId } from '../types';
import { THEME_SKINS } from '../data/themes';
import { getLevelInfo } from '../utils/storage';
import { isSpeechSupported } from '../utils/speech';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { OrnateFrame } from '../components/BatikDecor';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface SettingsScreenProps {
  progress: PlayerProgress;
  language: Language;
  seasonalEvent: SeasonalEventInfo | null;
  onSetThemeSkin: (skin: ThemeSkinId) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onToggleSpeech: () => void;
  onSetLanguage: (lang: Language) => void;
  onExportSave: () => void;
  onImportSave: (jsonText: string) => boolean;
  onResetProgress: () => void;
  onBack: () => void;
}

export function SettingsScreen({
  progress,
  language,
  seasonalEvent,
  onSetThemeSkin,
  onToggleSound,
  onToggleMusic,
  onToggleSpeech,
  onSetLanguage,
  onExportSave,
  onImportSave,
  onResetProgress,
  onBack,
}: SettingsScreenProps) {
  const isId = language === 'id';
  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);
  const speechSupported = isSpeechSupported();
  const { isInstalled } = usePWAInstall();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const ok = onImportSave(text);
      setStatusMsg(
        ok
          ? {
              ok: true,
              text: isId
                ? 'Progres berhasil diimpor!'
                : 'Save file imported successfully!',
            }
          : {
              ok: false,
              text: isId
                ? 'File JSON tidak valid. Pastikan berasal dari Nusantara Quest.'
                : 'Invalid JSON file. Please choose a Nusantara Quest export.',
            }
      );
    } catch {
      setStatusMsg({
        ok: false,
        text: isId ? 'Gagal membaca file.' : 'Could not read the selected file.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-8">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4A446]/30 bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[#EAC77A] hover:border-[#EAC77A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isId ? 'Beranda' : 'Home'}</span>
        </button>
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C8BEAB]">
          {isId ? 'Pengaturan & Tema' : 'Settings & Skins'}
        </span>
      </div>

      {/* Batik Color Skins */}
      <OrnateFrame innerClassName="p-5 sm:p-6 space-y-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EAC77A]">
            <Palette className="h-3.5 w-3.5" />
            {isId ? 'Tema Warna Batik' : 'Batik Color Skins'}
          </p>
          <p className="mt-1 text-sm text-[#C8BEAB]">
            {isId
              ? 'Buka palet warna tradisional baru seiring kenaikan levelmu.'
              : 'Unlock traditional batik palettes as you level up.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {THEME_SKINS.map((skin) => {
            const unlocked = levelInfo.level >= skin.unlockLevel;
            const active = progress.themeSkin === skin.id;

            return (
              <button
                key={skin.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onSetThemeSkin(skin.id)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#EAC77A] bg-[var(--bg-elevated)] shadow-[0_0_20px_-10px_rgba(212,164,70,0.6)]'
                    : unlocked
                    ? 'border-[#D4A446]/30 bg-[#0D1526]/70 hover:border-[#EAC77A]'
                    : 'cursor-not-allowed border-[#263654] bg-[#0D1526]/45 opacity-65'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {skin.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="h-5 w-5 rounded-full border border-white/25"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {active ? (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EAC77A] text-[#0D1526]">
                      <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                    </span>
                  ) : !unlocked ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8A99B8]">
                      <Lock className="h-3.5 w-3.5" />
                      Lv.{skin.unlockLevel}
                    </span>
                  ) : null}
                </div>
                <p className="font-display mt-3 text-base font-bold text-[#F5EFE0]">
                  {isId ? skin.nameId : skin.name}
                </p>
                <p className="mt-1 text-xs leading-snug text-[#C8BEAB]">
                  {isId ? skin.descriptionId : skin.description}
                </p>
              </button>
            );
          })}
        </div>
      </OrnateFrame>

      {/* Seasonal Events */}
      <div className="rounded-2xl border border-[#D4A446]/35 bg-[var(--bg-surface)]/95 p-5 space-y-3">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EAC77A]">
          <Calendar className="h-3.5 w-3.5" />
          {isId ? 'Perayaan Musiman' : 'Seasonal Events'}
        </p>
        {seasonalEvent ? (
          <div className="rounded-xl border border-[#EAC77A]/60 bg-[#9B2030]/25 p-3.5">
            <p className="text-sm font-bold text-[#EAC77A]">
              {isId ? seasonalEvent.nameId : seasonalEvent.nameEn}
            </p>
            <p className="mt-0.5 text-xs text-[#F5EFE0]">
              {isId ? seasonalEvent.subtitleId : seasonalEvent.subtitleEn}
            </p>
          </div>
        ) : (
          <p className="text-sm text-[#C8BEAB]">
            {isId
              ? 'Bonus +50% XP otomatis aktif berdasarkan tanggal perangkat pada:'
              : '+50% Bonus XP activates automatically on your device date during:'}
          </p>
        )}
        <div className="grid grid-cols-1 gap-2 text-xs text-[#E3DAC7] sm:grid-cols-2">
          <div className="rounded-xl border border-[#D4A446]/20 bg-[#0D1526]/65 px-3.5 py-2.5">
            <strong className="text-[#EAC77A]">17 Aug</strong> ·{' '}
            {isId ? 'Hari Kemerdekaan RI (15–19 Agu)' : 'Independence Day (Aug 15–19)'}
          </div>
          <div className="rounded-xl border border-[#D4A446]/20 bg-[#0D1526]/65 px-3.5 py-2.5">
            <strong className="text-[#EAC77A]">2 Oct</strong> ·{' '}
            {isId ? 'Hari Batik Nasional (1–4 Okt)' : 'National Batik Day (Oct 1–4)'}
          </div>
        </div>
      </div>

      {/* Audio, Speech & Language */}
      <div className="rounded-2xl border border-[#D4A446]/35 bg-[var(--bg-surface)]/95 p-5 space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EAC77A]">
          {isId ? 'Audio, Suara & Bahasa' : 'Audio, Speech & Language'}
        </p>

        <div className="divide-y divide-[#D4A446]/15">
          <div className="flex items-center justify-between gap-3 py-3">
            <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#F5EFE0]">
              {progress.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#EAC77A]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#8A99B8]" />
              )}
              {isId ? 'Efek Suara (SFX)' : 'Sound Effects (SFX)'}
            </span>
            <button
              type="button"
              onClick={onToggleSound}
              className={`min-h-[38px] min-w-[74px] rounded-lg border px-3 text-xs font-bold transition-colors ${
                progress.soundEnabled
                  ? 'border-[#EAC77A] bg-[#9B2030] text-[#F5EFE0]'
                  : 'border-[#344A75] bg-[#0D1526] text-[#8A99B8]'
              }`}
            >
              {progress.soundEnabled ? (isId ? 'Aktif' : 'On') : isId ? 'Mati' : 'Off'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 py-3">
            <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#F5EFE0]">
              <Music className="h-4 w-4 text-[#EAC77A]" />
              {isId ? 'Alunan Gamelan Latar' : 'Soft Gamelan Loop'}
            </span>
            <button
              type="button"
              onClick={onToggleMusic}
              className={`min-h-[38px] min-w-[74px] rounded-lg border px-3 text-xs font-bold transition-colors ${
                progress.musicEnabled
                  ? 'border-[#EAC77A] bg-[#9B2030] text-[#F5EFE0]'
                  : 'border-[#344A75] bg-[#0D1526] text-[#8A99B8]'
              }`}
            >
              {progress.musicEnabled ? (isId ? 'Aktif' : 'On') : isId ? 'Mati' : 'Off'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 py-3">
            <div>
              <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#F5EFE0]">
                <Volume2 className="h-4 w-4 text-[#EAC77A]" />
                {isId ? 'Baca Keras Fakta Budaya' : 'Read-Aloud Fun Facts'}
              </span>
              {!speechSupported && (
                <p className="mt-0.5 text-xs text-[#8A99B8]">
                  {isId
                    ? 'Browser ini belum mendukung Web Speech API.'
                    : 'Web Speech API is not supported in this browser.'}
                </p>
              )}
            </div>
            <button
              type="button"
              disabled={!speechSupported}
              onClick={onToggleSpeech}
              className={`min-h-[38px] min-w-[74px] rounded-lg border px-3 text-xs font-bold transition-colors ${
                !speechSupported
                  ? 'cursor-not-allowed border-[#263654] bg-[#0D1526] text-[#5B6B8A]'
                  : progress.speechEnabled
                  ? 'border-[#EAC77A] bg-[#9B2030] text-[#F5EFE0]'
                  : 'border-[#344A75] bg-[#0D1526] text-[#8A99B8]'
              }`}
            >
              {progress.speechEnabled && speechSupported
                ? isId
                  ? 'Aktif'
                  : 'On'
                : isId
                ? 'Mati'
                : 'Off'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 pt-3">
            <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#F5EFE0]">
              <Globe className="h-4 w-4 text-[#EAC77A]" />
              {isId ? 'Bahasa Antarmuka' : 'Interface Language'}
            </span>
            <div className="flex gap-1.5">
              {(['id', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSetLanguage(code)}
                  className={`min-h-[38px] rounded-lg border px-3 text-xs font-bold uppercase ${
                    language === code
                      ? 'border-[#EAC77A] bg-[#9B2030] text-[#F5EFE0]'
                      : 'border-[#344A75] bg-[#0D1526] text-[#8A99B8]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* PWA Install & Save Data Tools */}
      <div className="rounded-2xl border border-[#D4A446]/35 bg-[var(--bg-surface)]/95 p-5 space-y-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EAC77A]">
          {isId ? 'Aplikasi Offline (PWA) & Data Simpanan' : 'Offline App (PWA) & Save Data'}
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <PWAInstallButton language={language} />
          {isInstalled && (
            <span className="text-xs font-medium text-emerald-300">
              {isId ? 'Terpasang sebagai aplikasi offline.' : 'Installed for offline play.'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              onExportSave();
              setStatusMsg({
                ok: true,
                text: isId ? 'File JSON progres telah diunduh.' : 'Progress JSON exported.',
              });
            }}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#D4A446]/45 bg-[#0D1526]/75 px-4 py-2.5 text-sm font-semibold text-[#EAC77A] hover:border-[#EAC77A]"
          >
            <Download className="h-4 w-4" />
            {isId ? 'Ekspor Progres (JSON)' : 'Export Progress (JSON)'}
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#D4A446]/45 bg-[#0D1526]/75 px-4 py-2.5 text-sm font-semibold text-[#EAC77A] hover:border-[#EAC77A]"
          >
            <Upload className="h-4 w-4" />
            {isId ? 'Impor Progres (JSON)' : 'Import Progress (JSON)'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {statusMsg && (
          <p
            role="status"
            className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
              statusMsg.ok
                ? 'border-emerald-400/40 bg-emerald-950/40 text-emerald-200'
                : 'border-rose-400/40 bg-rose-950/40 text-rose-200'
            }`}
          >
            {statusMsg.text}
          </p>
        )}

        <div className="border-t border-[#D4A446]/15 pt-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-500/35 px-4 py-2 text-xs font-semibold text-rose-300 hover:border-rose-400 hover:bg-rose-950/30"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {isId ? 'Reset Semua Progres' : 'Reset All Progress'}
            </button>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/50 bg-rose-950/35 p-3.5">
              <span className="text-xs font-medium text-rose-100">
                {isId
                  ? 'Yakin hapus semua XP, kartu, dan lencana?'
                  : 'Erase all XP, cards, stamps, and badges?'}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[38px] rounded-lg border border-[#D4A446]/30 bg-[#0D1526] px-3 text-xs font-semibold text-[#F5EFE0]"
                >
                  {isId ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    setStatusMsg({
                      ok: true,
                      text: isId ? 'Progres telah direset.' : 'All progress has been reset.',
                    });
                  }}
                  className="min-h-[38px] rounded-lg bg-rose-700 px-3 text-xs font-bold text-white hover:bg-rose-600"
                >
                  {isId ? 'Ya, Hapus' : 'Yes, Reset'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
