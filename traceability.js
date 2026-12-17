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
    <section class="qaPanel" style="padding:16px;">

  <div style="
    display:flex;
    align-items:center;
    flex-wrap:wrap;
    gap:14px;
    margin-bottom:12px;
  ">

    <button
      class="secondaryBtn"
      onclick="backToTraceabilityHome()">
      ← Back
    </button>

    <h2 style="
      margin:0;
      font-size:20px;
      font-weight:700;
      color:#0f172a;
    ">
      📊 Quality Intelligence
    </h2>

  </div>

  <div style="margin:0;">

<!-- 🫘 QI — REPORT NAVIGATION -->

<div style="
  display:flex;
  flex-wrap:wrap;
  gap:6px;
  padding:4px;
  margin:8px 0 18px;
  background:#f1f5f9;
  border:1px solid #e2e8f0;
  border-radius:9px;
">

  <button
    type="button"
    id="qiExecutiveTab"
    style="
      flex:1;
      min-width:200px;
      padding:9px 16px;
      border:none;
      border-radius:8px;
      background:#0f172a;
      color:white;
      font-size:14px;
      font-weight:600;
      cursor:pointer;
    "
  >
    📊 Executive Hot List
  </button>

  <button
    type="button"
    id="qiInternalTab"
    style="
      flex:1;
      min-width:200px;
      padding:9px 16px;
      border:none;
      border-radius:8px;
      background:transparent;
      color:#64748b;
      font-size:14px;
      font-weight:600;
      cursor:pointer;
    "
  >
    🔬 Internal Analysis
  </button>

</div>

<!-- 🫘 QI — EXECUTIVE REPORT VIEW -->

<div id="qiExecutiveView">

  <div style="
    padding:30px;
    text-align:center;
    color:#64748b;
  ">
    Preparing Executive Hot List...
  </div>

</div>

<!-- 🫘 QI — INTERNAL ANALYSIS VIEW -->

<div id="qiInternalView" style="display:none;">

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

<!-- 🫘 QUALITY INTELLIGENCE — COMMERCIAL PRIORITY FILTER -->

<label for="pushRiskFilter"
  style="display:block; font-weight:600; margin-top:16px; margin-bottom:8px;">
  Commercial Priority
</label>

<select id="pushRiskFilter" style="
  min-width:220px;
  padding:12px;
  border:1px solid #cbd5e1;
  border-radius:10px;
  background:white;
  font-size:14px;
