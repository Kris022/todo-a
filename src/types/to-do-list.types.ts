import { z } from 'zod';

const ToDoItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  completed: z.boolean(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(), // accepts iso timestamp, parses to Date
  dueDate: z.coerce.date().optional(), // accepts iso timestamp, parses to Date
});

type ToDoItem = z.infer<typeof ToDoItemSchema>;

enum OverallHealth {
  THRIVING = 'thriving',
  HEALTHY = 'healthy',
  NEEDS_ATTENTION = 'needs-attention',
  STRUGLING = 'struggling',
  CRITICAL = 'critical',
}

// Each entry: up to `maxTasks` outstanding tasks -> `deduction`.
// Checked in order; anything above the last threshold gets the max deduction.
const workloadMatrix = [
  { maxTasks: 5, deduction: 0 },
  { maxTasks: 10, deduction: 5 },
  { maxTasks: 15, deduction: 10 },
  { maxTasks: 20, deduction: 18 },
  { maxTasks: Infinity, deduction: 25 },
] as const;

const calculateWorkload = (items: ToDoItem[]): number => {
  // Get total number of incomplete tasks
  const incompleteTasks = items.filter(item => !item.completed).length;

  // Match the count to the first band it fits in
  const band = workloadMatrix.find(({ maxTasks }) => incompleteTasks <= maxTasks);
  return band ? band.deduction : 25;
};

interface ToDoList {
    title: string;
    overallHealth: OverallHealth;
    items: ToDoItem[];
    workload: number; // 0-25
    urgency: number; // 0-16
    neglect: number; // 0-20
    progress: number; // 0-15

}