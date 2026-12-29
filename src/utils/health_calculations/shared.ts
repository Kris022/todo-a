import type { ToDoItem } from '@/types/to-do-list.types';

export const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Archived tasks don't count towards any health score.
export const isActive = (item: ToDoItem): boolean => !item.archived;

// Whole calendar days from `from` to `to` (local time). 0 = same day, -1 = the day before.
export const calendarDaysBetween = (from: Date, to: Date): number => {
  const startOfFrom = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const startOfTo = new Date(to.getFullYear(), to.getMonth(), to.getDate());

  // Math.round absorbs the ±1h shift on daylight-saving days
  return Math.round((startOfTo.getTime() - startOfFrom.getTime()) / MS_PER_DAY);
};
