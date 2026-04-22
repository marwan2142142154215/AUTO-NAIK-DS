let latestResults = [],
  hasAutoStarted = !1;

function getTodayDateString() {
  var t = new Date;
  return t.getFullYear() + `-${String(t.getMonth()+1).padStart(2,"0")}-` + String(t.getDate()).padStart(2, "0")
}
let todayDate = getTodayDateString();

function parseHeaderBlock(t) {
  t = String(t || "").trim();
  if (!t) return null;
  var e = t.split(/\r?\n/).map(t => t.trim()).filter(t => 0 < t.length);
  if (0 === e.length) return null;
  var a = {
      "x-access-token": "X-Access-Token",
      "x-agent-pkid": "X-Agent-Pkid",
      "x-agent-role": "X-Agent-Role",
      "x-agent-suid": "X-Agent-Suid",
      "x-agent-user": "X-Agent-User",
      "x-agent-userid": "X-Agent-UserId"
    },
    n = {};
  for (let t = 0; t < e.length; t++) {
    var r = e[t];
    if (r.includes(":")) {
      var s = r.indexOf(":"),
        d = r.slice(0, s).trim(),
        s = r.slice(s + 1).trim(),
        d = a[String(d).toLowerCase()] || null;
      d && s && (n[d] = s)
    } else {
      d = r.split(/\s+/);
      if (2 <= d.length) {
        var s = d[0].trim(),
          l = d.slice(1).join(" ").trim(),
          u = a[String(s).toLowerCase()] || null;
        if (u && l) {
          n[u] = l;
          continue
        }
      }
      u = a[String(r).toLowerCase()] || null;
      u && (l = e[t + 1]) && !a[String(l).toLowerCase()] && (n[u] = l, t++)
    }
  }
  return Object.keys(n).length ? n : null
}

function copyResultsToClipboard() {
  if (0 === latestResults.length) document.getElementById("status").textContent = "⚠️ Tidak ada data untuk disalin.";
  else {
    let e = [].join("\t") + "\n";
    latestResults.forEach(t => {
      t = [t.userId, t.transactionId, t.debetValue, t.scatterTitle];
      e += t.join("\t") + "\n"
    }), navigator.clipboard.writeText(e).then(() => {
      let e = document.getElementById("status");
      e.textContent = `📋 ${latestResults.length} baris data berhasil disalin!`, setTimeout(() => {
        chrome.storage.local.get(["txQueue"], t => {
          t.txQueue && 0 === t.txQueue.length && (e.textContent = "🏁 Antrian proses selesai. Siap.")
        })
      }, 3e3)
    }).catch(t => {
      console.error("Gagal menyalin:", t), document.getElementById("status").textContent = "❌ Gagal menyalin data ke clipboard."
    })
  }
}

function buildDisplayData(t, e) {
  let r = new Map;
  return (t || []).forEach(t => {
    var e = t.userId + "|" + t.transactionId;
    r.set(e, {
      userId: t.userId,
      transactionId: t.transactionId,
      debetValue: "",
      scatterTitle: "",
      scatterCount: "",
      statusCek: "Pending",
      statusText: "Pending",
      isError: !1
    })
  }), (e || []).forEach(t => {
    var e = t.userId + "|" + t.transactionId,
      a = String(t.scatterTitle || "").toLowerCase(),
      a = a.includes("tidak ditemukan") || a.startsWith("error") || a.includes("gagal"),
      n = "string" == typeof t.statusCek && t.statusCek.trim() ? t.statusCek : a ? "Cek gagal" : t.scatterTitle ? "Sukses cek" : "Pending";
    r.get(e);
    r.set(e, {
      userId: t.userId,
      transactionId: t.transactionId,
      debetValue: void 0 !== t.debetValue ? String(t.debetValue) : "",
      scatterTitle: void 0 !== t.scatterTitle ? String(t.scatterTitle) : "",
      scatterCount: void 0 !== t.scatterCount ? String(t.scatterCount) : "",
      statusCek: n,
      statusText: n,
      isError: a
    })
  }), Array.from(r.values())
}

function renderTable(t, e) {
  let r = document.getElementById("resultBody");
  t = buildDisplayData(t, e), r.innerHTML = "", latestResults = e || [], e = [...t].reverse();
  0 === e.length ? r.innerHTML = "<tr><td colspan='5'>Belum ada data</td></tr>" : e.forEach(t => {
    var e = document.createElement("tr"),
      a = t.isError ? 'style="background-color: #f8d7da;"' : "Pending" === t.statusText ? 'style="background-color: #fffbe6;"' : 'style="background-color: #d4edda;"',
      n = t.scatterCount || ((n = String(t.scatterTitle || "").match(/scatter\s*[:=]\s*(\d+)/i)) && n[1] ? n[1] : t.scatterTitle || "");
    e.innerHTML = `
      <td ${a}>${t.userId}</td>
      <td ${a}>${t.transactionId}</td>
      <td ${a}>${t.debetValue||""}</td>
      <td ${a}>${n||""}</td>
      <td ${a}>${t.statusCek||t.statusText}</td>
    `, r.appendChild(e)
  })
}

