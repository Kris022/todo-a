import type { ToDoItem } from '@/types/to-do-list.types';

// Archived tasks don't count towards any health score.
const isActive = (item: ToDoItem): boolean => !item.archived;

// ---------- Workload ----------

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

// ---------- Urgency ----------

const URGENCY_CAP = 40;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Each entry: `daysUntilDue` >= `minDays` -> `deduction`.
// Negative days mean overdue. Checked in order, first match wins.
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

// Whole calendar days from `now` to `due` (local time). 0 = today, -1 = yesterday.
const calendarDaysBetween = (now: Date, due: Date): number => {
  const startOfNow = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDue = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  // Math.round absorbs the ±1h shift on daylight-saving days
  return Math.round((startOfDue.getTime() - startOfNow.getTime()) / MS_PER_DAY);
};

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

// ---------- Neglect ----------

// Each entry: up to `maxDays` since last meaningful activity -> `deduction`.
// Checked in order, first match wins.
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
