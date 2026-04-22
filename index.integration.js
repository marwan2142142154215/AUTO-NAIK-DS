function isExtensionPage() {
  try {
    return "chrome-extension:" === location.protocol && !!(window.chrome && chrome.runtime && chrome.runtime.id)
  } catch {
    return !1
  }
}

function postQueue(t) {
  var e;
  Array.isArray(t) && 0 !== t.length ? (e = buildConfig(), isExtensionPage() ? chrome.runtime.sendMessage({
    action: "queueTickets",
    txQueue: t,
    config: e
  }, e => {
    chrome.runtime.lastError ? setStatus("❌ Gagal mengirim ke background: " + chrome.runtime.lastError.message) : (e = e && "number" == typeof e.count ? e.count : t.length, setStatus(`✅ Antrian diterima. Total antrian tersimpan: ${e}.`))
  }) : (window.postMessage({
    type: "QUEUE_TICKETS",
    txQueue: t,
    config: e
  }, "*"), setStatus(`📤 Mengirim ${t.length} tiket ke bridge...`))) : setStatus("⚠️ Data kosong. Isi User ID + Kode Tiket, atau pakai Multi input.")
}

function requestRetryBonussmbInput({
  userId: e,
  transactionId: t
}, a) {
  e = {
    userId: e,
    transactionId: t
  };
  isExtensionPage() ? chrome.runtime.sendMessage({
    action: "retryBonussmbInput",
    ...e
  }, e => {
    chrome.runtime.lastError ? a({
      ok: !1,
      error: chrome.runtime.lastError.message
    }) : a(e && "object" == typeof e ? e : {
      ok: !0
    })
  }) : (window.postMessage({
    type: "RETRY_BONUSSMB",
    ...e
  }, "*"), a({
    ok: !0
  }))
}

function hydrateFromStorage() {
  isExtensionPage() && chrome.storage.local.get(["jutawanResults", "executorName", "adminUrl", "startDate", "endDate", "agentHeaders"], e => {
    e.executorName && (el.executorName.value = String(e.executorName)), e.adminUrl && (el.adminUrl.value = String(e.adminUrl)), e.startDate && (el.startDate.value = String(e.startDate)), e.endDate && (el.endDate.value = String(e.endDate));
    var t = e.agentHeaders && "object" == typeof e.agentHeaders ? e.agentHeaders : null,
      t = (t && (t = Object.entries(t)).length && (el.agentHeaders.value = t.map(([e, t]) => e + `
` + t).join("\n")), Array.isArray(e.jutawanResults) ? e.jutawanResults : []);
    renderResults(t), 0 < t.length && setStatus(`📥 Hasil ter-load: ${t.length} baris.`)
  })
}

function listenStorageUpdates() {
  isExtensionPage() && chrome.storage.onChanged.addListener((e, t) => {
    "local" === t && e.jutawanResults && renderResults(e.jutawanResults.newValue || [])
  })
}

function startResultsPollingFallback() {
  if (isExtensionPage()) {
    let t = -1;
    setInterval(() => {
      chrome.storage.local.get(["jutawanResults"], e => {
        e = Array.isArray(e.jutawanResults) ? e.jutawanResults : [];
        e.length !== t && (t = e.length, renderResults(e), 0 < e.length) && setStatus(`📥 Hasil ter-update: ${e.length} baris.`)
      })
    }, 2e3)
  }
}

function listenRuntimePush() {
  if (isExtensionPage()) try {
    chrome.runtime.onMessage.addListener(e => {
      e && "object" == typeof e && "RESULTS_PUSH" === e.type && (e = Array.isArray(e.results) ? e.results : [], renderResults(e), 0 < e.length) && setStatus(`📥 Hasil ter-push: ${e.length} baris.`)
    })
  } catch {}
}
window.addEventListener("message", e => {
  var t, e = e && e.data ? e.data : null;
  e && "object" == typeof e && ("SCATTER_BRIDGE_READY" === e.type ? (state.bridgeReady = !0, setBridgeBadge("ok", "Bridge: aktif"), setStatus("🔌 Bridge aktif. Siap kirim tiket.")) : "SCATTER_QUEUE_ACCEPTED" === e.type ? (t = "number" == typeof e.count ? e.count : 0, setStatus(`✅ Antrian diterima. Total antrian tersimpan: ${t}.`)) : "SCATTER_RESULT_BATCH" === e.type ? (t = Array.isArray(e.results) ? e.results : [], state.results = t, renderResults(t), setStatus(`📥 Hasil ter-update: ${t.length} baris.`)) : "SCATTER_BONUSSMB_RETRY_ACK" === e.type && (t = !!e.ok, e = String(e.error || "").trim(), t ? setStatus("✅ Permintaan input ulang dikirim.") : setStatus("❌ Gagal input ulang: " + (e || "unknown"))))
}), setTimeout(() => {
  isExtensionPage() ? (setBridgeBadge("ok", "Mode: extension"), hydrateFromStorage(), listenStorageUpdates(), listenRuntimePush(), startResultsPollingFallback()) : state.bridgeReady || (setBridgeBadge("bad", "Bridge: tidak terdeteksi"), setStatus("⚠️ Bridge tidak terdeteksi. Pastikan ekstensi terpasang dan halaman dibuka via http://localhost atau http://127.0.0.1."))
}, 1800);