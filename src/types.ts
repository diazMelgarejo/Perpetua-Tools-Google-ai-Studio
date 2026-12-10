export interface DashboardData {
  episodic: {
    count: number;
    failures14d: number;
    latest: string;
    dailyActivity: { date: string; count: number }[];
  };
  lessons: {
    total: number;
    accepted: number;
    provisional: number;
  };
  candidates: {
    total: number;
    staged: number;
    graduated: number;
    rejected: number;
  };
  skills: {
    manifestCount: number;
    folderCount: number;
    names: string[];
  };
  system: {
    version: string;
    repo: string;
    mesh: string;
    invariants: number;
  };
}

export interface Candidate {
  id: string;
  key?: string;
  name?: string;
  claim: string;
  conditions: string[];
  evidence_ids?: string[];
  cluster_size?: number;
  canonical_salience?: number;
  staged_at?: string;
  status: 'staged' | 'accepted' | 'graduated' | 'rejected' | 'provisional';
  accepted_at?: string;
  rejected_at?: string;
  reviewer?: string;
  rationale?: string;
  rejection_reason?: string;
  decisions?: Array<{
    ts: string;
    action: string;
    reviewer: string;
    notes?: string;
  }>;
}

export interface Lesson {
  id: string;
  claim: string;
  conditions: string[];
  evidence_ids?: string[];
  status: string;
  accepted_at?: string;
  reviewer?: string;
  rationale?: string;
  cluster_size?: number;
  canonical_salience?: number;
  confidence?: number;
  score?: number;
  source_candidate?: string;
}

export interface EpisodicEntry {
  timestamp: string;
  skill: string;
  action: string;
  result: 'success' | 'failure' | string;
  detail: string;
  reflection?: string;
  importance?: number;
  pain_score?: number;
  confidence?: number;
  source?: {
    skill?: string;
    profile?: string;
    run_id?: string;
    commit_sha?: string;
  };
}

export interface SkillItem {
  name: string;
  path: string;
  description: string;
  hasKnowledge: boolean;
  hasStore: boolean;
  contentSummary: string;
  fullContent?: string;
}

export interface DocItem {
  id: string;
  name: string;
  category: string;
  path: string;
}

export interface Invariant {
  id: number;
  name: string;
  policy: string;
  status: string;
  level: string;
}