">

  <option value="actionable">
    Actionable Push Items
  </option>

  <option value="all">
    All Condition 3 &amp; 4
  </option>

  <option value="critical">
    Critical Priority
  </option>

  <option value="high">
    High Priority
  </option>

  <option value="review">
    Review Required
  </option>

  <option value="below">
    Below Configured Thresholds
  </option>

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
<!-- 🫘 END INTERNAL ANALYSIS VIEW -->
      </div>

    </section>
  `;

// 🫘 PUSH ITEMS — LOAD CURRENT FAMOUS INVENTORY

// 🫘 QI — REPORT VIEW CONTROLLER

const qiExecutiveTab =
  document.getElementById("qiExecutiveTab");

const qiInternalTab =
  document.getElementById("qiInternalTab");

const qiExecutiveView =
  document.getElementById("qiExecutiveView");

const qiInternalView =
  document.getElementById("qiInternalView");

function switchQIReportView(view) {

  const isExecutive = view === "executive";

  qiExecutiveView.style.display =
    isExecutive ? "block" : "none";

  qiInternalView.style.display =
    isExecutive ? "none" : "block";

  qiExecutiveTab.style.background =
    isExecutive ? "#0f172a" : "transparent";

  qiExecutiveTab.style.color =
    isExecutive ? "#ffffff" : "#64748b";

  qiInternalTab.style.background =
    isExecutive ? "transparent" : "#0f172a";

  qiInternalTab.style.color =
    isExecutive ? "#64748b" : "#ffffff";

}

qiExecutiveTab?.addEventListener(
  "click",
  () => switchQIReportView("executive")
);

qiInternalTab?.addEventListener(
  "click",
  () => switchQIReportView("internal")
);

const qiLoadStarted = performance.now();

// 🫘 QI — INDIVIDUAL DOWNLOAD PERFORMANCE

async function qiTimedLoad(name, loader) {

  const started = performance.now();

  const result = await loader();

  console.log(`🫘 QI — DATA LOAD: ${name}`, {

    records: Array.isArray(result)
      ? result.length
      : null,

    milliseconds: Math.round(
      performance.now() - started
    )

  });

  return result;

}

Promise.all([

  qiTimedLoad(
    "Famous Inventory",
    loadFamousInventoryFromSupabase
  ),

  qiTimedLoad(
    "Decofrut Scores",
    loadDecofrutScoresFromSupabase
  ),

  qiTimedLoad(
    "Reinspections",
    loadInventoryReinspectionsFromSupabase
  ),

  qiTimedLoad(
    "Detailed QC",
    loadQualityIntelligenceDetails
  )

])
  .then(([rows, qcRows, reinspectionRows, detailedQCRows]) => {
    const qiComputeStarted = performance.now();

    console.log(
      "🫘 QI — DOWNLOAD MS",
      Math.round(qiComputeStarted - qiLoadStarted)
    );

    // 🫘 QI — INVENTORY NET BALANCE

    const qiRawInventoryRows = [...rows];

    const qiInventoryBalanceMap = new Map();

    const qiBalanceClean = value =>
      String(value ?? "").trim().toUpperCase();

    qiRawInventoryRows.forEach((row, index) => {

      const key = JSON.stringify([

        qiBalanceClean(row.pallet) ||
          `UNIDENTIFIED-${index}`,

        qiBalanceClean(row.location),
        qiBalanceClean(row.vref),
        qiBalanceClean(row.lot),
        qiBalanceClean(row.gs1lot),
        qiBalanceClean(row.commodity),
        qiBalanceClean(row.grower),
        qiBalanceClean(row.variety),
        qiBalanceClean(row.size),
        qiBalanceClean(row.package)

      ]);

      if (!qiInventoryBalanceMap.has(key)) {

        qiInventoryBalanceMap.set(key, {

          originalRow: { ...row },

          grossBoxes: 0,

          boxAdjustments: 0,

          netBoxes: 0,

          sourceRecords: 0

        });

      }

      const balance =
        qiInventoryBalanceMap.get(key);

      const boxes =
        Number(row.boxes) || 0;

      balance.sourceRecords++;

      balance.netBoxes += boxes;

      if (boxes > 0) {

        if (balance.grossBoxes === 0) {
          balance.originalRow = { ...row };
        }

        balance.grossBoxes += boxes;

      } else if (boxes < 0) {

        balance.boxAdjustments += boxes;

      }

    });


    // 🫘 QI — INVENTORY RECONCILIATION AUDIT

    const qiInventoryBalances = [
      ...qiInventoryBalanceMap.values()
    ];

    const qiAdjustedPallets =
      qiInventoryBalances.filter(
        item => item.boxAdjustments < 0
      );

    const qiBalanceExceptions =
      qiInventoryBalances.filter(
        item => item.netBoxes < 0
      );


    const qiInventoryReconciliation = {

      rawRecords: qiRawInventoryRows.length,

      consolidatedRecords:
        qiInventoryBalances.length,

      adjustedPalletGroups:
        qiAdjustedPallets.length,

      grossBoxes: qiInventoryBalances.reduce(
        (sum, item) => sum + item.grossBoxes,
        0
      ),

      boxAdjustments: qiInventoryBalances.reduce(
        (sum, item) => sum + item.boxAdjustments,
        0
      ),

      netBoxes: qiInventoryBalances.reduce(
        (sum, item) => sum + item.netBoxes,
        0
      ),

      zeroBalanceGroups:
        qiInventoryBalances.filter(
          item => item.netBoxes === 0
        ).length,

      negativeBalanceGroups:
        qiBalanceExceptions.length

    };


    console.log(
      "🫘 QI — INVENTORY RECONCILIATION",
      qiInventoryReconciliation
    );


    console.table(

      qiAdjustedPallets.map(item => ({

        pallet: item.originalRow.pallet,

        location: item.originalRow.location,

        lot: item.originalRow.gs1lot,

        grower: item.originalRow.grower,

        variety: item.originalRow.variety,

        grossBoxes: item.grossBoxes,

        adjustments: item.boxAdjustments,

        netBoxes: item.netBoxes,

        sourceRecords: item.sourceRecords

      }))

    );


    if (qiBalanceExceptions.length > 0) {

      console.warn(
        "🫘 QI — INVENTORY BALANCE EXCEPTIONS",
        qiBalanceExceptions
      );

    }


    // 🫘 QI — ACTIVE NET INVENTORY

    rows = qiInventoryBalances

      .filter(item => item.netBoxes > 0)

      .map(item => ({

        ...item.originalRow,

        boxes: item.netBoxes,

        qiGrossBoxes: item.grossBoxes,

        qiBoxAdjustments: item.boxAdjustments,

        qiNetBoxes: item.netBoxes,

        qiSourceRecords: item.sourceRecords,

        qiHasInventoryAdjustment:
          item.boxAdjustments < 0

      }));


    inventoryExplorerRows = rows;
    associateDecofrutScores(qcRows);

    // 🫘 QUALITY INTELLIGENCE — ASSOCIATE REINSPECTIONS
    associateInventoryReinspections(rows, reinspectionRows);

    // 🫘 QI — MATCH DETAILED QC TO CURRENT INVENTORY

const qiClean = value =>
  String(value ?? "").trim().toUpperCase();
// 🫘 QI — SAFE PALLET NORMALIZATION

const qiNormalizePallet = value => {

  const pallet = qiClean(value);

  if (/^\d+$/.test(pallet)) {
    return pallet.replace(/^0+(?=\d)/, "");
  }

  return pallet;

};

// 🫘 QI — INDEXED MATCHING

const qiSamplesByPallet = new Map();
const qiRowsByPallet = new Map();

function qiIndexAdd(index, key, value) {

  if (!index.has(key)) {
    index.set(key, []);
  }

  index.get(key).push(value);

}

detailedQCRows.forEach(sample => {

  qiIndexAdd(
    qiSamplesByPallet,
    qiNormalizePallet(sample.pallet_number),
    sample
  );

});

rows.forEach(row => {

  qiIndexAdd(
    qiRowsByPallet,
    qiNormalizePallet(row.pallet),
    row
  );

});

// 🫘 QI — NORMALIZED PALLET IDENTITY INDEX

const qiPalletIdentityIndex = new Map();

rows.forEach(r => {

  if (qiClean(r.commodity) !== "GP") return;

  const pallet = qiClean(r.pallet);
  const normalized = qiNormalizePallet(pallet);

  if (!normalized) return;

  const key = JSON.stringify([
    qiClean(r.lot),
    qiClean(r.gs1lot),
    qiClean(r.grower),
    qiClean(r.variety),
    normalized
  ]);

  if (!qiPalletIdentityIndex.has(key)) {
    qiPalletIdentityIndex.set(key, new Set());
  }

  qiPalletIdentityIndex.get(key).add(pallet);

});

console.log("🫘 QI — PALLET IDENTITY INDEX:", {
  totalIdentities: qiPalletIdentityIndex.size,
  ambiguousIdentities: [...qiPalletIdentityIndex.values()]
    .filter(pallets => pallets.size > 1).length
});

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

  const matches = (
  qiSamplesByPallet.get(
    qiNormalizePallet(pallet)
  ) || []
).filter(s => {

    const h = s.qc_inspections || {};

    const sampleLot = qiClean(
      s.lot_number || h.receiving_entry || h.lot_number
    );

    const sampleDate = String(
      s.inspection_date || h.inspection_date || ""
    ).slice(0, 10);

    return (
      (
  qiClean(s.pallet_number) === pallet ||
  (
    pallet &&
    qiNormalizePallet(s.pallet_number) ===
      qiNormalizePallet(pallet) &&
    qiPalletIdentityIndex.get(
      JSON.stringify([
        po,
        lot,
        grower,
        variety,
        qiNormalizePallet(pallet)
      ])
    )?.size === 1
  )
) &&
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

// 🫘 QI — VERIFIED TRANSPORT MATCHING

r.qiVerifiedSamples = [];
r.qiMatchMethod = matches.some(s =>
  s.qc_inspections?.inspection_type === "Inbound"
) ? "Direct QC" : "No Match";

const normalizeTransport = value =>
  qiClean(value).replace(/[\s-]/g, "");

const inventoryTransport = normalizeTransport(r.vref);
const scoreTransport = normalizeTransport(r.qcContainer);

const baseReceivingLot = value => {
  const text = qiClean(value);

  return /^\d+(?:-\d+)?$/.test(text)
    ? text.split("-")[0]
    : text;
};

if (
  r.qiMatchMethod === "No Match" &&
  pallet &&
  po &&
  lot &&
  grower &&
  variety &&
  inventoryTransport &&
  (!scoreTransport ||
    scoreTransport === inventoryTransport)
) {

 const verifiedCandidates = (
  qiSamplesByPallet.get(
    qiNormalizePallet(pallet)
  ) || []
).filter(s => {

    const h = s.qc_inspections || {};

    const sampleTransport =
      normalizeTransport(h.container);

    const sampleLot = qiClean(
      s.lot_number ||
      h.receiving_entry ||
      h.lot_number
    );

    const inspectionDate = String(
      s.inspection_date ||
      h.inspection_date ||
      ""
    ).slice(0, 10);

    const compatiblePallet =
      qiNormalizePallet(s.pallet_number) ===
      qiNormalizePallet(pallet);

    const compatibleLot =
      sampleLot &&
      baseReceivingLot(sampleLot) ===
      baseReceivingLot(lot);

    return (
      h.inspection_type === "Inbound" &&
      compatiblePallet &&
      compatibleLot &&
      sampleTransport === inventoryTransport &&
      qiClean(h.po_number) === po &&
      qiClean(s.grower) === grower &&
      qiClean(s.variety) === variety &&
      /^\d{4}-\d{2}-\d{2}$/.test(receivingDate) &&
      inspectionDate === receivingDate
    );

  });

  const inventoryIdentities = new Set(
    (
      qiRowsByPallet.get(
        qiNormalizePallet(pallet)
      ) || []
    ).filter(other =>
      qiNormalizePallet(other.pallet) ===
        qiNormalizePallet(pallet) &&
      normalizeTransport(other.vref) ===
        inventoryTransport &&
      qiClean(other.lot) === po
    ).map(other => JSON.stringify([
      qiClean(other.pallet),
      qiClean(other.gs1lot),
      qiClean(other.grower),
      qiClean(other.variety)
    ]))
  );

  const candidateInspections = new Set(
    verifiedCandidates.map(s => s.inspection_id)
  );

  if (
    verifiedCandidates.length &&
    inventoryIdentities.size === 1 &&
    candidateInspections.size === 1
  ) {

    r.qiVerifiedSamples = verifiedCandidates;
    matches.push(...verifiedCandidates);

    r.qiMatchMethod = "Verified Transport QC";

  }

}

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

// 🫘 QI — GLOBAL MATCHING DIAGNOSTIC

const qiAuditInbound = detailedQCRows.filter(s =>
  s.qc_inspections?.inspection_type === "Inbound"
);

const qiMatchingAudit = rows
  .filter(r => qiClean(r.commodity) === "GP")
  .map(r => {

    const pallet = qiClean(r.pallet);
    const lot = qiClean(r.gs1lot);
    const po = qiClean(r.lot);
    const grower = qiClean(r.grower);
    const variety = qiClean(r.variety);

    const receivingDate =
      String(r.receivingdate || "").slice(0, 10);

    const exactPallet = (
  qiSamplesByPallet.get(
    qiNormalizePallet(pallet)
  ) || []
).filter(s =>
  s.qc_inspections?.inspection_type === "Inbound" &&
  pallet &&
  qiClean(s.pallet_number) === pallet
);

    const normalizedPallet = qiAuditInbound.filter(s =>
      pallet &&
      normalizeReinspectionPallet(s.pallet_number) ===
      normalizeReinspectionPallet(pallet)
    );

    const sameGrower = normalizedPallet.filter(s =>
      qiClean(s.grower) === grower
    );

    const sameVariety = sameGrower.filter(s =>
      qiClean(s.variety) === variety
    );

    const sameLot = sameVariety.filter(s => {

      const h = s.qc_inspections || {};

      const sampleLot = qiClean(
        s.lot_number ||
        h.receiving_entry ||
        h.lot_number
      );

      return sampleLot === lot ||
        (po && sampleLot === `${po}-${lot}`);

    });

    const samePO = sameLot.filter(s =>
      !s.qc_inspections?.po_number ||
      qiClean(s.qc_inspections.po_number) === po
    );

    const validDate = samePO.filter(s => {

      const date = String(
        s.inspection_date ||
        s.qc_inspections?.inspection_date ||
        ""
      ).slice(0, 10);

      return /^\d{4}-\d{2}-\d{2}$/.test(receivingDate) &&
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        date >= receivingDate;

    });

    return {

      pallet: r.pallet,
      lot: r.gs1lot,
      exactPallet: exactPallet.length,
      normalizedPallet: normalizedPallet.length,
      sameGrower: sameGrower.length,
      sameVariety: sameVariety.length,
      sameLot: sameLot.length,
      samePO: samePO.length,
      validDate: validDate.length,
      currentMatch: r.qiInboundSamples?.length || 0

    };

  });

// 🫘 QI — INTELLIGENT MATCHING SUMMARY

console.log("🫘 QI — INTELLIGENT MATCHING:", {

  directRows: rows.filter(r =>
    r.qiMatchMethod === "Direct QC"
  ).length,

  verifiedRows: rows.filter(r =>
    r.qiMatchMethod === "Verified Transport QC"
  ).length,

  totalInboundMatched: rows.filter(r =>
    r.qiInboundSamples?.length
  ).length

});

console.table(
  rows.filter(r =>
    r.qiMatchMethod === "Verified Transport QC"
  ).map(r => ({
    pallet: r.pallet,
    po: r.lot,
    container: r.vref,
    lot: r.gs1lot,
    grower: r.grower,
    variety: r.variety,
    score: r.qcScore,
    recoveredSamples: r.qiVerifiedSamples.length
  }))
);

// 🫘 QI — REFERENCE QUALITY EVIDENCE V2

const qiNormalizeTransport = value =>
  qiClean(value).replace(/[\s-]/g, "");

const qiReferenceIndex = new Map();

// 🫘 Index original inbound inspections

detailedQCRows.forEach(s => {

  const h = s.qc_inspections || {};

  if (h.inspection_type !== "Inbound") return;

  if (qiClean(s.commodity) !== "GRAPES") return;

  const transport = qiNormalizeTransport(h.container);
  const po = qiClean(h.po_number);

  const lot = qiClean(
    s.lot_number ||
    h.receiving_entry ||
    h.lot_number
  );

  const grower = qiClean(s.grower);
  const variety = qiClean(s.variety);

  const date = String(
    s.inspection_date ||
    h.inspection_date ||
    ""
  ).slice(0, 10);

  if (
    !s.id ||
    !transport ||
    !po ||
    !lot ||
    !grower ||
    !variety ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) return;

  const key = JSON.stringify([
    transport,
    po,
    lot,
    grower,
    variety,
    date
  ]);

  if (!qiReferenceIndex.has(key)) {
    qiReferenceIndex.set(key, new Map());
  }

  qiReferenceIndex.get(key).set(s.id, s);

});

// 🫘 Preserve verified transport associations

rows.forEach(r => {

  if (qiClean(r.commodity) !== "GP") return;

  if (r.qiMatchMethod !== "Verified Transport QC") return;

  const transport = qiNormalizeTransport(r.vref);
  const po = qiClean(r.lot);
  const lot = qiClean(r.gs1lot);
  const grower = qiClean(r.grower);
  const variety = qiClean(r.variety);
  const date = String(r.receivingdate || "").slice(0, 10);

  if (
    !transport ||
    !po ||
    !lot ||
    !grower ||
    !variety ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) return;

  const key = JSON.stringify([
    transport,
    po,
    lot,
    grower,
    variety,
    date
  ]);

  if (!qiReferenceIndex.has(key)) {
    qiReferenceIndex.set(key, new Map());
  }

  (r.qiVerifiedSamples || []).forEach(s => {

    if (s.id) {
      qiReferenceIndex.get(key).set(s.id, s);
    }

  });

});

// 🫘 Associate direct or reference evidence

rows.forEach(r => {

  r.qiReferenceSamples = [];
  r.qiEvidenceType = "No QC Evidence";
  r.qiReferenceMethod = "";

  if (qiClean(r.commodity) !== "GP") return;

  if (r.reinspectionScore &&
      !r.qiReinspectionSamples?.length) {
    return;
  }

  if (r.qiCurrentSamples?.length) {

    r.qiEvidenceType =
      r.qiReinspectionSamples?.length
        ? "Direct QC"
        : r.qiMatchMethod === "Verified Transport QC"
          ? "Verified QC"
          : "Direct QC";

    return;

  }

  const transport = qiNormalizeTransport(r.vref);
  const po = qiClean(r.lot);
  const lot = qiClean(r.gs1lot);
  const grower = qiClean(r.grower);
  const variety = qiClean(r.variety);
  const date = String(r.receivingdate || "").slice(0, 10);

  if (
    !transport ||
    !po ||
    !lot ||
    !grower ||
    !variety ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) return;

  const keys = [
    JSON.stringify([
      transport, po, lot, grower, variety, date
    ]),
    JSON.stringify([
      transport, po, `${po}-${lot}`,
      grower, variety, date
    ])
  ];

  const candidates = [
    ...new Map(
      keys.flatMap(key =>
        [...(qiReferenceIndex.get(key)?.values() || [])]
      ).map(s => [s.id, s])
    ).values()
  ];

  if (!candidates.length) return;

  // 🫘 Prefer same size and package

  const exactCommercial = candidates.filter(s =>
    qiClean(s.size) === qiClean(r.size) &&
    qiClean(s.pack_style) === qiClean(r.package)
  );

  if (exactCommercial.length) {

    r.qiReferenceSamples = exactCommercial;
    r.qiReferenceMethod = "Same Size & Packstyle";

  } else {

    // 🫘 Same lot and variety, different commercial format

    r.qiReferenceSamples = candidates;
    r.qiReferenceMethod = "Same Lot & Variety";

  }

  r.qiEvidenceType = "Reference QC";

});

// 🫘 QI — TARGETED REFERENCE VALIDATION

const qiTargetLots = [
  "212223-01",
  "211138-01"
];

console.log("🫘 QI — TARGET INVENTORY");

console.table(
  rows.filter(r =>
    qiTargetLots.includes(qiClean(r.gs1lot))
  ).map(r => ({
    pallet: r.pallet,
    container: qiNormalizeTransport(r.vref),
    po: r.lot,
    lot: r.gs1lot,
    grower: r.grower,
    variety: r.variety,
    date: String(r.receivingdate || "").slice(0, 10),
    size: r.size,
    package: r.package,
    score: r.qcScore,
    reinspection: r.reinspectionScore || "",
    directSamples: r.qiCurrentSamples?.length || 0,
    referenceSamples: r.qiReferenceSamples?.length || 0,
    evidence: r.qiEvidenceType
  }))
);

console.log("🫘 QI — TARGET SUPABASE SAMPLES");

console.table(
  detailedQCRows.filter(s =>
    ["30528", "30158"].includes(
      String(s.qc_inspections?.source_sheet_id)
    )
  ).map(s => ({
    sheet: s.qc_inspections?.source_sheet_id,
    pallet: s.pallet_number,
    container: qiNormalizeTransport(
      s.qc_inspections?.container
    ),
    po: s.qc_inspections?.po_number,
    lot: s.lot_number,
    receivingEntry: s.qc_inspections?.receiving_entry,
    grower: s.grower,
    variety: s.variety,
    commodity: s.commodity,
    date: s.inspection_date ||
          s.qc_inspections?.inspection_date,
    size: s.size,
    package: s.pack_style,
    defects: s.qc_inspection_defects?.length || 0
  }))
);

console.log("🫘 QI — REFERENCE EVIDENCE V2:", {

  directRows: rows.filter(r =>
    r.qiEvidenceType === "Direct QC"
  ).length,

  verifiedRows: rows.filter(r =>
    r.qiEvidenceType === "Verified QC"
  ).length,

  referenceRows: rows.filter(r =>
    r.qiEvidenceType === "Reference QC"
  ).length,

  withoutEvidence: rows.filter(r =>
    r.qiEvidenceType === "No QC Evidence"
  ).length

});

console.log("🫘 QI — GLOBAL MATCHING AUDIT");

console.table(

  [
    "exactPallet",
    "normalizedPallet",
    "sameGrower",
    "sameVariety",
    "sameLot",
    "samePO",
    "validDate",
    "currentMatch"
  ].map(stage => ({

    stage,

    matchedRows: qiMatchingAudit.filter(
      r => r[stage] > 0
    ).length,

    unmatchedRows: qiMatchingAudit.filter(
      r => r[stage] === 0
    ).length

  }))

);

// 🫘 QI — UNMATCHED LOT AVAILABILITY

const qiUnmatchedLotAudit = new Map();

rows.filter(r =>
  qiClean(r.commodity) === "GP" &&
  !r.qiInboundSamples?.length
).forEach(r => {

  const lot = qiClean(r.gs1lot);
  const po = qiClean(r.lot);
  const grower = qiClean(r.grower);
  const variety = qiClean(r.variety);

  const key = JSON.stringify([
    po, lot, grower, variety
  ]);

  if (!qiUnmatchedLotAudit.has(key)) {

    const samples = qiAuditInbound.filter(s => {

      const h = s.qc_inspections || {};

      const sampleLots = [
        s.lot_number,
        h.receiving_entry,
        h.lot_number
      ].map(qiClean).filter(Boolean);

      return lot &&
        (
          sampleLots.includes(lot) ||
          sampleLots.includes(`${po}-${lot}`)
        ) &&
        qiClean(s.grower) === grower &&
        qiClean(s.variety) === variety;

    });

    qiUnmatchedLotAudit.set(key, {
      po,
      lot,
      grower,
      variety,
      unmatchedRows: 0,
      samplesInDatabase: samples.length,
      sampledPallets: new Set(
        samples.map(s =>
          qiClean(s.pallet_number)
        ).filter(Boolean)
      ).size
    });

  }

  qiUnmatchedLotAudit.get(key).unmatchedRows++;

});

const qiUnmatchedLotResults = [
  ...qiUnmatchedLotAudit.values()
];

console.log("🫘 QI — LOT AVAILABILITY SUMMARY:", {
  totalUnmatchedGroups: qiUnmatchedLotResults.length,
  groupsWithSamples: qiUnmatchedLotResults.filter(
    r => r.samplesInDatabase > 0
  ).length,
  groupsWithoutSamples: qiUnmatchedLotResults.filter(
    r => r.samplesInDatabase === 0
  ).length
});

console.table(
  qiUnmatchedLotResults.sort(
    (a, b) => b.unmatchedRows - a.unmatchedRows
  )
);

// 🫘 QI — MULTIPLE LOT MISMATCH AUDIT

const qiLotMismatchAudit = [];

rows.filter(r =>
  qiClean(r.commodity) === "GP" &&
  !r.qiInboundSamples?.length
).forEach(r => {

  const pallet = qiClean(r.pallet);
  const po = qiClean(r.lot);
  const lot = qiClean(r.gs1lot);
  const grower = qiClean(r.grower);
  const variety = qiClean(r.variety);

  if (!pallet || !po || !lot || !grower || !variety) {
    return;
  }

  const receivingDate =
    String(r.receivingdate || "").slice(0, 10);

  (
  qiSamplesByPallet.get(
    qiNormalizePallet(pallet)
  ) || []
).filter(s =>
  s.qc_inspections?.inspection_type === "Inbound"
).forEach(s => {

    const h = s.qc_inspections || {};

    const sampleLot = qiClean(
      s.lot_number ||
      h.receiving_entry ||
      h.lot_number
    );

    const inspectionDate = String(
      s.inspection_date ||
      h.inspection_date ||
      ""
    ).slice(0, 10);

    const samePallet =
      qiClean(s.pallet_number) === pallet;

    const sameIdentity =
      samePallet &&
      qiClean(h.po_number) === po &&
      qiClean(s.grower) === grower &&
      qiClean(s.variety) === variety;

    const differentSubdivision =
      /^\d+-\d+$/.test(lot) &&
      /^\d+-\d+$/.test(sampleLot) &&
      sampleLot !== lot &&
      sampleLot.split("-")[0] === lot.split("-")[0];

    if (
      sameIdentity &&
      differentSubdivision &&
      !qiClean(s.lot_number) &&
      receivingDate &&
      inspectionDate === receivingDate
    ) {

      qiLotMismatchAudit.push({
        pallet: r.pallet,
        po,
        grower,
        variety,
        famousLot: lot,
        qcLot: sampleLot,
        receivingDate,
        inspectionDate,
        inventoryScore: r.qcScore,
        sampleScore: s.qc_grade
      });

    }

  });

});

console.log("🫘 QI — MULTIPLE LOT MISMATCH SUMMARY", {
  candidateAssociations: qiLotMismatchAudit.length,
  affectedPallets: new Set(
    qiLotMismatchAudit.map(r =>
      JSON.stringify([
        r.po,
        r.famousLot,
        r.grower,
        r.variety,
        r.pallet
      ])
    )
  ).size
});

console.table(qiLotMismatchAudit);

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

// 🫘 QI — DEFECT STATISTICS

const qiDefectStats = new Map();

detailedQCRows.forEach(sample => {

  const source =
    sample.qc_inspections?.inspection_type || "Unknown";

  (sample.qc_inspection_defects || []).forEach(defect => {

    const name = String(defect.defect_name || "").trim();
    const unit = String(defect.unit || "").trim();

    if (defect.defect_value == null ||
        defect.defect_value === "") return;

    const value = Number(defect.defect_value);

    if (!Number.isFinite(value)) return;

    const key = JSON.stringify([name, unit, source]);

    if (!qiDefectStats.has(key)) {
      qiDefectStats.set(key, {
        defect: name,
        unit: unit || "Not specified",
        source,
        count: 0,
        min: Infinity,
        max: -Infinity,
        sum: 0
      });
    }

    const entry = qiDefectStats.get(key);

    entry.count++;
    entry.min = Math.min(entry.min, value);
    entry.max = Math.max(entry.max, value);
    entry.sum += value;

  });

});

console.log("🫘 QI — DEFECT STATISTICS");

console.table(
  [...qiDefectStats.values()]
    .map(d => ({
      defect: d.defect,
      unit: d.unit,
      source: d.source,
      count: d.count,
      min: d.min,
      max: d.max,
      avg: Number((d.sum / d.count).toFixed(2))
    }))
    .sort((a, b) =>
      a.defect.localeCompare(b.defect) ||
      a.source.localeCompare(b.source)
    )
);

// 🫘 QI — SHATTER CALCULATION AUDIT

const qiShatterAudit = detailedQCRows
  .filter(sample =>
    sample.qc_inspections?.inspection_type === "Inbound"
  )
  .map(sample => {

    const defects = sample.qc_inspection_defects || [];

    const getValue = name => {
      const raw = defects.find(d =>
        qiClean(d.defect_name) === qiClean(name)
      )?.defect_value;

      if (raw == null || String(raw).trim() === "") {
        return null;
      }

      const value = Number(raw);

      return Number.isFinite(value) ? value : null;
    };

    const gross = getValue("Gross Weight (lb)");
    const tare = getValue("Tare (lb)");
    const weight = getValue("Weight Shatter (lb)");
    const reported = getValue("Shatter (%)");

    const net = gross !== null && tare !== null
      ? gross - tare
      : null;

    const calculated =
      net !== null &&
      net > 0 &&
      weight !== null &&
      weight >= 0 &&
      weight <= net
        ? Number(((weight / net) * 100).toFixed(2))
        : null;

    return {
      sampleId: sample.id,
      pallet: sample.pallet_number,
      grower: sample.grower,
      variety: sample.variety,
      date: sample.inspection_date,
      gross,
      tare,
      net,
      weight,
      reported,
      calculated
    };

  });

console.log("🫘 QI — SHATTER INVALID COMPARISON");

console.table(
  qiShatterAudit
    .filter(r => r.reported > 100)
    .sort((a, b) => b.reported - a.reported)
    .slice(0, 15)
);

console.log("🫘 QI — SHATTER VALID COMPARISON");

console.table(
  qiShatterAudit
    .filter(r =>
      r.reported !== null &&
      r.reported >= 0 &&
      r.reported <= 100 &&
      r.calculated !== null
    )
    .slice(0, 15)
);

// 🫘 QI — SHATTER GLOBAL VALIDATION

const qiShatterComparable = qiShatterAudit.filter(r =>
  r.reported !== null &&
  r.reported >= 0 &&
  r.reported <= 100 &&
  r.calculated !== null
);

const qiShatterConsistent = qiShatterComparable.filter(r =>
  Math.abs(r.reported - r.calculated) <= 0.100001
);

const qiShatterInconsistent = qiShatterComparable.filter(r =>
  Math.abs(r.reported - r.calculated) > 0.100001
);

const qiShatterRecoverable = qiShatterAudit.filter(r =>
  r.reported > 100 &&
  r.calculated !== null
);

console.log("🫘 QI — SHATTER GLOBAL VALIDATION", {
  totalInboundSamples: qiShatterAudit.length,
  comparable: qiShatterComparable.length,
  consistent: qiShatterConsistent.length,
  inconsistent: qiShatterInconsistent.length,
  invalidReported: qiShatterAudit.filter(
    r => r.reported > 100
  ).length,
  potentiallyRecoverable: qiShatterRecoverable.length,
  accuracy: qiShatterComparable.length
    ? (
        qiShatterConsistent.length /
        qiShatterComparable.length * 100
      ).toFixed(2) + "%"
    : "N/A"
});

// 🫘 QI — SHATTER NORMALIZATION ENGINE

const qiValidatedShatter = new Map();

qiShatterAudit.forEach(row => {

  let value = null;
  let status = "Missing";

  if (
    row.reported !== null &&
    row.reported >= 0 &&
    row.reported <= 100
  ) {

    value = row.reported;

    status = row.calculated === null
      ? "Reported - Unverified"
      : Math.abs(row.reported - row.calculated) <= 0.100001
        ? "Validated"
        : "Inconsistent";

    if (status === "Inconsistent") {
      value = null;
    }

  } else if (
    row.reported !== null &&
    row.reported > 100 &&
    row.calculated !== null
  ) {

    value = row.calculated;
    status = "Recalculated";

  } else if (row.reported !== null) {

    status = "Invalid";

  }

  qiValidatedShatter.set(row.sampleId, {
    originalValue: row.reported,
    calculatedValue: row.calculated,
    validatedValue: value,
    status
  });

});

const qiShatterStatusSummary = {};

qiValidatedShatter.forEach(record => {

  qiShatterStatusSummary[record.status] =
    (qiShatterStatusSummary[record.status] || 0) + 1;

});

console.log(
  "🫘 QI — SHATTER NORMALIZATION",
  qiShatterStatusSummary
);

// 🫘 QI — VALIDATED SHATTER STATISTICS

const qiShatterValues = [...qiValidatedShatter.values()]
  .filter(r => r.validatedValue !== null)
  .map(r => r.validatedValue);

console.log("🫘 QI — VALIDATED SHATTER STATISTICS", {
  records: qiShatterValues.length,

  min: qiShatterValues.length
    ? Math.min(...qiShatterValues)
    : null,

  max: qiShatterValues.length
    ? Math.max(...qiShatterValues)
    : null,

  avg: qiShatterValues.length
    ? Number((
        qiShatterValues.reduce((sum, v) => sum + v, 0) /
        qiShatterValues.length
      ).toFixed(2))
    : null,

  above5: qiShatterValues.filter(v => v > 5).length,
  above10: qiShatterValues.filter(v => v > 10).length,
  above15: qiShatterValues.filter(v => v > 15).length,
  above20: qiShatterValues.filter(v => v > 20).length
});

// 🫘 QI — DUPLICATE SAMPLE AUDIT

const qiSampleIdentity = new Map();

qiShatterAudit.forEach(row => {

  if (
    !row.pallet ||
    !row.grower ||
    !row.variety ||
    !row.date ||
    row.gross === null ||
    row.tare === null ||
    row.weight === null
  ) return;

  const key = JSON.stringify([
    qiClean(row.pallet),
    qiClean(row.grower),
    qiClean(row.variety),
    String(row.date).slice(0, 10),
    row.gross,
    row.tare,
    row.weight
  ]);

  if (!qiSampleIdentity.has(key)) {
    qiSampleIdentity.set(key, []);
  }

  qiSampleIdentity.get(key).push(row);

});

const qiPotentialDuplicates =
  [...qiSampleIdentity.values()]
    .filter(group => group.length > 1);

console.log("🫘 QI — DUPLICATE SAMPLE AUDIT", {
  potentialDuplicateGroups: qiPotentialDuplicates.length,

  affectedSamples: qiPotentialDuplicates.reduce(
    (sum, group) => sum + group.length,
    0
  ),

  groupsWithInvalidShatter:
    qiPotentialDuplicates.filter(group =>
      group.some(row => row.reported > 100)
    ).length,

  groupsWithMixedShatter:
    qiPotentialDuplicates.filter(group =>
      group.some(row => row.reported > 100) &&
      group.some(row =>
        row.reported !== null &&
        row.reported >= 0 &&
        row.reported <= 100
      )
    ).length
});

// 🫘 QI — SAMPLE IDENTITY AUDIT

const qiSamplesById = new Map(
  detailedQCRows.map(sample => [sample.id, sample])
);

const qiMixedShatterGroups = qiPotentialDuplicates
  .filter(group =>
    group.some(row => row.reported > 100) &&
    group.some(row =>
      row.reported !== null &&
      row.reported >= 0 &&
      row.reported <= 100
    )
  );

console.log("🫘 QI — SAMPLE IDENTITY AUDIT");

console.table(
  qiMixedShatterGroups
    .slice(0, 5)
    .flatMap((group, index) =>
      group.map(row => {

        const sample = qiSamplesById.get(row.sampleId);
        const header = sample?.qc_inspections || {};

        return {
          group: index + 1,
          pallet: row.pallet,
          sampleId: row.sampleId,
          inspectionId: sample?.inspection_id,
          sampleNumber: sample?.sample_number,
          sourceSheetId: header.source_sheet_id,
          lot: sample?.lot_number,
          po: header.po_number,
          score: sample?.qc_grade,
          shatter: row.reported
        };

      })
    )
);

// 🫘 QI — CROSS-SHEET DUPLICATE AUDIT

const qiCrossSheetCandidates = new Map();

qiPotentialDuplicates.forEach(group => {

  group.forEach(row => {

    const sample = qiSamplesById.get(row.sampleId);
    const header = sample?.qc_inspections || {};

    if (
      !sample ||
      !String(sample.sample_number ?? "").trim() ||
      !header.source_sheet_id
    ) return;

    const key = JSON.stringify([
      qiClean(row.pallet),
      qiClean(row.grower),
      qiClean(row.variety),
      String(row.date).slice(0, 10),
      String(sample.sample_number).trim(),
      qiClean(sample.qc_grade),
      row.gross,
      row.tare,
      row.weight
    ]);

    if (!qiCrossSheetCandidates.has(key)) {
      qiCrossSheetCandidates.set(key, []);
    }

    qiCrossSheetCandidates.get(key).push({
      sampleId: sample.id,
      sourceSheetId: header.source_sheet_id,
      po: header.po_number,
      sampleNumber: sample.sample_number,
      reported: row.reported,
      calculated: row.calculated
    });

  });

});

const qiCrossSheetGroups =
  [...qiCrossSheetCandidates.values()]
    .filter(group =>
      new Set(
        group.map(r => String(r.sourceSheetId))
      ).size > 1
    );

console.log("🫘 QI — CROSS-SHEET DUPLICATE AUDIT", {
  candidateGroups: qiCrossSheetGroups.length,

  affectedSamples: qiCrossSheetGroups.reduce(
    (sum, group) => sum + group.length,
    0
  ),

  groupsWithInvalidShatter:
    qiCrossSheetGroups.filter(group =>
      group.some(r => r.reported > 100)
    ).length,

  groupsWithMixedShatter:
    qiCrossSheetGroups.filter(group =>
      group.some(r => r.reported > 100) &&
      group.some(r =>
        r.reported !== null &&
        r.reported >= 0 &&
        r.reported <= 100
      )
    ).length
});

// 🫘 QI — SOURCE SHEET RELATIONSHIP AUDIT

const qiSheetRelationships = new Map();

qiCrossSheetGroups.forEach(group => {

  if (group.length !== 2) return;

  const ordered = [...group].sort((a, b) =>
    String(a.sourceSheetId).localeCompare(
      String(b.sourceSheetId),
      undefined,
      { numeric: true }
    )
  );

  const [first, second] = ordered;

  const key = JSON.stringify([
    first.sourceSheetId,
    second.sourceSheetId
  ]);

  if (!qiSheetRelationships.has(key)) {

    const sample = qiSamplesById.get(first.sampleId);

    qiSheetRelationships.set(key, {
      firstSheet: first.sourceSheetId,
      secondSheet: second.sourceSheetId,
      firstPO: first.po,
      secondPO: second.po,
      grower: sample?.grower,
      variety: sample?.variety,
      matchedSamples: 0,
      invalidFirst: 0,
      invalidSecond: 0
    });

  }

  const entry = qiSheetRelationships.get(key);

  entry.matchedSamples++;

  if (first.reported > 100) entry.invalidFirst++;
  if (second.reported > 100) entry.invalidSecond++;

});

console.log("🫘 QI — SOURCE SHEET RELATIONSHIPS");

console.table(
  [...qiSheetRelationships.values()]
    .sort((a, b) => b.matchedSamples - a.matchedSamples)
);

// 🫘 QI — FULL INSPECTION COMPARISON

const qiSheetSampleCounts = new Map();

detailedQCRows.forEach(sample => {

  const header = sample.qc_inspections || {};

  if (header.inspection_type !== "Inbound") return;

  const sheetId = String(header.source_sheet_id || "").trim();

  if (!sheetId) return;

  qiSheetSampleCounts.set(
    sheetId,
    (qiSheetSampleCounts.get(sheetId) || 0) + 1
  );

});

console.log("🫘 QI — FULL INSPECTION COMPARISON");

console.table(
  [...qiSheetRelationships.values()].map(row => {

    const firstTotal =
      qiSheetSampleCounts.get(String(row.firstSheet)) || 0;

    const secondTotal =
      qiSheetSampleCounts.get(String(row.secondSheet)) || 0;

    return {
      firstSheet: row.firstSheet,
      secondSheet: row.secondSheet,
      grower: row.grower,
      po: row.secondPO,
      firstTotal,
      secondTotal,
      matchedSamples: row.matchedSamples,
      firstCoverage: firstTotal
        ? (row.matchedSamples / firstTotal * 100).toFixed(1) + "%"
        : "N/A",
      secondCoverage: secondTotal
        ? (row.matchedSamples / secondTotal * 100).toFixed(1) + "%"
        : "N/A"
    };

  })
);

// 🫘 QI — DEFECT CONTENT COMPARISON

function getQIDefectFingerprint(sample) {

  return JSON.stringify(
    (sample?.qc_inspection_defects || [])
      .filter(defect =>
        qiClean(defect.defect_name) !== "SHATTER (%)"
      )
      .map(defect => [
        qiClean(defect.defect_name),
        Number(defect.defect_value),
        qiClean(defect.unit)
      ])
      .sort((a, b) =>
        JSON.stringify(a).localeCompare(JSON.stringify(b))
      )
  );

}

let qiIdenticalDefects = 0;
let qiDifferentDefects = 0;
let qiIdenticalComments = 0;
let qiDifferentComments = 0;

qiCrossSheetGroups.forEach(group => {

  if (group.length !== 2) return;

  const first = qiSamplesById.get(group[0].sampleId);
  const second = qiSamplesById.get(group[1].sampleId);

  if (
    getQIDefectFingerprint(first) ===
    getQIDefectFingerprint(second)
  ) {
    qiIdenticalDefects++;
  } else {
    qiDifferentDefects++;
  }

  if (
    qiClean(first?.comments) ===
    qiClean(second?.comments)
  ) {
    qiIdenticalComments++;
  } else {
    qiDifferentComments++;
  }

});

console.log("🫘 QI — DEFECT CONTENT COMPARISON", {
  identicalDefects: qiIdenticalDefects,
  differentDefects: qiDifferentDefects,
  identicalComments: qiIdenticalComments,
  differentComments: qiDifferentComments
});

// 🫘 QI — VALIDATED QC DATASET

const qiExcludedSampleIds = new Set();
const qiConsolidatedSources = new Map();

qiCrossSheetGroups.forEach(group => {

  if (group.length !== 2) return;

  const first = qiSamplesById.get(group[0].sampleId);
  const second = qiSamplesById.get(group[1].sampleId);

  if (!first || !second) return;

  if (
    getQIDefectFingerprint(first) !==
    getQIDefectFingerprint(second)
  ) return;

  if (
    qiClean(first.comments) !==
    qiClean(second.comments)
  ) return;

  const firstPO = qiClean(
    first.qc_inspections?.po_number
  );

  const secondPO = qiClean(
    second.qc_inspections?.po_number
  );

  if (Boolean(firstPO) === Boolean(secondPO)) return;

  const preferred = firstPO ? first : second;
  const alternate = firstPO ? second : first;

  qiExcludedSampleIds.add(alternate.id);

  qiConsolidatedSources.set(preferred.id, [
    preferred.id,
    alternate.id
  ]);

});

const qiValidatedQCRows = detailedQCRows.filter(
  sample => !qiExcludedSampleIds.has(sample.id)
);

console.log("🫘 QI — VALIDATED QC DATASET", {
  originalSamples: detailedQCRows.length,

  excludedDuplicates: qiExcludedSampleIds.size,

  consolidatedSamples: qiValidatedQCRows.length,

  inbound: qiValidatedQCRows.filter(
    s => s.qc_inspections?.inspection_type === "Inbound"
  ).length,

  reinspection: qiValidatedQCRows.filter(
    s => s.qc_inspections?.inspection_type === "Reinspection"
  ).length,

  consolidatedIdentities: qiConsolidatedSources.size
});

// 🫘 QI — CONSOLIDATED SHATTER STATISTICS

const qiConsolidatedShatterValues = qiValidatedQCRows
  .filter(sample =>
    sample.qc_inspections?.inspection_type === "Inbound"
  )
  .map(sample =>
    qiValidatedShatter.get(sample.id)?.validatedValue
  )
  .filter(value => Number.isFinite(value));

const qiShatterCount = qiConsolidatedShatterValues.length;

console.log("🫘 QI — CONSOLIDATED SHATTER STATISTICS", {

  records: qiShatterCount,

  min: qiShatterCount
    ? Math.min(...qiConsolidatedShatterValues)
    : null,

  max: qiShatterCount
    ? Math.max(...qiConsolidatedShatterValues)
    : null,

  avg: qiShatterCount
    ? Number((
        qiConsolidatedShatterValues.reduce(
          (sum, value) => sum + value, 0
        ) / qiShatterCount
      ).toFixed(2))
    : null,

  above5: qiConsolidatedShatterValues.filter(
    v => v > 5
  ).length,

  above10: qiConsolidatedShatterValues.filter(
    v => v > 10
  ).length,

  above15: qiConsolidatedShatterValues.filter(
    v => v > 15
  ).length,

  above20: qiConsolidatedShatterValues.filter(
    v => v > 20
  ).length

});

// 🫘 QI — DEFECT UNIT DICTIONARY

const qiReinspectionPercentDefects = new Set([
  "SHATTER",
  "SDA",
  "BRUISES",
  "SHRIVELD",
  "SPLIT/CRUSH",
  "SPLIT/HAIRLINE BERRIES",
  "RUSSET",
  "LIGHT COLOR",
  "AMBER COLOR",
  "INTERNAL DISCOLORATION",
  "MARKS OIDIUM",
  "BLEACHED BERRIES",
  "SUNKEN CAPS"
]);

function getQIDefectUnit(defect, source) {

  const name = qiClean(defect.defect_name);
  const unit = qiClean(defect.unit);

  if (unit === "%" || name.endsWith("(%)"))
    return "%";

  if (name.endsWith("(U)"))
    return "berries";

  if (name.endsWith("(B)"))
    return "bunches";

  if (name.endsWith("(LB)"))
    return "lb";

  if (
    qiClean(source) === "REINSPECTION" &&
    qiReinspectionPercentDefects.has(name)
  ) {
    return "%";
  }

  return "Unknown";
}

// 🫘 QI — DEFECT UNIT VALIDATION

const qiUnitSummary = new Map();

qiValidatedQCRows.forEach(sample => {

  const source =
    sample.qc_inspections?.inspection_type || "Unknown";

  (sample.qc_inspection_defects || []).forEach(defect => {

    const name = String(defect.defect_name || "").trim();
    const unit = getQIDefectUnit(defect, source);

    const key = JSON.stringify([name, source, unit]);

    if (!qiUnitSummary.has(key)) {
      qiUnitSummary.set(key, {
        defect: name,
        source,
        normalizedUnit: unit,
        records: 0
      });
    }

    qiUnitSummary.get(key).records++;

  });

});

console.log("🫘 QI — DEFECT UNIT VALIDATION", {
  totalCombinations: qiUnitSummary.size,

  unknownUnits: [...qiUnitSummary.values()]
    .filter(r => r.normalizedUnit === "Unknown")
});

console.table([...qiUnitSummary.values()]);

// 🫘 QI — DEFECT NAME NORMALIZATION

const qiDefectNames = {
  "DECAYED BERRIES": "Decay",
  "WATERBERRIES": "Waterberries",
  "SHATTER": "Shatter",
  "SDA": "SDA",
  "BRUISES": "Bruises",
  "SHRIVELD": "Shriveling",
  "SPLIT/CRUSH": "Split / Crush",
  "SPLIT/HAIRLINE BERRIES": "Split / Hairline",
  "HAIRLINE BERRIES": "Hairline Berries",
  "MILDEW": "Mildew",
  "FREEZE DAMAGE": "Freeze Damage",
  "GLASSY BUNCHES": "Glassy Bunches",
  "WEAK FRUIT": "Weak Fruit",
  "WET AND STICKY": "Wet & Sticky",
  "INTERNAL DISCOLORATION": "Internal Discoloration",
  "RUSSET": "Russet",
  "LIGHT COLOR": "Light Color",
  "AMBER COLOR": "Amber Color",
  "MARKS OIDIUM": "Marks Oidium",
  "BLEACHED BERRIES": "Bleached Berries",
  "SUNKEN CAPS": "Sunken Caps",
  "SUNBURN BUNCHES": "Sunburn Bunches",
  "STRAGGLY BUNCHES": "Straggly Bunches"
};

function getQINormalizedDefectName(defect) {

  const name = qiClean(defect.defect_name)
    .replace(/\s*\((%|U|B|LB)\)\s*$/, "")
    .trim();

  return qiDefectNames[name] || null;

}

// 🫘 QI — PTF COMMERCIAL RISK CONFIGURATION

const qiRiskConfig = {

  GP: {

    individual: {

      "Decay": {
        unit: "%",
        warning: 0.8,
        critical: 1,
        estimated: true
      },

      "Shatter": {
        unit: "%",
        threshold: 7
      },

      "SDA": {
        unit: "%",
        threshold: 10
      },

      "Split / Crush": {
        unit: "%",
        threshold: 8
      },

      "Split / Hairline": {
        unit: "%",
        threshold: 8
      },

      "Hairline Berries": {
        unit: "%",
        threshold: 8
      }

    },

    combined: {
  unit: "%",
  threshold: 13,

  commercialDefects: [
    "Shatter",
    "Weak Fruit",
    "SDA",
    "Decay"
  ]

},

    priorityDefects: [
      "Decay",
      "Freeze Damage",
      "Wet & Sticky",
      "Weak Fruit",
      "Split / Crush",
      "Split / Hairline",
      "Hairline Berries",
      "Waterberries",
      "Shatter",
      "SDA"
    ]

  }

};

console.log(
  "🫘 QI — COMMERCIAL RISK CONFIG",
  qiRiskConfig
);

// 🫘 QI — VALIDATED DEFECT VALUES

function getQIValidatedDefects(sample) {

  const source =
    sample.qc_inspections?.inspection_type || "Unknown";

  const results = [];

  (sample.qc_inspection_defects || []).forEach(defect => {

    const name = getQINormalizedDefectName(defect);

    if (!name) return;

    const unit = getQIDefectUnit(defect, source);

    let value = Number(defect.defect_value);

    if (name === "Shatter" && source === "Inbound") {

      value = qiValidatedShatter.get(sample.id)
        ?.validatedValue;

    }

    if (!Number.isFinite(value) || value <= 0)
      return;

    if (unit === "%" && value > 100)
      return;

    results.push({
      name,
      unit,
      value,
      source,
      sampleId: sample.id
    });

  });

  return results;

}

// 🫘 QI — ESTIMATED DECAY PERCENTAGE

function getQIEstimatedDecay(sample) {

  const defects = sample.qc_inspection_defects || [];

  const getValue = name => {

    const field = defects.find(d =>
      qiClean(d.defect_name) === qiClean(name)
    );

    if (!field || field.defect_value == null ||
        String(field.defect_value).trim() === "")
      return null;

    const value = Number(field.defect_value);

    return Number.isFinite(value) ? value : null;

  };

  const decay = getValue("Decayed Berries (U)");
  const berryWeight = getValue("10 Berries Weight (lb)");
  const gross = getValue("Gross Weight (lb)");
  const tare = getValue("Tare (lb)");

  if ([decay, berryWeight, gross, tare]
      .some(v => v === null))
    return null;

  const netWeight = gross - tare;

  if (decay < 0 || berryWeight <= 0 ||
      tare < 0 || netWeight <= 0)
    return null;

  const averageBerryWeight = berryWeight / 10;

  const estimatedDecayWeight =
    decay * averageBerryWeight;

  const percentage =
    (estimatedDecayWeight / netWeight) * 100;

  if (!Number.isFinite(percentage) || percentage > 100)
    return null;

  return percentage;

}

// 🫘 QI — DECAY RISK VALIDATION

const qiDecayAudit = qiValidatedQCRows
  .map(sample => {

    const decay = getQIValidatedDefects(sample)
      .find(d => d.name === "Decay");

    if (!decay) return null;

    return {
      sampleId: sample.id,
      source: decay.source,
      variety: sample.variety,
      berries: decay.value,
      estimatedPct: getQIEstimatedDecay(sample)
    };

  })
  .filter(Boolean);

const qiDecayCalculated = qiDecayAudit
  .filter(r => Number.isFinite(r.estimatedPct));

console.log("🫘 QI — DECAY RISK VALIDATION", {

  totalSamplesWithDecay: qiDecayAudit.length,

  inbound: qiDecayAudit.filter(
    r => r.source === "Inbound"
  ).length,

  reinspection: qiDecayAudit.filter(
    r => r.source === "Reinspection"
  ).length,

  calculable: qiDecayCalculated.length,

  notCalculable: qiDecayAudit.filter(
    r => r.estimatedPct === null
  ).length,

  belowWarning: qiDecayCalculated.filter(
    r => r.estimatedPct < 0.8
  ).length,

  warning: qiDecayCalculated.filter(
    r => r.estimatedPct >= 0.8 &&
         r.estimatedPct < 1
  ).length,

  atOrAbove1Pct: qiDecayCalculated.filter(
    r => r.estimatedPct >= 1
  ).length,

  maxEstimatedPct: qiDecayCalculated.length
    ? Number(Math.max(
        ...qiDecayCalculated.map(r => r.estimatedPct)
      ).toFixed(2))
    : null

});

// 🫘 QI — COMBINED DEFECTS RISK

function getQICombinedDefects(sample) {

  const defects = getQIValidatedDefects(sample);

  const percentageDefects = defects.filter(
    d => d.unit === "%"
  );

  const uniqueDefects = new Map();

  percentageDefects.forEach(defect => {

    const previous = uniqueDefects.get(defect.name);

    if (!previous || defect.value > previous.value) {
      uniqueDefects.set(defect.name, defect);
    }

  });

  const estimatedDecay = getQIEstimatedDecay(sample);

  if (Number.isFinite(estimatedDecay) &&
      estimatedDecay > 0) {

    uniqueDefects.set("Decay", {
      name: "Decay",
      unit: "%",
      value: estimatedDecay,
      estimated: true
    });

  }

  const allComponents = [...uniqueDefects.values()];

const totalDefects = allComponents.reduce(
  (sum, defect) => sum + defect.value,
  0
);

const components = allComponents
  .filter(defect =>
    qiRiskConfig.GP.combined.commercialDefects
      .includes(defect.name)
  )
  .sort((a, b) => b.value - a.value);

const total = components.reduce(
  (sum, defect) => sum + defect.value,
  0
);

return {

  total: Number(total.toFixed(2)),

  totalDefects: Number(totalDefects.toFixed(2)),

  aboveThreshold:
    total > qiRiskConfig.GP.combined.threshold,

  components,

  allComponents,

  includesEstimatedDecay:
    uniqueDefects.has("Decay")

};

}

// 🫘 QI — COMBINED RISK VALIDATION

const qiCombinedAudit = qiValidatedQCRows.map(sample => {

  const result = getQICombinedDefects(sample);

  return {
    sampleId: sample.id,
    source: sample.qc_inspections?.inspection_type,
    variety: sample.variety,
    total: result.total,
    aboveThreshold: result.aboveThreshold,
    components: result.components,
    includesEstimatedDecay: result.includesEstimatedDecay
  };

});

const qiCombinedEvaluable = qiCombinedAudit.filter(
  r => r.components.length > 0
);

const qiCombinedRisk = qiCombinedEvaluable.filter(
  r => r.aboveThreshold
);

console.log("🫘 QI — COMBINED RISK VALIDATION", {

  totalSamples: qiCombinedAudit.length,

  evaluableSamples: qiCombinedEvaluable.length,

  withoutPositiveComponents:
    qiCombinedAudit.length - qiCombinedEvaluable.length,

  above13: qiCombinedRisk.length,

  inboundAbove13: qiCombinedRisk.filter(
    r => r.source === "Inbound"
  ).length,

  reinspectionAbove13: qiCombinedRisk.filter(
    r => r.source === "Reinspection"
  ).length,

  above20: qiCombinedRisk.filter(
    r => r.total > 20
  ).length,

  above30: qiCombinedRisk.filter(
    r => r.total > 30
  ).length,

  maxCombined: qiCombinedEvaluable.length
    ? Math.max(...qiCombinedEvaluable.map(r => r.total))
    : null

});

console.table(
  qiValidatedQCRows
    .map(sample => ({
      sample,
      combined: getQICombinedDefects(sample)
    }))
    .filter(item => item.combined.aboveThreshold)
    .sort((a, b) => b.combined.total - a.combined.total)
    .map(({ sample, combined }) => ({
      sampleId: sample.id,

      combinedRisk: combined.total,

      totalDefects: combined.totalDefects,

      components: combined.components
        .map(d => `${d.name}: ${d.value}%`)
        .join(" | "),

      componentSum: Number(
        combined.components
          .reduce((sum, d) => sum + d.value, 0)
          .toFixed(2)
      ),

      validated:
        combined.total === Number(
          combined.components
            .reduce((sum, d) => sum + d.value, 0)
            .toFixed(2)
        )
    }))
);

// 🫘 QI — INDIVIDUAL COMMERCIAL RISK ENGINE

function getQIIndividualRisk(sample) {

  const defects = getQIValidatedDefects(sample);
  const config = qiRiskConfig.GP;
  const risks = [];

  defects.forEach(defect => {

    const rule = config.individual[defect.name];

    if (!rule || defect.name === "Decay") return;

    if (defect.unit !== rule.unit) return;

    if (defect.value > rule.threshold) {

      risks.push({
        ...defect,
        threshold: rule.threshold,
        riskType: "Individual",
        severity: "High"
      });

    }

  });

  // Estimated Decay Risk

  const decay = defects.find(
    d => d.name === "Decay"
  );

  if (decay) {

    const estimatedPct = getQIEstimatedDecay(sample);
    const rule = config.individual.Decay;

    if (Number.isFinite(estimatedPct)) {

      if (estimatedPct >= rule.warning) {

        risks.push({
          ...decay,
          estimatedPct,
          riskType: "Individual",
          severity: estimatedPct >= rule.critical
            ? "Critical"
            : "Warning"
        });

      }

    } else {

      risks.push({
        ...decay,
        estimatedPct: null,
        riskType: "Individual",
        severity: "Review",
        reason: "Decay percentage unavailable"
      });

    }

  }

  return risks;

}

// 🫘 QI — INDIVIDUAL RISK VALIDATION

const qiIndividualAudit = qiValidatedQCRows.flatMap(
  sample => getQIIndividualRisk(sample)
);

const qiIndividualRiskSummary = new Map();

qiIndividualAudit.forEach(risk => {

  const key = JSON.stringify([
    risk.name,
    risk.source,
    risk.severity
  ]);

  if (!qiIndividualRiskSummary.has(key)) {

    qiIndividualRiskSummary.set(key, {
      defect: risk.name,
      source: risk.source,
      severity: risk.severity,
      alerts: 0
    });

  }

  qiIndividualRiskSummary.get(key).alerts++;

});

console.log("🫘 QI — INDIVIDUAL RISK VALIDATION", {

  totalAlerts: qiIndividualAudit.length,

  affectedSamples: new Set(
    qiIndividualAudit.map(r => r.sampleId)
  ).size,

  breakdown: [...qiIndividualRiskSummary.values()]

});

// 🫘 QI — CRITICAL DEFECTS CONFIGURATION

const qiCriticalDefectRules = [

  {
    name: "Freeze Damage",
    unit: "%",
    threshold: 2,
    operator: ">",
    severity: "Critical"
  },

  {
    name: "Wet & Sticky",
    unit: "%",
    threshold: 7,
    operator: ">",
    severity: "High"
  },

  {
    name: "Wet & Sticky",
    unit: "bunches",
    threshold: 3,
    operator: ">=",
    severity: "High"
  },

  {
    name: "Weak Fruit",
    unit: "%",
    threshold: 8,
    operator: ">=",
    severity: "High"
  },

  {
    name: "Weak Fruit",
    unit: "bunches",
    threshold: 3,
    operator: ">=",
    severity: "High"
  },

  {
    name: "Waterberries",
    unit: "berries",
    threshold: 15,
    operator: ">=",
    severity: "Warning"
  }

];

// 🫘 QI — CRITICAL DEFECTS RISK ENGINE

function getQICriticalDefectRisk(sample) {

  const defects = getQIValidatedDefects(sample);
  const risks = [];

  defects.forEach(defect => {

    const rule = qiCriticalDefectRules.find(r =>
      r.name === defect.name &&
      r.unit === defect.unit
    );

    if (!rule) return;

    const triggered =
      rule.operator === ">="
        ? defect.value >= rule.threshold
        : defect.value > rule.threshold;

    if (!triggered) return;

    risks.push({
      ...defect,
      threshold: rule.threshold,
      operator: rule.operator,
      severity: rule.severity,
      riskType: "Individual"
    });

  });

  return risks;

}

// 🫘 QI — CRITICAL DEFECTS RISK VALIDATION

const qiCriticalDefectAudit = qiValidatedQCRows.flatMap(
  sample => getQICriticalDefectRisk(sample)
);

const qiCriticalRiskSummary = qiCriticalDefectRules.map(rule => {

  const matches = qiCriticalDefectAudit.filter(risk =>
    risk.name === rule.name &&
    risk.unit === rule.unit
  );

  return {
    defect: rule.name,
    unit: rule.unit,
    trigger: `${rule.operator} ${rule.threshold}`,
    severity: rule.severity,

    alerts: matches.length,

    inbound: matches.filter(
      r => r.source === "Inbound"
    ).length,

    reinspection: matches.filter(
      r => r.source === "Reinspection"
    ).length,

    maxValue: matches.length
      ? Math.max(...matches.map(r => r.value))
      : null
  };

});

console.log("🫘 QI — CRITICAL DEFECTS RISK VALIDATION", {

  totalAlerts: qiCriticalDefectAudit.length,

  affectedSamples: new Set(
    qiCriticalDefectAudit.map(r => r.sampleId)
  ).size,

  breakdown: qiCriticalRiskSummary

});

console.table(qiCriticalRiskSummary);

// 🫘 QI — UNIFIED COMMERCIAL RISK ENGINE

function getQIUnifiedRisk(sample) {

  const individualRisks = getQIIndividualRisk(sample);
  const criticalRisks = getQICriticalDefectRisk(sample);
  const combined = getQICombinedDefects(sample);

  const alerts = [
    ...individualRisks,
    ...criticalRisks
  ];

  if (
  combined.aboveThreshold &&
  combined.components.length >= 2
) {

    alerts.push({
      name: "Combined Commercial Risk",
      unit: "%",
      value: combined.total,
      threshold: qiRiskConfig.GP.combined.threshold,
      source: sample.qc_inspections?.inspection_type,
      sampleId: sample.id,
      riskType: "Combined",
      severity: "High",
      components: combined.components
    });

  }

  const severityRank = {
    None: 0,
    Review: 1,
    Warning: 2,
    High: 3,
    Critical: 4
  };

  const highestSeverity = alerts.reduce(
    (highest, alert) =>
      severityRank[alert.severity] > severityRank[highest]
        ? alert.severity
        : highest,
    "None"
  );

  return {
    sampleId: sample.id,
    hasRisk: alerts.length > 0,
    severity: highestSeverity,
    alerts,
    combinedDefects: combined.total
  };

}

// 🫘 QI — UNIFIED RISK VALIDATION

const qiUnifiedRiskBySample = new Map(
  qiValidatedQCRows.map(sample => [
    sample.id,
    getQIUnifiedRisk(sample)
  ])
);

const qiUnifiedAudit = [
  ...qiUnifiedRiskBySample.values()
];

const qiRiskSamples = qiUnifiedAudit.filter(
  r => r.hasRisk
);

console.log("🫘 QI — UNIFIED RISK VALIDATION", {

  totalSamples: qiUnifiedAudit.length,

  samplesWithRisk: qiRiskSamples.length,

  totalAlerts: qiRiskSamples.reduce(
    (sum, r) => sum + r.alerts.length,
    0
  ),

  multipleAlerts: qiRiskSamples.filter(
    r => r.alerts.length > 1
  ).length,

  critical: qiUnifiedAudit.filter(
    r => r.severity === "Critical"
  ).length,

  high: qiUnifiedAudit.filter(
    r => r.severity === "High"
  ).length,

  warning: qiUnifiedAudit.filter(
    r => r.severity === "Warning"
  ).length,

  review: qiUnifiedAudit.filter(
    r => r.severity === "Review"
  ).length,

  noTriggeredRisk: qiUnifiedAudit.filter(
    r => r.severity === "None"
  ).length

});

// 🫘 QI — DEFECT RECURRENCE ENGINE

function getQIDefectRecurrence(samples) {

  const uniqueSamples = [
    ...new Map(
      samples.map(sample => [sample.id, sample])
    ).values()
  ];

  const totalSamples = uniqueSamples.length;
  const recurrence = new Map();

  uniqueSamples.forEach(sample => {

    const defects = getQIValidatedDefects(sample);
    const sampleDefects = new Set();

    defects.forEach(defect => {

      const key = JSON.stringify([
        defect.name,
        defect.unit
      ]);

      if (!recurrence.has(key)) {

        recurrence.set(key, {
          name: defect.name,
          unit: defect.unit,
          affectedSamples: 0,
          min: defect.value,
          max: defect.value
        });

      }

      const record = recurrence.get(key);

      record.min = Math.min(record.min, defect.value);
      record.max = Math.max(record.max, defect.value);

      if (!sampleDefects.has(key)) {

        record.affectedSamples++;
        sampleDefects.add(key);

      }

    });

  });

  return [...recurrence.values()].map(record => ({

    ...record,

    totalSamples,

    frequency: totalSamples
      ? Number((
          record.affectedSamples / totalSamples * 100
        ).toFixed(2))
      : 0

  }));

}

// 🫘 QI — RISK RECURRENCE ENGINE

function getQIRiskRecurrence(samples) {

  const uniqueSamples = [
    ...new Map(
      samples.map(sample => [sample.id, sample])
    ).values()
  ];

  const recurrence = new Map();

  let evaluatedSamples = 0;

  uniqueSamples.forEach(sample => {

    const result = qiUnifiedRiskBySample.get(sample.id);

    if (!result) return;

    evaluatedSamples++;

    const sampleAlerts = new Set();

    result.alerts.forEach(alert => {

      const key = JSON.stringify([
        alert.name,
        alert.unit
      ]);

      if (!recurrence.has(key)) {

        recurrence.set(key, {
          name: alert.name,
          unit: alert.unit,
          affectedSamples: 0,
          min: alert.value,
          max: alert.value
        });

      }

      const record = recurrence.get(key);

      record.min = Math.min(record.min, alert.value);
      record.max = Math.max(record.max, alert.value);

      if (!sampleAlerts.has(key)) {

        record.affectedSamples++;
        sampleAlerts.add(key);

      }

    });

  });

  return [...recurrence.values()].map(record => ({

    ...record,

    totalSamples: uniqueSamples.length,
    evaluatedSamples,

    riskFrequency: evaluatedSamples
      ? Number((
          record.affectedSamples / evaluatedSamples * 100
        ).toFixed(2))
      : null

  }));

}

// 🫘 QI — MOISTURE AGGRAVATION DETECTION

function getQIMoistureAggravation(sample) {

  const comments = qiClean(sample.comments);

  const wetSplit = /\bWET\s+(SPLITS?|SPLITTING|CRACKS?|CRACKING)\b/
    .test(comments);

  const wetHairline = /\bWET\s+HAIRLINE\b/
    .test(comments);

  return {
    sampleId: sample.id,
    wetSplit,
    wetHairline,
    hasMoistureAggravation: wetSplit || wetHairline
  };

}

const qiMoistureAudit = qiValidatedQCRows.map(
  sample => getQIMoistureAggravation(sample)
);

console.log("🫘 QI — MOISTURE AGGRAVATION", {

  wetSplits: qiMoistureAudit.filter(
    r => r.wetSplit
  ).length,

  wetHairline: qiMoistureAudit.filter(
    r => r.wetHairline
  ).length,

  affectedSamples: qiMoistureAudit.filter(
    r => r.hasMoistureAggravation
  ).length

});

// 🫘 QI — CONSOLIDATED SAMPLE ASSOCIATION

const qiCanonicalSampleById = new Map();

qiValidatedQCRows.forEach(sample => {

  qiCanonicalSampleById.set(
    sample.id,
    sample.id
  );

});

qiConsolidatedSources.forEach(
  (sourceIds, canonicalId) => {

    sourceIds.forEach(sourceId => {

      qiCanonicalSampleById.set(
        sourceId,
        canonicalId
      );

    });

  }
);

console.log("🫘 QI — CANONICAL SAMPLE INDEX", {

  originalIdentities:
    qiCanonicalSampleById.size,

  uniqueCanonicalIdentities:
    new Set(qiCanonicalSampleById.values()).size,

  consolidatedDuplicates:
    qiExcludedSampleIds.size

});

// 🫘 QI — INVENTORY ASSOCIATION AUDIT

const qiInventoryAssociationAudit = rows
  .filter(row => (row.qiCurrentSamples || []).length > 0)
  .map(row => {

    const originalIds = [
      ...new Set(
        row.qiCurrentSamples.map(sample => sample.id)
      )
    ];

    const canonicalIds = [
      ...new Set(
        originalIds
          .map(id => qiCanonicalSampleById.get(id))
          .filter(id => id != null)
      )
    ];

    return {
      pallet: row.pallet,
      po: row.lot,
      lot: row.gs1lot,

      originalSamples: originalIds.length,

      canonicalSamples: canonicalIds.length,

      remappedSamples: originalIds.filter(id =>
        qiCanonicalSampleById.has(id) &&
        qiCanonicalSampleById.get(id) !== id
      ).length,

      missingSamples: originalIds.filter(id =>
        !qiCanonicalSampleById.has(id)
      ).length,

      duplicatesRemoved:
        originalIds.length -
        canonicalIds.length -
        originalIds.filter(id =>
          !qiCanonicalSampleById.has(id)
        ).length
    };

  });

console.log("🫘 QI — INVENTORY ASSOCIATION AUDIT", {

  matchedInventoryRows:
    qiInventoryAssociationAudit.length,

  rowsRequiringRemapping:
    qiInventoryAssociationAudit.filter(
      r => r.remappedSamples > 0
    ).length,

  rowsWithMissingSamples:
    qiInventoryAssociationAudit.filter(
      r => r.missingSamples > 0
    ).length,

  originalSampleAssociations:
    qiInventoryAssociationAudit.reduce(
      (sum, r) => sum + r.originalSamples, 0
    ),

  canonicalSampleAssociations:
    qiInventoryAssociationAudit.reduce(
      (sum, r) => sum + r.canonicalSamples, 0
    ),

  redundantAssociations:
    qiInventoryAssociationAudit.reduce(
      (sum, r) => sum + r.duplicatesRemoved, 0
    )

});

// 🫘 QI — UNIFIED EVIDENCE RESOLVER

const qiCanonicalSamples = new Map(
  qiValidatedQCRows.map(sample => [
    sample.id,
    sample
  ])
);

function resolveQISamples(samples = []) {

  const resolved = new Map();

  samples.forEach(sample => {

    const canonicalId =
      qiCanonicalSampleById.get(sample.id) ||
      sample.id;

    const canonical =
      qiCanonicalSamples.get(canonicalId);

    if (canonical) {
      resolved.set(canonicalId, canonical);
    }

  });

  return [...resolved.values()];

}

rows.forEach(row => {

  row.qiInboundSamples = resolveQISamples(
    row.qiInboundSamples || []
  );

  row.qiReinspectionSamples = resolveQISamples(
    row.qiReinspectionSamples || []
  );

  row.qiReferenceSamples = resolveQISamples(
    row.qiReferenceSamples || []
  );

  row.qiCurrentSamples =
    row.qiReinspectionSamples.length
      ? row.qiReinspectionSamples
      : row.reinspectionScore
        ? []
        : row.qiInboundSamples;

});

// 🫘 QI — INSPECTION PROFILE ENGINE

function getQIInspectionProfile(samples = []) {

  const uniqueSamples = resolveQISamples(samples);

  const conditionCounts = {
    1: 0,
    2: 0,
    3: 0,
    4: 0
  };

  const sampledPallets = new Set();
  const poorPallets = new Set();

  const defectFrequency = new Map();

  uniqueSamples.forEach(sample => {

    const score = qiClean(sample.qc_grade);
    const pallet = qiClean(sample.pallet_number);

    if (pallet) {
      sampledPallets.add(pallet);
    }

    if (/^[A-D][1-4]$/.test(score)) {

      conditionCounts[score[1]]++;

      if (score[1] === "4" && pallet) {
        poorPallets.add(pallet);
      }

    }

    getQIValidatedDefects(sample).forEach(defect => {

      const key = JSON.stringify([
        defect.name,
        defect.unit
      ]);

      if (!defectFrequency.has(key)) {

        defectFrequency.set(key, {
          name: defect.name,
          unit: defect.unit,
          min: defect.value,
          max: defect.value,
          sampleIds: new Set(),
          palletIds: new Set()
        });

      }

      const entry = defectFrequency.get(key);

      entry.min = Math.min(
        entry.min,
        defect.value
      );

      entry.max = Math.max(
        entry.max,
        defect.value
      );

      entry.sampleIds.add(sample.id);

      if (pallet) {
        entry.palletIds.add(pallet);
      }

    });

  });

  return {

    totalSamples: uniqueSamples.length,

    totalPallets: sampledPallets.size,

    conditionCounts,

    poorSamples: conditionCounts[4],

    poorPallets: poorPallets.size,

    defects: [...defectFrequency.values()].map(d => ({

      name: d.name,
      unit: d.unit,

      min: d.min,
      max: d.max,

      affectedSamples: d.sampleIds.size,

      affectedPallets: d.palletIds.size,

      totalSamples: uniqueSamples.length,

      frequency: uniqueSamples.length
        ? Number((
            d.sampleIds.size /
            uniqueSamples.length * 100
          ).toFixed(1))
        : 0

    }))

  };

}

// 🫘 QI — STORAGE AGE & CONDITION HISTORY

const qiToday = new Date().toLocaleDateString(
  "en-CA",
  { timeZone: "America/New_York" }
);

function qiDaysBetween(start, end = qiToday) {

  const from = String(start || "").slice(0, 10);
  const to = String(end || "").slice(0, 10);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(from) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(to)
  ) return null;

  const days = (
    Date.parse(to) - Date.parse(from)
  ) / 86400000;

  return Number.isFinite(days) && days >= 0
    ? Math.floor(days)
    : null;

}

function qiGetCondition(score) {

  const value = qiClean(score);

  return /^[A-D][1-4]$/.test(value)
    ? Number(value[1])
    : null;

}

rows.forEach(row => {

  row.qiStorageDays = qiDaysBetween(
    row.receivingdate
  );

  row.qiInboundCondition = qiGetCondition(
    row.qcScore
  );

  row.qiReinspectionCondition = qiGetCondition(
    row.reinspectionScore
  );

  row.qiCurrentCondition =
    row.qiReinspectionCondition ??
    row.qiInboundCondition;

  row.qiConditionHistory = "Not Available";

  const inbound = row.qiInboundCondition;
  const reinspection = row.qiReinspectionCondition;

  if (inbound !== null && reinspection !== null) {

    if (inbound === 4 && reinspection === 4) {

      row.qiConditionHistory =
        "Persistent Poor Condition";

    } else if (reinspection > inbound) {

      row.qiConditionHistory =
        "Higher Severity Observed";

    } else if (reinspection < inbound) {

      row.qiConditionHistory =
        "Lower Severity Observed";

    } else {

      row.qiConditionHistory =
        "Same Condition Observed";

    }

  } else if (inbound !== null) {

    row.qiConditionHistory =
      "Inbound Only";

  } else if (reinspection !== null) {

    row.qiConditionHistory =
      "Reinspection Only";

  }

  row.qiDaysSinceLastQC = qiDaysBetween(
    row.reinspectionDate ||
    (
      row.qiInboundSamples || []
    ).map(sample =>
      String(
        sample.inspection_date ||
        sample.qc_inspections?.inspection_date ||
        ""
      ).slice(0, 10)
    ).filter(Boolean).sort().pop()
  );

});

console.log("🫘 QI — UNIFIED EVIDENCE & HISTORY", {

  inventoryRows: rows.length,

  inboundEvidence: rows.filter(r =>
    r.qiInboundSamples?.length
  ).length,

  reinspectionEvidence: rows.filter(r =>
    r.qiReinspectionSamples?.length
  ).length,

  referenceEvidence: rows.filter(r =>
    r.qiReferenceSamples?.length
  ).length,

  storageAgeAvailable: rows.filter(r =>
    r.qiStorageDays !== null
  ).length,

  persistentPoor: rows.filter(r =>
    r.qiConditionHistory === "Persistent Poor Condition"
  ).length,

  higherSeverity: rows.filter(r =>
    r.qiConditionHistory === "Higher Severity Observed"
  ).length,

  lowerSeverity: rows.filter(r =>
    r.qiConditionHistory === "Lower Severity Observed"
  ).length

});


// 🫘 QI — LOT INSPECTION INTELLIGENCE

const qiLotProfiles = new Map();

function getQILotKey(row) {

  return JSON.stringify([
    qiNormalizeTransport(row.vref),
    qiClean(row.lot),
    qiClean(row.gs1lot),
    qiClean(row.grower),
    qiClean(row.variety)
  ]);

}

function qiFormatDisplayDate(value) {

  const date = String(value || "").slice(0, 10);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return "";
  }

  const [year, month, day] = date.split("-");

  return `${month}/${day}/${year}`;

}

function getQISampleDate(sample) {

  return String(
    sample.inspection_date ||
    sample.qc_inspections?.inspection_date ||
    ""
  ).slice(0, 10);

}

// 🫘 Build inventory lot identities

rows.forEach(row => {

  if (qiClean(row.commodity) !== "GP") return;

  if (
    !qiNormalizeTransport(row.vref) ||
    !qiClean(row.lot) ||
    !qiClean(row.gs1lot) ||
    !qiClean(row.grower) ||
    !qiClean(row.variety)
  ) return;

  const key = getQILotKey(row);

  if (!qiLotProfiles.has(key)) {

    qiLotProfiles.set(key, {

      key,

      transport: qiNormalizeTransport(row.vref),
      po: qiClean(row.lot),
      lot: qiClean(row.gs1lot),
      grower: qiClean(row.grower),
      variety: qiClean(row.variety),

      rows: [],

      inboundSamples: new Map(),
      reinspectionSamples: new Map(),

      totalBoxes: 0,
      pallets: new Set(),

      storageDays: null

    });

  }

  const profile = qiLotProfiles.get(key);

  profile.rows.push(row);

  profile.totalBoxes += Number(row.boxes) || 0;

  if (row.pallet) {
    profile.pallets.add(qiClean(row.pallet));
  }

  if (Number.isFinite(row.qiStorageDays)) {

    profile.storageDays =
      profile.storageDays === null
        ? row.qiStorageDays
        : Math.max(
            profile.storageDays,
            row.qiStorageDays
          );

  }

  (row.qiInboundSamples || []).forEach(sample => {

    profile.inboundSamples.set(sample.id, sample);

  });

  (row.qiReinspectionSamples || []).forEach(sample => {

    profile.reinspectionSamples.set(sample.id, sample);

  });

});

// 🫘 Recover original inspection evidence

qiValidatedQCRows.forEach(sample => {

  const header = sample.qc_inspections || {};

  const type = header.inspection_type;

  if (
    type !== "Inbound" &&
    type !== "Reinspection"
  ) return;

  const sampleLot = qiClean(
    sample.lot_number ||
    header.receiving_entry ||
    header.lot_number
  );

  const samplePO = qiClean(header.po_number);

  const sampleTransport =
    qiNormalizeTransport(header.container);

  const sampleGrower = qiClean(sample.grower);
  const sampleVariety = qiClean(sample.variety);

  const sampleDate = getQISampleDate(sample);

  if (
    !sampleLot ||
    !sampleGrower ||
    !sampleVariety ||
    !/^\d{4}-\d{2}-\d{2}$/.test(sampleDate) ||
    sampleDate > qiToday
  ) return;

  const candidates = [...qiLotProfiles.values()]
    .filter(profile => {

      const matchesLot =
        sampleLot === profile.lot ||
        sampleLot === `${profile.po}-${profile.lot}`;

      const matchesPO =
  !samplePO ||
  samplePO === profile.po ||
  samplePO === `${profile.po}-${profile.lot}` ||
  (
    type === "Reinspection" &&
    samplePO === profile.lot
  );

      const matchesTransport =
        !sampleTransport ||
        sampleTransport === profile.transport;

      return (
        matchesLot &&
        matchesPO &&
        matchesTransport &&
        sampleGrower === profile.grower &&
        sampleVariety === profile.variety
      );

    });

  // Do not assign ambiguous evidence.

  if (candidates.length !== 1) return;

  const profile = candidates[0];

  const receivingDates = profile.rows
    .map(row =>
      String(row.receivingdate || "").slice(0, 10)
    )
    .filter(date =>
      /^\d{4}-\d{2}-\d{2}$/.test(date)
    )
    .sort();

  const receivingDate =
    receivingDates[receivingDates.length - 1];

  if (
    !receivingDate ||
    sampleDate < receivingDate
  ) return;

  if (type === "Inbound") {

  // Inbound requires verified shipment identity.

  const daysAfterReceipt =
    qiDaysBetween(receivingDate, sampleDate);

  if (
    !samplePO ||
    !sampleTransport ||
    !Number.isFinite(daysAfterReceipt) ||
    daysAfterReceipt < 0 ||
    daysAfterReceipt > 1
  ) return;

    profile.inboundSamples.set(sample.id, sample);

  }

  if (type === "Reinspection") {

    profile.reinspectionSamples.set(
      sample.id,
      sample
    );

  }

});

// 🫘 QI — LOT PROFILE FINALIZATION

qiLotProfiles.forEach(profile => {

  const inbound = resolveQISamples(
    [...profile.inboundSamples.values()]
  );

  const reinspection = resolveQISamples(
    [...profile.reinspectionSamples.values()]
  );

  profile.inboundProfile =
    getQIInspectionProfile(inbound);

  profile.reinspectionProfile =
    getQIInspectionProfile(reinspection);

  profile.lastReinspectionDate = reinspection
    .map(getQISampleDate)
    .filter(Boolean)
    .sort()
    .pop() || null;

  const latestReinspectionSamples =
    reinspection.filter(sample =>
      getQISampleDate(sample) ===
      profile.lastReinspectionDate
    );

  profile.latestReinspectionProfile =
    getQIInspectionProfile(
      latestReinspectionSamples
    );

  profile.currentProfile =
    latestReinspectionSamples.length
      ? profile.latestReinspectionProfile
      : profile.inboundProfile;

  profile.currentEvidenceSource =
    latestReinspectionSamples.length
      ? "Reinspection"
      : inbound.length
        ? "Inbound"
        : "No QC Evidence";

  profile.lastQCDate = [
    ...inbound,
    ...reinspection
  ]
    .map(getQISampleDate)
    .filter(Boolean)
    .sort()
    .pop() || null;

  profile.daysSinceLastQC =
    qiDaysBetween(profile.lastQCDate);

  profile.rows.forEach(row => {

    row.qiLotInboundProfile =
      profile.inboundProfile;

    row.qiLotReinspectionProfile =
      profile.reinspectionProfile;

    row.qiLotLatestReinspectionProfile =
      profile.latestReinspectionProfile;

    row.qiLotCurrentProfile =
      profile.currentProfile;

    row.qiLotEvidenceSource =
      profile.currentEvidenceSource;

    row.qiLotDaysSinceLastQC =
      profile.daysSinceLastQC;

  });

});

console.log(
  "🫘 QI — TEST LOT PROFILE",
  [...qiLotProfiles.values()]
    .filter(p => p.lot === "210888-01")
    .map(p => ({
      po: p.po,
      lot: p.lot,
      pallets: p.pallets.size,
      boxes: p.totalBoxes,
      inboundSamples: p.inboundSamples.size,
      reinspectionSamples: p.reinspectionSamples.size,
      lastReinspection: p.lastReinspectionDate,
      evidenceSource: p.currentEvidenceSource,
      inboundProfile: p.inboundProfile,
      latestReinspection: p.latestReinspectionProfile
    }))
);

console.log("🫘 QI — LOT INTELLIGENCE SUMMARY", {

  totalLots: qiLotProfiles.size,

  lotsWithInbound: [...qiLotProfiles.values()]
    .filter(p =>
      p.inboundProfile.totalSamples > 0
    ).length,

  lotsWithReinspection: [...qiLotProfiles.values()]
    .filter(p =>
      p.reinspectionProfile.totalSamples > 0
    ).length,

  lotsWithBoth: [...qiLotProfiles.values()]
    .filter(p =>
      p.inboundProfile.totalSamples > 0 &&
      p.reinspectionProfile.totalSamples > 0
    ).length,

  lotsWithPoorInbound: [...qiLotProfiles.values()]
    .filter(p =>
      p.inboundProfile.poorSamples > 0
    ).length,

  lotsWithPoorReinspection: [...qiLotProfiles.values()]
    .filter(p =>
      p.reinspectionProfile.poorSamples > 0
    ).length,

  lotsWithoutEvidence: [...qiLotProfiles.values()]
    .filter(p =>
      !p.inboundProfile.totalSamples &&
      !p.reinspectionProfile.totalSamples
    ).length

});

// 🫘 QI — LIVE INVENTORY RISK ASSOCIATION

const qiInventorySeverityRank = {
  None: 0,
  Review: 1,
  Warning: 2,
  High: 3,
  Critical: 4
};

rows.forEach(row => {

  row.qiRiskAlerts = [];
  row.qiRiskSeverity = "Not Evaluated";
  row.qiHasCommercialRisk = false;
  row.qiRiskEvaluatedSamples = 0;

  const sampleIds = [
    ...new Set(
      (row.qiCurrentSamples || [])
        .map(sample => sample.id)
        .filter(id => qiCanonicalSampleById.get(id) === id)
    )
  ];

  const results = sampleIds
    .map(id => qiUnifiedRiskBySample.get(id))
    .filter(Boolean);

  if (!results.length) return;

  row.qiRiskEvaluatedSamples = results.length;

  row.qiRiskAlerts = results.flatMap(
    result => result.alerts
  );

  row.qiHasCommercialRisk =
    results.some(result => result.hasRisk);

  row.qiRiskSeverity = results.reduce(
    (highest, result) =>
      qiInventorySeverityRank[result.severity] >
      qiInventorySeverityRank[highest]
        ? result.severity
        : highest,
    "None"
  );

});

console.log("🫘 QI — LIVE INVENTORY RISK", {

  totalInventoryRows: rows.length,

  evaluatedRows: rows.filter(
    r => r.qiRiskEvaluatedSamples > 0
  ).length,

  rowsWithRisk: rows.filter(
    r => r.qiHasCommercialRisk
  ).length,

  critical: rows.filter(
    r => r.qiRiskSeverity === "Critical"
  ).length,

  high: rows.filter(
    r => r.qiRiskSeverity === "High"
  ).length,

  warning: rows.filter(
    r => r.qiRiskSeverity === "Warning"
  ).length,

  review: rows.filter(
    r => r.qiRiskSeverity === "Review"
  ).length,

  noTriggeredRisk: rows.filter(
    r => r.qiRiskSeverity === "None"
  ).length,

  notEvaluated: rows.filter(
    r => r.qiRiskSeverity === "Not Evaluated"
  ).length

});

// 🫘 QI — COMMERCIAL RISK BY QC SCORE

const qiRiskByScore = new Map();

rows.filter(row =>
  row.qiHasCommercialRisk
).forEach(row => {

  const sample = (row.qiCurrentSamples || [])[0];

  const score = qiClean(sample?.qc_grade) || "Unknown";

  const key = JSON.stringify([
    score,
    row.qiRiskSeverity
  ]);

  if (!qiRiskByScore.has(key)) {

    qiRiskByScore.set(key, {
      score,
      severity: row.qiRiskSeverity,
      inventoryRows: 0
    });

  }

  qiRiskByScore.get(key).inventoryRows++;

});

console.log("🫘 QI — COMMERCIAL RISK BY QC SCORE", [
  ...qiRiskByScore.values()
]);

console.table([...qiRiskByScore.values()]);

// 🫘 QI — MAIN CONCERNS V2 FORMATTER

function formatQIRiskConcern(alert) {

  const value = Number(alert.value.toFixed(2));

  if (alert.name === "Decay") {

    if (Number.isFinite(alert.estimatedPct)) {

      const pct = alert.estimatedPct.toFixed(2);

      return `Decay (${value} berries, Est. ${pct}%)`;

    }

    return `Decay (${value} berries)`;

  }

  if (alert.name === "Combined Defects") {

    return `Combined Defects (${value}%)`;

  }

  if (alert.unit === "%") {

    return `${alert.name} (${value}%)`;

  }

  return `${alert.name} (${value} ${alert.unit})`;

}

// 🫘 QI — GROUP RISK AGGREGATION

function getQIGroupedRiskConcerns(alerts) {

  const grouped = new Map();

  alerts.forEach(alert => {

    const key = JSON.stringify([
      alert.name,
      alert.unit
    ]);

    if (!grouped.has(key)) {

      grouped.set(key, {
        name: alert.name,
        unit: alert.unit,
        min: alert.value,
        max: alert.value,
        estimatedValues: [],
      sampleIds: new Set(),
      severity: alert.severity,
      peakComponents: alert.components || []
      });

    }

    const group = grouped.get(key);

    if (alert.value > group.max) {
  group.peakComponents = alert.components || [];
  }

  group.min = Math.min(group.min, alert.value);
  group.max = Math.max(group.max, alert.value);

    group.sampleIds.add(alert.sampleId);

    if (Number.isFinite(alert.estimatedPct)) {
      group.estimatedValues.push(alert.estimatedPct);
    }

    if (
      qiInventorySeverityRank[alert.severity] >
      qiInventorySeverityRank[group.severity]
    ) {
      group.severity = alert.severity;
    }

  });

  return [...grouped.values()].map(group => ({

    name: group.name,
    unit: group.unit,
    min: group.min,
    max: group.max,
    severity: group.severity,
    peakComponents: group.peakComponents,

    affectedSamples: group.sampleIds.size,

    estimatedMin: group.estimatedValues.length
      ? Math.min(...group.estimatedValues)
      : null,

    estimatedMax: group.estimatedValues.length
      ? Math.max(...group.estimatedValues)
      : null

  }));

}

// 🫘 QI — RISK RANKING & RANGE FORMATTING

function formatQIRiskRange(min, max) {

  const low = Number(min.toFixed(2));
  const high = Number(max.toFixed(2));

  return low === high
    ? `${low}`
    : `${low}–${high}`;

}

function formatQIGroupedRiskConcern(group) {

  const range = formatQIRiskRange(
    group.min,
    group.max
  );

  if (group.name === "Decay") {

    if (
      Number.isFinite(group.estimatedMin) &&
      Number.isFinite(group.estimatedMax)
    ) {

      const pct = formatQIRiskRange(
        group.estimatedMin,
        group.estimatedMax
      );

      return `Decay (${range} berries; Est. ${pct}%)`;

    }

    return `Decay (${range} berries)`;

  }

if (group.name === "Combined Commercial Risk") {

  const components = (group.peakComponents || [])
    .map(defect => {

      const value = Number(defect.value.toFixed(2));

      const name = defect.estimated
        ? `Est. ${defect.name}`
        : defect.name;

      return `${name} ${value}%`;

    })
    .join(", ");

  return components
    ? `Combined Risk (${range}%; Peak: ${components})`
    : `Combined Risk (${range}%)`;

}

  if (group.unit === "%") {
    return `${group.name} (${range}%)`;
  }

  return `${group.name} (${range} ${group.unit})`;

}

function rankQIGroupedRiskConcerns(groups) {

  const priorities = [
    ...qiRiskConfig.GP.priorityDefects,
    "Combined Defects"
  ];

  const getPriority = name => {
    const index = priorities.indexOf(name);
    return index === -1 ? 999 : index;
  };

  return [...groups].sort((a, b) => {

    const severityDifference =
      qiInventorySeverityRank[b.severity] -
      qiInventorySeverityRank[a.severity];

    if (severityDifference !== 0)
      return severityDifference;

    const priorityDifference =
      getPriority(a.name) - getPriority(b.name);

    if (priorityDifference !== 0)
      return priorityDifference;

    return b.affectedSamples - a.affectedSamples;

  });

}

// 🫘 QI — OBSERVED COMMERCIAL DEFECTS

function getQIObservedCommercialDefects(sample) {

  const selectedDefects =
    qiRiskConfig.GP.combined.commercialDefects;

  return getQIValidatedDefects(sample)
    .filter(defect =>
      selectedDefects.includes(defect.name)
    )
    .map(defect => {

      return {
        ...defect,

        estimatedPct: defect.name === "Decay"
          ? getQIEstimatedDecay(sample)
          : null,

        severity: "None",

        riskType: "Observed"

      };

    });

}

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

// 🫘 QI — LOT COMMERCIAL FREQUENCY

function getQILotCommercialFrequency(samples = []) {

  const resolved = resolveQISamples(samples);

  const affectedSamples = new Set();
  const affectedPallets = new Set();
  const sampledPallets = new Set();

  const alerts = [];

  resolved.forEach(sample => {

    const pallet = qiClean(sample.pallet_number);

    if (pallet) {
      sampledPallets.add(pallet);
    }

    const risk = qiUnifiedRiskBySample.get(sample.id);

    if (!risk) return;

    const commercialAlerts = (risk.alerts || [])
      .filter(alert =>
        ["Critical", "High", "Warning"]
          .includes(alert.severity)
      );

    if (!commercialAlerts.length) return;

    affectedSamples.add(sample.id);

    if (pallet) {
      affectedPallets.add(pallet);
    }

    alerts.push(...commercialAlerts);

  });

  return {

    totalSamples: resolved.length,

    sampledPallets: sampledPallets.size,

    affectedSamples: affectedSamples.size,

    affectedPallets: affectedPallets.size,

    frequency: resolved.length
      ? Number((
          affectedSamples.size /
          resolved.length * 100
        ).toFixed(1))
      : null,

    alerts,

    hasCommercialRisk: affectedSamples.size > 0

  };

}

// 🫘 QI — COMMERCIAL FREQUENCY BY INSPECTION SOURCE

qiLotProfiles.forEach(profile => {

  const inbound = [
    ...profile.inboundSamples.values()
  ];

  const reinspection = [
    ...profile.reinspectionSamples.values()
  ];

  const latestReinspection = reinspection.filter(
    sample =>
      getQISampleDate(sample) ===
      profile.lastReinspectionDate
  );

  profile.inboundCommercialFrequency =
    getQILotCommercialFrequency(inbound);

  profile.reinspectionCommercialFrequency =
    getQILotCommercialFrequency(reinspection);

  profile.latestCommercialFrequency =
    getQILotCommercialFrequency(
      latestReinspection
    );

  profile.rows.forEach(row => {

    row.qiLotInboundRisk =
      profile.inboundCommercialFrequency;

    row.qiLotReinspectionRisk =
      profile.reinspectionCommercialFrequency;

    row.qiLotLatestRisk =
      profile.latestCommercialFrequency;

  });

});

// 🫘 QI — LOT COMMERCIAL DISTRIBUTION

qiLotProfiles.forEach(profile => {

  const inbound =
    profile.inboundCommercialFrequency;

  const latest =
    profile.latestCommercialFrequency;

  profile.commercialDistribution = {

    inboundAffectedSamples:
      inbound.affectedSamples,

    inboundTotalSamples:
      inbound.totalSamples,

    inboundAffectedPallets:
      inbound.affectedPallets,

    latestAffectedSamples:
      latest.affectedSamples,

    latestTotalSamples:
      latest.totalSamples,

    latestAffectedPallets:
      latest.affectedPallets,

    recurringInbound:
      inbound.affectedPallets >= 2,

    recurringReinspection:
      latest.affectedPallets >= 2,

    observedInBoth:
      inbound.hasCommercialRisk &&
      latest.hasCommercialRisk

  };

  profile.rows.forEach(row => {

    row.qiLotCommercialDistribution =
      profile.commercialDistribution;

  });

});

console.log("🫘 QI — LOT COMMERCIAL DISTRIBUTION", {

  totalLots: qiLotProfiles.size,

  lotsWithInboundRisk:
    [...qiLotProfiles.values()].filter(p =>
      p.inboundCommercialFrequency.hasCommercialRisk
    ).length,

  lotsWithRecurringInboundRisk:
    [...qiLotProfiles.values()].filter(p =>
      p.commercialDistribution.recurringInbound
    ).length,

  lotsWithReinspectionRisk:
    [...qiLotProfiles.values()].filter(p =>
      p.reinspectionCommercialFrequency.hasCommercialRisk
    ).length,

  lotsWithRecurringRecentRisk:
    [...qiLotProfiles.values()].filter(p =>
      p.commercialDistribution.recurringReinspection
    ).length

});

// 🫘 QI — EXECUTIVE PRIORITY CONFIGURATION

const qiExecutiveConfig = {

  GP: {

    fairRotationDays: 15,

    rotationDays: 21,

    maturityBrix: 15

  }

};

// 🫘 QI — PRODUCT REINSPECTION EVIDENCE

function qiNormalizeProductPack(pack, size) {

  const normalizedPack = qiClean(pack);
  const normalizedSize = qiClean(size);

  const suffix = `-${normalizedSize}`;

  return normalizedSize &&
    normalizedPack.endsWith(suffix)
      ? normalizedPack.slice(0, -suffix.length)
      : normalizedPack;

}

function getQIProductLatestReinspectionSamples(
  profile,
  size,
  pack
) {

  if (!profile) return [];

  const productSize = qiClean(size);
  const productPack = qiNormalizeProductPack(pack, size);

  if (!productSize) return [];

  const matches = resolveQISamples(
    [...profile.reinspectionSamples.values()]
  ).filter(sample => {

    const sampleSize = qiClean(sample.size);

    const samplePack = qiNormalizeProductPack(
      sample.pack_style,
      sample.size
    );

    return (
      sampleSize === productSize &&
      (
        !samplePack ||
        !productPack ||
        samplePack === productPack
      )
    );

  });

  const latestDate = matches
    .map(getQISampleDate)
    .filter(Boolean)
    .sort()
    .pop();

  return matches.filter(sample =>
    latestDate &&
    getQISampleDate(sample) === latestDate
  );

}

// 🫘 QI — EXECUTIVE PRIORITY ENGINE

rows.forEach(row => {

  row.qiExecutivePriority = null;
  row.qiExecutiveReasons = [];

  const inbound = row.qiInboundCondition;
  const current = row.qiCurrentCondition;
  const reinspection = row.qiReinspectionCondition;

  const config =
    qiExecutiveConfig[qiClean(row.commodity)];

  if (!config) return;

  const storageDays = row.qiStorageDays;

  const extendedStorage =
  Number.isFinite(storageDays) &&
  (
    (
      current === 3 &&
      storageDays >= config.fairRotationDays
    ) ||
    (
      current !== null &&
      storageDays >= config.rotationDays
    )
  );

// P1 — Condition 4 on latest lot reinspection (reference)

const productReinspectionSamples =
  getQIProductLatestReinspectionSamples(
    qiLotProfiles.get(getQILotKey(row)),
    row.size,
    row.package
  );

if (
  current !== 4 &&
  productReinspectionSamples.some(sample =>
    qiGetCondition(sample.qc_grade) === 4
  )
) {

  row.qiExecutivePriority = "P1";

  row.qiExecutiveReasons.push(
    "Condition 4 on Reinspection (Lot Reference)"
  );

  if (extendedStorage) {
    row.qiExecutiveReasons.push("Extended Storage");
  }

  return;

}

  // P1 — Critical Condition

  if (current === 4) {

    row.qiExecutivePriority = "P1";

    if (inbound === 4 && reinspection === 4) {

      row.qiExecutiveReasons.push(
        "Persistent Poor Condition"
      );

    } else if (
      inbound !== null &&
      inbound < 4 &&
      reinspection === 4
    ) {

      row.qiExecutiveReasons.push(
        "Condition 4 Observed on Reinspection"
      );

    } else {

      row.qiExecutiveReasons.push(
        "Condition 4"
      );

    }

    if (extendedStorage) {

      row.qiExecutiveReasons.push(
        "Extended Storage"
      );

    }

    return;

  }

  // Previous Condition 4 remains relevant.
  // Lower severity does not establish recovery.

  if (inbound === 4) {

    row.qiExecutivePriority = "P2";

    row.qiExecutiveReasons.push(
      "Previous Condition 4"
    );

  }

  // P2 — Priority Rotation

  if (
    current === 3 &&
    (
      row.qiRiskSeverity === "Critical" ||
      row.qiRiskSeverity === "High" ||
      row.qiRiskSeverity === "Warning"
    ) &&
    !(
      row.reinspectionScore &&
      !row.qiReinspectionSamples?.length
    )
  ) {

    row.qiExecutivePriority = "P2";

    row.qiExecutiveReasons.push(
      "Commercial Defects"
    );

  }

// P2 — Representative commercial defects by product

const presentationProfile =
  qiLotProfiles.get(getQILotKey(row));

const presentationInboundSamples = resolveQISamples(
  [...(presentationProfile?.inboundSamples?.values() || [])]
).filter(sample => {

  const sampleSize = qiClean(sample.size);
  const productSize = qiClean(row.size);

  const samplePack = qiNormalizeProductPack(
    sample.pack_style,
    sample.size
  );

  const productPack = qiNormalizeProductPack(
    row.package,
    row.size
  );

  return (
    productSize &&
    sampleSize === productSize &&
    (
      !samplePack ||
      !productPack ||
      samplePack === productPack
    )
  );

});

const presentationRisk =
  getQILotCommercialFrequency(
    productReinspectionSamples.length
      ? productReinspectionSamples
      : presentationInboundSamples
  );

const presentationFair =
  current === 3 ||
  productReinspectionSamples.some(sample =>
    qiGetCondition(sample.qc_grade) === 3
  );

if (
  presentationFair &&
  presentationRisk.affectedPallets >= 2
) {

  row.qiExecutivePriority = "P2";

  row.qiExecutiveReasons.push(
    "Recurring Commercial Defects"
  );

}

  // Storage age is a rotation criterion,
  // not evidence of deterioration.

  if (
    extendedStorage &&
    current !== null
  ) {

    row.qiExecutivePriority = "P2";

    row.qiExecutiveReasons.push(
      "Extended Storage"
    );

  }

});

// 🫘 QI — EXECUTIVE CONCERNS ENGINE

function getQIExecutiveConcerns(
  samples = [],
  includeObserved = false
) {

  const resolved = resolveQISamples(samples);
  const totalSamples = resolved.length;

  if (!totalSamples) return [];

  let alerts = resolved.flatMap(sample => {

    const risk =
      qiUnifiedRiskBySample.get(sample.id);

    return (risk?.alerts || []).filter(alert =>
      alert.riskType !== "Combined" &&
      alert.severity !== "None"
    );

  });

  const usingObservedDefects =
    includeObserved && !alerts.length;

  if (usingObservedDefects) {

    alerts = resolved.flatMap(sample =>
      getQIObservedCommercialDefects(sample)
    );

  }

  let concerns = rankQIGroupedRiskConcerns(
    getQIGroupedRiskConcerns(alerts)
  );

  if (usingObservedDefects) {

    concerns = concerns.slice(0, 3);

  }

  return concerns.map(concern => {

    const range = formatQIRiskRange(
      concern.min,
      concern.max
    );

    let defectText;

    if (concern.unit === "%") {

      defectText = `${concern.name} ${range}%`;

    } else if (concern.name === "Decay") {

      defectText = `Decay ${range} U`;

    } else {

      defectText =
        `${concern.name} ${range} ${concern.unit}`;

    }

    return `${defectText} ` +
      `(${concern.affectedSamples}/${totalSamples} samples)`;

  });

}

// 🫘 QI — EXECUTIVE ROTATION ORDER

function compareQIExecutivePriority(a, b) {

  const priorityRank = {
    P1: 1,
    P2: 2
  };

  const priorityDifference =
    (priorityRank[a.qiExecutivePriority] || 99) -
    (priorityRank[b.qiExecutivePriority] || 99);

  if (priorityDifference !== 0) {
    return priorityDifference;
  }

  return (
    (b.qiStorageDays ?? -1) -
    (a.qiStorageDays ?? -1)
  );

}

console.log("🫘 QI — BETAS TEST",
  rows
    .filter(r => String(r.gs1lot).trim() === "212145-01")
    .map(r => ({
      pallet: r.pallet,
      po: r.lot,
      inbound: r.qcScore,
      reinspection: r.reinspectionScore,
      condition: r.qiCurrentCondition,
      days: r.qiStorageDays,
      risk: r.qiRiskSeverity,
      inboundSamples: r.qiInboundSamples?.length || 0,
      reinspectionSamples: r.qiReinspectionSamples?.length || 0,
      referenceSamples: r.qiReferenceSamples?.length || 0,
      lotInbound: r.qiLotInboundProfile?.totalSamples || 0,
      lotReinspection: r.qiLotReinspectionProfile?.totalSamples || 0,
      priority: r.qiExecutivePriority,
      reasons: (r.qiExecutiveReasons || []).join(", ")
    }))
);

const qiExecutivePriorityRows = rows
  .filter(row =>
    ["P1", "P2"].includes(
      row.qiExecutivePriority
    )
  )
  .sort(compareQIExecutivePriority);

console.log("🫘 QI — STORAGE ROTATION SUMMARY", {

  priorityRows:
    qiExecutivePriorityRows.length,

  agingRows:
    qiExecutivePriorityRows.filter(row =>
      row.qiExecutiveReasons.includes(
        "Extended Storage"
      )
    ).length,

  agingOnlyRows:
    qiExecutivePriorityRows.filter(row =>
      row.qiExecutivePriority === "P2" &&
      row.qiExecutiveReasons.length === 1 &&
      row.qiExecutiveReasons[0] ===
        "Extended Storage"
    ).length,

  agingOnlyBoxes:
    qiExecutivePriorityRows.filter(row =>
      row.qiExecutivePriority === "P2" &&
      row.qiExecutiveReasons.length === 1 &&
      row.qiExecutiveReasons[0] ===
        "Extended Storage"
    ).reduce(
      (sum, row) =>
        sum + (Number(row.boxes) || 0),
      0
    )

});

// 🫘 QI — MATURITY ANALYSIS ENGINE

function getQIBrixProfile(samples = [], threshold = 15) {

  const resolved = resolveQISamples(samples);

  const validSamples = resolved.filter(sample => {

    if (
      sample.brix === null ||
      sample.brix === undefined ||
      String(sample.brix).trim() === ""
    ) return false;

    const value = Number(sample.brix);

    return Number.isFinite(value) &&
      value > 0 &&
      value <= 40;

  });

  const readings = validSamples.map(
    sample => Number(sample.brix)
  );

  const belowThreshold = readings.filter(
    value => value < threshold
  );

  return {

    totalSamples: resolved.length,

    validReadings: readings.length,

    readings,

    min: readings.length
      ? Math.min(...readings)
      : null,

    max: readings.length
      ? Math.max(...readings)
      : null,

    average: readings.length
      ? Number((
          readings.reduce(
            (sum, value) => sum + value,
            0
          ) / readings.length
        ).toFixed(2))
      : null,

    belowThreshold:
      belowThreshold.length,

    belowFrequency: readings.length
      ? Number((
          belowThreshold.length /
          readings.length * 100
        ).toFixed(1))
      : null,

    qualityCSamples: resolved.filter(sample =>
      /^C[1-4]$/.test(qiClean(sample.qc_grade))
    ).length

  };

}


// 🫘 QI — MATURITY PROFILE BY LOT

const qiMaturityLots = [];

qiLotProfiles.forEach(profile => {

  const threshold =
    qiExecutiveConfig.GP.maturityBrix;

  const inbound = [
    ...profile.inboundSamples.values()
  ];

  const reinspection = [
    ...profile.reinspectionSamples.values()
  ];

  const latestReinspection = reinspection.filter(
    sample =>
      getQISampleDate(sample) ===
      profile.lastReinspectionDate
  );

  profile.inboundBrix =
    getQIBrixProfile(inbound, threshold);

  profile.reinspectionBrix =
    getQIBrixProfile(
      latestReinspection,
      threshold
    );

  const qualityCRows = profile.rows.filter(row =>

    /^C[1-4]$/.test(qiClean(row.qcScore)) ||

    /^C[1-4]$/.test(
      qiClean(row.reinspectionScore)
    )

  );

  const hasQualityC =

    qualityCRows.length > 0 ||

    profile.inboundBrix.qualityCSamples > 0 ||

    profile.reinspectionBrix.qualityCSamples > 0;

  const hasLowBrix =

    profile.inboundBrix.belowThreshold > 0 ||

    profile.reinspectionBrix.belowThreshold > 0;

  profile.hasMaturityConcern =
    hasQualityC && hasLowBrix;

    // 🫘 QI — MATURITY SEVERITY

profile.maturitySeverity = "Not Applicable";

if (profile.hasMaturityConcern) {

  const brixProfile =
    profile.reinspectionBrix.validReadings > 0
      ? profile.reinspectionBrix
      : profile.inboundBrix;

  if (
    brixProfile.average !== null &&
    brixProfile.average < threshold
  ) {

    profile.maturitySeverity =
      "Low Maturity";

  } else if (
    brixProfile.belowFrequency !== null &&
    brixProfile.belowFrequency >= 50
  ) {

    profile.maturitySeverity =
      "Inconsistent Maturity";

  } else if (
    brixProfile.belowThreshold > 0
  ) {

    profile.maturitySeverity =
      "Isolated Low Brix";

  } else {

    profile.maturitySeverity =
      "Historical Low Brix";

  }

}

  profile.rows.forEach(row => {

    row.qiMaturityConcern =
      profile.hasMaturityConcern;

    row.qiInboundBrix =
      profile.inboundBrix;

    row.qiReinspectionBrix =
      profile.reinspectionBrix;

  });

  if (!profile.hasMaturityConcern) return;

  qiMaturityLots.push({

    key: profile.key,

      maturitySeverity: profile.maturitySeverity,

  executiveEligible: [
    "Low Maturity",
    "Inconsistent Maturity"
  ].includes(profile.maturitySeverity),

    grower: profile.grower,

    variety: profile.variety,

    po: profile.po,

    lot: profile.lot,

    storageDays: profile.storageDays,

    boxes: profile.totalBoxes,

    pallets: profile.pallets.size,

    inboundBrix: profile.inboundBrix,

    reinspectionBrix: profile.reinspectionBrix,

    threshold

  });

});

qiMaturityLots.sort((a, b) =>

  (a.inboundBrix.average ?? Infinity) -
  (b.inboundBrix.average ?? Infinity)

);


// 🫘 QI — MATURITY VALIDATION

console.log("🫘 QI — MATURITY SUMMARY", {

  maturityLots: qiMaturityLots.length,

  totalBoxes: qiMaturityLots.reduce(
    (sum, lot) => sum + lot.boxes,
    0
  ),

  lotsWithInboundBrix: qiMaturityLots.filter(
    lot => lot.inboundBrix.validReadings > 0
  ).length,

  lotsWithReinspectionBrix: qiMaturityLots.filter(
    lot => lot.reinspectionBrix.validReadings > 0
  ).length,

  lotsBelow15Average: qiMaturityLots.filter(
    lot =>
      lot.inboundBrix.average !== null &&
      lot.inboundBrix.average < 15
  ).length

});

console.table(

  qiMaturityLots.map(lot => ({

    grower: lot.grower,

    variety: lot.variety,

    lot: lot.lot,

    boxes: lot.boxes,

    days: lot.storageDays,

    minBrix: lot.inboundBrix.min,

    maxBrix: lot.inboundBrix.max,

    avgBrix: lot.inboundBrix.average,

    belowThreshold:
      `${lot.inboundBrix.belowThreshold}/` +
      `${lot.inboundBrix.validReadings}`,

    reinspectionAvg:
      lot.reinspectionBrix.average

  }))

);

// 🫘 QI — MATURITY SEVERITY VALIDATION

console.table(

  [
    "Low Maturity",
    "Inconsistent Maturity",
    "Isolated Low Brix",
    "Historical Low Brix"

  ].map(severity => {

    const selected = qiMaturityLots.filter(
      lot => lot.maturitySeverity === severity
    );

    return {

      severity,

      lots: selected.length,

      boxes: selected.reduce(
        (sum, lot) => sum + lot.boxes,
        0
      )

    };

  })

);

// 🫘 QI — MATURITY EXECUTIVE SUMMARY

const qiMaturityGroups = new Map();

qiMaturityLots.forEach(lot => {

  const key = JSON.stringify([
    lot.grower,
    lot.variety
  ]);

  if (!qiMaturityGroups.has(key)) {

    qiMaturityGroups.set(key, {

      grower: lot.grower,

      variety: lot.variety,

      lots: 0,

      boxes: 0,

      inboundReadings: [],

      reinspectionReadings: []

    });

  }

  const group = qiMaturityGroups.get(key);

  group.lots++;

  group.boxes += lot.boxes;

  group.inboundReadings.push(
    ...lot.inboundBrix.readings
  );

  group.reinspectionReadings.push(
    ...lot.reinspectionBrix.readings
  );

});


const qiMaturityExecutiveSummary = [

  ...qiMaturityGroups.values()

].map(group => {

  const readings = group.inboundReadings;

  return {

    grower: group.grower,

    variety: group.variety,

    lots: group.lots,

    boxes: group.boxes,

    minBrix: readings.length
      ? Math.min(...readings)
      : null,

    maxBrix: readings.length
      ? Math.max(...readings)
      : null,

    avgBrix: readings.length
      ? Number((
          readings.reduce(
            (sum, value) => sum + value,
            0
          ) / readings.length
        ).toFixed(2))
      : null,

    readings: readings.length

  };

}).sort((a, b) => b.boxes - a.boxes);


console.log("🫘 QI — MATURITY EXECUTIVE SUMMARY");

console.table(qiMaturityExecutiveSummary);

// 🫘 QI — EXECUTIVE PRIORITY VALIDATION

console.log("🫘 QI — EXECUTIVE PRIORITY ENGINE");

console.table(

  ["P1", "P2"].map(priority => {

    const selected = rows.filter(row =>
      row.qiExecutivePriority === priority
    );

    return {

      priority,

      lots: new Set(
        selected.map(getQILotKey)
      ).size,

      pallets: new Set(
        selected.map(row =>
          qiClean(row.pallet)
        ).filter(Boolean)
      ).size,

      boxes: selected.reduce(
        (sum, row) =>
          sum + (Number(row.boxes) || 0),
        0
      )

    };

  })

);

// 🫘 QI — EXECUTIVE REPORT GROUPING

function getQIExecutiveDisplayReasons(group) {

  return [...group.reasons].filter(reason =>
    ![
      "Recurring Commercial Defects",
      "Commercial Defects"
    ].includes(reason)
  );

}

function buildQIExecutiveGroups(priority) {

  const groups = new Map();

  qiExecutivePriorityRows
    .filter(row => row.qiExecutivePriority === priority)
    .forEach(row => {

      const key = JSON.stringify([
        getQILotKey(row),
        qiClean(row.location),
        qiClean(row.size),
        qiClean(row.package)
      ]);

      if (!groups.has(key)) {

        groups.set(key, {

          key,
          priority,

          location: row.location,
          grower: row.grower,
          variety: row.variety,
          po: row.lot,
          lot: row.gs1lot,
          size: row.size,
          package: row.package,

          boxes: 0,
          grossBoxes: 0,
          adjustments: 0,

          pallets: new Set(),
          scores: new Set(),

inboundScores: new Set(),
reinspectionScores: new Set(),
conditionHistory: new Set(),

reasons: new Set(),

          storageDays: null,

          inboundSamples: [],
          reinspectionSamples: [],

          lotProfile: qiLotProfiles.get(
            getQILotKey(row)
          )

        });

      }

      const group = groups.get(key);

      group.boxes += Number(row.boxes) || 0;

      group.grossBoxes += Number(
        row.qiGrossBoxes ?? row.boxes
      ) || 0;

      group.adjustments +=
        Number(row.qiBoxAdjustments) || 0;

      if (row.pallet) {
        group.pallets.add(qiClean(row.pallet));
      }

      const score =
        row.reinspectionScore || row.qcScore;

      if (score) {
        group.scores.add(score);
      }

      if (row.qcScore) {

  group.inboundScores.add(
    qiClean(row.qcScore)
  );

}

if (row.reinspectionScore) {

  group.reinspectionScores.add(
    qiClean(row.reinspectionScore)
  );

}

if (
  row.qiInboundCondition !== null &&
  row.qiReinspectionCondition !== null &&
  row.qiConditionHistory
) {

  group.conditionHistory.add(
    row.qiConditionHistory
  );

}

      (row.qiExecutiveReasons || [])
        .forEach(reason =>
          group.reasons.add(reason)
        );

      if (Number.isFinite(row.qiStorageDays)) {

        group.storageDays =
          group.storageDays === null
            ? row.qiStorageDays
            : Math.max(
                group.storageDays,
                row.qiStorageDays
              );

      }

      group.inboundSamples.push(
        ...(row.qiInboundSamples || [])
      );

      group.reinspectionSamples.push(
        ...(row.qiReinspectionSamples || [])
      );

    });

  return [...groups.values()].map(group => {

    const inbound = resolveQISamples(
      group.inboundSamples
    );

    const reinspection = resolveQISamples(
      group.reinspectionSamples
    );

    const latestDate = reinspection
      .map(getQISampleDate)
      .filter(Boolean)
      .sort()
      .pop();

    const latestReinspection = reinspection.filter(
      sample => getQISampleDate(sample) === latestDate
    );

    group.inboundConcerns =
      getQIExecutiveConcerns(inbound);

    group.reinspectionConcerns =
      getQIExecutiveConcerns(latestReinspection);
// 🫘 QI — LATEST LOT REINSPECTION REFERENCE

const lotReinspectionSamples =
  getQIProductLatestReinspectionSamples(
    group.lotProfile,
    group.size,
    group.package
  );

const lotReinspectionDate = lotReinspectionSamples
  .map(getQISampleDate)
  .filter(Boolean)
  .sort()
  .pop() || null;

const directReinspectionIds = new Set(
  latestReinspection.map(sample => sample.id)
);

const hasAdditionalLotEvidence =
  lotReinspectionSamples.some(sample =>
    !directReinspectionIds.has(sample.id)
  );

const lotReferenceSamples =
  hasAdditionalLotEvidence
    ? lotReinspectionSamples
    : [];

group.lotReferenceReinspectionDate =
  lotReferenceSamples.length
    ? lotReinspectionDate
    : null;

group.lotReferenceReinspectionScores = new Set(
  lotReferenceSamples
    .map(sample => qiClean(sample.qc_grade))
    .filter(score => /^[A-D][1-4]$/.test(score))
);

group.lotReferenceReinspectionConcerns =
  getQIExecutiveConcerns(lotReferenceSamples);
    group.referenceConcerns = [];
group.executiveConcernStatus = "";

const productInboundSamples = resolveQISamples(
  [...(group.lotProfile?.inboundSamples?.values() || [])]
).filter(sample => {

  const sameSize =
    qiClean(sample.size) === qiClean(group.size);

  const samplePack = qiNormalizeProductPack(
    sample.pack_style,
    sample.size
  );

  const groupPack = qiNormalizeProductPack(
    group.package,
    group.size
  );

  return (
    qiClean(group.size) &&
    sameSize &&
    (
      !samplePack ||
      !groupPack ||
      samplePack === groupPack
    )
  );

});

// 🫘 QI — INBOUND CRITICAL LOT REFERENCE

const directInboundIds = new Set(
  inbound.map(sample => sample.id)
);

const criticalInboundReferences = productInboundSamples.filter(
  sample => {

    const score = qiClean(sample.qc_grade);

    const samplePack = qiNormalizeProductPack(
      sample.pack_style,
      sample.size
    );

    const groupPack = qiNormalizeProductPack(
      group.package,
      group.size
    );

    return (
      /^[A-D]4$/.test(score) &&
      !directInboundIds.has(sample.id) &&
      samplePack &&
      groupPack &&
      samplePack === groupPack
    );

  }
);

group.lotReferenceInboundDate = criticalInboundReferences
  .map(getQISampleDate)
  .filter(Boolean)
  .sort()
  .pop() || null;

group.lotReferenceInboundScores = new Set(
  productInboundSamples
    .filter(sample =>
      group.lotReferenceInboundDate &&
      getQISampleDate(sample) === group.lotReferenceInboundDate
    )
    .map(sample => qiClean(sample.qc_grade))
    .filter(score => /^[A-D][1-4]$/.test(score))
);

if (
  !inbound.length &&
  !reinspection.length &&
  !lotReinspectionSamples.length
) {

  group.referenceConcerns =
    getQIExecutiveConcerns(productInboundSamples)
      .map(concern => `Inbound: ${concern}`);

}

const hasReportedConcerns = [
  ...group.inboundConcerns,
  ...group.reinspectionConcerns,
  ...group.lotReferenceReinspectionConcerns,
  ...group.referenceConcerns
].length > 0;

if (!hasReportedConcerns) {

  if (lotReferenceSamples.length) {

    group.lotReferenceReinspectionConcerns =
      getQIExecutiveConcerns(
        lotReferenceSamples,
        true
      );

  } else if (latestReinspection.length) {

    group.reinspectionConcerns =
      getQIExecutiveConcerns(
        latestReinspection,
        true
      );

  } else if (inbound.length) {

    group.inboundConcerns =
      getQIExecutiveConcerns(
        inbound,
        true
      );

  } else if (productInboundSamples.length) {

    group.referenceConcerns =
      getQIExecutiveConcerns(
        productInboundSamples,
        true
      ).map(concern => `Inbound: ${concern}`);

  }

}

const finalConcerns = [
  ...group.inboundConcerns,
  ...group.reinspectionConcerns,
  ...group.lotReferenceReinspectionConcerns,
  ...group.referenceConcerns
];

if (!finalConcerns.length) {

  const hasEvidence =
    inbound.length ||
    reinspection.length ||
    lotReinspectionSamples.length ||
    productInboundSamples.length;

  group.executiveConcernStatus = hasEvidence
    ? "No reportable commercial defects in available QC"
    : "No detailed QC evidence available";

}

    return group;

  }).sort((a, b) =>

    (b.storageDays ?? -1) -
    (a.storageDays ?? -1) ||

    b.boxes - a.boxes

  );

}

const qiExecutiveP1 =
  buildQIExecutiveGroups("P1");

const qiExecutiveP2 =
  buildQIExecutiveGroups("P2");

const qiExecutiveP3 =
  qiMaturityLots.filter(
    lot => lot.executiveEligible
  );

// 🫘 QI — EXECUTIVE SELECTION ENGINE

const qiExecutiveExcludedItems = new Set();

function getQIExecutiveSelectionKey(type, item) {

  return JSON.stringify([
    type,
    item.key
  ]);

}

function isQIExecutiveIncluded(type, item) {

  const key = getQIExecutiveSelectionKey(
    type,
    item
  );

  return !qiExecutiveExcludedItems.has(key);

}

function getQIExecutiveSelectedGroups(priority) {

  const groups =
    priority === "P1"
      ? qiExecutiveP1
      : priority === "P2"
        ? qiExecutiveP2
        : priority === "P3"
          ? qiExecutiveP3
          : [];

  const type =
    priority === "P3"
      ? "maturity"
      : "condition";

  return groups.filter(item =>
    isQIExecutiveIncluded(type, item)
  );

}

// 🫘 QI — EXECUTIVE SELECTION CHECKBOX

function renderQIExecutiveCheckbox(type, item) {

  const key = getQIExecutiveSelectionKey(
    type,
    item
  );

  return `

    <input
      type="checkbox"
      class="qiExecutiveInclude"
      data-key="${escapeHtml(key)}"
      ${isQIExecutiveIncluded(type, item) ? "checked" : ""}
      aria-label="Include in executive report"
      title="Include in executive report"
      style="
        width:17px;
        height:17px;
        accent-color:#0f172a;
        cursor:pointer;
        vertical-align:middle;
      "
    >

  `;

}

// 🫘 QI — EXECUTIVE SELECTION COUNTERS

function updateQIExecutiveSelectionCounters() {

  ["P1", "P2", "P3"].forEach(priority => {

    const allGroups =
      priority === "P1"
        ? qiExecutiveP1
        : priority === "P2"
          ? qiExecutiveP2
          : qiExecutiveP3;

    const selectedGroups =
      getQIExecutiveSelectedGroups(priority);

    const selectedBoxes = selectedGroups.reduce(
      (sum, item) =>
        sum + (Number(item.boxes) || 0),
      0
    );

    const counter = document.getElementById(
      `qiSelectedCounter${priority}`
    );

    if (!counter) return;

    const allSelected =
      selectedGroups.length === allGroups.length;

    const unit =
      priority === "P3" ? "lots" : "groups";

    counter.innerHTML = `

      <div style="
        font-size:15px;
        font-weight:700;
        color:${allSelected ? "#166534" : "#b45309"};
      ">

        ${qiFormatNumber(selectedBoxes)} selected boxes

      </div>

      <div style="
        font-size:11px;
        color:#64748b;
        margin-top:4px;
      ">

        ${selectedGroups.length}/${allGroups.length}
        ${unit} included

      </div>

    `;

  });

}

// 🫘 QI — RESET EXECUTIVE SELECTION

function resetQIExecutiveSelection() {

  qiExecutiveExcludedItems.clear();

  document
    .querySelectorAll(
      "#qiExecutiveView .qiExecutiveInclude"
    )
    .forEach(checkbox => {

      checkbox.checked = true;

      checkbox.closest("tr")?.classList.remove(
        "qiExecutiveExcluded"
      );

    });

  updateQIExecutiveSelectionCounters();

}

// 🫘 QI — EXECUTIVE SELECTION INTERACTION

function bindQIExecutiveSelection() {

  document
    .querySelectorAll("#qiExecutiveView .qiExecutiveInclude")
    .forEach(checkbox => {

      const key = checkbox.dataset.key;
      const row = checkbox.closest("tr");

      function updateSelection() {

        if (checkbox.checked) {

          qiExecutiveExcludedItems.delete(key);

        } else {

          qiExecutiveExcludedItems.add(key);

        }

        row?.classList.toggle(
          "qiExecutiveExcluded",
          !checkbox.checked
        );

      }

      checkbox.checked =
        !qiExecutiveExcludedItems.has(key);

      updateSelection();

      checkbox.onchange = () => {

  updateSelection();

  updateQIExecutiveSelectionCounters();

        console.log("🫘 QI — EXECUTIVE SELECTION", {

          excludedItems:
            qiExecutiveExcludedItems.size,

          selectedP1:
            getQIExecutiveSelectedGroups("P1").length,

          selectedP2:
            getQIExecutiveSelectedGroups("P2").length,

          selectedP3:
            getQIExecutiveSelectedGroups("P3").length

        });

      };

    });

}

// 🫘 QI — EXECUTIVE RECOMMENDATIONS

const qiExecutiveRecommendationKey =
  "qcHubExecutiveRecommendationsV1";

const qiExecutiveRecommendationOptions = [

  "Pending Evaluation",
  "Push Item",
  "Priority Movement",
  "Easy Landing",
  "Reinspection",
  "Repack",
  "Consignment",
  "Disposal"

];

let qiExecutiveRecommendations = {};

try {

  qiExecutiveRecommendations = JSON.parse(

    localStorage.getItem(
      qiExecutiveRecommendationKey
    ) || "{}"

  ) || {};

} catch (error) {

  console.warn(
    "Executive recommendations recovery error:",
    error
  );

}


function getQIExecutiveRecommendation(key) {

  const saved =
    qiExecutiveRecommendations[key];

  return qiExecutiveRecommendationOptions.includes(saved)
    ? saved
    : "Pending Evaluation";

}


function renderQIRecommendationSelect(key) {

  return `

    <select
      class="qiExecutiveRecommendation"
      data-key="${escapeHtml(key)}"
      style="
        min-width:160px;
        padding:8px;
        border:1px solid #cbd5e1;
        border-radius:8px;
        background:white;
        font-size:12px;
        cursor:pointer;
      "
    >

      ${qiExecutiveRecommendationOptions.map(option => `

        <option

          value="${escapeHtml(option)}"

          ${
            getQIExecutiveRecommendation(key) === option
              ? "selected"
              : ""
          }

        >

          ${escapeHtml(option)}

        </option>

      `).join("")}

    </select>

  `;

}


function bindQIExecutiveRecommendations() {

  const dashboard = document.getElementById(
    "qiExecutiveView"
  );

  if (!dashboard) return;

  dashboard.querySelectorAll(
    ".qiExecutiveRecommendation"
  ).forEach(select => {

    select.onchange = () => {

      const key = select.dataset.key;
      const value = select.value;

      if (
        !qiExecutiveRecommendationOptions.includes(value)
      ) return;

      qiExecutiveRecommendations[key] = value;

      try {

        localStorage.setItem(

          qiExecutiveRecommendationKey,

          JSON.stringify(
            qiExecutiveRecommendations
          )

        );

      } catch (error) {

        console.error(
          "Executive recommendation save error:",
          error
        );

        alert(
          "Recommendation could not be saved."
        );

      }

    };

  });

}

// 🫘 QI — EXECUTIVE REPORT RENDERER

const qiFormatNumber = value =>
  Number(value || 0).toLocaleString("en-US");


function renderQIExecutiveSection(
  groups,
  title,
  description,
  color
) {

  const totalBoxes = groups.reduce(
    (sum, group) => sum + group.boxes,
    0
  );

  const totalPallets = new Set(
    groups.flatMap(group => [...group.pallets])
  ).size;

  return `

    <div style="
      margin-top:28px;
      border:1px solid #e2e8f0;
      border-radius:12px;
      overflow:hidden;
      background:white;
    ">

      <div style="
        padding:18px 22px;
        border-left:5px solid ${color};
        background:#f8fafc;
      ">

        <h3 style="
          margin:0;
          color:${color};
        ">
          ${title}
        </h3>

        <p style="
          margin:8px 0;
          color:#64748b;
          font-size:13px;
        ">
          ${description}
        </p>

        <strong style="color:#334155;">
          ${groups.length} product groups
          &nbsp;·&nbsp;
          ${qiFormatNumber(totalPallets)} pallets
          &nbsp;·&nbsp;
          ${qiFormatNumber(totalBoxes)} net boxes
        </strong>

      </div>

      <div class="qaTableWrap">

        <table class="qaTable">

          <thead>

            <tr>

              <th style="
  width:48px;
  text-align:center;
  font-size:11px;
