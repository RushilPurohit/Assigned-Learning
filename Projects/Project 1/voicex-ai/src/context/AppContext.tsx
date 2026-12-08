import React, { createContext, useContext, useEffect, useState } from 'react';
import { MOCK_CONVERSATIONS } from '../data/mockConversations';
import { AI4BHARAT_DATASETS } from '../data/mockDatasets';
import { INITIAL_EMPLOYEES } from '../data/mockEmployees';
import {
  INITIAL_AI_SETTINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_VOICE_SETTINGS,
  MOCK_AUDIT_LOGS,
  MOCK_USERS,
} from '../data/mockReportsAndSettings';
import { MOCK_TASKS } from '../data/mockTasks';
import { apiRequest } from '../services/api/apiClient';
import type {
  AIProviderSettings,
  AuditLogEntry,
  AutomatedTask,
  ConversationRecord,
  DatasetResource,
  DispatchedEmail,
  Employee,
  LanguageCode,
  NotificationItem,
  ReminderItem,
  ScheduledMeeting,
  ThemeMode,
  UserAccount,
  VoiceSettingsState,
} from '../types';

interface BackendStateResponse {
  employees: Employee[];
  meetings: ScheduledMeeting[];
  emails: DispatchedEmail[];
  reminders: ReminderItem[];
  tasks: AutomatedTask[];
  smtpConfigured: boolean;
}

