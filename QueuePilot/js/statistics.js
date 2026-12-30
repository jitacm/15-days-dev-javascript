import { callOrder } from "./priority.js";
/** Estimate the next regular and priority tickets using unfinished work and three parallel desks. */
export function metrics(rows, now = Date.now()) {
  const count = (status) => rows.filter((t) => t.status === status);
  const done = count("COMPLETED"),
    waiting = count("WAITING").length,
    busy = count("SERVING").length;
  const mean = done.length
    ? done.reduce((sum, t) => sum + t.end - t.start, 0) / done.length
    : null;
  const loads = count("SERVING").map((t) =>
    Math.max(0, mean - (now - t.start)),
  );
  while (loads.length < 3) loads.push(0);
  const waitAfter = (ahead) => {
    if (mean === null) return null;
    const next = [...loads];
    for (let i = 0; i < ahead; i++)
      next[next.indexOf(Math.min(...next))] += mean;
    return Math.min(...next);
  };
  const arrival = { status: "WAITING", priority: true };
  return {
    waiting,
    busy,
    completed: done.length,
    mean,
    estimate: waitAfter(waiting),
    priorityEstimate: waitAfter(
      callOrder([...rows, arrival]).indexOf(arrival),
    ),
  };
}
