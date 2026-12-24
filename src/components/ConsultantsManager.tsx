import React, { useState } from 'react';
import {
  Users2,
  Plus,
  Search,
  Phone,
  Mail,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X,
  Building,
  Check,
} from 'lucide-react';
import { PlannerConsultant, Project, ConsultantRole, ConsultantStatus } from '../types';
import { StorageService } from '../services/storageService';
import { formatCurrency } from '../utils/formatters';

interface ConsultantsManagerProps {
  project: Project;
  consultants: PlannerConsultant[];
  onAddConsultant: (consultant: Omit<PlannerConsultant, 'id' | 'createdAt'>) => void;
  onUpdateConsultant: (consultant: PlannerConsultant) => void;
  onDeleteConsultant: (id: string) => void;
}

const ALL_ROLES: ConsultantRole[] = [
  'אדריכל ראשי',
  'מהנדס קונסטרוקציה',
  'יועץ קרקע וביסוס',
  'יועץ אינסטלציה וסניטריה',
  'יועץ חשמל ותאורה',
  'יועץ מיזוג אוויר (יועץ תרמי)',
  'יועץ בטיחות ואש',
  'מודד מוסמך',
  'יועץ אקוסטיקה',
  'אדריכל נוף ופיתוח',
  'יועץ נגישות',
  'יועץ אלומיניום וחיפויים',
  'יועץ איטום',
  'מפקח בנייה צמוד',
  'מעבדה לבדיקות בטון וחומרים',
];

