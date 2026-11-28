import React, { useState } from 'react';
import {
  TASK_STATUS,
  TASK_STATUS_META,
  TASK_PRIORITY,
  TASK_PRIORITY_META,
} from '../constants';
import {
  IconChevronRight,
  IconChevronDown,
  IconPlus,
  IconEdit,
  IconTrash,
  IconCalendar,
  IconCheck,
  IconClock,
} from './Icons';

export default function TaskTreeItem({
  task,
  depth = 0,
  expandedTaskIds,
  onToggleExpand,
  onToggleStatus,
  onEditTask,
  onDeleteTask,
  onAddSubtask,
  projectsMap = {},
  showProjectBadge = true,
}) {
  const [showNotes, setShowNotes] = useState(false);

  const hasChildren = task.children && task.children.length > 0;
  const isExpanded = expandedTaskIds.has(task.id);
  const isCompleted = task.status === TASK_STATUS.COMPLETED;
  const isInProgress = task.status === TASK_STATUS.IN_PROGRESS;

  const statusMeta = TASK_STATUS_META[task.status] || TASK_STATUS_META[TASK_STATUS.PENDING];
  const priorityMeta = TASK_PRIORITY_META[task.priority] || TASK_PRIORITY_META[TASK_PRIORITY.NONE];
  const project = task.projectId ? projectsMap[task.projectId] : null;

  // Format Due Date
  function formatDueDate(dateStr) {
    if (!dateStr) return null;
    try {
      const d = new Date(dateStr + 'T00:00:00');
      return d.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  }

  // Next status cycle: pending -> in_progress -> completed -> pending
  function handleCycleStatus(e) {
    e.stopPropagation();
    let nextStatus = TASK_STATUS.IN_PROGRESS;
    if (task.status === TASK_STATUS.IN_PROGRESS) nextStatus = TASK_STATUS.COMPLETED;
    else if (task.status === TASK_STATUS.COMPLETED) nextStatus = TASK_STATUS.PENDING;
    onToggleStatus(task.id, nextStatus);
  }

  return (
    <div className="group select-none">
      {/* Task Row */}
      <div
        className={`flex items-center justify-between py-2 px-2.5 rounded transition-colors text-xs ${
          isCompleted
            ? 'bg-zinc-50/50 dark:bg-zinc-900/30 text-zinc-400 dark:text-zinc-500'
            : isInProgress
            ? 'bg-blue-50/40 dark:bg-blue-950/20 text-zinc-800 dark:text-zinc-200 hover:bg-blue-50/70 dark:hover:bg-blue-950/40'
            : 'hover:bg-zinc-100 dark:hover:bg-[#1c2128] text-zinc-800 dark:text-zinc-200'
        }`}
        style={{ paddingLeft: `${Math.max(10, depth * 22 + 10)}px` }}
      >
        {/* Left Side: Expand button, Status Check, Title, Badges */}
        <div className="flex items-center space-x-2 flex-1 min-w-0 pr-3">
          {/* Expand/Collapse Chevron (or spacer if no children) */}
          {hasChildren ? (
            <button
              onClick={() => onToggleExpand(task.id)}
              className="p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors flex-shrink-0"
              title={isExpanded ? 'Colapsar subtareas' : 'Expandir subtareas'}
            >
              {isExpanded ? (
                <IconChevronDown className="w-3.5 h-3.5" />
              ) : (
                <IconChevronRight className="w-3.5 h-3.5" />
              )}
            </button>
          ) : (
            <span className="w-4 h-4 flex-shrink-0" />
          )}

          {/* Status Checkbox / Action */}
          <button
            onClick={handleCycleStatus}
            className={`w-4 h-4 rounded flex items-center justify-center border transition-all flex-shrink-0 ${
              isCompleted
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : isInProgress
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'border-zinc-300 dark:border-zinc-600 hover:border-zinc-500 bg-white dark:bg-zinc-800'
            }`}
            title={`Estado: ${statusMeta.label} (Clic para cambiar)`}
          >
            {isCompleted ? (
              <IconCheck className="w-3 h-3 stroke-[3]" />
            ) : isInProgress ? (
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
            ) : null}
          </button>

          {/* Task ID */}
          <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold border border-zinc-300 dark:border-zinc-700 flex-shrink-0">
            {task.id}
          </span>

          {/* Title */}
          <span
            onClick={() => task.description && setShowNotes(!showNotes)}
            className={`font-medium truncate cursor-pointer ${
              isCompleted ? 'line-through text-zinc-400 dark:text-zinc-500' : ''
            }`}
            title={task.title}
          >
            {task.title}
          </span>

          {/* Priority Badge */}
          {task.priority && task.priority !== TASK_PRIORITY.NONE && (
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded border flex-shrink-0 ${priorityMeta.badgeClass}`}
            >
              {priorityMeta.label}
            </span>
          )}

          {/* Project Badge (if global view) */}
          {showProjectBadge && project && (
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 flex-shrink-0">
              {project.id}
            </span>
          )}

          {/* Due Date */}
          {task.dueDate && (
            <span className="text-[10px] font-mono text-zinc-500 flex items-center space-x-1 flex-shrink-0">
              <IconCalendar className="w-3 h-3 text-zinc-400" />
              <span>{formatDueDate(task.dueDate)}</span>
            </span>
          )}

          {/* Subtask count badge */}
          {hasChildren && (
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 flex-shrink-0">
              {task.children.length} {task.children.length === 1 ? 'subtarea' : 'subtareas'}
            </span>
          )}
        </div>

        {/* Right Side: Quick Action Buttons */}
        <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100 transition-opacity flex-shrink-0">
          {/* Add Subtask */}
          <button
            onClick={() => onAddSubtask(task)}
            className="p-1 rounded text-zinc-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
            title="Crear subtarea"
          >
            <IconPlus className="w-3.5 h-3.5" />
          </button>

          {/* Edit Task */}
          <button
            onClick={() => onEditTask(task)}
            className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
            title="Editar tarea"
          >
            <IconEdit className="w-3.5 h-3.5" />
          </button>

          {/* Delete Task */}
          <button
            onClick={() => onDeleteTask(task)}
            className="p-1 rounded text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
            title="Eliminar tarea"
          >
            <IconTrash className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Description / Technical notes callout if toggled */}
      {showNotes && task.description && (
        <div
          className="py-1 px-3 my-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 italic bg-zinc-50/50 dark:bg-zinc-900/50 border-l-2 border-blue-400 rounded-r"
          style={{ marginLeft: `${Math.max(10, depth * 22 + 32)}px` }}
        >
          {task.description}
        </div>
      )}

      {/* Nested Children (Recursive Rendering for Arbitrary Depth) */}
      {hasChildren && isExpanded && (
        <div className="relative border-l border-zinc-200 dark:border-zinc-800/80 ml-4">
          {task.children.map(child => (
            <TaskTreeItem
              key={child.id}
              task={child}
              depth={depth + 1}
              expandedTaskIds={expandedTaskIds}
              onToggleExpand={onToggleExpand}
              onToggleStatus={onToggleStatus}
              onEditTask={onEditTask}
              onDeleteTask={onDeleteTask}
              onAddSubtask={onAddSubtask}
              projectsMap={projectsMap}
              showProjectBadge={showProjectBadge}
            />
          ))}
        </div>
      )}
    </div>
  );
}
