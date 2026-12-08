import { EXAMPLE_VOICE_COMMANDS } from '../../data/mockVoiceCommands';
import type {
  DispatchedEmail,
  EmailRecipient,
  Employee,
  ExtractedEntity,
  LanguageCode,
  ReminderItem,
  ScheduledMeeting,
  VoiceCommandResult,
} from '../../types';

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
  onstart: (() => void) | null;
  onspeechstart: (() => void) | null;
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
  if (/\b(karo|bhej|kal|aaj|mera|meri|mein|hai|aur|kya|batao|sabhi)\b/.test(lower)) return 'hi-en';
  if (/\b(maru|mari|aaje|kale|karine|moklo|batavo|che|nu|ne|badha)\b/.test(lower)) return 'gu-en';

  return fallback;
}

function extractTimePhrase(text: string): string {
  const match = text.match(/\b(\d{1,2}(?::\d{2})?\s*(?:am|pm|a\.m\.|p\.m\.))\b/i);
  if (match) {
    const raw = match[1].toUpperCase().replace(/\./g, '').replace(/\s+/g, '');
    const numMatch = raw.match(/^(\d{1,2}(?::\d{2})?)(AM|PM)$/);
    if (numMatch) {
      const hm = numMatch[1].includes(':') ? numMatch[1] : `${numMatch[1]}:00`;
      return `${hm} ${numMatch[2]}`;
    }
    return match[1].toUpperCase();
  }
  const hourMatch = text.match(/\bat\s+(\d{1,2})(?:\s|$)/i);
  if (hourMatch) return `${hourMatch[1]}:00`;
  return '11:00 AM';
}

function extractDatePhrase(text: string, defaultToday = false): string {
  const lower = text.toLowerCase();
  if (lower.includes('tomorrow') || lower.includes('kal') || lower.includes('કાલે')) {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return `Tomorrow (${d.toISOString().slice(0, 10)})`;
  }
  if (lower.includes('today') || lower.includes('aaj') || lower.includes('આજ') || defaultToday) {
    return `Today (${new Date().toISOString().slice(0, 10)})`;
  }
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `Tomorrow (${d.toISOString().slice(0, 10)})`;
}

function extractLocationPhrase(text: string): string | null {
  const match = text.match(
    /\b(?:in|at|on)\s+((?:his|her|their|the|our)?\s*(?:office|cabin|room|conference room|meeting room|boardroom|zoom|google meet|teams|hall|vadodara|ahmedabad|surat|rajkot)[a-z0-9\s-]*)/i
  );
  if (match?.[1]) {
    return match[1].trim().replace(/[.,!?]+$/, '');
  }
  return null;
}

function detectOrganizer(text: string, employees: Employee[]): Employee | null {
  const lower = text.toLowerCase();
  for (const emp of employees) {
    const full = emp.name.toLowerCase();
    const first = full.split(' ')[0];
    const organizerPattern = new RegExp(
      `\\b(?:${full}|${first})\\s+(?:is\\s+planning|is\\s+calling|is\\s+hosting|is\\s+arranging|is\\s+fixing|wants|scheduled|planned|called)\\b`,
      'i'
    );
    if (organizerPattern.test(lower)) {
      return emp;
    }
  }
  return null;
}

