import {
  AudioWaveform,
  Check,
  Globe,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { SUPPORTED_LANGUAGES } from '../../data/languages';

const NAV_LINKS = [
  { label: 'Assistant', path: '/' },
  { label: 'Employees', path: '/employees' },
  { label: 'Tasks & Mail', path: '/tasks' },
  { label: 'Meetings & Docs', path: '/meetings' },
  { label: 'AI & Data', path: '/datasets' },
  { label: 'Settings', path: '/settings' },
];

export function TopNav() {
  const {
    theme,
    toggleTheme,
    activeLanguage,
    setActiveLanguage,
    dispatchedEmails,
    tasks,
  } = useApp();

  const [langOpen, setLangOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const activeLang = SUPPORTED_LANGUAGES.find((l) => l.code === activeLanguage);
  const pendingApproval = tasks.filter(
    (t) => t.executionStatus === 'Requires Approval'
  ).length;

  return (
    <header className="sticky top-0 z-30 border-b border-[#e7ebf2] bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex min-h-[72px] w-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8">
        {/* Logo */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#172b4d] dark:text-slate-100"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e6f0ff] text-[#2878d0] dark:bg-blue-950 dark:text-blue-300">
            <AudioWaveform className="h-5 w-5" />
          </span>
          <span>
            VoiceX<span className="text-[#2878d0]">AI</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav aria-label="Main navigation" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#edf5ff] text-[#2169b5] dark:bg-blue-950/60 dark:text-blue-200'
                        : 'text-[#61708a] hover:bg-[#edf5ff]/70 hover:text-[#2169b5] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  {item.path === '/tasks' &&
                    (dispatchedEmails.length > 0 || pendingApproval > 0) && (
                      <span className="rounded-full bg-[#2878d0] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {dispatchedEmails.length || pendingApproval}
                      </span>
                    )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Language Dropdown */}
          <div ref={langRef} className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce5f0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#435570] transition-colors hover:bg-[#f3f6fa] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              title="Voice assistant language"
            >
              <Globe className="h-3.5 w-3.5 text-[#2878d0]" />
              <span className="hidden sm:inline">{activeLang?.shortCode ?? 'EN'}</span>
            </button>

            {langOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl border border-[#e6eaf1] bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const selected = lang.code === activeLanguage;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setActiveLanguage(lang.code);
                        setLangOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs ${
                        selected
                          ? 'bg-[#edf5ff] font-semibold text-[#2169b5] dark:bg-blue-950/60 dark:text-blue-200'
                          : 'text-[#435570] hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>
                        {lang.label} ({lang.shortCode})
                      </span>
                      {selected && <Check className="h-3.5 w-3.5 text-[#2878d0]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg border border-[#dce5f0] bg-white p-2 text-[#435570] transition-colors hover:bg-[#f3f6fa] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>

          {/* Admin Badge (matching EmployeeHub) */}
          <Link
            to="/settings"
            className="hidden items-center gap-2 pl-1 text-sm font-semibold text-[#33435e] sm:flex dark:text-slate-200"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#e6f0ff] text-xs font-bold text-[#2169b5] dark:bg-blue-950 dark:text-blue-300">
              A
            </span>
            <span>Admin</span>
          </Link>

          {/* Mobile Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg border border-[#dce5f0] p-2 text-[#435570] lg:hidden dark:border-slate-700 dark:text-slate-200"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <nav className="border-t border-[#e7ebf2] bg-white px-4 py-3 lg:hidden dark:border-slate-800 dark:bg-slate-900">
          <ul className="grid grid-cols-2 gap-1.5">
            {NAV_LINKS.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2 text-xs font-semibold ${
                      isActive
                        ? 'bg-[#edf5ff] text-[#2169b5] dark:bg-blue-950/60 dark:text-blue-200'
                        : 'text-[#61708a] hover:bg-slate-50 dark:text-slate-300'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
