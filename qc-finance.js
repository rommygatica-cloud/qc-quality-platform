// ======================================================
// 🫘 QC ADMINISTRATION — FINANCE & COST INTELLIGENCE
// ======================================================

console.log("🫘 QC FINANCE — MODULE LOADED");
// 🫘 QC FINANCE — SECURE ACCESS

(() => {

  let accessGranted = false;
  let authorizedUserId = null;
  let accessVersion = 0;

  window.canAccessQCAdministration = function () {
    return accessGranted === true &&
           authorizedUserId !== null;
  };

  window.resetQCFinanceAccess = function () {

    accessVersion++;
    accessGranted = false;
    authorizedUserId = null;

    const menu = document.getElementById("qcAdministrationMenu");

    if (menu) {
      menu.hidden = true;
      menu.style.display = "none";
    }

    const content = document.getElementById("qcAdministrationContent");

    if (content) {
      content.innerHTML = "";
    }

  };

  window.refreshQCFinanceAccess = async function (userId) {

    window.resetQCFinanceAccess();

    if (!userId) return false;

    authorizedUserId = userId;

    const version = accessVersion;

    try {

      const { data, error } = await supabaseClient
        .rpc("has_qc_finance_access", {
          p_permission_key: "finance.view"
        });

      const { data: sessionData } =
        await supabaseClient.auth.getSession();

      if (version !== accessVersion) return false;

      accessGranted =
        !error &&
        data === true &&
        sessionData?.session?.user?.id === userId;

      console.log("🫘 QC FINANCE — ACCESS:", accessGranted);

      return accessGranted;

    } catch (error) {

      if (version === accessVersion) {
        window.resetQCFinanceAccess();
      }

      console.error("🫘 QC FINANCE — ACCESS ERROR", error);

      return false;

    }

  };

  supabaseClient.auth.onAuthStateChange((event, session) => {

    if (
      event === "SIGNED_OUT" ||
      event === "PASSWORD_RECOVERY" ||
      !session ||
      (
        authorizedUserId &&
        session.user.id !== authorizedUserId
      )
    ) {
      window.resetQCFinanceAccess();
    }

  });

})();

// ======================================================
// 🫘 QC ADMINISTRATION — HOME
// ======================================================

window.openQCAdministration = function () {

  const content = document.getElementById("qcAdministrationContent");

  if (!content) return;

  if (!window.canAccessQCAdministration()) {
    content.innerHTML = "";
    return;
  }

  content.innerHTML = `

    <div class="qaHomeGrid"
         style="display:grid;
                grid-template-columns:repeat(auto-fit,minmax(240px,1fr));
                gap:18px;">

      <article class="stat qaHomeCard"
         role="button"
         tabindex="0"
         onclick="openQCInvoiceControl()"
         onkeydown="if(event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openQCInvoiceControl(); }">

  <b>🧾 Invoice Control</b>
        <span>Register, review, and reconcile provider invoices.</span>
      </article>

      <article class="stat qaHomeCard"
         role="button"
         tabindex="0"
         onclick="openQCProviderRates()"
         onkeydown="if(event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openQCProviderRates(); }">
  <b>💵 Provider Rates</b>
        <span>Manage contractual rates, billing models, and rate history.</span>
      </article>

      <article class="stat qaHomeCard">
        <b>📊 Cost Intelligence</b>
        <span>Compare inspection costs, historical expenses, and potential savings.</span>
      </article>

      <article class="stat qaHomeCard">
        <b>👥 Workforce Management</b>
        <span>Monitor staffing, working hours, and operational coverage.</span>
      </article>

    </div>

  `;

};

// ======================================================
// 🫘 QC FINANCE — PROVIDER RATES
// ======================================================

window.openQCProviderRates = async function () {

  if (!window.canAccessQCAdministration()) return;

  const content = document.getElementById("qcAdministrationContent");

  if (!content) return;

  content.innerHTML = `
    <section class="qaPanel">

      <button class="secondaryBtn"
              onclick="openQCAdministration()">
        ← Back
      </button>

      <div class="qaPanelHeader" style="margin-top:18px;">
        <div>
          <h2>💵 Provider Rates</h2>
          <p>Manage provider contracts and billing rates.</p>
        </div>
      </div>
      <div class="qaToolbar" style="margin-bottom:18px;">
  <button
    id="qcFinanceAddProviderBtn"
    class="primaryBtn"
    hidden
    style="display:none;"
    onclick="window.openQCProviderForm?.()">
    + Add Provider
  </button>
</div>
      <div id="qcFinanceProvidersList">
        Loading providers...
      </div>

    </section>
  `;

  const list = document.getElementById("qcFinanceProvidersList");

  const [
  { data, error },
  manageAccess
] = await Promise.all([

  supabaseClient
    .from("qc_finance_providers")
    .select("id, provider_code, provider_name, is_active")
    .order("provider_name"),

  supabaseClient.rpc("has_qc_finance_access", {
    p_permission_key: "finance.manage"
  })

]);

  if (
    !list?.isConnected ||
    !window.canAccessQCAdministration() ||
    !document.getElementById("qc-administration")?.classList.contains("active")
  ) return;

  if (error) {
    console.error("🫘 QC FINANCE — PROVIDER ERROR", error);
    list.textContent = "Unable to load providers.";
    return;
  }

  console.log("🫘 QC FINANCE — PROVIDERS LOADED:", data?.length);
  const addButton = document.getElementById("qcFinanceAddProviderBtn");

if (addButton) {

  const canManage =
    !manageAccess.error &&
    manageAccess.data === true;

  addButton.hidden = !canManage;
  addButton.style.display = canManage ? "" : "none";

}
  list.innerHTML = "";

  (data || []).forEach(provider => {

    const card = document.createElement("article");
    card.className = "stat";
    card.style.marginBottom = "12px";

    const name = document.createElement("b");
    name.textContent = provider.provider_name;

    const status = document.createElement("span");
    status.textContent = provider.is_active ? "Active" : "Inactive";

    const ratesButton = document.createElement("button");

ratesButton.type = "button";
ratesButton.className = "secondaryBtn";
ratesButton.textContent = "View Rates";
ratesButton.style.marginTop = "12px";

ratesButton.onclick = () => openQCProviderRateList(provider);

card.append(name, status, ratesButton);
list.appendChild(card);

  });

  if (!data?.length) {
    list.textContent = "No providers registered.";
  }

};

