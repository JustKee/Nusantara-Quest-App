import { useCallback } from 'react';
import { InstrumentVoiceId, Language } from '../types';
import { playInstrumentSample, playVirtualNote } from '../utils/sound';
import { isSpeechSupported, speakText, stopSpeaking } from '../utils/speech';
import { useSound } from './useSound';

/**
 * Unified audio hook combining SFX, ambient gamelan loop,
 * instrument synthesis (Tebak Suara & Virtual Instrument), and Web Speech read-aloud.
 */
export function useAudio(
  soundEnabled: boolean,
  musicEnabled: boolean,
  speechEnabled: boolean,
  language: Language
) {
  const sfx = useSound(soundEnabled, musicEnabled);

  const playSample = useCallback((voice: InstrumentVoiceId) => {
    playInstrumentSample(voice);
  }, []);

  const playNote = useCallback(
    (instrument: 'angklung' | 'kolintang' | 'gamelan', freq: number) => {
      playVirtualNote(instrument, freq);
    },
    []
  );

  const speak = useCallback(
    (text: string, onEnd?: () => void) => {
      if (!speechEnabled || !isSpeechSupported()) return false;
      return speakText(text, language, onEnd);
    },
    [speechEnabled, language]
  );

  const stopSpeech = useCallback(() => {
    stopSpeaking();
  }, []);

  return {
    ...sfx,
    playSample,
    playNote,
    speak,
    stopSpeech,
    speechSupported: isSpeechSupported(),
  };
}