">
  Include
</th>

<th>Location</th>
<th>Grower</th>
              <th>Variety</th>
              <th>PO</th>
              <th>GS1 Lot</th>
              <th>Size</th>
              <th>Package</th>
              <th>Days</th>
              <th>QC Score</th>
              <th>Pallets</th>
              <th>Net Boxes</th>
              <th>Main Concerns</th>
<th>QC Recommendation</th>

            </tr>

          </thead>

          <tbody>

            ${groups.length ? groups.map(group => `

              <tr>

              <td style="text-align:center;">

  ${renderQIExecutiveCheckbox(
    "condition",
    group
  )}

</td>

                <td>${escapeHtml(String(group.location || ""))}</td>

                <td>${escapeHtml(String(group.grower || ""))}</td>

                <td>${escapeHtml(String(group.variety || ""))}</td>

                <td>${escapeHtml(String(group.po || ""))}</td>

                <td>${escapeHtml(String(group.lot || ""))}</td>

                <td>${escapeHtml(String(group.size || ""))}</td>

                <td>${escapeHtml(String(group.package || ""))}</td>

                <td style="white-space:nowrap;">

  <span style="
    display:inline-block;
    padding:5px 9px;
    min-width:55px;
    text-align:center;
    border-radius:6px;
    font-size:12px;
    font-weight:700;

    background:${
      group.storageDays === null
        ? "#f1f5f9"
        : group.storageDays >= 21
          ? "#fee2e2"
          : group.storageDays >= 15
            ? "#fef3c7"
            : "#f1f5f9"
    };

    color:${
      group.storageDays === null
        ? "#94a3b8"
        : group.storageDays >= 21
          ? "#991b1b"
          : group.storageDays >= 15
            ? "#92400e"
            : "#475569"
    };
  ">

    ${group.storageDays === null
      ? "—"
      : `${group.storageDays} d`}

  </span>

</td>

                <td style="white-space:nowrap;">

  ${[...group.scores].map(score => {

    const condition = qiGetCondition(score);

    const badgeColors = {
      1: { bg: "#dcfce7", text: "#166534" },
      2: { bg: "#dbeafe", text: "#1e40af" },
      3: { bg: "#fef3c7", text: "#92400e" },
      4: { bg: "#fee2e2", text: "#991b1b" }
    };

    const badge = badgeColors[condition] || {
      bg: "#f1f5f9",
      text: "#64748b"
    };

    return `

      <span style="
        display:inline-flex;
        align-items:center;
        justify-content:center;
        min-width:34px;
        padding:5px 9px;
        margin:2px;
        border-radius:6px;
        background:${badge.bg};
        color:${badge.text};
        font-size:12px;
        font-weight:700;
      ">

        ${escapeHtml(score)}

      </span>

    `;

  }).join("")}

${group.lotReferenceReinspectionScores.size ? `

  <div style="
    margin-top:8px;
    font-size:11px;
    line-height:1.6;
    color:#475569;
  ">

    Lot Reinspection:

    <strong style="color:${
      [...group.lotReferenceReinspectionScores]
        .some(score => qiGetCondition(score) === 4)
          ? "#b91c1c"
          : "#2563eb"
    };">

      ${escapeHtml(
        [...group.lotReferenceReinspectionScores].join(", ")
      )}

    </strong>

    <div style="font-size:10px; color:#64748b;">
      ${escapeHtml(
  qiFormatDisplayDate(group.lotReferenceReinspectionDate)
)}
      · Lot Reference
    </div>

  </div>

` : ""}

${group.lotReferenceInboundScores?.size > 0 ? `

  <div style="
    margin-top:8px;
    font-size:11px;
    line-height:1.6;
    color:#475569;
  ">

    Lot Inbound:

    ${[...group.lotReferenceInboundScores].sort()
      .map(score => `
        <strong style="color:${
          qiGetCondition(score) === 4
            ? "#b91c1c"
            : "#475569"
        };">
          ${escapeHtml(score)}
        </strong>
      `).join(", ")}

    <div style="font-size:10px; color:#64748b;">
      ${escapeHtml(
  qiFormatDisplayDate(group.lotReferenceInboundDate)
)}
      · Lot Reference
    </div>

  </div>

` : ""}

${group.reinspectionScores.size > 0 ? `

  <div style="
    margin-top:8px;
    padding-top:7px;
    border-top:1px solid #e2e8f0;
    font-size:11px;
    line-height:1.7;
  ">

    <div style="color:#64748b;">

      Inbound:
      <strong>
        ${escapeHtml(
          [...group.inboundScores].join(", ") || "—"
        )}
      </strong>

    </div>

    <div style="color:#2563eb;">

      Reinspection:
      <strong>
        ${escapeHtml(
          [...group.reinspectionScores].join(", ")
        )}
      </strong>

    </div>

    ${[...group.conditionHistory].map(history => `

      <div style="
        margin-top:4px;
        white-space:normal;
        font-size:10px;
        font-weight:600;
        color:${
          history === "Persistent Poor Condition" ||
          history === "Higher Severity Observed"
            ? "#b91c1c"
            : "#64748b"
        };
      ">

        ${escapeHtml(history)}

      </div>

    `).join("")}

  </div>

` : ""}

</td>

                <td>
                  ${group.pallets.size}
                </td>

                <td style="font-weight:700;">

                  ${qiFormatNumber(group.boxes)}

                  ${group.adjustments < 0 ? `

                    <div style="
                      font-size:11px;
                      color:#b45309;
                      font-weight:500;
                    ">

                      ${qiFormatNumber(group.adjustments)}
                      adjusted

                    </div>

                  ` : ""}

                </td>

                <td style="
                  min-width:240px;
                  font-size:12px;
                  line-height:1.6;
                ">

                  ${group.inboundConcerns.length ? `

                    <div>

                      <strong>Inbound:</strong>

                      ${group.inboundConcerns.map(concern => `

  <div style="
    padding:3px 0 3px 10px;
    color:#334155;
    line-height:1.5;
  ">

    • ${escapeHtml(concern)}

  </div>

`).join("")}

                    </div>

                  ` : ""}

                  ${group.reinspectionConcerns.length ? `

                    <div>

                      <strong>Reinspection:</strong>

                     ${group.reinspectionConcerns.map(concern => `

  <div style="
    padding:3px 0 3px 10px;
    color:#1e40af;
    line-height:1.5;
  ">

    • ${escapeHtml(concern)}

  </div>

`).join("")}

                    </div>

                  ` : ""}

${group.lotReferenceReinspectionConcerns.length ? `

  <div style="color:#1e40af; margin-bottom:6px;">

    <strong>Reinspection — Lot Reference:</strong>

    ${group.lotReferenceReinspectionConcerns.map(concern => `

      <div style="
        padding:3px 0 3px 10px;
        line-height:1.5;
      ">
        • ${escapeHtml(concern)}
      </div>

    `).join("")}

  </div>

` : ""}

                  ${group.referenceConcerns.length ? `

                    <div style="color:#64748b;">

                      <strong>Lot reference:</strong>

                     ${group.referenceConcerns.map(concern => `

  <div style="
    padding:3px 0 3px 10px;
    color:#64748b;
    line-height:1.5;
  ">

    • ${escapeHtml(concern)}

  </div>

`).join("")}

                    </div>

                  ` : ""}

                  <div style="
                    margin-top:5px;
                    color:#64748b;
                  ">

                    ${escapeHtml(
                     [
  group.executiveConcernStatus,
  ...getQIExecutiveDisplayReasons(group)
].filter(Boolean).join(" · ")
                    )}

                  </div>

</td>

<td>

  ${renderQIRecommendationSelect(
    JSON.stringify([
      "condition",
      group.key
    ])
  )}

</td>

</tr>

            `).join("") : `

              <tr>

                <td colspan="14"
                  style="
                    padding:22px;
                    text-align:center;
                    color:#64748b;
                  ">

                  No priority items identified.

                </td>

              </tr>

            `}

          </tbody>

        </table>

      </div>

    </div>

  `;

}


// 🫘 QI — EXECUTIVE DASHBOARD

function renderQIExecutiveReport() {

  const dashboard = document.getElementById(
    "qiExecutiveView"
  );

  if (!dashboard) return;

  const priorities = [

    {
      code: "P1",
      title: "Critical Condition",
      color: "#dc2626",
      boxes: qiExecutiveP1.reduce(
        (sum, group) => sum + group.boxes,
        0
      )
    },

    {
      code: "P2",
      title: "Priority Rotation",
      color: "#d97706",
      boxes: qiExecutiveP2.reduce(
        (sum, group) => sum + group.boxes,
        0
      )
    },

    {
      code: "P3",
      title: "Maturity Concerns",
      color: "#7c3aed",
      boxes: qiExecutiveP3.reduce(
        (sum, lot) => sum + lot.boxes,
        0
      )
    }

  ];

  dashboard.innerHTML = `

    <div style="
      margin:24px 0;
    ">

      <div style="
  display:flex;
  justify-content:space-between;
  align-items:center;
  flex-wrap:wrap;
  gap:18px;