// ======================================================
// 🫘 QC FINANCE — ADD PROVIDER
// ======================================================

window.openQCProviderForm = function () {

  if (!window.canAccessQCAdministration()) return;

  const addButton = document.getElementById("qcFinanceAddProviderBtn");

  if (!addButton || addButton.hidden) return;

  const content = document.getElementById("qcAdministrationContent");

  if (!content) return;

  content.innerHTML = `
    <section class="qaPanel">

      <button class="secondaryBtn"
              onclick="openQCProviderRates()">
        ← Back
      </button>

      <div class="qaPanelHeader" style="margin-top:18px;">
        <div>
          <h2>Add Provider</h2>
          <p>Register a new inspection service provider.</p>
        </div>
      </div>

      <form id="qcFinanceProviderForm"
            class="adminForm"
            style="max-width:600px;">

        <label>Provider Code *</label>
        <input name="provider_code"
               placeholder="e.g. DECOFRUT"
               maxlength="32"
               required>

        <label>Provider Name *</label>
        <input name="provider_name"
               placeholder="Legal company name"
               maxlength="200"
               required>

        <label>Notes</label>
        <textarea name="notes"
                  placeholder="Contract or service information..."
                  rows="4"
                  maxlength="2000"></textarea>

        <div style="display:flex; gap:10px; margin-top:16px;">

          <button type="button"
                  class="secondaryBtn"
                  onclick="openQCProviderRates()">
            Cancel
          </button>

          <button type="submit" class="primaryBtn">
            Save Provider
          </button>

        </div>

        <div id="qcFinanceProviderResult"
             role="status"></div>

      </form>

    </section>
  `;

  const form = document.getElementById("qcFinanceProviderForm");
  const result = document.getElementById("qcFinanceProviderResult");

  form.addEventListener("submit", async event => {

    event.preventDefault();

    if (!window.canAccessQCAdministration()) return;

    const values = new FormData(form);

    const code = String(values.get("provider_code") || "")
      .trim().toUpperCase();

    const name = String(values.get("provider_name") || "").trim();

    if (!/^[A-Z0-9_-]{2,32}$/.test(code) || !name) {

      result.textContent = "Please enter a valid provider code and name.";
      return;

    }

    const saveButton = form.querySelector('[type="submit"]');

    if (saveButton.disabled) return;

    saveButton.disabled = true;
    result.textContent = "Saving provider...";

    try {

      const { error } = await supabaseClient
        .rpc("create_qc_finance_provider", {

          p_provider_code: code,
          p_provider_name: name,
          p_notes: values.get("notes") || null

        });

      if (
        !form.isConnected ||
        !window.canAccessQCAdministration() ||
        !document.getElementById("qc-administration")?.classList.contains("active")
      ) return;

      if (error) throw error;

      console.log("🫘 QC FINANCE — PROVIDER CREATED");

      window.openQCProviderRates();

    } catch (error) {

      console.error("🫘 QC FINANCE — SAVE PROVIDER ERROR", error);

      if (form.isConnected) {
        result.textContent = error.code === "23505"
          ? "This provider code already exists."
          : "Unable to save provider. Please check your information.";
      }

    } finally {

      if (saveButton.isConnected) {
        saveButton.disabled = false;
      }

    }

  });

};

// ======================================================
// 🫘 QC FINANCE — PROVIDER RATE HISTORY
// ======================================================

