export type TradeCategory =
  | 'עבודות עפר ודיפון'
  | 'שלד ובטונים'
  | 'איטום ובידוד'
  | 'אינסטלציה וסניטריה'
  | 'חשמל ותקשורת'
  | 'מיזוג אוויר ואוורור'
  | 'אלומיניום וזכוכית'
  | 'טיח, גבס וצבע'
  | 'ריצוף וחיפויי אבן'
  | 'מסגרות וחרשות'
  | 'נגרות ומטבחים'
  | 'מעליות ומערכות שינוע'
  | 'פיתוח חוץ וגינון'
  | 'בטיחות וכיבוי אש'
  | 'פיקוח וניהול'
  | 'בצ"מ (בלתי צפוי מראש) ורזרבה'
  | (string & {});

export type PlanDiscipline =
  | 'אדריכלות'
  | 'קונסטרוקציה'
  | 'אינסטלציה וסניטרי'
  | 'חשמל ותקשורת'
  | 'מיזוג אוויר ונידוף'
  | 'בטיחות וכיבוי אש'
  | 'פיתוח נוף והסדרי תנועה'
  | 'תיאום מערכות (סופרפוזיציה)'
  | 'איטום וניקוז'
  | 'אלומיניום ופרטי חזית'
  | 'נגישות'
  | (string & {});

export type PlanStatus =
  | 'existing_approved' // יש תוכנית מאושרת לביצוע
  | 'existing_draft'    // יש תוכנית לעיון / הערות
  | 'missing_critical'  // תוכנית חסרה - עוצרת ביצוע בשטח!
  | 'missing_standard'; // תוכנית חסרה - לקראת השלב הבא

export interface BlueprintPlan {
  id: string;
  projectId: string;
  planNumber: string;
  title: string;
  discipline: PlanDiscipline;
  status: PlanStatus;
  version: string;
  plannerName: string;
  isMissing: boolean;
  targetDate?: string;      // תאריך יעד לקבלת התוכנית אם חסרה
  approvedDate?: string;    // תאריך אישור לביצוע
  impactOnSite: string;     // השפעה על האתר (למשל: "נדרש לקראת יציקת תקרה קומה 2")
  documentUrl?: string;
  documentName?: string;
  notes?: string;
  createdAt: string;
}

export type ContractStatus = 'signed' | 'in_progress' | 'completed' | 'on_hold';

export interface ContractChangeOrder {
  id: string;
  amount: number;
  reason: string;
  date: string;
  approvedBy?: string;
}

export interface ContractorContract {
  id: string;
  projectId: string;
  contractorName: string;
  contractorContact?: string;
  phone?: string;
  category: TradeCategory;
  contractNumber: string;
  signedDate: string;
  originalAmount: number;       // סכום חוזה מקורי ללא מע"מ
  approvedChangeOrders: number; // סה"כ חריגות / תוספות מאושרות
  changeOrders?: ContractChangeOrder[]; // פירוט כל החריגות המאושרות תחת החוזה
  paidToDate: number;           // שולם בפועל עד כה
  retainagePercent: number;     // אחוז עיכבון / ערבות ביצוע (בד"כ 5%)
  status: ContractStatus;
  paymentTerms: string;         // למשל: "שוטף+60", "לפי התקדמות אבני דרך"
  notes?: string;
  documentIds?: string[];
  createdAt: string;
}

export type EstimateStatus = 'draft' | 'tender_published' | 'bids_received' | 'negotiation';

export interface CostEstimate {
  id: string;
  projectId: string;
  title: string;
  category: TradeCategory;
  estimatedAmount: number;      // סכום אומדן מתוכנן
  minRange?: number;            // טווח מינימום
  maxRange?: number;            // טווח מקסימום
  status: EstimateStatus;
  targetClosingDate: string;    // תאריך יעד לסגירת הסכם
  biddersCount?: number;        // מספר הצעות מחיר שהתקבלו
  notes?: string;
  documentIds?: string[];
  createdAt: string;
}

export type ConsultantRole =
  | 'אדריכל ראשי'
  | 'מהנדס קונסטרוקציה'
  | 'יועץ קרקע וביסוס'
  | 'יועץ אינסטלציה וסניטריה'
  | 'יועץ חשמל ותאורה'
  | 'יועץ מיזוג אוויר (יועץ תרמי)'
  | 'יועץ בטיחות ואש'
  | 'מודד מוסמך'
  | 'יועץ אקוסטיקה'
  | 'אדריכל נוף ופיתוח'
  | 'יועץ נגישות'
  | 'יועץ אלומיניום וחיפויים'
  | 'יועץ איטום'
  | 'מפקח בנייה צמוד'
  | 'מעבדה לבדיקות בטון וחומרים'
  | (string & {});

