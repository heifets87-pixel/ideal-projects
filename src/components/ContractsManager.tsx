import React, { useState } from 'react';
import {
  FileCheck2,
  Plus,
  Search,
  Phone,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  X,
  CreditCard,
  AlertCircle,
  FileText,
  Pencil,
  List,
  LayoutGrid,
} from 'lucide-react';
import { ContractorContract, Project, TradeCategory, ContractStatus, ContractChangeOrder } from '../types';
import { ALL_CATEGORIES, StorageService } from '../services/storageService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { calculateVat } from '../utils/vat';

interface ContractsManagerProps {
  project: Project;
  contracts: ContractorContract[];
  onAddContract: (contract: Omit<ContractorContract, 'id' | 'createdAt'>) => void;
  onUpdateContract: (contract: ContractorContract) => void;
  onDeleteContract: (id: string) => void;
  initialCategoryFilter?: TradeCategory;
}

export const ContractsManager: React.FC<ContractsManagerProps> = ({
  project,
  contracts,
  onAddContract,
  onUpdateContract,
  onDeleteContract,
  initialCategoryFilter,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategoryFilter || 'all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  // Phones open on the cards view, which fits the screen; the wide table stays one tap away.
  const [viewMode, setViewMode] = useState<'table' | 'cards'>(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(max-width: 639px)').matches ? 'cards' : 'table'
  );

  const vatRate = Number(project.vatRate ?? 18);
  const isVatIncluded = Boolean(project.isVatIncluded);
  const getVatBreakdown = (amount: number) => calculateVat(amount, isVatIncluded, vatRate);

  // Edit Contract Modal State
  const [selectedContractForEdit, setSelectedContractForEdit] = useState<ContractorContract | null>(null);
  const [editContractorName, setEditContractorName] = useState('');
  const [editContractorContact, setEditContractorContact] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCategory, setEditCategory] = useState<TradeCategory>('שלד ובטונים');
  const [editIsCustomCategory, setEditIsCustomCategory] = useState(false);
  const [editCustomCategoryInput, setEditCustomCategoryInput] = useState('');
  const [editContractNumber, setEditContractNumber] = useState('');
  const [editSignedDate, setEditSignedDate] = useState('');
  const [editOriginalAmount, setEditOriginalAmount] = useState<number>(0);
  const [editApprovedChangeOrders, setEditApprovedChangeOrders] = useState<number>(0);
  const [editPaidToDate, setEditPaidToDate] = useState<number>(0);
  const [editRetainagePercent, setEditRetainagePercent] = useState<number>(5);
  const [editPaymentTerms, setEditPaymentTerms] = useState('');
  const [editStatus, setEditStatus] = useState<ContractStatus>('in_progress');
  const [editNotes, setEditNotes] = useState('');

  // Quick Payment / Change Order Modal State
  const [selectedContractForPayment, setSelectedContractForPayment] = useState<ContractorContract | null>(null);
  const [additionalPaymentAmount, setAdditionalPaymentAmount] = useState<number>(0);
  const [paymentNote, setPaymentNote] = useState('');

  const [selectedContractForChange, setSelectedContractForChange] = useState<ContractorContract | null>(null);
  const [changeOrderAmount, setChangeOrderAmount] = useState<number>(0);
  const [changeOrderReason, setChangeOrderReason] = useState('');
  const [changeOrderDate, setChangeOrderDate] = useState(new Date().toISOString().split('T')[0]);
  const [changeOrderApprovedBy, setChangeOrderApprovedBy] = useState('');

  // Form State for New Contract
  const [contractorName, setContractorName] = useState('');
  const [contractorContact, setContractorContact] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<TradeCategory>('שלד ובטונים');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [contractNumber, setContractNumber] = useState('');
  const [signedDate, setSignedDate] = useState(new Date().toISOString().split('T')[0]);
  const [originalAmount, setOriginalAmount] = useState<number>(0);
  const [approvedChangeOrders, setApprovedChangeOrders] = useState<number>(0);
  const [paidToDate, setPaidToDate] = useState<number>(0);
  const [retainagePercent, setRetainagePercent] = useState<number>(5);
  const [paymentTerms, setPaymentTerms] = useState('שוטף+60 מאישור חשבון');
  const [notes, setNotes] = useState('');

  const availableCategories = StorageService.getTradeCategories(project.id);

  const filteredContracts = contracts.filter((c) => {
    const matchesSearch =
      c.contractorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contractNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.contractorContact && c.contractorContact.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCat = categoryFilter === 'all' || c.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  // Calculate Totals
  const totalSigned = contracts.reduce((acc, c) => acc + (c.originalAmount || 0), 0);
  const totalChanges = contracts.reduce((acc, c) => acc + (c.approvedChangeOrders || 0), 0);
  const totalCommitted = totalSigned + totalChanges;
  const totalPaid = contracts.reduce((acc, c) => acc + (c.paidToDate || 0), 0);
  const totalRemaining = totalCommitted - totalPaid;

  const handleCreateContract = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCategory = isCustomCategory ? customCategoryInput.trim() : category;
    if (!contractorName.trim() || originalAmount <= 0 || !finalCategory) return;

    if (isCustomCategory) {
      StorageService.addCustomCategory(finalCategory);
    }

    onAddContract({
      projectId: project.id,
      contractorName: contractorName.trim(),
      contractorContact: contractorContact.trim(),
      phone: phone.trim(),
      category: finalCategory,
      contractNumber: contractNumber.trim() || `CNT-2026-${Math.floor(10 + Math.random() * 90)}`,
      signedDate,
      originalAmount: Number(originalAmount),
      approvedChangeOrders: Number(approvedChangeOrders) || 0,
      paidToDate: Number(paidToDate) || 0,
      retainagePercent: Number(retainagePercent) || 5,
      status: 'in_progress',
      paymentTerms: paymentTerms.trim() || 'שוטף+60',
      notes: notes.trim(),
    });

    // Reset Form
    setContractorName('');
    setContractorContact('');
    setPhone('');
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setOriginalAmount(0);
    setApprovedChangeOrders(0);
    setPaidToDate(0);
    setNotes('');
    setIsAddModalOpen(false);
  };

  const handleOpenEditModal = (contract: ContractorContract) => {
    setSelectedContractForEdit(contract);
    setEditContractorName(contract.contractorName);
    setEditContractorContact(contract.contractorContact || '');
    setEditPhone(contract.phone || '');
    if (availableCategories.includes(contract.category)) {
      setEditCategory(contract.category);
      setEditIsCustomCategory(false);
      setEditCustomCategoryInput('');
    } else {
      setEditIsCustomCategory(true);
      setEditCustomCategoryInput(contract.category);
    }
    setEditContractNumber(contract.contractNumber || '');
    setEditSignedDate(contract.signedDate || '');
    setEditOriginalAmount(contract.originalAmount || 0);
    setEditApprovedChangeOrders(contract.approvedChangeOrders || 0);
    setEditPaidToDate(contract.paidToDate || 0);
    setEditRetainagePercent(contract.retainagePercent || 5);
    setEditPaymentTerms(contract.paymentTerms || '');
    setEditStatus(contract.status || 'in_progress');
    setEditNotes(contract.notes || '');
  };

  const handleSaveEditedContract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContractForEdit || !editContractorName.trim()) return;

    const finalCategory = editIsCustomCategory ? editCustomCategoryInput.trim() : editCategory;
    if (!finalCategory) return;

    if (editIsCustomCategory) {
      StorageService.addCustomCategory(finalCategory);
    }

    const updated: ContractorContract = {
      ...selectedContractForEdit,
      contractorName: editContractorName.trim(),
      contractorContact: editContractorContact.trim(),
      phone: editPhone.trim(),
      category: finalCategory,
      contractNumber: editContractNumber.trim() || selectedContractForEdit.contractNumber,
      signedDate: editSignedDate,
      originalAmount: Number(editOriginalAmount) || 0,
      approvedChangeOrders: Number(editApprovedChangeOrders) || 0,
      paidToDate: Number(editPaidToDate) || 0,
      retainagePercent: Number(editRetainagePercent) || 5,
      status: editStatus,
      paymentTerms: editPaymentTerms.trim() || 'שוטף+60',
      notes: editNotes.trim(),
    };

    onUpdateContract(updated);
    setSelectedContractForEdit(null);
  };

  const handleConfirmPayment = () => {
    if (!selectedContractForPayment || additionalPaymentAmount <= 0) return;
    const updated: ContractorContract = {
      ...selectedContractForPayment,
      paidToDate: (selectedContractForPayment.paidToDate || 0) + Number(additionalPaymentAmount),
      notes: paymentNote
        ? `${selectedContractForPayment.notes ? selectedContractForPayment.notes + ' | ' : ''}תשלום נוסף של ${formatCurrency(additionalPaymentAmount)}: ${paymentNote}`
        : selectedContractForPayment.notes,
    };
    onUpdateContract(updated);
    setSelectedContractForPayment(null);
    setAdditionalPaymentAmount(0);
    setPaymentNote('');
  };

  const handleConfirmChangeOrder = () => {
    if (!selectedContractForChange || changeOrderAmount === 0) return;

    const newCO: ContractChangeOrder = {
      id: `co-${Date.now()}`,
      amount: Number(changeOrderAmount),
      reason: changeOrderReason.trim() || 'חריגה / תוספת מאושרת',
      date: changeOrderDate || new Date().toISOString().split('T')[0],
      approvedBy: changeOrderApprovedBy.trim() || undefined,
    };

    const existingCOs = selectedContractForChange.changeOrders || [];
    const updatedCOs = [...existingCOs, newCO];
    const totalApprovedChanges = updatedCOs.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    const updated: ContractorContract = {
      ...selectedContractForChange,
      approvedChangeOrders: totalApprovedChanges,
      changeOrders: updatedCOs,
    };

    onUpdateContract(updated);
    setSelectedContractForChange(null);
    setChangeOrderAmount(0);
    setChangeOrderReason('');
    setChangeOrderApprovedBy('');
    setChangeOrderDate(new Date().toISOString().split('T')[0]);
  };

  const handleDeleteChangeOrder = (contract: ContractorContract, changeOrderId: string) => {
    const existingCOs = contract.changeOrders || [];
    const updatedCOs = existingCOs.filter((co) => co.id !== changeOrderId);
    const totalApprovedChanges = updatedCOs.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    const updated: ContractorContract = {
      ...contract,
      approvedChangeOrders: totalApprovedChanges,
      changeOrders: updatedCOs,
    };

    onUpdateContract(updated);
  };

  return (
    <div className="space-y-6">
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>חוזים סגורים ועלויות עבודות</span>
            <span className="text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
              {contracts.length} חוזים חתומים
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded border font-medium ${
                isVatIncluded
                  ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              }`}
            >
              {isVatIncluded ? `הסכומים מוזנים כולל מע״מ (${vatRate}%)` : `הסכומים מוזנים לפני מע״מ (${vatRate}%)`}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב אחר הסכמים סגורים מול קבלני ביצוע, שורות חריגות מאושרות, תשלומי חשבונות חלקיים וערבויות.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          הוסף חוזה סגור חדש
        </button>
      </div>

      {/* Financial Metrics Summary with full VAT Breakdown */}
      {(() => {
        const signedVat = getVatBreakdown(totalSigned);
        const changesVat = getVatBreakdown(totalChanges);
        const paidVat = getVatBreakdown(totalPaid);
        const remainingVat = getVatBreakdown(totalRemaining);

        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs text-slate-400 mb-1">סה״כ סכום חוזים מקורי</div>
              <div className="text-2xl font-bold font-mono text-white tracking-tight">
                {formatCurrency(totalSigned)}
              </div>
              <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap gap-x-1.5">
                <span>לפני: <strong className="text-slate-200">{formatCurrency(signedVat.net)}</strong></span>
                <span>·</span>
                <span>מע״מ: <strong className="text-amber-400">{formatCurrency(signedVat.vat)}</strong></span>
                <span>·</span>
                <span>כולל: <strong className="text-emerald-400">{formatCurrency(signedVat.gross)}</strong></span>
              </div>
              <div className="text-xs text-slate-500 mt-2">{contracts.length} הסכמים חתומים</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs text-slate-400 mb-1">חריגות ותוספות מאושרות</div>
              <div className="text-2xl font-bold font-mono text-amber-400 tracking-tight">
                +{formatCurrency(totalChanges)}
              </div>
              <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap gap-x-1.5">
                <span>לפני: <strong className="text-slate-200">{formatCurrency(changesVat.net)}</strong></span>
                <span>·</span>
                <span>מע״מ: <strong className="text-amber-400">{formatCurrency(changesVat.vat)}</strong></span>
                <span>·</span>
                <span>כולל: <strong className="text-emerald-400">{formatCurrency(changesVat.gross)}</strong></span>
              </div>
              <div className="text-xs text-slate-500 mt-2">
                סה״כ התחייבות: <span className="font-mono text-slate-300 font-semibold">{formatCurrency(totalCommitted)}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs text-slate-400 mb-1">שולם בפועל לקבלנים</div>
              <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
                {formatCurrency(totalPaid)}
              </div>
              <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap gap-x-1.5">
                <span>לפני: <strong className="text-slate-200">{formatCurrency(paidVat.net)}</strong></span>
                <span>·</span>
                <span>מע״מ: <strong className="text-amber-400">{formatCurrency(paidVat.vat)}</strong></span>
                <span>·</span>
                <span>כולל: <strong className="text-emerald-400">{formatCurrency(paidVat.gross)}</strong></span>
              </div>
              <div className="text-xs text-slate-500 mt-2">
                {totalCommitted > 0 ? Math.round((totalPaid / totalCommitted) * 100) : 0}% מההתחייבות שולם
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs text-slate-400 mb-1">יתרה פתוחה לתשלום</div>
              <div className="text-2xl font-bold font-mono text-blue-400 tracking-tight">
                {formatCurrency(totalRemaining)}
              </div>
              <div className="text-[10px] font-mono text-slate-400 mt-1 flex flex-wrap gap-x-1.5">
                <span>לפני: <strong className="text-slate-200">{formatCurrency(remainingVat.net)}</strong></span>
                <span>·</span>
                <span>מע״מ: <strong className="text-amber-400">{formatCurrency(remainingVat.vat)}</strong></span>
                <span>·</span>
                <span>כולל: <strong className="text-emerald-400">{formatCurrency(remainingVat.gross)}</strong></span>
              </div>
              <div className="text-xs text-slate-500 mt-2">חשבונות עתידיים עד גמר עבודות</div>
            </div>
          </div>
        );
      })()}

      {/* Filter and Search Bar with View Mode Switch */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="חפש לפי שם קבלן, מספר חוזה או איש קשר..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                viewMode === 'table'
                  ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="תצוגת שורות טבלה של כל החוזים ושורות החריגות"
            >
              <List className="w-3.5 h-3.5" />
              <span>שורות כל החוזים</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                viewMode === 'cards'
                  ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="תצוגת כרטיסים מורחבים"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>כרטיסים</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">סינון ענף:</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-400"
            >
              <option value="all">כל הענפים ({contracts.length})</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Contracts View (Table Rows or Cards) */}
      {filteredContracts.length === 0 ? (
        <div className="py-12 text-center text-slate-400 bg-slate-900 border border-slate-800 rounded-xl">
          <FileCheck2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-medium">לא נמצאו חוזים סגורים התואמים לחיפוש.</p>
          <p className="text-xs text-slate-500 mt-1">לחץ על ״הוסף חוזה סגור חדש״ כדי להזין הסכם קבלן.</p>
        </div>
      ) : viewMode === 'table' ? (
        /* Table View: Full Rows of Contracts with Sub-Rows for Change Orders */
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-950/70 text-slate-400 border-b border-slate-800 font-semibold">
                <tr>
                  <th className="py-3 px-4 sticky right-0 z-10 bg-slate-950">מספר חוזה</th>
                  <th className="py-3 px-4">קבלן ואיש קשר</th>
                  <th className="py-3 px-4">ענף</th>
                  <th className="py-3 px-3">נחתם</th>
                  <th className="py-3 px-4 text-left">חוזה בסיס ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'})</th>
                  <th className="py-3 px-4 text-left">חריגות (+₪)</th>
                  <th className="py-3 px-4 text-left">סה״כ התחייבות</th>
                  <th className="py-3 px-4 text-left">שולם בפועל</th>
                  <th className="py-3 px-4 text-left">יתרה לתשלום</th>
                  <th className="py-3 px-4 text-center">פעולות</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredContracts.map((contract) => {
                  const committed = (contract.originalAmount || 0) + (contract.approvedChangeOrders || 0);
                  const paid = contract.paidToDate || 0;
                  const remaining = committed - paid;
                  const origVat = getVatBreakdown(contract.originalAmount);
                  const changesVat = getVatBreakdown(contract.approvedChangeOrders);
                  const committedVat = getVatBreakdown(committed);
                  const cos = contract.changeOrders || [];

                  return (
                    <React.Fragment key={contract.id}>
                      <tr className="hover:bg-slate-800/40 transition-colors group">
                        <td className="py-3 px-4 font-mono font-bold text-amber-400 sticky right-0 z-10 bg-slate-900">
                          {contract.contractNumber}
                        </td>
                        <td className="py-3 px-4 font-medium text-white">
                          <div className="font-bold">{contract.contractorName}</div>
                          {contract.contractorContact && (
                            <div className="text-[11px] text-slate-400 font-normal">
                              {contract.contractorContact} {contract.phone ? `· ${contract.phone}` : ''}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-300 font-medium">
                          {contract.category}
                        </td>
                        <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                          {formatDate(contract.signedDate)}
                        </td>
                        <td className="py-3 px-4 font-mono text-left font-bold text-slate-100">
                          <div>{formatCurrency(contract.originalAmount)}</div>
                          <div className="text-[10px] text-slate-400 font-normal">
                            לפני: {formatCurrency(origVat.net)} | מע״מ: {formatCurrency(origVat.vat)}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-left font-bold text-amber-400">
                          {contract.approvedChangeOrders > 0 ? (
                            <span>+{formatCurrency(contract.approvedChangeOrders)}</span>
                          ) : (
                            <span className="text-slate-600 font-normal">-</span>
                          )}
                          {cos.length > 0 && (
                            <div className="text-[10px] text-amber-400/80 font-normal">
                              {cos.length} שורות חריגה
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-left font-bold text-white">
                          <div>{formatCurrency(committed)}</div>
                          <div className="text-[10px] text-emerald-400 font-normal">
                            כולל מע״מ: {formatCurrency(committedVat.gross)}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-left font-semibold text-emerald-400">
                          {formatCurrency(paid)}
                        </td>
                        <td className="py-3 px-4 font-mono text-left font-semibold text-blue-400">
                          {formatCurrency(remaining)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setSelectedContractForChange(contract)}
                              className="px-2 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-[11px] font-medium transition-colors"
                              title="הוסף שורת חריגה מאושרת לחוזה זה"
                            >
                              + חריגה
                            </button>
                            <button
                              onClick={() => setSelectedContractForPayment(contract)}
                              className="px-2 py-1 rounded bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-300 border border-emerald-500/30 text-[11px] font-medium transition-colors"
                              title="הזן תשלום חשבון"
                            >
                              תשלום
                            </button>
                            <button
                              onClick={() => handleOpenEditModal(contract)}
                              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-amber-400 transition-colors"
                              title="ערוך חוזה"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onDeleteContract(contract.id)}
                              className="p-1 rounded hover:bg-slate-800 text-slate-500 hover:text-rose-400 transition-colors"
                              title="מחק חוזה"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Sub-rows for each approved change order under this contract */}
                      {cos.map((co, idx) => {
                        const coVat = getVatBreakdown(co.amount);
                        return (
                          <tr
                            key={co.id || idx}
                            className="bg-amber-950/15 border-b border-amber-900/30 text-xs font-mono hover:bg-amber-950/25 transition-colors"
                          >
                            <td className="py-2 px-4 text-amber-400 font-bold text-center">
                              ↳ חריגה #{idx + 1}
                            </td>
                            <td colSpan={2} className="py-2 px-4 font-sans text-slate-200">
                              <span className="font-semibold text-white">{co.reason}</span>
                              {co.approvedBy && (
                                <span className="text-[10px] text-slate-400 font-sans mr-2 bg-slate-800/80 px-1.5 py-0.5 rounded">
                                  אושר ע״י: {co.approvedBy}
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-slate-400 text-[11px]">
                              {formatDate(co.date)}
                            </td>
                            <td className="py-2 px-4 text-slate-500 text-left">-</td>
                            <td className="py-2 px-4 font-bold text-amber-400 text-left">
                              +{formatCurrency(co.amount)}
                            </td>
                            <td colSpan={3} className="py-2 px-4 text-left text-[11px] text-slate-400">
                              לפני מע״מ: <strong className="text-slate-200">{formatCurrency(coVat.net)}</strong> · מע״מ ({vatRate}%): <strong className="text-amber-400">{formatCurrency(coVat.vat)}</strong> · כולל מע״מ: <strong className="text-emerald-400">{formatCurrency(coVat.gross)}</strong>
                            </td>
                            <td className="py-2 px-4 text-center">
                              <button
                                onClick={() => handleDeleteChangeOrder(contract, co.id)}
                                className="text-slate-500 hover:text-rose-400 p-1 transition-colors text-xs"
                                title="מחק שורת חריגה זו"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Cards View */
        <div className="space-y-4">
          {filteredContracts.map((contract) => {
            const committed = (contract.originalAmount || 0) + (contract.approvedChangeOrders || 0);
            const paid = contract.paidToDate || 0;
            const remaining = committed - paid;
            const paidPercent = committed > 0 ? Math.min(100, Math.round((paid / committed) * 100)) : 0;
            const origVat = getVatBreakdown(contract.originalAmount);
            const changesVat = getVatBreakdown(contract.approvedChangeOrders);
            const paidVat = getVatBreakdown(paid);
            const remVat = getVatBreakdown(remaining);

            return (
              <div
                key={contract.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-5 transition-all space-y-4"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                        {contract.contractNumber}
                      </span>
                      <span className="text-xs text-amber-400 font-medium">
                        {contract.category}
                      </span>
                      <span className="text-slate-600">·</span>
                      <span className="text-xs text-slate-400">
                        נחתם: {formatDate(contract.signedDate)}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                      {contract.contractorName}
                    </h3>

                    {contract.contractorContact && (
                      <div className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                        <span>איש קשר: {contract.contractorContact}</span>
                        {contract.phone && (
                          <a
                            href={`tel:${contract.phone}`}
                            className="text-amber-400 hover:underline flex items-center gap-1 font-mono"
                          >
                            <Phone className="w-3 h-3" />
                            {contract.phone}
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Quick Action Buttons */}
                  <div className="flex items-center gap-2 self-end sm:self-start">
                    <button
                      onClick={() => setSelectedContractForPayment(contract)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      הזן תשלום חשבון
                    </button>
                    <button
                      onClick={() => setSelectedContractForChange(contract)}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      הזן חריגה / שינוי
                    </button>
                    <button
                      onClick={() => handleOpenEditModal(contract)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
                      title="ערוך את כל פרטי החוזה"
                    >
                      <Pencil className="w-3.5 h-3.5 text-amber-400" />
                      ערוך חוזה
                    </button>
                    <button
                      onClick={() => onDeleteContract(contract.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors text-xs"
                      title="מחק חוזה"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Financial breakdown mini-grid with VAT Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950/50 p-3.5 rounded-lg border border-slate-800/80 text-xs">
                  <div>
                    <span className="text-slate-500 block">סכום חוזה מקורי ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'})</span>
                    <span className="text-sm font-bold font-mono text-slate-200 mt-0.5 block">
                      {formatCurrency(contract.originalAmount)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                      לפני: {formatCurrency(origVat.net)} | מע״מ: {formatCurrency(origVat.vat)}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 block">חריגות מאושרות</span>
                    <span className="text-sm font-bold font-mono text-amber-400 mt-0.5 block">
                      {contract.approvedChangeOrders > 0 ? `+${formatCurrency(contract.approvedChangeOrders)}` : 'אין חריגות'}
                    </span>
                    {contract.approvedChangeOrders > 0 && (
                      <span className="text-[10px] text-amber-400/80 font-mono block mt-0.5">
                        לפני: {formatCurrency(changesVat.net)} | מע״מ: {formatCurrency(changesVat.vat)}
                      </span>
                    )}
                  </div>

                  <div>
                    <span className="text-slate-500 block">שולם בפועל</span>
                    <span className="text-sm font-bold font-mono text-emerald-400 mt-0.5 block">
                      {formatCurrency(paid)}
                    </span>
                    <span className="text-[10px] text-emerald-400/80 font-mono block mt-0.5">
                      לפני: {formatCurrency(paidVat.net)} | מע״מ: {formatCurrency(paidVat.vat)}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 block">יתרה לתשלום</span>
                    <span className="text-sm font-bold font-mono text-white mt-0.5 block">
                      {formatCurrency(remaining)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                      כולל: {formatCurrency(remVat.gross)}
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>ביצוע תשלומים: {paidPercent}% מתוך ההתחייבות</span>
                    <span>תנאי תשלום: {contract.paymentTerms} (עיכבון ערבות: {contract.retainagePercent}%)</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-400 h-full rounded-full transition-all duration-300"
                      style={{ width: `${paidPercent}%` }}
                    />
                  </div>
                </div>

                {contract.notes && (
                  <p className="text-xs text-slate-400 bg-slate-800/30 p-2.5 rounded-lg">
                    <span className="text-slate-500 font-semibold">סטטוס והערות פיקוח: </span>
                    {contract.notes}
                  </p>
                )}

                {/* Approved Variations & Change Orders Breakdown Section */}
                <div className="border-t border-slate-800/80 pt-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                        פירוט חריגות ותוספות מאושרות לחוזה
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded font-mono bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        {contract.changeOrders && contract.changeOrders.length > 0
                          ? `${contract.changeOrders.length} חריגות (סה״כ ${formatCurrency(contract.approvedChangeOrders)})`
                          : contract.approvedChangeOrders > 0
                          ? `סה״כ ${formatCurrency(contract.approvedChangeOrders)}`
                          : 'ללא חריגות'}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedContractForChange(contract);
                        setChangeOrderAmount(0);
                        setChangeOrderReason('');
                        setChangeOrderApprovedBy('');
                        setChangeOrderDate(new Date().toISOString().split('T')[0]);
                      }}
                      className="text-amber-400 hover:text-amber-300 text-xs font-medium flex items-center gap-1 hover:underline"
                    >
                      <Plus className="w-3 h-3" />
                      הוסף חריגה מאושרת
                    </button>
                  </div>

                  {/* List of individual change orders */}
                  {contract.changeOrders && contract.changeOrders.length > 0 ? (
                    <div className="bg-slate-950/60 rounded-lg border border-slate-800/80 divide-y divide-slate-800/60 overflow-hidden">
                      {contract.changeOrders.map((co, index) => {
                        const coVat = getVatBreakdown(co.amount);
                        return (
                          <div
                            key={co.id || index}
                            className="p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-slate-800/30 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 flex-1 min-w-0 flex-wrap">
                              <span className="text-slate-500 font-mono text-[11px] shrink-0">
                                #{index + 1}
                              </span>
                              <span className="text-slate-400 font-mono text-[11px] shrink-0 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                                {formatDate(co.date)}
                              </span>
                              <span className="text-slate-200 font-medium truncate" title={co.reason}>
                                {co.reason}
                              </span>
                              {co.approvedBy && (
                                <span className="text-[10px] text-slate-400 bg-slate-800/80 px-1.5 py-0.5 rounded shrink-0">
                                  אושר ע״י: {co.approvedBy}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="font-mono font-bold text-amber-400 text-sm">
                                +{formatCurrency(co.amount)}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                (לפני: {formatCurrency(coVat.net)} | מע״מ: {formatCurrency(coVat.vat)} | כולל: {formatCurrency(coVat.gross)})
                              </span>
                              <button
                                onClick={() => handleDeleteChangeOrder(contract, co.id)}
                                className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                                title="מחק חריגה זו מהחוזה"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : contract.approvedChangeOrders > 0 ? (
                    <div className="p-2.5 bg-slate-950/40 rounded-lg border border-slate-800/60 text-xs flex items-center justify-between">
                      <span className="text-slate-400">
                        סכום חריגות קיים: <span className="font-semibold text-amber-300 font-mono">+{formatCurrency(contract.approvedChangeOrders)}</span> (לחץ על &quot;הוסף חריגה מאושרת&quot; להזנת פירוט שורות).
                      </span>
                    </div>
                  ) : (
                    <div className="p-2 bg-slate-950/30 rounded-lg border border-dashed border-slate-800/60 text-slate-500 text-[11px] flex items-center justify-between">
                      <span>טרם נרשמו חריגות מאושרות לחוזה זה.</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Record Payment Modal */}
      {selectedContractForPayment && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-xl p-4 sm:p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base">הזנת תשלום חשבון לקבלן</h3>
                <p className="text-xs text-slate-400">{selectedContractForPayment.contractorName}</p>
              </div>
              <button
                onClick={() => setSelectedContractForPayment(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs space-y-3">
              <div className="p-3 bg-slate-950 rounded-lg space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>סך חוזה כולל:</span>
                  <span className="font-mono text-white">
                    {formatCurrency(
                      (selectedContractForPayment.originalAmount || 0) +
                        (selectedContractForPayment.approvedChangeOrders || 0)
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>שולם עד כה:</span>
                  <span className="font-mono text-emerald-400">
                    {formatCurrency(selectedContractForPayment.paidToDate)}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">סכום התשלום החדש (₪) *</label>
                <input
                  type="number"
                  min="1"
                  placeholder="לדוגמה: 250000"
                  value={additionalPaymentAmount || ''}
                  onChange={(e) => setAdditionalPaymentAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">מספר חשבון חלקי / הערות</label>
                <input
                  type="text"
                  placeholder="למשל: חשבון חלקי מס׳ 4 בגין יציקת קומה 3"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedContractForPayment(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  ביטול
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPayment}
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold"
                >
                  אשר תשלום
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Record Change Order Modal */}
      {selectedContractForChange && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-xl p-4 sm:p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base">הזנת חריגה / תוספת מאושרת לחוזה</h3>
                <p className="text-xs text-slate-400">{selectedContractForChange.contractorName}</p>
              </div>
              <button
                onClick={() => setSelectedContractForChange(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">
                    סכום חריגה / תוספת ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="לדוגמה: 45000"
                    value={changeOrderAmount || ''}
                    onChange={(e) => setChangeOrderAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">תאריך אישור השינוי *</label>
                  <input
                    type="date"
                    required
                    value={changeOrderDate}
                    onChange={(e) => setChangeOrderDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {changeOrderAmount > 0 && (() => {
                const vb = calculateVat(changeOrderAmount, isVatIncluded, vatRate);
                return (
                  <div className="p-2.5 bg-slate-950/70 rounded-lg border border-amber-500/30 grid grid-cols-3 gap-2 text-center text-xs">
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
                <label className="block text-slate-300 mb-1">נימוק / תיאור מפורט של החריגה *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="לדוגמה: הגדלת קוטר זיון ברזל עקב הנחיות מהנדס קונסטרוקציה"
                  value={changeOrderReason}
                  onChange={(e) => setChangeOrderReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">אושר ע״י (אופציונלי)</label>
                <input
                  type="text"
                  placeholder="למשל: מהנדס קונסטרוקציה / מפקח צמוד / מזמין"
                  value={changeOrderApprovedBy}
                  onChange={(e) => setChangeOrderApprovedBy(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedContractForChange(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-750"
                >
                  ביטול
                </button>
                <button
                  type="button"
                  onClick={handleConfirmChangeOrder}
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold shadow-sm"
                >
                  אשר והוסף חריגה לחוזה
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Contract Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-4 sm:p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                הזנת חוזה סגור עם קבלן
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateContract} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם חברת הקבלן *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: סולל ובונה תשתיות בע״מ"
                  value={contractorName}
                  onChange={(e) => setContractorName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300">ענף / תחום ביצוע *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomCategory(!isCustomCategory);
                        if (!isCustomCategory) {
                          setCustomCategoryInput('');
                        }
                      }}
                      className="text-[11px] text-amber-400 hover:text-amber-300 underline font-medium"
                    >
                      {isCustomCategory ? 'בחר מרשימה' : '+ הקלד ידנית'}
                    </button>
                  </div>
                  {isCustomCategory ? (
                    <input
                      type="text"
                      required
                      placeholder="הזן ענף (למשל: חיפוי HPL, בית חכם)"
                      value={customCategoryInput}
                      onChange={(e) => setCustomCategoryInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-amber-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  ) : (
                    <select
                      value={category}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setIsCustomCategory(true);
                          setCustomCategoryInput('');
                        } else {
                          setCategory(e.target.value as TradeCategory);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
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
                  <label className="block text-slate-300 mb-1">מספר חוזה</label>
                  <input
                    type="text"
                    placeholder="למשל: CNT-2026-08"
                    value={contractNumber}
                    onChange={(e) => setContractNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">איש קשר קבלן</label>
                  <input
                    type="text"
                    placeholder="שם מנהל עבודה / מנכ״ל"
                    value={contractorContact}
                    onChange={(e) => setContractorContact(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">טלפון נייד</label>
                  <input
                    type="text"
                    placeholder="05X-XXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">
                    סכום חוזה מקורי ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="לדוגמה: 1500000"
                    value={originalAmount || ''}
                    onChange={(e) => setOriginalAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">
                    שולם עד כה ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'})
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={paidToDate || ''}
                    onChange={(e) => setPaidToDate(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {originalAmount > 0 && (() => {
                const vb = calculateVat(originalAmount, isVatIncluded, vatRate);
                return (
                  <div className="p-2.5 bg-slate-950/70 rounded-lg border border-slate-700/60 grid grid-cols-3 gap-2 text-center text-xs">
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
                  <label className="block text-slate-300 mb-1">תאריך חתימת חוזה</label>
                  <input
                    type="date"
                    value={signedDate}
                    onChange={(e) => setSignedDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">אחוז עיכבון / ערבות (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={retainagePercent}
                    onChange={(e) => setRetainagePercent(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">תנאי תשלום</label>
                <input
                  type="text"
                  placeholder="שוטף+60 מאישור חשבון פיקוח"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות ודגשים</label>
                <textarea
                  rows={2}
                  placeholder="תנאים מיוחדים, לוחות זמנים, שלבי מסירה..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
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
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
                >
                  שמור חוזה סגור
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Contract Modal */}
      {selectedContractForEdit && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-4 sm:p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Pencil className="w-4 h-4 text-amber-400" />
                עריכת פרטי חוזה - {selectedContractForEdit.contractorName}
              </h3>
              <button
                onClick={() => setSelectedContractForEdit(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedContract} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם חברת הקבלן *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: סולל ובונה תשתיות בע״מ"
                  value={editContractorName}
                  onChange={(e) => setEditContractorName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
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
                      className="text-[11px] text-amber-400 hover:text-amber-300 underline font-medium"
                    >
                      {editIsCustomCategory ? 'בחר מרשימה' : '+ הקלד ידנית'}
                    </button>
                  </div>
                  {editIsCustomCategory ? (
                    <input
                      type="text"
                      required
                      placeholder="הזן ענף (למשל: חיפוי HPL, בית חכם)"
                      value={editCustomCategoryInput}
                      onChange={(e) => setEditCustomCategoryInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-amber-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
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
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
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
                  <label className="block text-slate-300 mb-1">מספר חוזה</label>
                  <input
                    type="text"
                    placeholder="למשל: CNT-2026-08"
                    value={editContractNumber}
                    onChange={(e) => setEditContractNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">איש קשר קבלן</label>
                  <input
                    type="text"
                    placeholder="שם מנהל עבודה / מנכ״ל"
                    value={editContractorContact}
                    onChange={(e) => setEditContractorContact(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">טלפון נייד</label>
                  <input
                    type="text"
                    placeholder="05X-XXXXXXX"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">
                    חוזה מקורי ({isVatIncluded ? 'כולל מע״מ' : 'לפני מע״מ'}) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={editOriginalAmount || ''}
                    onChange={(e) => setEditOriginalAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">
                    חריגות ({isVatIncluded ? 'כולל' : 'לפני'})
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editApprovedChangeOrders || ''}
                    onChange={(e) => setEditApprovedChangeOrders(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">
                    שולם ({isVatIncluded ? 'כולל' : 'לפני'})
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editPaidToDate || ''}
                    onChange={(e) => setEditPaidToDate(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {editOriginalAmount > 0 && (() => {
                const totalGrossOrNet = editOriginalAmount + (editApprovedChangeOrders || 0);
                const vb = calculateVat(totalGrossOrNet, isVatIncluded, vatRate);
                return (
                  <div className="p-2.5 bg-slate-950/70 rounded-lg border border-slate-700/60 grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">סה״כ חוזה לפני מע״מ</span>
                      <span className="font-mono text-slate-200 font-bold">{formatCurrency(vb.net)}</span>
                    </div>
                    <div>
                      <span className="text-amber-400 block text-[10px]">מע״מ ({vatRate}%)</span>
                      <span className="font-mono text-amber-300 font-bold">{formatCurrency(vb.vat)}</span>
                    </div>
                    <div>
                      <span className="text-emerald-400 block text-[10px]">סה״כ חוזה כולל מע״מ</span>
                      <span className="font-mono text-emerald-300 font-bold">{formatCurrency(vb.gross)}</span>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">תאריך חתימה</label>
                  <input
                    type="date"
                    value={editSignedDate}
                    onChange={(e) => setEditSignedDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">עיכבון / ערבות (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={editRetainagePercent}
                    onChange={(e) => setEditRetainagePercent(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">סטטוס חוזה</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as ContractStatus)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="signed">נחתם (טרם החל)</option>
                    <option value="in_progress">בביצוע פעיל באתר</option>
                    <option value="completed">הושלם ומסר עבודה</option>
                    <option value="on_hold">מושהה / בהקפאה</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">תנאי תשלום</label>
                <input
                  type="text"
                  placeholder="שוטף+60 מאישור חשבון פיקוח"
                  value={editPaymentTerms}
                  onChange={(e) => setEditPaymentTerms(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות ודגשים</label>
                <textarea
                  rows={2}
                  placeholder="תנאים מיוחדים, לוחות זמנים, שלבי מסירה..."
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedContractForEdit(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold transition-colors shadow-sm"
                >
                  שמור שינויים בחוזה
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
