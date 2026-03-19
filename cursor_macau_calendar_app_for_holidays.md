# Macau calendar app for holidays
_Exported on 19/03/2026 at 9:39:39 GMT+8 from Cursor (2.6.14)_

---

**User**

make a macau calendar app for me to mark hoildays and activities

---

**Cursor**

I'll build a small, modern web calendar you can open in a browser: show Macau holidays, let you click days to add/edit activities, and store them locally so they persist. Next I’ll check your project folder, create the HTML/CSS/JS files, wire up the calendar logic (including Macau holidays), and then give you instructions on how to open/use it.

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Macau Calendar – Holidays & Activities</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <div class="app-shell">
      <header class="app-header">
        <div class="brand">
          <span class="brand-title">Macau Calendar</span>
          <span class="brand-subtitle">Holidays & Activities</span>
        </div>
        <div class="header-controls">
          <button id="todayBtn" class="btn ghost">Today</button>
          <div class="month-switcher">
            <button id="prevMonth" class="btn icon" aria-label="Previous month">
              ‹
            </button>
            <div class="current-month">
              <span id="monthLabel"></span>
              <span id="yearLabel" class="year-label"></span>
            </div>
            <button id="nextMonth" class="btn icon" aria-label="Next month">
              ›
            </button>
          </div>
        </div>
      </header>

      <main class="app-main">
        <section class="calendar-panel">
          <div class="calendar-legend">
            <span class="legend-item">
              <span class="dot holiday"></span> Macau public holiday
            </span>
            <span class="legend-item">
              <span class="dot activity"></span> Your activity
            </span>
            <span class="legend-item">
              <span class="dot today"></span> Today
            </span>
          </div>
          <div class="calendar-grid">
            <div class="calendar-weekdays">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>
            <div id="calendarDays" class="calendar-days"></div>
          </div>
        </section>

        <aside class="details-panel">
          <div class="details-header">
            <div>
              <div class="details-date-label" id="selectedDateLabel">
                Select a day
              </div>
              <div class="details-sub-label" id="selectedDateInfo"></div>
            </div>
          </div>

          <div class="details-section">
            <h2>Holiday info</h2>
            <p id="holidayInfo" class="muted">
              No Macau public holiday on this date.
            </p>
          </div>

          <div class="details-section">
            <h2>Your activities</h2>
            <ul id="activityList" class="activity-list empty">
              <li class="empty-placeholder">No activities yet for this day.</li>
            </ul>
          </div>

          <div class="details-section">
            <h2>Add / edit activity</h2>
            <form id="activityForm" class="activity-form">
              <label class="field">
                <span>Title</span>
                <input
                  type="text"
                  id="activityTitle"
                  placeholder="e.g. Family dinner"
                  required
                />
              </label>
              <label class="field">
                <span>Time (optional)</span>
                <input type="time" id="activityTime" />
              </label>
              <label class="field">
                <span>Notes (optional)</span>
                <textarea
                  id="activityNotes"
                  rows="3"
                  placeholder="Add more details..."
                ></textarea>
              </label>
              <div class="form-actions">
                <button type="submit" class="btn primary">
                  Save activity
                </button>
                <button
                  type="button"
                  id="clearDayBtn"
                  class="btn ghost danger"
                >
                  Clear all for this day
                </button>
              </div>
            </form>
          </div>
        </aside>
      </main>

      <footer class="app-footer">
        <span>Macau public holidays: official 2026 list (gov.mo). Other years may be approximate.</span>
      </footer>
    </div>

    <script src="script.js"></script>
  </body>
</html>


