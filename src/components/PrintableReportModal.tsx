import React, { useState, useMemo } from 'react';
import {
  X,
  Printer,
  Download,
  CheckCircle,
  AlertTriangle,
  FileText,
  Flag,
  Layers,
  Briefcase,
  Building2,
  Calendar,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  FileCheck2,
  Calculator,
  Sliders,
  Sparkles,
  Clock,
  User,
  Phone,
  Link2,
} from 'lucide-react';
import {
  Project,
  BudgetSummaryItem,
  BlueprintPlan,
  CostEstimate,
  UrgentTask,
  TimelineItem,
  ContractorContract,
  EstimateStatus,
} from '../types';
import { formatCurrency, formatDate, formatPercent } from '../utils/formatters';
import { calculateVat } from '../utils/vat';
import { buildCsv } from '../utils/csv';
import { IdealLogo } from './IdealLogo';

interface PrintableReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
  reportData: {
    items: BudgetSummaryItem[];
    totals: any;
  };
  contracts?: ContractorContract[];
  estimates?: CostEstimate[];
  missingPlans?: BlueprintPlan[];
  urgentTasks?: UrgentTask[];
  allTasks?: UrgentTask[];
  timelineItems?: TimelineItem[];
}

const ESTIMATE_STATUS_LABELS: Record<EstimateStatus, string> = {
  draft: 'טיוטת אומדן',
  tender_published: 'מכרז באוויר',
  bids_received: 'התקבלו הצעות',
  negotiation: 'משא ומתן לסגירה',
};

const PROJECT_STATUS_LABELS: Record<Project['status'], string> = {
  planning: 'תכנון ורישוי',
  tender: 'מכרזים ותמחור',
  construction: 'ביצוע פעיל (שלד ומערכות)',
  finishes: 'עבודות גמר',
  handover: 'מסירה ואכלוס',
};

