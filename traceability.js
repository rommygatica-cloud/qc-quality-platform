// ==========================================
// 🫘 TRACEABILITY MODULE
// ==========================================

function openTraceabilityModule(module) {

  const home = document.getElementById("traceabilityHomeGrid");
  const content = document.getElementById("traceabilityModuleContent");

  if (!home || !content) return;

  home.style.display = "none";

// 🫘 TRACEABILITY — QUALITY INTELLIGENCE
if (module === "push-items") {

  content.innerHTML = `
    <section class="qaPanel">

      <button class="secondaryBtn"
        onclick="backToTraceabilityHome()">
        ← Back
      </button>

      <div class="qaPanelHeader" style="margin-top:18px;">
        <div>
          <h2>📊 Quality Intelligence</h2>
          <p>Executive Quality Reporting & Inventory Priorities</p>
        </div>
      </div>

      <div class="qaPanel" style="margin-top:24px;">
        <h3>📋 Push Items</h3>

<p style="color:#64748b;">
  Priority inventory monitoring based on QC condition.
</p>

<div style="margin:20px 0;">

  <label for="pushCommodityFilter"
    style="display:block; font-weight:600; margin-bottom:8px;">
    Commodity
  </label>

  <select id="pushCommodityFilter" style="
    min-width:220px;
    padding:12px;
    border:1px solid #cbd5e1;
    border-radius:10px;
    background:white;
    font-size:14px;
  ">
        <option value="">All Commodities</option>
  </select>

<!-- 🫘 QUALITY INTELLIGENCE — CONDITION FILTER -->

<label for="pushConditionFilter"
  style="display:block; font-weight:600; margin-top:16px; margin-bottom:8px;">
  Current Condition
</label>

<select id="pushConditionFilter" style="
  min-width:220px;
  padding:12px;
  border:1px solid #cbd5e1;
  border-radius:10px;
  background:white;
  font-size:14px;
">
  <option value="">All Conditions (3 & 4)</option>
  <option value="3">Condition 3 — Fair</option>
  <option value="4">Condition 4 — Poor</option>
</select>

  <!-- 🫘 QUALITY INTELLIGENCE — RECOMMENDATION FILTER -->

  <label for="pushRecommendationFilter"
    style="display:block; font-weight:600; margin-top:16px; margin-bottom:8px;">
    QC Recommendation
  </label>

  <select id="pushRecommendationFilter" style="
    min-width:220px;
    padding:12px;
    border:1px solid #cbd5e1;
    border-radius:10px;
    background:white;
    font-size:14px;
  ">
    <option value="">All Recommendations</option>
<option value="Push item">🔴 Push Item</option>
<option value="Repack">Repack</option>
<option value="Easy Landing">Easy Landing</option>
<option value="Consignment">Consignment</option>
<option value="Disposal">Disposal</option>
<option value="Priority Movement">Priority Movement</option>
<option value="Pending Evaluation">Pending Evaluation</option>
<option value="Exclude from Report">Excluded Items</option>
<option value="all">All Items — Including Excluded</option>
  </select>

</div>

<!-- 🫘 QUALITY INTELLIGENCE — REPORT VISIBILITY -->

<div style="
  display:flex;
  align-items:center;
  flex-wrap:wrap;
  gap:20px;
  padding:14px 18px;
  margin:16px 0;
  background:#f8fafc;
  border:1px solid #e2e8f0;
  border-radius:10px;
">

  <strong style="color:#334155;">
    Report Visibility
  </strong>

  <label style="cursor:pointer;">
    <input type="checkbox"
      id="pushShowPallets" checked>
    Show Pallets
  </label>

  <label style="cursor:pointer;">
    <input type="checkbox"
      id="pushShowBoxes" checked>
    Show Boxes
  </label>

</div>

        <div id="pushItemsDashboard">
          Loading dashboard...
        </div>
      </div>

    </section>
  `;

// 🫘 PUSH ITEMS — LOAD CURRENT FAMOUS INVENTORY
Promise.all([
  loadFamousInventoryFromSupabase(),
  loadDecofrutScoresFromSupabase(),
  loadInventoryReinspectionsFromSupabase(),
  loadQualityIntelligenceDetails()
])
  .then(([rows, qcRows, reinspectionRows, detailedQCRows]) => {
    inventoryExplorerRows = rows;
    associateDecofrutScores(qcRows);

    // 🫘 QUALITY INTELLIGENCE — ASSOCIATE REINSPECTIONS
    associateInventoryReinspections(rows, reinspectionRows);

    // 🫘 QI — MATCH DETAILED QC TO CURRENT INVENTORY

const qiClean = value =>
  String(value ?? "").trim().toUpperCase();

rows.forEach(r => {

  r.qiSamples = [];

  if (qiClean(r.commodity) !== "GP") return;

  const pallet = qiClean(r.pallet);
  const lot = qiClean(r.gs1lot);
  const po = qiClean(r.lot);
  const grower = qiClean(r.grower);
  const variety = qiClean(r.variety);
  const receivingDate =
    String(r.receivingdate || "").slice(0, 10);

  if (!pallet || !lot || !grower || !variety) return;

  const matches = detailedQCRows.filter(s => {

    const h = s.qc_inspections || {};

    const sampleLot = qiClean(
      s.lot_number || h.receiving_entry || h.lot_number
    );

    const sampleDate = String(
      s.inspection_date || h.inspection_date || ""
    ).slice(0, 10);

    return (
      qiClean(s.pallet_number) === pallet &&
      qiClean(s.grower) === grower &&
      qiClean(s.variety) === variety &&
      (
        sampleLot === lot ||
        (po && sampleLot === `${po}-${lot}`)
      ) &&
      /^\d{4}-\d{2}-\d{2}$/.test(receivingDate) &&
      /^\d{4}-\d{2}-\d{2}$/.test(sampleDate) &&
      sampleDate >= receivingDate &&
      (!h.po_number || qiClean(h.po_number) === po)
    );

  });

  const reinspectionMatches = detailedQCRows.filter(s =>
  (r.reinspectionSampleIds || []).includes(s.id)
);

r.qiSamples = [
  ...new Map(
    [...matches, ...reinspectionMatches]
      .map(s => [s.id, s])
  ).values()
];
r.qiInboundSamples = r.qiSamples.filter(s =>
  s.qc_inspections?.inspection_type === "Inbound"
);

r.qiReinspectionSamples = reinspectionMatches;

r.qiCurrentSamples = r.qiReinspectionSamples.length
  ? r.qiReinspectionSamples
  : r.qiInboundSamples;

});

console.table(
  rows
    .filter(r => r.reinspectionScore)
    .map(r => ({
      pallet: r.pallet,
      lot: r.gs1lot,
      score: r.reinspectionScore,
      sampleIds: r.reinspectionSampleIds.length,
      matchedSamples: detailedQCRows.filter(s =>
        r.reinspectionSampleIds.includes(s.id)
      ).length,
      defects: detailedQCRows
        .filter(s =>
          r.reinspectionSampleIds.includes(s.id)
        )
        .flatMap(s => s.qc_inspection_defects || [])
        .length
    }))
);

console.log("🫘 QI — PALLET MATCH COVERAGE:", {
  inbound: rows.filter(r =>
    qiClean(r.commodity) === "GP" &&
    detailedQCRows.some(s =>
      s.qc_inspections?.inspection_type === "Inbound" &&
      qiClean(s.pallet_number) === qiClean(r.pallet)
    )
  ).length,

  reinspection: rows.filter(r =>
    qiClean(r.commodity) === "GP" &&
    detailedQCRows.some(s =>
      s.qc_inspections?.inspection_type === "Reinspection" &&
      qiClean(s.pallet_number) === qiClean(r.pallet)
    )
  ).length
});

console.log("🫘 QI — SAMPLE STRUCTURE:", {
  inbound: detailedQCRows.find(
    s => s.qc_inspections?.inspection_type === "Inbound"
  ),
  reinspection: detailedQCRows.find(
    s => s.qc_inspections?.inspection_type === "Reinspection"
  ),
  inventory: rows.find(
    r => qiClean(r.commodity) === "GP" &&
         r.qiSamples.length === 0
  )
});
console.log("🫘 QI — DETAILED MATCHING:", {
  grapeInventoryRows: rows.filter(
    r => qiClean(r.commodity) === "GP"
  ).length,

  matchedRows: rows.filter(
    r => r.qiSamples.length > 0
  ).length,

  matchedWithDefects: rows.filter(
    r => r.qiSamples.some(
      s => s.qc_inspection_defects?.length > 0
    )
  ).length
});

    console.log("🫘 QI — DEFECT COVERAGE:", {
  totalSamples: detailedQCRows.length,
  inbound: detailedQCRows.filter(
    s => s.qc_inspections?.inspection_type === "Inbound"
  ).length,
  reinspections: detailedQCRows.filter(
    s => s.qc_inspections?.inspection_type === "Reinspection"
  ).length,
  samplesWithDefects: detailedQCRows.filter(
    s => s.qc_inspection_defects?.length > 0
  ).length
});

    console.log("🫘 QUALITY INTELLIGENCE — REINSPECTIONS:", {
      totalSamples: reinspectionRows.length,
      matchedInventoryRows: rows.filter(
        r => r.reinspectionScore
      ).length
    });

// 🫘 QI — DEFECT DICTIONARY AUDIT

const qiDefectDictionary = new Map();

detailedQCRows.forEach(sample => {

  (sample.qc_inspection_defects || []).forEach(defect => {

    const name = String(defect.defect_name || "").trim();
    const unit = String(defect.unit || "").trim();
    const key = JSON.stringify([name, unit]);

    if (!qiDefectDictionary.has(key)) {
      qiDefectDictionary.set(key, {
        defect: name,
        unit: unit || "Not specified",
        records: 0,
        positiveRecords: 0
      });
    }

    const entry = qiDefectDictionary.get(key);

    entry.records++;

    if (Number(defect.defect_value) > 0) {
      entry.positiveRecords++;
    }

  });

});

console.log("🫘 QI — DEFECT DICTIONARY");

console.table(
  [...qiDefectDictionary.values()]
    .sort((a, b) => a.defect.localeCompare(b.defect))
);

// 🫘 QI — MAIN CONCERNS ENGINE

function getQIConcernName(name) {

  const text = qiClean(name);

  if (/DECAY|ROTTEN|SLIP SKIN/.test(text))
    return "Decay";

  if (/WATER.?BERR/.test(text))
    return "Waterberries";

  if (/WET.*STICKY/.test(text))
    return "Wet & Sticky";

  if (/SHATTER/.test(text) && !/WEIGHT/.test(text))
    return "Shatter";

  if (/SPLIT|CRACK/.test(text))
    return "Splits / Cracking";

  if (/MILDEW/.test(text))
    return "Mildew";

  if (/FREEZE|FREEZING/.test(text))
    return "Freeze Damage";

  if (/SOFT/.test(text))
    return "Soft Berries";

  if (/WEAK.*BUNCH/.test(text))
    return "Weak Bunches";

  if (/GLASSY/.test(text))
    return "Glassy Berries";

  if (/STEM.*DAMAGE|DRY.*STEM/.test(text))
    return "Stem Damage";

  if (/LOW.*BRIX/.test(text))
    return "Low Brix";

  if (/SCARRING/.test(text))
    return "Scarring";

  return "";
}

rows.forEach(r => {

  const concerns = new Set();

  (r.qiCurrentSamples || []).forEach(sample => {

    (sample.qc_inspection_defects || []).forEach(defect => {

      if (!(Number(defect.defect_value) > 0)) return;

      const concern = getQIConcernName(
        defect.defect_name
      );

      if (concern) concerns.add(concern);

    });

    const comments = qiClean(sample.comments);

    if (/LOW.*BRIX/.test(comments))
      concerns.add("Low Brix");

  });

  r.qiMainConcerns = [...concerns];

});

console.log("🫘 QI — MAIN CONCERNS:", {
  rowsWithConcerns: rows.filter(
    r => r.qiMainConcerns.length > 0
  ).length
});

console.table(
  rows
    .filter(r => r.qiMainConcerns.length > 0)
    .slice(0, 15)
    .map(r => ({
      pallet: r.pallet,
      lot: r.gs1lot,
      variety: r.variety,
      score: r.reinspectionScore || r.qcScore,
      source: r.qiReinspectionSamples?.length
        ? "Reinspection"
        : "Inbound",
      concerns: r.qiMainConcerns.join(", ")
    }))
);

    // 🫘 PUSH ITEMS — DYNAMIC COMMODITY SELECTOR

const commodityNames = {
  GP: "🍇 Grapes",
  CH: "🍒 Cherries",
  LE: "🍋 Lemons",
  MD: "🍊 Mandarins",
  OR: "🍊 Oranges",
  PH: "🍑 Peaches",
  PL: "🟣Plums",
  AC: "🍑 Apricots",
  CL: "🍊 Clementines",
  NE: "🍑Nectarines",
  PT: "🟣Pluots"
};

const commodityFilter = document.getElementById(
  "pushCommodityFilter"
);

const commodities = [...new Set(
  rows.map(r =>
    String(r.commodity || "").trim().toUpperCase()
  ).filter(Boolean)
)].sort();

if (commodityFilter) {
  commodities.forEach(code => {
    const option = document.createElement("option");

    option.value = code;
    option.textContent = commodityNames[code] || code;

    commodityFilter.appendChild(option);
  });
}

// 🫘 QUALITY INTELLIGENCE — QC RECOMMENDATIONS

const recommendationOptions = [
  "Pending Evaluation",
  "Push Item",
  "Repack",
  "Easy Landing",
  "Consignment",
  "Disposal",
  "Priority Movement",
  "Exclude from Report"
];

const recommendationFilter = document.getElementById(
  "pushRecommendationFilter"
);

const recommendationStorageKey =
  "qcHubPushRecommendationsV1";

let pushRecommendations = {};

try {
  pushRecommendations = JSON.parse(
    localStorage.getItem(recommendationStorageKey) || "{}"
  ) || {};
} catch (error) {
  console.error("Recommendation recovery error:", error);
}

const pushGroupFields = [
  "location",
  "commodity",
  "grower",
  "variety",
  "gs1lot",
  "size",
  "package"
];

function getPushGroupKey(row) {
  return JSON.stringify(
    pushGroupFields.map(field =>
      String(row[field] ?? "").trim()
    )
  );
}

function getPushRecommendation(key) {
  const value = pushRecommendations[key];

  return recommendationOptions.includes(value)
    ? value
    : "Pending Evaluation";
}

recommendationFilter?.addEventListener(
  "change",
  renderPushItemsReport
);

function renderPushItemsReport() {

// 🫘 PUSH ITEMS — REPORT COLUMN VISIBILITY

const showPallets =
  document.getElementById("pushShowPallets")?.checked ?? true;

const showBoxes =
  document.getElementById("pushShowBoxes")?.checked ?? true;

// 🫘 PUSH ITEMS — DYNAMIC CONDITION 4 FILTER

const selectedCommodity = commodityFilter?.value || "";
const selectedCondition =
  document.getElementById("pushConditionFilter")?.value || "";

// 🫘 PUSH ITEMS — QC COVERAGE

const commodityRows = rows.filter(r => {
  const commodity = String(r.commodity || "")
    .trim().toUpperCase();

  return !selectedCommodity ||
    commodity === selectedCommodity;
});

const scoredRows = commodityRows.filter(r =>
  /^[A-D][1-4]$/.test(
    String(r.qcScore || "").trim().toUpperCase()
  )
);

const qcCoverage = commodityRows.length
  ? (scoredRows.length / commodityRows.length) * 100
  : 0;

console.log("🫘 QC COVERAGE:", {
  totalRecords: commodityRows.length,
  withQC: scoredRows.length,
  withoutQC: commodityRows.length - scoredRows.length,
  coverage: qcCoverage.toFixed(1) + "%"
});

const pushRows = rows.filter(r => {

  const commodity = String(r.commodity || "")
    .trim().toUpperCase();

  const score = String(
  r.reinspectionScore || r.qcScore || ""
).trim().toUpperCase();

  const matchesCommodity =
    !selectedCommodity ||
    commodity === selectedCommodity;

  const selectedRecommendation =
  recommendationFilter?.value || "";

const recommendation =
  getPushRecommendation(getPushGroupKey(r));

const matchesRecommendation =
  selectedRecommendation === "all" ||
  (
    selectedRecommendation === ""
      ? recommendation !== "Exclude from Report"
      : recommendation === selectedRecommendation
  );

return matchesCommodity &&
  /^[A-D][34]$/.test(score) &&
  (!selectedCondition || score[1] === selectedCondition) &&
  matchesRecommendation;

});

console.log("🫘 PUSH ITEMS FILTERED:", {
  records: pushRows.length,
  totalBoxes: pushRows.reduce(
    (sum, r) => sum + (Number(r.boxes) || 0),
    0
  )
});

    const dashboard = document.getElementById("pushItemsDashboard");
    if (!dashboard) return;

    const totalBoxes = pushRows.reduce(
  (sum, row) => sum + (Number(row.boxes) || 0),
  0
);

const growers = new Set(
  pushRows.map(row => row.grower).filter(Boolean)
);

const uniquePushPallets = new Set(
  pushRows
    .map(row => String(row.pallet ?? "").trim())
    .filter(Boolean)
);

// 🫘 PUSH ITEMS — GROUPED REPORT
const pushSummary = groupInventoryRows(pushRows, [
  "location",
  "commodity",
  "grower",
  "variety",
  "gs1lot",
  "size",
  "package"
]);

pushSummary.sort((a, b) => b.totalBoxes - a.totalBoxes);
// 🫘 QI — GROUP MAIN CONCERNS

// 🫘 QI — TOTAL INVENTORY BY PRODUCT GROUP

const totalBoxesByGroup = new Map();

rows.forEach(row => {

  const key = getPushGroupKey(row);

  totalBoxesByGroup.set(
    key,
    (totalBoxesByGroup.get(key) || 0) +
    (Number(row.boxes) || 0)
  );

});

pushSummary.forEach(group => {

  const key = JSON.stringify(group.values);

  group.totalLotBoxes =
    totalBoxesByGroup.get(key) || 0;

  group.priorityBoxes = group.totalBoxes;

  group.riskPercentage = group.totalLotBoxes
    ? (group.priorityBoxes / group.totalLotBoxes) * 100
    : 0;

});

console.table(
  pushSummary.slice(0, 10).map(group => ({
    lot: group.values[4],
    totalLotBoxes: group.totalLotBoxes,
    priorityBoxes: group.priorityBoxes,
    riskPercentage: group.riskPercentage.toFixed(1) + "%"
  }))
);

const concernsByGroup = new Map();

pushRows.forEach(row => {

  const key = getPushGroupKey(row);

  if (!concernsByGroup.has(key)) {
    concernsByGroup.set(key, new Set());
  }

  const concerns = concernsByGroup.get(key);

  (row.qiMainConcerns || []).forEach(concern =>
    concerns.add(concern)
  );

});

pushSummary.forEach(group => {

  const key = JSON.stringify(group.values);

  group.mainConcerns = [
    ...(concernsByGroup.get(key) || [])
  ].join(", ");

});

console.log("🫘 QI — GROUP CONCERNS:", {
  totalGroups: pushSummary.length,
  groupsWithConcerns: pushSummary.filter(
    g => g.mainConcerns
  ).length
});

console.log("🫘 PUSH ITEMS SUMMARY:", pushSummary);

    dashboard.innerHTML = `
      <div class="qaKpiGrid">
  <article class="stat">
    <b>${uniquePushPallets.size.toLocaleString("en-US")}</b>
<span>Condition 3 & 4 Pallets</span>
  </article>

  <article class="stat">
    <b style="color:#dc2626;">
      ${totalBoxes.toLocaleString("en-US")}
    </b>
    <span>Condition 3 & 4 Boxes</span>
  </article>

  <article class="stat">
    <b>${growers.size}</b>
        <span>Affected Growers</span>
  </article>
  <article class="stat">
  <b style="color:${
    !commodityRows.length ? "#64748b" :
    qcCoverage >= 95 ? "#16a34a" :
    qcCoverage >= 80 ? "#d97706" :
    "#dc2626"
  };">
    ${commodityRows.length ? qcCoverage.toFixed(1) + "%" : "N/A"}
  </b>
  <span title="${scoredRows.length} of ${commodityRows.length} inventory records with valid QC scores">
    QC Coverage
  </span>
</article>
</div>

      <!-- 🫘 PUSH ITEMS — SUMMARY TABLE -->
<h3 style="margin-top:28px;">
  📋 Condition 3 & 4 Inventory Summary
</h3>

<p style="color:#64748b; margin-bottom:16px;">
  ${
    !commodityRows.length
      ? "No inventory records available."
      : !scoredRows.length
        ? "No valid QC scores available for this inventory."
        : pushSummary.length
          ? `${pushSummary.length} priority product groups identified.`
          : "No priority items identified based on available QC scores."
  }
</p>

${commodityRows.length > scoredRows.length ? `
  <div style="
    background:#fffbeb;
    border:1px solid #fde68a;
    border-radius:10px;
    padding:12px 16px;
    margin-bottom:16px;
    color:#92400e;
    font-size:13px;
  ">
    ℹ️ ${commodityRows.length - scoredRows.length} inventory
    records without valid QC scores.
    Priority assessment may be incomplete.
  </div>
` : ""}

<div class="qaTableWrap">
  <table class="qaTable">

    <thead>
      <tr>
        <th>Location</th>
        <th>Commodity</th>
        <th>Grower</th>
        <th>Variety</th>
        <th>GS1 Lot</th>
        <th>Size</th>
        <th>Package</th>
        ${showPallets ? "<th>Pallets</th>" : ""}
        ${showBoxes ? `
  <th>Total Group Boxes</th>
  <th>Priority Boxes</th>
  <th>Priority %</th>
` : ""}
       <th>Main Concerns</th>
       <th>QC Recommendation</th>
      </tr>
    </thead>

    <tbody>
      ${pushSummary.map(group => `
        <tr>
          ${group.values.map((value, index) => `
  <td>${
    index === 1
      ? commodityNames[value.toUpperCase()] || value
      : value
  }</td>
`).join("")}

          ${showPallets ? `
  <td>${group.palletCount}</td>
` : ""}

${showBoxes ? `
  <td>
    ${group.totalLotBoxes.toLocaleString("en-US")}
  </td>

  <td style="font-weight:600; color:#dc2626;">
    ${group.priorityBoxes.toLocaleString("en-US")}
  </td>

  <td style="font-weight:600;">
    ${group.riskPercentage.toFixed(1)}%
  </td>
` : ""}
<td style="min-width:200px; color:#475569; font-size:13px;">
  ${escapeHtml(group.mainConcerns || "No detailed QC data")}
</td>
          <td>
  <select
    class="pushRecommendationSelect"
    data-group-key="${escapeHtml(JSON.stringify(group.values))}"
    style="
      min-width:175px;
      padding:8px;
      border:1px solid #cbd5e1;
      border-radius:8px;
      background:white;
      font-size:13px;
      cursor:pointer;
    "
  >
    ${recommendationOptions.map(option => `
      <option
        value="${option}"
        ${getPushRecommendation(JSON.stringify(group.values)) === option
          ? "selected"
          : ""}
      >
        ${option}
      </option>
    `).join("")}
  </select>
</td>
        </tr>
      `).join("")}
    </tbody>

    ${showBoxes ? `
  <tfoot>
  <tr style="font-weight:700; background:#f8fafc;">

    <td colspan="${7 + (showPallets ? 1 : 0)}">
      Total Priority Inventory
    </td>

    <td>
      ${pushSummary.reduce(
        (sum, g) => sum + g.totalLotBoxes, 0
      ).toLocaleString("en-US")}
    </td>

    <td style="color:#dc2626;">
      ${totalBoxes.toLocaleString("en-US")}
    </td>

    <td></td>
    <td></td>
    <td></td>

  </tr>
</tfoot>
` : ""}

  </table>
</div>

      <!-- 🫘 QUALITY INTELLIGENCE — REPORT ACTIONS -->
<div style="
  display:flex;
  justify-content:flex-end;
  gap:12px;
  flex-wrap:wrap;
  margin-top:24px;
">

  <button
  type="button"
  class="secondaryBtn"
  id="pushItemsExportBtn"
  title="Export priority inventory report">
  📥 Export Excel
</button>

<button
  type="button"
  class="secondaryBtn"
  id="pushItemsCopyEmailBtn"
  title="Copy formatted email to clipboard">
  📋 Copy Formatted Email
</button>

  <button
  type="button"
  class="primaryBtn"
  id="pushItemsEmailBtn"
  title="Generate executive priority inventory email">
  ✉️ Create Email
</button>

</div>

    `;

// 🫘 PUSH ITEMS — SAVE QC RECOMMENDATION

dashboard.querySelectorAll(".pushRecommendationSelect")
  .forEach(select => {

    select.addEventListener("change", () => {

      const key = select.dataset.groupKey;
      const recommendation = select.value;

      if (!recommendationOptions.includes(recommendation)) return;

      pushRecommendations[key] = recommendation;

      try {
        localStorage.setItem(
          recommendationStorageKey,
          JSON.stringify(pushRecommendations)
        );
      } catch (error) {
        console.error("Recommendation save error:", error);
        alert("Recommendation could not be saved permanently.");
      }

      renderPushItemsReport();

    });

  });

// 🫘 PUSH ITEMS — COPY FORMATTED EMAIL
document.getElementById("pushItemsCopyEmailBtn")
  ?.addEventListener("click", async () => {

    const reportTable = document.querySelector(
      "#pushItemsDashboard .qaTable"
    );

    if (!reportTable || !pushSummary.length) {
      alert("No priority items available to copy.");
      return;
    }

    const table = reportTable.cloneNode(true);

// 🫘 PUSH ITEMS — EMAIL RECOMMENDATION TEXT

const originalSelects = reportTable.querySelectorAll(
  ".pushRecommendationSelect"
);

table.querySelectorAll(".pushRecommendationSelect")
  .forEach((select, index) => {

    const recommendation =
      originalSelects[index]?.value || "Pending Evaluation";

    const label = document.createElement("span");

    label.textContent = recommendation;
    label.style.fontWeight = "600";

    const colors = {
      "Pending Evaluation": "#64748b",
      "Repack": "#d97706",
      "Easy Landing": "#16a34a",
      "Consignment": "#2563eb",
      "Disposal": "#dc2626"
    };

    label.style.color =
      colors[recommendation] || "#334155";

    select.replaceWith(label);

  });

    table.style.cssText = `
      border-collapse:collapse;
      font-family:Arial,sans-serif;
      font-size:12px;
      width:100%;
    `;

    table.querySelectorAll("th, td").forEach(cell => {
      cell.style.border = "1px solid #d1d5db";
      cell.style.padding = "8px 12px";
    });

    table.querySelectorAll("th").forEach(cell => {
      cell.style.backgroundColor = "#DDAA13";
      cell.style.color = "#ffffff";
      cell.style.fontWeight = "bold";
    });

// 🫘 PUSH ITEMS — GROUPED EXECUTIVE EMAIL

const emailSections = [
  { name: "Push Item", color: "#dc2626" },
  { name: "Repack", color: "#d97706" },
  { name: "Easy Landing", color: "#16a34a" },
  { name: "Consignment", color: "#2563eb" },
  { name: "Disposal", color: "#991b1b" },
  { name: "Priority Movement", color: "#475569" },
  { name: "Pending Evaluation", color: "#64748b" },
  { name: "Exclude from Report", color: "#64748b" }
];

const groupedEmailTables = emailSections.map(section => {

  const sectionGroups = pushSummary.filter(group =>
    getPushRecommendation(
      JSON.stringify(group.values)
    ) === section.name
  );

  if (!sectionGroups.length) return "";

  const sectionBoxes = sectionGroups.reduce(
    (sum, group) => sum + group.totalBoxes,
    0
  );

  const sectionPallets = new Set(
    sectionGroups.flatMap(group => [...group.pallets])
  ).size;

  const sectionTable = table.cloneNode(true);

  const sectionBody = sectionTable.querySelector("tbody");

  [...sectionBody.rows].forEach(row => {

    const recommendation =
      row.cells[row.cells.length - 1].textContent.trim();

    if (recommendation !== section.name) {
      row.remove();
    }

  });

  const sectionFooter =
    sectionTable.querySelector("tfoot tr");

  if (sectionFooter) {
    sectionFooter.cells[0].textContent =
      `Total ${section.name} (Boxes)`;

    const sectionTotalBoxes = sectionGroups.reduce(
  (sum, group) => sum + group.totalLotBoxes,
  0
);

sectionFooter.cells[1].textContent =
  sectionTotalBoxes.toLocaleString("en-US");

sectionFooter.cells[2].textContent =
  sectionBoxes.toLocaleString("en-US");

sectionFooter.cells[3].textContent =
  sectionTotalBoxes
    ? ((sectionBoxes / sectionTotalBoxes) * 100).toFixed(1) + "%"
    : "0.0%";
  }

  return `
    <h3 style="
      color:${section.color};
      margin-top:28px;
      margin-bottom:8px;
      font-size:16px;
    ">
      ${section.name.toUpperCase()}
    </h3>

    ${showPallets || showBoxes ? `
  <p style="margin:6px 0 14px;">

    ${showPallets ? `
      <b>Pallets:</b> ${sectionPallets.toLocaleString("en-US")}
    ` : ""}

    ${showPallets && showBoxes ? "&nbsp; | &nbsp;" : ""}

    ${showBoxes ? `
      <b>Boxes:</b> ${sectionBoxes.toLocaleString("en-US")}
    ` : ""}

  </p>
` : ""}

    ${sectionTable.outerHTML}
  `;

}).join("");

    const html = `
      <div style="font-family:Arial,sans-serif;font-size:13px;">

        <p>Good afternoon team,</p>

        <p>Please find below the current priority inventory
        summary, based on available QC scores and Famous inventory.</p>

        <p><b>Overall Summary:</b><br>
Commodity: ${selectedCommodity
  ? commodityNames[selectedCommodity] || selectedCommodity
  : "All Commodities"}<br>
QC Recommendation: ${recommendationFilter?.value || "All Recommendations"}<br>
        ${showBoxes ? `
  Priority Inventory: ${totalBoxes.toLocaleString("en-US")} boxes<br>
` : ""}

${showPallets ? `
  Pallets: ${uniquePushPallets.size}<br>
` : ""}
        Growers: ${growers.size}<br>

        <p>We recommend reviewing these items for priority movement,
        subject to QC/QA disposition and customer specifications.</p>

        <p><b>Priority Inventory Details:</b></p>

        ${groupedEmailTables}

        <p>Thank you.</p>

      </div>
    `;

    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], {
            type: "text/html"
          })
        })
      ]);

      alert("✅ Formatted email copied. Paste it into Outlook.");

    } catch (error) {
      console.error("Formatted email copy error:", error);
      alert("Unable to copy formatted email.");
    }

  });

