let APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyhynzpNM7BbAtKmAmO5oQKITrdL36IrKv6qXlVBtD9ZP6GT3_evbvVXhcJygJYN16cqA/exec",
  DELAY_TIME = 250,
  NEXT_BTN_SELECTOR = ".detail-navigation.right",
  INITIAL_LOAD_DELAY = 1500,
  MAX_CONCURRENT_PROCESSES = 10,
  activeProcesses = 0,
  isQueueUpdating = !1,
  autoPopupBlockByOpenerTabId = new Map;

function markAutoPopupBlock(e, t) {
  e = Number(e);
  !Number.isFinite(e) || e <= 0 || (t = "number" == typeof t && Number.isFinite(t) && 0 < t ? t : 12e3, autoPopupBlockByOpenerTabId.set(e, Date.now() + t))
}

function shouldAutoHandlePopupForTab(e) {
  var t, e = e && void 0 !== e.openerTabId ? Number(e.openerTabId) : 0;
  return !(!Number.isFinite(e) || e <= 0 || !(t = autoPopupBlockByOpenerTabId.get(e)) || t < Date.now() && (autoPopupBlockByOpenerTabId.delete(e), 1))
}
let resultSaveQueue = [],
  isSaving = !1,
  processingKeys = new Set,
  MAX_BONUSSMB_CONCURRENT = 5,
  bonussmbFillQueue = [],
  bonussmbQueuedKeys = new Set,
  bonussmbActiveKeys = new Set,
  bonussmbActiveCount = 0,
  bonusStatusQueue = [],
  isBonusStatusSaving = !1,
  KEEPALIVE_ALARM = "CEKBONUS_KEEPALIVE_TICK",
  KEEPALIVE_OFFSCREEN_URL = "offscreen.html",
  BONUSSMB_AUTO_ALARM = "CEKBONUS_BONUSSMB_TICK",
  keepAlivePort = null,
  BONUSSMB_TICKETS_URL = "https://bonussmb.com/tickets";
async function ensureOffscreenDocument() {
  if (chrome.offscreen && "function" == typeof chrome.offscreen.createDocument) {
    try {
      if (await chrome.offscreen.hasDocument()) return
    } catch {}
    try {
      await chrome.offscreen.createDocument({
        url: KEEPALIVE_OFFSCREEN_URL,
        reasons: ["AUDIO_PLAYBACK"],
        justification: "Menjaga service worker tetap aktif untuk memproses antrian otomatis."
      })
    } catch {
      try {
        console.warn("[CekBonus] Gagal membuat offscreen document")
      } catch {}
    }
  }
}

function ensureKeepAliveAlarm() {
  try {
    chrome.alarms.create(KEEPALIVE_ALARM, {
      periodInMinutes: 1
    })
  } catch {}
}

function ensureBonussmbAlarm() {
  try {
    chrome.alarms.create(BONUSSMB_AUTO_ALARM, {
      periodInMinutes: 1
    })
  } catch {}
}

function initAutoBackground() {
  ensureKeepAliveAlarm(), ensureBonussmbAlarm(), Promise.resolve(ensureOffscreenDocument()).catch(() => {}), chrome.storage.local.get(["autoStartEnabled"], e => {
    "boolean" == typeof e.autoStartEnabled && !e.autoStartEnabled || startNextProcess()
  })
}
try {
  chrome.runtime.onInstalled.addListener(() => initAutoBackground()), chrome.runtime.onStartup.addListener(() => initAutoBackground()), chrome.runtime.onConnect.addListener(e => {
    if (e && "keepalive" === e.name) {
      keepAlivePort = e;
      try {
        e.onDisconnect.addListener(() => {
          keepAlivePort === e && (keepAlivePort = null)
        })
      } catch {}
    }
  }), chrome.alarms.onAlarm.addListener(e => {
    e && (e.name === KEEPALIVE_ALARM ? chrome.storage.local.get(["autoStartEnabled"], e => {
      "boolean" == typeof e.autoStartEnabled && !e.autoStartEnabled || startNextProcess()
    }) : e.name === BONUSSMB_AUTO_ALARM && chrome.storage.local.get(["autoStartEnabled"], e => {
      "boolean" == typeof e.autoStartEnabled && !e.autoStartEnabled || processPendingBonussmbInputs()
    }))
  })
} catch {}
try {
  chrome.storage.onChanged.addListener((e, t) => {
    "local" === t && e.txQueue && 0 !== (Array.isArray(e.txQueue.newValue) ? e.txQueue.newValue : []).length && chrome.storage.local.get(["autoStartEnabled"], e => {
      "boolean" == typeof e.autoStartEnabled && !e.autoStartEnabled || startNextProcess()
    })
  })
} catch {}

function setTabAutoDiscardable(e, t) {
  try {
    chrome.tabs.update(e, {
      autoDiscardable: !!t
    }, () => {
      chrome.runtime.lastError
    })
  } catch {}
}

function ensureTabLoaded(i, e) {
  let u = "number" == typeof e ? e : 15e3;
  return new Promise(t => {
    let r = Date.now(),
      a = !1,
      s = null,
      n = e => {
        if (!a) {
          a = !0;
          try {
            chrome.tabs.onUpdated.removeListener(o)
          } catch {}
          try {
            s && clearInterval(s)
          } catch {}
          t(!!e)
        }
      },
      o = (e, t) => {
        e === i && t && "complete" === t.status && n(!0)
      };
    chrome.tabs.get(i, e => {
      var t = chrome.runtime.lastError;
      if (!e || t) n(!1);
      else if ("complete" !== e.status || e.discarded) {
        try {
          e.discarded && chrome.tabs.reload(i, {}, () => {
            chrome.runtime.lastError
          })
        } catch {}
        chrome.tabs.onUpdated.addListener(o), s = setInterval(() => {
          Date.now() - r > u ? n(!1) : chrome.tabs.get(i, e => {
            var t = chrome.runtime.lastError;
            !e || t ? n(!1) : "complete" !== e.status || e.discarded || n(!0)
          })
        }, 600)
      } else n(!0)
    })
  })
}

function ensureBonussmbReceiver(t) {
  return new Promise(r => {
    chrome.tabs.get(t, e => {
      !chrome.runtime.lastError && e && e.url && String(e.url).startsWith("https://bonussmb.com/") ? chrome.tabs.sendMessage(t, {
        type: "BONUSSMB_PING"
      }, e => {
        chrome.runtime.lastError;
        e && e.ok ? r({
          ok: !0
        }) : chrome.scripting.executeScript({
          target: {
            tabId: t
          },
          files: ["bonussmb-content.min.js"]
        }, () => {
          chrome.runtime.lastError ? r({
            ok: !1,
            error: chrome.runtime.lastError.message
          }) : chrome.tabs.sendMessage(t, {
            type: "BONUSSMB_PING"
          }, e => {
            var t = chrome.runtime.lastError;
            t ? r({
              ok: !1,
              error: t.message || "no_receiver"
            }) : e && e.ok ? r({
              ok: !0
            }) : r({
              ok: !1,
              error: "no_receiver"
            })
          })
        })
      }) : r({
        ok: !1,
        error: "tab_invalid"
      })
    })
  })
}

