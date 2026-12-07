import React, { createContext, useContext, useEffect, useState } from 'react';
import { MOCK_CONVERSATIONS } from '../data/mockConversations';
import { AI4BHARAT_DATASETS } from '../data/mockDatasets';
import {
  INITIAL_AI_SETTINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_VOICE_SETTINGS,
  MOCK_AUDIT_LOGS,
  MOCK_USERS,
} from '../data/mockReportsAndSettings';
import { MOCK_TASKS } from '../data/mockTasks';
import type {
  AIProviderSettings,
  AuditLogEntry,
  AutomatedTask,
  ConversationRecord,
  DatasetResource,
  LanguageCode,
  NotificationItem,
  ThemeMode,
  UserAccount,
  VoiceSettingsState,
} from '../types';

interface AppContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  globalSearch: string;
  setGlobalSearch: (value: string) => void;
  activeLanguage: LanguageCode;
  setActiveLanguage: (lang: LanguageCode) => void;
  voiceSettings: VoiceSettingsState;
  setVoiceSettings: React.Dispatch<React.SetStateAction<VoiceSettingsState>>;
  aiSettings: AIProviderSettings;
  setAiSettings: React.Dispatch<React.SetStateAction<AIProviderSettings>>;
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
  const [globalSearch, setGlobalSearch] = useState('');
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettingsState>(INITIAL_VOICE_SETTINGS);
  const [aiSettings, setAiSettings] = useState<AIProviderSettings>(INITIAL_AI_SETTINGS);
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

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const setActiveLanguage = (lang: LanguageCode) => {
    setVoiceSettings((prev) => ({ ...prev, defaultLanguage: lang }));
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
    if (task.requiresConfirmation) {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: 'Task Confirmation Required',
          message: `${task.taskName} is staged in Task Automation for review.`,
          timestamp: 'Just now',
          read: false,
          category: 'task',
        },
        ...prev,
      ]);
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
              notes: 'Confirmed in sandbox UI. Ready for live connector execution when backend is attached.',
            }
          : t
      )
    );
    addAuditLog({
      actor: 'Riya Patel (Admin)',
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
      actor: 'Riya Patel (Admin)',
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
        globalSearch,
        setGlobalSearch,
        activeLanguage: voiceSettings.defaultLanguage,
        setActiveLanguage,
        voiceSettings,
        setVoiceSettings,
        aiSettings,
        setAiSettings,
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
