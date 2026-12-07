import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Mic,
  MicOff,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Card, CardHeader } from '../../components/common/Card';
import { DemoBanner, PageHeader } from '../../components/common/PageHeader';
import { AudioWaveform } from '../../components/voice/AudioWaveform';
import { CommandInspector } from '../../components/voice/CommandInspector';
import { VoiceStateBadge } from '../../components/voice/VoiceStateBadge';
import { useApp } from '../../context/AppContext';
import {
  SUPPORTED_LANGUAGES,
  VOICE_PROFILES,
  getLanguageShortCode,
} from '../../data/languages';
import { EXAMPLE_VOICE_COMMANDS } from '../../data/mockVoiceCommands';
import {
  analyzeVoiceCommand,
  getSpeechRecognitionConstructor,
  speakText,
  stopSpeaking,
  type BrowserSpeechRecognitionLike,
} from '../../services/speech/speechService';
import type { VoiceCommandResult, VoiceState } from '../../types';

const ALL_STATES: { state: VoiceState; label: string }[] = [
  { state: 'idle', label: 'Idle' },
  { state: 'listening', label: 'Listening' },
  { state: 'processing', label: 'Processing' },
  { state: 'understanding', label: 'Understanding' },
  { state: 'executing', label: 'Executing' },
  { state: 'speaking', label: 'Speaking' },
  { state: 'completed', label: 'Completed' },
  { state: 'error', label: 'Error' },
];

