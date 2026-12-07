import type { LanguageOption, VoiceProfile } from '../types';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'en-US',
    label: 'Standard English',
    shortCode: 'EN',
    nativeName: 'English (US/Global)',
    speechRecognitionLang: 'en-US',
    description: 'General enterprise commands in Standard English',
  },
  {
    code: 'en-IN',
    label: 'Indian English',
    shortCode: 'EN-IN',
    nativeName: 'English (India)',
    speechRecognitionLang: 'en-IN',
    description: 'Acoustic & lexical tuning for Indian English speakers',
  },
  {
    code: 'hi-IN',
    label: 'Hindi',
    shortCode: 'HI',
    nativeName: 'हिन्दी',
    speechRecognitionLang: 'hi-IN',
    description: 'Native Devanagari speech recognition and synthesis',
  },
  {
    code: 'gu-IN',
    label: 'Gujarati',
    shortCode: 'GU',
    nativeName: 'ગુજરાતી',
    speechRecognitionLang: 'gu-IN',
    description: 'Native Gujarati speech recognition and synthesis',
  },
  {
    code: 'hi-en',
    label: 'Hindi-English Code-Switching',
    shortCode: 'HI-EN',
    nativeName: 'Hinglish',
    speechRecognitionLang: 'hi-IN',
    description: 'Mixed Hindi and English enterprise vocabulary',
  },
  {
    code: 'gu-en',
    label: 'Gujarati-English Code-Switching',
    shortCode: 'GU-EN',
    nativeName: 'Gujlish',
    speechRecognitionLang: 'gu-IN',
    description: 'Mixed Gujarati and English enterprise vocabulary',
  },
];

export const VOICE_PROFILES: VoiceProfile[] = [
  {
    id: 'vx-en-in-1',
    name: 'Aarav (Neutral Enterprise)',
    language: 'en-IN',
    gender: 'Male',
    accent: 'Indian English',
    provider: 'Modular TTS Provider',
  },
  {
    id: 'vx-en-us-1',
    name: 'Claire (Studio Clear)',
    language: 'en-US',
    gender: 'Female',
    accent: 'Standard English',
    provider: 'Modular TTS Provider',
  },
  {
    id: 'vx-hi-1',
    name: 'Ananya (Hindi Conversational)',
    language: 'hi-IN',
    gender: 'Female',
    accent: 'Standard Hindi',
    provider: 'Indic TTS Adapter',
  },
  {
    id: 'vx-gu-1',
    name: 'Dev (Gujarati Professional)',
    language: 'gu-IN',
    gender: 'Male',
    accent: 'Standard Gujarati',
    provider: 'Indic TTS Adapter',
  },
  {
    id: 'vx-cs-1',
    name: 'Meera (Bilingual Code-Switch)',
    language: 'hi-en',
    gender: 'Neutral',
    accent: 'Multilingual EN/HI/GU',
    provider: 'Modular TTS Provider',
  },
];

export function getLanguageLabel(code: string): string {
  const found = SUPPORTED_LANGUAGES.find((lang) => lang.code === code);
  return found ? found.label : code;
}

export function getLanguageShortCode(code: string): string {
  const found = SUPPORTED_LANGUAGES.find((lang) => lang.code === code);
  return found ? found.shortCode : code.toUpperCase();
}
