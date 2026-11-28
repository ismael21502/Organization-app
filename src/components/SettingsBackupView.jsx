import React, { useState, useRef } from 'react';
import { exportBackup, validateImportData } from '../services/backup';
import { SCHEMA_VERSION } from '../constants';
import {
  IconDownload,
  IconUpload,
  IconAlertTriangle,
  IconCheck,
  IconSun,
  IconMoon,
  IconRefresh,
  IconTrash,
} from './Icons';

export default function SettingsBackupView({
  appData,
  onImportSuccess,
  onResetData,
  onLoadSeedData,
  theme,
  onToggleTheme,
}) {
  const fileInputRef = useRef(null);

  const [notification, setNotification] = useState(null);
  const [importErrors, setImportErrors] = useState([]);
  const [pendingImportData, setPendingImportData] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // 'import' | 'reset' | 'seed'

  function showBanner(type, message) {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  }

  // Handle Export
  function handleExport() {
    const result = exportBackup(appData);
    if (result.success) {
      showBanner('success', `Respaldo exportado exitosamente: ${result.filename}`);
    } else {
      showBanner('error', `Error al exportar: ${result.error}`);
    }
  }

  // Handle File Input Change for Import
  function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportErrors([]);

    const reader = new FileReader();
    reader.onload = event => {
      try {
        const parsed = JSON.parse(event.target.result);
        const validation = validateImportData(parsed);

        if (!validation.valid) {
          setImportErrors(validation.errors);
          showBanner('error', 'El archivo de respaldo no es válido. Revisa los errores.');
          if (fileInputRef.current) fileInputRef.current.value = '';
          return;
        }

        // Stage the validated normalized data and ask for confirmation
        setPendingImportData(validation.normalizedData);
        setConfirmAction('import');
        setShowConfirmModal(true);
      } catch (err) {
        setImportErrors([`Error al analizar archivo JSON: ${err.message}`]);
        showBanner('error', 'El archivo no contiene un JSON válido.');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    reader.onerror = () => {
      setImportErrors(['Error al leer el archivo desde el disco.']);
      showBanner('error', 'Error de lectura de archivo.');
    };

    reader.readAsText(file);
  }

  function handleConfirmAction() {
    if (confirmAction === 'import' && pendingImportData) {
      onImportSuccess(pendingImportData);
      setPendingImportData(null);
      setShowConfirmModal(false);
      showBanner('success', 'Respaldo importado con éxito. Estado del sistema actualizado.');
    } else if (confirmAction === 'reset') {
      onResetData();
      setShowConfirmModal(false);
      showBanner('success', 'Todos los datos han sido restablecidos.');
    } else if (confirmAction === 'seed') {
      onLoadSeedData();
      setShowConfirmModal(false);
      showBanner('success', 'Datos técnicos de ejemplo cargados correctamente.');
    }
  }

  // Storage estimation
  const totalProjects = appData.projects?.length || 0;
  const activeProjects = appData.projects?.filter(p => !p.archived && p.status === 'active')?.length || 0;
  const archivedProjects = appData.projects?.filter(p => p.archived)?.length || 0;
  const jsonSizeEst = Math.round((JSON.stringify(appData).length / 1024) * 10) / 10;

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto animate-fadeIn">
      {/* View Header */}
      <div className="pb-4 border-b border-zinc-200 dark:border-[#30363d]">
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center space-x-2">
          <span>Configuración y Respaldo de Datos</span>
          <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
            Esquema v{SCHEMA_VERSION}
          </span>
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Control de persistencia local, exportación íntegra de proyectos y configuración visual.
        </p>
      </div>

      {/* Notifications */}
      {notification && (
        <div
          className={`p-3 rounded text-xs flex items-center space-x-2 ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
          }`}
        >
          {notification.type === 'success' ? (
            <IconCheck className="w-4 h-4 flex-shrink-0" />
          ) : (
            <IconAlertTriangle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Validation Errors Box */}
      {importErrors.length > 0 && (
        <div className="p-4 rounded bg-rose-500/10 border border-rose-500/30 space-y-2">
          <div className="flex items-center space-x-2 text-rose-500 font-semibold text-xs font-mono">
            <IconAlertTriangle className="w-4 h-4" />
            <span>Errores de validación en archivo de respaldo</span>
          </div>
          <ul className="list-disc list-inside text-xs text-rose-400 space-y-1">
            {importErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Backup and Restore Box (Crucial Requirement) */}
      <div className="bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center space-x-2">
            <IconDownload className="w-4 h-4 text-blue-500" />
            <span>Respaldo y Restauración JSON</span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Garantiza la portabilidad completa y soberanía de tus datos sin depender de servidores externos ni servicios en la nube.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Export card */}
          <div className="p-4 rounded border border-zinc-200 dark:border-[#30363d] bg-zinc-50/50 dark:bg-[#0d1117] flex flex-col justify-between space-y-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 font-mono">
                Exportar Datos Completos
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Genera un archivo JSON descargable con todos los proyectos (activos y archivados), tareas, diario, documentación y métricas.
              </p>
            </div>
            <button
              onClick={handleExport}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors shadow-sm"
            >
              <IconDownload className="w-4 h-4" />
              <span>Exportar respaldo JSON</span>
            </button>
          </div>

          {/* Import card */}
          <div className="p-4 rounded border border-zinc-200 dark:border-[#30363d] bg-zinc-50/50 dark:bg-[#0d1117] flex flex-col justify-between space-y-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 font-mono">
                Importar Respaldo
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Restaura un archivo JSON previamente exportado. Los datos actuales serán reemplazados previa confirmación explícita.
              </p>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileSelect}
                className="hidden"
                id="json-import-input"
              />
              <label
                htmlFor="json-import-input"
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 text-xs font-medium bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 rounded transition-colors cursor-pointer shadow-sm"
              >
                <IconUpload className="w-4 h-4 text-zinc-400" />
                <span>Importar respaldo JSON</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Storage and Schema Status */}
      <div className="bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded p-5 space-y-4">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center space-x-2">
          <span>Estado del Almacenamiento Local</span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded bg-zinc-50 dark:bg-[#0d1117] border border-zinc-200 dark:border-[#30363d]">
            <div className="text-[10px] font-mono text-zinc-400 uppercase">Total Proyectos</div>
            <div className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-1">
              {totalProjects}
            </div>
            <div className="text-[10px] text-zinc-500">
              {activeProjects} activos • {archivedProjects} archivados
            </div>
          </div>

          <div className="p-3 rounded bg-zinc-50 dark:bg-[#0d1117] border border-zinc-200 dark:border-[#30363d]">
            <div className="text-[10px] font-mono text-zinc-400 uppercase">Esquema</div>
            <div className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-1">
              v{SCHEMA_VERSION}
            </div>
            <div className="text-[10px] text-zinc-500">Estructura normalizada</div>
          </div>

          <div className="p-3 rounded bg-zinc-50 dark:bg-[#0d1117] border border-zinc-200 dark:border-[#30363d]">
            <div className="text-[10px] font-mono text-zinc-400 uppercase">Tamaño LocalStorage</div>
            <div className="text-lg font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-1">
              ~{jsonSizeEst} KB
            </div>
            <div className="text-[10px] text-zinc-500">Sin límites de cuota externa</div>
          </div>

          <div className="p-3 rounded bg-zinc-50 dark:bg-[#0d1117] border border-zinc-200 dark:border-[#30363d]">
            <div className="text-[10px] font-mono text-zinc-400 uppercase">Modo de Red</div>
            <div className="text-lg font-bold font-mono text-emerald-500 mt-1">
              Local-First
            </div>
            <div className="text-[10px] text-zinc-500">100% privado en navegador</div>
          </div>
        </div>

        {/* Diagnostic Actions: Seed Data & Clear */}
        <div className="pt-3 border-t border-zinc-100 dark:border-[#30363d] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-zinc-500">
            Acciones de mantenimiento de la base de datos local:
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                setConfirmAction('seed');
                setShowConfirmModal(true);
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 rounded transition-colors"
            >
              <IconRefresh className="w-3.5 h-3.5 text-zinc-400" />
              <span>Cargar Datos de Ejemplo</span>
            </button>

            <button
              onClick={() => {
                setConfirmAction('reset');
                setShowConfirmModal(true);
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded transition-colors"
            >
              <IconTrash className="w-3.5 h-3.5" />
              <span>Vaciar Base de Datos</span>
            </button>
          </div>
        </div>
      </div>

      {/* Theme Settings */}
      <div className="bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded p-5 space-y-3">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Apariencia Visual
        </h2>
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Selecciona la combinación cromática del espacio de trabajo:
          </span>
          <div className="inline-flex rounded border border-zinc-300 dark:border-zinc-700 p-0.5 bg-zinc-100 dark:bg-zinc-800">
            <button
              onClick={() => theme !== 'dark' && onToggleTheme()}
              className={`flex items-center space-x-1.5 px-3 py-1 text-xs font-medium rounded transition-colors ${
                theme === 'dark'
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
              }`}
            >
              <IconMoon className="w-3.5 h-3.5" />
              <span>Oscuro (Por defecto)</span>
            </button>
            <button
              onClick={() => theme !== 'light' && onToggleTheme()}
              className={`flex items-center space-x-1.5 px-3 py-1 text-xs font-medium rounded transition-colors ${
                theme === 'light'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
              }`}
            >
              <IconSun className="w-3.5 h-3.5" />
              <span>Claro</span>
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white dark:bg-[#161b22] border border-zinc-200 dark:border-[#30363d] rounded-lg shadow-2xl p-5 space-y-4">
            <div className="flex items-center space-x-2.5 text-amber-500">
              <IconAlertTriangle className="w-5 h-5 flex-shrink-0" />
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {confirmAction === 'import' && 'Confirmar Reemplazo por Importación'}
                {confirmAction === 'reset' && 'Confirmar Vaciado de Almacenamiento'}
                {confirmAction === 'seed' && 'Cargar Datos de Ejemplo'}
              </h3>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {confirmAction === 'import' &&
                'Esta acción sobrescribirá todos los proyectos y datos actuales con los del archivo JSON seleccionado. Asegúrate de tener un respaldo previo si deseas conservarlos.'}
              {confirmAction === 'reset' &&
                'Se borrarán todos los proyectos, tareas y notas en LocalStorage. La aplicación quedará completamente vacía.'}
              {confirmAction === 'seed' &&
                'Se reemplazarán los datos actuales con el set inicial de proyectos técnicos de demostración.'}
            </p>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-zinc-200 dark:border-[#30363d]">
              <button
                type="button"
                onClick={() => {
                  setShowConfirmModal(false);
                  setPendingImportData(null);
                }}
                className="px-3.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 rounded transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className="px-3.5 py-1.5 text-xs font-medium bg-rose-600 hover:bg-rose-700 text-white rounded transition-colors shadow-sm"
              >
                {confirmAction === 'import' ? 'Reemplazar e Importar' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
