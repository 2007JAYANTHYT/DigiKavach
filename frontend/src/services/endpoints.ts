export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    SUPABASE: '/auth/supabase',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  USERS: {
    PROFILE: '/users/profile',
    LANGUAGE: '/users/language',
    PROGRESS: '/users/progress',
    SCORE: '/users/score',
    ACHIEVEMENTS: '/users/achievements',
    DASHBOARD: '/users/dashboard',
    LEADERBOARD: '/users/leaderboard',
    EXPORT: '/users/me/export',
    DELETE_ACCOUNT: '/users/me',
  },
  LEARNING: {
    CATEGORIES: '/learning/categories',
    MODULES: '/learning/modules',
    PROGRESS: '/learning/progress',
  },
  SIMULATIONS: {
    LIST: '/simulations',
    ATTEMPTS: '/simulations/attempts',
    HISTORY: '/simulations/history',
  },
  QUIZ: {
    LIST: '/quizzes',
    ATTEMPTS: '/quizzes/attempts',
    HISTORY: '/quizzes/history',
  },
  ANALYZER: {
    ANALYZE: '/analyzer/analyze',
    CHECK_LINK: '/analyzer/check-link',
    CHAT: '/analyzer/chat',
  },
  EMERGENCY: {
    RESOURCES: '/emergency/resources',
  },
  REWARDS: {
    WALLET: '/rewards/wallet',
    DAILY_BONUS: '/rewards/daily-bonus',
    REDEEM: '/rewards/redeem',
  },
  ADMIN: {
    ANALYTICS: '/admin/analytics',
    USERS: '/admin/users',
    CONTENT: '/admin/content',
    AUDIT_LOGS: '/admin/audit-logs',
  },
} as const;
