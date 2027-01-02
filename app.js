let defects = [];
let docs = { tolerances: [], specs: [], sops: [], barcodes: [] };
let commodities = [];
let qaRejections = [];

let currentSpecSection = "";
let currentSpecCommodity = "";
let currentSopSection = "";
let currentQCLibraryCommodity = "";
let currentArrivalHealthFilter = "all";
let currentArrivalView = "live";
let expandedArrivalId = null;

const $ = id => document.getElementById(id);

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function load() {
  defects = await fetch("data/defects.json").then(r => r.json());

  const { data: documentsData, error } = await supabaseClient
    .from("documents")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Documents error:", error);
    docs = { tolerances: [], specs: [], sops: [], barcodes: [] };
  } else {
    docs = {
      tolerances: documentsData.filter(d => d.category === "Tolerance"),
      specs: documentsData.filter(d => d.category === "Specification"),
      sops: documentsData.filter(d => d.category === "SOP"),
      barcodes: []
    };
  }

  const { data: commoditiesData, error: commoditiesError } =
    await supabaseClient
      .from("commodities")
      .select("*")
      .eq("status", "Active")
      .order("name");

  if (commoditiesError) {
    console.error("Commodities error:", commoditiesError);
    commodities = [];
  } else {
    commodities = commoditiesData || [];
  }

  await loadQARejections();

  initNav();
  renderDashboard();
  renderFilters();
  renderDefects();
  renderDocs();
  renderQCLibrary();
}

function initNav() {
  document.querySelectorAll("[data-view]").forEach(btn => {
    btn.onclick = () => show(btn.dataset.view);
  });

  const barcodeBackBtn = $("barcodeBackBtn");

  if (barcodeBackBtn) {
    barcodeBackBtn.onclick = () => show("dashboard");
  }

  const search = $("globalSearch");
  if (search) {
    search.oninput = () => {
      renderDefects();
      renderDocs();
    };
  }

  const closeModal = $("closeModal");
  if (closeModal) {
    closeModal.onclick = () => $("modal").close();
  }

  const barcodeBtn = $("barcodeBtn");
  if (barcodeBtn) {
    barcodeBtn.onclick = lookupBarcode;
  }
}

// 🫘 GARBANCITO — MOBILE MENU
document.getElementById("mobileMenuBtn")?.addEventListener("click", () => {
  const sidebar = document.querySelector(".sidebar");
  const button = document.getElementById("mobileMenuBtn");

  if (!sidebar || !button) return;

  const isOpen = sidebar.classList.toggle("mobile-open");

  button.textContent = isOpen ? "✕" : "☰";
  button.setAttribute("aria-expanded", String(isOpen));
});

// 🫘 CLOSE MOBILE MENU AFTER SELECTING A SECTION
document.querySelectorAll(".sidebar [data-view]").forEach(button => {
  button.addEventListener("click", () => {
    const sidebar = document.querySelector(".sidebar");
    const menuBtn = document.getElementById("mobileMenuBtn");

    if (sidebar) {
      sidebar.classList.remove("mobile-open");
    }

    if (menuBtn) {
      menuBtn.textContent = "☰";
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });
});

function show(id) {
  if (typeof canAccessView === "function" && !canAccessView(id)) {
    alert("You do not have permission to access this section.");
    return;
  }
// 🫘 QC FINANCE — CLEAR SENSITIVE VIEW

if (id !== "qc-administration") {

  const financeContent =
    document.getElementById("qcAdministrationContent");

  if (financeContent) {

    financeContent.replaceChildren();

  }

}
  document.querySelectorAll(".view").forEach(v => {
    v.classList.remove("active");
    v.style.display = "none";
  });

  const view = $(id);
  if (!view) return;

  view.classList.add("active");
  view.style.display = "block";

    // 🫘 DASHBOARD — LOAD EASTERN PROPAK INVENTORY
  if (id === "dashboard") {
  renderDashboardTodayArrivals();
  const inventoryCard = $("dashboardEasternInventory");

  if (inventoryCard) {
    const canViewInventory =
      typeof hasPermission === "function" &&
      hasPermission("inventory.view");

    inventoryCard.style.display = canViewInventory ? "" : "none";

    if (!canViewInventory) {
      inventoryCard.innerHTML = "";
    }
  }

  if (
    typeof hasPermission === "function" &&
    hasPermission("inventory.view")
  ) {
    loadFamousInventoryFromSupabase()
      .then(rows => {
        renderDashboardEasternInventory(rows);
      })
      .catch(error => {
        console.error("❌ Dashboard inventory load failed:", error);
      });
  }
}

  document.querySelectorAll(".nav").forEach(n =>
    n.classList.toggle("active", n.dataset.view === id)
  );

  const names = {
    dashboard: "Dashboard",
    defects: "QC Knowledge Base",
    tolerances: "Tolerances",
    specs: "Specifications",
    sops: "SOPs",
    daily: "Inbound Management",
    barcode: "Barcode Verification",
    traceability: "Traceability Search",
    qa: "QA Management",
"qc-administration": "QC Administration",
admin: "Administration"
  };

  $("pageTitle").textContent = names[id] || "Dashboard";

    // Barcode Verification - Inspector Mode
  const headerActions = document.querySelector(".headerActions");

  if (headerActions) {
    headerActions.style.display = id === "barcode" ? "none" : "";
  }

if (id === "qa") {
  window.backToQAHome();
  window.scrollTo(0, 0);
}

// 🫘 QC ADMINISTRATION
if (id === "qc-administration") {

  if (typeof window.openQCAdministration === "function") {
    window.openQCAdministration();
  }

  window.scrollTo(0, 0);
}

  // Hide extra header information in Barcode Verification
  const barcodeMode = id === "barcode";
  // Hide sidebar in Barcode Verification
const sidebar = document.querySelector(".sidebar");

if (sidebar) {
  sidebar.style.display = barcodeMode ? "none" : "";
}

  ["pageSubtitle", "userRoleBadge"].forEach(elementId => {
    const element = $(elementId);

    if (element) {
      element.style.display = barcodeMode ? "none" : "";
    }
  });

if (id === "admin") {
  openAdminTab("users");
  loadAdminUsers();
  window.scrollTo(0, 0);
}
}

// 🫘 DASHBOARD — WEEKLY ARRIVALS DATE CONTROL

let dashboardWeekOffset = 0;

function getDashboardWeekRange() {
  const today = new Date();

  // Monday as the first day of the week
  const day = (today.getDay() + 6) % 7;

  const monday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - day + dashboardWeekOffset * 7
  );

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const toISO = date => [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");

  return {
    start: toISO(monday),
    end: toISO(sunday)
  };
}

// 🫘 DASHBOARD — WEEKLY ARRIVALS
async function renderDashboardWeeklyArrivals() {
  const container = $("dashboardWeeklyQC");
  if (!container) return;

  const { start, end } = getDashboardWeekRange();

  // 🫘 WEEKLY ARRIVALS — FRIENDLY DATE LABEL
const weekStart = new Date(`${start}T12:00:00`);
const weekEnd = new Date(`${end}T12:00:00`);

const formatShortDate = date =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric"
  });

// ISO week number
const weekDate = new Date(Date.UTC(
  weekStart.getFullYear(),
  weekStart.getMonth(),
  weekStart.getDate()
));

weekDate.setUTCDate(
  weekDate.getUTCDate() + 4 - (weekDate.getUTCDay() || 7)
);

const yearStart = new Date(Date.UTC(weekDate.getUTCFullYear(), 0, 1));

const weekNumber = Math.ceil(
  (((weekDate - yearStart) / 86400000) + 1) / 7
);

const weekLabel = `Week ${weekNumber} · ${formatShortDate(weekStart)} – ${formatShortDate(weekEnd)}`;

  const { data: arrivals, error } = await supabaseClient
    .from("arrival_containers")
    .select("id, container, grower, warehouse_eta")
    .gte("warehouse_eta", start)
    .lte("warehouse_eta", end);

  if (error) {
    console.error("Weekly arrivals error:", error);
    container.innerHTML = "<p>Unable to load weekly arrivals.</p>";
    return;
  }

  const rows = arrivals || [];

// 🫘 GET VARIETIES FOR WEEKLY ARRIVALS
const containerIds = rows.map(row => row.id);

let manifestLines = [];

if (containerIds.length > 0) {
  const { data, error: manifestError } = await supabaseClient
    .from("arrival_manifest_lines")
    .select("container_id, variety")
    .in("container_id", containerIds);

  if (manifestError) {
    console.error("Weekly manifest lines error:", manifestError);
  } else {
    manifestLines = data || [];
  }
}

// 🫘 GROUP WEEKLY ARRIVALS BY GROWER AND VARIETY
const weeklyGroups = new Map();

rows.forEach(row => {
  const varieties = [
    ...new Set(
      manifestLines
        .filter(line => line.container_id === row.id)
        .map(line => line.variety?.trim())
        .filter(Boolean)
    )
  ];

  const grower = row.grower || "Unknown Grower";

  (varieties.length ? varieties : ["Not specified"]).forEach(variety => {
    const key = JSON.stringify([grower, variety]);

    weeklyGroups.set(key, {
      grower,
      variety,
      count: (weeklyGroups.get(key)?.count || 0) + 1
    });
  });
});

const weeklySummary = [...weeklyGroups.values()];

  container.innerHTML = `
  <div class="qaPanel">
    <h3>📊 Weekly Scheduled Arrivals</h3>
    <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin:16px 0;">

  <button
    type="button"
    id="dashboardPrevWeek"
style="width:38px; height:38px; flex-shrink:0; padding:0; display:flex; align-items:center; justify-content:center; background:#f8fafc; color:#334155; border:1px solid #e2e8f0; border-radius:50%; font-size:14px; box-shadow:none; cursor:pointer;"  >
    ◀
  </button>

  <span style="font-weight:600; text-align:center; font-size:14px;">
  ${weekLabel}
</span>

  <button
    type="button"
    id="dashboardNextWeek"
style="width:38px; height:38px; flex-shrink:0; padding:0; display:flex; align-items:center; justify-content:center; background:#f8fafc; color:#334155; border:1px solid #e2e8f0; border-radius:50%; font-size:14px; box-shadow:none; cursor:pointer;"  >
    ▶
  </button>

</div>

    <!-- 🫘 WEEKLY ARRIVALS — COMPACT KPI -->
<div style="margin:16px 0 20px;">

  <div style="
    font-size:36px;
    font-weight:700;
    line-height:1.1;
    color:#0f172a;
  ">
    ${rows.length}
  </div>

  <div style="
    font-size:14px;
    color:#64748b;
    margin-top:4px;
  ">
    Scheduled Containers
  </div>

</div>

    <div style="overflow-x:auto; margin-top:16px;">
      <table style="width:100%; border-collapse:collapse;">
        <thead>
          <tr>
            <th style="text-align:left; padding:10px;">Grower</th>
            <th style="text-align:left; padding:10px;">Variety</th>
            <th style="text-align:center; padding:10px;">Containers</th>
          </tr>
        </thead>

        <tbody>
          ${
            weeklySummary.length
              ? weeklySummary.map(item => `
                  <tr>
                    <td style="padding:10px; border-top:1px solid #e2e8f0;">
                      ${item.grower}
                    </td>
                    <td style="padding:10px; border-top:1px solid #e2e8f0;">
                      ${item.variety}
                    </td>
                    <td style="padding:10px; text-align:center; border-top:1px solid #e2e8f0;">
                      ${item.count}
                    </td>
                  </tr>
                `).join("")
              : `
                <tr>
                  <td colspan="3" style="padding:16px; text-align:center; color:#64748b;">
                    No arrivals scheduled for this week.
                  </td>
                </tr>
              `
          }
        </tbody>
      </table>
    </div>
  </div>
`;

// 🫘 WEEKLY ARRIVALS — NAVIGATION

$("dashboardPrevWeek")?.addEventListener("click", () => {
  dashboardWeekOffset--;
  renderDashboardWeeklyArrivals();
});

$("dashboardNextWeek")?.addEventListener("click", () => {
  dashboardWeekOffset++;
  renderDashboardWeeklyArrivals();
});

}

// 🫘 DASHBOARD — TODAY'S ARRIVALS
async function renderDashboardTodayArrivals() {

  const container = $("dashboardTodayArrivals");
  if (!container) return;

  const today = new Date();
  const todayISO = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  const { data: arrivals, error } = await supabaseClient
  .from("arrival_containers")
  .select("id, container, grower, warehouse_eta")
  .eq("warehouse_eta", todayISO);

  if (error) {
    console.error("Dashboard arrivals error:", error);
    container.innerHTML = "<p>Unable to load today's arrivals.</p>";
    return;
  }

  const rows = arrivals || [];

// 🫘 GET VARIETIES FOR TODAY'S ARRIVALS
const containerIds = rows.map(row => row.id);

let manifestLines = [];

if (containerIds.length > 0) {
  const { data, error: manifestError } = await supabaseClient
    .from("arrival_manifest_lines")
    .select("container_id, variety")
    .in("container_id", containerIds);

  if (manifestError) {
    console.error("Dashboard manifest lines error:", manifestError);
  } else {
    manifestLines = data || [];
  }
}

// 🫘 GROUP TODAY'S ARRIVALS BY GROWER AND VARIETY
const arrivalGroups = new Map();

rows.forEach(row => {
  const varieties = [
    ...new Set(
      manifestLines
        .filter(line => line.container_id === row.id)
        .map(line => line.variety?.trim())
        .filter(Boolean)
    )
  ];

  const grower = row.grower || "Unknown Grower";

  (varieties.length ? varieties : ["Not specified"]).forEach(variety => {
    const key = JSON.stringify([grower, variety]);

    arrivalGroups.set(key, {
      grower,
      variety,
      count: (arrivalGroups.get(key)?.count || 0) + 1
    });
  });
});

const arrivalSummary = [...arrivalGroups.values()];

  container.innerHTML = `
  <div class="qaPanel">
    <h3>🚢 Today's Arrivals</h3>

    <!-- 🫘 TODAY'S ARRIVALS — COMPACT KPI -->
<div style="margin:16px 0 20px;">

  <div style="
    font-size:36px;
    font-weight:700;
    line-height:1.1;
    color:#0f172a;
  ">
    ${rows.length}
  </div>

  <div style="
    font-size:14px;
    color:#64748b;
    margin-top:4px;
  ">
    Scheduled Containers Today
  </div>

</div>

    <div style="overflow-x:auto; margin-top:16px;">
      <table style="width:100%; border-collapse:collapse;">
        <thead>
          <tr>
            <th style="text-align:left; padding:10px;">Grower</th>
            <th style="text-align:left; padding:10px;">Variety</th>
            <th style="text-align:center; padding:10px;">Containers</th>
          </tr>
        </thead>

        <tbody>
          ${
            arrivalSummary.length
              ? arrivalSummary.map(item => `
                  <tr>
                    <td style="padding:10px; border-top:1px solid #e2e8f0;">
                      ${item.grower}
                    </td>
                    <td style="padding:10px; border-top:1px solid #e2e8f0;">
                      ${item.variety}
                    </td>
                    <td style="padding:10px; text-align:center; border-top:1px solid #e2e8f0;">
                      ${item.count}
                    </td>
                  </tr>
                `).join("")
              : `
                <tr>
                  <td colspan="3" style="padding:16px; text-align:center; color:#64748b;">
                    No arrivals scheduled for today.
                  </td>
                </tr>
              `
          }
        </tbody>
      </table>
    </div>
  </div>
`;

}

function renderDashboard() {

    const inventoryCard = $("dashboardEasternInventory");

  if (inventoryCard) {
    const canViewInventory =
      typeof hasPermission === "function" &&
      hasPermission("inventory.view");

    inventoryCard.style.display = canViewInventory ? "" : "none";

    if (!canViewInventory) {
      inventoryCard.innerHTML = "";
    }
  }

  // 🫘 LOAD DASHBOARD DATA ON INITIAL OPEN
renderDashboardTodayArrivals();
renderDashboardWeeklyArrivals();

if (
  typeof hasPermission === "function" &&
  hasPermission("inventory.view")
) {
  loadFamousInventoryFromSupabase()
    .then(rows => renderDashboardEasternInventory(rows))
    .catch(error => console.error("Dashboard inventory error:", error));
}
  if ($("defectCount")) $("defectCount").textContent = defects.length;
  if ($("tolCount")) $("tolCount").textContent = docs.tolerances.length;
  if ($("specCount")) $("specCount").textContent = docs.specs.length;

  if ($("ptfSpecCount")) {
    $("ptfSpecCount").textContent = `${getSectionCount("PTF Internal")} Documents`;
  }

  if ($("retailSpecCount")) {
    $("retailSpecCount").textContent = `${getSectionCount("Retail")} Documents`;
  }

  if ($("usdaSpecCount")) {
    $("usdaSpecCount").textContent = `${getSectionCount("USDA")} Documents`;
  }
}

function options(id, values) {
  const element = $(id);
  if (!element || !element.children[0]) return;

  element.innerHTML =
    element.children[0].outerHTML +
    [...new Set(values)].filter(Boolean).sort().map(v => `<option>${v}</option>`).join("");

  element.onchange = renderDefects;
}

function renderFilters() {
  options("commodityFilter", defects.map(d => d.commodity));
  options("categoryFilter", defects.map(d => d.category));
  options("severityFilter", defects.map(d => d.severity));
}

function matchText(obj) {
  const search = $("globalSearch");
  const q = search ? search.value.toLowerCase() : "";
  return !q || JSON.stringify(obj).toLowerCase().includes(q);
}

function matchDocument(doc) {
  const search = $("globalSearch");
  const q = search ? search.value.toLowerCase().trim() : "";

  if (!q) return true;

  const text = `
    ${doc.title || ""}
    ${doc.commodity || ""}
    ${doc.customer || ""}
    ${doc.section || ""}
    ${doc.category || ""}
  `.toLowerCase();

  return q.split(" ").every(word => text.includes(word));
}

function renderDefects() {
  const defectGrid = $("defectGrid");
  if (!defectGrid) return;

  const commodityFilter = $("commodityFilter");
  const categoryFilter = $("categoryFilter");
  const severityFilter = $("severityFilter");

  const list = defects.filter(d =>
    (!commodityFilter || !commodityFilter.value || d.commodity === commodityFilter.value) &&
    (!categoryFilter || !categoryFilter.value || d.category === categoryFilter.value) &&
    (!severityFilter || !severityFilter.value || d.severity === severityFilter.value) &&
    matchText(d)
  );

  defectGrid.innerHTML = list.map((d, i) => `
    <article class="card" onclick="openDefect(${i})">
      <img src="${d.image}">
      <div class="cardBody">
        <span class="tag">${d.category}</span>
        <span class="tag ${d.severity}">${d.severity}</span>
        <h3>${d.defect}</h3>
        <p>${(d.description || "").slice(0, 95)}...</p>
      </div>
    </article>
  `).join("");
}

function openDefect(i) {
  const d = defects[i];

  const gallery = d.gallery && d.gallery.length
    ? d.gallery.map(img => `<img src="${img}" class="galleryImg">`).join("")
    : `<img src="${d.image}" class="galleryImg">`;

  $("modalContent").innerHTML = `
    <img src="${d.image}">
    <h2>${d.defect}</h2>
    <p><b>Commodity:</b> ${d.commodity}</p>
    <p><b>Category:</b> ${d.category}</p>
    <p><b>Severity:</b> ${d.severity}</p>
    <p><b>Description:</b> ${d.description}</p>
    <p><b>Recommendation:</b> ${d.recommendation}</p>
    <h3>Photo Gallery</h3>
    <div class="galleryGrid">${gallery}</div>
  `;

  $("modal").showModal();
}

window.openDailyArrivalReport = async function openDailyArrivalReport() {

  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  const todayIso = `${year}-${month}-${day}`;
  const reportDate = `${month}/${day}/${year}`;

  const { data: arrivals, error } = await supabaseClient
    .from("arrival_containers")
    .select("*")
    .eq("warehouse_eta", todayIso);

  if (error) {
    console.error("Daily report arrivals error:", error);
    alert("Unable to load today's arrivals.");
    return;
  }

  const arrivalIds = (arrivals || []).map(r => r.id);

let manifestLines = [];

if (arrivalIds.length) {
  const { data: manifestData, error: manifestError } = await supabaseClient
    .from("arrival_manifest_lines")
    .select("container_id, variety")
    .in("container_id", arrivalIds);

  if (manifestError) {
    console.error("Daily report manifest error:", manifestError);
  } else {
    manifestLines = manifestData || [];
  }
}

let notes = [];

if (arrivalIds.length) {
  const { data: notesData, error: notesError } = await supabaseClient
    .from("arrival_notes")
    .select("*")
    .in("container_id", arrivalIds)
    .order("created_at", { ascending: false });

  if (notesError) {
    console.error("Daily report notes error:", notesError);
  } else {
    notes = notesData || [];
  }
}

const warehouseGroups = {};

(arrivals || []).forEach(arrival => {
  const warehouse = String(arrival.warehouse || "").trim() || "Warehouse Not Assigned";

  if (!warehouseGroups[warehouse]) {
    warehouseGroups[warehouse] = [];
  }

  warehouseGroups[warehouse].push(arrival);
});

const getArrivalVariety = arrival => {
  const lines = manifestLines.filter(
    line => line.container_id === arrival.id
  );

  return (
    [...new Set(lines.map(line => line.variety).filter(Boolean))].join(", ") ||
    arrival.variety ||
    "-"
  );
};

const reportRows = Object.entries(warehouseGroups).map(
  ([warehouse, warehouseArrivals]) => {

    const completed = warehouseArrivals.filter(
      arrival => arrival.status === "Report Sent"
    );

    const open = warehouseArrivals.filter(
      arrival => arrival.status !== "Report Sent"
    );

    return `
      <div style="margin-top:24px;">

        <div style="
          font-size:16px;
          font-weight:700;
          padding-bottom:8px;
          border-bottom:2px solid #cbd5e1;
        ">
          📍 ${escapeHtml(warehouse)}
          · ${warehouseArrivals.length} Container${warehouseArrivals.length === 1 ? "" : "s"}
        </div>

        ${
          completed.length
            ? `
              <div style="margin-top:14px; font-weight:600;">
                ✅ Completed — Report Sent (${completed.length})
              </div>

              ${completed.map(arrival => {
                const latestNote = notes.find(
                  note => note.container_id === arrival.id
                );

                return `
                  <div style="
                    padding:10px 0;
                    border-bottom:1px solid #e5e7eb;
                  ">
                    <b>${escapeHtml(arrival.container || "-")}</b>
                    · PO ${escapeHtml(arrival.po || "-")}
                    · ${escapeHtml(arrival.grower || "-")}
                    · ${escapeHtml(arrival.commodity || "-")}
                    · ${escapeHtml(getArrivalVariety(arrival))}

                    ${
                      latestNote
                        ? `<div style="margin-top:5px;">
                            💬 ${escapeHtml(latestNote.note || "")}
                           </div>`
                        : ""
                    }
                  </div>
                `;
              }).join("")}
            `
            : ""
        }

        ${
          open.length
            ? `
              <div style="margin-top:16px; font-weight:600;">
                ⏳ Open / Follow-up (${open.length})
              </div>

              ${open.map(arrival => {
                const latestNote = notes.find(
                  note => note.container_id === arrival.id
                );

                return `
                  <div style="
                    padding:10px 0;
                    border-bottom:1px solid #e5e7eb;
                  ">
                    <b>${escapeHtml(arrival.container || "-")}</b>
                    · PO ${escapeHtml(arrival.po || "-")}
                    · ${escapeHtml(arrival.grower || "-")}
                    · ${escapeHtml(arrival.commodity || "-")}
                    · ${escapeHtml(getArrivalVariety(arrival))}

                    <div style="margin-top:5px;">
                      <b>Status:</b>
                      ${escapeHtml(arrival.status || "Pending")}
                    </div>

                    ${
                      latestNote
                        ? `<div style="margin-top:5px;">
                            💬 ${escapeHtml(latestNote.note || "")}
                           </div>`
                        : ""
                    }
                  </div>
                `;
              }).join("")}
            `
            : ""
        }

      </div>
    `;
  }
).join("");

const emailWarehouseSummary = Object.entries(warehouseGroups)
  .map(([warehouse, warehouseArrivals]) => {
    return `${warehouse} - ${warehouseArrivals.length} Container${warehouseArrivals.length === 1 ? "" : "s"}`;
  })
  .join("\n");

const reportEmailBody = Object.entries(warehouseGroups).map(
  ([warehouse, warehouseArrivals]) => {

    const completed = warehouseArrivals.filter(
      arrival => arrival.status === "Report Sent"
    );

    const open = warehouseArrivals.filter(
      arrival => arrival.status !== "Report Sent"
    );

    let text = `${warehouse} - ${warehouseArrivals.length} Container${warehouseArrivals.length === 1 ? "" : "s"}\n`;

    if (completed.length) {
      text += `\nCOMPLETED - REPORT SENT (${completed.length})\n`;

      completed.forEach(arrival => {
        text += `${arrival.container || "-"} | PO ${arrival.po || "-"} | ${arrival.grower || "-"} | ${arrival.commodity || "-"} | ${getArrivalVariety(arrival)}\n`;

        const latestNote = notes.find(
          note => note.container_id === arrival.id
        );

        if (latestNote) {
          text += `Note: ${latestNote.note}\n`;
        }
        text += "\n";
      });
    }

    if (open.length) {
      text += `\nOPEN / FOLLOW-UP (${open.length})\n`;

      open.forEach(arrival => {
        text += `${arrival.container || "-"} | PO ${arrival.po || "-"} | ${arrival.grower || "-"} | ${arrival.commodity || "-"} | ${getArrivalVariety(arrival)}\n`;
        text += `Status: ${arrival.status || "Pending"}\n`;

        const latestNote = notes.find(
          note => note.container_id === arrival.id
        );

        if (latestNote) {
          text += `Note: ${latestNote.note}\n`;
        }
      });
    }

    return text;
  }
).join("\n");

const totalCompleted = (arrivals || []).filter(
  arrival => arrival.status === "Report Sent"
).length;

const totalOpen = (arrivals || []).length - totalCompleted;

const warehouseCards = Object.entries(warehouseGroups).map(
  ([warehouse, warehouseArrivals]) => {

    const completedCount = warehouseArrivals.filter(
      arrival => arrival.status === "Report Sent"
    ).length;

    const openCount = warehouseArrivals.length - completedCount;

    return `
      <div style="
        border:1px solid #e2e8f0;
        border-radius:10px;
        padding:10px 14px;
        min-width:125px;
      ">
        <div style="
          font-size:12px;
          color:#64748b;
          font-weight:600;
        ">
          ${escapeHtml(warehouse)}
        </div>

        <div style="
          font-size:22px;
          font-weight:700;
          margin-top:2px;
        ">
          ${warehouseArrivals.length}
        </div>

        <div style="
          font-size:11px;
          color:#64748b;
          margin-top:2px;
        ">
          ${completedCount} Completed · ${openCount} Open
        </div>
      </div>
    `;
  }
).join("");

window.currentDailyReportDate = reportDate;
window.currentDailyReportWarehouseSummary = emailWarehouseSummary;
window.currentDailyReportEmailBody = reportEmailBody;

$("modalContent").innerHTML = `
  <h2>📋 QC Daily Report</h2>

  <p style="color:#64748b;">
    Warehouse ETA: ${reportDate}
    · ${arrivals.length} arrival${arrivals.length === 1 ? "" : "s"}
  </p>

  <div style="
  display:flex;
  gap:10px;
  flex-wrap:wrap;
  margin-top:16px;
">

  <div style="
    border:1px solid #e2e8f0;
    border-radius:10px;
    padding:10px 14px;
    min-width:125px;
  ">
    <div style="
      font-size:12px;
      color:#64748b;
      font-weight:600;
    ">
      TOTAL
    </div>

    <div style="
      font-size:22px;
      font-weight:700;
      margin-top:2px;
    ">
      ${arrivals.length}
    </div>

    <div style="
      font-size:11px;
      color:#64748b;
      margin-top:2px;
    ">
      ${totalCompleted} Completed · ${totalOpen} Open
    </div>
  </div>

  ${warehouseCards}

</div>

  <div style="margin-top:20px;">
    ${
      reportRows ||
      `<p style="color:#64748b;">
        No arrivals scheduled for today.
      </p>`
    }
  </div>
  <div style="margin-top:24px; text-align:right;">
  <button
    type="button"
    class="primaryBtn"
    onclick="createDailyReportEmail()">
    ✉️ Create Email
  </button>
</div>
`;

$("modal").showModal();
};