window.openQCProviderRateList = async function (provider) {

  if (!window.canAccessQCAdministration() || !provider?.id) return;

  const content = document.getElementById("qcAdministrationContent");

  if (!content) return;

  content.innerHTML = `
    <section class="qaPanel">

      <button class="secondaryBtn"
              onclick="openQCProviderRates()">
        ← Back
      </button>

      <div class="qaPanelHeader" style="margin-top:18px;">
        <div>
          <h2 id="qcRateProviderTitle"></h2>
          <p>Contract rates and historical pricing.</p>
        </div>
      </div>
<div class="qaToolbar" style="margin-bottom:18px;">

  <button
    id="qcFinanceAddRateBtn"
    class="primaryBtn"
    hidden
    style="display:none;">
    + Add Rate
  </button>

</div>
      <div id="qcProviderRatesTable">
        Loading rates...
      </div>

    </section>
  `;

  document.getElementById("qcRateProviderTitle").textContent =
    provider.provider_name;

  const panel = document.getElementById("qcProviderRatesTable");

  const { data, error } = await supabaseClient
    .from("qc_finance_rates")
    .select(`
  id,
  updated_at,
  contract_reference,
  notes,
  last_correction_reason,
  last_corrected_at,
  rate_code,
      rate_name,
      service_type,
      billing_unit,
      location_scope,
      location_code,
      unit_rate,
      currency,
      included_samples,
      rate_purpose,
      effective_from,
      effective_to
    `)
    .eq("provider_id", provider.id)
    .order("effective_from", { ascending: false });

  if (
    !panel.isConnected ||
    !window.canAccessQCAdministration() ||
    !document.getElementById("qc-administration")?.classList.contains("active")
  ) return;

  if (error) {

    console.error("🫘 QC FINANCE — RATE LOAD ERROR", error);
    panel.textContent = "Unable to load provider rates.";
    return;

  }

  console.log("🫘 QC FINANCE — RATES LOADED:", data?.length);
  const manageAccess = await supabaseClient
  .rpc("has_qc_finance_access", {
    p_permission_key: "finance.manage"
  });

if (
  !panel.isConnected ||
  !window.canAccessQCAdministration() ||
  !document.getElementById("qc-administration")?.classList.contains("active")
) return;

const addRateButton = document.getElementById("qcFinanceAddRateBtn");

if (addRateButton) {

  const canManage =
    !manageAccess.error &&
    manageAccess.data === true &&
    provider.is_active === true;

  addRateButton.hidden = !canManage;
  addRateButton.style.display = canManage ? "" : "none";

  addRateButton.onclick = () => {
    window.openQCFinanceRateForm?.(provider);
  };

}

  if (!data?.length) {

    panel.textContent = "No rates registered for this provider.";
    return;

  }

  panel.innerHTML = "";

  data.forEach(rate => {

    const card = document.createElement("article");
    card.className = "stat";
    card.style.marginBottom = "12px";

    const title = document.createElement("b");
    title.textContent = rate.rate_name;

    const amount = document.createElement("span");
    amount.textContent =
      `${rate.currency} ${rate.unit_rate} / ${rate.billing_unit.replaceAll("_", " ")}`;

    const validity = document.createElement("span");
    validity.textContent =
      `${rate.rate_purpose} | ${rate.effective_from} — ${rate.effective_to || "Open-ended"}`;

    const details = document.createElement("span");

details.textContent = [
  rate.rate_code,
  rate.location_scope === "all"
    ? "All Locations"
    : rate.location_code,
  rate.included_samples != null
    ? `${rate.included_samples} samples included`
    : null
].filter(Boolean).join(" | ");

const reference = document.createElement("span");

reference.textContent = rate.contract_reference
  ? `Reference: ${rate.contract_reference}`
  : "";

card.append(title, amount, validity, details, reference);

if (rate.last_corrected_at) {

  const correction = document.createElement("span");

  correction.textContent =
    `Corrected: ${rate.last_correction_reason || "See audit history"}`;

  card.appendChild(correction);

}

if (!manageAccess.error && manageAccess.data === true) {

  const editButton = document.createElement("button");

  editButton.type = "button";
  editButton.className = "secondaryBtn";
  editButton.textContent = "✏️ Edit Rate";
  editButton.style.marginTop = "12px";

  editButton.onclick = () => {
    window.editQCFinanceRate?.(provider, rate);
  };

  card.appendChild(editButton);

}

panel.appendChild(card);

  });

};
// ======================================================
// 🫘 QC FINANCE — ADD RATE FORM
// ======================================================

