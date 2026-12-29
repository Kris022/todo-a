import type { ToDoItem } from '@/types/to-do-list.types';
import { calendarDaysBetween, isActive } from './shared';

const URGENCY_CAP = 40;

const urgencyMatrix = [
  { minDays: 8, deduction: 0 },          // more than 7 days away
  { minDays: 4, deduction: 1 },          // 4–7 days away
  { minDays: 2, deduction: 3 },          // 2–3 days away
  { minDays: 1, deduction: 5 },          // tomorrow
  { minDays: 0, deduction: 7 },          // due today
  { minDays: -3, deduction: 10 },        // 1–3 days overdue
  { minDays: -7, deduction: 13 },        // 4–7 days overdue
  { minDays: -Infinity, deduction: 16 }, // 8+ days overdue
] as const;

export const calculateUrgency = (items: ToDoItem[], now: Date = new Date()): number => {
  const total = items.reduce((sum, item) => {
    // Archived tasks, completed tasks and tasks without a due date get no penalty
    if (!isActive(item) || item.completed || !item.dueDate) return sum;

    const daysUntilDue = calendarDaysBetween(now, item.dueDate);
    const band = urgencyMatrix.find(({ minDays }) => daysUntilDue >= minDays);
    return sum + (band ? band.deduction : 16);
  }, 0);

  return Math.min(total, URGENCY_CAP);
};