// 🫘 PUSH ITEMS — CREATE EMAIL

document.getElementById("pushItemsEmailBtn")
  ?.addEventListener("click", () => {

    const reportDate = new Date().toLocaleDateString("en-US", {
      timeZone: "America/New_York",
      month: "long",
      day: "numeric",
      year: "numeric"
    });

    const subject = `QC Priority Inventory – ${reportDate}`;

    window.location.href =
      `mailto:?subject=${encodeURIComponent(subject)}`;

  });

    // 🫘 PUSH ITEMS — EXPORT EXCEL
document.getElementById("pushItemsExportBtn")
  ?.addEventListener("click", () => {

    const exportRows = pushSummary.map(group => ({
  "Location": group.values[0],
 "Commodity": (
  commodityNames[group.values[1].toUpperCase()]
  || group.values[1]
).replace(/^[^\p{L}\p{N}]+/u, "").trim(),
  "Grower": group.values[2],
  "Variety": group.values[3],
  "GS1 Lot": group.values[4],
  "Size": group.values[5],
  "Package": group.values[6],
  "Pallets": group.palletCount,
 "Total Group Boxes": group.totalLotBoxes,
"Priority Boxes": group.priorityBoxes,
"Priority %": Number(group.riskPercentage.toFixed(1)),
"Main Concerns": group.mainConcerns || "No detailed QC data",
"QC Recommendation": getPushRecommendation(
  JSON.stringify(group.values)
)
}));

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
// 🫘 PUSH ITEMS — EXCEL FORMATTING
worksheet["!cols"] = [
  { wch: 22 }, // Location
  { wch: 16 }, // Commodity
  { wch: 14 }, // Grower
  { wch: 24 }, // Variety
  { wch: 18 }, // GS1 Lot
  { wch: 10 }, // Size
  { wch: 16 }, // Package
  { wch: 12 }, // Pallets
  { wch: 20 }, // Total Group Boxes
{ wch: 18 }, // Priority Boxes
{ wch: 14 }, // Priority %
  { wch: 45 }, // Main Concerns
  { wch: 24 }  // QC Recommendation
];

// Enable Excel filters
worksheet["!autofilter"] = {
  ref: worksheet["!ref"]
};


    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Push Items"
    );

        XLSX.writeFile(
      workbook,
      `QC_Push_Items_${new Date().toLocaleDateString("en-CA", {
        timeZone: "America/New_York"
      })}.xlsx`
    );

  });

} // End renderPushItemsReport

