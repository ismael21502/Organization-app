import React, { useState, useEffect } from 'react';
import { PROJECT_STATUS, PROJECT_STATUS_META } from '../constants';
import { IconClose, IconPlus, IconTag } from './Icons';

export default function ProjectModal({
  isOpen,
  onClose,
  onSave,
  project = null, // if provided, editing; otherwise creating
  existingProjects = [],
}) {
  const isEditing = Boolean(project);

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    description: '',
    status: PROJECT_STATUS.ACTIVE,
    progress: 0,
    initialEstimate: '',
    remainingEstimate: '',
    estimatedCost: '',
    difficulty: 3,
    tagsInput: '',
    nextAction: '',
    blocker: '',
    completedAt: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (project) {
        setFormData({
          id: project.id || '',
          name: project.name || '',
          description: project.description || '',
          status: project.status || PROJECT_STATUS.ACTIVE,
          progress: project.progress !== undefined ? project.progress : 0,
          initialEstimate: project.initialEstimate || '',
          remainingEstimate: project.remainingEstimate || '',
          estimatedCost: project.estimatedCost !== undefined ? String(project.estimatedCost) : '',
          difficulty: project.difficulty || 3,
          tagsInput: Array.isArray(project.tags) ? project.tags.join(', ') : '',
          nextAction: project.nextAction || '',
          blocker: project.blocker || '',
          completedAt: project.completedAt ? project.completedAt.split('T')[0] : '',
        });
      } else {
        // Auto generate next technical ID like PRJ-008
        const nextId = generateNextId(existingProjects);
        setFormData({
          id: nextId,
          name: '',
          description: '',
          status: PROJECT_STATUS.ACTIVE,
          progress: 0,
          initialEstimate: '',
          remainingEstimate: '',
          estimatedCost: '',
          difficulty: 3,
          tagsInput: '',
          nextAction: '',
          blocker: '',
          completedAt: '',
        });
      }
      setErrors({});
    }
  }, [isOpen, project, existingProjects]);

  function generateNextId(projects) {
    const ids = projects
      .map(p => {
        const match = (p.id || '').match(/PRJ-(\d+)/i);
        return match ? parseInt(match[1], 10) : 0;
      })
      .filter(num => !isNaN(num));
    const maxId = ids.length > 0 ? Math.max(...ids) : 0;
    return `PRJ-${String(maxId + 1).padStart(3, '0')}`;
  }

  function handleChange(field, value) {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      // Auto-set progress and completedAt if status changes to completed
      if (field === 'status' && value === PROJECT_STATUS.COMPLETED && prev.status !== PROJECT_STATUS.COMPLETED) {
        if (!updated.completedAt) {
          updated.completedAt = new Date().toISOString().split('T')[0];
        }
        if (updated.progress < 100) {
          updated.progress = 100;
        }
        updated.remainingEstimate = '0h';
      }
      return updated;
    });
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre del proyecto es obligatorio.';
    }

    if (!formData.id.trim()) {
      newErrors.id = 'El identificador del proyecto es obligatorio.';
    } else {
      // Check for ID collision if new or changed
      const idCollision = existingProjects.some(
        p => p.id.toLowerCase() === formData.id.trim().toLowerCase() && (!isEditing || p.id !== project.id)
      );
      if (idCollision) {
        newErrors.id = 'Este identificador ya está en uso por otro proyecto.';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Process tags
    const parsedTags = formData.tagsInput
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);
    // Deduplicate
    const uniqueTags = Array.from(new Set(parsedTags));

    const finalProject = {
      ...(project || {}),
      id: formData.id.trim().toUpperCase(),
      name: formData.name.trim(),
      description: formData.description.trim(),
      status: formData.status,
      archived: project ? Boolean(project.archived) : false,
      progress: Math.max(0, Math.min(100, Number(formData.progress) || 0)),
      initialEstimate: formData.initialEstimate.trim(),
      remainingEstimate: formData.remainingEstimate.trim(),
      estimatedCost: formData.estimatedCost.trim(),
      difficulty: Number(formData.difficulty) || 3,
      tags: uniqueTags,
      nextAction: formData.nextAction.trim() || null,
      blocker: formData.blocker.trim() || null,
      completedAt: formData.status === PROJECT_STATUS.COMPLETED && formData.completedAt
        ? new Date(formData.completedAt).toISOString()
        : null,
      createdAt: project?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(finalProject);
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded-lg shadow-2xl my-8 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-[#30363d] bg-zinc-50 dark:bg-[#0d1117]/80">
          <div className="flex items-center space-x-3">
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold border border-zinc-300 dark:border-zinc-700">
              {formData.id || 'NUEVO'}
            </span>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {isEditing ? 'Editar Proyecto Técnico' : 'Registrar Nuevo Proyecto'}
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Row 1: ID and Name */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                ID Único *
              </label>
              <input
                type="text"
                value={formData.id}
                onChange={e => handleChange('id', e.target.value)}
                placeholder="PRJ-001"
                className="w-full px-3 py-1.5 font-mono text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
              {errors.id && <p className="text-[11px] text-rose-500 mt-1">{errors.id}</p>}
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Nombre del Proyecto *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={e => handleChange('name', e.target.value)}
                placeholder="Ej. Firmware ESP32 Telemetría..."
                className="w-full px-3 py-1.5 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
              {errors.name && <p className="text-[11px] text-rose-500 mt-1">{errors.name}</p>}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
              Descripción del Alcance
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={e => handleChange('description', e.target.value)}
              placeholder="Objetivo técnico, tecnologías involucradas o resultado esperado..."
              className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Row 2: Status, Difficulty, Progress */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-3 bg-zinc-50 dark:bg-[#0d1117]/50 border border-zinc-200 dark:border-[#30363d] rounded">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Estado
              </label>
              <select
                value={formData.status}
                onChange={e => handleChange('status', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#161b22] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {Object.values(PROJECT_STATUS_META).map(s => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Dificultad (1 a 5)
              </label>
              <div className="flex items-center space-x-1.5 pt-1">
                {[1, 2, 3, 4, 5].map(lvl => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleChange('difficulty', lvl)}
                    className={`flex-1 py-1 text-xs font-mono font-semibold rounded border transition-colors ${
                      formData.difficulty >= lvl
                        ? 'bg-blue-600 text-white border-blue-600 dark:bg-blue-500 dark:border-blue-500'
                        : 'bg-white dark:bg-zinc-800 text-zinc-400 border-zinc-300 dark:border-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Progreso (%)
                </label>
                <span className="font-mono text-xs font-bold text-blue-500 dark:text-blue-400">
                  {formData.progress}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={formData.progress}
                onChange={e => handleChange('progress', Number(e.target.value))}
                className="w-full h-2 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>
          </div>

          {/* Row 3: Initial Estimate, Remaining Estimate, Cost */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Estimación Inicial (Horas o Rango)
              </label>
              <input
                type="text"
                value={formData.initialEstimate}
                onChange={e => handleChange('initialEstimate', e.target.value)}
                placeholder="ej. 40h o 30-50h"
                className="w-full px-3 py-1.5 text-xs font-mono bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Tiempo Restante Estimado
              </label>
              <input
                type="text"
                value={formData.remainingEstimate}
                onChange={e => handleChange('remainingEstimate', e.target.value)}
                placeholder="ej. 15h"
                className="w-full px-3 py-1.5 text-xs font-mono bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Costo Estimado
              </label>
              <input
                type="text"
                value={formData.estimatedCost}
                onChange={e => handleChange('estimatedCost', e.target.value)}
                placeholder="ej. 50 USD o 0"
                className="w-full px-3 py-1.5 text-xs font-mono bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Row 4: Next Action and Blocker */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Próxima Acción Concreta (Next Action)
              </label>
              <input
                type="text"
                value={formData.nextAction}
                onChange={e => handleChange('nextAction', e.target.value)}
                placeholder="ej. Diseñar esquema esquemático en KiCad..."
                className="w-full px-3 py-1.5 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-rose-500 dark:text-rose-400 mb-1.5 flex items-center space-x-1">
                <span>Bloqueador u Obstáculo Actual (Opcional)</span>
              </label>
              <input
                type="text"
                value={formData.blocker}
                onChange={e => handleChange('blocker', e.target.value)}
                placeholder="ej. Esperando entrega de componentes o resolver bug de compilador..."
                className="w-full px-3 py-1.5 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-rose-300 dark:border-rose-900/50 rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-rose-500"
              />
            </div>
          </div>

          {/* Row 5: Tags and Completed Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Etiquetas (separadas por coma)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.tagsInput}
                  onChange={e => handleChange('tagsInput', e.target.value)}
                  placeholder="hardware, c++, react, iot"
                  className="w-full pl-8 pr-3 py-1.5 text-xs font-mono bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <IconTag className="w-3.5 h-3.5 absolute left-2.5 top-2 text-zinc-400" />
              </div>
            </div>

            {formData.status === PROJECT_STATUS.COMPLETED && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Fecha de Finalización
                </label>
                <input
                  type="date"
                  value={formData.completedAt}
                  onChange={e => handleChange('completedAt', e.target.value)}
                  className="w-full px-3 py-1.5 text-xs font-mono bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-zinc-200 dark:border-[#30363d] flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 rounded transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors shadow-sm"
            >
              {isEditing ? 'Guardar Cambios' : 'Crear Proyecto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
