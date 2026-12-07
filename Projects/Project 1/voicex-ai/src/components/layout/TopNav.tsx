import {
  Bell,
  Check,
  Globe,
  Menu,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  User,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { SUPPORTED_LANGUAGES, VOICE_PROFILES } from '../../data/languages';
import { SIDEBAR_NAV_ITEMS } from './navigation';

interface TopNavProps {
  onOpenMobileMenu: () => void;
}

export function TopNav({ onOpenMobileMenu }: TopNavProps) {
  const navigate = useNavigate();
  const {
    theme,
    toggleTheme,
    globalSearch,
    setGlobalSearch,
    activeLanguage,
    setActiveLanguage,
    voiceSettings,
    setVoiceSettings,
    notifications,
    markAllNotificationsRead,
    tasks,
    conversations,
  } = useApp();

  const [openMenu, setOpenMenu] = useState<
    'none' | 'search' | 'notifications' | 'language' | 'voice' | 'profile'
  >('none');

  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu('none');
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === activeLanguage);

  const searchLower = globalSearch.trim().toLowerCase();
  const matchingModules = searchLower
    ? SIDEBAR_NAV_ITEMS.filter((item) =>
        item.label.toLowerCase().includes(searchLower)
      ).slice(0, 4)
    : [];
  const matchingTasks = searchLower
    ? tasks
        .filter((t) => t.taskName.toLowerCase().includes(searchLower))
        .slice(0, 3)
    : [];
  const matchingConvs = searchLower
    ? conversations
        .filter(
          (c) =>
            c.title.toLowerCase().includes(searchLower) ||
            c.userCommand.toLowerCase().includes(searchLower)
        )
        .slice(0, 2)
    : [];

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 dark:border-slate-800 dark:bg-slate-900/95"
    >
      {/* Left: Mobile Menu + Global Search */}
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={globalSearch}
            onFocus={() => setOpenMenu('search')}
            onChange={(e) => {
              setGlobalSearch(e.target.value);
              setOpenMenu('search');
            }}
            placeholder="Search modules, tasks, commands, or datasets..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-sm text-slate-800 placeholder-slate-400 transition-colors focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:bg-slate-800"
          />

          {openMenu === 'search' && searchLower.length > 0 && (
            <div className="absolute left-0 mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              {matchingModules.length === 0 &&
              matchingTasks.length === 0 &&
              matchingConvs.length === 0 ? (
                <p className="px-3 py-2 text-xs text-slate-500">
                  No direct matches for "{globalSearch}". Try "Voice", "IndicVoices", or "Meeting".
                </p>
              ) : (
                <div className="space-y-2">
                  {matchingModules.length > 0 && (
                    <div>
                      <p className="px-2 py-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        Modules
                      </p>
                      {matchingModules.map((mod) => (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => {
                            navigate(mod.path);
                            setOpenMenu('none');
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-900 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <mod.icon className="h-3.5 w-3.5 text-blue-600" />
                          <span>{mod.label}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {matchingTasks.length > 0 && (
                    <div>
                      <p className="px-2 py-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        Tasks
                      </p>
                      {matchingTasks.map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => {
                            navigate('/tasks');
                            setOpenMenu('none');
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-blue-50 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          <span className="truncate">{task.taskName}</span>
                          <span className="ml-2 shrink-0 text-[10px] text-slate-400">
                            {task.executionStatus}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {matchingConvs.length > 0 && (
                    <div>
                      <p className="px-2 py-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        Conversations
                      </p>
                      {matchingConvs.map((conv) => (
                        <button
                          key={conv.id}
                          type="button"
                          onClick={() => {
                            navigate('/conversations');
                            setOpenMenu('none');
                          }}
                          className="block w-full truncate rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-blue-50 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          {conv.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Language Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'language' ? 'none' : 'language')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            title="Active assistant language"
          >
            <Globe className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
            <span className="hidden sm:inline">{activeLangObj?.label ?? activeLanguage}</span>
            <span className="sm:hidden">{activeLangObj?.shortCode ?? 'EN'}</span>
          </button>

          {openMenu === 'language' && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              <div className="border-b border-slate-100 px-2.5 py-1.5 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Assistant Language Mode
                </p>
                <p className="text-[11px] text-slate-500">
                  Supports English, Hindi, Gujarati & code-switching
                </p>
              </div>
              <div className="mt-1 space-y-0.5">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const selected = lang.code === activeLanguage;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setActiveLanguage(lang.code);
                        setOpenMenu('none');
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                        selected
                          ? 'bg-blue-50 font-medium text-blue-900 dark:bg-blue-950/60 dark:text-blue-200'
                          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div>
                        <p>{lang.label}</p>
                        <p className="text-[11px] text-slate-500">{lang.nativeName}</p>
                      </div>
                      {selected && <Check className="h-3.5 w-3.5 text-blue-700" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Quick Voice Settings */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'voice' ? 'none' : 'voice')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            title="Quick voice settings"
            aria-label="Quick voice settings"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>

          {openMenu === 'voice' && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Quick Voice Settings
              </p>
              <div className="mt-3 space-y-3 text-xs">
                <div>
                  <label className="mb-1 block text-slate-600 dark:text-slate-400">
                    Voice Profile
                  </label>
                  <select
                    value={voiceSettings.selectedVoiceId}
                    onChange={(e) =>
                      setVoiceSettings((prev) => ({
                        ...prev,
                        selectedVoiceId: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {VOICE_PROFILES.map((vp) => (
                      <option key={vp.id} value={vp.id}>
                        {vp.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Speech Speed</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {voiceSettings.speechSpeed.toFixed(1)}x
                    </span>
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

                <label className="flex items-center justify-between pt-1">
                  <span className="text-slate-700 dark:text-slate-300">
                    Spoken TTS Response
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

                <button
                  type="button"
                  onClick={() => {
                    navigate('/settings');
                    setOpenMenu('none');
                  }}
                  className="w-full rounded-lg bg-blue-50 py-1.5 text-center font-medium text-blue-800 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-200"
                >
                  Open All Voice & AI Settings
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenMenu(openMenu === 'notifications' ? 'none' : 'notifications')
            }
            className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            title="Notifications"
            aria-label="Notification centre"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-700 text-[10px] font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {openMenu === 'notifications' && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Notification Centre
                </span>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-[11px] font-medium text-blue-700 hover:underline dark:text-blue-400"
                >
                  Mark all read
                </button>
              </div>
              <div className="max-h-64 space-y-2 overflow-y-auto">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`rounded-lg border p-2.5 text-xs ${
                      notif.read
                        ? 'border-slate-100 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40'
                        : 'border-blue-100 bg-blue-50/60 dark:border-blue-900/60 dark:bg-blue-950/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {notif.title}
                      </span>
                      <span className="text-[10px] text-slate-400">{notif.timestamp}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                      {notif.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Theme Selector */}
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        {/* User Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'profile' ? 'none' : 'profile')}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white py-1 pr-2.5 pl-1.5 text-xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-900 text-white">
              <User className="h-3.5 w-3.5" />
            </div>
            <div className="hidden text-left md:block">
              <p className="font-medium text-slate-800 dark:text-slate-100">Riya Patel</p>
            </div>
          </button>

          {openMenu === 'profile' && (
            <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              <div className="border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Riya Patel
                </p>
                <p className="text-[11px] text-slate-500">Admin · Platform Operations</p>
                <span className="mt-1.5 inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-800 dark:bg-blue-950/60 dark:text-blue-200">
                  Demo Enterprise Session
                </span>
              </div>
              <div className="mt-2 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/settings');
                    setOpenMenu('none');
                  }}
                  className="w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Administration & RBAC
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/reports');
                    setOpenMenu('none');
                  }}
                  className="w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Activity & Audit Reports
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
