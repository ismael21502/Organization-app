import { SCHEMA_VERSION } from '../constants';

/**
 * Generates and triggers download of the complete JSON backup.
 * Format: workshop-backup-YYYY-MM-DD.json
 */
export function exportBackup(data) {
  try {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0]; // YYYY-MM-DD
    const filename = `workshop-backup-${dateStr}.json`;

    const exportPayload = {
      schemaVersion: data.schemaVersion || SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      generator: 'Workshop v0.1.0',
      projects: data.projects || [],
      tasks: data.tasks || [],
      journal: data.journal || [],
      documentation: data.documentation || {
        requirements: [],
        decisions: [],
        notes: [],
      },
      timeSessions: data.timeSessions || [],
      settings: data.settings || { theme: 'dark' },
    };

    const jsonString = JSON.stringify(exportPayload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return { success: true, filename };
  } catch (error) {
    console.error('[Workshop Backup] Error exportando archivo:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Validates the structure and integrity of an imported JSON object.
 * Returns { valid: boolean, errors: string[], normalizedData?: object }
 */
export function validateImportData(rawJson) {
  const errors = [];

  if (!rawJson || typeof rawJson !== 'object') {
    return { valid: false, errors: ['El archivo no contiene un objeto JSON válido.'] };
  }

  if (typeof rawJson.schemaVersion !== 'number') {
    errors.push('Falta la propiedad obligatoria "schemaVersion" o tiene un formato incorrecto.');
  } else if (rawJson.schemaVersion > SCHEMA_VERSION) {
    errors.push(`Versión de esquema no compatible (${rawJson.schemaVersion}). La versión actual soportada es ${SCHEMA_VERSION}.`);
  }

  if (!Array.isArray(rawJson.projects)) {
    errors.push('El campo "projects" debe ser un arreglo.');
  } else {
    // Validate individual project items
    rawJson.projects.forEach((proj, idx) => {
      if (!proj.id || typeof proj.id !== 'string') {
        errors.push(`Proyecto en posición ${idx} carece de un "id" válido.`);
      }
      if (!proj.name || typeof proj.name !== 'string') {
        errors.push(`Proyecto en posición ${idx} carece de un "name" válido.`);
      }
      if (!proj.status || typeof proj.status !== 'string') {
        errors.push(`Proyecto ${proj.name || idx} carece de un "status" válido.`);
      }
    });
  }

  if (rawJson.tasks !== undefined && !Array.isArray(rawJson.tasks)) {
    errors.push('El campo "tasks" debe ser un arreglo.');
  }

  if (rawJson.journal !== undefined && !Array.isArray(rawJson.journal)) {
    errors.push('El campo "journal" debe ser un arreglo.');
  }

  if (rawJson.documentation !== undefined && (typeof rawJson.documentation !== 'object' || Array.isArray(rawJson.documentation))) {
    errors.push('El campo "documentation" debe ser un objeto.');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  // Normalize
  const normalizedData = {
    schemaVersion: rawJson.schemaVersion,
    projects: rawJson.projects.map(p => ({
      ...p,
      archived: Boolean(p.archived),
      progress: typeof p.progress === 'number' ? Math.max(0, Math.min(100, p.progress)) : 0,
      tags: Array.isArray(p.tags) ? p.tags : [],
      updatedAt: p.updatedAt || new Date().toISOString(),
      createdAt: p.createdAt || new Date().toISOString(),
    })),
    tasks: Array.isArray(rawJson.tasks) ? rawJson.tasks : [],
    journal: Array.isArray(rawJson.journal) ? rawJson.journal : [],
    documentation: rawJson.documentation && typeof rawJson.documentation === 'object'
      ? {
          requirements: Array.isArray(rawJson.documentation.requirements) ? rawJson.documentation.requirements : [],
          decisions: Array.isArray(rawJson.documentation.decisions) ? rawJson.documentation.decisions : [],
          notes: Array.isArray(rawJson.documentation.notes) ? rawJson.documentation.notes : [],
        }
      : { requirements: [], decisions: [], notes: [] },
    timeSessions: Array.isArray(rawJson.timeSessions) ? rawJson.timeSessions : [],
    settings: rawJson.settings && typeof rawJson.settings === 'object' ? rawJson.settings : { theme: 'dark' },
  };

  return { valid: true, errors: [], normalizedData };
}
