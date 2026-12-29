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

async function getJKFFileHash(file) {

  const buffer = await file.arrayBuffer();

  const digest = await crypto.subtle.digest(
    "SHA-256",
    buffer
  );

  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");

}

async function copyJKFToProcessed(
  file,
  expectedHash,
  processedFolder,
  assertCurrent
) {

  await assertCurrent();

  if (await getJKFFileHash(file) !== expectedHash) {
    throw new Error("Source file integrity check failed.");
  }

  let destination = null;

  try {

    destination =
      await processedFolder.getFileHandle(file.name);

  } catch (error) {

    if (error.name !== "NotFoundError") throw error;

  }

  if (destination) {

    const existing = await destination.getFile();

    if (await getJKFFileHash(existing) !== expectedHash) {
      throw new Error(
        `Different file already exists in Processed: ${file.name}`
      );
    }

    return destination;

  }

  await assertCurrent();

  destination = await processedFolder.getFileHandle(
    file.name,
    { create: true }
  );

  if ((await destination.getFile()).size !== 0) {
    throw new Error("Archive destination already contains data.");
  }

  const writer = await destination.createWritable();

  try {

    await assertCurrent();

    if ((await destination.getFile()).size !== 0) {
      throw new Error("Archive destination changed.");
    }

    await writer.write(file);

    await assertCurrent();

    await writer.close();

  } catch (error) {

    try {
      await writer.abort();
    } catch {}

    throw error;

  }

  const archived = await destination.getFile();

  if (await getJKFFileHash(archived) !== expectedHash) {
    throw new Error("Archive integrity verification failed.");
  }

  return destination;

}
async function archiveJKFFile(
  sourceHandle,
  file,
  expectedHash,
  pendingFolder,
  processedFolder,
  assertCurrent
) {

  await assertCurrent();

  if (
    !/^Container Status \(\d{4}-\d{2}-\d{2}_\d{6}\)\.csv$/
      .test(file.name)
  ) {
    throw new Error("Invalid JKF archive filename.");
  }

  if (
    await pendingFolder.queryPermission({
      mode: "readwrite"
    }) !== "granted" ||
    await processedFolder.queryPermission({
      mode: "readwrite"
    }) !== "granted"
  ) {
    throw new Error("Archive permission expired.");
  }

  const destination = await copyJKFToProcessed(
    file,
    expectedHash,
    processedFolder,
    assertCurrent
  );

  const currentSource =
    await pendingFolder.getFileHandle(file.name);

  if (
    !(await currentSource.isSameEntry(sourceHandle)) ||
    await getJKFFileHash(
      await currentSource.getFile()
    ) !== expectedHash
  ) {
    throw new Error("Pending file changed during archiving.");
  }

  const currentDestination =
    await processedFolder.getFileHandle(file.name);

  if (
    !(await currentDestination.isSameEntry(destination)) ||
    await getJKFFileHash(
      await currentDestination.getFile()
    ) !== expectedHash
  ) {
    throw new Error("Processed verification failed.");
  }

  await assertCurrent();

  await pendingFolder.removeEntry(file.name);

  console.log("🫘 JKF ARCHIVED:", file.name);

}

// 🫘 JKF AUTO SYNC — ACCESS CONTROL

window.refreshJKFSyncAccess = function () {

  const panel = document.getElementById("jkfSyncPanel");

  if (!panel) return;

  const allowed =
    typeof hasPermission === "function" &&
    hasPermission("jkf.import") === true;

if (
  !allowed ||
  (
    jkfProcessedHandle &&
    !hasPermission("jkf.manage")
  )
) {
  disconnectJKFSync();
}

  panel.style.display = allowed ? "" : "none";

  console.log("🫘 JKF AUTO SYNC — ACCESS:", allowed);

};
// 🫘 JKF AUTO SYNC — FOLDER CONNECTION

let jkfFolderHandle = null;
let jkfProcessedHandle = null;
let jkfSyncUserId = null;
let jkfSyncTimer = null;
let jkfSyncGeneration = 0;

const JKF_SYNC_INTERVAL = 15 * 60 * 1000;

function pauseJKFAutoSync() {

  clearInterval(jkfSyncTimer);
  jkfSyncTimer = null;

  const nextRun =
    document.getElementById("jkfSyncNextRun");

  if (nextRun) {
    nextRun.textContent = "";
  }

}

function updateJKFNextRun() {

  const nextRun =
    document.getElementById("jkfSyncNextRun");

  if (!nextRun) return;

  const next = new Date(
    Date.now() + JKF_SYNC_INTERVAL
  );

  nextRun.textContent =
    `Next automatic sync: ${next.toLocaleString()}`;

}