// 🫘 PUSH ITEMS — COMMODITY FILTER EVENT
commodityFilter?.addEventListener(
  "change",
  renderPushItemsReport
);
document.getElementById("pushConditionFilter")
  ?.addEventListener("change", renderPushItemsReport);

// 🫘 PUSH ITEMS — VISIBILITY EVENTS

["pushShowPallets", "pushShowBoxes"].forEach(id => {

  document.getElementById(id)?.addEventListener(
    "change",
    renderPushItemsReport
  );

});

// 🫘 PUSH ITEMS — INITIAL RENDER
renderPushItemsReport();

  })
  .catch(error => {
    console.error("Push Items inventory error:", error);

    const dashboard = document.getElementById("pushItemsDashboard");
    if (dashboard) {
      dashboard.textContent = "Unable to load inventory.";
    }
  });

return;

  return;
}

  if (module === "inventory") {

    content.innerHTML = `
      <section class="qaPanel">

        <button
          class="secondaryBtn"
          onclick="backToTraceabilityHome()">
          ← Back
        </button>

        <div class="qaPanelHeader" style="margin-top:18px;">
          <div>
            <h2>📦 Inventory Detail</h2>
            <p>Manage Famous inventory and Decofrut QC scores.</p>
          </div>
        </div>

        <div id="inventoryDetailContent" style="margin-top:24px;">

  <div class="qaToolbar">

    <label class="primaryBtn" style="display:inline-block;">
      📥 Upload Famous Inventory
      <input
        type="file"
        id="famousInventoryFile"
        onchange="previewFamousInventory(this.files[0])"
        accept=".xlsx,.xls"
        style="display:none;"
      />
    </label>

    <label class="secondaryBtn" style="display:inline-block;">
      📊 Upload Decofrut Scores
      <input
      type="file"
      id="decofrutScoresFile"
      onchange="previewDecofrutScores(this.files[0])"
      accept=".xlsx,.xls"
      style="display:none;"
      />
    </label>

  </div>

  <div id="inventoryTableContent" style="margin-top:24px;"></div>

</div>

      </section>
    `;

    loadFamousInventoryFromSupabase()
      .then(rows => {
  inventoryExplorerRows = rows;
  renderDashboardEasternInventory(rows);

  console.log(
  "🫘 INVENTORY LOCATIONS:",
  [...new Set(rows.map(r => r.location))]
);

// 🫘 TEST — EASTERN PROPAK SUMMARY
console.table(
  getEasternPropakInventorySummary(rows).map(group => ({
    Commodity: group.values[0],
    Boxes: group.totalBoxes,
    Pallets: group.palletCount
  }))
);

  console.log("🫘 Famous inventory restored:", rows.length);

if (rows.length > 0) {
  renderFamousInventoryExplorer(rows);
  renderInventoryDetail();
}
loadDecofrutScoresFromSupabase()
  .then(qcRows => {
    console.log("🫘 Decofrut records available:", qcRows.length);

    if (qcRows.length > 0) {
      window.inventoryQCScoresRows = qcRows;
      associateDecofrutScores(qcRows);
    }
  })
  .catch(error => {
  console.error("❌ Decofrut restore failed:", error);
})
.then(async () => {

  // 🫘 INVENTORY — AUTOMATIC REINSPECTION LOAD

  const currentInventory = inventoryExplorerRows;

  try {

    const reinspectionRows =
      await loadInventoryReinspectionsFromSupabase();

    if (inventoryExplorerRows !== currentInventory) {
      return;
    }

    if (!document.getElementById("inventoryTableContent")) {
      return;
    }

    associateInventoryReinspections(
      currentInventory,
      reinspectionRows
    );

    renderInventoryDetail();

  } catch (error) {

    console.error("❌ Reinspection restore failed:", error);

  }

});
})
      .catch(error => {
        console.error("❌ Famous inventory restore failed:", error);
      });

  }
}


