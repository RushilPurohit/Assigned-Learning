import type {
  AIProviderSettings,
  AuditLogEntry,
  NotificationItem,
  ReportDefinition,
  UserAccount,
  VoiceSettingsState,
} from '../types';

export const MOCK_REPORTS: ReportDefinition[] = [
  {
    id: 'rep-daily',
    title: 'Daily Voice Activity Report',
    category: 'Daily voice activity',
    description: 'Hourly command volume, language mix, and simulated completion status.',
    lastGenerated: '2026-12-07 17:00 (Demo)',
    recordCount: 7,
    columns: ['Day', 'Interactions', 'Completed (Demo)', 'Failed / Blocked', 'Primary Language'],
    rows: [
      { Day: '2026-12-01', Interactions: 1620, 'Completed (Demo)': 1450, 'Failed / Blocked': 38, 'Primary Language': 'EN-IN' },
      { Day: '2026-12-02', Interactions: 1840, 'Completed (Demo)': 1680, 'Failed / Blocked': 42, 'Primary Language': 'EN-IN' },
      { Day: '2026-12-03', Interactions: 1950, 'Completed (Demo)': 1790, 'Failed / Blocked': 31, 'Primary Language': 'HI-EN' },
      { Day: '2026-12-04', Interactions: 1780, 'Completed (Demo)': 1615, 'Failed / Blocked': 45, 'Primary Language': 'EN-IN' },
      { Day: '2026-12-05', Interactions: 2140, 'Completed (Demo)': 1965, 'Failed / Blocked': 29, 'Primary Language': 'EN-IN' },
      { Day: '2026-12-06', Interactions: 1490, 'Completed (Demo)': 1360, 'Failed / Blocked': 24, 'Primary Language': 'GU-EN' },
      { Day: '2026-12-07', Interactions: 1660, 'Completed (Demo)': 1510, 'Failed / Blocked': 27, 'Primary Language': 'HI' },
    ],
  },
  {
    id: 'rep-weekly',
    title: 'Weekly Assistant Performance',
    category: 'Weekly assistant performance',
    description: 'Response latency, intent classification confidence, and approval turnarounds.',
    lastGenerated: '2026-12-07 09:00 (Demo)',
    recordCount: 4,
    columns: ['Week', 'Avg Latency (ms)', 'Intent Confidence', 'Approval Rate'],
    rows: [
      { Week: 'Week 1', 'Avg Latency (ms)': 725, 'Intent Confidence': '92.1%', 'Approval Rate': '88.4%' },
      { Week: 'Week 2', 'Avg Latency (ms)': 690, 'Intent Confidence': '93.0%', 'Approval Rate': '90.1%' },
      { Week: 'Week 3', 'Avg Latency (ms)': 665, 'Intent Confidence': '93.8%', 'Approval Rate': '91.5%' },
      { Week: 'Week 4', 'Avg Latency (ms)': 640, 'Intent Confidence': '94.6%', 'Approval Rate': '92.3%' },
    ],
  },
  {
    id: 'rep-monthly-tasks',
    title: 'Monthly Task Completion Summary',
    category: 'Monthly task completion',
    description: 'Category-wise task breakdown across email, calendar, reports, and reminders.',
    lastGenerated: '2026-12-06 18:30 (Demo)',
    recordCount: 5,
    columns: ['Category', 'Total Requests', 'Completed', 'Requires Approval', 'Failed'],
    rows: [
      { Category: 'Meeting scheduling', Total: 2840, Completed: 2510, 'Requires Approval': 290, Failed: 40 },
      { Category: 'Email automation', Total: 2390, Completed: 2010, 'Requires Approval': 345, Failed: 35 },
      { Category: 'Report generation', Total: 1960, Completed: 1840, 'Requires Approval': 95, Failed: 25 },
      { Category: 'Reminders', Total: 1410, Completed: 1385, 'Requires Approval': 15, Failed: 10 },
      { Category: 'Customer follow-ups', Total: 1180, Completed: 980, 'Requires Approval': 160, Failed: 40 },
    ],
  },
  {
    id: 'rep-language',
    title: 'Language Performance Matrix',
    category: 'Language performance',
    description: 'Simulated WER, CER, and code-switching accuracy across all 6 language modes.',
    lastGenerated: '2026-12-07 12:00 (Demo)',
    recordCount: 6,
    columns: ['Language', 'Accuracy (%)', 'WER (%)', 'CER (%)', 'Avg Latency (ms)'],
    rows: [
      { Language: 'Standard English', 'Accuracy (%)': 97.1, 'WER (%)': 3.8, 'CER (%)': 1.4, 'Avg Latency (ms)': 490 },
      { Language: 'Indian English', 'Accuracy (%)': 95.8, 'WER (%)': 5.1, 'CER (%)': 2.1, 'Avg Latency (ms)': 530 },
      { Language: 'Hindi', 'Accuracy (%)': 93.5, 'WER (%)': 7.4, 'CER (%)': 3.1, 'Avg Latency (ms)': 610 },
      { Language: 'Gujarati', 'Accuracy (%)': 91.8, 'WER (%)': 8.9, 'CER (%)': 3.8, 'Avg Latency (ms)': 645 },
      { Language: 'Hindi-English Code-Switch', 'Accuracy (%)': 90.4, 'WER (%)': 10.2, 'CER (%)': 4.6, 'Avg Latency (ms)': 685 },
      { Language: 'Gujarati-English Code-Switch', 'Accuracy (%)': 88.9, 'WER (%)': 11.6, 'CER (%)': 5.2, 'Avg Latency (ms)': 710 },
    ],
  },
  {
    id: 'rep-failed',
    title: 'Failed & Blocked Task Analysis',
    category: 'Failed task analysis',
    description: 'Diagnostic breakdown of offline connector failures and rejected approvals.',
    lastGenerated: '2026-12-07 16:00 (Demo)',
    recordCount: 3,
    columns: ['Task ID', 'Category', 'Failure Reason', 'Environment'],
    rows: [
      { 'Task ID': 'TSK-2035', Category: 'Customer follow-ups', 'Failure Reason': 'External CRM connector offline', Environment: 'Frontend Sandbox' },
      { 'Task ID': 'TSK-2029', Category: 'Email automation', 'Failure Reason': 'Missing Manager approval within SLA', Environment: 'Frontend Sandbox' },
      { 'Task ID': 'TSK-2018', Category: 'Document generation', 'Failure Reason': 'PDF worker not attached', Environment: 'Frontend Sandbox' },
    ],
  },
];