window.createDailyReportEmail = function createDailyReportEmail() {

  const subject = `QC Daily Report - ${window.currentDailyReportDate}`;

const body = `Hi Team,

Please see below today's QC inbound summary.

TODAY'S ARRIVALS
${window.currentDailyReportWarehouseSummary}

${window.currentDailyReportEmailBody}

Best regards,`;

  const mailto =
  `mailto:qualitycoordination@pacifictrellisfruit.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = mailto;
};

// 🫘 ARRIVALS — TIMELINE TIMEZONE

function formatArrivalTimelineEastern(timestamp) {

  if (!timestamp) return "";

  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    })
    .formatToParts(new Date(timestamp))
    .map(part => [part.type, part.value])
  );

  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

function parseArrivalTimelineEastern(value) {

  if (!value) return null;

  const base = Date.parse(`${value}:00Z`);

  const matches = [4, 5]
    .map(offset =>
      new Date(base + offset * 3600000)
    )
    .filter(date =>
      Number.isFinite(date.getTime()) &&
      formatArrivalTimelineEastern(date) === value
    );

  if (matches.length !== 1) {

    throw new Error(
      "Invalid or ambiguous Eastern Time. Please review the timestamp."
    );

  }

  return matches[0].toISOString();
}

function renderArrivalTimelineButton(arrivalId) {

  if (!hasPermission("arrivals.correct_timeline")) {
    return "";
  }

  return `
    <button
      type="button"
      class="secondaryBtn arrivalTimelineButton"
      title="Correct Timeline"
      aria-label="Correct Arrival Timeline"
      data-id="${escapeHtml(arrivalId)}"
      onclick="openArrivalTimeline(this.dataset.id)">
      🕒
    </button>
  `;

}

// 🫘 ARRIVALS — CORRECT TIMELINE

window.openArrivalTimeline = async function (arrivalId) {

  if (!hasPermission("arrivals.correct_timeline")) {
    return;
  }

  if (document.getElementById("arrivalTimelineDialog")) {
    return;
  }

  const originalTable = $("inboundTableBody");

  const dialog = document.createElement("dialog");

  dialog.id = "arrivalTimelineDialog";
  dialog.className = "arrivalTimelineDialog";

  dialog.innerHTML = `
    <p>Loading arrival timeline...</p>
    <button type="button" class="secondaryBtn">Close</button>
  `;

  document.body.appendChild(dialog);

  dialog.querySelector("button").onclick = () => dialog.close();

  dialog.addEventListener("close", () => dialog.remove());

  dialog.showModal();

  const { data, error } = await supabaseClient.rpc(
    "get_arrival_timeline",
    {
      p_arrival_id: arrivalId
    }
  );

  if (!dialog.isConnected) return;

  if (error) {
    dialog.close();
    alert(error.message);
    return;
  }

  const fields = [
    { key: "at_door", label: "At Door" },
    { key: "inspection_finished", label: "Inspection Finished" },
    { key: "report_sent", label: "Report Sent" }
  ];

  const initialValues = Object.fromEntries(
    fields.map(field => [
      field.key,
      formatArrivalTimelineEastern(data[field.key])
    ])
  );

  const requiresReview =
    data.requires_review ||
    data.status === "Cancelled / Diverted";

  dialog.innerHTML = `
    <div class="arrivalTimelineHeader">
      <h2>🕒 Correct Timeline</h2>
      <button type="button"
        class="secondaryBtn"
        data-timeline-close>✕</button>
    </div>

    <p>
      <strong>${escapeHtml(data.container || "-")}</strong>
      · PO ${escapeHtml(data.po || "-")}
      · ${escapeHtml(data.warehouse || "-")}
      · Door ${escapeHtml(data.door || "-")}
    </p>

    <form class="arrivalTimelineForm">

      <p class="arrivalTimelineTimezone">
        All timestamps use Eastern Time (New Jersey).
      </p>

      ${fields.map(field => `
        <label>
          ${field.label}
          <input
            type="datetime-local"
            name="${field.key}"
            value="${initialValues[field.key]}"
          >
        </label>
      `).join("")}

      <label>
        Correction Reason *
        <textarea name="reason" rows="3" required
          placeholder="Explain why the timestamp requires correction..."
        ></textarea>
      </label>

      <label>
        Evidence / Reference
        <input type="text" name="evidence"
          placeholder="Receiving email, QC report, etc.">
      </label>

      <p class="arrivalTimelineFeedback" role="status"></p>

      <div class="arrivalTimelineActions">
        <button type="button"
          class="secondaryBtn"
          data-timeline-close>
          Cancel
        </button>

        <button type="submit"
          class="primaryBtn"
          ${requiresReview ? "disabled" : ""}>
          Save Correction
        </button>
      </div>

    </form>
  `;

  const form = dialog.querySelector("form");
  const feedback = dialog.querySelector(".arrivalTimelineFeedback");
  const saveButton = form.querySelector('[type="submit"]');
  const closeButtons = dialog.querySelectorAll("[data-timeline-close]");

  let saving = false;

  if (requiresReview) {
    feedback.textContent = "This timeline requires manual review.";
  }

  closeButtons.forEach(button => {
    button.onclick = () => {
      if (!saving) dialog.close();
    };
  });

  dialog.addEventListener("cancel", event => {
    if (saving) event.preventDefault();
  });

  form.addEventListener("submit", async event => {

    event.preventDefault();

    if (saving || requiresReview) return;

    try {

      const changes = {};

      for (const field of fields) {

        const value = form.elements[field.key].value;
        const original = initialValues[field.key];

        if (!value && original) {
          throw new Error(
            "Existing timestamps cannot be cleared."
          );
        }

        changes[field.key] = value !== original
          ? parseArrivalTimelineEastern(value)
          : null;

      }

      if (!Object.values(changes).some(Boolean)) {
        throw new Error("No timestamp changes detected.");
      }

      // Confirm closing an arrival

      if (
        changes.report_sent &&
        data.status !== "Report Sent"
      ) {
        if (!confirm(
          "This correction will mark the arrival as Report Sent and move it to History. Continue?"
        )) return;
      }

      saving = true;
      saveButton.disabled = true;
      saveButton.textContent = "Saving...";
      feedback.textContent = "";

      closeButtons.forEach(button => {
        button.disabled = true;
      });

      const { error: saveError } = await supabaseClient.rpc(
        "correct_arrival_timeline",
        {
          p_arrival_id: arrivalId,
          p_expected_timeline: data,
          p_at_door: changes.at_door,
          p_inspection_finished: changes.inspection_finished,
          p_report_sent: changes.report_sent,
          p_reason: form.elements.reason.value.trim(),
          p_evidence_reference:
            form.elements.evidence.value.trim() || null
        }
      );

      if (saveError) throw saveError;

      dialog.close();

      alert("Timeline correction saved successfully.");

      if (
        originalTable &&
        $("inboundTableBody") === originalTable
      ) {
        expandedArrivalId = null;

        loadInboundArrivals({
          reuseManifest: true
        });
      }

    } catch (error) {

      feedback.textContent =
        error.message || "Unable to save correction.";

    } finally {

      saving = false;

      if (dialog.isConnected) {
        saveButton.disabled = false;
        saveButton.textContent = "Save Correction";

        closeButtons.forEach(button => {
          button.disabled = false;
        });
      }

    }

  });

};

window.openArrivalNotes = async function openArrivalNotes(containerId) {

  const { data: arrival, error: arrivalError } = await supabaseClient
    .from("arrival_containers")
    .select("id, container, po")
    .eq("id", containerId)
    .single();

  if (arrivalError) {
    console.error("Arrival lookup error:", arrivalError);
    alert("Unable to load arrival information.");
    return;
  }

  const { data: notes, error: notesError } = await supabaseClient
    .from("arrival_notes")
    .select("*")
    .eq("container_id", containerId)
    .order("created_at", { ascending: false });

  if (notesError) {
    console.error("Arrival notes error:", notesError);
    alert("Unable to load arrival notes.");
    return;
  }

  $("modalContent").innerHTML = `
    <h2>💬 Arrival Notes</h2>

    <p>
      <b>Container:</b> ${escapeHtml(arrival.container || "-")}
      <br>
      <b>PO:</b> ${escapeHtml(arrival.po || "-")}
    </p>

    <div style="margin-top:20px;">
      <textarea
        id="arrivalNoteText"
        rows="4"
        placeholder="Write an operational note..."
        style="width:100%; resize:vertical;"
      ></textarea>

      <button
        class="primaryBtn"
        style="margin-top:10px;"
        onclick="saveArrivalNote('${containerId}')">
        Save Note
      </button>
    </div>

    <div style="margin-top:24px;">
      <h3>Note History</h3>

      ${
        notes?.length
          ? notes.map(note => `
              <div style="
                padding:12px 0;
                border-bottom:1px solid #e5e7eb;
              ">
                <div style="font-size:13px; color:#64748b;">
                  ${new Date(note.created_at).toLocaleString()}
                  · ${escapeHtml(note.created_by || "Unknown user")}
                </div>

                <div style="margin-top:5px;">
                  ${escapeHtml(note.note)}
                </div>
              </div>
            `).join("")
          : `<p style="color:#64748b;">No arrival notes yet.</p>`
      }
    </div>
  `;

  $("modal").showModal();
};

window.saveArrivalNote = async function saveArrivalNote(containerId) {

  const input = $("arrivalNoteText");
  const noteText = String(input?.value || "").trim();

  if (!noteText) {
    alert("Please enter a note.");
    return;
  }

  const {
    data: { user },
    error: userError
  } = await supabaseClient.auth.getUser();

  if (userError) {
    console.error("Unable to read authenticated user:", userError);
  }

  const createdBy = user?.email || "Unknown user";

  const { error } = await supabaseClient
    .from("arrival_notes")
    .insert({
      container_id: containerId,
      note: noteText,
      created_by: createdBy
    });

  if (error) {
    console.error("Arrival note save error:", error);
    alert("Unable to save arrival note.");
    return;
  }

  await openArrivalNotes(containerId);
};

function getCommodityIcon(commodity) {
  const group = getCommodityGroup(commodity);

  if (group === "Stone Fruit") return "🍑";
  if (group === "Citrus") return "🍊";
  if (group === "Grapes") return "🍇";

  return "";
}

function docCard(d) {
  const updated = d.created_at
    ? new Date(d.created_at).toLocaleDateString()
    : "N/A";

  return `
    <article class="card" onclick="window.open('${d.file_url}','_blank')">
      <div class="cardBody">
        <span class="tag">${d.status || "Active"}</span>
        <h3>${d.title}</h3>
        <p>${getCommodityIcon(d.commodity)} ${d.commodity || ""}</p>
        ${d.customer ? `<p>${d.customer}</p>` : ""}
        <p style="font-size:12px;color:#64748b;">Updated ${updated}</p>
      </div>
    </article>
  `;
}

function renderDocs() {
  if ($("toleranceGrid")) {
    $("toleranceGrid").innerHTML =
      docs.tolerances.filter(matchDocument).map(docCard).join("");
  }

  const latestDoc = getLatestDocument();

  if ($("latestDocumentCard")) {
    if (latestDoc) {
      $("latestDocumentCard").innerHTML = `
        <div class="latestDoc">
          <h3>Latest Upload</h3>
          <p><strong>${latestDoc.title}</strong></p>
          <p>${getCommodityIcon(latestDoc.commodity)} ${latestDoc.commodity || ""}</p>
          <p style="font-size:12px;color:#64748b;">
            Updated ${new Date(latestDoc.created_at).toLocaleDateString()}
          </p>
        </div>
      `;
    } else {
      $("latestDocumentCard").innerHTML = "";
    }
  }

  const search = $("globalSearch");
  const searchActive = search ? search.value.trim() !== "" : false;

  const mainCards = $("specMainCards");
  if (mainCards) mainCards.style.display = searchActive ? "none" : "grid";

  const sectionTitle = $("specSectionTitle");
  const latestCard = $("latestDocumentCard");

  if (sectionTitle) sectionTitle.style.display = searchActive ? "none" : "block";
  if (latestCard) latestCard.style.display = searchActive ? "none" : "block";

  let specsToShow = [];

  if (searchActive) {
    specsToShow = docs.specs.filter(matchDocument);
  } else {
    specsToShow = docs.specs.filter(d => {
      const sameSection = currentSpecSection
        ? d.section === currentSpecSection
        : false;

      const sameCommodity = currentSpecCommodity
        ? getCommodityGroup(d.commodity) === currentSpecCommodity
        : false;

      return sameSection && sameCommodity;
    });
  }

  if ($("specGrid")) {
    $("specGrid").innerHTML = searchActive
      ? renderSpecSearchResults(specsToShow)
      : currentSpecSection
        ? renderSpecDocuments(specsToShow)
        : `<p style="color:#64748b;">Select a specification section.</p>`;
  }

  const sopGrid = $("sopGrid");

  if (sopGrid) {
    const sopList = currentSopSection
      ? docs.sops.filter(d =>
          d.section === currentSopSection &&
          matchDocument(d)
        )
      : [];

    sopGrid.innerHTML = currentSopSection
      ? sopList.length
        ? sopList.map(docCard).join("")
        : `<p style="color:#64748b;">No SOPs found for ${currentSopSection}.</p>`
      : `<p style="color:#64748b;">Select an SOP section.</p>`;
  }
}
function renderSpecSearchResults(list) {
  if (!list.length) {
    return `<p style="color:#64748b;">No specification results found.</p>`;
  }

  return `
    <div style="grid-column:1/-1;">
      <h2>Search Results (${list.length})</h2>
    </div>
    ${list.map(docCard).join("")}
  `;
}

function showSpecSection(section) {
  currentSpecSection = section;
  currentSpecCommodity = "";

  $("specSectionTitle").innerHTML = `
    <h2>${section}</h2>

    <div class="cards">
      <article class="stat" onclick="showSpecCommodity('Stone Fruit')">
        <b>🍑 Stone Fruit</b>
        <span>${getCommodityCount(section, "Stone Fruit")} Documents</span>
      </article>

      <article class="stat" onclick="showSpecCommodity('Citrus')">
        <b>🍊 Citrus</b>
        <span>${getCommodityCount(section, "Citrus")} Documents</span>
      </article>

      <article class="stat" onclick="showSpecCommodity('Grapes')">
        <b>🍇 Grapes</b>
        <span>${getCommodityCount(section, "Grapes")} Documents</span>
      </article>
    </div>
  `;

  renderDocs();
}

function showSpecCommodity(commodity) {
  currentSpecCommodity = commodity;
  renderDocs();
}

function renderSpecDocuments(list) {
  if (!currentSpecCommodity) {
    return `<p style="color:#64748b;">Select a commodity group.</p>`;
  }

  if (!list.length) {
    return `<p style="color:#64748b;">No documents found for ${currentSpecCommodity}.</p>`;
  }

  return `
    <div style="grid-column:1/-1;">
      <h2>${currentSpecCommodity}</h2>
    </div>
    ${list.map(docCard).join("")}
  `;
}

function getCommodityGroup(commodity) {
  const value = (commodity || "").toLowerCase();

  if (
    value.includes("cherries") ||
    value.includes("apricots") ||
    value.includes("peaches") ||
    value.includes("nectarines") ||
    value.includes("plums") ||
    value.includes("pears") ||
    value.includes("stone")
  ) {
    return "Stone Fruit";
  }

  if (
    value.includes("citrus") ||
    value.includes("mandarins") ||
    value.includes("oranges") ||
    value.includes("lemons")
  ) {
    return "Citrus";
  }

  if (value.includes("grapes")) {
    return "Grapes";
  }

  return commodity || "Other";
}

function getSectionCount(section) {
  return docs.specs.filter(d => d.section === section).length;
}

function getCommodityCount(section, commodityGroup) {
  return docs.specs.filter(d =>
    d.section === section &&
    getCommodityGroup(d.commodity) === commodityGroup
  ).length;
}

function getLatestDocument() {
  if (!docs.specs.length) return null;

  return [...docs.specs].sort((a, b) =>
    new Date(b.created_at) - new Date(a.created_at)
  )[0];
}

async function lookupBarcode() {
  const q = $("barcodeInput").value.trim();

  if (!q) {
    alert("Please enter a UPC or GTIN");
    return;
  }

  const qClean = q.replace(/\D/g, "");

  let { data, error } = await supabaseClient
    .from("barcodes")
    .select("*")
    .ilike("upc", `%${qClean}%`)
    .limit(1);

  if (!error && (!data || data.length === 0)) {
    const gtinResult = await supabaseClient
      .from("barcodes")
      .select("*")
      .ilike("gtin", `%${qClean}%`)
      .limit(1);

    data = gtinResult.data;
    error = gtinResult.error;
  }

  if (error) {
    console.error(error);

    $("barcodeResult").innerHTML = `
      <h3>Database Error</h3>
      <p>${error.message}</p>
    `;
    return;
  }

  const r = data?.[0];

    $("barcodeResult").innerHTML = r
    ? `
      <div class="barcodeProductCard">

        <div class="barcodeProductHeader">
          <span class="barcodeStatus">✓ Match Found</span>
        </div>

        <h4>🍇 Product Information</h4>

<div class="barcodeProductGrid">
  ${[
    ["Commodity", r.commodity],
    ["Variety", r.variety],
    ["Label", r.label],
    ["Program", r.program],
    ["Pack Style", r.pack_style],
    ["COO", r.coo]
  ].map(([label]) => `
    <div class="barcodeField">
      <span class="barcodeFieldLabel">${label}</span>
      <span class="barcodeFieldValue"></span>
    </div>
  `).join("")}
</div>

<h4>🔎 Barcode Information</h4>

<div class="barcodeProductGrid">
  ${[
    ["UPC", r.upc],
    ["GTIN", r.gtin]
  ].map(([label]) => `
    <div class="barcodeField">
      <span class="barcodeFieldLabel">${label}</span>
      <span class="barcodeFieldValue"></span>
    </div>
  `).join("")}
</div>

<details class="barcodeAdditionalDetails">
  <summary>＋ Additional Details</summary>

  <div class="barcodeProductGrid">
    ${[
      ["PLU", r.plu],
      ["Traceability", r.traceability_sticker],
      ["SSN East", r.ssn_east],
      ["SSN West", r.ssn_west],
      ["Item Number", r.item_number]
    ].map(([label]) => `
      <div class="barcodeField">
        <span class="barcodeFieldLabel">${label}</span>
        <span class="barcodeFieldValue"></span>
      </div>
    `).join("")}
  </div>
</details>
      </div>
    `
    : `
      <div class="barcodeProductCard">
        <h3>No Match Found</h3>
        <p>This UPC / GTIN does not exist in the Label Database.</p>
      </div>
    `;

  if (r) {
    const values = [
  // Product Information
  r.commodity,
  r.variety,
  r.label,
  r.program,
  r.pack_style,
  r.coo,

  // Barcode Information
  r.upc,
  r.gtin,

  // Additional Details
  r.plu,
  r.traceability_sticker,
  r.ssn_east,
  r.ssn_west,
  r.item_number
];

    document.querySelectorAll(
      "#barcodeResult .barcodeFieldValue"
    ).forEach((element, index) => {
      element.textContent = values[index] || "-";
    });
  }
}

async function uploadDocument() {
  const title = $("docTitle").value.trim();
  const documentType = $("docType").value;
  const section = $("docSection").value;
  const commodity = $("docCommodity").value.trim();
  const customer = $("docCustomer").value.trim();
  const file = $("docFile").files[0];

  if (!title || !file) {
    alert("Please enter a title and select a file.");
    return;
  }

  const filePath = `${Date.now()}-${file.name}`;

  const { error: uploadError } = await supabaseClient.storage
    .from("documents")
    .upload(filePath, file);

  if (uploadError) {
    alert("Upload error: " + uploadError.message);
    return;
  }

  const { data: publicUrlData } = supabaseClient.storage
    .from("documents")
    .getPublicUrl(filePath);

  const fileUrl = publicUrlData.publicUrl;

  const { error: insertError } = await supabaseClient
    .from("documents")
    .insert({
      title: title,
      document_type: documentType,
      category: documentType,
      section: section,
      commodity: commodity,
      customer: customer,
      status: "Active",
      file_url: fileUrl,
      uploaded_by: "romy"
    });

  if (insertError) {
    alert("Database error: " + insertError.message);
    return;
  }

  alert("Document uploaded successfully!");

  $("docTitle").value = "";
  $("docCommodity").value = "";
  $("docCustomer").value = "";
  $("docFile").value = "";

  await load();
}

async function importBarcodeExcel() {
  const file = $("barcodeExcelFile").files[0];
  const resultBox = $("barcodeImportResult");

  if (!file) {
    alert("Please select an Excel or CSV file.");
    return;
  }

  resultBox.innerHTML = "Reading file...";

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, {
  defval: "",
  range: 1
});

  if (!rows.length) {
    resultBox.innerHTML = "No rows found in this file.";
    return;
  }

  const cleanRows = rows.map(row => ({
    commodity: String(row.commodity || "").trim(),
    program: String(row.program || "").trim(),
    variety: String(row.variety || "").trim(),
    label: String(row.label || "").trim(),
    upc: String(row.upc || "").trim(),
    gtin: String(row.gtin || "").trim(),
    pack_style: String(row.pack_style || "").trim(),
    plu: String(row.plu || "").trim(),
    coo: String(row.coo || "").trim(),
    ssn_east: String(row.ssn_east || "").trim(),
    ssn_west: String(row.ssn_west || "").trim(),
    traceability_sticker: String(row.traceability_sticker || "").trim(),
    item_number: String(row.item_number || "").trim(),
    status: "Active",
    uploaded_by: "romy"
  })).filter(row => row.upc || row.gtin);

  const { data: existingData, error: existingError } = await supabaseClient
    .from("barcodes")
    .select("upc, gtin");

  if (existingError) {
    resultBox.innerHTML = "Error checking existing records: " + existingError.message;
    return;
  }

  const existingKeys = new Set();

  existingData.forEach(row => {
    if (row.upc) existingKeys.add("upc:" + row.upc);
    if (row.gtin) existingKeys.add("gtin:" + row.gtin);
  });

  const newRows = cleanRows.filter(row => {
    const upcExists = row.upc && existingKeys.has("upc:" + row.upc);
    const gtinExists = row.gtin && existingKeys.has("gtin:" + row.gtin);
    return !upcExists && !gtinExists;
  });

  if (!newRows.length) {
    resultBox.innerHTML = `
      <b>No new records imported.</b><br>
      All UPC / GTIN records already exist.
    `;
    return;
  }

  const { error: insertError } = await supabaseClient
    .from("barcodes")
    .insert(newRows);

  if (insertError) {
    resultBox.innerHTML = "Import error: " + insertError.message;
    return;
  }

  resultBox.innerHTML = `
    <b>Import completed!</b><br>
    Rows in file: ${rows.length}<br>
    New records imported: ${newRows.length}<br>
    Skipped duplicates: ${cleanRows.length - newRows.length}
  `;
}

async function uploadCommodityImage() {
  const commodity = $("commodityImageSelect").value;
  const file = $("commodityImageFile").files[0];
  const resultBox = $("commodityImageResult");

  if (!file) {
    alert("Please select an image.");
    return;
  }

  resultBox.innerHTML = "Uploading image...";

  const filePath = `${commodity}-${Date.now()}-${file.name}`;

  const { error: uploadError } = await supabaseClient.storage
    .from("commodity-images")
    .upload(filePath, file);

  if (uploadError) {
    resultBox.innerHTML = "Upload error: " + uploadError.message;
    return;
  }

  const { data: publicUrlData } = supabaseClient.storage
    .from("commodity-images")
    .getPublicUrl(filePath);

  const imageUrl = publicUrlData.publicUrl;

  const { data: updatedRows, error: updateError } = await supabaseClient
    .from("commodities")
    .update({ image_url: imageUrl })
    .eq("name", commodity)
    .select();

  if (updateError) {
    resultBox.innerHTML = "Database error: " + updateError.message;
    return;
  }

  if (!updatedRows || updatedRows.length === 0) {
    resultBox.innerHTML = `No commodity found with name: ${commodity}`;
    return;
  }

  resultBox.innerHTML = `
    <b>Image uploaded successfully!</b><br>
    ${commodity} updated.
  `;
}
function renderQCLibrary() {
  const grid = $("qcLibraryCommodityGrid");
  if (!grid) return;

  grid.innerHTML = commodities.map(c => `
    <article class="commodityCard" onclick="openQCLibraryCommodity('${c.name}')">
      ${
        c.image_url
          ? `<img src="${c.image_url}" alt="${c.name}">`
          : `<div class="commodityPlaceholder">${c.name}</div>`
      }

      <div class="commodityBody">
        <h3>${c.name}</h3>
        <p>Quality Standards & Defects</p>
      </div>
    </article>
  `).join("");
}

function openQCLibraryCommodity(commodity) {
  currentQCLibraryCommodity = commodity;

  $("qcLibraryHome").style.display = "none";
  $("qcLibraryDetail").style.display = "block";
  $("qcCommodityTitle").textContent = commodity;

  if ($("qcSectionTitle")) $("qcSectionTitle").innerHTML = "";
  if ($("qcPhotoGrid")) $("qcPhotoGrid").innerHTML = "";
}

function backToQCLibrary() {
  $("qcLibraryDetail").style.display = "none";
  $("qcLibraryHome").style.display = "block";

  currentQCLibraryCommodity = "";

  if ($("qcSectionTitle")) $("qcSectionTitle").innerHTML = "";
  if ($("qcPhotoGrid")) $("qcPhotoGrid").innerHTML = "";
}

function openQCLibraryPhotoViewer(photo) {

  const previous = document.getElementById("qcLibraryPhotoViewer");

  if (previous) previous.remove();

  const viewer = document.createElement("dialog");

  viewer.id = "qcLibraryPhotoViewer";
  viewer.className = "qcLibraryPhotoViewer";

  viewer.innerHTML = `
    <div class="qcPhotoViewerHeader">

      <h2>${escapeHtml(photo.defect_name)}</h2>

      <div class="qcPhotoViewerControls">

        <button type="button"
          class="qcPhotoZoomOut"
          aria-label="Zoom out"
          disabled>
          −
        </button>

        <button type="button"
          class="qcPhotoZoomReset"
          aria-label="Reset zoom"
          title="Fit image">
          100%
        </button>

        <button type="button"
          class="qcPhotoZoomIn"
          aria-label="Zoom in">
          +
        </button>

        <button type="button"
          class="qcPhotoViewerClose"
          aria-label="Close image viewer">
          ✕
        </button>

      </div>

    </div>

    <div class="qcPhotoViewerContent">

      <img
        src="${escapeHtml(photo.image_url)}"
        alt="${escapeHtml(photo.defect_name)}"
      >

    </div>

    ${photo.notes ? `
      <div class="qcPhotoViewerNotes">
        ${escapeHtml(photo.notes)}
      </div>
    ` : ""}
  `;

  document.body.appendChild(viewer);

  // 🫘 QC LIBRARY — IMAGE ZOOM

  const content = viewer.querySelector(".qcPhotoViewerContent");
  const image = content.querySelector("img");

  const zoomIn = viewer.querySelector(".qcPhotoZoomIn");
  const zoomOut = viewer.querySelector(".qcPhotoZoomOut");
  const zoomReset = viewer.querySelector(".qcPhotoZoomReset");

  let zoom = 100;
  let baseWidth = 0;

  function updateZoom(newZoom) {

    if (!image.complete || !image.naturalWidth) return;

    if (zoom === 100) {
      baseWidth = image.getBoundingClientRect().width;
    }

    zoom = Math.max(100, Math.min(300, newZoom));

    if (zoom === 100) {

      image.removeAttribute("style");
      content.removeAttribute("style");

      content.scrollTop = 0;
      content.scrollLeft = 0;

    } else {

      content.style.display = "block";
      content.style.overflow = "auto";
      content.style.maxHeight = "76vh";

      image.style.display = "block";
      image.style.margin = "0 auto";
      image.style.maxWidth = "none";
      image.style.maxHeight = "none";
      image.style.height = "auto";

      image.style.width =
        `${baseWidth * zoom / 100}px`;

    }

    zoomReset.textContent = `${zoom}%`;

    zoomOut.disabled = zoom === 100;
    zoomIn.disabled = zoom === 300;

  }

  zoomIn.addEventListener("click", () => {
    updateZoom(zoom + 25);
  });

  zoomOut.addEventListener("click", () => {
    updateZoom(zoom - 25);
  });

  zoomReset.addEventListener("click", () => {
    updateZoom(100);
  });

  viewer.querySelector(".qcPhotoViewerClose")
    .addEventListener("click", () => {
      viewer.close();
    });

  viewer.addEventListener("close", () => {
    viewer.remove();
  });

  viewer.showModal();

}

async function openQCLibrarySection(section) {

  // 🫘 QC LIBRARY — ACTIVE SECTION

  document.querySelectorAll(".qcLibrarySectionBtn")
    .forEach(button => {

      const isActive =
        button.dataset.qcSection === section;

      button.classList.toggle("is-active", isActive);

      button.setAttribute(
        "aria-pressed",
        String(isActive)
      );

    });

  $("qcSectionTitle").innerHTML = `<h3>${section}</h3>`;

  const { data, error } = await supabaseClient
    .from("qc_library_photos")
    .select("*")
    .eq("commodity", currentQCLibraryCommodity)
    .eq("section", section)
    .eq("status", "Active")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    $("qcPhotoGrid").innerHTML =
      `<p style="color:#991b1b;">Error loading photos.</p>`;
    return;
  }

  if (!data.length) {
    $("qcPhotoGrid").innerHTML =
      `<p style="color:#64748b;">No photos found for ${section}.</p>`;
    return;
  }

  $("qcPhotoGrid").innerHTML = data.map((photo, index) => `

  <article class="qcLibraryPhotoCard">

    <button
      type="button"
      class="qcLibraryPhotoPreview"
      data-photo-index="${index}"
      aria-label="Enlarge ${escapeHtml(photo.defect_name)}">

      <img
        src="${escapeHtml(photo.image_url)}"
        alt="${escapeHtml(photo.defect_name)}"
        loading="lazy"
      >

      <span class="qcPhotoZoomBadge">
        🔍 View image
      </span>

    </button>

    <div class="qcLibraryPhotoBody">

      <h3>${escapeHtml(photo.defect_name)}</h3>

      ${photo.notes ? `
        <p>${escapeHtml(photo.notes)}</p>
      ` : ""}

    </div>

  </article>

`).join("");

$("qcPhotoGrid")
  .querySelectorAll(".qcLibraryPhotoPreview")
  .forEach(button => {

    button.addEventListener("click", () => {

      const photo = data[Number(button.dataset.photoIndex)];

      if (photo) {
        openQCLibraryPhotoViewer(photo);
      }

    });

  });
}

function showSopSection(section) {
  currentSopSection = section;
  $("sopSectionTitle").innerHTML = `<h2>${section}</h2>`;
  renderDocs();
}

async function uploadQCLibraryPhoto() {
  const commodity = $("libraryPhotoCommodity").value;
  const section = $("libraryPhotoSection").value;
  const defectName = $("libraryPhotoDefectName").value.trim();
  const notes = $("libraryPhotoNotes").value.trim();
  const file = $("libraryPhotoFile").files[0];
  const resultBox = $("libraryPhotoResult");

  if (!commodity || !section || !defectName || !file) {
    alert("Please complete commodity, section, defect/topic name, and image.");
    return;
  }

  resultBox.innerHTML = "Uploading QC photo...";

  const safeName = defectName.replace(/[^a-z0-9]/gi, "-").toLowerCase();
  const safeFileName = file.name.replace(/[^a-z0-9.]/gi, "-").toLowerCase();
  const filePath = `${commodity}/${section}/${safeName}-${Date.now()}-${safeFileName}`;

  const { error: uploadError } = await supabaseClient.storage
    .from("qc-library-photos")
    .upload(filePath, file);

  if (uploadError) {
    resultBox.innerHTML = "Upload error: " + uploadError.message;
    return;
  }

  const { data: publicUrlData } = supabaseClient.storage
    .from("qc-library-photos")
    .getPublicUrl(filePath);

  const imageUrl = publicUrlData.publicUrl;

  const { error: insertError } = await supabaseClient
    .from("qc_library_photos")
    .insert({
      commodity: commodity,
      section: section,
      defect_name: defectName,
      image_url: imageUrl,
      notes: notes,
      status: "Active"
    });

  if (insertError) {
    resultBox.innerHTML = "Database error: " + insertError.message;
    return;
  }

  resultBox.innerHTML = `
    <b>QC photo uploaded successfully!</b><br>
    ${commodity} → ${section} → ${defectName}
  `;

  $("libraryPhotoDefectName").value = "";
  $("libraryPhotoNotes").value = "";
  $("libraryPhotoFile").value = "";
}

function formatExcelDate(value) {
  if (!value) return "";

  const numberValue = Number(value);

  if (!isNaN(numberValue) && numberValue > 30000) {
    const date = XLSX.SSF.parse_date_code(numberValue);
    if (!date) return String(value);

    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    const year = String(date.y).slice(-2);
    return `${date.d}-${months[date.m - 1]}-${year}`;
  }

  return String(value).trim();
}

function getExcelValue(row, possibleNames) {
  const keys = Object.keys(row);

  for (const name of possibleNames) {
    const foundKey = keys.find(k =>
      k.trim().toUpperCase() === name.trim().toUpperCase()
    );

    if (foundKey) return row[foundKey];
  }

  return "";
}

async function importQARejectionsExcel() {
  const file = $("qaRejectionsFile").files[0];
  const resultBox = $("qaRejectionsResult");

  if (!file) {
    alert("Please select an Excel file.");
    return;
  }

  resultBox.innerHTML = "Reading file...";

  const buffer = await file.arrayBuffer();

  const workbook = XLSX.read(buffer, {
    type: "array"
  });

  const sheet = workbook.Sheets[workbook.SheetNames[0]];

  const rows = XLSX.utils.sheet_to_json(sheet, {
    defval: ""
  });

  if (!rows.length) {
    resultBox.innerHTML = "No rows found.";
    return;
  }

  const records = rows.map(row => ({
    return_date: formatExcelDate(getExcelValue(row, ["RETURN DATE", "RETURN_DATE", "DATE"])),

    loc: String(getExcelValue(row, ["LOC", "LOCATION"]) || "").trim(),

    order_number: String(getExcelValue(row, ["ORDER#", "ORDER", "ORDER NUMBER"]) || "").trim(),

    type: String(getExcelValue(row, ["TYPE"]) || "").trim(),

    reason: String(getExcelValue(row, ["REASON", "REJECTION REASON"]) || "").trim(),

    po_wo: String(getExcelValue(row, ["WO/PO", "PO/WO", "PO", "WO", "PO WO"]) || "").trim(),

    lot: String(getExcelValue(row, ["LOT", "LOT#"]) || "").trim(),

    customer: String(getExcelValue(row, ["CUSTOMER", "CUSTOMER NAME"]) || "").trim(),

    dc: String(getExcelValue(row, ["DC"]) || "").trim(),

    commodity: String(getExcelValue(row, ["COMMODITY", "COMODITY"]) || "").trim(),

    variety: String(getExcelValue(row, ["VARIETY"]) || "").trim(),

    size: String(getExcelValue(row, ["SIZE"]) || "").trim(),

    grower: String(getExcelValue(row, ["GROWER", "PRODUCER", "PRODUCTOR"]) || "").trim(),

    ship_date: formatExcelDate(getExcelValue(row, ["SHIP DATE", "SHIP_DATE"])),

    qty_cases: Number(getExcelValue(row, ["QTY CASES", "QTY", "CASES", "QTY_CASES"]) || 0),

    qc_comments: String(getExcelValue(row, ["QC COMMENTS", "COMMENTS"]) || "").trim(),

    score: String(getExcelValue(row, ["SCORE", "GRADE"]) || "").trim(),

    source: String(getExcelValue(row, ["TYPE"]) || "").toUpperCase().includes("QA")
      ? "QA"
      : "REPACK",

    status: "Open"
  }));
console.log("Excel rows:", rows.length);
console.log("Records generated:", records.length);
console.log(records.slice(0, 10));

  const { error } = await supabaseClient
    .from("qa_rejections")
    .insert(records);

  if (error) {
    console.error(error);
    resultBox.innerHTML = "Import error: " + error.message;
    return;
  }

  resultBox.innerHTML = `
    <b>${records.length} records imported successfully.</b>
  `;

  $("qaRejectionsFile").value = "";

  await loadQARejections();

  if ($("qaModuleContent")) {
    openQAModule("records");
  }
}

/* QA MANAGEMENT */

async function loadQARejections() {
  const { data, error } = await supabaseClient
    .from("qa_rejections")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("QA rejections error:", error);
    qaRejections = [];
    return;
  }

  qaRejections = data || [];
}

function openQAModule(module) {
  const container = $("qaModuleContent");
  if (!container) return;

  if (module === "dashboard") {
    renderQARejectionDashboard();
  }

  if (module === "records") {
    renderQARejectionRecords();
  }

  if (module === "entry") {
    renderQAEntryForm();
  }
}

function renderQARejectionDashboard() {
  const container = $("qaModuleContent");

  const currentYear = new Date().getFullYear();

  const currentYearData = qaRejections.filter(r =>
    getRecordYear(r) === currentYear
  );

  const totalRejections = currentYearData.length;
  const totalCases = sumBy(currentYearData, "qty_cases");

  const casesWithProtection = sumBy(
    currentYearData.filter(r =>
      !String(r.return_date || "").toLowerCase().includes("no return")
    ),
    "qty_cases"
  );

  const growerSummary = getGrowerSummaryByCommodity(currentYearData);

  container.innerHTML = `
    <div class="qaToolbar">
      <button class="secondaryBtn" onclick="openQAModule('records')">
        View Records
      </button>

      <button class="secondaryBtn" onclick="openQAModule('entry')">
        Enter Data
      </button>
    </div>

    <section class="qaPanel">
      <div class="qaPanelHeader">
        <div>
          <h2>Rejection Dashboard</h2>
          <p>Monthly rejection trends by commodity, variety, and grower.</p>
        </div>
      </div>

      <div class="qaKpiGrid">
        <article class="stat">
          <b>${totalRejections}</b>
          <span>Total Rejections ${currentYear}</span>
        </article>

        <article class="stat">
          <b>${totalCases.toLocaleString()}</b>
          <span>Total Cases Rejected ${currentYear}</span>
        </article>

        <article class="stat">
          <b>${casesWithProtection.toLocaleString()}</b>
          <span>Cases with Protection ${currentYear}</span>
        </article>

        <article class="stat summaryCard">
          <h4 class="summaryTitle">Active Growers by Commodity</h4>
          <span>${growerSummary}</span>
        </article>
      </div>

      <div class="qaFilters">
        <select id="qaDashMonthFilter" multiple>
          <option value="">All Months</option>
          ${monthOptions(currentYearData)}
        </select>

        <select id="qaDashCommodityFilter" multiple>
          <option value="">All Commodities</option>
          ${optionList(uniqueValues(currentYearData, "commodity"))}
        </select>

        <select id="qaDashVarietyFilter" multiple>
          <option value="">All Varieties</option>
          ${optionList(uniqueValues(currentYearData, "variety"))}
        </select>

        <select id="qaDashGrowerFilter" multiple>
          <option value="">All Growers</option>
          ${optionList(uniqueValues(currentYearData, "grower"))}
        </select>

        <select id="qaDashLotFilter" multiple>
          <option value="">All Lots</option>
          ${optionList(uniqueValues(currentYearData, "lot"))}
        </select>
      </div>

      <div class="qaChartGrid">
        <div class="qaChartBox">
          <h3>Rejections by Month</h3>
          <div id="qaChartMonth"></div>
        </div>

        <div class="qaChartBox">
          <h3>Rejected Cases by Commodity</h3>
          <div id="qaChartCommodity"></div>
        </div>

        <div class="qaChartBox">
          <h3>Rejected Cases by Variety</h3>
          <canvas id="qaChartVariety"></canvas>
        </div>

        <div class="qaChartBox">
          <h3>Rejected Cases by Grower</h3>
          <canvas id="qaChartGrower"></canvas>
        </div>
      </div>

      <div class="qaChartBox">
  <h3>Rejection Reasons</h3>
  <div id="qaChartReason"></div>
</div>

      <div id="qaDashboardDetail"></div>
    </section>
  `;

  [
    "qaDashMonthFilter",
    "qaDashCommodityFilter",
    "qaDashVarietyFilter",
    "qaDashGrowerFilter",
    "qaDashLotFilter"
  ].forEach(id => {
    const el = $(id);
    if (el) el.onchange = updateQADashboardCharts;
  });

  updateQADashboardCharts();
}

function updateQADashboardCharts() {
  const currentYear = new Date().getFullYear();

  const filtered = getFilteredQAData({
    year: currentYear,
    months: getSelectedValues("qaDashMonthFilter"),
    commodities: getSelectedValues("qaDashCommodityFilter"),
    varieties: getSelectedValues("qaDashVarietyFilter"),
    growers: getSelectedValues("qaDashGrowerFilter"),
    lots: getSelectedValues("qaDashLotFilter")
  });


renderBarList("qaChartMonth", groupByMonth(filtered));
renderBarList("qaChartCommodity", groupSum(filtered, "commodity", "qty_cases"));

renderHorizontalChart(
  "qaChartVariety",
  groupSum(filtered, "variety", "qty_cases"),
  "Rejected Cases"
);

renderHorizontalChart(
  "qaChartGrower",
  groupSum(filtered, "grower", "qty_cases"),
  "Rejected Cases"
);

const validReasons = filtered.filter(r => {
  const reason = String(r.reason || "").trim();
  return reason && reason !== "-" && reason.toLowerCase() !== "empty";
});

renderBarList(
  "qaChartReason",
  groupCount(validReasons, "reason")
);

  const hasFilters =
    getSelectedValues("qaDashMonthFilter").length ||
    getSelectedValues("qaDashCommodityFilter").length ||
    getSelectedValues("qaDashVarietyFilter").length ||
    getSelectedValues("qaDashGrowerFilter").length ||
    getSelectedValues("qaDashLotFilter").length;

  const detail = $("qaDashboardDetail");
  if (!detail) return;

  if (!hasFilters) {
    detail.innerHTML = "";
    return;
  }

  if (!filtered.length) {
    detail.innerHTML = `<p style="margin-top:18px;">No records found for the selected filters.</p>`;
    return;
  }

  detail.innerHTML = `
    <h3 style="margin-top:24px;">Detail</h3>
    ${qaSimpleDetailTable(filtered.slice(0, 10))}
  `;
}
function renderQARejectionRecords() {
  const container = $("qaModuleContent");

  container.innerHTML = `
    <section class="qaPanel">
      <div class="qaPanelHeader">
        <div>
          <h2>Rejection Records</h2>
          <p>Review complete rejection data, rankings, filters, and export tools.</p>
        </div>

        <button class="primaryBtn" onclick="openQAModule('entry')">
          Enter Rejection Data
        </button>
      </div>

      <div class="qaFilters">
        <input id="qaRecordSearch" placeholder="Search records..." />

        <select id="qaRecordMonthFilter">
          <option value="">All Months</option>
          ${monthOptions(qaRejections)}
        </select>

        <select id="qaRecordCommodityFilter">
          <option value="">All Commodities</option>
          ${optionList(uniqueValues(qaRejections, "commodity"))}
        </select>

        <select id="qaRecordVarietyFilter">
          <option value="">All Varieties</option>
          ${optionList(uniqueValues(qaRejections, "variety"))}
        </select>

        <select id="qaRecordGrowerFilter">
          <option value="">All Growers</option>
          ${optionList(uniqueValues(qaRejections, "grower"))}
        </select>

        <select id="qaRecordCustomerFilter">
          <option value="">All Customers</option>
          ${optionList(uniqueValues(qaRejections, "customer"))}
        </select>
      </div>

      <div class="qaRankingGrid">
        <div class="qaRankingCard">
          <h3>Risky Customers</h3>
          <div id="qaRiskyCustomers"></div>
        </div>

        <div class="qaRankingCard">
          <h3>Most Rejected Varieties</h3>
          <div id="qaRejectedVarieties"></div>
        </div>

        <div class="qaRankingCard">
          <h3>Growers with More Rejections</h3>
          <div id="qaRejectedGrowers"></div>
        </div>
      </div>

      <div id="qaRecordsTable"></div>
    </section>
  `;

  [
    "qaRecordSearch",
    "qaRecordMonthFilter",
    "qaRecordCommodityFilter",
    "qaRecordVarietyFilter",
    "qaRecordGrowerFilter",
    "qaRecordCustomerFilter"
  ].forEach(id => {
    const el = $(id);
    if (el) el.oninput = updateQARecordsTable;
    if (el) el.onchange = updateQARecordsTable;
  });

  updateQARecordsTable();
}

function updateQARecordsTable() {
  const filtered = getFilteredQAData({
    search: $("qaRecordSearch")?.value || "",
    month: $("qaRecordMonthFilter")?.value || "",
    commodity: $("qaRecordCommodityFilter")?.value || "",
    variety: $("qaRecordVarietyFilter")?.value || "",
    grower: $("qaRecordGrowerFilter")?.value || "",
    customer: $("qaRecordCustomerFilter")?.value || ""
  });

  renderRanking("qaRiskyCustomers", groupSum(filtered, "customer", "qty_cases"));
  renderRanking("qaRejectedVarieties", groupSum(filtered, "variety", "qty_cases"));
  renderRanking("qaRejectedGrowers", groupSum(filtered, "grower", "qty_cases"));

  const table = $("qaRecordsTable");

  if (!table) return;

  if (!filtered.length) {
    table.innerHTML = `<p style="margin-top:18px;">No rejection records found.</p>`;
    return;
  }

  table.innerHTML = `
    <div class="qaTableWrap">
      <table class="qaTable">
        <thead>
          <tr>
            <th>RETURN DATE</th>
            <th>LOC</th>
            <th>ORDER#</th>
            <th>PO/WO</th>
            <th>LOT</th>
            <th>CUSTOMER</th>
            <th>COMMODITY</th>
            <th>VARIETY</th>
            <th>GROWER</th>
            <th>QTY CASES</th>
            <th>REASON</th>
            <th>SCORE</th>
          </tr>
        </thead>

        <tbody>
          ${filtered.map(r => `
            <tr>
              <td>${r.return_date || "-"}</td>
              <td>${r.loc || "-"}</td>
              <td>${r.order_number || "-"}</td>
              <td>${r.po_wo || "-"}</td>
              <td>${lotSummary}</td>
              <td>${r.customer || "-"}</td>
              <td>${commoditySummary}</td>
              <td>${varietySummary}</td>
              <td>${r.grower || "-"}</td>
              <td>${Number(r.qty_cases || 0).toLocaleString()}</td>
              <td>${r.reason || "-"}</td>
              <td>${r.score || "-"}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderQAEntryForm() {
  const container = $("qaModuleContent");

  container.innerHTML = `
    <section class="qaPanel">
      <div class="qaPanelHeader">
        <div>
          <h2>New Rejection Record</h2>
          <p>Create and save a new rejection record.</p>
        </div>

        <button class="secondaryBtn" onclick="openQAModule('records')">
  Records
</button>
      </div>

      <form id="qaEntryForm" class="qaForm">
        <input id="qaEntryReturnDate" placeholder="Return Date" />
        <input id="qaEntryLoc" placeholder="LOC" />

        <input id="qaEntryOrder" placeholder="Order#" />
        <input id="qaEntryPoWo" placeholder="PO/WO" />

        <input id="qaEntryLot" placeholder="Lot" />
        <input id="qaEntryCustomer" placeholder="Customer" />

        <input id="qaEntryCommodity" placeholder="Commodity" />
        <input id="qaEntryVariety" placeholder="Variety" />

        <input id="qaEntryGrower" placeholder="Grower" />
        <input id="qaEntryQtyCases" type="number" placeholder="Qty Cases" />

        <input id="qaEntryScore" placeholder="Score" />

        <textarea id="qaEntryReason" class="full" placeholder="Reason"></textarea>

        <button type="submit" class="primaryBtn full">
  Create Rejection
</button>
      </form>

      <div id="qaEntryResult" style="margin-top:16px;"></div>
    </section>
  `;

  $("qaEntryForm").onsubmit = saveQAEntryRecord;
}

async function saveQAEntryRecord(event) {
  event.preventDefault();

  const record = {
    return_date: $("qaEntryReturnDate").value.trim(),
    loc: $("qaEntryLoc").value.trim(),
    order_number: $("qaEntryOrder").value.trim(),
    po_wo: $("qaEntryPoWo").value.trim(),
    lot: $("qaEntryLot").value.trim(),
    customer: $("qaEntryCustomer").value.trim(),
    commodity: $("qaEntryCommodity").value.trim(),
    variety: $("qaEntryVariety").value.trim(),
    grower: $("qaEntryGrower").value.trim(),
    qty_cases: Number($("qaEntryQtyCases").value || 0),
    score: $("qaEntryScore").value.trim(),
    reason: $("qaEntryReason").value.trim(),
    source: "MANUAL",
    status: "Open"
  };

  const { error } = await supabaseClient
    .from("qa_rejections")
    .insert(record);

  if (error) {
    $("qaEntryResult").innerHTML = `<p style="color:#991b1b;">${error.message}</p>`;
    return;
  }

  $("qaEntryResult").innerHTML = `<p style="color:#166534;"><b>Record saved successfully.</b></p>`;
  $("qaEntryForm").reset();

  await loadQARejections();
}

/* QA HELPERS */

function getSelectedValues(id) {
  const el = $(id);
  if (!el) return [];

  return [...el.selectedOptions]
    .map(o => o.value)
    .filter(v => v !== "");
}

function uniqueValues(list, key) {
  return [...new Set(
    list.map(item => item[key]).filter(Boolean)
  )].sort();
}

function optionList(values) {
  return values.map(v => `<option value="${v}">${v}</option>`).join("");
}

function sumBy(list, key) {
  return list.reduce((sum, item) => {
    const value = String(item[key] || "")
      .replace(/,/g, "")
      .trim();

    return sum + (Number(value) || 0);
  }, 0);
}

function topValue(list, key) {
  const grouped = groupCount(list, key);
  const first = grouped[0];
  return first ? first.label : "";
}

function monthOptions(list) {
  const monthOrder = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const months = [...new Set(
    list.map(r => getRecordMonth(r)).filter(m => m && m !== "Unknown")
  )];

  return months
    .sort((a, b) => monthOrder.indexOf(a) - monthOrder.indexOf(b))
    .map(month => `<option value="${month}">${month}</option>`)
    .join("");
}

function getFilteredQAData(filters = {}) {
  return qaRejections.filter(r => {
    const text = JSON.stringify(r).toLowerCase();

    return (
      (!filters.search || text.includes(filters.search.toLowerCase())) &&

      (!filters.year || getRecordYear(r) === filters.year) &&

      (!filters.month || getRecordMonth(r) === filters.month) &&

      (!filters.months?.length ||
        filters.months.includes(getRecordMonth(r))) &&

      (!filters.commodity || r.commodity === filters.commodity) &&

      (!filters.commodities?.length ||
        filters.commodities.includes(r.commodity)) &&

      (!filters.variety || r.variety === filters.variety) &&

      (!filters.varieties?.length ||
        filters.varieties.includes(r.variety)) &&

      (!filters.grower || r.grower === filters.grower) &&

      (!filters.growers?.length ||
        filters.growers.includes(r.grower)) &&

      (!filters.customer || r.customer === filters.customer) &&

      (!filters.lots?.length ||
        filters.lots.includes(r.lot))
    );
  });
}

function groupCount(list, key) {
  const map = {};

  list.forEach(item => {
    const label = item[key] || "Unknown";
    map[label] = (map[label] || 0) + 1;
  });

  return Object.entries(map)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
}

function groupSum(list, key, sumKey) {
  const map = {};

  list.forEach(item => {
    const label = item[key] || "Unknown";
    map[label] = (map[label] || 0) + (Number(item[sumKey]) || 0);
  });

  return Object.entries(map)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);
}

function groupByMonth(list) {
  const monthOrder = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const map = {};

  list.forEach(item => {
    const label = getRecordMonth(item);
    map[label] = (map[label] || 0) + 1;
  });

  return Object.entries(map)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => monthOrder.indexOf(a.label) - monthOrder.indexOf(b.label));
}

function renderRanking(id, items) {
  const el = $(id);
  if (!el) return;

  if (!items.length) {
    el.innerHTML = `<p>No data.</p>`;
    return;
  }

  el.innerHTML = items.map((item, index) => `
    <p style="margin:8px 0;">
      <b>${index + 1}. ${item.label}</b><br>
      <span>${Number(item.value).toLocaleString()} cases</span>
    </p>
  `).join("");
}

function renderBarList(id, items) {
  const el = $(id);
  if (!el) return;

  if (!items.length) {
    el.innerHTML = `<p>No data.</p>`;
    return;
  }

  const max = Math.max(...items.map(i => i.value));

  el.innerHTML = items.map(item => {
    const width = max ? Math.max((item.value / max) * 100, 5) : 0;

    return `
      <div style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;gap:10px;font-size:13px;">
          <span>${item.label}</span>
          <b>${item.value}</b>
        </div>
        <div style="height:10px;background:#e5e7eb;border-radius:999px;overflow:hidden;margin-top:5px;">
          <div style="height:100%;width:${width}%;background:var(--primary);border-radius:999px;"></div>
        </div>
      </div>
    `;
  }).join("");
}

let commodityChart;

function renderCommodityChart(data) {
  const canvas = document.getElementById("qaChartCommodity");
  if (!canvas) return;
canvas.style.height = "250px";
canvas.height = 250;

  if (commodityChart) {
    commodityChart.destroy();
  }

  commodityChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels: data.map(x => x.label),
      datasets: [{
        data: data.map(x => x.value),
        backgroundColor: "#d4a017",
        borderRadius: 8
      }]
    },
    options: {
      indexAxis: "y",
      responsive: true,
maintainAspectRatio: false,
resizeDelay: 200,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        x: {
          beginAtZero: true
        }
      }
    }
  });
}

const qaCharts = {};

function renderHorizontalChart(canvasId, data, label) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || typeof Chart === "undefined") return;

  if (qaCharts[canvasId]) {
    qaCharts[canvasId].destroy();
  }

  const total = data.reduce((sum, x) => sum + x.value, 0);

  qaCharts[canvasId] = new Chart(canvas, {
    type: "bar",
    data: {
      labels: data.map(x => {
        const pct = total ? ((x.value / total) * 100).toFixed(1) : "0.0";
        return `${x.label} (${pct}%)`;
      }),
      datasets: [{
        label: label,
        data: data.map(x => x.value),
        backgroundColor: "#d4a017",
        borderRadius: 8,
        barThickness: 18
      }]
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(ctx) {
              const pct = total ? ((ctx.raw / total) * 100).toFixed(1) : "0.0";
              return Number(ctx.raw).toLocaleString() + " cases (" + pct + "%)";
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true
        },
        y: {
          grid: {
            display: false
          }
        }
      }
    }
  });
}

function qaSimpleDetailTable(list) {
  return `
    <div class="qaTableWrap">
      <table class="qaTable">
        <thead>
          <tr>
            <th>RETURN DATE</th>
            <th>LOT</th>
            <th>PO/WO</th>
            <th>VARIETY</th>
            <th>GROWER</th>
            <th>QTY CASES</th>
            <th>REASON</th>
          </tr>
        </thead>

        <tbody>
          ${list.map(r => `
            <tr>
              <td>${r.return_date || "-"}</td>
              <td>${r.lot || "-"}</td>
              <td>${r.po_wo || "-"}</td>
              <td>${r.variety || "-"}</td>
              <td>${r.grower || "-"}</td>
              <td>${Number(r.qty_cases || 0).toLocaleString()}</td>
              <td>${r.reason || "-"}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function getRecordYear(record) {
  const raw = String(
    record.ship_date ||
    record.return_date ||
    record.created_at ||
    ""
  ).trim();

  const match = raw.match(/(\d{4})$/);

  if (match) {
    return Number(match[1]);
  }

  return null;
}

function getRecordMonth(record) {
  const raw = String(
    record.ship_date ||
    record.return_date ||
    record.created_at ||
    ""
  ).trim();

  const parts = raw.split("-");

  if (parts.length >= 2) {
    const monthNum = Number(parts[0]);

    const months = [
      "January","February","March","April","May","June",
      "July","August","September","October","November","December"
    ];

    return months[monthNum - 1] || "Unknown";
  }

  return "Unknown";
}

function getGrowerSummaryByCommodity(list) {
  const map = {};

  list.forEach(r => {
    const commodity = r.commodity || "Unknown";
    const grower = r.grower || "";

    if (!grower) return;

    if (!map[commodity]) map[commodity] = new Set();
    map[commodity].add(grower);
  });

  const rows = Object.entries(map)
    .map(([commodity, growers]) => ({
      commodity,
      count: growers.size
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  if (!rows.length) return "-";

  return rows
    .map(r => `${r.commodity}: ${r.count} growers`)
    .join("<br>");
}

function extractOriginFromProductName(value) {
  const text = String(value || "").trim();

  const knownOrigins = [
    "South Africa",
    "United States",
    "New Zealand",
    "Chile",
    "Peru",
    "Brazil",
    "Mexico",
    "Uruguay",
    "Spain",
    "Morocco",
    "Argentina",
    "Australia",
    "Italy",
    "Greece"
  ];

  return knownOrigins.find(origin =>
    text.toLowerCase().endsWith(origin.toLowerCase())
  ) || "";
}

async function importManifestExcel() {
    if (currentUserRole === "QC Lead") {
    alert("You do not have permission to import manifests.");
    return;
  }
  const file = $("manifestFile")?.files[0];

  if (!file) {
    alert("Please select a manifest file.");
    return;
  }

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];

  const rows = XLSX.utils.sheet_to_json(sheet, {
  defval: ""
});

console.log("NEW Manifest Rows:", rows);
console.log("NEW Manifest Headers:", Object.keys(rows[0] || {}));
console.log("NEW First Manifest Row:", rows[0]);

 console.log("Manifest file:", file.name);

const firstRow = rows[0] || {};

const po = String(firstRow.lotid || "").trim();
const grower = String(firstRow.growerid || "").trim();
const container = String(firstRow.poolid || "").trim();

const receiveDate = formatExcelDate(firstRow.receivedate || "");
const eta = receiveDate;

const vessel = "";

function extractOriginFromProductName(value) {
  const text = String(value || "").trim();

  const knownOrigins = [
    "Chile",
    "Peru",
    "Uruguay",
    "Brazil",
    "South Africa",
    "Mexico",
    "United States",
    "Argentina",
    "Spain",
    "Italy",
    "Egypt",
    "Morocco",
    "India"
  ];

  return knownOrigins.find(origin =>
    text.toLowerCase().endsWith(origin.toLowerCase())
  ) || "";
}

const records = rows
  .filter(row =>
    row.tagid &&
    String(row.tagid).trim() !== ""
  )
  .map(row => ({
    eta,
    po,
    grower,
    container,
    vessel,

    pallet_number: String(row.tagid || "").trim(),

    lot: String(row.gs1lot || row.entryno || "").trim(),
    receiving_entry: String(row.entryno || "").trim(),

    commodity: String(row.commodity || "").trim(),
    variety: String(row.variety || "").trim(),

    pack_style:
      String(
        row.styleiddescription ||
        row.styleid ||
        ""
      ).trim(),

    size: String(row.packid || "").trim(),

    label: String(row.label || "").trim(),

    boxes: Number(row.recvqnt || 0),

    subgrower: String(row.subgrower || "").trim(),

    pack_date: formatExcelDate(row.packdate || ""),

    receive_date: formatExcelDate(row.receivedate || ""),

    warehouse_name: String(row.warehousename || "").trim(),

    product_name: String(row.productname || "").trim(),

    origin: extractOriginFromProductName(row.productname),

    condition: String(row.condition || "").trim(),

    lot_source: "famous",

    recorder_code: "",
    temp_rec_loc: "",

    ptf_code: ""
  }));

console.log("Records:", records);
console.log("Total Records:", records.length);
console.table(records.slice(0, 10));
console.table(records.slice(0, 10).map(r => ({
  pallet: r.pallet_number,
  lot: r.lot
})));

const validation = {
  totalRows: rows.length,
  totalRecords: records.length,
  po,
  container,
  grower,
  eta,
  commodities: [...new Set(records.map(r => r.commodity).filter(Boolean))],
  varieties: [...new Set(records.map(r => r.variety).filter(Boolean))],
  pallets: [...new Set(records.map(r => r.pallet_number).filter(Boolean))].length,
  totalCases: records.reduce((sum, r) => sum + (Number(r.boxes) || 0), 0)
};

console.log("MANIFEST VALIDATION:", validation);

if (!po || !container || !records.length) {
  console.error("Manifest validation failed:", validation);
  alert("Manifest validation failed. Check console.");
  return;
}

const saved = await saveManifestToDatabase({
  eta,
  po,
  grower,
  vessel,
  container,
  records
});

if (!saved) return;

await loadInboundArrivals();

alert("Manifest saved successfully.");
}

async function saveManifestToDatabase(data) {
  const fileName = $("manifestFile")?.files[0]?.name || "";
  const palletNumbers = [...new Set(
  data.records
    .map(r => String(r.pallet_number || "").trim())
    .filter(Boolean)
)];

  let containerRow = null;

// 🫘 MANIFEST — PO REASSIGNMENT DETECTOR

const { data: activeContainerMatches, error: conflictCheckError } =
  await supabaseClient
    .from("arrival_containers")
    .select("id, container, po, status, active, data_type, manifest_name")
    .eq("container", data.container)
    .eq("active", true);

if (conflictCheckError) {
  console.error("Manifest conflict check failed:", conflictCheckError);
  alert("Unable to validate existing container records.");
  return false;
}

const manifestPOConflicts = (activeContainerMatches || [])
  .filter(existing =>
    String(existing.po || "").trim().split("-")[0] !==
    String(data.po || "").trim().split("-")[0]
  );

// 🫘 MANIFEST — BLOCK POSSIBLE PO REASSIGNMENT

if (manifestPOConflicts.length > 0) {
// 🫘 MANIFEST — INCOMING SHIPMENT SUMMARY

const incomingManifestSummary = {

  container: data.container,

  po: data.po,

  grower: data.grower,

  lots: [...new Set(
    data.records
      .map(r => String(r.lot || "").trim())
      .filter(Boolean)
  )],

  pallets: new Set(
    data.records
      .map(r => String(r.pallet_number || "").trim())
      .filter(Boolean)
  ).size,

  boxes: data.records.reduce(
    (sum, r) => sum + (Number(r.boxes) || 0),
    0
  )

};

console.log(
  "🫘 MANIFEST — INCOMING SHIPMENT:",
  incomingManifestSummary
);

// 🫘 MANIFEST — EXISTING SHIPMENT SUMMARY

const { data: existingManifestLines, error: manifestLookupError } =
  await supabaseClient
    .from("arrival_manifest_lines")
    .select("container_id, pallet_number, lot, boxes, grower")
    .in(
      "container_id",
      manifestPOConflicts.map(r => r.id)
    );

if (manifestLookupError) {
  console.error("Existing manifest lookup failed:", manifestLookupError);
  alert("Unable to compare existing manifest.");
  return false;
}

const existingManifestSummaries = manifestPOConflicts.map(arrival => {

  const lines = (existingManifestLines || [])
    .filter(r => r.container_id === arrival.id);

  return {

    arrivalId: arrival.id,

    container: arrival.container,

    po: arrival.po,

    manifestName: arrival.manifest_name,

    growers: [...new Set(
      lines.map(r => r.grower).filter(Boolean)
    )],

    lots: [...new Set(
      lines.map(r => r.lot).filter(Boolean)
    )],

    pallets: new Set(
      lines.map(r => r.pallet_number).filter(Boolean)
    ).size,

    boxes: lines.reduce(
      (sum, r) => sum + (Number(r.boxes) || 0),
      0
    )

  };

});

console.log(
  "🫘 MANIFEST — EXISTING SHIPMENTS:",
  existingManifestSummaries
);

// 🫘 MANIFEST — PALLET IDENTITY COMPARISON

const incomingPallets = new Set(
  data.records
    .map(r => String(r.pallet_number || "").trim())
    .filter(Boolean)
);

const manifestComparisons = existingManifestSummaries.map(summary => {

  const existingPallets = new Set(
    (existingManifestLines || [])
      .filter(r => r.container_id === summary.arrivalId)
      .map(r => String(r.pallet_number || "").trim())
      .filter(Boolean)
  );

  const matchingPallets = [...incomingPallets]
    .filter(p => existingPallets.has(p));

  const newPallets = [...incomingPallets]
    .filter(p => !existingPallets.has(p));

  const missingPallets = [...existingPallets]
    .filter(p => !incomingPallets.has(p));

  return {
    ...summary,

    matchingPallets: matchingPallets.length,

    newPallets: newPallets.length,

    missingPallets: missingPallets.length,

    exactPalletMatch:
      existingPallets.size > 0 &&
      newPallets.length === 0 &&
      missingPallets.length === 0
  };

});

console.table(manifestComparisons);

// 🫘 MANIFEST — CONFLICT REVIEW TABLE

const conflictReviewRows = manifestComparisons.map(existing => [

  { field: "Container", current: existing.container,
    incoming: incomingManifestSummary.container },

  { field: "PO", current: existing.po,
    incoming: incomingManifestSummary.po },

  { field: "Grower", current: existing.growers.join(", ") || "Unknown",
    incoming: incomingManifestSummary.grower },

  { field: "GS1 Lot", current: existing.lots.join(", ") || "Unknown",
    incoming: incomingManifestSummary.lots.join(", ") },

  { field: "Pallets", current: existing.pallets,
    incoming: incomingManifestSummary.pallets },

  { field: "Total Boxes", current: existing.boxes,
    incoming: incomingManifestSummary.boxes },

  { field: "Matching Pallets", current: existing.matchingPallets,
    incoming: incomingManifestSummary.pallets },

  { field: "Manifest", current: existing.manifestName || "Not uploaded",
    incoming: fileName }

]);

console.log(
  "🫘 MANIFEST — CONFLICT REVIEW:",
  conflictReviewRows
);

// 🫘 MANIFEST — PO REASSIGNMENT MODAL

document.getElementById("modalContent").innerHTML = `

  <h2>⚠️ PO Reassignment Detected</h2>

  <p style="color:#64748b; margin-bottom:20px;">
    The incoming manifest contains a different PO for an
    existing container. Please review the shipment information
    before proceeding.
  </p>

  ${conflictReviewRows.map(rows => `

    <div class="qaTableWrap" style="margin-bottom:20px;">

      <table class="qaTable" style="width:100%;">

        <thead>
          <tr>
            <th>Information</th>
            <th>Existing Arrival</th>
            <th>Incoming Manifest</th>
          </tr>
        </thead>

        <tbody>

          ${rows.map(row => `
            <tr style="${row.field === "PO"
              ? "background:#fef3c7;font-weight:600;"
              : ""}">

              <td>${escapeHtml(String(row.field))}</td>

              <td>${escapeHtml(String(row.current ?? "—"))}</td>

              <td>${escapeHtml(String(row.incoming ?? "—"))}</td>

            </tr>
          `).join("")}

        </tbody>

      </table>

    </div>

  `).join("")}

  <div style="
    background:#eff6ff;
    padding:14px;
    border-radius:8px;
    color:#1e40af;
    font-size:13px;">

    No changes have been applied.
    Review the information before authorizing a PO correction.

  </div>

<div style="
  display:flex;
  flex-wrap:wrap;
  justify-content:flex-end;
  gap:10px;
  margin-top:24px;">

  <button
    type="button"
    class="secondaryBtn"
    id="manifestCancelImportBtn">
    Cancel Import
  </button>

  <button
    type="button"
    class="secondaryBtn"
    id="manifestCorrectPOBtn">
    ✏️ Correct Entered PO
  </button>

  ${hasPermission("arrivals.reassign_po") &&
    manifestPOConflicts.length === 1 ? `

    <button
      type="button"
      class="primaryBtn"
      id="manifestConfirmPOBtn">
      Confirm PO Change & Import
    </button>

  ` : ""}

</div>

`;

document.getElementById("modal").showModal();

// 🫘 MANIFEST — CANCEL IMPORT ACTION

document.getElementById("manifestCancelImportBtn")
  ?.addEventListener("click", () => {

    document.getElementById("modal").close();

    console.log(
      "🫘 MANIFEST — IMPORT CANCELLED:",
      data.container
    );

  });

  // 🫘 MANIFEST — CORRECT ENTERED PO

document.getElementById("manifestCorrectPOBtn")
  ?.addEventListener("click", async () => {

    const correctedPO = prompt(
      "Enter the correct PO number:",
      String(data.po || "")
    );

    if (correctedPO === null) return;

    const normalizedPO = correctedPO.trim();

    if (!/^[0-9]+$/.test(normalizedPO)) {

      alert("Please enter a valid PO number.");

      return;
    }

    // 🫘 MANIFEST — PREPARE CORRECTED DATA

if (normalizedPO === String(data.po || "").trim()) {
  alert("The PO number has not changed.");
  return;
}

const correctedData = {
  ...data,
  po: normalizedPO
};

console.log("🫘 MANIFEST — CORRECTED PO:", {
  container: correctedData.container,
  previousPO: data.po,
  correctedPO: correctedData.po
});

// 🫘 MANIFEST — CONFIRM PO REASSIGNMENT

document.getElementById("manifestConfirmPOBtn")
  ?.addEventListener("click", () => {

    if (!hasPermission("arrivals.reassign_po")) {
      alert("You do not have permission to reassign PO numbers.");
      return;
    }

    if (manifestPOConflicts.length !== 1) {
      alert("Unable to identify a unique arrival for reassignment.");
      return;
    }

    const existingArrival = manifestPOConflicts[0];

    // 🫘 MANIFEST — VALIDATE INCOMING PALLETS

const palletNumbers = data.records.map(record =>
  String(record.pallet_number || "").trim()
);

if (!palletNumbers.length || palletNumbers.some(p => !p)) {

  alert(
    "The incoming manifest contains missing pallet numbers."
  );

  return;
}

if (new Set(palletNumbers).size !== palletNumbers.length) {

  alert(
    "The incoming manifest contains repeated pallet numbers. " +
    "Please review the manifest before confirming the PO change."
  );

  return;
}

const invalidBoxes = data.records.some(record =>
  record.boxes == null ||
  String(record.boxes).trim() === "" ||
  !Number.isSafeInteger(Number(record.boxes)) ||
  Number(record.boxes) <= 0
);

if (invalidBoxes) {

  alert(
    "The incoming manifest contains invalid box quantities."
  );

  return;
}

    // 🫘 MANIFEST — REASSIGNMENT PAYLOAD

const reassignmentData = {

  arrivalId: existingArrival.id,

  container: data.container,

  previousPO: existingArrival.po,

  newPO: data.po,

  manifestName: fileName,

  manifestHeader: {
    grower: data.grower,
    vessel: data.vessel,
    eta: data.eta
  },

  manifestRecords: data.records.map(record => ({
    ...record
  }))

};

    console.log(
      "🫘 MANIFEST — PO REASSIGNMENT PREVIEW:",
      reassignmentData
    );

  });

// 🫘 MANIFEST — REVALIDATE CORRECTED PO

// 🫘 MANIFEST — PROTECTED CORRECTED IMPORT

const reviewModal = document.getElementById("modal");

const actionButtons = reviewModal.querySelectorAll(
  "#manifestCorrectPOBtn, #manifestConfirmPOBtn, #manifestCancelImportBtn"
);

actionButtons.forEach(button => {
  button.disabled = true;
});

try {

  reviewModal.close();

  const saved = await saveManifestToDatabase(correctedData);

  if (!saved) return;

  await loadInboundArrivals();

  alert("Manifest saved successfully with corrected PO.");

} catch (error) {

  console.error("Corrected manifest import failed:", error);

  alert("Unable to complete the corrected manifest import.");

} finally {

  actionButtons.forEach(button => {
    button.disabled = false;
  });

}

  });

  const currentPOs = manifestPOConflicts
    .map(r => r.po)
    .join(" / ");

  console.warn("🫘 MANIFEST — PO REASSIGNMENT:", {
    container: data.container,
    currentPOs,
    newPO: data.po
  });

  return false;
}

const { data: existingContainer, error: findContainerError } =
  await supabaseClient
    .from("arrival_containers")
    .select("*")
    .eq("container", data.container)
.in("po", [
  String(data.po || "").trim(),
  `${String(data.po || "").trim()}-${String(data.container || "").trim().slice(-4)}`
])
.maybeSingle();

if (findContainerError) {
  console.error("Container Lookup Error:", findContainerError);
  alert("Container lookup error: " + findContainerError.message);
  return false;
}

if (existingContainer) {

  const { data: updatedContainer, error: updateContainerError } =
    await supabaseClient
      .from("arrival_containers")
      .update({
        arrival_key: `${String(data.po || "").trim()}-${String(data.container || "").trim().toUpperCase()}`,
        po: data.po,
        lot: [...new Set(data.records.map(r => r.lot).filter(Boolean))].join(", "),
        grower: data.grower,
        origin: data.records.find(r => r.origin)?.origin || "",
        commodity: [...new Set(
          data.records.map(r => r.commodity).filter(Boolean)
        )].join(", "),
        manifest_name: fileName,
        last_manifest_import: new Date().toISOString()
      })
      .eq("id", existingContainer.id)
      .select()
      .single();

  if (updateContainerError) {
    console.error("Container Update Error:", updateContainerError);
    alert("Container update error: " + updateContainerError.message);
    return false;
  }

  containerRow = updatedContainer;

} else {

  const { data: newContainer, error: insertContainerError } =
    await supabaseClient
      .from("arrival_containers")
      .insert({
        arrival_key: `${String(data.po || "").trim()}-${String(data.container || "").trim().toUpperCase()}`,
        eta: data.eta,
        po: data.po,
        lot: [...new Set(data.records.map(r => r.lot).filter(Boolean))].join(", "),
        grower: data.grower,
        vessel: data.vessel,
        container: data.container,
        commodity: [...new Set(
          data.records.map(r => r.commodity).filter(Boolean)
        )].join(", "),
        recorder_status: "Unknown",
        manifest_name: fileName,
        status: "Pending",
        last_manifest_import: new Date().toISOString(),
        origin: data.records.find(r => r.origin)?.origin || "",
        priority: "",
        active: true,
        notes: ""
      })
      .select()
      .single();

  if (insertContainerError) {
    console.error("Container Insert Error:", insertContainerError);
    alert("Container save error: " + insertContainerError.message);
    return false;
  }

  containerRow = newContainer;
}

const { data: existingPallets, error: checkError } =
  await supabaseClient
    .from("arrival_manifest_lines")
    .select("container_id, pallet_number")
    .eq("container_id", containerRow.id)
    .in("pallet_number", palletNumbers);

if (checkError) {
  console.error("Pallet Lookup Error:", checkError);
  alert("Error checking existing pallets: " + checkError.message);
  return false;
}

 const existingForThisContainer = new Set(
  (existingPallets || [])
    .map(p => String(p.pallet_number || "").trim())
);

const newLines = [];
const updateLines = [];

data.records.forEach(r => {

  const palletNumber = String(r.pallet_number || "").trim();

  const lineData = {
    container_id: containerRow.id,
    po: data.po,
    pallet_number: palletNumber,

    lot: String(r.lot || "").trim(),
    receiving_entry: String(r.receiving_entry || "").trim(),

    grower: data.grower,
    commodity: r.commodity,
    variety: r.variety,
    size: r.size,
    pack_style: r.pack_style,
    boxes: Number(r.boxes || 0),
    subgrower: r.subgrower,
    pack_date: formatExcelDate(r.pack_date),

    label: r.label || "",
    ptf_code: r.ptf_code || "",

    recorder_code: r.recorder_code || "",
    temp_rec_loc: r.temp_rec_loc || "",

    vessel: data.vessel,

    receive_date: r.receive_date || "",
    warehouse_name: r.warehouse_name || "",
    product_name: r.product_name || "",
    origin: r.origin || "",
    condition: r.condition || ""
  };

  if (existingForThisContainer.has(palletNumber)) {
    updateLines.push(lineData);
  } else {

    newLines.push({
      ...lineData,
      lot_source: "famous"
    });
  }
});

for (const line of updateLines) {

  const { error: updateError } =
    await supabaseClient
      .from("arrival_manifest_lines")
      .update({
        po: line.po,
        ...(line.receiving_entry ? {
  receiving_entry: line.receiving_entry
} : {}),
        ...(line.lot && String(line.lot).trim() ? {
  lot: String(line.lot).trim(),
  lot_source: "famous"
} : {}),
        grower: line.grower,
        commodity: line.commodity,
        variety: line.variety,
        size: line.size,
        pack_style: line.pack_style,
        boxes: line.boxes,
        subgrower: line.subgrower,
        pack_date: line.pack_date,
        label: line.label,
        ptf_code: line.ptf_code,
        recorder_code: line.recorder_code,
        temp_rec_loc: line.temp_rec_loc,
        vessel: line.vessel,
        receive_date: line.receive_date,
        warehouse_name: line.warehouse_name,
        product_name: line.product_name,
        origin: line.origin,
        condition: line.condition
      })
      .eq("container_id", containerRow.id)
      .eq("pallet_number", line.pallet_number);

  if (updateError) {
    console.error(
      "Manifest pallet update error:",
      line.pallet_number,
      updateError
    );

    alert(
      `Error updating pallet ${line.pallet_number}: ` +
      updateError.message
    );

    return false;
  }
}

if (newLines.length) {

  const { error: insertLinesError } =
    await supabaseClient
      .from("arrival_manifest_lines")
      .insert(newLines);

  if (insertLinesError) {
    console.error("Manifest Lines Insert Error:", insertLinesError);

    alert(
      "Manifest lines save error: " +
      insertLinesError.message
    );

    return false;
  }
}

 console.log("Manifest saved:", {
  container: containerRow.container,
  totalLines: data.records.length,
  newPallets: newLines.length,
  updatedPallets: updateLines.length
});

return true;
}

function renderInboundPreview(records) {
  const tbody = $("inboundTableBody");

  console.log("TBODY:", tbody);
  console.log("Records received:", records.length);

  if (!tbody || !records.length) return;

  const first = records[0];

  const totalBoxes = records.reduce((sum, r) => {
    return sum + (Number(r.boxes) || 0);
  }, 0);

  const commodities = [...new Set(records.map(r => r.commodity).filter(Boolean))].join(", ");
  const varieties = [...new Set(records.map(r => r.variety).filter(Boolean))].join(", ");

  tbody.innerHTML = records.map(r => `
  <tr>
    <td>${r.eta || "-"}</td>
    <td>${r.container || "-"}</td>
    <td>${r.po || "-"}</td>
    <td>${r.lot || "-"}</td>
    <td>${r.grower || "-"}</td>
    <td>${r.commodity || "-"}</td>
    <td>${r.variety || "-"}</td>
    <td>${r.origin || "-"}</td>
    <td>
      <select>
        <option value="">Select Status</option>
        <option>🟢 At Door</option>
        <option>🟡 Sampling</option>
        <option>✅ Inspection Finished</option>
        <option>📧 Report Sent</option>
        <option>🚫 Cancelled / Diverted</option>
      </select>
    </td>
    <td>
      <select>
        <option value="">Priority</option>
        <option>Low</option>
        <option>Normal</option>
        <option>High</option>
        <option>Critical</option>
      </select>
    </td>
  </tr>
`).join("");

  console.log("Inbound Summary:", {
    eta: first.eta,
    ref: first.container,
    po: first.po,
    lot: first.lot,
    grower: first.grower,
    commodity: commodities,
    variety: varieties,
    origin: first.origin,
    totalBoxes
  });
}

// 🫘 JKF — TREATMENT INTELLIGENCE

async function loadJKFTreatmentSummary() {

  const content = $("jkfTreatmentSummary");

  if (!content) return;
  if (!hasPermission("jkf.view")) return;

  content.textContent = "Loading treatment statistics...";

  const { data, error } = await supabaseClient
    .from("jkf_treatment_summary")
    .select("*")
    .single();

  if ($("jkfTreatmentSummary") !== content) return;

  if (error || !data) {

    console.error("🫘 JKF — TREATMENT SUMMARY ERROR", error);

    content.textContent =
      "Unable to load treatment statistics.";

    return;
  }

  if (!data.period_start) {

    content.textContent =
      "No treatment history available.";

    return;
  }

  const formatDate = value => {

    if (!value) return "—";

    const date = String(value).slice(0, 10);
    const [year, month, day] = date.split("-");

    return `${month}/${day}/${year}`;
  };

  const rate = data.ct_observed_failure_rate == null
    ? "—"
    : `${Number(data.ct_observed_failure_rate).toFixed(2)}%`;

  const cards = [

    {
      label: "CT In Transit",
      value: data.ctit_containers,
      color: "#2563eb",
      note: "CTIT-designated containers"
    },

    {
      label: "Pre-Inspected",
      value: data.preinspected_containers,
      color: "#7c3aed",
      note: "Includes CTIT / PI"
    },

    {
      label: "CT Passed",
      value: data.ct_passed,
      color: "#15803d",
      note: "Explicit approval observed"
    },

    {
      label: "CT Failed",
      value: data.ct_failed,
      color: "#dc2626",
      note: "Confirmed failure observed"
    },

    {
      label: "CT Without Result",
      value: data.ct_without_explicit_result,
      color: "#b45309",
      note: "No explicit outcome observed"
    },

    {
      label: "Observed CT Failure Rate",
      value: rate,
      color: "#dc2626",
      note: `${data.ct_confirmed_results} confirmed outcomes`
    },

    {
      label: "Fumigation",
      value: "Not reported",
      color: "#64748b",
      note: "No explicit source information"
    }

  ];

  content.innerHTML = `

    <section style="
      background:#f8fafc;
      border:1px solid #e2e8f0;
      border-radius:14px;
      padding:18px;
    ">

      <h3 style="margin:0 0 6px;">
        Treatment Intelligence
      </h3>

      <p style="
        font-size:12px;
        color:#64748b;
        margin:0 0 16px;
      ">
        Historical coverage:
        ${formatDate(data.period_start)}
        –
        ${formatDate(data.period_end)}
        · ${data.unique_containers} unique containers
      </p>

      <div class="qaKpiGrid">

        ${cards.map(card => `

          <article class="stat" style="
            background:#ffffff;
            border-left:4px solid ${card.color};
          ">

            <span>${escapeHtml(card.label)}</span>

            <h2 style="
              color:${card.color};
              font-size:${card.value === "Not reported"
                ? "19px"
                : "30px"};
            ">
              ${escapeHtml(String(card.value))}
            </h2>

            <small style="
              color:#64748b;
              font-size:11px;
            ">
              ${escapeHtml(card.note)}
            </small>

          </article>

        `).join("")}

      </div>

      <p style="
        color:#64748b;
        font-size:11px;
        margin:14px 0 0;
      ">
        ${data.identity_review_containers}
        containers excluded from treatment KPIs
        due to shipment identity review.
        Failure rate reflects observed CT outcomes only.
      </p>

    </section>

  `;

}

// 🫘 JKF — LOGISTICS PIPELINE DATA LOADER

async function loadJKFLogisticsPipeline() {

  const content = $("jkfPipelineContent");

  if (!content) return;

  if (
    !hasPermission("jkf.view") ||
    !hasPermission("arrivals.view")
  ) {
    content.textContent = "Access denied.";
    return;
  }

  content.innerHTML = `
    <p style="color:#64748b;">
      Loading container logistics...
    </p>
  `;

  const { data, error } = await supabaseClient
    .from("jkf_arrival_matching")
    .select(`
      container,
      po,
      current_arrival_po,
      location_region,
      port_of_unlading,
      warehouse,
      commodity,
      eta_raw,
      source_status,
      match_status,
      matched_arrival_id,
      snapshot_local_at
    `)
    .order("source_row_number")
    .range(0, 999);

  if ($("jkfPipelineContent") !== content) return;

  if (error) {

    console.error("🫘 JKF — PIPELINE ERROR", error);

    content.textContent =
      "Unable to load logistics information.";

    return;
  }

  const records = data || [];

  if (!records.length) {

    content.textContent =
      "No container records available.";

    return;
  }

  const confirmed = records.filter(
    row => row.matched_arrival_id
  ).length;

  const pendingPO = records.filter(
    row => !String(row.po || "").trim()
  ).length;

  const uniqueContainers = new Set(
    records.map(row => row.container)
  ).size;

  const snapshot = String(
    records[0]?.snapshot_local_at || ""
  );

  const snapshotLabel = snapshot
    ? `${snapshot.slice(5, 7)}/${snapshot.slice(8, 10)}/${snapshot.slice(0, 4)} ${snapshot.slice(11, 19)}`
    : "Unknown";

  const safe = value =>
    escapeHtml(String(value ?? "—"));

  content.innerHTML = `

    <div style="color:#64748b; margin:16px 0;">
      Latest available snapshot:
      <b>${safe(snapshotLabel)}</b>
    </div>

    ${records.length === 1000 ? `
      <p>Showing up to 1,000 records.
      Summary reflects loaded records only.</p>
    ` : ""}

    <div class="qaKpiGrid"
         style="margin-bottom:20px;">

      <article class="stat">
        <span>Unique Containers</span>
        <h2>${uniqueContainers}</h2>
      </article>

      <article class="stat">
        <span>Container Records</span>
        <h2>${records.length}</h2>
      </article>

      <article class="stat">
        <span>Confirmed Matches</span>
        <h2 style="color:#15803d;">
          ${confirmed}
        </h2>
      </article>

      <article class="stat">
        <span>Records Without PO</span>
        <h2 style="color:#b45309;">
          ${pendingPO}
        </h2>
      </article>

    </div>

<!-- 🫘 JKF — TREATMENT INTELLIGENCE -->

<div id="jkfTreatmentSummary"
     style="margin:24px 0;">
</div>

    <div class="qaTableWrap">

      <table class="qaTable">

        <thead>
          <tr>
            <th>Container</th>
            <th>PO</th>
            <th>Region</th>
            <th>Port</th>
            <th>Warehouse</th>
            <th>Commodity</th>
            <th>JK ETA</th>
            <th>Logistics Status</th>
            <th>Arrival Match</th>
          </tr>
        </thead>

        <tbody>

          ${records.map(row => `
            <tr>
              <td><b>${safe(row.container)}</b></td>
              <td>${safe(row.po || "Pending")}</td>
              <td>${safe(row.location_region)}</td>
              <td>${safe(row.port_of_unlading)}</td>
              <td>${safe(row.warehouse || "Not Assigned")}</td>
              <td>${safe(row.commodity)}</td>
              <td>${safe(row.eta_raw)}</td>
              <td>${safe(row.source_status)}</td>
              <td>${safe(row.match_status)}</td>
            </tr>
          `).join("")}

        </tbody>

      </table>

    </div>

  `;

loadJKFTreatmentSummary();

}

function openInboundModule(module) {

const requiredPermission = {
  "arrivals": "arrivals.view",
  "arrivals-history": "arrivals_history.view",
  "logistics-pipeline": "jkf.view",
  "dock-performance": "arrivals_history.view"
};

// 🫘 DOCK PERFORMANCE — ACCESS CONTROL

if (module === "dock-performance") {

  if (
    typeof hasPermission !== "function" ||
    !hasPermission("arrivals_history.view")
  ) {
    console.warn("Access denied to Dock Performance");
    return;
  }

}

// 🫘 JKF — ACCESS CONTROL

if (module === "logistics-pipeline") {

  if (
    !hasPermission("jkf.view") ||
    !hasPermission("arrivals.view")
  ) {
    console.warn("Access denied to Logistics Pipeline");
    return;
  }

}

if (currentUserRole === "QC Lead") {

  const permission = requiredPermission[module];

  if (!permission || !hasPermission(permission)) {
    console.warn("Access denied to inbound module:", module);
    return;
  }

}

const home = $("inboundHomeGrid");
const content = $("inboundModuleContent");

if (!home || !content) return;

// 🫘 INBOUND — DOCK PERFORMANCE

if (module === "dock-performance") {

  if (typeof window.openDockPerformance !== "function") {
    console.warn("Dock Performance module not loaded");
    return;
  }

  home.style.display = "none";

  window.openDockPerformance();

  return;
}

home.style.display = "none";

// 🫘 JKF — LOGISTICS PIPELINE

if (module === "logistics-pipeline") {

  content.innerHTML = `
    <section class="qaPanel">

      <button class="secondaryBtn"
              onclick="backToInboundHome()">
        ← Back
      </button>

      <div class="qaPanelHeader" style="margin-top:18px;">
        <div>
          <h2>🚢 Logistics Pipeline</h2>
          <p>Container logistics, customs release, and arrival matching.</p>
        </div>
      </div>

      <div id="jkfPipelineContent">
        <p>Logistics data not loaded yet.</p>
      </div>

    </section>
  `;

  loadJKFLogisticsPipeline();

  return;
}

  if (module === "arrivals" || module === "arrivals-history") {

  const isHistory = module === "arrivals-history";

  currentArrivalView = isHistory ? "historical" : "live";
    content.innerHTML = `
      <section class="qaPanel">
        <button class="secondaryBtn" onclick="backToInboundHome()">
          ← Back
        </button>

        <div class="qaPanelHeader" style="margin-top:18px;">
          <div>
            <h2>${isHistory ? "🗂️ Arrivals History" : "🚢 Arrivals"}</h2>

          <p>
          ${isHistory
          ? "Review historical arrivals, manifests, and arrival records."
          : "Manage current arrivals, manifests, and operational priorities."
          }
          </p>
          </div>
          </div>

       ${!isHistory ? `

        <div class="qaToolbar">

        <div style="${currentUserRole === 'QC Lead' ? 'display:none;' : 'display:contents;'}">
  <div class="arrivalImportBox">
    <label for="arrivalImportMode">Import Type</label>

    <select id="arrivalImportMode">
      <option value="live">Daily Import</option>
      <option value="historical">Historical Import</option>
    </select>
  </div>

  <label class="primaryBtn" style="display:inline-block;">
    Upload Arrivals
    <input
      type="file"
      id="arrivalImportFile"
      accept=".xlsx"
      style="display:none;"
      onchange="importArrivalsExcel()"
    />
  </label>

  <label class="secondaryBtn" style="display:inline-block;">
    Upload Manifest
    <input
      type="file"
      id="manifestFile"
      accept=".xlsx"
      style="display:none;"
      onchange="importManifestExcel()"
    />
  </label>

  </div>
  <button
  type="button"
  class="secondaryBtn"
  style="margin-left:auto;"
  onclick="openDailyArrivalReport()">
  📋 QC Daily Report
</button>

</div>

<div id="arrivalHealthSummary"
     class="qaKpiGrid"
     style="margin-bottom:18px;">
</div>
` : ""}

<div class="arrivalToolbar">

  <input
    id="arrivalSearch"
    class="arrivalSearch"
    placeholder="🔍 Search container, PO, lot, grower, commodity..."
  >

</div>
${!isHistory ? `
<!-- 🫘 LIVE ARRIVALS — ADVANCED FILTERS -->

<div id="liveArrivalFilters"
     class="qaPanel"
     style="margin-bottom:18px; padding:16px;">

  <div style="
    display:flex;
    justify-content:space-between;
    align-items:center;
    margin-bottom:14px;
  ">

    <h3 style="margin:0;">🔎 Arrival Filters</h3>

    <button
      type="button"
      id="clearLiveArrivalFilters"
      class="secondaryBtn">
      Clear Filters
    </button>

  </div>

  <div style="
    display:grid;
    grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
    gap:12px;
  ">

    <div>
      <label for="liveWarehouseFilter">Warehouse</label>
      <select id="liveWarehouseFilter" style="width:100%;">
        <option value="">All Warehouses</option>
      </select>
    </div>

    <div>
      <label for="liveCommodityFilter">Commodity</label>
      <select id="liveCommodityFilter" style="width:100%;">
        <option value="">All Commodities</option>
      </select>
    </div>

    <div>
      <label for="liveGrowerFilter">Grower</label>
      <select id="liveGrowerFilter" style="width:100%;">
        <option value="">All Growers</option>
      </select>
    </div>

    <div>
      <label for="liveVarietyFilter">Variety</label>
      <select id="liveVarietyFilter" style="width:100%;">
        <option value="">All Varieties</option>
      </select>
    </div>

    <div>
      <label for="liveOriginFilter">Origin</label>
      <select id="liveOriginFilter" style="width:100%;">
        <option value="">All Origins</option>
      </select>
    </div>

    <div>
      <label for="liveStatusFilter">Status</label>
      <select id="liveStatusFilter" style="width:100%;">
        <option value="">All Statuses</option>
      </select>
    </div>

    <div>
      <label for="livePriorityFilter">Priority</label>
      <select id="livePriorityFilter" style="width:100%;">
        <option value="">All Priorities</option>
      </select>
    </div>

    <div>
      <label for="liveWarehouseEtaFilter">Warehouse ETA</label>
      <input
        type="date"
        id="liveWarehouseEtaFilter"
        style="width:100%;">
    </div>

  </div>

</div>
` : ""}
${isHistory ? `
  <!-- 🫘 ARRIVALS HISTORY — CUSTOMIZE VIEW -->
  <div id="historyCustomizeView" class="qaPanel" style="margin-bottom:20px;">

    <h3>⚙️ Customize View</h3>

    <p style="color:#64748b; font-size:13px;">
      Explore historical arrivals using custom filters.
    </p>

    <div id="historyFilters" style="
  display:flex;
  flex-wrap:wrap;
  gap:12px;
  margin-top:16px;
">

  <div style="flex:1; min-width:140px;">
    <label for="historyYearFilter">Year</label>
    <select id="historyYearFilter" style="width:100%;">
      <option value="">All Years</option>
    </select>
  </div>

  <div style="flex:1; min-width:140px;">
    <label for="historyMonthFilter">Month</label>
    <select id="historyMonthFilter" style="width:100%;">
      <option value="">All Months</option>
      <option value="01">January</option>
      <option value="02">February</option>
      <option value="03">March</option>
      <option value="04">April</option>
      <option value="05">May</option>
      <option value="06">June</option>
      <option value="07">July</option>
      <option value="08">August</option>
      <option value="09">September</option>
      <option value="10">October</option>
      <option value="11">November</option>
      <option value="12">December</option>
    </select>
  </div>
<!-- 🫘 HISTORY — WEEK FILTER -->
<div style="flex:1; min-width:140px;">
  <label for="historyWeekFilter">Week</label>
  <select id="historyWeekFilter" style="width:100%;">
    <option value="">All Weeks</option>
  </select>
</div>
<!-- 🫘 HISTORY — GROWER FILTER -->
<div style="flex:1; min-width:140px;">
  <label for="historyGrowerFilter">Grower</label>
  <select id="historyGrowerFilter" style="width:100%;">
    <option value="">All Growers</option>
  </select>
</div>
<!-- 🫘 HISTORY — COMMODITY FILTER -->
<div style="flex:1; min-width:140px;">
  <label for="historyCommodityFilter">Commodity</label>
  <select id="historyCommodityFilter" style="width:100%;">
    <option value="">All Commodities</option>
  </select>
</div>
<!-- 🫘 HISTORY — VARIETY FILTER -->
<div style="flex:1; min-width:140px;">
  <label for="historyVarietyFilter">Variety</label>
  <select id="historyVarietyFilter" style="width:100%;">
    <option value="">All Varieties</option>
  </select>
</div>
</div>

  </div>
` : ""}

${!isHistory ? `

<div style="
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  gap:16px;
  padding:10px 12px;
  font-size:11px;
  color:#64748b;
">

  <span>🟢 Picked Up</span>
  <span>🟡 Available for Pickup</span>
  <span>🔵 ISF Filed / In Route</span>
  <span>🔴 Hold / Failed CT</span>
  <span>⚪ Pending / Unknown</span>

  <span id="arrivalLogisticsSnapshot"
        style="margin-left:auto;">
    JKF snapshot: Loading...
  </span>

</div>

` : ""}

<div class="qaTableWrap">
          <table class="qaTable">
            <thead>
              <tr>
              <th style="width:40px;"></th>
${!isHistory ? `
  <th title="Logistics Status"
    style="width:42px; text-align:center;">
  🚦
</th>
` : ""}
<th>JK ETA</th>
<th>WH</th>
<th>Warehouse ETA</th>
<th>Door</th>
<th>Ref</th>
<th>PO</th>
<th>Lot</th>
<th>Grower</th>
<th>Commodity</th>
<th>Variety</th>
<th>Origin</th>
${isHistory
  ? `<th>Arrival Notes</th>`
  : `<th>Status</th><th>Priority</th>`
}
              </tr>
            </thead>

            <tbody id="inboundTableBody">
  <tr>
    <td colspan="11">Ready to import inbound records.</td>
  </tr>
</tbody>
          </table>
        </div>
      </section>
    `;

    loadInboundArrivals();

// 🫘 ARRIVALS — SMART SEARCH

let arrivalSearchTimer;

const arrivalSearchInput = $("arrivalSearch");

arrivalSearchInput?.addEventListener("input", () => {

  clearTimeout(arrivalSearchTimer);

  arrivalSearchTimer = setTimeout(() => {

    if ($("arrivalSearch") !== arrivalSearchInput) {
      return;
    }

    expandedArrivalId = null;

    loadInboundArrivals({

      reuseArrivals: true,
      reuseManifest: true

    });

  }, 250);

});
// 🫘 LIVE ARRIVALS — FILTER EVENTS

const liveFilterIds = [
  "liveWarehouseFilter",
  "liveCommodityFilter",
  "liveGrowerFilter",
  "liveVarietyFilter",
  "liveOriginFilter",
  "liveStatusFilter",
  "livePriorityFilter",
  "liveWarehouseEtaFilter"
];

liveFilterIds.forEach(id => {
  $(id)?.addEventListener("change", () => {
    expandedArrivalId = null;

    loadInboundArrivals({
      reuseArrivals: true,
      reuseManifest: true
    });
  });
});

// 🫘 LIVE ARRIVALS — CLEAR ALL FILTERS

$("clearLiveArrivalFilters")?.addEventListener("click", () => {

  liveFilterIds.forEach(id => {
    const element = $(id);
    if (element) element.value = "";
  });

  if ($("arrivalSearch")) {
    $("arrivalSearch").value = "";
  }

 currentArrivalHealthFilter = "all";
expandedArrivalId = null;

loadInboundArrivals({
  reuseArrivals: true,
  reuseManifest: true
});

});
return;
  }
  if (module === "inspections") {
    content.innerHTML = `
      <section class="qaPanel">
        <button class="secondaryBtn" onclick="backToInboundHome()">
          ← Back
        </button>

        <div class="qaPanelHeader" style="margin-top:18px;">
          <div>
            <h2>Inspections</h2>
            <p>Inbound QC inspection data and analysis.</p>
          </div>
        </div>
        ${typeof hasPermission === "function" && hasPermission("inspections.import") ? `
        <div class="qaToolbar">
        <select id="inspectionImportType"
  style="padding:11px 16px; margin-right:12px; border:1px solid #e2e8f0; border-radius:10px; background:#ffffff; color:#334155; font-size:14px; cursor:pointer; outline:none;">
  <option value="inbound">Inbound</option>
  <option value="reinspection">Reinspection</option>
</select>
  <label class="primaryBtn" style="display:inline-block;">
    📥 Upload Inspection Data
    <input
      type="file"
      id="inspectionImportFile"
      accept=".xlsx,.xls"
      style="display:none;"
      onchange="previewInspectionImport()"
    />
  </label>
</div>
` : ""}
      </section>
    `;

    return;
  }
  content.innerHTML = `

    <section class="qaPanel">
      <button class="secondaryBtn" onclick="backToInboundHome()">
        ← Back
      </button>

      <div class="qaPanelHeader" style="margin-top:18px;">
        <div>
          <h2>${module}</h2>
          <p>This section will be built next.</p>
        </div>
      </div>
    </section>
  `;
}

window.previewInspectionImport = async function previewInspectionImport() {

  // Use the updated Decofrut inspection importer
  const previewFile = $("inspectionImportFile")?.files[0];

  if (!previewFile) {
    alert("Please select an inspection file.");
    return;
  }

if (
  typeof hasPermission !== "function" ||
  !hasPermission("inspections.import")
) {
  alert("You do not have permission to import QC inspections.");
  return;
}

  const inspectionType = $("inspectionImportType")?.value || "inbound";
  const rows = await window.buildInspectionDryRun(previewFile, inspectionType);
  const groups = window.groupInspectionDryRunBySheet(rows);

  console.log("🫘 DECOFRUT IMPORT PREVIEW:", groups);
console.log(
  "🛡️ SAVE FUNCTION AVAILABLE:",
  typeof window.saveSingleInspectionGroup
);

// DECOFRUT — FULL IMPORT
if (!groups.length) {
  alert("No valid inspections were found in this file.");
  return;
}

const totalSamples = groups.reduce(
  (total, group) => total + group.records.length,
  0
);

const confirmImport = confirm(
  `DECOFRUT IMPORT\n\n` +
  `Inspections: ${groups.length}\n` +
  `Samples: ${totalSamples}\n\n` +
  `This will save REAL data to Supabase.\n` +
  `Existing inspections will be skipped.\n\n` +
  `Do you want to continue?`
);

if (!confirmImport) return;

let inserted = 0;
let skipped = 0;
let failed = 0;
let samplesInserted = 0;

const failedInspections = [];

const revisionCandidates = [];
const revisionManualReview = [];
for (const group of groups) {
  try {
    const result = await window.saveSingleInspectionGroup(group);

    if (result.status === "inserted") {

  inserted++;
  samplesInserted += result.samplesInserted || 0;

} else if (result.status === "skipped") {

  skipped++;

} else if (result.status === "revision_available") {

  revisionCandidates.push(result);

} else if (result.status === "manual_review") {

  revisionManualReview.push(result);

}

    console.log(
      `🫘 Inspection ${group.sourceSheetId}: ${result.status}`
    );

  } catch (error) {
    failed++;
    failedInspections.push(group.sourceSheetId);

    console.error(
      `❌ Inspection ${group.sourceSheetId} failed:`,
      error
    );
  }
}

console.log("📊 DECOFRUT IMPORT SUMMARY:", {
  inserted,
  skipped,
  failed,
  samplesInserted,

  revisionsAvailable:
    revisionCandidates.length,

  manualReviewRequired:
    revisionManualReview.length,

  failedInspections
});

alert(
  `DECOFRUT IMPORT COMPLETE\n\n` +

  `New inspections: ${inserted}\n` +

  `Already existing / skipped: ${skipped}\n` +

  `Revisions available: ${revisionCandidates.length}\n` +

  `Manual review required: ${revisionManualReview.length}\n` +

  `Failed imports: ${failed}\n` +

  `New samples saved: ${samplesInserted}\n\n` +

  (
    failed
      ? `Failed IdSheets: ${failedInspections.join(", ")}\n`
      : ""
  ) +

  (
    revisionCandidates.length ||
    revisionManualReview.length
      ? "Existing inspections have not been modified. Review required."
      : "No pending revision candidates detected."
  )
);

if (
  revisionCandidates.length ||
  revisionManualReview.length
) {

  openQCInspectionRevisionReview(
    revisionCandidates,
    revisionManualReview
  );

}

return;

};

// 🫘 QC — INSPECTION REVISION REVIEW

function openQCInspectionRevisionReview(
  candidates = [],
  manualReview = []
) {

  const dialog = document.createElement("dialog");

  dialog.style.cssText = `
    width:min(1000px, 94vw);
    max-height:85vh;
    border:1px solid #e2e8f0;
    border-radius:14px;
    padding:24px;
    background:white;
    color:#0f172a;
    overflow:auto;
    box-shadow:0 20px 50px #0003;
  `;

  let updated = 0;
  let applying = false;

  function createElement(tag, text, css = "") {

    const element = document.createElement(tag);

    if (text !== undefined) {
      element.textContent = text;
    }

    if (css) {
      element.style.cssText = css;
    }

    return element;

  }


  // Header

  dialog.appendChild(
    createElement(
      "h2",
      "QC Inspection Revision Review",
      "margin:0 0 12px;font-size:21px;"
    )
  );

  const summary = createElement(
    "p",
    "",
    "color:#64748b;margin-bottom:20px;"
  );

  function updateSummary() {

    summary.textContent =
      `${candidates.length - updated} pending revisions · ` +
      `${updated} approved · ` +
      `${manualReview.length} manual review`;

  }

  updateSummary();
  dialog.appendChild(summary);


  // Helper: comparison table

  function buildComparisonTable(headers, rows) {

    const wrapper = createElement(
      "div",
      undefined,
      "overflow-x:auto;margin:12px 0;"
    );

    const table = createElement("table");

    table.className = "qaTable";

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    headers.forEach(header => {

      headerRow.appendChild(
        createElement("th", header)
      );

    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    rows.forEach(values => {

      const tr = document.createElement("tr");

      values.forEach(value => {

        tr.appendChild(
          createElement(
            "td",
            String(value ?? "—")
          )
        );

      });

      tbody.appendChild(tr);

    });

    table.appendChild(tbody);
    wrapper.appendChild(table);

    return wrapper;

  }


  // Pending revisions

  candidates.forEach(item => {

    const preview = item.preview;

    const inspection =
      item.records?.[0]?.inspection || {};

    const card = createElement(
      "details",
      undefined,
      `
        border:1px solid #e2e8f0;
        border-radius:10px;
        padding:16px;
        margin-bottom:12px;
      `
    );

    const heading = createElement(
      "summary",
      `Sheet ${item.sourceSheetId} · ` +
      `${inspection.grower || "—"} · ` +
      `${inspection.container || "—"} · ` +
      `${preview.sample_changes.length} sample changes · ` +
      `${preview.defect_changes.length} defect changes`,
      "cursor:pointer;font-weight:600;color:#0f172a;"
    );

    card.appendChild(heading);

    card.appendChild(
      createElement(
        "p",
        `Inspection date: ${preview.old_inspection_date || "—"} ` +
        `→ ${preview.new_inspection_date || "—"}`,
        "color:#475569;margin:15px 0;"
      )
    );


    // Sample differences

    if (preview.sample_changes.length) {

      card.appendChild(
        createElement("h4", "Sample Changes")
      );

      card.appendChild(
        buildComparisonTable(
          [
            "Sample",
            "Pallet",
            "Previous Score",
            "New Score",
            "Previous Quality / Condition",
            "New Quality / Condition"
          ],

          preview.sample_changes.map(change => [
            change.sample_number,
            change.pallet,
            change.old_score,
            change.new_score,
            `${change.old_quality}/${change.old_condition}`,
            `${change.new_quality}/${change.new_condition}`
          ])
        )
      );

    }


    // Defect differences

    if (preview.defect_changes.length) {

      card.appendChild(
        createElement("h4", "Defect / Measurement Changes")
      );

      card.appendChild(
        buildComparisonTable(
          [
            "Pallet",
            "Defect",
            "Previous",
            "Updated"
          ],

          preview.defect_changes.map(change => [
            change.pallet,
            change.defect,
            change.old_value,
            change.new_value
          ])
        )
      );

    }


    // Approval reason

    card.appendChild(
      createElement(
        "label",
        "Revision reason",
        "display:block;font-weight:600;margin:15px 0 6px;"
      )
    );

    const reasonInput = document.createElement("input");

    reasonInput.type = "text";
    reasonInput.value =
      `Decofrut updated export — Sheet ${item.sourceSheetId}`;

    reasonInput.style.cssText = `
      width:100%;
      padding:10px;
      border:1px solid #cbd5e1;
      border-radius:8px;
      box-sizing:border-box;
    `;

    card.appendChild(reasonInput);

    const status = createElement(
      "p",
      "",
      "font-size:12px;color:#64748b;"
    );

    card.appendChild(status);

    const approveButton = createElement(
      "button",
      "Approve Revision",
      `
        padding:10px 18px;
        border:none;
        border-radius:8px;
        background:#15803d;
        color:white;
        cursor:pointer;
        font-weight:600;
      `
    );

    approveButton.type = "button";


    // Apply only after individual approval

    approveButton.onclick = async () => {

      if (applying) return;

      if (!reasonInput.value.trim()) {

        status.textContent =
          "Please enter a revision reason.";

        return;

      }

      applying = true;
      approveButton.disabled = true;

      status.textContent = "Applying revision...";

      try {

        const { data, error } =
          await supabaseClient.rpc(
            "apply_qc_inspection_revision",
            {
              p_inspection_id: item.inspectionId,

              p_records: item.records,

              p_expected_snapshot:
                preview.original_snapshot,

              p_reason: reasonInput.value.trim()
            }
          );

        if (error) throw error;

        if (
          !["updated", "unchanged"].includes(data?.status)
        ) {
          throw new Error("Unexpected revision result.");
        }

        updated++;
        updateSummary();

        approveButton.textContent =
          data.status === "updated"
            ? "✓ Revision Approved"
            : "No Changes Required";

        approveButton.style.background = "#64748b";

        reasonInput.disabled = true;

        status.style.color = "#15803d";

        status.textContent =
          `Samples updated: ${data.updated_samples || 0} · ` +
          `Defects updated: ${data.updated_defects || 0}`;

        heading.style.color = "#15803d";

      } catch (error) {

        status.style.color = "#dc2626";

        status.textContent =
          error.message || "Revision failed.";

        approveButton.disabled = false;

      } finally {

        applying = false;

      }

    };

    card.appendChild(approveButton);
    dialog.appendChild(card);

  });


  // Manual review section

  if (manualReview.length) {

    dialog.appendChild(
      createElement(
        "h3",
        "Manual Review Required",
        "color:#b45309;margin-top:24px;"
      )
    );

    manualReview.forEach(item => {

      dialog.appendChild(
        createElement(
          "p",
          `Sheet ${item.sourceSheetId}: ${item.reason}`,
          `
            padding:12px;
            background:#fffbeb;
            border-radius:8px;
            color:#92400e;
            font-size:13px;
          `
        )
      );

    });

  }


  // Close review

  const closeButton = createElement(
    "button",
    "Close Review",
    "margin-top:18px;"
  );

  closeButton.type = "button";
  closeButton.className = "secondaryBtn";

  function closeReview() {

    if (applying) return;

    if (
      updated < candidates.length &&
      !window.confirm(
        "Close review? Pending revisions will not be applied."
      )
    ) return;

    dialog.close();

  }

  closeButton.onclick = closeReview;

  dialog.addEventListener("cancel", event => {

    event.preventDefault();
    closeReview();

  });

  dialog.addEventListener("close", () => {

    dialog.remove();

  });

  dialog.appendChild(closeButton);

  document.body.appendChild(dialog);

  dialog.showModal();

}

function backToInboundHome() {
  const home = $("inboundHomeGrid");
  const content = $("inboundModuleContent");

  if (!home || !content) return;

  home.style.display = "grid";
  content.innerHTML = "";
}
let qcClicks = 0;

$("qcLogoTitle")?.addEventListener("click", () => {
  qcClicks++;

  if (qcClicks >= 5) {
    qcClicks = 0;

    alert(`
QC OPERATIONS HUB

The QC Manager who got tired of Excel.

Developed by a QC Specialist with advanced Excel fatigue.
Created after one too many Excel files.

Powered by coffee, containers and frustration.

If you found this message,
you have discovered the first hidden feature
of QC Operations Hub🎉🍇📊☕💛.

Version 1.0
`);
  }

  setTimeout(() => {
    qcClicks = 0;
  }, 3000);
});

function splitPoLot(value) {
  const text = String(value || "").trim();

  if (!text) {
    return { po: "", lot: "" };
  }

  if (text.includes("_")) {
    const parts = text.split("_");
    return {
      po: parts[0] || "",
      lot: parts[1] || ""
    };
  }

  return {
    po: text.split("-")[0].trim(),
    lot: ""
  };
}

window.importArrivalsExcel = async function importArrivalsExcel() {

  if (currentUserRole === "QC Lead") {
    alert("You do not have permission to import arrivals.");
    return;
  }

  const file = $("arrivalImportFile")?.files[0];
  const importMode = $("arrivalImportMode").value;

  if (!file) {
    alert("Please select an arrivals file.");
    return;
  };

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];

  const rows = XLSX.utils.sheet_to_json(sheet, {
  defval: "",
  range: 1
});

console.log("Arrival Rows:", rows);
console.log("First Arrival Row:", rows[0]);
console.log("Arrival Headers:", Object.keys(rows[0] || {}));

const records = rows
  .filter(row =>
    row["Container"] &&
    String(row["Container"]).trim() !== "" &&
    String(row["Port/Terminal"] || "").trim() !== "-->"
  )
  .map(row => {
    const poLot = splitPoLot(row["Vessel #"]);

    return {
      arrival_key: `${String(poLot.po || "").trim()}-${String(row["Container"] || "").trim().toUpperCase()}`,
      vessel: row["Vessel"] || "",
      po: poLot.po,
      lot: poLot.lot,
      container: String(row["Container"] || "").trim().toUpperCase(),
      eta: formatExcelDate(row["ETA"]),
      recorder_status: row["Status"] || "Pending",
      source_status: String(row["Status"] || "").trim(),
      commodity: row["Commodity"] || "",
      origin: normalizeOrigin(row["Origin"] || ""),
      treatment: String(row["Treatment"] || "").trim(),
      grower: "",
      jk_source_file: file.name,
      data_type: importMode,
      active: importMode === "live",
      status:
        importMode === "live"
        ? "Expected"
        : "Historical"
    };
  });

console.log("Arrival Records:", records);

const uniqueRecords = Array.from(
  new Map(records.map(r => [r.arrival_key, r])).values()
);

console.log("Unique Arrival Records:", uniqueRecords);

  const containerNumbers = [...new Set(
  uniqueRecords
    .map(r => String(r.container || "").trim().toUpperCase())
    .filter(Boolean)
)];

const { data: existingArrivals, error: existingError } =
  await supabaseClient
    .from("arrival_containers")
    .select("id, arrival_key, container, po, lot, status, active, data_type, eta, commodity, origin, manifest_name, last_manifest_import")
    .in("container", containerNumbers);

if (existingError) {
  console.error("Existing arrivals lookup error:", existingError);
  alert("Unable to check existing arrivals.");
  return;
}

console.table(
  (existingArrivals || []).map(r => ({
    po: r.po,
    lot: r.lot,
    container: r.container,
    status: r.status,
    active: r.active,
    data_type: r.data_type
  }))
);

const makePoContainerKey = (po, container) =>
  `${String(po || "").trim().split("-")[0]}-${String(container || "").trim().toUpperCase()}`;

const existingKeys = new Set(
  (existingArrivals || []).map(r =>
    makePoContainerKey(r.po, r.container)
  )
);

const isPendingPo = po =>
  !String(po || "").trim() ||
  ["TBD", "N/A", "PENDING", "--"].includes(
    String(po || "").trim().toUpperCase()
  );
const sameContainer = (a, b) =>
  String(a || "").trim().toUpperCase() ===
  String(b || "").trim().toUpperCase();

// 🫘 ARRIVAL CHANGE MANAGEMENT — HISTORICAL PO ALIASES

const arrivalPOAliases = new Map();

const activeArrivalsWithPOConflict = (existingArrivals || [])
  .filter(existing =>
    existing.active === true &&
    existing.data_type === "live" &&
    !["Report Sent", "Cancelled / Diverted"].includes(existing.status) &&
    uniqueRecords.some(record =>
      sameContainer(existing.container, record.container) &&
      makePoContainerKey(existing.po, existing.container) !==
      makePoContainerKey(record.po, record.container)
    )
  );

for (const arrival of activeArrivalsWithPOConflict) {

  const { data: aliases, error: aliasError } =
    await supabaseClient.rpc("get_arrival_po_aliases", {
      p_arrival_id: arrival.id
    });

  if (aliasError) {

    console.error(
      "🫘 Unable to retrieve historical PO aliases:",
      arrival.container,
      aliasError
    );

    continue;
  }

  arrivalPOAliases.set(
    arrival.id,
    new Set(
      (aliases || []).map(po => String(po).trim())
    )
  );

}

console.log(
  "🫘 ARRIVAL — HISTORICAL PO ALIASES:",
  arrivalPOAliases
);

// 🫘 ARRIVAL — CURRENT AND HISTORICAL PO MATCHING

const findArrivalMatches = record => {

  const exactMatches = (existingArrivals || []).filter(existing =>
    sameContainer(existing.container, record.container) &&
    makePoContainerKey(existing.po, existing.container) ===
      makePoContainerKey(record.po, record.container)
  );

  const historicalMatches = (existingArrivals || []).filter(existing =>
    sameContainer(existing.container, record.container) &&
    existing.active === true &&
    existing.data_type === "live" &&
    !["Report Sent", "Cancelled / Diverted"].includes(existing.status) &&
    arrivalPOAliases.get(existing.id)?.has(
      String(record.po || "").trim()
    )
  );

  return [...new Map(
    [...exactMatches, ...historicalMatches]
      .map(arrival => [arrival.id, arrival])
  ).values()];

};

// 🫘 ARRIVAL — UNRESOLVED PO CONFLICTS

const findPossiblePOReassignments = record =>
  (existingArrivals || []).filter(existing =>

    sameContainer(existing.container, record.container) &&

    existing.active === true &&

    existing.data_type === "live" &&

    !["Report Sent", "Cancelled / Diverted"].includes(existing.status) &&

    !isPendingPo(existing.po) &&

    !isPendingPo(record.po) &&

    makePoContainerKey(existing.po, existing.container) !==
      makePoContainerKey(record.po, record.container) &&

    !arrivalPOAliases.get(existing.id)?.has(
      String(record.po || "").trim()
    )

  );

// 🫘 ARRIVAL CHANGE MANAGEMENT — CONFLICT REGISTRY

const poReassignmentConflicts = [];

const newArrivals = uniqueRecords.filter(record => {

  // 🫘 PO REASSIGNMENT — DUPLICATE PROTECTION

  const poConflicts = findPossiblePOReassignments(record);

  if (poConflicts.length > 0) {
        poReassignmentConflicts.push({
      container: record.container,
      currentPOs: poConflicts.map(r => r.po),
      newPO: record.po,
      existingArrivals: poConflicts,
      incomingRecord: record
    });

    console.warn("🫘 POSSIBLE PO REASSIGNMENT:", {
      container: record.container,
      currentPOs: poConflicts.map(r => r.po),
      newPO: record.po
    });

    return false;
  }

  const matches = findArrivalMatches(record);
  if (matches.some(existing =>
  existing.status === "Report Sent" ||
  existing.status === "Cancelled / Diverted" ||
  existing.active === false
)) {
  return false;
}
if (isPendingPo(record.po)) {
  console.warn(
    "JK Fresh arrival without PO — manual review required:",
    record.container
  );
  return false;
}
if (matches.length > 1) {
  console.warn(
    "Multiple arrival matches — review required:",
    record.container,
    matches
  );
  return false;
}

return matches.length === 0;
});

const updateArrivals = uniqueRecords.filter(record => {

  if (isPendingPo(record.po)) return false;

  const matches = findArrivalMatches(record);

  return matches.length === 1 &&
    matches[0].active === true &&
    matches[0].data_type === "live" &&
    !["Report Sent", "Cancelled / Diverted"].includes(matches[0].status);

});

// 🫘 PO REASSIGNMENT — CONFLICT NOTIFICATION

if (poReassignmentConflicts.length > 0) {

  const conflictSummary = poReassignmentConflicts
    .map(conflict =>
      `${conflict.container}: PO ${conflict.currentPOs.join(" / ")} → PO ${conflict.newPO}`
    )
    .join("\n");

  alert(
    `⚠️ Possible PO Reassignments Detected\n\n` +
    `${conflictSummary}\n\n` +
    `These arrivals were skipped to prevent duplicate records.\n` +
    `Manual review is required.`
  );

}

// INSERT nuevos arrivals
if (newArrivals.length) {
  const { error: insertError } =
    await supabaseClient
      .from("arrival_containers")
      .insert(newArrivals);

  if (insertError) {
    console.error("Arrival insert error:", insertError);
    alert("Arrival import error: " + insertError.message);
    return;
  }
}

// UPDATE arrivals existentes sin pisar datos operativos QC
for (const record of updateArrivals) {
const existingRecord = findArrivalMatches(record)[0];
if (!existingRecord) {
  console.warn("Existing arrival not found:", record);
  continue;
}

if (
  existingRecord.status === "Report Sent" ||
  existingRecord.status === "Cancelled / Diverted" ||
  existingRecord.active === false
) {
  console.log("Skipping closed arrival:", record.container);
  continue;
}

// 🫘 Detect historical PO match

const isHistoricalPOMatch =
  makePoContainerKey(existingRecord.po, existingRecord.container) !==
  makePoContainerKey(record.po, record.container);

if (isHistoricalPOMatch) {

  console.log("🫘 HISTORICAL PO MATCH — LOGISTICS UPDATE", {
    container: existingRecord.container,
    incomingPO: record.po,
    officialPO: existingRecord.po,
    arrivalId: existingRecord.id
  });

}

  const { error: updateError } =
    await supabaseClient
      .from("arrival_containers")
      .update({
        ...(isHistoricalPOMatch ? {} : {
  container: record.container
}),

vessel: record.vessel,
        eta:
  record.eta &&
  record.eta.trim().toUpperCase() !== "TBD"
    ? record.eta
    : existingRecord.eta || record.eta,

        recorder_status: record.recorder_status,
        source_status: record.source_status,
        treatment: record.treatment,

        ...(isHistoricalPOMatch ? {} : {

  commodity:
    (existingRecord.manifest_name || existingRecord.last_manifest_import)
      ? existingRecord.commodity
      : record.commodity,

  origin:
    (existingRecord.manifest_name || existingRecord.last_manifest_import)
      ? (
          String(existingRecord.origin || "").trim() ||
          record.origin
        )
      : (
          String(record.origin || "").trim() ||
          existingRecord.origin
        )

}),
        jk_source_file: record.jk_source_file,
      })
      .eq("id", existingRecord.id);

  if (updateError) {
    console.error(
      "Arrival update error:",
      record.arrival_key,
      updateError
    );

    alert(
      `Unable to update arrival ${record.container}: ` +
      updateError.message
    );

    return;
  }
}

await linkPendingDecofrutInspections();

alert(
  `JK Fresh import completed.\n` +
  `New arrivals: ${newArrivals.length}\n` +
  `Existing arrivals updated: ${updateArrivals.length}\n` +
  `Skipped: ${uniqueRecords.length - newArrivals.length - updateArrivals.length}`
);

currentArrivalView =
  importMode === "historical"
    ? "historical"
    : "live";

openInboundModule("arrivals");
};

// 🫘 GARBANCITO — AUTO-LINK DECOFRUT INSPECTIONS
// Safely match pending inspections with JK Fresh arrivals.

async function linkPendingDecofrutInspections() {

  // SAFETY SWITCH — keep FALSE until testing is completed
  const APPLY_LINKS = false;

if (
  APPLY_LINKS &&
  (
    typeof hasPermission !== "function" ||
    !hasPermission("inspections.link_arrival")
  )
) {
  console.warn("Permission denied: inspections.link_arrival");
  return;
}

  console.log("🔗 Checking pending Decofrut inspections...");

  const { data: pending, error: pendingError } =
    await supabaseClient
      .from("qc_inspections")
      .select("id, container, po_number, inspection_date, arrival_container_id")
      .is("arrival_container_id", null);

  if (pendingError) {
    console.error("❌ Pending inspections error:", pendingError);
    return;
  }

  const { data: arrivals, error: arrivalsError } =
    await supabaseClient
      .from("arrival_containers")
      .select("id, container, po, warehouse_eta, eta");

  if (arrivalsError) {
    console.error("❌ Arrivals lookup error:", arrivalsError);
    return;
  }

  const normalize = value =>
    String(value || "").trim().toUpperCase();

  const normalizeDate = value => {

    if (!value) return null;

    const text = String(value).trim();

    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      const date = new Date(text + "T00:00:00Z");
      return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === text
        ? text
        : null;
    }

    const match = text.match(
      /^(\d{1,2})-([A-Za-z]{3})-(\d{2})$/
    );

    if (!match) return null;

    const months = {
      JAN: 1, FEB: 2, MAR: 3, APR: 4,
      MAY: 5, JUN: 6, JUL: 7, AUG: 8,
      SEP: 9, OCT: 10, NOV: 11, DEC: 12
    };

    const month = months[match[2].toUpperCase()];
    if (!month) return null;

    const year = 2000 + Number(match[3]);
    const day = Number(match[1]);

    const date = new Date(Date.UTC(year, month - 1, day));

    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return null;
    }

    return date.toISOString().slice(0, 10);
  };

  const dayDifference = (date1, date2) => {
    if (!date1 || !date2) return Infinity;

    const first = Date.parse(date1 + "T00:00:00Z");
    const second = Date.parse(date2 + "T00:00:00Z");

    return Number.isFinite(first) && Number.isFinite(second)
      ? Math.abs(first - second) / 86400000
      : Infinity;
  };

  const results = [];

  let linked = 0;
  let failed = 0;

  for (const inspection of pending || []) {

    const container = normalize(inspection.container);
    const po = normalize(inspection.po_number);
    const inspectionDate = normalizeDate(
      inspection.inspection_date
    );

    const sameContainer = (arrivals || []).filter(arrival =>
      container &&
      normalize(arrival.container) === container
    );

    // Require valid dates to prevent cross-season linking.
    const candidates = sameContainer.filter(arrival => {

      const arrivalDate = normalizeDate(
        arrival.warehouse_eta
      ) || normalizeDate(arrival.eta);

      if (!inspectionDate || !arrivalDate) {
        return false;
      }

      if (po) {

        // With PO: exact PO + same year.
        // CT delays may exceed two days.
        return (
          normalize(arrival.po) === po &&
          inspectionDate.slice(0, 4) ===
            arrivalDate.slice(0, 4)
        );

      }

      // Without PO: container + date within two days.
      return dayDifference(inspectionDate, arrivalDate) <= 2;

    });

    const uniqueMatch = candidates.length === 1
      ? candidates[0]
      : null;

    const status = !container
      ? "MISSING CONTAINER"
      : !inspectionDate
        ? "MISSING DATE"
        : sameContainer.length === 0
          ? "ARRIVAL NOT FOUND"
          : candidates.length > 1
            ? "AMBIGUOUS"
            : uniqueMatch
              ? "READY TO LINK"
              : "NO SAFE MATCH";

    const result = {
      inspection_id: inspection.id,
      container,
      po,
      inspection_date: inspectionDate,
      matches: candidates.length,
      arrival_id: uniqueMatch?.id || null,
      arrival_po: uniqueMatch?.po || null,
      status
    };

    results.push(result);

    if (!uniqueMatch || !APPLY_LINKS) {
      continue;
    }

    // Actual database update — disabled during testing.
    const { data: updated, error: updateError } =
      await supabaseClient
        .from("qc_inspections")
        .update({
          arrival_container_id: uniqueMatch.id
        })
        .eq("id", inspection.id)
        .is("arrival_container_id", null)
        .select("id");

    if (updateError) {
      failed++;
      console.error("❌ Auto-link failed:", container, updateError);
    } else if (updated?.length === 1) {
      linked++;
      result.status = "LINKED";
    } else {
      result.status = "SKIPPED — ALREADY UPDATED";
    }
  }

  console.table(results);

  console.log("🫘 DECOFRUT AUTO-LINK SUMMARY:", {
    mode: APPLY_LINKS ? "LIVE" : "DRY RUN",
    pending: pending?.length || 0,
    ready: results.filter(r => r.status === "READY TO LINK").length,
    linked,
    failed,
    unmatched: results.filter(r =>
      !["READY TO LINK", "LINKED"].includes(r.status)
    ).length
  });

  return results;
}

window.testPendingInspectionLinks = linkPendingDecofrutInspections;

function normalizeOrigin(value) {
  const code = String(value || "").trim().toUpperCase();

  const origins = {
  PE: "Peru",
  CL: "Chile",
  BR: "Brazil",
  UY: "Uruguay",
  ZA: "South Africa",
  MX: "Mexico",
  US: "United States",
  AR: "Argentina",
  ES: "Spain",
  IT: "Italy",
  EG: "Egypt",
  MA: "Morocco",
  IN: "India"
};

  return origins[code] || code;
}

function parseEtaDate(value) {
  const text = String(value || "").trim();

  if (!text) return null;

  // Warehouse ETA format: YYYY-MM-DD
  const isoMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);

    return new Date(year, month, day);
  }

  // JK ETA format: D-Mmm-YY
  const parts = text.split("-");

  if (parts.length < 3) return null;

  const day = Number(parts[0]);

  const months = {
    Jan: 0,
    Feb: 1,
    Mar: 2,
    Apr: 3,
    May: 4,
    Jun: 5,
    Jul: 6,
    Aug: 7,
    Sep: 8,
    Oct: 9,
    Nov: 10,
    Dec: 11
  };

  const month = months[parts[1]];
  const year = 2000 + Number(parts[2]);

  if (!day || month === undefined || !year) return null;

  return new Date(year, month, day);
}

function getEtaHealth(eta) {
  const etaDate = parseEtaDate(eta);

  if (!etaDate) return "unknown";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  etaDate.setHours(0, 0, 0, 0);

  const diffDays = Math.round((etaDate - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return "delayed";
  if (diffDays === 0) return "today";
  if (diffDays === 1) return "tomorrow";

  return "upcoming";
}

function isArrivalAttention(record) {
  const treatmentAlert = getArrivalTreatmentAlert(record);

  // Critical treatment/release issue
  if (treatmentAlert?.level === "critical") {
    return true;
  }

  // Use Warehouse ETA first, JK ETA as fallback
  const etaHealth = getEtaHealth(
    record.warehouse_eta || record.eta
  );

  // Past ETA and still in Live Arrivals
  return etaHealth === "delayed";
}

function renderArrivalHealthSummary(list) {
  const box = $("arrivalHealthSummary");
  if (!box) return;

  const counts = {
    delayed: 0,
    today: 0,
    tomorrow: 0,
    upcoming: 0
  };

 list.forEach(r => {

  // TODAY: count all containers scheduled by Warehouse ETA
  if (
    r.warehouse_eta &&
    getEtaHealth(r.warehouse_eta) === "today"
  ) {
    counts.today++;
  }

    // TOMORROW: count only scheduled Warehouse ETA
  if (
    r.warehouse_eta &&
    getEtaHealth(r.warehouse_eta) === "tomorrow"
  ) {
    counts.tomorrow++;
  }

  // Keep Need Attention logic unchanged
  if (isArrivalAttention(r)) {
    counts.delayed++;
    return;
  }

  const health = getEtaHealth(r.warehouse_eta || r.eta);

    if (health === "upcoming") {
    counts.upcoming++;
  }
});

  box.innerHTML = `
    <article class="arrivalHealthCard attention ${currentArrivalHealthFilter === "delayed" ? "active" : ""}"
      onclick="setArrivalHealthFilter('delayed')">
      <div>
        <b>${counts.delayed}</b>
        <span>Need Attention</span>
      </div>
    </article>

    <article class="arrivalHealthCard today ${currentArrivalHealthFilter === "today" ? "active" : ""}"
      onclick="setArrivalHealthFilter('today')">
      <div>
        <b>${counts.today}</b>
        <span>Today</span>
      </div>
    </article>

    <article class="arrivalHealthCard tomorrow ${currentArrivalHealthFilter === "tomorrow" ? "active" : ""}"
      onclick="setArrivalHealthFilter('tomorrow')">
      <div>
        <b>${counts.tomorrow}</b>
        <span>Tomorrow</span>
      </div>
    </article>

    <article class="arrivalHealthCard upcoming ${currentArrivalHealthFilter === "upcoming" ? "active" : ""}"
      onclick="setArrivalHealthFilter('upcoming')">
      <div>
        <b>${counts.upcoming}</b>
        <span>Upcoming</span>
      </div>
    </article>
  `;
}

window.setArrivalHealthFilter = function setArrivalHealthFilter(filter) {
  currentArrivalHealthFilter =
    currentArrivalHealthFilter === filter ? "all" : filter;

  expandedArrivalId = null;

  loadInboundArrivals({
    reuseArrivals: true,
    reuseManifest: true
  });
};

function getArrivalTreatmentAlert(container) {
  const treatment = String(container?.treatment || "")
    .trim()
    .toUpperCase();

  const sourceStatus = String(container?.source_status || "")
    .trim();

  const sourceStatusUpper = sourceStatus.toUpperCase();

  // 🟡 CT NOT YET PASSED — AWAITING FINAL RESULT
if (
  sourceStatusUpper.includes("HAS NOT PASSED COLD TREATMENT") ||
  sourceStatusUpper.includes("NOT PASSED COLD TREATMENT")
) {
  return {
    level: "warning",
    label: "🟡 CT Pending",
    detail: sourceStatus
  };
}

// 🔴 CONFIRMED COLD TREATMENT FAILURE
if (
  sourceStatusUpper.includes("CT FAILED") ||
  sourceStatusUpper.includes("FAILED COLD TREATMENT") ||
  (
    sourceStatusUpper.includes("FAILED") &&
    sourceStatusUpper.includes("COLD TREATMENT")
  )
) {
    return {
      level: "critical",
      label: "🔴 CT Failed",
      detail: sourceStatus
    };
  }

  if (
    sourceStatusUpper.includes("PASSED COLD TREATMENT")
  ) {
    return {
      level: "success",
      label: "🟢 CT Passed",
      detail: sourceStatus
    };
  }

  if (
    treatment.includes("CTIT") ||
    treatment.includes("COLD TREATMENT")
  ) {
    return {
      level: "cold-treatment",
      label: "❄️ CT",
      detail: sourceStatus
    };
  }

  if (
    sourceStatusUpper.includes("USDA") &&
    sourceStatusUpper.includes("PENDING")
  ) {
    return {
      level: "warning",
      label: "🟡 USDA Pending",
      detail: sourceStatus
    };
  }

  if (
    sourceStatusUpper.includes("PENDING")
  ) {
    return {
      level: "warning",
      label: "🟡 Release Pending",
      detail: sourceStatus
    };
  }

  if (treatment) {
    return {
      level: "info",
      label: `${container.treatment}`,
      detail: sourceStatus
    };
  }

  return null;
}

function getArrivalReleaseDetails(container) {
  const treatment = String(container?.treatment || "").trim();
  const sourceStatus = String(container?.source_status || "").trim();
  const upper = sourceStatus.toUpperCase();

  const items = [];

  if (treatment) {
    items.push({
      type: "treatment",
      label: `Treatment: ${treatment}`
    });
  }

  // 🟡 COLD TREATMENT — AWAITING FINAL RESULT
if (
  upper.includes("HAS NOT PASSED COLD TREATMENT") ||
  upper.includes("NOT PASSED COLD TREATMENT")
) {
  items.push({
    type: "warning",
    label: "Cold Treatment: Pending"
  });

// 🔴 CONFIRMED COLD TREATMENT FAILURE
} else if (
  upper.includes("CT FAILED") ||
  upper.includes("FAILED COLD TREATMENT")
) {
  items.push({
    type: "critical",
    label: "Cold Treatment: Failed"
  });

// 🟢 COLD TREATMENT PASSED
} else if (upper.includes("PASSED COLD TREATMENT")) {
  items.push({
    type: "success",
    label: "Cold Treatment: Passed"
  });
}

  if (upper.includes("PENDING INSPECTION")) {
    items.push({
      type: "warning",
      label: "Inspection: Pending"
    });
  }

  if (upper.includes("USDA") && upper.includes("PENDING")) {
    items.push({
      type: "warning",
      label: "USDA: Pending"
    });
  }

  return {
    items,
    sourceStatus
  };
}

function getQcGradeColorClass(grade) {
  const value = String(grade || "")
    .trim()
    .toUpperCase();

  if (value === "A1") {
    return "qcGradeBlue";
  }

  if (["A2", "B2"].includes(value)) {
    return "qcGradeGreen";
  }

  if (["A3", "B3", "C2", "C3"].includes(value)) {
    return "qcGradeYellow";
  }

  if (["A4", "B4", "C4"].includes(value)) {
    return "qcGradeRed";
  }

  return "qcGradeNeutral";
}

function renderArrivalDetails(
  lines,
  container,
  inspectionSamples = []
) {
   const isHistoricalView =
  currentArrivalView === "historical";

  // 🫘 HISTORY — FILTER MANIFEST DETAIL BY VARIETY
const selectedHistoryVariety = isHistoricalView
  ? ($("historyVarietyFilter")?.value || "").trim().toLowerCase()
  : "";

const visibleHistoryLines = selectedHistoryVariety
  ? lines.filter(line =>
      String(line.variety || "")
        .split(",")
        .some(v => v.trim().toLowerCase() === selectedHistoryVariety)
    )
  : lines;

   const treatmentAlert = getArrivalTreatmentAlert(container);
   const releaseDetails = getArrivalReleaseDetails(container);

  if (!lines.length) {
    return `
      <tr class="arrivalDetailRow">
        <td colspan="11">
          <div class="arrivalDetailBox">
            <h3>📦 Container Composition</h3>
            ${releaseDetails.items.length || releaseDetails.sourceStatus ? `
    <div class="arrivalReleaseBox">
    <strong>Treatment & Release</strong>
    <div class="arrivalReleaseItems">
      ${releaseDetails.items.map(item => `
        <span class="arrivalReleaseBadge ${item.type}">
          ${
            item.type === "critical" ? "🔴" :
            item.type === "success" ? "🟢" :
            item.type === "warning" ? "🟡" :
            "❄️"
          }
          ${item.label}
        </span>
      `).join("")}
    </div>

    ${releaseDetails.sourceStatus ? `
    <div class="arrivalReleaseSource">
        JK Fresh Status: ${releaseDetails.sourceStatus}
    </div>
    ` : ""}
    </div>
` : ""}

<p>No manifest details found for this container.</p>
          </div>
        </td>
      </tr>
    `;
  }

  // 🫘 HISTORY — LOTS BASED ON VISIBLE VARIETY
const uniqueLots = [
  ...new Set(
    visibleHistoryLines
      .map(x => x.lot)
      .filter(Boolean)
  )
];

// 🫘 HISTORY — SUBGROWERS BASED ON VISIBLE VARIETY
const uniqueSubgrowers = [
  ...new Set(
    visibleHistoryLines
      .map(x => x.subgrower)
      .filter(Boolean)
  )
];

// 🫘 HISTORY — PACK DATES BASED ON VISIBLE VARIETY
const uniquePackDates = [
  ...new Set(
    visibleHistoryLines
      .map(x => x.pack_date)
      .filter(Boolean)
  )
];

// 🫘 HISTORY — TOTAL BOXES BASED ON VISIBLE VARIETY
const totalBoxes = visibleHistoryLines.reduce(
  (sum, x) => sum + (Number(x.boxes) || 0),
  0
);

// 🫘 HISTORY — TEMP RECORDERS BASED ON VISIBLE LINES
const tempRecorderCount = visibleHistoryLines.filter(
  x => String(x.condition || "").trim().toLowerCase() === "temp recorder"
).length;

// 🫘 ARRIVALS — SAFE PALLET NUMBER NORMALIZATION

function normalizeArrivalPallet(value) {

  const pallet = String(value ?? "").trim();

  if (/^\d+$/.test(pallet)) {
    return pallet.replace(/^0+(?=\d)/, "");
  }

  return pallet;
}

// 🫘 HISTORY — PALLETS BASED ON VISIBLE VARIETY
const manifestPalletNumbers = new Set(
  (visibleHistoryLines || [])
    .map(line => String(line.pallet_number || "").trim())
    .filter(Boolean)
);

// 🫘 ARRIVALS — NORMALIZED PALLET MATCHING

const normalizedManifestPallets = new Map();

manifestPalletNumbers.forEach(pallet => {

  const key = normalizeArrivalPallet(pallet);

  if (!normalizedManifestPallets.has(key)) {
    normalizedManifestPallets.set(key, []);
  }

  normalizedManifestPallets.get(key).push(pallet);

});

function resolveArrivalPallet(value) {

  const original = String(value ?? "").trim();

  if (!original) return "";

  // Prefer exact matches
  if (manifestPalletNumbers.has(original)) {
    return original;
  }

  const matches =
    normalizedManifestPallets.get(
      normalizeArrivalPallet(original)
    ) || [];

  // Accept only unambiguous normalized matches
  return matches.length === 1 ? matches[0] : "";

}

const inspectedPalletNumbers = new Set(
  (inspectionSamples || [])
    .filter(sample =>
      String(
        sample.qc_inspections?.inspection_type || ""
      ).toLowerCase() === "inbound"
    )
    .map(sample =>
      resolveArrivalPallet(sample.pallet_number)
    )
    .filter(Boolean)
);

const manifestPalletCount = manifestPalletNumbers.size;
const inspectedPalletCount = inspectedPalletNumbers.size;

const notSampledPalletCount = Math.max(
  manifestPalletCount - inspectedPalletCount,
  0
);

const inspectionCoverage = manifestPalletCount
  ? Math.round(
      (inspectedPalletCount / manifestPalletCount) * 100
    )
  : 0;

const inspectionByPallet = {};

(inspectionSamples || [])
  .filter(sample =>
    String(
      sample.qc_inspections?.inspection_type || ""
    ).toLowerCase() === "inbound"
  )
  .forEach(sample => {
    const palletNumber =
  resolveArrivalPallet(sample.pallet_number);

    if (!palletNumber) return;

    inspectionByPallet[palletNumber] = {
      qc_grade: sample.qc_grade || "",
      quality: sample.quality || "",
      condition: sample.condition || "",
      source_sheet_id:
        sample.qc_inspections?.source_sheet_id || ""
    };
  });

console.log(
  "🔎 PALLET MAP:",
  container.container,
  inspectionByPallet
);

// 🫘 DEBUG — GRAPE INSPECTION MATCHING
console.log("🍇 QC DEBUG:", {
  container: container.container,
  manifestPallets: [...manifestPalletNumbers],
  inspectionSamples: inspectionSamples,
  inspectedPallets: [...inspectedPalletNumbers],
  inspectionCoverage: inspectionCoverage
});

const pendingLotGroups = Object.values(
  lines
    .filter(x => !String(x.lot || "").trim())
    .reduce((acc, x) => {
      const key = [
        x.commodity || "",
        x.variety || ""
      ].join("|");

      if (!acc[key]) {
        acc[key] = {
          commodity: x.commodity || "",
          variety: x.variety || "",
          pallets: 0,
          boxes: 0
        };
      }

      acc[key].pallets += 1;
      acc[key].boxes += Number(x.boxes || 0);

      return acc;
    }, {})
);

const groupedLines = Object.values(
  visibleHistoryLines.reduce((acc, x) => {
    const key = [
      x.lot,
      x.commodity,
      x.variety,
      x.subgrower,
      x.pack_date,
      x.pack_style,
      x.size,
      x.label
    ].join("|");

    if (!acc[key]) {
      acc[key] = {
        lot: x.lot,
        commodity: x.commodity,
        variety: x.variety,
        subgrower: x.subgrower,
        pack_date: x.pack_date,
        pack_style: x.pack_style,
        size: x.size,
        label: x.label,
        recorder_code: x.recorder_code,
        temp_rec_loc: x.temp_rec_loc,
        condition: x.condition,
        pallet_numbers: [],
        manifest_line_ids: [],
        pallets: 0,
        boxes: 0
      };
    }

    acc[key].pallets += 1;
    acc[key].boxes += Number(x.boxes || 0);
    if (x.id) {
    acc[key].manifest_line_ids.push(x.id);
}
    if (x.pallet_number) {
  acc[key].pallet_numbers.push(x.pallet_number);
}

    return acc;
  }, {})
);

console.table(
  groupedLines.map(group => ({
    lot: group.lot,
    variety: group.variety,
    pack_date: group.pack_date,
    manifest_line_ids: group.manifest_line_ids.join(", "),
    matching_verifications: group.manifest_line_ids.filter(
      id => window.packDateVerificationByLineId?.[id]
    ).length
  }))
);

// 🫘 PACK DATE — VERIFICATION BY SEGREGATION

groupedLines.forEach(group => {
  const verifications = group.manifest_line_ids
    .map(id => window.packDateVerificationByLineId?.[id])
    .filter(Boolean);

  group.pack_date_verification = verifications.sort(
    (a, b) => new Date(b.verified_at) - new Date(a.verified_at)
  )[0] || null;
});

// 🫘 WALMART SCAN — VERIFICATION BY SEGREGATION

groupedLines.forEach(group => {
    group.walmart_scan_required =
    String(group.commodity || "").toUpperCase().includes("GRAPE") &&
    /\bBAG\b/i.test(String(group.pack_style || ""));
  const verifications = group.manifest_line_ids
    .map(id => window.walmartScanVerificationByLineId?.[id])
    .filter(Boolean);

  group.walmart_scan_verification = verifications.sort(
    (a, b) => new Date(b.verified_at) - new Date(a.verified_at)
  )[0] || null;
});

  return `
    <tr class="arrivalDetailRow">
      <td colspan="11">
        <div class="arrivalDetailBox">
          <h3>📦 Container Composition</h3>

        ${releaseDetails.items.length || releaseDetails.sourceStatus ? `
        <div class="arrivalReleaseBox">
        <strong>Treatment & Release</strong>

         <div class="arrivalReleaseItems">
         ${releaseDetails.items.map(item => `
         <span class="arrivalReleaseBadge ${item.type}">
          ${
            item.type === "critical" ? "🔴" :
            item.type === "success" ? "🟢" :
            item.type === "warning" ? "🟡" :
            "❄️"
          }
          ${item.label}
          </span>
         `).join("")}
         </div>

         ${releaseDetails.sourceStatus ? `
         <div class="arrivalReleaseSource">
         JK Fresh Status: ${releaseDetails.sourceStatus}
         </div>
         ` : ""}
          </div>
         ` : ""}

          ${treatmentAlert ? `
          <div class="arrivalTreatmentAlert ${treatmentAlert.level}">
          <strong>${escapeHtml(treatmentAlert.label)}</strong>
          ${treatmentAlert.detail
          ? `<span>${escapeHtml(treatmentAlert.detail)}</span>`
          : ""}
          </div>
          ` : ""}

          ${!isHistoricalView ? `
          <div class="containerTempRow">
          <span><strong>🌡 Set Temperature</strong></span>

          <input
  type="text"
  id="set-temp-${container.id}"
  value="${container.set_temperature || ""}"
  placeholder="e.g. 34°F"
  ${typeof hasPermission !== "function" || !hasPermission("arrivals.edit_temperature") ? "disabled" : ""}
/>

<button
  class="secondaryBtn"
  ${typeof hasPermission !== "function" || !hasPermission("arrivals.edit_temperature") ? "disabled" : ""}
  onclick="saveContainerSetTemperature('${container.id}')">
  Save
</button>
         </div>

         ${pendingLotGroups.length ? `
         <div class="lotPendingBox">
         <strong>⚠ Lot Pending Assignment</strong>

         ${pendingLotGroups.map(g => `
         <div class="lotPendingRow">
         <span>
          ${g.commodity || "-"} / ${g.variety || "-"}
          · ${g.pallets} pallets
          · ${g.boxes.toLocaleString()} cases
         </span>

        <input
  type="text"
  placeholder="Enter Lot"
  id="lot-${lines[0]?.container_id}-${g.commodity}-${g.variety}"
  ${typeof hasPermission !== "function" || !hasPermission("arrivals.edit_lot") ? "disabled" : ""}
/>

<button
  class="secondaryBtn"
  ${typeof hasPermission !== "function" || !hasPermission("arrivals.edit_lot") ? "disabled" : ""}
  onclick="assignManifestLot(
    '${lines[0]?.container_id}',
    '${String(g.commodity).replace(/'/g, "\\'")}',
    '${String(g.variety).replace(/'/g, "\\'")}'
  )">
  Assign Lot
</button>
      </div>
    `).join("")}
  </div>
` : ""}
` : ""}

${isHistoricalView && inspectedPalletCount > 0 ? `
  <div class="arrivalInspectionCoverage">
    <div>
      <strong>🔎 Inbound Inspection</strong>
    </div>

    <div>
      <strong>${inspectedPalletCount} of ${manifestPalletCount}</strong>
      pallets sampled ·
      <strong>${inspectionCoverage}% coverage</strong>
    </div>

    <div>
      ${notSampledPalletCount} pallets not sampled
    </div>
  </div>
` : ""}

<div class="arrivalDetailSummary">
            <span>${uniqueLots.length} Lots</span>
            <span>${uniqueSubgrowers.length} Subgrowers</span>
            <span>${uniquePackDates.length} Pack Dates</span>
            <span>${totalBoxes.toLocaleString()} Boxes</span>
            ${tempRecorderCount ? `
  <span>🌡 ${tempRecorderCount} Temp Recorder${tempRecorderCount !== 1 ? "s" : ""}</span>
` : ""}
          </div>

          <table class="arrivalDetailTable">
            <thead>
              <tr>
                <thead>
                <tr>
              <th>Lot</th>
              <th>Commodity</th>
              <th>Variety</th>
              <th>Subgrower</th>
              <th>Pack Date</th>
              ${isHistoricalView ? `
  <th>Pack Date Verification</th>
` : ""}
              <th>Pack</th>
              <th>Size</th>
              <th>Pallets</th>
              <th>Cases</th>
              <th>Pallet Numbers</th>
              <th>Label</th>
              <th>Condition</th>
              ${isHistoricalView ? `
  <th>Walmart Scan</th>
` : ""}
              </tr>
              </thead>
            <tbody>
              ${groupedLines.map(x => `
                <tr>
                  <td>${x.lot || "-"}</td>
                  <td>${x.commodity || "-"}</td>
                  <td>${x.variety || "-"}</td>
                  <td>${x.subgrower || "-"}</td>
                  <td>${x.pack_date || "-"}</td>
                  ${isHistoricalView ? `
                  <td>
                  <span
style="font-weight:600; cursor:pointer; text-decoration:underline;
color:${x.pack_date_verification?.result === "Match" ? "#15803d" :
x.pack_date_verification?.result === "Mismatch" ? "#dc2626" : "#d97706"};"
  onclick="openPackDateVerification('${x.pack_date || ""}', '${container.id}', '${x.manifest_line_ids[0] || ""}')"
>
${x.pack_date_verification?.result === "Match"
? "🟢 Match (Sampled)"
: x.pack_date_verification?.result === "Mismatch"
? "🔴 Mismatch"
: "🟡 Pending"}
</span>
                  </td>
                  ` : ""}
                  <td>${x.pack_style || "-"}</td>
                  <td>${x.size || "-"}</td>
                  <td>${x.pallets}</td>
                  <td>${Number(x.boxes || 0).toLocaleString()}</td>
                  <td>
  <div class="palletInspectionList">
    ${[...new Set(x.pallet_numbers)]
      .map(pallet => {
        const palletNumber = String(pallet || "").trim();
        const inspection = inspectionByPallet[palletNumber];

        return inspection
        ? `
        <span class="palletSampled">
        ✓ ${palletNumber}
        ${inspection.qc_grade
  ? `
    <strong class="qcGradeBadge ${getQcGradeColorClass(inspection.qc_grade)}">
      ${inspection.qc_grade}
    </strong>
  `
  : ""}
            </span>
          `
          : `
            <span class="palletNotSampled">
              ${palletNumber}
            </span>
          `;
      })
      .join("") || "-"}
  </div>
</td>
                  <td>${x.label || "-"}</td>
                  <td>
  ${
    String(x.condition || "").trim().toLowerCase() === "temp recorder"
      ? `<span class="tempRecorderBadge">🌡 Temp Recorder</span>`
      : (x.condition || "-")
  }
</td>
${isHistoricalView ? `
<td>
  ${!x.walmart_scan_required
    ? `<span style="color:#94a3b8; font-weight:500;">N/A</span>`
    : `
      <span
        style="font-weight:600; cursor:pointer; text-decoration:underline;
          color:${x.walmart_scan_verification?.result === "Pass" ? "#15803d" :
                  x.walmart_scan_verification?.result === "Fail" ? "#dc2626" : "#d97706"};"
        onclick="openWalmartScanVerification('${container.id}', '${x.manifest_line_ids[0] || ""}')"
      >
        ${x.walmart_scan_verification?.result === "Pass"
          ? "🟢 Pass"
          : x.walmart_scan_verification?.result === "Fail"
            ? "🔴 Fail"
            : "🟡 Pending"}
      </span>
    `}
</td>
` : ""}
  </tr>
  `).join("")}
  </tbody>
  </table>
  </div>
  </td>
  </tr>
  `;
}

window.assignManifestLot = async function assignManifestLot(
  containerId,
  commodity,
  variety
) {
    if (
    typeof hasPermission !== "function" ||
    !hasPermission("arrivals.edit_lot")
  ) {
    alert("You do not have permission to assign or modify Lot numbers.");
    return;
  }
  const inputId = `lot-${containerId}-${commodity}-${variety}`;
  const input = document.getElementById(inputId);

  if (!input) {
    alert("Lot input not found.");
    return;
  }

  const newLot = String(input.value || "").trim();

  if (!newLot) {
    alert("Please enter a Lot number.");
    return;
  }

  const { data: affectedLines, error: lookupError } =
    await supabaseClient
      .from("arrival_manifest_lines")
      .select("id, lot")
      .eq("container_id", containerId)
      .eq("commodity", commodity)
      .eq("variety", variety);

  if (lookupError) {
    console.error("Lot lookup error:", lookupError);
    alert("Unable to find manifest lines.");
    return;
  }

  if (!affectedLines?.length) {
    alert("No matching manifest lines found.");
    return;
  }

  const previousLots = [
    ...new Set(
      affectedLines
        .map(x => String(x.lot || "").trim())
        .filter(Boolean)
    )
  ];

  const { error: updateError } =
    await supabaseClient
      .from("arrival_manifest_lines")
      .update({
        lot: newLot,
        lot_source: "manual",
        lot_updated_at: new Date().toISOString()
      })
      .eq("container_id", containerId)
      .eq("commodity", commodity)
      .eq("variety", variety);

  if (updateError) {
    console.error("Lot assignment error:", updateError);
    alert("Unable to assign Lot: " + updateError.message);
    return;
  }

  const { data: allLines, error: allLinesError } =
    await supabaseClient
      .from("arrival_manifest_lines")
      .select("lot")
      .eq("container_id", containerId);

  if (!allLinesError) {
    const lots = [
      ...new Set(
        (allLines || [])
          .map(x => String(x.lot || "").trim())
          .filter(Boolean)
      )
    ];

    await supabaseClient
      .from("arrival_containers")
      .update({
        lot: lots.join(", ")
      })
      .eq("id", containerId);
  }

  if (previousLots.length) {
    alert(
      `Lot updated successfully.\n\n` +
      `${previousLots.join(", ")} → ${newLot}`
    );
  } else {
    alert(`Lot ${newLot} assigned successfully.`);
  }

  await loadInboundArrivals();
};

window.saveContainerSetTemperature = async function saveContainerSetTemperature(containerId) {
    if (
    typeof hasPermission !== "function" ||
    !hasPermission("arrivals.edit_temperature")
  ) {
    alert("You do not have permission to modify Set Temperature.");
    return;
  }
  const input = document.getElementById(`set-temp-${containerId}`);

  if (!input) {
    alert("Set temperature input not found.");
    return;
  }

  const value = String(input.value || "").trim();

  const { error } = await supabaseClient
    .from("arrival_containers")
    .update({
      set_temperature: value
    })
    .eq("id", containerId);

  if (error) {
    console.error("Set temperature save error:", error);
    alert("Unable to save set temperature: " + error.message);
    return;
  }

  alert(
    value
      ? `Set Temperature saved: ${value}`
      : "Set Temperature cleared."
  );

  await loadInboundArrivals();
};

// 🫘 ARRIVALS — MANIFEST CACHE

const arrivalManifestCache = new WeakMap();
const arrivalHeaderCache = new WeakMap();

let arrivalLoadSequence = 0;

// 🫘 ARRIVALS HISTORY — SMART FILTERS

function applyArrivalHistoryFilters() {

  expandedArrivalId = null;

  loadInboundArrivals({

    reuseArrivals: true,
    reuseManifest: true

  });

}

async function loadInboundArrivals(options = {}) {
  console.log("Loading arrivals...");

  const tbody = $("inboundTableBody");
  if (!tbody) return;

const loadSequence = ++arrivalLoadSequence;

if (options.reuseArrivals !== true) {
  arrivalHeaderCache.delete(tbody);
}

if (options.reuseManifest !== true) {
  arrivalManifestCache.delete(tbody);
}

  let arrivalsQuery = supabaseClient
  .from("arrival_containers")
  .select("*");

if (currentArrivalView === "live") {
  arrivalsQuery = arrivalsQuery
    .eq("active", true)
    .eq("data_type", "live")
    .not("status", "in", '("Report Sent","Cancelled / Diverted")');
}

if (currentArrivalView === "historical") {
  arrivalsQuery = arrivalsQuery
    .eq("data_type", "historical");
}

if (currentArrivalView === "all") {
  // show all arrival records
}

// 🫘 ARRIVALS — HEADER CACHE

let data;
let error = null;

const requestedView = currentArrivalView;

const isCurrentArrivalLoad = () =>
  loadSequence === arrivalLoadSequence &&
  $("inboundTableBody") === tbody &&
  currentArrivalView === requestedView;

const cachedArrivals =
  arrivalHeaderCache.get(tbody);

const canReuseArrivals =

  options.reuseArrivals === true &&

  cachedArrivals &&

  cachedArrivals.view === requestedView &&

  Date.now() - cachedArrivals.savedAt <
  (requestedView === "historical" ? 300000 : 60000);

if (canReuseArrivals) {

  data = [...cachedArrivals.rows];

  console.log(
    "🫘 ARRIVALS — HEADER CACHE HIT",
    data.length
  );

} else {

  const result = await arrivalsQuery;

if (!isCurrentArrivalLoad()) return;

data = result.data;
error = result.error;

  if (!error) {

    arrivalHeaderCache.set(tbody, {
      view: requestedView,
      rows: [...(data || [])],
      savedAt: Date.now()
    });

  } else {

    arrivalHeaderCache.delete(tbody);

    console.error("Load arrivals error:", error);

    tbody.innerHTML = `
      <tr>
        <td colspan="15">
          Error loading arrivals.
        </td>
      </tr>
    `;

    return;

  }

}

  const arrivalIds = (data || []).map(r => r.id);

// 🫘 ARRIVALS — MANIFEST CACHE LOOKUP

let manifestLines = [];
let manifestError = null;
let offset = 0;

const manifestCacheKey =
  [...arrivalIds].sort().join("|");

const cachedManifest =
  arrivalManifestCache.get(tbody);

const canReuseManifest =

  options.reuseManifest === true &&

  cachedManifest &&

  cachedManifest.key === manifestCacheKey &&

  Date.now() - cachedManifest.savedAt <
  (currentArrivalView === "historical" ? 300000 : 60000);

// 🫘 Reuse recently loaded manifests

if (canReuseManifest) {

  manifestLines = cachedManifest.lines;

  console.log(
    "🫘 ARRIVALS — MANIFEST CACHE HIT",
    manifestLines.length
  );

} else {

  while (arrivalIds.length > 0) {

    const { data: batch, error } =
      await supabaseClient
        .from("arrival_manifest_lines")
        .select("*")
        .in("container_id", arrivalIds)
        .order("id", { ascending: true })
        .range(offset, offset + 999);

if (!isCurrentArrivalLoad()) return;

    if (error) {

      manifestError = error;
      break;

    }

    manifestLines.push(...(batch || []));

    if (!batch || batch.length < 1000) {
      break;
    }

    offset += 1000;

  }

  if (!manifestError) {

    arrivalManifestCache.set(tbody, {
      key: manifestCacheKey,
      lines: manifestLines,
      savedAt: Date.now()
    });

  } else {

    arrivalManifestCache.delete(tbody);

  }

}
  console.log("🔎 MANIFEST LINES LOADED:", manifestLines?.length);

// 🫘 ARRIVALS — ON-DEMAND VERIFICATIONS

const verificationArrivalId =

  expandedArrivalId &&
  arrivalIds.includes(expandedArrivalId)

    ? expandedArrivalId
    : null;

const packDateVerificationByLineId = {};
const walmartScanVerificationByLineId = {};

if (verificationArrivalId) {

  const [packDateResult, walmartScanResult] =
    await Promise.all([

      supabaseClient
        .from("pack_date_verifications")
        .select("*")
        .eq("container_id", verificationArrivalId)
        .order("verified_at", { ascending: false }),

      supabaseClient
        .from("walmart_scan_verifications")
        .select("*")
        .eq("container_id", verificationArrivalId)
        .order("verified_at", { ascending: false })

    ]);

    if (!isCurrentArrivalLoad()) return;

  if (packDateResult.error) {
    console.error(
      "Pack Date error:",
      packDateResult.error
    );
  }

  if (walmartScanResult.error) {
    console.error(
      "Walmart Scan error:",
      walmartScanResult.error
    );
  }

  (packDateResult.data || []).forEach(v => {

    if (!packDateVerificationByLineId[v.manifest_line_id]) {

      packDateVerificationByLineId[v.manifest_line_id] = v;

    }

  });

  (walmartScanResult.data || []).forEach(v => {

    if (!walmartScanVerificationByLineId[v.manifest_line_id]) {

      walmartScanVerificationByLineId[v.manifest_line_id] = v;

    }

  });

  console.log("🫘 ARRIVALS — VERIFICATIONS ON DEMAND", {
    arrivalId: verificationArrivalId,
    packDate: packDateResult.data?.length || 0,
    walmart: walmartScanResult.data?.length || 0
  });

} else {

  console.log(
    "🫘 ARRIVALS — VERIFICATION LOAD SKIPPED"
  );

}

window.packDateVerificationByLineId =
  packDateVerificationByLineId;

window.walmartScanVerificationByLineId =
  walmartScanVerificationByLineId;
if (manifestError) {
  console.error("Manifest lines error:", manifestError);
}

// 🫘 ARRIVALS — ON-DEMAND QC INSPECTION SAMPLES

const inspectionSamples = [];
let inspectionSamplesError = null;

const detailArrivalId =
  expandedArrivalId &&
  arrivalIds.includes(expandedArrivalId)
    ? expandedArrivalId
    : null;

// 🫘 Only load samples when an arrival is expanded

if (detailArrivalId) {

  const inspectionPageSize = 500;

  const inspectionStart = performance.now();

  for (
    let start = 0;
    ;
    start += inspectionPageSize
  ) {

    const { data, error } = await supabaseClient
      .from("qc_inspection_samples")
      .select(`
        id,
        inspection_id,
        pallet_number,
        qc_grade,
        quality,
        condition,
        qc_inspections!inner (
          id,
          arrival_container_id,
          source_sheet_id,
          inspection_type
        )
      `)
      .eq(
        "qc_inspections.arrival_container_id",
        detailArrivalId
      )
      .order("id", { ascending: true })
      .range(
        start,
        start + inspectionPageSize - 1
      );

if (!isCurrentArrivalLoad()) return;

    if (error) {

      inspectionSamplesError = error;
      inspectionSamples.length = 0;

      break;
    }

    inspectionSamples.push(...(data || []));

    if (!data || data.length < inspectionPageSize) {
      break;
    }

  }

  console.log("🫘 ARRIVALS — QC SAMPLES ON DEMAND", {
    arrivalId: detailArrivalId,
    samples: inspectionSamples.length,
    elapsedMs: Math.round(
      performance.now() - inspectionStart
    )
  });

} else {

  console.log(
    "🫘 ARRIVALS — QC SAMPLE LOAD SKIPPED"
  );

}

if (inspectionSamplesError) {

  console.error(
    "Inspection samples error:",
    inspectionSamplesError
  );

}
    console.log("Supabase returned:", data);
    console.log(
  "🫘 CT CONTAINERS CHECK:",
  (data || [])
    .filter(r =>
      ["TTNU8149719", "MNBU4508502"].includes(r.container)
    )
    .map(r => ({
      container: r.container,
      active: r.active,
      data_type: r.data_type,
      status: r.status,
      eta: r.eta,
      warehouse_eta: r.warehouse_eta
    }))
);
    console.log("Supabase error:", error);

  if (error) {
    console.error("Load arrivals error:", error);
    tbody.innerHTML = `<tr><td colspan="11">Error loading arrivals.</td></tr>`;
    return;
  }

  if (!data || !data.length) {
  tbody.innerHTML = `<tr><td colspan="11">No arrivals found.</td></tr>`;
  return;
}

const linesByContainerId = {};

(manifestLines || []).forEach(line => {
  if (!line.container_id) return;

  if (!linesByContainerId[line.container_id]) {
    linesByContainerId[line.container_id] = [];
  }

  linesByContainerId[line.container_id].push(line);
});

const inspectionSamplesByContainerId = {};
console.log(
  "🔎 SHERLOCK SUDU8234302:",
  (manifestLines || []).filter(line =>
    line.container_id ===
    data.find(r =>
      r.container === "SUDU8234302" &&
      String(r.po) === "8458"
    )?.id
  )
);

(inspectionSamples || []).forEach(sample => {
  const containerId =
    sample.qc_inspections?.arrival_container_id;

  if (!containerId) return;

  if (!inspectionSamplesByContainerId[containerId]) {
    inspectionSamplesByContainerId[containerId] = [];
  }

  inspectionSamplesByContainerId[containerId].push(sample);
});

console.log(
  "🔎 SHERLOCK BY CONTAINER:",
  inspectionSamplesByContainerId
);

const today = new Date();
today.setHours(0, 0, 0, 0);

const startDate = new Date(today);
startDate.setDate(startDate.getDate() - 7);

// 🫘 HISTORY — INITIALIZE DATE FILTERS
if (currentArrivalView === "historical") {
  const yearSelect = $("historyYearFilter");
  const monthSelect = $("historyMonthFilter");

  if (yearSelect && monthSelect) {
    const selectedYear = yearSelect.value;

    const years = [...new Set(
      data
        .map(r => String(r.warehouse_eta || "").slice(0, 4))
        .filter(y => /^\d{4}$/.test(y))
    )].sort((a, b) => b.localeCompare(a));

    yearSelect.innerHTML =
      `<option value="">All Years</option>` +
      years.map(y => `<option value="${y}">${y}</option>`).join("");

    yearSelect.value = years.includes(selectedYear) ? selectedYear : "";

    yearSelect.onchange = applyArrivalHistoryFilters;
    monthSelect.onchange = applyArrivalHistoryFilters;
  }
}

// 🫘 HISTORY — GROWER FILTER OPTIONS
if (currentArrivalView === "historical") {
  const growerSelect = $("historyGrowerFilter");

  if (growerSelect) {
    const selectedGrower = growerSelect.value;

    const growers = [...new Set(
      data
        .map(r => String(r.grower || "").trim())
        .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));

    growerSelect.innerHTML =
      `<option value="">All Growers</option>` +
      growers.map(g => `
        <option value="${escapeHtml(g)}">${escapeHtml(g)}</option>
      `).join("");

    growerSelect.value = growers.includes(selectedGrower)
      ? selectedGrower
      : "";

    growerSelect.onchange = applyArrivalHistoryFilters;
  }
}

// 🫘 HISTORY — COMMODITY FILTER OPTIONS
if (currentArrivalView === "historical") {
  const commoditySelect = $("historyCommodityFilter");

  if (commoditySelect) {
    const selectedCommodity = commoditySelect.value;

    // 🫘 HISTORY — NORMALIZE COMMODITY OPTIONS
const normalizeCommodity = value => {
  const name = String(value || "").trim().toLowerCase();

  if (name.includes("grape")) return "Grapes";
  if (name.includes("lemon")) return "Lemon";
  if (name.includes("mandarin")) return "Mandarin";
  if (name.includes("orange")) return "Orange";
  if (name.includes("clementine")) return "Clementine";

  return name
    ? name.charAt(0).toUpperCase() + name.slice(1)
    : "";
};

const commodities = [...new Set(
  [
    ...(data || []).map(r => r.commodity),
    ...(manifestLines || []).map(line => line.commodity)
  ]
    .flatMap(value => String(value || "").split(","))
    .map(normalizeCommodity)
    .filter(Boolean)
)].sort((a, b) => a.localeCompare(b));

    commoditySelect.innerHTML =
      `<option value="">All Commodities</option>` +
      commodities.map(c => `
        <option value="${escapeHtml(c)}">${escapeHtml(c)}</option>
      `).join("");

    commoditySelect.value = commodities.includes(selectedCommodity)
      ? selectedCommodity
      : "";

    commoditySelect.onchange = applyArrivalHistoryFilters;
  }
}

// 🫘 HISTORY — VARIETY FILTER OPTIONS
if (currentArrivalView === "historical") {
  const varietySelect = $("historyVarietyFilter");
  const selectedCommodity = $("historyCommodityFilter")?.value || "";

  if (varietySelect) {
    const selectedVariety = varietySelect.value;

    const normalizeCommodityName = value => {
      const name = String(value || "").trim().toLowerCase();

      if (name.includes("grape")) return "Grapes";
      if (name.includes("lemon")) return "Lemon";
      if (name.includes("mandarin")) return "Mandarin";
      if (name.includes("orange")) return "Orange";
      if (name.includes("clementine")) return "Clementine";

      return name;
    };

    const varieties = [...new Set(
      (manifestLines || [])
        .filter(line => {
          if (!selectedCommodity) return true;

          return String(line.commodity || "")
            .split(",")
            .some(c =>
              normalizeCommodityName(c) === selectedCommodity
            );
        })
        .flatMap(line => String(line.variety || "").split(","))
        .map(v => v.trim())
        .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));

    varietySelect.innerHTML =
      `<option value="">All Varieties</option>` +
      varieties.map(v => `
        <option value="${escapeHtml(v)}">${escapeHtml(v)}</option>
      `).join("");

    varietySelect.value = varieties.includes(selectedVariety)
      ? selectedVariety
      : "";

    varietySelect.onchange = applyArrivalHistoryFilters;
  }
}

const sortedData = data.sort((a, b) => {
  const dateA = a.warehouse_eta
    ? parseEtaDate(a.warehouse_eta)
    : null;

  const dateB = b.warehouse_eta
    ? parseEtaDate(b.warehouse_eta)
    : null;

  // Containers without Warehouse ETA go last
  if (!dateA && !dateB) return 0;
  if (!dateA) return 1;
  if (!dateB) return -1;

  // History: newest first
  if (currentArrivalView === "historical") {
    return dateB - dateA;
  }

  // Arrivals: earliest first
  return dateA - dateB;
});

renderArrivalHealthSummary(sortedData);
// 🫘 LIVE ARRIVALS — POPULATE FILTER OPTIONS

if (currentArrivalView === "live") {

  const splitFilterValues = value =>
    String(value || "")
      .split(",")
      .map(v => v.trim())
      .filter(Boolean);

  const getManifestValues = (r, field) => {

    const lines = linesByContainerId[r.id] || [];

    const values = lines.flatMap(line =>
      splitFilterValues(line[field])
    );

    return values.length
      ? values
      : splitFilterValues(r[field]);

  };

  const populateLiveFilter = (id, values, defaultLabel) => {

    const select = $(id);

    if (!select) return;

    const previousValue = select.value;

    const unique = [...new Set(
      values.map(v => String(v || "").trim())
        .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));

    select.innerHTML =
      `<option value="">${defaultLabel}</option>` +
      unique.map(value =>
        `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`
      ).join("");

    select.value = unique.includes(previousValue)
      ? previousValue
      : "";

  };

// 🫘 FILTER DEPENDENCY — COMMODITY

const selectedLiveCommodity =
  $("liveCommodityFilter")?.value || "";

const commodityScopedData = sortedData.filter(r =>
  !selectedLiveCommodity ||
  getManifestValues(r, "commodity").some(value =>
    value.toLowerCase() === selectedLiveCommodity.toLowerCase()
  )
);

  populateLiveFilter(
    "liveWarehouseFilter",
    sortedData.map(r => r.warehouse),
    "All Warehouses"
  );

  populateLiveFilter(
    "liveCommodityFilter",
    sortedData.flatMap(r => getManifestValues(r, "commodity")),
    "All Commodities"
  );

  populateLiveFilter(
  "liveGrowerFilter",
  commodityScopedData.map(r => r.grower),
  "All Growers"
);

populateLiveFilter(
  "liveVarietyFilter",
  commodityScopedData.flatMap(r => getManifestValues(r, "variety")),
  "All Varieties"
);

  populateLiveFilter(
    "liveOriginFilter",
    sortedData.map(r => r.origin),
    "All Origins"
  );

  populateLiveFilter(
    "liveStatusFilter",
    sortedData.map(r => r.status),
    "All Statuses"
  );

  populateLiveFilter(
    "livePriorityFilter",
    sortedData.map(r =>
      !r.priority || r.priority === "High"
        ? "Normal"
        : r.priority
    ),
    "All Priorities"
  );

}

console.log("🕵️ AVENGERS FILTER:", {
  filter: currentArrivalHealthFilter,
  containerInSortedData: sortedData.some(
    r => r.container === "SUDU8234302"
  ),
  containerPO: sortedData.find(
    r => r.container === "SUDU8234302"
  )?.po
});

const healthFilteredData =
  currentArrivalHealthFilter === "all"
    ? sortedData
    : sortedData.filter(r => {
        if (currentArrivalHealthFilter === "delayed") {
          return isArrivalAttention(r);
        }
if (currentArrivalHealthFilter === "today") {
  return Boolean(r.warehouse_eta) &&
         getEtaHealth(r.warehouse_eta) === "today";
}
// 🫘 TOMORROW — ONLY SCHEDULED WAREHOUSE ETA

if (currentArrivalHealthFilter === "tomorrow") {
  return Boolean(r.warehouse_eta) &&
         getEtaHealth(r.warehouse_eta) === "tomorrow";
}
        return getEtaHealth(r.warehouse_eta || r.eta) === currentArrivalHealthFilter;
      });

const searchValue = ($("arrivalSearch")?.value || "").toLowerCase().trim();

// 🫘 HISTORY — YEAR & MONTH FILTERS
const historyYear = $("historyYearFilter")?.value || "";
const historyMonth = $("historyMonthFilter")?.value || "";

// 🫘 HISTORY — ISO WEEK FILTER
const historyWeek = $("historyWeekFilter")?.value || "";
const historyGrower = $("historyGrowerFilter")?.value || "";
const historyCommodity = $("historyCommodityFilter")?.value || "";
const historyVariety = $("historyVarietyFilter")?.value || "";

function getHistoryISOWeek(dateString) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString || "")) return "";

  const date = new Date(`${dateString}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";

  date.setUTCDate(
    date.getUTCDate() + 4 - (date.getUTCDay() || 7)
  );

  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));

  return String(Math.ceil(
    (((date - yearStart) / 86400000) + 1) / 7
  )).padStart(2, "0");
}

// Fill Week dropdown without losing the selected week
const historyWeekSelect = $("historyWeekFilter");

if (currentArrivalView === "historical" && historyWeekSelect) {
  const selectedWeek = historyWeekSelect.value;

  historyWeekSelect.innerHTML =
    `<option value="">All Weeks</option>` +
    Array.from({ length: 53 }, (_, i) => {
      const week = String(i + 1).padStart(2, "0");
      return `<option value="${week}">Week ${week}</option>`;
    }).join("");

  historyWeekSelect.value = selectedWeek;
  historyWeekSelect.onchange = applyArrivalHistoryFilters;
}

const historyDateFilteredData =
  currentArrivalView === "historical"
    ? healthFilteredData.filter(r => {
        const date = String(r.warehouse_eta || "");

        const matchesYear =
          !historyYear || date.startsWith(historyYear + "-");

        const matchesMonth =
          !historyMonth || date.slice(5, 7) === historyMonth;

        const matchesWeek =
  !historyWeek ||
  getHistoryISOWeek(date) === historyWeek;

const matchesGrower =
  !historyGrower || r.grower === historyGrower;

  // 🫘 HISTORY — COMMODITY FILTER
const containerLines = linesByContainerId[r.id] || [];

const matchesCommodity =
  !historyCommodity ||
  containerLines.some(line =>
    String(line.commodity || "")
      .split(",")
      .map(c => c.trim().toLowerCase())
      .includes(historyCommodity.toLowerCase())
  ) ||
  String(r.commodity || "")
    .split(",")
    .map(c => c.trim().toLowerCase())
    .includes(historyCommodity.toLowerCase());

// 🫘 HISTORY — VARIETY FILTER
const matchesVariety =
  !historyVariety ||
  containerLines.some(line =>
    String(line.variety || "")
      .split(",")
      .some(v =>
        v.trim().toLowerCase() === historyVariety.toLowerCase()
      )
  ) ||
  String(r.variety || "")
    .split(",")
    .some(v =>
      v.trim().toLowerCase() === historyVariety.toLowerCase()
    );

return matchesYear &&
       matchesMonth &&
       matchesWeek &&
       matchesGrower &&
       matchesCommodity &&
       matchesVariety;

      })
    : healthFilteredData;

// 🫘 LIVE ARRIVALS — APPLY ADVANCED FILTERS

const liveFilteredData = currentArrivalView === "live"
  ? historyDateFilteredData.filter(r => {

      const lines = linesByContainerId[r.id] || [];

      const normalize = value =>
        String(value || "").trim().toLowerCase();

      const matchesField = (id, value) => {
        const selected = normalize($(id)?.value);
        return !selected || normalize(value) === selected;
      };

      const matchesManifest = (id, field) => {

        const selected = normalize($(id)?.value);

        if (!selected) return true;

        const values = lines
          .flatMap(line => String(line[field] || "").split(","))
          .map(normalize)
          .filter(Boolean);

        const available = values.length
          ? values
          : String(r[field] || "").split(",").map(normalize);

        return available.includes(selected);

      };

      const priority =
        !r.priority || r.priority === "High"
          ? "Normal"
          : r.priority;

      return (
        matchesField("liveWarehouseFilter", r.warehouse) &&
        matchesManifest("liveCommodityFilter", "commodity") &&
        matchesField("liveGrowerFilter", r.grower) &&
        matchesManifest("liveVarietyFilter", "variety") &&
        matchesField("liveOriginFilter", r.origin) &&
        matchesField("liveStatusFilter", r.status) &&
        matchesField("livePriorityFilter", priority) &&
        matchesField("liveWarehouseEtaFilter", r.warehouse_eta)
      );

    })
  : historyDateFilteredData;

const tableData = liveFilteredData.filter(r => {
  const lines = linesByContainerId[r.id] || [];
  if (r.container === "SUDU8234302") {
  console.log("🔎 SHERLOCK RENDER:", {
    containerId: r.id,
    palletsFound: lines.length,
    lot: r.lot
  });
}

const text = [
  r.container,
  r.po,
  r.grower,
  r.origin,
  r.status,
  r.priority,
  r.treatment,
  r.source_status,

  ...lines.map(x => x.lot),
  ...lines.map(x => x.commodity),
  ...lines.map(x => x.variety),
  ...lines.map(x => x.subgrower),
  ...lines.map(x => x.label),
  ...lines.map(x => x.pack_date),
  ...lines.map(x => x.pallet_number)
]
  .filter(Boolean)
  .join(" ")
  .toLowerCase();

return !searchValue || text.includes(searchValue);
});

  if (!tableData.length) {
  tbody.innerHTML = `<tr><td colspan="11">No arrivals in this category.</td></tr>`;
  return;
}

  tbody.innerHTML = tableData.map(r => {
  const lines = linesByContainerId[r.id] || [];

  const inspectionSamplesForContainer =
  inspectionSamplesByContainerId[r.id] || [];

  const treatmentAlert = getArrivalTreatmentAlert(r);

  const lotSummary =
    [...new Set(lines.map(x => x.lot).filter(Boolean))].join(", ") ||
    r.lot ||
    "-";

  const commoditySummary =
    [...new Set(lines.map(x => x.commodity).filter(Boolean))].join(", ") ||
    r.commodity ||
    "-";

  const varietySummary =
    [...new Set(lines.map(x => x.variety).filter(Boolean))].join(", ") ||
    r.variety ||
    "-";

    return `
<tr class="arrivalRow priority-${String(r.priority || "Normal").toLowerCase()}">
  <td>
    <button
      class="expandBtn"
      onclick="toggleArrivalDetails('${r.id}')">
      ${expandedArrivalId === r.id ? "▼" : "▶"}
      </button>
      </td>
${currentArrivalView === "live" ? `

  <td style="text-align:center;">

    <span
      class="arrivalLogisticsSignal"
      data-arrival-logistics-id="${escapeHtml(String(r.id))}"
      role="img"
      tabindex="0"
      aria-label="Logistics status pending"
      title="Logistics status pending"
      style="
        display:inline-block;
        width:13px;
        height:13px;
        border-radius:50%;
        background:#cbd5e1;
        vertical-align:middle;
      ">
    </span>

  </td>

` : ""}
      <td>${r.eta || "-"}</td>

<td>
  <input
    type="text"
    value="${r.warehouse || ""}"
    placeholder="WH"
    class="${r.warehouse ? "arrival-field-filled" : ""}"
    data-id="${r.id}"
    ${typeof hasPermission !== "function" || !hasPermission("arrivals.edit_warehouse") ? "disabled" : ""}
    onchange="window.updateArrivalField(this.dataset.id, 'warehouse', this.value)"
  >
</td>

<td>
  <input
    type="date"
    value="${r.warehouse_eta || ""}"
    class="${r.warehouse_eta ? "arrival-field-filled" : ""}"
    data-id="${r.id}"
    ${typeof hasPermission !== "function" || !hasPermission("arrivals.edit_eta") ? "disabled" : ""}
    onchange="window.updateArrivalField(this.dataset.id, 'warehouse_eta', this.value)"
  >
</td>

<td>
  <input
    type="text"
    value="${r.door || ""}"
    placeholder="Door"
    class="${r.door ? "arrival-field-filled" : ""}"
    data-id="${r.id}"
    ${typeof hasPermission !== "function" || !hasPermission("arrivals.edit_door") ? "disabled" : ""}
    onchange="window.updateArrivalField(this.dataset.id, 'door', this.value)"
  >
</td>

<td>
  <div>${r.container || "-"}</div>

      ${treatmentAlert ? `
      <div class="arrivalTreatmentBadge ${treatmentAlert.level}">
      ${treatmentAlert.label}
      </div>
      ` : ""}
      </td>
      <td>${r.po || "-"}</td>
      <td>${lotSummary}</td>
      <td>${r.grower || "-"}</td>
      <td>${commoditySummary}</td>
      <td>${varietySummary}</td>
      <td>${r.origin || "-"}</td>
      ${currentArrivalView === "historical"
  ? `
    <td>
  <button
    class="secondaryBtn"
    onclick="openArrivalNotes('${r.id}')">
    💬 Arrival Notes
  </button>

  ${renderArrivalTimelineButton(r.id)}

</td>
  `
  : `
    <td>
      <select
  data-id="${r.id}"
${typeof hasPermission !== "function" || !hasPermission("arrivals.edit_status") ? "disabled" : ""}
  onchange="window.updateArrivalField(this.dataset.id, 'status', this.value)">
        <option value="">Select Status</option>
        <option value="Expected" ${r.status === "Expected" ? "selected" : ""}>Expected</option>
        <option value="At Door" ${r.status === "At Door" ? "selected" : ""}>🟢 At Door</option>
        <option value="Sampling" ${r.status === "Sampling" ? "selected" : ""}>🟡 Sampling</option>
        <option value="Inspection Finished" ${r.status === "Inspection Finished" ? "selected" : ""}>✅ Inspection Finished</option>
        <option value="Report Sent" ${r.status === "Report Sent" ? "selected" : ""}>📧 Report Sent</option>
        <option value="Cancelled / Diverted" ${r.status === "Cancelled / Diverted" ? "selected" : ""}>🚫 Cancelled / Diverted</option>
      </select>
    </td>

    <td>
    <div style="display:flex; align-items:center; gap:4px; white-space:nowrap;">
      <select
  data-id="${r.id}"
${typeof hasPermission !== "function" || !hasPermission("arrivals.edit_priority") ? "disabled" : ""}
  onchange="window.updateArrivalField(this.dataset.id, 'priority', this.value)">
        <option value="Low" ${r.priority === "Low" ? "selected" : ""}>Low</option>
        <option value="Normal" ${!r.priority || r.priority === "Normal" || r.priority === "High" ? "selected" : ""}>Normal</option>
        <option value="Critical" ${r.priority === "Critical" ? "selected" : ""}>Critical</option>
        <option value="Lotted" ${r.priority === "Lotted" ? "selected" : ""}>Lotted</option>
      </select>
     ${r.warehouse_eta ? `
  <button
    type="button"
    class="secondaryBtn"
    style="margin-left:4px; padding:3px 6px; min-width:auto;"
    title="Arrival Notes"
    onclick="openArrivalNotes('${r.id}')">
    💬
  </button>
` : ""}

${renderArrivalTimelineButton(r.id)}

</td>
    </td>
  `
}
    </tr>
    ${(() => {

    return expandedArrivalId === r.id
    ? renderArrivalDetails(
        lines,
        r,
        inspectionSamplesForContainer
      )
    : "";
})()}

    `;
}).join("");

if (currentArrivalView === "live") {
  loadArrivalLogisticsSignals(tbody);
}

}

