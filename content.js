async function delay(t) {
  return new Promise(e => setTimeout(e, t))
}
async function clickCalendarSubmitIfPresent(e) {
  var t, n, a, r;
  let i = null;
  for (t of [".jcSubmit", ".jcDateSubmit", ".jc_btn_submit", ".jq-submit", 'button[type="submit"]', "button", "a"]) {
    for (n of e.querySelectorAll(t)) {
      var o = (n.textContent || "").toLowerCase().trim();
      if ("submit" === o || "ok" === o || "apply" === o) {
        i = n;
        break
      }
    }
    if (i) break
  }
  if (!i)
    for (a of e.querySelectorAll("button, a")) {
      var l = (a.textContent || "").toLowerCase();
      if (l.includes("submit") || l.includes("ok") || l.includes("apply")) {
        i = a;
        break
      }
    }
  i ? (i.click(), await delay(150)) : (r = document.activeElement) && (r.dispatchEvent(new KeyboardEvent("keydown", {
    key: "Enter",
    bubbles: !0
  })), r.dispatchEvent(new KeyboardEvent("keyup", {
    key: "Enter",
    bubbles: !0
  })))
}

function findVisibleCalendarRoot() {
  var e;
  for (e of ["#jcDate", ".jcDate", ".jcDateContainer", ".jc-date", ".jq-date", ".jcDatePopup", ".jcDateLayer"]) {
    var t = document.querySelector(e);
    if (t && null !== t.offsetParent) return t
  }
  return document.body
}

function getPrevButton(e) {
  return e.querySelector("#d_prev, .jcPrev, .jcDatePrev, .jc_btn_prev, .jq-prev, .jc-previous")
}

function getNextButton(e) {
  return e.querySelector("#d_next, .jcNext, .jcDateNext, .jc_btn_next, .jq-next, .jc-next")
}

function trySelectMonthYear(e, t, n) {
  var a = e.querySelector("select.jcYear, select.jc-year, select.jq-year"),
    e = e.querySelector("select.jcMonth, select.jc-month, select.jq-month");
  let r = !1;
  return a && (a.value = String(t), a.dispatchEvent(new Event("change", {
    bubbles: !0
  })), r = !0), e && (e.value = String(parseInt(n, 10)), e.dispatchEvent(new Event("change", {
    bubbles: !0
  })), r = !0), r
}