function parseNumberLike(e) {
  e = String(e ?? "").replace(/,/g, "").trim(), e = Number(e);
  return Number.isFinite(e) ? e : null
}

function deriveScatterCount(e) {
  if ("number" == typeof e?.scatterCount && Number.isFinite(e.scatterCount)) return e.scatterCount;
  var t = parseNumberLike(e?.scatterCount);
  if (null !== t) return t;
  t = String(e?.scatterTitle || "").match(/scatter\s*[:=]\s*(\d+)/i);
  if (t && t[1]) {
    e = parseInt(t[1], 10);
    if (Number.isFinite(e)) return e
  }
  return null
}

function deriveStatusCek(e) {
  var t = String(e?.scatterTitle || "").toLowerCase();
  return t.includes("error") || t.includes("gagal") || t.includes("tidak ditemukan") || (t = parseNumberLike(e?.debetValue), e = deriveScatterCount(e), null === t) || null === e || t <= 0 || e <= 0 ? "Cek gagal" : "Sukses cek"
}

function isBonussmbFinalStatus(e) {
  e = String(e || "").trim();
  return "Sudah input" === e || "Ticket sudah ada" === e || "Maksimal klaim" === e
}

function hasTsMarkerInUserId(e) {
  e = String(e || "").trim();
  return !!e && (/(^|[\s_-])ts($|[\s_-])/i.test(e) || /^ts[\s_-]+/i.test(e) || /[\s_-]+ts$/i.test(e) || /^ts\d+/i.test(e) || /\d+ts$/i.test(e))
}

function enqueueBonussmbFill(e) {
  var t, e = e && "object" == typeof e ? e : {};
  "Sukses cek" !== String(e.statusCek || "").trim() || isBonussmbFinalStatus(e.bonussmbStatus) || !(t = String(e.userId) + "|" + String(e.transactionId)).includes("|") || "|" === t || bonussmbActiveKeys.has(t) || bonussmbQueuedKeys.has(t) || (bonussmbQueuedKeys.add(t), bonussmbFillQueue.push(e), processBonussmbFillQueue())
}

function performBonussmbFill(l) {
  return new Promise(e => {
    let c = () => {
      try {
        e(!0)
      } catch {
        e(!0)
      }
    };
    if (isBonussmbFinalStatus(String(l?.bonussmbStatus || "").trim())) c();
    else {
      let t = {
          userId: l.userId,
          userIdRaw: l.userIdRaw,
          transactionId: l.transactionId,
          debetValue: l.debetValue,
          scatterTitle: l.scatterTitle,
          scatterCount: l.scatterCount,
          site: "wdbos",
          gameType: "mahjong"
        },
        o = e => {
          try {
            chrome.tabs.remove(e, () => {
              chrome.runtime.lastError
            })
          } catch {}
        },
        e = () => new Promise(r => {
          getBestNormalWindowId(e => {
            var t = {
              url: BONUSSMB_TICKETS_URL,
              active: !1
            };
            e && (t.windowId = e), chrome.tabs.create(t, t => {
              if (t && t.id) {
                let e = t.id;
                setTabAutoDiscardable(e, !1), ensureTabLoaded(e, 2e4).then(() => r({
                  ok: !0,
                  tabId: e
                })).catch(() => r({
                  ok: !0,
                  tabId: e
                }))
              } else r({
                ok: !1,
                error: "Gagal membuka tab bonussmb"
              })
            })
          })
        }),
        i = 3,
        u = n => {
          e().then(e => {
            if (e.ok) {
              let a = e.tabId,
                s = (e, t, r) => {
                  enqueueBonussmbStatus(l.userId, l.transactionId, e, t), o(a), r && n < i ? setTimeout(() => u(n + 1), 400 + 350 * n) : c()
                };
              ensureBonussmbReceiver(a).then(e => {
                e.ok ? chrome.tabs.sendMessage(a, {
                  type: "BONUSSMB_FILL_TICKET",
                  payload: t
                }, e => {
                  var t, r, a = chrome.runtime.lastError;
                  a ? s("Gagal input", a.message || "send_failed", !0) : e && e.ok ? s("Sudah input", "", !1) : (e = (a = e && e.error ? String(e.error) : "unknown").includes("The ticket code has already been taken.") || a.toLowerCase().includes("already been taken"), t = (t = a.toLowerCase()).includes("maksimal total klaim") || t.includes("sudah klaim") && t.includes("maksimal") && t.includes("klaim"), r = a.includes("Dialog Form Tiket") || a.includes("Form Tiket") || a.includes("Field belum muncul"), r = !e && !t && r, s(e ? "Ticket sudah ada" : t ? "Maksimal klaim" : "Gagal input", a, r))
                }) : s("Gagal input", e.error || "receiver_not_ready", !0)
              })
            } else enqueueBonussmbStatus(l.userId, l.transactionId, "Gagal input", e.error || "open_tab_failed"), c()
          })
        };
      u(1)
    }
  })
}

function processBonussmbFillQueue() {
  for (; bonussmbActiveCount < MAX_BONUSSMB_CONCURRENT && 0 < bonussmbFillQueue.length;) {
    var t = bonussmbFillQueue.shift();
    if (!t) break;
    let e = String(t.userId) + "|" + String(t.transactionId);
    bonussmbQueuedKeys.delete(e), bonussmbActiveKeys.has(e) || (bonussmbActiveKeys.add(e), bonussmbActiveCount++, enqueueBonussmbStatus(t.userId, t.transactionId, "Sedang input", ""), performBonussmbFill(t).catch(() => {}).finally(() => {
      bonussmbActiveKeys.delete(e), 0 < bonussmbActiveCount && bonussmbActiveCount--, setTimeout(() => processBonussmbFillQueue(), 120)
    }))
  }
}

function processPendingBonussmbInputs() {
  chrome.storage.local.get(["jutawanResults"], e => {
    var t;
    for (t of (Array.isArray(e.jutawanResults) ? e.jutawanResults : []).filter(e => {
        var t = String(e?.statusCek || "").trim(),
          e = String(e?.bonussmbStatus || "").trim();
        return "Sukses cek" === t && ("Pending input" === e || "Mengulang..." === e)
      }).slice(0, 2)) enqueueBonussmbFill(t)
  })
}

function enqueueBonussmbStatus(e, t, r, a) {
  bonusStatusQueue.push({
    userId: e,
    transactionId: t,
    status: String(r || ""),
    detail: String(a || "")
  }), processBonussmbStatusQueue()
}

