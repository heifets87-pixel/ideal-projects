/**
 * OneDrive file/folder names, exactly as IDEAL פיקוח makes them (odName in its index.html),
 * so both apps find the same folder for the same project name.
 * No \ / : * ? " < > | # % or control characters, no trailing dot/space, limited length.
 */
export function odName(value: string, max = 60): string {
  let s = String(value || '')
    .replace(/[\\/:*?"<>|#%\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (s.length > max) s = s.slice(0, max).trim();
  s = s.replace(/[. ]+$/, '');
  return s || 'ללא שם';
}

/** Folder where IDEAL פיקוח saves its report PDFs, one sub-folder per project. */
export const INSPECTION_REPORTS_ROOT = 'IDEAL פיקוח/דוחות';

/** The sub-folder name IDEAL פיקוח uses for a project's reports. */
export function inspectionFolderName(projectName: string): string {
  return odName(projectName || 'ללא פרויקט', 80);
}

/** File that בנאיPro writes (and IDEAL פיקוח only reads) with the list of projects. */
export const PROJECTS_LIST_FILE = 'Apps/IDEAL-Projects/projects-list.json';
