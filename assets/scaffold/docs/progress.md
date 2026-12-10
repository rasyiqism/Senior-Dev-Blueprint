# Progress Log

Catat progres per checkpoint. Satu entri = satu tahap/masalah yang selesai + verifikasi + commit.

## Format entri

### YYYY-MM-DD HH:MM — <judul checkpoint>
- **Scope:** apa yang dikerjakan (dan yang sengaja tidak dikerjakan)
- **Perubahan:** file/perilaku utama
- **Verifikasi:** perintah yang dijalankan + hasil ringkas (atau blocker yang jujur)
- **Risiko/next:** risiko tersisa, follow-up, atau keputusan
- **Commit:** `<sha> <conventional-commit-message>`

## Entri

### <isi tanggal> — Scaffold initialized
- **Scope:** initial scaffold
- **Perubahan:** project structure, guardrails, env manifest, UI manifest, deploy templates
- **Verifikasi:** `bun run typecheck` / `bun run build` / `bun test` (catat hasil)
- **Risiko/next:** isi env real via GitHub Actions Secrets/Variables; set deploy target
- **Commit:** <sha>
