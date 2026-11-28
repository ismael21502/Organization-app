/**
 * Utilities for arbitrary depth hierarchical task trees.
 */

export function generateNextTaskId(tasks = []) {
  const ids = tasks
    .map(t => {
      const match = (t.id || '').match(/TSK-(\d+)/i);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter(num => !isNaN(num));
  const maxId = ids.length > 0 ? Math.max(...ids) : 0;
  return `TSK-${String(maxId + 1).padStart(3, '0')}`;
}

/**
 * Builds a nested tree from a flat list of tasks for a given parentId.
 * Each node will have a `children` array.
 */
export function buildTaskTree(tasks = [], parentId = null) {
  const rootTasks = tasks.filter(t => (t.parentId || null) === parentId);

  return rootTasks.map(task => ({
    ...task,
    children: buildTaskTree(tasks, task.id),
  }));
}

/**
 * Finds all descendant IDs (direct children and all levels down) for a given task ID.
 */
export function getDescendantTaskIds(tasks = [], targetId) {
  const descendants = [];

  function recurse(currentId) {
    const directChildren = tasks.filter(t => t.parentId === currentId);
    for (const child of directChildren) {
      descendants.push(child.id);
      recurse(child.id);
    }
  }

  recurse(targetId);
  return descendants;
}

/**
 * Returns the count of all subtasks (direct and indirect) for a given task ID.
 */
export function countSubtasks(tasks = [], targetId) {
  return getDescendantTaskIds(tasks, targetId).length;
}

/**
 * Checks if candidateParentId would cause a circular cycle if assigned as parent of taskId.
 * (A task cannot have itself or one of its descendants as parent).
 */
export function isValidParent(tasks = [], taskId, candidateParentId) {
  if (!candidateParentId) return true; // root is always valid
  if (taskId === candidateParentId) return false;
  const descendants = getDescendantTaskIds(tasks, taskId);
  return !descendants.includes(candidateParentId);
}
