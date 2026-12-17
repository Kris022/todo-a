import type { ToDoItem } from '@/types/to-do-list.types';

// ---------- Workload ----------

const workloadMatrix = [
  { maxTasks: 5, deduction: 0 },
  { maxTasks: 10, deduction: 5 },
  { maxTasks: 15, deduction: 10 },
  { maxTasks: 20, deduction: 18 },
  { maxTasks: Infinity, deduction: 25 },
] as const;

export const calculateWorkload = (items: ToDoItem[]): number => {
  const incompleteTasks = items.filter(item => !item.completed).length;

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
    // Completed tasks and tasks without a due date get no penalty
    if (item.completed || !item.dueDate) return sum;

    const daysUntilDue = calendarDaysBetween(now, item.dueDate);
    const band = urgencyMatrix.find(({ minDays }) => daysUntilDue >= minDays);
    return sum + (band ? band.deduction : 16);
  }, 0);

  return Math.min(total, URGENCY_CAP);
};
