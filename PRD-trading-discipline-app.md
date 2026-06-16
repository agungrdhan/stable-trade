# PRD — Trading Discipline Companion (MVP)

**Owner:** Agung
**Type:** Personal-use web app (single user)
**Platform:** Web app, deployed to Vercel. Data stored in the browser (localStorage). No API, no backend.
**Core purpose:** Keep XAUUSD trading disciplined — not to generate signals, not to auto-trade. This app is a *reminder & rule-keeper*; all execution stays manual.

---

## 1. Problem Statement

For a beginner trader who already knows the basic patterns, the biggest enemy isn't a lack of signals — it's **discipline**: trading at the wrong hours, entering right into major news, forgetting to size positions, and failing to journal. This app closes that discipline gap in one simple place.

**What this app DOES:** remind, calculate, show checklists, record.
**What this app does NOT do:** give buy/sell signals, predict price, connect to a broker, auto-trade.

---

## 2. Goals & Non-Goals

### Goals (the MVP must do)
- G1. Show a "Trade / Don't Trade" status based on the clock (WIB timezone) and the news schedule.
- G2. Warn about sensitive news windows (NFP automatic + FOMC/CPI manual).
- G3. Provide pattern-confirmation checklists (5 essential signals) with reference images the user uploads.
- G4. XAUUSD position-size calculator + monthly projection from a budget.
- G5. Entry logging (trade journal) saved in the browser.

### Non-Goals (do NOT build in the MVP)
- N1. No API of any kind (price, news, broker).
- N2. No auto-detection of patterns from charts.
- N3. No multi-user / login / cloud sync.
- N4. No push notifications (a visual status when the app is open is enough).
- N5. Not all 10 signals — trimmed to 5 essentials (see §4.3).

---

## 3. Simplification Decisions (anti-overwhelm)

You asked for essentials only. These are the trims I've already made:

| Originally | Becomes | Reason |
|---|---|---|
| 10 signals | **5 core signals** | The other 5 are confirmations/derivatives, not primary triggers. A beginner holding 10 patterns freezes with doubt. |
| News API | **Hybrid: NFP auto + manual FOMC/CPI** | These 3 news events cover ~90% of gold's risk. Zero cost, zero breaking points. |
| Push notifications | **Visual status when the app opens** | Push needs a backend/service worker — overkill for a personal MVP. |

---

## 4. Functional Requirements

### 4.1 — Trading Hours Guard

**User context:** lives in Jogja (WIB / UTC+7).

- Show current WIB time + a large status at the top: **🟢 OK TO TRADE** / 🔴 **DON'T TRADE**.
- User can set personal trading hours (suggested default: London–NY overlap, ~19:00–23:00 WIB, when gold is most liquid).
- Outside the set hours → red status + reason ("Outside your trading hours").
- Keep it simple: just a start time & end time. No complex per-day scheduling in the MVP (but allow toggling active days, Mon–Fri).

**Acceptance:** Open the app at 14:00 WIB outside the window → 🔴 + reason. Open at 20:00 → 🟢.

---

### 4.2 — News Guard (Hybrid)

- **NFP automatic:** the app computes "first Friday of each month" itself and flags a danger window (default: 1 hour before–1 hour after 20:30 WIB). No user input needed.
- **Manual FOMC & CPI input:** a simple form — user adds an event (name + date + WIB time). Saved to localStorage.
- When the current date & time falls inside any event window → status turns 🔴 with the event label ("⚠️ FOMC in 45 minutes — no new entries").
- Show this month's event list so the user knows what's coming.
- Give a gentle reminder at the start of each month: "Have you updated this month's FOMC/CPI dates?" (check whether any event exists in the current month; if empty, show a banner).

**Acceptance:** Add FOMC on date X at 02:00 WIB → when the window is active, the app status turns red with the event name. NFP appears automatically without input.

---

### 4.3 — Pattern Checklist (5 Essential Signals)

Trimmed from 10 → **the 5 most impactful and most frequently valid for gold:**

1. **Support & Resistance (bounce/break)** — the foundation of everything.
2. **Trend Following with EMA** — never fight the direction.
3. **Pullback to MA within a trend** — the safest entry, not chasing price.
4. **Candlestick Reversal at a key level** (engulfing/pin bar) — entry timing.
5. **Breakout from consolidation + volume** — momentum move.