function processBonussmbStatusQueue() {
  if (!isBonusStatusSaving && 0 !== bonusStatusQueue.length)
    if (isSaving) setTimeout(() => processBonussmbStatusQueue(), 250);
    else {
      isBonusStatusSaving = !0;
      let c = [...bonusStatusQueue];
      bonusStatusQueue = [], chrome.storage.local.get(["jutawanResults"], e => {
        var t, r = Array.isArray(e.jutawanResults) ? e.jutawanResults : [],
          a = new Map;
        for (let e = 0; e < r.length; e++) {
          var s = r[e] && "object" == typeof r[e] ? r[e] : {},
            s = String(s.userId) + "|" + String(s.transactionId);
          a.has(s) || a.set(s, e)
        }
        let n = [],
          o = r.map(e => e && "object" == typeof e ? e : {});
        for (t of c) {
          var i, u = String(t.userId) + "|" + String(t.transactionId),
            u = a.get(u);
          "number" != typeof u ? n.push(t) : (i = o[u] && "object" == typeof o[u] ? o[u] : {}, o[u] = {
            ...i,
            bonussmbStatus: t.status,
            bonussmbDetail: t.detail
          })
        }
        chrome.storage.local.set({
          jutawanResults: o
        }, () => {
          var e = chrome.runtime.lastError;
          if (isBonusStatusSaving = !1, e) {
            try {
              console.error("[CekBonus] Gagal menyimpan status BONUSSMB:", e.message)
            } catch {}
            bonusStatusQueue.unshift(...c), setTimeout(() => processBonussmbStatusQueue(), 900)
          } else {
            0 < n.length && (bonusStatusQueue.unshift(...n), setTimeout(() => processBonussmbStatusQueue(), 700));
            try {
              chrome.runtime.sendMessage({
                type: "RESULTS_PUSH",
                results: o
              }, () => {
                chrome.runtime.lastError
              })
            } catch {}
            0 < bonusStatusQueue.length && processBonussmbStatusQueue()
          }
        })
      })
    }
}

function delay(t) {
  return new Promise(e => setTimeout(e, t))
}

function execScriptResult(e, t, s) {
  return new Promise((r, a) => {
    chrome.scripting.executeScript({
      target: {
        tabId: e
      },
      func: t,
      args: Array.isArray(s) ? s : []
    }, e => {
      var t = chrome.runtime.lastError;
      t ? a(new Error(t.message)) : r(e && e[0] ? e[0].result : null)
    })
  })
}
async function waitForDetailReady(e, t) {
  for (var r = Date.now(), a = "number" == typeof t ? t : 6e3; Date.now() - r < a;) {
    try {
      if (await execScriptResult(e, e => {
          var t, r;
          return ("complete" === document.readyState || "interactive" === document.readyState) && (t = !!document.querySelector(".result-detail-item.round-title"), e = !!document.querySelector(e), r = !!document.querySelector(".result-detail-item"), t || e || r)
        }, [NEXT_BTN_SELECTOR])) return !0
    } catch {
      return !1
    }
    await delay(200)
  }
  return !1
}

function postToAppsScript(e) {
  fetch(APPS_SCRIPT_URL, {
    method: "POST",
    mode: "no-cors",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(e)
  }).then(() => {
    console.log("✅ Data dikirim ke Apps Script. Cek Spreadsheet untuk konfirmasi.")
  }).catch(e => {
    console.error("❌ Network error during Apps Script post (Cek URL dan Izin Anda):", e)
  })
}

function processSaveQueue(e) {
  if (!isSaving && 0 !== resultSaveQueue.length)
    if (isBonusStatusSaving) setTimeout(() => processSaveQueue(), 250);
    else {
      isSaving = !0;
      let d = [...resultSaveQueue];
      resultSaveQueue = [], chrome.storage.local.get(["jutawanResults"], e => {
        var t;
        let r = [...Array.isArray(e.jutawanResults) ? e.jutawanResults : []],
          a = new Map;
        for (let e = 0; e < r.length; e++) {
          var s = r[e] && "object" == typeof r[e] ? r[e] : {},
            s = String(s.userId) + "|" + String(s.transactionId);
          a.has(s) || a.set(s, e)
        }
        for (t of d) {
          var n, o, i, u = t && "object" == typeof t ? t : {},
            c = String(u.userId) + "|" + String(u.transactionId),
            l = a.get(c);
          "number" != typeof l ? (r.push(u), a.set(c, r.length - 1)) : (n = {
            ...c = r[l] && "object" == typeof r[l] ? r[l] : {},
            ...u
          }, i = String(c.bonussmbStatus || "").trim(), o = String(u.bonussmbStatus || "").trim(), o = (!i || "" !== o && "Pending input" !== o || (n.bonussmbStatus = i), String(c.bonussmbDetail || "").trim()), i = String(u.bonussmbDetail || "").trim(), o && !i && (n.bonussmbDetail = o), r[l] = n)
        }
        d.forEach(e => {
          console.log("✅ Data berhasil di-queue untuk disimpan:", e)
        }), chrome.storage.local.set({
          jutawanResults: r
        }, () => {
          var e = chrome.runtime.lastError;
          if (e) {
            try {
              console.error("[CekBonus] Gagal menyimpan jutawanResults:", e.message)
            } catch {}
            resultSaveQueue.unshift(...d), isSaving = !1, Promise.resolve(ensureOffscreenDocument()).catch(() => {}), setTimeout(() => processSaveQueue(), 1200)
          } else {
            try {
              console.log("[CekBonus] jutawanResults tersimpan. Total:", r.length)
            } catch {}
            try {
              chrome.runtime.sendMessage({
                type: "RESULTS_PUSH",
                results: r
              }, () => {
                chrome.runtime.lastError
              })
            } catch {}
            try {
              d.forEach(e => {
                var t, e = e && "object" == typeof e ? e : null;
                e && (t = String(e.userId) + "|" + String(e.transactionId), t = "number" == typeof (t = a.get(t)) && r[t] && "object" == typeof r[t] ? r[t] : e, "Sukses cek" === String(t.statusCek || "")) && enqueueBonussmbFill(t)
              })
            } catch {}
            isSaving = !1, 0 < resultSaveQueue.length && processSaveQueue()
          }
        })
      })
    }
}

function saveResult(e, t, r) {
  var a = deriveStatusCek(e),
    s = deriveScatterCount(e),
    s = {
      ...e,
      scatterCount: void 0 === e.scatterCount ? s : e.scatterCount,
      statusCek: a,
      bonussmbStatus: "Sukses cek" === a ? "Pending input" : "",
      executorName: r || "Unknown"
    },
    e = (postToAppsScript(s), resultSaveQueue.push(s), processSaveQueue(t), s.userId + "|" + s.transactionId);
  processingKeys.has(e) && processingKeys.delete(e), 0 < activeProcesses && (activeProcesses--, console.log(`⬅️ Proses Selesai. Proses Aktif tersisa: ${activeProcesses}/` + MAX_CONCURRENT_PROCESSES)), t && chrome.tabs.remove(t), startNextProcess()
}

function openMainPageForProcess(s, n, o, i, e, t, u, c, l) {
  t = (t || DEFAULT_ADMIN_URL).replace(/\/$/, "");
  chrome.tabs.create({
    url: t + "/transaction-record.html",
    active: !1
  }, e => {
    if (e && e.id) {
      let a = e.id;
      chrome.tabs.onUpdated.addListener(function e(t, r) {
        t === a && "complete" === r.status && (chrome.tabs.sendMessage(a, {
          action: "startProcess",
          userId: s,
          transactionId: n,
          token: i,
          mainTabId: a,
          expectedBetting: void 0 !== o ? o : null,
          startDate: u,
          endDate: c,
          todayDate: l
        }), chrome.tabs.onUpdated.removeListener(e))
      })
    } else saveResult({
      userId: s,
      transactionId: n,
      debetValue: "N/A",
      scatterTitle: "Error: Gagal membuka tab utama"
    }, null)
  })
}

