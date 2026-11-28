import React, { useState, useEffect, useMemo } from 'react';
import {
  loadWorkshopData,
  saveWorkshopData,
  getStoredTheme,
  applyTheme,
  createEmptyData,
} from './services/storage';
import { INITIAL_DATA } from './services/seedData';
import { SECTIONS, PROJECT_STATUS, TASK_STATUS } from './constants';
import { countSubtasks, getDescendantTaskIds } from './utils/taskTree';

import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ProjectsView from './components/ProjectsView';
import ProjectDetailView from './components/ProjectDetailView';
import TasksView from './components/TasksView';
import JournalView from './components/JournalView';
import ArchiveView from './components/ArchiveView';
import SettingsBackupView from './components/SettingsBackupView';
import SearchView from './components/SearchView';
import ProjectModal from './components/ProjectModal';
import TaskModal from './components/TaskModal';
import JournalModal from './components/JournalModal';
import ConfirmModal from './components/ConfirmModal';
import DeleteTaskModal from './components/DeleteTaskModal';

export default function App() {
  // Application Data State
  const [appData, setAppData] = useState(() => loadWorkshopData());
  const [theme, setTheme] = useState(() => getStoredTheme());

  // Navigation State
  const [currentSection, setCurrentSection] = useState(SECTIONS.DASHBOARD);
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  // Project Modal State
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  // Task Modal State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskPresetParentId, setTaskPresetParentId] = useState(null);
  const [taskPresetProjectId, setTaskPresetProjectId] = useState(null);

  // Journal Modal State (Stage 3)
  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  const [editingJournalEntry, setEditingJournalEntry] = useState(null);
  const [journalPresetProjectId, setJournalPresetProjectId] = useState(null);

  // Delete Task Modal State (with subtasks prompt)
  const [deleteTaskDialog, setDeleteTaskDialog] = useState({
    isOpen: false,
    task: null,
    subtaskCount: 0,
  });

  // Generic Confirm Modal State
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirmar',
    isDanger: false,
    onConfirm: () => {},
  });

  const [toastMessage, setToastMessage] = useState(null);

  // Apply Theme on change and mount
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Save to LocalStorage whenever appData changes
  useEffect(() => {
    saveWorkshopData(appData);
  }, [appData]);

  // Project statistics for sidebar badges
  const projectStats = useMemo(() => {
    const projs = appData.projects || [];
    const active = projs.filter(p => !p.archived && p.status === PROJECT_STATUS.ACTIVE).length;
    const total = projs.filter(p => !p.archived).length;
    const archived = projs.filter(p => Boolean(p.archived)).length;
    return { active, total, archived };
  }, [appData.projects]);

  // Task statistics for sidebar badges
  const taskStats = useMemo(() => {
    const ts = appData.tasks || [];
    const active = ts.filter(t => t.status !== TASK_STATUS.COMPLETED).length;
    const total = ts.length;
    return { active, total };
  }, [appData.tasks]);

  // Journal count for sidebar badge
  const journalCount = (appData.journal || []).length;

  // Flattened documentation items for global search
  const allDocs = useMemo(() => {
    const docObj = appData.documentation || {};
    const reqs = (docObj.requirements || []).map(d => ({ ...d, type: 'requirement' }));
    const decs = (docObj.decisions || []).map(d => ({ ...d, type: 'decision' }));
    const notes = (docObj.notes || []).map(d => ({ ...d, type: 'note' }));
    return [...reqs, ...decs, ...notes];
  }, [appData.documentation]);

  // Selected project object
  const selectedProject = useMemo(() => {
    if (!selectedProjectId) return null;
    return (appData.projects || []).find(p => p.id === selectedProjectId) || null;
  }, [appData.projects, selectedProjectId]);

  // Show quick notification
  function showToast(message) {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 4000);
  }

  // Toggle Theme
  function handleToggleTheme() {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  }

  // Navigation handler
  function handleSelectSection(sectionId) {
    setCurrentSection(sectionId);
    setSelectedProjectId(null); // Clear selected project detail when switching sections
  }

  // --- Project Actions ---
  function handleOpenCreateProject() {
    setEditingProject(null);
    setIsProjectModalOpen(true);
  }

  function handleOpenEditProject(project) {
    setEditingProject(project);
    setIsProjectModalOpen(true);
  }

  function handleSaveProject(project) {
    setAppData(prev => {
      const exists = prev.projects.some(p => p.id === project.id);
      let updatedProjects;
      if (exists) {
        updatedProjects = prev.projects.map(p => (p.id === project.id ? project : p));
        showToast(`Proyecto ${project.id} actualizado.`);
      } else {
        updatedProjects = [project, ...prev.projects];
        showToast(`Proyecto ${project.id} registrado exitosamente.`);
      }
      return {
        ...prev,
        projects: updatedProjects,
      };
    });
  }

  function handleUpdateProjectStatus(projectId, newStatus) {
    setAppData(prev => {
      const updatedProjects = prev.projects.map(p => {
        if (p.id === projectId) {
          const isNowCompleted = newStatus === PROJECT_STATUS.COMPLETED;
          return {
            ...p,
            status: newStatus,
            progress: isNowCompleted ? 100 : p.progress,
            remainingEstimate: isNowCompleted ? '0h' : p.remainingEstimate,
            completedAt: isNowCompleted ? new Date().toISOString() : p.completedAt,
            updatedAt: new Date().toISOString(),
          };
        }
        return p;
      });
      return {
        ...prev,
        projects: updatedProjects,
      };
    });
    showToast(`Estado del proyecto ${projectId} actualizado.`);
  }

  function handleArchiveProject(project) {
    setAppData(prev => {
      const updatedProjects = prev.projects.map(p =>
        p.id === project.id ? { ...p, archived: true, updatedAt: new Date().toISOString() } : p
      );
      return {
        ...prev,
        projects: updatedProjects,
      };
    });
    showToast(`Proyecto ${project.id} movido al Archivo.`);
  }

  function handleUnarchiveProject(project) {
    setAppData(prev => {
      const updatedProjects = prev.projects.map(p =>
        p.id === project.id ? { ...p, archived: false, updatedAt: new Date().toISOString() } : p
      );
      return {
        ...prev,
        projects: updatedProjects,
      };
    });
    showToast(`Proyecto ${project.id} reactivado en el espacio de trabajo.`);
  }

  function handleDeleteProject(project) {
    setConfirmDialog({
      isOpen: true,
      title: `¿Eliminar permanentemente ${project.id}?`,
      message: `Esta acción eliminará el proyecto "${project.name}" y todos sus metadatos asociados de forma irreversible.`,
      confirmLabel: 'Eliminar Proyecto',
      isDanger: true,
      onConfirm: () => {
        setAppData(prev => ({
          ...prev,
          projects: prev.projects.filter(p => p.id !== project.id),
        }));
        setConfirmDialog(c => ({ ...c, isOpen: false }));
        setSelectedProjectId(null);
        showToast(`Proyecto ${project.id} eliminado.`);
      },
    });
  }

  function handleSelectProject(id) {
    setSelectedProjectId(id);
  }

  // --- Task Actions (Stage 2) ---
  function handleOpenCreateTask(parentId = null, projectId = null) {
    setEditingTask(null);
    setTaskPresetParentId(parentId);
    setTaskPresetProjectId(projectId);
    setIsTaskModalOpen(true);
  }

  function handleOpenEditTask(task) {
    setEditingTask(task);
    setTaskPresetParentId(null);
    setTaskPresetProjectId(null);
    setIsTaskModalOpen(true);
  }

  function handleSaveTask(task) {
    setAppData(prev => {
      const allTasks = prev.tasks || [];
      const exists = allTasks.some(t => t.id === task.id);
      let updatedTasks;
      if (exists) {
        updatedTasks = allTasks.map(t => (t.id === task.id ? task : t));
        showToast(`Tarea ${task.id} actualizada.`);
      } else {
        updatedTasks = [...allTasks, task];
        showToast(`Tarea ${task.id} agregada al árbol.`);
      }
      return {
        ...prev,
        tasks: updatedTasks,
      };
    });
  }

  function handleToggleTaskStatus(taskId, nextStatus) {
    setAppData(prev => {
      const allTasks = prev.tasks || [];
      const updatedTasks = allTasks.map(t => {
        if (t.id === taskId) {
          return {
            ...t,
            status: nextStatus,
            completedAt: nextStatus === TASK_STATUS.COMPLETED ? new Date().toISOString() : null,
            updatedAt: new Date().toISOString(),
          };
        }
        return t;
      });
      return {
        ...prev,
        tasks: updatedTasks,
      };
    });
    showToast(`Estado de ${taskId} actualizado.`);
  }

  function handleRequestDeleteTask(task) {
    const allTasks = appData.tasks || [];
    const subCount = countSubtasks(allTasks, task.id);

    if (subCount > 0) {
      setDeleteTaskDialog({
        isOpen: true,
        task,
        subtaskCount: subCount,
      });
    } else {
      setConfirmDialog({
        isOpen: true,
        title: `¿Eliminar tarea ${task.id}?`,
        message: `Se eliminará permanentemente la tarea "${task.title}".`,
        confirmLabel: 'Eliminar Tarea',
        isDanger: true,
        onConfirm: () => {
          setAppData(prev => ({
            ...prev,
            tasks: (prev.tasks || []).filter(t => t.id !== task.id),
          }));
          setConfirmDialog(c => ({ ...c, isOpen: false }));
          showToast(`Tarea ${task.id} eliminada.`);
        },
      });
    }
  }

  function handleCascadeDeleteTask() {
    const taskToDelete = deleteTaskDialog.task;
    if (!taskToDelete) return;

    const allTasks = appData.tasks || [];
    const descendantIds = getDescendantTaskIds(allTasks, taskToDelete.id);
    const idsToDelete = new Set([taskToDelete.id, ...descendantIds]);

    setAppData(prev => ({
      ...prev,
      tasks: (prev.tasks || []).filter(t => !idsToDelete.has(t.id)),
    }));

    setDeleteTaskDialog({ isOpen: false, task: null, subtaskCount: 0 });
    showToast(`Tarea ${taskToDelete.id} y ${descendantIds.length} subtareas eliminadas.`);
  }

  function handlePromoteAndDeleteTask() {
    const taskToDelete = deleteTaskDialog.task;
    if (!taskToDelete) return;

    setAppData(prev => {
      const allTasks = prev.tasks || [];
      const updatedTasks = allTasks
        .filter(t => t.id !== taskToDelete.id)
        .map(t => {
          if (t.parentId === taskToDelete.id) {
            return {
              ...t,
              parentId: taskToDelete.parentId || null,
              updatedAt: new Date().toISOString(),
            };
          }
          return t;
        });

      return {
        ...prev,
        tasks: updatedTasks,
      };
    });

    setDeleteTaskDialog({ isOpen: false, task: null, subtaskCount: 0 });
    showToast(`Tarea ${taskToDelete.id} eliminada y subtareas promovidas.`);
  }

  // --- Journal Actions (Stage 3) ---
  function handleOpenCreateJournal(projectId = null) {
    setEditingJournalEntry(null);
    setJournalPresetProjectId(projectId);
    setIsJournalModalOpen(true);
  }

  function handleOpenEditJournal(entry) {
    setEditingJournalEntry(entry);
    setJournalPresetProjectId(null);
    setIsJournalModalOpen(true);
  }

  function handleSaveJournal(entry) {
    setAppData(prev => {
      const allJournal = prev.journal || [];
      const exists = allJournal.some(j => j.id === entry.id);
      let updatedJournal;
      if (exists) {
        updatedJournal = allJournal.map(j => (j.id === entry.id ? entry : j));
        showToast(`Entrada ${entry.id} actualizada.`);
      } else {
        updatedJournal = [entry, ...allJournal];
        showToast(`Entrada ${entry.id} guardada en bitácora.`);
      }
      return {
        ...prev,
        journal: updatedJournal,
      };
    });
  }

  function handleDeleteJournal(entry) {
    setConfirmDialog({
      isOpen: true,
      title: `¿Eliminar entrada ${entry.id}?`,
      message: `Se eliminará permanentemente la entrada de bitácora "${entry.title || entry.id}".`,
      confirmLabel: 'Eliminar Entrada',
      isDanger: true,
      onConfirm: () => {
        setAppData(prev => ({
          ...prev,
          journal: (prev.journal || []).filter(j => j.id !== entry.id),
        }));
        setConfirmDialog(c => ({ ...c, isOpen: false }));
        showToast(`Entrada ${entry.id} eliminada.`);
      },
    });
  }

  // --- Documentation Actions (Stage 4) ---
  function handleSaveDoc(docItem) {
    const categoryKey = docItem.type === 'requirement'
      ? 'requirements'
      : docItem.type === 'decision'
      ? 'decisions'
      : 'notes';

    setAppData(prev => {
      const currentDocObj = prev.documentation || { requirements: [], decisions: [], notes: [] };
      const currentList = currentDocObj[categoryKey] || [];
      const exists = currentList.some(d => d.id === docItem.id);

      const updatedList = exists
        ? currentList.map(d => (d.id === docItem.id ? docItem : d))
        : [docItem, ...currentList];

      return {
        ...prev,
        documentation: {
          ...currentDocObj,
          [categoryKey]: updatedList,
        },
      };
    });
    showToast(`Documento ${docItem.id} guardado correctamente.`);
  }

  function handleDeleteDoc(categoryKey, docId) {
    setConfirmDialog({
      isOpen: true,
      title: `¿Eliminar documento ${docId}?`,
      message: 'Se eliminará permanentemente este documento del proyecto.',
      confirmLabel: 'Eliminar Documento',
      isDanger: true,
      onConfirm: () => {
        setAppData(prev => {
          const currentDocObj = prev.documentation || { requirements: [], decisions: [], notes: [] };
          const currentList = currentDocObj[categoryKey] || [];
          return {
            ...prev,
            documentation: {
              ...currentDocObj,
              [categoryKey]: currentList.filter(d => d.id !== docId),
            },
          };
        });
        setConfirmDialog(c => ({ ...c, isOpen: false }));
        showToast(`Documento ${docId} eliminado.`);
      },
    });
  }

  // Backup & Restore Handlers
  function handleImportSuccess(importedData) {
    setAppData(importedData);
    saveWorkshopData(importedData);
    showToast('Base de datos restaurada correctamente desde archivo JSON.');
  }

  function handleResetData() {
    const emptyData = createEmptyData();
    setAppData(emptyData);
    saveWorkshopData(emptyData);
    setSelectedProjectId(null);
    showToast('Base de datos restablecida a estado vacío.');
  }

  function handleLoadSeedData() {
    setAppData(INITIAL_DATA);
    saveWorkshopData(INITIAL_DATA);
    setSelectedProjectId(null);
    showToast('Datos de demostración técnicos cargados exitosamente.');
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-100 dark:bg-[#0d1117] text-zinc-900 dark:text-[#c9d1d9] font-sans antialiased">
      {/* Sidebar Navigation */}
      <Sidebar
        currentSection={selectedProjectId ? null : currentSection}
        onSelectSection={handleSelectSection}
        projectStats={projectStats}
        taskStats={taskStats}
        journalCount={journalCount}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenNewProjectModal={handleOpenCreateProject}
      />

      {/* Main Workspace Area */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto min-w-0">
        {/* Project Detail View (takes precedence if a project is selected) */}
        {selectedProjectId && selectedProject ? (
          <ProjectDetailView
            project={selectedProject}
            tasks={appData.tasks || []}
            journal={appData.journal || []}
            documentation={appData.documentation || { requirements: [], decisions: [], notes: [] }}
            onBack={() => setSelectedProjectId(null)}
            onEdit={handleOpenEditProject}
            onArchive={handleArchiveProject}
            onUnarchive={handleUnarchiveProject}
            onDelete={handleDeleteProject}
            onUpdateStatus={handleUpdateProjectStatus}
            onOpenCreateTask={handleOpenCreateTask}
            onEditTask={handleOpenEditTask}
            onDeleteTask={handleRequestDeleteTask}
            onToggleTaskStatus={handleToggleTaskStatus}
            onOpenCreateJournal={handleOpenCreateJournal}
            onEditJournal={handleOpenEditJournal}
            onDeleteJournal={handleDeleteJournal}
            onSaveDoc={handleSaveDoc}
            onDeleteDoc={handleDeleteDoc}
          />
        ) : (
          <>
            {currentSection === SECTIONS.DASHBOARD && (
              <Dashboard
                projects={appData.projects || []}
                tasks={appData.tasks || []}
                journal={appData.journal || []}
                onOpenProjectModal={handleOpenCreateProject}
                onOpenTaskModal={handleOpenCreateTask}
                onOpenJournalModal={handleOpenCreateJournal}
                onSelectProject={handleSelectProject}
                onToggleTaskStatus={handleToggleTaskStatus}
                onNavigateToTasks={() => setCurrentSection(SECTIONS.TASKS)}
                onNavigateToJournal={() => setCurrentSection(SECTIONS.JOURNAL)}
              />
            )}

            {currentSection === SECTIONS.PROJECTS && (
              <ProjectsView
                projects={appData.projects || []}
                onOpenNewProject={handleOpenCreateProject}
                onEditProject={handleOpenEditProject}
                onArchiveProject={handleArchiveProject}
                onSelectProject={handleSelectProject}
              />
            )}

            {currentSection === SECTIONS.TASKS && (
              <TasksView
                tasks={appData.tasks || []}
                projects={appData.projects || []}
                onOpenCreateTask={handleOpenCreateTask}
                onEditTask={handleOpenEditTask}
                onDeleteTask={handleRequestDeleteTask}
                onToggleTaskStatus={handleToggleTaskStatus}
              />
            )}

            {currentSection === SECTIONS.JOURNAL && (
              <JournalView
                journal={appData.journal || []}
                projects={appData.projects || []}
                onOpenCreateEntry={handleOpenCreateJournal}
                onEditEntry={handleOpenEditJournal}
                onDeleteEntry={handleDeleteJournal}
              />
            )}

            {currentSection === SECTIONS.ARCHIVE && (
              <ArchiveView
                projects={appData.projects || []}
                onUnarchiveProject={handleUnarchiveProject}
                onDeleteProject={handleDeleteProject}
                onSelectProject={handleSelectProject}
              />
            )}

            {currentSection === SECTIONS.SETTINGS && (
              <SettingsBackupView
                appData={appData}
                onImportSuccess={handleImportSuccess}
                onResetData={handleResetData}
                onLoadSeedData={handleLoadSeedData}
                theme={theme}
                onToggleTheme={handleToggleTheme}
              />
            )}

            {currentSection === SECTIONS.SEARCH && (
              <SearchView
                projects={appData.projects || []}
                tasks={appData.tasks || []}
                journal={appData.journal || []}
                docs={allDocs}
                onSelectProject={handleSelectProject}
              />
            )}
          </>
        )}
      </main>

      {/* Project Creation/Editing Modal */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => {
          setIsProjectModalOpen(false);
          setEditingProject(null);
        }}
        onSave={handleSaveProject}
        project={editingProject}
        existingProjects={appData.projects || []}
      />

      {/* Task Creation/Editing Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
          setTaskPresetParentId(null);
          setTaskPresetProjectId(null);
        }}
        onSave={handleSaveTask}
        task={editingTask}
        presetParentId={taskPresetParentId}
        presetProjectId={taskPresetProjectId}
        allTasks={appData.tasks || []}
        projects={appData.projects || []}
      />

      {/* Journal Creation/Editing Modal (Stage 3) */}
      <JournalModal
        isOpen={isJournalModalOpen}
        onClose={() => {
          setIsJournalModalOpen(false);
          setEditingJournalEntry(null);
          setJournalPresetProjectId(null);
        }}
        onSave={handleSaveJournal}
        entry={editingJournalEntry}
        presetProjectId={journalPresetProjectId}
        allEntries={appData.journal || []}
        projects={appData.projects || []}
      />

      {/* Prompt Modal for Deleting Parent Tasks with Subtasks */}
      <DeleteTaskModal
        isOpen={deleteTaskDialog.isOpen}
        task={deleteTaskDialog.task}
        subtaskCount={deleteTaskDialog.subtaskCount}
        onCascadeDelete={handleCascadeDeleteTask}
        onPromoteAndDelete={handlePromoteAndDeleteTask}
        onCancel={() => setDeleteTaskDialog({ isOpen: false, task: null, subtaskCount: 0 })}
      />

      {/* Generic Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel={confirmDialog.confirmLabel}
        isDanger={confirmDialog.isDanger}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog(c => ({ ...c, isOpen: false }))}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2 text-xs font-medium rounded bg-zinc-900 text-zinc-100 dark:bg-zinc-100 dark:text-zinc-900 shadow-lg border border-zinc-700 dark:border-zinc-300 animate-fadeIn font-mono">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
