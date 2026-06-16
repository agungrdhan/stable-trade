# Technical Design — Trading Discipline Companion

**Status:** Approved
**Source spec:** [PRD-trading-discipline-app.md](../../../PRD-trading-discipline-app.md) (functional requirements, data model, acceptance criteria, UI structure — not duplicated here)
**Date:** 2026-06-16

## 1. Purpose

This doc covers the technical "how" for the MVP described in the PRD. The PRD already nails the "what" (5 tabs, status guard, calculator, journal) — this is the architecture layered on top.

## 2. Stack

- **Vite + React 18 + TypeScript** — single-page app, static build, zero-config Vercel deploy. No router (tabs are local state), no backend, no external APIs.
- **Tailwind CSS** + **shadcn/ui** (Radix-based) for tabs, switches, dialogs, forms.
- **react-hook-form + zod** for form handling and for validating data read back out of localStorage.
- **lucide-react** for icons.
- **Vitest** for unit tests on pure logic only.

## 3. Project Structure

```
src/
  components/          # StatusBar, tab shell/nav, shared primitives
  features/
    dashboard/  checklist/  calculator/  journal/  settings/
  lib/
    storage.ts          # typed localStorage get/set + zod schemas per domain
    status-engine.ts     # pure fns: trading-hours check, NFP calc, news-window check
    calculator.ts        # pure fns: lot size, monthly projection math
  hooks/                 # useSettings, useNewsEvents, useSignals, useTrades
```

## 4. Data Layer

- One zod schema per domain (`settings`, `newsEvents`, `signals`, `trades`), matching PRD §6.
- One hook per domain wrapping `localStorage`: reads through `schema.safeParse`, falls back to a default value if parsing fails (corrupted/missing data never crashes the app), writes via `JSON.stringify` on every mutation.
- `signals` is seeded on first load with the 5 fixed patterns from PRD §4.3 (name + checklist items pre-filled, image slot empty until the user uploads one). Images are stored as base64 strings on the signal record.

## 5. Status Engine (`lib/status-engine.ts`)

- `getJakartaNow()` — computes "now" explicitly in `Asia/Jakarta` via `Intl.DateTimeFormat`, independent of the device's OS timezone.
- `isWithinTradingHours(settings, now)` — checks active days (Mon–Fri toggles) + start/end time window.
- `getNfpWindow(now)` — first Friday of the current month, danger window = ±`settings.newsWindowMinutes` (default 60) around 20:30 WIB. Computed, never stored.
- `getActiveNewsEvent(events, now)` — manual FOMC/CPI events use that **same shared `newsWindowMinutes` setting** around their stored datetime. The PRD's data model (§6) already places `newsWindowMinutes` on `settings`, not per-event, so one shared user-editable value (exposed in Settings, next to the news events form) is the correct reading — not a separate hardcoded constant as an earlier draft of this doc assumed.
- `getTradeStatus(now, settings, events)` — merges the above into `{ ok: boolean, reason?: string }`. Precedence when multiple guards fail at once: **news-window reason takes priority** over the trading-hours reason (news events are rarer and more time-critical, so that's the more useful thing to surface).

## 6. Components per tab

- **StatusBar** — persistent header, renders `getTradeStatus()` output + live WIB clock.
- **Dashboard** — large status + this month's event list + "update this month's events?" reminder banner.
- **Checklist** — 5 signal cards (image upload, checklist toggles) + universal pre-entry checklist.
- **Calculator** — capital/risk/stop form → lot size + estimated loss; projection range + bad-scenario output (plain numbers, no charting library — PRD doesn't require a chart).
- **Journal** — entry form, list (newest first), summary stats, JSON/CSV export.
- **Settings** — trading hours + active days, news events CRUD, capital/risk defaults.

## 7. Testing Strategy

Vitest unit tests for `status-engine.ts` and `calculator.ts` only, covering the PRD's stated acceptance criteria directly (e.g. 14:00 WIB outside window → red; $500/2%/100 pips → 0.01 lot / $10 loss). No component or e2e test setup for this MVP — UI is verified manually against the PRD's acceptance criteria per tab.

## 8. Git & Deploy

- Local repo initialized, remote set to the existing empty private repo `agungrdhan/stable-trade` on GitHub.
- Initial commit bundles the PRD + this design doc; scaffold code follows as subsequent commits per the implementation plan.
- Vercel deploy is a manual step the user does later (connect repo or `vercel` CLI) — zero-config since it's a standard Vite static build.

## 9. Out of Scope

Unchanged from PRD §8: no signal API, no price prediction, no broker/price connection, no push notifications, no login/multi-user/cloud sync, no charting library, no full backend.
