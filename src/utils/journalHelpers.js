/**
 * Utilities for the chronological engineering journal.
 */

export function generateNextJournalId(journal = []) {
  const ids = journal
    .map(j => {
      const match = (j.id || '').match(/JRN-(\d+)/i);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter(num => !isNaN(num));
  const maxId = ids.length > 0 ? Math.max(...ids) : 0;
  return `JRN-${String(maxId + 1).padStart(3, '0')}`;
}

export function formatJournalDateTime(isoString) {
  if (!isoString) return '--';
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('es-ES', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

export function formatJournalDateOnly(isoString) {
  if (!isoString) return '--';
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return isoString;
  }
}
