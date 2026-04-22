function ensureSilentAudio() {
  try {
    var e = new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=");
    e.loop = !0, e.volume = 0, e.play().catch(() => {})
  } catch {}
}

function connectKeepAlive() {
  try {
    chrome.runtime.connect({
      name: "keepalive"
    }).onDisconnect.addListener(() => {
      setTimeout(connectKeepAlive, 1e3)
    })
  } catch {
    setTimeout(connectKeepAlive, 1e3)
  }
}

function ping() {
  try {
    chrome.runtime.sendMessage({
      action: "keepAlive"
    }, () => {})
  } catch {}
}
ping(), ensureSilentAudio(), connectKeepAlive(), setInterval(ping, 2e4);