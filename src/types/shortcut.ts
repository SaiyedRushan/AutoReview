export interface ShortcutUser {
  id: string;
  profile: {
    mention_name: string;
    name: string;
    email_address?: string;
  };
}

export interface ShortcutEpic {
  id: number;
  name: string;
  description?: string;
}

export interface ShortcutStory {
  id: number;
  name: string;
  story_type: 'feature' | 'bug' | 'chore';
  estimate?: number;
  completed_at?: string;
  epic_id?: number;
  owner_ids: string[];
  workflow_state_id: number;
  labels?: Array<{ id: number; name: string }>;
  project_id?: number;
}

export interface ShortcutProject {
  id: number;
  name: string;
  description?: string;
}

export interface ShortcutWorkflowState {
  id: number;
  name: string;
  type: 'unstarted' | 'started' | 'done';
}

export interface PerformanceMetrics {
  totalTickets: number;
  byType: {
    feature: number;
    bug: number;
    chore: number;
  };
  storyPointsCompleted: number;
  epicsContributed: string[];
  projectsWorkedOn: string[];
  ticketsByMonth: Record<string, number>;
}

export interface PerformanceData {
  users: string[];
  year: number;
  quarter: number;
  metrics: PerformanceMetrics;
  stories: ShortcutStory[];
  epics: ShortcutEpic[];
  summary?: string;
}

