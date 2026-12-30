import { run, rejects } from "./testRunner.js";
import { ServiceQueue } from "../js/queue.js";
import { metrics } from "../js/statistics.js";
import { callOrder } from "../js/priority.js";
const q = new ServiceQueue(),
  add = () => q.enqueue("General Enquiry", 0);
/** Build a queue from a pattern: "p" is a priority ticket, "r" a regular one. */
const line = (pattern) => {
  const made = new ServiceQueue();
  for (const kind of pattern)
    made.enqueue("Fee Assistance", 0, kind === "p");
  return made;
};
const numbers = (rows) => rows.map((t) => Number(t.number.slice(1)));
/** Call every waiting ticket at desk 1, optionally acting before each call. */
const drain = (queue, before = () => {}) => {
  const called = [];
  while (!queue.isEmpty() && called.length < 50) {
    before(called.length);
    const t = queue.dequeue(1, 0);
    called.push(t);
    queue.completeService(t.id, 1000);
  }
  return numbers(called);
};
const altered = (change) => {
  const [t] = line("p").snapshot();
  return () => new ServiceQueue([{ ...t, ...change }]);
};
run([
  ["Empty", true, () => q.isEmpty()],
  ["Issue", "A001", () => add().number],
  [
    "FIFO",
    "A001",
    () => {
      add();
      return q.peek().number;
    },
  ],
  ["Assign", 1, () => q.dequeue(1, 0).counter],
  ["Busy", true, () => rejects(() => q.dequeue(1))],
  [
    "Skip",
    "SKIPPED",
    () => {
      q.skipToken(q.snapshot()[0].id);
      return q.snapshot()[0].status;
    },
  ],
  [
    "Recall at end",
    "A002",
    () => {
      q.recallToken(q.snapshot()[0].id);
      return q.peek().number;
    },
  ],
  [
    "Complete",
    1,
    () => {
      q.completeService(q.dequeue(2, 0).id, 5000);
      return metrics(q.snapshot()).completed;
    },
  ],
  [
    "Estimate",
    5000,
    () => {
      add();
      add();
      return metrics(q.snapshot()).estimate;
    },
  ],
  ["Restore", 3, () => new ServiceQueue(q.snapshot()).getSize()],
  [
    "No double completion",
    true,
    () => rejects(() => q.completeService(q.snapshot()[0].id)),
  ],
  ["Regular tickets keep FIFO", [1, 2, 3, 4], () => drain(line("rrrr"))],
  ["Priority goes first", [4, 1, 2, 3], () => drain(line("rrrp"))],
  [
    "Regular turn after two priority calls",
    [3, 4, 1, 5, 6, 2, 7],
    () => drain(line("rrppppp")),
  ],
  ["Priority only", [1, 2, 3, 4], () => drain(line("pppp"))],
  [
    "Listed order matches real calls",
    true,
    () => {
      for (const pattern of ["rrrr", "pppr", "rprprp", "pprrpppprr", "rppppp"]) {
        const queue = line(pattern),
          listed = numbers(callOrder(queue.snapshot()));
        if (String(listed) !== String(drain(queue))) return pattern;
      }
      return true;
    },
  ],
  [
    "Late regular ticket ends a long run",
    [1, 2, 3, 6, 4, 5],
    () => {
      const queue = line("ppppp");
      return drain(queue, (n) => {
        if (n === 3) queue.enqueue("Fee Assistance", 0);
      });
    },
  ],
  [
    "Skip and recall still count as calls",
    2,
    () => {
      const queue = line("pr");
      for (let i = 0; i < 2; i++) {
        const { id } = queue.dequeue(1, 0);
        queue.skipToken(id);
        queue.recallToken(id);
      }
      return numbers([queue.peek()])[0];
    },
  ],
  [
    "Priority and run survive a restore",
    [1, 4],
    () => {
      const queue = line("rppp");
      queue.completeService(queue.dequeue(1, 0).id, 0);
      queue.completeService(queue.dequeue(1, 0).id, 0);
      return drain(new ServiceQueue(JSON.parse(JSON.stringify(queue.snapshot()))));
    },
  ],
  [
    "Older ledger opens",
    [3, 1, 2],
    () => {
      const old = line("rr")
        .snapshot()
        .map(({ priority, call, run, ...t }) => t);
      const queue = new ServiceQueue(old);
      queue.enqueue("Fee Assistance", 0, true);
      return drain(queue);
    },
  ],
  [
    "Invalid priority data refused",
    true,
    () =>
      [{ priority: "yes" }, { call: 0 }, { call: "2" }, { run: -1 }, { call: 1, run: undefined }]
        .map(altered)
        .every(rejects) &&
      rejects(() => line("").enqueue("Fee Assistance", 0, "yes")),
  ],
  [
    "Separate estimates",
    [120000, 60000],
    () => {
      const queue = line("rrrrrrr");
      queue.completeService(queue.dequeue(1, 0).id, 60000);
      for (const n of [1, 2, 3]) queue.dequeue(n, 60000);
      const m = metrics(queue.snapshot(), 60000);
      return [m.estimate, m.priorityEstimate];
    },
  ],
  [
    "No estimates without history",
    [null, null],
    () => {
      const m = metrics(line("rp").snapshot());
      return [m.estimate, m.priorityEstimate];
    },
  ],
]);