window.openQCFinanceRateForm = function (provider, rate = null) {

  const editing = Boolean(rate?.id);

  if (!window.canAccessQCAdministration() || !provider?.id) return;

  const addButton = document.getElementById("qcFinanceAddRateBtn");

  if (!editing && (!addButton || addButton.hidden)) return;

  const content = document.getElementById("qcAdministrationContent");

  if (!content) return;

  content.innerHTML = `
    <section class="qaPanel">

      <button type="button"
              id="qcRateBackBtn"
              class="secondaryBtn">
        ← Back
      </button>

      <div class="qaPanelHeader" style="margin-top:18px;">
        <div>
          <h2>${editing ? "Edit Rate" : "Add Rate"}</h2>
          <p id="qcRateFormProvider"></p>
        </div>
      </div>

      <form id="qcFinanceRateForm"
            class="adminForm"
            style="max-width:850px;">

        <label>Rate Code *</label>
        <input name="rate_code"
               placeholder="e.g. EPP_CONTAINER"
               required>

        <label>Rate Name *</label>
        <input name="rate_name"
               placeholder="e.g. EPP Inbound Container"
               required>

        <label>Service Type *</label>
        <select name="service_type" required>
          <option value="inbound">Inbound</option>
          <option value="repack">Repack</option>
          <option value="qa">QA</option>
          <option value="reinspection">Reinspection</option>
          <option value="account_management">Account Management</option>
          <option value="operations">Operations</option>
          <option value="other">Other</option>
        </select>

        <label>Billing Unit *</label>
        <select name="billing_unit" required>
          <option value="">Select billing unit</option>
          <option value="container">Per Container</option>
          <option value="box">Per Box</option>
          <option value="extra_sample">Per Extra Sample</option>
          <option value="awb">Per AWB</option>
          <option value="inspector_month">Inspector / Month</option>
          <option value="inspector_half_month">Inspector / Half Month</option>
          <option value="fixed_service">Fixed Service</option>
          <option value="other">Other</option>
        </select>

        <label>Location Scope *</label>
        <select name="location_scope" required>
          <option value="all">All Locations</option>
          <option value="region">Region</option>
          <option value="warehouse">Warehouse</option>
        </select>

        <label>Location Code</label>
        <input name="location_code"
               value="*"
               placeholder="e.g. EPP"
               disabled>

        <label>Unit Rate *</label>
        <input name="unit_rate"
               type="number"
               step="0.0001"
               min="0"
               placeholder="0.00"
               required>

        <label>Currency *</label>
        <select name="currency" required>
          <option value="USD">USD</option>
          <option value="CAD">CAD</option>
          <option value="EUR">EUR</option>
        </select>

        <label>Included Samples</label>
        <input name="included_samples"
               type="number"
               min="0"
               step="1"
               placeholder="e.g. 8">

        <label>Rate Purpose *</label>
        <select name="rate_purpose" required>
          <option value="contract">Actual Contract</option>
          <option value="scenario">Cost Simulation</option>
        </select>

        <label>Effective From *</label>
        <input name="effective_from"
               type="date"
               required>

        <label>Effective To</label>
        <input name="effective_to"
               type="date">

        <label>Contract / Evidence Reference</label>
        <input name="contract_reference"
               placeholder="Contract, quote or agreement reference">

        <label>Notes</label>
        <textarea name="notes" rows="3"></textarea>

        <label style="display:flex; align-items:center; gap:8px;">
          <input type="checkbox"
                 name="close_previous"
                 style="width:auto;">
          Close previous version of this rate
        </label>

        <div style="display:flex; gap:10px; margin-top:18px;">

          <button type="button"
                  id="qcRateCancelBtn"
                  class="secondaryBtn">
            Cancel
          </button>

          <button type="submit"
                  class="primaryBtn"
                  disabled>
            Save Rate
          </button>

        </div>

        <div id="qcFinanceRateResult" role="status"></div>

      </form>

    </section>
  `;

  document.getElementById("qcRateFormProvider").textContent =
    provider.provider_name;

  document.getElementById("qcRateBackBtn").onclick =
    () => openQCProviderRateList(provider);

  document.getElementById("qcRateCancelBtn").onclick =
    () => openQCProviderRateList(provider);

  const form = document.getElementById("qcFinanceRateForm");

  const scope = form.elements.location_scope;
  const location = form.elements.location_code;

  scope.onchange = () => {

    location.disabled = scope.value === "all";
    location.required = scope.value !== "all";
    location.value = scope.value === "all" ? "*" : "";

  };

const saveButton = form.querySelector('[type="submit"]');
const result = document.getElementById("qcFinanceRateResult");

if (editing) {

  const fields = [
    "rate_code",
    "rate_name",
    "service_type",
    "billing_unit",
    "location_scope",
    "unit_rate",
    "currency",
    "included_samples",
    "rate_purpose",
    "effective_from",
    "effective_to",
    "contract_reference",
    "notes"
  ];

  fields.forEach(field => {
    form.elements[field].value = rate[field] ?? "";
  });

  scope.onchange();

  location.value = rate.location_code || "*";

  const closePrevious = form.elements.close_previous;

  if (closePrevious) {
    closePrevious.checked = false;
    closePrevious.closest("label").style.display = "none";
  }

  const reasonBox = document.createElement("div");

  reasonBox.innerHTML = `
    <label>Correction Reason *</label>
    <textarea name="correction_reason"
              rows="3"
              required
              placeholder="Explain why this rate requires correction..."></textarea>
  `;

  form.insertBefore(reasonBox, saveButton.parentElement);

  saveButton.textContent = "Save Correction";

}

saveButton.disabled = false;

form.addEventListener("submit", async event => {

  event.preventDefault();

  if (
    !window.canAccessQCAdministration() ||
    saveButton.disabled
  ) return;

  const values = new FormData(form);

  const read = key => String(values.get(key) ?? "").trim();

  const payload = {

    provider_id: provider.id,
    rate_code: read("rate_code").toUpperCase(),
    rate_name: read("rate_name"),

    service_type: read("service_type"),
    billing_unit: read("billing_unit"),

    location_scope: read("location_scope"),

    location_code: read("location_scope") === "all"
      ? "*"
      : read("location_code").toUpperCase(),

    unit_rate: read("unit_rate"),
    currency: read("currency"),

    included_samples: read("included_samples") || null,

    rate_purpose: read("rate_purpose"),

    effective_from: read("effective_from"),
    effective_to: read("effective_to") || null,

    contract_reference: read("contract_reference") || null,
    notes: read("notes") || null

  };

  const closePrevious = values.has("close_previous");
  const correctionReason = read("correction_reason");

if (editing && !correctionReason) {

  result.textContent = "Correction reason is required.";
  return;

}

  if (
    !payload.rate_code ||
    !payload.rate_name ||
    !payload.location_code
  ) {

    result.textContent = "Please complete all required fields.";
    return;

  }

  if (
    payload.effective_to &&
    payload.effective_to < payload.effective_from
  ) {

    result.textContent = "Effective To cannot precede Effective From.";
    return;

  }

  if (
    payload.rate_purpose === "contract" &&
    !payload.contract_reference
  ) {

    result.textContent = "Please enter a contract or evidence reference.";
    return;

  }

  if (closePrevious && !confirm(
    "Close the previous overlapping version of this rate?"
  )) return;

  saveButton.disabled = true;
  result.textContent = "Saving rate...";

  try {

    const { error } = editing

  ? await supabaseClient.rpc("correct_qc_finance_rate", {

      p_rate_id: rate.id,
      p_expected_updated_at: rate.updated_at,
      p_data: payload,
      p_reason: correctionReason

    })

  : await supabaseClient.rpc("create_qc_finance_rate", {

      p_data: payload,
      p_close_previous: closePrevious

    });

    if (
      !form.isConnected ||
      !window.canAccessQCAdministration() ||
      !document.getElementById("qc-administration")?.classList.contains("active")
    ) return;

    if (error) throw error;

    console.log(
  editing
    ? "🫘 QC FINANCE — RATE CORRECTED"
    : "🫘 QC FINANCE — RATE CREATED"
);

    window.openQCProviderRateList(provider);

  } catch (error) {

    console.error("🫘 QC FINANCE — RATE SAVE ERROR", error);

    if (form.isConnected) {
      result.textContent = error.message || "Unable to save rate.";
    }

  } finally {

    if (saveButton.isConnected) {
      saveButton.disabled = false;
    }

  }

});

};
// 🫘 QC FINANCE — EDIT EXISTING RATE

window.editQCFinanceRate = function (provider, rate) {

  if (!window.canAccessQCAdministration() || !rate?.id) return;

  window.openQCFinanceRateForm(provider, rate);

};
// ======================================================
// 🫘 QC FINANCE — INVOICE CONTROL
// ======================================================

