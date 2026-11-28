import React from 'react';
import { SECTIONS } from '../constants';
import {
  IconTasks,
  IconJournal,
  IconSearch,
  IconChevronRight,
  IconLayers,
} from './Icons';

export default function PlaceholderView({ section, onNavigate }) {
  const configs = {
    [SECTIONS.TASKS]: {
      title: 'Gestión Jerárquica de Tareas (Etapa 2)',
      icon: IconTasks,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
      description: 'Sistema de desglose técnico con soporte para anidamiento multinivel arbitrario de tareas y subtareas.',
      details: [
        'Estructura de árbol visual expandible y colapsable.',
        'Estados de tarea: Pendiente, En curso, Completada.',
        'Prioridades (Baja, Media, Alta) y fechas límite.',
        'Filtro global o por proyecto específico.',
        'Mantenimiento de relaciones de subtareas al mover o eliminar tareas padre.',
      ],
      nextStage: 'Etapa 2: Jerarquía de Tareas',
    },
    [SECTIONS.JOURNAL]: {
      title: 'Diario de Ingeniería y Bitácora (Etapa 3)',
      icon: IconJournal,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      description: 'Registro cronológico continuo para documentar avances diarios, incidencias y notas libres.',
      details: [
        'Orden cronológico descendente por defecto.',
        'Entradas globales o asociadas a proyectos específicos.',
        'Filtro por proyecto, rango de fechas y etiquetas.',
        'Búsqueda rápida en el cuerpo de las notas.',
        'Escritura libre sin plantillas rígidas.',
      ],
      nextStage: 'Etapa 3: Diario Cronológico',
    },
    [SECTIONS.SEARCH]: {
      title: 'Búsqueda Global en Tiempo Real (Etapa 4)',
      icon: IconSearch,
      color: 'text-sky-500',
      bgColor: 'bg-sky-500/10',
      description: 'Indexación y búsqueda de texto completo en todos los módulos de la aplicación.',
      details: [
        'Búsqueda unificada en Proyectos, Tareas, Diario y Documentación.',
        'Resultados agrupados por tipo de contenido.',
        'Sin dependencias externas ni IA innecesaria (local-first de alta velocidad).',
        'Acceso directo a la entidad encontrada con un clic.',
      ],
      nextStage: 'Etapa 4: Búsqueda Global y Documentación',
    },
  };

  const current = configs[section] || {
    title: 'Módulo en Desarrollo',
    icon: IconLayers,
    color: 'text-zinc-500',
    bgColor: 'bg-zinc-500/10',
    description: 'Este módulo se implementará en las etapas siguientes.',
    details: [],
    nextStage: 'Próxima etapa',
  };

  const IconComponent = current.icon;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 animate-fadeIn">
      {/* Top Banner */}
      <div className="p-6 bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded space-y-4">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded ${current.bgColor} ${current.color} flex items-center justify-center`}>
            <IconComponent className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              {current.title}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {current.description}
            </p>
          </div>
        </div>

        <div className="p-4 bg-zinc-50 dark:bg-[#0d1117] border border-zinc-200 dark:border-[#30363d] rounded space-y-2">
          <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-semibold">
            Especificaciones Técnicas para esta etapa:
          </div>
          <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
            {current.details.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs font-mono text-zinc-500">
            Fase fundacional v0.1 completada • Listo para {current.nextStage}
          </span>
          <button
            onClick={() => onNavigate(SECTIONS.DASHBOARD)}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
          >
            <span>Volver al Dashboard</span>
            <IconChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
