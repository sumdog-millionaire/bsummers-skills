# CDR Format

A CDR (client decision record) is one row in the project's client decision register, held as a CSV
at `docs/cdr/register.csv`. It records a decision **the client makes** and the team then builds to: a
retention period, the fields a screen shows, a rule the client signs off. A DDR records a choice the
team makes about how to build; a CDR records one the client owns. If the team could change it without
asking the client, it is a DDR.

The register exists only in a project with a client who signs off decisions; `setup-matt-pocock-skills`
asks.

## Written for the client

**Every row goes to the client.** Every cell can be shown to them, `rationale` and `evidence` included,
so nothing internal goes in a row. They read it as it stands, often weeks later and without anyone
there to explain. So:

- **A busy person understands it on one reading**, without having been in the discussion. Say what
  something does instead of naming it; if a name is needed, explain it in the same sentence.
- **No jargon**: none of the team's words, abbreviations or internal references.
- **Short.** `subject` is a few words, `question` is one sentence, each option is one line, and
  `recommendation` is one or two sentences.
- **One question a row.** Two choices are two rows.

"Which retention policy applies to the raw ingest store?" fails all of this. "How long may we keep the
invoices you send us?" passes.

Two things make a CDR different from a DDR, and both come from one lesson: decisions get reopened when
new people arrive.

- **The deciders are named and agreed before the decision**, and a change needs every one of them.
- **Nothing is deleted or rewritten.** A change is a new row, so the register shows the whole history
  of every decision: what was planned, what was decided, and every time it moved.

## Columns

Nineteen, in this order. **Every field is double-quoted, always**, as in the DDR register.

| Column | Values and shape |
|---|---|
| `id` | `C1`, `C2`, … unique and never reused |
| `status` | `open`, `decided`, `superseded` |
| `raised` | `planned`: named in the plan at the start. `requested`: raised by the client along the way |
| `subject` | What it is about, in the client's words |
| `question` | The decision needed, as one question the client can answer without having been in the discussion |
| `options` | One option a line, with a line break between them inside the quotes: the choice, a colon, then its effect in a few words, including any known effect on dates. Leave an unknown effect out, and never mention fees. Empty when the client is free to answer in their own words |
| `recommendation` | The team's recommended option and why |
| `deciders` | A JSON list of `{"name": ..., "role": ...}`, filled in once the client has agreed who decides; `[]` until then |
| `decide_by` | The date the decision locks, ISO `YYYY-MM-DD` |
| `decision` | What the client chose |
| `rationale` | Why, in their terms |
| `decided` | The date they decided, ISO `YYYY-MM-DD` |
| `decided_by` | Who actually made the decision, as a JSON list shaped like `deciders`; `[]` until then. Anyone not in `deciders` is shown as decided outside the agreed list |
| `evidence` | Where they decided it: the meeting or the email, dated |
| `milestone` | The milestone this decision blocks |
| `tracker_issue` | The tracker issue that chases the decision (`ENG-134`) |
| `ddrs` | The DDRs this decision led to, semicolon-separated (`D12;D14`) |
| `supersedes` | The id of the row this one replaces |
| `superseded_by` | The id of the row that replaced this one |

`decision`, `rationale`, `decided` and `evidence` stay empty, and `decided_by` stays `[]`, while the row is `open`.

## Status

| Status | Meaning |
|---|---|
| `open` | Needed and not yet decided |
| `decided` | The client has decided, and the decision is locked |
| `superseded` | A later row replaced it; it stays in the register as history |

There is no separate lock. A decision is locked the moment it is decided, and `decide_by` is the date
by which it must be. A row cannot become `decided` while `deciders` is `[]`.

## Fill in, never rewrite

A row is written once and filled in as the decision moves; what is written stays written.

- `raised`, `subject`, `question`, `options`, `recommendation`, `decide_by`, `milestone` and
  `tracker_issue` are set when the row is written and never edited.
- `deciders` is filled in once, when the client agrees the list, and never edited after.
- `decision`, `rationale`, `decided`, `decided_by` and `evidence` are filled in once, when the client decides.
- `ddrs` grows as DDRs are recorded against the decision.

Anything else is a change, and a change is a new row.

## Supersession

When a decided decision changes, or an open one needs a new date or a new question, write a new row:

- its `supersedes` names the old row, and the old row's `superseded_by` names the new one, its status
  becoming `superseded`. That pair of edits is the only change an old row ever takes.
- it keeps the old row's `subject` and `raised`, so a filter on either still finds the whole chain.
- its `deciders` lists every decider on the old row, plus anyone new. A newcomer cannot overturn a
  decision alone.
- when it changes a decided row, its `options` state the effect on dates, agreed before anything is
  built.

Following `supersedes` back from any row reaches the original. So the decisions the plan named at the
start are always the rows `raised` as `planned` that supersede nothing, and the chain from each shows
what became of it. A `requested` row works the same way: "the button text is in capitals" changed to
lower case is a new row superseding it, whose options say the change has no effect on dates.

## Links

- **To DDRs.** A CDR names the DDRs it led to in `ddrs`. The DDR register gains no column: a DDR
  waiting on the client names the CDR's tracker issue in its `settled_by`.
- **To the tracker.** Each `open` CDR has one tracker issue, carrying the tracker's decision label
  (named in `docs/agents/issue-tracker.md`), in the milestone it blocks, so whoever follows the
  milestones sees why a stage is waiting. The issue names the CDR (`Register: C7`) and closes when the
  CDR is decided.

## Numbering

Read the register immediately before writing, take the highest `C` number in it plus one, and append at
the end of the file. A failed exact-match edit means another session wrote first: reread and reconcile,
never overwrite the newer file.

## Example

Two rows. The only line breaks inside a row are between its options:

```csv
"C3","superseded","planned","Invoice reminders","How many days after the due date is the first reminder sent?","7 days: earlier payment, more complaints.
14 days: fewer complaints, slower payment.","7 days, since most late invoices are paid within a week of a reminder.","[{""name"": ""Sam Lee"", ""role"": ""Finance director""}]","2027-02-01","7 days","Cash flow matters more than complaints this year.","2027-01-28","[{""name"": ""Sam Lee"", ""role"": ""Finance director""}]","Steering meeting 2027-01-28","3. Reminders","ENG-140","D21","","C9"
"C9","decided","planned","Invoice reminders","How many days after the due date is the first reminder sent?","Stay at 7 days: no change.
Move to 10 days: a small rework, no effect on dates.","Move to 10 days, since complaints doubled in the pilot.","[{""name"": ""Sam Lee"", ""role"": ""Finance director""}, {""name"": ""Ana Ruiz"", ""role"": ""Head of customer service""}]","2027-03-15","10 days","Complaints in the pilot outweighed the payment gain.","2027-03-10","[{""name"": ""Sam Lee"", ""role"": ""Finance director""}]","Email from the finance director, 2027-03-10","3. Reminders","ENG-171","D21;D30","C3",""
```

## Checks

No script checks this register, so keep its rules by hand; the sync hook merges it as a whole file.
