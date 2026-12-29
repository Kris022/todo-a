import type { ToDoItem } from '@/types/to-do-list.types';
import { isActive, MS_PER_DAY } from './shared';

const PROGRESS_PERIOD_DAYS = 7;
const PROGRESS_MIN_OUTSTANDING = 3;

// Each entry: completion rate (%) >= `minRate` -> `deduction`.
// Checked in order, first match wins.
const progressMatrix = [
  { minRate: 30, deduction: 0 },   // 30% or more
  { minRate: 20, deduction: 3 },   // 20–29%
  { minRate: 10, deduction: 8 },   // 10–19%
  { minRate: 1, deduction: 12 },   // 1–9%
  { minRate: 0, deduction: 15 },   // 0%
] as const;

// Unlike the other scores, archived tasks DO count here if they were completed,
// so archiving finished work doesn't erase the progress it represents.
export const calculateProgress = (
  items: ToDoItem[],
  bucketCreatedAt: Date,
  now: Date = new Date(),
): number => {
  const periodStart = new Date(now.getTime() - PROGRESS_PERIOD_DAYS * MS_PER_DAY);

  // Penalties only apply to buckets at least 7 days old...
  if (bucketCreatedAt > periodStart) return 0;

  // ...with at least 3 tasks outstanding right now
  const outstandingNow = items.filter(item => isActive(item) && !item.completed).length;
  if (outstandingNow < PROGRESS_MIN_OUTSTANDING) return 0;

  const completedInPeriod = items.filter(
    item => item.completed && item.completedAt && item.completedAt >= periodStart,
  ).length;

  // Existed before the period and wasn't finished yet when it started
  const outstandingAtStart = items.filter(
    item =>
      item.createdAt < periodStart &&
      (item.completed
        ? !!item.completedAt && item.completedAt >= periodStart
        : isActive(item)),
  ).length;

  // Completed-in-period tasks that existed at the start are already in outstandingAtStart
  const completedNewInPeriod = items.filter(
    item =>
      item.completed && item.completedAt && item.completedAt >= periodStart &&
      item.createdAt >= periodStart,
  ).length;

  const denominator = outstandingAtStart + completedNewInPeriod;
  // Nothing to measure against (e.g. every open task was added this week)
  if (denominator === 0) return 0;

  const rate = (completedInPeriod / denominator) * 100;

  // Anything above 0% but under 1% still counts as "some progress"
  if (rate > 0 && rate < 1) return 12;

  const band = progressMatrix.find(({ minRate }) => rate >= minRate);
  return band ? band.deduction : 15;
};
