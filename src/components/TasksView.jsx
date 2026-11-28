import React, { useState, useMemo } from 'react';
import { TASK_STATUS, TASK_STATUS_META, TASK_PRIORITY, TASK_PRIORITY_META } from '../constants';
import { buildTaskTree } from '../utils/taskTree';
import TaskTreeItem from './TaskTreeItem';
import {
  IconPlus,
  IconSearch,
  IconTasks,
  IconChevronDown,
  IconChevronRight,
  IconCheck,
  IconClock,
} from './Icons';

export default function TasksView({
  tasks = [],
  projects = [],
  onOpenCreateTask,
  onEditTask,
  onDeleteTask,
  onToggleTaskStatus,
}) {
  const [projectFilter, setProjectFilter] = useState('ALL'); // 'ALL' | 'GLOBAL' | 'PRJ-xxx'
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'pending' | 'in_progress' | 'completed'
  const [priorityFilter, setPriorityFilter] = useState('ALL'); // 'ALL' | 'high' | 'medium' | 'low'
  const [searchQuery, setSearchQuery] = useState('');

  // Map of project IDs to project objects for rapid lookup
  const projectsMap = useMemo(() => {
    const map = {};
    projects.forEach(p => {
      map[p.id] = p;
    });
    return map;
  }, [projects]);

  // Set of expanded task IDs (default: all tasks with children expanded)
  const [expandedTaskIds, setExpandedTaskIds] = useState(() => {
    const set = new Set();
    tasks.forEach(t => {
      if (tasks.some(child => child.parentId === t.id)) {
        set.add(t.id);
      }
    });
    return set;
  });

  function handleToggleExpand(taskId) {
    setExpandedTaskIds(prev => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  }

  function handleExpandAll() {
    const allParentIds = tasks
      .filter(t => tasks.some(c => c.parentId === t.id))
      .map(t => t.id);
    setExpandedTaskIds(new Set(allParentIds));
  }

  function handleCollapseAll() {
    setExpandedTaskIds(new Set());
  }

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      // Project filter
      if (projectFilter === 'GLOBAL' && task.projectId) return false;
      if (projectFilter !== 'ALL' && projectFilter !== 'GLOBAL' && task.projectId !== projectFilter) return false;

      // Status filter
      if (statusFilter === 'ACTIVE' && task.status === TASK_STATUS.COMPLETED) return false;
      if (statusFilter !== 'ALL' && statusFilter !== 'ACTIVE' && task.status !== statusFilter) return false;

      // Priority filter
      if (priorityFilter !== 'ALL' && task.priority !== priorityFilter) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = (task.title || '').toLowerCase().includes(q);
        const matchesDesc = (task.description || '').toLowerCase().includes(q);
        const matchesId = (task.id || '').toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc && !matchesId) return false;
      }

      return true;
    });
  }, [tasks, projectFilter, statusFilter, priorityFilter, searchQuery]);

  // If a filter or search is active, we should still show the hierarchy where matches occur
  // or build tree from filtered items. When filtering, we include matched tasks and their parents.
  const treeRoots = useMemo(() => {
    // When no filter is applied, standard buildTaskTree(tasks, null)
    const isFiltered = projectFilter !== 'ALL' || statusFilter !== 'ALL' || priorityFilter !== 'ALL' || searchQuery.trim() !== '';

    if (!isFiltered) {
      return buildTaskTree(tasks, null);
    }

    // When filters are active, gather matched task IDs and their ancestor chain
    const matchedIds = new Set(filteredTasks.map(t => t.id));
    const tasksToInclude = new Map();

    // Helper to add task and all its parents
    function addWithAncestors(task) {
      tasksToInclude.set(task.id, task);
      if (task.parentId) {
        const parent = tasks.find(t => t.id === task.parentId);
        if (parent && !tasksToInclude.has(parent.id)) {
          addWithAncestors(parent);
        }
      }
    }

    filteredTasks.forEach(t => addWithAncestors(t));

    const includedArray = Array.from(tasksToInclude.values());
    // Find virtual roots (tasks whose parent is null or whose parent is not included in this filtered view)
    const virtualRoots = includedArray.filter(t => !t.parentId || !tasksToInclude.has(t.parentId));

    function buildSubTree(parentId) {
      return includedArray
        .filter(t => t.parentId === parentId)
        .map(t => ({
          ...t,
          children: buildSubTree(t.id),
        }));
    }

    return virtualRoots.map(root => ({
      ...root,
      children: buildSubTree(root.id),
    }));
  }, [tasks, filteredTasks, projectFilter, statusFilter, priorityFilter, searchQuery]);

  // Stats
  const totalTasks = tasks.length;
  const inProgressTasks = tasks.filter(t => t.status === TASK_STATUS.IN_PROGRESS).length;
  const pendingTasks = tasks.filter(t => t.status === TASK_STATUS.PENDING).length;
  const completedTasks = tasks.filter(t => t.status === TASK_STATUS.COMPLETED).length;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-fadeIn">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#30363d]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center space-x-2">
            <span>Gestión Jerárquica de Tareas</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
              {filteredTasks.length} de {totalTasks} tareas
            </span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Estructura anidada de desglose técnico con soporte para profundidad multinivel arbitraria.
          </p>
        </div>

        <button
          onClick={() => onOpenCreateTask(null, projectFilter !== 'ALL' && projectFilter !== 'GLOBAL' ? projectFilter : null)}
          className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors shadow-sm"
        >
          <IconPlus className="w-3.5 h-3.5" />
          <span>Nueva Tarea Raíz</span>
        </button>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-medium">
            <span>En Curso</span>
            <span className="w-2 h-2 rounded-full bg-blue-500" />
          </div>
          <div className="mt-1 text-xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
            {inProgressTasks}
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-medium">
            <span>Pendientes</span>
            <span className="w-2 h-2 rounded-full bg-zinc-400" />
          </div>
          <div className="mt-1 text-xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
            {pendingTasks}
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-medium">
            <span>Completadas</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div className="mt-1 text-xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
            {completedTasks}
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-medium">
            <span>Total Tareas</span>
            <span className="text-[10px] font-mono text-zinc-400">100%</span>
          </div>
          <div className="mt-1 text-xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
            {totalTasks}
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-white dark:bg-[#161b22] p-3 border border-zinc-200 dark:border-[#30363d] rounded space-y-3 text-xs">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Box */}
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar tareas por título, notas o identificador..."
              className="w-full pl-8 pr-3 py-1.5 bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <IconSearch className="w-3.5 h-3.5 absolute left-2.5 top-2 text-zinc-400" />
          </div>

          {/* Project Filter */}
          <div className="flex items-center space-x-2">
            <span className="text-zinc-500 font-mono text-[11px] whitespace-nowrap">Proyecto:</span>
            <select
              value={projectFilter}
              onChange={e => setProjectFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">Todos los Proyectos y Globales</option>
              <option value="GLOBAL">Solo Globales (Sin Proyecto)</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>
                  {p.id}: {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center space-x-2">
            <span className="text-zinc-500 font-mono text-[11px] whitespace-nowrap">Estado:</span>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">Todos los Estados</option>
              <option value="ACTIVE">Activas (Pendientes y En Curso)</option>
              <option value={TASK_STATUS.PENDING}>Solo Pendientes</option>
              <option value={TASK_STATUS.IN_PROGRESS}>Solo En Curso</option>
              <option value={TASK_STATUS.COMPLETED}>Solo Completadas</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div className="flex items-center space-x-2">
            <span className="text-zinc-500 font-mono text-[11px] whitespace-nowrap">Prioridad:</span>
            <select
              value={priorityFilter}
              onChange={e => setPriorityFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">Todas las Prioridades</option>
              <option value={TASK_PRIORITY.HIGH}>Alta</option>
              <option value={TASK_PRIORITY.MEDIUM}>Media</option>
              <option value={TASK_PRIORITY.LOW}>Baja</option>
              <option value={TASK_PRIORITY.NONE}>Normal / Sin prioridad</option>
            </select>
          </div>
        </div>

        {/* Tree controls row */}
        <div className="flex items-center justify-between pt-1 border-t border-zinc-100 dark:border-[#30363d] text-[11px] text-zinc-500">
          <span>
            Haz clic en el checkbox para ciclar estado (Pendiente ➔ En curso ➔ Completada). Las subtareas no se propagan automáticamente.
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleExpandAll}
              className="hover:text-blue-500 transition-colors font-medium"
            >
              Expandir todo
            </button>
            <span>•</span>
            <button
              onClick={handleCollapseAll}
              className="hover:text-blue-500 transition-colors font-medium"
            >
              Colapsar todo
            </button>
          </div>
        </div>
      </div>

      {/* Hierarchical Task Tree Container */}
      <div className="bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded overflow-hidden">
        {treeRoots.length === 0 ? (
          <div className="p-12 text-center text-zinc-500 dark:text-zinc-400 space-y-3">
            <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 mx-auto flex items-center justify-center text-zinc-400">
              <IconTasks className="w-5 h-5" />
            </div>
            <p className="text-xs">No hay tareas que coincidan con los filtros seleccionados.</p>
            <button
              onClick={() => onOpenCreateTask(null, null)}
              className="inline-flex items-center space-x-1 px-3 py-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium"
            >
              <IconPlus className="w-3.5 h-3.5" />
              <span>Crear una nueva tarea</span>
            </button>
          </div>
        ) : (
          <div className="p-3 divide-y divide-zinc-100 dark:divide-zinc-800/60 space-y-1">
            {treeRoots.map(rootTask => (
              <TaskTreeItem
                key={rootTask.id}
                task={rootTask}
                depth={0}
                expandedTaskIds={expandedTaskIds}
                onToggleExpand={handleToggleExpand}
                onToggleStatus={onToggleTaskStatus}
                onEditTask={onEditTask}
                onDeleteTask={onDeleteTask}
                onAddSubtask={parent => onOpenCreateTask(parent.id, parent.projectId)}
                projectsMap={projectsMap}
                showProjectBadge={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