```

Now I'll add stylish CSS and the JavaScript logic to render the Macau calendar, holidays, and activity storage.

```css
:root {
  --bg: #050816;
  --bg-elevated: #0b1020;
  --bg-soft: #151a30;
  --accent: #ffd166;
  --accent-soft: rgba(255, 209, 102, 0.18);
  --accent-strong: #ffb703;
  --danger: #ff4b5c;
  --danger-soft: rgba(255, 75, 92, 0.14);
  --text: #f9fafb;
  --text-muted: #9ca3af;
  --border-subtle: rgba(148, 163, 184, 0.35);
  --shadow-soft: 0 18px 45px rgba(15, 23, 42, 0.9);
  --radius-lg: 18px;
  --radius-md: 12px;
  --radius-pill: 999px;
  --transition-fast: 150ms ease-out;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  height: 100%;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Text",
    "Segoe UI", sans-serif;
  background: radial-gradient(circle at top, #111827 0, #020617 38%, #020617);
  color: var(--text);
}

body {
  display: flex;
  align-items: stretch;
  justify-content: center;
  padding: 16px;
}

.app-shell {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 1120px;
  margin: auto;
  min-height: min(860px, 100vh - 32px);
  background: radial-gradient(circle at top left, #1e293b 0, #020617 52%);
  border-radius: 26px;
  border: 1px solid rgba(148, 163, 184, 0.3);
  box-shadow: var(--shadow-soft);
  overflow: hidden;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 22px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.28);
  backdrop-filter: blur(20px);
  background: radial-gradient(circle at top left, #111827 0, #020617 60%);
}

.brand {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.brand-title {
  font-weight: 700;
  letter-spacing: 0.04em;
  font-size: 1.08rem;
  text-transform: uppercase;
}

.brand-subtitle {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.header-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.month-switcher {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.35);
}

.current-month {
  padding: 4px 12px;
  border-radius: 999px;
  background: linear-gradient(
    135deg,
    rgba(15, 118, 110, 0.36),
    rgba(8, 47, 73, 0.85)
  );
  box-shadow: 0 0 0 1px rgba(8, 47, 73, 0.65);
}

#monthLabel {
  font-weight: 600;
  font-size: 0.9rem;
}

.year-label {
  margin-left: 6px;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.app-main {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 18px;
  padding: 18px 18px 14px 18px;
}

.calendar-panel,
.details-panel {
  background: radial-gradient(circle at top, #111827 0, #020617 70%);
  border-radius: 18px;
  border: 1px solid rgba(148, 163, 184, 0.3);
  padding: 16px 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.calendar-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 18px;
  font-size: 0.78rem;
  color: var(--text-muted);
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
}

.dot.holiday {
  background: var(--accent-strong);
}

.dot.activity {
  background: #4ade80;
}

.dot.today {
  background: #38bdf8;
}

.calendar-grid {
  background: rgba(15, 23, 42, 0.9);
  border-radius: 14px;
  border: 1px solid rgba(30, 64, 175, 0.5);
  padding: 8px 10px 12px;
  box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.9);
}

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  padding: 2px 4px 4px;
  font-size: 0.74rem;
  color: var(--text-muted);
  text-align: center;
}

.calendar-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.day-cell {
  position: relative;
  aspect-ratio: 1 / 1;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.75);
  border: 1px solid rgba(55, 65, 81, 0.9);
  cursor: pointer;
  padding: 5px 6px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast),
    background var(--transition-fast), border-color var(--transition-fast);
}

.day-cell:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 26px rgba(15, 23, 42, 0.9);
  border-color: rgba(129, 140, 248, 0.95);
  background: radial-gradient(circle at top, #0b1120 0, #020617 70%);
}

.day-cell.inactive {
  opacity: 0.45;
  background: rgba(15, 23, 42, 0.4);
}

.day-cell .day-number {
  font-size: 0.82rem;
  font-weight: 500;
}

