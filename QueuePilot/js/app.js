import { $, report } from "./view.js";
import { services } from "./token.js";
import { load } from "./storage.js";
import { commit, subscribe } from "./synchronization.js";
import { render } from "./ui.js";
import { clock } from "./utils.js";
for (const name of services) $("category").add(new Option(name, name));
async function update(change) {
  try {
    report();
    await commit(change);
    return true;
  } catch (e) {
    report(e);
    return false;
  }
}
function refresh() {
  try {
    render(load().snapshot(), update);
  } catch (e) {
    report(e);
  }
}
$("generate").onclick = async () => {
  const service = $("category").value,
    priority = $("priority").checked;
  // Clear the option after use so the next visitor is regular by default.
  if (await update((q) => q.enqueue(service, Date.now(), priority)))
    $("priority").checked = false;
};
$("reset").onclick = () => {
  if (confirm("Remove all tickets and history and restart numbering?"))
    update(null);
};
function mark() {
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.classList.toggle("active", a.hash === (location.hash || "#home")),
    );
}
window.onhashchange = mark;
mark();
subscribe(refresh);
refresh();
let day = new Date().toDateString();
setInterval(() => {
  clock();
  if (day !== new Date().toDateString()) {
    day = new Date().toDateString();
    refresh();
  }
}, 1000);
