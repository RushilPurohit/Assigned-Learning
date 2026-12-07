import type { ExtractedEntity, LanguageCode } from '../types';

export interface ExampleVoiceCommand {
  id: string;
  text: string;
  language: LanguageCode;
  intent: string;
  entities: ExtractedEntity[];
  proposedAction: string;
  requiresConfirmation: boolean;
  assistantResponse: string;
}

export const EXAMPLE_VOICE_COMMANDS: ExampleVoiceCommand[] = [
  {
    id: 'cmd-1',
    text: 'Prepare my daily work report.',
    language: 'en-IN',
    intent: 'generate_daily_work_report',
    entities: [
      { type: 'report_type', value: 'daily_work_report', confidence: 0.97 },
      { type: 'timeframe', value: 'today', confidence: 0.94 },
    ],
    proposedAction: 'Compile today’s completed tasks and draft daily work report in Task Automation queue (Demo).',
    requiresConfirmation: false,
    assistantResponse:
      'I have prepared a draft daily work report in demo mode based on 4 completed tasks and 2 meeting summaries. Connect a live workspace backend to export to your team channel.',
  },
  {
    id: 'cmd-2',
    text: 'Schedule a meeting tomorrow at 11 AM.',
    language: 'en-US',
    intent: 'schedule_meeting',
    entities: [
      { type: 'date', value: 'tomorrow', confidence: 0.96 },
      { type: 'time', value: '11:00 AM', confidence: 0.98 },
      { type: 'action_scope', value: 'external_calendar', confidence: 0.91 },
    ],
    proposedAction: 'Create calendar event for tomorrow at 11:00 AM and dispatch participant invites.',
    requiresConfirmation: true,
    assistantResponse:
      'Calendar scheduling affects external attendees. Please confirm below to stage this mock calendar task for tomorrow at 11:00 AM.',
  },
  {
    id: 'cmd-3',
    text: 'Summarise my unread emails.',
    language: 'en-IN',
    intent: 'summarize_unread_emails',
    entities: [
      { type: 'mailbox_filter', value: 'unread', confidence: 0.98 },
      { type: 'output_format', value: 'executive_summary', confidence: 0.92 },
    ],
    proposedAction: 'Fetch unread messages via mail integration adapter and generate prioritized bullet summary.',
    requiresConfirmation: false,
    assistantResponse:
      'Demo summary: 3 priority unread threads identified — Q4 Vendor Compliance Review (Finance), IndicVoices Pipeline Manifest Check (AI Lab), and Client Onboarding Timeline (Operations).',
  },
  {
    id: 'cmd-4',
    text: 'Create a reminder for tomorrow.',
    language: 'en-US',
    intent: 'create_reminder',
    entities: [
      { type: 'due_date', value: 'tomorrow', confidence: 0.95 },
      { type: 'reminder_channel', value: 'desktop_notification', confidence: 0.89 },
    ],
    proposedAction: 'Add a follow-up reminder scheduled for tomorrow at 09:30 AM.',
    requiresConfirmation: false,
    assistantResponse:
      'Reminder staged in local session for tomorrow at 09:30 AM. No external notification service is connected yet.',
  },
  {
    id: 'cmd-5',
    text: 'Find the latest project document.',
    language: 'en-IN',
    intent: 'search_enterprise_documents',
    entities: [
      { type: 'document_scope', value: 'project', confidence: 0.93 },
      { type: 'sort_order', value: 'latest', confidence: 0.96 },
    ],
    proposedAction: 'Query Document Intelligence local index for most recent project documentation.',
    requiresConfirmation: false,
    assistantResponse:
      'Top match in demo repository: "VoiceX_Enterprise_Architecture_v2.pdf" (updated today). You can inspect extracted citations inside Document Intelligence.',
  },
  {
    id: 'cmd-6',
    text: 'Generate a monthly performance report.',
    language: 'en-US',
    intent: 'generate_performance_report',
    entities: [
      { type: 'report_period', value: 'monthly', confidence: 0.97 },
      { type: 'report_category', value: 'performance', confidence: 0.95 },
    ],
    proposedAction: 'Generate monthly task completion & ASR performance CSV/report draft.',
    requiresConfirmation: true,
    assistantResponse:
      'This will compile a monthly enterprise report across departments. Confirm to queue the mock report generation job.',
  },
  {
    id: 'cmd-7',
    text: 'મારી આજની મીટિંગનું શેડ્યૂલ બતાવો.',
    language: 'gu-IN',
    intent: 'get_today_meeting_schedule',
    entities: [
      { type: 'date', value: 'today (આજની)', confidence: 0.96 },
      { type: 'resource', value: 'meeting_schedule', confidence: 0.97 },
    ],
    proposedAction: 'Retrieve today’s scheduled meetings from calendar adapter (Demo).',
    requiresConfirmation: false,
    assistantResponse:
      'આજની ડેમો મીટિંગ્સ: 10:30 AM — Product Sync, 02:00 PM — AI4Bharat Dataset Review, અને 04:30 PM — Client Follow-up.',
  },
  {
    id: 'cmd-8',
    text: 'कल की मीटिंग का सारांश बताओ।',
    language: 'hi-IN',
    intent: 'summarize_previous_meeting',
    entities: [
      { type: 'date', value: 'yesterday (कल)', confidence: 0.95 },
      { type: 'resource', value: 'meeting_summary', confidence: 0.97 },
    ],
    proposedAction: 'Load yesterday’s meeting transcript summary from Meeting Assistant (Demo).',
    requiresConfirmation: false,
    assistantResponse:
      'कल की मीटिंग का सारांश (डेमो): टीम ने Q4 वॉइस ऑटोमेशन रोलआउट, हिंदी-गुजराती कोड-स्विचिंग एक्यूरेसी और टास्क अप्रूवल फ्लो को अंतिम रूप दिया।',
  },
  {
    id: 'cmd-9',
    text: 'Client ko follow-up email bhej do aaj evening tak.',
    language: 'hi-en',
    intent: 'send_client_followup_email',
    entities: [
      { type: 'recipient_group', value: 'Client', confidence: 0.91 },
      { type: 'deadline', value: 'today evening', confidence: 0.93 },
    ],
    proposedAction: 'Draft and send external client follow-up email via SMTP/Mail connector.',
    requiresConfirmation: true,
    assistantResponse:
      'External email dispatch requires explicit authorization. Please review and confirm before queuing this action.',
  },
  {
    id: 'cmd-10',
    text: 'Project report nu PDF export karine team ne share karo.',
    language: 'gu-en',
    intent: 'export_and_share_report',
    entities: [
      { type: 'format', value: 'PDF', confidence: 0.96 },
      { type: 'recipient', value: 'team', confidence: 0.92 },
    ],
    proposedAction: 'Prepare project report export and share externally with team distribution list.',
    requiresConfirmation: true,
    assistantResponse:
      'Sharing reports externally requires confirmation. Click Approve Action to record this simulated workflow.',
  },
];
