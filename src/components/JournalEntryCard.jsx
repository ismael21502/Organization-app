import React from 'react';
import { formatJournalDateTime } from '../utils/journalHelpers';
import { IconClock, IconTag, IconEdit, IconTrash, IconFolderKanban } from './Icons';

export default function JournalEntryCard({
  entry,
  project = null,
  showProjectBadge = true,
  onEdit,
  onDelete,
  onTagClick,
}) {
  return (
    <article className="p-4 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded transition-all hover:border-zinc-300 dark:hover:border-zinc-700 space-y-3 group">
      {/* Header: Date, ID, Project badge, Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold border border-zinc-200 dark:border-zinc-700">
            {entry.id}
          </span>

          <span className="flex items-center space-x-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
            <IconClock className="w-3.5 h-3.5 text-zinc-400" />
            <span>{formatJournalDateTime(entry.date)}</span>
          </span>

          {showProjectBadge && (
            project ? (
              <span className="flex items-center space-x-1 font-mono text-[10px] px-1.5 py-0.2 rounded bg-blue-500/10 text-blue-500 border border-blue-500/20">
                <IconFolderKanban className="w-3 h-3" />
                <span>{project.id}: {project.name}</span>
              </span>
            ) : (
              <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                Entrada Global
              </span>
            )
          )}
        </div>

        {/* Edit and Delete Actions */}
        <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(entry)}
            className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title="Editar entrada"
          >
            <IconEdit className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(entry)}
            className="p-1 rounded text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
            title="Eliminar entrada"
          >
            <IconTrash className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Title (if present) */}
      {entry.title && (
        <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
          {entry.title}
        </h3>
      )}

      {/* Body Text (Free-form, preserved linebreaks and technical font) */}
      <div className="text-xs text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed font-sans">
        {entry.body}
      </div>

      {/* Tags footer */}
      {entry.tags && entry.tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
          <IconTag className="w-3 h-3 text-zinc-400 mr-0.5" />
          {entry.tags.map(tag => (
            <button
              key={tag}
              onClick={() => onTagClick && onTagClick(tag)}
              className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 hover:border-blue-400 hover:text-blue-500 transition-colors"
            >
              #{tag}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