// 🫘 ARRIVALS — JKF LOGISTICS SIGNALS

async function loadArrivalLogisticsSignals(tbody) {

  if (!tbody || !hasPermission("arrivals.view")) return;
const snapshotInfo = $("arrivalLogisticsSnapshot");

  const signals = Array.from(
    tbody.querySelectorAll(".arrivalLogisticsSignal")
  );

  if (!signals.length) return;

const signalLoadSequence = arrivalLoadSequence;

const { data, error } = await supabaseClient
  .rpc("get_arrival_logistics_signals");

if (
  signalLoadSequence !== arrivalLoadSequence ||
  $("inboundTableBody") !== tbody ||
  currentArrivalView !== "live"
) return;

if (error) {

    console.error("🫘 JKF — LOGISTICS SIGNAL ERROR", error);

    if (snapshotInfo?.isConnected) {
    snapshotInfo.textContent = "JKF status unavailable";
  }

    signals.forEach(signal => {

      if (!signal.isConnected) return;

      signal.title = "Unable to load logistics status";
      signal.setAttribute("aria-label", signal.title);

    });

    return;
  }

  if (snapshotInfo?.isConnected) {

  const snapshot = String(
    data?.[0]?.snapshot_local_at || ""
  );

  snapshotInfo.textContent = snapshot
    ? `JKF snapshot: ${snapshot.slice(5, 7)}/${snapshot.slice(8, 10)}/${snapshot.slice(0, 4)} ${snapshot.slice(11, 16)} (source time)`
    : "JKF: No confirmed signals";

}

  const signalsByArrival = new Map(
    (data || []).map(row => [
      String(row.arrival_id),
      row
    ])
  );

  const colors = {

    green: "#16a34a",
    yellow: "#eab308",
    blue: "#2563eb",
    red: "#dc2626",
    gray: "#cbd5e1"

  };

  signals.forEach(signal => {

    if (!signal.isConnected || !tbody.contains(signal)) {
      return;
    }

    const arrivalId =
      signal.dataset.arrivalLogisticsId;

    const record =
      signalsByArrival.get(arrivalId);

    if (!record) {

      signal.title = "No confirmed JKF match";
      signal.setAttribute("aria-label", signal.title);

      return;
    }

    const color =
      colors[record.logistics_signal] || colors.gray;

    signal.style.backgroundColor = color;

    const snapshot = String(
      record.snapshot_local_at || ""
    );

    const snapshotLabel = snapshot
      ? `${snapshot.slice(5, 7)}/${snapshot.slice(8, 10)}/${snapshot.slice(0, 4)} ${snapshot.slice(11, 19)}`
      : "Unknown";

    signal.title =
      `${record.logistics_status || "Unknown"}\n` +
      `JKF snapshot: ${snapshotLabel}`;

    signal.setAttribute("aria-label", signal.title);

  });

}

