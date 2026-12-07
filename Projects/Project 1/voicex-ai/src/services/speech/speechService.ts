import { EXAMPLE_VOICE_COMMANDS } from '../../data/mockVoiceCommands';
import type { ExtractedEntity, LanguageCode, VoiceCommandResult } from '../../types';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

export interface BrowserSpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognitionLike;

export function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function detectLanguageHeuristic(text: string, fallback: LanguageCode): LanguageCode {
  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  const hasGujarati = /[\u0A80-\u0AFF]/.test(text);
  const hasLatin = /[a-zA-Z]/.test(text);

  if (hasGujarati && hasLatin) return 'gu-en';
  if (hasGujarati) return 'gu-IN';
  if (hasDevanagari && hasLatin) return 'hi-en';
  if (hasDevanagari) return 'hi-IN';

  const lower = text.toLowerCase();
  if (/\b(karo|bhej|kal|aaj|mera|meri|mein|hai|aur|kya|batao)\b/.test(lower)) return 'hi-en';
  if (/\b(maru|mari|aaje|kale|karine|moklo|batavo|che|nu|ne)\b/.test(lower)) return 'gu-en';

  return fallback;
}

export function analyzeVoiceCommand(
  inputText: string,
  selectedLanguage: LanguageCode,
  autoDetect: boolean,
  source: 'mock_demo' | 'browser_speech_api' = 'mock_demo'
): VoiceCommandResult {
  const cleaned = inputText.trim();
  const normalized = cleaned.toLowerCase();

  const exactPreset = EXAMPLE_VOICE_COMMANDS.find(
    (cmd) => cmd.text.toLowerCase() === normalized
  );

  const detectedLanguage = autoDetect
    ? exactPreset?.language ?? detectLanguageHeuristic(cleaned, selectedLanguage)
    : selectedLanguage;

  if (exactPreset) {
    return {
      id: `cmd-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      originalSpeech: cleaned,
      recognisedTranscription: cleaned,
      detectedLanguage,
      intent: exactPreset.intent,
      intentConfidence: 0.96,
      entities: exactPreset.entities,
      proposedAction: exactPreset.proposedAction,
      requiresConfirmation: exactPreset.requiresConfirmation,
      executionStatus: exactPreset.requiresConfirmation
        ? 'pending_confirmation'
        : 'simulated_completed',
      assistantResponse: exactPreset.assistantResponse,
      dataSource: source,
    };
  }

  let intent = 'general_enterprise_query';
  let proposedAction = 'Log command and query modular NLU / LLM adapter when backend is connected.';
  let requiresConfirmation = false;
  let assistantResponse =
    'Command parsed in frontend demo mode. Connect the FastAPI NLU backend to execute live enterprise integrations.';
  const entities: ExtractedEntity[] = [];

  if (normalized.includes('schedule') || normalized.includes('meeting') || normalized.includes('मीटिंग') || normalized.includes('મીટિંગ')) {
    if (normalized.includes('summary') || normalized.includes('सारांश') || normalized.includes('schedule') && (normalized.includes('show') || normalized.includes('બતાવો'))) {
      intent = 'retrieve_meeting_intelligence';
      proposedAction = 'Fetch meeting summary or schedule from Meeting Assistant demo store.';
      assistantResponse =
        'Retrieved matching meeting records in demo mode. Visit Meeting Assistant to inspect speaker transcripts and action items.';
    } else {
      intent = 'schedule_meeting';
      proposedAction = 'Create a calendar invite and send notifications to attendees.';
      requiresConfirmation = true;
      assistantResponse =
        'Scheduling a meeting modifies external calendars. Please confirm below to stage this mock task.';
    }
    entities.push({ type: 'domain', value: 'calendar_meeting', confidence: 0.92 });
  } else if (normalized.includes('email') || normalized.includes('mail') || normalized.includes('bhej')) {
    if (normalized.includes('summari')) {
      intent = 'summarize_unread_emails';
      proposedAction = 'Generate unread email digest from mail connector (Demo).';
      assistantResponse =
        'Demo digest ready: 3 priority unread threads summarized locally. No live mailbox connected.';
    } else {
      intent = 'send_email';
      proposedAction = 'Compose and dispatch outbound email via enterprise mail connector.';
      requiresConfirmation = true;
      assistantResponse =
        'Outbound email requires confirmation before queuing. Review details and confirm below.';
    }
    entities.push({ type: 'channel', value: 'email', confidence: 0.94 });
  } else if (normalized.includes('report') || normalized.includes('export')) {
    intent = 'generate_report';
    proposedAction = 'Compile structured metrics report and stage export in Reports module.';
    requiresConfirmation = normalized.includes('share') || normalized.includes('monthly');
    assistantResponse = requiresConfirmation
      ? 'Monthly or shared reports require confirmation. Approve below to queue this demo report.'
      : 'Prepared a demo report draft. Open Reports & Analytics to export CSV.';
    entities.push({ type: 'artifact', value: 'enterprise_report', confidence: 0.91 });
  } else if (normalized.includes('reminder') || normalized.includes('remind')) {
    intent = 'create_reminder';
    proposedAction = 'Schedule reminder entry in local task queue.';
    assistantResponse = 'Demo reminder recorded in local session state.';
    entities.push({ type: 'task_type', value: 'reminder', confidence: 0.93 });
  } else if (normalized.includes('document') || normalized.includes('find') || normalized.includes('search')) {
    intent = 'search_enterprise_documents';
    proposedAction = 'Query Document Intelligence index for relevant files.';
    assistantResponse =
      'Found 3 indexed demo documents including VoiceX_Enterprise_Architecture_v2.pdf.';
    entities.push({ type: 'repository', value: 'document_intelligence', confidence: 0.9 });
  }

  return {
    id: `cmd-${Date.now()}`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    originalSpeech: cleaned,
    recognisedTranscription: cleaned,
    detectedLanguage,
    intent,
    intentConfidence: 0.89,
    entities,
    proposedAction,
    requiresConfirmation,
    executionStatus: requiresConfirmation ? 'pending_confirmation' : 'simulated_completed',
    assistantResponse,
    dataSource: source,
  };
}

export function speakText(
  text: string,
  language: LanguageCode,
  rate = 1.0,
  volume = 0.8,
  onEnd?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang =
      language === 'hi-en'
        ? 'hi-IN'
        : language === 'gu-en'
          ? 'gu-IN'
          : language;
    utterance.rate = rate;
    utterance.volume = Math.min(1, Math.max(0, volume));
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