window.openQCInvoiceControl = async function () {

  if (!window.canAccessQCAdministration()) return;

  const content =
    document.getElementById("qcAdministrationContent");

  if (!content) return;

  content.innerHTML = `

    <section class="qaPanel">

      <button class="secondaryBtn"
              onclick="openQCAdministration()">
        ← Back
      </button>

      <div class="qaPanelHeader" style="margin-top:18px;">

        <div>
          <h2>🧾 Invoice Control</h2>
          <p>Review and reconcile provider invoices.</p>
        </div>

      </div>

      <div class="qaToolbar" style="margin-bottom:18px;">

        <button
          id="qcFinanceAddInvoiceBtn"
          class="primaryBtn"
          hidden
          style="display:none;">
          + New Invoice
        </button>

      </div>

      <div id="qcFinanceInvoicesList">
        Loading invoices...
      </div>

    </section>

  `;
const list =
  document.getElementById("qcFinanceInvoicesList");

const [
  invoiceResponse,
  manageAccess
] = await Promise.all([

  supabaseClient
    .from("qc_finance_invoices")
    .select(`
      id,
      provider_id,
      document_type,
      invoice_number,
      invoice_date,
      service_period_start,
      service_period_end,
      currency,
      invoice_total,
      invoice_status,
      provider:qc_finance_providers(
        provider_name,
        provider_code
      )
    `, { count: "exact" })
    .order("invoice_date", { ascending: false })
    .order("id")
    .limit(100),

  supabaseClient.rpc("has_qc_finance_access", {
    p_permission_key: "finance.manage"
  })

]);

if (
  !list?.isConnected ||
  !window.canAccessQCAdministration() ||
  !document.getElementById("qc-administration")
    ?.classList.contains("active")
) return;

if (invoiceResponse.error) {

  console.error(
    "🫘 QC FINANCE — INVOICE LOAD ERROR",
    invoiceResponse.error.code
  );

  list.textContent = "Unable to load invoices.";
  return;

}

const addInvoiceBtn =
  document.getElementById("qcFinanceAddInvoiceBtn");

if (
  addInvoiceBtn &&
  !manageAccess.error &&
  manageAccess.data === true
) {

  addInvoiceBtn.hidden = false;
  addInvoiceBtn.style.display = "";

  addInvoiceBtn.onclick = () => {
    window.openQCInvoiceForm();
  };

}

const invoices = invoiceResponse.data || [];

if (!invoices.length) {
  list.textContent = "No invoices registered.";
  return;
}

list.innerHTML = "";

const summary = document.createElement("p");

summary.textContent =
  `Showing ${invoices.length} of ${
    invoiceResponse.count ?? invoices.length
  } invoices`;

const wrapper = document.createElement("div");
wrapper.style.overflowX = "auto";

const table = document.createElement("table");
table.style.width = "100%";
table.style.borderCollapse = "collapse";

table.innerHTML = `
  <thead>
    <tr>
      <th>Invoice #</th>
      <th>Provider</th>
      <th>Type</th>
      <th>Invoice Date</th>
      <th>Service Period</th>
      <th>Total</th>
      <th>Status</th>
      <th>Details</th>
    </tr>
  </thead>
  <tbody></tbody>
`;

const tbody = table.querySelector("tbody");

invoices.forEach(invoice => {

  const row = document.createElement("tr");

  const amount = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: invoice.currency,
    currencyDisplay: "code"
  }).format(Number(invoice.invoice_total));

  const period = [
    invoice.service_period_start,
    invoice.service_period_end
  ].filter(Boolean).join(" — ");

  const values = [
    invoice.invoice_number,
    invoice.provider?.provider_name || "Unknown",
    invoice.document_type === "credit_note"
      ? "Credit Note"
      : "Invoice",
    invoice.invoice_date,
    period || "—",
    amount,
    invoice.invoice_status.replaceAll("_", " ")
  ];

  values.forEach(value => {

    const cell = document.createElement("td");

    cell.textContent = value;
    cell.style.padding = "12px";
    cell.style.borderBottom = "1px solid #e5e7eb";

    row.appendChild(cell);

  });

  const actionCell = document.createElement("td");

actionCell.style.padding = "10px";

const detailsButton = document.createElement("button");

detailsButton.type = "button";
detailsButton.className = "secondaryBtn";
detailsButton.textContent = "View Details";

detailsButton.onclick = () => {
  window.openQCInvoiceDetails(invoice.id);
};

actionCell.appendChild(detailsButton);
row.appendChild(actionCell);
  tbody.appendChild(row);

});

wrapper.appendChild(table);
list.append(summary, wrapper);
};
// ======================================================
// 🫘 QC FINANCE — NEW INVOICE
// ======================================================

