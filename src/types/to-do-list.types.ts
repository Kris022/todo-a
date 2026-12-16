interface ToDoItem {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date; // iso timestamp
  dueDate?: Date; // iso timestamp
}

enum OverallHealth {
  THRIVING = 'thriving',
  HEALTHY = 'healthy',
  NEEDS_ATTENTION = 'needs-attention',
  STRUGLING = 'struggling',
  CRITICAL = 'critical',
}

interface ToDoList {
    title: string;
    overallHealth: OverallHealth;
    items: ToDoItem[];
    workload: number; // 0-25
    urgency: number; // 0-16
    neglect: number; // 0-20
    progress: number; // 0-15

}