export const ConsultantsManager: React.FC<ConsultantsManagerProps> = ({
  project,
  consultants,
  onAddConsultant,
  onUpdateConsultant,
  onDeleteConsultant,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'hired' | 'missing' | 'negotiation'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [role, setRole] = useState<ConsultantRole>('אדריכל ראשי');
  const [isCustomRole, setIsCustomRole] = useState(false);
  const [customRoleInput, setCustomRoleInput] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<ConsultantStatus>('hired');
  const [agreedFee, setAgreedFee] = useState<number>(0);
  const [paidFee, setPaidFee] = useState<number>(0);
  const [scopeDescription, setScopeDescription] = useState('');
  const [pendingDeliverables, setPendingDeliverables] = useState('');
  const [notes, setNotes] = useState('');

  const availableRoles = StorageService.getConsultantRoles(project.id);

  const hiredCount = consultants.filter((c) => c.status === 'hired').length;
  const missingCount = consultants.filter((c) => c.status === 'missing_to_hire').length;
  const negotiationCount = consultants.filter((c) => c.status === 'in_negotiation').length;

  const totalFees = consultants.reduce((acc, c) => acc + (c.agreedFee || 0), 0);
  const totalPaid = consultants.reduce((acc, c) => acc + (c.paidFee || 0), 0);

  const filteredConsultants = consultants.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.company && c.company.toLowerCase().includes(searchTerm.toLowerCase()));

    let matchesStatus = true;
    if (statusFilter === 'hired') matchesStatus = c.status === 'hired';
    if (statusFilter === 'missing') matchesStatus = c.status === 'missing_to_hire';
    if (statusFilter === 'negotiation') matchesStatus = c.status === 'in_negotiation';

    return matchesSearch && matchesStatus;
  });

  const handleCreateConsultant = (e: React.FormEvent) => {
    e.preventDefault();
    const finalRole = isCustomRole ? customRoleInput.trim() : role;
    if (!name.trim() || !finalRole) return;

    if (isCustomRole) {
      StorageService.addCustomRole(finalRole);
    }

    onAddConsultant({
      projectId: project.id,
      name: name.trim(),
      role: finalRole,
      company: company.trim(),
      phone: phone.trim(),
      email: email.trim(),
      status,
      agreedFee: Number(agreedFee) || 0,
      paidFee: Number(paidFee) || 0,
      scopeDescription: scopeDescription.trim() || 'ייעוץ ותכנון הנדסי',
      pendingDeliverables: pendingDeliverables.trim(),
      notes: notes.trim(),
    });

    // Reset Form
    setName('');
    setIsCustomRole(false);
    setCustomRoleInput('');
    setCompany('');
    setPhone('');
    setEmail('');
    setAgreedFee(0);
    setPaidFee(0);
    setScopeDescription('');
    setPendingDeliverables('');
    setNotes('');
    setIsAddModalOpen(false);
  };

  const handleToggleStatus = (consultant: PlannerConsultant) => {
    if (consultant.status !== 'hired') {
      onUpdateConsultant({
        ...consultant,
        status: 'hired',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>מתכננים ויועצים</span>
            <span className="text-xs text-slate-400 font-normal">
              (איזה מתכננים יש ואיזה עוד צריך לסגור)
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב אחר צוות המתכננים הסגור מול יועצים הדרושים לסגירה בדחיפות (שכ״ט, סטטוס ומסירות).
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          הוסף מתכנן / יועץ
        </button>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => setStatusFilter('hired')}
          className={`p-4 rounded-xl cursor-pointer transition-all border ${
            statusFilter === 'hired'
              ? 'bg-emerald-950/20 border-emerald-500/40'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>מתכננים סגורים (יש בצוות)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
            {hiredCount} יועצים
          </div>
          <div className="text-xs text-slate-500 mt-1">
            הסכמים סגורים, מלווים את הפרויקט והאתר
          </div>
        </div>

        <div
          onClick={() => setStatusFilter('missing')}
          className={`p-4 rounded-xl cursor-pointer transition-all border ${
            statusFilter === 'missing'
              ? 'bg-rose-950/20 border-rose-500/40'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>יועצים שצריך לסגור בדחיפות!</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400 tracking-tight">
            {missingCount} חסרים לסגירה
          </div>
          <div className="text-xs text-rose-400/80 mt-1">
            תחומים ללא יועץ סגור הנדרשים לשלב הקרוב
          </div>
        </div>

        <div
          onClick={() => setStatusFilter('negotiation')}
          className={`p-4 rounded-xl cursor-pointer transition-all border ${
            statusFilter === 'negotiation'
              ? 'bg-amber-950/20 border-amber-500/40'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>במשא ומתן / הצעות מחיר</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 tracking-tight">
            {negotiationCount} בהליך סגירה
          </div>
          <div className="text-xs text-slate-500 mt-1">
            בדיקת הצעות שכ״ט טרם חתימת הסכם
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="חפש לפי שם מתכנן, תחום או משרד..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
          />
        </div>

        {/* Segmented Filter */}
        <div className="flex items-center gap-1 p-1 bg-slate-950/60 rounded-lg border border-slate-800">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              statusFilter === 'all' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            כל הצוות ({consultants.length})
          </button>
          <button
            onClick={() => setStatusFilter('hired')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              statusFilter === 'hired' ? 'bg-slate-800 text-emerald-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            סגורים ({hiredCount})
          </button>
          <button
            onClick={() => setStatusFilter('missing')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              statusFilter === 'missing' ? 'bg-slate-800 text-rose-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            חסרים לסגירה ({missingCount})
          </button>
          <button
            onClick={() => setStatusFilter('negotiation')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              statusFilter === 'negotiation' ? 'bg-slate-800 text-amber-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            במשא ומתן ({negotiationCount})
          </button>
        </div>
      </div>

      {/* Consultants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredConsultants.length === 0 ? (
          <div className="col-span-2 py-12 text-center text-slate-400 bg-slate-900 border border-slate-800 rounded-xl">
            <Users2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-medium">לא נמצאו יועצים התואמים לחיפוש.</p>
          </div>
        ) : (
          filteredConsultants.map((c) => {
            const isHired = c.status === 'hired';
            const isMissing = c.status === 'missing_to_hire';
            const isNegotiation = c.status === 'in_negotiation';

            return (
              <div
                key={c.id}
                className={`p-5 rounded-xl border transition-all flex flex-col justify-between ${
                  isMissing
                    ? 'bg-rose-950/20 border-rose-700/40 hover:border-rose-600'
                    : isNegotiation
                    ? 'bg-amber-950/20 border-amber-800/40 hover:border-amber-600'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  {/* Status header */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-amber-400">
                      {c.role}
                    </span>

                    {isHired && (
                      <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        סגור ומלווה
                      </span>
                    )}
                    {isMissing && (
                      <span className="text-xs px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1 font-semibold">
                        <AlertTriangle className="w-3 h-3" />
                        נדרש לסגור בדחיפות!
                      </span>
                    )}
                    {isNegotiation && (
                      <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1 font-semibold">
                        <Clock className="w-3 h-3" />
                        במשא ומתן
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-white tracking-tight">
                    {c.name}
                  </h3>

                  {c.company && (
                    <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Building className="w-3.5 h-3.5 text-slate-500" />
                      <span>{c.company}</span>
                    </div>
                  )}

                  {/* Contact Info */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mt-2.5">
                    {c.phone && (
                      <a
                        href={`tel:${c.phone}`}
                        className="flex items-center gap-1 text-slate-400 hover:text-amber-400 font-mono transition-colors"
                      >
                        <Phone className="w-3 h-3" />
                        {c.phone}
                      </a>
                    )}
                    {c.email && (
                      <a
                        href={`mailto:${c.email}`}
                        className="flex items-center gap-1 text-slate-400 hover:text-amber-400 transition-colors"
                      >
                        <Mail className="w-3 h-3" />
                        {c.email}
                      </a>
                    )}
                  </div>

                  {/* Fee Breakdown */}
                  <div className="mt-3 p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-slate-500 block">שכר טרחה סגור / משוער</span>
                      <span className="font-mono font-bold text-slate-100 text-sm mt-0.5 block">
                        {c.agreedFee > 0 ? formatCurrency(c.agreedFee) : 'טרם סוכם'}
                      </span>
                    </div>
                    {isHired && (
                      <div className="text-left">
                        <span className="text-slate-500 block">שולם עד כה</span>
                        <span className="font-mono font-semibold text-emerald-400 text-sm mt-0.5 block">
                          {formatCurrency(c.paidFee)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Deliverables / Scope */}
                  <div className="mt-3 text-xs space-y-1">
                    <p className="text-slate-400">
                      <span className="text-slate-500">היקף: </span>
                      {c.scopeDescription}
                    </p>
                    {c.pendingDeliverables && (
                      <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
                        <span className="font-semibold">נדרש כעת להגשה: </span>
                        {c.pendingDeliverables}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                  {!isHired ? (
                    <button
                      onClick={() => handleToggleStatus(c)}
                      className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-on-accent font-semibold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      סמן כסגור בהסכם
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-500">הסכם פעיל</span>
                  )}

                  <button
                    onClick={() => onDeleteConsultant(c.id)}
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

      {/* Add Consultant Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-4 sm:p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                הוספת מתכנן / יועץ לפרויקט
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateConsultant} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם היועץ / המתכנן *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: אינג׳ רונן שפירא"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300">תפקיד / דיסציפלינה *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomRole(!isCustomRole);
                        if (!isCustomRole) {
                          setCustomRoleInput('');
                        }
                      }}
                      className="text-[11px] text-amber-400 hover:text-amber-300 underline font-medium"
                    >
                      {isCustomRole ? 'בחר מרשימה' : '+ הקלד ידנית'}
                    </button>
                  </div>
                  {isCustomRole ? (
                    <input
                      type="text"
                      required
                      placeholder="הזן תפקיד (למשל: יועץ מעליות, שמאי)"
                      value={customRoleInput}
                      onChange={(e) => setCustomRoleInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-amber-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  ) : (
                    <select
                      value={role}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setIsCustomRole(true);
                          setCustomRoleInput('');
                        } else {
                          setRole(e.target.value as ConsultantRole);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                    >
                      {availableRoles.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                      <option value="__custom__">➕ הקלד תפקיד ידנית שלא ברשימה...</option>
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">סטטוס *</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ConsultantStatus)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="hired">סגור ומלווה (יש)</option>
                    <option value="missing_to_hire">נדרש לסגור בדחיפות (חסר!)</option>
                    <option value="in_negotiation">במשא ומתן / הצעת מחיר</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">שם המשרד / חברה</label>
                <input
                  type="text"
                  placeholder="למשל: שפירא הנדסת מבנים בע״מ"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                <div>
                  <label className="block text-slate-300 mb-1">כתובת אימייל</label>
                  <input
                    type="email"
                    placeholder="engineer@office.co.il"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">שכר טרחה סגור / אומדן (₪)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="120000"
                    value={agreedFee || ''}
                    onChange={(e) => setAgreedFee(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">שולם עד כה (₪)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={paidFee || ''}
                    onChange={(e) => setPaidFee(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">היקף עבודה והגדרת אחריות</label>
                <input
                  type="text"
                  placeholder="תכנון, פיקוח עליון, אישורים לרשויות..."
                  value={scopeDescription}
                  onChange={(e) => setScopeDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">מה נדרש להגיש כעת (מסירות פתוחות)</label>
                <input
                  type="text"
                  placeholder="למשל: תוכנית זיון לקומה 5 ואישור עומסים"
                  value={pendingDeliverables}
                  onChange={(e) => setPendingDeliverables(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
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
                  שמור יועץ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