export type ConsultantStatus = 'hired' | 'in_negotiation' | 'missing_to_hire';

export interface PlannerConsultant {
  id: string;
  projectId: string;
  name: string;
  role: ConsultantRole;
  company?: string;
  phone?: string;
  email?: string;
  status: ConsultantStatus;
  agreedFee: number;            // שכר טרחה סגור או משוער
  paidFee: number;              // סכום ששולם בפועל
  scopeDescription: string;     // היקף העבודה
  pendingDeliverables?: string; // מה נדרש להגיש כעת
  notes?: string;
  createdAt: string;
}

export type TaskPriority = 'urgent' | 'high' | 'medium';
export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'completed';

export interface UrgentTask {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  assigneeName: string;
  assigneeRole: string;
  relatedCategory: 'תקציב' | 'תוכניות' | 'קבלנים' | 'יועצים' | 'בטיחות' | 'שטח' | (string & {});
  notes?: string;
  createdAt: string;
}

export type DocumentCategory =
  | 'estimate'     // אומדן תקציבי
  | 'contract'     // חוזה חתום
  | 'plan'         // תוכנית עבודה
  | 'quote'        // הצעת מחיר
  | 'invoice'      // חשבון / חשבונית
  | 'protocol'     // פרוטוקול פיקוח / אתר
  | 'specification'// מפרט טכני / כתב כמויות
  | 'other'        // אחר
  | (string & {});

export interface ProjectDocument {
  id: string;
  projectId: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  fileSize: number; // bytes
  fileType: string;
  uploadedAt: string;
  dataUrl?: string; // base64 or object url
  remoteFile?: string; // path of the file in OneDrive (Apps/IDEAL-Projects/files/...), set by sync
  linkedType?: 'contract' | 'estimate' | 'plan' | 'consultant';
  linkedId?: string;
  notes?: string;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  location: string;
  clientName: string;
  description: string;
  targetBudget: number;       // תקציב יעד כולל מאושר
  isVatIncluded?: boolean;    // האם תקציב היעד כולל מע"מ (ברירת מחדל: לפני מע"מ)
  vatRate?: number;           // אחוז מע"מ מוגדר (למשל 18 או 17, ברירת מחדל 18%)
  contingencyBudget: number;  // רזרבה / בצ"מ כלול
  categoryAllocations?: Record<string, number>; // תקציבי יעד שהוקצו ידנית בלבד לפי ענף
  startDate: string;
  estimatedEndDate: string;
  status: 'planning' | 'tender' | 'construction' | 'finishes' | 'handover';
  managerName: string;
  inspectorName: string;
}

export interface BudgetSummaryItem {
  category: TradeCategory;
  targetBudget: number;         // תקציב יעד מוקצה
  signedContractsTotal: number; // סה"כ חוזים חתומים
  approvedChangesTotal: number; // סה"כ חריגות מאושרות
  totalCommitted: number;       // התחייבות כוללת (חוזים + חריגות)
  paidToDate: number;           // שולם בפועל
  pendingEstimatesTotal: number;// אומדנים שטרם נסגרו
  forecastTotal: number;        // צפי סופי לענף (התחייבות + אומדנים)
  variance: number;             // סטייה (חיסכון = חיובי, חריגה = שלילי)
  variancePercent: number;
  status: 'within_budget' | 'warning' | 'over_budget';
  contractsCount: number;
  estimatesCount: number;
}

export type MilestoneStatus = 'pending' | 'in_progress' | 'achieved' | 'delayed';

export interface ProjectMilestone {
  id: string;
  projectId: string;
  title: string;
  targetDate: string;
  completedDate?: string;
  status: MilestoneStatus;
  category: string;
  isCriticalPath: boolean;
  linkedBudget?: number;
  description?: string;
}

export type DependencyType = 'finish_to_start' | 'start_to_start'; // תלוי בסיום משימת הקדם (FS) או בתחילתה (SS)

export interface TimelineItem {
  id: string;
  projectId: string;
  title: string;
  type: 'milestone' | 'task' | 'phase';
  startDate: string;
  endDate: string;
  durationDays?: number;           // משך ביצוע בימים
  predecessorId?: string;          // מזהה משימת קדם
  dependencyType?: DependencyType; // סוג תלות
  progressPercent: number;
  assignee?: string;
  priority?: 'urgent' | 'high' | 'medium';
  status: 'todo' | 'in_progress' | 'completed' | 'delayed';
  category: string;
  isCriticalPath?: boolean;
  linkedContractId?: string;
  notes?: string;
}

