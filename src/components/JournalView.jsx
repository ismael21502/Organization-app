import React, { useState, useMemo } from 'react';
import JournalEntryCard from './JournalEntryCard';
import { IconPlus, IconSearch, IconJournal, IconCalendar, IconFilter } from './Icons';

export default function JournalView({
  journal = [],
  projects = [],
  onOpenCreateEntry,
  onEditEntry,
  onDeleteEntry,
}) {
  const [projectFilter, setProjectFilter] = useState('ALL'); // 'ALL' | 'GLOBAL' | 'PRJ-xxx'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Map of project IDs
  const projectsMap = useMemo(() => {
    const map = {};
    projects.forEach(p => {
      map[p.id] = p;
    });
    return map;
  }, [projects]);

  // Extract all unique tags across entries
  const allTags = useMemo(() => {
    const tagsSet = new Set();
    journal.forEach(entry => {
      (entry.tags || []).forEach(t => tagsSet.add(t));
    });
    return Array.from(tagsSet).sort();
  }, [journal]);

  // Filter and sort entries in descending chronological order
  const filteredEntries = useMemo(() => {
    const filtered = journal.filter(entry => {
      // Project filter
      if (projectFilter === 'GLOBAL' && entry.projectId) return false;
      if (projectFilter !== 'ALL' && projectFilter !== 'GLOBAL' && entry.projectId !== projectFilter) return false;

      // Tag filter
      if (selectedTag && !(entry.tags || []).includes(selectedTag)) return false;

      // Date range filter
      if (startDate) {
        const entryDate = (entry.date || '').split('T')[0];
        if (entryDate < startDate) return false;
      }
      if (endDate) {
        const entryDate = (entry.date || '').split('T')[0];
        if (entryDate > endDate) return false;
      }

      // Search query (body, title, tags, ID)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = (entry.title || '').toLowerCase().includes(q);
        const matchesBody = (entry.body || '').toLowerCase().includes(q);
        const matchesId = (entry.id || '').toLowerCase().includes(q);
        const matchesTags = (entry.tags || []).some(t => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesBody && !matchesId && !matchesTags) return false;
      }

      return true;
    });

    // Sort descending chronologically
    return filtered.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  }, [journal, projectFilter, selectedTag, startDate, endDate, searchQuery]);

  const hasActiveFilters =
    projectFilter !== 'ALL' || selectedTag !== '' || startDate !== '' || endDate !== '' || searchQuery.trim() !== '';

  function handleResetFilters() {
    setProjectFilter('ALL');
    setSelectedTag('');
    setStartDate('');
    setEndDate('');
    setSearchQuery('');
  }

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#30363d]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center space-x-2">
            <span>Diario de Ingeniería y Bitácora</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
              {filteredEntries.length} de {journal.length} entradas
            </span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Registro cronológico libre para documentar avances, mediciones, notas de depuración y decisiones del taller.
          </p>
        </div>

        <button
          onClick={() => onOpenCreateEntry(null)}
          className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors shadow-sm"
        >
          <IconPlus className="w-3.5 h-3.5" />
          <span>Nueva Entrada en Bitácora</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#161b22] p-4 border border-zinc-200 dark:border-[#30363d] rounded space-y-3 text-xs">
        {/* Row 1: Search & Project */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar en el cuerpo, título o etiquetas del diario..."
              className="w-full pl-8 pr-3 py-1.5 bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <IconSearch className="w-3.5 h-3.5 absolute left-2.5 top-2 text-zinc-400" />
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-zinc-500 font-mono text-[11px] whitespace-nowrap">Proyecto:</span>
            <select
              value={projectFilter}
              onChange={e => setProjectFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">Todas las entradas (Proyectos y Globales)</option>
              <option value="GLOBAL">Solo Entradas Globales</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>
                  {p.id}: {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 2: Date Range and Tags */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
          <div className="flex items-center space-x-2">
            <span className="text-zinc-500 font-mono text-[11px] whitespace-nowrap flex items-center space-x-1">
              <IconCalendar className="w-3 h-3 text-zinc-400" />
              <span>Desde:</span>
            </span>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full px-2.5 py-1 font-mono text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-zinc-500 font-mono text-[11px] whitespace-nowrap flex items-center space-x-1">
              <IconCalendar className="w-3 h-3 text-zinc-400" />
              <span>Hasta:</span>
            </span>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="w-full px-2.5 py-1 font-mono text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-zinc-500 font-mono text-[11px] whitespace-nowrap">Etiqueta:</span>
            <select
              value={selectedTag}
              onChange={e => setSelectedTag(e.target.value)}
              className="w-full px-2.5 py-1 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Todas las etiquetas</option>
              {allTags.map(tag => (
                <option key={tag} value={tag}>
                  #{tag}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Clear filters notification */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-1 border-t border-zinc-100 dark:border-zinc-800/60 text-[11px]">
            <span className="text-zinc-400">Filtros aplicados a la bitácora</span>
            <button
              onClick={handleResetFilters}
              className="text-blue-600 dark:text-blue-400 hover:underline font-mono"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {/* Chronological List of Entries (Descending) */}
      <div className="space-y-4">
        {filteredEntries.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded text-zinc-500 dark:text-zinc-400 space-y-3">
            <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 mx-auto flex items-center justify-center text-zinc-400">
              <IconJournal className="w-5 h-5" />
            </div>
            <p className="text-xs">No hay entradas de diario que coincidan con los filtros aplicados.</p>
            <button
              onClick={() => onOpenCreateEntry(null)}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium"
            >
              <IconPlus className="w-3.5 h-3.5" />
              <span>Crear primera entrada de bitácora</span>
            </button>
          </div>
        ) : (
          filteredEntries.map(entry => (
            <JournalEntryCard
              key={entry.id}
              entry={entry}
              project={entry.projectId ? projectsMap[entry.projectId] : null}
              showProjectBadge={true}
              onEdit={onEditEntry}
              onDelete={onDeleteEntry}
              onTagClick={tag => setSelectedTag(tag)}
            />
          ))
        )}
      </div>
    </div>
  );
}
