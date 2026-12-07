export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  changeLabel: string;
  trend: 'up' | 'down' | 'neutral';
  description: string;
  isMock: boolean;
}

export const DASHBOARD_KPIS: KpiMetric[] = [
  {
    id: 'total-interactions',
    label: 'Total Voice Interactions',
    value: '12,480',
    changeLabel: '+14.2% vs prior 7d (Demo)',
    trend: 'up',
    description: 'Simulated enterprise command volume across 6 language modes',
    isMock: true,
  },
  {
    id: 'completed-tasks',
    label: 'Successfully Completed Tasks',
    value: '9,842',
    changeLabel: '91.4% completion (Demo)',
    trend: 'up',
    description: 'Authorized workflow automations marked complete in sandbox',
    isMock: true,
  },
  {
    id: 'pending-tasks',
    label: 'Pending Tasks',
    value: '184',
    changeLabel: '24 awaiting approval',
    trend: 'neutral',
    description: 'Tasks queued for manager approval or external connector',
    isMock: true,
  },
  {
    id: 'asr-accuracy',
    label: 'Speech Recognition Accuracy',
    value: '94.6%',
    changeLabel: 'Simulated benchmark',
    trend: 'up',
    description: 'Demo aggregate across English, Hindi, Gujarati, and code-switching',
    isMock: true,
  },
  {
    id: 'avg-response-time',
    label: 'Average Response Time',
    value: '640 ms',
    changeLabel: '-85 ms target latency',
    trend: 'up',
    description: 'End-to-end ASR + intent + action planning latency (mock)',
    isMock: true,
  },
  {
    id: 'active-users',
    label: 'Active Users',
    value: '318',
    changeLabel: '42 departments (Demo)',
    trend: 'up',
    description: 'Simulated enterprise seats active during current cycle',
    isMock: true,
  },
];

export const DAILY_INTERACTION_DATA = [
  { day: 'Mon', interactions: 1620, completed: 1450, failed: 38 },
  { day: 'Tue', interactions: 1840, completed: 1680, failed: 42 },
  { day: 'Wed', interactions: 1950, completed: 1790, failed: 31 },
  { day: 'Thu', interactions: 1780, completed: 1615, failed: 45 },
  { day: 'Fri', interactions: 2140, completed: 1965, failed: 29 },
  { day: 'Sat', interactions: 1490, completed: 1360, failed: 24 },
  { day: 'Sun', interactions: 1660, completed: 1510, failed: 27 },
];

export const LANGUAGE_USAGE_DATA = [
  { name: 'Indian English', code: 'EN-IN', share: 34, count: 4243 },
  { name: 'Hindi-English', code: 'HI-EN', share: 22, count: 2746 },
  { name: 'Standard English', code: 'EN', share: 18, count: 2246 },
  { name: 'Hindi', code: 'HI', share: 13, count: 1622 },
  { name: 'Gujarati', code: 'GU', share: 7, count: 874 },
  { name: 'Gujarati-English', code: 'GU-EN', share: 6, count: 749 },
];

export const INTENT_DISTRIBUTION_DATA = [
  { intent: 'Meeting Scheduling', count: 2840 },
  { intent: 'Email Summarization', count: 2390 },
  { intent: 'Report Generation', count: 1960 },
  { intent: 'Document Search', count: 1720 },
  { intent: 'Reminders & Alerts', count: 1410 },
  { intent: 'Customer Follow-ups', count: 1180 },
];

export const ASR_PERFORMANCE_TREND = [
  { week: 'W1', english: 96.1, hindi: 91.4, gujarati: 89.2, codeSwitch: 86.5 },
  { week: 'W2', english: 96.4, hindi: 92.0, gujarati: 90.1, codeSwitch: 87.8 },
  { week: 'W3', english: 96.8, hindi: 92.8, gujarati: 91.0, codeSwitch: 89.1 },
  { week: 'W4', english: 97.1, hindi: 93.5, gujarati: 91.8, codeSwitch: 90.4 },
];

export const RECENT_ACTIVITIES = [
  {
    id: 'act-1',
    time: '4 mins ago',
    actor: 'Riya Patel',
    command: 'Prepare my daily work report.',
    language: 'EN-IN',
    status: 'Simulated',
    detail: 'Report draft staged for review in Task Automation.',
  },
  {
    id: 'act-2',
    time: '12 mins ago',
    actor: 'Arjun Mehta',
    command: 'Schedule a meeting tomorrow at 11 AM.',
    language: 'EN-IN',
    status: 'Requires Approval',
    detail: 'Calendar invite action awaiting user confirmation.',
  },
  {
    id: 'act-3',
    time: '27 mins ago',
    actor: 'Kiran Desai',
    command: 'મારી આજની મીટિંગનું શેડ્યૂલ બતાવો.',
    language: 'GU',
    status: 'Simulated',
    detail: 'Retrieved 3 mock calendar entries for today.',
  },
  {
    id: 'act-4',
    time: '45 mins ago',
    actor: 'Neha Sharma',
    command: 'कल की मीटिंग का सारांश बताओ।',
    language: 'HI',
    status: 'Simulated',
    detail: 'Displayed summary from Meeting Assistant demo transcript.',
  },
];
