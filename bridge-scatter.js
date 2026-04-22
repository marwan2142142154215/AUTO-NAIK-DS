try {
  window.postMessage({
    type: "SCATTER_BRIDGE_READY"
  }, "*");
  try {
    chrome.storage.local.set({
      scatterBridgeReady: Date.now()
    })
  } catch (e) {}
  try {
    console.log("[Bridge] Ready on", location.href)
  } catch (e) {}
} catch (e) {}
window.addEventListener("message", t => {
  t = t?.data || {};
  if (t && "object" == typeof t)
    if ("SET_AUTO_START" === t.type) try {
      let e = !!t.enabled;
      chrome.storage.local.set({
        autoStartEnabled: e
      }, () => {
        try {
          console.log("[Bridge] autoStartEnabled set to", e)
        } catch {}
      })
    } catch {} else {
      if ("QUEUE_TICKETS" === t.type) {
        let o = Array.isArray(t.txQueue) ? t.txQueue : [];
        var e = t.config || {};
        try {
          console.log("[Bridge] QUEUE_TICKETS received, length =", o.length)
        } catch {}
        chrome.runtime.sendMessage({
          action: "queueTickets",
          txQueue: o,
          config: e
        }, e => {
          var t = chrome.runtime.lastError,
            r = !t,
            e = e && "number" == typeof e.count ? e.count : o.length,
            t = t ? t.message : "";
          try {
            window.postMessage({
              type: "SCATTER_QUEUE_ACCEPTED",
              ok: r,
              count: e,
              error: t
            }, "*")
          } catch {}
        })
      }
      if ("RETRY_BONUSSMB" === t.type) {
        let o = String(t.userId || "").trim(),
          a = String(t.transactionId || "").trim();
        if (o && a) chrome.runtime.sendMessage({
          action: "retryBonussmbInput",
          userId: o,
          transactionId: a
        }, e => {
          var t = chrome.runtime.lastError,
            r = !(!e || !e.ok || t),
            t = t ? t.message : e && e.error ? String(e.error) : "";
          try {
            window.postMessage({
              type: "SCATTER_BONUSSMB_RETRY_ACK",
              userId: o,
              transactionId: a,
              ok: r,
              error: t
            }, "*")
          } catch {}
        });
        else try {
          window.postMessage({
            type: "SCATTER_BONUSSMB_RETRY_ACK",
            ok: !1,
            error: "userId/transactionId missing"
          }, "*")
        } catch {}
      }
    }
}), chrome.storage.onChanged.addListener((e, t) => {
  if ("local" === t && e.jutawanResults) {
    t = e.jutawanResults.newValue || [];
    try {
      console.log("[Bridge] Results updated:", t.length)
    } catch {}
    try {
      window.postMessage({
        type: "SCATTER_RESULT_BATCH",
        results: t
      }, "*")
    } catch {}
  }
});