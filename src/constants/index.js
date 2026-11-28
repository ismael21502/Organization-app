export const SCHEMA_VERSION = 1;

export const STORAGE_KEYS = {
  DATA: 'workshop_data_v1',
  THEME: 'workshop_theme',
};

export const PROJECT_STATUS = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  FUTURE: 'future',
  COMPLETED: 'completed',
  ABANDONED: 'abandoned',
};

export const PROJECT_STATUS_META = {
  [PROJECT_STATUS.ACTIVE]: {
    id: PROJECT_STATUS.ACTIVE,
    label: 'Activo',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    dotClass: 'bg-emerald-500',
    description: 'En desarrollo activo y prioritario',
  },
  [PROJECT_STATUS.PAUSED]: {
    id: PROJECT_STATUS.PAUSED,
    label: 'Pausado',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    dotClass: 'bg-amber-500',
    description: 'Detenido temporalmente por prioridades o bloqueadores',
  },
  [PROJECT_STATUS.FUTURE]: {
    id: PROJECT_STATUS.FUTURE,
    label: 'Futuro / Idea',
    badgeClass: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
    dotClass: 'bg-sky-500',
    description: 'Planificado para desarrollo posterior',
  },
  [PROJECT_STATUS.COMPLETED]: {
    id: PROJECT_STATUS.COMPLETED,
    label: 'Completado',
    badgeClass: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
    dotClass: 'bg-indigo-500',
    description: 'Concluido satisfactoriamente',
  },
  [PROJECT_STATUS.ABANDONED]: {
    id: PROJECT_STATUS.ABANDONED,
    label: 'Abandonado',
    badgeClass: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/30',
    dotClass: 'bg-zinc-400',
    description: 'Descartado o sin continuidad prevista',
  },
};

export const TASK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
};

export const TASK_STATUS_META = {
  [TASK_STATUS.PENDING]: {
    id: TASK_STATUS.PENDING,
    label: 'Pendiente',
    badgeClass: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
    dotClass: 'bg-zinc-400',
  },
  [TASK_STATUS.IN_PROGRESS]: {
    id: TASK_STATUS.IN_PROGRESS,
    label: 'En curso',
    badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    dotClass: 'bg-blue-500',
  },
  [TASK_STATUS.COMPLETED]: {
    id: TASK_STATUS.COMPLETED,
    label: 'Completada',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    dotClass: 'bg-emerald-500',
  },
};

export const TASK_PRIORITY = {
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
  NONE: 'none',
};

export const TASK_PRIORITY_META = {
  [TASK_PRIORITY.HIGH]: {
    id: TASK_PRIORITY.HIGH,
    label: 'Alta',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    dotClass: 'bg-rose-500',
  },
  [TASK_PRIORITY.MEDIUM]: {
    id: TASK_PRIORITY.MEDIUM,
    label: 'Media',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    dotClass: 'bg-amber-500',
  },
  [TASK_PRIORITY.LOW]: {
    id: TASK_PRIORITY.LOW,
    label: 'Baja',
    badgeClass: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
    dotClass: 'bg-sky-500',
  },
  [TASK_PRIORITY.NONE]: {
    id: TASK_PRIORITY.NONE,
    label: 'Normal',
    badgeClass: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
    dotClass: 'bg-zinc-400',
  },
};

export const SECTIONS = {
  DASHBOARD: 'dashboard',
  PROJECTS: 'projects',
  TASKS: 'tasks',
  JOURNAL: 'journal',
  SEARCH: 'search',
  ARCHIVE: 'archive',
  SETTINGS: 'settings',
};

// --- Documentation Constants ---

export const DOC_TYPE = {
  REQUIREMENT: 'requirement',
  DECISION: 'decision',
  NOTE: 'note',
};

export const DOC_TYPE_META = {
  [DOC_TYPE.REQUIREMENT]: {
    id: DOC_TYPE.REQUIREMENT,
    label: 'Requisito',
    pluralLabel: 'Requisitos',
    color: 'blue',
    dotClass: 'bg-blue-500',
    badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    description: 'Objetivos, restricciones y metas esperadas del proyecto.',
  },
  [DOC_TYPE.DECISION]: {
    id: DOC_TYPE.DECISION,
    label: 'Decisión',
    pluralLabel: 'Decisiones',
    color: 'amber',
    dotClass: 'bg-amber-500',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    description: 'Decisiones de arquitectura y diseño técnico con contexto.',
  },
  [DOC_TYPE.NOTE]: {
    id: DOC_TYPE.NOTE,
    label: 'Nota',
    pluralLabel: 'Notas Libres',
    color: 'purple',
    dotClass: 'bg-purple-500',
    badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    description: 'Apuntes rápidos, comandos, referencias técnicas y esquemáticos.',
  },
};

export const DECISION_STATUS = {
  CURRENT: 'current',
  SUPERSEDED: 'superseded',
};

export const DECISION_STATUS_META = {
  [DECISION_STATUS.CURRENT]: {
    id: DECISION_STATUS.CURRENT,
    label: 'Vigente',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  },
  [DECISION_STATUS.SUPERSEDED]: {
    id: DECISION_STATUS.SUPERSEDED,
    label: 'Superada',
    badgeClass: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/30',
  },
};
