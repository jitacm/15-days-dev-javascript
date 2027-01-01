"use strict";
const get = (id) => document.getElementById(id);

const entry = get("entry");
let passage = "",
  started = null,
  timer = null,
  accepted = "",
  duration = 60,
  pasted = false;
// Expected characters that were mistyped, even if corrected afterwards.
const missed = new Map();
// Used for both the live line and the final result, so they always agree.
function measure(seconds) {
  let correct = 0;
  for (let i = 0; i < accepted.length; i++) {
    if (accepted[i] === passage[i]) correct++;
  }
  const total = accepted.length;
  return {
    wpm: seconds ? Math.round((total * 12) / seconds) : 0,
    accuracy: total ? Math.round((correct * 100) / total) : 0,
    total,
    incorrect: total - correct,
  };
}
function showLive(seconds) {
  // Speed is unreliably high in the first second, so wait before showing it.
  const stats = measure(seconds);
  const wpm = seconds >= 1 ? stats.wpm : "–";
  const accuracy = stats.total ? stats.accuracy + "%" : "–";
  get("live").textContent = `Live WPM: ${wpm} · Accuracy: ${accuracy}`;
}
// Each passage character has its own span that can be marked right or wrong.
function paint() {
  const letters = get("passage").children;
  for (let i = 0; i < letters.length; i++) {
    let state = "";
    if (i < accepted.length) {
      state = accepted[i] === passage[i] ? "correct" : "wrong";
    }
    letters[i].className = state;
  }
}
function recordMisses(value) {
  // Only newly added characters count; edits in the middle would shift the rest.
  if (!value.startsWith(accepted)) return;
  for (let i = accepted.length; i < value.length; i++) {
    const expected = passage[i];
    if (value[i] !== expected) {
      missed.set(expected, (missed.get(expected) || 0) + 1);
    }
  }
}
function showPractice() {
  const worst = [...missed].sort((a, b) => b[1] - a[1]).slice(0, 3);
  get("practice").hidden = worst.length === 0;
  get("practice").textContent =
    "Keys to practise: " +
    worst
      .map(([key, count]) => `${key === " " ? "space" : key} (${count}×)`)
      .join(", ");
}
// Best speed for each test length. Only accurate rounds can set a record.
const minimumAccuracy = 90;
const minimumSeconds = 10;
function readBest() {
  try {
    const value = Number(localStorage.getItem("typerush-best-" + duration));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}
function saveBest(wpm, accuracy) {
  if (accuracy < minimumAccuracy || wpm <= readBest()) return;
  try {
    localStorage.setItem("typerush-best-" + duration, String(wpm));
  } catch {
    // Storage can be blocked; the test itself still works.
  }
  showBest();
}
function showBest() {
  const best = readBest();
  get("best").textContent = best
    ? `Best for ${duration}s: ${best} WPM`
    : `No best for ${duration}s yet (needs ${minimumAccuracy}% accuracy, typed for ${minimumSeconds}s+)`;
}
function reset(ready) {
  clearInterval(timer);
  started = null;
  accepted = entry.value = "";
  pasted = false;
  entry.disabled = !ready;
  entry.maxLength = passage.length;
  missed.clear();
  get("practice").hidden = true;
  get("timer").textContent = duration + "s";
  get("duration").disabled = false;
  showLive(0);
  paint();
  showBest();
  get("result").hidden = true;
  get("start").hidden = ready;
  get("restart").hidden = !ready;
  get("hint").textContent = ready
    ? "Copy the passage below. Your first character starts the clock."
    : "Start the test, then copy the passage. The clock starts with your first character.";
  if (ready) entry.focus();
}
function newParagraph() {
  const choices = paragraphs.filter((item) => item.text !== passage);
  const sample = choices[Math.floor(Math.random() * choices.length)];
  passage = sample.text;
  get("topic").textContent = sample.topic;
  get("passage").replaceChildren(
    ...[...passage].map((letter) => {
      const span = document.createElement("span");
      span.textContent = letter;
      return span;
    }),
  );
  reset(false);
}
function finish(seconds) {
  clearInterval(timer);
  entry.disabled = true;
  get("duration").disabled = false;
  const { wpm, accuracy, total, incorrect } = measure(seconds);
  const stats = {
    WPM: wpm,
    Accuracy: accuracy + "%",
    Characters: total,
    Incorrect: incorrect,
  };
  // Pasted or very short rounds would set records nobody could type.
  if (!pasted && seconds >= minimumSeconds) saveBest(wpm, accuracy);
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
  showPractice();
  get("hint").textContent =
    seconds >= duration
      ? "Time is up. Here are your results."
      : "Test complete. Here are your results.";
}
// Measure elapsed time independently of the browser's interval frequency.
function tick() {
  const elapsed = (performance.now() - started) / 1000;
  get("timer").textContent = Math.max(0, Math.ceil(duration - elapsed)) + "s";
  if (elapsed >= duration) {
    entry.value = accepted;
    finish(duration);
    return;
  }
  accepted = entry.value;
  showLive(elapsed);
  paint();
  if (accepted.length === passage.length) finish(elapsed);
}
entry.addEventListener("input", (event) => {
  if (/^insertFrom(Paste|Drop)/.test(event.inputType)) pasted = true;
  if (started === null) {
    if (!entry.value) return;
    started = performance.now();
    // The length is fixed once the clock is running.
    get("duration").disabled = true;
    timer = setInterval(tick, 100);
  }
  // Typing after the deadline is not part of the round.
  if (performance.now() - started < duration * 1000) recordMisses(entry.value);
  tick();
});
for (const id of ["start", "restart"])
  get(id).addEventListener("click", () => reset(true));
get("new").addEventListener("click", newParagraph);
get("duration").addEventListener("change", (event) => {
  duration = Number(event.target.value);
  reset(!get("restart").hidden);
  event.target.focus();
});
newParagraph();
