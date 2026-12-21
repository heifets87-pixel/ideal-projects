/**
 * The project list that בנאיPro writes to OneDrive (Apps/IDEAL-Projects/projects-list.json)
 * so IDEAL פיקוח can offer the same project names. Only בנאיPro writes this file;
 * IDEAL פיקוח only reads it.
 */
import { stableStringify } from './syncModel';

export interface SharedProject {
  id: string;
  name: string;
  code?: string;
  location?: string;
  clientName?: string;
  status?: string;
}

type ProjectLike = { id?: unknown; name?: unknown; code?: unknown; location?: unknown; clientName?: unknown; status?: unknown };

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

export function sharedProjects(projects: ProjectLike[]): SharedProject[] {
  return projects
    .filter((p) => p && typeof p.id === 'string' && str(p.name))
    .map((p) => ({
      id: p.id as string,
      name: str(p.name)!,
      code: str(p.code),
      location: str(p.location),
      clientName: str(p.clientName),
      status: str(p.status),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'he'));
}

/** Fingerprint of the list, to write the file only when something changed. */
export function projectsListKey(list: SharedProject[]): string {
  return stableStringify(list);
}

export function projectsListFile(list: SharedProject[], now: Date = new Date()): string {
  return JSON.stringify({ format: 'ideal_projects_list_v1', app: 'בנאיPro', updatedAt: now.toISOString(), projects: list }, null, 2);
}
