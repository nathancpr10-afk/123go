# HANDOFF.md — Contexte projet 123go

- **App principale** : `src/` → build singlefile `preview.html` (React + Vite + Tailwind).
- **Back-office Admin** : `admin-app/index.html` (autonome, exporté dans `123go-admin.zip`).
- **Moniteur SMS Android** : `payment-monitor-app/` (squelette Gradle/Kotlin, exporté dans `123go-payment-monitor.zip`).
- **Variables d'env** : voir `.env.example`.
- **QA navigateur** : Playwright Chromium headless installé dans `~/.cache/ms-playwright`.