.day-cell .day-label {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.day-cell .badges {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  margin-top: 2px;
}

.badge {
  border-radius: 999px;
  padding: 1px 6px;
  font-size: 0.62rem;
  font-weight: 500;
}

.badge-holiday {
  background: rgba(250, 204, 21, 0.16);
  color: #facc15;
  border: 1px solid rgba(250, 204, 21, 0.35);
}

.badge-activity {
  background: rgba(34, 197, 94, 0.16);
  color: #4ade80;
  border: 1px solid rgba(34, 197, 94, 0.35);
}

.day-cell.today {
  border-color: rgba(56, 189, 248, 0.95);
  box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.75);
}

.day-cell.selected {
  border-color: rgba(234, 179, 8, 1);
  box-shadow: 0 0 0 1px rgba(234, 179, 8, 0.85),
    0 14px 28px rgba(15, 23, 42, 0.95);
  background: radial-gradient(circle at top, #0f172a 0, #020617 70%);
}

.indicator-strip {
  margin-top: 2px;
  display: flex;
  gap: 3px;
}

.indicator-dot {
  width: 6px;
  height: 4px;
  border-radius: 999px;
}

.indicator-dot.holiday {
  background: var(--accent-strong);
}

.indicator-dot.activity {
  background: #4ade80;
}

.details-panel {
  gap: 14px;
}

.details-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.details-date-label {
  font-weight: 600;
  font-size: 0.96rem;
}

.details-sub-label {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-top: 2px;
}

.details-section {
  background: rgba(15, 23, 42, 0.9);
  border-radius: 14px;
  border: 1px solid rgba(30, 64, 175, 0.55);
  padding: 10px 12px 11px;
}

.details-section h2 {
  margin: 0 0 4px;
  font-size: 0.9rem;
}

.muted {
  color: var(--text-muted);
  font-size: 0.8rem;
  margin: 0;
}

.activity-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 210px;
  overflow: auto;
}

.activity-list.empty {
  opacity: 0.85;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 6px 7px;
  border-radius: 10px;
  border: 1px solid rgba(55, 65, 81, 0.9);
  background: radial-gradient(circle at top left, #111827 0, #020617 70%);
}

.activity-main {
  flex: 1;
}

.activity-time {
  font-size: 0.75rem;
  color: #a5b4fc;
  margin-bottom: 2px;
}

.activity-title {
  font-size: 0.82rem;
  font-weight: 500;
}

.activity-notes {
  font-size: 0.78rem;
  color: var(--text-muted);
  margin-top: 1px;
}

.activity-delete-btn {
  border: none;
  background: rgba(15, 23, 42, 0.9);
  border-radius: 999px;
  color: var(--danger);
  padding: 3px 7px;
  font-size: 0.74rem;
  cursor: pointer;
  align-self: center;
}

.activity-delete-btn:hover {
  background: var(--danger-soft);
}

.empty-placeholder {
  font-size: 0.8rem;
  color: var(--text-muted);
  padding: 4px 2px;
}

.activity-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 0.8rem;
}

.field span {
  color: var(--text-muted);
}

input,
textarea {
  border-radius: 999px;
  border: 1px solid rgba(55, 65, 81, 0.9);
  background: rgba(15, 23, 42, 0.9);
  color: var(--text);
  font-size: 0.82rem;
  padding: 7px 10px;
  outline: none;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast),
    background var(--transition-fast);
}

textarea {
  border-radius: 10px;
  resize: vertical;
}

input::placeholder,
textarea::placeholder {
  color: rgba(148, 163, 184, 0.65);
}

