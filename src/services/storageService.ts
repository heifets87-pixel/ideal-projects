import {
  Project,
  ContractorContract,
  CostEstimate,
  BlueprintPlan,
  PlannerConsultant,
  UrgentTask,
  ProjectDocument,
  TradeCategory,
  BudgetSummaryItem,
  TimelineItem,
} from '../types';
import { calculateVat } from '../utils/vat';
import { trackLocalChanges, AnyRecord, MetaMap, SyncSnapshot } from '../sync/syncModel';
import {
  INITIAL_PROJECTS,
  INITIAL_CONTRACTS,
  INITIAL_ESTIMATES,
  INITIAL_PLANS,
  INITIAL_CONSULTANTS,
  INITIAL_TASKS,
  INITIAL_DOCUMENTS,
  INITIAL_TIMELINE_ITEMS,
} from './sampleData';

const KEYS = {
  PROJECTS: 'ideal_projects_v2',
  CURRENT_PROJECT: 'ideal_current_project_id_v2',
  CONTRACTS: 'ideal_contracts_v2',
  ESTIMATES: 'ideal_estimates_v2',
  PLANS: 'ideal_plans_v2',
  CONSULTANTS: 'ideal_consultants_v2',
  TASKS: 'ideal_tasks_v2',
  DOCUMENTS: 'ideal_documents_v2',
  TIMELINE: 'ideal_timeline_v2',
  CUSTOM_CATEGORIES: 'ideal_custom_categories_v2',
  CUSTOM_ROLES: 'ideal_custom_roles_v2',
  CUSTOM_DISCIPLINES: 'ideal_custom_disciplines_v2',
  CUSTOM_DOC_CATEGORIES: 'ideal_custom_doc_categories_v2',
  CUSTOM_TASK_CATEGORIES: 'ideal_custom_task_categories_v2',
  VERSION: 'ideal_storage_version_v2',
};

// Legacy keys from earlier version to purge
/** Lists of records (each with an id) that are synced between devices. */
export const SYNC_COLLECTION_KEYS = [
  KEYS.PROJECTS,
  KEYS.CONTRACTS,
  KEYS.ESTIMATES,
  KEYS.PLANS,
  KEYS.CONSULTANTS,
  KEYS.TASKS,
  KEYS.DOCUMENTS,
  KEYS.TIMELINE,
];
/** Simple lists of names (custom categories, roles...) that are synced as a union. */
export const SYNC_LIST_KEYS = [
  KEYS.CUSTOM_CATEGORIES,
  KEYS.CUSTOM_ROLES,
  KEYS.CUSTOM_DISCIPLINES,
  KEYS.CUSTOM_DOC_CATEGORIES,
  KEYS.CUSTOM_TASK_CATEGORIES,
];
const SYNC_COLLECTION_KEY_SET = new Set<string>(SYNC_COLLECTION_KEYS);
const SYNC_LIST_KEY_SET = new Set<string>(SYNC_LIST_KEYS);

const LEGACY_KEYS = [
  'banaipro_projects_v1',
  'banaipro_current_project_id_v1',
  'banaipro_contracts_v1',
  'banaipro_estimates_v1',
  'banaipro_plans_v1',
  'banaipro_consultants_v1',
  'banaipro_tasks_v1',
  'banaipro_documents_v1',
  'banaipro_timeline_v1',
];

export const ALL_CATEGORIES: TradeCategory[] = [
  'עבודות עפר ודיפון',
  'שלד ובטונים',
  'איטום ובידוד',
  'אינסטלציה וסניטריה',
  'חשמל ותקשורת',
  'מיזוג אוויר ואוורור',
  'אלומיניום וזכוכית',
  'טיח, גבס וצבע',
  'ריצוף וחיפויי אבן',
  'מסגרות וחרשות',
  'נגרות ומטבחים',
  'מעליות ומערכות שינוע',
  'פיתוח חוץ וגינון',
  'בטיחות וכיבוי אש',
  'פיקוח וניהול',
  'בצ"מ (בלתי צפוי מראש) ורזרבה',
];