window.openQCInvoiceForm = async function () {

  if (!window.canAccessQCAdministration()) return;

  const content =
    document.getElementById("qcAdministrationContent");

  if (!content) return;

  content.innerHTML = `

    <section class="qaPanel">

      <button class="secondaryBtn"
              onclick="openQCInvoiceControl()">
        ← Back
      </button>

      <div class="qaPanelHeader" style="margin-top:18px;">

        <div>
          <h2>New Invoice</h2>
          <p>Register a provider billing document.</p>
        </div>

      </div>

      <form id="qcFinanceInvoiceForm"
            class="adminForm"
            style="max-width:800px;">

        <label>Provider *</label>
        <select name="provider_id" required>
          <option value="">Select provider</option>
        </select>

        <label>Document Type *</label>
        <select name="document_type" required>
          <option value="invoice">Invoice</option>
          <option value="credit_note">Credit Note</option>
        </select>

        <label>Invoice Number *</label>
        <input name="invoice_number" type="text" required>

        <label>Invoice Date *</label>
        <input name="invoice_date" type="date" required>

        <label>Received Date</label>
        <input name="received_date" type="date">

        <label>Due Date</label>
        <input name="due_date" type="date">

        <label>Service Period Start</label>
        <input name="service_period_start" type="date">

        <label>Service Period End</label>
        <input name="service_period_end" type="date">

        <label>Currency *</label>
        <input name="currency"
               type="text"
               value="USD"
               maxlength="3"
               pattern="[A-Za-z]{3}"
               required>

        <label>Reported Subtotal</label>
        <input name="reported_subtotal"
               type="number" step="0.01">

        <label>Reported Tax</label>
        <input name="reported_tax"
               type="number" step="0.01">

        <label>Invoice Total *</label>
        <input name="invoice_total"
               type="number" step="0.01" required>

        <label>Document Reference</label>
        <input name="document_reference" type="text">

        <label>Notes</label>
        <textarea name="notes" rows="4"></textarea>

        <button type="submit"
                class="primaryBtn"
                disabled>
          Save Invoice
        </button>

        <div id="qcFinanceInvoiceResult"
             aria-live="polite"></div>

      </form>

    </section>

  `;
const form =
  document.getElementById("qcFinanceInvoiceForm");

const [
  providerResponse,
  manageAccess
] = await Promise.all([

  supabaseClient
    .from("qc_finance_providers")
    .select("id, provider_code, provider_name")
    .eq("is_active", true)
    .order("provider_name"),

  supabaseClient.rpc("has_qc_finance_access", {
    p_permission_key: "finance.manage"
  })

]);

if (
  !form?.isConnected ||
  !window.canAccessQCAdministration() ||
  !document.getElementById("qc-administration")
    ?.classList.contains("active")
) return;

if (
  manageAccess.error ||
  manageAccess.data !== true
) {
  form.textContent = "You are not authorized to register invoices.";
  return;
}

if (providerResponse.error) {
  form.textContent = "Unable to load providers.";
  return;
}

const providerSelect =
  form.elements.namedItem("provider_id");

(providerResponse.data || []).forEach(provider => {

  const option = document.createElement("option");

  option.value = provider.id;
  option.textContent = provider.provider_name;

  providerSelect.appendChild(option);

});
const documentType =
  form.elements.namedItem("document_type");

const invoiceTotal =
  form.elements.namedItem("invoice_total");

const updateInvoiceAmountRules = () => {

  if (documentType.value === "credit_note") {

    invoiceTotal.removeAttribute("min");
    invoiceTotal.max = "0";

  } else {

    invoiceTotal.removeAttribute("max");
    invoiceTotal.min = "0";

  }

};

documentType.addEventListener(
  "change",
  updateInvoiceAmountRules
);

updateInvoiceAmountRules();
const periodStart =
  form.elements.namedItem("service_period_start");

const periodEnd =
  form.elements.namedItem("service_period_end");

const validateServicePeriod = () => {

  periodEnd.min = periodStart.value || "";

  const invalidPeriod =
    periodStart.value &&
    periodEnd.value &&
    periodEnd.value < periodStart.value;

  periodEnd.setCustomValidity(
    invalidPeriod
      ? "Service period end cannot be before its start."
      : ""
  );

};

periodStart.addEventListener(
  "input",
  validateServicePeriod
);

periodEnd.addEventListener(
  "input",
  validateServicePeriod
);

validateServicePeriod();
const saveBtn =
  form.querySelector('button[type="submit"]');

const result =
  document.getElementById("qcFinanceInvoiceResult");

let saving = false;
let saved = false;

const isInvoiceFormCurrent = () =>
  form.isConnected &&
  window.canAccessQCAdministration() &&
  document.getElementById("qc-administration")
    ?.classList.contains("active");

form.elements.namedItem("notes").placeholder =
  "Operational notes only. Do not include sensitive financial details.";

form.addEventListener("submit", async event => {

  event.preventDefault();

  if (
    saving ||
    saved ||
    !isInvoiceFormCurrent() ||
    !form.reportValidity()
  ) return;

  const payload = Object.fromEntries(
    new FormData(form)
  );

  payload.invoice_number =
    payload.invoice_number.trim();

  payload.currency =
    payload.currency.trim().toUpperCase();

  if (!payload.invoice_number) {
    result.textContent = "Invoice number is required.";
    return;
  }

  saving = true;
  saveBtn.disabled = true;
  result.textContent = "Saving invoice...";

  try {

    const { data, error } =
      await supabaseClient.rpc(
        "create_qc_finance_invoice",
        { p_data: payload }
      );

    if (error) throw error;

    if (!data) {
      throw new Error("Invoice ID was not returned.");
    }

    saved = true;

    if (!isInvoiceFormCurrent()) return;

    result.textContent = "Invoice registered successfully.";

window.openQCInvoiceDetails(data);

  } catch (error) {

    if (!isInvoiceFormCurrent()) return;

    result.textContent = error.code === "23505"
      ? "This invoice is already registered for this provider."
      : "Unable to confirm invoice registration. Check the invoice list before retrying.";

  } finally {

    saving = false;

    if (isInvoiceFormCurrent()) {
      saveBtn.disabled = saved;
    }

  }

});

saveBtn.disabled = false;
};
// ======================================================
// 🫘 QC FINANCE — INVOICE DETAILS
// ======================================================

