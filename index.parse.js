function normalizeLine(e) {
  return String(e || "").trim()
}

function normalizeUserId(e) {
  var t, r, e = String(e || "").trim();
  return e ? (r = (t = e.split(/\s+/)[0]).replace(/\s+/g, "").match(/^ts(\d+)$/i)) && r[1] || (r = t.replace(/\s+/g, "").match(/^(\d+)(?:[-_]?ts)$/i)) && r[1] ? r[1] : /(^|[\s_-])ts($|[\s_-])/i.test(e) || /^ts[\s_-]+/i.test(e) || /[\s_-]+ts$/i.test(e) ? e.replace(/(^|[\s_-])ts(?=$|[\s_-])/gi, "$1").replace(/[\s_-]+/g, " ").trim().split(/\s+/)[0] || "" : t.replace(/\s+/g, "") : ""
}

function normalizeTicketCode(e) {
  return String(e || "").replace(/\s+/g, "").trim()
}

function parseBulk(e) {
  var t, r = [];
  for (t of String(e || "").split(/\r?\n/).map(e => e.trim()).filter(Boolean)) {
    var n = t.split(",").map(e => e.trim()).filter(e => 0 < e.length),
      i = String(n[0] || "").trim(),
      a = normalizeUserId(i),
      l = normalizeTicketCode(n[1] || ""),
      n = n[2];
    a && l && (a = {
      userId: a,
      userIdRaw: i,
      transactionId: l
    }, void 0 !== n && "" !== n && (a.betting = n), r.push(a))
  }
  return r
}

function parseHeaderBlock(e) {
  e = String(e || "").trim();
  if (!e) return null;
  var t = e.split(/\r?\n/).map(e => e.trim()).filter(e => 0 < e.length);
  if (0 === t.length) return null;
  var r = {
      "x-access-token": "X-Access-Token",
      "x-agent-pkid": "X-Agent-Pkid",
      "x-agent-role": "X-Agent-Role",
      "x-agent-suid": "X-Agent-Suid",
      "x-agent-user": "X-Agent-User",
      "x-agent-userid": "X-Agent-UserId"
    },
    n = {};
  for (let e = 0; e < t.length; e++) {
    var i = t[e];
    if (i.includes(":")) {
      var a = i.indexOf(":"),
        l = i.slice(0, a).trim(),
        a = i.slice(a + 1).trim(),
        l = r[String(l).toLowerCase()] || null;
      l && a && (n[l] = a)
    } else {
      l = i.split(/\s+/);
      if (2 <= l.length) {
        var a = l[0].trim(),
          s = l.slice(1).join(" ").trim(),
          o = r[String(a).toLowerCase()] || null;
        if (o && s) {
          n[o] = s;
          continue
        }
      }
      o = r[String(i).toLowerCase()] || null;
      o && (s = t[e + 1]) && !r[String(s).toLowerCase()] && (n[o] = s, e++)
    }
  }
  return Object.keys(n).length ? n : null
}

function buildConfig() {
  var e = {},
    t = normalizeLine(el.executorName.value),
    r = normalizeLine(el.adminUrl.value),
    n = normalizeLine(el.startDate.value),
    i = normalizeLine(el.endDate.value),
    a = String(el.agentHeaders.value || ""),
    l = todayISO(),
    t = (t && (e.executorName = t), r && (e.adminUrl = r), n && (e.startDate = n), i && (e.endDate = i), e.todayDate = l, e.processMode = "auto", parseHeaderBlock(a));
  return t && (e.agentHeaders = t), e
}