function startJKFAutoSync() {

  if (
    !jkfFolderHandle ||
    !jkfSyncUserId ||
    !hasPermission("jkf.import")
  ) return;

  pauseJKFAutoSync();

  jkfSyncTimer = setInterval(() => {

    if (!hasPermission("jkf.import")) {
      disconnectJKFSync();
      return;
    }

    updateJKFNextRun();

    runJKFSync();

  }, JKF_SYNC_INTERVAL);

  updateJKFNextRun();

  console.log("🫘 JKF AUTO SYNC — STARTED (15 min)");

}

function disconnectJKFSync() {

  jkfSyncGeneration++;

  pauseJKFAutoSync();
  jkfFolderHandle = null;
jkfProcessedHandle = null;
jkfSyncUserId = null;

  document.getElementById("jkfSyncStatus").textContent =
    "Not connected";

  document.getElementById("jkfConnectFolderBtn").disabled = false;
  document.getElementById("jkfConnectArchiveBtn").disabled = false;
  document.getElementById("jkfSyncNowBtn").disabled = true;
  document.getElementById("jkfStopSyncBtn").disabled = true;
  document.getElementById("jkfSyncResult").textContent = "";
  document.getElementById("jkfSyncLastRun").textContent = "";

}

async function connectJKFFolder(archiveMode = false) {

  const useArchive = archiveMode === true;

  if (!hasPermission("jkf.import")) return;

  const status = document.getElementById("jkfSyncStatus");
  if (
  useArchive &&
  !hasPermission("jkf.manage")
) {
  status.textContent =
    "You are not authorized to archive JKF files.";

  return;
}
  const connectBtn = document.getElementById("jkfConnectFolderBtn");
const archiveBtn =
  document.getElementById("jkfConnectArchiveBtn");
  if (typeof window.showDirectoryPicker !== "function") {
    status.textContent = "Folder access is not supported in this browser.";
    return;
  }

  const generation = ++jkfSyncGeneration;

  connectBtn.disabled = true;
archiveBtn.disabled = true;
  try {

    const selectedFolder = await window.showDirectoryPicker({
  id: useArchive ? "jkf-integration" : "jkf-pending",
  mode: useArchive ? "readwrite" : "read"
});

let folder = selectedFolder;
let processedFolder = null;

if (useArchive) {

  const validRoot =
    selectedFolder.name.toLowerCase() === "jkf integration" ||
    (
      window.location.hostname === "localhost" &&
      selectedFolder.name === "JKF-Sync-Test"
    );

  if (!validRoot) {
    throw new Error("Please select the JKF Integration folder.");
  }

  folder = await selectedFolder.getDirectoryHandle("Pending");

  processedFolder =
    await selectedFolder.getDirectoryHandle("Processed");

}

    if (generation !== jkfSyncGeneration) return;

    if (folder.name.toLowerCase() !== "pending") {
      throw new Error("Please select the JKF Pending folder.");
    }

    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session || !hasPermission("jkf.import")) {
      throw new Error("Unauthorized session.");
    }
if (
  useArchive &&
  (
    await folder.queryPermission({
      mode: "readwrite"
    }) !== "granted" ||

    await processedFolder.queryPermission({
      mode: "readwrite"
    }) !== "granted"
  )
) {
  throw new Error(
    "Archiving requires read and write permission."
  );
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
jkfProcessedHandle = processedFolder;
jkfSyncUserId = data.session.user.id;

    status.textContent = `Connected: ${folder.name} — Read only`;

    document.getElementById("jkfSyncResult").textContent =
      `${fileCount} JKF CSV files detected.`;

    document.getElementById("jkfStopSyncBtn").disabled = false;
    document.getElementById("jkfSyncNowBtn").disabled = false;

    console.log("🫘 JKF FOLDER CONNECTED:", fileCount);
startJKFAutoSync();

status.textContent = useArchive
  ? "Connected: Pending + Processed — Archive mode"
  : "Connected: Pending — Read only | Auto Sync active";
  } catch (error) {

    if (generation !== jkfSyncGeneration) return;

    disconnectJKFSync();

    if (error.name !== "AbortError") {
      status.textContent = error.message;
    }

  }

}

document.getElementById("jkfConnectFolderBtn")
  ?.addEventListener("click", () => {
    connectJKFFolder(false);
  });

document.getElementById("jkfConnectArchiveBtn")
  ?.addEventListener("click", () => {
    connectJKFFolder(true);
  });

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

// 🫘 JKF AUTO SYNC — IMPORT ENGINE

let jkfSyncRunning = false;

