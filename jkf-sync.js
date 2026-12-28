console.log("🫘 JKF AUTO SYNC — MODULE LOADED");

const JKF_REQUIRED_COLUMNS = [
  "Port/Terminal",
  "Vessel",
  "Vessel #",
  "Container",
  "Treatment",
  "OETA",
  "ETA",
  "Status",
  "Origin",
  "Commodity",
  "Variety",
  "Pack Style",
  "Trucker",
  "Shipper",
  "Warehouse",
  "Master Bill of Lading",
  "Entry#",
  "Picked Up Date",
  "USDA CT",
  "Est. CT",
  "Free Time (Line)",
  "ISF Filed",
  "Customer",
  "MOT",
  "Loc.",
  "Port of Unlading"
];

async function prepareJKFSnapshot(file) {

  const validFilename =
    /^Container Status \(\d{4}-\d{2}-\d{2}_\d{6}\)\.csv$/;

  if (!validFilename.test(file.name)) {
    throw new Error("Invalid JKF filename");
  }

  const buffer = await file.arrayBuffer();

  const hash = Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", buffer)
    )
  ).map(b => b.toString(16).padStart(2, "0")).join("");

  const csv = new TextDecoder("utf-8", {
    fatal: true
  }).decode(buffer);

  const workbook = XLSX.read(csv, {
    type: "string",
    raw: true,
    FS: ","
  });

  const sheet = workbook.Sheets[workbook.SheetNames[0]];

  const matrix = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    raw: true,
    defval: "",
    blankrows: false
  });

  const headers = matrix.shift();

  if (
    !headers ||
    headers.length !== 26 ||
    !JKF_REQUIRED_COLUMNS.every(c => headers.includes(c))
  ) {
    throw new Error(`Invalid columns: ${file.name}`);
  }

  const rows = matrix.map(row => {

    if (
      row.length !== 26 ||
      row.some(value => typeof value !== "string")
    ) {
      throw new Error(`Invalid row: ${file.name}`);
    }

    return Object.fromEntries(
      headers.map((header, i) => [header, row[i]])
    );

  });

  if (!rows.length || rows.length > 10000) {
    throw new Error(`Invalid row count: ${file.name}`);
  }

  return {
    filename: file.name,
    hash,
    rows
  };

}

// 🫘 JKF AUTO SYNC — ACCESS CONTROL

window.refreshJKFSyncAccess = function () {

  const panel = document.getElementById("jkfSyncPanel");

  if (!panel) return;

  const allowed =
    typeof hasPermission === "function" &&
    hasPermission("jkf.import") === true;

  panel.style.display = allowed ? "" : "none";

  console.log("🫘 JKF AUTO SYNC — ACCESS:", allowed);

};
// 🫘 JKF AUTO SYNC — FOLDER CONNECTION

let jkfFolderHandle = null;
let jkfSyncUserId = null;
let jkfSyncTimer = null;
let jkfSyncGeneration = 0;

function disconnectJKFSync() {

  jkfSyncGeneration++;

  clearInterval(jkfSyncTimer);
  jkfSyncTimer = null;
  jkfFolderHandle = null;
  jkfSyncUserId = null;

  document.getElementById("jkfSyncStatus").textContent =
    "Not connected";

  document.getElementById("jkfConnectFolderBtn").disabled = false;
  document.getElementById("jkfSyncNowBtn").disabled = true;
  document.getElementById("jkfStopSyncBtn").disabled = true;
  document.getElementById("jkfSyncResult").textContent = "";
  document.getElementById("jkfSyncLastRun").textContent = "";

}

async function connectJKFFolder() {

  if (!hasPermission("jkf.import")) return;

  const status = document.getElementById("jkfSyncStatus");
  const connectBtn = document.getElementById("jkfConnectFolderBtn");

  if (typeof window.showDirectoryPicker !== "function") {
    status.textContent = "Folder access is not supported in this browser.";
    return;
  }

  const generation = ++jkfSyncGeneration;

  connectBtn.disabled = true;

  try {

    const folder = await window.showDirectoryPicker({
      id: "jkf-pending",
      mode: "read"
    });

    if (generation !== jkfSyncGeneration) return;

    if (folder.name.toLowerCase() !== "pending") {
      throw new Error("Please select the JKF Pending folder.");
    }

    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session || !hasPermission("jkf.import")) {
      throw new Error("Unauthorized session.");
    }

    let fileCount = 0;

    for await (const entry of folder.values()) {
      if (
        entry.kind === "file" &&
        /^Container Status \(\d{4}-\d{2}-\d{2}_\d{6}\)\.csv$/.test(entry.name)
      ) {
        fileCount++;
      }
    }

    if (generation !== jkfSyncGeneration) return;

    jkfFolderHandle = folder;
    jkfSyncUserId = data.session.user.id;

    status.textContent = `Connected: ${folder.name} — Read only`;

    document.getElementById("jkfSyncResult").textContent =
      `${fileCount} JKF CSV files detected.`;

    document.getElementById("jkfStopSyncBtn").disabled = false;

    console.log("🫘 JKF FOLDER CONNECTED:", fileCount);

  } catch (error) {

    if (generation !== jkfSyncGeneration) return;

    disconnectJKFSync();

    if (error.name !== "AbortError") {
      status.textContent = error.message;
    }

  }

}

document.getElementById("jkfConnectFolderBtn")
  ?.addEventListener("click", connectJKFFolder);

document.getElementById("jkfStopSyncBtn")
  ?.addEventListener("click", disconnectJKFSync);

// 🫘 Disconnect when the authorized session changes
supabaseClient.auth.onAuthStateChange((event, session) => {

  if (
    !session ||
    event === "PASSWORD_RECOVERY" ||
    (jkfSyncUserId && session.user.id !== jkfSyncUserId)
  ) {

    disconnectJKFSync();

    const panel = document.getElementById("jkfSyncPanel");
    if (panel) panel.style.display = "none";

  }

});