import React, { useState } from 'react';
import {
  CheckSquare2,
  Plus,
  Search,
  Calendar,
  AlertTriangle,
  User,
  Clock,
  CheckCircle2,
  X,
  Check,
  AlertCircle,
} from 'lucide-react';
import { UrgentTask, Project, TaskPriority, TaskStatus } from '../types';
import { StorageService } from '../services/storageService';
import { formatDate, isOverdue, daysUntil } from '../utils/formatters';

interface TasksManagerProps {
  project: Project;
  tasks: UrgentTask[];
  onAddTask: (task: Omit<UrgentTask, 'id' | 'createdAt'>) => void;
  onUpdateTask: (task: UrgentTask) => void;
  onDeleteTask: (id: string) => void;
}

export const TasksManager: React.FC<TasksManagerProps> = ({
  project,
  tasks,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('pending');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('urgent');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState('');
  const [assigneeName, setAssigneeName] = useState('');
  const [assigneeRole, setAssigneeRole] = useState('מנהל פרויקט');
  const [relatedCategory, setRelatedCategory] = useState<string>('תוכניות');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [notes, setNotes] = useState('');

  const availableTaskCategories = StorageService.getTaskCategories();

  const urgentPendingCount = tasks.filter((t) => t.priority === 'urgent' && t.status !== 'completed').length;
  const overdueCount = tasks.filter((t) => t.status !== 'completed' && isOverdue(t.dueDate)).length;

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      t.assigneeName.toLowerCase().includes(searchTerm.toLowerCase());

    let matchesStatus = true;
    if (statusFilter === 'pending') matchesStatus = t.status !== 'completed';
    if (statusFilter === 'completed') matchesStatus = t.status === 'completed';

    const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleToggleComplete = (task: UrgentTask) => {
    onUpdateTask({
      ...task,
      status: task.status === 'completed' ? 'todo' : 'completed',
    });
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const finalCategory = isCustomCategory ? customCategoryInput.trim() : relatedCategory;
    if (!finalCategory) return;

    if (isCustomCategory) {
      StorageService.addCustomTaskCategory(finalCategory);
    }

    onAddTask({
      projectId: project.id,
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      assigneeName: assigneeName.trim() || 'אינג׳ ערן כהן',
      assigneeRole: assigneeRole.trim() || 'מנהל פרויקט',
      relatedCategory: finalCategory as any,
      notes: notes.trim(),
    });

    // Reset Form
    setTitle('');
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setDescription('');
    setDueDate('');
    setAssigneeName('');
    setNotes('');
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>משימות דחופות ולו״ז לביצוע</span>
            <span className="text-xs text-slate-400 font-normal">
              (באחריות מי ומועד סיום)
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב אחר משימות קריטיות, תיאומים דחופים, אישורי חשבונות והסרת חסמים בשטח.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          הוסף משימה דחופה
        </button>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>משימות בעדיפות דחופה / קריטית</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 tracking-tight">
            {urgentPendingCount} לטיפול מיידי
          </div>
          <div className="text-xs text-slate-500 mt-1">עשויות לעכב התקדמות עבודה או תשלומים</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>משימות באיחור מלו״ז</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400 tracking-tight">
            {overdueCount} באיחור
          </div>
          <div className="text-xs text-slate-500 mt-1">עבר מועד היעד לביצוע</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>משימות שהושלמו</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
            {tasks.filter((t) => t.status === 'completed').length} בוצעו
          </div>
          <div className="text-xs text-slate-500 mt-1">מתוך {tasks.length} משימות שנרשמו</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="חפש לפי משימה או שם אחראי..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Status buttons */}
          <div className="flex items-center gap-1 p-1 bg-slate-950/60 rounded-lg border border-slate-800">
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                statusFilter === 'pending' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              לביצוע פעיל ({tasks.filter((t) => t.status !== 'completed').length})
            </button>
            <button
              onClick={() => setStatusFilter('completed')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                statusFilter === 'completed' ? 'bg-slate-800 text-emerald-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              הושלמו ({tasks.filter((t) => t.status === 'completed').length})
            </button>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                statusFilter === 'all' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              הכל ({tasks.length})
            </button>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="py-12 text-center text-slate-400 bg-slate-900 border border-slate-800 rounded-xl">
            <CheckSquare2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-medium">אין משימות להצגה.</p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isTaskOverdue = task.status !== 'completed' && isOverdue(task.dueDate);
            const daysLeft = daysUntil(task.dueDate);
            const isCompleted = task.status === 'completed';

            return (
              <div
                key={task.id}
                className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isCompleted
                    ? 'bg-slate-900/40 border-slate-800/60 opacity-70'
                    : isTaskOverdue
                    ? 'bg-rose-950/20 border-rose-800/40 hover:border-rose-600'
                    : task.priority === 'urgent'
                    ? 'bg-slate-900 border-amber-800/40 hover:border-amber-600'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Left side: Checkbox + details */}
                <div className="flex items-start gap-3 flex-1">
                  <button
                    onClick={() => handleToggleComplete(task)}
                    className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border transition-colors shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-600 border-emerald-500 text-on-accent'
                        : 'border-slate-600 hover:border-amber-400 bg-slate-800'
                    }`}
                  >
                    {isCompleted && <Check className="w-3.5 h-3.5" />}
                  </button>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                          task.priority === 'urgent'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : task.priority === 'high'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {task.priority === 'urgent' ? 'דחוף ביותר' : task.priority === 'high' ? 'עדיפות גבוהה' : 'רגיל'}
                      </span>

                      <span className="text-xs text-slate-400">
                        נושא: {task.relatedCategory}
                      </span>

                      {isTaskOverdue && (
                        <span className="text-[11px] text-rose-400 font-semibold flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          באיחור!
                        </span>
                      )}
                    </div>

                    <h3
                      className={`text-sm sm:text-base font-bold tracking-tight ${
                        isCompleted ? 'line-through text-slate-400' : 'text-white'
                      }`}
                    >
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="text-xs text-slate-400">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <User className="w-3.5 h-3.5 text-amber-400" />
                        <span>באחריות: <strong className="text-white">{task.assigneeName}</strong> ({task.assigneeRole})</span>
                      </div>

                      <div className="flex items-center gap-1.5 font-mono">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        <span>לו״ז יעד: {formatDate(task.dueDate)}</span>
                        {!isCompleted && daysLeft >= 0 && daysLeft <= 5 && (
                          <span className="text-amber-400 font-sans font-semibold">
                            ({daysLeft === 0 ? 'היום' : daysLeft === 1 ? 'מחר' : `${daysLeft} ימים נותרו`})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right side: Actions */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => handleToggleComplete(task)}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors"
                  >
                    {isCompleted ? 'החזר לביצוע' : 'סמן כבוצע'}
                  </button>

                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="text-xs text-slate-500 hover:text-rose-400 transition-colors p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Task Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-4 sm:p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                הוספת משימה דחופה
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">נושא המשימה *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: סגירת הסכם קבלן מעליות והעברת שרטוט פיר"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">תיאור ופירוט מה נדרש</label>
                <textarea
                  rows={2}
                  placeholder="פירוט הצעדים הנדרשים..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">עדיפות ודחיפות *</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="urgent">דחוף ביותר / קריטי</option>
                    <option value="high">עדיפות גבוהה</option>
                    <option value="medium">עדיפות רגילה</option>
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-300">תחום מקושר</label>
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
                      placeholder="הזן תחום (למשל: רישוי, בדיקות מעבדה)"
                      value={customCategoryInput}
                      onChange={(e) => setCustomCategoryInput(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-amber-400 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  ) : (
                    <select
                      value={relatedCategory}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setIsCustomCategory(true);
                          setCustomCategoryInput('');
                        } else {
                          setRelatedCategory(e.target.value);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                    >
                      {availableTaskCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="__custom__">➕ הקלד תחום שלא ברשימה...</option>
                    </select>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">באחריות מי (שם אחראי) *</label>
                  <input
                    type="text"
                    required
                    placeholder="שם האחראי לביצוע"
                    value={assigneeName}
                    onChange={(e) => setAssigneeName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">תפקיד האחראי</label>
                  <input
                    type="text"
                    placeholder="מנהל פרויקט, מפקח, אדריכל..."
                    value={assigneeRole}
                    onChange={(e) => setAssigneeRole(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">לו״ז יעד לביצוע (תאריך יעד) *</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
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
                  שמור משימה
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