function resolveTargetEmployees(
  text: string,
  employees: Employee[],
  excludeOrganizer?: Employee | null
): { scopeLabel: string; targets: Employee[] } {
  const lower = text.toLowerCase();

  if (/\b(all\s+employees|everyone|all\s+team|all\s+staff|whole\s+team|entire\s+team|everybody|sabhi|બધા)\b/i.test(lower)) {
    return { scopeLabel: `All Employees (${employees.length})`, targets: employees };
  }

  const departments = ['IT', 'HR', 'Finance', 'Marketing'];
  const matchedDept = departments.find((dept) =>
    new RegExp(`\\b${dept.toLowerCase()}\\b`, 'i').test(lower)
  );
  if (matchedDept) {
    const deptMatches = employees.filter(
      (e) => e.department.toLowerCase() === matchedDept.toLowerCase()
    );
    if (deptMatches.length > 0) {
      return { scopeLabel: `${matchedDept} Department`, targets: deptMatches };
    }
  }

  const locations = ['Vadodara', 'Ahmedabad', 'Surat', 'Rajkot'];
  const matchedLoc = locations.find((loc) =>
    new RegExp(`\\b${loc.toLowerCase()}\\b`, 'i').test(lower)
  );
  if (matchedLoc) {
    const locMatches = employees.filter(
      (e) => e.location.toLowerCase() === matchedLoc.toLowerCase()
    );
    if (locMatches.length > 0) {
      return { scopeLabel: `${matchedLoc} Office`, targets: locMatches };
    }
  }

  const namedMatches = employees.filter((emp) => {
    if (excludeOrganizer && emp.id === excludeOrganizer.id) return false;
    const full = emp.name.toLowerCase();
    const first = full.split(' ')[0];
    return lower.includes(full) || (first.length >= 3 && new RegExp(`\\b${first}\\b`, 'i').test(lower));
  });
  if (namedMatches.length > 0) {
    return {
      scopeLabel: namedMatches.map((e) => e.name).join(', '),
      targets: namedMatches,
    };
  }

  return { scopeLabel: `All Employees (${employees.length})`, targets: employees };
}

function toRecipients(
  targets: Employee[],
  requiresConfirmation: boolean
): EmailRecipient[] {
  return targets.map((emp) => ({
    employeeId: emp.id,
    name: emp.name,
    email: emp.email,
    department: emp.department,
    deliveryStatus: requiresConfirmation ? 'Pending Approval' : 'Sent (Demo Outbox)',
  }));
}

