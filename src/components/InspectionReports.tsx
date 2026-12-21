import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ClipboardCheck, RefreshCw, Download, FolderOpen, CloudOff, Search } from 'lucide-react';
import { Project } from '../types';
import { subscribeSync, SyncStatus, listInspectionReports, downloadSyncedFile, InspectionFolder } from '../sync/syncController';
import { inspectionFolderName } from '../sync/oneDriveNames';
import { formatFileSize } from '../utils/formatters';

/**
 * דוחות פיקוח: every report PDF that IDEAL פיקוח saved to OneDrive
 * (IDEAL פיקוח/דוחות/<project>/), grouped by project. Read only: only IDEAL פיקוח writes there.
 */
interface InspectionReportsProps {
  projects: Project[];
  currentProject: Project | null;
}

const formatWhen = (iso: string) =>
  iso ? new Date(iso).toLocaleString('he-IL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

export const InspectionReports: React.FC<InspectionReportsProps> = ({ projects, currentProject }) => {
  const [sync, setSync] = useState<SyncStatus | null>(null);
  const [groups, setGroups] = useState<InspectionFolder[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [onlyCurrent, setOnlyCurrent] = useState(false);
  const [search, setSearch] = useState('');
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => subscribeSync(setSync), []);
  const signedIn = Boolean(sync?.accountEmail);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setGroups(await listInspectionReports());
    } catch (err) {
      console.warn('Could not list inspection reports', err);
      setError(navigator.onLine === false ? 'אין חיבור לאינטרנט.' : 'לא הצלחתי לקרוא את הדוחות מ-OneDrive. נסה שוב בעוד רגע.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (signedIn && groups === null && !loading) void load();
  }, [signedIn, groups, loading, load]);

  // Folder name -> בנאיPro project, using the same naming as IDEAL פיקוח
  const projectByFolder = useMemo(() => {
    const map = new Map<string, Project>();
    for (const p of projects) map.set(inspectionFolderName(p.name), p);
    return map;
  }, [projects]);
  const currentFolder = currentProject ? inspectionFolderName(currentProject.name) : '';

  const shown = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (groups || [])
      .filter((g) => !onlyCurrent || g.folderName === currentFolder)
      .map((g) => ({ ...g, files: term ? g.files.filter((f) => f.name.toLowerCase().includes(term)) : g.files }))
      .filter((g) => g.files.length > 0)
      .sort((a, b) => {
        if (a.folderName === currentFolder) return -1;
        if (b.folderName === currentFolder) return 1;
        const la = projectByFolder.has(a.folderName) ? 0 : 1;
        const lb = projectByFolder.has(b.folderName) ? 0 : 1;
        return la - lb || a.folderName.localeCompare(b.folderName, 'he');
      });
  }, [groups, onlyCurrent, currentFolder, search, projectByFolder]);

  const total = (groups || []).reduce((n, g) => n + g.files.length, 0);

  const download = async (path: string, name: string) => {
    setDownloading(path);
    try {
      const blob = await downloadSyncedFile(path);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      window.alert('לא ניתן להוריד את הדוח מ-OneDrive. בדוק את החיבור לאינטרנט ולחשבון Microsoft.');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="space-y-6 text-right">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-amber-400" />
            דוחות פיקוח
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            כל דוחות ה-PDF שהופקו ב-IDEAL פיקוח, מחולקים לפי פרויקטים. נשמרים ב-OneDrive בתיקייה IDEAL פיקוח/דוחות.
          </p>
        </div>
        {signedIn && (
          <button
            onClick={() => void load()}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-sm font-semibold flex items-center gap-2 self-start"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            רענן
          </button>
        )}
      </div>

      {!signedIn ? (
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-300 flex items-start gap-3">
          <CloudOff className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            כדי לראות את דוחות הפיקוח צריך להתחבר ל-OneDrive: <strong>סנכרון והעברה</strong> &gt; <strong>התחבר עם Microsoft</strong>.
            <br />
            ב-IDEAL פיקוח צריך להיות מחובר לאותו חשבון, והדוחות נשמרים כשמפיקים PDF.
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="חפש דוח לפי שם..."
                className="w-full pr-9 pl-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 text-[16px] sm:text-sm"
              />
            </div>
            {currentProject && (
              <div className="flex rounded-xl overflow-hidden border border-slate-700 text-sm shrink-0">
                <button
                  onClick={() => setOnlyCurrent(false)}
                  className={`px-4 py-2 ${!onlyCurrent ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-300'}`}
                >
                  כל הפרויקטים ({total})
                </button>
                <button
                  onClick={() => setOnlyCurrent(true)}
                  className={`px-4 py-2 ${onlyCurrent ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-900 text-slate-300'}`}
                >
                  הפרויקט הנוכחי
                </button>
              </div>
            )}
          </div>

          {error && <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-sm">{error}</div>}
          {loading && groups === null && <div className="text-sm text-slate-400">טוען דוחות מ-OneDrive…</div>}

          {groups !== null && shown.length === 0 && !loading && (
            <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-400 text-center">
              {onlyCurrent ? 'אין עדיין דוחות פיקוח לפרויקט הזה.' : 'אין עדיין דוחות פיקוח ב-OneDrive.'}
              <br />
              דוח נשמר כאן אחרי שמפיקים PDF ב-IDEAL פיקוח כשהיא מחוברת ל-OneDrive.
            </div>
          )}

          <div className="space-y-4">
            {shown.map((g) => {
              const linked = projectByFolder.get(g.folderName);
              const isCurrent = g.folderName === currentFolder;
              return (
                <section key={g.folderName} className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden">
                  <header className={`px-4 py-3 flex items-center justify-between gap-2 border-b border-slate-800 ${isCurrent ? 'bg-amber-500/10' : ''}`}>
                    <div className="flex items-center gap-2 min-w-0">
                      <FolderOpen className="w-4 h-4 text-amber-400 shrink-0" />
                      <span className="font-bold text-white truncate">{linked ? linked.name : g.folderName}</span>
                      {isCurrent && <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">הפרויקט הנוכחי</span>}
                      {!linked && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">לא קיים כפרויקט בבנאיPro</span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">{g.files.length} דוחות</span>
                  </header>
                  <ul className="divide-y divide-slate-800">
                    {g.files.map((f) => (
                      <li key={f.path} className="px-4 py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm text-slate-100 truncate">{f.name.replace(/\.pdf$/i, '')}</div>
                          <div className="text-[11px] text-slate-500">
                            {formatWhen(f.modifiedAt)} · {formatFileSize(f.size)}
                          </div>
                        </div>
                        <button
                          onClick={() => void download(f.path, f.name)}
                          disabled={downloading === f.path}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-semibold flex items-center gap-1.5 shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          {downloading === f.path ? 'מוריד…' : 'הורד'}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