">

  <div>

    <h2 style="margin:0 0 6px;">
      Executive Quality Hot List
    </h2>

    <p style="color:#64748b; margin:0;">
      Grapes · Current inventory priorities
      · ${qiToday}
    </p>

  </div>

  <div style="
    display:flex;
    flex-wrap:wrap;
    align-items:center;
    gap:10px;
  ">

<button
  type="button"
  class="secondaryBtn"
  id="qiExecutiveResetSelectionBtn"
  title="Restore all executive report items"
  style="
    font-size:12px;
    color:#64748b;
  "
>

  ↻ Reset Selection

</button>

    <button
      type="button"
      class="secondaryBtn"
      id="qiExecutiveExportBtn">

      📥 Export Excel

    </button>

    <button
      type="button"
      class="secondaryBtn"
      id="qiExecutiveCopyEmailBtn"
title="Copy formatted executive report">

      📋 Copy Email

    </button>

    <button
      type="button"
      class="primaryBtn"
      id="qiExecutiveCreateEmailBtn"
title="Create executive summary email">

      ✉️ Create Email

    </button>

  </div>

</div>

    </div>

${qiInventoryReconciliation.adjustedPalletGroups > 0 ? `

  <details style="
    margin:18px 0;
    border:1px solid #fde68a;
    background:#fffbeb;
    border-radius:10px;
    padding:14px 18px;
    color:#92400e;
  ">

    <summary style="
      cursor:pointer;
      font-size:13px;
      font-weight:600;
    ">

      📦 Inventory Reconciled —
      ${qiInventoryReconciliation.adjustedPalletGroups}
      adjusted pallet groups ·
      ${qiFormatNumber(qiInventoryReconciliation.boxAdjustments)}
      boxes

    </summary>

    <div style="
      display:flex;
      flex-wrap:wrap;
      gap:30px;
      margin-top:18px;
    ">

      <div>
        <small>Gross Inventory</small>
        <h3>${qiFormatNumber(
          qiInventoryReconciliation.grossBoxes
        )}</h3>
      </div>

      <div>
        <small>Inventory Adjustments</small>
        <h3 style="color:#dc2626;">
          ${qiFormatNumber(
            qiInventoryReconciliation.boxAdjustments
          )}
        </h3>
      </div>

      <div>
        <small>Net Inventory Balance</small>
        <h3 style="color:#15803d;">
          ${qiFormatNumber(
            qiInventoryReconciliation.netBoxes
          )}
        </h3>
      </div>

    </div>

    <p style="font-size:12px; line-height:1.6;">
      Reconciliation applies to the complete loaded inventory.
      Priority reports use consolidated positive net balances.
      Inventory adjustments are retained for traceability.
    </p>

  </details>

` : ""}