window.updateArrivalField = async function updateArrivalField(id, field, value) {
  const requiredPermission = {
    status: "arrivals.edit_status",
    priority: "arrivals.edit_priority",
    eta: "arrivals.edit_eta",
    warehouse_eta: "arrivals.edit_eta",
    warehouse: "arrivals.edit_warehouse",
    door: "arrivals.edit_door"
}[field];

if (
    !requiredPermission ||
    typeof hasPermission !== "function" ||
    !hasPermission(requiredPermission)
) {
    console.warn(
        `Permission denied: ${requiredPermission || field}`
    );

    alert("You do not have permission to modify this field.");
    return;
}
  const {
  data: { user },
  error: userError
} = await supabaseClient.auth.getUser();

if (userError) {
  console.error("Unable to read authenticated user:", userError);
}

const changedBy = user?.email || "unknown";
  let previousStatus = null;

if (field === "status") {
  const { data: currentStatusRow, error: currentStatusError } =
    await supabaseClient
      .from("arrival_containers")
      .select("status")
      .eq("id", id)
      .single();

  if (currentStatusError) {
    console.error("Error reading current arrival status:", currentStatusError);
    alert("Unable to read current arrival status.");
    return;
  }

  previousStatus = currentStatusRow?.status || "";
}
  console.log("Updating:", id, field, value);

  // 🫘 ARRIVALS — ALLOW CLEAR ETA
const updates = {
  [field]: ["eta", "warehouse_eta"].includes(field) && value === ""
    ? null
    : value
};

  if (
  field === "status" &&
  value === "At Door"
) {
  const { data: currentArrival, error: arrivalCheckError } =
    await supabaseClient
      .from("arrival_containers")
      .select("actual_arrival_date")
      .eq("id", id)
      .single();

  if (arrivalCheckError) {
    console.error("Error checking actual arrival date:", arrivalCheckError);
  } else if (!currentArrival?.actual_arrival_date) {
    updates.actual_arrival_date = new Date().toISOString();
  }
}

  if (
  field === "status" &&
  (value === "Report Sent" || value === "Cancelled / Diverted")
) {
  updates.active = false;
  updates.data_type = "historical";
  updates.closed_at = new Date().toISOString();
}

  const { error } = await supabaseClient
    .from("arrival_containers")
    .update(updates)
    .eq("id", id);

  if (error) {
    console.error(error);
    alert("Unable to save change.");
    return;
  }

  if (
  field === "status" &&
  previousStatus !== value
) {
  const { error: historyError } =
    await supabaseClient
      .from("arrival_status_history")
      .insert({
        container_id: id,
        previous_status: previousStatus,
        new_status: value,
        changed_by: changedBy,
        is_correction: false
      });

  if (historyError) {
    console.error("Status history error:", historyError);
  }
}
  await loadInboundArrivals({
  reuseManifest: [
    "warehouse",
    "warehouse_eta",
    "door"
  ].includes(field)
});
}

