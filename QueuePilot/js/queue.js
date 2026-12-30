import { token, services } from "./token.js";
import { active, desks } from "./counters.js";
import { callOrder, lastCall, nextRun } from "./priority.js";
/** Ledgers saved before priority tickets existed have none of these fields. */
const validPriority = (t) =>
  [undefined, true, false].includes(t.priority) &&
  (t.call == null || (Number.isInteger(t.call) && t.call > 0)) &&
  ((t.run === undefined && t.call == null) ||
    (Number.isInteger(t.run) && t.run >= 0));
/** Record order gives FIFO order within each group. Recall moves a record to the tail. */
export class ServiceQueue {
  #rows;
  constructor(rows = []) {
    if (
      !Array.isArray(rows) ||
      rows.some(
        (t) =>
          !t.id ||
          !services.includes(t.category) ||
          !["WAITING", "SKIPPED", "COMPLETED", "SERVING"].includes(t.status) ||
          !Number.isFinite(t.created) ||
          !/^A\d+$/.test(t.number) ||
          !validPriority(t) ||
          (t.status === "SERVING" && !desks.includes(t.counter)),
      ) ||
      new Set(rows.map((t) => t.id)).size !== rows.length ||
      desks.some((n) => rows.filter((t) => active([t], n)).length > 1)
    )
      throw Error("Invalid saved queue.");
    this.#rows = structuredClone(rows);
  }
  snapshot() {
    return structuredClone(this.#rows);
  }
  getSize() {
    return this.#rows.filter((t) => t.status === "WAITING").length;
  }
  peek() {
    return callOrder(this.#rows)[0];
  }
  isEmpty() {
    return !this.peek();
  }
  enqueue(category, now = Date.now(), priority = false) {
    const t = token(category, this.#rows.length + 1, now, priority);
    this.#rows.push(t);
    return t;
  }
  dequeue(n, now = Date.now()) {
    if (!desks.includes(n) || active(this.#rows, n) || this.isEmpty())
      throw Error("Select a free counter with a waiting customer.");
    const t = this.peek(),
      last = lastCall(this.#rows);
    return Object.assign(t, {
      status: "SERVING",
      counter: n,
      start: now,
      call: last.call + 1,
      run: nextRun(t, last.run),
    });
  }
  #stop(id, status, now) {
    const t = this.#rows.find((t) => t.id === id && t.status === "SERVING");
    if (!t) throw Error("This service is no longer active.");
    t.status = status;
    t.end = Math.max(t.start, now);
  }
  completeService(id, now = Date.now()) {
    this.#stop(id, "COMPLETED", now);
  }
  skipToken(id) {
    this.#stop(id, "SKIPPED", Date.now());
  }
  /** Return an absent customer to the tail. The call number and run stay, so the fairness rule still counts that call. */
  recallToken(id) {
    const i = this.#rows.findIndex(
      (t) => t.id === id && t.status === "SKIPPED",
    );
    if (i < 0) throw Error("This token is no longer skipped.");
    const [t] = this.#rows.splice(i, 1);
    this.#rows.push(
      Object.assign(t, {
        status: "WAITING",
        counter: null,
        start: null,
        end: null,
      }),
    );
  }
}
