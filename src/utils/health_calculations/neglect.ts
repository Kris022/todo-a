import type { ToDoItem } from '@/types/to-do-list.types';
import { calendarDaysBetween, isActive } from './shared';

const neglectMatrix = [
  { maxDays: 2, deduction: 0 },          // 0–2 days
  { maxDays: 5, deduction: 2 },          // 3–5 days
  { maxDays: 10, deduction: 5 },         // 6–10 days
  { maxDays: 14, deduction: 10 },        // 11–14 days
  { maxDays: 21, deduction: 15 },        // 15–21 days
  { maxDays: Infinity, deduction: 20 },  // 22+ days
] as const;

// Relies on `updatedAt` being bumped ONLY by meaningful activity
// (completing, adding, editing details/notes, changing the due date) — never by viewing.
export const calculateNeglect = (items: ToDoItem[], now: Date = new Date()): number => {
  const activeItems = items.filter(isActive);

  // Empty buckets don't accumulate neglect
  if (activeItems.length === 0) return 0;

  const lastActivity = Math.max(
    ...activeItems.map(item => Math.max(item.createdAt.getTime(), item.updatedAt.getTime())),
  );
  const daysSinceActivity = calendarDaysBetween(new Date(lastActivity), now);

  const band = neglectMatrix.find(({ maxDays }) => daysSinceActivity <= maxDays);
  return band ? band.deduction : 20;
};
