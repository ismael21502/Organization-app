import React, { useEffect } from 'react';
import { IconAlertTriangle, IconClose, IconTrash, IconCornerDownRight } from './Icons';

export default function DeleteTaskModal({
  isOpen,
  task,
  subtaskCount,
  onCascadeDelete,
  onPromoteAndDelete,
  onCancel,
}) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onCancel();
    }
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen || !task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 dark:border-[#30363d]">
          <div className="flex items-center space-x-2.5 text-rose-500">
            <IconAlertTriangle className="w-5 h-5 flex-shrink-0" />
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Eliminar Tarea con Subtareas Anidadas
            </h3>
          </div>
          <button
            onClick={onCancel}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
          >
            <IconClose className="w-5 h-5" />
          </button>
        </div>

        {/* Message */}
        <div className="p-5 space-y-4 text-xs text-zinc-600 dark:text-zinc-300">
          <div>
            <p className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
              {task.id}: {task.title}
            </p>
            <p className="text-zinc-500 dark:text-zinc-400">
              Esta tarea contiene <strong className="text-rose-500 font-mono">{subtaskCount} subtarea{subtaskCount > 1 ? 's' : ''}</strong> dependiente{subtaskCount > 1 ? 's' : ''} en su árbol jerárquico. ¿Cómo deseas proceder?
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            {/* Option A: Promote subtasks */}
            <div
              onClick={onPromoteAndDelete}
              className="p-3 rounded border border-zinc-200 dark:border-[#30363d] bg-zinc-50 dark:bg-[#0d1117] hover:border-blue-500 dark:hover:border-blue-500 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <IconCornerDownRight className="w-4 h-4 text-blue-500" />
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-blue-500">
                    Promover subtareas al nivel superior (Recomendado)
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-zinc-500 mt-1 pl-6">
                Elimina únicamente esta tarea padre. Sus {subtaskCount} subtareas se conservan y se elevan de nivel en la jerarquía.
              </p>
            </div>

            {/* Option B: Cascade delete */}
            <div
              onClick={onCascadeDelete}
              className="p-3 rounded border border-rose-200 dark:border-rose-900/40 bg-rose-50/40 dark:bg-rose-950/20 hover:border-rose-500 cursor-pointer transition-all group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-rose-600 dark:text-rose-400">
                  <IconTrash className="w-4 h-4" />
                  <span className="font-semibold group-hover:underline">
                    Eliminar tarea y todas sus subtareas (Cascada)
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-rose-600/80 dark:text-rose-400/80 mt-1 pl-6">
                Acción destructiva. Se eliminará la tarea padre y las {subtaskCount} subtareas hijas permanentemente.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-5 py-3.5 bg-zinc-50 dark:bg-[#0d1117] border-t border-zinc-200 dark:border-[#30363d]">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 rounded transition-colors"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