export const ALL_ROLES: string[] = [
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

export const ALL_DISCIPLINES: string[] = [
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

export const ALL_DOC_CATEGORIES = [
  { id: 'estimate', label: 'אומדן תקציבי' },
  { id: 'contract', label: 'חוזה חתום' },
  { id: 'specification', label: 'מפרט / כתב כמויות' },
  { id: 'plan', label: 'תוכנית עבודה' },
  { id: 'quote', label: 'הצעת מחיר' },
  { id: 'invoice', label: 'חשבון / חשבונית' },
  { id: 'protocol', label: 'פרוטוקול אתר / פיקוח' },
  { id: 'other', label: 'מסמך כללי' },
];

export const ALL_TASK_CATEGORIES = ['תוכניות', 'תקציב', 'קבלנים', 'יועצים', 'בטיחות', 'שטח'];


/** Fired on window when saving to the device fails (for example, storage is full). */
export const STORAGE_ERROR_EVENT = 'ideal-storage-error';

/** Fired on window after a change made on this device to data that is synced. */
export const LOCAL_CHANGE_EVENT = 'ideal-local-change';
/** Fired on window after synced data from another device was written here. */
export const DATA_CHANGED_EVENT = 'ideal-data-changed';

const SYNC_META_KEY = 'ideal_sync_meta_v1';
const syncTracking = { suppressed: false, recordDeletes: true };

const memoryStorageFallback: Record<string, string> = {};

const safeStorage = {
  getItem(key: string): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {
      // Fallback for restricted iframe / incognito environments
    }
    return Object.prototype.hasOwnProperty.call(memoryStorageFallback, key)
      ? memoryStorageFallback[key]
      : null;
  },
  /** Returns false when the device refused to save (usually: storage is full). */
  setItem(key: string, value: string): boolean {
    const trackedCollection = !syncTracking.suppressed && SYNC_COLLECTION_KEY_SET.has(key);
    const previous = trackedCollection ? this.getItem(key) : null;
    memoryStorageFallback[key] = value;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
      if (trackedCollection) recordSyncChange(key, previous, value);
      else if (!syncTracking.suppressed && SYNC_LIST_KEY_SET.has(key)) notifyLocalChange();
      return true;
    } catch {
      // SecurityError / QuotaExceededError: keep the in-memory copy for this session,
      // but tell the app so the user is warned that the change will not survive a reload.
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(STORAGE_ERROR_EVENT, { detail: { key } }));
      }
      return false;
    }
  },
  removeItem(key: string): void {
    delete memoryStorageFallback[key];
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore restricted storage errors
    }
  },
};

