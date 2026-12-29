import type { ToDoItem } from '@/types/to-do-list.types';
import { isActive } from './shared';

const workloadMatrix = [
  { maxTasks: 5, deduction: 0 },
  { maxTasks: 10, deduction: 5 },
  { maxTasks: 15, deduction: 10 },
  { maxTasks: 20, deduction: 18 },
  { maxTasks: Infinity, deduction: 25 },
] as const;

export const calculateWorkload = (items: ToDoItem[]): number => {
  const incompleteTasks = items.filter(item => isActive(item) && !item.completed).length;

  // Match the count to the first band it fits in
  const band = workloadMatrix.find(({ maxTasks }) => incompleteTasks <= maxTasks);
  return band ? band.deduction : 25;
};