// ==========================================
// 🫘 BACK TO TRACEABILITY HOME
// ==========================================

function backToTraceabilityHome() {

  const home = document.getElementById("traceabilityHomeGrid");
  const content = document.getElementById("traceabilityModuleContent");

  if (home) home.style.display = "";
  if (content) content.innerHTML = "";

}

// ==========================================
// 📦 FAMOUS INVENTORY — FILE PREVIEW
// ==========================================

async function canUploadFamousInventory() {
  const { data, error } = await supabaseClient.rpc("is_qc_admin");

  if (error) {
    console.error("Famous upload permission error:", error);
    return false;
  }

  return data === true;
}

async function registerFamousInventoryUpload(uploadId) {
  const { error } = await supabaseClient
    .from("famous_inventory_uploads")
    .insert({
      upload_id: uploadId
    });

  if (error) {
    throw new Error(
      `Famous upload registration failed: ${error.message}`
    );
  }

  console.log("🫘 Famous upload registered:", uploadId);
}

let famousInventoryUploadInProgress = false;
async function saveFamousInventoryToSupabase(inventoryRows) {
  if (!Array.isArray(inventoryRows) || inventoryRows.length === 0) {
    throw new Error("Cannot save an empty Famous inventory.");
  }

if (famousInventoryUploadInProgress) {
  throw new Error("A Famous inventory upload is already in progress.");
}

famousInventoryUploadInProgress = true;

try {
  
  console.log("🫘 Famous upload lock activated");
  console.log("🫘 Upload lock status:", famousInventoryUploadInProgress);

  const allowed = await canUploadFamousInventory();

  if (!allowed) {
    throw new Error("Only QC Admin can upload Famous inventory.");
  }

  const uploadId = crypto.randomUUID();
  const uploadStartedAt = new Date().toISOString();

  await registerFamousInventoryUpload(uploadId);

  console.log("🫘 Famous inventory ready for upload:", {
    uploadId,
    totalRecords: inventoryRows.length
  });

  const batchSize = 200;
  const batches = [];

  for (let i = 0; i < inventoryRows.length; i += batchSize) {
    batches.push(inventoryRows.slice(i, i + batchSize));
  }

  console.log("🫘 Famous upload batches prepared:", {
    totalRecords: inventoryRows.length,
    totalBatches: batches.length,
    batchSize
  });

const uploadRecords = inventoryRows.map(row => ({
  upload_id: uploadId,
  data: row
}));

console.log("🫘 Famous records prepared for Supabase:", {
  totalRecords: uploadRecords.length,
  firstRecord: uploadRecords[0]
});

for (let i = 0; i < uploadRecords.length; i += batchSize) {
  const batch = uploadRecords.slice(i, i + batchSize);

  await insertFamousInventoryBatch(batch);

  console.log("🫘 Famous batch uploaded:", {
    batchNumber: Math.floor(i / batchSize) + 1,
    totalBatches: Math.ceil(uploadRecords.length / batchSize)
  });
}
await activateFamousInventory(uploadId, uploadRecords.length);

return uploadId;

} finally {
  famousInventoryUploadInProgress = false;
  console.log("🫘 Famous upload lock released");
}
}

async function insertFamousInventoryBatch(uploadRecords) {
  const { error } = await supabaseClient
    .from("famous_current_inventory")
    .insert(uploadRecords);

  if (error) {
    throw new Error(
      `Famous inventory batch failed: ${error.message}`
    );
  }
}

async function activateFamousInventory(uploadId, expectedRecords) {
  const { error } = await supabaseClient.rpc(
    "activate_famous_inventory",
    {
      p_upload_id: uploadId,
      p_expected_records: expectedRecords
    }
  );

  if (error) {
    throw new Error(
      `Famous inventory activation failed: ${error.message}`
    );
  }

  console.log("🫘 Famous inventory activated:", {
    uploadId,
    totalRecords: expectedRecords
  });
}

async function loadFamousInventoryFromSupabase() {
  const { data: status, error: statusError } = await supabaseClient
    .from("famous_inventory_status")
    .select("active_upload_id, last_updated, total_records")
    .eq("id", 1)
    .single();

  if (statusError) throw statusError;
  if (!status?.active_upload_id) return [];

  const rows = [];
  const pageSize = 500;

  for (let start = 0; start < status.total_records; start += pageSize) {
    const { data, error } = await supabaseClient
      .from("famous_current_inventory")
      .select("data")
      .eq("upload_id", status.active_upload_id)
      .order("id", { ascending: true })
      .range(start, start + pageSize - 1);

    if (error) throw error;
    rows.push(...data.map(record => record.data));
  }

  if (rows.length !== status.total_records) {
    throw new Error("Incomplete Famous inventory download.");
  }

  return rows;
}

async function displayFamousInventory(rows) {
  inventoryExplorerRows = rows;
  console.log("🫘 Inventory ready to display:", rows.length);
}

async function previewFamousInventory(file) {

  if (!file) return;

  try {
    const buffer = await file.arrayBuffer();

    const workbook = XLSX.read(buffer, {
  type: "array",
  cellDates: true
});

    console.log("📦 FAMOUS INVENTORY FILE:", file.name);
    console.log("📋 AVAILABLE SHEETS:", workbook.SheetNames);

    workbook.SheetNames.forEach(sheetName => {

      const sheet = workbook.Sheets[sheetName];

      const rows = XLSX.utils.sheet_to_json(sheet, {
        defval: ""
      });

      console.log("📄 SHEET:", sheetName);
      console.log("📊 TOTAL ROWS:", rows.length);
      console.log("🔎 COLUMNS:", Object.keys(rows[0] || {}));
      
      if (sheetName === "INV 10-12") {

        console.table(
  rows.slice(0, 10).map(r => ({
    pallet: r.pallet,
    PO: r.lot,
    GS1Lot: r.gs1lot,
    boxes: r.boxes
  }))
);

const withPO = rows.filter(r =>
  String(r.po ?? "").trim() !== ""
);

const withGrade = rows.filter(r =>
  String(r.grade ?? "").trim() !== ""
);

const uniquePallets = new Set(
  rows.map(r => String(r.pallet ?? "").trim())
      .filter(Boolean)
);

console.log("📦 INVENTORY ANALYSIS:", {
  totalRows: rows.length,
  uniquePallets: uniquePallets.size,
  rowsWithPO: withPO.length,
  rowsWithoutPO: rows.length - withPO.length,
  rowsWithGrade: withGrade.length
});
        
  console.table(
    rows.slice(0, 10).map(r => ({
      pallet: r.pallet,
      po: r.po,
      lot: r.lot,
      boxes: r.boxes,
      grade: r.grade,
      quality: r.quality,
      condition: r.condition
    }))
  );
}

    });

    const inventorySheetName = workbook.SheetNames.find(name =>
  name.toLowerCase().startsWith("inv ")
);

if (!inventorySheetName) {
  alert("Inventory detail sheet not found.");
  return;
}

const inventoryRows = XLSX.utils.sheet_to_json(
  workbook.Sheets[inventorySheetName],
  { defval: "" }
);
if (!inventoryRows.length) {
  alert("Famous Inventory is empty. Previous inventory was preserved.");
  return;
}
inventoryExplorerRows = inventoryRows;
try {
  const uploadId = await saveFamousInventoryToSupabase(inventoryRows);
  console.log("🫘 Famous inventory saved successfully:", uploadId);
  alert(`✅ Famous inventory saved: ${inventoryRows.length} records.`);
} catch (error) {
  console.error("❌ Famous inventory save failed:", error);
  alert(`⚠️ Inventory preview loaded, but Supabase save failed: ${error.message}`);
}
console.log(
  "🫘 FAMOUS INVENTORY COLUMNS:",
  Object.keys(inventoryRows[0] || {})
);

renderFamousInventoryExplorer(inventoryRows);
renderInventoryDetail();

// 🫘 INVENTORY — REFRESH QC AFTER FAMOUS UPLOAD

try {

  const qcRows = await loadDecofrutScoresFromSupabase();

  if (inventoryExplorerRows === inventoryRows) {

    window.inventoryQCScoresRows = qcRows;
    associateDecofrutScores(qcRows);

  }

} catch (error) {

  console.error("❌ QC refresh failed:", error);

}

try {

  const reinspectionRows =
    await loadInventoryReinspectionsFromSupabase();

  if (inventoryExplorerRows === inventoryRows) {

    associateInventoryReinspections(
      inventoryRows,
      reinspectionRows
    );

    renderInventoryDetail();

  }

} catch (error) {

  console.error("❌ Reinspection refresh failed:", error);

}

  } catch (error) {
    console.error("❌ INVENTORY READ ERROR:", error);
    alert("Could not read inventory file.");
  }
}