window.openQCInvoiceDetails = async function (invoiceId) {

  if (
    !window.canAccessQCAdministration() ||
    !invoiceId
  ) return;

  const content =
    document.getElementById("qcAdministrationContent");

  if (!content) return;

  content.innerHTML = `

    <section class="qaPanel">

      <button class="secondaryBtn"
              onclick="openQCInvoiceControl()">
        ← Back to Invoices
      </button>

      <div class="qaPanelHeader" style="margin-top:18px;">
        <div>
          <h2 id="qcFinanceInvoiceTitle">
            Invoice Details
          </h2>
          <p id="qcFinanceInvoiceSubtitle"></p>
        </div>
      </div>

      <div id="qcFinanceInvoiceSummary"></div>

      <div class="qaToolbar" style="margin:18px 0;">

        <button
          id="qcFinanceAddLineBtn"
          class="primaryBtn"
          hidden
          style="display:none;">
          + Add Service
        </button>

      </div>

      <div id="qcFinanceInvoiceLines">
        Loading invoice details...
      </div>

    </section>

  `;
const linesPanel =
  document.getElementById("qcFinanceInvoiceLines");

const [
  invoiceResponse,
  linesResponse,
  manageAccess
] = await Promise.all([

  supabaseClient
    .from("qc_finance_invoices")
    .select(`
      id,
      provider_id,
      invoice_number,
      document_type,
      invoice_date,
      service_period_start,
      service_period_end,
      currency,
      invoice_total,
      reported_subtotal,
      reported_tax,
      invoice_status,
      provider:qc_finance_providers(
        provider_name,
        provider_code
      )
    `)
    .eq("id", invoiceId)
    .maybeSingle(),

  supabaseClient
    .from("qc_finance_invoice_lines")
    .select(`
      id,
      line_number,
      service_type,
      billing_unit,
      description,
      reference_number,
      po,
      location_code,
      service_date,
      billed_quantity,
      billed_unit_rate,
      billed_amount,
      expected_quantity,
      expected_unit_rate,
      expected_amount,
      variance_amount,
      quantity_verified,
      review_status
    `, { count: "exact" })
    .eq("invoice_id", invoiceId)
    .order("line_number")
    .limit(100),

  supabaseClient.rpc("has_qc_finance_access", {
    p_permission_key: "finance.manage"
  })

]);

if (
  !linesPanel?.isConnected ||
  !window.canAccessQCAdministration() ||
  !document.getElementById("qc-administration")
    ?.classList.contains("active")
) return;

if (
  invoiceResponse.error ||
  !invoiceResponse.data ||
  linesResponse.error
) {
  linesPanel.textContent =
    "Unable to load invoice details.";

  return;
}

const invoice = invoiceResponse.data;
const lines = linesResponse.data || [];
const addLineBtn =
  document.getElementById("qcFinanceAddLineBtn");

if (
  addLineBtn &&
  !manageAccess.error &&
  manageAccess.data === true &&
  ["draft", "in_review", "disputed"]
    .includes(invoice.invoice_status)
) {

  addLineBtn.hidden = false;
  addLineBtn.style.display = "";

  addLineBtn.onclick = () => {
    window.openQCInvoiceLineForm(invoice);
  };

}
const money = value => {

  if (value === null || value === undefined) {
    return "Not available";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: invoice.currency,
    currencyDisplay: "code"
  }).format(Number(value));

};

document.getElementById(
  "qcFinanceInvoiceTitle"
).textContent =
  `${invoice.document_type === "credit_note"
    ? "Credit Note"
    : "Invoice"} #${invoice.invoice_number}`;

document.getElementById(
  "qcFinanceInvoiceSubtitle"
).textContent =
  `${invoice.provider?.provider_name || "Unknown provider"} | ${invoice.invoice_date}`;

const summary =
  document.getElementById("qcFinanceInvoiceSummary");

summary.style.display = "grid";
summary.style.gridTemplateColumns =
  "repeat(auto-fit, minmax(160px, 1fr))";
summary.style.gap = "14px";

const metrics = [
  ["Invoice Total", money(invoice.invoice_total)],
  ["Reported Subtotal", money(invoice.reported_subtotal)],
  ["Service Lines", linesResponse.count ?? lines.length],
  ["Status", invoice.invoice_status.replaceAll("_", " ")]
];

metrics.forEach(([label, value]) => {

  const card = document.createElement("article");
  card.className = "stat";

  const title = document.createElement("span");
  title.textContent = label;

  const amount = document.createElement("b");
  amount.textContent = value;

  card.append(title, amount);
  summary.appendChild(card);

});

if (!lines.length) {

  linesPanel.textContent =
    "No services registered for this invoice.";

  return;

}

linesPanel.innerHTML = "";

const loaded = document.createElement("p");

loaded.textContent =
  `Showing ${lines.length} of ${
    linesResponse.count ?? lines.length
  } service lines`;

const wrapper = document.createElement("div");
wrapper.style.overflowX = "auto";

const table = document.createElement("table");
table.style.width = "100%";
table.style.borderCollapse = "collapse";

table.innerHTML = `
  <thead>
    <tr>
      <th>Line #</th>
      <th>Service</th>
      <th>Reference</th>
      <th>Unit</th>
      <th>Billed Qty</th>
      <th>Billed Amount</th>
      <th>Expected Qty</th>
      <th>Expected Amount</th>
      <th>Variance</th>
      <th>Verification</th>
    </tr>
  </thead>
  <tbody></tbody>
`;

const tbody = table.querySelector("tbody");

lines.forEach(line => {

  const row = document.createElement("tr");

  const variance = line.quantity_verified
    ? money(line.variance_amount)
    : line.variance_amount !== null
      ? `${money(line.variance_amount)} (provisional)`
      : "Pending";

  const values = [
    line.line_number,
    line.description,
    line.reference_number || line.po || "—",
    line.billing_unit.replaceAll("_", " "),
    line.billed_quantity ?? "—",
    money(line.billed_amount),
    line.expected_quantity ?? "Pending",
    money(line.expected_amount),
    variance,
    line.quantity_verified
      ? "Quantity Verified"
      : "Pending Verification"
  ];

  values.forEach(value => {

    const cell = document.createElement("td");

    cell.textContent = value;
    cell.style.padding = "10px";
    cell.style.borderBottom = "1px solid #e5e7eb";

    row.appendChild(cell);

  });

  tbody.appendChild(row);

});

