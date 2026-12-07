import type { EnterpriseDocument, MeetingRecording } from '../types';

export const MOCK_MEETINGS: MeetingRecording[] = [
  {
    id: 'MTG-01',
    title: 'Q4 Multilingual Voice Rollout & IndicVoices Review',
    date: '2026-12-06 15:00',
    duration: '34m 18s',
    status: 'Processed',
    languagesDetected: ['en-IN', 'hi-en'],
    speakerCount: 3,
    summary:
      'Reviewed baseline ASR targets for Indian English, Hindi, Gujarati, and code-switched enterprise commands. Agreed to integrate AI4Bharat IndicVoices manifest metadata and enforce confirmation gates on all external email and calendar actions.',
    decisions: [
      'Enforce explicit approval workflow for external email, calendar, and CRM mutations.',
      'Prioritize IndicVoices extempore & conversational splits for Hindi and Gujarati fine-tuning.',
      'Expose clearly labelled Demo vs Measured tags across analytics dashboards.',
    ],
    actionItems: [
      {
        id: 'ai-1',
        task: 'Verify Gujarati and Hindi manifest counts against IndicVoices README',
        owner: 'Neha Sharma',
        dueDate: '2026-12-09',
        completed: true,
      },
      {
        id: 'ai-2',
        task: 'Configure FastAPI WebSocket contract for streaming ASR transcripts',
        owner: 'Arjun Mehta',
        dueDate: '2026-12-12',
        completed: false,
      },
      {
        id: 'ai-3',
        task: 'Review noisy office audio samples from Svarah benchmark',
        owner: 'Kiran Desai',
        dueDate: '2026-12-14',
        completed: false,
      },
    ],
    transcript: [
      {
        id: 'seg-1',
        speaker: 'Arjun Mehta (Engineering Lead)',
        timeRange: '00:00 - 00:42',
        language: 'en-IN',
        text: 'Let us review the VoiceX AI architecture before connecting the FastAPI backend. First priority is keeping the confirmation gate strict for irreversible actions.',
      },
      {
        id: 'seg-2',
        speaker: 'Neha Sharma (ML Engineer)',
        timeRange: '00:43 - 01:28',
        language: 'hi-en',
        text: 'Haan, IndicVoices manifest mein 22 languages aur 12,000 hours ka breakdown hai. Hum Gujarati aur Hindi subsets ko pehle stage karenge.',
      },
      {
        id: 'seg-3',
        speaker: 'Kiran Desai (Product Manager)',
        timeRange: '01:29 - 02:10',
        language: 'en-IN',
        text: 'Agreed. Also ensure the dashboard never displays mock numbers as production model accuracy until training runs complete.',
      },
    ],
    isMock: true,
  },
  {
    id: 'MTG-02',
    title: 'Gujarat Regional Operations Weekly Sync',
    date: '2026-12-07 10:30',
    duration: '19m 45s',
    status: 'Processed',
    languagesDetected: ['gu-IN', 'gu-en'],
    speakerCount: 2,
    summary:
      'Discussed Gujarati-English voice command accuracy for field inventory checks and daily report generation.',
    decisions: [
      'Adopt bilingual Gujarati-English command templates for warehouse supervisors.',
    ],
    actionItems: [
      {
        id: 'ai-4',
        task: 'Collect 50 domain-specific Gujarati-English warehouse phrases for lexicon evaluation',
        owner: 'Riya Patel',
        dueDate: '2026-12-11',
        completed: false,
      },
    ],
    transcript: [
      {
        id: 'seg-4',
        speaker: 'Riya Patel (Ops Lead)',
        timeRange: '00:00 - 00:35',
        language: 'gu-en',
        text: 'Aaj thi field supervisors Gujarati-English ma daily status update voice command thi mokli shakse.',
      },
      {
        id: 'seg-5',
        speaker: 'Kiran Desai (Product Manager)',
        timeRange: '00:36 - 01:12',
        language: 'gu-IN',
        text: 'સરસ, આપણે દરેક એક્સટર્નલ રિપોર્ટ શેર કરતા પહેલા કન્ફર્મેશન સ્ટેપ ચાલુ રાખીશું.',
      },
    ],
    isMock: true,
  },
  {
    id: 'MTG-03',
    title: 'Vendor Onboarding Audio Recording',
    date: '2026-12-07 14:15',
    duration: '12m 04s',
    status: 'Awaiting Transcription',
    languagesDetected: ['en-US'],
    speakerCount: 2,
    summary: 'Audio uploaded to demo workspace; awaiting ASR transcription pipeline.',
    decisions: [],
    actionItems: [],
    transcript: [],
    isMock: true,
  },
];

export const MOCK_DOCUMENTS: EnterpriseDocument[] = [
  {
    id: 'DOC-01',
    name: 'VoiceX_Enterprise_Architecture_v2.pdf',
    format: 'PDF',
    sizeLabel: '2.4 MB',
    uploadedAt: '2026-12-07 09:30',
    status: 'Indexed (Demo)',
    summary:
      'Defines the modular provider architecture for VoiceX AI, separating ASR, Intent/NER, LLM reasoning, and TTS behind FastAPI WebSocket and REST boundaries.',
    extractedKeyPoints: [
      'Modular AI provider abstraction avoids vendor lock-in across ASR, LLM, and TTS.',
      'Sensitive task categories require role-based authorization and explicit confirmation.',
      'Supports Standard English, Indian English, Hindi, Gujarati, and code-switching.',
    ],
    ragChunks: 48,
    isMock: true,
  },
  {
    id: 'DOC-02',
    name: 'AI4Bharat_IndicVoices_Integration_Spec.docx',
    format: 'DOCX',
    sizeLabel: '1.1 MB',
    uploadedAt: '2026-12-06 16:40',
    status: 'Indexed (Demo)',
    summary:
      'Documents the 9-stage audio preprocessing pipeline (16 kHz mono WAV resampling, chunking via create_indicvoices.py, manifest generation via create_manifest.sh, and NeMo Hybrid RNNT-CTC training).',
    extractedKeyPoints: [
      'Audio standardized to 16,000 Hz mono WAV before manifest generation.',
      'IndicVoices covers 22 Indian languages with read (8%), extempore (76%), and conversational (15%) speech.',
      'Annotation workflows align with AI4Bharat Kathbath and Shoonya tooling.',
    ],
    ragChunks: 31,
    isMock: true,
  },
  {
    id: 'DOC-03',
    name: 'Enterprise_Security_Approval_Policy.txt',
    format: 'TXT',
    sizeLabel: '84 KB',
    uploadedAt: '2026-12-05 11:20',
    status: 'Queued for RAG',
    summary:
      'Internal policy detailing Admin, Manager, and Employee permission scopes, audit logging requirements, and secret-management rules.',
    extractedKeyPoints: [
      'API keys and credentials must remain exclusively in server-side environment secrets.',
      'All external emails, calendar invites, and CRM updates require confirmation.',
    ],
    ragChunks: 12,
    isMock: true,
  },
];
