import React, { useState, useEffect, useMemo } from 'react';
import { StorageService, STORAGE_ERROR_EVENT, DATA_CHANGED_EVENT } from './services/storageService';
import { startSync, getSyncStatus } from './sync/syncController';
import {
  Project,
  ContractorContract,
  CostEstimate,
  BlueprintPlan,
  PlannerConsultant,
  UrgentTask,
  ProjectDocument,
  TradeCategory,
  TimelineItem,
} from './types';
import { Header, ActiveTab } from './components/Header';
import { BudgetReport } from './components/BudgetReport';
import { ScheduleManager } from './components/ScheduleManager';
import { PlansManager } from './components/PlansManager';
import { ContractsManager } from './components/ContractsManager';
import { EstimatesManager } from './components/EstimatesManager';
import { ConsultantsManager } from './components/ConsultantsManager';
import { TasksManager } from './components/TasksManager';
import { DocumentsManager } from './components/DocumentsManager';
import { InspectionReports } from './components/InspectionReports';
import { PrintableReportModal } from './components/PrintableReportModal';
import { NewProjectModal } from './components/NewProjectModal';
import { SyncBackupModal } from './components/SyncBackupModal';
import { PWAInstallButton, OfflineIndicator } from './components/PWAInstallButton';
import { Building2, Plus, Sparkles, FolderPlus } from 'lucide-react';

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string>('');
  const [contracts, setContracts] = useState<ContractorContract[]>([]);
  const [estimates, setEstimates] = useState<CostEstimate[]>([]);
  const [plans, setPlans] = useState<BlueprintPlan[]>([]);
  const [consultants, setConsultants] = useState<PlannerConsultant[]>([]);
  const [tasks, setTasks] = useState<UrgentTask[]>([]);
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);

  const [activeTab, setActiveTab] = useState<ActiveTab>('budget');
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);
  const [isPrintReportModalOpen, setIsPrintReportModalOpen] = useState(false);
  const [isSyncBackupModalOpen, setIsSyncBackupModalOpen] = useState(false);
  const [navCategoryFilter, setNavCategoryFilter] = useState<TradeCategory | undefined>(undefined);
  const [storageError, setStorageError] = useState(false);

  // Reload everything from this device's storage (after a backup restore or a OneDrive sync)
  const reloadAllFromStorage = React.useCallback(() => {
    const loadedProjects = StorageService.getProjects();
    const activeId = StorageService.getCurrentProjectId();
    setProjects(loadedProjects);
    setCurrentProjectId(activeId);
    setContracts(StorageService.getContracts(activeId));
    setEstimates(StorageService.getEstimates(activeId));
    setPlans(StorageService.getPlans(activeId));
    setConsultants(StorageService.getConsultants(activeId));
    setTasks(StorageService.getTasks(activeId));
    setDocuments(StorageService.getDocuments(activeId));
    setTimelineItems(StorageService.getTimelineItems(activeId));
  }, []);

  // OneDrive sync: start in the background, and show changes from other devices
  useEffect(() => {
    window.addEventListener(DATA_CHANGED_EVENT, reloadAllFromStorage);
    void startSync();
    return () => window.removeEventListener(DATA_CHANGED_EVENT, reloadAllFromStorage);
  }, [reloadAllFromStorage]);

  // Warn when the device refuses to save (usually because browser storage is full)
  useEffect(() => {
    const onStorageError = () => setStorageError(true);
    window.addEventListener(STORAGE_ERROR_EVENT, onStorageError);
    return () => window.removeEventListener(STORAGE_ERROR_EVENT, onStorageError);
  }, []);

  // Load all data on mount
  useEffect(() => {
    const loadedProjects = StorageService.getProjects();
    const activeId = StorageService.getCurrentProjectId();
    setProjects(loadedProjects);
    setCurrentProjectId(activeId);

    setContracts(StorageService.getContracts(activeId));
    setEstimates(StorageService.getEstimates(activeId));
    setPlans(StorageService.getPlans(activeId));
    setConsultants(StorageService.getConsultants(activeId));
    setTasks(StorageService.getTasks(activeId));
    setDocuments(StorageService.getDocuments(activeId));
    setTimelineItems(StorageService.getTimelineItems(activeId));
  }, []);

  // Sync data when currentProjectId changes
  const handleSelectProject = (projectId: string) => {
    setCurrentProjectId(projectId);
    StorageService.setCurrentProjectId(projectId);
    setContracts(StorageService.getContracts(projectId));
    setEstimates(StorageService.getEstimates(projectId));
    setPlans(StorageService.getPlans(projectId));
    setConsultants(StorageService.getConsultants(projectId));
    setTasks(StorageService.getTasks(projectId));
    setDocuments(StorageService.getDocuments(projectId));
    setTimelineItems(StorageService.getTimelineItems(projectId));
  };

  const currentProject = useMemo(() => {
    return projects.find((p) => p.id === currentProjectId) || projects[0] || null;
  }, [projects, currentProjectId]);

  // Real-time calculation
  const reportData = useMemo(() => {
    if (!currentProjectId) {
      return {
        project: currentProject,
        items: [],
        totals: {
          targetBudget: 0,
          contingency: 0,
          signedContracts: 0,
          approvedChanges: 0,
          totalCommitted: 0,
          paidToDate: 0,
          pendingEstimates: 0,
          totalForecast: 0,
          variance: 0,
          variancePercent: 0,
          executionPercent: 0,
          commitmentPercent: 0,
          isOverBudget: false,
        },
      };
    }
    return StorageService.calculateBudgetReport(currentProjectId);
  }, [currentProjectId, contracts, estimates, currentProject]);

  // Handlers for Projects
  const handleCreateProject = (newProj: Project) => {
    const updated = [newProj, ...projects];
    setProjects(updated);
    StorageService.saveProjects(updated);
    handleSelectProject(newProj.id);
  };

  const handleUpdateProject = (updatedProj: Project) => {
    const updated = projects.map((p) => (p.id === updatedProj.id ? updatedProj : p));
    setProjects(updated);
    StorageService.saveProjects(updated);
  };

  const handleUpdateCategoryAllocation = (category: string, amount: number) => {
    if (!currentProjectId) return;
    const updated = StorageService.setCategoryAllocation(currentProjectId, category, amount);
    if (updated) {
      setProjects(projects.map((p) => (p.id === updated.id ? updated : p)));
    }
  };

  // Handlers for Plans
  const handleAddPlan = (planData: Omit<BlueprintPlan, 'id' | 'createdAt'>) => {
    const newPlan: BlueprintPlan = {
      ...planData,
      id: `plan-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const allPlans = StorageService.getPlans();
    const updated = [newPlan, ...allPlans];
    StorageService.savePlans(updated);
    setPlans(updated.filter((p) => p.projectId === currentProjectId));
  };

  const handleUpdatePlan = (updatedPlan: BlueprintPlan) => {
    const allPlans = StorageService.getPlans();
    const updated = allPlans.map((p) => (p.id === updatedPlan.id ? updatedPlan : p));
    StorageService.savePlans(updated);
    setPlans(updated.filter((p) => p.projectId === currentProjectId));
  };

  const handleDeletePlan = (id: string) => {
    const allPlans = StorageService.getPlans();
    const updated = allPlans.filter((p) => p.id !== id);
    StorageService.savePlans(updated);
    setPlans(updated.filter((p) => p.projectId === currentProjectId));
  };

  // Handlers for Contracts
  const handleAddContract = (contractData: Omit<ContractorContract, 'id' | 'createdAt'>) => {
    const newContract: ContractorContract = {
      ...contractData,
      id: `cont-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const allContracts = StorageService.getContracts();
    const updated = [newContract, ...allContracts];
    StorageService.saveContracts(updated);
    setContracts(updated.filter((c) => c.projectId === currentProjectId));
  };

  const handleUpdateContract = (updatedContract: ContractorContract) => {
    const allContracts = StorageService.getContracts();
    const updated = allContracts.map((c) => (c.id === updatedContract.id ? updatedContract : c));
    StorageService.saveContracts(updated);
    setContracts(updated.filter((c) => c.projectId === currentProjectId));
  };

  const handleDeleteContract = (id: string) => {
    const allContracts = StorageService.getContracts();
    const updated = allContracts.filter((c) => c.id !== id);
    StorageService.saveContracts(updated);
    setContracts(updated.filter((c) => c.projectId === currentProjectId));
  };

  // Handlers for Estimates
  const handleAddEstimate = (estimateData: Omit<CostEstimate, 'id' | 'createdAt'>) => {
    const newEstimate: CostEstimate = {
      ...estimateData,
      id: `est-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const allEstimates = StorageService.getEstimates();
    const updated = [newEstimate, ...allEstimates];
    StorageService.saveEstimates(updated);
    setEstimates(updated.filter((e) => e.projectId === currentProjectId));
  };

  const handleUpdateEstimate = (updatedEstimate: CostEstimate) => {
    const allEstimates = StorageService.getEstimates();
    const updated = allEstimates.map((e) => (e.id === updatedEstimate.id ? updatedEstimate : e));
    StorageService.saveEstimates(updated);
    setEstimates(updated.filter((e) => e.projectId === currentProjectId));
  };

  const handleDeleteEstimate = (id: string) => {
    const allEstimates = StorageService.getEstimates();
    const updated = allEstimates.filter((e) => e.id !== id);
    StorageService.saveEstimates(updated);
    setEstimates(updated.filter((e) => e.projectId === currentProjectId));
  };

  const handleConvertEstimateToContract = (
    contractData: Omit<ContractorContract, 'id' | 'createdAt'>,
    estimateId: string
  ) => {
    // 1. Add new contract
    handleAddContract(contractData);
    // 2. Remove converted estimate
    handleDeleteEstimate(estimateId);
  };

  // Handlers for Consultants
  const handleAddConsultant = (data: Omit<PlannerConsultant, 'id' | 'createdAt'>) => {
    const newConsultant: PlannerConsultant = {
      ...data,
      id: `cons-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const allConsultants = StorageService.getConsultants();
    const updated = [newConsultant, ...allConsultants];
    StorageService.saveConsultants(updated);
    setConsultants(updated.filter((c) => c.projectId === currentProjectId));
  };

  const handleUpdateConsultant = (updated: PlannerConsultant) => {
    const allConsultants = StorageService.getConsultants();
    const list = allConsultants.map((c) => (c.id === updated.id ? updated : c));
    StorageService.saveConsultants(list);
    setConsultants(list.filter((c) => c.projectId === currentProjectId));
  };

  const handleDeleteConsultant = (id: string) => {
    const allConsultants = StorageService.getConsultants();
    const updated = allConsultants.filter((c) => c.id !== id);
    StorageService.saveConsultants(updated);
    setConsultants(updated.filter((c) => c.projectId === currentProjectId));
  };

  // Handlers for Tasks
  const handleAddTask = (data: Omit<UrgentTask, 'id' | 'createdAt'>) => {
    const newTask: UrgentTask = {
      ...data,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const allTasks = StorageService.getTasks();
    const updated = [newTask, ...allTasks];
    StorageService.saveTasks(updated);
    setTasks(updated.filter((t) => t.projectId === currentProjectId));
  };

  const handleUpdateTask = (updated: UrgentTask) => {
    const allTasks = StorageService.getTasks();
    const list = allTasks.map((t) => (t.id === updated.id ? updated : t));
    StorageService.saveTasks(list);
    setTasks(list.filter((t) => t.projectId === currentProjectId));
  };

  const handleDeleteTask = (id: string) => {
    const allTasks = StorageService.getTasks();
    const updated = allTasks.filter((t) => t.id !== id);
    StorageService.saveTasks(updated);
    setTasks(updated.filter((t) => t.projectId === currentProjectId));
  };

  // Handlers for Documents
  const handleAddDocument = (data: Omit<ProjectDocument, 'id' | 'uploadedAt'>) => {
    const newDoc: ProjectDocument = {
      ...data,
      id: `doc-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    const allDocs = StorageService.getDocuments();
    const updated = [newDoc, ...allDocs];
    if (!StorageService.saveDocuments(updated)) {
      // Roll back: the device refused to store the file, so do not show it as saved.
      StorageService.saveDocuments(allDocs);
      return false;
    }
    setDocuments(updated.filter((d) => d.projectId === currentProjectId));
    return true;
  };

  const handleDeleteDocument = (id: string) => {
    const allDocs = StorageService.getDocuments();
    const updated = allDocs.filter((d) => d.id !== id);
    StorageService.saveDocuments(updated);
    setDocuments(updated.filter((d) => d.projectId === currentProjectId));
  };

  // Handlers for Timeline Items (Schedule & Gantt)
  const handleAddTimelineItem = (data: Omit<TimelineItem, 'id'>) => {
    const newItem: TimelineItem = {
      ...data,
      id: `tl-${Date.now()}`,
    };
    const allItems = StorageService.getTimelineItems();
    const updated = [newItem, ...allItems];
    StorageService.saveTimelineItems(updated);
    setTimelineItems(updated.filter((t) => t.projectId === currentProjectId));
  };

  const handleUpdateTimelineItem = (updatedItem: TimelineItem) => {
    const allItems = StorageService.getTimelineItems();
    const list = allItems.map((t) => (t.id === updatedItem.id ? updatedItem : t));
    StorageService.saveTimelineItems(list);
    setTimelineItems(list.filter((t) => t.projectId === currentProjectId));
  };

  const handleDeleteTimelineItem = (id: string) => {
    const allItems = StorageService.getTimelineItems();
    const updated = allItems.filter((t) => t.id !== id);
    StorageService.saveTimelineItems(updated);
    setTimelineItems(updated.filter((t) => t.projectId === currentProjectId));
  };

  const handleResetData = () => {
    const syncOn = Boolean(getSyncStatus().accountEmail);
    const message = syncOn
      ? 'לאפס ולמחוק את כל הנתונים במכשיר הזה?\n\nהסנכרון דרך OneDrive פעיל: הנתונים לא יימחקו מ-OneDrive ומהמכשירים האחרים, ויחזרו למכשיר הזה בסנכרון הבא. כדי לעבוד במכשיר הזה בלי הנתונים, התנתק קודם מ-OneDrive.'
      : 'האם אתה בטוח שברצונך לאפס ולמחוק את כל הפרויקטים והנתונים כדי להישאר עם מערכת נקייה לחלוטין?';
    if (window.confirm(message)) {
      StorageService.resetAllData();
      setProjects([]);
      setCurrentProjectId('');
      setContracts([]);
      setEstimates([]);
      setPlans([]);
      setConsultants([]);
      setTasks([]);
      setDocuments([]);
      setTimelineItems([]);
    }
  };

  const handleDeleteProject = (projectId: string) => {
    const projToDelete = projects.find((p) => p.id === projectId);
    const projName = projToDelete?.name || 'הפרויקט';
    if (window.confirm(`האם אתה בטוח שברצונך למחוק את "${projName}" ואת כל הנתונים שלו?`)) {
      const remaining = StorageService.deleteProject(projectId);
      setProjects(remaining);
      const nextId = StorageService.getCurrentProjectId();
      setCurrentProjectId(nextId);
      if (nextId) {
        handleSelectProject(nextId);
      } else {
        setContracts([]);
        setEstimates([]);
        setPlans([]);
        setConsultants([]);
        setTasks([]);
        setDocuments([]);
        setTimelineItems([]);
      }
    }
  };

  const handleCreateDefaultCleanProject = () => {
    const cleanProject: Project = {
      id: `proj-${Date.now()}`,
      name: 'הפרויקט שלי',
      code: 'PRJ-01',
      location: 'ישראל',
      clientName: 'מזמין הפרויקט',
      description: 'פרויקט חדש ונקי להזנת תוכניות, חוזים ועלויות',
      targetBudget: 10000000,
      contingencyBudget: 500000,
      startDate: new Date().toISOString().split('T')[0],
      estimatedEndDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'planning',
      managerName: '',
      inspectorName: '',
    };
    handleCreateProject(cleanProject);
  };

  const handleNavigateFromBudget = (tab: ActiveTab, category?: TradeCategory) => {
    setNavCategoryFilter(category);
    setActiveTab(tab);
  };

  const missingPlansCount = plans.filter((p) => p.isMissing).length;
  const urgentTasksCount = tasks.filter((t) => t.priority === 'urgent' && t.status !== 'completed').length;
  const criticalMissingPlans = plans.filter((p) => p.status === 'missing_critical');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      {/* Top Header & Navigation */}
      <Header
        currentTab={activeTab}
        onTabChange={(tab) => {
          setNavCategoryFilter(undefined);
          setActiveTab(tab);
        }}
        projects={projects}
        currentProject={currentProject}
        onSelectProject={handleSelectProject}
        onOpenNewProject={() => {
          setProjectToEdit(null);
          setIsProjectModalOpen(true);
        }}
        onEditProject={() => {
          setProjectToEdit(currentProject);
          setIsProjectModalOpen(true);
        }}
        onDeleteProject={handleDeleteProject}
        onOpenPrintReport={() => setIsPrintReportModalOpen(true)}
        onResetData={handleResetData}
        onOpenSyncBackup={() => setIsSyncBackupModalOpen(true)}
        missingPlansCount={missingPlansCount}
        urgentTasksCount={urgentTasksCount}
      />

      {/* Main Workspace Viewport */}
      <main className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 ${isPrintReportModalOpen ? 'no-print' : ''}`}>
        {storageError && (
          <div
            role="alert"
            className="mb-4 p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-red-200 text-sm flex items-start justify-between gap-3 no-print"
          >
            <div>
              <div className="font-bold text-red-300 mb-1">השמירה במכשיר נכשלה – האחסון מלא</div>
              <div>
                השינוי האחרון לא נשמר ועלול להיעלם אחרי רענון הדף. מומלץ למחוק מסמכים גדולים ממאגר המסמכים
                ולהוריד קובץ גיבוי דרך ״סנכרון והעברה״.
              </div>
            </div>
            <button
              onClick={() => setStorageError(false)}
              className="text-red-300 hover:text-white text-xs font-semibold shrink-0"
            >
              סגור
            </button>
          </div>
        )}
        {/* Mobile PWA Install Banner */}
        <PWAInstallButton variant="banner" className="mb-4 sm:hidden" />

        {projects.length === 0 || !currentProject ? (
          <div className="py-12 sm:py-20 flex flex-col items-center justify-center text-center max-w-xl mx-auto px-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-6 shadow-xl shadow-amber-500/5">
              <Building2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-3">
              המערכת נקייה ומוכנה להזנת נתונים
            </h2>
            <p className="text-sm text-slate-400 mb-8 leading-relaxed">
              כל פרויקטי הדוגמה נמחקו ואופסו בהצלחה. כעת תוכל להקים את הפרויקט שלך, להגדיר תקציב יעד, ולהזין תוכניות, חוזים, אומדנים ומשימות.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full justify-center">
              <button
                onClick={() => {
                  setProjectToEdit(null);
                  setIsProjectModalOpen(true);
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Plus className="w-4 h-4" />
                הקם פרויקט חדש עכשיו
              </button>
              <button
                onClick={handleCreateDefaultCleanProject}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-medium text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <FolderPlus className="w-4 h-4 text-amber-400" />
                הקם פרויקט בסיסי בלחיצה
              </button>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'budget' && (
              <BudgetReport
                project={currentProject}
                reportData={reportData}
                contracts={contracts}
                estimates={estimates}
                onNavigateToTab={handleNavigateFromBudget}
                onOpenNewContract={() => setActiveTab('contracts')}
                onOpenNewEstimate={() => setActiveTab('estimates')}
                onOpenEditProject={() => {
                  setProjectToEdit(currentProject);
                  setIsProjectModalOpen(true);
                }}
                onOpenPrintReport={() => setIsPrintReportModalOpen(true)}
                onUpdateCategoryAllocation={handleUpdateCategoryAllocation}
                onUpdateProject={handleUpdateProject}
              />
            )}

            {activeTab === 'schedule' && (
              <ScheduleManager
                project={currentProject}
                timelineItems={timelineItems}
                budgetTotals={reportData.totals}
                onAddTimelineItem={handleAddTimelineItem}
                onUpdateTimelineItem={handleUpdateTimelineItem}
                onDeleteTimelineItem={handleDeleteTimelineItem}
              />
            )}

            {activeTab === 'plans' && (
              <PlansManager
                project={currentProject}
                plans={plans}
                onAddPlan={handleAddPlan}
                onUpdatePlan={handleUpdatePlan}
                onDeletePlan={handleDeletePlan}
              />
            )}

            {activeTab === 'contracts' && (
              <ContractsManager
                project={currentProject}
                contracts={contracts}
                onAddContract={handleAddContract}
                onUpdateContract={handleUpdateContract}
                onDeleteContract={handleDeleteContract}
                initialCategoryFilter={navCategoryFilter}
              />
            )}

            {activeTab === 'estimates' && (
              <EstimatesManager
                project={currentProject}
                estimates={estimates}
                onAddEstimate={handleAddEstimate}
                onUpdateEstimate={handleUpdateEstimate}
                onDeleteEstimate={handleDeleteEstimate}
                onConvertToContract={handleConvertEstimateToContract}
                initialCategoryFilter={navCategoryFilter}
              />
            )}

            {activeTab === 'consultants' && (
              <ConsultantsManager
                project={currentProject}
                consultants={consultants}
                onAddConsultant={handleAddConsultant}
                onUpdateConsultant={handleUpdateConsultant}
                onDeleteConsultant={handleDeleteConsultant}
              />
            )}

            {activeTab === 'tasks' && (
              <TasksManager
                project={currentProject}
                tasks={tasks}
                onAddTask={handleAddTask}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={handleDeleteTask}
              />
            )}

            {activeTab === 'documents' && (
              <DocumentsManager
                project={currentProject}
                documents={documents}
                onAddDocument={handleAddDocument}
                onDeleteDocument={handleDeleteDocument}
              />
            )}

            {activeTab === 'inspections' && (
              <InspectionReports projects={projects} currentProject={currentProject} />
            )}
          </>
        )}
      </main>

      {/* Clean Footer */}
      <footer className="no-print border-t border-slate-900 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            {currentProject ? `${currentProject.name} · קוד פרויקט ${currentProject.code || 'ללא קוד'} · מנהל פרויקט: ${currentProject.managerName || 'טרם הוגדר'}` : 'IDEAL · ניהול פרויקטי בנייה ותקציב'}
          </span>
          <span className="font-mono text-[11px] text-slate-600">
            IDEAL © {new Date().getFullYear()} · מערכת בקרה תקציבית והנדסית שוטפת
          </span>
        </div>
      </footer>

      {/* Printable Report Modal */}
      <PrintableReportModal
        isOpen={isPrintReportModalOpen}
        onClose={() => setIsPrintReportModalOpen(false)}
        project={currentProject}
        reportData={reportData}
        contracts={contracts}
        estimates={estimates}
        missingPlans={criticalMissingPlans}
        urgentTasks={tasks.filter((t) => t.priority === 'urgent')}
        allTasks={tasks}
        timelineItems={timelineItems}
      />

      {/* Project Modal (Create / Edit) */}
      <NewProjectModal
        isOpen={isProjectModalOpen}
        projectToEdit={projectToEdit}
        onClose={() => {
          setIsProjectModalOpen(false);
          setProjectToEdit(null);
        }}
        onSave={(proj) => {
          if (projectToEdit) {
            handleUpdateProject(proj);
          } else {
            handleCreateProject(proj);
          }
        }}
      />

      {/* Sync & Backup Modal */}
      <SyncBackupModal
        isOpen={isSyncBackupModalOpen}
        onClose={() => setIsSyncBackupModalOpen(false)}
        onDataRestored={reloadAllFromStorage}
      />

      {/* Offline Status Indicator */}
      <OfflineIndicator />
    </div>
  );
}