async function runJKFSync() {

  if (
    jkfSyncRunning ||
    !jkfFolderHandle ||
    !jkfSyncUserId ||
    !hasPermission("jkf.import")
  ) return;

  const folder = jkfFolderHandle;
const processedFolder = jkfProcessedHandle;
const userId = jkfSyncUserId;
const generation = jkfSyncGeneration;

const isCurrent = () =>
  generation === jkfSyncGeneration &&
  folder === jkfFolderHandle &&
  processedFolder === jkfProcessedHandle &&
  userId === jkfSyncUserId &&
  hasPermission("jkf.import") === true;

const assertArchiveCurrent = async () => {

  if (
    !isCurrent() ||
    !hasPermission("jkf.manage")
  ) {
    throw new Error("Archive authorization changed.");
  }

  const { data, error } =
    await supabaseClient.auth.getSession();

  if (
    error ||
    data.session?.user.id !== userId ||
    !isCurrent() ||
    !hasPermission("jkf.manage")
  ) {
    throw new Error("Archive session changed.");
  }

};

  const status = document.getElementById("jkfSyncStatus");
  const result = document.getElementById("jkfSyncResult");
  const syncBtn = document.getElementById("jkfSyncNowBtn");
  const lastRun = document.getElementById("jkfSyncLastRun");

  jkfSyncRunning = true;
  syncBtn.disabled = true;

  let imported = 0;
  let skipped = 0;
  let totalRows = 0;
  let archived = 0;
  try {

    if (await folder.queryPermission({ mode: "read" }) !== "granted") {
      throw new Error("Folder permission expired. Please reconnect.");
    }

    const files = [];

    for await (const entry of folder.values()) {

      if (!isCurrent()) return;

      if (
        entry.kind === "file" &&
        /^Container Status \(\d{4}-\d{2}-\d{2}_\d{6}\)\.csv$/.test(entry.name)
      ) {
        files.push(entry);
      }

    }

    files.sort((a, b) => a.name.localeCompare(b.name));

    for (let i = 0; i < files.length; i++) {

      if (!isCurrent()) return;

      status.textContent =
        `Importing ${i + 1} of ${files.length}...`;

      const file = await files[i].getFile();
      const prepared = await prepareJKFSnapshot(file);

      if (!isCurrent()) return;

      const { data: sessionData, error: sessionError } =
        await supabaseClient.auth.getSession();

      if (!isCurrent()) return;

      if (
        sessionError ||
        sessionData.session?.user.id !== userId
      ) {
        throw new Error("Session changed. Please reconnect.");
      }

      const { data, error } = await supabaseClient.rpc(
        "import_jkf_snapshot",
        {
          p_source_filename: prepared.filename,
          p_file_sha256: prepared.hash,
          p_rows: prepared.rows
        }
      );

      if (!isCurrent()) return;

      if (error) {
        throw new Error(`${file.name}: ${error.message}`);
      }

      if (
        data?.status === "imported" &&
        data.rows_imported === prepared.rows.length
      ) {
        imported++;
        totalRows += data.rows_imported;

      } else if (data?.status === "skipped") {

        skipped++;

      } else {

        throw new Error(`${file.name}: Manual review required.`);

      }
if (processedFolder) {

  status.textContent = `Archiving: ${file.name}`;

  await archiveJKFFile(
    files[i],
    file,
    prepared.hash,
    folder,
    processedFolder,
    assertArchiveCurrent
  );

  if (!isCurrent()) return;
  archived++;
}
    }

    if (!isCurrent()) return;

const syncMode =
  processedFolder ? "Archive mode" : "Read only";

status.textContent = jkfSyncTimer !== null
  ? `Auto Sync active — ${syncMode} — Completed`
  : `Manual sync completed — ${syncMode}`;

    result.textContent =
  `Imported: ${imported} | Skipped: ${skipped} | Archived: ${archived} | Rows: ${totalRows}`;

    console.log("🫘 JKF SYNC COMPLETE:", {
      imported,
      skipped,
      totalRows
    });

  } catch (error) {

    if (isCurrent()) {
        pauseJKFAutoSync();
      status.textContent = "Sync stopped — Review required";

      result.textContent =
        `Imported: ${imported} | Skipped: ${skipped} | Archived: ${archived} | Error: ${error.message}`;
    }

  } finally {

    jkfSyncRunning = false;

    if (isCurrent()) {
      syncBtn.disabled = false;
      lastRun.textContent =
        `Last attempt: ${new Date().toLocaleString()}`;
    }

  }

}

document.getElementById("jkfSyncNowBtn")
  ?.addEventListener("click", runJKFSync);