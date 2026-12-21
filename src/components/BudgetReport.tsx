import React, { useState } from 'react';
import {
  TrendingUp,
  AlertOctagon,
  FileSpreadsheet,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Briefcase,
  ChevronRight,
  ChevronDown,
  FileCheck2,
  Calculator,
  Pencil,
  X,
  Percent,
  Coins,
  ShieldAlert,
  ArrowDownRight,
  Printer,
} from 'lucide-react';
import { Project, BudgetSummaryItem, TradeCategory, ContractorContract, CostEstimate } from '../types';
import { formatCurrency, formatPercent, formatDate } from '../utils/formatters';
import { calculateVat } from '../utils/vat';
import { buildCsv } from '../utils/csv';

interface BudgetReportProps {
  project: Project;
  reportData: {
    items: BudgetSummaryItem[];
    totals: any;
  };
  contracts?: ContractorContract[];
  estimates?: CostEstimate[];
  onNavigateToTab: (tab: any, categoryFilter?: TradeCategory) => void;
  onOpenNewContract: () => void;
  onOpenNewEstimate: () => void;
  onOpenEditProject?: () => void;
  onOpenPrintReport?: () => void;
  onUpdateCategoryAllocation?: (category: string, amount: number) => void;
  onUpdateProject?: (project: Project) => void;
}

