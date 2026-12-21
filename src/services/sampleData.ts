import {
  Project,
  ContractorContract,
  CostEstimate,
  BlueprintPlan,
  PlannerConsultant,
  UrgentTask,
  ProjectDocument,
  TimelineItem,
  ProjectMilestone,
} from '../types';

/**
 * Clean data arrays - All mock and sample projects have been removed
 * to allow entering clean project data from scratch.
 */
export const INITIAL_PROJECTS: Project[] = [];
export const INITIAL_CONTRACTS: ContractorContract[] = [];
export const INITIAL_ESTIMATES: CostEstimate[] = [];
export const INITIAL_PLANS: BlueprintPlan[] = [];
export const INITIAL_CONSULTANTS: PlannerConsultant[] = [];
export const INITIAL_TASKS: UrgentTask[] = [];
export const INITIAL_DOCUMENTS: ProjectDocument[] = [];
export const INITIAL_TIMELINE_ITEMS: TimelineItem[] = [];
export const INITIAL_MILESTONES: ProjectMilestone[] = [];