interface AppContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  backendConnected: boolean;
  smtpConfigured: boolean;
  refreshBackend: () => Promise<void>;
  globalSearch: string;
  setGlobalSearch: (value: string) => void;
  activeLanguage: LanguageCode;
  setActiveLanguage: (lang: LanguageCode) => void;
  voiceSettings: VoiceSettingsState;
  setVoiceSettings: React.Dispatch<React.SetStateAction<VoiceSettingsState>>;
  aiSettings: AIProviderSettings;
  setAiSettings: React.Dispatch<React.SetStateAction<AIProviderSettings>>;
  employees: Employee[];
  addEmployee: (emp: Omit<Employee, 'id'>) => Employee;
  updateEmployee: (emp: Employee) => void;
  deleteEmployee: (id: number) => void;
  dispatchedEmails: DispatchedEmail[];
  addDispatchedEmail: (email: DispatchedEmail) => Promise<DispatchedEmail>;
  confirmDispatchedEmail: (emailId: string) => Promise<void>;
  scheduledMeetings: ScheduledMeeting[];
  addScheduledMeeting: (meeting: ScheduledMeeting) => void;
  reminders: ReminderItem[];
  addReminder: (reminder: ReminderItem) => void;
  toggleReminder: (id: string) => void;
  tasks: AutomatedTask[];
  setTasks: React.Dispatch<React.SetStateAction<AutomatedTask[]>>;
  addTask: (task: AutomatedTask) => void;
  approveTask: (taskId: string) => void;
  rejectTask: (taskId: string) => void;
  conversations: ConversationRecord[];
  addConversation: (conv: ConversationRecord) => void;
  deleteConversation: (convId: string) => void;
  datasets: DatasetResource[];
  setDatasets: React.Dispatch<React.SetStateAction<DatasetResource[]>>;
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  users: UserAccount[];
  setUsers: React.Dispatch<React.SetStateAction<UserAccount[]>>;
  auditLogs: AuditLogEntry[];
  addAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [backendConnected, setBackendConnected] = useState(false);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettingsState>(INITIAL_VOICE_SETTINGS);
  const [aiSettings, setAiSettings] = useState<AIProviderSettings>(INITIAL_AI_SETTINGS);
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [dispatchedEmails, setDispatchedEmails] = useState<DispatchedEmail[]>([]);
  const [scheduledMeetings, setScheduledMeetings] = useState<ScheduledMeeting[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [tasks, setTasks] = useState<AutomatedTask[]>(MOCK_TASKS);
  const [conversations, setConversations] = useState<ConversationRecord[]>(MOCK_CONVERSATIONS);
  const [datasets, setDatasets] = useState<DatasetResource[]>(AI4BHARAT_DATASETS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [users, setUsers] = useState<UserAccount[]>(MOCK_USERS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(MOCK_AUDIT_LOGS);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const refreshBackend = async () => {
    const res = await apiRequest<BackendStateResponse>('/state');
    if (res.ok && res.data) {
      setBackendConnected(true);
      setSmtpConfigured(Boolean(res.data.smtpConfigured));
      if (res.data.employees?.length) setEmployees(res.data.employees);
      if (res.data.meetings?.length) setScheduledMeetings(res.data.meetings);
      if (res.data.emails?.length) setDispatchedEmails(res.data.emails);
      if (res.data.reminders?.length) setReminders(res.data.reminders);
      if (res.data.tasks?.length) setTasks(res.data.tasks);
    } else {
      setBackendConnected(false);
      setSmtpConfigured(false);
    }
  };

  useEffect(() => {
    void refreshBackend();
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const setActiveLanguage = (lang: LanguageCode) => {
    setVoiceSettings((prev) => ({ ...prev, defaultLanguage: lang }));
  };

  const addEmployee = (emp: Omit<Employee, 'id'>): Employee => {
    const nextId = Math.max(100, ...employees.map((e) => Number(e.id))) + 1;
    const created: Employee = { ...emp, id: nextId };
    setEmployees((prev) => [...prev, created]);
    if (backendConnected) {
      void apiRequest<Employee>('/employees', {
        method: 'POST',
        body: JSON.stringify(emp),
      }).then((res) => {
        if (res.ok && res.data) {
          setEmployees((prev) =>
            prev.map((item) => (item.id === nextId ? res.data! : item))
          );
        }
      });
    }
    return created;
  };

  const updateEmployee = (updated: Employee) => {
    setEmployees((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    if (backendConnected) {
      void apiRequest<Employee>(`/employees/${updated.id}`, {
        method: 'PUT',
        body: JSON.stringify(updated),
      });
    }
  };

  const deleteEmployee = (id: number) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    if (backendConnected) {
      void apiRequest(`/employees/${id}`, { method: 'DELETE' });
    }
  };

  const addDispatchedEmail = async (email: DispatchedEmail): Promise<DispatchedEmail> => {
    if (backendConnected && email.status !== 'Awaiting Confirmation') {
      const res = await apiRequest<DispatchedEmail>('/mail/send', {
        method: 'POST',
        body: JSON.stringify(email),
      });
      if (res.ok && res.data) {
        setDispatchedEmails((prev) => [res.data!, ...prev]);
        return res.data;
      }
    }
    setDispatchedEmails((prev) => [email, ...prev]);
    return email;
  };

  const confirmDispatchedEmail = async (emailId: string): Promise<void> => {
    const target = dispatchedEmails.find((m) => m.id === emailId);
    if (backendConnected && target) {
      const res = await apiRequest<DispatchedEmail>('/mail/send', {
        method: 'POST',
        body: JSON.stringify(target),
      });
      if (res.ok && res.data) {
        setDispatchedEmails((prev) =>
          prev.map((m) => (m.id === emailId ? res.data! : m))
        );
        return;
      }
    }

    setDispatchedEmails((prev) =>
      prev.map((m) =>
        m.id === emailId
          ? {
              ...m,
              status: 'Dispatched (Sandbox)',
              recipients: m.recipients.map((r) => ({
                ...r,
                deliveryStatus: 'Sent (Demo Outbox)',
              })),
            }
          : m
      )
    );
  };

  const addScheduledMeeting = (meeting: ScheduledMeeting) => {
    setScheduledMeetings((prev) => [meeting, ...prev]);
    if (backendConnected) {
      void apiRequest('/meetings', {
        method: 'POST',
        body: JSON.stringify(meeting),
      });
    }
  };

  const addReminder = (reminder: ReminderItem) => {
    setReminders((prev) => [reminder, ...prev]);
    if (backendConnected) {
      void apiRequest('/reminders', {
        method: 'POST',
        body: JSON.stringify(reminder),
      });
    }
  };

  const toggleReminder = (id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
  };

  const addAuditLog = (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => {
    const now = new Date();
    const formatted = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 8)}`;
    setAuditLogs((prev) => [
      {
        ...entry,
        id: `AUD-${Date.now().toString().slice(-4)}`,
        timestamp: formatted,
      },
      ...prev,
    ]);
  };

  const addTask = (task: AutomatedTask) => {
    setTasks((prev) => [task, ...prev]);
    if (backendConnected) {
      void apiRequest('/tasks', {
        method: 'POST',
        body: JSON.stringify(task),
      });
    }
  };

  const approveTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              approvalStatus: 'Approved',
              executionStatus: 'Completed',
              notes: 'Confirmed and executed.',
            }
          : t
      )
    );
    addAuditLog({
      actor: 'Admin',
      action: `Approved task ${taskId}`,
      target: 'Task Automation Workflow',
      outcome: 'Allowed',
    });
  };

  const rejectTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              approvalStatus: 'Rejected',
              executionStatus: 'Failed',
              notes: 'Rejected during user confirmation review.',
            }
          : t
      )
    );
    addAuditLog({
      actor: 'Admin',
      action: `Rejected task ${taskId}`,
      target: 'Task Automation Workflow',
      outcome: 'Blocked',
    });
  };

  const addConversation = (conv: ConversationRecord) => {
    setConversations((prev) => [conv, ...prev]);
  };

  const deleteConversation = (convId: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== convId));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        backendConnected,
        smtpConfigured,
        refreshBackend,
        globalSearch,
        setGlobalSearch,
        activeLanguage: voiceSettings.defaultLanguage,
        setActiveLanguage,
        voiceSettings,
        setVoiceSettings,
        aiSettings,
        setAiSettings,
        employees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        dispatchedEmails,
        addDispatchedEmail,
        confirmDispatchedEmail,
        scheduledMeetings,
        addScheduledMeeting,
        reminders,
        addReminder,
        toggleReminder,
        tasks,
        setTasks,
        addTask,
        approveTask,
        rejectTask,
        conversations,
        addConversation,
        deleteConversation,
        datasets,
        setDatasets,
        notifications,
        markAllNotificationsRead,
        users,
        setUsers,
        auditLogs,
        addAuditLog,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
