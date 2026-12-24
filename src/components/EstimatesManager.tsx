import React, { useState } from 'react';
import {
  Calculator,
  Plus,
  Search,
  Calendar,
  CheckCircle,
  FileCheck2,
  X,
  ArrowRight,
  TrendingUp,
  Pencil,
} from 'lucide-react';
import { CostEstimate, Project, TradeCategory, EstimateStatus, ContractorContract } from '../types';
import { ALL_CATEGORIES, StorageService } from '../services/storageService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { calculateVat } from '../utils/vat';

interface EstimatesManagerProps {
  project: Project;
  estimates: CostEstimate[];
  onAddEstimate: (estimate: Omit<CostEstimate, 'id' | 'createdAt'>) => void;
  onUpdateEstimate: (estimate: CostEstimate) => void;
  onDeleteEstimate: (id: string) => void;
  onConvertToContract: (contract: Omit<ContractorContract, 'id' | 'createdAt'>, estimateId: string) => void;
  initialCategoryFilter?: TradeCategory;
}

const STATUS_LABELS: Record<EstimateStatus, { label: string; color: string }> = {
  draft: { label: 'טיוטת אומדן', color: 'bg-slate-800 text-slate-300 border-slate-700' },
  tender_published: { label: 'מכרז באוויר', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  bids_received: { label: 'התקבלו הצעות מחיר', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  negotiation: { label: 'משא ומתן לסגירה', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
};

export const EstimatesManager: React.FC<EstimatesManagerProps> = ({
  project,
  estimates,
  onAddEstimate,
  onUpdateEstimate,
  onDeleteEstimate,
  onConvertToContract,
  initialCategoryFilter,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategoryFilter || 'all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Edit Estimate Modal State
  const [selectedEstimateForEdit, setSelectedEstimateForEdit] = useState<CostEstimate | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState<TradeCategory>('אלומיניום וזכוכית');
  const [editIsCustomCategory, setEditIsCustomCategory] = useState(false);
  const [editCustomCategoryInput, setEditCustomCategoryInput] = useState('');
  const [editAmount, setEditAmount] = useState<number>(0);
  const [editMinRange, setEditMinRange] = useState<number>(0);
  const [editMaxRange, setEditMaxRange] = useState<number>(0);
  const [editStatus, setEditStatus] = useState<EstimateStatus>('draft');
  const [editClosingDate, setEditClosingDate] = useState('');
  const [editBiddersCount, setEditBiddersCount] = useState<number>(0);
  const [editNotes, setEditNotes] = useState('');

  // Conversion Modal State
  const [convertingEstimate, setConvertingEstimate] = useState<CostEstimate | null>(null);
  const [contractorName, setContractorName] = useState('');
  const [signedAmount, setSignedAmount] = useState<number>(0);
  const [phone, setPhone] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('שוטף+60');

  // Form State for New Estimate
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TradeCategory>('אלומיניום וזכוכית');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [newAmount, setNewAmount] = useState<number>(0);
  const [newMinRange, setNewMinRange] = useState<number>(0);
  const [newMaxRange, setNewMaxRange] = useState<number>(0);
  const [newStatus, setNewStatus] = useState<EstimateStatus>('draft');
  const [newClosingDate, setNewClosingDate] = useState('');
  const [newBiddersCount, setNewBiddersCount] = useState<number>(0);
  const [newNotes, setNewNotes] = useState('');

  const availableCategories = StorageService.getTradeCategories(project.id);
  const isVatIncluded = Boolean(project.isVatIncluded);
  const vatRate = Number(project.vatRate ?? 18);
  const totalEstimates = estimates.reduce((acc, e) => acc + (e.estimatedAmount || 0), 0);
  const totalEstimatesVat = calculateVat(totalEstimates, isVatIncluded, vatRate);

  const filteredEstimates = estimates.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.notes && e.notes.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCat = categoryFilter === 'all' || e.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleCreateEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCategory = isCustomCategory ? customCategoryInput.trim() : newCategory;
    if (!newTitle.trim() || newAmount <= 0 || !finalCategory) return;

    if (isCustomCategory) {
      StorageService.addCustomCategory(finalCategory);
    }

    onAddEstimate({
      projectId: project.id,
      title: newTitle.trim(),
      category: finalCategory,
      estimatedAmount: Number(newAmount),
      minRange: Number(newMinRange) || undefined,
      maxRange: Number(newMaxRange) || undefined,
      status: newStatus,
      targetClosingDate: newClosingDate || new Date().toISOString().split('T')[0],
      biddersCount: Number(newBiddersCount) || 0,
      notes: newNotes.trim(),
    });

    // Reset Form
    setNewTitle('');
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setNewAmount(0);
    setNewMinRange(0);
    setNewMaxRange(0);
    setNewNotes('');
    setIsAddModalOpen(false);
  };

  const handleOpenEditModal = (est: CostEstimate) => {
    setSelectedEstimateForEdit(est);
    setEditTitle(est.title);
    if (availableCategories.includes(est.category)) {
      setEditCategory(est.category);
      setEditIsCustomCategory(false);
      setEditCustomCategoryInput('');
    } else {
      setEditIsCustomCategory(true);
      setEditCustomCategoryInput(est.category);
    }
    setEditAmount(est.estimatedAmount || 0);
    setEditMinRange(est.minRange || 0);
    setEditMaxRange(est.maxRange || 0);
    setEditStatus(est.status || 'draft');
    setEditClosingDate(est.targetClosingDate || '');
    setEditBiddersCount(est.biddersCount || 0);
    setEditNotes(est.notes || '');
  };

  const handleSaveEditedEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEstimateForEdit || !editTitle.trim() || editAmount <= 0) return;

    const finalCategory = editIsCustomCategory ? editCustomCategoryInput.trim() : editCategory;
    if (!finalCategory) return;

    if (editIsCustomCategory) {
      StorageService.addCustomCategory(finalCategory);
    }

    const updated: CostEstimate = {
      ...selectedEstimateForEdit,
      title: editTitle.trim(),
      category: finalCategory,
      estimatedAmount: Number(editAmount),
      minRange: Number(editMinRange) || undefined,
      maxRange: Number(editMaxRange) || undefined,
      status: editStatus,
      targetClosingDate: editClosingDate || selectedEstimateForEdit.targetClosingDate,
      biddersCount: Number(editBiddersCount) || 0,
      notes: editNotes.trim(),
    };

    onUpdateEstimate(updated);
    setSelectedEstimateForEdit(null);
  };

  const handleOpenConvert = (estimate: CostEstimate) => {
    setConvertingEstimate(estimate);
    setContractorName('');
    setSignedAmount(estimate.estimatedAmount);
    setPhone('');
  };

  const handleExecuteConvert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertingEstimate || !contractorName.trim() || signedAmount <= 0) return;

    onConvertToContract(
      {
        projectId: project.id,
        contractorName: contractorName.trim(),
        phone: phone.trim(),
        category: convertingEstimate.category,
        contractNumber: `CNT-2026-${Math.floor(100 + Math.random() * 900)}`,
        signedDate: new Date().toISOString().split('T')[0],
        originalAmount: Number(signedAmount),
        approvedChangeOrders: 0,
        paidToDate: 0,
        retainagePercent: 5,
        status: 'signed',
        paymentTerms,
        notes: `נסגר מתוך אומדן: "${convertingEstimate.title}". אומדן מקורי: ${formatCurrency(
          convertingEstimate.estimatedAmount
        )}.`,
      },
      convertingEstimate.id
    );

    setConvertingEstimate(null);
  };

  return (
    <div className="space-y-6">
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>אומדנים לעבודות שטרם נסגרו</span>
            <span className="text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">
              {estimates.length} אומדנים פתוחים
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב אחר מכרזים עתידיים, הצעות מחיר מספקים, תקציבי מקסימום ואפשרות המרה מהירה לחוזה סגור.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          הוסף אומדן עבודה חדש
        </button>
      </div>

      {/* Top Banner Metric */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs text-slate-400">סה״כ אומדני יתרה לעבודות עתידיות שטרם נסגרו</span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                isVatIncluded
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
              }`}
            >
              הסכומים מוזנים {isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'} ({vatRate}%)
            </span>
          </div>
          <span className="text-3xl font-extrabold font-mono text-blue-400 tracking-tight mt-1 block">
            {formatCurrency(totalEstimates)}
          </span>
          <div className="flex items-center gap-3 mt-2 text-xs font-mono flex-wrap">
            <span className="text-slate-400">
              לפני מע״מ (נטו): <strong className="text-slate-200">{formatCurrency(totalEstimatesVat.net)}</strong>
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-amber-400/90">
              מע״מ ({vatRate}%): <strong className="text-amber-300">{formatCurrency(totalEstimatesVat.vat)}</strong>
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-400/90">
              כולל מע״מ (ברוטו): <strong className="text-emerald-300">{formatCurrency(totalEstimatesVat.gross)}</strong>
            </span>
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            סכום זה מתווסף לחוזים הסגורים בדוח הבקרה התקציבית בזמן אמת
          </span>
        </div>

        <div className="text-xs text-slate-400 sm:text-left space-y-1 bg-slate-950/60 p-3 rounded-lg border border-slate-800 shrink-0">
          <div>מכרזים פעילים: <span className="font-semibold text-white">{estimates.filter((e) => e.status !== 'draft').length}</span></div>
          <div>במשא ומתן לסגירה: <span className="font-semibold text-emerald-400">{estimates.filter((e) => e.status === 'negotiation').length}</span></div>
          <div>ממתינים להכנת מפרט: <span className="font-semibold text-amber-400">{estimates.filter((e) => e.status === 'draft').length}</span></div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="חפש לפי שם עבודה או אומדן..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400">ענף ביצוע:</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-400"
          >
            <option value="all">כל הענפים ({estimates.length})</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Estimates Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredEstimates.length === 0 ? (
          <div className="col-span-2 py-12 text-center text-slate-400 bg-slate-900 border border-slate-800 rounded-xl">
            <Calculator className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-medium">לא נמצאו אומדנים התואמים לחיפוש.</p>
            <p className="text-xs text-slate-500 mt-1">לחץ על ״הוסף אומדן עבודה חדש״ כדי לתקצב עבודה עתידית.</p>
          </div>
        ) : (
          filteredEstimates.map((est) => {
            const statusConfig = STATUS_LABELS[est.status] || STATUS_LABELS.draft;
            return (
              <div
                key={est.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-5 transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-xs text-slate-400 font-medium">
                      {est.category}
                    </span>
                    <span className={`text-[11px] px-2 py-0.5 rounded border font-semibold ${statusConfig.color}`}>
                      {statusConfig.label}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white tracking-tight">
                    {est.title}
                  </h3>

                  {/* Financial Estimate */}
                  {(() => {
                    const estVat = calculateVat(est.estimatedAmount || 0, isVatIncluded, vatRate);
                    return (
                      <div className="mt-3 p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-400">סכום אומדן תקציבי:</span>
                          <span className="text-lg font-bold font-mono text-blue-400">
                            {formatCurrency(est.estimatedAmount)}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] bg-slate-900/80 p-2 rounded border border-slate-800">
                          <div>
                            <span className="text-slate-400 block">לפני מע״מ</span>
                            <span className="font-mono text-slate-200 font-semibold">{formatCurrency(estVat.net)}</span>
                          </div>
                          <div>
                            <span className="text-amber-400 block">מע״מ ({vatRate}%)</span>
                            <span className="font-mono text-amber-300 font-semibold">{formatCurrency(estVat.vat)}</span>
                          </div>
                          <div>
                            <span className="text-emerald-400 block">כולל מע״מ</span>
                            <span className="font-mono text-emerald-300 font-bold">{formatCurrency(estVat.gross)}</span>
                          </div>
                        </div>
                        {(est.minRange || est.maxRange) && (
                          <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-800/80 pt-1">
                            <span>טווח הערכה:</span>
                            <span className="font-mono">
                              {formatCurrency(est.minRange)} — {formatCurrency(est.maxRange)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Meta: Target date & bidders */}
                  <div className="text-xs text-slate-400 mt-3 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>יעד לסגירת הסכם: {formatDate(est.targetClosingDate)}</span>
                    </div>
                    {est.biddersCount !== undefined && est.biddersCount > 0 && (
                      <div className="flex items-center gap-1.5 text-amber-300">
                        <span>התקבלו {est.biddersCount} הצעות מחיר להשוואה</span>
                      </div>
                    )}
                  </div>

                  {est.notes && (
                    <p className="text-xs text-slate-400 mt-2 bg-slate-800/20 p-2 rounded">
                      {est.notes}
                    </p>
                  )}
                </div>

                {/* Card Action Row: 1-click Convert to Contract! */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleOpenConvert(est)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-on-accent font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    המר לחוזה סגור (סגור עם קבלן)
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEditModal(est)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
                      title="ערוך פרטי אומדן"
                    >
                      <Pencil className="w-3.5 h-3.5 text-blue-400" />
                      ערוך אומדן
                    </button>
                    <button
                      onClick={() => onDeleteEstimate(est.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors text-xs"
                      title="מחק אומדן"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Convert Estimate to Contract Modal */}
      {convertingEstimate && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-xl p-4 sm:p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-emerald-400" />
                  המרת אומדן לחוזה סגור
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">עבודה: {convertingEstimate.title}</p>
              </div>
              <button
                onClick={() => setConvertingEstimate(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteConvert} className="text-xs space-y-3">
              <div className="p-3 bg-slate-950 rounded-lg text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span>ענף:</span>
                  <span className="text-white font-medium">{convertingEstimate.category}</span>
                </div>
                <div className="flex justify-between">
                  <span>אומדן מקורי:</span>
                  <span className="font-mono text-blue-400">{formatCurrency(convertingEstimate.estimatedAmount)}</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">שם הקבלן שנבחר *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: אלום פאר המרכז בע״מ"
                  value={contractorName}
                  onChange={(e) => setContractorName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">טלפון נייד / איש קשר</label>
                <input
                  type="text"
                  placeholder="05X-XXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">
                  סכום חוזה סגור שנחתם ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={signedAmount || ''}
                  onChange={(e) => setSignedAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-emerald-400"
                />
              </div>

              {signedAmount > 0 && (() => {
                const vb = calculateVat(signedAmount, isVatIncluded, vatRate);
                return (
                  <div className="p-2.5 bg-slate-950/70 rounded-lg border border-emerald-500/30 grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">לפני מע״מ (נטו)</span>
                      <span className="font-mono text-slate-200 font-bold">{formatCurrency(vb.net)}</span>
                    </div>
                    <div>
                      <span className="text-amber-400 block text-[10px]">מע״מ ({vatRate}%)</span>
                      <span className="font-mono text-amber-300 font-bold">{formatCurrency(vb.vat)}</span>
                    </div>
                    <div>
                      <span className="text-emerald-400 block text-[10px]">כולל מע״מ (ברוטו)</span>
                      <span className="font-mono text-emerald-300 font-bold">{formatCurrency(vb.gross)}</span>
                    </div>
                  </div>
                );
              })()}

              <div>
                <label className="block text-slate-300 mb-1">תנאי תשלום</label>
                <input
                  type="text"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setConvertingEstimate(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold"
                >
                  אשר וסגור חוזה
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Estimate Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-4 sm:p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-400" />
                הוספת אומדן לעבודה עתידית
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEstimate} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם העבודה / תיאור האומדן *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: מעליות נוסעים מהירות 2 יח׳"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300">ענף ביצוע *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomCategory(!isCustomCategory);
                        if (!isCustomCategory) {
                          setCustomCategoryInput('');
                        }
                      }}
                      className="text-[11px] text-blue-400 hover:text-blue-300 underline font-medium"
                    >
                      {isCustomCategory ? 'בחר מרשימה' : '+ הקלד ידנית'}
                    </button>
                  </div>
                  {isCustomCategory ? (
                    <input
                      type="text"
                      required
                      placeholder="הזן ענף (למשל: חיפוי לוחות, עבודות אומנות)"
                      value={customCategoryInput}
                      onChange={(e) => setCustomCategoryInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-blue-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  ) : (
                    <select
                      value={newCategory}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setIsCustomCategory(true);
                          setCustomCategoryInput('');
                        } else {
                          setNewCategory(e.target.value as TradeCategory);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-400"
                    >
                      {availableCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="__custom__">➕ הקלד ענף ידנית שלא ברשימה...</option>
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">סטטוס מכרז / הצעות</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as EstimateStatus)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-400"
                  >
                    <option value="draft">טיוטת אומדן (לפני הפצה)</option>
                    <option value="tender_published">מכרז באוויר לספקים</option>
                    <option value="bids_received">התקבלו הצעות מחיר</option>
                    <option value="negotiation">משא ומתן מתקדם לסגירה</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">
                    סכום אומדן ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="850000"
                    value={newAmount || ''}
                    onChange={(e) => setNewAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">טווח מינימום</label>
                  <input
                    type="number"
                    placeholder="800000"
                    value={newMinRange || ''}
                    onChange={(e) => setNewMinRange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">טווח מקסימום</label>
                  <input
                    type="number"
                    placeholder="920000"
                    value={newMaxRange || ''}
                    onChange={(e) => setNewMaxRange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              {newAmount > 0 && (() => {
                const vb = calculateVat(newAmount, isVatIncluded, vatRate);
                return (
                  <div className="p-2.5 bg-slate-950/70 rounded-lg border border-blue-500/30 grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">לפני מע״מ (נטו)</span>
                      <span className="font-mono text-slate-200 font-bold">{formatCurrency(vb.net)}</span>
                    </div>
                    <div>
                      <span className="text-amber-400 block text-[10px]">מע״מ ({vatRate}%)</span>
                      <span className="font-mono text-amber-300 font-bold">{formatCurrency(vb.vat)}</span>
                    </div>
                    <div>
                      <span className="text-emerald-400 block text-[10px]">כולל מע״מ (ברוטו)</span>
                      <span className="font-mono text-emerald-300 font-bold">{formatCurrency(vb.gross)}</span>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">תאריך יעד לסגירת הסכם</label>
                  <input
                    type="date"
                    value={newClosingDate}
                    onChange={(e) => setNewClosingDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">מספר הצעות שהתקבלו</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={newBiddersCount || ''}
                    onChange={(e) => setNewBiddersCount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות, שמות ספקים פוטנציאליים וכו׳</label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-blue-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold"
                >
                  שמור אומדן
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Estimate Modal */}
      {selectedEstimateForEdit && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-4 sm:p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Pencil className="w-4 h-4 text-blue-400" />
                עריכת אומדן עבודה - {selectedEstimateForEdit.title}
              </h3>
              <button
                onClick={() => setSelectedEstimateForEdit(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedEstimate} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם / תיאור חבילת העבודה *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: עבודות אלומיניום, חלונות ומערכות הצללה"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-400 text-sm font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300">ענף / תחום ביצוע *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setEditIsCustomCategory(!editIsCustomCategory);
                        if (!editIsCustomCategory) {
                          setEditCustomCategoryInput('');
                        }
                      }}
                      className="text-[11px] text-blue-400 hover:text-blue-300 underline font-medium"
                    >
                      {editIsCustomCategory ? 'בחר מרשימה' : '+ הקלד ידנית'}
                    </button>
                  </div>
                  {editIsCustomCategory ? (
                    <input
                      type="text"
                      required
                      placeholder="הזן ענף (למשל: דלתות פנים מיוחדות)"
                      value={editCustomCategoryInput}
                      onChange={(e) => setEditCustomCategoryInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-blue-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  ) : (
                    <select
                      value={editCategory}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setEditIsCustomCategory(true);
                          setEditCustomCategoryInput('');
                        } else {
                          setEditCategory(e.target.value as TradeCategory);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-400"
                    >
                      {availableCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="__custom__">➕ הקלד ענף ידנית שלא ברשימה...</option>
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">סטטוס מכרז / קידום</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as EstimateStatus)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-blue-400"
                  >
                    <option value="draft">טיוטת אומדן ראשונית</option>
                    <option value="tender_published">מכרז פורסם לקבלנים</option>
                    <option value="bids_received">התקבלו הצעות מחיר</option>
                    <option value="negotiation">משא ומתן סופי לקראת חתימה</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">
                  סכום אומדן תקציבי מתוכנן ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="לדוגמה: 450000"
                  value={editAmount || ''}
                  onChange={(e) => setEditAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                />
              </div>

              {editAmount > 0 && (() => {
                const vb = calculateVat(editAmount, isVatIncluded, vatRate);
                return (
                  <div className="p-2.5 bg-slate-950/70 rounded-lg border border-blue-500/30 grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">לפני מע״מ (נטו)</span>
                      <span className="font-mono text-slate-200 font-bold">{formatCurrency(vb.net)}</span>
                    </div>
                    <div>
                      <span className="text-amber-400 block text-[10px]">מע״מ ({vatRate}%)</span>
                      <span className="font-mono text-amber-300 font-bold">{formatCurrency(vb.vat)}</span>
                    </div>
                    <div>
                      <span className="text-emerald-400 block text-[10px]">כולל מע״מ (ברוטו)</span>
                      <span className="font-mono text-emerald-300 font-bold">{formatCurrency(vb.gross)}</span>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">טווח הערכה מינימום (₪)</label>
                  <input
                    type="number"
                    min="0"
                    value={editMinRange || ''}
                    onChange={(e) => setEditMinRange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">טווח הערכה מקסימום (₪)</label>
                  <input
                    type="number"
                    min="0"
                    value={editMaxRange || ''}
                    onChange={(e) => setEditMaxRange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">תאריך יעד לסגירת הסכם</label>
                  <input
                    type="date"
                    value={editClosingDate}
                    onChange={(e) => setEditClosingDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">כמות הצעות מחיר שהתקבלו</label>
                  <input
                    type="number"
                    min="0"
                    value={editBiddersCount || ''}
                    onChange={(e) => setEditBiddersCount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות, שמות ספקים פוטנציאליים וכו׳</label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-blue-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedEstimateForEdit(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold transition-colors shadow-sm"
                >
                  שמור שינויים באומדן
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