// 🫘 ARRIVALS — PACKING LIST UPLOADED CHECKBOX
window.updatePackingListUploaded = async function(containerId, isChecked) {
  if (
    typeof hasPermission !== "function" ||
    !hasPermission("arrivals.edit_packing_list")
  ) {
    alert("You do not have permission to modify Packing List status.");
    await loadInboundArrivals();
    return;
  }
  const { error } = await supabaseClient
    .from("arrival_containers")
    .update({
      packing_list_uploaded: isChecked
    })
    .eq("id", containerId);

  if (error) {
    console.error("Packing List update error:", error);
    alert("Unable to update Packing List status.");

    // Restore the previous state if saving fails
    await loadInboundArrivals();
    return;
  }

  console.log(
    "📋 Packing List Uploaded:",
    containerId,
    isChecked
  );
};

window.toggleArrivalDetails = function(id){

    if(expandedArrivalId === id){
        expandedArrivalId = null;
    }else{
        expandedArrivalId = id;
    }

    loadInboundArrivals({
  reuseManifest: true
});

}

async function loadAdminUsers() {
  const container = document.querySelector(
    "#adminTab-users .adminUsersPlaceholder"
  );

  if (!container) return;

  container.innerHTML = `
    <h3>👥 Users & Access</h3>
    <p>Loading users...</p>
  `;

  const { data: users, error } = await supabaseClient
    .from("user_roles")
    .select(`
      id,
      email,
      role,
      access_group,
      is_active,
      role_template_id
    `)
    .order("email");

  if (error) {
    console.error("Admin users error:", error);

    container.innerHTML = `
      <h3>👥 Users & Access</h3>
      <p style="color:#991b1b;">
        Unable to load users.
      </p>
    `;

    return;
  }

  const realUsers = (users || []).filter(user =>
    user.email &&
    user.email.includes("@")
  );

  container.innerHTML = `
    <div class="adminUsersHeader">
      <div>
        <h3>👥 Users & Access</h3>
        <p>
          Manage internal and external users, roles,
          and individual permissions.
        </p>
      </div>

      <button
      class="primaryBtn"
      onclick="openAdminAddUser()"
      >
      + Add User
      </button>
      </div>

    <div class="qaTableWrap">
      <table class="qaTable adminUsersTable">
        <thead>
          <tr>
            <th>User</th>
            <th>Access Group</th>
            <th>Role</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          ${
            realUsers.length
              ? realUsers.map(user => `
                  <tr>
                    <td>
                      <strong>
                        ${escapeHtml(user.email)}
                      </strong>
                    </td>

                    <td>
                      ${
                        user.access_group === "pacific"
                          ? "Pacific Internal"
                          : user.access_group === "external"
                            ? "External"
                            : "-"
                      }
                    </td>

                    <td>
                      ${escapeHtml(user.role || "-")}
                    </td>

                    <td>
                      ${
                        user.is_active
                          ? `<span class="tag">Active</span>`
                          : `<span class="tag">Inactive</span>`
                      }
                    </td>

                    <td>
<button
  class="secondaryBtn"
  onclick="openAdminUserManage('${user.id}')"
>
  Manage
</button>
</td>
</tr>
`).join("")
: `
<tr>
<td colspan="5">
No users found.
</td>
</tr>
`
}
</tbody>
</table>
</div>
`;
}