${qiBalanceExceptions.length ? `

  <div style="
    background:#fef2f2;
    border:1px solid #fecaca;
    border-radius:10px;
    padding:14px;
    margin-bottom:16px;
    color:#991b1b;
  ">

    ⚠️ ${qiBalanceExceptions.length}
    negative inventory balance groups require review
    and have been excluded from active inventory.

  </div>

` : ""}

    <div style="
  display:grid;
  grid-template-columns:repeat(auto-fit, minmax(240px, 1fr));
  gap:18px;
  margin:24px 0 16px;
">

      ${priorities.map(item => `

  <article style="
    position:relative;
    padding:24px;
    background:#ffffff;
    border:1px solid #e2e8f0;
    border-top:4px solid ${item.color};
    border-radius:12px;
    box-shadow:0 3px 8px rgba(15,23,42,0.04);
  ">

    <div style="
      display:flex;
      align-items:center;
      gap:10px;
      margin-bottom:18px;
    ">

      <span style="
        background:${item.color}12;
        color:${item.color};
        padding:6px 10px;
        border-radius:6px;
        font-weight:800;
        font-size:12px;
      ">
        ${item.code}
      </span>

      <span style="
        color:#475569;
        font-weight:600;
        font-size:14px;
      ">
        ${item.title}
      </span>

    </div>

    <div style="
      color:${item.color};
      font-size:36px;
      font-weight:800;
      letter-spacing:-1.5px;
      line-height:1.1;
    ">
      ${qiFormatNumber(item.boxes)}
    </div>

    <div style="
      color:#94a3b8;
      font-size:12px;
      font-weight:500;
      margin-top:8px;
    ">
      Net Inventory Boxes
    </div>

<div
  id="qiSelectedCounter${item.code}"
  style="
    margin-top:14px;
    padding-top:12px;
    border-top:1px solid #e2e8f0;
  "
></div>

  </article>

`).join("")}

    </div>

    <p style="
      color:#64748b;
      font-size:12px;
      margin:12px 0;
    ">

      P1 and P2 are mutually exclusive.
      P3 is an independent maturity assessment
      and may overlap with P1 or P2.

    </p>

    ${renderQIExecutiveSection(

      qiExecutiveP1,

      "P1 — Critical Condition",

      "Inventory with current Condition 4 requiring immediate QC attention.",

      "#dc2626"

    )}

    ${renderQIExecutiveSection(

      qiExecutiveP2,

      "P2 — Priority Rotation",

      "Inventory requiring priority movement based on commercial defects, condition history or storage age.",

      "#d97706"

    )}

    <div id="qiExecutiveMaturitySection"></div>

  `;

}

// 🫘 QI — EXECUTIVE MATURITY REPORT

function renderQIExecutiveMaturity() {

  const container = document.getElementById(
    "qiExecutiveMaturitySection"
  );

  if (!container) return;

  const maturityGroups = new Map();

  qiExecutiveP3.forEach(lot => {

    const key = JSON.stringify([
      lot.grower,
      lot.variety
    ]);

    if (!maturityGroups.has(key)) {

      maturityGroups.set(key, {

        grower: lot.grower,
        variety: lot.variety,

        lots: 0,
        boxes: 0,

        lowMaturity: 0,
        inconsistentMaturity: 0,

        inboundReadings: [],
        reinspectionReadings: []

      });

    }

    const group = maturityGroups.get(key);

    group.lots++;
    group.boxes += lot.boxes;

    if (lot.maturitySeverity === "Low Maturity") {
      group.lowMaturity++;
    }

    if (lot.maturitySeverity === "Inconsistent Maturity") {
      group.inconsistentMaturity++;
    }

    group.inboundReadings.push(
      ...lot.inboundBrix.readings
    );

    group.reinspectionReadings.push(
      ...lot.reinspectionBrix.readings
    );

  });


  function summarizeBrix(readings) {

    if (!readings.length) {

      return {
  range: "—",
  average: "—",
  frequency: "—",
  belowPercent: null
};

    }

    const threshold =
      qiExecutiveConfig.GP.maturityBrix;

    const below = readings.filter(
      value => value < threshold
    ).length;

    return {

      range: formatQIRiskRange(
        Math.min(...readings),
        Math.max(...readings)
      ),

      average: (
        readings.reduce(
          (sum, value) => sum + value,
          0
        ) / readings.length
      ).toFixed(2),

      frequency:
  `${below}/${readings.length}`,

belowPercent:
  (below / readings.length * 100).toFixed(1)

    };

  }


  const summary = [...maturityGroups.values()]
    .sort((a, b) => b.boxes - a.boxes);

    const hasReinspectionBrix = qiExecutiveP3.some(
  lot => lot.reinspectionBrix.readings.length > 0
);

  const totalBoxes = qiExecutiveP3.reduce(
    (sum, lot) => sum + lot.boxes,
    0
  );


  container.innerHTML = `

    <div style="
      margin-top:28px;
      border:1px solid #e2e8f0;
      border-radius:12px;
      overflow:hidden;
      background:white;
    ">

      <div style="
        padding:18px 22px;
        border-left:5px solid #7c3aed;
        background:#f8fafc;
      ">

        <h3 style="margin:0; color:#7c3aed;">
          P3 — Maturity Concerns
        </h3>

        <p style="
          color:#64748b;
          font-size:13px;
          margin:8px 0;
        ">

          Quality C lots presenting low or
          inconsistent Brix readings.

        </p>

        <strong style="color:#334155;">

          ${qiExecutiveP3.length} lots
          &nbsp;·&nbsp;
          ${qiFormatNumber(totalBoxes)} net boxes

        </strong>

      </div>


      <div style="padding:20px;">

        <h4 style="margin-top:0;">
          Maturity Summary by Grower & Variety
        </h4>

        <div class="qaTableWrap">

          <table class="qaTable">

            <thead>

              <tr>

                <th>Grower</th>
                <th>Variety</th>
                <th>Lots</th>
                <th>Net Boxes</th>
                <th>Inbound Brix Range</th>
                <th>Inbound Avg.</th>
                <th>Inbound Below Threshold</th>

              </tr>

            </thead>

            <tbody>

              ${summary.length ? summary.map(group => {

                const inbound = summarizeBrix(
                  group.inboundReadings
                );

                const reinspection = summarizeBrix(
                  group.reinspectionReadings
                );

                return `

                  <tr>

                    <td>${escapeHtml(group.grower)}</td>

                    <td>${escapeHtml(group.variety)}</td>

                    <td>${group.lots}</td>

                    <td style="font-weight:700;">
                      ${qiFormatNumber(group.boxes)}
                    </td>

                    <td>${inbound.range}</td>

                    <td style="
                      font-weight:700;
                      color:${
                        Number(inbound.average) <
                        qiExecutiveConfig.GP.maturityBrix
                          ? "#dc2626"
                          : "#334155"
                      };
                    ">

                      ${inbound.average}

                    </td>

                    <td>

  <div style="
    display:flex;
    align-items:center;
    gap:10px;
  ">

    <span>
      ${inbound.frequency}
    </span>

    ${inbound.belowPercent !== null ? `

      <span style="
        display:inline-block;
        padding:4px 8px;
        border-radius:6px;
        font-size:12px;
        font-weight:700;

        background:${
          Number(inbound.belowPercent) >= 50
            ? "#fee2e2"
            : "#fef3c7"
        };

        color:${
          Number(inbound.belowPercent) >= 50
            ? "#991b1b"
            : "#92400e"
        };
      ">

        ${inbound.belowPercent}%

      </span>

    ` : ""}

  </div>

</td>

                  </tr>

                `;

              }).join("") : `

                <tr>

                  <td colspan="7"
                    style="text-align:center; padding:20px;">

                    No executive maturity concerns identified.

                  </td>

                </tr>

              `}

            </tbody>

          </table>

        </div>


        <details style="
          margin-top:24px;
          border:1px solid #e2e8f0;
          border-radius:10px;
          padding:16px;
        ">

          <summary style="
            cursor:pointer;
            font-weight:600;
            color:#7c3aed;
          ">

            View Detailed Maturity Assessment
            (${qiExecutiveP3.length} lots)

          </summary>


          <div class="qaTableWrap"
            style="margin-top:18px;">

            <table class="qaTable">

              <thead>

                <tr>

                  <th style="
  width:48px;
  text-align:center;
  font-size:11px;
