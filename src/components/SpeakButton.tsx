import { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { Language } from '../types';
import { isSpeechSupported, speakText, stopSpeaking } from '../utils/speech';

export function SpeakButton({
  text,
  language,
  enabled,
}: {
  text: string;
  language: Language;
  enabled: boolean;
}) {
  const [speaking, setSpeaking] = useState(false);
  const supported = isSpeechSupported();

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [text]);

  if (!enabled || !supported) return null;

  const toggle = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      speakText(text, language, () => setSpeaking(false));
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        speaking
          ? language === 'id'
            ? 'Hentikan pembacaan'
            : 'Stop reading aloud'
          : language === 'id'
          ? 'Bacakan fakta budaya'
          : 'Read fun fact aloud'
      }
      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#D4A446]/35 bg-[#0D1526]/70 px-2.5 py-1 text-[11px] font-medium text-[#EAC77A] transition-colors hover:border-[#EAC77A] hover:text-[#F5EFE0] whitespace-nowrap shrink-0"
    >
      {speaking ? <Square className="h-3 w-3 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
      <span>
        {speaking
          ? language === 'id'
            ? 'Stop'
            : 'Stop'
          : language === 'id'
          ? 'Bacakan'
          : 'Listen'}
      </span>
    </button>
  );
}