function startNextProcess() {
  activeProcesses >= MAX_CONCURRENT_PROCESSES ? console.log(`⏸️ Slot penuh (${activeProcesses}/${MAX_CONCURRENT_PROCESSES}). Proses antrian ditunda.`) : isQueueUpdating ? console.log("⏸️ Antrian sedang diupdate. Menunggu...") : chrome.storage.local.get(["txQueue", "agentHeaders", "executorName", "adminUrl", "startDate", "endDate", "todayDate", "processMode"], e => {
    let r = e.txQueue || [],
      s = e.agentHeaders || null,
      n = e.adminUrl || DEFAULT_ADMIN_URL,
      o = e.todayDate || getTodayDateString(),
      i = e.startDate || o,
      u = e.endDate || o,
      c = e.executorName || (s ? s["X-Agent-User"] : "") || "executor",
      l = e.processMode || "auto";
    try {
      console.log("[CekBonus] startNextProcess build=3.1.0 mode=", l, "hasToken=", hasUsableAccessToken(s))
    } catch {}
    if (0 === r.length) console.log("✅ Semua proses batch selesai!");
    else {
      let a = hasUsableAccessToken(s) ? String(s["X-Access-Token"]) : "",
        t = Math.min(r.length, MAX_CONCURRENT_PROCESSES - activeProcesses);
      if (0 === t) console.log(`⏸️ Slot penuh (${activeProcesses}/${MAX_CONCURRENT_PROCESSES}) atau antrian kosong.`);
      else {
        isQueueUpdating = !0;
        let e = r.splice(0, t);
        chrome.storage.local.set({
          txQueue: r
        }, () => {
          isQueueUpdating = !1, console.log(`Starting ${t} new processes. Remaining queue: ` + r.length), e.forEach(t => {
            var e, r = t.userId + "|" + t.transactionId;
            processingKeys.has(r) || (processingKeys.add(r), activeProcesses++, r = String(l).startsWith("api"), e = hasUsableAccessToken(s), ("auto" === l || r) && e ? processItemViaApi({
              currentItem: t,
              agentHeaders: s,
              executorName: c,
              adminUrl: n,
              startDate: i,
              endDate: u,
              mode: "api_full"
            }).catch(e => {
              saveResult({
                userId: t.userId,
                transactionId: t.transactionId,
                debetValue: "N/A",
                scatterTitle: "Error: " + String(e && e.message ? e.message : e),
                expectedBetting: void 0 !== t.betting ? String(t.betting) : "",
                detailBetting: ""
              }, null, c)
            }) : openMainPageForProcess(t.userId, t.transactionId, void 0 !== t.betting ? t.betting : null, a, c, n, i, u, o))
          })
        })
      }
    }
  })
}
initAutoBackground();
let scriptToGetRoundCount = () => {
    var e, t = document.querySelector(".result-detail-item.round-title");
    return t ? {
      totalRounds: (e = (t = t.textContent.trim()).match(/\/(\d+)/)) ? parseInt(e[1], 10) : 1,
      currentRound: (e = t.match(/Round (\d+)/)) ? parseInt(e[1], 10) : 1
    } : {
      totalRounds: 1,
      currentRound: 1
    }
  },
  DEFAULT_ADMIN_URL = "https://agent.png777.com";

function getTodayDateString() {
  var e = new Date;
  return e.getFullYear() + `-${String(e.getMonth()+1).padStart(2,"0")}-` + String(e.getDate()).padStart(2, "0")
}

function formatDateForQuery(e) {
  var e = String(e || "").trim(),
    t = e.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return t ? t[1] + `-${String(parseInt(t[2],10))}-` + String(parseInt(t[3], 10)) : e
}

function buildAuthHeaders(e) {
  let r = {
    accept: "application/json, text/javascript, */*; q=0.01",
    "x-requested-with": "XMLHttpRequest"
  };
  return Object.entries(e && "object" == typeof e ? e : {}).forEach(([e, t]) => {
    e && null != t && (t = String(t).replace(/[\r\n]+/g, " ").trim()) && (r[e] = t)
  }), r
}

function hasUsableAccessToken(e) {
  return !!String((e && "object" == typeof e ? e : {})["X-Access-Token"] || "").trim()
}
async function queryTransactionHistoryListForUser({
  baseUrl: e,
  userId: r,
  transactionId: t,
  startDate: a,
  endDate: s,
  agentHeaders: n,
  pageSize: o,
  maxPages: i
}) {
  var u = (e || DEFAULT_ADMIN_URL).replace(/\/$/, ""),
    c = String(o || 300),
    l = "number" == typeof i && 0 < i ? i : 1;
  let d = String(t || "");
  var m = buildAuthHeaders(n);
  for (let t = 1; t <= l; t++) {
    var g = u + "/game-oc/ida/transaction/history/queryTransactionHistoryListForUser?" + new URLSearchParams({
        userId: String(r || ""),
        pageNo: String(t),
        pageSize: c,
        startDate: formatDateForQuery(a),
        endDate: formatDateForQuery(s),
        gameCategory: "",
        gameType: "",
        gameId: "",
        transactionId: d
      }).toString(),
      g = await fetch(g, {
        method: "GET",
        headers: m,
        credentials: "omit",
        cache: "no-store"
      }),
      b = await g.text();
    let e = null;
    try {
      e = JSON.parse(b)
    } catch {
      e = null
    }
    if (!g.ok) throw b = e && e.message ? String(e.message) : "HTTP " + g.status, new Error(b);
    if (!e || !0 !== e.success) throw g = e && e.message ? String(e.message) : "API response invalid", new Error(g);
    b = e?.result?.records, g = Array.isArray(b) ? b : [];
    if (0 === g.length) return null;
    b = g.filter(e => {
      var t = String(e?.keteranganId || ""),
        e = String(e?.keterangan || "");
      return t && t.includes(d) || e && e.includes(d)
    });
    if (0 < b.length) return b.find(e => {
      var t = String(e?.status || "").trim(),
        e = String(e?.status_dictText || "").trim().toLowerCase();
      return "03" === t || "betting" === e || "pertaruhan" === e
    }) || b[0];
    var b = Number(e?.result?.pages),
      p = Number(e?.result?.size),
      p = Number.isFinite(p) && 0 < p ? p : Number(c),
      b = !!(Number.isFinite(b) && 0 < b) && t < b,
      g = !!(Number.isFinite(p) && 0 < p) && g.length >= p;
    if (!b && !g) return null
  }
  return null
}
async function fetchJsonWithFallbacks({
  url: e,
  method: t,
  headers: r,
  body: a
}) {
  e = await fetch(e, {
    method: t,
    headers: r,
    body: a,
    credentials: "omit",
    cache: "no-store"
  }), t = await e.text();
  let s = null;
  try {
    s = JSON.parse(t)
  } catch {
    s = null
  }
  if (!e.ok) throw r = s && s.message ? String(s.message) : "HTTP " + e.status, new Error(r);
  if (s) return s;
  throw new Error("Response bukan JSON")
}

