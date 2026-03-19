// Simple Macau Calendar App
// - Highlights Macau public holidays (official for 2026; other years best-effort)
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

// --- PWA / Offline ---
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

// --- Holiday data for Macau ---
// Official 2026 list source: https://www.gov.mo/en/public-holidays/year-2026/
const OFFICIAL_HOLIDAYS_BY_YEAR = {
  2026: [
    { month: 1, day: 1, name: "New Year’s Day" },
    { month: 2, day: 17, name: "Lunar New Year's Day" },
    { month: 2, day: 18, name: "The second day of the Lunar New Year" },
    { month: 2, day: 19, name: "The third day of the Lunar New Year" },
    { month: 4, day: 3, name: "Good Friday" },
    { month: 4, day: 4, name: "The Day before Easter" },
    { month: 4, day: 5, name: "Cheng Ming Festival" },
    { month: 5, day: 1, name: "Labour Day" },
    { month: 5, day: 24, name: "The Buddha’s Birthday (Feast of Buddha)" },
    { month: 6, day: 19, name: "Tung Ng Festival (Dragon Boat Festival)" },
    {
      month: 9,
      day: 26,
      name: "The Day following Chong Chao (Mid-Autumn) Festival",
    },
    { month: 10, day: 1, name: "National Day of the People’s Republic of China" },
    {
      month: 10,
      day: 2,
      name: "The Day following National Day of the People’s Republic of China",
    },
    { month: 10, day: 18, name: "Chong Yeung Festival (Festival of Ancestors)" },
    { month: 11, day: 2, name: "All Soul’s Day" },
    { month: 12, day: 8, name: "Feast of Immaculate Conception" },
    { month: 12, day: 20, name: "Macao S.A.R. Establishment Day" },
    { month: 12, day: 22, name: "Winter Solstice" },
    { month: 12, day: 24, name: "Christmas Eve" },
    { month: 12, day: 25, name: "Christmas Day" },
  ],
};

// Fallback (best-effort) for other years: only Lunar New Year dates we know + a few common fixed dates.
const FALLBACK_FIXED_HOLIDAYS = [
  { month: 1, day: 1, name: "New Year’s Day" },
  { month: 5, day: 1, name: "Labour Day" },
  { month: 10, day: 1, name: "National Day" },
  { month: 12, day: 20, name: "Macao S.A.R. Establishment Day" },
  { month: 12, day: 24, name: "Christmas Eve" },
  { month: 12, day: 25, name: "Christmas Day" },
];

// For simplicity we only approximate Lunar New Year main days (3 days) for the fallback years.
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
  const official = OFFICIAL_HOLIDAYS_BY_YEAR[year];
  if (official) return official.map((h) => ({ ...h, year }));

  const movable = getMovableHolidays(year);
  return [...FALLBACK_FIXED_HOLIDAYS.map((h) => ({ ...h, year })), ...movable];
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

