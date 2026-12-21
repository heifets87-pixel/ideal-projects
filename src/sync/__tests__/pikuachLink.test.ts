import { describe, it, expect } from 'vitest';
import { odName, inspectionFolderName, PROJECTS_LIST_FILE } from '../oneDriveNames';
import { sharedProjects, projectsListKey, projectsListFile } from '../projectsList';

describe('folder names match IDEAL פיקוח', () => {
  // Same cases as the IDEAL פיקוח check of its own odName
  it('keeps commas and Hebrew', () => {
    expect(inspectionFolderName('פרויקט 1, בית ספר')).toBe('פרויקט 1, בית ספר');
  });
  it('cleans characters OneDrive does not allow', () => {
    expect(inspectionFolderName('שכונה / א: "הכרם"')).toBe('שכונה א הכרם');
  });
  it('uses "ללא פרויקט" when there is no name', () => {
    expect(inspectionFolderName('')).toBe('ללא פרויקט');
  });
  it('cuts long names and trailing dots', () => {
    expect(odName('א'.repeat(100), 80)).toHaveLength(80);
    expect(odName('שם...')).toBe('שם');
  });
});

describe('project list for IDEAL פיקוח', () => {
  const projects = [
    { id: 'p2', name: 'קיבוץ ארז', code: 'X-2', location: 'ארז', clientName: '', status: 'construction', targetBudget: 5 },
    { id: 'p1', name: ' הרחבה אילות ', code: '', status: 'planning' },
    { id: 'p3', name: '   ' },
  ];
  it('keeps only named projects, without budgets, sorted by name', () => {
    const list = sharedProjects(projects);
    expect(list.map((p) => p.name)).toEqual(['הרחבה אילות', 'קיבוץ ארז']);
    expect(list[1]).toEqual({ id: 'p2', name: 'קיבוץ ארז', code: 'X-2', location: 'ארז', clientName: undefined, status: 'construction' });
    expect(JSON.stringify(list)).not.toContain('targetBudget');
  });
  it('the change key ignores order and time', () => {
    expect(projectsListKey(sharedProjects(projects))).toBe(projectsListKey(sharedProjects([...projects].reverse())));
  });
  it('file format', () => {
    const f = JSON.parse(projectsListFile(sharedProjects(projects), new Date('2026-12-21T10:00:00Z')));
    expect(f.format).toBe('ideal_projects_list_v1');
    expect(f.projects).toHaveLength(2);
    expect(PROJECTS_LIST_FILE).toBe('Apps/IDEAL-Projects/projects-list.json');
  });
});
