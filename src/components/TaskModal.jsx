import React, { useState, useEffect } from 'react';
import { TASK_STATUS, TASK_STATUS_META, TASK_PRIORITY, TASK_PRIORITY_META } from '../constants';
import { generateNextTaskId, isValidParent } from '../utils/taskTree';
import { IconClose, IconCalendar, IconFolderKanban } from './Icons';

export default function TaskModal({
  isOpen,
  onClose,
  onSave,
  task = null, // if null, creating new task
  presetParentId = null,
  presetProjectId = null,
  allTasks = [],
  projects = [],
}) {
  const isEditing = Boolean(task);

  const [formData, setFormData] = useState({
    id: '',
    title: '',
    description: '',
    status: TASK_STATUS.PENDING,
    priority: TASK_PRIORITY.NONE,
    dueDate: '',
    projectId: '',
    parentId: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (task) {
        setFormData({
          id: task.id || '',
          title: task.title || '',
          description: task.description || '',
          status: task.status || TASK_STATUS.PENDING,
          priority: task.priority || TASK_PRIORITY.NONE,
          dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
          projectId: task.projectId || '',
          parentId: task.parentId || '',
        });
      } else {
        const nextId = generateNextTaskId(allTasks);
        setFormData({
          id: nextId,
          title: '',
          description: '',
          status: TASK_STATUS.PENDING,
          priority: TASK_PRIORITY.NONE,
          dueDate: '',
          projectId: presetProjectId || (presetParentId ? (allTasks.find(t => t.id === presetParentId)?.projectId || '') : ''),
          parentId: presetParentId || '',
        });
      }
      setErrors({});
    }
  }, [isOpen, task, presetParentId, presetProjectId, allTasks]);

  function handleChange(field, value) {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  }

  // Filter valid candidate parent tasks (exclude self and descendants to avoid cycles)
  const candidateParents = allTasks.filter(t => {
    if (isEditing && task) {
      return isValidParent(allTasks, task.id, t.id);
    }
    return true;
  });

  function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'El título de la tarea es obligatorio.';
    }

    if (!formData.id.trim()) {
      newErrors.id = 'El identificador de la tarea es obligatorio.';
    } else {
      const idCollision = allTasks.some(
        t => t.id.toLowerCase() === formData.id.trim().toLowerCase() && (!isEditing || t.id !== task.id)
      );
      if (idCollision) {
        newErrors.id = 'Este identificador de tarea ya está en uso.';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const finalTask = {
      ...(task || {}),
      id: formData.id.trim().toUpperCase(),
      title: formData.title.trim(),
      description: formData.description.trim() || '',
      status: formData.status,
      priority: formData.priority,
      dueDate: formData.dueDate ? formData.dueDate : null,
      projectId: formData.projectId || null,
      parentId: formData.parentId || null,
      completedAt: formData.status === TASK_STATUS.COMPLETED
        ? (task?.completedAt || new Date().toISOString())
        : null,
      createdAt: task?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(finalTask);
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-xl bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded-lg shadow-2xl my-8 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 dark:border-[#30363d] bg-zinc-50 dark:bg-[#0d1117]/80">
          <div className="flex items-center space-x-2.5">
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold border border-zinc-300 dark:border-zinc-700">
              {formData.id || 'NUEVA'}
            </span>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {isEditing ? 'Editar Tarea' : (formData.parentId ? 'Crear Subtarea Anidada' : 'Crear Tarea')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
          >
            <IconClose className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Row 1: ID and Title */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
                ID Único *
              </label>
              <input
                type="text"
                value={formData.id}
                onChange={e => handleChange('id', e.target.value)}
                placeholder="TSK-001"
                className="w-full px-2.5 py-1.5 font-mono text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {errors.id && <p className="text-[11px] text-rose-500 mt-0.5">{errors.id}</p>}
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
                Título de la Tarea *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={e => handleChange('title', e.target.value)}
                placeholder="ej. Calibrar canal A0 del conversor analógico..."
                className="w-full px-2.5 py-1.5 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {errors.title && <p className="text-[11px] text-rose-500 mt-0.5">{errors.title}</p>}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
              Notas / Especificaciones Técnicas
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={e => handleChange('description', e.target.value)}
              placeholder="Detalles sobre implementación, librerías o condiciones de prueba..."
              className="w-full px-2.5 py-1.5 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Row 2: Status and Priority */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-zinc-50 dark:bg-[#0d1117]/50 border border-zinc-200 dark:border-[#30363d] rounded">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
                Estado
              </label>
              <select
                value={formData.status}
                onChange={e => handleChange('status', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#161b22] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {Object.values(TASK_STATUS_META).map(s => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
                Prioridad
              </label>
              <select
                value={formData.priority}
                onChange={e => handleChange('priority', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#161b22] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {Object.values(TASK_PRIORITY_META).map(p => (
                  <option key={p.id} value={p.id}>
                    Prioridad {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 3: Project Association and Parent Task (Hierarchy) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1 flex items-center space-x-1">
                <IconFolderKanban className="w-3.5 h-3.5 text-zinc-400" />
                <span>Asociación a Proyecto</span>
              </label>
              <select
                value={formData.projectId}
                onChange={e => handleChange('projectId', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">Global / Sin proyecto asociado</option>
                {projects.map(proj => (
                  <option key={proj.id} value={proj.id}>
                    {proj.id} — {proj.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
                Tarea Padre (Jerarquía)
              </label>
              <select
                value={formData.parentId}
                onChange={e => handleChange('parentId', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">Nivel raíz (Sin tarea padre)</option>
                {candidateParents.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.id}: {t.title.length > 35 ? t.title.slice(0, 35) + '...' : t.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 4: Due Date */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1 flex items-center space-x-1">
              <IconCalendar className="w-3.5 h-3.5 text-zinc-400" />
              <span>Fecha Límite (Opcional)</span>
            </label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={e => handleChange('dueDate', e.target.value)}
              className="w-full md:w-1/2 px-2.5 py-1.5 font-mono text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-zinc-200 dark:border-[#30363d] flex items-center justify-end space-x-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 rounded transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors shadow-sm"
            >
              {isEditing ? 'Guardar Cambios' : 'Crear Tarea'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