function tryExtractNumber(e) {
  if ("number" == typeof e && Number.isFinite(e)) return e;
  if ("string" == typeof e) {
    e = e.replace(/,/g, "").trim(), e = Number(e);
    if (Number.isFinite(e)) return e
  }
  return null
}

function findFirstByKeyHints(e, t) {
  let o = (t || []).map(e => String(e).toLowerCase()),
    i = new Set;
  return function e(t) {
    if (t && "object" == typeof t && !i.has(t))
      if (i.add(t), Array.isArray(t)) {
        for (var r of t)
          if (null !== (r = e(r))) return r
      } else {
        for (var [a, s] of Object.entries(t)) {
          let t = String(a).toLowerCase();
          if (o.some(e => t.includes(e))) {
            if (null !== (a = tryExtractNumber(s))) return a;
            if ("string" == typeof s && s.trim()) return s.trim()
          }
        }
        for (var n of Object.values(t))
          if (null !== (n = e(n))) return n
      } return null
  }(e)
}

function detectScatterFromJson(e) {
  let s = new Set,
    n = !1,
    o = null;
  return function e(t) {
    if (t && "object" == typeof t && !s.has(t))
      if (s.add(t), Array.isArray(t)) t.forEach(e);
      else {
        for (var [r, a] of Object.entries(t)) String(r).toLowerCase().includes("scatter") && (n = !0, null !== (r = tryExtractNumber(a))) && (null === o || r > o) && (o = r), "string" == typeof a && ((r = a.toLowerCase()).includes("scatter") || r.includes("payout_scatter")) && (n = !0);
        Object.values(t).forEach(e)
      }
  }(e), n ? null !== o ? {
    found: !0,
    title: String(o)
  } : {
    found: !0,
    title: "FOUND"
  } : {
    found: !1,
    title: ""
  }
}
async function getBetHistory({
  tx19: e,
  token: t,
  agentHeaders: r
}) {
  var a, r = buildAuthHeaders(r),
    s = "https://public-api.u2uyu876x.com/web-api/operator-proxy/v1/History/GetBetHistory",
    n = [],
    o = new URLSearchParams({
      psid: e,
      sid: e,
      lang: "en",
      t: t
    }).toString(),
    o = (n.push({
      url: s + "?" + o,
      method: "GET",
      headers: r
    }), new URLSearchParams({
      psid: e,
      sid: e,
      lang: "en"
    }).toString()),
    o = (n.push({
      url: s + "?" + o,
      method: "GET",
      headers: r
    }), JSON.stringify({
      psid: e,
      sid: e,
      lang: "en",
      t: t
    })),
    o = (n.push({
      url: s,
      method: "POST",
      headers: {
        ...r,
        "content-type": "application/json"
      },
      body: o
    }), new URLSearchParams({
      psid: e,
      sid: e,
      lang: "en",
      t: t
    }).toString());
  n.push({
    url: s,
    method: "POST",
    headers: {
      ...r,
      "content-type": "application/x-www-form-urlencoded; charset=UTF-8"
    },
    body: o
  });
  let i = null;
  for (a of n) try {
    return await fetchJsonWithFallbacks(a)
  } catch (e) {
    i = e
  }
  throw i || new Error("Gagal mengambil bet history")
}
async function processItemViaApi({
  currentItem: r,
  agentHeaders: a,
  executorName: s,
  adminUrl: n,
  startDate: o,
  endDate: i,
  mode: u
}) {
  var c = String(r.userId || "").trim().split(/\s+/)[0],
    l = void 0 !== r.userIdRaw ? String(r.userIdRaw) : "",
    n = await queryTransactionHistoryListForUser({
      baseUrl: n,
      userId: c,
      transactionId: r.transactionId,
      startDate: o,
      endDate: i,
      agentHeaders: a,
      maxPages: 1
    });
  if (n) {
    var o = null != n.debet ? String(n.debet) : "0",
      i = String(n.status_dictText || n.status || "").trim(),
      n = String(n.gameName || "").trim(),
      d = String(r.transactionId || "").slice(0, 19),
      m = String(a && a["X-Access-Token"] ? a["X-Access-Token"] : "");
    let e = "",
      t = i ? "OK: " + i : "OK";
    if ("api_full" === u) try {
      var g = await getBetHistory({
          gameName: n,
          tx19: d,
          token: m,
          agentHeaders: a
        }),
        b = detectScatterFromJson(g),
        p = findFirstByKeyHints(g, ["stake", "betting", "bet", "wager", "totalbet", "total_bet"]);
      null !== p && (e = String(p)), t = b.found ? b.title ? "Scatter: " + b.title : "Scatter: FOUND" : "Scatter: NONE"
    } catch (e) {
      t = "Error: DetailHistory " + String(e && e.message ? e.message : e)
    }
    saveResult({
      userId: c,
      userIdRaw: l,
      transactionId: r.transactionId,
      debetValue: o,
      scatterTitle: t,
      expectedBetting: void 0 !== r.betting ? String(r.betting) : "",
      detailBetting: e,
      gameName: n
    }, null, s)
  } else saveResult({
    userId: c,
    userIdRaw: l,
    transactionId: r.transactionId,
    debetValue: "N/A",
    scatterTitle: "Error: Transaksi tidak ditemukan (API)",
    expectedBetting: void 0 !== r.betting ? String(r.betting) : "",
    detailBetting: ""
  }, null, s)
}
let HEADER_RULE_ID_BASE = 9100,
  HEADER_RULE_ID_COUNT = 12;

function getHeaderRuleIds() {
  return Array.from({
    length: HEADER_RULE_ID_COUNT
  }, (e, t) => HEADER_RULE_ID_BASE + t)
}

function sanitizeHeaderValue(e) {
  return String(e ?? "").replace(/[\r\n]+/g, " ").trim()
}

function getHostFromUrl(e) {
  try {
    return new URL(String(e)).hostname
  } catch {
    return null
  }
}

function isHistoryUrl(e) {
  e = String(e || "");
  return e.includes("public.u2uyu876x.com/history/") || e.includes("public-api.u2uyu876x.com/web-api/operator-proxy/v1/History/GetBetHistory") || e.includes("agent.png777.com/keterangan-detail.html")
}

function getBestNormalWindowId(t) {
  chrome.windows.getLastFocused({}, e => {
    e && "normal" === e.type ? t(e.id) : chrome.windows.getAll({}, e => {
      e = (e || []).find(e => e && "normal" === e.type);
      t(e ? e.id : null)
    })
  })
}

