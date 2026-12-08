export type ThemeMode = 'light' | 'dark';

export type LanguageCode = 'en-US' | 'en-IN' | 'hi-IN' | 'gu-IN' | 'hi-en' | 'gu-en';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  shortCode: string;
  nativeName: string;
  speechRecognitionLang: string;
  description: string;
}

export type VoiceState =
  | 'idle'
  | 'listening'
  | 'processing'
  | 'understanding'
  | 'executing'
  | 'speaking'
  | 'completed'
  | 'error';

export interface ExtractedEntity {
  type: string;
  value: string;
  confidence: number;
}

export interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  location: string;
  joiningDate: string;
  salary: number;
}

export interface EmailRecipient {
  employeeId: number;
  name: string;
  email: string;
  department: string;
  deliveryStatus:
    | 'Sent via SMTP'
    | 'Stored on Server'
    | 'Sent (Demo Outbox)'
    | 'Pending Approval';
}

export interface DispatchedEmail {
  id: string;
  subject: string;
  body: string;
  recipients: EmailRecipient[];
  sentAt: string;
  triggerCommand: string;
  status:
    | 'Sent via SMTP'
    | 'Recorded on Backend (SMTP Not Configured)'
    | 'Dispatched (Sandbox)'
    | 'Awaiting Confirmation';
  category: 'Meeting Invite' | 'Announcement' | 'Follow-up';
  smtpDetail?: string;
}

export interface ScheduledMeeting {
  id: string;
  title: string;
  date: string;
  time: string;
  attendeeScope: string;
  attendees: EmailRecipient[];
  createdAt: string;
  triggerCommand: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  dueWhen: string;
  createdAt: string;
  completed: boolean;
}

export interface VoiceActionEffect {
  type:
    | 'meeting_and_mail'
    | 'email_employees'
    | 'reminder_created'
    | 'report_generated'
    | 'employee_lookup'
    | 'employee_added'
    | 'meeting_summary'
    | 'document_search'
    | 'custom_task'
    | 'general_response';
  summaryTitle: string;
  summaryDetail: string;
  dispatchedEmail?: DispatchedEmail;
  scheduledMeeting?: ScheduledMeeting;
  matchedEmployees?: Employee[];
  reminder?: ReminderItem;
}

export interface VoiceCommandResult {
  id: string;
  timestamp: string;
  originalSpeech: string;
  recognisedTranscription: string;
  detectedLanguage: LanguageCode;
  intent: string;
  intentConfidence: number;
  entities: ExtractedEntity[];
  proposedAction: string;
  requiresConfirmation: boolean;
  executionStatus: 'pending_confirmation' | 'simulated_completed' | 'cancelled' | 'error';
  assistantResponse: string;
  dataSource: 'mock_demo' | 'browser_speech_api' | 'backend_api';
  effect?: VoiceActionEffect;
}

export interface VoiceProfile {
  id: string;
  name: string;
  language: LanguageCode;
  gender: 'Neutral' | 'Female' | 'Male';
  accent: string;
  provider: string;
}

export interface ConversationRecord {
  id: string;
  title: string;
  timestamp: string;
  detectedLanguage: LanguageCode;
  userCommand: string;
  assistantResponse: string;
  intent: string;
  entities: ExtractedEntity[];
  taskExecutionResult: string;
  status: 'Completed' | 'Requires Approval' | 'Simulated' | 'Failed';
  durationSec: number;
  isMock: boolean;
}

export type TaskCategory =
  | 'Email automation'
  | 'Calendar management'
  | 'Reminders'
  | 'Document generation'
  | 'Report generation'
  | 'Meeting scheduling'
  | 'Customer follow-ups'
  | 'Project management';

export type TaskStatus =
  | 'Pending'
  | 'Processing'
  | 'Completed'
  | 'Failed'
  | 'Requires Approval';

export type ApprovalStatus = 'Approved' | 'Awaiting Approval' | 'Rejected' | 'Auto-Authorized';

export interface AutomatedTask {
  id: string;
  taskName: string;
  category: TaskCategory;
  originalVoiceCommand: string;
  recognisedIntent: string;
  entities: ExtractedEntity[];
  requestedBy: string;
  createdAt: string;
  executionStatus: TaskStatus;
  approvalStatus: ApprovalStatus;
  requiresConfirmation: boolean;
  targetSystem: string;
  notes: string;
  isMock: boolean;
}

export interface MeetingSpeakerSegment {
  id: string;
  speaker: string;
  timeRange: string;
  language: LanguageCode;
  text: string;
}

export interface MeetingActionItem {
  id: string;
  task: string;
  owner: string;
  dueDate: string;
  completed: boolean;
}

export interface MeetingRecording {
  id: string;
  title: string;
  date: string;
  duration: string;
  status: 'Processed' | 'Uploaded' | 'Awaiting Transcription';
  languagesDetected: LanguageCode[];
  speakerCount: number;
  summary: string;
  decisions: string[];
  actionItems: MeetingActionItem[];
  transcript: MeetingSpeakerSegment[];
  isMock: boolean;
}