function renderFamousInventoryExplorer(inventoryRows) {


const container = document.getElementById("inventoryTableContent");

if (!container) return;

container.innerHTML = `
  <h3>📊 Inventory Explorer</h3>
<p>${inventoryRows.length} inventory records loaded.</p>

<div class="qaPanel" style="margin:20px 0; padding:20px;">

  <div style="display:flex; justify-content:space-between; align-items:center;">
    <div>
      <h3 style="margin:0;">⚙️ Customize View</h3>
      <p style="margin:6px 0 0; color:#64748b;">
        Choose how you want to explore your inventory.
      </p>
    </div>
  </div>

  <div style="
    display:grid;
    grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
    gap:16px;
    margin-top:20px;
  ">

    <div>
      <label><b>Group By</b></label>
      <div id="inventoryGroupingFields" style="
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  margin-top:10px;
">

  <button type="button" class="secondaryBtn" data-group="grower">Grower</button>
  <button type="button" class="secondaryBtn" data-group="vendor">Vendor</button>
  <button type="button" class="secondaryBtn" data-group="lot">PO</button>
  <button type="button" class="secondaryBtn" data-group="gs1lot">Lot</button>
  <button type="button" class="secondaryBtn" data-group="commodity">Commodity</button>
  <button type="button" class="secondaryBtn" data-group="variety">Variety</button>
  <button type="button" class="secondaryBtn" data-group="size">Size</button>
  <button type="button" class="secondaryBtn" data-group="package">Package</button>
  <button type="button" class="secondaryBtn" data-group="location">Location</button>

</div>

<div id="inventorySelectedGroups" style="
  margin-top:12px;
  font-size:13px;
  color:#64748b;
">
  No grouping selected.
</div>
    </div>

    <div>
     <div>
  <label><b>View Mode</b></label>

  <div style="
    display:flex;
    flex-wrap:wrap;
    gap:8px;
    margin-top:10px;
  ">

    <button
      type="button"
      id="inventoryDetailBtn"
      class="primaryBtn">
      📦 Pallet Detail
    </button>

    <button
      type="button"
      id="inventorySummaryBtn"
      class="secondaryBtn">
      📊 Consolidated Inventory
    </button>

  </div>

  <select id="inventoryViewMode" style="display:none;">
    <option value="detail">Pallet Detail</option>
    <option value="summary">Consolidated Inventory</option>
  </select>
</div>

  </div>

  <div style="margin-top:18px; color:#64748b; font-size:13px;">
    💡 Multi-level grouping, custom columns, and saved views are coming next.
    <!-- 🫘 INVENTORY FILTERS -->
<div style="
  margin-top:20px;
  padding-top:18px;
  border-top:1px solid #e2e8f0;
">

  <label style="font-weight:600;">
    🔎 Filter Inventory
  </label>

  <div style="
    display:flex;
    flex-wrap:wrap;
    gap:12px;
    margin-top:12px;
    align-items:center;
  ">

    <div>
      <label style="font-size:12px; color:#64748b;">
        Location
      </label>

      <select
        id="inventoryLocationFilter"
        style="
          display:block;
          min-width:220px;
          padding:10px;
          margin-top:6px;
          border:1px solid #e2e8f0;
          border-radius:10px;
          background:white;
        "
      >
        <option value="">All Locations</option>
      </select>
    </div>

  </div>

</div>
  </div>

</div>


<style>
  #inventoryCommodityFilter,
  #inventoryVarietyFilter,
  #inventoryGrowerFilter,
  #inventoryVendorFilter,
  #inventoryPOFilter,
#inventoryQCScoreFilter {
    min-width: 170px;
    max-width: 220px;
    flex: 1 1 170px;
    padding: 12px 14px;
    border: 1px solid #dce3eb;
    border-radius: 12px;
    background-color: #ffffff;
    color: #253247;
    font-size: 14px;
    font-family: inherit;
    cursor: pointer;
    box-sizing: border-box;
  }

  #inventoryCommodityFilter:focus,
  #inventoryVarietyFilter:focus,
  #inventoryGrowerFilter:focus,
  #inventoryVendorFilter:focus,
  #inventoryPOFilter:focus,
#inventoryQCScoreFilter:focus {
    outline: 2px solid #DDAA13;
    outline-offset: 1px;
  }
</style>


<!-- 📊 INVENTORY ADVANCED FILTERS -->
<div style="
  display:flex;
  flex-wrap:wrap;
  gap:12px;
  margin:18px 0;
">

  
<select id="inventoryCommodityFilter">
  <option value="">All Commodities</option>
</select>

<select id="inventoryVarietyFilter">
  <option value="">All Varieties</option>
</select>

<select id="inventoryGrowerFilter">
  <option value="">All Growers</option>
</select>

<select id="inventoryVendorFilter">
  <option value="">All Vendors</option>
</select>

<select id="inventoryPOFilter">
  <option value="">All POs</option>
</select>

<!-- 🫘 INVENTORY — QC SCORE FILTER -->

<select id="inventoryQCScoreFilter">
  <option value="">All QC Scores</option>
</select>

  <button
    type="button"
    class="secondaryBtn"
    id="inventoryClearFilters">
    Clear Filters
  </button>

</div>

<!-- 🔎 INVENTORY GENERAL SEARCH -->
<div style="margin:18px 0;">

  <label for="inventorySearch"
    style="display:block; font-weight:600; margin-bottom:8px;">
    🔎 Search Inventory
  </label>

  <input
    type="search"
    id="inventorySearch"
    placeholder="Search Commodity, Variety, Grower, PO, Lot, Pallet..."
    style="
      width:100%;
      max-width:550px;
      padding:12px;
      border:1px solid #cbd5e1;
      border-radius:10px;
      font-size:14px;
      box-sizing:border-box;
    "
  />

</div>

<!-- 📥 EXPORT INVENTORY -->
<div style="margin:18px 0;">
  <button
    type="button"
    class="secondaryBtn"
    id="inventoryExportExcelBtn">
    📥 Export Excel
  </button>
</div>

<div id="inventoryDetailView">
  <div class="qaTableWrap">
    <table class="qaTable">
     <thead>
  <tr>
    <th>Grower</th>
    <th>PO</th>
    <th>Lot</th>
    <th>Commodity</th>
    <th>Variety</th>
    <th>size</th>
    <th>Package</th>
    <th>Ageing</th>
    <th>Receiving Date</th>
    <th>Pallet</th>
    <th>QC Score</th>
    <th>Reinspection Score</th>
    <th>QC Evolution</th>
    <th>Boxes</th>
    </tr>
    </thead>

<tbody>
  ${inventoryRows.slice(0, 20).map(r => `
    <tr>
      <td>${r.grower ?? ""}</td>
      <td>${r.lot ?? ""}</td>
      <td>${r.gs1lot ?? ""}</td>
      <td>${r.commodity ?? ""}</td>
      <td>${r.variety ?? ""}</td>
      <td>${r.size ?? ""}</td>
      <td>${r.package ?? ""}</td>
      <td>${getInventoryAgeing(r.receivingdate)}</td>
      <td>${
  r.receivingdate
    ? new Date(r.receivingdate).toLocaleDateString("en-US", {
        timeZone: "America/New_York"
      })
    : ""
}</td>
      <td>${r.pallet ?? ""}</td>
      <td>${r.qcScore || r.grade || ""}</td>

<td>
  <strong>${r.reinspectionScore || "—"}</strong>

  ${r.reinspectionDate ? `
    <div style="font-size:11px; color:#94a3b8; margin-top:4px;">
      ${r.reinspectionDate}
    </div>
  ` : ""}
</td>

<td>
  ${(() => {

    const evolution = getInventoryQCEvolution(
      r.qcScore || r.grade,
      r.reinspectionScore
    );

    const colors = {
      improved: "#22c55e",
      deteriorated: "#ef4444",
      mixed: "#eab308",
      neutral: "#94a3b8"
    };

    const safeNote = String(r.reinspectionNote || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

    return `
      <div title="${evolution.detail || evolution.text}" style="
        color:${colors[evolution.status]};
        font-weight:600;
        font-size:12px;
      ">
        ${evolution.text}
      </div>

      ${safeNote ? `
        <div style="
          font-size:11px;
          color:#94a3b8;
          margin-top:5px;
          white-space:normal;
        ">
          ${safeNote}
        </div>
      ` : ""}
    `;

  })()}
</td>
      <td>${r.boxes ?? ""}</td>
    </tr>
  `).join("")}
</tbody>
    </table>
  </div>

  <p style="margin-top:12px;color:#64748b;">
    Preview only — showing the first 20 records.
    No data has been saved.
  </p>
  </div>

<div id="inventorySummaryView" style="display:none;"></div>
`;

const inventoryDetailRows = document.querySelectorAll(
  "#inventoryDetailView tbody tr"
);
setupInventoryGrouping();
setupInventoryAdvancedFilters();

// 📥 EXPORT INVENTORY EXCEL
document.getElementById("inventoryExportExcelBtn")
  ?.addEventListener("click", exportInventoryExcel);

// 🔎 INVENTORY SEARCH — UPDATE BOTH VIEWS
document.getElementById("inventorySearch")
  ?.addEventListener("input", () => {

    inventoryCurrentPage = 1;

    const mode =
      document.getElementById("inventoryViewMode")?.value;

    if (mode === "summary") {
      renderInventorySummary();
    } else {
      renderInventoryDetail();
    }

  });

// 🫘 INVENTORY LOCATION FILTER — LOAD OPTIONS

const locationFilter = document.getElementById(
  "inventoryLocationFilter"
);

if (locationFilter) {

  const locations = [...new Set(
    inventoryExplorerRows
      .map(row => String(row.location ?? "").trim())
      .filter(Boolean)
  )].sort();

  locations.forEach(location => {

    const option = document.createElement("option");

    option.value = location;
    option.textContent = location;

    locationFilter.appendChild(option);

  });
 
  locationFilter.addEventListener("change", () => {

  const viewMode = document.getElementById("inventoryViewMode");

  if (viewMode?.value === "summary") {
    renderInventorySummary();
  } else {
    renderInventoryDetail();
  }

});

}

const detailBtn = document.getElementById("inventoryDetailBtn");
const summaryBtn = document.getElementById("inventorySummaryBtn");

detailBtn.addEventListener("click", () => {
  viewMode.value = "detail";
  viewMode.dispatchEvent(new Event("change"));

  detailBtn.className = "primaryBtn";
  summaryBtn.className = "secondaryBtn";
});

summaryBtn.addEventListener("click", () => {
  viewMode.value = "summary";
  viewMode.dispatchEvent(new Event("change"));

  summaryBtn.className = "primaryBtn";
  detailBtn.className = "secondaryBtn";
});

const viewMode = document.getElementById("inventoryViewMode");
const detailView = document.getElementById("inventoryDetailView");
const summaryView = document.getElementById("inventorySummaryView");

viewMode.addEventListener("change", () => {

  const showSummary = viewMode.value === "summary";

  detailView.style.display = showSummary ? "none" : "block";
  summaryView.style.display = showSummary ? "block" : "none";
  if (showSummary) {
  renderInventorySummary();
}

});

 }

// ==========================================
// 🫘 INVENTORY EXPLORER — GROUP SELECTION
// ==========================================

let inventorySelectedGroups = [];
let inventoryExplorerRows = [];

// ==========================================
// 📦 INVENTORY EXPLORER — PAGINATION
// ==========================================

let inventoryCurrentPage = 1;
let inventoryRowsPerPage = 50;

function setupInventoryGrouping() {

  const buttons = document.querySelectorAll(
    "#inventoryGroupingFields button"
  );

  const display = document.getElementById(
    "inventorySelectedGroups"
  );

  buttons.forEach(button => {

    button.addEventListener("click", () => {

      const field = button.dataset.group;

      if (inventorySelectedGroups.includes(field)) {
        inventorySelectedGroups =
          inventorySelectedGroups.filter(g => g !== field);
      } else {
        inventorySelectedGroups.push(field);
      }

      const isSelected = inventorySelectedGroups.includes(field);

button.classList.toggle("active", isSelected);

button.style.backgroundColor = isSelected ? "#DDAA13" : "";
button.style.color = isSelected ? "#FFFFFF" : "";
button.style.borderColor = isSelected ? "#DDAA13" : "";

      display.textContent = inventorySelectedGroups.length
        ? "Grouping: " + inventorySelectedGroups.join(" → ")
        : "No grouping selected.";
if (document.getElementById("inventoryViewMode")?.value === "summary") {
  renderInventorySummary();
}


        const groupedRows = groupInventoryRows(
  inventoryExplorerRows,
  inventorySelectedGroups
);

console.log("📊 INVENTORY GROUPING TEST:", {
  selectedFields: inventorySelectedGroups,
  totalGroups: groupedRows.length
});

console.table(
  groupedRows.slice(0, 10).map(group => ({
    Group: group.values.join(" → "),
    TotalBoxes: group.totalBoxes,
    Pallets: group.palletCount,
    Records: group.records
  }))
);
    });
  });

}

// ==========================================
// 📊 INVENTORY EXPLORER — GROUPING ENGINE
// ==========================================

function groupInventoryRows(rows, fields) {

  if (!fields.length) return [];

  const groups = new Map();

  rows.forEach(row => {

    const values = fields.map(field =>
      String(row[field] ?? "").trim()
    );

    const key = JSON.stringify(values);

    if (!groups.has(key)) {
      groups.set(key, {
        values,
        totalBoxes: 0,
        pallets: new Set(),
        records: 0
      });
    }

    const group = groups.get(key);

    group.totalBoxes += Number(row.boxes) || 0;
    group.records++;

    if (row.pallet) {
      group.pallets.add(String(row.pallet).trim());
    }

  });

  return Array.from(groups.values()).map(group => ({
    ...group,
    palletCount: group.pallets.size
  }));

}

// 🫘 DASHBOARD — EASTERN PROPAK INVENTORY SUMMARY

function getEasternPropakInventorySummary(rows) {

  const easternRows = rows.filter(row => {
    const location = String(row.location ?? "")
      .trim()
      .toUpperCase();

    return location === "EPP" ||
           location === "EASTERN PROPAK";
  });

  return groupInventoryRows(easternRows, ["commodity"]);

}

// 🫘 DASHBOARD — RENDER EASTERN PROPAK INVENTORY

// 🫘 DASHBOARD — COMPACT EASTERN PROPAK INVENTORY
function renderDashboardEasternInventory(rows) {

  const container = document.getElementById(
    "dashboardEasternInventory"
  );

  if (!container) return;

  const groups = getEasternPropakInventorySummary(rows);

  const totalBoxes = groups.reduce(
    (sum, group) => sum + group.totalBoxes, 0
  );

  const totalPallets = groups.reduce(
    (sum, group) => sum + group.palletCount, 0
  );

  const commodityNames = {
    GP: "🍇 Grapes",
  CH: "🍒 Cherries",
  LE: "🍋 Lemons",
  MD: "🍊 Mandarins",
  OR: "🍊 Oranges",
  PH: "🍑 Peaches",
  PL: "🟣Plums",
  AC: "🍑 Apricots",
  CL: "🍊 Clementines",
  NE: "🍑Nectarines",
  PT: "🟣Pluots"
  };

  container.innerHTML = `
    <div style="
      background:#fff;
      border:1px solid #e2e8f0;
      border-radius:16px;
      padding:14px;
      margin-bottom:14px;
    ">

      <h3 style="
        margin:0 0 10px;
        font-size:18px;
        color:#172033;
      ">
        📦 Eastern Propak Inventory
      </h3>

      <div style="
        display:flex;
        gap:8px;
        align-items:center;
        flex-wrap:wrap;
        margin-bottom:12px;
        font-size:14px;
        color:#64748b;
      ">
        <span>
          <strong style="color:#172033;">
            ${totalBoxes.toLocaleString("en-US")}
          </strong> Boxes
        </span>

        <span>·</span>

        <span>
          <strong style="color:#172033;">
            ${totalPallets.toLocaleString("en-US")}
          </strong> Pallets
        </span>
      </div>

      <table style="
        width:100%;
        table-layout:fixed;
        border-collapse:collapse;
        font-size:13px;
      ">

        <thead>
          <tr style="
            background:#f8fafc;
            color:#64748b;
          ">
            <th style="text-align:left;padding:9px 4px;width:44%;">
              Commodity
            </th>
            <th style="text-align:right;padding:9px 4px;width:32%;">
              Boxes
            </th>
            <th style="text-align:right;padding:9px 4px;width:24%;">
              Pallets
            </th>
          </tr>
        </thead>

        <tbody>
          ${groups.map(group => `
            <tr style="border-bottom:1px solid #f1f5f9;">

              <td style="
                padding:9px 4px;
                font-weight:500;
              ">
                ${commodityNames[group.values[0]] || group.values[0]}
              </td>

              <td style="
                padding:9px 4px;
                text-align:right;
                font-variant-numeric:tabular-nums;
              ">
                ${group.totalBoxes.toLocaleString("en-US")}
              </td>

              <td style="
                padding:9px 4px;
                text-align:right;
                font-variant-numeric:tabular-nums;
              ">
                ${group.palletCount.toLocaleString("en-US")}
              </td>

            </tr>
          `).join("")}
        </tbody>

      </table>

    </div>
  `;
}

// ==========================================
// 📊 INVENTORY EXPLORER — SUMMARY TABLE
// ==========================================

function renderInventorySummary() {

  const container = document.getElementById("inventorySummaryView");

  if (!container) return;

  if (!inventorySelectedGroups.length) {
    container.innerHTML = `
      <p style="padding:20px; color:#64748b;">
        🫘 Select at least one Group By field to view consolidated inventory.
      </p>
    `;
    return;
  }

  const groupedRows = groupInventoryRows(
  getFilteredInventoryRows(),
  inventorySelectedGroups
);

  const labels = {
    grower: "Grower",
    vendor: "Vendor",
    lot: "PO",
    gs1lot: "Lot",
    commodity: "Commodity",
    variety: "Variety",
    size: "Size",
    package: "Package",
    location: "Location"
  };

  container.innerHTML = `
    <div class="qaTableWrap">
      <table class="qaTable">

        <thead>
          <tr>
            ${inventorySelectedGroups.map(field => `
              <th>${labels[field] || field}</th>
            `).join("")}

            <th>Boxes</th>
            <th>Pallets</th>
          </tr>
        </thead>

        <tbody>
          ${groupedRows.map(group => `
            <tr>
              ${group.values.map(value => `
                <td>${value}</td>
              `).join("")}

              <td>${group.totalBoxes.toLocaleString("en-US")}</td>
              <td>${group.palletCount.toLocaleString("en-US")}</td>
            </tr>
          `).join("")}
        </tbody>

      </table>
    </div>

    <p style="margin-top:12px; color:#64748b;">
      ${groupedRows.length} groups generated.
      No data has been saved.
    </p>
  `;

}

// ==========================================
// 🫘 INVENTORY EXPLORER — LOCATION FILTER
// ==========================================

// ==========================================
// 📥 INVENTORY EXPLORER — EXPORT EXCEL
// ==========================================

function exportInventoryExcel() {

  const rows = getFilteredInventoryRows();

  if (!rows.length) {
    alert("No inventory records to export.");
    return;
  }

  const exportRows = rows.map(r => ({
    "Grower": r.grower ?? "",
    "PO": r.lot ?? "",
    "Lot": r.gs1lot ?? "",
    "Commodity": r.commodity ?? "",
    "Variety": r.variety ?? "",
    "Size": r.size ?? "",
    "Package": r.package ?? "",
    "Ageing": getInventoryAgeing(r.receivingdate),
    "Receiving Date": r.receivingdate
      ? new Date(r.receivingdate).toLocaleDateString("en-US", {
          timeZone: "America/New_York"
        })
      : "",
    "Pallet": r.pallet ?? "",
    "QC Score": r.qcScore || r.grade || "",
"Reinspection Score": r.reinspectionScore || "",
"Reinspection Date": r.reinspectionDate || "",
"QC Evolution": r.reinspectionScore
  ? getInventoryQCEvolution(
      r.qcScore || r.grade,
      r.reinspectionScore
    ).text
  : "",
"Reinspection Note": r.reinspectionNote || "",
"Boxes": r.boxes ?? ""
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportRows);
  // 📊 Professional Excel column widths
worksheet["!cols"] = [
  { wch: 16 }, // Grower
  { wch: 14 }, // PO
  { wch: 20 }, // Lot
  { wch: 18 }, // Commodity
  { wch: 24 }, // Variety
  { wch: 12 }, // Size
  { wch: 16 }, // Package
  { wch: 12 }, // Ageing
  { wch: 18 }, // Receiving Date
  { wch: 18 }, // Pallet
  { wch: 14 }, // QC Score
{ wch: 20 }, // Reinspection Score
{ wch: 20 }, // Reinspection Date
{ wch: 22 }, // QC Evolution
{ wch: 60 }, // Reinspection Note
{ wch: 12 }  // Boxes
];
// 📊 Enable Excel filters on all exported columns
worksheet["!autofilter"] = {
  ref: worksheet["!ref"]
};

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Pallet Detail"
  );

  XLSX.writeFile(
    workbook,
    `Famous_Inventory_${new Date().toISOString().slice(0, 10)}.xlsx`
  );
}

function getFilteredInventoryRows() {
  const value = id =>
    String(document.getElementById(id)?.value || "")
      .trim().toLowerCase();

  const filters = {
    location: value("inventoryLocationFilter"),
    commodity: value("inventoryCommodityFilter"),
    variety: value("inventoryVarietyFilter"),
    grower: value("inventoryGrowerFilter"),
    vendor: value("inventoryVendorFilter"),
    lot: value("inventoryPOFilter")
  };

  const search = value("inventorySearch");
  // 🫘 INVENTORY — SELECTED QC SCORE

const selectedQCScore = value("inventoryQCScoreFilter");

  const searchFields = [
    "commodity", "variety", "grower", "vendor",
    "lot", "gs1lot", "pallet", "size", "package"
  ];

  return inventoryExplorerRows.filter(row => {
    const matchesFilters = Object.entries(filters).every(
      ([field, selected]) =>
        !selected ||
        String(row[field] ?? "").trim().toLowerCase() === selected
    );

    const matchesSearch = !search || searchFields.some(field =>
      String(row[field] ?? "").toLowerCase().includes(search)
    );

    // 🫘 INVENTORY — MATCH DISPLAYED QC SCORE

const qcScore = String(row.qcScore || row.grade || "")
  .trim().toLowerCase();

const matchesQCScore =
  !selectedQCScore ||
  (
    selectedQCScore === "__no_qc__"
      ? !/^[a-d][1-4]$/.test(qcScore)
      : qcScore === selectedQCScore
  );

return matchesFilters && matchesSearch && matchesQCScore;
  });
}

// 📊 INVENTORY CASCADING FILTERS
function setupInventoryAdvancedFilters() {
  const fields = {
    inventoryCommodityFilter: "commodity",
    inventoryVarietyFilter: "variety",
    inventoryGrowerFilter: "grower",
    inventoryVendorFilter: "vendor",
    inventoryPOFilter: "lot"
  };

  const ids = Object.keys(fields);

// 🫘 INVENTORY — QC SCORE FILTER OPTIONS

const qcScoreFilter = document.getElementById(
  "inventoryQCScoreFilter"
);

if (qcScoreFilter) {

  qcScoreFilter.innerHTML = `
    <option value="">All QC Scores</option>
    <option value="A1">A1</option>
    <option value="A2">A2</option>
    <option value="A3">A3</option>
    <option value="A4">A4</option>
    <option value="B1">B1</option>
    <option value="B2">B2</option>
    <option value="B3">B3</option>
    <option value="B4">B4</option>
    <option value="C1">C1</option>
    <option value="C2">C2</option>
    <option value="C3">C3</option>
    <option value="C4">C4</option>
    <option value="D1">D1</option>
    <option value="D2">D2</option>
    <option value="D3">D3</option>
    <option value="D4">D4</option>
    <option value="__no_qc__">No QC Score</option>
  `;

  qcScoreFilter.addEventListener("change", () => {
  refresh();
});

}

  const normalize = value =>
    String(value ?? "").trim().toLowerCase();

  const refresh = () => {
    inventoryCurrentPage = 1;

    if (document.getElementById("inventoryViewMode")?.value === "summary") {
      renderInventorySummary();
    } else {
      renderInventoryDetail();
    }
  };

  const populate = () => {
    const location = normalize(
      document.getElementById("inventoryLocationFilter")?.value
    );

    const selected = {};

    ids.forEach(id => {
      selected[id] = normalize(document.getElementById(id)?.value);
    });

    ids.forEach(id => {
      const select = document.getElementById(id);
      if (!select) return;

      const field = fields[id];

      // Filter available options using all other active filters.
      const matchingRows = inventoryExplorerRows.filter(row => {
        if (
          location &&
          normalize(row.location) !== location
        ) return false;

        return ids.every(otherId => {
          if (otherId === id || !selected[otherId]) return true;

          return normalize(row[fields[otherId]]) === selected[otherId];
        });
      });

      const values = [...new Set(
        matchingRows
          .map(row => String(row[field] ?? "").trim())
          .filter(Boolean)
      )].sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true })
      );

      const firstOption = select.options[0].cloneNode(true);
      const previous = select.value;

      select.replaceChildren(firstOption);

      values.forEach(value => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        select.appendChild(option);
      });

      if (values.some(v => normalize(v) === normalize(previous))) {
        select.value = values.find(
          v => normalize(v) === normalize(previous)
        );
      } else {
        select.value = "";
      }
    });
  };

  ids.forEach(id => {
    document.getElementById(id)?.addEventListener("change", () => {
      populate();
      refresh();
    });
  });

  document.getElementById("inventoryLocationFilter")
    ?.addEventListener("change", () => {
      populate();
      refresh();
    });

  document.getElementById("inventoryClearFilters")
    ?.addEventListener("click", () => {
      ids.forEach(id => {
        const select = document.getElementById(id);
        if (select) select.value = "";
      });

      const search = document.getElementById("inventorySearch");
      if (search) search.value = "";
// 🫘 CLEAR QC SCORE FILTER

const scoreFilter = document.getElementById(
  "inventoryQCScoreFilter"
);

if (scoreFilter) scoreFilter.value = "";
      populate();
      refresh();
    });

  populate();
}