export const PrintableReportModal: React.FC<PrintableReportModalProps> = ({
  isOpen,
  onClose,
  project,
  reportData,
  contracts = [],
  estimates = [],
  missingPlans = [],
  urgentTasks = [],
  allTasks = [],
  timelineItems = [],
}) => {
  // Preset selections
  const [activePreset, setActivePreset] = useState<'full' | 'summary' | 'financial' | 'schedule'>('full');

  // Modular Section Toggles
  const [includeSummary, setIncludeSummary] = useState(true);
  const [includeBudgetTable, setIncludeBudgetTable] = useState(true);
  const [includeDetailedRows, setIncludeDetailedRows] = useState(true); // sub-rows of contracts & change orders in budget table
  const [includeContractsSection, setIncludeContractsSection] = useState(true);
  const [includeChangeOrders, setIncludeChangeOrders] = useState(true); // dedicated change order rows under contracts
  const [includeEstimatesSection, setIncludeEstimatesSection] = useState(true);
  const [includeGanttSection, setIncludeGanttSection] = useState(true);
  const [includeMissingPlans, setIncludeMissingPlans] = useState(true);
  const [includeUrgentTasks, setIncludeUrgentTasks] = useState(true);
  const [includeSignatures, setIncludeSignatures] = useState(true);

  // Additional options
  const [showVatColumns, setShowVatColumns] = useState(true);
  const [showCustomNotes, setShowCustomNotes] = useState(false);
  const [customNotes, setCustomNotes] = useState('');
  const [showControls, setShowControls] = useState(true);

  // Group contracts by category for nested rows (Called unconditionally before early return)
  const contractsByCategory = useMemo(() => {
    const map = new Map<string, ContractorContract[]>();
    (contracts || []).forEach((c) => {
      const cat = c.category || 'כללי';
      const list = map.get(cat) || [];
      list.push(c);
      map.set(cat, list);
    });
    return map;
  }, [contracts]);

  // Group estimates by category for nested rows (Called unconditionally before early return)
  const estimatesByCategory = useMemo(() => {
    const map = new Map<string, CostEstimate[]>();
    (estimates || []).forEach((e) => {
      const cat = e.category || 'כללי';
      const list = map.get(cat) || [];
      list.push(e);
      map.set(cat, list);
    });
    return map;
  }, [estimates]);

  if (!isOpen || !project) return null;

  const items = reportData?.items || [];
  const totals = reportData?.totals || {};
  const isVatIncluded = Boolean(project.isVatIncluded);
  const vatRate = Number(project.vatRate ?? 18);

  const targetBudgetNum = Number(totals.targetBudget) || 0;
  const contingencyNum = Number(totals.contingency) || 0;
  const netBudgetValue = Math.max(0, targetBudgetNum - contingencyNum);
  const totalCommittedNum = Number(totals.totalCommitted) || 0;
  const paidToDateNum = Number(totals.paidToDate) || 0;
  const totalForecastNum = Number(totals.totalForecast) || 0;
  const signedContractsNum = Number(totals.signedContracts) || 0;
  const approvedChangesNum = Number(totals.approvedChanges) || 0;
  const pendingEstimatesNum = Number(totals.pendingEstimates) || 0;
  const varianceNum = totals.variance !== undefined ? Number(totals.variance) : (netBudgetValue - totalForecastNum);
  const executionPercentNum = totals.executionPercent !== undefined ? Number(totals.executionPercent) : (totalCommittedNum > 0 ? (paidToDateNum / totalCommittedNum) * 100 : 0);

  const todayStr = new Date().toLocaleDateString('he-IL', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Apply Quick Presets
  const applyPreset = (preset: 'full' | 'summary' | 'financial' | 'schedule') => {
    setActivePreset(preset);
    if (preset === 'full') {
      setIncludeSummary(true);
      setIncludeBudgetTable(true);
      setIncludeDetailedRows(true);
      setIncludeContractsSection(true);
      setIncludeChangeOrders(true);
      setIncludeEstimatesSection(true);
      setIncludeGanttSection(true);
      setIncludeMissingPlans(true);
      setIncludeUrgentTasks(true);
      setIncludeSignatures(true);
      setShowVatColumns(true);
    } else if (preset === 'summary') {
      setIncludeSummary(true);
      setIncludeBudgetTable(true);
      setIncludeDetailedRows(false);
      setIncludeContractsSection(false);
      setIncludeChangeOrders(false);
      setIncludeEstimatesSection(false);
      setIncludeGanttSection(false);
      setIncludeMissingPlans(false);
      setIncludeUrgentTasks(false);
      setIncludeSignatures(true);
      setShowVatColumns(false);
    } else if (preset === 'financial') {
      setIncludeSummary(true);
      setIncludeBudgetTable(true);
      setIncludeDetailedRows(true);
      setIncludeContractsSection(true);
      setIncludeChangeOrders(true);
      setIncludeEstimatesSection(true);
      setIncludeGanttSection(false);
      setIncludeMissingPlans(false);
      setIncludeUrgentTasks(false);
      setIncludeSignatures(true);
      setShowVatColumns(true);
    } else if (preset === 'schedule') {
      setIncludeSummary(true);
      setIncludeBudgetTable(false);
      setIncludeDetailedRows(false);
      setIncludeContractsSection(false);
      setIncludeChangeOrders(false);
      setIncludeEstimatesSection(false);
      setIncludeGanttSection(true);
      setIncludeMissingPlans(true);
      setIncludeUrgentTasks(true);
      setIncludeSignatures(true);
      setShowVatColumns(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCsv = () => {
    const csvRows: string[][] = [];

    // Header metadata
    csvRows.push(['דוח מנהלים ובקרה הנדסית תקציבית', `פרויקט: ${project.name}`, `קוד: ${project.code}`]);
    csvRows.push([`תאריך הפקה: ${new Date().toISOString().split('T')[0]}`, `מנהל פרויקט: ${project.managerName}`, `מע״מ: ${vatRate}% (${isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'})`]);
    csvRows.push([]);

    // Budget Summary Table
    csvRows.push(['--- בקרה תקציבית לפי ענפים ---']);
    csvRows.push([
      'ענף / קטגוריה',
      'תקציב יעד',
      'חוזים חתומים',
      'חריגות מאושרות',
      'סה״כ התחייבות',
      'שולם בפועל',
      'אומדן יתרה',
      'צפי לסיום',
      'סטייה תקציבית',
    ]);

    items.forEach((it) => {
      csvRows.push([
        it.category,
        String(it.targetBudget),
        String(it.signedContractsTotal),
        String(it.approvedChangesTotal),
        String(it.totalCommitted),
        String(it.paidToDate),
        String(it.pendingEstimatesTotal),
        String(it.forecastTotal),
        String(it.variance),
      ]);
    });

    csvRows.push([
      'סה״כ פרויקט',
      String(totals.targetBudget),
      String(totals.signedContracts),
      String(totals.approvedChanges),
      String(totals.totalCommitted),
      String(totals.paidToDate),
      String(totals.pendingEstimates),
      String(totals.totalForecast),
      String(totals.variance),
    ]);

    csvRows.push([]);

    // Contracts & Change orders
    if (contracts.length > 0) {
      csvRows.push(['--- חוזי ביצוע ושורות חריגות מאושרות ---']);
      csvRows.push([
        'מספר חוזה',
        'שם קבלן',
        'ענף',
        'תאריך חתימה',
        'סכום חוזה בסיס',
        'חריגות מאושרות',
        'סה״כ התחייבות',
        'שולם בפועל',
        'יתרה לתשלום',
      ]);

      contracts.forEach((c) => {
        const committed = (c.originalAmount || 0) + (c.approvedChangeOrders || 0);
        const rem = committed - (c.paidToDate || 0);
        csvRows.push([
          c.contractNumber,
          c.contractorName,
          c.category,
          c.signedDate || '',
          String(c.originalAmount),
          String(c.approvedChangeOrders),
          String(committed),
          String(c.paidToDate || 0),
          String(rem),
        ]);

        if (Array.isArray(c.changeOrders) && c.changeOrders.length > 0) {
          c.changeOrders.forEach((co, idx) => {
            csvRows.push([
              `  ↳ חריגה #${idx + 1}`,
              `נימוק: ${co.reason || ''}`,
              `מאשר: ${co.approvedBy || '-'}`,
              co.date || '',
              '',
              `+${co.amount || 0}`,
              '',
              '',
              '',
            ]);
          });
        }
      });
    }

    const csvContent = buildCsv(csvRows);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `דוח_מנהלים_${(project.name || 'פרויקט').replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Pre-calculate VAT metrics safely using sanitized numeric values
  const targetVat = calculateVat(targetBudgetNum, isVatIncluded, vatRate);
  const contingencyVat = calculateVat(contingencyNum, isVatIncluded, vatRate);
  const netBudgetVat = calculateVat(netBudgetValue, isVatIncluded, vatRate);
  const committedVat = calculateVat(totalCommittedNum, isVatIncluded, vatRate);
  const paidVat = calculateVat(paidToDateNum, isVatIncluded, vatRate);
  const forecastVat = calculateVat(totalForecastNum, isVatIncluded, vatRate);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-6 print:static print:block print:p-0 print:bg-white print:overflow-visible">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-6xl max-h-[92vh] print:max-h-none rounded-xl shadow-2xl flex flex-col text-slate-100 overflow-hidden print:overflow-visible print:border-none print:shadow-none print:bg-white print:text-black print:max-w-none print:w-full print:rounded-none">
        
        {/* ========================================================= */}
        {/* INTERACTIVE CONTROLS BAR (HIDDEN IN PRINT)                */}
        {/* ========================================================= */}
        <div className="no-print bg-slate-950/90 border-b border-slate-800 text-slate-100 shrink-0 z-20 backdrop-blur-md">
          {/* Top Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-3.5 gap-3 border-b border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold shadow-md shadow-amber-400/20 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-white text-base">מחולל דוח מנהלים מותאם אישית</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    PDF / הדפסה
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  בחר אילו פרקים לכלול, הגדר רמת פירוט שורות וחריגות, והפק דוח מנהלים רשמי
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 rounded-lg flex items-center gap-1.5 transition-colors border border-slate-700"
                title="ייצוא נתוני הדוח לקובץ Excel / CSV"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ייצוא ל-Excel</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="px-4 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg flex items-center gap-1.5 shadow-md shadow-amber-400/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                title="פתח חלון הדפסה ושמירה כ-PDF"
              >
                <Printer className="w-4 h-4" />
                <span>הדפס דוח / שמור כ-PDF</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors mr-1"
                title="סגור חלון"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Presets and Customization Toggle Strip */}
          <div className="px-6 py-3 bg-slate-900/90 border-b border-slate-800 space-y-3">
            {/* Quick Presets Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-slate-400 font-medium">תבניות דוח מהירות:</span>
                <button
                  type="button"
                  onClick={() => applyPreset('full')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 border ${
                    activePreset === 'full'
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-sm'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>🌟 דוח מלא ומפורט (הכל)</span>
                </button>

                <button
                  type="button"
                  onClick={() => applyPreset('summary')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 border ${
                    activePreset === 'summary'
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-sm'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>📊 דוח כללי ותמצית מנהלים</span>
                </button>

                <button
                  type="button"
                  onClick={() => applyPreset('financial')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 border ${
                    activePreset === 'financial'
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-sm'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>💰 דוח כספי (חוזים, חריגות ואומדנים)</span>
                </button>

                <button
                  type="button"
                  onClick={() => applyPreset('schedule')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 border ${
                    activePreset === 'schedule'
                      ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold shadow-sm'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>⏱️ דוח לו״ז וגאנט</span>
                </button>
              </div>

              <div className="flex items-center gap-2 self-end md:self-auto">
                <button
                  type="button"
                  onClick={() => setShowControls(!showControls)}
                  className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-medium underline"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>{showControls ? 'הסתר בחירת פרקים' : 'הצג בחירת פרקים מותאמת'}</span>
                  {showControls ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              </div>
            </div>

            {/* Granular Section Checkboxes (Collapsible) */}
            {showControls && (
              <div className="pt-2 border-t border-slate-800/80 space-y-3">
                <div className="text-[11px] text-slate-400 font-medium">סמן את הפרקים שברצונך להציג בדוח:</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 text-xs">
                  {/* Summary */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeSummary}
                      onChange={(e) => {
                        setIncludeSummary(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">תמצית מנהלים ומדדי KPI</span>
                  </label>

                  {/* Budget Table */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeBudgetTable}
                      onChange={(e) => {
                        setIncludeBudgetTable(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">טבלת בקרה תקציבית</span>
                  </label>

                  {/* Detailed Rows inside budget table */}
                  <label
                    className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                      includeBudgetTable
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                        : 'opacity-40 bg-slate-800/40 border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={!includeBudgetTable}
                      checked={includeDetailedRows && includeBudgetTable}
                      onChange={(e) => setIncludeDetailedRows(e.target.checked)}
                      className="accent-amber-400 rounded"
                    />
                    <span>פירוט שורות חוזים וחריגות בטבלה</span>
                  </label>

                  {/* Contracts & Change Orders */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeContractsSection}
                      onChange={(e) => {
                        setIncludeContractsSection(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">פירוט חוזים מלא ({contracts.length})</span>
                  </label>

                  {/* Change orders rows */}
                  <label
                    className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                      includeContractsSection
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                        : 'opacity-40 bg-slate-800/40 border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={!includeContractsSection}
                      checked={includeChangeOrders && includeContractsSection}
                      onChange={(e) => setIncludeChangeOrders(e.target.checked)}
                      className="accent-amber-400 rounded"
                    />
                    <span>שורות חריגות מאושרות מפורטות</span>
                  </label>

                  {/* Estimates */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeEstimatesSection}
                      onChange={(e) => {
                        setIncludeEstimatesSection(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">אומדנים ומכרזים ({estimates.length})</span>
                  </label>

                  {/* Gantt & Schedule */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeGanttSection}
                      onChange={(e) => {
                        setIncludeGanttSection(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">לוח זמנים ותרשים גאנט ({timelineItems.length})</span>
                  </label>

                  {/* Missing Plans */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeMissingPlans}
                      onChange={(e) => {
                        setIncludeMissingPlans(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">תוכניות חסרות ({missingPlans.length})</span>
                  </label>

                  {/* Urgent Tasks */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeUrgentTasks}
                      onChange={(e) => {
                        setIncludeUrgentTasks(e.target.checked);
                        setActivePreset('full');
                      }}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">משימות דחופות ({urgentTasks.length})</span>
                  </label>

                  {/* Signatures */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={includeSignatures}
                      onChange={(e) => setIncludeSignatures(e.target.checked)}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">בלוק חתימות רשמי</span>
                  </label>

                  {/* VAT Columns */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={showVatColumns}
                      onChange={(e) => setShowVatColumns(e.target.checked)}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">עמודות מע״מ מלאות</span>
                  </label>

                  {/* Custom Notes Toggle */}
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-colors">
                    <input
                      type="checkbox"
                      checked={showCustomNotes}
                      onChange={(e) => setShowCustomNotes(e.target.checked)}
                      className="accent-amber-400 rounded"
                    />
                    <span className="text-slate-200">הוסף הערות מנהל פרויקט</span>
                  </label>
                </div>

                {/* Optional Custom Notes Input */}
                {showCustomNotes && (
                  <div className="pt-2">
                    <textarea
                      rows={2}
                      placeholder="הקלד כאן הערות מנהל פרויקט, דגשים מיוחדים לישיבת הנהלה או סיכום מנהלים שיופיעו בראש הדוח..."
                      value={customNotes}
                      onChange={(e) => setCustomNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-amber-500/40 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* PRINTABLE REPORT DOCUMENT BODY (ON-SCREEN + PAPER PRINT)  */}
        {/* ========================================================= */}
        <div
          id="printable-report"
          className="flex-1 overflow-y-auto overflow-x-auto print:overflow-visible p-6 sm:p-10 space-y-8 print:p-4 print:space-y-6 text-slate-200 print:text-black bg-slate-900 print:bg-white"
        >
          {/* Document Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between pb-6 border-b-2 border-slate-700 print:border-black gap-4">
            <div className="flex items-start gap-4">
              <IdealLogo className="h-16 sm:h-20 print:h-20 shrink-0 p-1.5 print:p-0" />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono uppercase tracking-wider text-amber-400 print:text-amber-900 font-bold">
                  IDEAL · דוח מנהלים ובקרה הנדסית תקציבית
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold border ${
                    isVatIncluded
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500/40 print:border-black print:text-black'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40 print:border-black print:text-black'
                  }`}
                >
                  {isVatIncluded ? `הסכומים מוזנים כולל מע״מ (${vatRate}%)` : `הסכומים מוזנים לפני מע״מ (${vatRate}%)`}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white print:text-black tracking-tight">
                {project.name}
              </h1>
              <p className="text-sm text-slate-300 print:text-gray-800 mt-1">
                מיקום: <strong>{project.location}</strong> · יזם / מזמין: <strong>{project.clientName}</strong>
              </p>
              <p className="text-xs text-slate-400 print:text-gray-600 mt-0.5">
                קוד פרויקט: <span className="font-mono font-semibold">{project.code}</span> · מנהל פרויקט: <strong>{project.managerName}</strong> · מפקח: <strong>{project.inspectorName}</strong>
              </p>
            </div>
            </div>

            <div className="text-right sm:text-left print:text-left text-xs text-slate-300 print:text-gray-700 font-mono space-y-0.5 shrink-0 bg-slate-950/40 print:bg-gray-50 p-3 rounded-lg border border-slate-800 print:border-gray-300">
              <div>תאריך הפקה: <strong>{todayStr}</strong></div>
              <div>לו״ז פרויקט: <strong>{formatDate(project.startDate)} — {formatDate(project.estimatedEndDate)}</strong></div>
              <div>סטטוס: <strong>{PROJECT_STATUS_LABELS[project.status] || 'שלב ביצוע פעיל'}</strong></div>
            </div>
          </div>

          {/* Optional Executive Notes */}
          {customNotes.trim() && (
            <div className="p-4 rounded-lg bg-amber-500/10 print:bg-amber-50/50 border border-amber-500/30 print:border-amber-400/50 print-break-inside-avoid">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 print:text-amber-900 mb-1 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                דגשי מנהל הפרויקט והערות הנהלה
              </h3>
              <p className="text-xs text-slate-200 print:text-gray-900 whitespace-pre-wrap leading-relaxed">
                {customNotes.trim()}
              </p>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 1: EXECUTIVE SUMMARY & FINANCIAL KPIS             */}
          {/* ========================================================= */}
          {includeSummary && (
            <div className="space-y-4 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 print:text-black flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  <span>תמצית מנהלים וסיכום פיננסי מרכזי</span>
                </h2>
                <span className="text-xs text-slate-400 print:text-gray-600 font-mono">
                  {isVatIncluded ? `בסיס חישוב: כולל מע״מ (${vatRate}%)` : `בסיס חישוב: לפני מע״מ (${vatRate}%)`}
                </span>
              </div>

              {/* 4 Main Financial KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 print:grid-cols-4">
                {/* 1. Target Budget & Contingency */}
                <div className="p-4 bg-slate-800/80 print:bg-gray-100 rounded-lg border border-slate-700 print:border-gray-300 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-400 print:text-gray-600">
                    <span>תקציב יעד כולל מאושר</span>
                    <span className="font-semibold text-amber-400 print:text-black font-mono">
                      {isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}
                    </span>
                  </div>
                  <span className="text-xl font-extrabold font-mono text-white print:text-black block">
                    {formatCurrency(totals.targetBudget)}
                  </span>
                  <div className="text-[11px] text-slate-400 print:text-gray-600 border-t border-slate-700/60 print:border-gray-300 pt-1 space-y-0.5 font-mono">
                    <div className="flex justify-between">
                      <span>רזרבת בצ״מ:</span>
                      <span className="text-amber-400 print:text-black font-semibold">
                        {formatCurrency(totals.contingency)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-500 print:text-gray-500">
                      <span>תקציב פעילות נטו:</span>
                      <span>{formatCurrency(netBudgetValue)}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Committed Contracts */}
                <div className="p-4 bg-slate-800/80 print:bg-gray-100 rounded-lg border border-slate-700 print:border-gray-300 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-400 print:text-gray-600">
                    <span>חוזים והתחייבויות</span>
                    <span className="text-[10px] text-slate-400 font-mono">{contracts.length} חוזים</span>
                  </div>
                  <span className="text-xl font-extrabold font-mono text-amber-400 print:text-amber-900 block">
                    {formatCurrency(totals.totalCommitted)}
                  </span>
                  <div className="text-[11px] text-slate-400 print:text-gray-600 border-t border-slate-700/60 print:border-gray-300 pt-1 space-y-0.5 font-mono">
                    <div className="flex justify-between">
                      <span>חוזים מקוריים:</span>
                      <span>{formatCurrency(totals.signedContracts)}</span>
                    </div>
                    <div className="flex justify-between text-amber-400 print:text-amber-900">
                      <span>חריגות מאושרות:</span>
                      <span>+{formatCurrency(totals.approvedChanges)}</span>
                    </div>
                  </div>
                </div>

                {/* 3. Paid to date */}
                <div className="p-4 bg-slate-800/80 print:bg-gray-100 rounded-lg border border-slate-700 print:border-gray-300 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-400 print:text-gray-600">
                    <span>שולם בפועל לקבלנים</span>
                    <span className="font-semibold text-emerald-400 print:text-emerald-900 font-mono">
                      {formatPercent(executionPercentNum)}
                    </span>
                  </div>
                  <span className="text-xl font-extrabold font-mono text-emerald-400 print:text-emerald-900 block">
                    {formatCurrency(paidToDateNum)}
                  </span>
                  <div className="text-[11px] text-slate-400 print:text-gray-600 border-t border-slate-700/60 print:border-gray-300 pt-1 space-y-0.5 font-mono">
                    <div className="flex justify-between">
                      <span>יתרה לתשלום:</span>
                      <span>{formatCurrency(totalCommittedNum - paidToDateNum)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>אומדנים פתוחים:</span>
                      <span>{formatCurrency(pendingEstimatesNum)}</span>
                    </div>
                  </div>
                </div>

                {/* 4. Forecast and Variance */}
                <div className="p-4 bg-slate-800/80 print:bg-gray-100 rounded-lg border border-slate-700 print:border-gray-300 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-400 print:text-gray-600">
                    <span>צפי עלות כולל לסיום</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded font-mono ${
                        varianceNum >= 0
                          ? 'bg-emerald-500/20 text-emerald-300 print:text-emerald-900'
                          : 'bg-rose-500/20 text-rose-300 print:text-rose-900'
                      }`}
                    >
                      {varianceNum >= 0 ? 'במסגרת התקציב' : 'חריגה צפויה'}
                    </span>
                  </div>
                  <span className="text-xl font-extrabold font-mono text-white print:text-black block">
                    {formatCurrency(totalForecastNum)}
                  </span>
                  <div className="text-[11px] border-t border-slate-700/60 print:border-gray-300 pt-1 space-y-0.5 font-mono">
                    <div className="flex justify-between">
                      <span>סטייה צפויה:</span>
                      <span
                        className={`font-bold ${
                          varianceNum >= 0
                            ? 'text-emerald-400 print:text-emerald-900'
                            : 'text-rose-400 print:text-rose-900'
                        }`}
                      >
                        {varianceNum >= 0 ? `+${formatCurrency(varianceNum)}` : `-${formatCurrency(Math.abs(varianceNum))}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400 print:text-gray-600">
                      <span>שיעור ביצוע מצפי:</span>
                      <span>{formatPercent(totalForecastNum > 0 ? (paidToDateNum / totalForecastNum) * 100 : 0)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* VAT Breakdown 3-Box Overview (Detailed Breakdown) */}
              <div className="grid grid-cols-3 gap-2.5 p-3 rounded-lg bg-slate-950/60 print:bg-gray-50 border border-slate-800 print:border-gray-300 text-xs font-mono text-center">
                <div>
                  <span className="text-slate-400 print:text-gray-600 block text-[11px]">תקציב יעד לפני מע״מ (נטו)</span>
                  <span className="font-bold text-slate-200 print:text-black text-sm">{formatCurrency(targetVat.net)}</span>
                </div>
                <div>
                  <span className="text-amber-400 print:text-amber-900 block text-[11px]">סכום מע״מ ({vatRate}%)</span>
                  <span className="font-bold text-amber-300 print:text-amber-800 text-sm">{formatCurrency(targetVat.vat)}</span>
                </div>
                <div>
                  <span className="text-emerald-400 print:text-emerald-900 block text-[11px]">תקציב יעד כולל מע״מ (ברוטו)</span>
                  <span className="font-bold text-emerald-300 print:text-emerald-800 text-sm">{formatCurrency(targetVat.gross)}</span>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 2: BUDGET ALLOCATION TABLE & NESTED ROWS          */}
          {/* ========================================================= */}
          {includeBudgetTable && (
            <div className="space-y-3 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 print:text-black flex items-center gap-2">
                    <Layers className="w-4 h-4" />
                    <span>בקרה תקציבית מפורטת לפי ענפי בנייה</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 print:text-gray-600">
                    {includeDetailedRows
                      ? 'כולל שורות פירוט של כל החוזים שנחתמו ושורות החריגות המאושרות תחת כל חוזה'
                      : 'סיכום לפי ענפי ביצוע'}
                  </p>
                </div>
                <span className="text-xs text-slate-400 print:text-gray-600 font-mono">
                  {items.length} ענפים
                </span>
              </div>

              <div className="overflow-x-auto border border-slate-700 print:border-gray-400 rounded-lg">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-800/90 print:bg-gray-200 text-slate-300 print:text-black border-b border-slate-700 print:border-gray-400 font-semibold">
                    <tr>
                      <th className="py-2.5 px-3">ענף / קבלן / שורת חריגה</th>
                      <th className="py-2.5 px-3 text-left">תקציב יעד</th>
                      <th className="py-2.5 px-3 text-left">חוזים חתומים</th>
                      <th className="py-2.5 px-3 text-left">חריגות מאושרות</th>
                      <th className="py-2.5 px-3 text-left">סה״כ התחייבות</th>
                      <th className="py-2.5 px-3 text-left">שולם בפועל</th>
                      <th className="py-2.5 px-3 text-left">אומדן יתרה</th>
                      <th className="py-2.5 px-3 text-left">צפי לסיום</th>
                      {showVatColumns && <th className="py-2.5 px-3 text-left">מע״מ ({vatRate}%)</th>}
                      <th className="py-2.5 px-3 text-left">סטייה תקציבית</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 print:divide-gray-300 font-mono">
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={showVatColumns ? 10 : 9} className="py-6 text-center text-slate-400 print:text-gray-600">
                          טרם הוזנו נתונים תקציביים לפרויקט זה.
                        </td>
                      </tr>
                    ) : (
                      items.map((row, idx) => {
                        const catContracts = contractsByCategory.get(row.category) || [];
                        const catEstimates = estimatesByCategory.get(row.category) || [];
                        const catVat = calculateVat(row.forecastTotal, isVatIncluded, vatRate);

                        return (
                          <React.Fragment key={idx}>
                            {/* Main Category Row */}
                            <tr className={idx % 2 === 0 ? 'bg-slate-900/60 print:bg-white' : 'bg-slate-850/40 print:bg-gray-50'}>
                              <td className="py-2.5 px-3 font-sans font-bold text-slate-100 print:text-black">
                                {row.category}
                              </td>
                              <td className="py-2.5 px-3 text-left text-slate-300 print:text-gray-800">
                                {row.targetBudget > 0 ? formatCurrency(row.targetBudget) : '-'}
                              </td>
                              <td className="py-2.5 px-3 text-left text-slate-200 print:text-black font-semibold">
                                {formatCurrency(row.signedContractsTotal)}
                              </td>
                              <td className="py-2.5 px-3 text-left text-amber-400 print:text-amber-900 font-semibold">
                                {row.approvedChangesTotal > 0 ? `+${formatCurrency(row.approvedChangesTotal)}` : '-'}
                              </td>
                              <td className="py-2.5 px-3 text-left text-white print:text-black font-bold">
                                {formatCurrency(row.totalCommitted)}
                              </td>
                              <td className="py-2.5 px-3 text-left text-emerald-400 print:text-emerald-900 font-semibold">
                                {formatCurrency(row.paidToDate)}
                              </td>
                              <td className="py-2.5 px-3 text-left text-slate-400 print:text-gray-700">
                                {row.pendingEstimatesTotal > 0 ? formatCurrency(row.pendingEstimatesTotal) : '-'}
                              </td>
                              <td className="py-2.5 px-3 text-left text-white print:text-black font-extrabold">
                                {formatCurrency(row.forecastTotal)}
                              </td>
                              {showVatColumns && (
                                <td className="py-2.5 px-3 text-left text-amber-400/90 print:text-amber-900 text-[11px]">
                                  {formatCurrency(catVat.vat)}
                                </td>
                              )}
                              <td
                                className={`py-2.5 px-3 text-left font-bold ${
                                  row.targetBudget > 0
                                    ? row.variance >= 0
                                      ? 'text-emerald-400 print:text-emerald-900'
                                      : 'text-rose-400 print:text-rose-900'
                                    : 'text-slate-500'
                                }`}
                              >
                                {row.targetBudget > 0
                                  ? row.variance >= 0
                                    ? `+${formatCurrency(row.variance)}`
                                    : `-${formatCurrency(Math.abs(row.variance))}`
                                  : '-'}
                              </td>
                            </tr>

                            {/* Detailed Sub-Rows under this Category */}
                            {includeDetailedRows && (catContracts.length > 0 || catEstimates.length > 0) && (
                              <>
                                {/* Nested Contracts */}
                                {catContracts.map((c) => {
                                  const cCommitted = (c.originalAmount || 0) + (c.approvedChangeOrders || 0);
                                  const cVat = calculateVat(cCommitted, isVatIncluded, vatRate);
                                  const changeOrdersList = Array.isArray(c.changeOrders) ? c.changeOrders : [];

                                  return (
                                    <React.Fragment key={c.id}>
                                      {/* Contract Row */}
                                      <tr className="bg-slate-950/40 print:bg-gray-100 text-[11px] border-b border-slate-800/50 print:border-gray-200">
                                        <td className="py-1.5 px-3 pr-7 font-sans text-slate-300 print:text-gray-900">
                                          <div className="flex items-center gap-1.5">
                                            <span className="text-amber-400 font-mono font-bold">↳ חוזה:</span>
                                            <strong className="text-white print:text-black">{c.contractorName}</strong>
                                            <span className="text-[10px] text-slate-500 font-mono">({c.contractNumber})</span>
                                          </div>
                                        </td>
                                        <td className="py-1.5 px-3 text-left text-slate-500">-</td>
                                        <td className="py-1.5 px-3 text-left text-slate-300 print:text-gray-900 font-semibold">
                                          {formatCurrency(c.originalAmount)}
                                        </td>
                                        <td className="py-1.5 px-3 text-left text-amber-400 print:text-amber-900">
                                          {c.approvedChangeOrders > 0 ? `+${formatCurrency(c.approvedChangeOrders)}` : '-'}
                                        </td>
                                        <td className="py-1.5 px-3 text-left text-slate-200 print:text-black font-semibold">
                                          {formatCurrency(cCommitted)}
                                        </td>
                                        <td className="py-1.5 px-3 text-left text-emerald-400 print:text-emerald-900">
                                          {formatCurrency(c.paidToDate || 0)}
                                        </td>
                                        <td className="py-1.5 px-3 text-left text-slate-500">-</td>
                                        <td className="py-1.5 px-3 text-left text-slate-300 print:text-gray-900 font-semibold">
                                          {formatCurrency(cCommitted)}
                                        </td>
                                        {showVatColumns && (
                                          <td className="py-1.5 px-3 text-left text-amber-400/80 print:text-amber-900">
                                            {formatCurrency(cVat.vat)}
                                          </td>
                                        )}
                                        <td className="py-1.5 px-3 text-left text-slate-500">-</td>
                                      </tr>

                                      {/* Sub-Rows: Approved Change Orders under this Contract */}
                                      {changeOrdersList.map((co, coIdx) => {
                                        const coVat = calculateVat(co.amount, isVatIncluded, vatRate);
                                        return (
                                          <tr
                                            key={co.id || coIdx}
                                            className="bg-amber-950/20 print:bg-amber-50/50 text-[10px] border-b border-amber-900/30 print:border-amber-200"
                                          >
                                            <td
                                              colSpan={3}
                                              className="py-1 px-3 pr-12 font-sans text-amber-300 print:text-amber-900"
                                            >
                                              <span className="font-bold">↳ חריגה מאושרת #{coIdx + 1}: </span>
                                              <span className="text-slate-200 print:text-black">{co.reason}</span>
                                              <span className="text-slate-400 print:text-gray-600 mr-2">
                                                (תאריך: {formatDate(co.date)}{co.approvedBy ? ` · מאשר: ${co.approvedBy}` : ''})
                                              </span>
                                            </td>
                                            <td className="py-1 px-3 text-left font-mono font-bold text-amber-400 print:text-amber-900">
                                              +{formatCurrency(co.amount)}
                                            </td>
                                            <td className="py-1 px-3 text-left font-mono text-slate-300 print:text-gray-800">
                                              +{formatCurrency(co.amount)}
                                            </td>
                                            <td colSpan={2} className="py-1 px-3 text-slate-500">-</td>
                                            <td className="py-1 px-3 text-left font-mono text-amber-300 print:text-amber-900">
                                              +{formatCurrency(co.amount)}
                                            </td>
                                            {showVatColumns && (
                                              <td className="py-1 px-3 text-left font-mono text-amber-400/90 print:text-amber-900">
                                                {formatCurrency(coVat.vat)}
                                              </td>
                                            )}
                                            <td className="py-1 px-3 text-slate-500">-</td>
                                          </tr>
                                        );
                                      })}
                                    </React.Fragment>
                                  );
                                })}

                                {/* Nested Estimates */}
                                {catEstimates.map((est) => {
                                  const estVat = calculateVat(est.estimatedAmount, isVatIncluded, vatRate);
                                  return (
                                    <tr
                                      key={est.id}
                                      className="bg-blue-950/20 print:bg-blue-50/40 text-[11px] border-b border-blue-900/30 print:border-blue-200"
                                    >
                                      <td className="py-1.5 px-3 pr-7 font-sans text-blue-300 print:text-blue-900">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-blue-400 font-mono font-bold">↳ אומדן:</span>
                                          <span className="text-slate-200 print:text-black">{est.title}</span>
                                          <span className="text-[10px] text-slate-400 print:text-gray-600">
                                            ({ESTIMATE_STATUS_LABELS[est.status] || est.status} · יעד: {formatDate(est.targetClosingDate)})
                                          </span>
                                        </div>
                                      </td>
                                      <td colSpan={5} className="py-1.5 px-3 text-slate-500">-</td>
                                      <td className="py-1.5 px-3 text-left text-blue-400 print:text-blue-900 font-semibold">
                                        {formatCurrency(est.estimatedAmount)}
                                      </td>
                                      <td className="py-1.5 px-3 text-left text-blue-300 print:text-blue-900 font-semibold">
                                        {formatCurrency(est.estimatedAmount)}
                                      </td>
                                      {showVatColumns && (
                                        <td className="py-1.5 px-3 text-left text-amber-400/80 print:text-amber-900">
                                          {formatCurrency(estVat.vat)}
                                        </td>
                                      )}
                                      <td className="py-1.5 px-3 text-slate-500">-</td>
                                    </tr>
                                  );
                                })}
                              </>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                  {/* Table Footer Totals */}
                  <tfoot className="bg-slate-800 print:bg-gray-200 font-extrabold border-t-2 border-slate-700 print:border-gray-400 font-mono">
                    <tr>
                      <td className="py-3 px-3 font-sans text-white print:text-black text-sm">
                        סה״כ פרויקט
                      </td>
                      <td className="py-3 px-3 text-left text-white print:text-black">
                        {formatCurrency(targetBudgetNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-white print:text-black">
                        {formatCurrency(signedContractsNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-amber-400 print:text-amber-900">
                        +{formatCurrency(approvedChangesNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-white print:text-black">
                        {formatCurrency(totalCommittedNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-emerald-400 print:text-emerald-900">
                        {formatCurrency(paidToDateNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-slate-300 print:text-gray-800">
                        {formatCurrency(pendingEstimatesNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-white print:text-black text-sm">
                        {formatCurrency(totalForecastNum)}
                      </td>
                      {showVatColumns && (
                        <td className="py-3 px-3 text-left text-amber-400 print:text-amber-900">
                          {formatCurrency(forecastVat.vat)}
                        </td>
                      )}
                      <td
                        className={`py-3 px-3 text-left text-sm ${
                          varianceNum >= 0
                            ? 'text-emerald-400 print:text-emerald-900'
                            : 'text-rose-400 print:text-rose-900'
                        }`}
                      >
                        {varianceNum >= 0
                          ? `+${formatCurrency(varianceNum)}`
                          : `-${formatCurrency(Math.abs(varianceNum))}`}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 3: CONTRACTS & APPROVED CHANGE ORDERS SECTION    */}
          {/* ========================================================= */}
          {includeContractsSection && contracts.length > 0 && (
            <div className="space-y-3 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 print:text-black flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4" />
                    <span>פירוט חוזי ביצוע ושורות חריגה מאושרות</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 print:text-gray-600">
                    מעקב מפורט: חוזה בסיס, תוספות וחריגות מאושרות, סה״כ התחייבות, תשלומים שבוצעו ויתרות
                  </p>
                </div>
                <span className="text-xs text-slate-400 print:text-gray-600 font-mono">
                  {contracts.length} חוזים חתומים
                </span>
              </div>

              <div className="overflow-x-auto border border-slate-700 print:border-gray-400 rounded-lg">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-800/90 print:bg-gray-200 text-slate-300 print:text-black border-b border-slate-700 print:border-gray-400 font-semibold">
                    <tr>
                      <th className="py-2.5 px-3">מספר חוזה</th>
                      <th className="py-2.5 px-3">שם קבלן ואיש קשר</th>
                      <th className="py-2.5 px-3">ענף</th>
                      <th className="py-2.5 px-3">נחתם</th>
                      <th className="py-2.5 px-3 text-left">חוזה בסיס</th>
                      <th className="py-2.5 px-3 text-left">חריגות מאושרות</th>
                      <th className="py-2.5 px-3 text-left">סה״כ התחייבות</th>
                      <th className="py-2.5 px-3 text-left">שולם בפועל</th>
                      <th className="py-2.5 px-3 text-left">יתרה לתשלום</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 print:divide-gray-300 font-mono">
                    {contracts.map((c, idx) => {
                      const committed = (c.originalAmount || 0) + (c.approvedChangeOrders || 0);
                      const paid = c.paidToDate || 0;
                      const remaining = Math.max(0, committed - paid);
                      const cos = Array.isArray(c.changeOrders) ? c.changeOrders : [];

                      return (
                        <React.Fragment key={c.id}>
                          {/* Main Contract Row */}
                          <tr className={idx % 2 === 0 ? 'bg-slate-900/60 print:bg-white' : 'bg-slate-850/40 print:bg-gray-50'}>
                            <td className="py-2.5 px-3 font-mono font-semibold text-amber-400 print:text-black">
                              {c.contractNumber}
                            </td>
                            <td className="py-2.5 px-3 font-sans">
                              <strong className="text-white print:text-black block">{c.contractorName}</strong>
                              {c.contractorContact && (
                                <span className="text-[11px] text-slate-400 print:text-gray-600 block">
                                  איש קשר: {c.contractorContact} {c.phone ? `(${c.phone})` : ''}
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 font-sans text-slate-300 print:text-gray-700">
                              {c.category}
                            </td>
                            <td className="py-2.5 px-3 text-slate-400 print:text-gray-600">
                              {formatDate(c.signedDate)}
                            </td>
                            <td className="py-2.5 px-3 text-left text-slate-200 print:text-black font-semibold">
                              {formatCurrency(c.originalAmount)}
                            </td>
                            <td className="py-2.5 px-3 text-left text-amber-400 print:text-amber-900 font-semibold">
                              {c.approvedChangeOrders > 0 ? `+${formatCurrency(c.approvedChangeOrders)}` : '-'}
                            </td>
                            <td className="py-2.5 px-3 text-left text-white print:text-black font-bold">
                              {formatCurrency(committed)}
                            </td>
                            <td className="py-2.5 px-3 text-left text-emerald-400 print:text-emerald-900 font-semibold">
                              {formatCurrency(paid)}
                            </td>
                            <td className="py-2.5 px-3 text-left text-blue-400 print:text-blue-900 font-bold">
                              {formatCurrency(remaining)}
                            </td>
                          </tr>

                          {/* Dedicated Sub-rows for Change Orders */}
                          {includeChangeOrders && cos.length > 0 && (
                            <>
                              {cos.map((co, coIdx) => {
                                const coVat = calculateVat(co.amount, isVatIncluded, vatRate);
                                return (
                                  <tr
                                    key={co.id || coIdx}
                                    className="bg-amber-950/25 print:bg-amber-50/60 text-[11px] border-b border-amber-900/30 print:border-amber-200"
                                  >
                                    <td className="py-1.5 px-3 pr-6 text-amber-400 print:text-amber-900 font-bold">
                                      ↳ חריגה #{coIdx + 1}
                                    </td>
                                    <td colSpan={2} className="py-1.5 px-3 font-sans text-slate-200 print:text-black">
                                      <span className="font-semibold">{co.reason}</span>
                                      {co.approvedBy && (
                                        <span className="text-slate-400 print:text-gray-600 mr-2 text-[10px]">
                                          (אושר ע״י: {co.approvedBy})
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-1.5 px-3 text-slate-400 print:text-gray-600">
                                      {formatDate(co.date)}
                                    </td>
                                    <td className="py-1.5 px-3 text-slate-500">-</td>
                                    <td className="py-1.5 px-3 text-left text-amber-400 print:text-amber-900 font-bold">
                                      +{formatCurrency(co.amount)}
                                    </td>
                                    <td className="py-1.5 px-3 text-left text-slate-300 print:text-gray-800">
                                      +{formatCurrency(co.amount)}
                                    </td>
                                    <td colSpan={2} className="py-1.5 px-3 font-sans text-left text-[10px] text-slate-400 print:text-gray-600">
                                      לפני מע״מ: {formatCurrency(coVat.net)} · מע״מ: {formatCurrency(coVat.vat)}
                                    </td>
                                  </tr>
                                );
                              })}
                            </>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                  {/* Contracts Table Footer */}
                  <tfoot className="bg-slate-800 print:bg-gray-200 font-extrabold border-t-2 border-slate-700 print:border-gray-400 font-mono">
                    <tr>
                      <td colSpan={4} className="py-3 px-3 font-sans text-white print:text-black text-sm">
                        סה״כ חוזי ביצוע חתומים ({contracts.length})
                      </td>
                      <td className="py-3 px-3 text-left text-white print:text-black">
                        {formatCurrency(signedContractsNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-amber-400 print:text-amber-900">
                        +{formatCurrency(approvedChangesNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-white print:text-black">
                        {formatCurrency(totalCommittedNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-emerald-400 print:text-emerald-900">
                        {formatCurrency(paidToDateNum)}
                      </td>
                      <td className="py-3 px-3 text-left text-blue-400 print:text-blue-900">
                        {formatCurrency(totalCommittedNum - paidToDateNum)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 4: COST ESTIMATES & OPEN TENDERS                 */}
          {/* ========================================================= */}
          {includeEstimatesSection && estimates.length > 0 && (
            <div className="space-y-3 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-blue-400 print:text-black flex items-center gap-2">
                    <Calculator className="w-4 h-4" />
                    <span>אומדנים לעבודות עתידיות שטרם נסגרו (מכרזים פתוחים)</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 print:text-gray-600">
                    תקציבים צפויים להשלמת חבילות עבודה עתידיות המתווספים לצפי לסיום הפרויקט
                  </p>
                </div>
                <span className="text-xs text-slate-400 print:text-gray-600 font-mono">
                  {estimates.length} אומדנים · סה״כ: {formatCurrency(totals.pendingEstimates)}
                </span>
              </div>

              <div className="overflow-x-auto border border-slate-700 print:border-gray-400 rounded-lg">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-800/90 print:bg-gray-200 text-slate-300 print:text-black border-b border-slate-700 print:border-gray-400 font-semibold">
                    <tr>
                      <th className="py-2.5 px-3">שם העבודה / חבילת ביצוע</th>
                      <th className="py-2.5 px-3">ענף</th>
                      <th className="py-2.5 px-3">סטטוס מכרז</th>
                      <th className="py-2.5 px-3">יעד לסגירה</th>
                      <th className="py-2.5 px-3">הצעות מחיר</th>
                      <th className="py-2.5 px-3 text-left">טווח הערכה</th>
                      <th className="py-2.5 px-3 text-left">סכום אומדן מתוכנן</th>
                      <th className="py-2.5 px-3 text-left">פירוט מע״מ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 print:divide-gray-300 font-mono">
                    {estimates.map((est, idx) => {
                      const estVat = calculateVat(est.estimatedAmount, isVatIncluded, vatRate);
                      return (
                        <tr
                          key={est.id}
                          className={idx % 2 === 0 ? 'bg-slate-900/60 print:bg-white' : 'bg-slate-850/40 print:bg-gray-50'}
                        >
                          <td className="py-2 px-3 font-sans font-bold text-white print:text-black">
                            {est.title}
                          </td>
                          <td className="py-2 px-3 font-sans text-slate-300 print:text-gray-700">
                            {est.category}
                          </td>
                          <td className="py-2 px-3 font-sans">
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 print:bg-gray-200 text-slate-300 print:text-black">
                              {ESTIMATE_STATUS_LABELS[est.status] || est.status}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-slate-400 print:text-gray-600">
                            {formatDate(est.targetClosingDate)}
                          </td>
                          <td className="py-2 px-3 text-slate-300 print:text-gray-700">
                            {est.biddersCount ? `${est.biddersCount} הצעות` : '-'}
                          </td>
                          <td className="py-2 px-3 text-left text-slate-400 print:text-gray-600 text-[11px]">
                            {est.minRange || est.maxRange ? `${formatCurrency(est.minRange)} - ${formatCurrency(est.maxRange)}` : '-'}
                          </td>
                          <td className="py-2 px-3 text-left font-bold text-blue-400 print:text-blue-900">
                            {formatCurrency(est.estimatedAmount)}
                          </td>
                          <td className="py-2 px-3 font-sans text-left text-[10px] text-slate-400 print:text-gray-600">
                            לפני: {formatCurrency(estVat.net)} · מע״מ: {formatCurrency(estVat.vat)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-slate-800 print:bg-gray-200 font-bold border-t-2 border-slate-700 print:border-gray-400 font-mono">
                    <tr>
                      <td colSpan={6} className="py-2.5 px-3 font-sans text-white print:text-black">
                        סה״כ אומדני יתרה לעבודות עתידיות
                      </td>
                      <td className="py-2.5 px-3 text-left text-blue-400 print:text-blue-900 text-sm">
                        {formatCurrency(pendingEstimatesNum)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">-</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 5: SCHEDULE & GANTT TASKS (WITH DEPENDENCIES)     */}
          {/* ========================================================= */}
          {includeGanttSection && timelineItems.length > 0 && (
            <div className="space-y-3 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 print:text-black flex items-center gap-2">
                    <Flag className="w-4 h-4" />
                    <span>לוח זמנים ותרשים גאנט (משימות, משכי ביצוע ותלויות)</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 print:text-gray-600">
                    מעקב אחר אבני דרך, נתיב קריטי, משכי ביצוע בימים ותלויות קדם (FS / SS)
                  </p>
                </div>
                <div className="text-xs text-slate-400 print:text-gray-600 font-mono">
                  {timelineItems.filter((t) => t.progressPercent === 100).length} / {timelineItems.length} הושלמו
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-700 print:border-gray-400 rounded-lg">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-800/90 print:bg-gray-200 text-slate-300 print:text-black border-b border-slate-700 print:border-gray-400 font-semibold">
                    <tr>
                      <th className="py-2 px-3">משימה / אבן דרך</th>
                      <th className="py-2 px-3">ענף / אחראי</th>
                      <th className="py-2 px-3">תאריך התחלה</th>
                      <th className="py-2 px-3">תאריך סיום</th>
                      <th className="py-2 px-3 text-center">משך (ימים)</th>
                      <th className="py-2 px-3">משימת קדם ותלות</th>
                      <th className="py-2 px-3 text-center">התקדמות ביצוע</th>
                      <th className="py-2 px-3 text-center">נתיב קריטי</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 print:divide-gray-300 font-mono">
                    {timelineItems.map((item, idx) => {
                      const predItem = item.predecessorId
                        ? timelineItems.find((t) => t.id === item.predecessorId)
                        : null;

                      return (
                        <tr
                          key={item.id}
                          className={idx % 2 === 0 ? 'bg-slate-900/60 print:bg-white' : 'bg-slate-850/40 print:bg-gray-50'}
                        >
                          <td className="py-2 px-3 font-sans">
                            <div className="flex items-center gap-1.5">
                              {item.type === 'milestone' ? (
                                <Flag className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              ) : (
                                <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                              )}
                              <span className="font-bold text-white print:text-black">{item.title}</span>
                            </div>
                          </td>
                          <td className="py-2 px-3 font-sans text-slate-300 print:text-gray-700">
                            {item.category} {item.assignee ? `(${item.assignee})` : ''}
                          </td>
                          <td className="py-2 px-3 text-slate-300 print:text-gray-800">
                            {formatDate(item.startDate)}
                          </td>
                          <td className="py-2 px-3 text-slate-300 print:text-gray-800">
                            {formatDate(item.endDate)}
                          </td>
                          <td className="py-2 px-3 text-center font-bold text-slate-200 print:text-black">
                            {item.durationDays || '-'}
                          </td>
                          <td className="py-2 px-3 font-sans text-[11px] text-slate-400 print:text-gray-700">
                            {predItem ? (
                              <span className="flex items-center gap-1">
                                <Link2 className="w-3 h-3 text-amber-400 shrink-0" />
                                <span>{predItem.title}</span>
                                <span className="font-mono text-[10px] text-amber-400 print:text-black font-semibold">
                                  ({item.dependencyType === 'start_to_start' ? 'תחילה-לתחילה SS' : 'סיום-לתחילה FS'})
                                </span>
                              </span>
                            ) : (
                              '-'
                            )}
                          </td>
                          <td className="py-2 px-3 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <div className="w-16 h-2 rounded-full bg-slate-800 print:bg-gray-300 overflow-hidden">
                                <div
                                  className={`h-full ${
                                    item.progressPercent === 100
                                      ? 'bg-emerald-400'
                                      : item.progressPercent > 50
                                      ? 'bg-blue-400'
                                      : 'bg-amber-400'
                                  }`}
                                  style={{ width: `${item.progressPercent}%` }}
                                />
                              </div>
                              <span
                                className={`text-[11px] font-bold ${
                                  item.progressPercent === 100
                                    ? 'text-emerald-400 print:text-emerald-900'
                                    : 'text-amber-400 print:text-amber-900'
                                }`}
                              >
                                {item.progressPercent}%
                              </span>
                            </div>
                          </td>
                          <td className="py-2 px-3 text-center">
                            {item.isCriticalPath ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 print:border-black print:text-black">
                                קריטי
                              </span>
                            ) : (
                              <span className="text-slate-500">-</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 6: MISSING PLANS & CRITICAL SITE OBSTACLES        */}
          {/* ========================================================= */}
          {includeMissingPlans && missingPlans.length > 0 && (
            <div className="space-y-3 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-rose-400 print:text-black flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 print:text-rose-800" />
                    <span>תוכניות עבודה חסרות הדורשות טיפול הנדסי דחוף</span>
                  </h2>
                  <p className="text-[11px] text-slate-400 print:text-gray-600">
                    תוכניות הנדסיות החסרות לשלבי הביצוע הקרובים באתר ועלולות לגרום לעיכובים
                  </p>
                </div>
                <span className="text-xs text-rose-400 print:text-rose-900 font-mono font-bold">
                  {missingPlans.length} תוכניות חסרות
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {missingPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-3 rounded-lg bg-slate-800/60 print:bg-gray-100 border border-slate-700 print:border-gray-300 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-white print:text-black text-sm">{plan.title}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30 print:border-gray-400 print:text-black shrink-0">
                        {plan.discipline}
                      </span>
                    </div>
                    <div className="text-slate-400 print:text-gray-700 text-[11px]">
                      מתכנן אחראי: <strong>{plan.plannerName}</strong> · יעד למסירה: <strong>{formatDate(plan.targetDate)}</strong>
                    </div>
                    {plan.impactOnSite && (
                      <div className="text-rose-400 print:text-rose-900 text-[11px] font-medium bg-rose-500/10 p-1.5 rounded">
                        השפעה על האתר: {plan.impactOnSite}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 7: URGENT TASKS & SITE HIGHLIGHTS                 */}
          {/* ========================================================= */}
          {includeUrgentTasks && urgentTasks.length > 0 && (
            <div className="space-y-3 print-break-inside-avoid">
              <div className="flex items-center justify-between border-b border-slate-800 print:border-gray-300 pb-2">
                <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 print:text-black flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-amber-400" />
                  <span>משימות דחופות ודגשי אתר לביצוע מיידי</span>
                </h2>
                <span className="text-xs text-slate-400 print:text-gray-600 font-mono">
                  {urgentTasks.length} משימות בטיפול
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs">
                {urgentTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-2.5 rounded-lg bg-slate-800/60 print:bg-gray-100 border border-slate-700 print:border-gray-300 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 print:border-gray-400 print:text-black">
                        {task.relatedCategory}
                      </span>
                      <span className="text-slate-400 print:text-gray-600 text-[10px] font-mono">
                        יעד: {formatDate(task.dueDate)}
                      </span>
                    </div>
                    <div className="font-bold text-white print:text-black">{task.title}</div>
                    <div className="text-[11px] text-slate-400 print:text-gray-700">
                      אחראי: {task.assigneeName} ({task.assigneeRole})
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 8: OFFICIAL SIGNATURES BLOCK                     */}
          {/* ========================================================= */}
          {includeSignatures && (
            <div className="pt-8 border-t-2 border-slate-700 print:border-black grid grid-cols-3 gap-6 text-center text-xs print-break-inside-avoid">
              <div>
                <div className="h-14 border-b border-dashed border-slate-600 print:border-black mb-2 flex items-end justify-center pb-1">
                  <span className="text-[10px] text-slate-500 print:text-gray-400 font-mono">חתימה וחותמת</span>
                </div>
                <strong className="text-sm text-slate-100 print:text-black block">{project.managerName}</strong>
                <span className="block text-[11px] text-slate-400 print:text-gray-600">מנהל פרויקט הנדסי</span>
              </div>
              <div>
                <div className="h-14 border-b border-dashed border-slate-600 print:border-black mb-2 flex items-end justify-center pb-1">
                  <span className="text-[10px] text-slate-500 print:text-gray-400 font-mono">חתימה וחותמת</span>
                </div>
                <strong className="text-sm text-slate-100 print:text-black block">{project.inspectorName}</strong>
                <span className="block text-[11px] text-slate-400 print:text-gray-600">מפקח בנייה צמוד</span>
              </div>
              <div>
                <div className="h-14 border-b border-dashed border-slate-600 print:border-black mb-2 flex items-end justify-center pb-1">
                  <span className="text-[10px] text-slate-500 print:text-gray-400 font-mono">חתימה וחותמת</span>
                </div>
                <strong className="text-sm text-slate-100 print:text-black block">{project.clientName}</strong>
                <span className="block text-[11px] text-slate-400 print:text-gray-600">נציג מזמין / יזם הפרויקט</span>
              </div>
            </div>
          )}

          {/* Report Footer Note */}
          <div className="pt-4 border-t border-slate-800 print:border-gray-300 text-center text-[10px] text-slate-500 print:text-gray-500 font-mono print-break-inside-avoid">
            דוח זה הופק באופן ממוחשב ממערכת IDEAL לבקרה תקציבית והנדסית שוטפת · {todayStr} · עותק רשמי להנהלה
          </div>
        </div>
      </div>
    </div>
  );
};