export interface DocumentCitation {
  documentId: string;
  documentName: string;
  pageOrSection: string;
  excerpt: string;
}

export interface EnterpriseDocument {
  id: string;
  name: string;
  format: 'PDF' | 'DOCX' | 'TXT';
  sizeLabel: string;
  uploadedAt: string;
  status: 'Indexed (Demo)' | 'Uploaded' | 'Queued for RAG';
  summary: string;
  extractedKeyPoints: string[];
  ragChunks: number;
  isMock: boolean;
}

export interface DocumentQueryResponse {
  id: string;
  question: string;
  answer: string;
  citations: DocumentCitation[];
  timestamp: string;
  mode: 'demo_local_index' | 'rag_backend';
}

export type DatasetProcessingStatus = 'Manifest Loaded' | 'Preprocessed (Sample)' | 'Ready for Training' | 'Awaiting Download';
export type DatasetValidationStatus = 'Validated' | 'Partial Transcripts' | 'Pending Validation';

export interface PipelineStage {
  step: number;
  name: string;
  description: string;
  status: 'Completed (Demo)' | 'In Progress' | 'Pending Backend' | 'Ready';
  progressPercent: number;
  notes: string;
}

export interface DatasetSample {
  id: string;
  datasetId: string;
  language: string;
  languageCode: string;
  domain: string;
  speakerId: string;
  durationSec: number;
  sampleRateHz: number;
  transcript: string;
  split: 'train' | 'validation' | 'test';
  audioStyle: 'Read' | 'Extempore' | 'Conversational';
}

export interface DatasetResource {
  id: string;
  name: string;
  source: 'AI4Bharat' | 'Custom Upload' | 'External Registry';
  supportedLanguages: string[];
  languageCount: number;
  audioSamplesLabel: string;
  transcriptCountLabel: string;
  totalHoursLabel: string;
  transcribedHoursLabel: string;
  version: string;
  license: string;
  datasetSize: string;
  processingStatus: DatasetProcessingStatus;
  validationStatus: DatasetValidationStatus;
  useCases: string[];
  notes: string;
  splits: {
    train: number;
    validation: number;
    test: number;
  };
  manifestSource: string;
  pipeline: PipelineStage[];
}

export interface LanguageMetricRow {
  language: string;
  code: LanguageCode;
  interactions: number;
  accuracyPercent: number;
  werPercent: number;
  cerPercent: number;
  avgTranscriptionMs: number;
  accentErrorRatePercent: number;
  noisyAudioAccuracyPercent: number;
  codeSwitchAccuracyPercent: number;
  manualCorrectionRatePercent: number;
  measurementType: 'Simulated Demo' | 'Measured';
}

export interface ModelConfig {
  experimentName: string;
  modelName: string;
  architecture: 'Conformer-CTC-RNNT' | 'Whisper-Large-v3' | 'IndicConformer-Hybrid' | 'Wav2Vec2-BERT';
  datasetId: string;
  languages: string[];
  batchSize: number;
  learningRate: string;
  epochs: number;
  splitRatio: string;
}

export interface ExperimentRecord {
  id: string;
  config: ModelConfig;
  status: 'Demo Template' | 'Awaiting Training Backend' | 'Baseline Reference';
  epochProgress: string;
  trainingLoss: string;
  validationLoss: string;
  hardwareTarget: string;
  duration: string;
  wer: string;
  cer: string;
  lidAccuracy: string;
  intentAccuracy: string;
  latencyMs: string;
  modelSize: string;
  isDemo: boolean;
}

export interface ReportDefinition {
  id: string;
  title: string;
  category:
    | 'Daily voice activity'
    | 'Weekly assistant performance'
    | 'Monthly task completion'
    | 'Language performance'
    | 'Model performance'
    | 'User activity'
    | 'Failed task analysis';
  description: string;
  lastGenerated: string;
  recordCount: number;
  columns: string[];
  rows: Record<string, string | number>[];
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Manager' | 'Employee';
  department: string;
  status: 'Active' | 'Inactive';
  lastActive: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  outcome: 'Allowed' | 'Requires Approval' | 'Blocked';
}

export interface VoiceSettingsState {
  defaultLanguage: LanguageCode;
  selectedVoiceId: string;
  speechSpeed: number;
  volume: number;
  microphoneSensitivity: number;
  autoLanguageDetection: boolean;
  responseVoiceEnabled: boolean;
}

export interface AIProviderSettings {
  asrProvider: string;
  ttsProvider: string;
  llmProvider: string;
  modelSelection: string;
  apiEndpointEnvVar: string;
  wsEndpointEnvVar: string;
  requireTaskConfirmation: boolean;
  autoExecuteVoiceTasks: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  category: 'system' | 'task' | 'dataset';
}
