import React, { useState, useEffect } from 'react';
import { DOC_TYPE, DOC_TYPE_META, DECISION_STATUS, DECISION_STATUS_META } from '../constants';
import { IconClose, IconClipboardList, IconLightbulb, IconStickyNote } from './Icons';

function generateDocId(type, existing) {
  const prefix = type === DOC_TYPE.REQUIREMENT ? 'REQ' : type === DOC_TYPE.DECISION ? 'DEC' : 'NOTE';
  const nums = existing
    .filter(d => d.id && d.id.startsWith(prefix + '-'))
    .map(d => parseInt(d.id.split('-')[1], 10))
    .filter(n => !isNaN(n));
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `${prefix}-${String(next).padStart(3, '0')}`;
}

const TYPE_ICONS = {
  [DOC_TYPE.REQUIREMENT]: IconClipboardList,
  [DOC_TYPE.DECISION]: IconLightbulb,
  [DOC_TYPE.NOTE]: IconStickyNote,
};

export default function DocModal({
  isOpen,
  onClose,
  onSave,
  doc,           // null = create, object = edit
  docType,       // 'requirement' | 'decision' | 'note'
  projectId,
  allDocs = [],  // all docs of this type for ID generation
}) {
  const typeMeta = DOC_TYPE_META[docType] || DOC_TYPE_META[DOC_TYPE.NOTE];
  const TypeIcon = TYPE_ICONS[docType] || IconStickyNote;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  // Decision-specific
  const [decisionStatus, setDecisionStatus] = useState(DECISION_STATUS.CURRENT);
  const [context, setContext] = useState('');
  const [alternatives, setAlternatives] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (doc) {
      setTitle(doc.title || '');
      setContent(doc.content || '');
      setDecisionStatus(doc.status || DECISION_STATUS.CURRENT);
      setContext(doc.context || '');
      setAlternatives(doc.alternatives || '');
    } else {
      setTitle('');
      setContent('');
      setDecisionStatus(DECISION_STATUS.CURRENT);
      setContext('');
      setAlternatives('');
    }
  }, [isOpen, doc]);

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    if (!content.trim() && !title.trim()) return;

    const now = new Date().toISOString();
    const saved = {
      id: doc?.id || generateDocId(docType, allDocs),
      type: docType,
      projectId,
      title: title.trim(),
      content: content.trim(),
      createdAt: doc?.createdAt || now,
      updatedAt: now,
      // Decision extras
      ...(docType === DOC_TYPE.DECISION && {
        status: decisionStatus,
        context: context.trim(),
        alternatives: alternatives.trim(),
        date: doc?.date || now,
      }),
    };
    onSave(saved);
    onClose();
  }

  const colorMap = {
    blue: 'text-blue-400 border-blue-500/30 bg-blue-500/10',
    amber: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
    purple: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
  };
  const headerColor = colorMap[typeMeta.color] || colorMap.purple;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded-lg shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className={`flex items-center justify-between px-5 py-3.5 border-b border-zinc-200 dark:border-[#30363d]`}>
          <div className="flex items-center space-x-2">
            <span className={`flex items-center justify-center w-7 h-7 rounded border ${headerColor}`}>
              <TypeIcon className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {doc ? `Editar ${typeMeta.label}` : `Nuevo ${typeMeta.label}`}
              </h2>
              {doc && (
                <span className="text-[10px] font-mono text-zinc-400">{doc.id}</span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-colors"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">
                Título {docType !== DOC_TYPE.NOTE ? '(requerido)' : '(opcional)'}
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder={
                  docType === DOC_TYPE.REQUIREMENT ? 'p. ej. El sistema debe operar sin conexión a Internet' :
                  docType === DOC_TYPE.DECISION ? 'p. ej. Usar almacenamiento plano en lugar de árbol JSON anidado' :
                  'p. ej. Comandos útiles para flashear firmware'
                }
                required={docType !== DOC_TYPE.NOTE}
                className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-zinc-400 dark:placeholder-zinc-600"
              />
            </div>

            {/* Decision-only: Context and Status */}
            {docType === DOC_TYPE.DECISION && (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">
                    Estado
                  </label>
                  <div className="flex items-center space-x-2">
                    {Object.values(DECISION_STATUS_META).map(s => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setDecisionStatus(s.id)}
                        className={`px-3 py-1 rounded text-xs font-medium border transition-colors ${
                          decisionStatus === s.id
                            ? s.badgeClass + ' font-semibold'
                            : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">
                    Contexto y problema
                  </label>
                  <textarea
                    value={context}
                    onChange={e => setContext(e.target.value)}
                    rows={2}
                    placeholder="¿Cuál era el problema o trade-off que motivó esta decisión?"
                    className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-zinc-400 dark:placeholder-zinc-600 resize-y font-mono text-xs leading-relaxed"
                  />
                </div>
              </>
            )}

            {/* Main content */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">
                {docType === DOC_TYPE.REQUIREMENT ? 'Especificación y criterios de aceptación' :
                 docType === DOC_TYPE.DECISION ? 'Decisión tomada y justificación' :
                 'Contenido de la nota'}
              </label>
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                rows={docType === DOC_TYPE.NOTE ? 8 : 5}
                placeholder={
                  docType === DOC_TYPE.REQUIREMENT ? 'Describe el requisito, sus condiciones límite y criterios de aceptación...' :
                  docType === DOC_TYPE.DECISION ? 'Describe la opción elegida, las razones técnicas y el impacto esperado...' :
                  'Escribe libremente: comandos, fragmentos de código, referencias, links, esquemáticos...'
                }
                required
                className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-zinc-400 dark:placeholder-zinc-600 resize-y font-mono leading-relaxed"
              />
            </div>

            {/* Decision-only: Alternatives considered */}
            {docType === DOC_TYPE.DECISION && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">
                  Alternativas consideradas (opcional)
                </label>
                <textarea
                  value={alternatives}
                  onChange={e => setAlternatives(e.target.value)}
                  rows={2}
                  placeholder="¿Qué otras opciones se evaluaron y por qué se descartaron?"
                  className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-[#0d1117] border border-zinc-300 dark:border-[#30363d] rounded text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-zinc-400 dark:placeholder-zinc-600 resize-y font-mono text-xs leading-relaxed"
                />
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-zinc-200 dark:border-[#30363d] bg-zinc-50/50 dark:bg-[#0d1117]/40">
            <span className="text-[11px] text-zinc-400 font-mono">
              {doc ? `Editando ${doc.id}` : `Nuevo ${typeMeta.label} · ${projectId || 'Sin proyecto'}`}
            </span>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 rounded transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors shadow-sm"
              >
                {doc ? 'Guardar cambios' : `Crear ${typeMeta.label}`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
