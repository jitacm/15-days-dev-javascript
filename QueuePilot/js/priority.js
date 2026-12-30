/** Priority calls allowed in a row while a regular customer is waiting. */
export const maxPriorityRun = 2;

/** Service name for display, marked when the ticket has priority. */
export const serviceLabel = (t) =>
  t.priority ? t.category + " · Priority" : t.category;

/** Number and length of the priority run recorded by the latest call. */
export function lastCall(rows) {
  return rows.reduce(
    (last, t) => (t.call > last.call ? { call: t.call, run: t.run } : last),
    { call: 0, run: 0 },
  );
}

/** Length of the priority run after this ticket is called. */
export const nextRun = (t, run) => (t.priority ? run + 1 : 0);

/**
 * List waiting tickets in the order they will be called if nobody else arrives.
 * Each group keeps its own order. A waiting regular ticket goes next once
 * maxPriorityRun priority tickets have been called in a row.
 * @param {object[]} rows Ledger records in arrival order.
 * @returns {object[]} The same waiting records, not copies.
 */
export function callOrder(rows) {
  const waiting = rows.filter((t) => t.status === "WAITING"),
    priority = waiting.filter((t) => t.priority),
    regular = waiting.filter((t) => !t.priority),
    order = [];
  let { run } = lastCall(rows),
    p = 0,
    r = 0;
  while (order.length < waiting.length) {
    const regularTurn =
      r < regular.length && (p === priority.length || run >= maxPriorityRun);
    const t = regularTurn ? regular[r++] : priority[p++];
    run = nextRun(t, run);
    order.push(t);
  }
  return order;
}
