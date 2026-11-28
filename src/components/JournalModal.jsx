import React, { useState, useEffect } from 'react';
import { generateNextJournalId } from '../utils/journalHelpers';
import { IconClose, IconFolderKanban, IconCalendar, IconTag } from './Icons';

export default function JournalModal({
  isOpen,
  onClose,
  onSave,
  entry = null, // if null, creating new entry
  presetProjectId = null,
  allEntries = [],
  projects = [],
}) {
  const isEditing = Boolean(entry);

  const [formData, setFormData] = useState({
    id: '',
    title: '',
    body: '',
    dateTime: '',
    projectId: '',
    tagsInput: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (entry) {
        // Convert ISO date to datetime-local format YYYY-MM-DDTHH:mm
        const d = entry.date ? new Date(entry.date) : new Date();
        const localIso = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);

        setFormData({
          id: entry.id || '',
          title: entry.title || '',
          body: entry.body || '',
          dateTime: localIso,
          projectId: entry.projectId || '',
          tagsInput: Array.isArray(entry.tags) ? entry.tags.join(', ') : '',
        });
      } else {
        const nextId = generateNextJournalId(allEntries);
        const now = new Date();
        const localIso = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);

        setFormData({
          id: nextId,
          title: '',
          body: '',
          dateTime: localIso,
          projectId: presetProjectId || '',
          tagsInput: '',
        });
      }
      setErrors({});
    }
  }, [isOpen, entry, presetProjectId, allEntries]);

  function handleChange(field, value) {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};

    if (!formData.body.trim()) {
      newErrors.body = 'El cuerpo de la entrada de diario no puede estar vacío.';
    }

    if (!formData.id.trim()) {
      newErrors.id = 'El identificador es obligatorio.';
    } else {
      const idCollision = allEntries.some(
        j => j.id.toLowerCase() === formData.id.trim().toLowerCase() && (!isEditing || j.id !== entry.id)
      );
      if (idCollision) {
        newErrors.id = 'Este identificador de diario ya está en uso.';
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
    const uniqueTags = Array.from(new Set(parsedTags));

    // Convert local datetime to ISO string
    let finalDate;
    try {
      finalDate = formData.dateTime ? new Date(formData.dateTime).toISOString() : new Date().toISOString();
    } catch {
      finalDate = new Date().toISOString();
    }

    const finalEntry = {
      ...(entry || {}),
      id: formData.id.trim().toUpperCase(),
      title: formData.title.trim() || null,
      body: formData.body.trim(),
      date: finalDate,
      projectId: formData.projectId || null,
      tags: uniqueTags,
      createdAt: entry?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(finalEntry);
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded-lg shadow-2xl my-8 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 dark:border-[#30363d] bg-zinc-50 dark:bg-[#0d1117]/80">
          <div className="flex items-center space-x-2.5">
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold border border-zinc-300 dark:border-zinc-700">
              {formData.id || 'NUEVA'}
            </span>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {isEditing ? 'Editar Entrada de Diario' : 'Nueva Entrada en Bitácora'}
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
          {/* Row 1: ID, Date & Time, Project */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
                ID Único *
              </label>
              <input
                type="text"
                value={formData.id}
                onChange={e => handleChange('id', e.target.value)}
                placeholder="JRN-001"
                className="w-full px-2.5 py-1.5 font-mono text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              {errors.id && <p className="text-[11px] text-rose-500 mt-0.5">{errors.id}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1 flex items-center space-x-1">
                <IconCalendar className="w-3.5 h-3.5 text-zinc-400" />
                <span>Fecha y Hora</span>
              </label>
              <input
                type="datetime-local"
                value={formData.dateTime}
                onChange={e => handleChange('dateTime', e.target.value)}
                className="w-full px-2.5 py-1.5 font-mono text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1 flex items-center space-x-1">
                <IconFolderKanban className="w-3.5 h-3.5 text-zinc-400" />
                <span>Asociar a Proyecto</span>
              </label>
              <select
                value={formData.projectId}
                onChange={e => handleChange('projectId', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">Global / Sin proyecto asociado</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.id}: {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Title (Optional) */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
              Título de la Entrada (Opcional)
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={e => handleChange('title', e.target.value)}
              placeholder="ej. Resultados de pruebas de atenuación en banco de trabajo..."
              className="w-full px-3 py-1.5 text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Body Text (Free-form, multiline) */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
              Bitácora Técnica / Contenido Libre *
            </label>
            <textarea
              rows={8}
              value={formData.body}
              onChange={e => handleChange('body', e.target.value)}
              placeholder="Escribe libremente observaciones, experimentos, comandos de consola, mediciones de sensores o descubrimientos del día..."
              className="w-full p-3 font-mono text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500 leading-relaxed"
            />
            {errors.body && <p className="text-[11px] text-rose-500 mt-0.5">{errors.body}</p>}
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1 flex items-center space-x-1">
              <IconTag className="w-3.5 h-3.5 text-zinc-400" />
              <span>Etiquetas (separadas por coma)</span>
            </label>
            <input
              type="text"
              value={formData.tagsInput}
              onChange={e => handleChange('tagsInput', e.target.value)}
              placeholder="hardware, pruebas, osciloscopio, firmware"
              className="w-full px-3 py-1.5 font-mono text-xs bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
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
              {isEditing ? 'Guardar Cambios' : 'Registrar Entrada'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
