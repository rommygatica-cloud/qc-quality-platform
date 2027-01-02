// ======================================================
// 🫘 QC OPERATIONS HUB — DOCK PERFORMANCE V1
// ======================================================

(() => {

  const TIME_ZONE = "America/New_York";

  function getYesterday() {

    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());

    const values = Object.fromEntries(
      parts.map(p => [p.type, p.value])
    );

    const date = new Date(
      `${values.year}-${values.month}-${values.day}T00:00:00Z`
    );

    date.setUTCDate(date.getUTCDate() - 1);

    return date.toISOString().slice(0, 10);
  }

  function formatMinutes(value) {
    return value == null
      ? "—"
      : `${Number(value).toFixed(1)} min`;
  }

  function formatTime(value) {

    if (!value) return "—";

    return new Intl.DateTimeFormat("en-US", {
      timeZone: TIME_ZONE,
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    }).format(new Date(value));
  }

  function formatHour(value) {

  const isDaily = value.includes("T");

  const [date, time] = isDaily
    ? value.split("T")
    : ["", value];

  const hour = Number(time.slice(0, 2));

  const label =
    `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;

  return isDaily
    ? `${date.slice(5)} · ${label}`
    : label;

}

// ====================================================
// 🫘 WEEKLY PERFORMANCE — AGGREGATION
// ====================================================
function aggregateWeeklyPerformance(weekly) {

  const details = weekly.days.flatMap(day =>
    (day.report.details || []).map(row => ({
      ...row,
      arrival_date: day.date
    }))
  );

  const round = value =>
    Math.round(value * 10) / 10;

  function getDoors(row) {

    return Array.isArray(row.door_numbers)
      ? [...new Set(row.door_numbers)]
      : [];

  }

  function getIntervals(rows) {

    return rows
      .filter(row => row.interval_minutes != null)
      .map(row => Number(row.interval_minutes))
      .filter(Number.isFinite);

  }

  function average(values) {

    return values.length
      ? round(
          values.reduce((sum, value) => sum + value, 0)
          / values.length
        )
      : null;

  }

  function sumKnown(field) {

    const values = details
      .filter(row => row[field] != null)
      .map(row => Number(row[field]))
      .filter(Number.isFinite);

    return values.length
      ? values.reduce((sum, value) => sum + value, 0)
      : null;

  }

  function countTransport(type) {

    return new Set(
      details
        .filter(row => row.transport_type === type)
        .map(row =>
          String(row.container ?? "").trim().toUpperCase()
        )
        .filter(Boolean)
    ).size;

  }

  const allIntervals = getIntervals(details);

  // 🫘 EXECUTIVE SUMMARY

  const summary = {

    total_arrivals: details.length,

    unique_containers: new Set(
      details
        .map(row => row.container)
        .filter(value => value != null)
    ).size,

    conventional_containers:
      countTransport("container"),

    unique_hatches:
      countTransport("hatch"),

    other_arrival_records: details.filter(
      row => row.transport_type === "other"
    ).length,

    doors_used: new Set(
      details.flatMap(getDoors)
    ).size,

    door_associations: details.reduce(
      (sum, row) => sum + getDoors(row).length,
      0
    ),

    unknown_door_arrivals: details.filter(
      row => getDoors(row).length === 0
    ).length,

    multi_door_arrivals: details.filter(
      row => getDoors(row).length > 1
    ).length,

    total_manifest_boxes:
      sumKnown("manifest_boxes"),

    total_manifest_pallets:
      sumKnown("manifest_pallets"),

    arrivals_with_manifest: details.filter(
      row => Number(row.manifest_lines) > 0
    ).length,

    timestamp_coverage: details.filter(
      row => row.at_door
    ).length,

    sampling_recorded: details.filter(
      row => row.sampling
    ).length,

    inspection_finished: details.filter(
      row => row.inspection_finished
    ).length,

    measured_intervals: allIntervals.length,

    average_interval_minutes:
      average(allIntervals),

    zero_intervals: allIntervals.filter(
      value => value === 0
    ).length

  };

  // 🫘 DAILY ACTIVITY

  const daily = weekly.days.map(day => ({

    date: day.date,

    containers:
      day.report.summary.total_arrivals,

    unique_containers:
      day.report.summary.unique_containers,

    conventional_containers:
      day.report.summary.conventional_containers,

    hatches:
      day.report.summary.unique_hatches,

    boxes:
      day.report.summary.total_manifest_boxes,

    pallets:
      day.report.summary.total_manifest_pallets,

    doors:
      day.report.summary.doors_used,

    unknown_door_arrivals:
      day.report.summary.unknown_door_arrivals,

    measured_intervals:
      day.report.summary.measured_intervals,

    average_minutes:
      day.report.summary.average_interval_minutes

  }));

  // 🫘 HOURLY ACTIVITY

  const hourlyMap = new Map();

  weekly.days.forEach(day => {

    (day.report.hourly || []).forEach(row => {

      const hour = row.hourly_period
        .split("T")[1]
        .slice(0, 2);

      hourlyMap.set(
        hour,
        (hourlyMap.get(hour) || 0)
          + Number(row.containers)
      );

    });

  });

  const hourly = [...hourlyMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([hour, containers]) => ({
      hourly_period: `${hour}:00`,
      containers
    }));

  // 🫘 PHYSICAL DOOR ACTIVITY

  const doorMap = new Map();

  details.forEach(row => {

    getDoors(row).forEach(door => {

      if (!doorMap.has(door)) {

        doorMap.set(door, []);

      }

      doorMap.get(door).push(row);

    });

  });

  const doors = [...doorMap.entries()]
    .map(([door, rows]) => {

      const intervals = getIntervals(rows);

      return {

        door,

        total_containers: rows.length,

        measured_intervals: intervals.length,

        average_minutes: average(intervals),

        minimum_minutes: intervals.length
          ? round(Math.min(...intervals))
          : null,

        maximum_minutes: intervals.length
          ? round(Math.max(...intervals))
          : null

      };

    })
    .sort((a, b) =>
      b.total_containers - a.total_containers ||
      a.door.localeCompare(b.door, undefined, {
        numeric: true
      })
    );

  return {

    report_mode: "weekly",

    week_start: weekly.week_start,

    week_end: weekly.week_end,

    summary,
    daily,
    hourly,
    doors,
    details

  };

}
// ====================================================
// 🫘 MONTHLY PERFORMANCE — AGGREGATION
// ====================================================

function aggregateMonthlyPerformance(monthly) {

  const report = aggregateWeeklyPerformance(monthly);

  const weekMap = new Map();

  report.daily.forEach(day => {

    const date = new Date(
      `${day.date}T00:00:00Z`
    );

    const monday = new Date(date);

    const daysSinceMonday =
      (date.getUTCDay() + 6) % 7;

    monday.setUTCDate(
      monday.getUTCDate() - daysSinceMonday
    );

    const weekKey = monday.toISOString().slice(0, 10);

    if (!weekMap.has(weekKey)) {

      weekMap.set(weekKey, {
        start: day.date,
        end: day.date,
        containers: 0
      });

    }

    const week = weekMap.get(weekKey);

    week.end = day.date;

    week.containers += Number(day.containers);

  });

  return {

    ...report,

    report_mode: "monthly",

    month_start: monthly.month_start,

    month_end: monthly.month_end,

    weekly: [...weekMap.values()]

  };

}
  // ====================================================
  // 🫘 OPEN DASHBOARD
  // ====================================================

  window.openDockPerformance = function () {

    if (
      typeof hasPermission !== "function" ||
      !hasPermission("arrivals_history.view")
    ) return;

    const content = document.getElementById(
      "inboundModuleContent"
    );

    if (!content) return;

    content.innerHTML = `
      <section class="qaPanel" id="dockPerformancePanel">

        <button class="secondaryBtn"
                onclick="backToInboundHome()">
          ← Back
        </button>

        <div class="qaPanelHeader" style="margin-top:18px;">
          <div>
            <h2>📊 Dock Performance</h2>
            <p>Inbound container flow and dock assignment analysis.</p>
          </div>
        </div>

        <form id="dockPerformanceFilters"
              style="display:flex; flex-wrap:wrap;
                     align-items:end; gap:16px;
                     margin:24px 0;">
        <div>
  <label for="dockPerformanceMode">Report Period</label>

  <select id="dockPerformanceMode">
    <option value="daily">Daily Performance</option>
    <option value="weekly">Weekly Performance</option>
    <option value="monthly">Monthly Performance</option>
  </select>
</div>
          <div>
            <label for="dockPerformanceDate">Arrival Date</label>
            <input id="dockPerformanceDate"
                   type="date"
                   required>
          </div>

          <div>
            <label for="dockPerformanceWarehouse">Warehouse</label>
            <input id="dockPerformanceWarehouse"
                   type="text"
                   value="EPP"
                   required>
          </div>

          <button type="submit" class="primaryBtn">
            Load Performance
          </button>

        </form>

        <div id="dockPerformanceResults"
             aria-live="polite">
        </div>

      </section>
    `;

    const panel = document.getElementById(
      "dockPerformancePanel"
    );

    const form = panel.querySelector(
      "#dockPerformanceFilters"
    );

    const dateInput = panel.querySelector(
      "#dockPerformanceDate"
    );

    const warehouseInput = panel.querySelector(
      "#dockPerformanceWarehouse"
    );

    const results = panel.querySelector(
      "#dockPerformanceResults"
    );

    dateInput.value = getYesterday();

    let requestId = 0;

    async function loadPerformance() {

      const currentRequest = ++requestId;

      const date = dateInput.value;

      const warehouse = warehouseInput.value
        .trim()
        .toUpperCase();

      if (!date || !warehouse) return;

      results.textContent = "Loading dock performance...";

      try {

        const mode = panel.querySelector(
  "#dockPerformanceMode"
).value;

const rpcName =
  mode === "monthly"
    ? "get_dock_performance_monthly_v1"
    : mode === "weekly"
      ? "get_dock_performance_weekly_v1"
      : "get_dock_performance_v1";

const { data, error } = await supabaseClient.rpc(
  rpcName,
  {
    p_date: date,
    p_warehouse: warehouse
  }
);

        if (
          currentRequest !== requestId ||
          !panel.isConnected ||
          !document.getElementById("daily")
            ?.classList.contains("active") ||
          !hasPermission("arrivals_history.view")
        ) return;

        if (error) throw error;

        const report =
  mode === "monthly"
    ? aggregateMonthlyPerformance(data)
    : mode === "weekly"
      ? aggregateWeeklyPerformance(data)
      : data;

renderPerformance(results, report, date, warehouse);

      } catch (error) {

        if (
          currentRequest !== requestId ||
          !panel.isConnected ||
          !document.getElementById("daily")
            ?.classList.contains("active") ||
          !hasPermission("arrivals_history.view")
        ) return;

        console.error("🫘 DOCK PERFORMANCE:", error);

        results.textContent =
          "Unable to load dock performance.";

      }

    }

    form.addEventListener("submit", event => {
      event.preventDefault();
      loadPerformance();
    });

    loadPerformance();

  };

  // ====================================================
  // 🫘 RENDER DASHBOARD
  // ====================================================

  function renderPerformance(root, data, date, warehouse) {

    root.replaceChildren();

    const summary = data.summary;
    const hourly = data.hourly || [];
    const doors = data.doors || [];
    const details = data.details || [];

    function element(tag, text, className) {

      const node = document.createElement(tag);

      if (text != null) node.textContent = text;
      if (className) node.className = className;

      return node;
    }

    function heading(text) {

      const h = element("h3", text);
      h.style.margin = "28px 0 16px";
      root.appendChild(h);
    }

    const isWeekly = data.report_mode === "weekly";
const isMonthly = data.report_mode === "monthly";

const isPeriod = isWeekly || isMonthly;

const periodStart = isMonthly
  ? data.month_start
  : isWeekly
    ? data.week_start
    : date;

const periodEnd = isMonthly
  ? data.month_end
  : isWeekly
    ? data.week_end
    : date;

const reportTitle = element(
  "h3",
  isPeriod
    ? `${warehouse} — ${periodStart} to ${periodEnd}`
    : `${warehouse} — ${date}`
);

root.appendChild(reportTitle);

if (periodEnd > getYesterday()) {

  const notice = element(
    "p",
    "Selected period includes dates not yet complete — totals are preliminary."
  );

  notice.style.cssText = `
    color:#92400e;
    background:#fffbeb;
    padding:12px;
    border-radius:6px;
  `;

  root.appendChild(notice);

}
    if (!summary.total_arrivals) {

      root.appendChild(
        element("p", "No arrivals found for this selection.")
      );

      return;
    }

    // ==================================================
    // 🫘 EXECUTIVE KPIs
    // ==================================================

    const peak = hourly.reduce(
      (best, row) =>
        !best || row.containers > best.containers
          ? row
          : best,
      null
    );

    const coverage = (
      summary.timestamp_coverage /
      summary.total_arrivals * 100
    ).toFixed(1);

    const cards = document.createElement("div");

    cards.style.cssText = `
      display:grid;
      grid-template-columns:repeat(
        auto-fit, minmax(170px, 1fr)
      );
      gap:14px;
      margin:20px 0;
    `;

    function formatCount(value) {

  return value == null
    ? "—"
    : Number(value).toLocaleString("en-US");

}

const doorCoverage = (
  (
    summary.total_arrivals -
    summary.unknown_door_arrivals
  ) / summary.total_arrivals * 100
).toFixed(1);

const metrics = [

  ["Total Arrivals",
    formatCount(summary.total_arrivals)],

  ["Containers",
    formatCount(summary.conventional_containers)],

  ["Hatches",
    formatCount(summary.unique_hatches)],

  ["Manifested Boxes",
    formatCount(summary.total_manifest_boxes)],

  ["Manifested Pallets",
    formatCount(summary.total_manifest_pallets)],

  ["Doors Used",
    formatCount(summary.doors_used)]

];

if (summary.other_arrival_records > 0) {

  metrics.push([
    "Other Arrivals",
    formatCount(summary.other_arrival_records)
  ]);

}

    metrics.forEach(([label, value]) => {

      const card = element("article", null, "stat");

      const number = element("b", value);

      number.style.cssText =
        "font-size:28px; display:block; margin-bottom:8px;";

      card.append(
        number,
        element("span", label)
      );

      cards.appendChild(card);

    });

    root.appendChild(cards);

    // ==================================================
    // 🫘 HOURLY FLOW & DOOR VOLUME
    // ==================================================
function renderBars(parent, rows, labelFn, valueFn) {

  if (!rows.length) {
    parent.appendChild(
      element("p", "No recorded activity.")
    );
    return;
  }

  const max = Math.max(
    1,
    ...rows.map(valueFn)
  );

  rows.forEach(row => {

    const value = valueFn(row);

    const line = document.createElement("div");

    line.style.cssText = `
      display:grid;
      grid-template-columns:110px minmax(0, 1fr) 32px;
      align-items:center;
      gap:8px;
      margin:5px 0;
      font-size:12px;
    `;

    const track = document.createElement("div");

    track.style.cssText = `
      height:15px;
      background:#eef0f3;
      border-radius:4px;
      overflow:hidden;
    `;

    const bar = document.createElement("div");

    bar.style.cssText = `
      height:100%;
      width:${value / max * 100}%;
      background:${value === max ? "#d4a017" : "#64748b"};
      border-radius:4px;
    `;

    track.appendChild(bar);

    line.append(
      element("span", labelFn(row)),
      track,
      element("b", value)
    );

    parent.appendChild(line);

  });

}

// ==================================================
// 🫘 COMPACT CHART LAYOUT
// ==================================================

const chartGrid = document.createElement("div");

chartGrid.style.cssText = `
  display:grid;
  grid-template-columns:
    repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  gap:16px;
  margin:20px 0;
  align-items:start;
`;

root.appendChild(chartGrid);

function createChart(parent, title, description) {

  const card = document.createElement("div");

  card.style.cssText = `
    background:#ffffff;
    border:1px solid #e5e7eb;
    border-radius:12px;
    padding:18px;
    min-width:0;
  `;

  const titleElement = element("h3", title);

  titleElement.style.cssText = `
    margin:0 0 6px;
    font-size:16px;
  `;

  card.appendChild(titleElement);

  if (description) {

    const subtitle = element("p", description);

    subtitle.style.cssText = `
      color:#64748b;
      font-size:12px;
      margin:0 0 14px;
    `;

    card.appendChild(subtitle);

  }

  parent.appendChild(card);

  return card;

}

 const hourlyChart = createChart(
  chartGrid,
  isPeriod
    ? "Flow by Hour of Day"
    : "Hourly Arrival Flow",
  isPeriod
    ? "Accumulated first At Door events — Eastern Time"
    : "First At Door events — Eastern Time"
);

renderBars(
  hourlyChart,
  hourly,
  row => formatHour(row.hourly_period),
  row => Number(row.containers)
);

const doorChart = createChart(
  chartGrid,
  "Arrival Associations by Door",
  "Multi-door arrivals may appear under more than one door."
);

renderBars(
  doorChart,
  doors,
  row => `Door ${row.door}`,
  row => Number(row.total_containers)
);

// 🫘 MONTHLY — WEEKLY VOLUME

if (isMonthly) {

  const weeklyChart = createChart(
    root,
    "Weekly Arrival Volume",
    "Monday–Sunday periods within the selected month."
  );

  renderBars(
    weeklyChart,
    data.weekly,
    row => `${row.start.slice(5)} – ${row.end.slice(5)}`,
    row => Number(row.containers)
  );

}

// 🫘 DAILY VOLUME WITHIN SELECTED PERIOD

if (isPeriod) {

  let dailyParent = root;

  if (isMonthly) {

    const dailyBreakdown = document.createElement("details");

    dailyBreakdown.style.margin = "16px 0";

    const toggle = element(
      "summary",
      "Daily Volume Breakdown"
    );

    toggle.style.cssText = `
      cursor:pointer;
      font-weight:bold;
      margin-bottom:12px;
    `;

    dailyBreakdown.appendChild(toggle);

    root.appendChild(dailyBreakdown);

    dailyParent = dailyBreakdown;

  }

  const dailyChart = createChart(
    dailyParent,
    "Daily Arrival Volume",
    "Current and future days may be incomplete."
  );

  renderBars(
    dailyChart,
    data.daily,
    row => row.date,
    row => Number(row.containers)
  );

}
// ==================================================
// 🫘 EXECUTIVE SUMMARY
// ==================================================

heading("Executive Summary");

const insights = document.createElement("div");

insights.style.cssText = `
  background:#f8fafc;
  border:1px solid #e2e8f0;
  border-left:4px solid #d4a017;
  border-radius:8px;
  padding:16px 20px;
`;

const insightsList = document.createElement("ul");

insightsList.style.cssText = `
  margin:0;
  padding-left:18px;
  line-height:1.8;
  font-size:13px;
`;

function addInsight(text) {

  insightsList.appendChild(
    element("li", text)
  );

}

// 🫘 OPERATIONAL INSIGHTS

if (peak) {

  const peakHours = hourly
    .filter(row => row.containers === peak.containers)
    .map(row => formatHour(row.hourly_period));

  addInsight(
    `Busiest hourly period: ${peakHours.join(", ")} ET, ` +
    `with ${peak.containers} recorded arrival(s) per peak hour.`
  );

}

// 🫘 PERIOD ACTIVITY

if (isPeriod && data.daily?.length) {

  const activeDays = data.daily.filter(
    row => row.containers > 0
  );

  if (activeDays.length) {

    const maxDaily = Math.max(
      ...activeDays.map(row => row.containers)
    );

    const busiestDays = activeDays.filter(
      row => row.containers === maxDaily
    );

    addInsight(
      `Busiest day: ${busiestDays.map(row => row.date).join(", ")}, ` +
      `with ${maxDaily} arrivals.`
    );

    addInsight(
      `Average arrivals per recorded active day: ` +
      `${(summary.total_arrivals / activeDays.length).toFixed(1)}.`
    );

  }

}

// 🫘 WEEKLY ACTIVITY WITHIN MONTH

if (isMonthly && data.weekly?.length) {

  const busiestWeek = data.weekly.reduce(
    (best, row) =>
      row.containers > best.containers ? row : best
  );

  if (busiestWeek.containers > 0) {

    addInsight(
      `Busiest weekly period: ${busiestWeek.start} to ` +
      `${busiestWeek.end}, with ${busiestWeek.containers} ` +
      `arrivals within the selected month.`
    );

  }

}

// 🫘 DOOR ACTIVITY

const topDoors = doors.slice(0, 3);

if (topDoors.length) {

  addInsight(
    `Doors with highest recorded activity: ` +
    topDoors.map(row =>
      `Door ${row.door} (${row.total_containers} arrivals)`
    ).join(", ") + "."
  );

}

// 🫘 OPERATIONAL EXCEPTIONS

if (summary.unknown_door_arrivals > 0) {

  addInsight(
    `${summary.unknown_door_arrivals} arrival(s) had no identified ` +
    `door assignment and require follow-up.`
  );

}

if (summary.arrivals_with_manifest < summary.total_arrivals) {

  addInsight(
    `${summary.total_arrivals - summary.arrivals_with_manifest} ` +
    `arrival(s) have no manifest records available.`
  );

}
insights.appendChild(insightsList);

root.appendChild(insights);
    // ==================================================
    // 🫘 REPORT TABLES
    // ==================================================

    function renderTable(parent, headers, rows) {

      const wrapper = document.createElement("div");
      wrapper.style.overflowX = "auto";

      const table = document.createElement("table");

      table.style.cssText = `
        width:100%;
        border-collapse:collapse;
        font-size:13px;
        white-space:nowrap;
      `;

      const thead = document.createElement("thead");
      const headerRow = document.createElement("tr");

      headers.forEach(header => {

        const th = element("th", header);

        th.style.cssText = `
          background:#111827;
          color:white;
          padding:12px;
          text-align:left;
        `;

        headerRow.appendChild(th);

      });

      thead.appendChild(headerRow);
      table.appendChild(thead);

      const tbody = document.createElement("tbody");

      rows.forEach(row => {

        const tr = document.createElement("tr");

        row.forEach(value => {

          const td = element("td", value ?? "—");

          td.style.cssText = `
            padding:11px;
            border-bottom:1px solid #e5e7eb;
          `;

          tr.appendChild(td);

        });

        tbody.appendChild(tr);

      });

      table.appendChild(tbody);
      wrapper.appendChild(table);
      parent.appendChild(wrapper);

    }

    heading("Door Assignment Intervals");

const measuredDoors = doors.filter(
  row => Number(row.measured_intervals) > 0
);

if (measuredDoors.length) {

  renderTable(
    root,

    ["Door", "Arrival Associations", "Intervals",
     "Average", "Minimum", "Maximum"],

    measuredDoors.map(row => [
      row.door,
      row.total_containers,
      row.measured_intervals,
      formatMinutes(row.average_minutes),
      formatMinutes(row.minimum_minutes),
      formatMinutes(row.maximum_minutes)
    ])

  );

} else {

  root.appendChild(
    element("p", "No measurable assignment intervals for this period.")
  );

}

root.appendChild(
  element(
    "p",
    "Only doors with measurable intervals are shown. " +
    "All recorded arrivals remain included in the arrival activity metrics."
  )
);

    const intervalExplanation = element("div");

intervalExplanation.style.cssText = `
  background:#f8fafc;
  border:1px solid #e2e8f0;
  border-radius:8px;
  padding:16px;
  margin-top:14px;
  font-size:13px;
  line-height:1.6;
`;

intervalExplanation.append(

  element("b", "Understanding Assignment Intervals"),

  element("p",
    `Overall average: ${
      formatMinutes(summary.average_interval_minutes)
    } | Measured intervals: ${summary.measured_intervals}`
  ),

  element("p",
    "What it measures: The time between consecutive container " +
    "or hatch assignments to the same physical door, " +
    "when both assignments can be identified unambiguously."
  ),

  element("p",
    "Operational use: Provides a reference for comparing " +
    "recorded inbound activity patterns across doors and periods."
  ),

  element("p",
    "Limitation: This is not unloading duration, dock occupancy, " +
    "idle time, or warehouse productivity."
  )

);

root.appendChild(intervalExplanation);

    // ==================================================
    // 🫘 DATA QUALITY
    // ==================================================

   const qualitySection = document.createElement("details");

qualitySection.style.marginTop = "28px";

const qualityToggle = element(
  "summary",
  "Data Quality & Reporting Coverage"
);

qualityToggle.style.cssText = `
  cursor:pointer;
  font-weight:bold;
  margin-bottom:16px;
`;

qualitySection.appendChild(qualityToggle);

const quality = element("div", null, "stat");

quality.append(

  element("b", "Door Identification"),

  element("p",
    `${summary.total_arrivals - summary.unknown_door_arrivals} ` +
    `of ${summary.total_arrivals} arrivals have an identified door ` +
    `(${doorCoverage}%).`
  ),

  element("p",
    `Unidentified door arrivals: ${summary.unknown_door_arrivals}. ` +
    `Use this measure to identify records requiring follow-up. ` +
    `It does not establish whether notifications were sent on time.`
  ),

  element("b", "At Door Timestamp Coverage"),

  element("p",
    `${summary.timestamp_coverage} of ${summary.total_arrivals} ` +
    `arrivals have a recorded At Door timestamp (${coverage}%).`
  ),

  element("p",
    "Indicates how complete the recorded information is for " +
    "hourly arrival analysis."
  ),

  element("b", "Manifest Coverage"),

  element("p",
    `${summary.arrivals_with_manifest} of ${summary.total_arrivals} ` +
    `arrival records have manifest lines available.`
  ),

  element("p",
    "Reported boxes and pallets represent manifested volume, " +
    "not independently confirmed receiving quantities."
  ),

  element("b", "Additional Data Checks"),

  element("p",
    `Multi-door arrivals: ${summary.multi_door_arrivals}`),

  element("p",
    `Physical door associations: ${summary.door_associations}`),

  element("p",
    `Other arrival records: ${summary.other_arrival_records}`),

  element("p",
    `Zero-minute intervals: ${summary.zero_intervals}`)

);

qualitySection.appendChild(quality);

root.appendChild(qualitySection);

    // ==================================================
    // 🫘 CONTAINER LEVEL DETAILS
    // ==================================================

    const expanded = document.createElement("details");

    expanded.style.marginTop = "28px";

    const toggle = element(
      "summary",
      `Arrival Details (${details.length})`
    );

    toggle.style.cssText =
      "cursor:pointer; font-weight:bold; margin-bottom:16px;";

    expanded.appendChild(toggle);

    renderTable(
  expanded,

  [
    "Arrival ID",
    "Type",
    "PO",
    "Door",
    "Manifested Boxes",
    "Manifested Pallets",
    "First At Door",
    "Assignment Interval",
    "Sampling Recorded",
    "Inspection Finished",
    "Current Status"
  ],

  details.map(row => [

    row.container,

    row.transport_type === "hatch"
      ? "Hatch"
      : row.transport_type === "container"
        ? "Container"
        : "Other",

    row.po,

    row.door_numbers?.length
      ? row.door_numbers.join(", ")
      : `${row.door || "—"} (Unidentified)`,

    formatCount(row.manifest_boxes),

    formatCount(row.manifest_pallets),

    formatTime(row.at_door),

    formatMinutes(row.interval_minutes),

    formatTime(row.sampling),

    formatTime(row.inspection_finished),

    row.status

  ])

);

    expanded.appendChild(element(
      "p",
      "Sampling, inspection and current status reflect " +
      "the records available at the time of this report."
    ));

    root.appendChild(expanded);

  }

})();