wrapper.appendChild(table);
linesPanel.append(loaded, wrapper);
};
// ======================================================
// 🫘 QC FINANCE — ADD SERVICE
// ======================================================

window.openQCInvoiceLineForm = async function (invoice) {

  if (
    !window.canAccessQCAdministration() ||
    !invoice?.id
  ) return;

  const content =
    document.getElementById("qcAdministrationContent");

  if (!content) return;

  content.innerHTML = `

    <section class="qaPanel">

      <button class="secondaryBtn"
              id="qcFinanceLineBackBtn">
        ← Back to Invoice
      </button>

      <div class="qaPanelHeader" style="margin-top:18px;">

        <div>
          <h2>Add Billed Service</h2>
          <p>Record the service as billed by the provider.</p>
        </div>

      </div>

      <form id="qcFinanceLineForm"
            class="adminForm"
            style="max-width:800px;">

        <label>Service Type *</label>
        <select name="service_type" required>
          <option value="">Select service</option>
          <option value="inbound">Inbound Inspection</option>
          <option value="repack">Repack</option>
          <option value="qa">Quality Assurance</option>
          <option value="reinspection">Reinspection</option>
          <option value="account_management">Account Management</option>
          <option value="operations">Operations</option>
          <option value="adjustment">Adjustment</option>
          <option value="tax">Tax</option>
          <option value="other">Other</option>
        </select>

        <label>Billing Unit *</label>
        <select name="billing_unit" required>
          <option value="">Select billing unit</option>
          <option value="container">Container</option>
          <option value="box">Box</option>
          <option value="awb">Air Waybill</option>
          <option value="extra_sample">Extra Sample</option>
          <option value="inspector_month">Inspector / Month</option>
          <option value="inspector_half_month">Inspector / Half Month</option>
          <option value="fixed_service">Fixed Service</option>
          <option value="other">Other</option>
        </select>

        <label>Description *</label>
        <input name="description" type="text" required>

        <label>Container / Hatch / AWB Reference</label>
        <input name="reference_number" type="text">

        <label>PO</label>
        <input name="po" type="text">

        <label>Service Location</label>
        <input name="location_code" type="text">

        <label>Service Date</label>
        <input name="service_date" type="date">

        <label>Service Period Start</label>
        <input name="service_period_start" type="date">

        <label>Service Period End</label>
        <input name="service_period_end" type="date">

        <label>Billed Quantity</label>
        <input name="billed_quantity"
               type="number" step="any">

        <label>Billed Unit Rate</label>
        <input name="billed_unit_rate"
               type="number" step="any">

        <label>Billed Amount *</label>
        <input name="billed_amount"
               type="number" step="0.01" required>

        <button type="submit"
                class="primaryBtn"
                disabled>
          Save Service
        </button>

        <div id="qcFinanceLineResult"
             aria-live="polite"></div>

      </form>

    </section>

  `;
const form =
  document.getElementById("qcFinanceLineForm");

document.getElementById(
  "qcFinanceLineBackBtn"
).onclick = () => {
  window.openQCInvoiceDetails(invoice.id);
};

const [
  currentInvoiceResponse,
  manageAccess
] = await Promise.all([

  supabaseClient
    .from("qc_finance_invoices")
    .select("id, invoice_status, currency")
    .eq("id", invoice.id)
    .maybeSingle(),

  supabaseClient.rpc("has_qc_finance_access", {
    p_permission_key: "finance.manage"
  })

]);

if (
  !form?.isConnected ||
  !window.canAccessQCAdministration() ||
  !document.getElementById("qc-administration")
    ?.classList.contains("active")
) return;

if (
  manageAccess.error ||
  manageAccess.data !== true
) {
  form.textContent =
    "You are not authorized to add invoice services.";

  return;
}

if (
  currentInvoiceResponse.error ||
  !currentInvoiceResponse.data
) {
  form.textContent = "Unable to load invoice.";
  return;
}

const currentInvoice = currentInvoiceResponse.data;

if (
  !["draft", "in_review", "disputed"]
    .includes(currentInvoice.invoice_status)
) {
  form.textContent =
    "This invoice is not open for editing.";

  return;
}
const saveBtn =
  form.querySelector('button[type="submit"]');

const result =
  document.getElementById("qcFinanceLineResult");

let saving = false;

form.addEventListener("submit", async event => {

  event.preventDefault();

if (
  saving ||
  !form.isConnected ||
  !window.canAccessQCAdministration() ||
  !document.getElementById("qc-administration")
    ?.classList.contains("active") ||
  !form.reportValidity()
) return;

  const payload = Object.fromEntries(
    new FormData(form)
  );

  payload.description = payload.description.trim();

  if (!payload.description) {
    result.textContent = "Service description is required.";
    return;
  }

  if (
    payload.service_period_start &&
    payload.service_period_end &&
    payload.service_period_end < payload.service_period_start
  ) {
    result.textContent = "Invalid service period.";
    return;
  }

  payload.invoice_id = currentInvoice.id;
  payload.quantity_verified = false;

  saving = true;
  saveBtn.disabled = true;

  result.textContent = "Saving service...";

  try {

    const { data, error } =
      await supabaseClient.rpc(
        "add_qc_finance_invoice_line",
        { p_data: payload }
      );

    if (error) throw error;

    if (!data) {
      throw new Error("Service ID was not returned.");
    }

    if (
      !form.isConnected ||
      !window.canAccessQCAdministration() ||
      !document.getElementById("qc-administration")
        ?.classList.contains("active")
    ) return;

    window.openQCInvoiceDetails(currentInvoice.id);

  } catch (error) {

    if (
      form.isConnected &&
      window.canAccessQCAdministration()
    ) {
      result.textContent =
        "Unable to confirm registration. Return to the invoice and check its services before retrying.";
    }

  }

});

saveBtn.disabled = false;
};