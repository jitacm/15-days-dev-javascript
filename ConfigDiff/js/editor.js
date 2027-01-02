import { $, report } from "./view.js";
import { format } from "./formatter.js";
import { parse } from "./parser.js";
import { readFile } from "./fileHandler.js";
import { debounce } from "./utils.js";
export function editor(name, reset) {
  const panel = $("panel").content.firstElementChild.cloneNode(true);
  $("editors").append(panel);
  const area = panel.querySelector("textarea"),
    gutter = panel.querySelector("pre"),
    input = panel.querySelector("input"),
    [open, copy] = panel.querySelectorAll("button");
  panel.querySelector("h2").textContent = name;
  area.setAttribute("aria-label", name + " editor");
  panel.querySelector("span").setAttribute("role", "status");
  panel.querySelector("span").setAttribute("aria-live", "polite");
  function sync() {
    gutter.scrollTop = area.scrollTop;
  }
  function refresh() {
    panel.querySelector("small").textContent =
      area.value.length + " characters";
    const status = panel.querySelector("span");
    gutter.textContent = Array.from(
      {
        length: Math.min(
          250000,
          area.value.length > 250000 ? 1 : area.value.split("\n").length,
        ),
      },
      (_, i) => i + 1,
    ).join("\n");
    sync();
    try {
      if (area.value) parse(area.value);
      status.textContent = area.value ? "Valid JSON" : "Empty";
    } catch (e) {
      status.textContent = e.message;
    }
  }
  area.onscroll = sync;
  const update = debounce(refresh, 130);
  area.oninput = () => {
    reset();
    update();
  };
  function set(text) {
    area.value = text;
    reset();
    refresh();
  }
  open.onclick = () => input.click();
  input.onchange = async () => {
    try {
      if (input.files.length) set(await readFile(input.files[0]));
    } catch (e) {
      report(e);
    } finally {
      input.value = "";
    }
  };
  copy.onclick = async () => {
    try {
      const text = format(area.value);
      await navigator.clipboard.writeText(text);
      report(name + " copied.");
    } catch (e) {
      report(e);
    }
  };
  refresh();
  return { set, get: () => area.value };
}
