import React, { useMemo } from 'react';
import {
  PROJECT_STATUS,
  PROJECT_STATUS_META,
  TASK_STATUS,
  TASK_STATUS_META,
  TASK_PRIORITY_META,
  TASK_PRIORITY,
} from '../constants';
import { formatJournalDateTime } from '../utils/journalHelpers';
import {
  IconPlus,
  IconAlertTriangle,
  IconClock,
  IconChevronRight,
  IconTasks,
  IconJournal,
  IconProjects,
  IconCheck,
  IconTag,
} from './Icons';

export default function Dashboard({
  projects = [],
  tasks = [],
  journal = [],
  onOpenProjectModal,
  onOpenTaskModal,
  onOpenJournalModal,
  onSelectProject,
  onToggleTaskStatus,
  onNavigateToTasks,
  onNavigateToJournal,
}) {
  // Only active projects on dashboard (exclude archived, completed, abandoned)
  const activeProjects = projects.filter(
    p => !p.archived && (p.status === PROJECT_STATUS.ACTIVE || p.status === PROJECT_STATUS.PAUSED)
  );

  // Projects strictly marked as ACTIVE
  const strictlyActiveProjects = projects.filter(
    p => !p.archived && p.status === PROJECT_STATUS.ACTIVE
  );

  // Projects with blockers
  const blockedProjects = projects.filter(
    p =>
      !p.archived &&
      p.blocker &&
      p.blocker.trim().length > 0 &&
      p.status !== PROJECT_STATUS.COMPLETED &&
      p.status !== PROJECT_STATUS.ABANDONED
  );

  // Average progress of active projects
  const avgProgress =
    strictlyActiveProjects.length > 0
      ? Math.round(
          strictlyActiveProjects.reduce((acc, p) => acc + (p.progress || 0), 0) /
            strictlyActiveProjects.length
        )
      : 0;

  // Active tasks for dashboard (pending & in_progress)
  const activeTasks = tasks.filter(t => t.status !== TASK_STATUS.COMPLETED);
  const sortedDashboardTasks = [...activeTasks].sort((a, b) => {
    if (a.status === TASK_STATUS.IN_PROGRESS && b.status !== TASK_STATUS.IN_PROGRESS) return -1;
    if (a.status !== TASK_STATUS.IN_PROGRESS && b.status === TASK_STATUS.IN_PROGRESS) return 1;
    if (a.priority === TASK_PRIORITY.HIGH && b.priority !== TASK_PRIORITY.HIGH) return -1;
    return 0;
  });

  // Recent journal entries (sorted descending)
  const recentJournalEntries = useMemo(() => {
    return [...journal].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)).slice(0, 4);
  }, [journal]);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-fadeIn">
      {/* Header and Quick Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#30363d]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center space-x-2">
            <span>Panel de Control</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
              Workspace Activo
            </span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Resumen operativo enfocado en ejecución técnica y desbloqueo de proyectos.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onOpenProjectModal()}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors shadow-sm"
          >
            <IconPlus className="w-3.5 h-3.5" />
            <span>Nuevo Proyecto</span>
          </button>
          <button
            onClick={() => onOpenTaskModal(null, null)}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded transition-colors shadow-sm"
          >
            <IconPlus className="w-3.5 h-3.5" />
            <span>Nueva Tarea</span>
          </button>
          <button
            onClick={() => onOpenJournalModal(null)}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium bg-purple-600 hover:bg-purple-700 text-white rounded transition-colors shadow-sm"
          >
            <IconPlus className="w-3.5 h-3.5" />
            <span>Nueva Entrada de Diario</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            <span>Proyectos Activos</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
            {strictlyActiveProjects.length}
          </div>
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            de {projects.filter(p => !p.archived).length} no archivados
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            <span>Progreso Promedio</span>
            <span className="text-[10px] font-mono text-blue-500">{avgProgress}%</span>
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
            {avgProgress}%
          </div>
          <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${avgProgress}%` }}
            />
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            <span>Bloqueadores Activos</span>
            {blockedProjects.length > 0 ? (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            ) : (
              <span className="w-2 h-2 rounded-full bg-zinc-400" />
            )}
          </div>
          <div
            className={`mt-2 text-2xl font-bold font-mono ${
              blockedProjects.length > 0 ? 'text-rose-500' : 'text-zinc-900 dark:text-zinc-100'
            }`}
          >
            {blockedProjects.length}
          </div>
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            requieren atención técnica
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            <span>Bitácora / Diario</span>
            <span className="w-2 h-2 rounded-full bg-purple-500" />
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
            {journal.length}
          </div>
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            entradas cronológicas
          </div>
        </div>
      </div>

      {/* Blockers Section (High Priority Alert) */}
      {blockedProjects.length > 0 && (
        <div className="bg-rose-500/5 dark:bg-rose-950/20 border border-rose-500/30 rounded p-4 space-y-3">
          <div className="flex items-center space-x-2 text-rose-600 dark:text-rose-400">
            <IconAlertTriangle className="w-4 h-4 flex-shrink-0" />
            <h2 className="text-xs font-semibold uppercase tracking-wider font-mono">
              Bloqueadores Detectados ({blockedProjects.length})
            </h2>
          </div>
          <div className="space-y-2">
            {blockedProjects.map(proj => (
              <div
                key={proj.id}
                onClick={() => onSelectProject(proj.id)}
                className="flex items-start justify-between p-2.5 rounded bg-white dark:bg-[#161b22] border border-rose-200 dark:border-rose-900/40 hover:border-rose-400 cursor-pointer transition-all group"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                      {proj.id}
                    </span>
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {proj.name}
                    </span>
                  </div>
                  <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                    Obstáculo: {proj.blocker}
                  </p>
                </div>
                <span className="text-xs text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200 font-medium flex items-center space-x-1 flex-shrink-0">
                  <span>Ver detalle</span>
                  <IconChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Projects Table */}
      <div className="bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded overflow-hidden">
        <div className="p-4 border-b border-zinc-200 dark:border-[#30363d] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <IconProjects className="w-4 h-4 text-blue-500" />
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Proyectos en Curso y Pausados ({activeProjects.length})
            </h2>
          </div>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Excluye completados y abandonados
          </span>
        </div>

        {activeProjects.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-500 dark:text-zinc-400 space-y-2">
            <p>No hay proyectos activos en este momento.</p>
            <button
              onClick={() => onOpenProjectModal()}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium"
            >
              <IconPlus className="w-3.5 h-3.5" />
              <span>Registrar primer proyecto</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 dark:divide-[#30363d]">
            {activeProjects.map(project => {
              const statusMeta =
                PROJECT_STATUS_META[project.status] || PROJECT_STATUS_META[PROJECT_STATUS.ACTIVE];
              return (
                <div
                  key={project.id}
                  onClick={() => onSelectProject(project.id)}
                  className="p-4 hover:bg-zinc-50 dark:hover:bg-[#1c2128] transition-colors cursor-pointer group"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    {/* Left: ID, Name, Description, Next Action */}
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                          {project.id}
                        </span>
                        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-blue-500 transition-colors">
                          {project.name}
                        </h3>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                        {project.difficulty && (
                          <span
                            className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                            title={`Dificultad ${project.difficulty}/5`}
                          >
                            D{project.difficulty}
                          </span>
                        )}
                      </div>

                      {project.description && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
                          {project.description}
                        </p>
                      )}

                      {/* Next Action highlighted */}
                      {project.nextAction && (
                        <div className="flex items-center space-x-1.5 text-xs text-blue-600 dark:text-blue-400 font-medium">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                            Próxima acción:
                          </span>
                          <span>{project.nextAction}</span>
                        </div>
                      )}
                    </div>

                    {/* Right: Progress bar & estimates */}
                    <div className="flex items-center space-x-6 flex-shrink-0">
                      <div className="w-32 space-y-1">
                        <div className="flex justify-between text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                          <span>Avance</span>
                          <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                            {project.progress}%
                          </span>
                        </div>
                        <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-blue-600 h-1.5 rounded-full"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                      </div>

                      <div className="text-right text-xs font-mono text-zinc-500 dark:text-zinc-400 min-w-[70px]">
                        <div className="flex items-center justify-end space-x-1 text-zinc-700 dark:text-zinc-300">
                          <IconClock className="w-3 h-3 text-zinc-400" />
                          <span>{project.remainingEstimate || '--'}</span>
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          {project.initialEstimate ? `de ${project.initialEstimate}` : 'restante'}
                        </div>
                      </div>

                      <div className="text-zinc-400 group-hover:text-blue-500 transition-colors">
                        <IconChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Two-Column Grid: Active Tasks & Recent Journal Entries */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Global Pending & In Progress Tasks */}
        <div className="p-4 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-[#30363d]">
            <div className="flex items-center space-x-2">
              <IconTasks className="w-4 h-4 text-emerald-500" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 font-mono">
                Tareas Activas ({activeTasks.length})
              </h3>
            </div>
            <button
              onClick={onNavigateToTasks}
              className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-mono"
            >
              Ver todas ({tasks.length})
            </button>
          </div>

          {sortedDashboardTasks.length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No hay tareas pendientes ni en curso.
              </p>
              <button
                onClick={() => onOpenTaskModal(null, null)}
                className="inline-flex items-center space-x-1 text-xs text-blue-600 font-medium"
              >
                <IconPlus className="w-3 h-3" />
                <span>Crear nueva tarea</span>
              </button>
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
              {sortedDashboardTasks.slice(0, 6).map(task => {
                const priorityMeta =
                  TASK_PRIORITY_META[task.priority] || TASK_PRIORITY_META[TASK_PRIORITY.NONE];
                const isInProgress = task.status === TASK_STATUS.IN_PROGRESS;
                return (
                  <div
                    key={task.id}
                    className="p-2 rounded bg-zinc-50 dark:bg-zinc-800/40 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors flex items-center justify-between text-xs group"
                  >
                    <div className="flex items-center space-x-2 flex-1 min-w-0 pr-2">
                      <button
                        onClick={() =>
                          onToggleTaskStatus(
                            task.id,
                            isInProgress ? TASK_STATUS.COMPLETED : TASK_STATUS.IN_PROGRESS
                          )
                        }
                        className={`w-3.5 h-3.5 rounded flex items-center justify-center border transition-all flex-shrink-0 ${
                          isInProgress
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'border-zinc-300 dark:border-zinc-600 hover:border-zinc-500'
                        }`}
                        title={isInProgress ? 'Marcar completada' : 'Iniciar tarea'}
                      >
                        {isInProgress && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </button>

                      <span className="font-mono text-[10px] text-zinc-500 font-semibold flex-shrink-0">
                        {task.id}
                      </span>

                      <span className="font-medium text-zinc-800 dark:text-zinc-200 truncate">
                        {task.title}
                      </span>

                      {task.projectId && (
                        <span className="font-mono text-[9px] px-1 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 flex-shrink-0">
                          {task.projectId}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-2 flex-shrink-0">
                      {task.priority && task.priority !== TASK_PRIORITY.NONE && (
                        <span
                          className={`text-[9px] font-mono px-1 rounded border ${priorityMeta.badgeClass}`}
                        >
                          {priorityMeta.label}
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-mono ${
                          isInProgress ? 'text-blue-500 font-semibold' : 'text-zinc-400'
                        }`}
                      >
                        {isInProgress ? 'En curso' : 'Pendiente'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Journal Entries (Stage 3 Active) */}
        <div className="p-4 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-[#30363d]">
            <div className="flex items-center space-x-2">
              <IconJournal className="w-4 h-4 text-purple-500" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 font-mono">
                Diario y Bitácora Reciente
              </h3>
            </div>
            <button
              onClick={onNavigateToJournal}
              className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-mono"
            >
              Ver todas ({journal.length})
            </button>
          </div>

          {recentJournalEntries.length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No hay notas ni entradas de diario registradas aún.
              </p>
              <button
                onClick={() => onOpenJournalModal(null)}
                className="inline-flex items-center space-x-1 text-xs text-blue-600 font-medium"
              >
                <IconPlus className="w-3 h-3" />
                <span>Escribir primera entrada</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {recentJournalEntries.map(entry => (
                <div
                  key={entry.id}
                  onClick={onNavigateToJournal}
                  className="p-2.5 rounded bg-zinc-50 dark:bg-zinc-800/40 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer space-y-1 group"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-[10px] text-zinc-500 font-semibold">
                        {entry.id}
                      </span>
                      {entry.projectId ? (
                        <span className="font-mono text-[9px] px-1 rounded bg-blue-500/10 text-blue-500">
                          {entry.projectId}
                        </span>
                      ) : (
                        <span className="font-mono text-[9px] px-1 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-500">
                          Global
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[10px] text-zinc-400">
                      {formatJournalDateTime(entry.date)}
                    </span>
                  </div>

                  {entry.title && (
                    <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-blue-500">
                      {entry.title}
                    </div>
                  )}

                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                    {entry.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
