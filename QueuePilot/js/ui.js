import { $, el, stats, table, action } from "./view.js";
import { active, desks } from "./counters.js";
import { metrics } from "./statistics.js";
import { callOrder, serviceLabel } from "./priority.js";
import { stamp, duration, clock } from "./utils.js";
function elapsed(t) {
  const s = el("span");
  s.dataset.time = t;
  return s;
}
export function render(rows, update) {
  const m = metrics(rows);
  stats("stats", {
    "Generated today": rows.filter(
      (t) => new Date(t.created).toDateString() === new Date().toDateString(),
    ).length,
    Waiting: m.waiting,
    Serving: m.busy,
    "Completed today": rows.filter(
      (t) =>
        t.status === "COMPLETED" &&
        new Date(t.end).toDateString() === new Date().toDateString(),
    ).length,
    "Mean service": duration(m.mean),
    "Next ticket wait": duration(m.estimate),
    "Next priority wait": duration(m.priorityEstimate),
  });
  const last = rows.find((t) => Number(t.number.slice(1)) === rows.length);
  $("slip").replaceChildren();
  if (last)
    $("slip").append(
      "Latest ticket",
      el("strong", last.number),
      serviceLabel(last),
      el("small", new Date(last.created).toLocaleString()),
      action("Print ticket", () => print()),
    );
  $("counters").replaceChildren(
    ...desks.map((n) => {
      const t = active(rows, n),
        card = el(
          "article",
          el("h3", "Counter " + n),
          el("strong", t?.number || "Free"),
        );
      card.className = "card";
      if (t)
        card.append(
          serviceLabel(t),
          el("div", elapsed(t.start)),
          action("Complete", () => update((q) => q.completeService(t.id))),
          action("Skip", () => update((q) => q.skipToken(t.id))),
        );
      else if (m.waiting)
        card.append(action("Call Next", () => update((q) => q.dequeue(n))));
      else card.append("Awaiting arrivals");
      return card;
    }),
  );
  const line = [
    ...callOrder(rows),
    ...rows.filter((t) => t.status === "SKIPPED"),
  ];
  $("none").hidden = !!line.length;
  $("waiting").replaceChildren(
    ...(line.length
      ? [
          table(
            ["Token", "Service", "Arrival", "Elapsed", "Status", "Action"],
            line.map((t) => [
              t.number,
              serviceLabel(t),
              stamp(t.created),
              elapsed(t.created),
              t.status,
              t.status === "SKIPPED"
                ? action("Recall", () => update((q) => q.recallToken(t.id)))
                : "—",
            ]),
          ),
        ]
      : []),
  );
  $("history").replaceChildren(
    m.completed
      ? table(
          ["Ticket", "Service", "Desk", "Finished", "Duration"],
          rows
            .filter((t) => t.status === "COMPLETED")
            .sort((a, b) => b.end - a.end)
            .map((t) => [
              t.number,
              serviceLabel(t),
              t.counter,
              stamp(t.end),
              duration(t.end - t.start),
            ]),
        )
      : "No completed services.",
  );
  clock();
}
