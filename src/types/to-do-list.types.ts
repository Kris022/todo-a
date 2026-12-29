import { z } from 'zod';

const ToDoItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  completed: z.boolean(),
  completedAt: z.coerce.date().optional(), // set when completed, cleared if un-completed; used by progress
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(), // accepts iso timestamp, parses to Date
  dueDate: z.coerce.date().optional(), // accepts iso timestamp, parses to Date
  archived: z.boolean().default(false), // archived tasks are ignored by health calculations
});

export type ToDoItem = z.infer<typeof ToDoItemSchema>;

enum OverallHealth {
  THRIVING = 'thriving',
  HEALTHY = 'healthy',
  NEEDS_ATTENTION = 'needs-attention',
  STRUGLING = 'struggling',
  CRITICAL = 'critical',
}

interface ToDoList {
    title: string;
    createdAt: Date; // used by progress: no penalty until the bucket is 7 days old
    overallHealth: OverallHealth;
    items: ToDoItem[];
    workload: number; // 0-25
    urgency: number; // 0-16
    neglect: number; // 0-20
    progress: number; // 0-15

}