">
  Include
</th>

<th>Grower</th>
<th>Variety</th>
<th>PO</th>
<th>GS1 Lot</th>
                  <th>Storage Days</th>
<th>Net Boxes</th>
<th>Inbound Brix</th>
<th>Inbound Avg.</th>
<th>Readings &lt; ${qiExecutiveConfig.GP.maturityBrix} °Bx</th>

${hasReinspectionBrix ? `

  <th>Reinspection Brix</th>
  <th>Reinspection Avg.</th>
  <th>Reinspection Below Threshold</th>

` : ""}
                  <th>Maturity Assessment</th>
<th>QC Recommendation</th>

                </tr>

              </thead>

              <tbody>

                ${qiExecutiveP3.map(lot => {

                  const inbound = summarizeBrix(
                    lot.inboundBrix.readings
                  );

                  const reinspection = summarizeBrix(
                    lot.reinspectionBrix.readings
                  );

                  const low =
                    lot.maturitySeverity === "Low Maturity";

                  return `

                    <tr>

<td style="text-align:center;">

  ${renderQIExecutiveCheckbox(
    "maturity",
    lot
  )}

</td>

                      <td>${escapeHtml(lot.grower)}</td>

                      <td>${escapeHtml(lot.variety)}</td>

                      <td>${escapeHtml(lot.po)}</td>

                      <td>${escapeHtml(lot.lot)}</td>

                      <td>${lot.storageDays ?? "—"}</td>

                      <td style="font-weight:600;">

                        ${qiFormatNumber(lot.boxes)}

                      </td>

                      <td>${inbound.range}</td>

                      <td>${inbound.average}</td>

                      <td style="white-space:nowrap;">

  ${inbound.frequency}

  ${inbound.belowPercent !== null ? `

    <span style="
      display:inline-block;
      margin-left:6px;
      padding:4px 8px;
      border-radius:6px;
      font-size:12px;
      font-weight:700;
      background:${
        Number(inbound.belowPercent) >= 50
          ? "#fee2e2"
          : "#fef3c7"
      };
      color:${
        Number(inbound.belowPercent) >= 50
          ? "#991b1b"
          : "#92400e"
      };
    ">

      ${inbound.belowPercent}%

    </span>

  ` : ""}

</td>

${hasReinspectionBrix ? `

  <td>${reinspection.range}</td>

  <td>${reinspection.average}</td>

  <td>${reinspection.frequency}</td>

` : ""}

                      <td>

                        <span style="
                          display:inline-block;
                          padding:5px 10px;
                          border-radius:20px;
                          white-space:nowrap;
                          font-size:12px;
                          font-weight:600;
                          color:${low ? "#991b1b" : "#92400e"};
                          background:${low ? "#fee2e2" : "#fef3c7"};
                        ">

                          ${escapeHtml(lot.maturitySeverity)}

                     </span>

</td>

<td>

  ${renderQIRecommendationSelect(
    JSON.stringify([
      "maturity",
      lot.key
    ])
  )}

</td>

</tr>   

                  `;

                }).join("")}

              </tbody>

            </table>

          </div>

        </details>


        <p style="
          margin-top:18px;
          font-size:12px;
          color:#64748b;
          line-height:1.6;
        ">

          Configured Brix alert threshold:
          ${qiExecutiveConfig.GP.maturityBrix} °Bx.

          Brix assessments are primarily based on inbound
