# Health scores

Each bucket gets four health scores. Each score is a **deduction**: 0 means healthy, and higher means worse. The maximum deductions add up to 100.

| Score | Measures | Max deduction | Code |
| --- | --- | --- | --- |
| Workload | How many tasks are open | 25 | `workload.ts` |
| Urgency | How close tasks are to their due dates | 40 | `urgency.ts` |
| Neglect | How long since anyone worked on the bucket | 20 | `neglect.ts` |
| Progress | How steadily tasks get completed | 15 | `progress.ts` |

The code lives in `frontend/src/utils/health_calculations/`. Import the functions from `@/utils/health_calculations`.

**Archived tasks** are ignored by every score, with one exception: completed archived tasks still count towards progress.

**Days** are counted by calendar date in the user's local time, except in progress (see below). A task due at 9am today is "due today" all day.

---

## Workload

`calculateWorkload(items)`

Counts the open tasks (not completed, not archived) and looks the count up in this table:

| Open tasks | Deduction |
| --- | --- |
| 0–5 | 0 |
| 6–10 | 5 |
| 11–15 | 10 |
| 16–20 | 18 |
| 21+ | 25 |

---

## Urgency

`calculateUrgency(items, now?)`

Each open task with a due date gets one deduction based on how close its due date is. The deductions are added up, and the total is capped at **40**.

| Due date | Deduction per task |
| --- | --- |
| More than 7 days away | 0 |
| 4–7 days away | 1 |
| 2–3 days away | 3 |
| Tomorrow | 5 |
| Today | 7 |
| 1–3 days overdue | 10 |
| 4–7 days overdue | 13 |
| 8+ days overdue | 16 |

Tasks without a due date, completed tasks and archived tasks add nothing. A task's deduction reflects its current status only; it doesn't build up day by day.

---

## Neglect

`calculateNeglect(items, now?)`

Finds the most recent activity on any non-archived task (the later of its `createdAt` and `updatedAt`) and counts the days since then.

| Days since last activity | Deduction |
| --- | --- |
| 0–2 | 0 |
| 3–5 | 2 |
| 6–10 | 5 |
| 11–14 | 10 |
| 15–21 | 15 |
| 22+ | 20 |

- A bucket with no non-archived tasks scores 0.
- **Activity** means adding a task, completing one, editing its details or notes, or changing its due date. Code that saves tasks must update `updatedAt` only for these actions, never for viewing.
- Archiving or deleting a task doesn't count as activity. If you archive the most recently edited task, the timer falls back to the next most recent one, so neglect can jump.

---

## Progress

`calculateProgress(items, bucketCreatedAt, now?)`

Measures the completion rate over the **last 7 days** (exactly 7 × 24 hours back from now):

```
completion rate = completed in the last 7 days
                  ÷ (open at the start of the 7 days + added and completed during them)
                  × 100
```

Each task is counted once. A task that was open at the start and completed during the week appears only in "open at the start".

| Completion rate | Deduction |
| --- | --- |
| 30% or more | 0 |
| 20–29% | 3 |
| 10–19% | 8 |
| 0% < x < 10% | 12 |
| 0% | 15 |

The deduction is **0** when any of these is true:
- the bucket is less than 7 days old
- fewer than 3 tasks are open right now
- there's nothing to measure against, for example when every open task was added this week

Completion time comes from `completedAt`. Code that saves tasks must set it when a task is completed and clear it when it's un-completed. Completed tasks should be archived rather than deleted, so they keep counting towards progress.
