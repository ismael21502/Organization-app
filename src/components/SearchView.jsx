import React, { useState, useMemo } from 'react';
import { PROJECT_STATUS_META, DOC_TYPE_META } from '../constants';
import {
  IconSearch,
  IconProjects,
  IconTasks,
  IconJournal,
  IconLayers,
  IconExternalLink,
  IconFolderKanban,
} from './Icons';

function highlight(text, query) {
  if (!query || !text) return text || '';
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-yellow-300/40 text-yellow-200 dark:text-yellow-100 rounded px-0.5">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
}

function matchesQuery(fields, q) {
  return fields.some(f => f && f.toLowerCase().includes(q));
}

function ResultGroup({ icon: Icon, label, count, color, children }) {
  if (count === 0) return null;
  const colorMap = {
    blue: 'text-blue-400',
    emerald: 'text-emerald-400',
    purple: 'text-purple-400',
    amber: 'text-amber-400',
    cyan: 'text-cyan-400',
  };
  return (
    <section className="space-y-2">
      <div className="flex items-center space-x-2 pb-1 border-b border-zinc-200 dark:border-[#30363d]">
        <Icon className={`w-4 h-4 ${colorMap[color] || 'text-zinc-400'}`} />
        <span className={`text-xs font-bold uppercase tracking-wider font-mono ${colorMap[color] || 'text-zinc-400'}`}>
          {label}
        </span>
        <span className="text-[10px] font-mono text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
          {count}
        </span>
      </div>
      <div className="space-y-1.5">{children}</div>
    </section>
  );
}

function ResultItem({ id, title, subtitle, meta, onClick, query }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left px-3 py-2.5 rounded bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] hover:border-blue-500/40 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition-colors group"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center space-x-2">
            <span className="font-mono text-[10px] font-bold text-zinc-400 dark:text-zinc-500 shrink-0">{id}</span>
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
              {highlight(title, query)}
            </span>
          </div>
          {subtitle && (
            <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
              {highlight(subtitle, query)}
            </p>
          )}
        </div>
        <div className="flex items-center space-x-2 shrink-0">
          {meta && (
            <span className={`hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded border ${meta.badgeClass}`}>
              {meta.label}
            </span>
          )}
          <IconExternalLink className="w-3.5 h-3.5 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>
    </button>
  );
}