inspection results. Reinspection readings are
displayed when available.

          Below-threshold frequency represents
          recorded Brix readings, not the percentage
          of affected fruit.

          Net boxes represent inventory associated
          with identified lots.

          Maturity inventory may overlap with
          P1 and P2.

        </p>

      </div>

    </div>

  `;

}

// 🫘 QI — EXECUTIVE EMAIL ENGINE

function getQIExecutiveEmailSummary() {

  const selectedP1 = getQIExecutiveSelectedGroups("P1");
  const selectedP2 = getQIExecutiveSelectedGroups("P2");
  const selectedP3 = getQIExecutiveSelectedGroups("P3");

  const sumBoxes = items =>
    items.reduce(
      (sum, item) => sum + (Number(item.boxes) || 0),
      0
    );

  return {

    p1Boxes: sumBoxes(selectedP1),

    p2Boxes: sumBoxes(selectedP2),

    p3Boxes: sumBoxes(selectedP3),

    p1Groups: selectedP1.length,

    p2Groups: selectedP2.length,

    p3Lots: selectedP3.length

  };

}

// 🫘 QI — EMAIL PLAIN TEXT

function buildQIExecutiveEmailText() {

  const summary =
    getQIExecutiveEmailSummary();

  return [

    "Good morning, team,",

    "",

    `Please find below the Executive Quality Hot List as of ${qiToday}, based on current grape inventory and available QC results.`,

    "",

    "P1 — Critical Condition",

    `${summary.p1Groups} product groups | ${qiFormatNumber(summary.p1Boxes)} net boxes`,

    "Inventory requiring immediate QC attention due to current Condition 4.",

    "",

    "P2 — Priority Rotation",

    `${summary.p2Groups} product groups | ${qiFormatNumber(summary.p2Boxes)} net boxes`,

    "Inventory requiring priority movement based on commercial defects, condition history or storage age.",

    "",

    "P3 — Maturity Concerns",

    `${summary.p3Lots} lots | ${qiFormatNumber(summary.p3Boxes)} net boxes`,

    "Lots presenting low or inconsistent Brix readings in association with Quality C scores.",

    "",

    `Total Condition Priority Inventory (P1 + P2): ${qiFormatNumber(
      summary.p1Boxes + summary.p2Boxes
    )} net boxes.`,

    "",

    "Note: Maturity concerns are assessed independently and may overlap with P1 and P2.",

    "Reported quantities reflect consolidated net inventory balances.",

    "This report includes only items selected by QC for commercial communication.",

    "",

    "Please refer to the detailed Executive Hot List for lot-level findings and QC recommendations.",

    "",

    "Best regards,",

    "Quality Assurance"

  ].join("\n");

}


// 🫘 QI — EMAIL TABLE BUILDER

function buildQIExecutiveEmailTable(
  headers,
  data,
  color
) {

const headerBackground = {
  "#0f172a": "#dbeafe",
  "#b91c1c": "#fee2e2",
  "#b45309": "#fef3c7",
  "#7c3aed": "#ede9fe"
}[color] || "#f1f5f9";

  const cellStyle = `
    border:1px solid #d1d5db;
    padding:8px;
    font-family:Arial,sans-serif;
    font-size:11px;
    vertical-align:top;
  `;

  return `

    <table style="
      border-collapse:collapse;
      width:100%;
      margin-bottom:20px;
    ">

      <thead>

        <tr>

          ${headers.map(header => `

            <th style="
              ${cellStyle}
              background-color:${headerBackground};
color:#0f172a;
              text-align:left;
            ">

              ${escapeHtml(header)}

            </th>

          `).join("")}

        </tr>

      </thead>

      <tbody>

        ${data.length ? data.map((row, index) => `

          <tr style="
            background-color:${
              index % 2 === 0
                ? "#ffffff"
                : "#f8fafc"
            };
          ">

            ${row.map(value => `

              <td style="${cellStyle}">

                ${escapeHtml(
                  String(value ?? "")
                ).replace(/\n/g, "<br>")}

              </td>

            `).join("")}

          </tr>

        `).join("") : `

          <tr>

            <td colspan="${headers.length}"
              style="${cellStyle}">

              No priority items identified.

            </td>

          </tr>

        `}

      </tbody>

    </table>

  `;

}


// 🫘 QI — CONDITION EMAIL SECTIONS

function buildQIConditionEmailSection(
  groups,
  title,
  color
) {

  const totalBoxes = groups.reduce(
    (sum, group) => sum + group.boxes,
    0
  );

  const data = groups.map(group => {

    const concerns = [

      group.inboundConcerns.length
        ? "Inbound: " +
          group.inboundConcerns.join("; ")
        : "",

      group.reinspectionConcerns.length
        ? "Reinspection: " +
          group.reinspectionConcerns.join("; ")
        : "",

group.lotReferenceReinspectionConcerns.length
  ? "Reinspection — Lot Reference: " +
    group.lotReferenceReinspectionConcerns.join("; ")
  : "",

      group.referenceConcerns.length
        ? "Lot reference: " +
          group.referenceConcerns.join("; ")
        : "",

      [
  group.executiveConcernStatus,
  ...getQIExecutiveDisplayReasons(group)
].filter(Boolean).join("; ")

    ].filter(Boolean).join("\n");

    const score = [

      [...group.scores].join(", "),

      group.reinspectionScores.size
        ? "Inbound: " +
          [...group.inboundScores].join(", ")
        : "",

     group.reinspectionScores.size
  ? "Reinspection: " +
    [...group.reinspectionScores].join(", ")
  : "",

group.lotReferenceInboundScores?.size
  ? "Lot Inbound Reference (" +
    qiFormatDisplayDate(group.lotReferenceInboundDate) + "): " +
    [...group.lotReferenceInboundScores].sort().join(", ")
  : "",

group.lotReferenceReinspectionScores.size
  ? "Lot Reinspection (" +
    qiFormatDisplayDate(group.lotReferenceReinspectionDate) + "): " +
    [...group.lotReferenceReinspectionScores].join(", ")
  : ""

    ].filter(Boolean).join("\n");

    const boxes =

      qiFormatNumber(group.boxes) +

      (
        group.adjustments < 0

          ? "\n(" +
            qiFormatNumber(group.adjustments) +
            " adjusted)"

          : ""
      );

    return [

      group.location,
      group.grower,
      group.variety,
      group.po,
      group.lot,
      group.size,
      group.package,
      group.storageDays ?? "—",
      score,
      boxes,
      concerns,

      getQIExecutiveRecommendation(
        JSON.stringify([
          "condition",
          group.key
        ])
      )

    ];

  });

  return `

    <h3 style="
      font-family:Arial,sans-serif;
      color:${color};
      margin:24px 0 8px;
    ">

      ${escapeHtml(title)}

    </h3>

    <p style="font-size:12px;">

      <strong>

        ${groups.length} product groups |
        ${qiFormatNumber(totalBoxes)} net boxes

      </strong>

    </p>

    ${buildQIExecutiveEmailTable(

      [
        "Location",
        "Grower",
        "Variety",
        "PO",
        "GS1 Lot",
        "Size",
        "Package",
        "Days",
        "QC Score",
        "Net Boxes",
        "Main Concerns",
        "QC Recommendation"
      ],

      data,

      color

    )}

  `;

}


// 🫘 QI — MATURITY EMAIL SECTION

function buildQIMaturityEmailSection() {

  const selectedP3 = getQIExecutiveSelectedGroups("P3");

  const hasReinspectionBrix = selectedP3.some(
  lot => lot.reinspectionBrix.readings.length > 0
);

  const totalBoxes = selectedP3.reduce(
    (sum, lot) => sum + lot.boxes,
    0
  );

  function formatBrix(profile) {

    if (!profile.validReadings) {
      return "—";
    }

    return [

      `Range: ${formatQIRiskRange(
        profile.min,
        profile.max
      )} °Bx`,

      `Avg: ${profile.average} °Bx`,

      `Below threshold: ${profile.belowThreshold}/${profile.validReadings}`

    ].join("\n");

  }

  const data = selectedP3.map(lot => [

    lot.grower,
    lot.variety,
    lot.po,
    lot.lot,
    lot.storageDays ?? "—",
    qiFormatNumber(lot.boxes),

    formatBrix(lot.inboundBrix),

...(hasReinspectionBrix
  ? [formatBrix(lot.reinspectionBrix)]
  : []),

    lot.maturitySeverity,

    getQIExecutiveRecommendation(
      JSON.stringify([
        "maturity",
        lot.key
      ])
    )

  ]);

  return `

    <h3 style="
      color:#7c3aed;
      margin:24px 0 8px;
    ">

      P3 — Maturity Concerns

    </h3>

    <p style="font-size:12px;">

      <strong>

        ${selectedP3.length} lots |
        ${qiFormatNumber(totalBoxes)} net boxes

      </strong>

    </p>

    ${buildQIExecutiveEmailTable(

      [
        "Grower",
        "Variety",
        "PO",
        "GS1 Lot",
        "Storage Days",
"Net Boxes",
"Inbound Brix",

...(hasReinspectionBrix
  ? ["Reinspection Brix"]
  : []),

"Assessment",
"QC Recommendation"
      ],

      data,

      "#7c3aed"

    )}

  `;

}


// 🫘 QI — COMPLETE FORMATTED EMAIL

function buildQIExecutiveEmailHTML() {

  const summary =
    getQIExecutiveEmailSummary();

  return `

    <div style="
      font-family:Arial,sans-serif;
      font-size:13px;
      color:#334155;
    ">

      <p>Good morning, team,</p>

      <p>

        Please find below the Executive Quality Hot List
        as of ${qiToday}, based on current grape
        inventory and available QC results.

      </p>

      <h3 style="color:#0f172a;">

        Executive Summary

      </h3>

      ${buildQIExecutiveEmailTable(

        ["Priority", "Scope", "Net Boxes"],

        [

          [
            "P1 — Critical Condition",
            `${summary.p1Groups} product groups`,
            qiFormatNumber(summary.p1Boxes)
          ],

          [
            "P2 — Priority Rotation",
            `${summary.p2Groups} product groups`,
            qiFormatNumber(summary.p2Boxes)
          ],

          [
            "P3 — Maturity Concerns",
            `${summary.p3Lots} lots`,
            qiFormatNumber(summary.p3Boxes)
          ],

          [
            "Total Condition Priorities (P1 + P2)",
            "",
            qiFormatNumber(
              summary.p1Boxes + summary.p2Boxes
            )
          ]

        ],

        "#0f172a"

      )}

      ${buildQIConditionEmailSection(

  getQIExecutiveSelectedGroups("P1"),

  "P1 — Critical Condition",

  "#b91c1c"

)}

      ${buildQIConditionEmailSection(

  getQIExecutiveSelectedGroups("P2"),

  "P2 — Priority Rotation",

  "#b45309"

)}

      ${buildQIMaturityEmailSection()}

      <p style="
        font-size:11px;
        color:#64748b;
        line-height:1.6;
      ">

        <strong>Notes:</strong><br>

        P1 and P2 are mutually exclusive.
        Maturity inventory may overlap with both
        condition priorities.<br>

        Quantities reflect consolidated net
        inventory balances.<br>

        This report includes only items selected
