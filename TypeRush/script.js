
"use strict";

const get = id => document.getElementById(id);

const KEYS = {
  history: "typerush_history_v2",
  best: "typerush_best_v2",
  mistakes: "typerush_mistakes_v2",
  badges: "typerush_badges_v2",
  daily: "typerush_daily_v2",
  theme: "typerush_theme",
  users: "typerush_demo_users_v1",
  session: "typerush_demo_session_v1"
};

// Safe storage with memory fallback.
const memory = {};

const Store = {
  get(key, fallback = null) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch {
      return Object.hasOwn(memory, key) ? memory[key] : fallback;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      memory[key] = value;
    }
  }
};

function readJSON(key, fallback) {
  try {
    return JSON.parse(Store.get(key, JSON.stringify(fallback)));
  } catch {
    return fallback;
  }
}

let passage = "";
let started = null;
let timer = null;
let accepted = "";
let backspaceCount = 0;
let testMode = "timed";
let durationSeconds = 60;
let selectedDifficulty = "all";
let finished = false;
let dailyMode = false;
let dailyCompleted = false;

const screens = [
  "homeScreen", "testScreen", "progressScreen",
  "loginScreen", "signupScreen"
];

function showScreen(id) {
  screens.forEach(screen => get(screen).hidden = screen !== id);
  get("profileMenu").hidden = true;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function stopTest() {
  clearInterval(timer);
  timer = null;
  started = null;
}

function currentUser() {
  return Store.get(KEYS.session, "");
}

// ---------------- PROFILE ----------------

function updateProfile() {
  const user = currentUser();
  get("profileInitial").textContent = user ? user.charAt(0).toUpperCase() : "A";
  get("profileHeading").textContent = user || "My Account";
  get("loginButton").hidden = !!user;
  get("signupButton").hidden = !!user;
  get("logoutButton").hidden = !user;
}

get("profileButton").addEventListener("click", event => {
  event.stopPropagation();
  get("profileMenu").hidden = !get("profileMenu").hidden;
});

document.addEventListener("click", event => {
  if (!event.target.closest(".profile-wrap")) {
    get("profileMenu").hidden = true;
  }
});

get("loginButton").addEventListener("click", () => showScreen("loginScreen"));
get("signupButton").addEventListener("click", () => showScreen("signupScreen"));

get("logoutButton").addEventListener("click", () => {
  Store.set(KEYS.session, "");
  updateProfile();
  showScreen("homeScreen");
});

get("goSignup").addEventListener("click", () => showScreen("signupScreen"));
get("goLogin").addEventListener("click", () => showScreen("loginScreen"));

document.querySelectorAll(".backHome").forEach(button => {
  button.addEventListener("click", () => showScreen("homeScreen"));
});

// ---------------- DEMO AUTH ----------------

// This is browser-local demo authentication, not secure production auth.
// Passwords are hashed with Web Crypto when available.
async function hashPassword(password) {
  if (!crypto.subtle) {
    throw new Error("Secure password hashing is unavailable in this browser.");
  }

  const data = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(hash))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

get("signupForm").addEventListener("submit", async event => {
  event.preventDefault();

  const name = get("signupName").value.trim();
  const email = get("signupEmail").value.trim().toLowerCase();
  const password = get("signupPassword").value;
  const confirm = get("confirmPassword").value;

  const message = get("signupMessage");
  message.textContent = "";

  if (password !== confirm) {
    message.textContent = "Passwords do not match.";
    return;
  }

  if (password.length < 8) {
    message.textContent = "Password must contain at least 8 characters.";
    return;
  }

  const users = readJSON(KEYS.users, {});

  if (users[email]) {
    message.textContent = "This email is already registered.";
    return;
  }

  try {
    const passwordHash = await hashPassword(password);

    users[email] = { name, passwordHash };
    Store.set(KEYS.users, JSON.stringify(users));
    Store.set(KEYS.session, name);

    updateProfile();
    message.textContent = "Account created successfully.";
    get("signupForm").reset();

    setTimeout(() => showScreen("homeScreen"), 800);
  } catch (error) {
    message.textContent = error.message;
  }
});

get("loginForm").addEventListener("submit", async event => {
  event.preventDefault();

  const email = get("loginEmail").value.trim().toLowerCase();
  const password = get("loginPassword").value;
  const message = get("loginMessage");

  const users = readJSON(KEYS.users, {});
  const user = users[email];

  if (!user) {
    message.textContent = "Account not found. Please sign up.";
    return;
  }

  try {
    const passwordHash = await hashPassword(password);

    if (passwordHash !== user.passwordHash) {
      message.textContent = "Incorrect password.";
      return;
    }

    Store.set(KEYS.session, user.name);
    updateProfile();
    message.textContent = "Login successful.";
    get("loginForm").reset();

    setTimeout(() => showScreen("homeScreen"), 800);
  } catch (error) {
    message.textContent = error.message;
  }
});

// ---------------- THEME ----------------

function applyTheme(theme) {
  document.body.classList.toggle("dark-theme", theme === "dark");
  get("themeToggle").textContent =
    theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
}

get("themeToggle").addEventListener("click", () => {
  const next = document.body.classList.contains("dark-theme")
    ? "light" : "dark";

  Store.set(KEYS.theme, next);
  applyTheme(next);
});

// ---------------- PARAGRAPHS AND DIFFICULTY ----------------

function getDifficulty(item) {
  const text = item.text.trim();
  const words = text.match(/\b[\w'-]+\b/g) || [];

  const averageLength = words.length
    ? words.reduce((sum, word) => sum + word.length, 0) / words.length
    : 0;

  const longWords = words.filter(word => word.length >= 8).length;
  const longRatio = words.length ? longWords / words.length : 0;
  const punctuation = (text.match(/[;:()[\]{}!?]/g) || []).length;

  const score =
    (text.length >= 500 ? 2 : text.length >= 250 ? 1 : 0) +
    (averageLength >= 6 ? 2 : averageLength >= 5 ? 1 : 0) +
    (longRatio >= .3 ? 2 : longRatio >= .15 ? 1 : 0) +
    (punctuation >= 8 ? 1 : 0);

  return score >= 5 ? "hard" : score >= 2 ? "medium" : "easy";
}

function availableParagraphs() {
  return paragraphs
    .map((item, index) => ({ ...item, originalIndex: index }))
    .filter(item =>
      selectedDifficulty === "all" ||
      getDifficulty(item) === selectedDifficulty
    );
}

function populateParagraphs() {
  const select = get("paragraphSelect");
  select.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select paragraph";
  select.append(placeholder);

  availableParagraphs().forEach(item => {
    const option = document.createElement("option");
    option.value = String(item.originalIndex);
    option.textContent = item.topic;
    select.append(option);
  });

  select.onchange = () => {
    if (select.value !== "") loadParagraph(Number(select.value));
  };
}

get("difficultySelect").addEventListener("change", () => {
  selectedDifficulty = get("difficultySelect").value;
  populateParagraphs();
  newParagraph();
});

function loadParagraph(index) {
  const sample = paragraphs[index];

  if (!sample || !sample.text.trim()) return;

  dailyMode = false;
  passage = sample.text;
  get("topic").textContent = sample.topic;
  get("paragraphSelect").value = String(index);
  resetTest(false);
}

function newParagraph() {
  const choices = availableParagraphs();

  if (!choices.length) {
    stopTest();
    passage = "";
    get("topic").textContent = "No paragraph available";
    get("passage").textContent = "";
    get("entry").value = "";
    get("entry").disabled = true;
    get("start").hidden = true;
    get("restart").hidden = true;
    get("hint").textContent = "No paragraphs found for this difficulty.";
    return;
  }

  let choice = Math.floor(Math.random() * choices.length);

  if (choices.length > 1 && choices[choice].text === passage) {
    choice = (choice + 1) % choices.length;
  }

  loadParagraph(choices[choice].originalIndex);
}

// ---------------- DAILY CHALLENGE ----------------

function localDateKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDailyIndex() {
  const date = localDateKey();

  // Stable deterministic index for each local calendar date.
  let hash = 0;
  for (let i = 0; i < date.length; i++) {
    hash = (hash * 31 + date.charCodeAt(i)) >>> 0;
  }

  return hash % paragraphs.length;
}

function setupDailyChallenge() {
  const date = localDateKey();
  const index = getDailyIndex();
  const daily = paragraphs[index];

  get("dailyDate").textContent = `Challenge date: ${date}`;
  get("dailyTopic").textContent = daily.topic;

  const completed = readJSON(KEYS.daily, {});
  dailyCompleted = completed[date] === true;

  get("dailyDescription").textContent = dailyCompleted
    ? "You have completed today's challenge!"
    : "Complete today's special passage.";
  get("dailyStart").textContent = dailyCompleted
    ? "Practice Again" : "Start Daily Challenge";
}

get("dailyStart").addEventListener("click", () => {
  const index = getDailyIndex();
  dailyMode = true;
  testMode = "page";
  durationSeconds = 0;

  passage = paragraphs[index].text;
  get("topic").textContent = paragraphs[index].topic;
  get("testTitle").textContent = "Daily Typing Challenge";
  get("mode").textContent = "Mode: Page Test";

  showScreen("testScreen");
  resetTest(false);
});

// ---------------- PASSAGE RENDERING ----------------

function renderPassage() {
  const container = get("passage");
  container.replaceChildren();

  for (let i = 0; i < passage.length; i++) {
    const span = document.createElement("span");
    span.textContent = passage[i];

    if (i < accepted.length) {
      span.className =
        accepted[i] === passage[i] ? "correct-char" : "incorrect-char";
    } else if (i === accepted.length && started !== null) {
      span.className = "current-char";
    }

    container.append(span);
  }
}

// ---------------- TEST RESET ----------------

function resetTest(ready) {
  stopTest();
  accepted = "";
  backspaceCount = 0;
  finished = false;

  const entry = get("entry");
  entry.value = "";
  entry.disabled = !ready;
  entry.maxLength = passage.length;

  get("timer").textContent =
    testMode === "timed" ? `${durationSeconds}s` : "0s";

  get("result").hidden = true;
  get("testInsights").hidden = true;
  get("start").hidden = ready;
  get("restart").hidden = !ready;

  get("mode").disabled = ready;
  get("paragraphSelect").disabled = ready;
  get("new").disabled = ready;

  get("liveWpm").textContent = "0";
  get("liveAccuracy").textContent = "100%";
  get("liveErrors").textContent = "0";

  get("hint").textContent = ready
    ? "Your first character starts the clock."
    : testMode === "timed"
      ? `You have ${durationSeconds} seconds.`
      : "Type the complete passage. No time limit.";

  renderPassage();

  if (ready) entry.focus();
}

// ---------------- STATS AND ERROR ANALYSIS ----------------

function calculateStats() {
  let correct = 0;
  let errors = 0;
  const mistakes = {};

  for (let i = 0; i < accepted.length; i++) {
    const expected = passage[i];
    const actual = accepted[i];

    if (actual === expected) {
      correct++;
    } else {
      errors++;

      if (/[a-z0-9]/i.test(expected) && /[a-z0-9]/i.test(actual)) {
        const pair = `${expected.toLowerCase()} → ${actual.toLowerCase()}`;
        mistakes[pair] = (mistakes[pair] || 0) + 1;
      }
    }
  }

  const accuracy = accepted.length
    ? Math.round(correct / accepted.length * 100)
    : 100;

  return { correct, errors, accuracy, mistakes };
}

function updateLiveStats(elapsed) {
  accepted = get("entry").value;
  const stats = calculateStats();

  get("liveWpm").textContent =
    Math.round(accepted.length * 12 / Math.max(elapsed, .1));

  get("liveAccuracy").textContent = stats.accuracy + "%";
  get("liveErrors").textContent = stats.errors;

  renderPassage();
  return stats;
}

function saveMistakes(mistakes) {
  const totals = readJSON(KEYS.mistakes, {});

  Object.entries(mistakes).forEach(([pair, count]) => {
    totals[pair] = (totals[pair] || 0) + count;
  });

  Store.set(KEYS.mistakes, JSON.stringify(totals));
}

function renderMistakes(container, mistakes) {
  container.replaceChildren();

  const entries = Object.entries(mistakes)
    .sort((a, b) => b[1] - a[1]);

  if (!entries.length) {
    const message = document.createElement("p");
    message.textContent = "No incorrect letter substitutions recorded.";
    container.append(message);
    return;
  }

  entries.slice(0, 10).forEach(([pair, count]) => {
    const row = document.createElement("div");
    row.className = "mistake-row";

    const label = document.createElement("strong");
    label.textContent = pair;

    const value = document.createElement("span");
    value.textContent = `${count} mistake(s)`;

    row.append(label, value);
    container.append(row);
  });
}

// ---------------- ACHIEVEMENTS ----------------

const ACHIEVEMENTS = [
  { id: "first", icon: "🎯", name: "First Test", description: "Complete your first test." },
  { id: "speed30", icon: "⚡", name: "Speed Starter", description: "Reach 30 WPM." },
  { id: "speed50", icon: "🚀", name: "Speed Master", description: "Reach 50 WPM." },
  { id: "accuracy90", icon: "🎖️", name: "Sharp Shooter", description: "Reach 90% accuracy." },
  { id: "perfect", icon: "💎", name: "Perfect Test", description: "Finish a test with 100% accuracy." },
  { id: "ten", icon: "🏆", name: "Dedicated Typist", description: "Complete 10 tests." }
];

function getBadges() {
  return readJSON(KEYS.badges, []);
}

function checkAchievements(stats, historyLength) {
  const badges = getBadges();
  const earned = [];

  const conditions = {
    first: historyLength >= 1,
    speed30: stats.wpm >= 30,
    speed50: stats.wpm >= 50,
    accuracy90: stats.accuracy >= 90,
    perfect: stats.accuracy === 100 && stats.characters > 0,
    ten: historyLength >= 10
  };

  ACHIEVEMENTS.forEach(badge => {
    if (conditions[badge.id] && !badges.includes(badge.id)) {
      badges.push(badge.id);
      earned.push(badge);
    }
  });

  Store.set(KEYS.badges, JSON.stringify(badges));
  return earned;
}

function renderBadges(container) {
  container.replaceChildren();
  const earned = getBadges();

  ACHIEVEMENTS.forEach(badge => {
    const item = document.createElement("div");
    item.className = "achievement" + (earned.includes(badge.id) ? "" : " locked");

    const icon = document.createElement("span");
    icon.className = "badge-icon";
    icon.textContent = badge.icon;

    const name = document.createElement("strong");
    name.textContent = badge.name;

    const description = document.createElement("p");
    description.textContent = badge.description;

    item.append(icon, name, description);
    container.append(item);
  });
}

// ---------------- PERSONAL BESTS AND HISTORY ----------------

function testKey() {
  return testMode === "page" ? "page" : `${durationSeconds}s`;
}

function saveResult(stats) {
  const history = readJSON(KEYS.history, []);

  history.push({
    wpm: stats.wpm,
    accuracy: stats.accuracy,
    date: new Date().toLocaleString(),
    mode: testMode,
    duration: durationSeconds
  });

  Store.set(KEYS.history, JSON.stringify(history));

  const best = readJSON(KEYS.best, {});
  const key = testKey();

  if (stats.wpm > (best[key] || 0)) {
    best[key] = stats.wpm;
  }

  Store.set(KEYS.best, JSON.stringify(best));

  const newBadges = checkAchievements(stats, history.length);
  saveMistakes(stats.mistakes);

  updateDashboard();

  renderMistakes(get("incorrectKeyList"), stats.mistakes);
  renderBadges(get("earnedBadges"));

  get("testInsights").hidden = false;

  if (newBadges.length) {
    const names = newBadges.map(badge => badge.name).join(", ");
    get("hint").textContent += ` New achievement unlocked: ${names}!`;
  }

  if (dailyMode) {
    const completed = readJSON(KEYS.daily, {});
    completed[localDateKey()] = true;
    Store.set(KEYS.daily, JSON.stringify(completed));
    setupDailyChallenge();
  }
}

function updateDashboard() {
  const history = readJSON(KEYS.history, []);
  const best = readJSON(KEYS.best, {});

  get("totalTests").textContent = history.length;

  get("bestWpm").textContent = history.length
    ? Math.max(...history.map(item => Number(item.wpm) || 0))
    : 0;

  const average = history.length
    ? Math.round(history.reduce((sum, item) => sum + item.accuracy, 0) / history.length)
    : 0;

  get("averageAccuracy").textContent = average + "%";

  const bestList = get("personalBestList");
  bestList.replaceChildren();

  [
    ["60s", "1 Minute"],
    ["180s", "3 Minute"],
    ["300s", "5 Minute"],
    ["page", "Page Test"]
  ].forEach(([key, label]) => {
    const row = document.createElement("p");
    row.className = "history-row";
    row.textContent = `${label}: ${best[key] || 0} WPM`;
    bestList.append(row);
  });

  const historyList = get("historyList");
  historyList.replaceChildren();

  if (!history.length) {
    historyList.textContent = "No tests completed yet.";
  } else {
    history.slice(-10).reverse().forEach(item => {
      const row = document.createElement("p");
      row.className = "history-row";
      row.textContent =
        `${item.date} | ${item.wpm} WPM | ${item.accuracy}% Accuracy`;
      historyList.append(row);
    });
  }

  renderBadges(get("badgeCollection"));
  renderMistakes(get("mistakeDashboard"), readJSON(KEYS.mistakes, {}));
}

// ---------------- FINISH TEST ----------------

function finish(seconds) {
  if (finished) return;
  finished = true;

  clearInterval(timer);
  timer = null;

  const entry = get("entry");
  entry.disabled = true;

  get("mode").disabled = false;
  get("paragraphSelect").disabled = false;
  get("new").disabled = false;

  accepted = entry.value;

  const live = updateLiveStats(seconds);
  const total = accepted.length;

  const stats = {
    wpm: seconds > 0 ? Math.round(total * 12 / seconds) : 0,
    accuracy: live.accuracy,
    characters: total,
    incorrect: live.errors,
    backspaces: backspaceCount,
    mistakes: live.mistakes
  };

  const result = get("result");
  result.replaceChildren();

  [
    ["WPM", stats.wpm],
    ["Accuracy", stats.accuracy + "%"],
    ["Characters", stats.characters],
    ["Incorrect", stats.incorrect],
    ["Backspaces", stats.backspaces]
  ].forEach(([label, value]) => {
    const cell = document.createElement("div");
    const number = document.createElement("b");
    const caption = document.createElement("span");

    number.textContent = value;
    caption.textContent = label;

    if (label === "Accuracy") {
      number.classList.add(
        stats.accuracy >= 90 ? "accuracy-green" :
        stats.accuracy >= 70 ? "accuracy-yellow" : "accuracy-red"
      );
    }

    cell.append(number, caption);
    result.append(cell);
  });

  result.hidden = false;

  get("hint").textContent =
    testMode === "timed" && seconds >= durationSeconds
      ? "Time is up. Here are your results."
      : "Test complete. Here are your results.";

  saveResult(stats);
}

// ---------------- TIMER AND INPUT ----------------

function tick() {
  if (started === null || finished) return;

  const elapsed = (performance.now() - started) / 1000;

  get("timer").textContent = testMode === "timed"
    ? Math.max(0, Math.ceil(durationSeconds - elapsed)) + "s"
    : Math.floor(elapsed) + "s";

  updateLiveStats(elapsed);

  if (testMode === "timed" && elapsed >= durationSeconds) {
    finish(durationSeconds);
    return;
  }

  if (get("entry").value.length === passage.length) {
    finish(elapsed);
  }
}

get("entry").addEventListener("keydown", event => {
  if (event.key === "Backspace" && started !== null && !finished && !event.repeat) {
    backspaceCount++;
  }
});

get("entry").addEventListener("input", () => {
  if (finished) return;

  if (started === null) {
    if (!get("entry").value) return;
    started = performance.now();
    timer = setInterval(tick, 100);
  }

  tick();
});

// ---------------- CONTROLS ----------------

get("start").addEventListener("click", () => resetTest(true));
get("restart").addEventListener("click", () => resetTest(true));
get("new").addEventListener("click", newParagraph);

get("mode").addEventListener("click", () => {
  if (started !== null) return;

  dailyMode = false;
  testMode = testMode === "timed" ? "page" : "timed";

  get("mode").textContent =
    testMode === "timed" ? "Mode: Timed Test" : "Mode: Page Test";

  resetTest(false);
});

get("homeButton").addEventListener("click", () => {
  stopTest();
  showScreen("homeScreen");
});

get("brandHome").addEventListener("click", event => {
  event.preventDefault();
  stopTest();
  showScreen("homeScreen");
});

get("progressButton").addEventListener("click", () => {
  updateDashboard();
  showScreen("progressScreen");
});

get("progressHomeButton").addEventListener("click", () => showScreen("homeScreen"));

document.querySelectorAll(".test-card").forEach(card => {
  card.addEventListener("click", () => {
    dailyMode = false;
    testMode = card.dataset.type;
    durationSeconds = Number(card.dataset.duration) || 60;

    get("mode").textContent =
      testMode === "timed" ? "Mode: Timed Test" : "Mode: Page Test";

    get("testTitle").textContent =
      testMode === "timed" ? `${durationSeconds / 60} Minute Test` : "Page Test";

    showScreen("testScreen");
    newParagraph();
  });
});

// ---------------- INITIALIZE ----------------

if (typeof paragraphs === "undefined" || !Array.isArray(paragraphs) || !paragraphs.length) {
  get("topic").textContent = "Paragraph data not found";
  get("hint").textContent = "Check paragraphs.js.";
} else {
  populateParagraphs();
  newParagraph();
  setupDailyChallenge();
}

updateDashboard();
updateProfile();
applyTheme(Store.get(KEYS.theme, "light"));

window.addEventListener("beforeunload", stopTest);