// ==========================================
// 📦 INVENTORY EXPLORER — FILTERED PALLET DETAIL
// ==========================================

function getInventoryAgeing(receivingDate) {
  if (!receivingDate) return "";

  const date = new Date(receivingDate);
  if (Number.isNaN(date.getTime())) return "";

  const today = new Date();

  const start = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  const end = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  return Math.floor((end - start) / 86400000);
}

function renderInventoryDetail() {

  const tbody = document.querySelector(
    "#inventoryDetailView tbody"
  );

  if (!tbody) return;

  const rows = getFilteredInventoryRows();

  // 🫘 PAGINATION — CURRENT PAGE

const totalPages = Math.max(
  1,
  Math.ceil(rows.length / inventoryRowsPerPage)
);

inventoryCurrentPage = Math.min(
  Math.max(1, inventoryCurrentPage),
  totalPages
);

const startIndex =
  (inventoryCurrentPage - 1) * inventoryRowsPerPage;

const paginatedRows = rows.slice(
  startIndex,
  startIndex + inventoryRowsPerPage
);

  const detailView = document.getElementById("inventoryDetailView");
const info = detailView?.querySelector("p");

if (info) {
  info.textContent =
    `${rows.length.toLocaleString("en-US")} inventory records displayed. No data has been saved.`;
}

  tbody.innerHTML = paginatedRows.map(r => `
    <tr>
      <td>${r.grower ?? ""}</td>
      <td>${r.lot ?? ""}</td>
      <td>${r.gs1lot ?? ""}</td>
      <td>${r.commodity ?? ""}</td>
      <td>${r.variety ?? ""}</td>
      <td>${r.size ?? ""}</td>
      <td>${r.package ?? ""}</td>
      <td>${getInventoryAgeing(r.receivingdate)}</td>
      <td>${
  r.receivingdate
    ? new Date(r.receivingdate).toLocaleDateString("en-US", {
        timeZone: "America/New_York"
      })
    : ""
}</td>
      <td>${r.pallet ?? ""}</td>
      <td>${r.qcScore || r.grade || ""}</td>

<td>
  <strong>${r.reinspectionScore || "—"}</strong>

  ${r.reinspectionDate ? `
    <div style="font-size:11px; color:#94a3b8; margin-top:4px;">
      ${r.reinspectionDate}
    </div>
  ` : ""}
</td>

<td>
  ${(() => {

    const evolution = getInventoryQCEvolution(
      r.qcScore || r.grade,
      r.reinspectionScore
    );

    const colors = {
      improved: "#22c55e",
      deteriorated: "#ef4444",
      mixed: "#eab308",
      neutral: "#94a3b8"
    };

    const safeNote = String(r.reinspectionNote || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

    return `
      <div style="
        color:${colors[evolution.status]};
        font-weight:600;
        font-size:12px;
      ">
        ${evolution.text}
      </div>

      ${safeNote ? `
        <div style="
          font-size:11px;
          color:#94a3b8;
          margin-top:5px;
          white-space:normal;
        ">
          ${safeNote}
        </div>
      ` : ""}
    `;

  })()}
</td>
      <td>${r.boxes ?? ""}</td>
    </tr>
  `).join("");
  // 🫘 INVENTORY PAGINATION CONTROLS

let pagination = document.getElementById(
  "inventoryPagination"
);

if (!pagination) {
  pagination = document.createElement("div");
  pagination.id = "inventoryPagination";
  pagination.style.cssText = `
    display:flex;
    justify-content:center;
    align-items:center;
    gap:14px;
    padding:18px;
    flex-wrap:wrap;
  `;

  document.getElementById("inventoryDetailView")
    .appendChild(pagination);
}

pagination.innerHTML = `
  <button
    type="button"
    class="secondaryBtn"
    id="inventoryPreviousPage"
    ${inventoryCurrentPage === 1 ? "disabled" : ""}
  >
    ← Previous
  </button>

  <span>
    Page ${inventoryCurrentPage} of ${totalPages}
  </span>

  <button
    type="button"
    class="secondaryBtn"
    id="inventoryNextPage"
    ${inventoryCurrentPage === totalPages ? "disabled" : ""}
  >
    Next →
  </button>
`;

document.getElementById("inventoryPreviousPage")
  .addEventListener("click", () => {
    inventoryCurrentPage--;
    renderInventoryDetail();
  });

document.getElementById("inventoryNextPage")
  .addEventListener("click", () => {
    inventoryCurrentPage++;
    renderInventoryDetail();
  });

}
let decofrutQCUploadInProgress = false;