export function analyzeVoiceCommand(
  inputText: string,
  selectedLanguage: LanguageCode,
  autoDetect: boolean,
  source: 'mock_demo' | 'browser_speech_api' = 'mock_demo',
  employees: Employee[] = [],
  requireConfirmationBeforeSend = false
): VoiceCommandResult {
  const cleaned = inputText.trim();
  const lower = cleaned.toLowerCase();
  const nowStamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const shortTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const exactPreset = EXAMPLE_VOICE_COMMANDS.find(
    (cmd) => cmd.text.toLowerCase() === lower
  );

  const detectedLanguage = autoDetect
    ? exactPreset?.language ?? detectLanguageHeuristic(cleaned, selectedLanguage)
    : selectedLanguage;

  const hasTimeMention = /\b\d{1,2}(?::\d{2})?\s*(?:am|pm|a\.m\.|p\.m\.)\b/i.test(cleaned);
  const locationPhrase = extractLocationPhrase(cleaned);
  const organizer = detectOrganizer(cleaned, employees);

  const isMeetingShow =
    (lower.includes('schedule') || lower.includes('summary') || lower.includes('show') || lower.includes('બતાવો') || lower.includes('बताओ') || lower.includes('सारांश')) &&
    (lower.includes('today') || lower.includes('yesterday') || lower.includes('આજની') || lower.includes('कल')) &&
    !lower.includes('fix') &&
    !lower.includes('plan');

  const isMeetingOrUrgentPlan =
    !isMeetingShow &&
    (/\b(meeting|meet|urgent|sync|huddle|discussion|briefing|conference|planning|arrange|fix|schedule|मीटिंग|મીટિંગ)\b/i.test(
      lower
    ) ||
      (hasTimeMention && (Boolean(organizer) || Boolean(locationPhrase))));

  const isEmployeeLookup =
    !isMeetingOrUrgentPlan &&
    /\b(find|search|show|list|who|details|contact|phone|email of|working in|employees in)\b/i.test(
      lower
    ) &&
    (/\b(employee|employees|staff|team|it|hr|finance|marketing|vadodara|ahmedabad|surat|rajkot)\b/i.test(
      lower
    ) ||
      employees.some((e) => lower.includes(e.name.toLowerCase()) || lower.includes(e.name.toLowerCase().split(' ')[0])));

  const isAddEmployee =
    /\b(add\s+(?:new\s+)?employee|hire|onboard)\b/i.test(lower);

  const isSendEmailOrNotify =
    !isMeetingOrUrgentPlan &&
    !isEmployeeLookup &&
    /\b(mail|email|send|inform|tell|notify|announce|message|alert|share|bhej|moklo)\b/i.test(
      lower
    ) &&
    !lower.includes('unread') &&
    !lower.includes('summari');

  const isReminder =
    /\b(reminder|remind\s+me|don't\s+forget)\b/i.test(lower);

  const isReport =
    /\b(report)\b/i.test(lower) && !isSendEmailOrNotify;

  const isUnreadEmails =
    lower.includes('unread') || (lower.includes('summari') && lower.includes('email'));

  const isDocSearch =
    lower.includes('document') || lower.includes('find the latest');

  // 1. Meeting / Urgent Plan / Gathering -> Schedule Meeting & Mail Employees
  if (isMeetingOrUrgentPlan) {
    const defaultToday = lower.includes('urgent') || (hasTimeMention && !lower.includes('tomorrow'));
    const meetingDate = extractDatePhrase(cleaned, defaultToday);
    const meetingTime = extractTimePhrase(cleaned);
    const { scopeLabel, targets } = resolveTargetEmployees(cleaned, employees, organizer);
    const recipients = toRecipients(targets, requireConfirmationBeforeSend);

    const isUrgent = lower.includes('urgent');
    const meetingTitle = organizer
      ? `${isUrgent ? 'Urgent ' : ''}Meeting — ${organizer.name}`
      : isUrgent
        ? 'Urgent Team Meeting'
        : 'Team Sync & Project Review Meeting';

    const meeting: ScheduledMeeting = {
      id: `MTG-${Date.now().toString().slice(-4)}`,
      title: meetingTitle,
      date: meetingDate,
      time: meetingTime,
      attendeeScope: scopeLabel,
      attendees: recipients,
      createdAt: nowStamp,
      triggerCommand: cleaned,
    };

    const email: DispatchedEmail = {
      id: `MAIL-${Date.now().toString().slice(-4)}`,
      subject: `${isUrgent ? 'Urgent: ' : ''}${meetingTitle} (${meetingDate} at ${meetingTime})`,
      body: [
        `Hello ${scopeLabel},`,
        '',
        organizer
          ? `${organizer.name} (${organizer.designation}, ${organizer.department}) has planned ${isUrgent ? 'an urgent' : 'a'} meeting.`
          : `A ${isUrgent ? 'urgent ' : ''}meeting has been scheduled via VoiceX AI.`,
        `Date: ${meetingDate}`,
        `Time: ${meetingTime}`,
        ...(locationPhrase ? [`Location: ${locationPhrase}`] : []),
        '',
        `Instruction: "${cleaned}"`,
        '',
        'Please join on time.',
        'Regards,',
        organizer ? organizer.name : 'Admin',
      ].join('\n'),
      recipients,
      sentAt: nowStamp,
      triggerCommand: cleaned,
      status: requireConfirmationBeforeSend ? 'Awaiting Confirmation' : 'Dispatched (Sandbox)',
      category: 'Meeting Invite',
    };

    const entities: ExtractedEntity[] = [
      ...(organizer ? [{ type: 'organizer', value: organizer.name, confidence: 0.96 }] : []),
      { type: 'date', value: meetingDate, confidence: 0.95 },
      { type: 'time', value: meetingTime, confidence: 0.97 },
      ...(locationPhrase ? [{ type: 'location', value: locationPhrase, confidence: 0.92 }] : []),
      { type: 'recipients', value: `${targets.length} employees (${scopeLabel})`, confidence: 0.95 },
    ];

    return {
      id: `cmd-${Date.now()}`,
      timestamp: shortTime,
      originalSpeech: cleaned,
      recognisedTranscription: cleaned,
      detectedLanguage,
      intent: 'schedule_meeting_and_mail_employees',
      intentConfidence: 0.96,
      entities,
      proposedAction: `Scheduled "${meetingTitle}" for ${meetingDate} at ${meetingTime}${locationPhrase ? ` (${locationPhrase})` : ''} and prepared email for ${targets.length} employees.`,
      requiresConfirmation: requireConfirmationBeforeSend,
      executionStatus: requireConfirmationBeforeSend ? 'pending_confirmation' : 'simulated_completed',
      assistantResponse: requireConfirmationBeforeSend
        ? `${meetingTitle} prepared for ${meetingDate} at ${meetingTime}${locationPhrase ? ` in ${locationPhrase}` : ''}. Confirm below to notify ${targets.length} employees.`
        : `Done. Scheduled ${meetingTitle} for ${meetingDate} at ${meetingTime}${locationPhrase ? ` in ${locationPhrase}` : ''} and sent invitation emails to ${targets.length} employees.`,
      dataSource: source,
      effect: {
        type: 'meeting_and_mail',
        summaryTitle: `${meetingTitle} & ${targets.length} Employees Mailed`,
        summaryDetail: `${meetingDate} at ${meetingTime}${locationPhrase ? ` · Location: ${locationPhrase}` : ''}`,
        dispatchedEmail: email,
        scheduledMeeting: meeting,
      },
    };
  }

  // 2. Employee Directory Lookup
  if (isEmployeeLookup) {
    const { scopeLabel, targets } = resolveTargetEmployees(cleaned, employees);
    return {
      id: `cmd-${Date.now()}`,
      timestamp: shortTime,
      originalSpeech: cleaned,
      recognisedTranscription: cleaned,
      detectedLanguage,
      intent: 'lookup_employees',
      intentConfidence: 0.94,
      entities: [{ type: 'directory_filter', value: scopeLabel, confidence: 0.94 }],
      proposedAction: `Retrieved ${targets.length} matching employee(s) from directory.`,
      requiresConfirmation: false,
      executionStatus: 'simulated_completed',
      assistantResponse: `Found ${targets.length} employee(s) for ${scopeLabel}: ${targets.map((e) => `${e.name} (${e.email})`).join(', ')}.`,
      dataSource: source,
      effect: {
        type: 'employee_lookup',
        summaryTitle: `Employee Directory Match (${targets.length})`,
        summaryDetail: scopeLabel,
        matchedEmployees: targets,
      },
    };
  }

  // 3. Add Employee
  if (isAddEmployee) {
    const deptMatch = cleaned.match(/\b(IT|HR|Finance|Marketing)\b/i);
    const department = deptMatch
      ? deptMatch[1].toUpperCase() === 'IT' || deptMatch[1].toUpperCase() === 'HR'
        ? deptMatch[1].toUpperCase()
        : deptMatch[1]
      : 'IT';
    const nameMatch = cleaned
      .replace(/add\s+(?:new\s+)?employee\s+/i, '')
      .split(/\s+(?:in|to|as|from)\s+/i)[0]
      ?.trim();
    const empName = nameMatch && nameMatch.length > 1 ? nameMatch : 'New Team Member';
    const firstSlug = empName.toLowerCase().replace(/[^a-z0-9]+/g, '.');
    const newId = Math.max(100, ...employees.map((e) => e.id)) + 1;
    const newEmp: Employee = {
      id: newId,
      name: empName,
      email: `${firstSlug}@gmail.com`,
      phone: '9876500000',
      department,
      designation: `${department} Associate`,
      location: 'Ahmedabad',
      joiningDate: new Date().toISOString().slice(0, 10),
      salary: 35000,
    };

    return {
      id: `cmd-${Date.now()}`,
      timestamp: shortTime,
      originalSpeech: cleaned,
      recognisedTranscription: cleaned,
      detectedLanguage,
      intent: 'add_employee',
      intentConfidence: 0.92,
      entities: [
        { type: 'name', value: newEmp.name, confidence: 0.92 },
        { type: 'department', value: newEmp.department, confidence: 0.94 },
      ],
      proposedAction: `Added ${newEmp.name} (${newEmp.email}) to ${newEmp.department}.`,
      requiresConfirmation: false,
      executionStatus: 'simulated_completed',
      assistantResponse: `Done. Added ${newEmp.name} to ${newEmp.department} with email ${newEmp.email}.`,
      dataSource: source,
      effect: {
        type: 'employee_added',
        summaryTitle: `Employee Added: ${newEmp.name}`,
        summaryDetail: `${newEmp.department} · ${newEmp.email}`,
        matchedEmployees: [newEmp],
      },
    };
  }

  // 4. Send Email / Inform / Notify / Tell / Announce
  if (isSendEmailOrNotify) {
    const { scopeLabel, targets } = resolveTargetEmployees(cleaned, employees);
    const recipients = toRecipients(targets, requireConfirmationBeforeSend);
    const aboutSplit = cleaned.split(/\babout\b|\bregarding\b|\bthat\b/i);
    const topic =
      aboutSplit.length > 1
        ? aboutSplit.slice(1).join(' ').trim()
        : cleaned;

    const email: DispatchedEmail = {
      id: `MAIL-${Date.now().toString().slice(-4)}`,
      subject: `Team Notice: ${topic.charAt(0).toUpperCase() + topic.slice(1).slice(0, 64)}`,
      body: `Hello ${scopeLabel},\n\n${cleaned}\n\nRegards,\nAdmin`,
      recipients,
      sentAt: nowStamp,
      triggerCommand: cleaned,
      status: requireConfirmationBeforeSend ? 'Awaiting Confirmation' : 'Dispatched (Sandbox)',
      category: 'Announcement',
    };

    return {
      id: `cmd-${Date.now()}`,
      timestamp: shortTime,
      originalSpeech: cleaned,
      recognisedTranscription: cleaned,
      detectedLanguage,
      intent: 'send_employee_email',
      intentConfidence: 0.94,
      entities: [
        { type: 'recipients', value: `${targets.length} employees (${scopeLabel})`, confidence: 0.95 },
        { type: 'message', value: topic, confidence: 0.9 },
      ],
      proposedAction: `Sent notification email to ${targets.length} employee(s) (${scopeLabel}).`,
      requiresConfirmation: requireConfirmationBeforeSend,
      executionStatus: requireConfirmationBeforeSend ? 'pending_confirmation' : 'simulated_completed',
      assistantResponse: requireConfirmationBeforeSend
        ? `Email prepared for ${targets.length} employees (${scopeLabel}). Confirm below to dispatch.`
        : `Done. Sent email to ${targets.length} employee(s) (${scopeLabel}).`,
      dataSource: source,
      effect: {
        type: 'email_employees',
        summaryTitle: `Email Sent to ${targets.length} Employee(s)`,
        summaryDetail: `Recipients: ${scopeLabel}`,
        dispatchedEmail: email,
      },
    };
  }

  // 5. Reminder
  if (isReminder) {
    const dueWhen = `${extractDatePhrase(cleaned, false)} at ${extractTimePhrase(cleaned)}`;
    const reminder: ReminderItem = {
      id: `REM-${Date.now().toString().slice(-4)}`,
      title: cleaned,
      dueWhen,
      createdAt: nowStamp,
      completed: false,
    };
    return {
      id: `cmd-${Date.now()}`,
      timestamp: shortTime,
      originalSpeech: cleaned,
      recognisedTranscription: cleaned,
      detectedLanguage,
      intent: 'create_reminder',
      intentConfidence: 0.95,
      entities: [{ type: 'due', value: dueWhen, confidence: 0.93 }],
      proposedAction: `Created reminder for ${dueWhen}.`,
      requiresConfirmation: false,
      executionStatus: 'simulated_completed',
      assistantResponse: `Done. Reminder saved for ${dueWhen}.`,
      dataSource: source,
      effect: {
        type: 'reminder_created',
        summaryTitle: 'Reminder Saved',
        summaryDetail: dueWhen,
        reminder,
      },
    };
  }

  // 6. Report Generation
  if (isReport) {
    return {
      id: `cmd-${Date.now()}`,
      timestamp: shortTime,
      originalSpeech: cleaned,
      recognisedTranscription: cleaned,
      detectedLanguage,
      intent: 'generate_report',
      intentConfidence: 0.95,
      entities: [{ type: 'report_scope', value: 'daily_activity', confidence: 0.93 }],
      proposedAction: 'Compiled work report with meetings, mails, and tasks.',
      requiresConfirmation: false,
      executionStatus: 'simulated_completed',
      assistantResponse:
        'Done. Compiled your work report across scheduled meetings, employee mails, and tasks. Open AI & Data -> Reports & CSV to export.',
      dataSource: source,
      effect: {
        type: 'report_generated',
        summaryTitle: 'Work Report Compiled',
        summaryDetail: 'Available in AI & Data -> Reports & CSV',
      },
    };
  }

  // 7. Unread Emails Summary
  if (isUnreadEmails) {
    return {
      id: `cmd-${Date.now()}`,
      timestamp: shortTime,
      originalSpeech: cleaned,
      recognisedTranscription: cleaned,
      detectedLanguage,
      intent: 'summarize_unread_emails',
      intentConfidence: 0.94,
      entities: [{ type: 'filter', value: 'unread', confidence: 0.95 }],
      proposedAction: 'Summarized priority unread enterprise threads.',
      requiresConfirmation: false,
      executionStatus: 'simulated_completed',
      assistantResponse:
        'Inbox Summary: 3 priority threads — (1) Priya Sharma (HR): Q4 Onboarding Schedule, (2) Rahul Patel (IT): API Deployment Checklist, (3) Amit Shah (Finance): Monthly Expense Approval.',
      dataSource: source,
      effect: {
        type: 'general_response',
        summaryTitle: 'Unread Email Digest Ready',
        summaryDetail: '3 priority threads summarized',
      },
    };
  }

  // 8. Gujarati / Hindi presets
  if (exactPreset) {
    return {
      id: `cmd-${Date.now()}`,
      timestamp: shortTime,
      originalSpeech: cleaned,
      recognisedTranscription: cleaned,
      detectedLanguage,
      intent: exactPreset.intent,
      intentConfidence: 0.96,
      entities: exactPreset.entities,
      proposedAction: exactPreset.proposedAction,
      requiresConfirmation: false,
      executionStatus: 'simulated_completed',
      assistantResponse: exactPreset.assistantResponse,
      dataSource: source,
      effect: {
        type: 'meeting_summary',
        summaryTitle: 'Meeting Information Retrieved',
        summaryDetail: exactPreset.proposedAction,
      },
    };
  }

  // 9. Document Search
  if (isDocSearch) {
    return {
      id: `cmd-${Date.now()}`,
      timestamp: shortTime,
      originalSpeech: cleaned,
      recognisedTranscription: cleaned,
      detectedLanguage,
      intent: 'search_enterprise_documents',
      intentConfidence: 0.91,
      entities: [{ type: 'repository', value: 'Document Intelligence', confidence: 0.9 }],
      proposedAction: 'Searched Document Intelligence index.',
      requiresConfirmation: false,
      executionStatus: 'simulated_completed',
      assistantResponse:
        'Found VoiceX_Enterprise_Architecture_v2.pdf and AI4Bharat_IndicVoices_Integration_Spec.docx in Meetings & Docs.',
      dataSource: source,
      effect: {
        type: 'document_search',
        summaryTitle: 'Document Match Found',
        summaryDetail: 'VoiceX_Enterprise_Architecture_v2.pdf',
      },
    };
  }

  // 10. Custom Free-Form Task Execution (never ignore any typed command!)
  const customTime = hasTimeMention ? extractTimePhrase(cleaned) : null;
  const customEntities: ExtractedEntity[] = [
    ...(organizer ? [{ type: 'person', value: organizer.name, confidence: 0.9 }] : []),
    ...(customTime ? [{ type: 'time', value: customTime, confidence: 0.92 }] : []),
    ...(locationPhrase ? [{ type: 'location', value: locationPhrase, confidence: 0.89 }] : []),
  ];

  return {
    id: `cmd-${Date.now()}`,
    timestamp: shortTime,
    originalSpeech: cleaned,
    recognisedTranscription: cleaned,
    detectedLanguage,
    intent: 'execute_custom_task',
    intentConfidence: 0.9,
    entities: customEntities,
    proposedAction: `Executed task: "${cleaned}"`,
    requiresConfirmation: false,
    executionStatus: 'simulated_completed',
    assistantResponse: `Task recorded and executed: "${cleaned}". Added to your Tasks & Mail queue.`,
    dataSource: source,
    effect: {
      type: 'custom_task',
      summaryTitle: 'Custom Task Executed',
      summaryDetail: cleaned,
    },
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