export const BudgetReport: React.FC<BudgetReportProps> = ({
  project,
  reportData,
  contracts = [],
  estimates = [],
  onNavigateToTab,
  onOpenNewContract,
  onOpenNewEstimate,
  onOpenEditProject,
  onOpenPrintReport,
  onUpdateCategoryAllocation,
  onUpdateProject,
}) => {
  const { items, totals } = reportData;
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'warning' | 'over_budget' | 'within_budget'>('all');
  const [showVatColumns, setShowVatColumns] = useState(false);
  const [isEditingVatRate, setIsEditingVatRate] = useState(false);
  const [customVatRate, setCustomVatRate] = useState(project.vatRate ?? 18);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const toggleCategoryExpand = (cat: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        next.delete(cat);
      } else {
        next.add(cat);
      }
      return next;
    });
  };

  const toggleExpandAll = () => {
    if (expandedCategories.size === items.length) {
      setExpandedCategories(new Set());
    } else {
      setExpandedCategories(new Set(items.map((i) => i.category)));
    }
  };

  // Allocation Modal State
  const [allocationModalCategory, setAllocationModalCategory] = useState<string | null>(null);
  const [allocationInputAmount, setAllocationInputAmount] = useState<number>(0);

  const filteredItems = items.filter((item) => {
    const matchesSearch = item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleExportCsv = () => {
    const headers = ['קטגוריה', 'תקציב יעד מוקצה', 'חוזים חתומים', 'חריגות מאושרות', 'סה״כ התחייבות', 'שולם בפועל', 'אומדן יתרה', 'צפי לסיום', 'סטייה תקציבית'];
    const rows = filteredItems.map((it) => [
      it.category,
      it.targetBudget > 0 ? it.targetBudget : 'לא הוקצה',
      it.signedContractsTotal,
      it.approvedChangesTotal,
      it.totalCommitted,
      it.paidToDate,
      it.pendingEstimatesTotal,
      it.forecastTotal,
      it.targetBudget > 0 ? it.variance : '-',
    ]);

    const csvContent = buildCsv([headers, ...rows]);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `בקרה_תקציבית_${project.name}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const vatRate = Number(project.vatRate ?? 18);

  // Helper to calculate VAT breakdown strictly adhering to project.isVatIncluded
  const getVatBreakdown = (amount: number) => {
    return calculateVat(amount, Boolean(project.isVatIncluded), vatRate);
  };

  const handleUpdateVatRate = (newRate: number) => {
    if (newRate < 0 || newRate > 100) return;
    setCustomVatRate(newRate);
    if (onUpdateProject) {
      onUpdateProject({
        ...project,
        vatRate: newRate,
      });
    }
    setIsEditingVatRate(false);
  };

  const handleToggleVatIncluded = () => {
    if (onUpdateProject) {
      onUpdateProject({
        ...project,
        isVatIncluded: !project.isVatIncluded,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>דוח סיכום תקציבי בזמן אמת</span>
            <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
              חישוב חי
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב שוטף: תקציב מאושר מול חוזים סגורים, תשלומים שבוצעו, רזרבת בצ״מ וחישובי מע״מ אוטומטיים.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onOpenEditProject && (
            <button
              onClick={onOpenEditProject}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
              title="ערוך תקציב יעד, בצ״מ ופרטי הפרויקט"
            >
              <Pencil className="w-3.5 h-3.5 text-amber-400" />
              ערוך תקציב ופרויקט
            </button>
          )}
          <button
            onClick={onOpenNewContract}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            הוסף חוזה סגור
          </button>
          <button
            onClick={onOpenNewEstimate}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-blue-400" />
            הוסף אומדן חדש
          </button>
          <button
            onClick={handleExportCsv}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            ייצוא Excel
          </button>
          {onOpenPrintReport && (
            <button
              onClick={onOpenPrintReport}
              className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
              title="הפק דוח מנהלים מפורט ומותאם אישית (הדפסה ושמירה כ-PDF)"
            >
              <Printer className="w-3.5 h-3.5" />
              דוח מנהלים (PDF)
            </button>
          )}
        </div>
      </div>

      {/* VAT Definition & Quick Controls Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded bg-amber-500/10 text-amber-400 font-bold">
              <Percent className="w-4 h-4" />
            </span>
            <span className="font-semibold text-slate-200">הגדרת שיעור מע״מ:</span>
          </div>

          {isEditingVatRate ? (
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={customVatRate}
                onChange={(e) => setCustomVatRate(Number(e.target.value))}
                className="w-16 px-2 py-1 bg-slate-800 border border-amber-400 rounded text-center font-mono font-bold text-white text-xs"
              />
              <span className="text-slate-400">%</span>
              <button
                onClick={() => handleUpdateVatRate(customVatRate)}
                className="px-2 py-1 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] transition-colors"
              >
                שמור
              </button>
              <button
                onClick={() => setIsEditingVatRate(false)}
                className="px-2 py-1 rounded bg-slate-800 text-slate-400 hover:text-white text-[11px]"
              >
                ביטול
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono font-bold text-xs">
                {vatRate}% מע״מ
              </span>
              <button
                onClick={() => setIsEditingVatRate(true)}
                className="p-1 text-slate-400 hover:text-amber-400 transition-colors"
                title="שנה אחוז מע״מ לפרויקט"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              {/* Quick Preset Buttons */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleUpdateVatRate(18)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono border transition-colors ${
                    vatRate === 18
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  18%
                </button>
                <button
                  onClick={() => handleUpdateVatRate(17)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono border transition-colors ${
                    vatRate === 17
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  17%
                </button>
              </div>
            </div>
          )}

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          {/* Target budget VAT status note with one-click toggle */}
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <span>מצב הזנת סכומים בפרויקט:</span>
            <button
              type="button"
              onClick={handleToggleVatIncluded}
              className={`font-semibold px-2.5 py-0.5 rounded border transition-colors flex items-center gap-1.5 cursor-pointer ${
                project.isVatIncluded
                  ? 'bg-blue-500/20 text-blue-300 border-blue-500/40 hover:bg-blue-500/30'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
              }`}
              title="לחץ כאן כדי להחליף האם כל הסכומים מוזנים כולל מע״מ או לפני מע״מ"
            >
              <span>{project.isVatIncluded ? '✓ סכומים מוזנים כולל מע״מ (ברוטו)' : '✓ סכומים מוזנים לפני מע״מ (נטו)'}</span>
              <span className="text-[10px] text-slate-400 underline font-normal">(לחץ להחלפה)</span>
            </button>
          </div>
        </div>

        {/* VAT Columns Toggle Button */}
        <button
          onClick={() => setShowVatColumns(!showVatColumns)}
          className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-all ${
            showVatColumns
              ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-sm'
              : 'bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-700'
          }`}
        >
          <Coins className="w-3.5 h-3.5" />
          <span>{showVatColumns ? '✓ מוצגות עמודות מע״מ מלאות' : 'הצג פירוט מע״מ בטבלה (לפני מע״מ / מע״מ / כולל)'}</span>
        </button>
      </div>

      {/* Top 4 Real-time Metric Cards */}
      {(() => {
        const targetVat = getVatBreakdown(totals.targetBudget);
        const committedVat = getVatBreakdown(totals.totalCommitted);
        const paidVat = getVatBreakdown(totals.paidToDate);
        const forecastVat = getVatBreakdown(totals.totalForecast);

        return (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Target Budget & Contingency Breakdown */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 relative group">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <div className="flex items-center gap-1.5">
                    <span>תקציב יעד כולל מאושר</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-semibold border ${
                        project.isVatIncluded
                          ? 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                          : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {project.isVatIncluded ? 'מוזן כולל מע״מ' : 'מוזן לפני מע״מ'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {onOpenEditProject && (
                      <button
                        onClick={onOpenEditProject}
                        title="ערוך תקציב יעד ובצ״מ"
                        className="p-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <Briefcase className="w-4 h-4 text-slate-500" />
                  </div>
                </div>
                <div className="text-2xl font-bold font-mono text-white tracking-tight">
                  {formatCurrency(totals.targetBudget)}
                </div>

                {/* VAT 3-way breakdown */}
                <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>לפני: <strong className="text-slate-200">{formatCurrency(targetVat.net)}</strong></span>
                  <span>·</span>
                  <span>מע״מ: <strong className="text-amber-400">{formatCurrency(targetVat.vat)}</strong></span>
                  <span>·</span>
                  <span>כולל: <strong className="text-emerald-400">{formatCurrency(targetVat.gross)}</strong></span>
                </div>

                {/* Contingency deduction breakdown */}
                <div className="mt-2.5 pt-2 border-t border-slate-800/80 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-slate-400 text-[11px]">
                    <span className="flex items-center gap-1 text-amber-400/90">
                      <ShieldAlert className="w-3 h-3" />
                      רזרבת בצ״מ שמורה (מנוכה):
                    </span>
                    <span className="font-mono text-amber-300 font-semibold">
                      -{formatCurrency(totals.contingency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300 text-xs font-medium">
                    <span>תקציב נטו לעבודות (ללא בצ״מ):</span>
                    <span className="font-mono text-white font-bold">
                      {formatCurrency(totals.netBudgetBeforeContingency)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 2: Committed (Signed Contracts + Changes) */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>חוזים חתומים והתחייבויות</span>
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-amber-400 tracking-tight">
                  {formatCurrency(totals.totalCommitted)}
                </div>

                {/* VAT 3-way breakdown */}
                <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>לפני: <strong className="text-slate-200">{formatCurrency(committedVat.net)}</strong></span>
                  <span>·</span>
                  <span>מע״מ: <strong className="text-amber-400">{formatCurrency(committedVat.vat)}</strong></span>
                  <span>·</span>
                  <span>כולל: <strong className="text-emerald-400">{formatCurrency(committedVat.gross)}</strong></span>
                </div>

                <div className="text-xs text-slate-400 mt-2 flex items-center justify-between">
                  <span>מתוך תקציב נטו לעבודות:</span>
                  <span className="font-mono font-semibold text-amber-300">{formatPercent(totals.commitmentPercent)}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1.5 overflow-hidden">
                  <div
                    className="bg-amber-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, totals.commitmentPercent)}%` }}
                  />
                </div>
              </div>

              {/* Card 3: Paid To Date */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>שולם בפועל לקבלנים</span>
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
                  {formatCurrency(totals.paidToDate)}
                </div>

                {/* VAT 3-way breakdown */}
                <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>לפני: <strong className="text-slate-200">{formatCurrency(paidVat.net)}</strong></span>
                  <span>·</span>
                  <span>מע״מ: <strong className="text-amber-400">{formatCurrency(paidVat.vat)}</strong></span>
                  <span>·</span>
                  <span>כולל: <strong className="text-emerald-400">{formatCurrency(paidVat.gross)}</strong></span>
                </div>

                <div className="text-xs text-slate-400 mt-2 flex items-center justify-between">
                  <span>ביצוע כספי שולם:</span>
                  <span className="font-mono font-semibold text-emerald-300">{formatPercent(totals.executionPercent)}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1.5 overflow-hidden">
                  <div
                    className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, totals.executionPercent)}%` }}
                  />
                </div>
              </div>

              {/* Card 4: Forecast vs Budget (Contingency Deducted) */}
              <div
                className={`p-4 rounded-xl border ${
                  totals.isOverContingency
                    ? 'bg-rose-950/25 border-rose-800/50'
                    : totals.isOverBudget
                    ? 'bg-amber-950/25 border-amber-800/50'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>צפי סופי לסיום (חוזים + אומדנים)</span>
                  {totals.isOverContingency ? (
                    <AlertOctagon className="w-4 h-4 text-rose-400" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                </div>
                <div className="text-2xl font-bold font-mono text-white tracking-tight">
                  {formatCurrency(totals.totalForecast)}
                </div>

                {/* VAT 3-way breakdown */}
                <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>לפני: <strong className="text-slate-200">{formatCurrency(forecastVat.net)}</strong></span>
                  <span>·</span>
                  <span>מע״מ: <strong className="text-amber-400">{formatCurrency(forecastVat.vat)}</strong></span>
                  <span>·</span>
                  <span>כולל: <strong className="text-emerald-400">{formatCurrency(forecastVat.gross)}</strong></span>
                </div>

                {/* Contingency-deducted remaining balance */}
                <div className="mt-2.5 pt-2 border-t border-slate-800/80 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300 font-medium text-[11px]">
                      יתרה פנויה (בניכוי בצ״מ):
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        totals.remainingBudgetNet >= 0
                          ? 'text-emerald-400'
                          : 'text-amber-400'
                      }`}
                      title={`תקציב נטו (${formatCurrency(totals.netBudgetBeforeContingency)}) פחות צפי (${formatCurrency(totals.totalForecast)})`}
                    >
                      {totals.remainingBudgetNet >= 0
                        ? `+${formatCurrency(totals.remainingBudgetNet)}`
                        : `-${formatCurrency(Math.abs(totals.remainingBudgetNet))}`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>יתרה כוללת (כולל בצ״מ):</span>
                    <span
                      className={`font-mono font-semibold ${
                        totals.remainingBudgetWithContingency >= 0
                          ? 'text-slate-300'
                          : 'text-rose-400'
                      }`}
                    >
                      {totals.remainingBudgetWithContingency >= 0
                        ? formatCurrency(totals.remainingBudgetWithContingency)
                        : `חריגה של ${formatCurrency(Math.abs(totals.remainingBudgetWithContingency))}`}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick 3-Block VAT Overview Banner */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800/90">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <Coins className="w-4 h-4 text-amber-400" />
                  <span className="font-bold text-white text-sm">
                    סיכום כספי כולל: לפני מע״מ, סכום מע״מ ({vatRate}%) וסכום כולל מע״מ
                  </span>
                </div>
                <span className="text-slate-400 text-[11px]">
                  הסכומים המוזנים מחושבים כ-{project.isVatIncluded ? 'כולל מע״מ (ערך ברוטו)' : 'לפני מע״מ (ערך נטו)'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3">
                {/* Box 1: Before VAT */}
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                  <div className="text-[11px] text-slate-400 mb-1 font-medium">1. סה״כ צפי לפני מע״מ (ערך נטו)</div>
                  <div className="text-lg font-bold font-mono text-slate-200">
                    {formatCurrency(forecastVat.net)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 flex justify-between">
                    <span>חוזים והתחייבויות נטו:</span>
                    <span className="font-mono text-slate-300">{formatCurrency(committedVat.net)}</span>
                  </div>
                </div>

                {/* Box 2: VAT Amount */}
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                  <div className="text-[11px] text-amber-400 mb-1 font-medium">2. סה״כ סכום מע״מ ({vatRate}%)</div>
                  <div className="text-lg font-bold font-mono text-amber-400">
                    +{formatCurrency(forecastVat.vat)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 flex justify-between">
                    <span>מע״מ חוזים חתומים:</span>
                    <span className="font-mono text-amber-400/90">
                      +{formatCurrency(committedVat.vat)}
                    </span>
                  </div>
                </div>

                {/* Box 3: Total With VAT */}
                <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                  <div className="text-[11px] text-emerald-400 mb-1 font-medium">3. סה״כ צפי כולל מע״מ (ברוטו לתשלום)</div>
                  <div className="text-lg font-bold font-mono text-emerald-400">
                    {formatCurrency(forecastVat.gross)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 flex justify-between">
                    <span>התחייבות כולל מע״מ:</span>
                    <span className="font-mono text-emerald-400/90 font-medium">
                      {formatCurrency(committedVat.gross)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </>
        );
      })()}

      {/* Visual Budget Progress Bar breakdown */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="font-semibold text-slate-200">
            פילוח תקציב כולל ({formatCurrency(totals.targetBudget)}) בניכוי בצ״מ ({formatCurrency(totals.contingency)})
          </div>
          <div className="flex items-center gap-4 text-slate-400 text-[11px] flex-wrap">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> שולם בפועל ({formatCurrency(totals.paidToDate)})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> יתרת חוזים חתומים ({formatCurrency(totals.totalCommitted - totals.paidToDate)})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400" /> אומדנים שטרם נסגרו ({formatCurrency(totals.pendingEstimates)})
            </span>
            <span className="flex items-center gap-1.5 text-amber-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/50 border border-amber-400" /> רזרבת בצ״מ ({formatCurrency(totals.contingency)})
            </span>
          </div>
        </div>

        {/* Stacked Bar */}
        <div className="w-full bg-slate-800 rounded-lg h-3 overflow-hidden flex">
          <div
            className="bg-emerald-400 h-full transition-all duration-500"
            style={{ width: `${Math.min(100, totals.executionPercent)}%` }}
            title={`שולם בפועל: ${formatPercent(totals.executionPercent)}`}
          />
          <div
            className="bg-amber-400 h-full transition-all duration-500"
            style={{
              width: `${Math.min(
                100 - totals.executionPercent,
                totals.targetBudget > 0
                  ? ((totals.totalCommitted - totals.paidToDate) / totals.targetBudget) * 100
                  : 0
              )}%`,
            }}
            title="יתרת חוזים חתומים"
          />
          <div
            className="bg-blue-400 h-full transition-all duration-500"
            style={{
              width: `${Math.min(
                100,
                totals.targetBudget > 0 ? (totals.pendingEstimates / totals.targetBudget) * 100 : 0
              )}%`,
            }}
            title="אומדנים פתוחים"
          />
        </div>
      </div>

      {/* Main Budget Breakdown Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
            <input
              type="text"
              placeholder="חפש ענף בנייה..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-9 pl-3 py-1.5 bg-slate-800/80 border border-slate-700/80 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={toggleExpandAll}
              className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
              title="הרחב או כווץ את כל פירוטי החוזים והחריגות"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expandedCategories.size === items.length && items.length > 0 ? 'rotate-180' : ''}`} />
              <span>{expandedCategories.size === items.length && items.length > 0 ? 'כווץ את כל שורות החוזים' : 'הרחב שורות חוזים וחריגות'}</span>
            </button>

            <button
              onClick={() => setShowVatColumns(!showVatColumns)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                showVatColumns
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              <Coins className="w-3.5 h-3.5" />
              <span>{showVatColumns ? 'הסתר עמודות מע״מ' : 'הצג עמודות מע״מ מפורטות'}</span>
            </button>

            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs text-slate-400">סינון:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-400"
              >
                <option value="all">כל הענפים ({items.length})</option>
                <option value="within_budget">בתקציב תקין</option>
                <option value="warning">התקרבות לחריגה</option>
                <option value="over_budget">חריגה מתקציב</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800 font-semibold">
              <tr>
                <th className="py-3 px-4 sticky right-0 z-10 bg-slate-950">ענף / תחום ביצוע</th>
                <th className="py-3 px-4 text-left">תקציב יעד מוקצה</th>
                {showVatColumns ? (
                  <>
                    <th className="py-3 px-3 text-left text-slate-300 font-medium">חוזים לפני מע״מ</th>
                    <th className="py-3 px-3 text-left text-amber-400 font-medium">מע״מ חוזים ({vatRate}%)</th>
                    <th className="py-3 px-3 text-left text-emerald-400 font-medium">חוזים כולל מע״מ</th>
                  </>
                ) : (
                  <th className="py-3 px-4 text-left">
                    חוזים חתומים ({project.isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'})
                  </th>
                )}
                <th className="py-3 px-4 text-left">חריגות מאושרות</th>
                <th className="py-3 px-4 text-left">שולם בפועל</th>
                <th className="py-3 px-4 text-left">אומדן יתרה</th>
                {showVatColumns ? (
                  <>
                    <th className="py-3 px-3 text-left text-slate-300 font-medium">צפי לפני מע״מ</th>
                    <th className="py-3 px-3 text-left text-amber-400 font-medium">מע״מ צפי ({vatRate}%)</th>
                    <th className="py-3 px-3 text-left text-emerald-400 font-medium">צפי כולל מע״מ</th>
                  </>
                ) : (
                  <th className="py-3 px-4 text-left">
                    צפי לסיום ({project.isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'})
                  </th>
                )}
                <th className="py-3 px-4 text-left">סטייה</th>
                <th className="py-3 px-4 text-center">פעולות ופרטים</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={showVatColumns ? 13 : 9} className="py-12 text-center">
                    {/* On a phone the table is wider than the screen: keep this message in the visible part */}
                    <div className="sticky right-0 w-[calc(100vw-3rem)] sm:static sm:w-auto max-w-md sm:mx-auto space-y-3 px-2">
                      <div className="w-12 h-12 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-amber-400">
                        <FileSpreadsheet className="w-6 h-6" />
                      </div>
                      <p className="text-slate-200 font-semibold text-sm">
                        טרם הוזנו חוזים סגורים או אומדנים לפרויקט זה
                      </p>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        סעיפי התקציב יופיעו בדוח רק כאשר תזין חוזה סגור או אומדן תקציבי. אין סעיפי ברירת מחדל ריקים.
                      </p>
                      <div className="flex items-center justify-center gap-3 pt-2">
                        <button
                          onClick={onOpenNewContract}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-medium text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          הוסף חוזה סגור
                        </button>
                        <button
                          onClick={onOpenNewEstimate}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5 text-blue-400" />
                          הוסף אומדן חדש
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={showVatColumns ? 13 : 9} className="py-8 text-center text-slate-400">
                    <div className="sticky right-0 w-[calc(100vw-3rem)] sm:static sm:w-auto">לא נמצאו ענפי בנייה התואמים לחיפוש או הסינון.</div>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const hasContracts = item.contractsCount > 0;
                  const hasEstimates = item.estimatesCount > 0;
                  const signedVat = getVatBreakdown(item.signedContractsTotal);
                  const forecastVat = getVatBreakdown(item.forecastTotal);
                  const categoryContracts = contracts.filter((c) => c.category === item.category);
                  const categoryEstimates = estimates.filter((e) => e.category === item.category);
                  const totalChangeOrdersCount = categoryContracts.reduce((sum, c) => sum + (c.changeOrders?.length || 0), 0);
                  const isExpanded = expandedCategories.has(item.category);

                  return (
                    <React.Fragment key={item.category}>
                      <tr className="hover:bg-slate-800/30 transition-colors group">
                        {/* Category (stays in view while the numbers scroll on a phone) */}
                        <td className="py-3 px-4 font-medium text-slate-100 sticky right-0 z-10 bg-slate-900">
                          <div className="flex items-center gap-2">
                            {(categoryContracts.length > 0 || categoryEstimates.length > 0) && (
                              <button
                                type="button"
                                onClick={() => toggleCategoryExpand(item.category)}
                                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-amber-400 transition-colors"
                                title={isExpanded ? 'כווץ פירוט שורות חוזים וחריגות' : 'הרחב פירוט שורות חוזים וחריגות'}
                              >
                                {isExpanded ? (
                                  <ChevronDown className="w-3.5 h-3.5 text-amber-400" />
                                ) : (
                                  <ChevronRight className="w-3.5 h-3.5" />
                                )}
                              </button>
                            )}
                            <span className="font-semibold text-white">{item.category}</span>
                            {item.contractsCount > 0 && (
                              <button
                                type="button"
                                onClick={() => toggleCategoryExpand(item.category)}
                                className="text-[10px] text-amber-400/90 font-mono hover:underline cursor-pointer"
                                title="לחץ להצגת פירוט שורות החוזים והחריגות"
                              >
                                ({item.contractsCount} חוזים{totalChangeOrdersCount > 0 ? `, ${totalChangeOrdersCount} חריגות` : ''})
                              </button>
                            )}
                            {item.estimatesCount > 0 && (
                              <button
                                type="button"
                                onClick={() => toggleCategoryExpand(item.category)}
                                className="text-[10px] text-blue-400/90 font-mono hover:underline cursor-pointer"
                              >
                                ({item.estimatesCount} אומדנים)
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Target budget (Manually assigned only!) */}
                        <td className="py-3 px-4 font-mono text-left">
                          <div className="flex items-center justify-start gap-1.5 group/alloc">
                            {item.targetBudget > 0 ? (
                              <span className="font-semibold text-slate-200">
                                {formatCurrency(item.targetBudget)}
                              </span>
                            ) : (
                              <button
                                onClick={() => {
                                  setAllocationModalCategory(item.category);
                                  setAllocationInputAmount(0);
                                }}
                                className="text-slate-500 hover:text-amber-400 text-xs italic transition-colors flex items-center gap-1"
                                title="לחץ להגדרת תקציב יעד מוקצה ספציפי לענף זה"
                              >
                                <span>ללא הקצאה</span>
                                <Plus className="w-3 h-3 text-slate-500 hover:text-amber-400" />
                              </button>
                            )}
                            {item.targetBudget > 0 && onUpdateCategoryAllocation && (
                              <button
                                onClick={() => {
                                  setAllocationModalCategory(item.category);
                                  setAllocationInputAmount(item.targetBudget);
                                }}
                                className="opacity-0 group-hover/alloc:opacity-100 p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-amber-400 transition-all text-xs"
                                title="ערוך תקציב יעד מוקצה לענף זה"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Signed contracts */}
                        {showVatColumns ? (
                          <>
                            <td className="py-3 px-3 font-mono text-left text-slate-300">
                              {item.signedContractsTotal > 0 ? formatCurrency(signedVat.net) : '-'}
                            </td>
                            <td className="py-3 px-3 font-mono text-left text-amber-400">
                              {item.signedContractsTotal > 0 ? formatCurrency(signedVat.vat) : '-'}
                            </td>
                            <td className="py-3 px-3 font-mono text-left text-emerald-400 font-medium">
                              {item.signedContractsTotal > 0 ? formatCurrency(signedVat.gross) : '-'}
                            </td>
                          </>
                        ) : (
                          <td className="py-3 px-4 font-mono text-left font-semibold text-slate-100">
                            {item.signedContractsTotal > 0 ? (
                              formatCurrency(item.signedContractsTotal)
                            ) : (
                              <span className="text-slate-500 font-normal">טרם נסגר</span>
                            )}
                          </td>
                        )}

                        {/* Approved change orders */}
                        <td className="py-3 px-4 font-mono text-left">
                          {item.approvedChangesTotal > 0 ? (
                            <span className="text-amber-400 font-semibold">+{formatCurrency(item.approvedChangesTotal)}</span>
                          ) : (
                            <span className="text-slate-600">-</span>
                          )}
                        </td>

                        {/* Paid to date */}
                        <td className="py-3 px-4 font-mono text-left">
                          {item.paidToDate > 0 ? (
                            <span className="text-emerald-400 font-medium">
                              {formatCurrency(item.paidToDate)}
                            </span>
                          ) : (
                            <span className="text-slate-600">-</span>
                          )}
                        </td>

                        {/* Pending estimates */}
                        <td className="py-3 px-4 font-mono text-left">
                          {item.pendingEstimatesTotal > 0 ? (
                            <span className="text-blue-400 font-medium">
                              {formatCurrency(item.pendingEstimatesTotal)}
                            </span>
                          ) : (
                            <span className="text-slate-600">-</span>
                          )}
                        </td>

                        {/* Forecast at completion */}
                        {showVatColumns ? (
                          <>
                            <td className="py-3 px-3 font-mono text-left text-slate-300">
                              {item.forecastTotal > 0 ? formatCurrency(forecastVat.net) : '-'}
                            </td>
                            <td className="py-3 px-3 font-mono text-left text-amber-400 font-medium">
                              {item.forecastTotal > 0 ? formatCurrency(forecastVat.vat) : '-'}
                            </td>
                            <td className="py-3 px-3 font-mono text-left text-emerald-400 font-bold">
                              {item.forecastTotal > 0 ? formatCurrency(forecastVat.gross) : '-'}
                            </td>
                          </>
                        ) : (
                          <td className="py-3 px-4 font-mono text-left font-bold text-white">
                            {formatCurrency(item.forecastTotal)}
                          </td>
                        )}

                        {/* Variance - only calculated if target budget was defined */}
                        <td className="py-3 px-4 font-mono text-left font-semibold">
                          {item.targetBudget > 0 ? (
                            item.variance >= 0 ? (
                              <span className="text-emerald-400">
                                +{formatCurrency(item.variance)}
                              </span>
                            ) : (
                              <span className="text-rose-400">
                                -{formatCurrency(Math.abs(item.variance))}
                              </span>
                            )
                          ) : (
                            <span className="text-slate-600 font-normal text-xs" title="לא הוגדר תקציב יעד מוקצה לענף זה">-</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {hasContracts && (
                              <button
                                onClick={() => onNavigateToTab('contracts', item.category)}
                                title="צפה בחוזי קבלנים בענף זה"
                                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] transition-colors"
                              >
                                חוזים
                              </button>
                            )}
                            {hasEstimates && (
                              <button
                                onClick={() => onNavigateToTab('estimates', item.category)}
                                title="צפה באומדנים פתוחים בענף זה"
                                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-300 text-[11px] transition-colors"
                              >
                                אומדן
                              </button>
                            )}
                            {!hasContracts && !hasEstimates && (
                              <button
                                onClick={onOpenNewContract}
                                className="text-[11px] text-amber-400 hover:underline"
                              >
                                + הוסף
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* Detailed Expandable Sub-Rows: Contracts and their Approved Change Orders */}
                      {isExpanded && (
                        <tr className="bg-slate-950/70 border-b border-slate-800">
                          <td colSpan={showVatColumns ? 13 : 9} className="py-3 px-6">
                            <div className="space-y-3 bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
                              <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                                <div className="flex items-center gap-2 font-bold text-slate-200">
                                  <FileSpreadsheet className="w-4 h-4 text-amber-400" />
                                  <span>פירוט שורות חוזים וחריגות מאושרות בענף: {item.category}</span>
                                </div>
                                <span className="text-[11px] text-slate-400 font-mono">
                                  {categoryContracts.length} חוזים | {totalChangeOrdersCount} שורות חריגה מאושרת
                                </span>
                              </div>

                              {categoryContracts.length === 0 && categoryEstimates.length === 0 ? (
                                <p className="text-xs text-slate-500 py-2 text-center">אין שורות חוזים או אומדנים בענף זה.</p>
                              ) : null}

                              {categoryContracts.map((c) => {
                                const cVat = getVatBreakdown(c.originalAmount);
                                const cCommitted = (c.originalAmount || 0) + (c.approvedChangeOrders || 0);
                                const cos = c.changeOrders || [];

                                return (
                                  <div key={c.id} className="bg-slate-950/80 border border-slate-800/90 rounded-lg p-3 space-y-2 text-xs">
                                    {/* Main Contract Row Header */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-bold border border-slate-700">
                                          {c.contractNumber}
                                        </span>
                                        <span className="text-white font-bold text-sm">{c.contractorName}</span>
                                        {c.contractorContact && (
                                          <span className="text-slate-400 text-xs">({c.contractorContact})</span>
                                        )}
                                        <span className="text-[11px] text-slate-500">נחתם: {formatDate(c.signedDate)}</span>
                                      </div>

                                      <div className="flex items-center gap-4 font-mono text-xs flex-wrap">
                                        <div>
                                          <span className="text-slate-500 text-[10px] block">סכום חוזה בסיס:</span>
                                          <span className="text-white font-bold">{formatCurrency(c.originalAmount)}</span>
                                          <span className="text-[10px] text-slate-400 block">
                                            (לפני: {formatCurrency(cVat.net)} | מע״מ: {formatCurrency(cVat.vat)} | כולל: {formatCurrency(cVat.gross)})
                                          </span>
                                        </div>

                                        <div>
                                          <span className="text-slate-500 text-[10px] block">סה״כ התחייבות:</span>
                                          <span className="text-amber-400 font-bold">{formatCurrency(cCommitted)}</span>
                                        </div>

                                        <div>
                                          <span className="text-slate-500 text-[10px] block">שולם בפועל:</span>
                                          <span className="text-emerald-400 font-bold">{formatCurrency(c.paidToDate)}</span>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Sub-rows for each approved change order under this contract */}
                                    {cos.length > 0 ? (
                                      <div className="mt-2 pt-2 border-t border-slate-800/80 space-y-1">
                                        <div className="text-[11px] font-semibold text-amber-300 flex items-center gap-1.5">
                                          <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                                          <span>שורות חריגה מאושרות תחת חוזה זה ({cos.length}):</span>
                                        </div>

                                        <div className="divide-y divide-slate-800/60 rounded-lg border border-slate-800/80 overflow-hidden bg-slate-900/90">
                                          {cos.map((co, idx) => {
                                            const coVat = getVatBreakdown(co.amount);
                                            return (
                                              <div
                                                key={co.id || idx}
                                                className="px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] hover:bg-slate-800/40 font-mono transition-colors"
                                              >
                                                <div className="flex items-center gap-2 flex-wrap">
                                                  <span className="text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                                                    ↳ שורת חריגה #{idx + 1}
                                                  </span>
                                                  <span className="text-slate-200 font-sans font-semibold text-xs">{co.reason}</span>
                                                  <span className="text-slate-500">תאריך אישור: {formatDate(co.date)}</span>
                                                  {co.approvedBy && (
                                                    <span className="text-slate-400 font-sans bg-slate-800/70 px-1.5 py-0.5 rounded">
                                                      מאושר ע״י: {co.approvedBy}
                                                    </span>
                                                  )}
                                                </div>
                                                <div className="flex items-center gap-3 shrink-0">
                                                  <span className="text-amber-400 font-bold text-xs">+{formatCurrency(co.amount)}</span>
                                                  <span className="text-slate-400 text-[10px]">
                                                    (לפני מע״מ: {formatCurrency(coVat.net)} · מע״מ: {formatCurrency(coVat.vat)} · כולל מע״מ: {formatCurrency(coVat.gross)})
                                                  </span>
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="text-[11px] text-slate-500 italic pt-1">
                                        אין חריגות מאושרות בחוזה זה
                                      </div>
                                    )}
                                  </div>
                                );
                              })}

                              {/* Pending Estimates in this category */}
                              {categoryEstimates.length > 0 && (
                                <div className="mt-2 pt-2 border-t border-slate-800/80 space-y-1.5">
                                  <div className="text-[11px] font-semibold text-blue-300 flex items-center gap-1.5">
                                    <Calculator className="w-3.5 h-3.5 text-blue-400" />
                                    <span>אומדנים פתוחים בענף זה ({categoryEstimates.length}):</span>
                                  </div>
                                  <div className="divide-y divide-slate-800/60 rounded-lg border border-slate-800/80 overflow-hidden bg-slate-900/90">
                                    {categoryEstimates.map((e) => {
                                      const eVat = getVatBreakdown(e.estimatedAmount);
                                      return (
                                        <div key={e.id} className="px-3 py-2 flex items-center justify-between text-[11px] hover:bg-slate-800/40 font-mono">
                                          <span className="text-slate-200 font-sans font-medium text-xs">{e.title}</span>
                                          <div className="flex items-center gap-3">
                                            <span className="text-blue-400 font-bold">{formatCurrency(e.estimatedAmount)}</span>
                                            <span className="text-slate-400 text-[10px]">
                                              (לפני מע״מ: {formatCurrency(eVat.net)} · מע״מ: {formatCurrency(eVat.vat)} · כולל מע״מ: {formatCurrency(eVat.gross)})
                                            </span>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
            {/* Table Footer Totals */}
            <tfoot className="bg-slate-950/80 font-bold border-t border-slate-700 text-slate-100">
              <tr>
                <td className="py-3.5 px-4 text-white sticky right-0 z-10 bg-slate-950">סה״כ כולל פרויקט</td>
                <td className="py-3.5 px-4 font-mono text-left">{formatCurrency(totals.targetBudget)}</td>
                {showVatColumns ? (
                  <>
                    <td className="py-3.5 px-3 font-mono text-left text-slate-300">
                      {formatCurrency(getVatBreakdown(totals.signedContracts).net)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-left text-amber-400">
                      {formatCurrency(getVatBreakdown(totals.signedContracts).vat)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-left text-emerald-400">
                      {formatCurrency(getVatBreakdown(totals.signedContracts).gross)}
                    </td>
                  </>
                ) : (
                  <td className="py-3.5 px-4 font-mono text-left text-amber-300">{formatCurrency(totals.signedContracts)}</td>
                )}
                <td className="py-3.5 px-4 font-mono text-left text-amber-400">+{formatCurrency(totals.approvedChanges)}</td>
                <td className="py-3.5 px-4 font-mono text-left text-emerald-400">{formatCurrency(totals.paidToDate)}</td>
                <td className="py-3.5 px-4 font-mono text-left text-blue-400">{formatCurrency(totals.pendingEstimates)}</td>
                {showVatColumns ? (
                  <>
                    <td className="py-3.5 px-3 font-mono text-left text-slate-300">
                      {formatCurrency(getVatBreakdown(totals.totalForecast).net)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-left text-amber-400">
                      {formatCurrency(getVatBreakdown(totals.totalForecast).vat)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-left text-emerald-400">
                      {formatCurrency(getVatBreakdown(totals.totalForecast).gross)}
                    </td>
                  </>
                ) : (
                  <td className="py-3.5 px-4 font-mono text-left text-white">{formatCurrency(totals.totalForecast)}</td>
                )}
                <td className={`py-3.5 px-4 font-mono text-left ${totals.variance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {totals.variance >= 0 ? `+${formatCurrency(totals.variance)}` : `-${formatCurrency(Math.abs(totals.variance))}`}
                </td>
                <td className="py-3.5 px-4 text-center text-slate-400 font-normal text-[11px]">
                  {items.length} ענפים פעילים
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Category Allocation Modal */}
      {allocationModalCategory && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-sm rounded-xl p-5 text-slate-100 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Pencil className="w-4 h-4 text-amber-400" />
                הגדרת תקציב יעד מוקצה לענף
              </h3>
              <button
                onClick={() => setAllocationModalCategory(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs space-y-2">
              <p className="text-slate-300">
                ענף ביצוע: <span className="font-semibold text-amber-300">{allocationModalCategory}</span>
              </p>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                התוכנה אינה מקצה תקציב אוטומטית. באפשרותך להגדיר תקציב יעד ספציפי לענף זה, או להשאיר ללא הקצאה.
              </p>
              <div>
                <label className="block text-slate-300 mb-1">סכום תקציב יעד מוקצה (₪)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={allocationInputAmount || ''}
                  onChange={(e) => setAllocationInputAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400 text-sm"
                />
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => {
                  if (onUpdateCategoryAllocation) {
                    onUpdateCategoryAllocation(allocationModalCategory, 0);
                  }
                  setAllocationModalCategory(null);
                }}
                className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 transition-colors"
              >
                הסר הקצאה
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAllocationModalCategory(null)}
                  className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  ביטול
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onUpdateCategoryAllocation) {
                      onUpdateCategoryAllocation(allocationModalCategory, Number(allocationInputAmount) || 0);
                    }
                    setAllocationModalCategory(null);
                  }}
                  className="px-3 py-1.5 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition-colors shadow-sm"
                >
                  שמור תקציב
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
