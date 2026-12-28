const DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
let habits = [];
try {
  habits = JSON.parse(localStorage.getItem("habits")) || [];
} catch {
  habits = [];
}

const $ = (id) => document.getElementById(id);
const todayIndex = () => (new Date().getDay() + 1) % 7; // Sat = 0

// progress bar and "done of total" text inside the main card
const card = $("percent").parentElement;
const ticks = document.createElement("small");
const bar = document.createElement("progress");
bar.max = 100;
bar.setAttribute("aria-label", "Week progress");
card.append(ticks, bar);

function showWeekRange() {
  const start = new Date();
  start.setDate(start.getDate() - todayIndex());
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const format = new Intl.DateTimeFormat("en-US-u-ca-persian", { month: "short", day: "numeric" });
  $("range").textContent = `${format.format(start)} – ${format.format(end)}`;
}
const countDone = (checks) => checks.filter(Boolean).length;
const completion = (checks) => Math.round((countDone(checks) / 7) * 100);

function longestStreak(checks) {
  let best = 0;
  let run = 0;
  checks.forEach((done) => {
    run = done ? run + 1 : 0;
    best = Math.max(best, run);
  });
  return best;
}

function updateStats() {
  const today = todayIndex();
  const done = habits.reduce((sum, h) => sum + countDone(h.checks), 0);
  const total = habits.length * 7;
  const todayDone = habits.filter((h) => h.checks[today]).length;

  const percent = total ? Math.round((done / total) * 100) : 0;
  $("percent").textContent = percent + "%";
  ticks.textContent = `${done} of ${total} ticks`;
  bar.value = percent;
  $("streak").textContent = Math.max(0, ...habits.map((h) => longestStreak(h.checks)));
  $("today").textContent = `${todayDone} / ${habits.length}`;
}

function render() {
  $("list").innerHTML = "";

  habits.forEach((habit) => {
    const li = document.createElement("li");
    li.dataset.id = habit.id;
    li.innerHTML = `
      <h3></h3>
      <p>${countDone(habit.checks)} of 7 days · ${completion(habit.checks)}%</p>
      <button type="button" class="delete">Delete</button>
      <div class="days">
        ${habit.checks.map((done, i) => `
          <button type="button" class="stamp ${i === todayIndex() ? "today" : ""}" data-day="${i}"
            aria-label="${DAYS[i]}" aria-pressed="${done}">${DAYS[i]}</button>
        `).join("")}
      </div>`;
    li.querySelector("h3").textContent = habit.title;
    $("list").append(li);
  });

  $("empty").hidden = habits.length > 0;
  updateStats();
  showWeekRange();
  localStorage.setItem("habits", JSON.stringify(habits));
}

$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const title = $("title").value.trim();
  if (!title) {
    $("error").textContent = "Please type a habit name.";
    return;
  }
  habits.push({ id: String(Date.now()), title, checks: Array(7).fill(false) });
  $("form").reset();
  $("error").textContent = "";
  render();
});

$("list").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const id = button.closest("li").dataset.id;
  if (button.classList.contains("delete")) {
    habits = habits.filter((h) => h.id !== id);
  } else {
    const habit = habits.find((h) => h.id === id);
    habit.checks[button.dataset.day] = !habit.checks[button.dataset.day];
  }
  render();
});

$("reset").addEventListener("click", () => {
  if (!confirm("Clear all checks for this week?")) return;
  habits.forEach((h) => h.checks.fill(false));
  render();
});

render();