function maybeAutoStartFromState(t) {
  let e = t.txQueue || [];
  var a, n = t.executorName || "",
    r = t.adminUrl || "https://agent.png777.com",
    s = t.startDate || "",
    d = t.endDate || "",
    t = t.agentHeaders || null;
  let l = document.getElementById("status");
  e && 0 !== e.length && (a = [], n || a.push("Nama Eksekutor"), r || a.push("URL Admin"), s || a.push("Tanggal Mulai"), d || a.push("Tanggal Akhir"), t && t["X-Access-Token"] || a.push("Header (X-Access-Token)"), a.length ? l.textContent = `⚠️ Antrian siap (${e.length}). Lengkapi: ${a.join(", ")}.` : hasAutoStarted || (hasAutoStarted = !0, l.textContent = `🚀 Memulai otomatis untuk ${e.length} transaksi...`, chrome.runtime.sendMessage({
    action: "startBatchProcess"
  }, t => {
    t && "started" === t.status ? l.textContent = `✅ Proses otomatis dimulai. ${e.length} transaksi dalam antrian.` : (l.textContent = "❌ Gagal memulai proses otomatis di background.", hasAutoStarted = !1)
  })))
}
document.getElementById("startBtn").addEventListener("click", async () => {
  var t = document.getElementById("adminUrl").value.trim(),
    e = document.getElementById("executorName").value.trim(),
    a = document.getElementById("startDateInput").value,
    n = document.getElementById("endDateInput").value,
    r = document.getElementById("agentHeaders").value;
  let s = document.getElementById("status");
  d = ["txQueue", "executorName", "adminUrl", "startDate", "endDate", "todayDate", "agentHeaders"];
  var d, l = await new Promise(t => chrome.storage.local.get(d, t));
  let u = l.txQueue || [];
  e = e || l.executorName || "", t = t || l.adminUrl || "https://agent.png777.com", a = a || l.startDate || "", n = n || l.endDate || "", r = r || "", 0 === u.length ? s.textContent = "⚠️ Antrian kosong. Kirim data dari web terlebih dahulu." : (l = [], e || l.push("Nama Eksekutor"), t || l.push("URL Admin"), a || l.push("Tanggal Mulai"), n || l.push("Tanggal Akhir"), r = parseHeaderBlock(r), l.length ? s.textContent = `⚠️ Harap isi: ${l.join(", ")}.` : (l = {
    executorName: e,
    adminUrl: t,
    startDate: a,
    endDate: n,
    todayDate: todayDate,
    agentHeaders: r,
    processMode: "auto"
  }, chrome.storage.local.set(l), s.textContent = `🚀 Memulai proses otomatis untuk ${u.length} transaksi...`, chrome.runtime.sendMessage({
    action: "startBatchProcess"
  }, t => {
    t && "started" === t.status ? s.textContent = `✅ Proses otomatis dimulai. ${u.length} transaksi dalam antrian.` : s.textContent = "❌ Gagal memulai proses otomatis di background."
  })))
}), document.getElementById("executorName").addEventListener("input", () => {
  chrome.storage.local.set({
    executorName: document.getElementById("executorName").value
  })
}), document.getElementById("adminUrl").addEventListener("input", () => {
  chrome.storage.local.set({
    adminUrl: document.getElementById("adminUrl").value
  })
}), document.getElementById("startDateInput").addEventListener("input", () => {
  chrome.storage.local.set({
    startDate: document.getElementById("startDateInput").value
  })
}), document.getElementById("endDateInput").addEventListener("input", () => {
  chrome.storage.local.set({
    endDate: document.getElementById("endDateInput").value
  })
}), document.getElementById("agentHeaders").addEventListener("input", () => {
  var t = parseHeaderBlock(document.getElementById("agentHeaders").value);
  t && chrome.storage.local.set({
    agentHeaders: t
  })
}), document.getElementById("openWebBtn").addEventListener("click", () => {
  var t = chrome.runtime.getURL("index.html");
  chrome.tabs.create({
    url: t,
    active: !0
  })
}), chrome.storage.onChanged.addListener((t, e) => {
  "local" === e && ((t.jutawanResults || t.txQueue) && chrome.storage.local.get(["txQueue", "jutawanResults"], t => {
    renderTable(t.txQueue || [], t.jutawanResults || []), maybeAutoStartFromState(t)
  }), t.scatterBridgeReady) && (document.getElementById("status").textContent = "🔌 Bridge aktif di halaman web. Kirim antrian untuk mulai.")
}), document.getElementById("clearBtn").addEventListener("click", () => {
  chrome.storage.local.set({
    jutawanResults: [],
    txQueue: []
  }, () => {
    renderTable([]), document.getElementById("status").textContent = "Data hasil dan antrian telah dihapus."
  })
}), document.getElementById("copyBtn").addEventListener("click", copyResultsToClipboard), chrome.storage.local.get(["txQueue", "jutawanResults", "executorName", "adminUrl", "startDate", "endDate", "scatterBridgeReady", "agentHeaders"], t => {
  renderTable(t.txQueue || [], t.jutawanResults || []), t.executorName && (document.getElementById("executorName").value = t.executorName), t.adminUrl && (document.getElementById("adminUrl").value = t.adminUrl), t.agentHeaders && (e = Object.entries(t.agentHeaders || {})).length && (document.getElementById("agentHeaders").value = e.map(([t, e]) => t + `
` + e).join("\n"));
  var e = document.getElementById("status"),
    a = Array.isArray(t.txQueue) ? t.txQueue.length : 0,
    a = (0 < a ? e.textContent = `📥 Antrian diterima: ${a} transaksi (Pending).` : t.scatterBridgeReady ? e.textContent = "🔌 Bridge aktif di halaman web. Kirim antrian untuk mulai." : e.textContent = "⚠️ Bridge belum aktif di halaman ini. Buka halaman Scatter Check dan kirim antrian.", t.startDate || todayDate),
    e = (document.getElementById("startDateInput").value = a, t.endDate || todayDate);
  document.getElementById("endDateInput").value = e, maybeAutoStartFromState(t)
});