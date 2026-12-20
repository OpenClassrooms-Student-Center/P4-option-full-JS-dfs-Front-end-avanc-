// La priorité est stockée sous forme de texte : un tri SQL serait alphabétique
// (HIGH, LOW, MEDIUM, URGENT). On définit donc l'ordre métier explicitement.
const PRIORITY_RANK = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

const dueDateValue = (task) =>
  task.dueDate ? new Date(task.dueDate).getTime() : Number.POSITIVE_INFINITY;

/**
 * Compare deux tâches selon leur priorité puis leur échéance.
 */
export const compareTasksByUrgency = (a, b) => {
  const priorityDifference =
    (PRIORITY_RANK[a.priority] ?? 99) -
    (PRIORITY_RANK[b.priority] ?? 99);

  if (priorityDifference !== 0) {
    return priorityDifference;
  }

  const dateA = dueDateValue(a);
  const dateB = dueDateValue(b);

  return dateA === dateB ? 0 : dateA - dateB;
};

/**
 * Trie les tâches sans modifier le tableau original.
 */
export const sortTasksByUrgency = (tasks) =>
  [...tasks].sort(compareTasksByUrgency);