export const MOCK_USERS: UserAccount[] = [
  {
    id: 'USR-01',
    name: 'Riya Patel',
    email: 'riya.patel@voicex-enterprise.example',
    role: 'Admin',
    department: 'Platform Operations',
    status: 'Active',
    lastActive: 'Online (Current Demo Session)',
  },
  {
    id: 'USR-02',
    name: 'Arjun Mehta',
    email: 'arjun.mehta@voicex-enterprise.example',
    role: 'Manager',
    department: 'Voice Engineering',
    status: 'Active',
    lastActive: '12 mins ago',
  },
  {
    id: 'USR-03',
    name: 'Neha Sharma',
    email: 'neha.sharma@voicex-enterprise.example',
    role: 'Manager',
    department: 'AI4Bharat Speech Lab',
    status: 'Active',
    lastActive: '38 mins ago',
  },
  {
    id: 'USR-04',
    name: 'Kiran Desai',
    email: 'kiran.desai@voicex-enterprise.example',
    role: 'Employee',
    department: 'Regional Operations',
    status: 'Active',
    lastActive: '1 hour ago',
  },
];

export const MOCK_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-901',
    timestamp: '2026-12-07 16:45:12',
    actor: 'Riya Patel (Admin)',
    action: 'Updated task confirmation policy',
    target: 'External Email & Calendar Gate',
    outcome: 'Allowed',
  },
  {
    id: 'AUD-902',
    timestamp: '2026-12-07 16:30:04',
    actor: 'VoiceX Intent Router',
    action: 'Staged external client email task (TSK-2041)',
    target: 'SMTP Connector',
    outcome: 'Requires Approval',
  },
  {
    id: 'AUD-903',
    timestamp: '2026-12-07 15:18:49',
    actor: 'Kiran Desai (Employee)',
    action: 'Attempted production model config deletion',
    target: 'EXP-DEMO-01',
    outcome: 'Blocked',
  },
];

export const INITIAL_VOICE_SETTINGS: VoiceSettingsState = {
  defaultLanguage: 'en-IN',
  selectedVoiceId: 'vx-en-in-1',
  speechSpeed: 1.0,
  volume: 80,
  microphoneSensitivity: 70,
  autoLanguageDetection: true,
  responseVoiceEnabled: true,
};

export const INITIAL_AI_SETTINGS: AIProviderSettings = {
  asrProvider: 'Modular ASR Gateway (IndicConformer / Whisper Ready)',
  ttsProvider: 'Modular TTS Gateway (IndicTTS / Web Speech Fallback)',
  llmProvider: 'Modular NLU / LLM Adapter (FastAPI Backend)',
  modelSelection: 'indicconformer-hybrid-v1 (Profile)',
  apiEndpointEnvVar: 'VITE_API_BASE_URL (Configured via environment)',
  wsEndpointEnvVar: 'VITE_WS_BASE_URL (Configured via environment)',
  requireTaskConfirmation: true,
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: '2 Tasks Require Approval',
    message: 'TSK-2041 (Email) and TSK-2040 (Meeting) are waiting for confirmation.',
    timestamp: 'Just now',
    read: false,
    category: 'task',
  },
  {
    id: 'notif-2',
    title: 'IndicVoices Manifest Loaded',
    message: 'AI4Bharat IndicVoices metadata (22 languages, 12,000 hrs) ready for inspection.',
    timestamp: '18m ago',
    read: false,
    category: 'dataset',
  },
  {
    id: 'notif-3',
    title: 'Frontend Sandbox Active',
    message: 'Backend FastAPI service is not connected; clearly labelled demo data is active.',
    timestamp: '1h ago',
    read: true,
    category: 'system',
  },
];
