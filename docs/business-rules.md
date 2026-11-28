# FinWiseMY business rules (Flame's module)

**Authority:** the FYP report (UC-08, UC-09, UC-10, UC-11, UC-13, UC-14, UC-15, UC-16,
section 4.2.2 and NFR-07) and `docs/FinWiseMY_Code_Review_Brief_for_Claude_Code.md`.
Only rules confirmed by Flame are listed here. Old AI-generated handover/spec documents are
**not** a source of rules. Add a rule only after it is confirmed against the report.

All rules are enforced in the **NestJS services** (business logic layer), not in screens or
UI controllers. UI controllers may repeat simple form checks for fast feedback only.

## 1. Money, dates and source data

| Rule | Value |
|---|---|
| Money precision | Fixed two-decimal precision (store amounts in **sen**, as whole numbers) |
| Month boundaries | Malaysia time (**UTC+8**) |
| What counts as spending | Only **confirmed, expense-eligible** transactions count toward budgets and spending totals |
| Wallet top-ups | Are **not income**. They are wallet inflows only |

## 2. Budgets (FR-09 to FR-13)

| Rule | Value |
|---|---|
| One budget per category per month | A user can have only one budget for the same category in the same month |
| Budget limit | Must be **more than RM 0.00** |
| Alert threshold options | **50%, 60%, 70%, 80% or 90%** only (choose from a list, no free input) |
| Default alert threshold | **80%** |
| Deleting a budget | Keeps its history, so the monthly/quarterly review can still show original vs final limits |

**Budget status** (utilisation = spending ÷ limit × 100):

| Status | Condition |
|---|---|
| Within limit | utilisation < threshold |
| Approaching limit | threshold ≤ utilisation < 100% |
| At limit | utilisation = exactly 100% |
| Exceeded | utilisation > 100% |

## 3. Savings goals (FR-18 to FR-21)

| Rule | Value |
|---|---|
| Remaining amount | target − total saved, **never below 0** |
| Progress | saved ÷ target × 100, **capped at 100%** for display |
| Statuses | **Achieved**, **On track**, **Behind schedule**, **Overdue**, **Cancelled** |

## 4. Needs / wants / savings allocation (FR-24, FR-25, FR-37)

| Rule | Value |
|---|---|
| Format | Whole-number percentages |
| Total | Must equal exactly **100** |
| Needs | **> 0%** |
| Wants | May be **0%** |
| Savings | **≥ 10%** by default. The minimum is **configurable by the administrator** (system setting) |
| Default allocation | **50 / 30 / 20** (needs / wants / savings). The administrator can adjust it (FR-37) |

## 5. History requirements (FR-26, FR-27, FR-28)

The following need **at least 2 complete calendar months of confirmed transaction history**.
Before that, the app shows a "more history needed" state instead of a result:

- AI-generated guidance (FR-26)
- Irregular (one-off) expense flags (FR-27)
- Next-month spending estimate (FR-28)

## 6. Irregular (one-off) expenses (FR-27, FR-28)

- An expense is flagged when its **modified z-score > 3.5**, using the **median** and **MAD**
  (median absolute deviation) of the user's comparable confirmed expenses.
- The user can confirm or reject a flag, and undo a confirmation (FR-27).
- A **confirmed one-off** is left out **only of the next-month estimate**. It still counts in
  actual spending, budgets and cash-flow totals.

## 7. AI guidance (FR-26)

- Google Gemini is **optional** and called **only by the backend**.
- Only **summary (aggregated) data** is sent to the AI. No personal details.
- If the AI fails or is unavailable, the app falls back to **rule-based guidance** (FR-22, FR-23).
- The AI **must not invent numbers**. All figures come from the backend calculations.

## 8. Notifications (FR-29 to FR-32)

- Stored in the database and shown in-app. No Firebase, no background push.
- **Not repeated** for the same event (one notification per event).
