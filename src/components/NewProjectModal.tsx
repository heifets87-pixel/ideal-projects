import React, { useState, useEffect } from 'react';
import { Plus, X, Building2, Pencil } from 'lucide-react';
import { Project } from '../types';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: Project) => void;
  projectToEdit?: Project | null;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  isOpen,
  onClose,
  onSave,
  projectToEdit,
}) => {
  const isEditing = Boolean(projectToEdit);

  const [name, setName] = useState('');
  const [code, setCode] = useState(`PRJ-${new Date().getFullYear()}-${Math.floor(10 + Math.random() * 90)}`);
  const [location, setLocation] = useState('');
  const [clientName, setClientName] = useState('');
  const [description, setDescription] = useState('');
  const [targetBudget, setTargetBudget] = useState<number>(10000000);
  const [isVatIncluded, setIsVatIncluded] = useState<boolean>(false);
  const [vatRate, setVatRate] = useState<number>(18);
  const [contingencyBudget, setContingencyBudget] = useState<number>(500000);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [estimatedEndDate, setEstimatedEndDate] = useState(
    new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [managerName, setManagerName] = useState('');
  const [inspectorName, setInspectorName] = useState('');
  const [status, setStatus] = useState<Project['status']>('construction');

  useEffect(() => {
    if (isOpen) {
      if (projectToEdit) {
        setName(projectToEdit.name);
        setCode(projectToEdit.code);
        setLocation(projectToEdit.location || '');
        setClientName(projectToEdit.clientName || '');
        setDescription(projectToEdit.description || '');
        setTargetBudget(projectToEdit.targetBudget || 0);
        setIsVatIncluded(Boolean(projectToEdit.isVatIncluded));
        setVatRate(projectToEdit.vatRate ?? 18);
        setContingencyBudget(projectToEdit.contingencyBudget || 0);
        setStartDate(projectToEdit.startDate || new Date().toISOString().split('T')[0]);
        setEstimatedEndDate(projectToEdit.estimatedEndDate || new Date().toISOString().split('T')[0]);
        setManagerName(projectToEdit.managerName || '');
        setInspectorName(projectToEdit.inspectorName || '');
        setStatus(projectToEdit.status || 'construction');
      } else {
        setName('');
        setCode(`PRJ-${new Date().getFullYear()}-${Math.floor(10 + Math.random() * 90)}`);
        setLocation('');
        setClientName('');
        setDescription('');
        setTargetBudget(10000000);
        setIsVatIncluded(false);
        setVatRate(18);
        setContingencyBudget(500000);
        setStartDate(new Date().toISOString().split('T')[0]);
        setEstimatedEndDate(
          new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        );
        setManagerName('');
        setInspectorName('');
        setStatus('construction');
      }
    }
  }, [isOpen, projectToEdit]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (isEditing && projectToEdit) {
      const updatedProject: Project = {
        ...projectToEdit,
        name: name.trim(),
        code: code.trim() || projectToEdit.code,
        location: location.trim() || 'ישראל',
        clientName: clientName.trim() || 'יזם פרטי',
        description: description.trim(),
        targetBudget: Number(targetBudget) || 0,
        isVatIncluded,
        vatRate: Number(vatRate) || 18,
        contingencyBudget: Number(contingencyBudget) || 0,
        startDate,
        estimatedEndDate,
        status,
        managerName: managerName.trim() || 'מנהל פרויקט',
        inspectorName: inspectorName.trim() || 'פיקוח הנדסי',
      };
      onSave(updatedProject);
    } else {
      const newProject: Project = {
        id: `proj-${Date.now()}`,
        name: name.trim(),
        code: code.trim() || `PRJ-${Date.now()}`,
        location: location.trim() || 'ישראל',
        clientName: clientName.trim() || 'יזם פרטי',
        description: description.trim(),
        targetBudget: Number(targetBudget) || 10000000,
        isVatIncluded,
        vatRate: Number(vatRate) || 18,
        contingencyBudget: Number(contingencyBudget) || 500000,
        startDate,
        estimatedEndDate,
        status: 'construction',
        managerName: managerName.trim() || 'מנהל פרויקט',
        inspectorName: inspectorName.trim() || 'פיקוח הנדסי',
      };
      onSave(newProject);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-4 sm:p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            {isEditing ? (
              <Pencil className="w-5 h-5 text-amber-400" />
            ) : (
              <Building2 className="w-5 h-5 text-amber-400" />
            )}
            <h3 className="font-bold text-base text-white">
              {isEditing ? 'עריכת פרטי פרויקט ותקציב יעד' : 'הקמת פרויקט בנייה חדש'}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-300 mb-1">שם הפרויקט *</label>
            <input
              type="text"
              required
              placeholder="למשל: מגדל רמת גן סיטי - מגורים ומשרדים"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400 text-sm font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1">קוד פרויקט / מספר מזהה</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">מיקום / כתובת האתר</label>
              <input
                type="text"
                placeholder="עיר, רחוב ומספר"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 mb-1">שם המזמין / חברת היזמות</label>
            <input
              type="text"
              placeholder="שם החברה המזמינה או היזם"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1">תקציב יעד כולל מאושר (₪) *</label>
              <input
                type="number"
                required
                min="0"
                value={targetBudget || ''}
                onChange={(e) => setTargetBudget(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">בצ״מ / רזרבה תקציבית (₪)</label>
              <input
                type="number"
                min="0"
                value={contingencyBudget || ''}
                onChange={(e) => setContingencyBudget(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

            {/* Contingency Deduction Explanation */}
            <div className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800 text-[11px] text-slate-300 space-y-1">
              <div className="flex items-center justify-between font-mono">
                <span className="text-slate-400">תקציב יעד כולל:</span>
                <span className="text-white font-bold">{targetBudget ? Number(targetBudget).toLocaleString() : 0} ₪</span>
              </div>
              <div className="flex items-center justify-between font-mono text-amber-400">
                <span>רזרבת בצ״מ שמורה (מנוכה מהתקציב):</span>
                <span>-{contingencyBudget ? Number(contingencyBudget).toLocaleString() : 0} ₪</span>
              </div>
              <div className="flex items-center justify-between font-mono text-emerald-400 font-semibold border-t border-slate-800 pt-1">
                <span>תקציב נטו ישיר לעבודות והתקשרויות:</span>
                <span>{Math.max(0, (Number(targetBudget) || 0) - (Number(contingencyBudget) || 0)).toLocaleString()} ₪</span>
              </div>
            </div>

          {/* VAT Selection and Rate */}
          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="block text-slate-300 font-medium text-xs">
                הגדרת מע״מ לתקציב היעד
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400">שיעור מע״מ:</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={vatRate}
                  onChange={(e) => setVatRate(Number(e.target.value))}
                  className="w-14 px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-center text-xs text-white font-mono font-bold focus:outline-none focus:border-amber-400"
                />
                <span className="text-xs text-slate-400">%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsVatIncluded(false)}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  !isVatIncluded
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm'
                    : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
              >
                <span>לפני מע״מ (ללא מע״מ)</span>
              </button>
              <button
                type="button"
                onClick={() => setIsVatIncluded(true)}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  isVatIncluded
                    ? 'bg-blue-500/20 text-blue-300 border-blue-500/50 shadow-sm'
                    : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
              >
                <span>כולל מע״מ (ברוטו)</span>
              </button>
            </div>

            {/* Live VAT Breakdown Calculation */}
            <div className="grid grid-cols-3 gap-2 bg-slate-900/90 p-2 rounded border border-slate-800 text-[11px] text-center font-mono">
              <div>
                <span className="text-slate-400 block text-[10px]">סכום לפני מע״מ</span>
                <span className="text-slate-200 font-semibold">
                  {isVatIncluded
                    ? Math.round((Number(targetBudget) || 0) / (1 + vatRate / 100)).toLocaleString()
                    : (Number(targetBudget) || 0).toLocaleString()} ₪
                </span>
              </div>
              <div>
                <span className="text-amber-400 block text-[10px]">סכום מע״מ ({vatRate}%)</span>
                <span className="text-amber-300 font-semibold">
                  {isVatIncluded
                    ? Math.round(
                        (Number(targetBudget) || 0) -
                          (Number(targetBudget) || 0) / (1 + vatRate / 100)
                      ).toLocaleString()
                    : Math.round(((Number(targetBudget) || 0) * vatRate) / 100).toLocaleString()} ₪
                </span>
              </div>
              <div>
                <span className="text-emerald-400 block text-[10px]">סכום כולל מע״מ</span>
                <span className="text-emerald-300 font-bold">
                  {isVatIncluded
                    ? (Number(targetBudget) || 0).toLocaleString()
                    : Math.round((Number(targetBudget) || 0) * (1 + vatRate / 100)).toLocaleString()} ₪
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1">תאריך תחילת ביצוע</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">צפי סיום / מסירה</label>
              <input
                type="date"
                value={estimatedEndDate}
                onChange={(e) => setEstimatedEndDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 mb-1">מנהל פרויקט</label>
              <input
                type="text"
                placeholder="שם מנהל הפרויקט"
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">חברת פיקוח הנדסי</label>
              <input
                type="text"
                placeholder="שם המפקח הצמוד"
                value={inspectorName}
                onChange={(e) => setInspectorName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {isEditing && (
            <div>
              <label className="block text-slate-300 mb-1">סטטוס פרויקט</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
              >
                <option value="planning">תכנון ורישוי</option>
                <option value="tender">מכרזים והתקשרויות</option>
                <option value="construction">ביצוע בשטח</option>
                <option value="finishes">עבודות גמרים</option>
                <option value="handover">מסירות וטופס 4</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-slate-300 mb-1">תיאור הפרויקט והיקפו</label>
            <textarea
              rows={2}
              placeholder="מספר קומות, ייעוד, מפרט כללי..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              ביטול
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition-colors shadow-sm"
            >
              {isEditing ? 'שמור שינויים' : 'צור פרויקט'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