// 🫘 INVENTORY — LOAD REINSPECTIONS
// 🫘 INVENTORY — REINSPECTION MATCHING HELPERS

function cleanReinspectionValue(value) {
  return String(value ?? "").trim().toUpperCase();
}

function normalizeReinspectionPallet(value) {
  return cleanReinspectionValue(value)
    .replace(/^[A-Z]+(?=\d)/, "")
    .replace(/^0+(?=\d)/, "");
}

function getReinspectionScoreWeight(value) {

  const score = cleanReinspectionValue(value);

  if (!/^[A-D][1-4]$/.test(score)) {
    return -1;
  }

  const condition = Number(score[1]);
  const quality = "ABCD".indexOf(score[0]);

  return condition * 10 + quality;
}

// 🫘 INVENTORY — QC EVOLUTION

function getInventoryQCEvolution(originalScore, reinspectionScore) {

  const original = cleanReinspectionValue(originalScore);
  const latest = cleanReinspectionValue(reinspectionScore);

  if (!/^[A-D][1-4]$/.test(latest)) {
    return { text: "—", status: "neutral" };
  }

  if (!/^[A-D][1-4]$/.test(original)) {
    return { text: "No Baseline QC", status: "neutral" };
  }

  const originalCondition = Number(original[1]);
  const latestCondition = Number(latest[1]);

  const originalQuality = "ABCD".indexOf(original[0]);
  const latestQuality = "ABCD".indexOf(latest[0]);

  const changes = [];

  let improved = false;
  let deteriorated = false;

  if (latestCondition < originalCondition) {
    changes.push("Condition Improved");
    improved = true;
  }

  if (latestCondition > originalCondition) {
    changes.push("Condition Deteriorated");
    deteriorated = true;
  }

  if (latestQuality < originalQuality) {
    changes.push("Quality Improved");
    improved = true;
  }

  if (latestQuality > originalQuality) {
    changes.push("Quality Deteriorated");
    deteriorated = true;
  }

  let status = "neutral";

  if (improved && deteriorated) {
    status = "mixed";
  } else if (deteriorated) {
    status = "deteriorated";
  } else if (improved) {
    status = "improved";
  }

  const labels = {
  improved: "Improved",
  deteriorated: "Deteriorated",
  mixed: "Mixed Changes",
  neutral: "Unchanged"
};

return {
  text: labels[status],
  detail: changes.length ? changes.join(" / ") : "Unchanged",
  status
};
}

// 🫘 INVENTORY — REINSPECTION IDENTITY INDEX

function buildInventoryReinspectionIndex(rows) {

  const index = new Map();

  rows.forEach(row => {

    const pallet = cleanReinspectionValue(row.pallet);
    const normalizedPallet = normalizeReinspectionPallet(pallet);
    const po = cleanReinspectionValue(row.lot);
    const lot = cleanReinspectionValue(row.gs1lot);
    const grower = cleanReinspectionValue(row.grower);
    const variety = cleanReinspectionValue(row.variety);

    if (!pallet || !normalizedPallet || !lot || !grower || !variety) {
      return;
    }

    const key = JSON.stringify([
      po,
      lot,
      grower,
      variety,
      normalizedPallet
    ]);

    if (!index.has(key)) {
      index.set(key, new Set());
    }

    index.get(key).add(pallet);

  });

  return index;
}

// 🫘 INVENTORY — ASSOCIATE REINSPECTIONS

