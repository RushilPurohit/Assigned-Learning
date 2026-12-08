import { motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Mail,
  Mic,
  MicOff,
  Send,
  Square,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { AudioWaveform } from '../../components/voice/AudioWaveform';
import { VoiceStateBadge } from '../../components/voice/VoiceStateBadge';
import { useApp } from '../../context/AppContext';
import { SUPPORTED_LANGUAGES, getLanguageLabel, getLanguageShortCode } from '../../data/languages';
import {
  analyzeVoiceCommand,
  getSpeechRecognitionConstructor,
  speakText,
  stopSpeaking,
  type BrowserSpeechRecognitionLike,
} from '../../services/speech/speechService';
import type { VoiceCommandResult, VoiceState } from '../../types';

const QUICK_PROMPTS = [
  {
    label: 'Rahul Patel is planning a urgent at 4pm in his office',
    text: 'Rahul Patel is planning a urgent at 4pm in his office',
    tag: 'Urgent',
  },
  {
    label: 'Fix meeting tomorrow at 11 AM & mail all employees',
    text: 'Fix a meeting tomorrow at 11 AM and mail all employees',
    tag: 'Meeting',
  },
  {
    label: 'Send email to IT team about sprint deployment',
    text: 'Send email to IT team about sprint deployment',
    tag: 'IT',
  },
  {
    label: 'Find employee Neha Desai',
    text: 'Find employee Neha Desai',
    tag: 'Directory',
  },
  {
    label: 'Remind me tomorrow at 10 AM to review budget',
    text: 'Remind me tomorrow at 10 AM to review budget',
    tag: 'Reminder',
  },
  {
    label: 'Prepare my daily work report',
    text: 'Prepare my daily work report.',
    tag: 'Report',
  },
  {
    label: 'મારી આજની મીટિંગનું શેડ્યૂલ બતાવો.',
    text: 'મારી આજની મીટિંગનું શેડ્યૂલ બતાવો.',
    tag: 'GU',
  },
  {
    label: 'कल की मीटिंग का सारांश बताओ।',
    text: 'कल की मीटिंग का सारांश बताओ।',
    tag: 'HI',
  },
];

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export function VoiceAssistantPage() {
  const {
    activeLanguage,
    setActiveLanguage,
    backendConnected,
    smtpConfigured,
    refreshBackend,
    voiceSettings,
    setVoiceSettings,
    aiSettings,
    setAiSettings,
    employees,
    addEmployee,
    addDispatchedEmail,
    confirmDispatchedEmail,
    addScheduledMeeting,
    addReminder,
    addTask,
    addConversation,
    addAuditLog,
    dispatchedEmails,
  } = useApp();

  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [micHint, setMicHint] = useState<string>('');
  const [textInput, setTextInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<VoiceCommandResult | null>(null);
  const [history, setHistory] = useState<VoiceCommandResult[]>([]);
  const [showTechDetails, setShowTechDetails] = useState(false);

  const recognitionRef = useRef<BrowserSpeechRecognitionLike | null>(null);
  const timersRef = useRef<number[]>([]);
  const silenceTimerRef = useRef<number | null>(null);
  const stopFlushTimerRef = useRef<number | null>(null);
  const spokenTextRef = useRef('');
  const hasExecutedTurnRef = useRef(false);
  const manualStopRequestedRef = useRef(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (stopFlushTimerRef.current !== null) {
      window.clearTimeout(stopFlushTimerRef.current);
      stopFlushTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimers();
      recognitionRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  const executeCommand = (
    commandText: string,
    source: 'mock_demo' | 'browser_speech_api' = 'mock_demo'
  ) => {
    if (!commandText.trim()) return;
    clearTimers();
    setErrorMessage(null);
    setLiveTranscript(commandText);
    setVoiceState('processing');

    const t1 = window.setTimeout(() => setVoiceState('understanding'), 240);
    const t2 = window.setTimeout(() => setVoiceState('executing'), 500);
    const t3 = window.setTimeout(() => {
      void (async () => {
        const requireConfirm = aiSettings.requireTaskConfirmation;
        const result = analyzeVoiceCommand(
          commandText,
          activeLanguage,
          voiceSettings.autoLanguageDetection,
          source,
          employees,
          requireConfirm
        );

        if (result.effect?.scheduledMeeting) {
          addScheduledMeeting(result.effect.scheduledMeeting);
        }
        if (result.effect?.dispatchedEmail) {
          const savedEmail = await addDispatchedEmail(result.effect.dispatchedEmail);
          result.effect.dispatchedEmail = savedEmail;
          if (savedEmail.status === 'Sent via SMTP') {
            result.assistantResponse = `${result.assistantResponse} Delivered via SMTP server.`;
          }
        }
        if (result.effect?.reminder) {
          addReminder(result.effect.reminder);
        }
        if (result.effect?.type === 'employee_added' && result.effect.matchedEmployees?.[0]) {
          const { id: _unused, ...rest } = result.effect.matchedEmployees[0];
          addEmployee(rest);
        }

        addConversation({
          id: `conv-${Date.now()}`,
          title: result.effect?.summaryTitle ?? result.intent.replace(/_/g, ' '),
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          detectedLanguage: result.detectedLanguage,
          userCommand: result.originalSpeech,
          assistantResponse: result.assistantResponse,
          intent: result.intent,
          entities: result.entities,
          taskExecutionResult: result.requiresConfirmation
            ? 'Awaiting confirmation'
            : result.effect?.summaryTitle ?? 'Completed',
          status: result.requiresConfirmation ? 'Requires Approval' : 'Completed',
          durationSec: 2.8,
          isMock: !backendConnected,
        });

        addTask({
          id: `TSK-${Date.now().toString().slice(-4)}`,
          taskName: result.effect?.summaryTitle ?? result.proposedAction.slice(0, 60),
          category:
            result.effect?.type === 'meeting_and_mail'
              ? 'Meeting scheduling'
              : result.effect?.type === 'email_employees'
                ? 'Email automation'
                : result.effect?.type === 'reminder_created'
                  ? 'Reminders'
                  : result.effect?.type === 'report_generated'
                    ? 'Report generation'
                    : 'Project management',
          originalVoiceCommand: result.originalSpeech,
          recognisedIntent: result.intent,
          entities: result.entities,
          requestedBy: 'Admin',
          createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
          executionStatus: result.requiresConfirmation ? 'Requires Approval' : 'Completed',
          approvalStatus: result.requiresConfirmation ? 'Awaiting Approval' : 'Auto-Authorized',
          requiresConfirmation: result.requiresConfirmation,
          targetSystem: result.effect?.dispatchedEmail
            ? `Employee Outbox (${result.effect.dispatchedEmail.recipients.length} recipients)`
            : backendConnected
              ? 'VoiceX FastAPI Backend'
              : 'VoiceX Browser Workspace',
          notes: result.proposedAction,
          isMock: !backendConnected,
        });

        setLatestResult({ ...result });
        setHistory((prev) => [{ ...result }, ...prev]);

        if (voiceSettings.responseVoiceEnabled && !isMuted) {
          setVoiceState('speaking');
          const spoke = speakText(
            result.assistantResponse,
            result.detectedLanguage,
            voiceSettings.speechSpeed,
            voiceSettings.volume / 100,
            () => setVoiceState('completed')
          );
          if (!spoke) {
            const t4 = window.setTimeout(() => setVoiceState('completed'), 600);
            timersRef.current.push(t4);
          }
        } else {
          setVoiceState('completed');
        }
      })();
    }, 760);

    timersRef.current.push(t1, t2, t3);
  };

  const startLiveMicrophone = () => {
    if (isMuted) {
      setErrorMessage('Microphone is muted. Unmute first to speak.');
      setVoiceState('error');
      return;
    }

    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      setErrorMessage(
        'Live Speech Recognition requires Google Chrome or Microsoft Edge. Please type your instruction in the box below.'
      );
      setVoiceState('error');
      return;
    }

    clearTimers();
    stopSpeaking();
    setErrorMessage(null);
    spokenTextRef.current = '';
    hasExecutedTurnRef.current = false;
    manualStopRequestedRef.current = false;
    setLiveTranscript('');
    setMicHint('Starting microphone...');
    setVoiceState('listening');

    const recognition = new RecognitionCtor();
    const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === activeLanguage);
    recognition.lang = langObj?.speechRecognitionLang ?? 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = true;

    let finalCaptured = '';

    recognition.onstart = () => {
      setMicHint('Microphone active — speak your command clearly...');
    };

    recognition.onspeechstart = () => {
      setMicHint('Hearing your voice...');
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0]?.transcript ?? '';
        if (event.results[i].isFinal) {
          finalCaptured = `${finalCaptured} ${transcript}`.trim();
        } else {
          interim = `${interim} ${transcript}`.trim();
        }
      }
      const combined = `${finalCaptured} ${interim}`.trim();
      if (combined) {
        spokenTextRef.current = combined;
        setLiveTranscript(combined);
        setMicHint('Listening...');
      }

      if (silenceTimerRef.current !== null) {
        window.clearTimeout(silenceTimerRef.current);
      }
      if (finalCaptured && !hasExecutedTurnRef.current) {
        silenceTimerRef.current = window.setTimeout(() => {
          manualStopRequestedRef.current = true;
          try {
            recognition.stop();
          } catch {
            // ignore
          }
        }, 1500);
      }
    };

    recognition.onerror = (evt) => {
      clearTimers();
      setMicHint('');
      if (evt.error === 'aborted' && hasExecutedTurnRef.current) {
        return;
      }
      if (evt.error === 'no-speech') {
        setErrorMessage(
          'No speech was detected by your microphone. Check Windows mic input device or type your command below.'
        );
      } else if (evt.error === 'not-allowed' || evt.error === 'service-not-allowed') {
        setErrorMessage(
          'Microphone permission is blocked. Click the lock/mic icon in your browser address bar to allow microphone access.'
        );
      } else if (evt.error === 'network') {
        setErrorMessage(
          'Browser speech recognition could not reach speech servers (common in offline/restricted networks or Brave). Use Chrome/Edge online or type below.'
        );
      } else if (evt.error === 'audio-capture') {
        setErrorMessage(
          'No active microphone hardware found. Connect a microphone or type your instruction below.'
        );
      } else {
        setErrorMessage(
          `Speech recognition error (${evt.error}). Try speaking again or type below.`
        );
      }
      setVoiceState('error');
    };

    recognition.onend = () => {
      if (stopFlushTimerRef.current !== null) {
        window.clearTimeout(stopFlushTimerRef.current);
        stopFlushTimerRef.current = null;
      }
      if (silenceTimerRef.current !== null) {
        window.clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
      setMicHint('');
      const captured = spokenTextRef.current.trim();
      if (captured && !hasExecutedTurnRef.current) {
        hasExecutedTurnRef.current = true;
        executeCommand(captured, 'browser_speech_api');
      } else if (manualStopRequestedRef.current && !hasExecutedTurnRef.current) {
        setErrorMessage(
          'No speech was heard before stopping. Make sure your browser mic permission is enabled and speak after "Microphone active" appears.'
        );
        setVoiceState('idle');
      } else {
        setVoiceState((prev) => (prev === 'listening' ? 'idle' : prev));
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setMicHint('');
      setErrorMessage('Could not start microphone capture. Check browser permissions or type below.');
      setVoiceState('error');
    }
  };

  const stopRecording = () => {
    manualStopRequestedRef.current = true;
    const capturedNow = spokenTextRef.current.trim();
    if (capturedNow && !hasExecutedTurnRef.current) {
      hasExecutedTurnRef.current = true;
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      executeCommand(capturedNow, 'browser_speech_api');
      return;
    }

    // Wait briefly for SpeechRecognition.stop() to flush final onresult -> onend
    setVoiceState('processing');
    setMicHint('Finalizing captured speech...');
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }

    stopFlushTimerRef.current = window.setTimeout(() => {
      const flushed = spokenTextRef.current.trim();
      setMicHint('');
      if (flushed && !hasExecutedTurnRef.current) {
        hasExecutedTurnRef.current = true;
        executeCommand(flushed, 'browser_speech_api');
      } else if (!hasExecutedTurnRef.current) {
        setErrorMessage(
          'No speech was detected. Please allow browser microphone access, speak clearly while "Microphone active" is shown, or type below.'
        );
        setVoiceState('idle');
      }
    }, 1200);
  };

  const handleConfirmPending = (result: VoiceCommandResult) => {
    void (async () => {
      if (result.effect?.dispatchedEmail) {
        await confirmDispatchedEmail(result.effect.dispatchedEmail.id);
      }
      const updated: VoiceCommandResult = {
        ...result,
        executionStatus: 'simulated_completed',
        assistantResponse: result.effect?.dispatchedEmail
          ? `Confirmed. Dispatched email to ${result.effect.dispatchedEmail.recipients.length} employees.`
          : 'Confirmed and completed.',
        effect: result.effect?.dispatchedEmail
          ? {
              ...result.effect,
              dispatchedEmail: {
                ...result.effect.dispatchedEmail,
                status: backendConnected && smtpConfigured ? 'Sent via SMTP' : 'Dispatched (Sandbox)',
                recipients: result.effect.dispatchedEmail.recipients.map((r) => ({
                  ...r,
                  deliveryStatus:
                    backendConnected && smtpConfigured ? 'Sent via SMTP' : 'Sent (Demo Outbox)',
                })),
              },
            }
          : result.effect,
      };
      setLatestResult(updated);
      setHistory((prev) => prev.map((h) => (h.id === result.id ? updated : h)));
      addAuditLog({
        actor: 'Admin',
        action: `Confirmed ${result.intent}`,
        target: result.effect?.summaryTitle ?? 'Voice Task',
        outcome: 'Allowed',
      });
    })();
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const cmd = textInput.trim();
    setTextInput('');
    executeCommand(cmd, 'mock_demo');
  };

  const buildMailtoHref = (result: VoiceCommandResult): string | null => {
    const email = result.effect?.dispatchedEmail;
    if (!email || email.recipients.length === 0) return null;
    const toList = email.recipients.map((r) => r.email).join(',');
    return `mailto:${toList}?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header matching EmployeeHub */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1.5 text-[11px] font-bold tracking-[1.2px] text-[#2878d0] uppercase">
            VOICE TASK AUTOMATION
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#172b4d] sm:text-3xl dark:text-slate-100">
            Voice Assistant
          </h1>
          <p className="mt-1 text-sm text-[#718099] dark:text-slate-400">
            Speak or type an instruction to schedule meetings, email employees, set reminders, or look up your team.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void refreshBackend()}
            className="flex items-center gap-2 rounded-xl border border-[#e6eaf1] bg-white px-3.5 py-2.5 text-xs font-semibold shadow-2xs transition-colors hover:border-[#cfe0f5] dark:border-slate-800 dark:bg-slate-900"
            title="Click to re-check FastAPI backend status"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                backendConnected && smtpConfigured
                  ? 'bg-emerald-500'
                  : backendConnected
                    ? 'bg-[#2878d0]'
                    : 'bg-amber-500'
              }`}
            />
            <span className="text-[#1d2c46] dark:text-slate-200">
              {backendConnected && smtpConfigured
                ? 'Backend + SMTP Live'
                : backendConnected
                  ? 'Backend Connected'
                  : 'Browser Mode'}
            </span>
          </button>

          <Link
            to="/employees"
            className="flex items-center gap-3 rounded-xl border border-[#e6eaf1] bg-white px-4 py-2.5 shadow-2xs transition-colors hover:border-[#cfe0f5] dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="text-xl font-bold text-[#1d2c46] dark:text-slate-100">
              {employees.length}
            </span>
            <span className="text-xs font-medium text-[#718099] dark:text-slate-400">
              Employees
            </span>
          </Link>

          <Link
            to="/tasks"
            className="flex items-center gap-3 rounded-xl border border-[#e6eaf1] bg-white px-4 py-2.5 shadow-2xs transition-colors hover:border-[#cfe0f5] dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="text-xl font-bold text-[#2878d0]">
              {dispatchedEmails.length}
            </span>
            <span className="text-xs font-medium text-[#718099] dark:text-slate-400">
              Mails Sent
            </span>
          </Link>
        </div>
      </div>

      {/* Main Two-Column Clean Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Simple Voice Console */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-[#e6eaf1] bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between gap-2">
              <VoiceStateBadge state={voiceState} />
            </div>

            {/* Mic Button */}
            <div className="flex flex-col items-center py-4">
              <div className="relative flex items-center justify-center">
                {voiceState === 'listening' && !isMuted && (
                  <motion.span
                    initial={{ scale: 0.9, opacity: 0.6 }}
                    animate={{ scale: 1.4, opacity: 0 }}
                    transition={{ repeat: Infinity, duration: 1.4, ease: 'easeOut' }}
                    className="absolute h-24 w-24 rounded-full bg-[#2878d0]/25"
                  />
                )}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() =>
                    voiceState === 'listening'
                      ? stopRecording()
                      : startLiveMicrophone()
                  }
                  className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full border-4 shadow-sm transition-colors ${
                    voiceState === 'listening'
                      ? 'border-[#cfe0f5] bg-[#1e65b1] text-white'
                      : isMuted
                        ? 'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800'
                        : 'border-[#eaf3ff] bg-[#2878d0] text-white hover:bg-[#1e65b1]'
                  }`}
                  aria-label={voiceState === 'listening' ? 'Stop listening' : 'Start listening'}
                >
                  {voiceState === 'listening' ? (
                    <Square className="h-7 w-7 fill-current" />
                  ) : isMuted ? (
                    <MicOff className="h-8 w-8" />
                  ) : (
                    <Mic className="h-8 w-8" />
                  )}
                </motion.button>
              </div>

              <p className="mt-3 text-xs font-semibold text-[#435570] dark:text-slate-300">
                {voiceState === 'listening'
                  ? 'Listening... click to stop and run task'
                  : 'Tap microphone and say what you want to do'}
              </p>

              {/* Simple Controls */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce5f0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#435570] hover:bg-[#f3f6fa] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {isMuted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5 text-[#2878d0]" />}
                  {isMuted ? 'Unmute' : 'Mute'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !voiceSettings.responseVoiceEnabled;
                    if (!next) stopSpeaking();
                    setVoiceSettings((prev) => ({
                      ...prev,
                      responseVoiceEnabled: next,
                    }));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce5f0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#435570] hover:bg-[#f3f6fa] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {voiceSettings.responseVoiceEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-[#2878d0]" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                  {voiceSettings.responseVoiceEnabled ? 'Voice On' : 'Voice Off'}
                </button>

                <select
                  value={activeLanguage}
                  onChange={(e) => setActiveLanguage(e.target.value as typeof activeLanguage)}
                  className="rounded-lg border border-[#dce5f0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#435570] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <AudioWaveform state={voiceState} isMuted={isMuted} />

            {/* Live Transcript */}
            <div className="mt-4 rounded-xl border border-[#e6eaf1] bg-[#f8fafd] px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/50">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-[#8591a5] uppercase">
                  Recognised Command
                </p>
                {micHint && (
                  <span className="text-[11px] font-semibold text-[#2878d0]">
                    {micHint}
                  </span>
                )}
              </div>
              <p className="mt-1 min-h-[1.25rem] text-sm font-medium text-[#172b4d] dark:text-slate-100">
                {liveTranscript || (
                  <span className="font-normal text-[#8591a5]">
                    {micHint || 'e.g. "Fix a meeting tomorrow at 11 AM and mail all employees"'}
                  </span>
                )}
              </p>
            </div>

            {errorMessage && (
              <p className="mt-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {errorMessage}
              </p>
            )}

            {/* Type Command */}
            <form onSubmit={handleTextSubmit} className="mt-3 flex gap-2">
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Or type any instruction here..."
                className="flex-1 rounded-lg border border-[#dce5f0] bg-white px-3 py-2 text-sm text-[#172b4d] placeholder-[#8591a5] focus:border-[#2878d0] focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2878d0] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1e65b1]"
              >
                <Send className="h-3.5 w-3.5" />
                Run
              </button>
            </form>

            {/* Confirmation policy toggle */}
            <label className="mt-3 flex items-center justify-between rounded-lg border border-[#e6eaf1] bg-[#f8fafd] px-3 py-2 text-xs text-[#435570] dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
              <span>Ask confirmation before sending emails</span>
              <input
                type="checkbox"
                checked={aiSettings.requireTaskConfirmation}
                onChange={(e) =>
                  setAiSettings((prev) => ({
                    ...prev,
                    requireTaskConfirmation: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded accent-[#2878d0]"
              />
            </label>
          </div>

          {/* Clickable Quick Tasks */}
          <div className="rounded-2xl border border-[#e6eaf1] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <p className="mb-2.5 text-xs font-bold tracking-wider text-[#2878d0] uppercase">
              Try Saying or Clicking
            </p>
            <div className="space-y-1.5">
              {QUICK_PROMPTS.map((item) => (
                <button
                  key={item.text}
                  type="button"
                  onClick={() => executeCommand(item.text, 'mock_demo')}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#e6eaf1] bg-[#f8fafd] px-3 py-2 text-left text-xs font-medium text-[#172b4d] transition-colors hover:border-[#cfe0f5] hover:bg-[#edf5ff] dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200"
                >
                  <span>"{item.label}"</span>
                  <Badge variant="info">{item.tag}</Badge>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Task Execution Result & Employee Mail Preview */}
        <div className="space-y-4 lg:col-span-7">
          {!latestResult ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#d7dfeb] bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#edf5ff] text-[#2878d0]">
                <Mail className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold text-[#172b4d] dark:text-slate-100">
                Ready to perform your task
              </h2>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#718099] dark:text-slate-400">
                Speak or click a command like <span className="font-semibold text-[#172b4d] dark:text-slate-200">"Fix a meeting tomorrow at 11 AM and mail all employees"</span>. The assistant will schedule the meeting and send invitation emails to your Employee Directory.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Primary Assistant Reply */}
              <div className="rounded-2xl border border-[#e6eaf1] bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold tracking-wider text-[#2878d0] uppercase">
                      Task Result
                    </p>
                    <h2 className="mt-0.5 text-lg font-bold text-[#172b4d] dark:text-slate-100">
                      {latestResult.effect?.summaryTitle ?? 'Task Completed'}
                    </h2>
                  </div>
                  <Badge
                    variant={
                      latestResult.executionStatus === 'pending_confirmation'
                        ? 'warning'
                        : 'success'
                    }
                  >
                    {latestResult.executionStatus === 'pending_confirmation'
                      ? 'Needs Approval'
                      : 'Completed'}
                  </Badge>
                </div>

                <div className="mt-3 rounded-xl border border-[#dce8f8] bg-[#edf5ff]/70 p-3.5 text-sm text-[#172b4d] dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-slate-100">
                  {latestResult.assistantResponse}
                </div>

                {/* Confirmation Action if enabled */}
                {latestResult.executionStatus === 'pending_confirmation' && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleConfirmPending(latestResult)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#2878d0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e65b1]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve & Dispatch Emails
                    </button>
                  </div>
                )}

                {/* Scheduled Meeting Box */}
                {latestResult.effect?.scheduledMeeting && (
                  <div className="mt-4 rounded-xl border border-[#e6eaf1] bg-[#f8fafd] p-4 text-xs dark:border-slate-800 dark:bg-slate-800/40">
                    <div className="flex items-center gap-2 font-bold text-[#172b4d] dark:text-slate-100">
                      <Calendar className="h-4 w-4 text-[#2878d0]" />
                      <span>{latestResult.effect.scheduledMeeting.title}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <div>
                        <span className="text-[#8591a5]">Date: </span>
                        <span className="font-semibold text-[#172b4d] dark:text-slate-200">
                          {latestResult.effect.scheduledMeeting.date}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#8591a5]">Time: </span>
                        <span className="font-semibold text-[#172b4d] dark:text-slate-200">
                          {latestResult.effect.scheduledMeeting.time}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#8591a5]">Invited: </span>
                        <span className="font-semibold text-[#172b4d] dark:text-slate-200">
                          {latestResult.effect.scheduledMeeting.attendeeScope}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Dispatched Employee Emails Box */}
                {latestResult.effect?.dispatchedEmail && (
                  <div className="mt-4 rounded-xl border border-[#e6eaf1] bg-white p-4 text-xs dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6eaf1] pb-3 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-[#2878d0]" />
                        <span className="font-bold text-[#172b4d] dark:text-slate-100">
                          {latestResult.effect.dispatchedEmail.subject}
                        </span>
                      </div>

                      {buildMailtoHref(latestResult) && (
                        <a
                          href={buildMailtoHref(latestResult) ?? '#'}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#dce5f0] px-2.5 py-1 text-[11px] font-semibold text-[#2878d0] hover:bg-[#edf5ff] dark:border-slate-700"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Open in Email App
                        </a>
                      )}
                    </div>

                    <p className="mt-2.5 whitespace-pre-line rounded-lg bg-[#f8fafd] p-3 text-[11px] leading-relaxed text-[#435570] dark:bg-slate-800/50 dark:text-slate-300">
                      {latestResult.effect.dispatchedEmail.body}
                    </p>

                    <div className="mt-3 mb-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold text-[#718099] uppercase">
                        Employee Recipients ({latestResult.effect.dispatchedEmail.recipients.length})
                      </p>
                      <span className="text-[11px] text-[#8591a5]">
                        {latestResult.effect.dispatchedEmail.smtpDetail ??
                          (backendConnected && smtpConfigured
                            ? 'Delivered via FastAPI SMTP'
                            : 'Local Outbox · Run backend/main.py with SMTP for live mail or click Open in Email App')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {latestResult.effect.dispatchedEmail.recipients.map((rec) => (
                        <div
                          key={rec.employeeId}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#e6eaf1] px-2.5 py-2 dark:border-slate-800"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#eaf3ff] text-[11px] font-bold text-[#2672c2]">
                              {getInitials(rec.name)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#172b4d] dark:text-slate-100">
                                {rec.name}
                              </p>
                              <p className="truncate text-[11px] text-[#718099]">
                                {rec.email}
                              </p>
                            </div>
                          </div>
                          <Badge
                            variant={
                              rec.deliveryStatus === 'Sent via SMTP' ||
                              rec.deliveryStatus === 'Sent (Demo Outbox)'
                                ? 'success'
                                : rec.deliveryStatus === 'Stored on Server'
                                  ? 'info'
                                  : 'warning'
                            }
                          >
                            {rec.deliveryStatus === 'Sent via SMTP'
                              ? 'Sent SMTP'
                              : rec.deliveryStatus === 'Sent (Demo Outbox)'
                                ? 'Sent'
                                : rec.deliveryStatus === 'Stored on Server'
                                  ? 'Stored'
                                  : 'Pending'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Employee Lookup / Added Result */}
                {latestResult.effect?.matchedEmployees &&
                  latestResult.effect.matchedEmployees.length > 0 && (
                    <div className="mt-4 rounded-xl border border-[#e6eaf1] p-4 text-xs dark:border-slate-800">
                      <div className="mb-2.5 flex items-center gap-2 font-bold text-[#172b4d] dark:text-slate-100">
                        {latestResult.effect.type === 'employee_added' ? (
                          <UserPlus className="h-4 w-4 text-[#2878d0]" />
                        ) : (
                          <Users className="h-4 w-4 text-[#2878d0]" />
                        )}
                        <span>Employee Directory Result</span>
                      </div>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {latestResult.effect.matchedEmployees.map((emp) => (
                          <Link
                            key={emp.id}
                            to={`/employees/${emp.id}`}
                            className="flex items-center gap-3 rounded-xl border border-[#e6eaf1] p-3 hover:border-[#2878d0] dark:border-slate-800"
                          >
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#eaf3ff] text-xs font-bold text-[#2672c2]">
                              {getInitials(emp.name)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#172b4d] dark:text-slate-100">
                                {emp.name}
                              </p>
                              <p className="truncate text-[11px] text-[#2878d0]">
                                {emp.designation} · {emp.department}
                              </p>
                              <p className="truncate text-[11px] text-[#718099]">
                                {emp.email}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Collapsible Technical NLU Breakdown */}
                <div className="mt-4 border-t border-[#e6eaf1] pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowTechDetails((s) => !s)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#61708a] hover:text-[#2878d0]"
                  >
                    {showTechDetails ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                    {showTechDetails ? 'Hide' : 'Show'} NLU Details (Language, Intent & Entities)
                  </button>

                  {showTechDetails && (
                    <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl bg-[#f8fafd] p-3 text-xs sm:grid-cols-3 dark:bg-slate-800/50">
                      <div>
                        <p className="text-[11px] text-[#8591a5]">Detected Language</p>
                        <p className="mt-0.5 font-semibold">
                          {getLanguageLabel(latestResult.detectedLanguage)} (
                          {getLanguageShortCode(latestResult.detectedLanguage)})
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#8591a5]">Intent</p>
                        <code className="mt-0.5 inline-block font-mono text-[11px] font-semibold text-[#2878d0]">
                          {latestResult.intent}
                        </code>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#8591a5]">Extracted Entities</p>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {latestResult.entities.map((e, i) => (
                            <Badge key={i} variant="neutral">
                              {e.type}: {e.value}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Session Commands */}
              {history.length > 1 && (
                <div className="rounded-2xl border border-[#e6eaf1] bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                  <p className="mb-2.5 text-xs font-bold tracking-wider text-[#718099] uppercase">
                    Recent Commands ({history.length})
                  </p>
                  <div className="space-y-2">
                    {history.slice(0, 4).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setLatestResult(item)}
                        className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#e6eaf1] px-3 py-2 text-left text-xs hover:bg-[#f8fafd] dark:border-slate-800"
                      >
                        <span className="truncate font-semibold text-[#172b4d] dark:text-slate-200">
                          "{item.originalSpeech}"
                        </span>
                        <span className="shrink-0 text-[11px] text-[#2878d0]">
                          {item.effect?.summaryTitle ?? item.intent}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
