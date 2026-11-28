import { STORAGE_KEYS, SCHEMA_VERSION } from '../constants';
import { INITIAL_DATA } from './seedData';

/**
 * Initializes and loads Workshop application state from LocalStorage.
 * Falls back to initial seed data on first run or corrupt data.
 */
export function loadWorkshopData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DATA);
    if (!raw) {
      saveWorkshopData(INITIAL_DATA);
      return INITIAL_DATA;
    }

    const parsed = JSON.parse(raw);

    // Validate schema compatibility
    if (!parsed || typeof parsed !== 'object') {
      console.warn('[Workshop Storage] Datos inválidos encontrados. Inicializando datos por defecto.');
      saveWorkshopData(INITIAL_DATA);
      return INITIAL_DATA;
    }

    // Normalization to ensure all structural keys are present
    const normalized = {
      schemaVersion: parsed.schemaVersion || SCHEMA_VERSION,
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      journal: Array.isArray(parsed.journal) ? parsed.journal : [],
      documentation: parsed.documentation && typeof parsed.documentation === 'object' &&
        (parsed.documentation.requirements?.length || parsed.documentation.decisions?.length || parsed.documentation.notes?.length)
        ? {
            requirements: Array.isArray(parsed.documentation.requirements) ? parsed.documentation.requirements : [],
            decisions: Array.isArray(parsed.documentation.decisions) ? parsed.documentation.decisions : [],
            notes: Array.isArray(parsed.documentation.notes) ? parsed.documentation.notes : [],
          }
        : (INITIAL_DATA.documentation || { requirements: [], decisions: [], notes: [] }),
      timeSessions: Array.isArray(parsed.timeSessions) ? parsed.timeSessions : [],
      settings: parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : { theme: 'dark' },
    };

    return normalized;
  } catch (error) {
    console.error('[Workshop Storage] Error al leer LocalStorage:', error);
    return INITIAL_DATA;
  }
}

/**
 * Persists Workshop state to LocalStorage.
 */
export function saveWorkshopData(data) {
  try {
    if (!data || typeof data !== 'object') {
      throw new Error('Estructura de datos inválida para persistir.');
    }
    const payload = {
      ...data,
      schemaVersion: SCHEMA_VERSION,
    };
    localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(payload));
    return true;
  } catch (error) {
    console.error('[Workshop Storage] Error al guardar datos en LocalStorage:', error);
    return false;
  }
}

/**
 * Clears data to an empty baseline.
 */
export function createEmptyData() {
  return {
    schemaVersion: SCHEMA_VERSION,
    projects: [],
    tasks: [],
    journal: [],
    documentation: {
      requirements: [],
      decisions: [],
      notes: [],
    },
    timeSessions: [],
    settings: {
      theme: getStoredTheme(),
    },
  };
}

/**
 * Manages Theme persistence.
 */
export function getStoredTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // fallback
  }
  return 'dark'; // default theme is dark
}

export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light') {
    root.classList.remove('dark');
    root.classList.add('light');
  } else {
    root.classList.remove('light');
    root.classList.add('dark');
  }
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch (e) {
    console.error('Error saving theme', e);
  }
}
