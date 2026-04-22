function setNativeValue(e, t) {
  var t = String(t ?? ""),
    r = Object.getPrototypeOf(e),
    r = Object.getOwnPropertyDescriptor(r, "value");
  r && "function" == typeof r.set ? r.set.call(e, t) : e.value = t, e.dispatchEvent(new Event("input", {
    bubbles: !0
  })), e.dispatchEvent(new Event("change", {
    bubbles: !0
  }))
}

function isVisible(e) {
  var t;
  return !!e && !!(t = window.getComputedStyle(e)) && "none" !== t.display && "hidden" !== t.visibility && "0" !== t.opacity && 0 < (t = e.getBoundingClientRect()).width && 0 < t.height
}

function x1(e) {
  try {
    return document.evaluate(e, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue
  } catch {
    return null
  }
}

function parseNumberLike(e) {
  e = String(e ?? "").replace(/,/g, "").trim(), e = Number(e);
  return Number.isFinite(e) ? e : null
}

function clampBettingValue(e) {
  return Number.isFinite(e) ? (e = Math.trunc(e)) < 0 ? 0 : Math.min(e, 9999999) : null
}

function findInputByPlaceholder(e) {
  return document.querySelector(`input[data-slot="input"][placeholder="${e}"]`) || document.querySelector(`input[placeholder="${e}"]`)
}

function findTextareaByPlaceholder(e) {
  return document.querySelector(`textarea[data-slot="textarea"][placeholder="${e}"]`) || document.querySelector(`textarea[placeholder="${e}"]`)
}

function findScatterSelectRoot() {
  var e = Array.from(document.querySelectorAll("div")).find(e => "Jumlah Scatter" === String(e.textContent || "").trim());
  return (e = e && (e.closest(".flex") || e.parentElement)) ? e.querySelector(".css-b62m3t-container") || e.querySelector('[class*="css-"]') : null
}

function findSelectContainerByLabel(t) {
  var e = Array.from(document.querySelectorAll("div")).find(e => String(e.textContent || "").trim() === t);
  return (e = e && (e.closest(".flex") || e.parentElement)) && e.querySelector(".css-b62m3t-container") || null
}
async function selectReactSelectValue(e, t) {
  if (e) {
    e = e.querySelector(".select2__control");
    if (e) {
      var r = e.getAttribute("aria-disabled");
      if ("true" !== r && !e.className.includes("--is-disabled")) {
        e.click();
        for (var n = Date.now(); Date.now() - n < 3e3;) {
          var a = Array.from(document.querySelectorAll('div[id^="react-select-"][id*="-option-"]'));
          if (a.length) return !!(a = a.find(e => String(e.textContent || "").trim().toLowerCase() === String(t).trim().toLowerCase())) && (a.click(), !0);
          await sleep(100)
        }
      }
    }
  }
  return !1
}

function sleep(e) {
  e = Number(e || 0);
  let t = Math.max(5, Math.round(.65 * e));
  return new Promise(e => setTimeout(e, t))
}

function dispatchKey(e, t) {
  t = new KeyboardEvent("keydown", {
    bubbles: !0,
    cancelable: !0,
    key: t,
    code: t
  });
  e.dispatchEvent(t)
}
async function typeValue(e, t) {
  var r, t = String(t ?? "");
  try {
    e.focus()
  } catch {}
  try {
    e.dispatchEvent(new KeyboardEvent("keydown", {
      key: "a",
      code: "KeyA",
      ctrlKey: !0,
      bubbles: !0
    })), e.dispatchEvent(new KeyboardEvent("keyup", {
      key: "a",
      code: "KeyA",
      ctrlKey: !0,
      bubbles: !0
    }))
  } catch {}
  try {
    e.dispatchEvent(new KeyboardEvent("keydown", {
      key: "Backspace",
      code: "Backspace",
      bubbles: !0
    })), e.dispatchEvent(new KeyboardEvent("keyup", {
      key: "Backspace",
      code: "Backspace",
      bubbles: !0
    }))
  } catch {}
  setNativeValue(e, ""), await sleep(50);
  for (r of t) {
    try {
      e.dispatchEvent(new KeyboardEvent("keydown", {
        key: r,
        code: r,
        bubbles: !0
      })), e.dispatchEvent(new KeyboardEvent("keypress", {
        key: r,
        code: r,
        bubbles: !0
      }))
    } catch {}
    setNativeValue(e, String(e.value || "") + r);
    try {
      e.dispatchEvent(new InputEvent("input", {
        bubbles: !0,
        data: r,
        inputType: "insertText"
      }))
    } catch {}
    try {
      e.dispatchEvent(new KeyboardEvent("keyup", {
        key: r,
        code: r,
        bubbles: !0
      }))
    } catch {}
    await sleep(60)
  }
  try {
    e.dispatchEvent(new Event("change", {
      bubbles: !0
    }))
  } catch {}
  await sleep(80);
  try {
    e.blur()
  } catch {}
}

function getComboboxTarget(e) {
  return e ? e.querySelector('input[id^="react-select-"][id$="-input"]') || e.querySelector("input.select2__input") || e.querySelector('[role="combobox"]') || e.querySelector("input") : null
}
async function openReactSelect(e) {
  if (!e) return !1;
  var t = e.querySelector(".select2__control");
  if (!t) return !1;
  if ("true" === t.getAttribute("aria-disabled") || t.className.includes("--is-disabled")) return !1;
  t.click(), await sleep(80);
  t = getComboboxTarget(e);
  if (t) try {
    t.focus()
  } catch {}
  return !0
}
async function selectByKeyboard(e, {
  down: t = 1,
  up: r = 0
} = {}) {
  if (!await openReactSelect(e)) return !1;
  var n = getComboboxTarget(e) || e;
  for (let e = 0; e < t; e++) dispatchKey(n, "ArrowDown"), await sleep(60);
  for (let e = 0; e < r; e++) dispatchKey(n, "ArrowUp"), await sleep(60);
  return dispatchKey(n, "Enter"), await sleep(80), !0
}

function findTambahDataTrigger() {
  var e = Array.from(document.querySelectorAll('button[data-slot="dialog-trigger"], [data-slot="dialog-trigger"]')).find(e => isVisible(e));
  if (e) return e;
  let n = ["tambah data", "tambah", "add", "create", "new", "buat"];
  var e = Array.from(document.querySelectorAll("button")),
    t = e.find(e => {
      let t = String(e.textContent || "").trim().toLowerCase();
      return !!t && !!isVisible(e) && n.some(e => t.includes(e))
    });
  return t || e.find(e => {
    let t = String(e.getAttribute("aria-label") || "").trim().toLowerCase(),
      r = String(e.getAttribute("title") || "").trim().toLowerCase();
    return !!isVisible(e) && n.some(e => t.includes(e) || r.includes(e))
  }) || ((t = Array.from(document.querySelectorAll("div")).find(e => {
    let t = String(e.textContent || "").trim().toLowerCase();
    return !!t && !!isVisible(e) && n.some(e => t.includes(e))
  })) ? t.closest("button") || t : null)
}
async function ensureFormOpen() {
  var e = String(document.body && document.body.innerText ? document.body.innerText : ""),
    e = e.includes("Setiap hari adalah peluang baru") || e.includes("SMBGROUP");
  if (!e) {
    var t = () => !!Array.from(document.querySelectorAll("div")).find(e => "Form Tiket" === String(e.textContent || "").trim());
    if (t()) return !0;
    var r = Date.now();
    let e = !1;
    for (; Date.now() - r < 2e4;) {
      if (t()) return !0;
      var n = findInputByPlaceholder("User ID"),
        a = findInputByPlaceholder("Kode Tiket");
      if (n && a && isVisible(n) && isVisible(a)) return !0;
      n = findTambahDataTrigger();
      if (n && isVisible(n)) {
        try {
          n.scrollIntoView({
            block: "center"
          })
        } catch {}
        try {
          n.click()
        } catch {}
        e = !0
      }
      if (!e && 4e3 < Date.now() - r) try {
        window.scrollTo({
          top: 0,
          behavior: "instant"
        })
      } catch {
        try {
          window.scrollTo(0, 0)
        } catch {}
      }
      await sleep(250)
    }
  }
  return !1
}

function getFormElement() {
  var e = Array.from(document.querySelectorAll("div")).find(e => "Form Tiket" === String(e.textContent || "").trim());
  if (e) {
    e = e.closest('[role="dialog"]') || e.closest("div"), e = e ? e.querySelector("form") : null;
    if (e) return e
  }
  return Array.from(document.querySelectorAll("form")).find(e => {
    e = String(e.textContent || "");
    return e.includes("User ID") && e.includes("Kode Tiket")
  }) || null
}

function getControlsFromForm(e) {
  var t;
  return e ? {
    situs: (t = Array.from(e.querySelectorAll(".css-b62m3t-container")))[0] || null,
    tipe: t[1] || null,
    scatter: (t = (t = Array.from(e.querySelectorAll("div")).find(e => "Jumlah Scatter" === String(e.textContent || "").trim())) ? t.closest(".flex") || t.parentElement : null) ? t.querySelector(".css-b62m3t-container") : null,
    saveBtn: (t = Array.from(e.querySelectorAll("button"))).find(e => "simpan" === String(e.textContent || "").trim().toLowerCase()) || t.find(e => "button" === e.getAttribute("data-slot")) || null
  } : {
    situs: null,
    tipe: null,
    scatter: null,
    saveBtn: null
  }
}

function findSaveButton(e) {
  e = e && (e.closest('[role="dialog"]') || e.closest("div")) || document, e = Array.from(e.querySelectorAll("button"));
  let t = e => !!e && !e.disabled && "true" !== e.getAttribute("aria-disabled") && isVisible(e);
  var r = e.find(e => t(e) && "simpan" === String(e.textContent || "").trim().toLowerCase());
  return r || e.find(e => t(e) && "button" === e.getAttribute("data-slot")) || e.find(e => t(e) && "submit" === e.getAttribute("type")) || null
}
async function waitForTicketSaveResponse(e) {
  for (var t = Date.now(); Date.now() - t < e;) {
    var r, n, a = String(document.body && document.body.innerText ? document.body.innerText : "");
    if (a.includes("User ini sudah klaim") || a.includes("Maksimal total klaim hanya")) return 0 <= (n = (r = a.replace(/\s+/g, " ").trim()).indexOf("User ini sudah klaim")) ? {
      ok: !1,
      code: "max_claim",
      error: r.slice(n, n + 260).trim()
    } : 0 <= (n = r.indexOf("Maksimal total klaim hanya")) ? {
      ok: !1,
      code: "max_claim",
      error: r.slice(Math.max(0, n - 140), n + 120).trim()
    } : {
      ok: !1,
      code: "max_claim",
      error: "Maksimal total klaim tercapai."
    };
    if (a.includes("The ticket code has already been taken.")) return {
      ok: !1,
      code: "ticket_taken",
      error: "The ticket code has already been taken."
    };
    if (a.toLowerCase().includes("already been taken")) return {
      ok: !1,
      code: "ticket_taken",
      error: "The ticket code has already been taken."
    };
    await sleep(150)
  }
  return {
    ok: !0
  }
}
async function waitForOptions(e = 500) {
  for (var t = Date.now(); Date.now() - t < e;) {
    var r = Array.from(document.querySelectorAll('[role="option"], .select2__option')).filter(e => e && null !== e.offsetParent);
    if (0 < r.length) return r;
    await sleep(5)
  }
  return []
}
async function clickArrowDownAndSelect(e) {
  try {
    if (!e) return !1;
    var t = e.querySelector(".select2__control") || e;
    if ("true" === t.getAttribute("aria-disabled") || String(t.className || "").includes("--is-disabled")) return !1;
    t.click(), await sleep(80);
    var r = t.querySelector('input, [role="combobox"]'),
      n = r || t;
    if (r) try {
      r.focus()
    } catch {}
    n.dispatchEvent(new KeyboardEvent("keydown", {
      key: "ArrowDown",
      bubbles: !0
    })), await sleep(120);
    var a = await waitForOptions(800);
    if (a.length) return a[0].click(), !0
  } catch {}
  return !1
}
async function waitForActive(e, t = 1500) {
  for (var r = Date.now(); Date.now() - r < t;) {
    if (e && null !== e.offsetParent) {
      var n = e.querySelector(".select2__control") || e;
      if ("true" !== n.getAttribute("aria-disabled") && !String(n.className || "").includes("--is-disabled")) return !0
    }
    await sleep(20)
  }
  return !1
}
async function fillScatterByKeyboard(e, t) {
  if (!e) return !1;
  if (!await waitForActive(e, 7e3)) return !1;
  var r = e.querySelector(".select2__control") || e,
    e = (r.dispatchEvent(new MouseEvent("mousedown", {
      bubbles: !0
    })), r.dispatchEvent(new MouseEvent("mouseup", {
      bubbles: !0
    })), r.click(), await sleep(100), e.querySelector('input, [role="combobox"]'));
  if (e) try {
    e.focus()
  } catch {}
  var n = e || r,
    e = parseInt(t, 10);
  if (3 === e) dispatchKey(n, "ArrowUp"), await sleep(80), dispatchKey(n, "ArrowUp"), await sleep(80), dispatchKey(n, "ArrowUp"), await sleep(80);
  else if (4 === e) dispatchKey(n, "ArrowUp"), await sleep(80), dispatchKey(n, "ArrowUp"), await sleep(80);
  else if (5 === e) dispatchKey(n, "ArrowUp"), await sleep(80);
  else {
    var a = Math.max(0, e - 3);
    for (let e = 0; e < a; e++) dispatchKey(n, "ArrowDown"), await sleep(120)
  }
  return dispatchKey(n, "Enter"), await sleep(80), !0
}

function getFieldStateSnapshot() {
  document.querySelector("div:has(> .select2__single-value)");
  var e = (e = Array.from(document.querySelectorAll(".select2__single-value")).find(e => {
      e = String(e.textContent || "").trim().toLowerCase();
      return "wdbos" === e || "mahjong" === e || 0 < e.length
    })) ? String(e.textContent || "").trim() : "",
    t = Array.from(document.querySelectorAll("div")).find(e => "Klaim melalui" === String(e.textContent || "").trim()),
    t = t ? String((t.closest(".flex") || t.parentElement)?.textContent || "").trim() : "",
    r = !(!document.querySelector('input[type="number"][placeholder="#######"]') && !Array.from(document.querySelectorAll('input[type="number"]')).find(e => "#######" === e.getAttribute("placeholder"))),
    n = findScatterSelectRoot();
  return {
    siteText: e,
    claimText: t,
    hasBet: r,
    hasScatter: !!n,
    scatterDisabled: !n || isScatterDisabled()
  }
}
async function selectScatterValue(e) {
  var t = findScatterSelectRoot();
  return !!t && (!!await selectReactSelectValue(t, e = String(e)) || selectByKeyboard(t, 3 === (t = parseInt(e, 10)) ? {
    up: 3,
    down: 0
  } : 4 === t ? {
    up: 2,
    down: 0
  } : 5 === t ? {
    up: 1,
    down: 0
  } : {
    down: 1,
    up: 0
  }))
}

function isScatterDisabled() {
  var e, t = findScatterSelectRoot();
  return !t || !(e = t.querySelector(".select2__control")) || "true" === e.getAttribute("aria-disabled") || e.className.includes("--is-disabled") || t.className.includes("select2--is-disabled")
}
async function waitScatterEnabled(e) {
  for (var t = Date.now(); Date.now() - t < e;) {
    if (!isScatterDisabled()) return !0;
    await sleep(200)
  }
  return !1
}
async function fillTicket(e) {
  var t = String(e.userIdRaw || e.userId || "").trim(),
    r = String(e.transactionId || "").trim(),
    n = "number" == typeof e.scatterCount ? e.scatterCount : parseNumberLike(e.scatterCount),
    a = clampBettingValue(parseNumberLike(e.debetValue));
  if (!await ensureFormOpen()) return {
    ok: !1,
    error: (i = String(document.body && document.body.innerText ? document.body.innerText : "")).includes("Setiap hari adalah peluang baru") || i.includes("SMBGROUP") ? "Belum login / bukan halaman Ticket Management" : "Dialog Form Tiket tidak bisa dibuka"
  };
  var i = getFormElement(),
    {
      situs: l,
      tipe: o,
      scatter: c
    } = getControlsFromForm(i),
    u = i && i.querySelector('input[placeholder="User ID"]') || findInputByPlaceholder("User ID"),
    s = i && i.querySelector('input[placeholder="Kode Tiket"]') || findInputByPlaceholder("Kode Tiket");
  if (!u || !s) return {
    ok: !1,
    error: "Form Tiket tidak ditemukan / selector berubah"
  };
  l && (await clickArrowDownAndSelect(l) || await selectReactSelectValue(l, String(e.site || "wdbos")), await sleep(100)), o && (await clickArrowDownAndSelect(o) || (l = String(e.gameType || "").trim()) && await selectReactSelectValue(o, l), await sleep(100));
  for (var d = Date.now(); Date.now() - d < 12e3 && String(document.body && document.body.innerText ? document.body.innerText : "").includes("Loading konfigurasi klaim");) await sleep(250);
  e = i && i.querySelector('input[type="number"][placeholder="#######"]') || document.querySelector('input[type="number"][placeholder="#######"]') || Array.from(document.querySelectorAll('input[type="number"]')).find(e => "#######" === e.getAttribute("placeholder")), o = c || findScatterSelectRoot();
  if (!e || !o) return l = [e ? null : "Bettingan", o ? null : "Jumlah Scatter"].filter(Boolean), c = getFieldStateSnapshot(), {
    ok: !1,
    error: `Field belum muncul: ${l.join(", ")} | site=${c.siteText} | scatterDisabled=${c.scatterDisabled} | claim=` + c.claimText
  };
  if ((setNativeValue(u, t), setNativeValue(s, r), null !== a && await typeValue(e, String(a)), null !== n) && !await waitScatterEnabled(12e3)) return {
    ok: !1,
    error: "Jumlah Scatter masih terkunci (pastikan bettingan valid & konfigurasi klaim sudah selesai)"
  };
  null !== n && (await new Promise(e => setTimeout(e, 200)), await fillScatterByKeyboard(o, n) || await selectScatterValue(n)), await sleep(250);
  l = findSaveButton(i);
  if (l) {
    try {
      l.scrollIntoView({
        block: "center"
      })
    } catch {}
    try {
      l.click()
    } catch {}
    c = await waitForTicketSaveResponse(3e3);
    return c.ok ? {
      ok: !0,
      saved: !0
    } : c
  }
  return {
    ok: !1,
    error: "Tombol Simpan tidak ditemukan / tidak bisa diklik"
  }
}
chrome.runtime.onMessage.addListener((e, t, r) => {
  if (e && "object" == typeof e)
    if ("BONUSSMB_PING" === e.type) r({
      ok: !0
    });
    else if ("BONUSSMB_FILL_TICKET" === e.type) return Promise.resolve(fillTicket(e.payload || {})).then(r), !0
});