export default function SearchView({
  projects = [],
  tasks = [],
  journal = [],
  docs = [],
  onSelectProject,
}) {
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q || q.length < 2) return { projects: [], tasks: [], journal: [], docs: [] };

    const matchedProjects = projects.filter(p =>
      matchesQuery([p.name, p.description, p.nextAction, p.blocker, ...(p.tags || [])], q)
    );

    const matchedTasks = tasks.filter(t =>
      matchesQuery([t.title, t.description], q)
    );

    const matchedJournal = journal.filter(j =>
      matchesQuery([j.title, j.body, ...(j.tags || [])], q)
    );

    const matchedDocs = docs.filter(d =>
      matchesQuery([d.title, d.content, d.context, d.alternatives], q)
    );

    return {
      projects: matchedProjects,
      tasks: matchedTasks,
      journal: matchedJournal,
      docs: matchedDocs,
    };
  }, [q, projects, tasks, journal, docs]);

  const totalResults = results.projects.length + results.tasks.length + results.journal.length + results.docs.length;

  // Build a map of projectId → project for displaying context
  const projectsMap = useMemo(() => {
    const m = {};
    projects.forEach(p => { m[p.id] = p; });
    return m;
  }, [projects]);

  function handleProjectResult(projectId) {
    if (onSelectProject) onSelectProject(projectId);
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Búsqueda Global</h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          Busca en proyectos, tareas, bitácora y documentación de forma unificada.
        </p>
      </div>

      {/* Search box */}
      <div className="relative">
        <IconSearch className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Buscar en todo el espacio de trabajo..."
          autoFocus
          className="w-full pl-10 pr-4 py-3 text-sm bg-white dark:bg-[#161b22] border border-zinc-300 dark:border-[#30363d] rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder-zinc-400 dark:placeholder-zinc-600 shadow-sm"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 font-mono px-1"
          >
            limpiar
          </button>
        )}
      </div>

      {/* Stats bar */}
      {q.length >= 2 && (
        <div className="text-xs text-zinc-500 font-mono">
          {totalResults === 0
            ? `Sin resultados para "${query}"`
            : `${totalResults} resultado${totalResults !== 1 ? 's' : ''} para "${query}"`}
        </div>
      )}

      {/* Empty / hint state */}
      {q.length < 2 && (
        <div className="py-12 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
            <IconSearch className="w-6 h-6 text-zinc-400" />
          </div>
          <p className="text-sm text-zinc-500">Escribe al menos 2 caracteres para buscar.</p>
          <p className="text-xs text-zinc-400">
            Busca en <span className="text-blue-400">proyectos</span>,{' '}
            <span className="text-emerald-400">tareas</span>,{' '}
            <span className="text-purple-400">bitácora</span> y{' '}
            <span className="text-amber-400">documentación</span>.
          </p>
        </div>
      )}

      {/* Results */}
      {q.length >= 2 && totalResults > 0 && (
        <div className="space-y-6">
          {/* Projects */}
          <ResultGroup icon={IconFolderKanban} label="Proyectos" count={results.projects.length} color="blue">
            {results.projects.map(p => {
              const statusMeta = PROJECT_STATUS_META[p.status];
              return (
                <ResultItem
                  key={p.id}
                  id={p.id}
                  title={p.name}
                  subtitle={p.description}
                  meta={statusMeta}
                  query={query}
                  onClick={() => handleProjectResult(p.id)}
                />
              );
            })}
          </ResultGroup>

          {/* Tasks */}
          <ResultGroup icon={IconTasks} label="Tareas" count={results.tasks.length} color="emerald">
            {results.tasks.map(t => {
              const proj = t.projectId ? projectsMap[t.projectId] : null;
              return (
                <ResultItem
                  key={t.id}
                  id={t.id}
                  title={t.title}
                  subtitle={t.description || (proj ? `En: ${proj.name}` : 'Sin proyecto')}
                  query={query}
                  onClick={proj ? () => handleProjectResult(proj.id) : undefined}
                />
              );
            })}
          </ResultGroup>

          {/* Journal */}
          <ResultGroup icon={IconJournal} label="Bitácora" count={results.journal.length} color="purple">
            {results.journal.map(j => {
              const proj = j.projectId ? projectsMap[j.projectId] : null;
              return (
                <ResultItem
                  key={j.id}
                  id={j.id}
                  title={j.title || `Entrada del ${new Date(j.date || j.createdAt).toLocaleDateString('es-ES')}`}
                  subtitle={j.body?.slice(0, 150) + (j.body?.length > 150 ? '…' : '')}
                  query={query}
                  onClick={proj ? () => handleProjectResult(proj.id) : undefined}
                />
              );
            })}
          </ResultGroup>

          {/* Docs */}
          <ResultGroup icon={IconLayers} label="Documentación" count={results.docs.length} color="amber">
            {results.docs.map(d => {
              const typeMeta = DOC_TYPE_META[d.type];
              const proj = d.projectId ? projectsMap[d.projectId] : null;
              return (
                <ResultItem
                  key={d.id}
                  id={d.id}
                  title={d.title || d.id}
                  subtitle={d.content?.slice(0, 150) + (d.content?.length > 150 ? '…' : '')}
                  meta={typeMeta}
                  query={query}
                  onClick={proj ? () => handleProjectResult(proj.id) : undefined}
                />
              );
            })}
          </ResultGroup>
        </div>
      )}

      {/* Zero results */}
      {q.length >= 2 && totalResults === 0 && (
        <div className="py-12 text-center space-y-2">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No se encontraron resultados para <span className="font-mono font-semibold">"{query}"</span>.
          </p>
          <p className="text-xs text-zinc-500">Verifica la ortografía o prueba con términos más cortos.</p>
        </div>
      )}
    </div>
  );
}