function moveHistoryTabOutOfPopup(r, a, e) {
  let t = t => {
    t && chrome.tabs.move(r, {
      windowId: t,
      index: -1
    }, e => {
      e = e && e.id ? e.id : r;
      try {
        chrome.tabs.update(e, {
          active: !1
        }, () => {
          chrome.runtime.lastError
        })
      } catch {}
      try {
        chrome.windows.remove(a, () => {
          chrome.runtime.lastError
        })
      } catch {}
      try {
        console.log("[CekBonus] moved history tab out of popup", {
          tabId: e,
          popupWindowId: a,
          targetWindowId: t
        })
      } catch {}
    })
  };
  e ? chrome.tabs.get(e, e => {
    e = e && e.windowId;
    e ? t(e) : getBestNormalWindowId(t)
  }) : getBestNormalWindowId(t)
}
try {
  chrome.windows.onCreated.addListener(e => {
    if (e && "popup" === e.type && e.id) {
      let t = e.id;
      chrome.tabs.query({
        windowId: t
      }, e => {
        (e || []).forEach(e => {
          isHistoryUrl(e && (e.url || e.pendingUrl)) && shouldAutoHandlePopupForTab(e) && moveHistoryTabOutOfPopup(e.id, t, e.openerTabId)
        })
      })
    }
  }), chrome.tabs.onUpdated.addListener((t, e, r) => {
    isHistoryUrl(e && e.url ? e.url : r && (r.url || r.pendingUrl)) && r && r.windowId && shouldAutoHandlePopupForTab(r) && chrome.windows.get(r.windowId, {}, e => {
      e && "popup" === e.type && moveHistoryTabOutOfPopup(t, r.windowId, r.openerTabId)
    })
  })
} catch {}

function updateAuthHeaderRules() {
  chrome.storage.local.get(["agentHeaders", "adminUrl"], e => {
    var t = e.agentHeaders || null,
      e = getHostFromUrl(e.adminUrl || DEFAULT_ADMIN_URL),
      a = getHeaderRuleIds();
    if (t && t["X-Access-Token"]) {
      let r = Object.entries(t).filter(([e, t]) => "string" == typeof e && 0 < e.length && null != t).map(([e, t]) => ({
        header: e,
        operation: "set",
        value: sanitizeHeaderValue(t)
      })).filter(e => 0 < e.value.length);
      0 === r.length ? chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: a,
        addRules: []
      }) : (t = [e, "agent.png777.com", "public.u2uyu876x.com", "public-api.u2uyu876x.com", "script.google.com"].filter(Boolean), e = Array.from(new Set(t)).slice(0, HEADER_RULE_ID_COUNT).map((e, t) => ({
        id: HEADER_RULE_ID_BASE + t,
        priority: 1,
        action: {
          type: "modifyHeaders",
          requestHeaders: r
        },
        condition: {
          urlFilter: `||${e}^`,
          resourceTypes: ["main_frame", "sub_frame", "xmlhttprequest", "fetch"]
        }
      })), chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: a,
        addRules: e
      }))
    } else chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: a,
      addRules: []
    })
  })
}
try {
  chrome.runtime.onInstalled.addListener(updateAuthHeaderRules), chrome.runtime.onStartup.addListener(updateAuthHeaderRules)
} catch (e) {}
let scriptToVerifyInitialTxId = e => {
    var t = document.querySelectorAll(".header-item-value");
    let r = "";
    if (t.forEach(e => {
        19 <= e.textContent.trim().length && (r = e.textContent.trim().slice(0, 19))
      }), r) return r === e.slice(0, 19);
    try {
      var a = String(e || "").slice(0, 19);
      if (String(location && location.href ? location.href : "").includes(a)) return !0;
      var s = document.body && document.body.innerText ? String(document.body.innerText) : "";
      if (s && s.includes(a)) return !0
    } catch {}
    return !1
  },
  scriptToClickNext = e => {
    e = document.querySelector(e);
    return e && e.click(), !!e
  },
  scriptToCheckScatter = (e, t, r, a) => {
    var s = e => {
        if (!e) return NaN;
        let t = String(e).trim();
        var e = (t = t.replace(/[^0-9.,]/g, "")).includes(","),
          r = t.includes(".");
        return e && r ? t = t.replace(/,/g, "") : t = e && !r ? (t = t.replace(/\./g, "")).replace(/,/g, ".") : t.replace(/,/g, ""), parseFloat(t)
      },
      n = document.querySelectorAll(".sprite-symbol.payout_scatter"),
      o = n && n[0] ? n[0] : null;
    if (!o) {
      try {
        var i = (document.body && document.body.innerText ? String(document.body.innerText) : "").match(/scatter\s*[:=]?\s*(\d{1,3})/i);
        if (i && i[1]) return {
          status: "foundAndSaved",
          result: {
            userId: t,
            transactionId: e,
            debetValue: r,
            scatterTitle: "Scatter: " + i[1],
            scatterCount: parseInt(i[1], 10),
            expectedBetting: null != a ? String(a).trim() : "",
            detailBetting: ""
          }
        }
      } catch {}
      return {
        status: "notFound"
      }
    }
    var i = o.closest(".payout-item-container");
    let u = n ? n.length : 0,
      c = 0 < u ? "Scatter: " + u : "Scatter: FOUND";
    i && (o = i.querySelector(".payout-item-label .payout-item-title")) && ((i = (n = o.textContent.trim()).replace(/x/gi, " ").trim().match(/(\d{1,3})/)) && i[1] && (o = parseInt(i[1], 10), Number.isFinite(o)) && 0 <= o && (u = o), "" !== (c = 0 < (c = n).length ? c.replace(/x/gi, "").trim() : c)) || (c = 0 < u ? "Scatter: " + u : "Scatter: FOUND");
    var l, d, i = (() => {
        var e, t, r = /(stake|bet( amount)?|betting|taruhan|pertaruhan|total bet|base bet|nilai taruhan)/i,
          a = /([0-9][0-9.,]*)/;
        for (e of [".result-detail-item", ".result-detail", ".detail-item", ".payout-item-label", ".payout-item-container", ".bet-amount", ".stake-amount"])
          for (t of document.querySelectorAll(e)) {
            var s = (t.textContent || "").trim();
            if (s && !(/round\b/i.test(s) || /time\b/i.test(s) || /id\b/i.test(s))) {
              s = s.match(new RegExp(r.source + "\\s*[:=]?\\s*" + a.source, "i"));
              if (s && s[2]) return s[2]
            }
          }
        var n;
        for (n of document.querySelectorAll("tr, .row, .detail-row, .result-row")) {
          var o = Array.from(n.children || []);
          for (let e = 0; e < o.length; e++) {
            var i = o[e],
              u = (i.textContent || "").trim();
            if (u && r.test(u)) {
              u = u.match(a);
              if (u && u[1]) return u[1];
              u = o[e + 1] || i.nextElementSibling;
              if (u) {
                i = (u.textContent || "").trim().match(a);
                if (i && i[1]) return i[1]
              }
            }
          }
        }
        var c = document.body && document.body.innerText ? document.body.innerText : "";
        if (c) {
          c = c.match(new RegExp(r.source + "[^0-9]*" + a.source, "i"));
          if (c && c[2]) return c[2]
        }
        return null
      })(),
      o = s(i),
      n = null != a ? s(a) : NaN,
      s = s(r);
    return isNaN(o) ? isNaN(n) || isNaN(s) ? !isNaN(n) && isNaN(s) && (c = "Gagal (nominal detail tidak ditemukan)") : 1e-4 < Math.abs(n - s) && (d = String(a).trim(), l = String(r).trim(), c = `Gagal (nominal berbeda) | Web: ${d} vs Tabel: ${l} | Detail: ?`) : isNaN(n) ? isNaN(s) || 1e-4 < Math.abs(s - o) && (d = String(r).trim(), l = String(i || o).trim(), c = `Gagal (nominal betting salah) | Tabel: ${d} vs Detail: ` + l) : 1e-4 < Math.abs(n - o) && (s = String(a).trim(), d = String(i || o).trim(), c = `Gagal (nominal betting salah) | Web: ${s} vs Detail: ` + d), {
      status: "foundAndSaved",
      result: {
        userId: t,
        transactionId: e,
        debetValue: r,
        scatterTitle: c,
        scatterCount: u,
        expectedBetting: null != a ? String(a).trim() : "",
        detailBetting: i ? String(i).trim() : isNaN(o) ? "" : String(o)
      }
    }
  },
  executeFinalScatterCheck = (t, r, a, s, e, n) => {
    console.log("🎯 Round terakhir tercapai. Menjalankan cek Scatter."), chrome.scripting.executeScript({
      target: {
        tabId: t
      },
      func: scriptToCheckScatter,
      args: [r, a, s, e]
    }, e => {
      e = e[0] ? e[0].result : {
        status: "error"
      };
      "foundAndSaved" === e.status && e.result ? saveResult(e.result, t, n) : (console.log("❌ Scatter tidak ditemukan. Menutup tab."), saveResult({
        userId: a,
        transactionId: r,
        debetValue: s,
        scatterTitle: "Scatter tidak ditemukan"
      }, t))
    })
  },
  runNextClickLoop = (r, a, s, n, o, i, u, c) => {
    if (u <= i) return executeFinalScatterCheck(r, a, s, n, o, c);
    console.log(`🔄 Mengklik Next (Iterasi ${i}/${u-1})...`), chrome.scripting.executeScript({
      target: {
        tabId: r
      },
      func: scriptToClickNext,
      args: [NEXT_BTN_SELECTOR]
    }, t => {
      if (!!t[0] && t[0].result) {
        let e = i + 1;
        t = e >= u ? 1200 : DELAY_TIME;
        setTimeout(() => {
          runNextClickLoop(r, a, s, n, o, e, u, c)
        }, t)
      } else console.log("🛑 Tombol Next hilang prematur. Menghentikan loop dan cek Scatter."), executeFinalScatterCheck(r, a, s, n, o, c)
    })
  },
  startRoundBasedProcess = async (a, s, n, o, i, u) => {
    await waitForDetailReady(a, 6500) || await delay(INITIAL_LOAD_DELAY), chrome.scripting.executeScript({
      target: {
        tabId: a
      },
      func: scriptToGetRoundCount
    }, e => {
      if (chrome.runtime.lastError) console.error("Kesalahan saat mengambil Round Count:", chrome.runtime.lastError.message), chrome.tabs.remove(a), startNextProcess();
      else {
        e = e[0] ? e[0].result : {
          totalRounds: 1,
          currentRound: 1
        };
        let t = e.totalRounds,
          r = e.currentRound;
        chrome.scripting.executeScript({
          target: {
            tabId: a
          },
          func: scriptToVerifyInitialTxId,
          args: [s]
        }, e => {
          chrome.runtime.lastError ? (console.error("Kesalahan saat verifikasi ID Transaksi:", chrome.runtime.lastError.message), chrome.tabs.remove(a), startNextProcess()) : !!e[0] && e[0].result ? (console.log(`✅ ID Transaksi terverifikasi. Round ditemukan: Total ${t}, Perlu ${t-r} klik Next.`), runNextClickLoop(a, s, n, o, i, r, t, u)) : (console.error("🛑 Gagal verifikasi Transaction ID di Round 1. Menutup tab."), saveResult({
            userId: n,
            transactionId: s,
            debetValue: o,
            scatterTitle: "Gagal verifikasi ID di detail"
          }, a))
        })
      }
    })
  };
