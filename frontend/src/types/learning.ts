export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  severity: 'low' | 'medium' | 'high';
  display_order: number;
}

export interface ModuleContentSections {
  what_is_this_scam: string;
  how_does_it_work: string;
  realistic_example: string;
  warning_signs: string[];
  manipulation_tactics: string;
  protection_steps: string[];
  victim_steps: string[];
}

export interface Module {
  id: string;
  category_id: string;
  title: string;
  slug: string;
  content: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration_minutes: number;
  display_order: number;
  created_at: string;
}

export interface ProgressItem {
  module_id: string;
  completed: boolean;
  progress_percent: number;
  last_accessed_at: string;
}
