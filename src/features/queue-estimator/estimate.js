// Feature: Queue estimator · owner 2410463
// Works out the waiting time shown to students.

export const DEFAULT_PREP_MINUTES = 10;
export const MINUTES_PER_OPEN_ORDER = 2;

export function estimateMinutes(prepMinutes, openOrders) {
  const prep = Number(prepMinutes) || DEFAULT_PREP_MINUTES;
  const open = Number(openOrders) || 0;
  return Math.round(prep + open * MINUTES_PER_OPEN_ORDER);
}