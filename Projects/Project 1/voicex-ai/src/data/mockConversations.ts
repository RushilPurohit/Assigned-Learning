import type { ConversationRecord } from '../types';

export const MOCK_CONVERSATIONS: ConversationRecord[] = [
  {
    id: 'conv-101',
    title: 'Daily Work Report Preparation',
    timestamp: '2026-12-07 16:45',
    detectedLanguage: 'en-IN',
    userCommand: 'Prepare my daily work report.',
    assistantResponse:
      'Drafted daily work report with 4 completed tasks and 2 pending approvals in sandbox mode.',
    intent: 'generate_daily_work_report',
    entities: [
      { type: 'report_type', value: 'daily_work_report', confidence: 0.97 },
      { type: 'timeframe', value: 'today', confidence: 0.94 },
    ],
    taskExecutionResult: 'Simulated: Report draft queued',
    status: 'Simulated',
    durationSec: 4.2,
    isMock: true,
  },
  {
    id: 'conv-102',
    title: 'Tomorrow 11 AM Meeting Request',
    timestamp: '2026-12-07 15:20',
    detectedLanguage: 'en-US',
    userCommand: 'Schedule a meeting tomorrow at 11 AM.',
    assistantResponse:
      'Calendar invite staged for tomorrow 11:00 AM. Waiting for user approval before external dispatch.',
    intent: 'schedule_meeting',
    entities: [
      { type: 'date', value: '2026-12-08', confidence: 0.96 },
      { type: 'time', value: '11:00 AM', confidence: 0.98 },
    ],
    taskExecutionResult: 'Pending user confirmation',
    status: 'Requires Approval',
    durationSec: 3.8,
    isMock: true,
  },
  {
    id: 'conv-103',
    title: 'Gujarati Today Schedule Inquiry',
    timestamp: '2026-12-07 13:10',
    detectedLanguage: 'gu-IN',
    userCommand: 'મારી આજની મીટિંગનું શેડ્યૂલ બતાવો.',
    assistantResponse:
      'આજની 3 ડેમો મીટિંગ્સ મળી: 10:30 AM Product Sync, 02:00 PM Dataset Review, 04:30 PM Client Follow-up.',
    intent: 'get_today_meeting_schedule',
    entities: [
      { type: 'date', value: 'today', confidence: 0.96 },
      { type: 'resource', value: 'meeting_schedule', confidence: 0.97 },
    ],
    taskExecutionResult: 'Simulated: Returned 3 mock meetings',
    status: 'Completed',
    durationSec: 4.9,
    isMock: true,
  },
  {
    id: 'conv-104',
    title: 'Hindi Previous Meeting Summary',
    timestamp: '2026-12-07 11:05',
    detectedLanguage: 'hi-IN',
    userCommand: 'कल की मीटिंग का सारांश बताओ।',
    assistantResponse:
      'कल की मीटिंग का सारांश: Q4 वॉइस ऑटोमेशन रोडमैप और कोड-स्विचिंग मॉडल मूल्यांकन पर निर्णय लिए गए।',
    intent: 'summarize_previous_meeting',
    entities: [
      { type: 'date', value: 'yesterday', confidence: 0.95 },
      { type: 'resource', value: 'meeting_summary', confidence: 0.97 },
    ],
    taskExecutionResult: 'Simulated: Summary displayed',
    status: 'Completed',
    durationSec: 5.1,
    isMock: true,
  },
  {
    id: 'conv-105',
    title: 'Hinglish Client Follow-up Email',
    timestamp: '2026-12-06 18:15',
    detectedLanguage: 'hi-en',
    userCommand: 'Client ko follow-up email bhej do aaj evening tak.',
    assistantResponse:
      'External email draft created. Approval required from Manager or User before sending.',
    intent: 'send_client_followup_email',
    entities: [
      { type: 'recipient_group', value: 'Client', confidence: 0.91 },
      { type: 'deadline', value: 'evening', confidence: 0.93 },
    ],
    taskExecutionResult: 'Awaiting authorization',
    status: 'Requires Approval',
    durationSec: 4.4,
    isMock: true,
  },
  {
    id: 'conv-106',
    title: 'Gujlish Project Report Export',
    timestamp: '2026-12-06 14:40',
    detectedLanguage: 'gu-en',
    userCommand: 'Project report nu PDF export karine team ne share karo.',
    assistantResponse:
      'PDF architecture preview ready; CSV export executed locally while awaiting backend mail connector.',
    intent: 'export_and_share_report',
    entities: [
      { type: 'format', value: 'PDF', confidence: 0.96 },
      { type: 'recipient', value: 'team', confidence: 0.92 },
    ],
    taskExecutionResult: 'Simulated: Staged for sharing',
    status: 'Simulated',
    durationSec: 4.7,
    isMock: true,
  },
];
