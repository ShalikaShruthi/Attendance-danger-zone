// app.js — Attendance Danger Zone

const THRESHOLD = 75;
const STORAGE_KEY = "adz-subjects";

// ── default subjects ───────────────────────────────────
let subjects = loadSubjects() || [
  { name: "Data Structures", attended: 18, total: 22 },
  { name: "Operating Systems", attended: 12, total: 22 },
  { name: "DBMS", attended: 20, total: 22 },
];

// ── persistence ────────────────────────────────────────
function saveSubjects() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
}

function loadSubjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// ── math helpers ───────────────────────────────────────
function calcPct(attended, total) {
  if (total === 0) return 100;
  return Math.round((attended / total) * 100);
}

function bunksLeft(attended, total) {
  // how many more classes can you skip and stay >= 75%?
  // solve: (attended) / (total + x) >= 0.75  for x bunks added to total only
  // actually: we want (attended) / (total + x) >= 0.75 where x = extra classes skipped
  // simpler: max bunks = attended - ceil(0.75 * total)
  const minNeeded = Math.ceil(THRESHOLD / 100 * total);
  return Math.max(0, attended - minNeeded);
}

function classesNeeded(attended, total) {
  // how many consecutive classes must you attend to hit >= 75%?
  if (calcPct(attended, total) >= THRESHOLD) return 0;
  let x = 0;
  while (calcPct(attended + x, total + x) < THRESHOLD && x < 500) x++;
  return x;
}

// ── status helpers ─────────────────────────────────────
function getStatus(pct) {
  if (pct >= 85) return "safe";
  if (pct >= 75) return "warning";
  if (pct >= 60) return "danger";
  return "dead";
}

function getBarColor(pct) {
  if (pct >= 85) return "#4ade80";
  if (pct >= 75) return "#fbbf24";
  if (pct >= 60) return "#f87171";
  return "#ff4444";
}

function getVerdict(s) {
  const pct = calcPct(s.attended, s.total);
  const status = getStatus(pct);
  const bl = bunksLeft(s.attended, s.total);
  const cn = classesNeeded(s.attended, s.total);

  if (status === "safe") {
    return { text: `You can bunk ${bl} more class${bl !== 1 ? "es" : ""} and stay safe. Enjoy.`, cls: "v-safe" };
  }
  if (status === "warning") {
    if (bl === 0) return { text: `Zero bunks left. One skip and you're below 75%. Do not move.`, cls: "v-warning" };
    return { text: `Only ${bl} bunk${bl !== 1 ? "s" : ""} left. Walk carefully.`, cls: "v-warning" };
  }
  if (status === "danger") {
    return { text: `Below 75%. Attend ${cn} consecutive classes to recover. Stop reading this and go.`, cls: "v-danger" };
  }
  return { text: `DETAINMENT ZONE. You need ${cn} straight classes to see 75% again. Time to beg.`, cls: "v-dead" };
}

// ── render subject card ────────────────────────────────
function renderCard(s, index) {
  const pct = calcPct(s.attended, s.total);
  const status = getStatus(pct);
  const verdict = getVerdict(s);
  const barWidth = Math.min(100, pct);

  const card = document.createElement("div");
  card.className = "subject-card";
  card.dataset.index = index;

  card.innerHTML = `
    <div class="subject-top">
      <input
        class="subject-name"
        type="text"
        value="${escapeHTML(s.name)}"
        placeholder="Subject name"
        aria-label="Subject name"
      />
      <div class="input-group">
        <label>attended</label>
        <input
          class="num-input attended-input"
          type="number"
          min="0"
          max="${s.total}"
          value="${s.attended}"
          aria-label="Classes attended"
        />
      </div>
      <span class="slash">/</span>
      <div class="input-group">
        <label>total</label>
        <input
          class="num-input total-input"
          type="number"
          min="0"
          value="${s.total}"
          aria-label="Total classes"
        />
      </div>
      <span class="pct-badge badge-${status}">${pct}%</span>
      <button class="remove-btn" aria-label="Remove subject">✕</button>
    </div>
    <div class="bar-track">
      <div class="bar-fill" style="width: ${barWidth}%; background: ${getBarColor(pct)};"></div>
    </div>
    <div class="verdict ${verdict.cls}">${verdict.text}</div>
  `;

  // ── event listeners ──────────────────────────────────

  card.querySelector(".subject-name").addEventListener("input", (e) => {
    subjects[index].name = e.target.value;
    saveSubjects();
    renderSummary();
  });

  card.querySelector(".attended-input").addEventListener("input", (e) => {
    let val = parseInt(e.target.value) || 0;
    val = Math.max(0, Math.min(val, subjects[index].total));
    subjects[index].attended = val;
    e.target.value = val;
    saveSubjects();
    render();
  });

  card.querySelector(".total-input").addEventListener("input", (e) => {
    let val = parseInt(e.target.value) || 0;
    val = Math.max(0, val);
    subjects[index].total = val;
    if (subjects[index].attended > val) subjects[index].attended = val;
    saveSubjects();
    render();
  });

  card.querySelector(".remove-btn").addEventListener("click", () => {
    subjects.splice(index, 1);
    saveSubjects();
    render();
  });

  return card;
}

// ── render summary row ─────────────────────────────────
function renderSummary() {
  if (subjects.length === 0) {
    document.getElementById("avg-pct").textContent = "—";
    document.getElementById("safe-count").textContent = "—";
    document.getElementById("danger-count").textContent = "—";
    return;
  }

  const pcts = subjects.map(s => calcPct(s.attended, s.total));
  const avg = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
  const safeCount = pcts.filter(p => p >= THRESHOLD).length;
  const dangerCount = pcts.filter(p => p < THRESHOLD).length;

  const avgEl = document.getElementById("avg-pct");
  avgEl.textContent = avg + "%";
  avgEl.style.color = avg >= 75 ? "#4ade80" : avg >= 60 ? "#fbbf24" : "#f87171";

  document.getElementById("safe-count").textContent = safeCount;
  document.getElementById("danger-count").textContent = dangerCount;
  document.getElementById("danger-count").style.color =
    dangerCount > 0 ? "#f87171" : "#4ade80";
}

// ── full render ────────────────────────────────────────
function render() {
  const list = document.getElementById("subjects-list");
  list.innerHTML = "";
  subjects.forEach((s, i) => list.appendChild(renderCard(s, i)));
  renderSummary();
}

// ── add subject ────────────────────────────────────────
document.getElementById("add-btn").addEventListener("click", () => {
  subjects.push({ name: "New Subject", attended: 0, total: 22 });
  saveSubjects();
  render();

  // focus the new card's name input
  const cards = document.querySelectorAll(".subject-card");
  const lastCard = cards[cards.length - 1];
  lastCard?.querySelector(".subject-name")?.focus();
  lastCard?.querySelector(".subject-name")?.select();
});

// ── roast button ───────────────────────────────────────
document.getElementById("roast-btn").addEventListener("click", () => {
  const roastEl = document.getElementById("roast-text");
  roastEl.classList.remove("placeholder");

  // small fake "typing" delay for drama
  roastEl.textContent = "summoning the shame machine...";
  roastEl.classList.add("placeholder");

  setTimeout(() => {
    const text = getRoastText(subjects); // from roasts.js
    roastEl.classList.remove("placeholder");
    roastEl.textContent = text;
  }, 600);
});

// ── escape helper (prevent XSS in innerHTML) ───────────
function escapeHTML(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── init ───────────────────────────────────────────────
render();
