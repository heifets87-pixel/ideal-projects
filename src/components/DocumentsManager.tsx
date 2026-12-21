import React, { useState, useRef } from 'react';
import {
  FolderOpen,
  UploadCloud,
  FileText,
  FileCheck,
  Download,
  Eye,
  Trash2,
  Search,
  Filter,
  Plus,
  X,
  FileSpreadsheet,
  FileCode,
  File,
} from 'lucide-react';
import { ProjectDocument, Project, DocumentCategory } from '../types';
import { StorageService } from '../services/storageService';
import { formatDate, formatFileSize } from '../utils/formatters';
import { downloadSyncedFile } from '../sync/syncController';

/** Browser storage is about 5MB in total, and files are stored as text (about 1.37x larger). */
const MAX_FILE_BYTES = 2 * 1024 * 1024;

interface DocumentsManagerProps {
  project: Project;
  documents: ProjectDocument[];
  /** Returns false if the device could not store the document. */
  onAddDocument: (doc: Omit<ProjectDocument, 'id' | 'uploadedAt'>) => boolean;
  onDeleteDocument: (id: string) => void;
}

const CATEGORY_MAP: Record<string, { label: string; color: string }> = {
  estimate: { label: 'אומדן תקציבי', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  contract: { label: 'חוזה חתום', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  specification: { label: 'מפרט / כתב כמויות', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  plan: { label: 'תוכנית עבודה', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  quote: { label: 'הצעת מחיר', color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' },
  invoice: { label: 'חשבון / חשבונית', color: 'bg-teal-500/20 text-teal-300 border-teal-500/30' },
  protocol: { label: 'פרוטוקול אתר / פיקוח', color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
  other: { label: 'מסמך כללי', color: 'bg-slate-700 text-slate-300 border-slate-600' },
};

const getDocCategoryBadge = (cat: string) => {
  if (CATEGORY_MAP[cat]) return CATEGORY_MAP[cat];
  return { label: cat, color: 'bg-violet-500/20 text-violet-300 border-violet-500/30' };
};

export const DocumentsManager: React.FC<DocumentsManagerProps> = ({
  project,
  documents,
  onAddDocument,
  onDeleteDocument,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [previewDocument, setPreviewDocument] = useState<ProjectDocument | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('estimate');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const availableDocCategories = StorageService.getDocumentCategories();

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch =
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.notes && doc.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = categoryFilter === 'all' || doc.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.size > MAX_FILE_BYTES) {
      window.alert(
        `הקובץ "${file.name}" גדול מדי (${formatFileSize(file.size)}).\n` +
          `ניתן לשמור במכשיר קבצים עד ${formatFileSize(MAX_FILE_BYTES)}. ` +
          `לקבצים גדולים יותר מומלץ לשמור אותם ב-OneDrive ולרשום כאן רק את שם המסמך.`
      );
      e.target.value = '';
      return;
    }
    if (file) {
      setSelectedFile(file);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }

      // Read file as Data URL
      const reader = new FileReader();
      reader.onload = () => {
        setFileBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let finalCategory = category;
    if (isCustomCategory) {
      const customLabel = customCategoryInput.trim();
      if (!customLabel) return;
      finalCategory = StorageService.addCustomDocumentCategory(customLabel);
    }

    const fileName = selectedFile ? selectedFile.name : `${title}.pdf`;
    const fileSize = selectedFile ? selectedFile.size : 1024 * 1024 * 1.5;
    const fileType = selectedFile ? selectedFile.type : 'application/pdf';

    const saved = onAddDocument({
      projectId: project.id,
      title: title.trim(),
      category: finalCategory,
      fileName,
      fileSize,
      fileType,
      dataUrl: fileBase64 || undefined,
      notes: notes.trim(),
    });

    if (!saved) {
      window.alert(
        'לא ניתן לשמור את הקובץ: האחסון במכשיר מלא.\n' +
          'המסמך לא נשמר. מחק מסמכים גדולים ממאגר המסמכים ונסה שוב.'
      );
      return;
    }

    // Reset Form
    setTitle('');
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setNotes('');
    setSelectedFile(null);
    setFileBase64('');
    setIsUploadModalOpen(false);
  };

  const handleDownload = async (doc: ProjectDocument) => {
    const link = document.createElement('a');
    if (doc.dataUrl) {
      link.href = doc.dataUrl;
    } else if (doc.remoteFile) {
      // Uploaded from another device: fetch it from OneDrive
      try {
        const blob = await downloadSyncedFile(doc.remoteFile);
        link.href = URL.createObjectURL(blob);
      } catch {
        window.alert('לא ניתן להוריד את הקובץ מ-OneDrive. בדוק שאתה מחובר לאינטרנט ולחשבון Microsoft (סנכרון והעברה).');
        return;
      }
    } else {
      // Create text simulation content for sample files
      const blob = new Blob(
        [
          `מסמך פרויקט: ${doc.title}\nפרויקט: ${project.name}\nקובץ: ${doc.fileName}\nסוג: ${doc.category}\nתאריך: ${formatDate(
            doc.uploadedAt
          )}\nהערות: ${doc.notes || 'אין הערות'}`,
        ],
        { type: 'text/plain;charset=utf-8' }
      );
      link.href = URL.createObjectURL(blob);
    }
    link.download = doc.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getFileIcon = (fileName: string, category: DocumentCategory) => {
    if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv')) {
      return <FileSpreadsheet className="w-5 h-5 text-emerald-400" />;
    }
    if (fileName.endsWith('.pdf')) {
      return <FileText className="w-5 h-5 text-rose-400" />;
    }
    if (category === 'contract') {
      return <FileCheck className="w-5 h-5 text-amber-400" />;
    }
    return <File className="w-5 h-5 text-blue-400" />;
  };

  return (
    <div className="space-y-6">
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>מאגר מסמכים וקבצי פרויקט</span>
            <span className="text-xs text-slate-400 font-normal">
              (אומדנים, חוזים, מפרטים, תוכניות ופרוטוקולים)
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            העלאה, צפייה והורדה של מסמכי פרויקט: אומדנים תקציביים, הסכמים סגורים, כתבי כמויות ודוחות פיקוח.
          </p>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <UploadCloud className="w-3.5 h-3.5" />
          העלה מסמך / קובץ חדש
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="חפש לפי שם מסמך, סוג או שם קובץ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400">קטגוריית מסמך:</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-400"
          >
            <option value="all">כל המסמכים ({documents.length})</option>
            {availableDocCategories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400 bg-slate-900 border border-slate-800 rounded-xl">
            <FolderOpen className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-medium">לא נמצאו מסמכים.</p>
            <p className="text-xs text-slate-500 mt-1">לחץ על ״העלה מסמך / קובץ חדש״ להעלאת אומדן או חוזה.</p>
          </div>
        ) : (
          filteredDocs.map((doc) => {
            const cat = getDocCategoryBadge(doc.category);
            return (
              <div
                key={doc.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-4 transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-slate-800 border border-slate-700">
                        {getFileIcon(doc.fileName, doc.category)}
                      </div>
                      <div>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${cat.color}`}>
                          {cat.label}
                        </span>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          {formatFileSize(doc.fileSize)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <h3 className="font-bold text-slate-100 text-sm leading-snug">
                    {doc.title}
                  </h3>

                  <p className="text-xs font-mono text-slate-400 truncate mt-1" title={doc.fileName}>
                    {doc.fileName}
                  </p>

                  {doc.notes && (
                    <p className="text-xs text-slate-400 mt-2 bg-slate-950/60 p-2 rounded border border-slate-800">
                      {doc.notes}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500">
                    הועלה: {formatDate(doc.uploadedAt)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setPreviewDocument(doc)}
                      title="צפייה בפרטים"
                      className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDownload(doc)}
                      title="הורד קובץ"
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 flex items-center gap-1 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      הורד
                    </button>
                    <button
                      onClick={() => onDeleteDocument(doc.id)}
                      title="מחק מסמך"
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Upload Document Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-4 sm:p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-amber-400" />
                העלאת מסמך או אומדן לפרויקט
              </h3>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3.5 text-xs">
              {/* Drag & Drop File Zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-amber-400/60 rounded-xl p-6 text-center cursor-pointer transition-colors bg-slate-950/40"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <UploadCloud className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                {selectedFile ? (
                  <div>
                    <span className="font-bold text-white block">{selectedFile.name}</span>
                    <span className="text-[11px] text-slate-400 font-mono mt-0.5 block">
                      {formatFileSize(selectedFile.size)}
                    </span>
                  </div>
                ) : (
                  <div>
                    <span className="font-medium text-slate-200 block">
                      לחץ לבחירת קובץ מהמחשב (PDF, Excel, Word, DWG, תמונה)
                    </span>
                    <span className="text-[11px] text-slate-500 mt-1 block">
                      הקובץ יישמר במאגר הפרויקט ויהיה זמין לצפייה והורדה
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-slate-300 mb-1">כותרת המסמך *</label>
                <input
                  type="text"
                  required
                  placeholder="לדוגמה: אומדן מפורט לעבודות אינסטלציה שלב ב׳"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-300">סיווג קטגוריה *</label>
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
                    placeholder="הזן סיווג מסמך (למשל: טופס 4, אישור כיבוי אש, בדיקת בטון)"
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
                        setCategory(e.target.value as DocumentCategory);
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    {availableDocCategories.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                    <option value="__custom__">➕ הקלד סיווג ידנית שלא ברשימה...</option>
                  </select>
                )}
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות ודגשים לגבי המסמך</label>
                <textarea
                  rows={2}
                  placeholder="הערות שיופיעו בכרטיסיית המסמך..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
                >
                  העלה ושמור במאגר
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Document Modal */}
      {previewDocument && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl p-4 sm:p-6 text-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-white text-base truncate max-w-xs">{previewDocument.title}</h3>
              </div>
              <button
                onClick={() => setPreviewDocument(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500 shrink-0">שם קובץ מקורי:</span>
                  <span className="font-mono text-slate-200 min-w-0 break-all text-left" dir="ltr">{previewDocument.fileName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">סיווג מסמך:</span>
                  <span className="font-medium text-amber-300">{getDocCategoryBadge(previewDocument.category).label}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">גודל קובץ:</span>
                  <span className="font-mono text-slate-300">{formatFileSize(previewDocument.fileSize)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">תאריך העלאה:</span>
                  <span className="text-slate-300">{formatDate(previewDocument.uploadedAt)}</span>
                </div>
                {previewDocument.notes && (
                  <div className="pt-2 border-t border-slate-800">
                    <span className="text-slate-500 block mb-1">הערות:</span>
                    <span className="text-slate-300">{previewDocument.notes}</span>
                  </div>
                )}
              </div>

              {previewDocument.dataUrl && previewDocument.dataUrl.startsWith('data:image') && (
                <div className="max-h-60 overflow-hidden rounded-lg border border-slate-800">
                  <img
                    src={previewDocument.dataUrl}
                    alt={previewDocument.title}
                    className="w-full object-contain"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <button
                onClick={() => {
                  onDeleteDocument(previewDocument.id);
                  setPreviewDocument(null);
                }}
                className="text-rose-400 hover:text-rose-300 text-xs flex items-center gap-1"
              >
                <Trash2 className="w-4 h-4" />
                מחק מסמך
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewDocument(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs"
                >
                  סגור
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(previewDocument)}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  הורד קובץ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
