export const $ = (id) => document.getElementById(id);
/** Append plain strings or DOM nodes, never interpret user text as markup. */
export function el(tag, ...children) {
  const node = document.createElement(tag);
  node.append(...children);
  return node;
}
export function action(text, click) {
  const b = el("button", text);
  b.type = "button";
  b.onclick = click;
  return b;
}
export function table(headers, rows) {
  const wrap = el("div");
  wrap.className = "scroll";
  const body = el("tbody");
  for (const row of rows)
    body.append(el("tr", ...row.map((cell) => el("td", cell))));
  wrap.append(
    el(
      "table",
      el("thead", el("tr", ...headers.map((h) => { const th = el("th", h); th.scope = "col"; return th; }))),
      body,
    ),
  );
  return wrap;
}
export function stats(id, data) {
  $(id).replaceChildren(
    ...Object.entries(data).map(([key, value]) =>
      el("div", el("small", key), el("b", value)),
    ),
  );
}
export function report(error) {
  $("notice").textContent = error?.message || error || "";
}
