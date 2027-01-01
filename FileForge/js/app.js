import { $, action, report } from "./view.js";
import { describe, processFiles } from "./fileManager.js";
import { categories } from "./categorizer.js";
import { render, icon, releasePreview } from "./ui.js";
import { toCSV } from "./report.js";
import { saveCopies } from "./download.js";
import { progressPercent } from "./progress.js";

let files = [];
let filter = "All files";
let busy = false;
let undoRules = null;

function rulesValue() {
  return Object.fromEntries(new FormData($("rules")));
}
function setRules(value) {
  for (const [key, next] of Object.entries(value || {})) {
    const field = $("rules").elements.namedItem(key);
    if (field) field.value = next;
  }
}
let previousRules = rulesValue();

function setProgress(done, total) {
  const percent = progressPercent(done, total);
  $("processing-progress").value = percent;
  $("progress-percent").textContent = percent + "%";
  $("progress").textContent = total ? done + " / " + total + " processed" : "Ready for files";
}
function draw() {
  render(files, filter, (id) => {
    const removed = files.find((f) => f.id === id);
    if (removed) releasePreview(removed.file);
    files = files.filter((f) => f.id !== id);
    draw();
  }, { search: $("search").value, sort: $("sort").value });
  for (const b of $("filters").children)
    b.setAttribute("aria-pressed", b.textContent.trim() === filter ? "true" : "false");
  $("undo-rules").disabled = !undoRules;
  $("export-report").disabled = files.length === 0;
  if (!busy && files.length) {
    const finished = files.filter((f) => f.status !== "Queued" && f.status !== "Reading").length;
    setProgress(finished, files.length);
  }
  if (!files.length && !busy) setProgress(0, 0);
}

for (const name of ["All files", ...categories, "Duplicates"]) {
  const button = action(name, () => { filter = name; draw(); });
  button.setAttribute("aria-pressed", name === filter ? "true" : "false");
  button.prepend(icon(name));
  $("filters").append(button);
}

async function add(list) {
  if (busy || !list.length) return;
  report();
  const batch = Array.from(list, describe);
  files.push(...batch);
  filter = "All files";
  busy = true;
  $("add").disabled = $("clear").disabled = true;
  $("processing-progress").value = 0;
  $("progress-percent").textContent = "0%";
  draw();
  const total = files.length;
  let done = files.filter((f) => f.status !== "Queued" && f.status !== "Reading").length;
  setProgress(done, total);
  $("progress").textContent = "Reading files…";
  await processFiles(batch, () => {
    done++;
    setProgress(done, total);
  });
  busy = false;
  $("add").disabled = $("clear").disabled = false;
  draw();
}

$("picker").onchange = (e) => { add(e.target.files); e.target.value = ""; };
$("drop").onclick = $("add").onclick = () => $("picker").click();
window.ondragover = (e) => e.preventDefault();
window.ondrop = (e) => {
  e.preventDefault();
  $("drop").classList.remove("over");
  if (busy) return report("Wait for the active batch.");
  add(e.dataTransfer.files);
};
$("drop").ondragenter = () => $("drop").classList.add("over");
$("drop").ondragleave = () => $("drop").classList.remove("over");

$("clear").onclick = () => {
  if (files.length && confirm("Clear this list? Disk files are unaffected.")) {
    files.forEach((f) => releasePreview(f.file));
    files = [];
    filter = "All files";
    draw();
  }
};

$("rules").onsubmit = (e) => {
  e.preventDefault();
  const next = rulesValue();
  undoRules = { ...previousRules };
  previousRules = { ...next };
  draw();
  $("progress").textContent = "Preview updated · " + files.length + " files";
};
$("rules").oninput = draw;
$("undo-rules").onclick = () => {
  if (!undoRules) return;
  const restore = undoRules;
  undoRules = null;
  previousRules = { ...restore };
  setRules(restore);
  draw();
  $("progress").textContent = "Previous naming settings restored";
};

$("search").oninput = draw;
$("search").onkeydown = (e) => {
  if (e.key === "Escape" && e.currentTarget.value) {
    e.currentTarget.value = "";
    draw();
  }
};
$("sort").onchange = draw;

const THEME_KEY = "fileforge-theme";
function applyTheme(theme) {
  const dark = theme === "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("theme-toggle").textContent = dark ? "Light mode" : "Dark mode";
  $("theme-toggle").setAttribute("aria-pressed", String(dark));
  try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch {}
}
let savedTheme = "light";
try { savedTheme = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"; } catch {}
applyTheme(savedTheme);
$("theme-toggle").onclick = () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");

const PRESET_KEY = "fileforge-naming-presets";
function readPresets() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PRESET_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch { return {}; }
}
let presets = readPresets();
function refreshPresets(selected = "") {
  const select = $("preset-list");
  select.replaceChildren(new Option("Choose a saved preset", ""));
  for (const name of Object.keys(presets).sort((a, b) => a.localeCompare(b))) select.add(new Option(name, name));
  select.value = selected;
  $("delete-preset").disabled = !selected || !presets[selected];
}
$("save-preset").onclick = () => {
  const name = $("preset-name").value.trim();
  if (!name) {
    $("preset-status").textContent = "Enter a name for this preset.";
    $("preset-name").focus();
    return;
  }
  presets[name] = rulesValue();
  try {
    localStorage.setItem(PRESET_KEY, JSON.stringify(presets));
    refreshPresets(name);
    $("preset-status").textContent = "Saved “" + name + "” on this device.";
  } catch {
    $("preset-status").textContent = "Could not save. Check browser storage settings.";
  }
};
$("preset-list").onchange = (e) => {
  const name = e.target.value;
  $("delete-preset").disabled = !name || !presets[name];
  if (!name || !presets[name]) return;
  setRules(presets[name]);
  previousRules = rulesValue();
  undoRules = null;
  draw();
  $("preset-name").value = name;
  $("preset-status").textContent = "Loaded “" + name + "”.";
};
$("delete-preset").onclick = () => {
  const name = $("preset-list").value;
  if (!name || !presets[name]) return;
  delete presets[name];
  try {
    localStorage.setItem(PRESET_KEY, JSON.stringify(presets));
    refreshPresets();
    $("preset-name").value = "";
    $("preset-status").textContent = "Deleted “" + name + "”.";
  } catch {
    $("preset-status").textContent = "Could not update browser storage.";
  }
};
refreshPresets();

$("export-report").onclick = () => {
  const csv = toCSV(files);
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "fileforge-report.csv";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("export-status").textContent = "CSV report prepared for " + files.length + " files.";
};

$("bulk").onclick = async () => {
  const batch = files.map((f) => ({ ...f }));
  $("bulk").disabled = true;
  try {
    const name = await saveCopies(batch);
    report(batch.length + " copies saved to " + name);
  } catch (e) {
    report("Save stopped. Check the selected folder for any copies already written. " + e.message);
  } finally {
    $("bulk").disabled = false;
  }
};

draw();