window.openAdminAddUser = async function openAdminAddUser() {

  if (
    typeof hasPermission !== "function" ||
    !hasPermission("admin.manage_users")
  ) {
    alert("You do not have permission to create users.");
    return;
  }

  const { data: roleTemplates, error: roleTemplatesError } =
    await supabaseClient
      .from("role_templates")
      .select("id, access_group, role_name, description")
      .eq("is_active", true)
      .order("access_group")
      .order("role_name");

  if (roleTemplatesError) {
    console.error("Role templates error:", roleTemplatesError);
    alert("Unable to load role templates.");
    return;
  }

  console.log("👥 AVAILABLE ROLE TEMPLATES:", roleTemplates);

  $("modalContent").innerHTML = `
  <div class="adminPermissionModal">

    <div class="adminPermissionHeader">
      <div>
        <h2>➕ Add User</h2>
        <p>Create a new QC Hub user.</p>
      </div>
    </div>

    <div style="display:grid; gap:16px; margin-top:24px;">
<div>
  <label for="adminNewUserFullName"><b>Full Name</b></label>
  <input
    id="adminNewUserFullName"
    type="text"
    placeholder="First and last name"
    autocomplete="off"
    maxlength="150"
    style="width:100%; margin-top:6px;"
  >
</div>

      <div>
        <label><b>Email</b></label>
        <input
          id="adminNewUserEmail"
          type="email"
          placeholder="name@company.com"
          style="width:100%; margin-top:6px;"
        >
      </div>
<div>
  <label for="adminNewUserPassword"><b>Password</b></label>
  <input
    id="adminNewUserPassword"
    type="password"
    placeholder="Minimum 8 characters"
    autocomplete="new-password"
    minlength="8"
    style="width:100%; margin-top:6px;"
  >
</div>

<div>
  <label for="adminNewUserConfirmPassword"><b>Confirm Password</b></label>
  <input
    id="adminNewUserConfirmPassword"
    type="password"
    placeholder="Re-enter password"
    autocomplete="new-password"
    minlength="8"
    style="width:100%; margin-top:6px;"
  >
</div>
      <div>
        <label><b>Access Group</b></label>
        <select
          id="adminNewUserAccessGroup"
          style="width:100%; margin-top:6px;"
        >
          <option value="">Select access group...</option>
          <option value="pacific">Pacific Internal</option>
          <option value="external">External</option>
        </select>
      </div>

      <div>
        <label><b>Role</b></label>
        <select
          id="adminNewUserRole"
          style="width:100%; margin-top:6px;"
          disabled
        >
          <option value="">Select access group first...</option>
        </select>
      </div>
      <div style="display:flex; justify-content:flex-end; margin-top:8px;">
        <button
          class="primaryBtn"
          id="adminCreateUserBtn"
        >
          Create User
        </button>
      </div>
    </div>

  </div>
`;

  $("modal").showModal();

  const accessGroupSelect = $("adminNewUserAccessGroup");
const roleSelect = $("adminNewUserRole");

accessGroupSelect.onchange = () => {
  const accessGroup = accessGroupSelect.value;

  const availableRoles = roleTemplates.filter(
    role => role.access_group === accessGroup
  );

  roleSelect.innerHTML = `
    <option value="">Select role...</option>
    ${availableRoles.map(role => `
      <option value="${role.id}">
        ${role.role_name}
      </option>
    `).join("")}
  `;

  roleSelect.disabled = !accessGroup;
};
  $("adminCreateUserBtn").onclick = async () => {
const fullName = $("adminNewUserFullName").value.trim();
const password = $("adminNewUserPassword").value;
const confirmPassword = $("adminNewUserConfirmPassword").value;
    const email = $("adminNewUserEmail").value.trim().toLowerCase();
    const roleTemplateId = $("adminNewUserRole").value;

    const selectedTemplate = roleTemplates.find(
      role => role.id === roleTemplateId
    );

if (!fullName) {
  alert("Please enter the user's full name.");
  return;
}

const passwordBytes = new TextEncoder().encode(password).length;

if (Array.from(password).length < 8 || passwordBytes > 72) {
  alert("Password must contain at least 8 characters and cannot exceed 72 bytes.");
  return;
}

if (password !== confirmPassword) {
  alert("Passwords do not match.");
  return;
}


if (!email || !selectedTemplate) {
  alert("Please enter an email and select a role.");
  return;
}

    console.log("🧪 NEW USER PREVIEW:", {
      email,
      access_group: selectedTemplate?.access_group,
      role: selectedTemplate?.role_name,
      role_template_id: selectedTemplate?.id
    });

    const createBtn = $("adminCreateUserBtn");

if (createBtn.disabled) return;

createBtn.disabled = true;
createBtn.textContent = "Creating user...";
try {

    const { data, error } = await supabaseClient.functions.invoke(
  "manage-qc-users",
  {
    body: {
      action: "create_user",
      email,
      password,
      full_name: fullName,
      role_template_id: selectedTemplate.id
    }
  }
);

console.log("🫘 CREATE USER RESULT:", {
  success: data?.ok === true,
  error: error?.name || null
});
if (error) {
  console.error("Create user error:", error?.name);

  if (error.context?.status === 409) {
    alert("User already exists in QC Hub.");
  } else {
    alert("Unable to create user.");
  }

  return;
}

if (data?.ok !== true || !data?.user?.id) {
  alert("Account creation could not be confirmed. Please check the user list before retrying.");
  return;
}

alert("User created successfully. The account is ready to sign in.");
$("modal").close();
await loadAdminUsers();

} catch (err) {
  console.error("Create user unexpected error:", err?.name);

  alert("Unable to confirm account creation. Please check the user list before retrying.");

} finally {
  const passwordInput = $("adminNewUserPassword");
  const confirmPasswordInput = $("adminNewUserConfirmPassword");

  if (passwordInput) passwordInput.value = "";
  if (confirmPasswordInput) confirmPasswordInput.value = "";

  createBtn.disabled = false;
  createBtn.textContent = "Create User";
}

  };
};

