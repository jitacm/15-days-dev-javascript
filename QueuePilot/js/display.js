import { $, el, report } from "./view.js";
import { active, desks } from "./counters.js";
import { load } from "./storage.js";
import { subscribe } from "./synchronization.js";
import { clock } from "./utils.js";
import { callOrder } from "./priority.js";
const mark = (t) => (t.priority ? t.number + " ★" : t.number);
function refresh() {
  try {
    const rows = load().snapshot(),
      next = callOrder(rows).slice(0, 6),
      serving = desks.map((n) => active(rows, n));
    const grid = el(
      "div",
      ...desks.map((n, i) =>
        el(
          "article",
          "Counter " + n + (serving[i]?.priority ? " ★" : ""),
          el("strong", serving[i]?.number || "—"),
        ),
      ),
    );
    grid.className = "grid";
    $("board").replaceChildren(
      grid,
      el("h2", "Up next"),
      next.map(mark).join(" · ") || "No waiting tickets",
    );
    if ([...serving, ...next].some((t) => t?.priority))
      $("board").append(el("p", "★ Priority ticket"));
    clock();
  } catch (e) {
    report(e);
  }
}
subscribe(refresh);
refresh();
setInterval(clock, 1000);