by QC for commercial communication.<br>

        Defect frequencies represent samples
        triggering the respective alerts,
        not percentages of affected fruit.<br>

        Configured Brix alert threshold:
        ${qiExecutiveConfig.GP.maturityBrix} °Bx.

      </p>

      <p>

        Best regards,<br>

        Quality Assurance

      </p>

    </div>

  `;

}


// 🫘 QI — COPY FORMATTED EMAIL

async function copyQIExecutiveEmail() {

  const html = buildQIExecutiveEmailHTML();

  const plainText =
    buildQIExecutiveEmailText();

  try {

    if (
      !navigator.clipboard?.write ||
      typeof ClipboardItem === "undefined"
    ) {

      throw new Error(
        "Formatted clipboard unavailable"
      );

    }

    await navigator.clipboard.write([

      new ClipboardItem({

        "text/html": new Blob(
          [html],
          { type: "text/html" }
        ),

        "text/plain": new Blob(
          [plainText],
          { type: "text/plain" }
        )

      })

    ]);

    alert(
      "Executive report copied. Paste directly into Outlook."
    );

  } catch (error) {

    console.warn(
      "Formatted email copy unavailable:",
      error
    );

    try {

      await navigator.clipboard.writeText(
        plainText
      );

      alert(
        "Formatted copying was unavailable. Executive text summary copied instead."
      );

    } catch (fallbackError) {

      console.error(fallbackError);

      alert(
        "Unable to copy the report. Please check clipboard permissions."
      );

    }

  }

}


// 🫘 QI — CREATE EXECUTIVE EMAIL

function createQIExecutiveEmail() {

  const subject =

    `Executive Quality Hot List — Grapes — ${qiToday}`;

  const body =
    buildQIExecutiveEmailText();

  window.location.href =

    `mailto:?subject=${encodeURIComponent(subject)}` +

    `&body=${encodeURIComponent(body)}`;

}

// 🫘 QI — EXECUTIVE EXCEL EXPORT

function exportQIExecutiveExcel() {

  const selectedP1 = getQIExecutiveSelectedGroups("P1");
const selectedP2 = getQIExecutiveSelectedGroups("P2");
const selectedP3 = getQIExecutiveSelectedGroups("P3");

  if (typeof XLSX === "undefined") {

    alert(
      "Excel library is not available. Please reload the application."
    );

    return;

  }

  const workbook = XLSX.utils.book_new();

  const sumBoxes = items =>
    items.reduce(
      (sum, item) => sum + (Number(item.boxes) || 0),
      0
    );


  // 🫘 WORKSHEET BUILDER

  function appendSheet(name, data, columns) {

    const sheet = XLSX.utils.json_to_sheet(
      data,
      { header: columns }
    );

    sheet["!cols"] = columns.map(column => {

      const values = data.map(row =>
        String(row[column] ?? "").length
      );

      const maxLength = Math.max(
        column.length,
        ...values
      );

      return {
        wch: Math.min(
          Math.max(maxLength + 3, 12),
          65
        )
      };

    });

    if (sheet["!ref"] && data.length) {

      sheet["!autofilter"] = {
        ref: sheet["!ref"]
      };

    }

    XLSX.utils.book_append_sheet(
      workbook,
      sheet,
      name
    );

  }


  // 🫘 EXECUTIVE SUMMARY

  const summary = [

    {
      "Metric": "Report Date",
      "Value": qiToday
    },

    {
      "Metric": "Commodity",
      "Value": "Grapes"
    },

    {
      "Metric": "P1 - Critical Condition",
      "Value": sumBoxes(selectedP1)
    },

    {
      "Metric": "P2 - Priority Rotation",
      "Value": sumBoxes(selectedP2)
    },

    {
      "Metric": "Total Condition Priority Boxes",
      "Value":
        sumBoxes(	selectedP1) +
        sumBoxes(selectedP2)
    },

    {
      "Metric": "P3 - Maturity Concerns",
      "Value": sumBoxes(selectedP3)
    },

    {
      "Metric": "Maturity Priority Lots",
      "Value": selectedP3.length
    },

    {
      "Metric": "Full Inventory Gross Boxes",
      "Value":
        qiInventoryReconciliation.grossBoxes
    },

    {
      "Metric": "Full Inventory Adjustments",
      "Value":
        qiInventoryReconciliation.boxAdjustments
    },

    {
      "Metric": "Full Inventory Net Balance",
      "Value":
        qiInventoryReconciliation.netBoxes
    },

    {
      "Metric": "Adjusted Pallet Groups",
      "Value":
        qiInventoryReconciliation.adjustedPalletGroups
    },

    {
      "Metric": "Negative Balance Exceptions",
      "Value":
        qiInventoryReconciliation.negativeBalanceGroups
    },

    {
      "Metric": "Brix Alert Threshold",
      "Value":
        qiExecutiveConfig.GP.maturityBrix
    },

{
  "Metric": "P1 Groups Included",
  "Value": `${selectedP1.length}/${qiExecutiveP1.length}`
},

{
  "Metric": "P2 Groups Included",
  "Value": `${selectedP2.length}/${qiExecutiveP2.length}`
},

{
  "Metric": "P3 Lots Included",
  "Value": `${selectedP3.length}/${qiExecutiveP3.length}`
},

{
  "Metric": "Report Selection",
  "Value": "Report reflects items manually selected by QC."
},

    {
      "Metric": "Important Note",
      "Value":
        "P3 may overlap with P1 and P2. Do not add all three priorities."
    },

    {
      "Metric": "Inventory Scope",
      "Value":
        "Reconciliation totals cover all loaded commodities."
    },

    {
      "Metric": "QC Frequency",
      "Value":
        "Defect alert frequency represents samples, not percentage of affected fruit."
    }

  ];

  appendSheet(
    "Executive Summary",
    summary,
    ["Metric", "Value"]
  );


  // 🫘 P1 & P2 CONDITION EXPORT

  function buildConditionRows(groups) {

    return groups.map(group => ({

      "Location": group.location,

      "Grower": group.grower,

      "Variety": group.variety,

      "PO": String(group.po ?? ""),

      "GS1 Lot": String(group.lot ?? ""),

      "Size": String(group.size ?? ""),

      "Package": group.package,

      "Storage Days":
        group.storageDays ?? "",

      "Current QC Score":
        [...group.scores].join(", "),

      "Inbound Score":
        [...group.inboundScores].join(", "),

      "Reinspection Score":
  [...group.reinspectionScores].join(", "),

"Lot Inbound Score":
  [...(group.lotReferenceInboundScores || [])]
    .sort()
    .join(", "),

"Lot Inbound Date":
  qiFormatDisplayDate(group.lotReferenceInboundDate),

"Lot Reinspection Score":
  [...group.lotReferenceReinspectionScores].join(", "),

"Lot Reinspection Date":
  qiFormatDisplayDate(group.lotReferenceReinspectionDate),

      "Condition History":
        [...group.conditionHistory].join("; "),

      "Pallets": group.pallets.size,

      "Gross Boxes": group.grossBoxes,

      "Box Adjustments": group.adjustments,

      "Net Boxes": group.boxes,

      "Inbound Concerns":
        group.inboundConcerns.join("; "),

      "Reinspection Concerns":
        group.reinspectionConcerns.join("; "),

      "Lot Reinspection Concerns":
  group.lotReferenceReinspectionConcerns.join("; "),

"Lot Reference Concerns":
  group.referenceConcerns.join("; "),

"QC Evidence Status":
  group.executiveConcernStatus || "",

      "Priority Reason":
  getQIExecutiveDisplayReasons(group).join("; "),

      "QC Recommendation":
        getQIExecutiveRecommendation(
          JSON.stringify([
            "condition",
            group.key
          ])
        )

    }));

  }

  const conditionColumns = [

    "Location",
    "Grower",
    "Variety",
    "PO",
    "GS1 Lot",
    "Size",
    "Package",
    "Storage Days",
    "Current QC Score",
    "Inbound Score",
    "Reinspection Score",
"Lot Inbound Score",
"Lot Inbound Date",
"Lot Reinspection Score",
"Lot Reinspection Date",
    "Condition History",
    "Pallets",
    "Gross Boxes",
    "Box Adjustments",
    "Net Boxes",
    "Inbound Concerns",
    "Reinspection Concerns",
    "Lot Reinspection Concerns",
"Lot Reference Concerns",
"QC Evidence Status",
    "Priority Reason",
    "QC Recommendation"

  ];

  appendSheet(
    "P1 - Critical Condition",
    buildConditionRows(qiExecutiveP1),
    conditionColumns
  );

  appendSheet(
    "P2 - Priority Rotation",
    buildConditionRows(qiExecutiveP2),
    conditionColumns
  );


  // 🫘 P3 MATURITY EXPORT

  const hasReinspectionBrix = qiExecutiveP3.some(
  lot => lot.reinspectionBrix.readings.length > 0
);

  const maturityRows = qiExecutiveP3.map(lot => {

    const profile =
      qiLotProfiles.get(lot.key);

    const adjustments = (
      profile?.rows || []
    ).reduce(
      (sum, row) =>
        sum + (Number(row.qiBoxAdjustments) || 0),
      0
    );

    return {

      "Grower": lot.grower,

      "Variety": lot.variety,

      "PO": String(lot.po ?? ""),

      "GS1 Lot": String(lot.lot ?? ""),

      "Storage Days":
        lot.storageDays ?? "",

      "Pallets": lot.pallets,

      "Gross Boxes":
        lot.boxes - adjustments,

      "Box Adjustments": adjustments,

      "Net Boxes": lot.boxes,

      "Inbound Min Brix":
        lot.inboundBrix.min ?? "",

      "Inbound Max Brix":
        lot.inboundBrix.max ?? "",

      "Inbound Avg Brix":
        lot.inboundBrix.average ?? "",

      "Inbound Below Threshold":
        lot.inboundBrix.validReadings
          ? `${lot.inboundBrix.belowThreshold}/${lot.inboundBrix.validReadings}`
          : "",

      ...(hasReinspectionBrix ? {

  "Reinspection Min Brix":
    lot.reinspectionBrix.min ?? "",

  "Reinspection Max Brix":
    lot.reinspectionBrix.max ?? "",

  "Reinspection Avg Brix":
    lot.reinspectionBrix.average ?? "",

  "Reinspection Below Threshold":
    lot.reinspectionBrix.validReadings
      ? `${lot.reinspectionBrix.belowThreshold}/${lot.reinspectionBrix.validReadings}`
      : ""

} : {}),

      "Maturity Assessment":
        lot.maturitySeverity,

      "QC Recommendation":
        getQIExecutiveRecommendation(
          JSON.stringify([
            "maturity",
            lot.key
          ])
        )

    };

  });

  appendSheet(

    "P3 - Maturity Concerns",

    maturityRows,

    [
      "Grower",
      "Variety",
      "PO",
      "GS1 Lot",
      "Storage Days",
      "Pallets",
      "Gross Boxes",
      "Box Adjustments",
      "Net Boxes",
      "Inbound Min Brix",
      "Inbound Max Brix",
      "Inbound Avg Brix",
      "Inbound Below Threshold",
     ...(hasReinspectionBrix ? [

  "Reinspection Min Brix",
  "Reinspection Max Brix",
  "Reinspection Avg Brix",
  "Reinspection Below Threshold"

] : []),
      "Maturity Assessment",
      "QC Recommendation"
    ]

  );


  // 🫘 DOWNLOAD EXECUTIVE REPORT

  XLSX.writeFile(

    workbook,

    `PTF_Executive_Quality_Hot_List_${qiToday}.xlsx`

  );

}

renderQIExecutiveReport();
renderQIExecutiveMaturity();
bindQIExecutiveRecommendations();
bindQIExecutiveSelection();
updateQIExecutiveSelectionCounters();

document.getElementById(
  "qiExecutiveResetSelectionBtn"
)?.addEventListener(
  "click",
  resetQIExecutiveSelection
);

document.getElementById("qiExecutiveExportBtn")
  ?.addEventListener(
    "click",
    exportQIExecutiveExcel
  );

  document.getElementById(
  "qiExecutiveCopyEmailBtn"
)?.addEventListener(
  "click",
  copyQIExecutiveEmail
);

document.getElementById(
  "qiExecutiveCreateEmailBtn"
)?.addEventListener(
  "click",
  createQIExecutiveEmail
);

// 🫘 QI — COMMERCIAL PRIORITY CLASSIFICATION

rows.forEach(row => {

  const score = qiClean(
    row.reinspectionScore || row.qcScore
  );

  row.qiCommercialPriority = "not-priority";

  if (!/^[A-D][34]$/.test(score)) return;

  // Condition 4 always remains a priority.

  if (score[1] === "4") {
    row.qiCommercialPriority = "critical";
    return;
  }

  // Commodities without a validated risk engine.

  if (qiClean(row.commodity) !== "GP") {
    row.qiCommercialPriority = "review";
    return;
  }

  // Reinspection score without corresponding details.

  if (
    row.reinspectionScore &&
    !row.qiReinspectionSamples?.length
  ) {
    row.qiCommercialPriority = "review";
    return;
  }

  // Individual commercial risk.

  if (row.qiRiskSeverity === "Critical") {
    row.qiCommercialPriority = "critical";
    return;
  }

  if (row.qiRiskSeverity === "High") {
    row.qiCommercialPriority = "high";
    return;
  }

  if (
    row.qiRiskSeverity === "Warning" ||
    row.qiRiskSeverity === "Review"
  ) {
    row.qiCommercialPriority = "review";
    return;
  }

  // Reference evidence cannot clear individual risk.

  if (row.qiEvidenceType === "Reference QC") {
    row.qiCommercialPriority = "review";
    return;
  }

  if (
    row.qiRiskEvaluatedSamples > 0 &&
    row.qiRiskSeverity === "None"
  ) {
    row.qiCommercialPriority = "below";
    return;
  }

  row.qiCommercialPriority = "review";

});

console.table(
  ["critical", "high", "review", "below"].map(priority => {

    const selected = rows.filter(r =>
      r.qiCommercialPriority === priority
    );

    return {
      priority,
      records: selected.length,
      boxes: selected.reduce(
        (sum, r) => sum + (Number(r.boxes) || 0),
        0
      )
    };

  })
);

console.log(
  "🫘 QI — PROCESSING MS",
  Math.round(
    performance.now() - qiComputeStarted
  )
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

function rowIsActionable(row) {

  return [
    "critical",
    "high",
    "review"
  ].includes(row.qiCommercialPriority);

}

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

const selectedRisk =
  document.getElementById("pushRiskFilter")?.value || "all";

const matchesRisk =
  selectedRisk === "all" ||
  (
    selectedRisk === "actionable"
      ? rowIsActionable(r)
      : r.qiCommercialPriority === selectedRisk
  );

return matchesCommodity &&
  /^[A-D][34]$/.test(score) &&
  (!selectedCondition || score[1] === selectedCondition) &&
  matchesRecommendation &&
  matchesRisk;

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

// 🫘 QI — GROUP MAIN CONCERNS V3

const risksByGroup = new Map();

pushRows.forEach(row => {

  const key = getPushGroupKey(row);

  if (!risksByGroup.has(key)) {
    risksByGroup.set(key, {
      alerts: [],
      referenceAlerts: [],
      evaluatedRows: 0,
      totalRows: 0,
      totalPalletIds: new Set(),
      evaluatedPalletIds: new Set(),
      referencePalletIds: new Set(),
      referenceSampleIds: new Set()
    });
  }

  const entry = risksByGroup.get(key);

  entry.totalRows++;

  const palletId = String(
    row.pallet ?? ""
  ).trim().toUpperCase();

  if (palletId) {
    entry.totalPalletIds.add(palletId);
  }

  // 🫘 Individual QC evidence

  if (row.qiRiskEvaluatedSamples > 0) {

    entry.evaluatedRows++;

    if (palletId) {
      entry.evaluatedPalletIds.add(palletId);
    }

  }

  const observedDefects =
    (row.qiCurrentSamples || [])
      .filter(sample =>
        qiCanonicalSampleById.get(sample.id) === sample.id &&
        qiUnifiedRiskBySample.has(sample.id)
      )
      .flatMap(sample =>
        getQIObservedCommercialDefects(sample)
      );

  entry.alerts.push(
    ...(row.qiRiskAlerts || []),
    ...observedDefects
  );

  // 🫘 Reference QC evidence

  if (row.qiEvidenceType === "Reference QC") {

    const referenceSamples = [
  ...new Map(
    (row.qiReferenceSamples || [])
      .map(sample => {

        const canonicalId =
          qiCanonicalSampleById.get(sample.id);

        if (!canonicalId) return null;

        return qiCanonicalSamples.get(canonicalId);

      })
      .filter(sample =>
        sample &&
        qiUnifiedRiskBySample.has(sample.id)
      )
      .map(sample => [sample.id, sample])
  ).values()
];

    if (referenceSamples.length && palletId) {
      entry.referencePalletIds.add(palletId);
    }

    referenceSamples.forEach(sample => {

      if (entry.referenceSampleIds.has(sample.id)) {
        return;
      }

      entry.referenceSampleIds.add(sample.id);

      const risk =
        qiUnifiedRiskBySample.get(sample.id);

      entry.referenceAlerts.push(
        ...(risk?.alerts || []),
        ...getQIObservedCommercialDefects(sample)
      );

    });

  }

});

pushSummary.forEach(group => {

  const key = JSON.stringify(group.values);
  const entry = risksByGroup.get(key);

  group.riskConcerns = [];
  group.qiReferenceConcerns = [];

  group.qiEvaluatedRows =
    entry?.evaluatedRows || 0;

  group.qiTotalRows =
    entry?.totalRows || 0;

  group.qiTotalPallets =
    entry?.totalPalletIds.size || 0;

  group.qiEvaluatedPallets =
    entry?.evaluatedPalletIds.size || 0;

  group.qiReferencePallets = entry
    ? [...entry.referencePalletIds].filter(
        id => !entry.evaluatedPalletIds.has(id)
      ).length
    : 0;

  group.qiReferenceSamples =
    entry?.referenceSampleIds.size || 0;

  group.qiDetailedCoverage =
    group.qiTotalPallets > 0
      ? Number((
          group.qiEvaluatedPallets /
          group.qiTotalPallets * 100
        ).toFixed(1))
      : 0;

  group.qiEvidenceCoverage =
    group.qiTotalPallets > 0
      ? Number((
          (
            group.qiEvaluatedPallets +
            group.qiReferencePallets
          ) /
          group.qiTotalPallets * 100
        ).toFixed(1))
      : 0;

  const directConcerns = rankQIGroupedRiskConcerns(
    getQIGroupedRiskConcerns(
      entry?.alerts || []
    )
  );

  const referenceConcerns = rankQIGroupedRiskConcerns(
    getQIGroupedRiskConcerns(
      entry?.referenceAlerts || []
    )
  );

  group.riskConcerns = directConcerns;
  group.qiReferenceConcerns = referenceConcerns;

  // Direct evidence takes priority.

  if (group.qiEvaluatedPallets > 0) {

    group.qiEvidenceType = "Direct QC";

    group.mainConcerns = directConcerns.length
      ? directConcerns
          .map(formatQIGroupedRiskConcern)
          .join(", ")
      : "No commercial risk thresholds triggered";

    return;

  }

  // Reference evidence is explicitly identified.

  if (group.qiReferencePallets > 0) {

    group.qiEvidenceType = "Reference QC";

    group.mainConcerns = referenceConcerns.length
      ? "Ref. QC: " +
        referenceConcerns
          .map(formatQIGroupedRiskConcern)
          .join(", ")
      : "Ref. QC: No commercial risk thresholds triggered";

    return;

  }

  group.qiEvidenceType = "No QC Evidence";
  group.mainConcerns = "No detailed QC data";

});

console.log("🫘 QI — GROUP EVIDENCE V3:", {

  totalGroups: pushSummary.length,

  directGroups: pushSummary.filter(g =>
    g.qiEvidenceType === "Direct QC"
  ).length,

  referenceGroups: pushSummary.filter(g =>
    g.qiEvidenceType === "Reference QC"
  ).length,

  groupsWithoutEvidence: pushSummary.filter(g =>
    g.qiEvidenceType === "No QC Evidence"
  ).length

});

console.log("🫘 QI — GROUP CONCERNS V2:", {

totalPriorityPallets: pushSummary.reduce(
  (sum, g) => sum + g.qiTotalPallets,
  0
),

evaluatedPriorityPallets: pushSummary.reduce(
  (sum, g) => sum + g.qiEvaluatedPallets,
  0
),

unevaluatedPriorityPallets: pushSummary.reduce(
  (sum, g) =>
    sum + (g.qiTotalPallets - g.qiEvaluatedPallets),
  0
),

invalidCoverageGroups: pushSummary.filter(
  g => g.qiEvaluatedPallets > g.qiTotalPallets
).length,

  totalGroups: pushSummary.length,

  groupsWithDetailedQC: pushSummary.filter(
    g => g.qiEvaluatedRows > 0
  ).length,

  groupsWithoutDetailedQC: pushSummary.filter(
    g => g.qiEvaluatedRows === 0
  ).length,

  groupsWithFullCoverage: pushSummary.filter(
    g => g.qiDetailedCoverage === 100
  ).length,

  groupsWithPartialCoverage: pushSummary.filter(
    g => g.qiDetailedCoverage > 0 &&
         g.qiDetailedCoverage < 100
  ).length,

  groupsWithCommercialRisk: pushSummary.filter(
    g => (g.riskConcerns || []).some(
      risk => risk.severity !== "None"
    )
  ).length,

  groupsWithObservedDefects: pushSummary.filter(
    g => (g.riskConcerns || []).length > 0
  ).length

});

// 🫘 QI — PRIORITY PALLET COVERAGE VALIDATION

const qiPriorityPalletIds = pushRows
  .map(row => String(row.pallet ?? "").trim().toUpperCase())
  .filter(Boolean);

const qiUniquePriorityPallets =
  new Set(qiPriorityPalletIds);

console.log("🫘 QI — PRIORITY PALLET INTEGRITY:", {

  totalRows: pushRows.length,

  rowsWithPalletId: qiPriorityPalletIds.length,

  uniquePallets: qiUniquePriorityPallets.size,

  duplicatePalletRows:
    qiPriorityPalletIds.length -
    qiUniquePriorityPallets.size,

  missingPalletIds:
    pushRows.length -
    qiPriorityPalletIds.length

});
// 🫘 QI — DUPLICATE PRIORITY PALLETS

const qiPalletFrequency = new Map();

qiPriorityPalletIds.forEach(id => {

  qiPalletFrequency.set(
    id,
    (qiPalletFrequency.get(id) || 0) + 1
  );

});

console.table(
  pushRows
    .filter(row =>
      qiPalletFrequency.get(
        String(row.pallet ?? "").trim().toUpperCase()
      ) > 1
    )
    .map(row => ({

      pallet: row.pallet,
      location: row.location,
      po: row.lot,
      gs1lot: row.gs1lot,
      grower: row.grower,
      variety: row.variety,
      size: row.size,
      package: row.package,
      boxes: row.boxes,
      score: row.reinspectionScore || row.qcScore,
      detailedQC: row.qiRiskEvaluatedSamples > 0,
      commercialGroup: getPushGroupKey(row)

    }))
);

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
       <th>QC Coverage</th>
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
<td style="text-align:center; white-space:nowrap;">

  <span style="color:${
    group.qiEvaluatedPallets === 0
      ? "#94a3b8"
      : group.qiEvaluatedPallets === group.qiTotalPallets
        ? "#16a34a"
        : "#d97706"
  }; font-weight:600;">

    ${group.qiEvaluatedPallets}/${group.qiTotalPallets}

  </span>

  ${
    group.qiReferencePallets > 0
      ? `<div style="
          color:#2563eb;
          font-size:11px;
          margin-top:3px;
          font-weight:500;
        ">
          +${group.qiReferencePallets} Ref.
        </div>`
      : ""
  }

</td>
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

"QC Coverage":
  `${group.qiEvaluatedPallets}/${group.qiTotalPallets}` +
  (
    group.qiReferencePallets > 0
      ? ` (+${group.qiReferencePallets} Ref.)`
      : ""
  ),

"QC Evidence": group.qiEvidenceType || "No QC Evidence",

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
{ wch: 22 }, // QC Coverage
{ wch: 20 }, // QC Evidence
{ wch: 65 }, // Main Concerns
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

document.getElementById("pushRiskFilter")
  ?.addEventListener("change", renderPushItemsReport);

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

  const started = performance.now();

  // 🫘 1 — LOAD GRAPE SAMPLES

  const samples = [];
  const batchSize = 500;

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
        brix,
        inspection_date,
        comments
      `)
      .ilike("commodity", "Grapes")
      .order("id", { ascending: true })
      .range(start, start + batchSize - 1);

    if (error) throw error;

    samples.push(...(data || []));

    if (!data || data.length < batchSize) break;

  }

  console.log("🫘 QI — SAMPLES LOADED", {
    records: samples.length,
    milliseconds: Math.round(
      performance.now() - started
    )
  });


  // 🫘 2 — LOAD INSPECTION HEADERS

  const headerStarted = performance.now();

  const inspectionIds = [...new Set(
    samples.map(s => s.inspection_id)
      .filter(id => id != null)
  )];

  const inspectionMap = new Map();

  const headerBatchSize = 100;

  for (
    let i = 0;
    i < inspectionIds.length;
    i += headerBatchSize
  ) {

    const ids = inspectionIds.slice(
      i,
      i + headerBatchSize
    );

    const { data, error } = await supabaseClient
      .from("qc_inspections")
      .select(`
        id,
        inspection_type,
        inspection_date,
        po_number,
        lot_number,
        receiving_entry,
        container,
        location,
        source_sheet_id
      `)
      .in("id", ids)
      .in("inspection_type", [
        "Inbound",
        "Reinspection"
      ])
      .gte("inspection_date", "2026-07-13");

    if (error) throw error;

    (data || []).forEach(header => {

      inspectionMap.set(
        header.id,
        header
      );

    });

  }

  const validSamples = samples.filter(sample =>
    inspectionMap.has(sample.inspection_id)
  );

  console.log("🫘 QI — HEADERS LOADED", {
    headers: inspectionMap.size,
    validSamples: validSamples.length,
    milliseconds: Math.round(
      performance.now() - headerStarted
    )
  });


  // 🫘 3 — LOAD SAMPLE DEFECTS

  const defectStarted = performance.now();

  const defectsBySample = new Map();

  const sampleIds = validSamples.map(
    sample => sample.id
  );

  const defectBatchSize = 100;
  const defectPageSize = 500;

  let totalDefects = 0;

  for (
    let i = 0;
    i < sampleIds.length;
    i += defectBatchSize
  ) {

    const ids = sampleIds.slice(
      i,
      i + defectBatchSize
    );

    for (
      let offset = 0;
      ;
      offset += defectPageSize
    ) {

      const { data, error } = await supabaseClient
        .from("qc_inspection_defects")
        .select(`
          id,
          sample_id,
          defect_name,
          defect_value,
          unit
        `)
        .in("sample_id", ids)
        .order("id", { ascending: true })
        .range(
          offset,
          offset + defectPageSize - 1
        );

      if (error) throw error;

      (data || []).forEach(defect => {

        if (!defectsBySample.has(defect.sample_id)) {

          defectsBySample.set(
            defect.sample_id,
            []
          );

        }

        defectsBySample.get(defect.sample_id).push({

          defect_name: defect.defect_name,
          defect_value: defect.defect_value,
          unit: defect.unit

        });

        totalDefects++;

      });

      if (
        !data ||
        data.length < defectPageSize
      ) break;

    }

  }

  console.log("🫘 QI — DEFECTS LOADED", {
    records: totalDefects,
    samplesWithDefects: defectsBySample.size,
    milliseconds: Math.round(
      performance.now() - defectStarted
    )
  });


  // 🫘 4 — REBUILD ORIGINAL QC STRUCTURE

  const allRows = validSamples.map(sample => ({

    ...sample,

    qc_inspections:
      inspectionMap.get(sample.inspection_id),

    qc_inspection_defects:
      defectsBySample.get(sample.id) || []

  }));


  // 🫘 5 — DATA INTEGRITY SUMMARY

  console.log("🫘 QI — INDEPENDENT LOAD SUMMARY", {

    originalSamples: samples.length,

    validSamples: allRows.length,

    inspectionHeaders: inspectionMap.size,

    totalDefects,

    inbound: allRows.filter(sample =>
      sample.qc_inspections.inspection_type ===
        "Inbound"
    ).length,

    reinspections: allRows.filter(sample =>
      sample.qc_inspections.inspection_type ===
        "Reinspection"
    ).length,

    milliseconds: Math.round(
      performance.now() - started
    )

  });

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

  const { data: status, error: statusError } =
    await supabaseClient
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
  const parallelRequests = 2;

  const offsets = [];

  for (
    let start = 0;
    start < status.total_records;
    start += batchSize
  ) {

    offsets.push(start);

  }

  for (
    let i = 0;
    i < offsets.length;
    i += parallelRequests
  ) {

    const currentBatch = offsets.slice(
      i,
      i + parallelRequests
    );

    const results = await Promise.all(

      currentBatch.map(async start => {

        const { data, error } =
          await supabaseClient
            .from("decofrut_qc_scores")
            .select("data")
            .eq("upload_id", status.active_upload_id)
            .order("id", { ascending: true })
            .range(start, start + batchSize - 1);

        if (error) {
          throw new Error(error.message);
        }

        return data.map(record => record.data);

      })

    );

    results.forEach(batch => {
      allRows.push(...batch);
    });

  }

  if (allRows.length !== status.total_records) {

    throw new Error(
      "Incomplete Decofrut QC recovery."
    );

  }

  console.log(
    "🫘 Decofrut QC recovered:",
    allRows.length
  );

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
