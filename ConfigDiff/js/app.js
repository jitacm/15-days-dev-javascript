import { $, report, stats } from "./view.js";
import { editor } from "./editor.js";
import { sample } from "./fileHandler.js";
import { format } from "./formatter.js";
import { parse } from "./parser.js";
import { diff } from "./diffEngine.js";
import { summary } from "./statistics.js";
import { renderTree } from "./treeRenderer.js";
let lastReport = null;
function reset() {
  lastReport = null;
  $("export").disabled = true;
  report();
  $("tree").replaceChildren();
  $("stats").replaceChildren();
  $("intro").hidden = false;
}
const editors = ["Original JSON", "Updated JSON"].map((name) =>
  editor(name, reset),
);
function fill(values) {
  editors.forEach((e, i) => e.set(values[i]));
}
$("export").onclick = () => {
  if (!lastReport) return;
  const blob = new Blob([JSON.stringify(lastReport, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "configdiff-report.json";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  report("Comparison report exported.");
};
$("swap").onclick = () => {
  const values = editors.map((e) => e.get());
  fill(values.reverse());
  report("Original and updated documents swapped. Compare again to refresh results.");
};
$("clear").onclick = () => {
  if (confirm("Clear both editors?")) fill(["", ""]);
};
$("sample").onclick = async () => {
  try {
    fill((await Promise.all(["original", "updated"].map(sample))).map(format));
  } catch (e) {
    report(e);
  }
};
$("format").onclick = () => {
  try {
    fill(editors.map((e) => (e.get() ? format(e.get()) : "")));
  } catch (e) {
    report(e);
  }
};
$("compare").onclick = () => {
  reset();
  try {
    const [a, b] = editors.map((e) => parse(e.get()));
    const root = diff(a, b),
      s = summary(root);
    lastReport = {
      tool: "ConfigDiff",
      summary: s,
      changes: root,
    };
    $("export").disabled = false;
    stats("stats", {
      Added: s.added,
      Removed: s.removed,
      Modified: s.modified,
      "Type changes": s.type,
      "Total differences": s.total,
    });
    $("intro").hidden = true;
    $("tree").replaceChildren(
      s.total ? "Changes detected" : "Documents match",
      renderTree(root),
    );
  } catch (e) {
    report(e);
  }
};
