import React, { useState } from 'react';
import { PROJECT_STATUS_META, PROJECT_STATUS } from '../constants';
import {
  IconArchive,
  IconUnarchive,
  IconTrash,
  IconChevronRight,
  IconClock,
  IconSearch,
} from './Icons';

export default function ArchiveView({
  projects = [],
  onUnarchiveProject,
  onDeleteProject,
  onSelectProject,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const archivedProjects = projects.filter(p => Boolean(p.archived));

  const filteredArchived = archivedProjects.filter(p => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      (p.id || '').toLowerCase().includes(q) ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      (p.tags || []).some(t => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#30363d]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center space-x-2">
            <span>Archivo Histórico</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
              {archivedProjects.length} proyectos
            </span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Proyectos retirados del flujo de trabajo activo. Todos los datos, notas y configuraciones se preservan intactos.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative bg-white dark:bg-[#161b22] p-3 border border-zinc-200 dark:border-[#30363d] rounded">
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Buscar en el archivo histórico por nombre, ID o etiqueta..."
          className="w-full pl-8 pr-3 py-1.5 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <IconSearch className="w-3.5 h-3.5 absolute left-5 top-5 text-zinc-400" />
      </div>

      {/* Projects List */}
      <div className="bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded overflow-hidden">
        {archivedProjects.length === 0 ? (
          <div className="p-12 text-center text-zinc-500 dark:text-zinc-400 space-y-2">
            <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 mx-auto flex items-center justify-center text-zinc-400">
              <IconArchive className="w-5 h-5" />
            </div>
            <p className="text-xs font-medium">El archivo está vacío.</p>
            <p className="text-[11px] text-zinc-400">
              Puedes archivar proyectos desde la vista de Proyectos o el detalle del proyecto.
            </p>
          </div>
        ) : filteredArchived.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-500">
            No se encontraron proyectos archivados que coincidan con la búsqueda.
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 dark:divide-[#30363d]">
            {filteredArchived.map(project => {
              const statusMeta = PROJECT_STATUS_META[project.status] || PROJECT_STATUS_META[PROJECT_STATUS.ACTIVE];
              return (
                <div
                  key={project.id}
                  className="p-4 hover:bg-zinc-50 dark:hover:bg-[#1c2128] transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                          {project.id}
                        </span>
                        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {project.name}
                        </h3>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${statusMeta.badgeClass}`}>
                          {statusMeta.label}
                        </span>
                      </div>

                      {project.description && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
                          {project.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400 font-mono text-[11px]">
                        <span>Progreso preservado: {project.progress}%</span>
                        {project.remainingEstimate && (
                          <span className="flex items-center space-x-1">
                            <IconClock className="w-3 h-3" />
                            <span>{project.remainingEstimate}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2 flex-shrink-0">
                      <button
                        onClick={() => onUnarchiveProject(project)}
                        className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded transition-colors"
                      >
                        <IconUnarchive className="w-3.5 h-3.5" />
                        <span>Reactivar</span>
                      </button>

                      <button
                        onClick={() => onSelectProject(project.id)}
                        className="flex items-center space-x-1 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 rounded transition-colors"
                      >
                        <span>Ver Datos</span>
                        <IconChevronRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => onDeleteProject(project)}
                        title="Eliminar permanentemente"
                        className="p-1.5 text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 rounded transition-colors"
                      >
                        <IconTrash className="w-4 h-4" />
                      </button>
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
