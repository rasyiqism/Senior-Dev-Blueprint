# Env Single-Source & Sync Law

Masalah klasik: `.env.example` diperbarui, `.env` dan `.env.production` lupa. Key lama yang sudah tidak dipakai menumpuk bertahun-tahun. Tidak ada yang tahu file mana yang benar, sampai deploy gagal karena satu variabel kosong.

Hukumnya satu: **`.env` bukan sumber kebenaran. `config/env.manifest.json` adalah kontrak.** Semua file env adalah turunan yang wajib sinkron dengannya.

Dokumen ini melengkapi [Architecture & Patterns](./architecture-patterns.md) dan [Deployment & CI/CD](./deployment-cicd.md). Berlaku untuk semua proyek, semua style.

---

## 1. Empat Kegagalan yang Dicegah

| Kegagalan | Gejala | Dicegah oleh |
| :--- | :--- | :--- |
| **Example-only update** | AI menambah key ke `.env.example`, tapi `.env`/`.env.sandbox`/`.env.production` tidak. | `env:check` membandingkan key set semua file |
| **Key mati** | Variabel sudah tidak dipakai kode, tapi masih ada di 4 file dan dokumentasi. | deteksi `unused` + `env:prune` |
| **Drift diam-diam** | Satu environment punya key yang lain tidak; tidak ada yang sadar. | laporan per file, exit 1 |
| **Secret bocor** | Nilai rahasia ditempel ke `.env.example`, atau key server diberi prefix client. | larangan nilai secret di template + validasi scope |
| **Reference tanpa definisi** | Kode memakai `process.env.NEW_KEY` yang tidak ada di manifest. | pemindaian kode dua arah |

---

## 2. Satu Sumber: Manifest

Lokasi: **`config/env.manifest.json`**. Dibuat oleh `init-project.sh`, di-commit, dibaca manusia dan agen.

```json
{
  "version": 1,
  "environments": ["local", "sandbox", "production"],
  "files": {
    "local": ".env",
    "sandbox": ".env.sandbox",
    "production": ".env.production",
    "example": ".env.example"
  },
  "vars": [
    {
      "key": "DATABASE_URL",
      "scope": "server",
      "secret": true,
      "required": ["local", "sandbox", "production"],
      "devValue": "postgres://postgres:postgres@localhost:5432/app",
      "description": "Connection string Postgres."
    },
    {
      "key": "VITE_API_BASE_URL",
      "scope": "client",
      "default": "http://localhost:3000",
      "description": "Base URL API untuk bundle client."
    }
  ]
}
```

Mengapa manifest, bukan `.env.example`:

- `.env.example` hanya daftar; ia tidak tahu key mana **wajib**, mana **secret**, mana **client**, dan untuk **environment** apa.
- Manifest memaksa mendefinisikan aturan sebelum menulis nilai.
- `.env.example` bisa **dibangkitkan** dari manifest, sehingga mustahil tertinggal.

### Field wajib

| Field | Arti |
| :--- | :--- |
| `key` | Nama variabel `UPPER_SNAKE_CASE`, unik. |
| `scope` | `server` (rahasia/internal) atau `client` (masuk bundle). |
| `secret` | `true` = nilainya tidak boleh muncul di `.env.example` dan tidak boleh berprefix client. |
| `required` | Environment yang mewajibkan nilai **tidak kosong**. |
| `default` | Nilai aman untuk lokal bila key tidak diisi. |
| `example` | Nilai contoh non-secret untuk `.env.example`. |
| `devValue` | Nilai lokal untuk secret yang punya default aman (mis. DATABASE_URL lokal). |
| `allowUnused` | `true` untuk key infrastruktur yang dipakai di luar kode aplikasi. |
| `description` | Satu baris; muncul sebagai komentar di template. |

---

## 3. Key Set Harus Identik di Semua File

Aturan inti: **setiap file env memiliki key yang sama persis dengan manifest** — tidak kurang, tidak lebih.

