# Key Dates Format

The key dates register, `docs/cdr/key_dates.csv`, lists what the client will be shown to review, such
as a prototype or a screen, and when. It exists only beside a client decision register
([CDR-FORMAT.md](./CDR-FORMAT.md)). The delivery plan drafts it at the start, so the client knows from
day one when they will see each part and when their review is due. Every cell can be shown to the client.

## Columns

Seven, in this order, every field double-quoted.

| Column | Values and shape |
|---|---|
| `id` | `K1`, `K2`, … unique and never reused |
| `deliverable` | What the client receives, in their words: "Invoice screen prototype" |
| `planned_on` | The delivery date agreed at the start, ISO `YYYY-MM-DD`. Set once, never edited |
| `deliver_on` | The current delivery date. Edited when it moves |
| `review_by` | The date the client's review is due |
| `reviewers` | A JSON list of `{"name": ..., "role": ...}` on the client side |
| `status` | `planned`, `delivered` or `reviewed` |

Rows are edited in place: a key date is a plan, not a decision, so it takes no supersession. Keeping
`planned_on` beside `deliver_on` shows every slip. A decision that comes out of a review is a CDR.
