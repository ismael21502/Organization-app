import React, { useState, useMemo } from 'react';
import { PROJECT_STATUS, PROJECT_STATUS_META } from '../constants';
import {
  IconPlus,
  IconClock,
  IconTag,
  IconArchive,
  IconEdit,
  IconChevronRight,
  IconAlertTriangle,
  IconSearch,
} from './Icons';

export default function ProjectsView({
  projects = [],
  onOpenNewProject,
  onEditProject,
  onArchiveProject,
  onSelectProject,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Exclude archived projects from the main projects view (archived live in ArchiveView)
  const nonArchivedProjects = useMemo(() => {
    return projects.filter(p => !p.archived);
  }, [projects]);

  // Filtered projects
  const filteredProjects = useMemo(() => {
    return nonArchivedProjects.filter(project => {
      // Status filter
      if (statusFilter !== 'ALL' && project.status !== statusFilter) {
        return false;
      }

      // Difficulty filter
      if (difficultyFilter !== 'ALL' && project.difficulty !== Number(difficultyFilter)) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesId = (project.id || '').toLowerCase().includes(query);
        const matchesName = (project.name || '').toLowerCase().includes(query);
        const matchesDesc = (project.description || '').toLowerCase().includes(query);
        const matchesNextAction = (project.nextAction || '').toLowerCase().includes(query);
        const matchesTags = (project.tags || []).some(t => t.toLowerCase().includes(query));

        if (!matchesId && !matchesName && !matchesDesc && !matchesNextAction && !matchesTags) {
          return false;
        }
      }

      return true;
    });
  }, [nonArchivedProjects, statusFilter, difficultyFilter, searchQuery]);

  return (
    <div className="p-6 space-y-5 max-w-7xl mx-auto animate-fadeIn">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#30363d]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center space-x-2">
            <span>Catálogo de Proyectos</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
              {filteredProjects.length} / {nonArchivedProjects.length}
            </span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Gestión completa de iniciativas técnicas, estimaciones, métricas y bloqueadores.
          </p>
        </div>

        <button
          onClick={onOpenNewProject}
          className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors shadow-sm"
        >
          <IconPlus className="w-3.5 h-3.5" />
          <span>Registrar Proyecto</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-white dark:bg-[#161b22] p-3 border border-zinc-200 dark:border-[#30363d] rounded text-xs">
        {/* Search */}
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, ID, etiqueta o próxima acción..."
            className="w-full pl-8 pr-3 py-1.5 bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <IconSearch className="w-3.5 h-3.5 absolute left-2.5 top-2 text-zinc-400" />
        </div>

        {/* Status Filter */}
        <div className="flex items-center space-x-2">
          <span className="text-zinc-500 dark:text-zinc-400 font-mono text-[11px] whitespace-nowrap">
            Estado:
          </span>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="ALL">Todos los Estados</option>
            {Object.values(PROJECT_STATUS_META).map(s => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty Filter */}
        <div className="flex items-center space-x-2">
          <span className="text-zinc-500 dark:text-zinc-400 font-mono text-[11px] whitespace-nowrap">
            Dificultad:
          </span>
          <select
            value={difficultyFilter}
            onChange={e => setDifficultyFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="ALL">Todas (1 a 5)</option>
            <option value="1">Nivel 1 — Simple</option>
            <option value="2">Nivel 2 — Moderado</option>
            <option value="3">Nivel 3 — Estándar</option>
            <option value="4">Nivel 4 — Complejo</option>
            <option value="5">Nivel 5 — Arquitectural</option>
          </select>
        </div>
      </div>

      {/* Projects List / Table */}
      <div className="bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded overflow-hidden">
        {filteredProjects.length === 0 ? (
          <div className="p-12 text-center text-zinc-500 dark:text-zinc-400 space-y-2">
            <p className="text-xs">No se encontraron proyectos con los criterios de búsqueda actuales.</p>
            {(statusFilter !== 'ALL' || difficultyFilter !== 'ALL' || searchQuery) && (
              <button
                onClick={() => {
                  setStatusFilter('ALL');
                  setDifficultyFilter('ALL');
                  setSearchQuery('');
                }}
                className="text-xs text-blue-600 hover:underline"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 dark:divide-[#30363d]">
            {filteredProjects.map(project => {
              const statusMeta = PROJECT_STATUS_META[project.status] || PROJECT_STATUS_META[PROJECT_STATUS.ACTIVE];
              return (
                <div
                  key={project.id}
                  className="p-4 hover:bg-zinc-50 dark:hover:bg-[#1c2128] transition-colors group"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left Column: ID, Name, Description, Tags, Next Action, Blocker */}
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                          {project.id}
                        </span>

                        <button
                          onClick={() => onSelectProject(project.id)}
                          className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:text-blue-500 transition-colors text-left"
                        >
                          {project.name}
                        </button>

                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${statusMeta.badgeClass}`}>
                          {statusMeta.label}
                        </span>

                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                          Dificultad: {project.difficulty}/5
                        </span>

                        {project.estimatedCost && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                            Costo: {project.estimatedCost}
                          </span>
                        )}
                      </div>

                      {project.description && (
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {project.description}
                        </p>
                      )}

                      {/* Next Action */}
                      {project.nextAction && (
                        <div className="text-xs text-blue-600 dark:text-blue-400 font-medium flex items-center space-x-1.5">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                            Siguiente acción:
                          </span>
                          <span>{project.nextAction}</span>
                        </div>
                      )}

                      {/* Blocker Alert */}
                      {project.blocker && (
                        <div className="text-xs text-rose-600 dark:text-rose-400 font-medium flex items-center space-x-1.5 bg-rose-500/10 px-2 py-1 rounded border border-rose-500/20">
                          <IconAlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>Bloqueador: {project.blocker}</span>
                        </div>
                      )}

                      {/* Tags */}
                      {project.tags && project.tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {project.tags.map(tag => (
                            <span
                              key={tag}
                              onClick={() => setSearchQuery(tag)}
                              className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800/80 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 hover:border-blue-400 cursor-pointer transition-colors"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Middle Column: Progress and Time */}
                    <div className="flex sm:items-center space-x-6 flex-shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-zinc-100 dark:border-zinc-800">
                      <div className="w-28 space-y-1">
                        <div className="flex justify-between text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                          <span>Progreso</span>
                          <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                            {project.progress}%
                          </span>
                        </div>
                        <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-blue-600 h-1.5 rounded-full transition-all"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                      </div>

                      <div className="text-right text-xs font-mono text-zinc-500 dark:text-zinc-400 min-w-[70px]">
                        <div className="flex items-center justify-end space-x-1 text-zinc-700 dark:text-zinc-300">
                          <IconClock className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{project.remainingEstimate || '--'}</span>
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          {project.initialEstimate ? `de ${project.initialEstimate}` : 'restante'}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => onEditProject(project)}
                          title="Editar proyecto"
                          className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <IconEdit className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => onArchiveProject(project)}
                          title="Archivar proyecto"
                          className="p-1.5 text-zinc-400 hover:text-amber-500 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <IconArchive className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => onSelectProject(project.id)}
                          className="flex items-center space-x-1 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded transition-colors ml-1"
                        >
                          <span>Detalles</span>
                          <IconChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