- Key kurang → **error** (drift).
- Key lebih (tidak ada di manifest) → **error** (key mati).
- Key duplikat dalam satu file → **error**.
- File belum ada → **warning** (bisa dibuat dengan `--init`/`--fix`).

Nilai boleh berbeda antar environment. Yang tidak boleh berbeda adalah **daftar key-nya**.

---

## 4. Scope & Secret

| Aturan | Salah | Benar |
| :--- | :--- | :--- |
| Variabel client wajib berprefix `VITE_`/`PUBLIC_` | `API_URL` | `VITE_API_BASE_URL` |
| Variabel server dilarang berprefix client | `VITE_DATABASE_URL` | `DATABASE_URL` |
| Variabel client tidak boleh secret | `VITE_PAYMENT_KEY` | `PAYMENT_API_KEY` (server) |
| Secret tidak boleh punya nilai di template | `SESSION_SECRET=abc123` | `SESSION_SECRET=` |
| Placeholder wajib jelas | `changeme` | `<fill-me>` lalu diisi |

Prefix client berarti nilainya **ikut terkirim ke browser**. Tidak ada rahasia di sana. Pernah lihat `VITE_STRIPE_SECRET`? Itu kebocoran, bukan konfigurasi.

---

## 5. Alur Menambah Variabel (Wajib Urut)

1. **Manifest dulu**: tambah entri di `config/env.manifest.json` (key, scope, secret, required, default).
2. **Sinkronkan semua file**: `bun run env:fix`.
3. **Isi nilai** di `.env`, `.env.sandbox`, `.env.production` sesuai environment.
4. **Pakai di kode** lewat satu modul config tervalidasi, bukan `process.env` tersebar.
5. **Verifikasi**: `bun run env:check`.

`env:fix` menambahkan key yang hilang ke **semua** file sekaligus. Inilah yang mencegah "cuma update example".

---

## 6. Alur Rename & Hapus

1. Ubah/hapus key di manifest.
2. Ganti semua pemakaian di kode (TypeScript akan menangkap jika memakai modul config bertipe).
3. `bun run env:prune` — menghapus key yang tidak ada di manifest dari semua file.
4. `bun run env:check --strict` — pastikan tidak ada sisa referensi.

Dilarang membiarkan key mati "untuk jaga-jaga". Kalau tidak dipakai, hapus. Riwayat ada di git.

---

## 7. Perintah

| Perintah | Fungsi | Mutasi file? |
| :--- | :--- | :--- |
| `bun run env:check` | Validasi lengkap; error → exit 1 | Tidak |
| `bun run env:check --strict` | Key tak terpakai di kode → error | Tidak |
| `bun run env:check --json` | Output mesin untuk agen/CI | Tidak |
| `bun run env:fix` | Isi key hilang di semua file + regenerate `.env.example` | Ya |
| `bun run env:prune` | Hapus key yang tidak ada di manifest | Ya |
| `bun run env:init` | Buat file env & `.gitignore` dari manifest | Ya |

`--fix` tidak pernah mengisi secret palsu. Secret yang wajib diisi mendapat `<fill-me>` dan memunculkan warning; secret lokal tanpa `devValue` dibangkitkan acak.

---

## 8. Apa yang Diperiksa Checker

1. **Manifest valid**: key unik, `UPPER_SNAKE_CASE`, scope valid, prefix client benar, client tidak secret, `required` hanya environment yang dikenal.
2. **Drift**: setiap var ada di setiap file; tidak ada key yatim.
3. **Duplikat** dalam satu file.
4. **Wajib kosong**: `required` berisi environment tersebut tetapi nilainya `""`.
5. **Placeholder**: `<fill-me>`, `changeme`, `todo`, dan sejenisnya → warning.
6. **Secret pendek** (<16 karakter) → warning.
7. **Secret di template**: `.env.example` tidak boleh punya nilai untuk `secret: true`.
8. **Kode → manifest**: `process.env.X`, `Bun.env.X`, `import.meta.env.X` yang tidak terdefinisi → error.
9. **Manifest → kode**: key yang tidak pernah muncul di kode → warning (error saat `--strict`), kecuali `allowUnused`.
10. **`.gitignore`**: `.env` wajib diabaikan, `.env.example` wajib tidak diabaikan.