window.openAdminUserManage = async function openAdminUserManage(userRoleId) {

  const { data: user, error: userError } = await supabaseClient
    .from("user_roles")
    .select(`
      id,
      email,
      role,
      access_group,
      is_active,
      role_template_id
    `)
    .eq("id", userRoleId)
    .single();

  if (userError || !user) {
    console.error("User lookup error:", userError);
    alert("Unable to load user.");
    return;
  }


  const { data: catalog, error: catalogError } = await supabaseClient
    .from("permission_catalog")
    .select(`
      permission_key,
      permission_name,
      module_name,
      description
    `)
    .order("module_name")
    .order("permission_name");

  if (catalogError) {
    console.error("Permission catalog error:", catalogError);
    alert("Unable to load permission catalog.");
    return;
  }


  const { data: templatePermissions, error: templateError } =
    await supabaseClient
      .from("role_template_permissions")
      .select(`
        permission_key,
        is_allowed
      `)
      .eq("role_template_id", user.role_template_id);

  if (templateError) {
    console.error("Template permissions error:", templateError);
    alert("Unable to load role permissions.");
    return;
  }


  const { data: overrides, error: overridesError } =
    await supabaseClient
      .from("user_permissions")
      .select(`
        permission_key,
        is_allowed
      `)
      .eq("user_role_id", user.id);

  if (overridesError) {
    console.error("User overrides error:", overridesError);
    alert("Unable to load individual permissions.");
    return;
  }


  const templateMap = {};

  (templatePermissions || []).forEach(item => {
    templateMap[item.permission_key] = item.is_allowed;
  });


  const overrideMap = {};

  (overrides || []).forEach(item => {
    overrideMap[item.permission_key] = item.is_allowed;
  });


  const permissionRows = (catalog || []).map(permission => {

    const inheritedAllowed =
      templateMap[permission.permission_key] === true;

    const hasOverride =
      Object.prototype.hasOwnProperty.call(
        overrideMap,
        permission.permission_key
      );

    const overrideValue = hasOverride
      ? overrideMap[permission.permission_key]
      : null;

    const effectiveAllowed = hasOverride
      ? overrideValue
      : inheritedAllowed;

    const selectedMode = hasOverride
      ? overrideValue
        ? "allow"
        : "deny"
      : "inherited";

    return {
      ...permission,
      inheritedAllowed,
      effectiveAllowed,
      selectedMode
    };
  });


  $("modalContent").innerHTML = `
    <div class="adminPermissionModal">

      <div class="adminPermissionHeader">
        <div>
          <h2>👤 Manage User</h2>
          <p>${escapeHtml(user.email)}</p>
        </div>

        <span class="tag">
          ${user.is_active ? "Active" : "Inactive"}
        </span>
      </div>


      <div class="adminUserSummary">

        <div>
          <span>Access Group</span>
          <strong>
            ${
              user.access_group === "pacific"
                ? "Pacific Internal"
                : user.access_group === "external"
                  ? "External"
                  : "-"
            }
          </strong>
        </div>

        <div>
          <span>Role Template</span>
          <strong>${escapeHtml(user.role || "-")}</strong>
        </div>

      </div>


      <div
        style="
          margin:18px 0;
          padding:12px 14px;
          background:#f8fafc;
          border:1px solid #e2e8f0;
          border-radius:10px;
          font-size:13px;
          color:#475569;
        "
      >
        <strong>Inherited</strong> uses the Role Template default.
        <strong>Allow</strong> grants access only to this user.
        <strong>Deny</strong> removes access only from this user.
      </div>


      <div class="qaTableWrap">

        <table class="qaTable">

          <thead>
            <tr>
              <th>Module</th>
              <th>Permission</th>
              <th>Role Default</th>
              <th>User Setting</th>
              <th>Effective Access</th>
            </tr>
          </thead>

          <tbody>

            ${
              permissionRows.map(permission => `
                <tr>

                  <td>
                    ${escapeHtml(permission.module_name)}
                  </td>

                  <td>
                    <strong>
                      ${escapeHtml(permission.permission_name)}
                    </strong>

                    <div
                      style="
                        margin-top:3px;
                        font-size:11px;
                        color:#94a3b8;
                      "
                    >
                      ${escapeHtml(permission.permission_key)}
                    </div>
                  </td>

                  <td>
                    ${
                      permission.inheritedAllowed
                        ? `<span class="tag">✓ Allowed</span>`
                        : `<span style="color:#94a3b8;">Not Included</span>`
                    }
                  </td>

                  <td>

                    <select
                      class="adminPermissionSelect"
                      data-permission-key="${escapeHtml(permission.permission_key)}"
                      data-inherited="${permission.inheritedAllowed ? "true" : "false"}"
                      onchange="updateAdminPermissionPreview(this)"
                    >

                      <option
  value="inherited"
  ${
    permission.selectedMode === "inherited"
      ? "selected"
      : ""
  }
>
  Inherited (${permission.inheritedAllowed ? "Allowed" : "Denied"})
</option>

                      <option
                        value="allow"
                        ${
                          permission.selectedMode === "allow"
                            ? "selected"
                            : ""
                        }
                      >
                        Allow
                      </option>

                      <option
                        value="deny"
                        ${
                          permission.selectedMode === "deny"
                            ? "selected"
                            : ""
                        }
                      >
                        Deny
                      </option>

                    </select>

                  </td>

                  <td>
                    <span
                      class="adminEffectivePermission tag"
                    >
                      ${
                        permission.effectiveAllowed
                          ? "✓ Allowed"
                          : "✕ Denied"
                      }
                    </span>
                  </td>

                </tr>
              `).join("")
            }

          </tbody>

        </table>

      </div>


      <div
        style="
          display:flex;
          justify-content:flex-end;
          gap:10px;
          margin-top:20px;
        "
      >

        <button
          class="secondaryBtn"
          onclick="document.getElementById('modal').close()"
        >
          Cancel
        </button>

<button
  type="button"
  class="secondaryBtn"
  onclick="openAdminResetPassword('${user.id}')"
>
  🔑 Reset Password
</button>

        <button
          class="primaryBtn"
          onclick="saveAdminUserPermissions('${user.id}')"
        >
          Save Permissions
        </button>

      </div>

    </div>
  `;

  $("modal").showModal();
};

