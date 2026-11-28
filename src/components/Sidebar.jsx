import React from 'react';
import { SECTIONS } from '../constants';
import {
  IconDashboard,
  IconProjects,
  IconTasks,
  IconJournal,
  IconSearch,
  IconArchive,
  IconSettings,
  IconSun,
  IconMoon,
  IconWrench,
} from './Icons';

export default function Sidebar({
  currentSection,
  onSelectSection,
  projectStats = { active: 0, total: 0, archived: 0 },
  taskStats = { active: 0, total: 0 },
  journalCount = 0,
  theme,
  onToggleTheme,
  onOpenNewProjectModal,
}) {
  const navItems = [
    {
      id: SECTIONS.DASHBOARD,
      label: 'Dashboard',
      icon: IconDashboard,
      badge: projectStats.active > 0 ? `${projectStats.active}` : null,
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    },
    {
      id: SECTIONS.PROJECTS,
      label: 'Proyectos',
      icon: IconProjects,
      badge: `${projectStats.total}`,
      badgeColor: 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400',
    },
    {
      id: SECTIONS.TASKS,
      label: 'Tareas',
      icon: IconTasks,
      badge: taskStats.active > 0 ? `${taskStats.active}` : (taskStats.total > 0 ? `${taskStats.total}` : null),
      badgeColor: taskStats.active > 0 ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400',
    },
    {
      id: SECTIONS.JOURNAL,
      label: 'Diario',
      icon: IconJournal,
      badge: journalCount > 0 ? `${journalCount}` : null,
      badgeColor: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
    },
    {
      id: SECTIONS.SEARCH,
      label: 'Buscar',
      icon: IconSearch,
      badge: null,
      badgeColor: '',
    },
    {
      id: SECTIONS.ARCHIVE,
      label: 'Archivo',
      icon: IconArchive,
      badge: projectStats.archived > 0 ? `${projectStats.archived}` : null,
      badgeColor: 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400',
    },
  ];

  return (
    <aside className="w-64 flex-shrink-0 flex flex-col h-screen bg-zinc-50 dark:bg-[#161b22] border-r border-zinc-200 dark:border-[#30363d] select-none transition-colors duration-200">
      {/* Brand Header */}
      <div className="p-4 border-b border-zinc-200 dark:border-[#30363d] flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded bg-blue-600/10 dark:bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <IconWrench className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-mono font-bold tracking-tight text-sm text-zinc-900 dark:text-zinc-100">
                WORKSHOP
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-300 dark:border-zinc-700">
                v0.1
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Organizador Técnico Local
            </p>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
          Navegación
        </div>

        {navItems.map(item => {
          const isActive = currentSection === item.id;
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onSelectSection(item.id)}
              className={`w-full flex items-center justify-between px-2.5 py-2 text-xs font-medium rounded transition-colors group ${
                isActive
                  ? 'bg-blue-50 dark:bg-blue-600/15 text-blue-700 dark:text-blue-400 font-semibold border-l-2 border-blue-600 dark:border-blue-500 pl-2'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-[#21262d] hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <IconComponent
                  className={`w-4 h-4 transition-colors ${
                    isActive
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-600 dark:group-hover:text-zinc-300'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-medium ${item.badgeColor}`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
          Utilidades
        </div>

        {/* Settings & Backup Navigation */}
        <button
          onClick={() => onSelectSection(SECTIONS.SETTINGS)}
          className={`w-full flex items-center justify-between px-2.5 py-2 text-xs font-medium rounded transition-colors group ${
            currentSection === SECTIONS.SETTINGS
              ? 'bg-blue-50 dark:bg-blue-600/15 text-blue-700 dark:text-blue-400 font-semibold border-l-2 border-blue-600 dark:border-blue-500 pl-2'
              : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-[#21262d] hover:text-zinc-900 dark:hover:text-zinc-100'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            <IconSettings
              className={`w-4 h-4 transition-colors ${
                currentSection === SECTIONS.SETTINGS
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-600 dark:group-hover:text-zinc-300'
              }`}
            />
            <span>Respaldo y Ajustes</span>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-500" title="Local-First Activo" />
        </button>
      </nav>

      {/* Quick Status and Theme Switcher Footer */}
      <div className="p-3 border-t border-zinc-200 dark:border-[#30363d] bg-zinc-100/50 dark:bg-[#0d1117]/50 space-y-2">
        <div className="flex items-center justify-between px-1 text-[11px] text-zinc-500 dark:text-zinc-400">
          <span className="flex items-center space-x-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono">Local Storage</span>
          </span>
          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            className="p-1.5 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
          >
            {theme === 'dark' ? (
              <IconSun className="w-4 h-4" />
            ) : (
              <IconMoon className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