function associateInventoryReinspections(inventoryRows, reinspectionRows) {

  const identityIndex = buildInventoryReinspectionIndex(inventoryRows);

  let matchedRows = 0;
  let ambiguousRows = 0;

  const matchedPallets = new Set();

  inventoryRows.forEach(row => {

    row.reinspectionScore = "";
    row.reinspectionDate = "";
    row.reinspectionNote = "";
    row.reinspectionSampleIds = [];

    const pallet = cleanReinspectionValue(row.pallet);
    const normalizedPallet = normalizeReinspectionPallet(pallet);
    const po = cleanReinspectionValue(row.lot);
    const lot = cleanReinspectionValue(row.gs1lot);
    const grower = cleanReinspectionValue(row.grower);
    const variety = cleanReinspectionValue(row.variety);

    const receivingDate = String(row.receivingdate || "").slice(0, 10);

    if (
      !pallet ||
      !normalizedPallet ||
      !lot ||
      !grower ||
      !variety ||
      !/^\d{4}-\d{2}-\d{2}$/.test(receivingDate)
    ) {
      return;
    }

    const key = JSON.stringify([
      po,
      lot,
      grower,
      variety,
      normalizedPallet
    ]);

    const identities = identityIndex.get(key);

    let hasAmbiguity = false;

    const candidates = reinspectionRows.filter(sample => {

      const header = sample.qc_inspections || {};

      const samplePallet = cleanReinspectionValue(sample.pallet_number);
      const sampleLot = cleanReinspectionValue(sample.lot_number);
      const sampleGrower = cleanReinspectionValue(sample.grower);
      const sampleVariety = cleanReinspectionValue(sample.variety);

      const date = String(
        sample.inspection_date || header.inspection_date || ""
      ).slice(0, 10);

      const validIdentity =
        samplePallet &&
        sampleGrower === grower &&
        sampleVariety === variety &&
        (
          sampleLot === lot ||
          (po && sampleLot === `${po}-${lot}`)
        );

      const validDate =
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        date >= receivingDate;

      if (!validIdentity || !validDate) {
        return false;
      }

      if (getReinspectionScoreWeight(sample.qc_grade) < 0) {
        return false;
      }

      if (samplePallet === pallet) {
        return true;
      }

      if (normalizeReinspectionPallet(samplePallet) !== normalizedPallet) {
        return false;
      }

      if (!identities || identities.size !== 1) {
        hasAmbiguity = true;
        return false;
      }

      return true;

    });

    if (hasAmbiguity) {
      ambiguousRows++;
    }

    if (!candidates.length) {
      return;
    }

    const getDate = sample => String(
      sample.inspection_date ||
      sample.qc_inspections?.inspection_date ||
      ""
    ).slice(0, 10);

    const latestDate = candidates
      .map(getDate)
      .sort()
      .at(-1);

    const latestSamples = candidates.filter(
      sample => getDate(sample) === latestDate
    );

    latestSamples.sort((a, b) =>
      getReinspectionScoreWeight(b.qc_grade) -
      getReinspectionScoreWeight(a.qc_grade)
    );

    row.reinspectionScore = cleanReinspectionValue(
      latestSamples[0].qc_grade
    );

    row.reinspectionDate = latestDate;
    row.reinspectionSampleIds = latestSamples.map(
  sample => sample.id
);

    row.reinspectionNote = [
      ...new Set(
        latestSamples
          .map(sample => String(sample.comments || "").trim())
          .filter(Boolean)
      )
    ].join(" | ");

    matchedRows++;
    matchedPallets.add(key);

  });

  console.log("🫘 INVENTORY — REINSPECTION ASSOCIATION:", {
    totalSamples: reinspectionRows.length,
    matchedRows,
    matchedPallets: matchedPallets.size,
    ambiguousRows
  });

  console.table(
    inventoryRows
      .filter(row => row.reinspectionScore)
      .map(row => ({
        pallet: row.pallet,
        lot: row.gs1lot,
        grower: row.grower,
        inboundScore: row.qcScore || row.grade || "",
        reinspectionScore: row.reinspectionScore,
        reinspectionDate: row.reinspectionDate,
        reinspectionNote: row.reinspectionNote
      }))
  );
}

// 🫘 QUALITY INTELLIGENCE — LOAD QC SAMPLES & DEFECTS

async function loadQualityIntelligenceDetails() {

  const allRows = [];
  const batchSize = 300;

  for (let start = 0; ; start += batchSize) {

    const { data, error } = await supabaseClient
      .from("qc_inspection_samples")
      .select(`
        id,
        inspection_id,
        sample_number,
        pallet_number,
        lot_number,
        grower,
        commodity,
        variety,
        size,
        pack_style,
        qc_grade,
        quality,
        condition,
        inspection_date,
        comments,
        qc_inspections!inner (
          id,
          inspection_type,
          inspection_date,
          po_number,
          lot_number,
          receiving_entry,
          location,
          source_sheet_id
        ),
        qc_inspection_defects (
          defect_name,
          defect_value,
          unit
        )
      `)
      .ilike("commodity", "Grapes")
      .in("qc_inspections.inspection_type", [
        "Inbound",
        "Reinspection"
      ])
      .gte("qc_inspections.inspection_date", "2026-07-13")
      .order("id", { ascending: true })
      .range(start, start + batchSize - 1);

    if (error) throw error;

    allRows.push(...(data || []));

    if (!data || data.length < batchSize) break;
  }

  console.log("🫘 QI — DETAILED QC SAMPLES:", allRows.length);

  return allRows;
}

async function loadInventoryReinspectionsFromSupabase() {

  const allRows = [];
  const batchSize = 500;

  for (let start = 0; ; start += batchSize) {

    const { data, error } = await supabaseClient
      .from("qc_inspection_samples")
      .select(`
        id,
        pallet_number,
        lot_number,
        grower,
        commodity,
        variety,
        qc_grade,
        inspection_date,
        comments,
        qc_inspections!inner (
          id,
          inspection_type,
          inspection_date,
          source_sheet_id,
          po_number,
          lot_number,
          grower,
          commodity,
          variety
        )
      `)
      .ilike("qc_inspections.inspection_type", "reinspection")
      .gte("qc_inspections.inspection_date", "2026-07-13")
      .order("id", { ascending: true })
      .range(start, start + batchSize - 1);

    if (error) {
      throw new Error(error.message);
    }

    allRows.push(...(data || []));

    if (!data || data.length < batchSize) {
      break;
    }
  }

  console.log("🫘 INVENTORY — REINSPECTION SAMPLES:", allRows.length);

  return allRows;
}

async function loadDecofrutScoresFromSupabase() {
  const { data: status, error: statusError } = await supabaseClient
    .from("decofrut_qc_status")
    .select("active_upload_id, total_records")
    .eq("id", 1)
    .single();

  if (statusError) {
    throw new Error(statusError.message);
  }

  if (!status.active_upload_id) {
    return [];
  }

  const allRows = [];
  const batchSize = 500;

  for (let start = 0; start < status.total_records; start += batchSize) {
    const { data, error } = await supabaseClient
      .from("decofrut_qc_scores")
      .select("data")
      .eq("upload_id", status.active_upload_id)
      .order("id", { ascending: true })
      .range(start, start + batchSize - 1);

    if (error) {
      throw new Error(error.message);
    }

    allRows.push(...data.map(record => record.data));
  }

  if (allRows.length !== status.total_records) {
    throw new Error("Incomplete Decofrut QC recovery.");
  }

  console.log("🫘 Decofrut QC recovered:", allRows.length);

  return allRows;
}

async function saveDecofrutScoresToSupabase(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("Decofrut QC file is empty.");
  }

if (decofrutQCUploadInProgress) {
  throw new Error("A Decofrut QC upload is already in progress.");
}

decofrutQCUploadInProgress = true;
try {

  const allowed = await canUploadFamousInventory();

  if (!allowed) {
    throw new Error("Only QC Admin can upload Decofrut scores.");
  }

  const uploadId = crypto.randomUUID();
  const batchSize = 200;

  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize).map(row => ({
      upload_id: uploadId,
      data: row
    }));

    const { error } = await supabaseClient
      .from("decofrut_qc_scores")
      .insert(batch);

    if (error) {
      throw new Error(`Decofrut save failed: ${error.message}`);
    }
  }

  console.log("🫘 Decofrut QC saved:", {
    uploadId,
    totalRecords: rows.length
  });

const { error: activationError } = await supabaseClient.rpc(
  "activate_decofrut_qc",
  {
    p_upload_id: uploadId,
    p_expected_records: rows.length
  }
);

if (activationError) {
  throw new Error(
    `Decofrut activation failed: ${activationError.message}`
  );
}

return uploadId;

} finally {
  decofrutQCUploadInProgress = false;
  console.log("🫘 Decofrut upload lock released");
}
}

function associateDecofrutScores(rows) {
const cleanQC = value =>
  String(value ?? "").trim().toUpperCase();

const baseLotQC = value =>
  cleanQC(value).replace(/-\d+$/, "");

const subGrowerQC = value =>
  cleanQC(value).replace(/^0+(?=\d)/, "");

const normalizePalletQC = value =>
  cleanQC(value).replace(/^[GFJ](?=\d)/, "");

const qcLookup = new Map();
const ambiguousKeys = new Set();

rows.forEach(q => {
  const key = [
    normalizePalletQC(q.Pallet),
    baseLotQC(q["Lot Number"]),
    cleanQC(q.Grower)
  ].join("|");

  if (!qcLookup.has(key)) {
    qcLookup.set(key, q);
    return;
  }

  const previous = qcLookup.get(key);

  if (
    cleanQC(previous.Container) !== cleanQC(q.Container) ||
    cleanQC(previous.QC) !== cleanQC(q.QC)
  ) {
    ambiguousKeys.add(key);
  }
});

let matchedQC = 0;
const matchedPallets = new Set();

inventoryExplorerRows.forEach(r => {
  const key = [
    normalizePalletQC(r.pallet),
    baseLotQC(r.gs1lot),
    cleanQC(r.grower)
  ].join("|");

  const qcRecord = ambiguousKeys.has(key)
    ? null
    : qcLookup.get(key);

  r.qcScore = qcRecord ? qcRecord.QC : "";
  r.qcContainer = qcRecord ? qcRecord.Container : "";
  r.qcStatus = qcRecord
    ? "Pending Container"
    : ambiguousKeys.has(key)
      ? "Ambiguous QC"
      : "";

  if (qcRecord) {
    matchedQC++;
    matchedPallets.add(key);
  }
});

console.log("🫘 QC ASSOCIATION:", {
  matchedInventoryRows: matchedQC,
  matchedPallets: matchedPallets.size,
  ambiguousGroups: ambiguousKeys.size,
  totalQCScores: rows.length
});

renderInventoryDetail();
}

async function previewDecofrutScores(file) {
  if (!file) return;

  try {
    const buffer = await file.arrayBuffer();

    const workbook = XLSX.read(buffer, {
      type: "array",
      cellDates: true
    });

    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    const rows = XLSX.utils.sheet_to_json(sheet, {
      defval: ""
    });

    window.inventoryQCScoresRows = rows;
    associateDecofrutScores(rows);

    console.log("🫘 QC SCORES LOADED:", rows.length);
    console.table(rows.slice(0, 5));

const savedUploadId = await saveDecofrutScoresToSupabase(rows);

console.log("🫘 Decofrut QC permanently saved:", {
  uploadId: savedUploadId,
  totalRecords: rows.length
});

    alert(
      `✅ QC Scores file loaded!\n\n` +
      `Records found: ${rows.length}`
    );

  } catch (error) {
    console.error("QC Scores upload error:", error);
    alert("❌ Error reading QC Scores file.");
  }
}
