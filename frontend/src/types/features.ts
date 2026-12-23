export interface SimulationChoice {
  action: 'reported' | 'ignored' | 'fell_for_it';
  label: string;
}

export interface SimulationPayload {
  channel: string;
  sender: string;
  fictional_message: string;
  choices: SimulationChoice[];
  explanation: string;
}

export interface SimulationScenario {
  id: string;
  category_id: string;
  title: string;
  description: string;
  scenario_data: string;
  difficulty: string;
  points: number;
}

export interface SimulationAttemptResult {
  id: string;
  scenario_id: string;
  user_action: string;
  is_correct: boolean;
  score: number;
  time_taken_seconds: number;
  created_at: string;
}

export type RiskLevel = 'low' | 'moderate' | 'high' | 'unknown';

export interface RuleMatch {
  rule: string;
  description: string;
  severity: string;
}

export interface AnalyzeResponse {
  risk_level: RiskLevel;
  risk_label: string;
  confidence: number;
  summary: string;
  warning_signs: string[];
  matched_rules: RuleMatch[];
  message_analysis: string[];
  recommended_actions: string[];
  verification_steps: string[];
  ai_analysis: string | null;
  analysis_mode: string;
  disclaimer: string;
}

export interface LinkIndicator {
  code: string;
  title: string;
  description: string;
  severity: 'low' | 'moderate' | 'high';
}

export interface ParsedUrlBreakdown {
  defanged_url: string;
  scheme: string;
  hostname: string;
  registered_domain: string;
  tld: string;
  port: number | null;
  path: string;
  subdomain_count: number;
  is_official_domain: boolean;
  impersonated_brand: string | null;
}

export interface VirusTotalSummary {
  status: 'checked' | 'not_indexed' | 'skipped' | 'disabled' | 'unavailable';
  malicious: number;
  suspicious: number;
  harmless: number;
  undetected: number;
  reputation: number | null;
  flagged_engines: string[];
  categories: string[];
  last_analysis_date: number | null;
  message: string;
}

export interface LinkCheckResponse {
  risk_level: RiskLevel;
  risk_label: string;
  risk_score: number;
  confidence: number;
  summary: string;
  parsed: ParsedUrlBreakdown;
  indicators: LinkIndicator[];
  recommended_actions: string[];
  verification_steps: string[];
  virustotal: VirusTotalSummary | null;
  ai_analysis: string | null;
  analysis_mode: string;
  disclaimer: string;
}

export interface ScoreSummary {
  overall_score: number;
  quiz_score: number;
  simulation_score: number;
  modules_completed: number;
  total_points: number;
  level: number;
}

export interface AchievementItem {
  id: string;
  name: string;
  description: string;
  icon: string | null;
  points: number;
  earned_at: string | null;
}

export interface DashboardData {
  score: ScoreSummary;
  progress: Array<{
    module_id: string;
    completed: boolean;
    progress_percent: number;
    last_accessed_at: string;
  }>;
  achievements: AchievementItem[];
  streak: number;
}

export interface LeaderboardEntry {
  rank: number;
  display_name: string;
  total_points: number;
  level: number;
  overall_score: number;
  is_current_user: boolean;
}

export interface EmergencyResources {
  helpline: string;
  portal_url: string;
  portal_name: string;
  language: string;
  title: string;
  subtitle: string;
  disclaimer: string;
  warning: string;
  checklist: string[];
}