// 🫘 ADMINISTRATION — RESET USER PASSWORD

window.openAdminResetPassword = async function openAdminResetPassword(userRoleId) {

  if (
    typeof hasPermission !== "function" ||
    !hasPermission("admin.manage_users")
  ) {
    alert("You do not have permission to reset passwords.");
    return;
  }
  const { data: user, error } = await supabaseClient
    .from("user_roles")
    .select("id, email, full_name, auth_user_id, is_active")
    .eq("id", userRoleId)
    .single();

  if (error || !user) {
    alert("Unable to load user information.");
    return;
  }
    const protectedAdminIds = [
    "493e5231-29f5-4e99-9c07-2df2b6ffc68c",
    "1ac96499-ef7c-4634-aa19-48e823403920"
  ];

  if (protectedAdminIds.includes(user.auth_user_id)) {
    alert("Administrator accounts are protected from password resets.");
    return;
  }

  if (!user.is_active) {
    alert("Cannot reset password for an inactive user.");
    return;
  }

  if (!user.auth_user_id) {
    alert("This user has no linked authentication account.");
    return;
  }
    $("modalContent").innerHTML = `
    <div class="adminPermissionModal">

      <div class="adminPermissionHeader">
        <div>
          <h2>🔑 Reset Password</h2>
          <p>Set a new password for this user.</p>
        </div>
      </div>

      <div style="background:#f8fafc; padding:16px; border-radius:12px; margin:20px 0;">
        <strong>${escapeHtml(user.full_name || user.email)}</strong>
        <div style="color:#64748b; margin-top:6px;">
          ${escapeHtml(user.email)}
        </div>
      </div>

      <div style="display:grid; gap:16px;">

        <div>
          <label for="adminResetPassword"><b>New Password</b></label>
          <input
            id="adminResetPassword"
            type="password"
            autocomplete="new-password"
            placeholder="Minimum 8 characters"
            minlength="8"
            style="width:100%; margin-top:6px;"
          >
        </div>

        <div>
          <label for="adminResetConfirmPassword"><b>Confirm Password</b></label>
          <input
            id="adminResetConfirmPassword"
            type="password"
            autocomplete="new-password"
            placeholder="Re-enter new password"
            minlength="8"
            style="width:100%; margin-top:6px;"
          >
        </div>

        <div style="background:#fffbeb; border:1px solid #fde68a; padding:12px; border-radius:10px; color:#92400e; font-size:13px;">
          ⚠️ The previous password will no longer work.
          Existing sessions will no longer be renewable.
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:10px;">

          <button
            type="button"
            class="secondaryBtn"
            id="adminResetCancelBtn"
          >
            Cancel
          </button>

          <button
            type="button"
            class="primaryBtn"
            id="adminResetPasswordBtn"
          >
            Reset Password
          </button>

        </div>

      </div>
    </div>
  `;
    $("adminResetCancelBtn").onclick = async () => {

    $("adminResetPassword").value = "";
    $("adminResetConfirmPassword").value = "";

    $("modal").close();

    await openAdminUserManage(userRoleId);

  };
    $("adminResetPasswordBtn").onclick = async () => {

    const passwordInput = $("adminResetPassword");
    const confirmPasswordInput = $("adminResetConfirmPassword");

    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    const passwordBytes =
      new TextEncoder().encode(password).length;

    if (Array.from(password).length < 8 || passwordBytes > 72) {
      alert("Password must contain at least 8 characters and cannot exceed 72 bytes.");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }
const resetBtn = $("adminResetPasswordBtn");
    const cancelBtn = $("adminResetCancelBtn");

    if (resetBtn.disabled) return;

    const confirmed = window.confirm(
      `Are you sure you want to reset the password for ${user.email}?`
    );

    if (!confirmed) return;

    resetBtn.disabled = true;
    cancelBtn.disabled = true;

    resetBtn.textContent = "Resetting password...";
        try {

      const { data, error } =
        await supabaseClient.functions.invoke("manage-qc-users", {
          body: {
            action: "reset_password",
            user_role_id: userRoleId,
            password: password
          }
        });

      if (error || data?.ok !== true) {
        alert("Unable to confirm password reset. Administrator review required.");
        return;
      }

      if (data.warning) {
        alert(data.message + "\n\nWarning: " + data.warning);
      } else {
        alert("Password reset successfully.");
      }

      if ($("adminResetPasswordBtn") === resetBtn) {
        $("modal").close();
        await openAdminUserManage(userRoleId);
      }

    } catch (err) {

      console.error("Reset password error:", err?.name);

      alert("Unable to confirm password reset. Please verify before retrying.");

    } finally {

      passwordInput.value = "";
      confirmPasswordInput.value = "";

      resetBtn.disabled = false;
      cancelBtn.disabled = false;

      resetBtn.textContent = "Reset Password";

    }
  };
};

window.updateAdminPermissionPreview =
function updateAdminPermissionPreview(select) {

  const row = select.closest("tr");
  const badge = row?.querySelector(
    ".adminEffectivePermission"
  );

  if (!badge) return;

  const inherited =
    select.dataset.inherited === "true";

  let allowed = inherited;

  if (select.value === "allow") {
    allowed = true;
  }

  if (select.value === "deny") {
    allowed = false;
  }

  badge.textContent = allowed
    ? "✓ Allowed"
    : "✕ Denied";
};

window.saveAdminUserPermissions =
async function saveAdminUserPermissions(userRoleId) {

  const selects = [
    ...document.querySelectorAll(
      ".adminPermissionSelect"
    )
  ];

  const overridesToSave = [];
  const inheritedKeys = [];

  selects.forEach(select => {

    const permissionKey =
      select.dataset.permissionKey;

    const mode = select.value;

    if (mode === "inherited") {
      inheritedKeys.push(permissionKey);
      return;
    }

    overridesToSave.push({
      user_role_id: userRoleId,
      permission_key: permissionKey,
      is_allowed: mode === "allow"
    });

  });


  if (inheritedKeys.length) {

    const { error: deleteError } =
      await supabaseClient
        .from("user_permissions")
        .delete()
        .eq("user_role_id", userRoleId)
        .in("permission_key", inheritedKeys);

    if (deleteError) {
      console.error(
        "Permission reset error:",
        deleteError
      );

      alert(
        "Unable to reset inherited permissions."
      );

      return;
    }

  }


  if (overridesToSave.length) {

    const { error: saveError } =
      await supabaseClient
        .from("user_permissions")
        .upsert(
          overridesToSave,
          {
            onConflict:
              "user_role_id,permission_key"
          }
        );

    if (saveError) {
      console.error(
        "Permission save error:",
        saveError
      );

      alert(
        "Unable to save permissions."
      );

      return;
    }

  }


  alert("User permissions saved successfully.");

  await openAdminUserManage(userRoleId);
};

function openAdminTab(tabName) {
  // Hide all admin tab content
  document.querySelectorAll(".adminTabContent").forEach(section => {
    section.style.display = "none";
  });

  // Remove active state from all admin tab buttons
  document.querySelectorAll(".adminTab").forEach(button => {
    button.classList.remove("active");
  });

  // Show selected tab
  const selectedSection = document.getElementById(
    `adminTab-${tabName}`
  );

  if (selectedSection) {
    selectedSection.style.display = "";
  }

  // Highlight selected tab button
  const selectedButton = document.querySelector(
    `[data-admin-tab="${tabName}"]`
  );

  if (selectedButton) {
    selectedButton.classList.add("active");
  }

if (tabName === "users") {
  loadAdminUsers();
}
}

load();

// 🫘 PACK DATE VERIFICATION — MODAL

window.openPackDateVerification = function (manifestPackDate, containerId, manifestLineId) {
window.currentManifestPackDate = manifestPackDate;
window.currentPackDateContainerId = containerId;
window.currentPackDateManifestLineId = manifestLineId;

  $("modalContent").innerHTML = `
    <h2>📦 Pack Date Verification</h2>
    <p><strong>Manifest Pack Date:</strong> ${manifestPackDate || "-"}</p>

    <p>Verify the physical pack date against the manifest.</p>

    <label>Pallets Sampled</label>
    <input
      type="number"
      id="packDateSampled"
      min="1"
      max="9999"
      style="width:75px; padding:8px; text-align:center;"
    >

    <label>Physical Pack Date</label>
    <input
      type="date"
      id="physicalPackDate"
    >
    <div style="margin-top:20px;">
  <button
    type="button"
    class="primaryBtn"
    onclick="checkPackDateVerification()"
  >
    Verify Pack Date
  </button>
</div>
  `;

  $("modal").showModal();

};

// 🫘 PACK DATE — COMPARE PHYSICAL VS MANIFEST

window.checkPackDateVerification = async function () {

  const sampled = Number($("packDateSampled")?.value);
  const physicalDate = $("physicalPackDate")?.value;
  const manifestDate = window.currentManifestPackDate;

  if (!Number.isInteger(sampled) || sampled < 1 || !physicalDate) {
    alert("Please enter the number of pallets sampled and the physical pack date.");
    return;
  }

  // Convert manifest date (17-Oct-26) to YYYY-MM-DD
  const months = {
    Jan: "01", Feb: "02", Mar: "03", Apr: "04",
    May: "05", Jun: "06", Jul: "07", Aug: "08",
    Sep: "09", Oct: "10", Nov: "11", Dec: "12"
  };

  const parts = String(manifestDate || "").split("-");

  if (parts.length !== 3 || !months[parts[1]]) {
    alert("Manifest Pack Date is missing or invalid.");
    return;
  }

  const normalizedManifest =
    `20${parts[2]}-${months[parts[1]]}-${parts[0].padStart(2, "0")}`;

  const isMatch = physicalDate === normalizedManifest;

  // 🫘 SAVE PACK DATE VERIFICATION TO SUPABASE

const { data: { user } } = await supabaseClient.auth.getUser();

const { error } = await supabaseClient
  .from("pack_date_verifications")
  .insert({
    container_id: window.currentPackDateContainerId,
    manifest_line_id: window.currentPackDateManifestLineId,
    pallets_sampled: sampled,
    manifest_pack_date: manifestDate,
    physical_pack_date: physicalDate,
    result: isMatch ? "Match" : "Mismatch",
    verified_by: user?.email || "Unknown"
  });

if (error) {
  console.error("Pack Date Verification error:", error);
  alert("Unable to save verification: " + error.message);
  return;
}

  alert(
    `${isMatch ? "🟢 MATCH" : "🔴 MISMATCH"}\n\n` +
    `Manifest: ${manifestDate}\n` +
    `Physical: ${physicalDate}\n` +
    `Pallets Sampled: ${sampled}`
  );

$("modal").close();

await loadInboundArrivals();

};

// 🫘 WALMART SCAN VERIFICATION — MODAL

window.openWalmartScanVerification = function (containerId, manifestLineId) {
  window.currentWalmartContainerId = containerId;
  window.currentWalmartManifestLineId = manifestLineId;

  $("modalContent").innerHTML = `
    <h2>📱 Walmart Scan Verification</h2>

    <p>Verify that the grape bag barcode scans correctly.</p>

    <label>Scan Result</label>
    <select id="walmartScanResult">
      <option value="">Select result</option>
      <option value="Pass">🟢 Pass</option>
      <option value="Fail">🔴 Fail</option>
    </select>
    <div style="margin-top:20px;">
<button
type="button"
class="primaryBtn"
onclick="saveWalmartScanVerification()"
>
      Save Verification
      </button>
      </div>
      `;

  $("modal").showModal();

};

// 🫘 WALMART SCAN — SAVE VERIFICATION

window.saveWalmartScanVerification = async function () {

  const result = $("walmartScanResult")?.value;

  if (!["Pass", "Fail"].includes(result)) {
    alert("Please select Pass or Fail.");
    return;
  }

  const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError) {
    console.error("Walmart Scan user error:", userError);
    alert("Unable to verify the current user.");
    return;
  }

  const { error } = await supabaseClient
    .from("walmart_scan_verifications")
    .insert({
      container_id: window.currentWalmartContainerId,
      manifest_line_id: window.currentWalmartManifestLineId,
      result: result,
      verified_by: user?.email || "Unknown"
    });

  if (error) {
    console.error("Walmart Scan save error:", error);
    alert("Unable to save verification: " + error.message);
    return;
  }

  alert(`Walmart Scan Verification saved: ${result}`);
  $("modal").close();

await loadInboundArrivals();

};