export function VoiceAssistantPage() {
  const {
    activeLanguage,
    setActiveLanguage,
    voiceSettings,
    setVoiceSettings,
    addTask,
    addConversation,
    addAuditLog,
  } = useApp();

  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [history, setHistory] = useState<VoiceCommandResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<VoiceCommandResult | null>(null);
  const [liveLevels, setLiveLevels] = useState<number[] | undefined>(undefined);

  const recognitionRef = useRef<BrowserSpeechRecognitionLike | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearPendingTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const cleanupAudioCapture = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setLiveLevels(undefined);
  };

  useEffect(() => {
    return () => {
      clearPendingTimers();
      recognitionRef.current?.stop();
      cleanupAudioCapture();
      stopSpeaking();
    };
  }, []);

  const runPipelineOnCommand = (
    commandText: string,
    source: 'mock_demo' | 'browser_speech_api' = 'mock_demo'
  ) => {
    if (!commandText.trim()) return;
    clearPendingTimers();
    setErrorMessage(null);
    setLiveTranscript(commandText);
    setVoiceState('processing');

    const t1 = window.setTimeout(() => {
      setVoiceState('understanding');
    }, 360);

    const t2 = window.setTimeout(() => {
      setVoiceState('executing');
    }, 760);

    const t3 = window.setTimeout(() => {
      const result = analyzeVoiceCommand(
        commandText,
        activeLanguage,
        voiceSettings.autoLanguageDetection,
        source
      );

      setSelectedResult(result);
      setHistory((prev) => [result, ...prev]);

      addConversation({
        id: `conv-${Date.now()}`,
        title: result.intent.replace(/_/g, ' '),
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        detectedLanguage: result.detectedLanguage,
        userCommand: result.originalSpeech,
        assistantResponse: result.assistantResponse,
        intent: result.intent,
        entities: result.entities,
        taskExecutionResult: result.requiresConfirmation
          ? 'Pending user confirmation'
          : 'Simulated in frontend sandbox',
        status: result.requiresConfirmation ? 'Requires Approval' : 'Simulated',
        durationSec: 3.5,
        isMock: true,
      });

      if (!result.requiresConfirmation) {
        addTask({
          id: `TSK-${Date.now().toString().slice(-4)}`,
          taskName: result.proposedAction.slice(0, 62),
          category: 'Project management',
          originalVoiceCommand: result.originalSpeech,
          recognisedIntent: result.intent,
          entities: result.entities,
          requestedBy: 'Riya Patel',
          createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
          executionStatus: 'Completed',
          approvalStatus: 'Auto-Authorized',
          requiresConfirmation: false,
          targetSystem: 'Frontend Sandbox',
          notes: 'Simulated from Voice Assistant session.',
          isMock: true,
        });
      }

      if (voiceSettings.responseVoiceEnabled && !isMuted) {
        setVoiceState('speaking');
        const started = speakText(
          result.assistantResponse,
          result.detectedLanguage,
          voiceSettings.speechSpeed,
          voiceSettings.volume / 100,
          () => setVoiceState('completed')
        );
        if (!started) {
          const t4 = window.setTimeout(() => setVoiceState('completed'), 800);
          timersRef.current.push(t4);
        }
      } else {
        setVoiceState('completed');
      }
    }, 1180);

    timersRef.current.push(t1, t2, t3);
  };

  const startLiveMicrophone = async () => {
    if (isMuted) {
      setErrorMessage('Microphone is muted. Unmute before starting voice capture.');
      setVoiceState('error');
      return;
    }

    clearPendingTimers();
    stopSpeaking();
    setErrorMessage(null);
    setLiveTranscript('');
    setVoiceState('listening');

    // Start live Web Audio amplitude meter if microphone is permitted
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        const audioCtx = new AudioContext();
        audioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateBars = () => {
          analyser.getByteFrequencyData(dataArray);
          const levels = Array.from({ length: 32 }, (_, idx) => {
            const val = dataArray[idx % dataArray.length] ?? 0;
            return Math.max(14, Math.round((val / 255) * 95));
          });
          setLiveLevels(levels);
          rafRef.current = requestAnimationFrame(updateBars);
        };
        updateBars();
      }
    } catch {
      // Proceed gracefully with simulated waveform if mic permission is denied or unavailable
    }

    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (RecognitionCtor) {
      const recognition = new RecognitionCtor();
      const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === activeLanguage);
      recognition.lang = langObj?.speechRecognitionLang ?? 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = true;

      let finalCaptured = '';
      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcript = event.results[i][0]?.transcript ?? '';
          if (event.results[i].isFinal) {
            finalCaptured += transcript;
          } else {
            interim += transcript;
          }
        }
        setLiveTranscript((finalCaptured || interim).trim());
      };

      recognition.onerror = (evt) => {
        cleanupAudioCapture();
        if (evt.error === 'not-allowed' || evt.error === 'service-not-allowed') {
          setErrorMessage(
            'Browser microphone permission denied. You can use text input or click an example command below.'
          );
          setVoiceState('error');
        } else {
          // Graceful fallback to idle or allow user to re-try
          setErrorMessage(
            `Speech recognition reported "${evt.error}". Use text input or an example command to test.`
          );
          setVoiceState('error');
        }
      };

      recognition.onend = () => {
        cleanupAudioCapture();
        if (finalCaptured.trim()) {
          runPipelineOnCommand(finalCaptured.trim(), 'browser_speech_api');
        } else {
          setVoiceState((prev) => (prev === 'listening' ? 'idle' : prev));
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
        return;
      } catch {
        // Fallback below
      }
    }

    // Fallback when Web Speech API is unavailable: prompt user with live simulated listening
    setLiveTranscript('Listening in demo mode... click Stop or select an example command.');
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    cleanupAudioCapture();
    if (
      liveTranscript &&
      !liveTranscript.startsWith('Listening in demo mode') &&
      voiceState === 'listening'
    ) {
      runPipelineOnCommand(liveTranscript, 'browser_speech_api');
    } else if (voiceState === 'listening') {
      const sample =
        EXAMPLE_VOICE_COMMANDS.find((c) => c.language === activeLanguage) ??
        EXAMPLE_VOICE_COMMANDS[0];
      runPipelineOnCommand(sample.text, 'mock_demo');
    } else {
      setVoiceState('idle');
    }
  };

  const handleToggleMic = () => {
    if (voiceState === 'listening') {
      stopRecording();
    } else {
      void startLiveMicrophone();
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const text = textInput.trim();
    setTextInput('');
    runPipelineOnCommand(text, 'mock_demo');
  };

  const handleConfirmAction = (result: VoiceCommandResult) => {
    const updated: VoiceCommandResult = {
      ...result,
      executionStatus: 'simulated_completed',
      assistantResponse:
        'Action confirmed and staged in Task Automation (Sandbox). Connect FastAPI connectors for live external execution.',
    };
    setSelectedResult(updated);
    setHistory((prev) => prev.map((item) => (item.id === result.id ? updated : item)));

    addTask({
      id: `TSK-${Date.now().toString().slice(-4)}`,
      taskName: result.proposedAction.slice(0, 62),
      category: 'Email automation',
      originalVoiceCommand: result.originalSpeech,
      recognisedIntent: result.intent,
      entities: result.entities,
      requestedBy: 'Riya Patel',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      executionStatus: 'Completed',
      approvalStatus: 'Approved',
      requiresConfirmation: true,
      targetSystem: 'Frontend Sandbox (Approved by User)',
      notes: 'Explicitly confirmed inside Voice Assistant inspector.',
      isMock: true,
    });

    addAuditLog({
      actor: 'Riya Patel (Admin)',
      action: `Confirmed voice action: ${result.intent}`,
      target: result.proposedAction.slice(0, 48),
      outcome: 'Allowed',
    });
  };

  const handleCancelAction = (result: VoiceCommandResult) => {
    const updated: VoiceCommandResult = {
      ...result,
      executionStatus: 'cancelled',
      assistantResponse: 'Action cancelled before execution. No external system was modified.',
    };
    setSelectedResult(updated);
    setHistory((prev) => prev.map((item) => (item.id === result.id ? updated : item)));
  };

  const handleClearConversation = () => {
    clearPendingTimers();
    stopSpeaking();
    setHistory([]);
    setSelectedResult(null);
    setLiveTranscript('');
    setErrorMessage(null);
    setVoiceState('idle');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Voice Assistant"
        description="Multilingual enterprise command console supporting English, Indian English, Hindi, Gujarati, and code-switching."
        badgeText="Interactive Sandbox"
        actions={
          <button
            type="button"
            onClick={handleClearConversation}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Conversation
          </button>
        }
      />

      <DemoBanner
        title="Voice Execution Boundary"
        message="Microphone capture uses your browser's Web Speech API when available, paired with sandbox intent simulation. Sensitive actions require confirmation and are staged locally without mutating live enterprise systems."
      />

      {/* State & Controls Strip */}
      <Card padding="sm">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <VoiceStateBadge state={voiceState} />

          {/* Interactive State Preview Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-medium text-slate-400">
              Preview State:
            </span>
            {ALL_STATES.map((item) => (
              <button
                key={item.state}
                type="button"
                onClick={() => {
                  clearPendingTimers();
                  if (item.state === 'error') {
                    setErrorMessage(
                      'Simulated microphone/ASR timeout. Check audio device or retry.'
                    );
                  } else {
                    setErrorMessage(null);
                  }
                  setVoiceState(item.state);
                }}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                  voiceState === item.state
                    ? 'bg-blue-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Interactive Voice Console */}
        <div className="space-y-5 xl:col-span-6">
          <Card>
            <CardHeader
              title="Voice Input Console"
              subtitle="Select language & voice profile, then speak or type a command"
            />

            {/* Language & Voice selectors */}
            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Input Language
                </label>
                <select
                  value={activeLanguage}
                  onChange={(e) => setActiveLanguage(e.target.value as typeof activeLanguage)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label} ({lang.nativeName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Response Voice
                </label>
                <select
                  value={voiceSettings.selectedVoiceId}
                  onChange={(e) =>
                    setVoiceSettings((prev) => ({
                      ...prev,
                      selectedVoiceId: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {VOICE_PROFILES.map((vp) => (
                    <option key={vp.id} value={vp.id}>
                      {vp.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Large Animated Microphone Button */}
            <div className="flex flex-col items-center py-4">
              <div className="relative flex items-center justify-center">
                {voiceState === 'listening' && !isMuted && (
                  <motion.span
                    initial={{ scale: 0.9, opacity: 0.6 }}
                    animate={{ scale: 1.45, opacity: 0 }}
                    transition={{ repeat: Infinity, duration: 1.4, ease: 'easeOut' }}
                    className="absolute h-24 w-24 rounded-full bg-blue-200 dark:bg-blue-800/50"
                  />
                )}

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={handleToggleMic}
                  className={`relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border-4 shadow-sm transition-colors ${
                    voiceState === 'listening'
                      ? 'border-blue-200 bg-blue-700 text-white hover:bg-blue-800'
                      : isMuted
                        ? 'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800'
                        : 'border-blue-100 bg-blue-900 text-white hover:bg-blue-800 dark:border-blue-900'
                  }`}
                  aria-label={
                    voiceState === 'listening' ? 'Stop recording' : 'Start recording'
                  }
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

              <p className="mt-3 text-xs font-medium text-slate-700 dark:text-slate-300">
                {voiceState === 'listening'
                  ? 'Listening... click to stop & process'
                  : isMuted
                    ? 'Microphone muted'
                    : 'Click microphone to start speaking'}
              </p>

              {/* Quick Controls Row */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleMic}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {voiceState === 'listening' ? (
                    <>
                      <Square className="h-3.5 w-3.5 text-rose-600" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5 text-blue-700" />
                      Start Recording
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMuted((prev) => !prev);
                    if (voiceState === 'listening') {
                      recognitionRef.current?.stop();
                      cleanupAudioCapture();
                      setVoiceState('idle');
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isMuted
                      ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {isMuted ? (
                    <>
                      <MicOff className="h-3.5 w-3.5" />
                      Unmute Mic
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5" />
                      Mute Mic
                    </>
                  )}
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
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {voiceSettings.responseVoiceEnabled ? (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-blue-700" />
                      Voice Reply On
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-3.5 w-3.5 text-slate-400" />
                      Voice Reply Muted
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Real-Time Waveform */}
            <div className="mt-2">
              <AudioWaveform
                state={voiceState}
                isMuted={isMuted}
                liveLevels={liveLevels}
              />
            </div>

            {/* Live Speech Transcription */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/40">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Live Speech Transcription
                </span>
                <Badge variant="navy">{getLanguageShortCode(activeLanguage)}</Badge>
              </div>
              <p className="mt-1.5 min-h-[1.5rem] text-sm text-slate-900 dark:text-slate-100">
                {liveTranscript || (
                  <span className="text-slate-400">
                    Speech transcript will appear here as you speak or test a command...
                  </span>
                )}
              </p>
            </div>

            {errorMessage && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Text Input Fallback */}
            <form onSubmit={handleTextSubmit} className="mt-4 flex gap-2">
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type a voice command in English, Hindi, Gujarati, or code-switch..."
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </button>
            </form>
          </Card>

          {/* Example Multilingual Commands */}
          <Card>
            <CardHeader
              title="Multilingual Example Commands"
              subtitle="Click any prompt to run the full VoiceX recognition, NLU, and action pipeline"
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {EXAMPLE_VOICE_COMMANDS.map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => runPipelineOnCommand(cmd.text, 'mock_demo')}
                  className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-left text-xs transition-colors hover:border-blue-300 hover:bg-blue-50/60 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-blue-800"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    "{cmd.text}"
                  </span>
                  <Badge variant="navy" className="shrink-0">
                    {getLanguageShortCode(cmd.language)}
                  </Badge>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Right: Inspector + Session Conversation History */}
        <div className="space-y-5 xl:col-span-6">
          <CommandInspector
            result={selectedResult}
            onConfirmAction={handleConfirmAction}
            onCancelAction={handleCancelAction}
          />

          <Card>
            <CardHeader
              title="Session Conversation History"
              subtitle="Select any turn to inspect its NLU breakdown and action status"
              action={<Badge variant="neutral">{history.length} turns</Badge>}
            />

            {history.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500 dark:border-slate-800">
                No turns in this session yet. Try speaking or clicking an example command.
              </p>
            ) : (
              <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
                {history.map((item) => {
                  const isActive = selectedResult?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedResult(item)}
                      className={`w-full rounded-xl border p-3 text-left text-xs transition-colors ${
                        isActive
                          ? 'border-blue-300 bg-blue-50/70 dark:border-blue-700 dark:bg-blue-950/40'
                          : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {item.originalSpeech}
                        </span>
                        <span className="shrink-0 text-[11px] text-slate-400">
                          {item.timestamp}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-slate-600 dark:text-slate-400">
                        {item.assistantResponse}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Badge variant="navy">
                          {getLanguageShortCode(item.detectedLanguage)}
                        </Badge>
                        <Badge variant="neutral">{item.intent}</Badge>
                        <Badge
                          variant={
                            item.executionStatus === 'pending_confirmation'
                              ? 'warning'
                              : item.executionStatus === 'cancelled'
                                ? 'neutral'
                                : 'success'
                          }
                        >
                          {item.executionStatus === 'pending_confirmation'
                            ? 'Requires Approval'
                            : item.executionStatus === 'cancelled'
                              ? 'Cancelled'
                              : 'Simulated'}
                        </Badge>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