function readSyncMeta(): MetaMap {
  try {
    const raw = safeStorage.getItem(SYNC_META_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeSyncMeta(meta: MetaMap) {
  const was = syncTracking.suppressed;
  syncTracking.suppressed = true;
  safeStorage.setItem(SYNC_META_KEY, JSON.stringify(meta));
  syncTracking.suppressed = was;
}

function notifyLocalChange() {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(LOCAL_CHANGE_EVENT));
}

function parseRecords(raw: string | null): AnyRecord[] {
  try {
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** Stamps what changed in one synced collection, so the next sync knows what to send. */
function recordSyncChange(key: string, previousRaw: string | null, newRaw: string) {
  const meta = readSyncMeta();
  const result = trackLocalChanges(parseRecords(previousRaw), parseRecords(newRaw), meta[key] || {}, Date.now(), {
    recordDeletes: syncTracking.recordDeletes,
  });
  if (result.changed) {
    meta[key] = result.meta;
    writeSyncMeta(meta);
    notifyLocalChange();
  }
}

function safeParseArray<T>(raw: string | null, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export class StorageService {
  /**
   * Automatically clears legacy mock data and ensures a clean slate
   */
  static purgeLegacySampleDataIfNeeded() {
    const version = safeStorage.getItem(KEYS.VERSION);
    if (version !== 'v2_clean') {
      // Purge all legacy keys
      LEGACY_KEYS.forEach((k) => safeStorage.removeItem(k));
      // Purge current keys once to wipe previous sample projects
      Object.values(KEYS).forEach((k) => safeStorage.removeItem(k));
      safeStorage.setItem(KEYS.VERSION, 'v2_clean');

      // Initialize empty arrays
      this.saveProjects([]);
      this.saveContracts([]);
      this.saveEstimates([]);
      this.savePlans([]);
      this.saveConsultants([]);
      this.saveTasks([]);
      this.saveDocuments([]);
      this.saveTimelineItems([]);
      safeStorage.removeItem(KEYS.CURRENT_PROJECT);
    }
  }

  static getProjects(): Project[] {
    this.purgeLegacySampleDataIfNeeded();
    const raw = safeStorage.getItem(KEYS.PROJECTS);
    if (!raw) {
      this.saveProjects(INITIAL_PROJECTS);
      return INITIAL_PROJECTS;
    }
    return safeParseArray<Project>(raw, INITIAL_PROJECTS);
  }

  static saveProjects(projects: Project[]) {
    safeStorage.setItem(KEYS.PROJECTS, JSON.stringify(projects));
  }

  static getCurrentProjectId(): string {
    this.purgeLegacySampleDataIfNeeded();
    const id = safeStorage.getItem(KEYS.CURRENT_PROJECT);
    const projects = this.getProjects();
    if (id && projects.some((p) => p && p.id === id)) {
      return id;
    }
    const firstId = projects[0]?.id || '';
    if (firstId) {
      safeStorage.setItem(KEYS.CURRENT_PROJECT, firstId);
    } else {
      safeStorage.removeItem(KEYS.CURRENT_PROJECT);
    }
    return firstId;
  }

  static setCurrentProjectId(id: string) {
    if (id) {
      safeStorage.setItem(KEYS.CURRENT_PROJECT, id);
    } else {
      safeStorage.removeItem(KEYS.CURRENT_PROJECT);
    }
  }

  static deleteProject(projectId: string): Project[] {
    const projects = this.getProjects().filter((p) => p.id !== projectId);
    this.saveProjects(projects);

    // Remove all associated project records
    const contracts = this.getContracts().filter((c) => c.projectId !== projectId);
    this.saveContracts(contracts);

    const estimates = this.getEstimates().filter((e) => e.projectId !== projectId);
    this.saveEstimates(estimates);

    const plans = this.getPlans().filter((p) => p.projectId !== projectId);
    this.savePlans(plans);

    const consultants = this.getConsultants().filter((c) => c.projectId !== projectId);
    this.saveConsultants(consultants);

    const tasks = this.getTasks().filter((t) => t.projectId !== projectId);
    this.saveTasks(tasks);

    const docs = this.getDocuments().filter((d) => d.projectId !== projectId);
    this.saveDocuments(docs);

    const timeline = this.getTimelineItems().filter((t) => t.projectId !== projectId);
    this.saveTimelineItems(timeline);

    const currentId = safeStorage.getItem(KEYS.CURRENT_PROJECT);
    if (currentId === projectId) {
      const nextId = projects[0]?.id || '';
      if (nextId) {
        this.setCurrentProjectId(nextId);
      } else {
        safeStorage.removeItem(KEYS.CURRENT_PROJECT);
      }
    }

    return projects;
  }

  static getContracts(projectId?: string): ContractorContract[] {
    const raw = safeStorage.getItem(KEYS.CONTRACTS);
    let items: ContractorContract[] = [];
    if (!raw) {
      items = INITIAL_CONTRACTS;
      this.saveContracts(items);
    } else {
      items = safeParseArray<ContractorContract>(raw, INITIAL_CONTRACTS);
    }
    return projectId ? items.filter((c) => c && c.projectId === projectId) : items;
  }

  static saveContracts(contracts: ContractorContract[]) {
    safeStorage.setItem(KEYS.CONTRACTS, JSON.stringify(contracts));
  }

  static getEstimates(projectId?: string): CostEstimate[] {
    const raw = safeStorage.getItem(KEYS.ESTIMATES);
    let items: CostEstimate[] = [];
    if (!raw) {
      items = INITIAL_ESTIMATES;
      this.saveEstimates(items);
    } else {
      items = safeParseArray<CostEstimate>(raw, INITIAL_ESTIMATES);
    }
    return projectId ? items.filter((e) => e && e.projectId === projectId) : items;
  }

  static saveEstimates(estimates: CostEstimate[]) {
    safeStorage.setItem(KEYS.ESTIMATES, JSON.stringify(estimates));
  }

  static getPlans(projectId?: string): BlueprintPlan[] {
    const raw = safeStorage.getItem(KEYS.PLANS);
    let items: BlueprintPlan[] = [];
    if (!raw) {
      items = INITIAL_PLANS;
      this.savePlans(items);
    } else {
      items = safeParseArray<BlueprintPlan>(raw, INITIAL_PLANS);
    }
    return projectId ? items.filter((p) => p && p.projectId === projectId) : items;
  }

  static savePlans(plans: BlueprintPlan[]) {
    safeStorage.setItem(KEYS.PLANS, JSON.stringify(plans));
  }

  static getConsultants(projectId?: string): PlannerConsultant[] {
    const raw = safeStorage.getItem(KEYS.CONSULTANTS);
    let items: PlannerConsultant[] = [];
    if (!raw) {
      items = INITIAL_CONSULTANTS;
      this.saveConsultants(items);
    } else {
      items = safeParseArray<PlannerConsultant>(raw, INITIAL_CONSULTANTS);
    }
    return projectId ? items.filter((c) => c && c.projectId === projectId) : items;
  }

  static saveConsultants(consultants: PlannerConsultant[]) {
    safeStorage.setItem(KEYS.CONSULTANTS, JSON.stringify(consultants));
  }

  static getTasks(projectId?: string): UrgentTask[] {
    const raw = safeStorage.getItem(KEYS.TASKS);
    let items: UrgentTask[] = [];
    if (!raw) {
      items = INITIAL_TASKS;
      this.saveTasks(items);
    } else {
      items = safeParseArray<UrgentTask>(raw, INITIAL_TASKS);
    }
    return projectId ? items.filter((t) => t && t.projectId === projectId) : items;
  }

  static saveTasks(tasks: UrgentTask[]) {
    safeStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
  }

  static getDocuments(projectId?: string): ProjectDocument[] {
    const raw = safeStorage.getItem(KEYS.DOCUMENTS);
    let items: ProjectDocument[] = [];
    if (!raw) {
      items = INITIAL_DOCUMENTS;
      this.saveDocuments(items);
    } else {
      items = safeParseArray<ProjectDocument>(raw, INITIAL_DOCUMENTS);
    }
    return projectId ? items.filter((d) => d && d.projectId === projectId) : items;
  }

  /** Returns false if the device could not store the documents (storage full). */
  static saveDocuments(docs: ProjectDocument[]): boolean {
    return safeStorage.setItem(KEYS.DOCUMENTS, JSON.stringify(docs));
  }

  static getTimelineItems(projectId?: string): TimelineItem[] {
    const raw = safeStorage.getItem(KEYS.TIMELINE);
    let items: TimelineItem[] = [];
    if (!raw) {
      items = INITIAL_TIMELINE_ITEMS;
      this.saveTimelineItems(items);
    } else {
      items = safeParseArray<TimelineItem>(raw, INITIAL_TIMELINE_ITEMS);
    }
    return projectId ? items.filter((t) => t && t.projectId === projectId) : items;
  }

  static saveTimelineItems(items: TimelineItem[]) {
    safeStorage.setItem(KEYS.TIMELINE, JSON.stringify(items));
  }

  /**
   * Clears this device only. While OneDrive sync is on, the data stays in OneDrive
   * and comes back on the next sync (deletions are not sent to other devices).
   */
  static resetAllData() {
    syncTracking.suppressed = true;
    try {
      this.resetAllDataUntracked();
      safeStorage.removeItem(SYNC_META_KEY);
    } finally {
      syncTracking.suppressed = false;
    }
  }

  private static resetAllDataUntracked() {
    this.saveProjects([]);
    this.saveContracts([]);
    this.saveEstimates([]);
    this.savePlans([]);
    this.saveConsultants([]);
    this.saveTasks([]);
    this.saveDocuments([]);
    this.saveTimelineItems([]);
    safeStorage.removeItem(KEYS.CURRENT_PROJECT);
    safeStorage.removeItem(KEYS.CUSTOM_CATEGORIES);
    safeStorage.removeItem(KEYS.CUSTOM_ROLES);
    safeStorage.removeItem(KEYS.CUSTOM_DISCIPLINES);
    safeStorage.removeItem(KEYS.CUSTOM_DOC_CATEGORIES);
    safeStorage.removeItem(KEYS.CUSTOM_TASK_CATEGORIES);
  }

  // --- Dynamic Categories & Custom Manual Entries ---

  static getTradeCategories(projectId?: string): TradeCategory[] {
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_CATEGORIES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }

    // Also pick any custom categories that already exist in contracts or estimates
    const contracts = projectId ? this.getContracts(projectId) : this.getContracts();
    const estimates = projectId ? this.getEstimates(projectId) : this.getEstimates();

    const fromContracts = contracts.map((c) => c.category).filter(Boolean);
    const fromEstimates = estimates.map((e) => e.category).filter(Boolean);

    const merged = Array.from(new Set([...ALL_CATEGORIES, ...customList, ...fromContracts, ...fromEstimates]));
    return merged as TradeCategory[];
  }

  static addCustomCategory(category: string): void {
    const trimmed = category.trim();
    if (!trimmed) return;
    const current = this.getTradeCategories();
    if (!current.includes(trimmed)) {
      const customRaw = safeStorage.getItem(KEYS.CUSTOM_CATEGORIES);
      let customList: string[] = [];
      if (customRaw) {
        try {
          customList = JSON.parse(customRaw);
        } catch {
          customList = [];
        }
      }
      if (!customList.includes(trimmed)) {
        customList.push(trimmed);
        safeStorage.setItem(KEYS.CUSTOM_CATEGORIES, JSON.stringify(customList));
      }
    }
  }

  static getConsultantRoles(projectId?: string): string[] {
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_ROLES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    const consultants = projectId ? this.getConsultants(projectId) : this.getConsultants();
    const fromConsultants = consultants.map((c) => c.role).filter(Boolean);
    return Array.from(new Set([...ALL_ROLES, ...customList, ...fromConsultants]));
  }

  static addCustomRole(role: string): void {
    const trimmed = role.trim();
    if (!trimmed) return;
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_ROLES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    if (!ALL_ROLES.includes(trimmed) && !customList.includes(trimmed)) {
      customList.push(trimmed);
      safeStorage.setItem(KEYS.CUSTOM_ROLES, JSON.stringify(customList));
    }
  }

  static getPlanDisciplines(projectId?: string): string[] {
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_DISCIPLINES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    const plans = projectId ? this.getPlans(projectId) : this.getPlans();
    const fromPlans = plans.map((p) => p.discipline).filter(Boolean);
    return Array.from(new Set([...ALL_DISCIPLINES, ...customList, ...fromPlans]));
  }

  static addCustomDiscipline(discipline: string): void {
    const trimmed = discipline.trim();
    if (!trimmed) return;
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_DISCIPLINES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    if (!ALL_DISCIPLINES.includes(trimmed) && !customList.includes(trimmed)) {
      customList.push(trimmed);
      safeStorage.setItem(KEYS.CUSTOM_DISCIPLINES, JSON.stringify(customList));
    }
  }

  static getDocumentCategories(): { id: string; label: string }[] {
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_DOC_CATEGORIES);
    let customList: { id: string; label: string }[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    const all = [...ALL_DOC_CATEGORIES];
    customList.forEach((c) => {
      if (!all.some((a) => a.id === c.id)) {
        all.push(c);
      }
    });
    return all;
  }

  static addCustomDocumentCategory(label: string): string {
    const trimmed = label.trim();
    if (!trimmed) return 'other';
    const existing = this.getDocumentCategories();
    const found = existing.find((e) => e.label === trimmed || e.id === trimmed);
    if (found) return found.id;

    const id = `custom_${Date.now()}`;
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_DOC_CATEGORIES);
    let customList: { id: string; label: string }[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    customList.push({ id, label: trimmed });
    safeStorage.setItem(KEYS.CUSTOM_DOC_CATEGORIES, JSON.stringify(customList));
    return id;
  }

  static getTaskCategories(): string[] {
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_TASK_CATEGORIES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    return Array.from(new Set([...ALL_TASK_CATEGORIES, ...customList]));
  }

  static addCustomTaskCategory(cat: string): void {
    const trimmed = cat.trim();
    if (!trimmed) return;
    const customRaw = safeStorage.getItem(KEYS.CUSTOM_TASK_CATEGORIES);
    let customList: string[] = [];
    if (customRaw) {
      try {
        customList = JSON.parse(customRaw);
      } catch {
        customList = [];
      }
    }
    if (!ALL_TASK_CATEGORIES.includes(trimmed) && !customList.includes(trimmed)) {
      customList.push(trimmed);
      safeStorage.setItem(KEYS.CUSTOM_TASK_CATEGORIES, JSON.stringify(customList));
    }
  }

  /**
   * Real-time Budget Calculation Engine
   */
  static calculateBudgetReport(projectId: string) {
    const projects = this.getProjects();
    const project = projects.find((p) => p.id === projectId);
    const contracts = projectId ? this.getContracts(projectId) : [];
    const estimates = projectId ? this.getEstimates(projectId) : [];

    // Grouping by Category: Only include categories where the user explicitly created a contract or estimate
    const categoryMap = new Map<TradeCategory, {
      signedTotal: number;
      approvedChanges: number;
      paidToDate: number;
      estimatesTotal: number;
      contractsCount: number;
      estimatesCount: number;
    }>();

    contracts.forEach((c) => {
      const cat = c.category?.trim();
      if (!cat) return;
      let entry = categoryMap.get(cat);
      if (!entry) {
        entry = {
          signedTotal: 0,
          approvedChanges: 0,
          paidToDate: 0,
          estimatesTotal: 0,
          contractsCount: 0,
          estimatesCount: 0,
        };
        categoryMap.set(cat, entry);
      }
      entry.signedTotal += Number(c.originalAmount) || 0;
      entry.approvedChanges += Number(c.approvedChangeOrders) || 0;
      entry.paidToDate += Number(c.paidToDate) || 0;
      entry.contractsCount += 1;
    });

    estimates.forEach((e) => {
      const cat = e.category?.trim();
      if (!cat) return;
      let entry = categoryMap.get(cat);
      if (!entry) {
        entry = {
          signedTotal: 0,
          approvedChanges: 0,
          paidToDate: 0,
          estimatesTotal: 0,
          contractsCount: 0,
          estimatesCount: 0,
        };
        categoryMap.set(cat, entry);
      }
      entry.estimatesTotal += Number(e.estimatedAmount) || 0;
      entry.estimatesCount += 1;
    });

    const totalTargetBudget = project?.targetBudget || 0;
    const contingency = project?.contingencyBudget || 0;
    const vatRate = project?.vatRate ?? 18;

    const items: BudgetSummaryItem[] = [];

    let totalSigned = 0;
    let totalApprovedChanges = 0;
    let totalCommitted = 0;
    let totalPaid = 0;
    let totalEstimates = 0;
    let totalForecast = 0;

    categoryMap.forEach((data, cat) => {
      // Only include categories that have at least one contract or estimate added by user
      if (data.contractsCount === 0 && data.estimatesCount === 0) {
        return;
      }

      // User requested: ONLY allocate a target budget if the user explicitly defined one for this specific category!
      // Do NOT auto-allocate percentages/weights automatically.
      const allocatedBudget = Number(project?.categoryAllocations?.[cat]) || 0;
      const committed = data.signedTotal + data.approvedChanges;
      const forecast = committed + data.estimatesTotal;
      const variance = allocatedBudget > 0 ? allocatedBudget - forecast : 0;

      totalSigned += data.signedTotal;
      totalApprovedChanges += data.approvedChanges;
      totalCommitted += committed;
      totalPaid += data.paidToDate;
      totalEstimates += data.estimatesTotal;
      totalForecast += forecast;

      let status: 'within_budget' | 'warning' | 'over_budget' = 'within_budget';
      if (allocatedBudget > 0) {
        if (forecast > allocatedBudget * 1.05) {
          status = 'over_budget';
        } else if (forecast > allocatedBudget * 0.95) {
          status = 'warning';
        }
      }

      items.push({
        category: cat,
        targetBudget: allocatedBudget,
        signedContractsTotal: data.signedTotal,
        approvedChangesTotal: data.approvedChanges,
        totalCommitted: committed,
        paidToDate: data.paidToDate,
        pendingEstimatesTotal: data.estimatesTotal,
        forecastTotal: forecast,
        variance,
        variancePercent: allocatedBudget > 0 ? (variance / allocatedBudget) * 100 : 0,
        contractsCount: data.contractsCount,
        estimatesCount: data.estimatesCount,
        status,
      });
    });

    // Contingency deduction calculation:
    // Base working budget excluding contingency reserve:
    const netBudgetBeforeContingency = Math.max(0, totalTargetBudget - contingency);
    // Remaining balance available for direct contracts before touching the contingency:
    const remainingBudgetNet = netBudgetBeforeContingency - totalForecast;
    // Total remaining balance including contingency reserve:
    const remainingBudgetWithContingency = totalTargetBudget - totalForecast;

    const netVariance = remainingBudgetNet;
    const netVariancePercent = netBudgetBeforeContingency > 0 ? (netVariance / netBudgetBeforeContingency) * 100 : 0;
    const executionPercent = totalCommitted > 0 ? (totalPaid / totalCommitted) * 100 : 0;
    const commitmentPercent = netBudgetBeforeContingency > 0 ? (totalCommitted / netBudgetBeforeContingency) * 100 : 0;

    // VAT calculations for totals
    const vatMultiplier = vatRate / 100;
    const isVatIncluded = Boolean(project?.isVatIncluded);

    return {
      project: project || {
        id: '',
        name: 'ללא פרויקט',
        code: '',
        location: '',
        clientName: '',
        targetBudget: 0,
        isVatIncluded: false,
        vatRate: 18,
        contingencyBudget: 0,
        startDate: '',
        estimatedEndDate: '',
        status: 'planning' as const,
        description: '',
        managerName: '',
        inspectorName: '',
      },
      items,
      totals: {
        targetBudget: totalTargetBudget,
        contingency,
        netBudgetBeforeContingency,
        remainingBudgetNet,
        remainingBudgetWithContingency,
        vatRate,
        isVatIncluded,
        signedContracts: totalSigned,
        approvedChanges: totalApprovedChanges,
        totalCommitted,
        paidToDate: totalPaid,
        pendingEstimates: totalEstimates,
        totalForecast,
        variance: netVariance,
        variancePercent: netVariancePercent,
        executionPercent,
        commitmentPercent,
        isOverBudget: totalForecast > netBudgetBeforeContingency,
        isOverContingency: totalForecast > totalTargetBudget,
        // VAT breakdown values conforming strictly to isVatIncluded
        targetBudgetBreakdown: calculateVat(totalTargetBudget, isVatIncluded, vatRate),
        contingencyBreakdown: calculateVat(contingency, isVatIncluded, vatRate),
        netBudgetBreakdown: calculateVat(netBudgetBeforeContingency, isVatIncluded, vatRate),
        forecastBreakdown: calculateVat(totalForecast, isVatIncluded, vatRate),
        committedBreakdown: calculateVat(totalCommitted, isVatIncluded, vatRate),
        signedBreakdown: calculateVat(totalSigned, isVatIncluded, vatRate),
        paidBreakdown: calculateVat(totalPaid, isVatIncluded, vatRate),
        remainingBudgetBreakdown: calculateVat(remainingBudgetNet, isVatIncluded, vatRate),
        // Direct field access:
        forecastVatAmount: calculateVat(totalForecast, isVatIncluded, vatRate).vat,
        forecastWithVat: calculateVat(totalForecast, isVatIncluded, vatRate).gross,
        forecastBeforeVat: calculateVat(totalForecast, isVatIncluded, vatRate).net,
        committedVatAmount: calculateVat(totalCommitted, isVatIncluded, vatRate).vat,
        committedWithVat: calculateVat(totalCommitted, isVatIncluded, vatRate).gross,
        committedBeforeVat: calculateVat(totalCommitted, isVatIncluded, vatRate).net,
        targetBudgetVatAmount: calculateVat(totalTargetBudget, isVatIncluded, vatRate).vat,
        targetBudgetWithVat: calculateVat(totalTargetBudget, isVatIncluded, vatRate).gross,
        targetBudgetBeforeVat: calculateVat(totalTargetBudget, isVatIncluded, vatRate).net,
      },
    };
  }

  static setCategoryAllocation(projectId: string, category: string, amount: number): Project | null {
    const projects = this.getProjects();
    const projIndex = projects.findIndex((p) => p.id === projectId);
    if (projIndex === -1) return null;
    const proj = projects[projIndex];
    const categoryAllocations = { ...(proj.categoryAllocations || {}) };
    if (amount > 0) {
      categoryAllocations[category] = amount;
    } else {
      delete categoryAllocations[category];
    }
    const updatedProj: Project = { ...proj, categoryAllocations };
    projects[projIndex] = updatedProj;
    this.saveProjects(projects);
    return updatedProj;
  }

  // Backup & Restore across devices
  static exportBackup(): string {
    const backupData = {
      version: 'ideal_backup_v1',
      exportedAt: new Date().toISOString(),
      projects: this.getProjects(),
      currentProjectId: this.getCurrentProjectId(),
      contracts: this.getContracts(),
      estimates: this.getEstimates(),
      plans: this.getPlans(),
      consultants: this.getConsultants(),
      tasks: this.getTasks(),
      documents: this.getDocuments(),
      timeline: this.getTimelineItems(),
      customCategories: safeStorage.getItem(KEYS.CUSTOM_CATEGORIES) ? JSON.parse(safeStorage.getItem(KEYS.CUSTOM_CATEGORIES)!) : [],
      customRoles: safeStorage.getItem(KEYS.CUSTOM_ROLES) ? JSON.parse(safeStorage.getItem(KEYS.CUSTOM_ROLES)!) : [],
      customDisciplines: safeStorage.getItem(KEYS.CUSTOM_DISCIPLINES) ? JSON.parse(safeStorage.getItem(KEYS.CUSTOM_DISCIPLINES)!) : [],
      customDocCategories: safeStorage.getItem(KEYS.CUSTOM_DOC_CATEGORIES) ? JSON.parse(safeStorage.getItem(KEYS.CUSTOM_DOC_CATEGORIES)!) : [],
      customTaskCategories: safeStorage.getItem(KEYS.CUSTOM_TASK_CATEGORIES) ? JSON.parse(safeStorage.getItem(KEYS.CUSTOM_TASK_CATEGORIES)!) : [],
    };
    return JSON.stringify(backupData, null, 2);
  }

  /**
   * Checks that a file really is an IDEAL backup before anything is written.
   * Returns a short summary for the confirmation message, or null if invalid.
   */
  static inspectBackup(jsonString: string): { projectsCount: number; exportedAt: string } | null {
    try {
      const data = JSON.parse(jsonString);
      if (!data || typeof data !== 'object') return null;
      if (data.version !== 'ideal_backup_v1') return null;
      if (!Array.isArray(data.projects)) return null;
      const listKeys = ['contracts', 'estimates', 'plans', 'consultants', 'tasks', 'documents', 'timeline'];
      for (const key of listKeys) {
        if (data[key] !== undefined && !Array.isArray(data[key])) return null;
      }
      return {
        projectsCount: data.projects.length,
        exportedAt: typeof data.exportedAt === 'string' ? data.exportedAt : '',
      };
    } catch {
      return null;
    }
  }

  static importBackup(jsonString: string): boolean {
    if (!this.inspectBackup(jsonString)) return false;
    // A restored backup adds and updates records, but never deletes records on
    // other devices through OneDrive sync.
    syncTracking.recordDeletes = false;
    try {
      const data = JSON.parse(jsonString);
      if (Array.isArray(data.projects)) {
        this.saveProjects(data.projects);
      }
      if (data.currentProjectId) {
        this.setCurrentProjectId(data.currentProjectId);
      }
      if (Array.isArray(data.contracts)) {
        this.saveContracts(data.contracts);
      }
      if (Array.isArray(data.estimates)) {
        this.saveEstimates(data.estimates);
      }
      if (Array.isArray(data.plans)) {
        this.savePlans(data.plans);
      }
      if (Array.isArray(data.consultants)) {
        this.saveConsultants(data.consultants);
      }
      if (Array.isArray(data.tasks)) {
        this.saveTasks(data.tasks);
      }
      if (Array.isArray(data.documents)) {
        this.saveDocuments(data.documents);
      }
      if (Array.isArray(data.timeline)) {
        this.saveTimelineItems(data.timeline);
      }
      if (Array.isArray(data.customCategories)) {
        safeStorage.setItem(KEYS.CUSTOM_CATEGORIES, JSON.stringify(data.customCategories));
      }
      if (Array.isArray(data.customRoles)) {
        safeStorage.setItem(KEYS.CUSTOM_ROLES, JSON.stringify(data.customRoles));
      }
      if (Array.isArray(data.customDisciplines)) {
        safeStorage.setItem(KEYS.CUSTOM_DISCIPLINES, JSON.stringify(data.customDisciplines));
      }
      if (Array.isArray(data.customDocCategories)) {
        safeStorage.setItem(KEYS.CUSTOM_DOC_CATEGORIES, JSON.stringify(data.customDocCategories));
      }
      if (Array.isArray(data.customTaskCategories)) {
        safeStorage.setItem(KEYS.CUSTOM_TASK_CATEGORIES, JSON.stringify(data.customTaskCategories));
      }
      return true;
    } catch (err) {
      console.error('Failed to import backup:', err);
      return false;
    } finally {
      syncTracking.recordDeletes = true;
    }
  }

  // --- OneDrive sync support ---

  /** Everything that is synced, as stored on this device right now. */
  static getSyncSnapshot(): SyncSnapshot {
    const collections: SyncSnapshot['collections'] = {};
    for (const key of SYNC_COLLECTION_KEYS) collections[key] = parseRecords(safeStorage.getItem(key));
    const lists: SyncSnapshot['lists'] = {};
    for (const key of SYNC_LIST_KEYS) {
      const v = parseRecords(safeStorage.getItem(key)) as unknown[];
      lists[key] = v.filter((x): x is string => typeof x === 'string');
    }
    return { collections, meta: readSyncMeta(), lists };
  }

  /** Writes merged data from a sync without marking it as a new local change. */
  static applySyncedSnapshot(snapshot: SyncSnapshot, dataChanged: boolean) {
    syncTracking.suppressed = true;
    try {
      if (dataChanged) {
        for (const key of SYNC_COLLECTION_KEYS) {
          safeStorage.setItem(key, JSON.stringify(snapshot.collections[key] || []));
        }
        for (const key of SYNC_LIST_KEYS) {
          safeStorage.setItem(key, JSON.stringify(snapshot.lists[key] || []));
        }
      }
      safeStorage.setItem(SYNC_META_KEY, JSON.stringify(snapshot.meta));
    } finally {
      syncTracking.suppressed = false;
    }
    if (dataChanged && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(DATA_CHANGED_EVENT));
    }
  }

  /** Replaces one record (used to restore a version kept after a sync conflict). */
  static restoreSyncedRecord(collectionKey: string, record: AnyRecord) {
    if (!SYNC_COLLECTION_KEY_SET.has(collectionKey)) return;
    const recs = parseRecords(safeStorage.getItem(collectionKey));
    const idx = recs.findIndex((r) => r && r.id === record.id);
    if (idx >= 0) {
      // keep this device's file contents if the restored version is the same document
      const local = recs[idx];
      recs[idx] = typeof local.dataUrl === 'string' && !('dataUrl' in record) ? { ...record, dataUrl: local.dataUrl } : record;
    } else {
      recs.unshift(record);
    }
    safeStorage.setItem(collectionKey, JSON.stringify(recs));
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(DATA_CHANGED_EVENT));
  }
}