function monthsDiff(e, t, n, a) {
  return 12 * (n - e) + (a - t)
}
async function navigateCalendarTo(e, t, n, a) {
  var r = findVisibleCalendarRoot();
  if (trySelectMonthYear(r, e, t)) await delay(200);
  else {
    var i = getPrevButton(r),
      r = getNextButton(r);
    if (i || r) {
      var n = monthsDiff(n, a, e, t),
        o = Math.abs(n),
        l = n < 0 ? i : r;
      for (let e = 0; e < o; e++) l && (l.click(), await delay(150))
    } else console.warn("⚠️ Tidak menemukan tombol prev/next kalender, lanjut klik tanggal langsung.")
  }
}
async function setStartDateInCalendar(n, a) {
  var [r, i, o] = n.split("-"), [a, l] = a ? a.split("-") : [r, i], s = document.querySelector('input[name="startDate"]#startDate');
  if (s) {
    s.value = n, s.dispatchEvent(new Event("input", {
      bubbles: !0
    })), s.dispatchEvent(new Event("change", {
      bubbles: !0
    })), s.dispatchEvent(new MouseEvent("click", {
      bubbles: !0
    })), console.log("🗓️ Kalender Start Date dipicu."), await delay(600), await navigateCalendarTo(parseInt(r, 10), parseInt(i, 10), parseInt(a, 10), parseInt(l, 10));
    let t = parseInt(o, 10);
    var c, u, d = findVisibleCalendarRoot(),
      r = Array.from(d.querySelectorAll("#jcDateMax li")).filter(e => !e.classList.contains("disabled"));
    let e = null;
    for (c of r)
      if (parseInt(c.textContent.trim(), 10) === t) {
        e = c;
        break
      } if (e) {
      let e = !1;
      for (u of r.filter(e => parseInt(e.textContent.trim(), 10) === t)) {
        u.scrollIntoView({
          block: "center",
          inline: "center"
        });
        var b = u,
          b = (b.dispatchEvent(new MouseEvent("mousedown", {
            bubbles: !0
          })), b.dispatchEvent(new MouseEvent("mouseup", {
            bubbles: !0
          })), b.dispatchEvent(new MouseEvent("click", {
            bubbles: !0
          })), s.dispatchEvent(new Event("input", {
            bubbles: !0
          })), s.dispatchEvent(new Event("change", {
            bubbles: !0
          })), d.querySelector("#dateHideText"));
        if (!b || parseInt(b.value, 10) === t) {
          e = !0;
          break
        }
      }
      return await clickCalendarSubmitIfPresent(d), s.blur(), e ? console.log(`✅ Tanggal Mulai ${n} berhasil diklik.`) : (console.warn("⚠️ Klik hari belum mengubah nilai tersembunyi, coba set manual."), (i = d.querySelector("#dateHideText")) && (i.value = String(t)), await clickCalendarSubmitIfPresent(d), s.blur()), !0
    }
    console.error(`❌ Tanggal Mulai ${t} tidak ditemukan di kalender popup. Mungkin bulan/tahun salah.`)
  } else console.warn("⚠️ Element input 'startDate' tidak ditemukan!");
  return !1
}
async function setEndDateInCalendar(n, a) {
  var [r, i, o] = n.split("-"), [a, l] = a ? a.split("-") : [r, i], s = document.querySelector('input[name="endDate"]#endDate');
  if (s) {
    s.value = n, s.dispatchEvent(new Event("input", {
      bubbles: !0
    })), s.dispatchEvent(new Event("change", {
      bubbles: !0
    })), s.dispatchEvent(new MouseEvent("click", {
      bubbles: !0
    })), console.log("🗓️ Kalender End Date dipicu."), await delay(600), await navigateCalendarTo(parseInt(r, 10), parseInt(i, 10), parseInt(a, 10), parseInt(l, 10));
    let t = parseInt(o, 10);
    var c, u, d = findVisibleCalendarRoot(),
      r = Array.from(d.querySelectorAll("#jcDateMax li")).filter(e => !e.classList.contains("disabled"));
    let e = null;
    for (c of r)
      if (parseInt(c.textContent.trim(), 10) === t) {
        e = c;
        break
      } if (e) {
      let e = !1;
      for (u of r.filter(e => parseInt(e.textContent.trim(), 10) === t)) {
        u.scrollIntoView({
          block: "center",
          inline: "center"
        });
        var b = u,
          b = (b.dispatchEvent(new MouseEvent("mousedown", {
            bubbles: !0
          })), b.dispatchEvent(new MouseEvent("mouseup", {
            bubbles: !0
          })), b.dispatchEvent(new MouseEvent("click", {
            bubbles: !0
          })), s.dispatchEvent(new Event("input", {
            bubbles: !0
          })), s.dispatchEvent(new Event("change", {
            bubbles: !0
          })), d.querySelector("#dateHideText"));
        if (!b || parseInt(b.value, 10) === t) {
          e = !0;
          break
        }
      }
      return await clickCalendarSubmitIfPresent(d), s.blur(), e ? console.log(`✅ Tanggal Akhir ${n} berhasil diklik.`) : (console.warn("⚠️ Klik hari belum mengubah nilai tersembunyi, coba set manual."), (i = d.querySelector("#dateHideText")) && (i.value = String(t)), await clickCalendarSubmitIfPresent(d), s.blur()), !0
    }
    console.error(`❌ Tanggal Akhir ${t} tidak ditemukan di kalender popup. Mungkin bulan/tahun salah.`)
  } else console.warn("⚠️ Element input 'endDate' tidak ditemukan!");
  return !1
}
async function startProcess(r, i, o, l, s, c, u, d) {
  r = String(r || "").trim().split(/\s+/)[0];
  try {
    console.log("[CekBonus] startProcess build=3.1.0 first-click=enabled")
  } catch {}
  console.log("Memulai proses:", {
    userId: r,
    transactionId: i,
    token: o,
    startDate: s,
    endDate: c,
    todayDate: u,
    expectedBettingFromMsg: d
  }), s && s !== u ? (console.log("Memulai manipulasi kalender untuk Start Date..."), await setStartDateInCalendar(s, u) || console.warn("Proses lanjut tanpa set Tanggal Mulai karena gagal klik kalender."), await delay(500)) : s === u && console.log("Tanggal Mulai adalah hari ini. Lewati manipulasi kalender (Start Date)."), c && c !== u ? (console.log("Memulai manipulasi kalender untuk End Date..."), await setEndDateInCalendar(c, u) || console.warn("Proses lanjut tanpa set Tanggal Akhir karena gagal klik kalender."), await delay(500)) : c === u && console.log("Tanggal Akhir adalah hari ini. Lewati manipulasi kalender (End Date).");
  s = document.querySelector('[name="userId"]'), c = document.querySelector('[name="transactionId"]');
  if (s && c) {
    s.value = r, c.value = i;
    u = document.querySelector(".success-button.langWord.jq-after-search");
    if (u) {
      u.click(), console.log("🔍 Menunggu hasil...");
      for (var e = Date.now(); Date.now() - e < 8e3 && !T() && !q();) await delay(500);
      var b = i.slice(0, 19);
      let n = "0",
        a = null;
      if (q())
        for (var s = await (async () => {
            var e = document.querySelector("li.first[data-pageindex='first'] a") || document.querySelector("a.langWord[data-lang='first']") || document.querySelector("li.first[data-pageindex='first']");
            if (!e) return !1;
            try {
              return e.dispatchEvent(new MouseEvent("mousedown", {
                bubbles: !0,
                cancelable: !0,
                view: window
              })), e.dispatchEvent(new MouseEvent("mouseup", {
                bubbles: !0,
                cancelable: !0,
                view: window
              })), e.dispatchEvent(new MouseEvent("click", {
                bubbles: !0,
                cancelable: !0,
                view: window
              })), !0
            } catch {
              return !1
            }
          })(), t = (console.log("⏮️ No Data terdeteksi. Klik First:", s), await delay(2e3), Date.now()); Date.now() - t < 6e3 && !T();) q(), await delay(500);
      var m = String(i),
        c = Array.from(document.querySelectorAll("a.jq-keterangan-link"));
      if (0 < c.length) {
        var g, p = [];
        for (g of c) {
          var k, v, w = String(g.textContent || "");
          (w.includes(m) || w.includes(b)) && (w = g.closest("tr")) && (k = w.querySelector("[data-changekey='status']"), k = String(k && k.textContent ? k.textContent : "").trim().toLowerCase(), v = String(g.dataset && g.dataset.statuskey ? g.dataset.statuskey : "").trim(), p.push({
            link: g,
            row: w,
            statusText: k,
            statusKey: v
          }))
        }
        if (0 < p.length) {
          u = p.find(e => "03" === e.statusKey) || p.find(e => e.statusText.includes("pertaruhan") || e.statusText.includes("betting")) || null, s = p.find(e => "04" === e.statusKey) || p.find(e => e.statusText.includes("pembayaran") || e.statusText.includes("payout")) || null, c = (u || s || p[0]).row, s = s || u || p[0], c = c.querySelector("[data-changekey='debet']");
          if (n = String(c && c.textContent ? c.textContent : "").trim() || "0", a = s.link.dataset && s.link.dataset.gamename ? String(s.link.dataset.gamename).trim() : null, !u) return void chrome.runtime.sendMessage({
            action: "processError",
            userId: r,
            transactionId: i,
            error: "Transaksi ditemukan, tapi baris Pertaruhan/Betting (03) tidak ditemukan"
          });
          if (!a) return void chrome.runtime.sendMessage({
            action: "processError",
            userId: r,
            transactionId: i,
            error: "Gagal mendapatkan Game Name"
          });
          console.log("🧮 Debet:", n);
          let e = null;
          null != d && (e = d);
          c = await clickLinkCaptureUrlThenOpenTab(s.link, l), u = c && c.tabId ? c : await clickLinkAndCaptureHistoryTab(s.link, l);
          if (u && u.tabId) return chrome.runtime.sendMessage({
            action: "executeScriptInTab",
            tabId: u.tabId,
            transactionId: i,
            userId: r,
            debetValue: n,
            expectedBetting: e,
            mainTabId: l
          }), void chrome.runtime.sendMessage({
            action: "closeTab",
            tabId: l
          });
          if (!o) return void chrome.runtime.sendMessage({
            action: "processError",
            userId: r,
            transactionId: i,
            error: "Gagal membuka detail via klik (First/Payout). Token kosong untuk fallback URL."
          });
          let t = `https://public.u2uyu876x.com/history/${a}.html?psid=${b}&sid=${b}&api=public-api.u2uyu876x.com%252Fweb-api%252Foperator-proxy%252Fv1%252FHistory%252FGetBetHistory&lang=en&t=` + o;
          return void await openAndProcessLink(t, r, i, n, e, l)
        }
      }
      var y, c = Array.from(document.querySelectorAll("tbody.transaction-record-html tr")).filter(e => {
        e = e.querySelector("[data-changekey='keteranganId']");
        return !!String(e && e.textContent ? e.textContent : "").trim()
      });
      if (0 === c.length && q()) chrome.runtime.sendMessage({
        action: "processError",
        userId: r,
        transactionId: i,
        error: "Transaksi tidak ditemukan (No data setelah First)"
      });
      else {
        let e = !1;
        if (0 < c.length)
          for (var f of c) {
            var h = f.querySelector("[data-changekey='status']"),
              S = f.querySelector("[data-changekey='keteranganId']"),
              E = f.querySelector("[data-changekey='debet']"),
              f = f.querySelector("[data-changekey='keterangan']"),
              h = String(h && h.textContent ? h.textContent : "").trim().toLowerCase(),
              S = String(S && S.textContent ? S.textContent : "").trim(),
              f = String(f && f.textContent ? f.textContent : "").trim(),
              h = "betting" === h || "pertaruhan" === h || h.includes("betting"),
              S = S.includes(m) || S.includes(b);
            if (h && S) {
              n = String(E && E.textContent ? E.textContent : "").trim() || "0", a = (e => {
                if (!(e = String(e || "").trim())) return null;
                var t = e.indexOf(":");
                if (0 <= t) {
                  t = e.slice(t + 1).match(/^(\w+)/);
                  if (t && t[1]) return t[1]
                }
                return (t = e.match(/\b(\d{1,4})\b/)) ? t[1] : null
              })(f), e = !0;
              break
            }
          }
        if (!e)
          for (y of document.querySelectorAll(".jq-keterangan-link")) {
            var I = y.closest("tr");
            if (I) {
              var x = I.querySelector("[data-changekey='status']");
              if (String(y.textContent || "").includes(b)) {
                x = String(x && x.textContent ? x.textContent : "").trim().toLowerCase();
                if ("pertaruhan" === x || x.includes("betting")) {
                  x = I.querySelector("[data-changekey='debet']");
                  n = String(x && x.textContent ? x.textContent : "").trim() || "0", a = y.dataset.gamename || null, e = !0;
                  break
                }
              }
            }
          }
        if (e)
          if (a) {
            console.log("🧮 Debet:", n);
            let e = null;
            if (null != d) e = d, console.log("✅ expectedBetting dari background:", e);
            else try {
              var C = await new Promise(t => {
                  chrome.storage.local.get(["txQueue"], e => t(e))
                }),
                M = (Array.isArray(C.txQueue) ? C.txQueue : []).find(e => String(e.transactionId) === String(i));
              M && null != M.betting ? (e = M.betting, console.log("✅ expectedBetting dari storage:", e)) : console.warn("⚠️ expectedBetting tidak ditemukan di storage untuk", i)
            } catch (e) {
              console.warn("⚠️ Gagal membaca txQueue dari storage:", e)
            }
            let t = `https://public.u2uyu876x.com/history/${a}.html?psid=${b}&sid=${b}&api=public-api.u2uyu876x.com%252Fweb-api%252Foperator-proxy%252Fv1%252FHistory%252FGetBetHistory&lang=en&t=` + o;
            console.log("🌐 Membuka link untuk Game ID: " + a), await openAndProcessLink(t, r, i, n, e, l)
          } else chrome.runtime.sendMessage({
            action: "processError",
            userId: r,
            transactionId: i,
            error: "Gagal mendapatkan Game Name"
          });
        else chrome.runtime.sendMessage({
          action: "processError",
          userId: r,
          transactionId: i,
          error: "Transaksi tidak ditemukan di tabel (setelah First)"
        })
      }

      function T() {
        return Array.from(document.querySelectorAll("tbody.transaction-record-html tr")).some(e => {
          e = e.querySelector("[data-changekey='keteranganId']");
          return 0 < String(e && e.textContent ? e.textContent : "").trim().length
        })
      }

      function q() {
        if (!T()) {
          var e = document.querySelector(".no-more");
          if (e && (e => {
              if (e) {
                var t = window.getComputedStyle(e);
                if (t)
                  if ("none" !== t.display && "hidden" !== t.visibility && "0" !== t.opacity) return 0 < (t = e.getBoundingClientRect()).width && 0 < t.height
              }
            })(e)) {
            e = String(e.textContent || "").toLowerCase();
            if (e.includes("no data") || e.includes("tidak ada data") || e.includes("belum ada data")) return 1
          }
          e = document.querySelector(".totel-nums");
          if (e) {
            e = parseInt(String(e.textContent || "").trim(), 10);
            if (Number.isFinite(e) && 0 === e) return 1
          }
          var t, e = Array.from(document.querySelectorAll("table, .transaction-record-table, .transaction-record-search"));
          for (t of e.length ? e : [document.body]) {
            var n = String(t && t.textContent ? t.textContent : "").toLowerCase();
            if (n.includes("no data") || n.includes("tidak ada data") || n.includes("belum ada data")) return 1
          }
        }
      }
    } else alert("❌ Tombol pencarian tidak ditemukan!")
  } else alert("❌ Tidak menemukan field input userId atau transactionId di halaman!")
}
async function openAndProcessLink(n, a, r, i, o, l) {
  return new Promise((t, e) => {
    chrome.runtime.sendMessage({
      action: "openLink",
      url: n
    }, async e => {
      e && e.tabId ? (e = e.tabId, chrome.runtime.sendMessage({
        action: "executeScriptInTab",
        tabId: e,
        transactionId: r,
        userId: a,
        debetValue: i,
        expectedBetting: o,
        mainTabId: l
      }), chrome.runtime.sendMessage({
        action: "closeTab",
        tabId: l
      }), t(!0)) : (alert("❌ Gagal membuka halaman detail transaksi."), t(!1))
    })
  })
}
async function clickLinkAndCaptureHistoryTab(e, n) {
  return new Promise(t => {
    chrome.runtime.sendMessage({
      action: "captureNextHistoryTab",
      openerTabId: n,
      timeoutMs: 9e3
    }, e => {
      t(e)
    });
    try {
      e.dispatchEvent(new MouseEvent("mousedown", {
        bubbles: !0,
        cancelable: !0,
        view: window
      })), e.dispatchEvent(new MouseEvent("mouseup", {
        bubbles: !0,
        cancelable: !0,
        view: window
      })), e.dispatchEvent(new MouseEvent("click", {
        bubbles: !0,
        cancelable: !0,
        view: window
      }))
    } catch {}
  })
}
async function clickLinkCaptureUrlThenOpenTab(e, n) {
  let l = Date.now() + "_" + Math.random().toString(16).slice(2);
  var t = await new Promise(t => {
    chrome.runtime.sendMessage({
      action: "installWindowOpenInterceptor",
      openerTabId: n,
      nonce: l
    }, e => t(e))
  });
  if (!t || t.error) return null;
  t = new Promise(a => {
    let r = !1,
      i = setTimeout(() => {
        if (!r) {
          r = !0;
          try {
            window.removeEventListener("message", o, !0)
          } catch {}
          a(null)
        }
      }, 8e3),
      o = e => {
        try {
          var t = e && e.data ? e.data : null;
          if (t && "object" == typeof t && ("CEKBONUS_WINDOW_OPEN" === t.type && t.nonce === l)) {
            var n = String(t.url || "");
            if (n && !r) {
              r = !0, clearTimeout(i);
              try {
                window.removeEventListener("message", o, !0)
              } catch {}
              a(n)
            }
          }
        } catch {}
      };
    window.addEventListener("message", o, !0)
  });
  try {
    e.dispatchEvent(new MouseEvent("mousedown", {
      bubbles: !0,
      cancelable: !0,
      view: window
    })), e.dispatchEvent(new MouseEvent("mouseup", {
      bubbles: !0,
      cancelable: !0,
      view: window
    })), e.dispatchEvent(new MouseEvent("click", {
      bubbles: !0,
      cancelable: !0,
      view: window
    }))
  } catch {}
  e = await t;
  try {
    window.postMessage({
      type: "CEKBONUS_RESTORE_WINDOW_OPEN",
      nonce: l
    }, "*")
  } catch {}
  if (!e) return null;
  let a = e;
  try {
    a = new URL(e, location.href).toString()
  } catch {}
  return !String(a).startsWith("chrome-extension://") && (t = await new Promise(t => {
    chrome.runtime.sendMessage({
      action: "openLinkInSameWindow",
      openerTabId: n,
      url: a
    }, e => t(e))
  })) && t.tabId ? {
    tabId: t.tabId,
    url: e
  } : null
}
chrome.runtime.onMessage.addListener((e, t, n) => {
  "startProcess" === e.action && (startProcess(e.userId, e.transactionId, e.token, e.mainTabId, e.startDate, e.endDate, e.todayDate, void 0 !== e.expectedBetting ? e.expectedBetting : null), n({
    status: "running"
  }))
});