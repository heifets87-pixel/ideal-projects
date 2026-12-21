import React, { useRef, useState } from 'react';
import {
  X,
  Download,
  Upload,
  Cloud,
  HardDrive,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Laptop,
  ArrowLeftRight,
} from 'lucide-react';
import { StorageService } from '../services/storageService';

interface SyncBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataRestored: () => void;
}

export const SyncBackupModal: React.FC<SyncBackupModalProps> = ({
  isOpen,
  onClose,
  onDataRestored,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    try {
      const dataStr = StorageService.exportBackup();
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `IDEAL_backup_${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setSuccessMessage('קובץ הגיבוי הורד בהצלחה! תוכל להעבירו לטלפון ולטעון אותו שם.');
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch {
      setErrorMessage('אירעה שגיאה ביצוא הגיבוי');
      setTimeout(() => setErrorMessage(null), 4000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const summary = StorageService.inspectBackup(content);
        if (!summary) {
          setErrorMessage('הקובץ שנבחר אינו קובץ גיבוי של IDEAL. לא בוצע שום שינוי.');
          setTimeout(() => setErrorMessage(null), 5000);
          return;
        }
        const currentCount = StorageService.getProjects().length;
        const backupDate = summary.exportedAt
          ? new Date(summary.exportedAt).toLocaleDateString('he-IL')
          : 'לא ידוע';
        const approved = window.confirm(
          `טעינת הגיבוי תחליף את כל הנתונים שבמכשיר הזה.\n\n` +
            `כרגע במכשיר: ${currentCount} פרויקטים.\n` +
            `בקובץ הגיבוי: ${summary.projectsCount} פרויקטים (מתאריך ${backupDate}).\n\n` +
            `נתונים שהוזנו רק במכשיר הזה יימחקו. מומלץ להוריד קודם גיבוי של המכשיר הזה.\n\n` +
            `להמשיך בטעינה?`
        );
        if (!approved) return;
        const success = StorageService.importBackup(content);
        if (success) {
          setSuccessMessage('הנתונים יובאו ושוחזרו בהצלחה!');
          onDataRestored();
          setTimeout(() => {
            setSuccessMessage(null);
            onClose();
          }, 1500);
        } else {
          setErrorMessage('קובץ הגיבוי אינו תקין או פגום');
          setTimeout(() => setErrorMessage(null), 4000);
        }
      } catch {
        setErrorMessage('שגיאה בקריאת הקובץ');
        setTimeout(() => setErrorMessage(null), 4000);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl p-6 text-slate-100 space-y-5 text-right animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">סנכרון והעברת נתונים בין מכשירים</h3>
              <p className="text-[11px] text-slate-400">העברת פרויקטים ונתונים בין המחשב לטלפון הנייד</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Callout: Offline Local Storage */}
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-amber-300">
            <HardDrive className="w-4 h-4 text-amber-400 shrink-0" />
            <span>איך שמירת הנתונים פועלת כרגע?</span>
          </div>
          <p className="text-slate-300 leading-relaxed text-[11px]">
            נכון לעכשיו, הנתונים נשמרים <strong>מקומית בזיכרון של כל מכשיר בנפרד (Offline-First)</strong>.
            היתרון הוא מהירות עבודה מקסימלית ועבודה מלאה ללא תלות באינטרנט, אך שינוי שתבצע במחשב <strong>לא ישתקף אוטומטית בטלפון</strong> ללא העברת גיבוי או חיבור מסד נתונים בענן.
          </p>
        </div>

        {/* Transfer Tools: Export & Import */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {/* Export Box */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 font-bold text-white mb-1">
                <Laptop className="w-4 h-4 text-amber-400" />
                <span>יצוא גיבוי להעברה</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                מוריד את כל הפרויקטים, התקציבים והחוזים לקובץ שניתן לשלוח בוואטסאפ או במייל לטלפון.
              </p>
            </div>
            <button
              onClick={handleExport}
              className="w-full py-2 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>הורד קובץ גיבוי</span>
            </button>
          </div>

          {/* Import Box */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 font-bold text-white mb-1">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <span>יבוא גיבוי במכשיר</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                טוען קובץ גיבוי שהועבר מהמחשב ומעדכן את כל הפרויקטים במכשיר זה.
              </p>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json,application/json"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>בחר קובץ לטעינה</span>
            </button>
          </div>
        </div>

        {/* Feedback Messages */}
        {successMessage && (
          <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Cloud Sync info */}
        <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-start gap-2.5 text-[11px] text-blue-200">
          <Cloud className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="text-white block mb-0.5">מעוניין בסנכרון ענן אוטומטי בזמן אמת?</strong>
            <span>
              אם תרצה שכל עדכון במחשב יסונכרן אוטומטית ובשבריר שנייה לטלפון (ללא צורך בקבצים), נוכל לחבר עבורך מסד נתונים בענן (Firebase Cloud).
            </span>
          </div>
        </div>

        {/* Close Button */}
        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            סגור
          </button>
        </div>
      </div>
    </div>
  );
};
