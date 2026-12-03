// Words per minute for each lecturer, nudged by block and ILO.
// All numbers are entirely made up. That is the point.
const LECTURER_WPM = { Luca: 240, Bert: 330, Wouter: 280, Bojan: 170 };
const BLOCK_FACTOR = { A: 1.0, B: 0.9, C: 1.15, D: 0.8 };
const ILO_FACTOR = { 1: 1.1, 2: 1.0, 3: 0.95, 4: 0.85, 5: 1.25 };

// Verdict bands, in minutes of reading time.
const BANDS = [
  { max: 3, label: "Absolutely Not Enough" },
  { max: 5, label: "Not Enough" },
  { max: 7, label: "Enough" },
  { max: 9, label: "Too Enough" },
  { max: Infinity, label: "Way Too Enough" },
];
const SCALE_MAX = 12; // minutes shown at the right edge of the bar
// Each segment's share of the bar: 0-3, 3-5, 5-7, 7-9, 9-12 minutes.
const SEGMENTS = [3, 2, 2, 2, 3];

const $ = (id) => document.getElementById(id);
const text = $("text");
const pickers = ["block", "ilo", "lecturer"].map($);

function countWords(s) {
  const matches = s.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu);
  return matches ? matches.length : 0;
}

function wpm() {
  return LECTURER_WPM[$("lecturer").value] * BLOCK_FACTOR[$("block").value] * ILO_FACTOR[$("ilo").value];
}

function update() {
  const words = countWords(text.value);
  const verdict = $("verdict");
  const marker = $("marker");

  if (words === 0) {
    verdict.textContent = "Paste something first.";
    verdict.dataset.band = "";
    marker.hidden = true;
    return;
  }

  const minutes = words / wpm();
  const index = BANDS.findIndex((b) => minutes < b.max);
  verdict.textContent = BANDS[index].label;
  verdict.dataset.band = index + 1;

  // Place the marker on the bar: linear inside each band's segment.
  const total = SEGMENTS.reduce((a, b) => a + b, 0);
  const clamped = Math.min(minutes, SCALE_MAX);
  marker.style.left = `${(clamped / total) * 100}%`;
  marker.hidden = false;
}

text.addEventListener("input", update);
pickers.forEach((p) => p.addEventListener("change", update));

// Auto assess: a progress bar that does nothing, then an answer that says nothing.
const ASSESS_STEPS = [
  "Reading submission",
  "Consulting rubric",
  "Aligning with ILOs",
  "Calibrating to lecturer",
  "Weighing quality against quantity",
  "Finalising grade",
];
const ASSESS_MS = 4000;

$("assess").addEventListener("click", () => {
  const button = $("assess");
  const progress = $("assess-progress");
  const fill = $("progress-fill");
  const status = $("assess-status");
  const grade = $("grade");

  button.disabled = true;
  $("assess-idle").hidden = true;
  grade.hidden = true;
  progress.hidden = false;
  fill.style.transition = "none";
  fill.style.width = "0%";

  const stepMs = ASSESS_MS / ASSESS_STEPS.length;
  ASSESS_STEPS.forEach((step, i) => {
    setTimeout(() => {
      status.textContent = `${step}…`;
      fill.style.transition = `width ${stepMs}ms ease-in-out`;
      fill.style.width = `${((i + 1) / ASSESS_STEPS.length) * 100}%`;
    }, i * stepMs);
  });

  setTimeout(() => {
    progress.hidden = true;
    grade.textContent = "It Depends";
    grade.hidden = false;
    button.disabled = false;
  }, ASSESS_MS + 300);
});

// Theme toggle: follows the system until the user picks one.
function currentTheme() {
  const set = document.documentElement.dataset.theme;
  if (set) return set;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function paintToggle() {
  $("theme").textContent = currentTheme() === "dark" ? "☀️" : "🌙";
}
$("theme").addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (e) {}
  paintToggle();
});

paintToggle();
update();