chrome.runtime.onMessage.addListener((l, t, v) => {
  if ("keepAlive" === l.action) return v({
    ok: !0,
    ts: Date.now()
  }), !1;
  if ("startBatchProcess" === l.action) return startNextProcess(), v({
    status: "started"
  }), !0;
  if ("queueTickets" === l.action) {
    let y = Array.isArray(l.txQueue) ? l.txQueue : [],
      I = l.config || {};
    return chrome.storage.local.get(["jutawanResults", "txQueue"], e => {
      var t = Array.isArray(e.jutawanResults) ? e.jutawanResults : [];
      let a = new Set(t.filter(e => {
          e = String(e.scatterTitle || "").toLowerCase();
          return !(e.includes("tidak ditemukan") || e.startsWith("error") || e.includes("gagal"))
        }).map(e => String(e.transactionId))),
        s = new Set(t.filter(e => {
          e = String(e?.bonussmbStatus || "").trim();
          return "Sudah input" === e || "Ticket sudah ada" === e
        }).map(e => String(e.transactionId))),
        r = Array.isArray(e.txQueue) ? e.txQueue : [],
        n = (r = r.filter(e => !a.has(String(e.transactionId))), new Map(r.map(e => [e.userId + "|" + e.transactionId, e]))),
        o = ((Array.isArray(y) ? y : []).forEach(e => {
          var t, r;
          a.has(String(e.transactionId)) || s.has(String(e.transactionId)) || (t = e.userId + "|" + e.transactionId, n.has(t) ? (r = {
            ...n.get(t),
            ...e
          }, n.set(t, r)) : n.set(t, e))
        }), Array.from(n.values()));
      var i, u = [...t],
        c = new Map;
      for (let e = 0; e < u.length; e++) {
        var l = u[e] && "object" == typeof u[e] ? u[e] : {},
          l = String(l.userId) + "|" + String(l.transactionId);
        c.has(l) || c.set(l, e)
      }
      for (i of o) {
        var d, m, g, b, p, h = String(i.userId || "").trim(),
          S = String(i.transactionId || "").trim();
        h && S && (c.has(d = h + "|" + S) ? (g = {
          ...u[m = c.get(d)] && "object" == typeof u[m] ? u[m] : {}
        }, void 0 !== i.userIdRaw && (b = String(i.userIdRaw), !(p = void 0 !== g.userIdRaw ? String(g.userIdRaw) : "") || hasTsMarkerInUserId(b) && !hasTsMarkerInUserId(p)) && (g.userIdRaw = b), g.expectedBetting || void 0 === i.betting || "" === i.betting || (g.expectedBetting = String(i.betting)), g.statusCek || (g.statusCek = "Pending"), u[m] = g) : (u.push({
          userId: h,
          userIdRaw: void 0 !== i.userIdRaw ? String(i.userIdRaw) : h,
          transactionId: S,
          debetValue: "",
          scatterTitle: "",
          scatterCount: null,
          statusCek: "Pending",
          expectedBetting: void 0 !== i.betting ? String(i.betting) : "",
          detailBetting: "",
          bonussmbStatus: "",
          bonussmbDetail: ""
        }), c.set(d, u.length - 1)))
      }
      let f = {
        txQueue: o,
        jutawanResults: u
      };
      ["executorName", "adminUrl", "startDate", "endDate", "todayDate", "agentHeaders", "processMode"].forEach(e => {
        void 0 !== I[e] && (f[e] = I[e])
      }), chrome.storage.local.set(f, () => {
        startNextProcess(), v({
          status: "accepted",
          count: o.length
        })
      })
    }), !0
  }
  if ("retryBonussmbInput" === l.action) {
    let r = String(l.userId || "").trim(),
      a = String(l.transactionId || "").trim();
    return r && a ? (r, a, enqueueBonussmbStatus(r, a, "Mengulang...", ""), chrome.storage.local.get(["jutawanResults"], e => {
      var t, e = (Array.isArray(e.jutawanResults) ? e.jutawanResults : []).find(e => String(e?.userId || "") === r && String(e?.transactionId || "") === a);
      e ? "Sudah input" === (t = String(e?.bonussmbStatus || "").trim()) || "Ticket sudah ada" === t ? v({
        ok: !1,
        error: "bonussmb_already_done"
      }) : "Sukses cek" !== deriveStatusCek(e) ? (enqueueBonussmbStatus(r, a, "Gagal input", "Status cek belum sukses"), v({
        ok: !1,
        error: "cek_not_success"
      })) : (enqueueBonussmbFill({
        ...e,
        bonussmbStatus: "Mengulang..."
      }), v({
        ok: !0
      })) : (enqueueBonussmbStatus(r, a, "Gagal input", "Data hasil tidak ditemukan"), v({
        ok: !1,
        error: "result_not_found"
      }))
    }), !0) : (v({
      ok: !1,
      error: "userId/transactionId missing"
    }), !1)
  }
  if ("openLink" === l.action) return chrome.tabs.create({
    url: l.url,
    active: !1
  }, e => {
    e && e.id ? v({
      tabId: e.id
    }) : (console.error("Gagal membuat tab baru:", l.url), v({
      error: "Tab tidak dapat dibuat"
    }))
  }), !0;
  if ("openLinkInSameWindow" === l.action) {
    var e = l.openerTabId;
    let a = l.url;
    return e && a ? (chrome.tabs.get(e, e => {
      var t = e && e.windowId;
      let r = a;
      try {
        r = new URL(String(a), e && e.url ? e.url : void 0).toString()
      } catch {}
      chrome.tabs.create({
        url: r,
        active: !1,
        windowId: t
      }, e => {
        e && e.id ? v({
          tabId: e.id
        }) : v({
          error: "Tab tidak dapat dibuat"
        })
      })
    }), !0) : (v({
      error: "openerTabId/url missing"
    }), !1)
  }
  var r;
  if ("installWindowOpenInterceptor" === l.action) return e = l.openerTabId, r = l.nonce, e && r ? (markAutoPopupBlock(e, 15e3), chrome.scripting.executeScript({
    target: {
      tabId: e
    },
    world: "MAIN",
    func: a => {
      try {
        let r = "__CEKBONUS_WINDOW_OPEN_INSTALLED__";
        if (!window[r]) {
          window[r] = !0;
          let t = window.open;
          window.open = function (e, t, r) {
            try {
              window.postMessage({
                type: "CEKBONUS_WINDOW_OPEN",
                nonce: a,
                url: String(e || "")
              }, "*")
            } catch {}
            try {
              return null
            } catch {
              return null
            }
          }, window.addEventListener("message", e => {
            try {
              e && e.data && "object" == typeof e.data && "CEKBONUS_RESTORE_WINDOW_OPEN" === e.data.type && e.data.nonce === a && (window.open = t, window[r] = !1)
            } catch {}
          }, !0)
        }
      } catch {}
    },
    args: [r]
  }, () => {
    chrome.runtime.lastError ? v({
      error: chrome.runtime.lastError.message
    }) : v({
      status: "ok"
    })
  }), !0) : (v({
    error: "openerTabId/nonce missing"
  }), !1);
  if ("captureNextHistoryTab" === l.action) {
    let s = l.openerTabId,
      a = "number" == typeof l.timeoutMs ? l.timeoutMs : 8e3;
    if (!s) return v({
      error: "openerTabId missing"
    }), !1;
    markAutoPopupBlock(s, Math.max(12e3, a + 3e3));
    let n = Date.now(),
      o = !1,
      i = e => {
        if (!o) {
          o = !0;
          try {
            chrome.tabs.onCreated.removeListener(t)
          } catch {}
          try {
            chrome.tabs.onUpdated.removeListener(r)
          } catch {}
          try {
            clearTimeout(c)
          } catch {}
          v(e)
        }
      },
      u = (r, a) => {
        chrome.tabs.get(r, e => {
          let t = e && e.windowId;
          t ? chrome.windows.get(t, {}, e => {
            if (e && "popup" === e.type) moveHistoryTabOutOfPopup(r, t, s), setTimeout(() => {
              i({
                tabId: r,
                url: a
              })
            }, 200);
            else {
              try {
                chrome.tabs.update(r, {
                  active: !1
                }, () => {
                  chrome.runtime.lastError
                })
              } catch {}
              i({
                tabId: r,
                url: a
              })
            }
          }) : i({
            tabId: r,
            url: a
          })
        })
      },
      t = e => {
        var t;
        o || !(t = e && e.id) || Date.now() - n > a || isHistoryUrl(e = e.url || e.pendingUrl) && u(t, e)
      },
      r = (e, t, r) => {
        o || Date.now() - n > a || isHistoryUrl(t = t && t.url ? t.url : r && r.url) && u(e, t)
      },
      c = (chrome.tabs.onCreated.addListener(t), chrome.tabs.onUpdated.addListener(r), setTimeout(() => {
        o || i({
          error: `timeout after ${Date.now()-n}ms`
        })
      }, a));
    return !0
  }
  if ("executeScriptInTab" !== l.action) return "closeTab" === l.action ? (l.tabId && chrome.tabs.remove(l.tabId, () => {
    console.log(`Tab utama ID ${l.tabId} berhasil ditutup.`)
  }), v({
    status: "closing"
  }), !0) : "processError" === l.action ? (chrome.storage.local.get("executorName", e => {
    e = e.executorName;
    saveResult({
      userId: l.userId,
      transactionId: l.transactionId,
      debetValue: "N/A",
      scatterTitle: "Error: " + l.error
    }, t.tab.id, e)
  }), !0) : void 0;
  {
    let {
      tabId: t,
      transactionId: r,
      userId: a,
      debetValue: s,
      expectedBetting: n
    } = l;
    return chrome.storage.local.get("executorName", e => {
      e = e.executorName;
      startRoundBasedProcess(t, r, a, s, n, e)
    }), v({
      status: "processStarted"
    }), !0
  }
}), chrome.storage.onChanged.addListener((e, t) => {
  "local" === t && ((e.agentHeaders || e.adminUrl) && updateAuthHeaderRules(), e.txQueue) && chrome.storage.local.get(["txQueue", "agentHeaders", "executorName", "adminUrl", "startDate", "endDate"], e => {
    var t = Array.isArray(e.txQueue) && 0 < e.txQueue.length,
      e = !(!e.agentHeaders || !e.agentHeaders["X-Access-Token"]);
    t && e && startNextProcess()
  })
});