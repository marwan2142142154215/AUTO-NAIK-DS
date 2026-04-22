# CekBonus — Chrome Extension + Web UI

Ekstensi Chrome otomatis untuk mengecek transaksi scatter dan input tiket bonus.

---

## 📁 Struktur Folder

```
cekbonus-extension/
├── extension/          ← Folder ekstensi Chrome (load di browser)
│   ├── manifest.json
│   ├── background.js   ← Service worker utama (logika inti)
│   ├── content.js      ← Diinjeksi ke halaman transaction-record
│   ├── bonussmb-content.js  ← Diinjeksi ke bonussmb.com
│   ├── bridge-scatter.js    ← Bridge postMessage untuk web UI
│   ├── offscreen.js    ← Keeps service worker alive
│   ├── popup.html/js   ← Popup ekstensi
│   ├── index.html/css  ← Halaman web UI input tiket
│   ├── index.globals.js
│   ├── index.parse.js
│   ├── index.results.js
│   ├── index.integration.js
│   └── index.events.js
│
├── web-server/         ← Server Node.js untuk Railway
│   ├── server.js
│   ├── package.json
│   └── public/         ← File UI yang di-serve (copy dari extension/)
│
├── src/                ← Source JS yang sudah di-unminify (readable)
│   └── *.js
│
└── README.md
```

---

## 🚀 Deploy ke Railway

### 1. Push ke GitHub

```bash
git init
git add .
git commit -m "init: cekbonus extension + web server"
git remote add origin https://github.com/USERNAME/cekbonus.git
git push -u origin main
```

### 2. Deploy di Railway

1. Buka [railway.com](https://railway.com) → **New Project** → **Deploy from GitHub repo**
2. Pilih repo ini
3. Atur **Root Directory** ke `web-server`
4. Railway otomatis detect `package.json` dan jalankan `npm start`
5. Klik **Generate Domain** untuk dapat URL publik

### 3. Konfigurasi (opsional)

Railway otomatis set `PORT`. Tidak perlu env variable tambahan.

---

## 🔌 Cara Pakai Ekstensi

### Install di Chrome

1. Buka `chrome://extensions`
2. Aktifkan **Developer mode** (pojok kanan atas)
3. Klik **Load unpacked**
4. Pilih folder `extension/`

### Cara Kerja

```
Web UI (index.html)
    ↕ window.postMessage
bridge-scatter.js (content script)
    ↕ chrome.runtime.sendMessage
background.js (service worker)
    ↕ chrome.scripting.executeScript
content.js / bonussmb-content.js (halaman target)
```

1. Buka URL Railway di browser (atau buka `index.html` sebagai extension page)
2. Isi User ID + Kode Tiket, atau gunakan Multi Input (bulk)
3. Klik **Kirim & Cek**
4. Ekstensi otomatis membuka tab admin, mengecek transaksi, dan input tiket ke bonussmb.com

---

## ⚙️ Pengaturan

Di popup ekstensi atau halaman index.html bagian **Pengaturan**:

| Field | Keterangan |
|-------|-----------|
| URL Dasar Admin | URL admin panel, misal `https://agent.png777.com` |
| Nama Eksekutor | Nama operator yang menjalankan proses |
| Tanggal Mulai/Akhir | Filter rentang tanggal transaksi |
| Header Auth/Agent | Token autentikasi (X-Access-Token, dll.) |

---

## 🔒 Catatan Keamanan

- Jangan commit token/credential ke GitHub
- Gunakan private repo jika data bersifat sensitif
- Header auth hanya tersimpan di `chrome.storage.local` (lokal di browser)

---

## 📦 Versi

`3.4.5` — Manifest V3, Chrome Extension
