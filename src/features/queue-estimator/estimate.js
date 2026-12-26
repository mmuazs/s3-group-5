// Feature: Queue estimator · owner 2410463
// Works out the waiting time shown to students.

export const DEFAULT_CONFIG = { defaultPrepMinutes: 10, minutesPerOpenOrder: 2 }

export function estimateMinutes(prepMinutes, openOrders, config = DEFAULT_CONFIG) {
  const prep = Number(prepMinutes) || config.defaultPrepMinutes
  const open = Number(openOrders) || 0
  return Math.round(prep + open * config.minutesPerOpenOrder)
}