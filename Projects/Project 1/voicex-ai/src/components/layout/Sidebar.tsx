import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { BRAND_ICON, SIDEBAR_NAV_ITEMS } from './navigation';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const SECTIONS = ['Core', 'Intelligence', 'Speech & ML', 'Administration'] as const;

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { tasks } = useApp();
  const pendingApprovalCount = tasks.filter(
    (t) => t.executionStatus === 'Requires Approval'
  ).length;

  const BrandIcon = BRAND_ICON;

  const renderNavContent = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col bg-white dark:bg-slate-900">
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
          <NavLink
            to="/"
            onClick={isMobile ? onCloseMobile : undefined}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-900 text-white shadow-xs">
              <BrandIcon className="h-5 w-5" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <span className="block truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  VoiceX AI
                </span>
                <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                  Enterprise Voice Suite
                </span>
              </div>
            )}
          </NavLink>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4" aria-label="Primary">
          {SECTIONS.map((section) => {
            const items = SIDEBAR_NAV_ITEMS.filter((item) => item.section === section);
            return (
              <div key={section}>
                {!isCollapsed && (
                  <p className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                    {section}
                  </p>
                )}
                <ul className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const showBadge =
                      item.id === 'task-automation' && pendingApprovalCount > 0;

                    return (
                      <li key={item.id}>
                        <NavLink
                          to={item.path}
                          end={item.path === '/'}
                          onClick={isMobile ? onCloseMobile : undefined}
                          title={isCollapsed ? item.label : undefined}
                          className={({ isActive }) =>
                            `group flex items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors ${
                              isActive
                                ? 'bg-blue-50 font-medium text-blue-900 dark:bg-blue-950/60 dark:text-blue-200'
                                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <span className="flex min-w-0 items-center gap-2.5">
                                <Icon
                                  className={`h-4 w-4 shrink-0 ${
                                    isActive
                                      ? 'text-blue-700 dark:text-blue-300'
                                      : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                                  }`}
                                />
                                {!isCollapsed && (
                                  <span className="truncate">{item.label}</span>
                                )}
                              </span>
                              {!isCollapsed && showBadge && (
                                <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                                  {pendingApprovalCount}
                                </span>
                              )}
                            </>
                          )}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Footer Sandbox Status */}
        {!isCollapsed && (
          <div className="border-t border-slate-200 p-3 dark:border-slate-800">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Backend Status
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Mock Mode
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                FastAPI & WebSocket services prepared for connection.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-200 transition-all duration-200 lg:block dark:border-slate-800 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 border-r border-slate-200 shadow-xl dark:border-slate-800">
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
