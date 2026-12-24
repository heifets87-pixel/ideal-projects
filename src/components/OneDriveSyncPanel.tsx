import React, { useEffect, useState } from 'react';
import { Cloud, CloudOff, RefreshCw, LogIn, LogOut, AlertTriangle, CheckCircle2, Settings2, RotateCcw, X } from 'lucide-react';
import {
  subscribeSync,
  syncNow,
  signInToOneDrive,
  signOutOfOneDrive,
  updateSyncSettings,
  restoreConflict,
  dismissConflict,
  SyncStatus,
} from '../sync/syncController';
import { getSyncSettings, settingsFromBuild, isValidClientId, getRedirectUri } from '../sync/syncSettings';
import { ONEDRIVE_FOLDER } from '../sync/oneDriveClient';

const COLLECTION_LABELS: Record<string, string> = {
  ideal_projects_v2: 'פרויקט',
  ideal_contracts_v2: 'חוזה',
  ideal_estimates_v2: 'אומדן',
  ideal_plans_v2: 'תוכנית',
  ideal_consultants_v2: 'יועץ',
  ideal_tasks_v2: 'משימה',
  ideal_documents_v2: 'מסמך',
  ideal_timeline_v2: 'פריט לו״ז',
};

function recordTitle(rec: Record<string, unknown> | null): string {
  if (!rec) return '';
  for (const f of ['name', 'contractorName', 'title', 'planName', 'consultantName', 'fullName']) {
    if (typeof rec[f] === 'string' && rec[f]) return String(rec[f]);
  }
  return String(rec.id || '');
}

