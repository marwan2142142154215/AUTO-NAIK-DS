function isErrorScatterTitle(t) {
  t = String(t || "").toLowerCase();
  return t.includes("tidak ditemukan") || t.startsWith("error") || t.includes("gagal")
}

function getStatusCek(t) {
  return t && "string" == typeof t.statusCek && t.statusCek.trim() ? t.statusCek : (t = String(t?.scatterTitle || "").toLowerCase()) ? t.includes("tidak ditemukan") || t.startsWith("error") || t.includes("gagal") || t.includes("scatter: none") || t.includes("scatter tidak ditemukan") ? "Cek gagal" : "Sukses cek" : "Pending"
}

function shouldShowRetryCheck(t) {
  return "Cek gagal" === getStatusCek(t) || isErrorScatterTitle(t?.scatterTitle)
}

function hasTsMarkerInUserId(t) {
  t = String(t || "").trim();
  return !!t && (/(^|[\s_-])ts($|[\s_-])/i.test(t) || /^ts[\s_-]+/i.test(t) || /[\s_-]+ts$/i.test(t) || /^ts\d+/i.test(t) || /\d+ts$/i.test(t))
}

function getScatterDisplay(t) {
  var e;
  return "number" == typeof t?.scatterCount && Number.isFinite(t.scatterCount) ? String(t.scatterCount) : (e = (t = String(t?.scatterTitle || "")).match(/scatter\s*[:=]\s*(\d+)/i)) && e[1] ? e[1] : t
}

function getBonusSmbStatus(t) {
  var e = String(t?.bonussmbStatus || "").trim(),
    t = String(t?.bonussmbDetail || "").trim();
  return e || t ? t ? e ? e + ": " + t : t : e : "-"
}

function getBonusSmbTag(t) {
  t = String(t?.bonussmbStatus || "").trim();
  return t ? "Sudah input" === t ? {
    mode: "ok",
    text: "Sudah input"
  } : "Ticket sudah ada" === t ? {
    mode: "warn",
    text: "Ticket sudah ada"
  } : "Maksimal klaim" === t ? {
    mode: "warn",
    text: "Maksimal klaim"
  } : "Sedang input" === t ? {
    mode: "warn",
    text: "Sedang input"
  } : "Mengulang..." === t ? {
    mode: "warn",
    text: "Mengulang..."
  } : "Gagal input" === t ? {
    mode: "warn",
    text: "Gagal input"
  } : {
    mode: "warn",
    text: t
  } : null
}

function shouldShowRetryInput(t) {
  return "Gagal input" === String(t?.bonussmbStatus || "").trim()
}

function createTd(t, e) {
  var n = document.createElement("td");
  return e && (n.className = e), n.textContent = String(t ?? ""), n
}

function renderResults(t) {
  t = Array.isArray(t) ? t : [], state.results = t, el.resultBody.innerHTML = "", t = [...t].reverse();
  if (0 === t.length) el.resultBody.innerHTML = '<tr><td colspan="6">Belum ada data</td></tr>';
  else
    for (var e of t) {
      var n = document.createElement("tr"),
        a = isErrorScatterTitle(e.scatterTitle),
        r = getStatusCek(e),
        s = getScatterDisplay(e),
        i = getBonusSmbStatus(e),
        d = getBonusSmbTag(e),
        u = null != e.userIdRaw ? String(e.userIdRaw) : "",
        u = hasTsMarkerInUserId(u) ? u : e.userId || "",
        u = (n.appendChild(createTd(u)), n.appendChild(createTd(e.transactionId || "", "mono")), n.appendChild(createTd(e.debetValue || "")), n.appendChild(createTd(s || "")), document.createElement("td")),
        s = document.createElement("div"),
        l = (s.className = "statusCell", document.createElement("div")),
        a = (l.textContent = r, l.style.color = a ? "var(--danger)" : "var(--success)", s.appendChild(l), shouldShowRetryCheck(e) && ((r = document.createElement("button")).type = "button", r.className = "btn small secondary", r.textContent = "Cek ulang", r.dataset.action = "retryCheck", r.dataset.userId = String(e.userId || ""), null != e.userIdRaw && String(e.userIdRaw).trim() && (r.dataset.userIdRaw = String(e.userIdRaw)), r.dataset.transactionId = String(e.transactionId || ""), null != e.expectedBetting && String(e.expectedBetting).trim() && (r.dataset.betting = String(e.expectedBetting)), s.appendChild(r)), u.appendChild(s), n.appendChild(u), document.createElement("td"));
      shouldShowRetryInput(e) || d ? ((l = document.createElement("div")).className = "bonusCell", d && ((r = document.createElement("div")).className = "bonussmbTag " + d.mode, r.innerHTML = `<span class="dot ${"ok"===d.mode?"ok":""}"></span><span>${d.text}</span>`, l.appendChild(r)), i && "-" !== i && i !== (d ? d.text : "") && ((s = document.createElement("div")).textContent = i, l.appendChild(s)), shouldShowRetryInput(e) && ((u = document.createElement("button")).type = "button", u.className = "btn small secondary", u.textContent = "Input ulang", u.dataset.action = "retryBonussmbInput", u.dataset.userId = String(e.userId || ""), u.dataset.transactionId = String(e.transactionId || ""), l.appendChild(u)), a.appendChild(l)) : a.textContent = i, n.appendChild(a), el.resultBody.appendChild(n)
    }
}

function copyTSV() {
  let e = Array.isArray(state.results) ? state.results : [];
  if (0 === e.length) setStatus("⚠️ Tidak ada hasil untuk disalin.");
  else {
    let t = "";
    for (var n of e) {
      n = [String(n.userId || ""), String(n.transactionId || ""), String(n.debetValue || ""), String(n.scatterTitle || ""), void 0 !== n.expectedBetting ? String(n.expectedBetting) : "", void 0 !== n.detailBetting ? String(n.detailBetting) : ""];
      t += n.join("\t") + "\n"
    }
    navigator.clipboard.writeText(t).then(() => setStatus(`📋 ${e.length} baris berhasil disalin.`)).catch(() => setStatus("❌ Gagal menyalin ke clipboard."))
  }
}