Pemindaian kode mencakup `.ts`, `.tsx`, `.js`, `.vue`, `.astro`, `.svelte`, `.sh`, `.yml`, `.yaml`, `.toml`, dan `Dockerfile`.

---

## 9. Nilai per Environment

| Environment | Sumber nilai | Secret |
| :--- | :--- | :--- |
| `local` (`.env`) | Dev default / `devValue` / acak untuk secret | Boleh nyata, file di-.gitignore |
| `sandbox` (`.env.sandbox`) | Kredensial tes gateway | Diisi manual, tidak di-commit |
| `production` (`.env.production`) | Secret platform / vault | Tidak di-commit; di server diisi env platform |
| `example` (`.env.example`) | Hanya nilai non-secret + default | **Kosong** |

Untuk produksi, file `.env.production` boleh tidak ada di server jika platform menyuntikkan env langsung. Yang wajib sinkron adalah `.env.example` dan file yang memang ada. Menambah key baru tetap wajib lewat manifest, dan pipeline produksi wajib memverifikasi key tersedia.

---

## 10. Modul Config Tunggal

Jangan baca `process.env` di 40 file. Baca sekali, validasi, ekspor bertipe.

```ts
// src/server/core/config.ts
import { z } from 'zod'

const schema = z.object({
  DATABASE_URL: z.string().url(),
  SESSION_SECRET: z.string().min(32),
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
})

export const config = schema.parse(process.env)
```

Manfaat: gagal cepat saat start (bukan saat request pertama), tipe aman, dan key yang dipakai sudah jelas. Checker tetap memindai nama key, termasuk yang lewat `config`.

---

## 11. CI & Deploy

```yaml
# .github/workflows/ci.yml (potongan)
- run: bun run env:check
- run: bun run typecheck
- run: bun test
- run: bun run build
```

- CI memakai `.env.example` + secret CI; tidak butuh `.env.production` asli.
- Deploy wajib gagal jika key manifest tidak tersedia di environment target.
- Jangan pernah men-echo nilai env ke log; cetak nama key saja.

---

## 12. Anti-Pattern

- Menambah key hanya ke `.env.example`.
- Menambah key ke `.env` lokal lalu berharap yang lain ikut.
- Menyalin `.env.production` ke `.env.example` (secret bocor).
- Memberi prefix `VITE_` pada key server agar "gampang dibaca".
- Membiarkan key mati karena "takut ada yang butuh".
- `Boolean(process.env.FEATURE)` untuk flag boolean (`"false"` bernilai truthy).
- Dua tempat membaca setting yang sama dengan default berbeda.
- Menyimpan `.env.production` di git karena "repo private".
- Menghapus key dari kode tanpa menghapus dari manifest dan file env.

---

## 13. Checklist

- [ ] `config/env.manifest.json` ada dan mendefinisikan semua key.
- [ ] `bun run env:check` lulus tanpa error.
- [ ] Tidak ada key yang hanya ada di satu file.
- [ ] Tidak ada key mati (`--strict` lulus atau `allowUnused` beralasan).
- [ ] Secret tidak punya nilai di `.env.example`.
- [ ] Key client berprefix `VITE_`/`PUBLIC_`; key server tidak.
- [ ] `.gitignore` mengabaikan `.env*` kecuali `.env.example`.
- [ ] Modul config tunggal memvalidasi env saat start.
- [ ] CI menjalankan `env:check` sebelum build.
- [ ] Value env/secret yang dibutuhkan CI/CD/production disimpan di **GitHub Actions Secrets/Variables** (fitur GitHub, per environment), selaras dengan manifest; jangan di-commit ke repo/release notes.
- [ ] Setiap key baru di PR muncul di manifest **dan** semua file yang relevan.
