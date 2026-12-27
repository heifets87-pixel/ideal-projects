import React from 'react';
import {
  Building2,
  PieChart,
  Layers,
  FileCheck2,
  Calculator,
  Users2,
  CheckSquare2,
  FolderOpen,
  ClipboardCheck,
  Printer,
  Plus,
  ChevronDown,
  RotateCcw,
  Calendar,
  Trash2,
  ArrowLeftRight,
  Pencil,
} from 'lucide-react';
import { Project } from '../types';
import { PWAInstallButton } from './PWAInstallButton';
import { IdealLogo } from './IdealLogo';
import { subscribeSync, SyncStatus } from '../sync/syncController';

export type ActiveTab =
  | 'budget'
  | 'schedule'
  | 'plans'
  | 'contracts'
  | 'estimates'
  | 'consultants'
  | 'tasks'
  | 'documents'
  | 'inspections';

interface HeaderProps {
  currentTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  projects: Project[];
  currentProject: Project | null;
  onSelectProject: (projectId: string) => void;
  onOpenNewProject: () => void;
  onEditProject?: () => void;
  onDeleteProject?: (projectId: string) => void;
  onOpenPrintReport: () => void;
  onResetData: () => void;
  onOpenSyncBackup: () => void;
  missingPlansCount: number;
  urgentTasksCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  projects,
  currentProject,
  onSelectProject,
  onOpenNewProject,
  onEditProject,
  onDeleteProject,
  onOpenPrintReport,
  onResetData,
  onOpenSyncBackup,
  missingPlansCount,
  urgentTasksCount,
}) => {
  const [projectDropdownOpen, setProjectDropdownOpen] = React.useState(false);
  const tabsRef = React.useRef<HTMLDivElement>(null);

  // On a phone only a few tabs fit across, so keep the selected one in view.
  // Only the tab strip itself is scrolled sideways. scrollIntoView() would also
  // scroll the page (and any page this app is embedded in), which made the
  // main screen jump to its bottom.
  React.useEffect(() => {
    const strip = tabsRef.current;
    const el = strip?.querySelector<HTMLElement>(`[data-tab="${currentTab}"]`);
    if (!strip || !el) return;
    const stripBox = strip.getBoundingClientRect();
    const tabBox = el.getBoundingClientRect();
    if (tabBox.left < stripBox.left) {
      strip.scrollLeft -= stripBox.left - tabBox.left;
    } else if (tabBox.right > stripBox.right) {
      strip.scrollLeft += tabBox.right - stripBox.right;
    }
  }, [currentTab]);

  const navItems: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'budget', label: 'דוח תקציבי בזמן אמת', icon: PieChart },
    { id: 'schedule', label: 'לו״ז וגאנט פרויקט', icon: Calendar },
    { id: 'plans', label: 'תוכניות (יש / חסר)', icon: Layers, badge: missingPlansCount > 0 ? missingPlansCount : undefined },
    { id: 'contracts', label: 'חוזים וקבלנים', icon: FileCheck2 },
    { id: 'estimates', label: 'אומדנים לסגירה', icon: Calculator },
    { id: 'consultants', label: 'מתכננים ויועצים', icon: Users2 },
    { id: 'tasks', label: 'משימות דחופות', icon: CheckSquare2, badge: urgentTasksCount > 0 ? urgentTasksCount : undefined },
    { id: 'documents', label: 'מסמכים וקבצים', icon: FolderOpen },
    { id: 'inspections', label: 'דוחות פיקוח', icon: ClipboardCheck },
  ];

  return (
    <header className="no-print sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 text-slate-100">
      {/* Top Bar Contract: 3 zones */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-3 gap-y-2 py-2 sm:py-0 sm:h-16">
        {/* Zone 1: Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <IdealLogo className="h-9 sm:h-12" />
        </div>

        {/* Zone 2: Project Switcher & Edit (own full-width row on phones) */}
        <div className="order-last sm:order-none w-full sm:w-auto min-w-0 flex items-center gap-1.5">
          <div className="relative flex-1 sm:flex-none min-w-0">
            <button
              onClick={() => {
                if (projects.length === 0) {
                  onOpenNewProject();
                } else {
                  setProjectDropdownOpen(!projectDropdownOpen);
                }
              }}
              className="w-full sm:w-auto flex items-center gap-2 px-3 py-2 sm:py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-slate-600 text-sm sm:text-xs font-medium text-slate-200 transition-colors"
            >
              <span className={`w-2 h-2 rounded-full shrink-0 ${currentProject ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              <span className="flex-1 sm:flex-none min-w-0 text-right sm:max-w-[220px] truncate">
                {currentProject ? currentProject.name : 'הקם פרויקט חדש +'}
              </span>
              {currentProject && (
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-medium hidden sm:inline border ${
                    currentProject.isVatIncluded
                      ? 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                      : 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                  }`}
                >
                  {currentProject.isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

          {projectDropdownOpen && (
            <div className="absolute left-0 right-0 sm:right-auto mt-2 sm:w-80 bg-slate-900 border border-slate-700 rounded-lg shadow-xl py-1 z-50">
              <div className="px-3 py-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800 flex items-center justify-between">
                <span>בחר פרויקט לניהול</span>
                <span className="text-[10px] text-slate-500 font-mono font-normal">{projects.length} פרויקטים</span>
              </div>
              <div className="max-h-60 overflow-y-auto py-1">
                {projects.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">אין פרויקטים במערכת</div>
                ) : (
                  projects.map((p) => (
                    <div
                      key={p.id}
                      className={`group flex items-center justify-between px-3 py-2 text-xs hover:bg-slate-800 transition-colors ${
                        p.id === currentProject?.id ? 'bg-amber-500/10 text-amber-300 font-semibold' : 'text-slate-300'
                      }`}
                    >
                      <button
                        onClick={() => {
                          onSelectProject(p.id);
                          setProjectDropdownOpen(false);
                        }}
                        className="flex-1 text-right flex flex-col gap-0.5 truncate"
                      >
                        <span className="truncate">{p.name}</span>
                        <span className="text-[10px] text-slate-500 truncate">{p.location || p.clientName || 'ללא מיקום'}</span>
                      </button>
                      {onDeleteProject && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteProject(p.id);
                          }}
                          title="מחק פרויקט זה"
                          className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-70 group-hover:opacity-100 transition-all mr-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
              <div className="p-2 border-t border-slate-800">
                <button
                  onClick={() => {
                    setProjectDropdownOpen(false);
                    onOpenNewProject();
                  }}
                  className="w-full py-1.5 px-3 rounded bg-amber-500 hover:bg-amber-400 text-xs text-slate-950 font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  הקמת פרויקט חדש
                </button>
              </div>
            </div>
          )}
        </div>

        {currentProject && onEditProject && (
          <button
            onClick={onEditProject}
            title="ערוך תקציב יעד ופרטי פרויקט"
            className="p-2 sm:p-1.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-amber-400 text-slate-400 hover:text-amber-400 transition-colors shrink-0"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

        {/* Zone 3: Primary Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* On phones the install offer is the banner on the page, so the header stays narrow */}
          <div className="hidden sm:flex">
            <PWAInstallButton variant="header" />
          </div>

          <button
            onClick={onOpenSyncBackup}
            title="סנכרון והעברת נתונים בין המחשב לטלפון"
            className="p-2 text-slate-300 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors text-xs flex items-center gap-1.5 border border-slate-700/60"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden xl:inline text-xs font-medium">סנכרון והעברה</span>
            <SyncDot />
          </button>

          <button
            onClick={onResetData}
            title="איפוס וניקוי כל הנתונים והפרויקטים"
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors text-xs flex items-center gap-1"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden lg:inline text-xs">איפוס וניקוי נתונים</span>
          </button>

          <button
            onClick={onOpenPrintReport}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">דוח מנהלים (PDF)</span>
            <span className="sm:hidden">דוח</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-bar / Tabs */}
      <div ref={tabsRef} className="border-t border-slate-800/80 bg-slate-950/60 overflow-x-auto no-scrollbar">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center gap-1 sm:gap-2 py-1.5 min-w-max">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                data-tab={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                      item.id === 'plans' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

/** Small dot on the sync button: green = synced, blue = syncing, amber = waiting/offline, red = error. */
const SyncDot: React.FC = () => {
  const [status, setStatus] = React.useState<SyncStatus | null>(null);
  React.useEffect(() => subscribeSync(setStatus), []);
  if (!status || status.phase === 'not_configured') return null;
  const color =
    status.phase === 'error'
      ? 'bg-rose-500'
      : status.phase === 'syncing'
        ? 'bg-blue-400 animate-pulse'
        : status.phase === 'offline' || status.phase === 'signed_out' || status.pendingChanges
          ? 'bg-amber-400'
          : 'bg-emerald-400';
  const label =
    status.phase === 'error'
      ? 'הסנכרון נכשל'
      : status.phase === 'syncing'
        ? 'מסנכרן'
        : status.phase === 'signed_out'
          ? 'לא מחובר ל-OneDrive'
          : status.phase === 'offline'
            ? 'אין חיבור'
            : status.pendingChanges
              ? 'ממתין לסנכרון'
              : 'מסונכרן';
  return <span className={`w-2 h-2 rounded-full ${color}`} title={label} aria-label={label} />;
};