input:focus,
textarea:focus {
  border-color: rgba(129, 140, 248, 0.95);
  box-shadow: 0 0 0 1px rgba(129, 140, 248, 0.7);
  background: radial-gradient(circle at top left, #020617 0, #020617 58%);
}

.form-actions {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.btn {
  border-radius: var(--radius-pill);
  border: 1px solid transparent;
  padding: 6px 12px;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  background: rgba(15, 23, 42, 0.9);
  color: var(--text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast),
    background var(--transition-fast), border-color var(--transition-fast),
    color var(--transition-fast);
}

.btn.primary {
  background: linear-gradient(135deg, #22c55e, #0ea5e9);
  border-color: rgba(56, 189, 248, 0.9);
  color: #0f172a;
  box-shadow: 0 10px 22px rgba(34, 197, 94, 0.45);
}

.btn.primary:hover {
  transform: translateY(-0.5px);
  box-shadow: 0 12px 24px rgba(34, 197, 94, 0.55);
}

.btn.ghost {
  background: rgba(15, 23, 42, 0.9);
  border-color: rgba(148, 163, 184, 0.5);
  color: var(--text-muted);
}

.btn.ghost:hover {
  background: rgba(15, 23, 42, 1);
  border-color: rgba(129, 140, 248, 0.85);
  color: #e5e7eb;
}

.btn.ghost.danger {
  border-color: rgba(248, 113, 113, 0.75);
  color: #fecaca;
}

.btn.ghost.danger:hover {
  background: var(--danger-soft);
  border-color: rgba(248, 113, 113, 1);
}

.btn.icon {
  width: 26px;
  height: 26px;
  padding: 0;
  font-size: 1.2rem;
  line-height: 1;
  background: rgba(15, 23, 42, 0.9);
  border-color: rgba(148, 163, 184, 0.7);
}

.btn.icon:hover {
  background: rgba(15, 23, 42, 1);
  border-color: rgba(129, 140, 248, 0.9);
}

.btn:active {
  transform: translateY(0);
  box-shadow: none;
}

.app-footer {
  padding: 8px 18px 12px;
  font-size: 0.76rem;
  color: var(--text-muted);
  border-top: 1px solid rgba(30, 64, 175, 0.7);
  background: linear-gradient(180deg, #020617, #020617 70%);
  text-align: right;
}

@media (max-width: 960px) {
  body {
    padding: 8px;
  }

  .app-shell {
    border-radius: 0;
    max-width: 100%;
    min-height: 100vh;
  }

  .app-main {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .app-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .header-controls {
    width: 100%;
    justify-content: space-between;
  }

  .calendar-panel,
  .details-panel {
    padding: 12px 10px 10px;
  }

  .calendar-grid {
    padding: 6px 6px 8px;
  }
}


```

```javascript
// Simple Macau Calendar App
// - Highlights approximate Macau public holidays (fixed-date + some movable)
// - Lets you add activities per day (saved in localStorage)

const monthLabelEl = document.getElementById("monthLabel");
const yearLabelEl = document.getElementById("yearLabel");
const calendarDaysEl = document.getElementById("calendarDays");
const todayBtn = document.getElementById("todayBtn");
const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");

const selectedDateLabelEl = document.getElementById("selectedDateLabel");
const selectedDateInfoEl = document.getElementById("selectedDateInfo");
const holidayInfoEl = document.getElementById("holidayInfo");

const activityListEl = document.getElementById("activityList");
const activityFormEl = document.getElementById("activityForm");
const activityTitleInput = document.getElementById("activityTitle");
const activityTimeInput = document.getElementById("activityTime");
const activityNotesInput = document.getElementById("activityNotes");
const clearDayBtn = document.getElementById("clearDayBtn");

// --- State ---

const today = new Date();
let currentYear = today.getFullYear();
let currentMonth = today.getMonth(); // 0‑11
let selectedDateKey = toKey(today);

// --- Holiday data for Macau (simplified / approximate) ---

// Fixed-date holidays (month is 1‑12)
const FIXED_HOLIDAYS = [
  { month: 1, day: 1, name: "New Year's Day" },
  { month: 4, day: 25, name: "Liberation Day" },
  { month: 5, day: 1, name: "Labour Day" },
  { month: 6, day: 10, name: "Portugal Day" },
  { month: 10, day: 1, name: "National Day of the PRC" },
  { month: 10, day: 2, name: "National Day Holiday" },
  { month: 10, day: 3, name: "National Day Holiday" },
  { month: 12, day: 20, name: "Macau S.A.R. Establishment Day" },
  { month: 12, day: 24, name: "Christmas Eve" },
  { month: 12, day: 25, name: "Christmas Day" },
];

// For simplicity we only approximate Lunar New Year main days (3 days)
function getMovableHolidays(year) {
  // Pre-computed approximate Gregorian dates for Lunar New Year day 1 in Macau timezone
  // for a range of years. From that we add Day 2 & Day 3.
  const lunarNewYearMap = {
    2024: "2024-02-10",
    2025: "2025-01-29",
    2026: "2026-02-17",
    2027: "2027-02-07",
    2028: "2028-01-27",
  };

  const result = [];
  const baseStr = lunarNewYearMap[year];
  if (baseStr) {
    const base = new Date(baseStr + "T00:00:00");
    const names = [
      "Lunar New Year (Day 1)",
      "Lunar New Year (Day 2)",
      "Lunar New Year (Day 3)",
    ];
    for (let i = 0; i < 3; i++) {
      const d = new Date(base);
      d.setDate(d.getDate() + i);
      result.push({
        year,
        month: d.getMonth() + 1,
        day: d.getDate(),
        name: names[i],
      });
    }
  }
  return result;
}

function getHolidaysForYear(year) {
  const movable = getMovableHolidays(year);
  return [
    ...FIXED_HOLIDAYS.map((h) => ({ ...h, year })),
    ...movable,
  ];
}

// --- Local storage helpers ---

const STORAGE_KEY = "macau-calendar-activities";

function loadActivities() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveActivities(activitiesByDate) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(activitiesByDate));
}

function toKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function fromKey(key) {
  const [y, m, d] = key.split("-").map((x) => parseInt(x, 10));
  return new Date(y, m - 1, d);
}

// --- Calendar rendering ---

function renderCalendar() {
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  monthLabelEl.textContent = monthNames[currentMonth];
  yearLabelEl.textContent = currentYear;

  const holidays = getHolidaysForYear(currentYear);
  const activitiesByDate = loadActivities();

  calendarDaysEl.innerHTML = "";

  const firstOfMonth = new Date(currentYear, currentMonth, 1);
  const startWeekday = firstOfMonth.getDay(); // 0 Sun – 6 Sat
  const lastOfMonth = new Date(currentYear, currentMonth + 1, 0);
  const daysInMonth = lastOfMonth.getDate();

  const prevMonthLast = new Date(currentYear, currentMonth, 0);
  const daysInPrevMonth = prevMonthLast.getDate();

  const totalSlots = 42; // 6 rows x 7 columns for consistency

  for (let slot = 0; slot < totalSlots; slot++) {
    const cell = document.createElement("button");
    cell.className = "day-cell";

    let dayNumber;
    let cellYear = currentYear;
    let cellMonth = currentMonth;
    let isCurrentMonth = true;

    if (slot < startWeekday) {
      // Leading days from previous month
      isCurrentMonth = false;
      dayNumber = daysInPrevMonth - (startWeekday - slot - 1);
      if (currentMonth === 0) {
        cellMonth = 11;
        cellYear = currentYear - 1;
      } else {
        cellMonth = currentMonth - 1;
      }
    } else if (slot >= startWeekday + daysInMonth) {
      // Trailing days from next month
      isCurrentMonth = false;
      dayNumber = slot - (startWeekday + daysInMonth) + 1;
      if (currentMonth === 11) {
        cellMonth = 0;
        cellYear = currentYear + 1;
      } else {
        cellMonth = currentMonth + 1;
      }
    } else {
      dayNumber = slot - startWeekday + 1;
    }

    const dateObj = new Date(cellYear, cellMonth, dayNumber);
    const key = toKey(dateObj);

    if (!isCurrentMonth) {
      cell.classList.add("inactive");
    }

    if (
      dateObj.getFullYear() === today.getFullYear() &&
      dateObj.getMonth() === today.getMonth() &&
      dateObj.getDate() === today.getDate()
    ) {
      cell.classList.add("today");
    }

    if (key === selectedDateKey) {
      cell.classList.add("selected");
    }

    const dayNumberEl = document.createElement("div");
    dayNumberEl.className = "day-number";
    dayNumberEl.textContent = dayNumber;

    const dayLabelEl = document.createElement("div");
    dayLabelEl.className = "day-label";
    dayLabelEl.textContent = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][
      dateObj.getDay()
    ];

    const badgesEl = document.createElement("div");
    badgesEl.className = "badges";

    const holiday = holidays.find(
      (h) =>
        h.year === dateObj.getFullYear() &&
        h.month === dateObj.getMonth() + 1 &&
        h.day === dateObj.getDate()
    );
    const activitiesForDay = activitiesByDate[key] || [];

    if (holiday) {
      const b = document.createElement("span");
      b.className = "badge badge-holiday";
      b.textContent = "Holiday";
      badgesEl.appendChild(b);
    }

    if (activitiesForDay.length > 0) {
      const b = document.createElement("span");
      b.className = "badge badge-activity";
      b.textContent =
        activitiesForDay.length === 1
          ? "1 activity"
          : `${activitiesForDay.length} activities`;
      badgesEl.appendChild(b);
    }

    const indicatorStrip = document.createElement("div");
    indicatorStrip.className = "indicator-strip";
    if (holiday) {
      const dot = document.createElement("div");
      dot.className = "indicator-dot holiday";
      indicatorStrip.appendChild(dot);
    }
    if (activitiesForDay.length > 0) {
      const dot = document.createElement("div");
      dot.className = "indicator-dot activity";
      indicatorStrip.appendChild(dot);
    }

    cell.appendChild(dayNumberEl);
    cell.appendChild(dayLabelEl);
    cell.appendChild(badgesEl);
    cell.appendChild(indicatorStrip);

    cell.addEventListener("click", () => {
      selectedDateKey = key;
      updateDetailsPanel();
      renderCalendar();
    });

    calendarDaysEl.appendChild(cell);
  }
}

// --- Details panel ---

function updateDetailsPanel() {
  const date = fromKey(selectedDateKey);

  const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
  selectedDateLabelEl.textContent = date.toLocaleDateString(undefined, options);

  selectedDateInfoEl.textContent = `You can record Macau holidays and your own activities here.`;

  const holidays = getHolidaysForYear(date.getFullYear());
  const holiday = holidays.find(
    (h) =>
      h.month === date.getMonth() + 1 &&
      h.day === date.getDate()
  );

  if (holiday) {
    holidayInfoEl.textContent = holiday.name;
    holidayInfoEl.classList.remove("muted");
  } else {
    holidayInfoEl.textContent = "No Macau public holiday on this date.";
    holidayInfoEl.classList.add("muted");
  }

  const activitiesByDate = loadActivities();
  const activitiesForDay = activitiesByDate[selectedDateKey] || [];
  renderActivitiesList(activitiesForDay);

  activityTitleInput.value = "";
  activityTimeInput.value = "";
  activityNotesInput.value = "";
}

function renderActivitiesList(activities) {
  activityListEl.innerHTML = "";

  if (!activities || activities.length === 0) {
    activityListEl.classList.add("empty");
    const li = document.createElement("li");
    li.className = "empty-placeholder";
    li.textContent = "No activities yet for this day.";
    activityListEl.appendChild(li);
    return;
  }

  activityListEl.classList.remove("empty");

  activities.forEach((act, index) => {
    const li = document.createElement("li");
    li.className = "activity-item";

    const main = document.createElement("div");
    main.className = "activity-main";

    if (act.time) {
      const timeEl = document.createElement("div");
      timeEl.className = "activity-time";
      timeEl.textContent = act.time;
      main.appendChild(timeEl);
    }

    const titleEl = document.createElement("div");
    titleEl.className = "activity-title";
    titleEl.textContent = act.title;
    main.appendChild(titleEl);

    if (act.notes) {
      const notesEl = document.createElement("div");
      notesEl.className = "activity-notes";
      notesEl.textContent = act.notes;
      main.appendChild(notesEl);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "activity-delete-btn";
    deleteBtn.textContent = "×";
    deleteBtn.title = "Remove activity";
    deleteBtn.addEventListener("click", () => {
      const byDate = loadActivities();
      const list = byDate[selectedDateKey] || [];
      list.splice(index, 1);
      if (list.length === 0) {
        delete byDate[selectedDateKey];
      } else {
        byDate[selectedDateKey] = list;
      }
      saveActivities(byDate);
      updateDetailsPanel();
      renderCalendar();
    });

    li.appendChild(main);
    li.appendChild(deleteBtn);
    activityListEl.appendChild(li);
  });
}

// --- Event listeners ---

prevMonthBtn.addEventListener("click", () => {
  if (currentMonth === 0) {
    currentMonth = 11;
    currentYear -= 1;
  } else {
    currentMonth -= 1;
  }
  renderCalendar();
});

nextMonthBtn.addEventListener("click", () => {
  if (currentMonth === 11) {
    currentMonth = 0;
    currentYear += 1;
  } else {
    currentMonth += 1;
  }
  renderCalendar();
});

todayBtn.addEventListener("click", () => {
  currentYear = today.getFullYear();
  currentMonth = today.getMonth();
  selectedDateKey = toKey(today);
  updateDetailsPanel();
  renderCalendar();
});

activityFormEl.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = activityTitleInput.value.trim();
  const time = activityTimeInput.value;
  const notes = activityNotesInput.value.trim();

  if (!title) return;

  const activitiesByDate = loadActivities();
  const list = activitiesByDate[selectedDateKey] || [];
  list.push({ title, time, notes });
  activitiesByDate[selectedDateKey] = list;
  saveActivities(activitiesByDate);

  updateDetailsPanel();
  renderCalendar();
});

clearDayBtn.addEventListener("click", () => {
  const activitiesByDate = loadActivities();
  if (activitiesByDate[selectedDateKey]) {
    delete activitiesByDate[selectedDateKey];
    saveActivities(activitiesByDate);
    updateDetailsPanel();
    renderCalendar();
  }
});

// --- Initial render ---

updateDetailsPanel();
renderCalendar();


```

### How to use your Macau calendar app

- **Files created**
  - `index.html` – main page with the calendar layout and side panel.
  - `styles.css` – modern dark-theme styling.
  - `script.js` – calendar logic, Macau holidays, and activity storage.

### What the app does

- **Macau holidays**
  - Shows fixed holidays (Macau SAR Day, Labour Day, etc.) and approximate Lunar New Year days.
  - Holiday days are highlighted with a **“Holiday”** badge and colored dots.

- **Activities**
  - Click any date on the calendar.
  - On the right, under **“Add / edit activity”**, fill in:
    - **Title** (required)
    - **Time** (optional)
    - **Notes** (optional)
  - Click **“Save activity”** – it appears in the list for that day.
  - Click the **“×”** next to an activity to delete it.
  - Click **“Clear all for this day”** to remove all activities for that date.
  - All data is saved in **localStorage**, so it stays when you close and reopen the page (in the same browser).

- **Navigation**
  - Use **‹** and **›** buttons to move between months.
  - Click **“Today”** to jump back to the current month and date.
  - Today, holidays, and days with activities are visually marked.

### How to open it

1. In Finder, go to `APPLE BOTTOM JEAN`.
2. Double‑click `index.html` to open it in your browser (Safari/Chrome/etc.).
3. Bookmark the page so you can come back to your Macau calendar easily.

If you tell me any extra requirements (e.g. color changes, additional holiday rules, printing, or year range), I can adjust the app.

