import React, { useState } from 'react';
import {
  Layers,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  FileText,
  UploadCloud,
  Check,
  Calendar,
  X,
  FileCheck,
  AlertCircle,
} from 'lucide-react';
import { BlueprintPlan, PlanDiscipline, PlanStatus, Project } from '../types';
import { StorageService } from '../services/storageService';
import { formatDate } from '../utils/formatters';

interface PlansManagerProps {
  project: Project;
  plans: BlueprintPlan[];
  onAddPlan: (plan: Omit<BlueprintPlan, 'id' | 'createdAt'>) => void;
  onUpdatePlan: (plan: BlueprintPlan) => void;
  onDeletePlan: (id: string) => void;
}

const ALL_DISCIPLINES: PlanDiscipline[] = [
  'אדריכלות',
  'קונסטרוקציה',
  'אינסטלציה וסניטרי',
  'חשמל ותקשורת',
  'מיזוג אוויר ונידוף',
  'תיאום מערכות (סופרפוזיציה)',
  'בטיחות וכיבוי אש',
  'פיתוח נוף והסדרי תנועה',
  'איטום וניקוז',
  'אלומיניום ופרטי חזית',
  'נגישות',
];

export const PlansManager: React.FC<PlansManagerProps> = ({
  project,
  plans,
  onAddPlan,
  onUpdatePlan,
  onDeletePlan,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'existing' | 'missing' | 'critical'>('all');
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Plan Form State
  const [newTitle, setNewTitle] = useState('');
  const [newPlanNumber, setNewPlanNumber] = useState('');
  const [newDiscipline, setNewDiscipline] = useState<PlanDiscipline>('אדריכלות');
  const [isCustomDiscipline, setIsCustomDiscipline] = useState(false);
  const [customDisciplineInput, setCustomDisciplineInput] = useState('');
  const [newStatus, setNewStatus] = useState<PlanStatus>('missing_critical');
  const [newVersion, setNewVersion] = useState('ר-01');
  const [newPlannerName, setNewPlannerName] = useState('');
  const [newTargetDate, setNewTargetDate] = useState('');
  const [newImpact, setNewImpact] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const availableDisciplines = StorageService.getPlanDisciplines(project.id);

  // Counters
  const existingCount = plans.filter((p) => !p.isMissing).length;
  const missingCount = plans.filter((p) => p.isMissing).length;
  const criticalMissingCount = plans.filter((p) => p.status === 'missing_critical').length;

  const filteredPlans = plans.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.planNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.plannerName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDiscipline = selectedDiscipline === 'all' || p.discipline === selectedDiscipline;

    let matchesFilter = true;
    if (filterType === 'existing') matchesFilter = !p.isMissing;
    if (filterType === 'missing') matchesFilter = p.isMissing;
    if (filterType === 'critical') matchesFilter = p.status === 'missing_critical';

    return matchesSearch && matchesDiscipline && matchesFilter;
  });

  const handleTogglePlanReceived = (plan: BlueprintPlan) => {
    if (plan.isMissing) {
      // Mark as received/approved
      onUpdatePlan({
        ...plan,
        isMissing: false,
        status: 'existing_approved',
        approvedDate: new Date().toISOString().split('T')[0],
        impactOnSite: 'התוכנית התקבלה ואושרה לביצוע באתר',
      });
    } else {
      // Mark as missing
      onUpdatePlan({
        ...plan,
        isMissing: true,
        status: 'missing_standard',
      });
    }
  };

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const finalDiscipline = isCustomDiscipline ? customDisciplineInput.trim() : newDiscipline;
    if (!newTitle.trim() || !finalDiscipline) return;

    if (isCustomDiscipline) {
      StorageService.addCustomDiscipline(finalDiscipline);
    }

    const isMissing = newStatus.startsWith('missing');

    onAddPlan({
      projectId: project.id,
      title: newTitle.trim(),
      planNumber: newPlanNumber.trim() || `PLN-${Math.floor(100 + Math.random() * 900)}`,
      discipline: finalDiscipline,
      status: newStatus,
      version: newVersion.trim() || 'טיוטה א-01',
      plannerName: newPlannerName.trim() || 'אדריכל/מתכנן הפרויקט',
      isMissing,
      targetDate: isMissing ? newTargetDate : undefined,
      approvedDate: !isMissing ? new Date().toISOString().split('T')[0] : undefined,
      impactOnSite: newImpact.trim() || (isMissing ? 'נדרש לצורך התקדמות השלב הבא' : 'מאושר לביצוע'),
      notes: newNotes.trim(),
    });

    // Reset Form
    setNewTitle('');
    setNewPlanNumber('');
    setIsCustomDiscipline(false);
    setCustomDisciplineInput('');
    setNewImpact('');
    setNewNotes('');
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Title & Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>סטטוס תוכניות אדריכליות והנדסיות</span>
            <span className="text-xs text-slate-400 font-normal">
              (איזה תוכניות יש ואיזה תוכניות חסרות)
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב אחר תוכניות מאושרות לביצוע מול תוכניות חסרות המעכבות יציקות, עבודות שטח ומכרזי קבלנים.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          הוסף תוכנית (קיימת / חסרה)
        </button>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => setFilterType('existing')}
          className={`p-4 rounded-xl cursor-pointer transition-all border ${
            filterType === 'existing'
              ? 'bg-emerald-950/20 border-emerald-500/40'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>תוכניות קיימות ומאושרות (יש)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
            {existingCount} תוכניות
          </div>
          <div className="text-xs text-slate-500 mt-1">
            תוכניות עבודה מאושרות חתומות לביצוע באתר
          </div>
        </div>

        <div
          onClick={() => setFilterType('critical')}
          className={`p-4 rounded-xl cursor-pointer transition-all border ${
            filterType === 'critical'
              ? 'bg-rose-950/30 border-rose-500/50'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>תוכניות חסרות קריטיות (עוצרות שטח!)</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400 tracking-tight">
            {criticalMissingCount} חסרות בדחיפות
          </div>
          <div className="text-xs text-rose-400/80 mt-1">
            חסרות המעכבות יציקות תקרה או סגירת ספקים
          </div>
        </div>

        <div
          onClick={() => setFilterType('missing')}
          className={`p-4 rounded-xl cursor-pointer transition-all border ${
            filterType === 'missing'
              ? 'bg-amber-950/20 border-amber-500/40'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>סה״כ תוכניות חסרות וממתינות</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 tracking-tight">
            {missingCount} תוכניות חסרות
          </div>
          <div className="text-xs text-slate-500 mt-1">
            ממתינות לעדכון אדריכל, מהנדס או יועץ
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="חפש לפי שם תוכנית, מספר תוכנית או מתכנן..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Segmented Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-950/60 rounded-lg border border-slate-800 overflow-x-auto">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterType === 'all' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              כל התוכניות ({plans.length})
            </button>
            <button
              onClick={() => setFilterType('existing')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterType === 'existing' ? 'bg-slate-800 text-emerald-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              קיימות (יש {existingCount})
            </button>
            <button
              onClick={() => setFilterType('missing')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterType === 'missing' ? 'bg-slate-800 text-amber-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              חסרות ({missingCount})
            </button>
            <button
              onClick={() => setFilterType('critical')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterType === 'critical' ? 'bg-slate-800 text-rose-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              חסרות קריטיות ({criticalMissingCount})
            </button>
          </div>
        </div>

        {/* Discipline pill filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 text-xs text-slate-400">
          <span className="shrink-0 text-[11px] text-slate-500 ml-1">דיסציפלינה:</span>
          <button
            onClick={() => setSelectedDiscipline('all')}
            className={`px-2 py-0.5 rounded text-[11px] transition-colors whitespace-nowrap ${
              selectedDiscipline === 'all' ? 'bg-amber-400/20 text-amber-300 font-semibold' : 'hover:text-slate-200'
            }`}
          >
            הכל
          </button>
          {availableDisciplines.map((d) => (
            <button
              key={d}
              onClick={() => setSelectedDiscipline(d)}
              className={`px-2 py-0.5 rounded text-[11px] transition-colors whitespace-nowrap ${
                selectedDiscipline === d ? 'bg-amber-400/20 text-amber-300 font-semibold' : 'hover:text-slate-200'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPlans.length === 0 ? (
          <div className="col-span-2 py-12 text-center text-slate-400 bg-slate-900 border border-slate-800 rounded-xl">
            <Layers className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-medium">לא נמצאו תוכניות התואמות לחיפוש או הסינון.</p>
            <p className="text-xs text-slate-500 mt-1">לחץ על ״הוסף תוכנית״ כדי להזין תוכנית קיימת או חסרה.</p>
          </div>
        ) : (
          filteredPlans.map((plan) => {
            const isCritical = plan.status === 'missing_critical';
            const isMissing = plan.isMissing;

            return (
              <div
                key={plan.id}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                  isCritical
                    ? 'bg-rose-950/20 border-rose-700/40 hover:border-rose-600'
                    : isMissing
                    ? 'bg-slate-900 border-amber-800/40 hover:border-amber-600/50'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  {/* Card Header: Badges & Number */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                        {plan.planNumber}
                      </span>
                      <span className="text-xs text-slate-400">
                        {plan.discipline}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className="text-xs font-mono text-slate-400">
                        גרסה {plan.version}
                      </span>
                    </div>

                    {/* Status Indicator */}
                    {isMissing ? (
                      <span
                        className={`text-xs px-2 py-0.5 rounded font-semibold flex items-center gap-1 ${
                          isCritical
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {isCritical ? <AlertTriangle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {isCritical ? 'חסר קריטי לביצוע' : 'חסר לשלב הבא'}
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-0.5 rounded font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        מאושרת לביצוע (יש)
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="font-bold text-slate-100 text-sm sm:text-base leading-snug">
                    {plan.title}
                  </h3>

                  {/* Planner & Date */}
                  <div className="text-xs text-slate-400 mt-2 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-500">מתכנן אחראי:</span>
                      <span className="text-slate-300 font-medium">{plan.plannerName}</span>
                    </div>
                    {isMissing && plan.targetDate && (
                      <div className="flex items-center gap-1.5 text-amber-300">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>יעד נדרש לקבלה: {formatDate(plan.targetDate)}</span>
                      </div>
                    )}
                    {!isMissing && plan.approvedDate && (
                      <div className="flex items-center gap-1.5 text-emerald-400/90">
                        <FileCheck className="w-3.5 h-3.5" />
                        <span>אושרה בתאריך: {formatDate(plan.approvedDate)}</span>
                      </div>
                    )}
                  </div>

                  {/* Impact on Site */}
                  <div className="mt-3 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 text-xs">
                    <span className="text-slate-400 font-medium block mb-0.5">השפעה בשטח:</span>
                    <span className={isCritical ? 'text-rose-300 font-medium' : 'text-slate-300'}>
                      {plan.impactOnSite}
                    </span>
                  </div>

                  {plan.notes && (
                    <p className="text-[11px] text-slate-400 mt-2 italic">
                      הערות: {plan.notes}
                    </p>
                  )}
                </div>

                {/* Card Bottom Actions */}
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <button
                    onClick={() => handleTogglePlanReceived(plan)}
                    className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 transition-colors ${
                      isMissing
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-on-accent'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {isMissing ? 'סמן כתוכנית שהתקבלה' : 'העבר לרשימת חסרות'}
                  </button>

                  <button
                    onClick={() => onDeletePlan(plan.id)}
                    className="text-xs text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    מחק
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Plan Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-4 sm:p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                הוספת תוכנית חדשה (קיימת או חסרה)
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePlan} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם התוכנית / תיאור *</label>
                <input
                  type="text"
                  required
                  placeholder="לדוגמה: תוכנית תיאום מערכות סופרפוזיציה קומת קרקע"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">מספר תוכנית / קוד</label>
                  <input
                    type="text"
                    placeholder="לדוגמה: ARC-02-B"
                    value={newPlanNumber}
                    onChange={(e) => setNewPlanNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300">דיסציפלינה *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomDiscipline(!isCustomDiscipline);
                        if (!isCustomDiscipline) {
                          setCustomDisciplineInput('');
                        }
                      }}
                      className="text-[11px] text-amber-400 hover:text-amber-300 underline font-medium"
                    >
                      {isCustomDiscipline ? 'בחר מרשימה' : '+ הקלד ידנית'}
                    </button>
                  </div>
                  {isCustomDiscipline ? (
                    <input
                      type="text"
                      required
                      placeholder="הזן דיסציפלינה (למשל: מיגון, חשמל חכם)"
                      value={customDisciplineInput}
                      onChange={(e) => setCustomDisciplineInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-amber-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  ) : (
                    <select
                      value={newDiscipline}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setIsCustomDiscipline(true);
                          setCustomDisciplineInput('');
                        } else {
                          setNewDiscipline(e.target.value as PlanDiscipline);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                    >
                      {availableDisciplines.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                      <option value="__custom__">➕ הקלד דיסציפלינה שלא ברשימה...</option>
                    </select>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">סטטוס תוכנית *</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as PlanStatus)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="missing_critical">תוכנית חסרה - קריטית לעבודה בשטח!</option>
                    <option value="missing_standard">תוכנית חסרה - לקראת השלב הבא</option>
                    <option value="existing_approved">תוכנית קיימת - מאושרת לביצוע (יש)</option>
                    <option value="existing_draft">תוכנית קיימת - טיוטה לעיון/הערות</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">גרסת תוכנית</label>
                  <input
                    type="text"
                    placeholder="ר-01, ק-03 וכו׳"
                    value={newVersion}
                    onChange={(e) => setNewVersion(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">מתכנן / יועץ אחראי</label>
                  <input
                    type="text"
                    placeholder="שם משרד האדריכלים / המהנדס"
                    value={newPlannerName}
                    onChange={(e) => setNewPlannerName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">תאריך יעד לקבלה (אם חסרה)</label>
                  <input
                    type="date"
                    value={newTargetDate}
                    onChange={(e) => setNewTargetDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">השפעה על התקדמות האתר</label>
                <input
                  type="text"
                  placeholder="למשל: נדרש לצורך יציקת תקרה קומה 2 ומניעת קידוחים בדיעבד"
                  value={newImpact}
                  onChange={(e) => setNewImpact(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות נוספות</label>
                <textarea
                  rows={2}
                  placeholder="דגשים מיוחדים, הוראות מהפיקוח וכו׳"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition-colors shadow-sm"
                >
                  שמור תוכנית
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
