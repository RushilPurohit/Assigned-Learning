import { Cpu, Lock, Shield, Users, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../components/common/Badge';
import { Card, CardHeader } from '../../components/common/Card';
import { DemoBanner, PageHeader } from '../../components/common/PageHeader';
import { useApp } from '../../context/AppContext';
import { SUPPORTED_LANGUAGES, VOICE_PROFILES } from '../../data/languages';
import type { UserAccount } from '../../types';

export function SettingsPage() {
  const {
    voiceSettings,
    setVoiceSettings,
    aiSettings,
    setAiSettings,
    backendConnected,
    smtpConfigured,
    refreshBackend,
    users,
    setUsers,
    auditLogs,
    addAuditLog,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'voice' | 'ai' | 'admin'>('voice');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const handleRoleChange = (userId: string, role: UserAccount['role']) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
    addAuditLog({
      actor: 'Riya Patel (Admin)',
      action: `Changed role for ${userId} to ${role}`,
      target: 'RBAC Directory',
      outcome: 'Allowed',
    });
    setSavedBanner(`Updated user ${userId} role to ${role} in current session.`);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings & Administration"
        description="Configure voice preferences, modular AI provider bindings, RBAC roles, approval policies, and audit logs."
        badgeText="Enterprise Controls"
      />

      <DemoBanner
        title="Security & Secret Isolation"
        message="API keys and credentials are never stored or exposed in frontend code. AI providers bind strictly to server-side environment variables via FastAPI."
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab('voice')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
            activeTab === 'voice'
              ? 'bg-blue-900 text-white'
              : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <Volume2 className="h-3.5 w-3.5" />
          Voice Settings
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ai')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
            activeTab === 'ai'
              ? 'bg-blue-900 text-white'
              : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <Cpu className="h-3.5 w-3.5" />
          AI & Provider Architecture
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('admin')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
            activeTab === 'admin'
              ? 'bg-blue-900 text-white'
              : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <Shield className="h-3.5 w-3.5" />
          Administration & RBAC
        </button>
      </div>

      {savedBanner && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
          {savedBanner}
        </div>
      )}

      {/* Voice Settings Tab */}
      {activeTab === 'voice' && (
        <Card>
          <CardHeader
            title="Voice & Speech Synthesis Preferences"
            subtitle="Applies across the Voice Assistant and audio sample previews"
          />

          <div className="grid grid-cols-1 gap-5 text-xs md:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Default Language
              </label>
              <select
                value={voiceSettings.defaultLanguage}
                onChange={(e) =>
                  setVoiceSettings((prev) => ({
                    ...prev,
                    defaultLanguage: e.target.value as typeof prev.defaultLanguage,
                  }))
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Voice Selection
              </label>
              <select
                value={voiceSettings.selectedVoiceId}
                onChange={(e) =>
                  setVoiceSettings((prev) => ({
                    ...prev,
                    selectedVoiceId: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {VOICE_PROFILES.map((vp) => (
                  <option key={vp.id} value={vp.id}>
                    {vp.name} — {vp.accent}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="mb-1 flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Speech Speed</span>
                <span>{voiceSettings.speechSpeed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.7"
                max="1.4"
                step="0.1"
                value={voiceSettings.speechSpeed}
                onChange={(e) =>
                  setVoiceSettings((prev) => ({
                    ...prev,
                    speechSpeed: Number(e.target.value),
                  }))
                }
                className="w-full accent-blue-700"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Output Volume</span>
                <span>{voiceSettings.volume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={voiceSettings.volume}
                onChange={(e) =>
                  setVoiceSettings((prev) => ({
                    ...prev,
                    volume: Number(e.target.value),
                  }))
                }
                className="w-full accent-blue-700"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Microphone Sensitivity (VAD Threshold)</span>
                <span>{voiceSettings.microphoneSensitivity}%</span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                step="5"
                value={voiceSettings.microphoneSensitivity}
                onChange={(e) =>
                  setVoiceSettings((prev) => ({
                    ...prev,
                    microphoneSensitivity: Number(e.target.value),
                  }))
                }
                className="w-full accent-blue-700"
              />
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <label className="flex items-center justify-between">
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  Auto Language Detection (Including Code-Switching)
                </span>
                <input
                  type="checkbox"
                  checked={voiceSettings.autoLanguageDetection}
                  onChange={(e) =>
                    setVoiceSettings((prev) => ({
                      ...prev,
                      autoLanguageDetection: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded accent-blue-700"
                />
              </label>

              <label className="flex items-center justify-between">
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  Enable Spoken Response Voice (TTS)
                </span>
                <input
                  type="checkbox"
                  checked={voiceSettings.responseVoiceEnabled}
                  onChange={(e) =>
                    setVoiceSettings((prev) => ({
                      ...prev,
                      responseVoiceEnabled: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded accent-blue-700"
                />
              </label>
            </div>
          </div>
        </Card>
      )}

      {/* AI Settings Tab */}
      {activeTab === 'ai' && (
        <Card>
          <CardHeader
            title="Modular AI Provider Configuration"
            subtitle="Provider-agnostic interfaces; secrets are managed exclusively in backend environment variables"
            action={
              <Badge variant="success">
                <Lock className="h-3 w-3" />
                No Frontend Secrets
              </Badge>
            }
          />

          <div className="grid grid-cols-1 gap-4 text-xs md:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                ASR Provider Adapter
              </label>
              <select
                value={aiSettings.asrProvider}
                onChange={(e) =>
                  setAiSettings((prev) => ({ ...prev, asrProvider: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option>Modular ASR Gateway (IndicConformer / Whisper Ready)</option>
                <option>Self-Hosted NeMo IndicASR Endpoint</option>
                <option>Browser Web Speech API (Client Fallback)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                TTS Provider Adapter
              </label>
              <select
                value={aiSettings.ttsProvider}
                onChange={(e) =>
                  setAiSettings((prev) => ({ ...prev, ttsProvider: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option>Modular TTS Gateway (IndicTTS / Web Speech Fallback)</option>
                <option>AI4Bharat Indic-Parler-TTS Backend</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                LLM / NLU Provider Adapter
              </label>
              <select
                value={aiSettings.llmProvider}
                onChange={(e) =>
                  setAiSettings((prev) => ({ ...prev, llmProvider: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option>Modular NLU / LLM Adapter (FastAPI Backend)</option>
                <option>Enterprise Private LLM Gateway</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium text-slate-700 dark:text-slate-300">
                Active Model Profile
              </label>
              <input
                type="text"
                value={aiSettings.modelSelection}
                onChange={(e) =>
                  setAiSettings((prev) => ({ ...prev, modelSelection: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <p className="font-medium text-slate-700 dark:text-slate-300">
                REST API Endpoint Variable
              </p>
              <code className="mt-1 block font-mono text-[11px] text-blue-800 dark:text-blue-300">
                {aiSettings.apiEndpointEnvVar}
              </code>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <p className="font-medium text-slate-700 dark:text-slate-300">
                WebSocket Stream Variable
              </p>
              <code className="mt-1 block font-mono text-[11px] text-blue-800 dark:text-blue-300">
                {aiSettings.wsEndpointEnvVar}
              </code>
            </div>

            <div className="md:col-span-2 rounded-xl border border-[#dce8f8] bg-[#edf5ff]/60 p-4 dark:border-blue-900/50 dark:bg-blue-950/30">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#172b4d] dark:text-slate-100">
                    FastAPI Backend &amp; Live SMTP Email Delivery
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#435570] dark:text-slate-300">
                    {backendConnected
                      ? smtpConfigured
                        ? 'FastAPI backend is connected and SMTP is configured for live employee emails.'
                        : 'FastAPI backend is connected. Add SMTP_HOST, SMTP_USER, and SMTP_PASSWORD to backend/.env to send real emails.'
                      : 'Backend not detected on http://localhost:8000. Run "cd backend; uvicorn main:app --reload" to enable persistent storage and SMTP email delivery.'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={backendConnected ? 'success' : 'warning'}>
                    {backendConnected ? 'Backend Online' : 'Browser Only'}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => void refreshBackend()}
                    className="rounded-lg border border-[#dce5f0] bg-white px-3 py-1.5 font-semibold text-[#2878d0] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
                  >
                    Re-check
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Administration & RBAC Tab */}
      {activeTab === 'admin' && (
        <div className="space-y-5">
          {/* User Management */}
          <Card padding="none">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Users className="h-4 w-4 text-blue-700" />
                  User Management & Role-Based Access Control
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Assign Admin, Manager, or Employee roles (Session Demo)
                </p>
              </div>
              <Badge variant="info">RBAC Enabled</Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
                    <th className="px-4 py-2.5 font-medium">User</th>
                    <th className="px-4 py-2.5 font-medium">Department</th>
                    <th className="px-4 py-2.5 font-medium">Role</th>
                    <th className="px-4 py-2.5 font-medium">Session</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {u.name}
                        </p>
                        <p className="text-[11px] text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {u.department}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            handleRoleChange(
                              u.id,
                              e.target.value as UserAccount['role']
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        >
                          <option value="Admin">Admin</option>
                          <option value="Manager">Manager</option>
                          <option value="Employee">Employee</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{u.lastActive}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Task Approval & Security Policy + Audit Logs */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="Task Approval & Security Settings"
                subtitle="Guardrails for irreversible and external actions"
              />
              <div className="space-y-3 text-xs">
                <label className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <span>Require confirmation for external email/calendar actions</span>
                  <input
                    type="checkbox"
                    checked={aiSettings.requireTaskConfirmation}
                    onChange={(e) =>
                      setAiSettings((prev) => ({
                        ...prev,
                        requireTaskConfirmation: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded accent-blue-700"
                  />
                </label>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    Role Scope Summary
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-600 dark:text-slate-400">
                    <li>Admin: Full RBAC, provider config, model training & audit review.</li>
                    <li>Manager: Approve team tasks, export reports, manage datasets.</li>
                    <li>Employee: Voice commands, personal meetings, document Q&A.</li>
                  </ul>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Recent Security & Audit Logs"
                subtitle="Tracks approvals, role changes, and blocked actions"
              />
              <div className="max-h-60 space-y-2 overflow-y-auto text-xs">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {log.action}
                      </span>
                      <Badge
                        variant={
                          log.outcome === 'Allowed'
                            ? 'success'
                            : log.outcome === 'Requires Approval'
                              ? 'warning'
                              : 'error'
                        }
                      >
                        {log.outcome}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {log.actor} · {log.target} · {log.timestamp}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