For each signal:
- A **reference image** slot the user uploads themselves (stored as base64 in localStorage). The user pulls images from Google as originally planned.
- A **confirmation checklist** (2–4 points per signal, already prepared from our discussion).
- A **universal pre-entry checklist** (one set used for every trade): aligned with the higher-timeframe trend? at least 2 confirmations? stop defined? risk ≤ 2%? R:R ≥ 1:2? not a news window? emotions stable? logged in the journal?

**Acceptance:** User uploads an image for "Support & Resistance" → the image persists after closing/reopening the app. Checklist toggles work.

---

### 4.4 — Budget, Calculator & Projection

**User inputs:**
- Capital (example default: $500)
- Risk per trade (%) — default 2%, hard warning if > 3%
- Stop distance (pips) per trade
- (Optional) target trades per month & assumed win-rate for the projection

**Calculator output (per trade, XAUUSD):**
- Risk in dollars = Capital × Risk%
- Lot size = Risk$ ÷ (stop pips × pip value). XAUUSD pip value: 0.01 lot = $0.10/pip.
- Show the recommended lot (rounded to micro lots).
- Estimated loss if the stop is hit (sanity check).

**Monthly projection output (simple, honest):**
- Based on risk per trade, trades/month, assumed win-rate & R:R → project a range of monthly outcomes.
- **Must show a disclaimer in the UI:** "This is a mathematical projection from your assumptions, NOT a prediction. Most retail traders lose money."
- Also show a bad scenario (losing streak) to stay realistic, not just the rosy case.

**Acceptance:** Input $500, risk 2%, stop 100 pips → output lot 0.01, estimated loss $10. The projection shows a range + a bad scenario.

---

### 4.5 — Entry Journal

**Each entry records:**
- Date & time (auto, WIB)
- Direction (Long/Short)
- Entry price, Stop, Target
- Lot size
- Signal/pattern used (pick from the 5 above)
- Checklist status at entry (how many points were checked)
- Result (Win/Loss/BE) + P/L $ — filled in after the trade closes
- Free-text notes (entry reason, emotions, lessons)

**Features:**
- List all entries, newest first.
- Light summary: total trades, win-rate, total P/L, average R:R.
- Export to JSON/CSV (so data isn't lost if the browser is cleared) — important because localStorage is fragile.

**Acceptance:** Add an entry → it appears in the list → close/reopen the app → still there. Export produces a file.

---

## 5. UI Structure (5 tabs/sections)

```
┌─────────────────────────────────────────┐
│  [Status Bar: 🟢/🔴 + WIB time + reason]  │  ← always on top, every page
├─────────────────────────────────────────┤
│  Tab 1: Dashboard   (status + this month's events)
│  Tab 2: Checklist   (5 signals + images + pre-entry)
│  Tab 3: Calculator  (budget + lot + projection)
│  Tab 4: Journal     (entries + summary + export)
│  Tab 5: Settings    (trading hours, news events, capital)
└─────────────────────────────────────────┘
```

The status bar in §5 is the heart of the app — it merges the clock (4.1) + news (4.2) into a single verdict: trade or not.

---

## 6. Data Model (localStorage)

```
settings: { capital, riskPercent, tradingHours:{start,end,activeDays}, newsWindowMinutes }
newsEvents: [{ id, name, datetimeWIB, type:'FOMC'|'CPI'|'custom' }]   // NFP computed, not stored
signals: [{ id, name, imageBase64, checklistItems:[{text,checked}] }]
trades: [{ id, datetime, direction, entry, stop, target, lot, signalId,
           checklistScore, result, pnl, notes }]
```

Everything in the browser. No server. JSON export = manual backup.

---

## 7. Tech Stack

- **Single-page app** — React (or vanilla if you prefer lighter). Tailwind for fast styling.
- **Storage:** localStorage (base64 for images).
- **Deploy:** Vercel (static, free).
- **No backend, no database, no API.**

---

## 8. Out of Scope (restated)

Auto signals · price prediction · broker/price connection · push notifications · login/multi-user · cloud sync · full 10 signals · news API.

---

## 9. Success Criteria

The MVP is a success if, over 2 weeks of real use:
- You **don't enter** a single trade while the status is 🔴 (wrong hours / news window).
- Every entry is **logged** in the journal with a lot size from the calculator.
- You can see your own win-rate & P/L without opening a separate spreadsheet.

If those three hold, the app is useful — not fluff.

---

## 10. Disclaimer (must appear in the app)

> This application is a discipline & record-keeping aid, not financial advice and not a signal provider. All trading decisions are yours. Trading XAUUSD with leverage is high-risk; most retail traders lose money. Use only funds you can afford to lose entirely.
