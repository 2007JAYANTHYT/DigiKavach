import { Capacitor } from '@capacitor/core';
import { QueueStrategy, TextToSpeech } from '@capacitor-community/text-to-speech';
import { SUPPORTED_LANGUAGES } from './constants';
import type { SupportedLanguage } from '../types/common';

export interface SpeakCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onUnsupported?: () => void;
}

function getSpeechLocale(language: SupportedLanguage): string {
  return SUPPORTED_LANGUAGES.find((l) => l.code === language)?.speechLang || 'en-IN';
}

function findMatchingWebVoice(
  voices: SpeechSynthesisVoice[],
  locale: string,
  shortCode: string
): SpeechSynthesisVoice | null {
  const exact = voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase());
  if (exact) return exact;
  return voices.find((v) => v.lang.toLowerCase().startsWith(shortCode.toLowerCase())) || null;
}

async function getLoadedWebVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const initial = window.speechSynthesis.getVoices();
  if (initial.length > 0) return initial;

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', finish);
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', finish);
    setTimeout(finish, 300);
  });
}

let activeToken = 0;

export async function stopSpeech(): Promise<void> {
  activeToken += 1;
  if (Capacitor.isNativePlatform()) {
    await TextToSpeech.stop().catch(() => {});
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors
    }
  }
}

export async function speakText(
  text: string,
  language: SupportedLanguage,
  callbacks: SpeakCallbacks = {}
): Promise<void> {
  const cleanText = text.trim();
  if (!cleanText) return;

  await stopSpeech();
  const token = activeToken;
  const locale = getSpeechLocale(language);

  if (Capacitor.isNativePlatform()) {
    const langCandidates = language === 'en' ? ['en-IN', 'en-US', 'en'] : [locale, language];
    let targetLang: string | null = null;

    // Android TTS onInit can take ~150-350ms right after activity start; retry once if initializing.
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        for (const cand of langCandidates) {
          const check = await TextToSpeech.isLanguageSupported({ lang: cand });
          if (check.supported) {
            targetLang = cand;
            break;
          }
        }
        break;
      } catch {
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 350));
        }
      }
    }

    if (token !== activeToken) return;
    if (!targetLang) {
      callbacks.onUnsupported?.();
      return;
    }

    callbacks.onStart?.();
    try {
      await TextToSpeech.speak({
        text: cleanText,
        lang: targetLang,
        rate: 0.9,
        pitch: 1.0,
        volume: 1.0,
        queueStrategy: QueueStrategy.Flush,
      });
      if (token === activeToken) {
        callbacks.onEnd?.();
      }
    } catch {
      if (token === activeToken) {
        callbacks.onEnd?.();
        callbacks.onUnsupported?.();
      }
    }
    return;
  }

  // Web Speech fallback
  if (
    typeof window === 'undefined' ||
    !('speechSynthesis' in window) ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    callbacks.onUnsupported?.();
    return;
  }

  const voices = await getLoadedWebVoices();
  if (token !== activeToken) return;

  const matchedVoice = findMatchingWebVoice(voices, locale, language);
  if (voices.length > 0 && language !== 'en' && !matchedVoice) {
    callbacks.onUnsupported?.();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = matchedVoice?.lang || locale;
  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }
  utterance.rate = 0.9;
  utterance.volume = 1.0;

  utterance.onend = () => {
    if (token === activeToken) {
      callbacks.onEnd?.();
    }
  };
  utterance.onerror = (evt) => {
    if (token !== activeToken) return;
    const errName = (evt as SpeechSynthesisErrorEvent | undefined)?.error;
    callbacks.onEnd?.();
    if (errName !== 'canceled' && errName !== 'interrupted') {
      callbacks.onUnsupported?.();
    }
  };

  callbacks.onStart?.();
  try {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
    window.speechSynthesis.speak(utterance);
  } catch {
    if (token === activeToken) {
      callbacks.onEnd?.();
      callbacks.onUnsupported?.();
    }
  }
}
