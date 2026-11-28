import React, { useState, useMemo } from 'react';
import { PROJECT_STATUS, PROJECT_STATUS_META, TASK_STATUS, DOC_TYPE, DOC_TYPE_META, DECISION_STATUS, DECISION_STATUS_META } from '../constants';
import { buildTaskTree } from '../utils/taskTree';
import TaskTreeItem from './TaskTreeItem';
import JournalEntryCard from './JournalEntryCard';
import DocModal from './DocModal';
import {
  IconChevronLeft,
  IconEdit,
  IconArchive,
  IconUnarchive,
  IconTrash,
  IconClock,
  IconTag,
  IconAlertTriangle,
  IconTasks,
  IconJournal,
  IconFileText,
  IconLayers,
  IconCheck,
  IconPlus,
  IconSearch,
  IconClipboardList,
  IconLightbulb,
  IconStickyNote,
} from './Icons';

export default function ProjectDetailView({
  project,
  tasks = [],
  journal = [],
  documentation = { requirements: [], decisions: [], notes: [] },
  onBack,
  onEdit,
  onArchive,
  onUnarchive,
  onDelete,
  onUpdateStatus,
  onOpenCreateTask,
  onEditTask,
  onDeleteTask,
  onToggleTaskStatus,
  onOpenCreateJournal,
  onEditJournal,
  onDeleteJournal,
  onSaveDoc,
  onDeleteDoc,
}) {
  const [activeTab, setActiveTab] = useState('overview'); // overview | tasks | journal | docs | time
  const [taskStatusFilter, setTaskStatusFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'COMPLETED'
  const [journalSearch, setJournalSearch] = useState('');

  // Documentation tab state
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [modalDocType, setModalDocType] = useState(DOC_TYPE.REQUIREMENT);
  const [editingDoc, setEditingDoc] = useState(null);
  const [docCategoryFilter, setDocCategoryFilter] = useState('ALL'); // 'ALL' | 'requirement' | 'decision' | 'note'
  const [docSearch, setDocSearch] = useState('');

  // Expand state for tasks in this project
  const [expandedTaskIds, setExpandedTaskIds] = useState(() => {
    const set = new Set();
    tasks.forEach(t => {
      if (t.projectId === project?.id && tasks.some(c => c.parentId === t.id)) {
        set.add(t.id);
      }
    });
    return set;
  });

  function handleToggleExpand(taskId) {
    setExpandedTaskIds(prev => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  }

  // Tasks specific to this project
  const projectTasks = useMemo(() => {
    if (!project) return [];
    return tasks.filter(t => t.projectId === project.id);
  }, [tasks, project]);

  const filteredProjectTasks = useMemo(() => {
    return projectTasks.filter(t => {
      if (taskStatusFilter === 'ACTIVE' && t.status === TASK_STATUS.COMPLETED) return false;
      if (taskStatusFilter === 'COMPLETED' && t.status !== TASK_STATUS.COMPLETED) return false;
      return true;
    });
  }, [projectTasks, taskStatusFilter]);

  // Hierarchical task tree for this project
  const projectTaskTree = useMemo(() => {
    if (!project) return [];
    const taskIdsInProject = new Set(filteredProjectTasks.map(t => t.id));

    const virtualRoots = filteredProjectTasks.filter(
      t => !t.parentId || !taskIdsInProject.has(t.parentId)
    );

    function buildBranch(parentId) {
      return filteredProjectTasks
        .filter(t => t.parentId === parentId)
        .map(t => ({
          ...t,
          children: buildBranch(t.id),
        }));
    }

    return virtualRoots.map(root => ({
      ...root,
      children: buildBranch(root.id),
    }));
  }, [project, filteredProjectTasks]);

  // Journal entries specific to this project
  const projectJournalEntries = useMemo(() => {
    if (!project) return [];
    return journal
      .filter(j => j.projectId === project.id)
      .filter(j => {
        if (!journalSearch.trim()) return true;
        const q = journalSearch.toLowerCase().trim();
        return (
          (j.title || '').toLowerCase().includes(q) ||
          (j.body || '').toLowerCase().includes(q) ||
          (j.tags || []).some(t => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  }, [journal, project, journalSearch]);

  // Documentation specific to this project
  const rawRequirements = useMemo(() => {
    if (!project) return [];
    return (documentation.requirements || []).filter(r => r.projectId === project.id);
  }, [documentation.requirements, project]);

  const rawDecisions = useMemo(() => {
    if (!project) return [];
    return (documentation.decisions || []).filter(d => d.projectId === project.id);
  }, [documentation.decisions, project]);

  const rawNotes = useMemo(() => {
    if (!project) return [];
    return (documentation.notes || []).filter(n => n.projectId === project.id);
  }, [documentation.notes, project]);

  const totalProjectDocs = rawRequirements.length + rawDecisions.length + rawNotes.length;

  const filteredRequirements = useMemo(() => {
    if (!docSearch.trim()) return rawRequirements;
    const q = docSearch.toLowerCase().trim();
    return rawRequirements.filter(r =>
      (r.title || '').toLowerCase().includes(q) ||
      (r.content || '').toLowerCase().includes(q)
    );
  }, [rawRequirements, docSearch]);

  const filteredDecisions = useMemo(() => {
    if (!docSearch.trim()) return rawDecisions;
    const q = docSearch.toLowerCase().trim();
    return rawDecisions.filter(d =>
      (d.title || '').toLowerCase().includes(q) ||
      (d.content || '').toLowerCase().includes(q) ||
      (d.context || '').toLowerCase().includes(q) ||
      (d.alternatives || '').toLowerCase().includes(q)
    );
  }, [rawDecisions, docSearch]);

  const filteredNotes = useMemo(() => {
    if (!docSearch.trim()) return rawNotes;
    const q = docSearch.toLowerCase().trim();
    return rawNotes.filter(n =>
      (n.title || '').toLowerCase().includes(q) ||
      (n.content || '').toLowerCase().includes(q)
    );
  }, [rawNotes, docSearch]);

  function handleOpenCreateDoc(type) {
    setModalDocType(type);
    setEditingDoc(null);
    setIsDocModalOpen(true);
  }

  function handleOpenEditDoc(doc, type) {
    setModalDocType(type);
    setEditingDoc(doc);
    setIsDocModalOpen(true);
  }

  function handleToggleDecisionStatus(decision) {
    const nextStatus = decision.status === DECISION_STATUS.CURRENT ? DECISION_STATUS.SUPERSEDED : DECISION_STATUS.CURRENT;
    onSaveDoc({
      ...decision,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    });
  }

  if (!project) return null;

  const statusMeta = PROJECT_STATUS_META[project.status] || PROJECT_STATUS_META[PROJECT_STATUS.ACTIVE];

  function formatDate(isoString) {
    if (!isoString) return '--';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('es-ES', {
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

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-fadeIn">
      {/* Top Navigation & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#30363d]">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-1.5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            title="Volver al listado"
          >
            <IconChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                {project.id}
              </span>
              <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {project.name}
              </h1>
              {project.archived && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/30">
                  Archivado
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Actualizado el {formatDate(project.updatedAt)}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          {/* Quick status dropdown */}
          <select
            value={project.status}
            onChange={e => onUpdateStatus(project.id, e.target.value)}
            className="px-2.5 py-1.5 text-xs font-medium bg-zinc-50 dark:bg-[#161b22] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {Object.values(PROJECT_STATUS_META).map(s => (
              <option key={s.id} value={s.id}>
                Estado: {s.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => onEdit(project)}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 rounded transition-colors"
          >
            <IconEdit className="w-3.5 h-3.5" />
            <span>Editar</span>
          </button>

          {project.archived ? (
            <button
              onClick={() => onUnarchive(project)}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded transition-colors"
            >
              <IconUnarchive className="w-3.5 h-3.5" />
              <span>Reactivar</span>
            </button>
          ) : (
            <button
              onClick={() => onArchive(project)}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 rounded transition-colors"
            >
              <IconArchive className="w-3.5 h-3.5" />
              <span>Archivar</span>
            </button>
          )}

          <button
            onClick={() => onDelete(project)}
            title="Eliminar proyecto permanentemente"
            className="p-1.5 text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 rounded transition-colors border border-transparent hover:border-rose-500/20"
          >
            <IconTrash className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* High-Density Engineering Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {/* Status */}
        <div className="p-3 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded">
          <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Estado Actual
          </div>
          <div className="mt-1 flex items-center space-x-1.5">
            <span className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`} />
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {statusMeta.label}
            </span>
          </div>
          <div className="text-[10px] text-zinc-500 mt-1 line-clamp-1">
            {statusMeta.description}
          </div>
        </div>

        {/* Progress */}
        <div className="p-3 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded">
          <div className="flex justify-between items-center text-[10px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            <span>Avance Total</span>
            <span className="text-blue-500 font-bold">{project.progress}%</span>
          </div>
          <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-blue-600 h-1.5 rounded-full transition-all"
              style={{ width: `${project.progress}%` }}
            />
          </div>
          <div className="text-[10px] font-mono text-zinc-500 mt-1">
            {project.progress === 100 ? 'Finalizado' : 'En ejecución'}
          </div>
        </div>

        {/* Time Estimates */}
        <div className="p-3 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded">
          <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Tiempo Restante
          </div>
          <div className="mt-1 text-sm font-bold font-mono text-zinc-900 dark:text-zinc-100 flex items-center space-x-1">
            <IconClock className="w-3.5 h-3.5 text-zinc-400" />
            <span>{project.remainingEstimate || '--'}</span>
          </div>
          <div className="text-[10px] font-mono text-zinc-500 mt-0.5">
            Estimación inicial: {project.initialEstimate || 'No definida'}
          </div>
        </div>

        {/* Difficulty */}
        <div className="p-3 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded">
          <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Dificultad (1–5)
          </div>
          <div className="mt-1 flex items-center space-x-1">
            {[1, 2, 3, 4, 5].map(lvl => (
              <span
                key={lvl}
                className={`w-3 h-3 rounded-sm ${
                  (project.difficulty || 3) >= lvl
                    ? 'bg-blue-600 dark:bg-blue-500'
                    : 'bg-zinc-200 dark:bg-zinc-700'
                }`}
              />
            ))}
            <span className="font-mono text-xs font-semibold ml-1.5 text-zinc-800 dark:text-zinc-200">
              {project.difficulty || 3}/5
            </span>
          </div>
          <div className="text-[10px] text-zinc-500 mt-1">
            Nivel de complejidad técnica
          </div>
        </div>

        {/* Estimated Cost */}
        <div className="p-3 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded">
          <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Costo Estimado
          </div>
          <div className="mt-1 text-sm font-bold font-mono text-zinc-900 dark:text-zinc-100">
            {project.estimatedCost || '0 USD'}
          </div>
          <div className="text-[10px] text-zinc-500 mt-0.5">
            Presupuesto hardware / servicios
          </div>
        </div>
      </div>

      {/* Next Action and Blocker Callouts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Next Action */}
        <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40 rounded space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold flex items-center space-x-1.5">
            <IconCheck className="w-3.5 h-3.5" />
            <span>Siguiente Acción Inmediata (Next Action)</span>
          </div>
          <p className="text-xs text-zinc-800 dark:text-zinc-200 font-medium">
            {project.nextAction || 'No se ha definido una acción inmediata. Define el siguiente paso para mantener el impulso.'}
          </p>
        </div>

        {/* Blocker */}
        <div className={`p-4 rounded space-y-1 border ${
          project.blocker
            ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40'
            : 'bg-zinc-50 dark:bg-[#161b22] border-zinc-200 dark:border-[#30363d]'
        }`}>
          <div className={`text-[10px] font-mono uppercase tracking-wider font-bold flex items-center space-x-1.5 ${
            project.blocker ? 'text-rose-600 dark:text-rose-400' : 'text-zinc-400'
          }`}>
            <IconAlertTriangle className="w-3.5 h-3.5" />
            <span>Bloqueador / Obstáculo</span>
          </div>
          <p className={`text-xs ${
            project.blocker ? 'text-rose-700 dark:text-rose-300 font-medium' : 'text-zinc-500 dark:text-zinc-400'
          }`}>
            {project.blocker || 'Sin bloqueadores registrados. El camino técnico está despejado.'}
          </p>
        </div>
      </div>

      {/* Internal Tabs */}
      <div className="bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded overflow-hidden">
        {/* Tab Headers */}
        <div className="flex border-b border-zinc-200 dark:border-[#30363d] bg-zinc-50 dark:bg-[#0d1117]/60 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 bg-white dark:bg-[#161b22]'
                : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <IconFileText className="w-3.5 h-3.5" />
            <span>Resumen y Metadatos</span>
          </button>

          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'tasks'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 bg-white dark:bg-[#161b22]'
                : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <IconTasks className="w-3.5 h-3.5" />
            <span>Tareas Jerárquicas</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
              {projectTasks.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('journal')}
            className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'journal'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 bg-white dark:bg-[#161b22]'
                : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <IconJournal className="w-3.5 h-3.5" />
            <span>Diario del Proyecto</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
              {projectJournalEntries.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('docs')}
            className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'docs'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 bg-white dark:bg-[#161b22]'
                : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <IconLayers className="w-3.5 h-3.5" />
            <span>Documentación</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
              {totalProjectDocs}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('time')}
            className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'time'
                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400 bg-white dark:bg-[#161b22]'
                : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <IconClock className="w-3.5 h-3.5" />
            <span>Sesiones de Tiempo</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Description */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono mb-2">
                  Descripción Técnica y Alcance
                </h3>
                <div className="p-4 bg-zinc-50 dark:bg-[#0d1117] border border-zinc-200 dark:border-[#30363d] rounded text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                  {project.description || 'Sin descripción registrada para este proyecto.'}
                </div>
              </div>

              {/* Tags */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono mb-2">
                  Etiquetas Técnicas
                </h3>
                {project.tags && project.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map(t => (
                      <span
                        key={t}
                        className="inline-flex items-center space-x-1 px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono text-xs border border-zinc-200 dark:border-zinc-700"
                      >
                        <IconTag className="w-3 h-3 text-zinc-400" />
                        <span>{t}</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500">No se han asignado etiquetas.</p>
                )}
              </div>

              {/* Technical Timestamps */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-zinc-200 dark:border-[#30363d] text-xs">
                <div>
                  <span className="text-zinc-400 font-mono text-[10px] uppercase block">Fecha de Creación</span>
                  <span className="text-zinc-700 dark:text-zinc-300 font-mono">{formatDate(project.createdAt)}</span>
                </div>
                <div>
                  <span className="text-zinc-400 font-mono text-[10px] uppercase block">Última Actualización</span>
                  <span className="text-zinc-700 dark:text-zinc-300 font-mono">{formatDate(project.updatedAt)}</span>
                </div>
                <div>
                  <span className="text-zinc-400 font-mono text-[10px] uppercase block">Fecha de Finalización</span>
                  <span className="text-zinc-700 dark:text-zinc-300 font-mono">{project.completedAt ? formatDate(project.completedAt) : 'Pendiente'}</span>
                </div>
              </div>
            </div>
          )}

          {/* Project Tasks Tab */}
          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-[#30363d]">
                <div className="flex items-center space-x-3">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Árbol de Tareas de {project.id}
                  </h3>
                  <div className="flex items-center space-x-1 text-xs">
                    <button
                      onClick={() => setTaskStatusFilter('ALL')}
                      className={`px-2 py-0.5 rounded font-mono text-[11px] transition-colors ${
                        taskStatusFilter === 'ALL'
                          ? 'bg-blue-600 text-white'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      Todas ({projectTasks.length})
                    </button>
                    <button
                      onClick={() => setTaskStatusFilter('ACTIVE')}
                      className={`px-2 py-0.5 rounded font-mono text-[11px] transition-colors ${
                        taskStatusFilter === 'ACTIVE'
                          ? 'bg-blue-600 text-white'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      Activas ({projectTasks.filter(t => t.status !== TASK_STATUS.COMPLETED).length})
                    </button>
                    <button
                      onClick={() => setTaskStatusFilter('COMPLETED')}
                      className={`px-2 py-0.5 rounded font-mono text-[11px] transition-colors ${
                        taskStatusFilter === 'COMPLETED'
                          ? 'bg-blue-600 text-white'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      Completadas ({projectTasks.filter(t => t.status === TASK_STATUS.COMPLETED).length})
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => onOpenCreateTask(null, project.id)}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors shadow-sm self-start sm:self-auto"
                >
                  <IconPlus className="w-3.5 h-3.5" />
                  <span>Nueva Tarea para {project.id}</span>
                </button>
              </div>

              {projectTaskTree.length === 0 ? (
                <div className="py-8 text-center text-zinc-500 space-y-2">
                  <p className="text-xs">No hay tareas registradas para este proyecto con el filtro actual.</p>
                  <button
                    onClick={() => onOpenCreateTask(null, project.id)}
                    className="inline-flex items-center space-x-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
                  >
                    <IconPlus className="w-3.5 h-3.5" />
                    <span>Registrar primera tarea</span>
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60 space-y-1">
                  {projectTaskTree.map(rootTask => (
                    <TaskTreeItem
                      key={rootTask.id}
                      task={rootTask}
                      depth={0}
                      expandedTaskIds={expandedTaskIds}
                      onToggleExpand={handleToggleExpand}
                      onToggleStatus={onToggleTaskStatus}
                      onEditTask={onEditTask}
                      onDeleteTask={onDeleteTask}
                      onAddSubtask={parent => onOpenCreateTask(parent.id, project.id)}
                      projectsMap={{ [project.id]: project }}
                      showProjectBadge={false}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Project Journal Tab (Stage 3) */}
          {activeTab === 'journal' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-[#30363d]">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center space-x-2">
                    <IconJournal className="w-4 h-4 text-purple-500" />
                    <span>Bitácora de {project.id}</span>
                  </h3>
                  <div className="relative flex-1 max-w-xs">
                    <input
                      type="text"
                      value={journalSearch}
                      onChange={e => setJournalSearch(e.target.value)}
                      placeholder="Buscar en la bitácora..."
                      className="w-full pl-7 pr-2.5 py-1 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <IconSearch className="w-3 h-3 absolute left-2 top-2 text-zinc-400" />
                  </div>
                </div>

                <button
                  onClick={() => onOpenCreateJournal(project.id)}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors shadow-sm self-start sm:self-auto"
                >
                  <IconPlus className="w-3.5 h-3.5" />
                  <span>Nueva Entrada para {project.id}</span>
                </button>
              </div>

              {projectJournalEntries.length === 0 ? (
                <div className="py-8 text-center text-zinc-500 space-y-2">
                  <p className="text-xs">No hay entradas de bitácora registradas para {project.id}.</p>
                  <button
                    onClick={() => onOpenCreateJournal(project.id)}
                    className="inline-flex items-center space-x-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
                  >
                    <IconPlus className="w-3.5 h-3.5" />
                    <span>Escribir primera entrada de bitácora</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {projectJournalEntries.map(entry => (
                    <JournalEntryCard
                      key={entry.id}
                      entry={entry}
                      project={project}
                      showProjectBadge={false}
                      onEdit={onEditJournal}
                      onDelete={onDeleteJournal}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="space-y-6">
              {/* Filter and Action Bar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-[#30363d]">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center space-x-1 text-xs">
                    <button
                      onClick={() => setDocCategoryFilter('ALL')}
                      className={`px-2.5 py-1 rounded font-mono text-[11px] transition-colors ${
                        docCategoryFilter === 'ALL'
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                      }`}
                    >
                      Todos ({totalProjectDocs})
                    </button>
                    <button
                      onClick={() => setDocCategoryFilter(DOC_TYPE.REQUIREMENT)}
                      className={`px-2.5 py-1 rounded font-mono text-[11px] transition-colors ${
                        docCategoryFilter === DOC_TYPE.REQUIREMENT
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                      }`}
                    >
                      Requisitos ({rawRequirements.length})
                    </button>
                    <button
                      onClick={() => setDocCategoryFilter(DOC_TYPE.DECISION)}
                      className={`px-2.5 py-1 rounded font-mono text-[11px] transition-colors ${
                        docCategoryFilter === DOC_TYPE.DECISION
                          ? 'bg-amber-600 text-white font-semibold'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                      }`}
                    >
                      Decisiones ({rawDecisions.length})
                    </button>
                    <button
                      onClick={() => setDocCategoryFilter(DOC_TYPE.NOTE)}
                      className={`px-2.5 py-1 rounded font-mono text-[11px] transition-colors ${
                        docCategoryFilter === DOC_TYPE.NOTE
                          ? 'bg-purple-600 text-white font-semibold'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                      }`}
                    >
                      Notas ({rawNotes.length})
                    </button>
                  </div>

                  {/* Search inside project docs */}
                  <div className="relative min-w-[200px]">
                    <input
                      type="text"
                      value={docSearch}
                      onChange={e => setDocSearch(e.target.value)}
                      placeholder="Buscar en documentación..."
                      className="w-full pl-7 pr-2.5 py-1 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <IconSearch className="w-3 h-3 absolute left-2 top-2 text-zinc-400" />
                  </div>
                </div>

                {/* Add Buttons Group */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleOpenCreateDoc(DOC_TYPE.REQUIREMENT)}
                    className="inline-flex items-center space-x-1 px-2.5 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded transition-colors"
                  >
                    <IconPlus className="w-3 h-3" />
                    <span>+ Requisito</span>
                  </button>
                  <button
                    onClick={() => handleOpenCreateDoc(DOC_TYPE.DECISION)}
                    className="inline-flex items-center space-x-1 px-2.5 py-1.5 text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded transition-colors"
                  >
                    <IconPlus className="w-3 h-3" />
                    <span>+ Decisión</span>
                  </button>
                  <button
                    onClick={() => handleOpenCreateDoc(DOC_TYPE.NOTE)}
                    className="inline-flex items-center space-x-1 px-2.5 py-1.5 text-xs font-medium text-purple-600 dark:text-purple-400 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 rounded transition-colors"
                  >
                    <IconPlus className="w-3 h-3" />
                    <span>+ Nota</span>
                  </button>
                </div>
              </div>

              {/* Document Sections */}
              <div className="space-y-8">
                {/* 1. REQUIREMENTS SECTION */}
                {(docCategoryFilter === 'ALL' || docCategoryFilter === DOC_TYPE.REQUIREMENT) && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-1.5 border-b border-zinc-200 dark:border-[#30363d]">
                      <div className="flex items-center space-x-2">
                        <IconClipboardList className="w-4 h-4 text-blue-500" />
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 font-mono uppercase tracking-wider">
                          Requisitos y Especificaciones
                        </h4>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {filteredRequirements.length}
                        </span>
                      </div>
                      <button
                        onClick={() => handleOpenCreateDoc(DOC_TYPE.REQUIREMENT)}
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1"
                      >
                        <IconPlus className="w-3 h-3" />
                        <span>Agregar</span>
                      </button>
                    </div>

                    {filteredRequirements.length === 0 ? (
                      <div className="p-4 rounded border border-dashed border-zinc-200 dark:border-[#30363d] text-center text-xs text-zinc-500">
                        No hay requisitos registrados para este proyecto.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-2.5">
                        {filteredRequirements.map(req => (
                          <div
                            key={req.id}
                            className="p-3.5 rounded bg-zinc-50 dark:bg-[#0d1117] border border-zinc-200 dark:border-[#30363d] hover:border-blue-500/30 transition-colors space-y-2 group"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center space-x-2">
                                <span className="font-mono text-xs font-bold text-blue-500 dark:text-blue-400">
                                  {req.id}
                                </span>
                                <h5 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                                  {req.title}
                                </h5>
                              </div>
                              <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => handleOpenEditDoc(req, DOC_TYPE.REQUIREMENT)}
                                  className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                                  title="Editar requisito"
                                >
                                  <IconEdit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => onDeleteDoc('requirements', req.id)}
                                  className="p-1 rounded hover:bg-rose-500/10 text-zinc-400 hover:text-rose-400"
                                  title="Eliminar requisito"
                                >
                                  <IconTrash className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap font-sans">
                              {req.content}
                            </p>
                            <div className="text-[10px] font-mono text-zinc-400 pt-1 border-t border-zinc-200 dark:border-[#30363d]/60">
                              Registrado: {formatDate(req.createdAt)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. DECISIONS SECTION */}
                {(docCategoryFilter === 'ALL' || docCategoryFilter === DOC_TYPE.DECISION) && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-1.5 border-b border-zinc-200 dark:border-[#30363d]">
                      <div className="flex items-center space-x-2">
                        <IconLightbulb className="w-4 h-4 text-amber-500" />
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 font-mono uppercase tracking-wider">
                          Registro de Decisiones Técnicas (ADR)
                        </h4>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          {filteredDecisions.length}
                        </span>
                      </div>
                      <button
                        onClick={() => handleOpenCreateDoc(DOC_TYPE.DECISION)}
                        className="text-xs text-amber-600 dark:text-amber-400 hover:underline flex items-center space-x-1"
                      >
                        <IconPlus className="w-3 h-3" />
                        <span>Agregar</span>
                      </button>
                    </div>

                    {filteredDecisions.length === 0 ? (
                      <div className="p-4 rounded border border-dashed border-zinc-200 dark:border-[#30363d] text-center text-xs text-zinc-500">
                        No hay decisiones técnicas registradas para este proyecto.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3">
                        {filteredDecisions.map(dec => {
                          const statusMeta = DECISION_STATUS_META[dec.status] || DECISION_STATUS_META[DECISION_STATUS.CURRENT];
                          return (
                            <div
                              key={dec.id}
                              className="p-3.5 rounded bg-zinc-50 dark:bg-[#0d1117] border border-zinc-200 dark:border-[#30363d] hover:border-amber-500/30 transition-colors space-y-2.5 group"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono text-xs font-bold text-amber-500 dark:text-amber-400">
                                    {dec.id}
                                  </span>
                                  <button
                                    onClick={() => handleToggleDecisionStatus(dec)}
                                    title="Clic para cambiar entre Vigente y Superada"
                                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium border cursor-pointer ${statusMeta.badgeClass}`}
                                  >
                                    {statusMeta.label}
                                  </button>
                                  <h5 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                                    {dec.title}
                                  </h5>
                                </div>
                                <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100 transition-opacity">
                                  <button
                                    onClick={() => handleOpenEditDoc(dec, DOC_TYPE.DECISION)}
                                    className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                                    title="Editar decisión"
                                  >
                                    <IconEdit className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => onDeleteDoc('decisions', dec.id)}
                                    className="p-1 rounded hover:bg-rose-500/10 text-zinc-400 hover:text-rose-400"
                                    title="Eliminar decisión"
                                  >
                                    <IconTrash className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Decision content */}
                              <div className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                                <div className="p-2.5 rounded bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d]/80 leading-relaxed font-sans whitespace-pre-wrap">
                                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-500 block mb-1">
                                    Decisión Adoptada:
                                  </span>
                                  {dec.content}
                                </div>

                                {dec.context && (
                                  <div className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed pl-2 border-l-2 border-zinc-300 dark:border-zinc-700">
                                    <strong className="font-mono text-[10px] uppercase text-zinc-400 block">Contexto del problema:</strong>
                                    {dec.context}
                                  </div>
                                )}

                                {dec.alternatives && (
                                  <div className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed pl-2 border-l-2 border-zinc-300 dark:border-zinc-700">
                                    <strong className="font-mono text-[10px] uppercase text-zinc-400 block">Alternativas descartadas:</strong>
                                    {dec.alternatives}
                                  </div>
                                )}
                              </div>

                              <div className="text-[10px] font-mono text-zinc-400 pt-1 border-t border-zinc-200 dark:border-[#30363d]/60 flex items-center justify-between">
                                <span>Fecha de decisión: {formatDate(dec.date || dec.createdAt)}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 3. NOTES SECTION */}
                {(docCategoryFilter === 'ALL' || docCategoryFilter === DOC_TYPE.NOTE) && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-1.5 border-b border-zinc-200 dark:border-[#30363d]">
                      <div className="flex items-center space-x-2">
                        <IconStickyNote className="w-4 h-4 text-purple-500" />
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 font-mono uppercase tracking-wider">
                          Notas Libres y Referencias Técnicas
                        </h4>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
                          {filteredNotes.length}
                        </span>
                      </div>
                      <button
                        onClick={() => handleOpenCreateDoc(DOC_TYPE.NOTE)}
                        className="text-xs text-purple-600 dark:text-purple-400 hover:underline flex items-center space-x-1"
                      >
                        <IconPlus className="w-3 h-3" />
                        <span>Agregar</span>
                      </button>
                    </div>

                    {filteredNotes.length === 0 ? (
                      <div className="p-4 rounded border border-dashed border-zinc-200 dark:border-[#30363d] text-center text-xs text-zinc-500">
                        No hay notas registradas para este proyecto.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {filteredNotes.map(note => (
                          <div
                            key={note.id}
                            className="p-3.5 rounded bg-zinc-50 dark:bg-[#0d1117] border border-zinc-200 dark:border-[#30363d] hover:border-purple-500/30 transition-colors space-y-2 flex flex-col justify-between group"
                          >
                            <div className="space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center space-x-2">
                                  <span className="font-mono text-xs font-bold text-purple-500 dark:text-purple-400">
                                    {note.id}
                                  </span>
                                  <h5 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                                    {note.title || 'Nota Técnica'}
                                  </h5>
                                </div>
                                <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100 transition-opacity">
                                  <button
                                    onClick={() => handleOpenEditDoc(note, DOC_TYPE.NOTE)}
                                    className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                                    title="Editar nota"
                                  >
                                    <IconEdit className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => onDeleteDoc('notes', note.id)}
                                    className="p-1 rounded hover:bg-rose-500/10 text-zinc-400 hover:text-rose-400"
                                    title="Eliminar nota"
                                  >
                                    <IconTrash className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                              <pre className="text-xs text-zinc-800 dark:text-zinc-200 font-mono whitespace-pre-wrap leading-relaxed bg-white dark:bg-[#161b22] p-2.5 rounded border border-zinc-200 dark:border-[#30363d]/80 overflow-x-auto">
                                {note.content}
                              </pre>
                            </div>
                            <div className="text-[10px] font-mono text-zinc-400 pt-1 border-t border-zinc-200 dark:border-[#30363d]/60">
                              Actualizada: {formatDate(note.updatedAt || note.createdAt)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'time' && (
            <div className="text-center py-8 space-y-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-500 mx-auto flex items-center justify-center">
                <IconClock className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Análisis de Tiempo Invertido
              </h3>
              <p className="text-xs text-zinc-500 max-w-md mx-auto">
                Estimación inicial: <strong>{project.initialEstimate || 'No asignada'}</strong> • Restante: <strong>{project.remainingEstimate || 'No asignada'}</strong>
              </p>
              <p className="text-[11px] text-zinc-400">
                Las sesiones de tiempo permitirán registrar bloques reales de trabajo dedicados a este proyecto.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Documentation Create/Edit Modal */}
      <DocModal
        isOpen={isDocModalOpen}
        onClose={() => {
          setIsDocModalOpen(false);
          setEditingDoc(null);
        }}
        onSave={onSaveDoc}
        doc={editingDoc}
        docType={modalDocType}
        projectId={project.id}
        allDocs={
          modalDocType === DOC_TYPE.REQUIREMENT
            ? (documentation.requirements || [])
            : modalDocType === DOC_TYPE.DECISION
            ? (documentation.decisions || [])
            : (documentation.notes || [])
        }
      />
    </div>
  );
}
