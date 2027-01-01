import { $, table, stats, el, action } from "./view.js";
import { size } from "./utils.js";
import { groups } from "./duplicateDetector.js";
import { valid, conflicts } from "./validator.js";
import { rename } from "./renameEngine.js";
import { download } from "./download.js";

const previewUrls = new WeakMap();
export function releasePreview(file) {
  const url = file && previewUrls.get(file);
  if (url) {
    URL.revokeObjectURL(url);
    previewUrls.delete(file);
  }
}
function filePreview(file) {
  if (!file || !file.type?.startsWith("image/")) return null;
  let url = previewUrls.get(file);
  if (!url) {
    url = URL.createObjectURL(file);
    previewUrls.set(file, url);
  }
  const image = el("img");
  image.className = "file-thumbnail";
  image.src = url;
  image.alt = "Preview of " + file.name;
  image.loading = "lazy";
  image.title = "Image preview: " + file.name;
  return image;
}
export function icon(name) {
  const img = el("img");
  img.src = "assets/icons/" + name.replace(" ", "") + ".svg";
  img.alt = "";
  return img;
}
function renderDuplicateGroups(files, duplicateCounts) {
  const host = $("duplicate-review");
  const duplicateFiles = files.filter((f) => f.hash && duplicateCounts.has(f.hash));
  if (!duplicateFiles.length) {
    host.replaceChildren();
    return;
  }
  const heading = el("h3", "Review duplicate groups");
  const intro = el("p", duplicateCounts.size + " groups contain matching file content. Review the names and sizes before deciding which copies to keep.");
  const list = el("div");
  for (const [hash, count] of duplicateCounts) {
    const members = files.filter((f) => f.hash === hash);
    const details = el("details");
    const summary = el("summary", count + " matching files · " + size(members[0].size));
    details.append(summary);
    const items = el("ul");
    for (const file of members) items.append(el("li", file.original + " → " + file.proposed + " · " + file.status));
    details.append(items);
    list.append(details);
  }
  host.replaceChildren(heading, intro, list);
}
export function render(files, filter, remove, options = {}) {
  const rules = Object.fromEntries(new FormData($("rules")));
  files.forEach((f, i) => (f.proposed = rename(f.original, rules, i)));
  const bad = conflicts(files.map((f) => f.proposed)), dupes = groups(files);
  $("bulk").hidden = !window.showDirectoryPicker || files.length < 2 || bad.size > 0 || !files.every((f) => f.hash && valid(f.proposed));
  const query = (options.search || "").trim().toLocaleLowerCase();
  let visible = files.filter((f) => {
    const categoryMatch = filter === "All files" || filter === f.category || (filter === "Duplicates" && dupes.has(f.hash));
    const searchMatch = !query || [f.original, f.proposed, f.type, f.category, f.status].some((v) => String(v || "").toLocaleLowerCase().includes(query));
    return categoryMatch && searchMatch;
  });
  const [field, direction] = (options.sort || "name-asc").split("-");
  visible = [...visible].sort((a, b) => {
    let result = field === "size" ? a.size - b.size : field === "date" ? a.modified - b.modified : a.original.localeCompare(b.original, undefined, { numeric: true, sensitivity: "base" });
    return direction === "desc" ? -result : result;
  });
  const rows = visible.map((f) => {
    const conflict = bad.has(f.proposed.normalize().toLowerCase());
    const preview = filePreview(f.file);
    const cell = el("div", ...(preview ? [preview] : [icon(f.category)]), f.original, el("small", f.type || f.category), el("small", new Date(f.modified).toLocaleDateString()));
    cell.className = "file-name-cell";
    const state = [f.status, dupes.has(f.hash) ? "Duplicate content" : "", conflict ? "Name conflict" : "", !valid(f.proposed) ? "Invalid name" : ""].filter(Boolean).join(" · ");
    const controls = el("div");
    if (!conflict && valid(f.proposed) && f.hash) {
      const save = action("Download", () => download(f));
      save.setAttribute("aria-label", "Download " + f.proposed);
      controls.append(save);
    }
    const removeButton = action("Remove", () => remove(f.id));
    removeButton.setAttribute("aria-label", "Remove " + f.original + " from this collection");
    controls.append(removeButton);
    return [cell, f.proposed || "—", size(f.size), f.category, state, controls];
  });
  $("files").replaceChildren(rows.length ? table(["Original / preview", "Preview name", "Size", "Type", "Status", "Actions"], rows) : el("p", files.length ? "No files match this search and filter." : "Add files to begin."));
  $("drop").querySelector("img").hidden = files.length > 0;
  stats("summary", { Files: files.length, "Selected size": size(files.reduce((n, f) => n + f.size, 0)), "Duplicate groups": dupes.size, "Conflicting names": bad.size, "Visible files": visible.length });
  renderDuplicateGroups(files, dupes);
}
