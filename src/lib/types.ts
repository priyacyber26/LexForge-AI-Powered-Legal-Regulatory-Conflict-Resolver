export type Severity = 'High' | 'Medium' | 'Low';

export interface Conflict {
  id: string;
  severity: Severity;
  clause: string;
  docAExcerpt: string;
  docBExcerpt: string;
  description: string;
  resolution: string;
  regulation: string;
}

export interface AnalysisStats {
  total: number;
  high: number;
  medium: number;
  low: number;
  complianceScore: number;
}

export interface Analysis {
  id: string;
  title: string;
  doc_a_name: string;
  doc_b_name: string;
  doc_a_chars: number;
  doc_b_chars: number;
  summary: string;
  conflicts: Conflict[];
  stats: AnalysisStats;
  created_at: string;
}

export interface NewAnalysis {
  title: string;
  doc_a_name: string;
  doc_b_name: string;
  doc_a_chars: number;
  doc_b_chars: number;
  summary: string;
  conflicts: Conflict[];
  stats: AnalysisStats;
}

export const severityStyles: Record<
  Severity,
  { badge: string; dot: string; text: string; ring: string }
> = {
  High: {
    badge: 'bg-red-50 text-red-700 border border-red-200',
    dot: 'bg-red-500',
    text: 'text-red-700',
    ring: 'ring-red-200',
  },
  Medium: {
    badge: 'bg-amber-50 text-amber-700 border border-amber-200',
    dot: 'bg-amber-500',
    text: 'text-amber-700',
    ring: 'ring-amber-200',
  },
  Low: {
    badge: 'bg-sky-50 text-sky-700 border border-sky-200',
    dot: 'bg-sky-500',
    text: 'text-sky-700',
    ring: 'ring-sky-200',
  },
};
