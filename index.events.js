el.sendBtn.addEventListener("click", () => {
  var t, e, a, n = parseBulk(el.bulk.value);
  0 < n.length ? postQueue(n) : (n = normalizeUserId(el.userId.value), t = normalizeLine(el.userId.value), e = normalizeTicketCode(el.ticketCode.value), a = normalizeLine(el.betting.value), n && e ? (n = {
    userId: n,
    userIdRaw: t,
    transactionId: e
  }, a && (n.betting = a), postQueue([n])) : setStatus("⚠️ Harap isi User ID dan Kode Tiket."))
}), el.copyBtn.addEventListener("click", copyTSV), el.clearBtn.addEventListener("click", () => {
  state.results = [], renderResults([]), setStatus("Tabel dibersihkan.")
}), el.resultBody.addEventListener("click", t => {
  let n = t.target && t.target.closest ? t.target.closest('button[data-action="retryBonussmbInput"]') : null;
  if (n) {
    var t = String(n.dataset.userId || "").trim(),
      e = String(n.dataset.transactionId || "").trim();
    if (t && e) {
      let a = n.textContent;
      n.disabled = !0, n.textContent = "Mengulang...", requestRetryBonussmbInput({
        userId: t,
        transactionId: e
      }, t => {
        var e = !!t?.ok,
          t = String(t?.error || "").trim();
        e ? setStatus("✅ Permintaan input ulang dikirim.") : setStatus("❌ Gagal input ulang: " + (t || "unknown")), n.disabled = !1, n.textContent = a
      })
    } else setStatus("❌ Tidak bisa input ulang: data userId/txId kosong.")
  }
}), el.resultBody.addEventListener("click", e => {
  let a = e.target && e.target.closest ? e.target.closest('button[data-action="retryCheck"]') : null;
  if (a) {
    var e = String(a.dataset.userId || "").trim(),
      n = String(a.dataset.userIdRaw || "").trim(),
      s = String(a.dataset.transactionId || "").trim(),
      r = String(a.dataset.betting || "").trim();
    if (e && s) {
      let t = a.textContent;
      a.disabled = !0, a.textContent = "Mengulang...";
      n = {
        userId: e,
        userIdRaw: n || e,
        transactionId: s
      };
      r && (n.betting = r), postQueue([n]), setTimeout(() => {
        a.disabled = !1, a.textContent = t
      }, 1200)
    } else setStatus("❌ Tidak bisa cek ulang: data userId/txId kosong.")
  }
});