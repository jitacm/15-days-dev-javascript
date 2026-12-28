
"use strict";

const get = (id) => document.getElementById(id);

const entry = get("entry");

let passage = "";
let started = null;
let timer = null;
let accepted = "";

function reset(ready) {
  clearInterval(timer);

  started = null;
  accepted = "";
  entry.value = "";

  entry.disabled = !ready;
  entry.maxLength = passage.length;

  get("timer").textContent = "60s";
  get("live-wpm").textContent = "0";
  get("result").hidden = true;

  get("start").hidden = ready;
  get("restart").hidden = !ready;

  get("hint").textContent = ready
    ? "Copy the passage below. Your first character starts the clock."
    : "Start the test, then copy the passage. The clock starts with your first character.";

  if (ready) {
    entry.focus();
  }
}

function newParagraph() {
  const choices = paragraphs.filter((item) => item.text !== passage);
  const sample = choices[Math.floor(Math.random() * choices.length)];

  passage = sample.text;

  get("topic").textContent = sample.topic;
  get("passage").textContent = passage;

  reset(false);
}

function finish(seconds) {
  clearInterval(timer);

  entry.disabled = true;

  let correct = 0;

  for (let i = 0; i < accepted.length; i++) {
    if (accepted[i] === passage[i]) {
      correct++;
    }
  }

  const total = accepted.length;

  const stats = {
    WPM: seconds ? Math.round((total * 12) / seconds) : 0,
    Accuracy: (total ? Math.round((correct * 100) / total) : 0) + "%",
    Characters: total,
    Incorrect: total - correct,
  };

  get("live-wpm").textContent = stats.WPM;

  const result = get("result");
  result.replaceChildren();

  for (const [key, value] of Object.entries(stats)) {
    const cell = document.createElement("span");
    const number = document.createElement("b");

    number.textContent = value;
    cell.append(number, key);
    result.append(cell);
  }

  result.hidden = false;

  get("hint").textContent =
    seconds >= 60
      ? "Time is up. Here are your results."
      : "Test complete. Here are your results.";
}

// Update timer and live WPM using actual elapsed time.
function tick() {
  const elapsed = (performance.now() - started) / 1000;

  get("timer").textContent =
    Math.max(0, Math.ceil(60 - elapsed)) + "s";

  accepted = entry.value;

  const liveWpm = elapsed > 0
    ? Math.round((accepted.length * 12) / elapsed)
    : 0;

  get("live-wpm").textContent = liveWpm;

  if (elapsed >= 60) {
    entry.value = accepted;
    finish(60);
    return;
  }

  if (accepted.length === passage.length) {
    finish(elapsed);
  }
}

entry.addEventListener("input", () => {
  if (started === null) {
    if (!entry.value) return;

    started = performance.now();
    timer = setInterval(tick, 100);
  }

  tick();
});

for (const id of ["start", "restart"]) {
  get(id).addEventListener("click", () => reset(true));
}

get("new").addEventListener("click", newParagraph);

newParagraph();