const formatTime = (iso?: string) =>
  iso ? new Date(iso).toLocaleString('he-IL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';

export const OneDriveSyncPanel: React.FC = () => {
  const [status, setStatus] = useState<SyncStatus | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [clientId, setClientId] = useState(getSyncSettings().clientId);
  const [tenantId, setTenantId] = useState(getSyncSettings().tenantId);
  const [busy, setBusy] = useState(false);

  useEffect(() => subscribeSync(setStatus), []);
  if (!status) return null;

  const fromBuild = settingsFromBuild();
  const canSaveSettings = isValidClientId(clientId) && tenantId.trim().length > 0;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  const phaseLine = (() => {
    switch (status.phase) {
      case 'not_configured':
        return { icon: <CloudOff className="w-4 h-4 text-slate-400" />, text: 'הסנכרון עדיין לא הוגדר' };
      case 'signed_out':
        return { icon: <CloudOff className="w-4 h-4 text-amber-400" />, text: 'לא מחובר לחשבון Microsoft' };
      case 'syncing':
        return { icon: <RefreshCw className="w-4 h-4 text-blue-400 animate-spin" />, text: 'מסנכרן עכשיו…' };
      case 'offline':
        return { icon: <CloudOff className="w-4 h-4 text-amber-400" />, text: 'אין חיבור. השינויים נשמרים במכשיר ויסונכרנו כשהחיבור יחזור' };
      case 'error':
        return { icon: <AlertTriangle className="w-4 h-4 text-rose-400" />, text: 'הסנכרון נכשל' };
      default:
        return {
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
          text: status.pendingChanges ? 'יש שינויים שממתינים לסנכרון' : 'מסונכרן',
        };
    }
  })();

  return (
    <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/25 space-y-3 text-xs text-slate-200">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold text-white">
          <Cloud className="w-4 h-4 text-blue-400 shrink-0" />
          <span>סנכרון אוטומטי דרך OneDrive</span>
        </div>
        {!fromBuild && (
          <button
            onClick={() => setShowSettings((v) => !v)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            title="הגדרות חיבור ל-Microsoft"
          >
            <Settings2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex items-start gap-2">
        {phaseLine.icon}
        <div className="leading-relaxed">
          <div className="font-semibold">{phaseLine.text}</div>
          {status.accountEmail && <div className="text-slate-400">חשבון: {status.accountEmail}</div>}
          {status.lastSyncAt && <div className="text-slate-400">סנכרון אחרון: {formatTime(status.lastSyncAt)}</div>}
          {status.errorMessage && <div className="text-rose-300 mt-0.5">{status.errorMessage}</div>}
        </div>
      </div>

      {status.phase === 'not_configured' && !showSettings && (
        <p className="text-[11px] text-slate-300 leading-relaxed">
          כדי להפעיל סנכרון צריך לרשום את האפליקציה פעם אחת ב-Microsoft Entra ולהזין כאן את מזהה האפליקציה.
          לחץ על גלגל השיניים כדי להזין אותו.
        </p>
      )}

      {(showSettings || (status.phase === 'not_configured' && !fromBuild && clientId)) && !fromBuild && (
        <div className="space-y-2 p-3 rounded-lg bg-slate-950 border border-slate-800">
          <label className="block text-[11px] text-slate-400">
            מזהה האפליקציה (Application / client ID)
            <input
              dir="ltr"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono text-[16px] sm:text-xs"
            />
          </label>
          <label className="block text-[11px] text-slate-400">
            מזהה הארגון (Directory / tenant ID)
            <input
              dir="ltr"
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value)}
              placeholder="organizations"
              className="mt-1 w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono text-[16px] sm:text-xs"
            />
          </label>
          <p className="text-[10px] text-slate-500 leading-relaxed" dir="rtl">
            כתובת להחזרה (Redirect URI) לרישום, מסוג Single-page application:{' '}
            <span dir="ltr" className="font-mono text-slate-300 select-all">{getRedirectUri()}</span>
          </p>
          <button
            disabled={!canSaveSettings || busy}
            onClick={() =>
              run(async () => {
                await updateSyncSettings({ clientId, tenantId });
                setShowSettings(false);
              })
            }
            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-on-accent font-semibold"
          >
            שמור הגדרות
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {status.phase === 'signed_out' && (
          <button
            disabled={busy}
            onClick={() => run(signInToOneDrive)}
            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-on-accent font-semibold flex items-center gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            התחבר עם Microsoft
          </button>
        )}
        {status.accountEmail && (
          <>
            <button
              disabled={busy || status.phase === 'syncing'}
              onClick={() => run(syncNow)}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-on-accent font-semibold flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              סנכרן עכשיו
            </button>
            <button
              disabled={busy}
              onClick={() => {
                if (window.confirm('להתנתק מ-OneDrive? הנתונים יישארו במכשיר וב-OneDrive, אבל לא יסונכרנו עד שתתחבר שוב.')) {
                  void run(signOutOfOneDrive);
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              התנתק
            </button>
          </>
        )}
      </div>

      {status.accountEmail && (
        <p className="text-[10px] text-slate-400 leading-relaxed">
          הנתונים נשמרים ב-OneDrive שלך בתיקייה <span dir="ltr" className="font-mono">{ONEDRIVE_FOLDER}</span>.
          אפשר להמשיך לעבוד גם בלי אינטרנט; השינויים יסונכרנו כשהחיבור יחזור.
        </p>
      )}

      {status.conflicts.length > 0 && (
        <div className="space-y-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
          <div className="font-semibold text-amber-300 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            שינויים שהוחלפו בסנכרון ({status.conflicts.length})
          </div>
          <p className="text-[10px] text-amber-100/80 leading-relaxed">
            אותו פריט שונה בשני מכשירים. נשמר השינוי המאוחר יותר, והגרסה השנייה שמורה כאן אם תרצה להחזיר אותה.
          </p>
          <ul className="space-y-1.5 max-h-48 overflow-y-auto">
            {status.conflicts.map((c, i) => (
              <li key={`${c.collection}-${c.id}-${c.detectedAt}`} className="flex items-center justify-between gap-2 bg-slate-950/60 rounded-lg px-2 py-1.5">
                <span className="text-[11px]">
                  {COLLECTION_LABELS[c.collection] || 'פריט'}: <strong>{recordTitle(c.lostRecord)}</strong>
                  {c.winnerDeleted ? ' (נמחק במכשיר אחר)' : ''} · {formatTime(new Date(c.lostChangedAt).toISOString())}
                </span>
                <span className="flex gap-1 shrink-0">
                  {c.lostRecord && (
                    <button
                      onClick={() => {
                        if (window.confirm('להחזיר את הגרסה הזו? היא תחליף את הגרסה הנוכחית בכל המכשירים.')) restoreConflict(i);
                      }}
                      className="px-2 py-1 rounded-md bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      החזר
                    </button>
                  )}
                  <button
                    onClick={() => dismissConflict(i)}
                    title="הסר מהרשימה"
                    className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
