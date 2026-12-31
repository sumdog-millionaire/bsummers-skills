# Data contract

A project's progress data is a folder of JSON files in the project's own repository,
`docs/progress/` by default. The skill writes it, the `progress-updates` command checks it and
builds the pages from it, and nothing else edits it. Git is the store: every change is a commit, and
published updates are never edited. Client decisions and key dates are not kept here: each update
holds a snapshot of the project's registers (see "The registers").

```text
docs/progress/
├── project.json          # settings: name, client, dates, Linear and Folio addresses
├── plan.json             # the approved plan: groups, tasks, sub-tasks, milestones, deliverables
├── sources.md            # where this project's facts are found, for whoever runs the update; the command never reads it
└── updates/
    ├── draft.json        # this week's update, edited until it is published
    └── published/
        └── <YYYYMMDDTHHMMSSZ>.json   # frozen updates, one per steering committee
```

All text is UTF-8. Dates are exactly `YYYY-MM-DD`; timestamps are exactly `YYYY-MM-DDTHH:MM:SSZ`
(UTC). IDs are lowercase letters, digits and hyphens. An ID never changes once published, even when its name does,
since it is how each update is compared with the last. A value the data should supply is never
defaulted: a missing or malformed field fails `progress-updates check` with the field's path. The
check runs in stages (project, plan, published updates, draft) because each relies on the one
before, and it lists every problem in the first stage that has any.

## project.json

| Field | Rules |
| --- | --- |
| `schema_version` | `3` |
| `id` | The project's ID, used in file and page names |
| `name` | The client-facing project name, such as "Booking assistant" |
| `client` | The client's name as the page shows it, such as "Harbour & Vale" |
| `start`, `end` | The engagement's first day and its handover date. The plan's week grid runs between them. |
| `linear_workspace_url` | Optional. Issue links are built as `<this>/issue/<ID>`. Internal page only. A project not tracked in Linear leaves it out; its plan then names no issues, and every status is set by hand as an override |
| `linear_project_url` | Optional. Internal page only |
| `folio` | Optional. `internal_page_id`, `client_page_id` and `brief_page_id`, once the Folio pages exist |

## plan.json: the approved plan

The plan is owned by the team, not by Linear. A refresh only works out statuses against it. Its
wording, order and dates change only when the person running the skill approves the change in the
grilling.

```json
{
  "schema_version": 3,
  "groups": [
    {
      "id": "assistant",
      "name": "Assistant",
      "tasks": [
        {
          "id": "answer-engine",
          "name": "Answer engine",
          "start": "2027-01-18",
          "end": "2027-03-26",
          "changes": [
            {"on": "2027-02-05", "start_was": "2027-01-18", "end_was": "2027-03-12",
             "reason": "Test accounts arrived three weeks late."}
          ],
          "subtasks": [
            {"id": "answer-rules", "name": "Agree what the assistant may answer", "issues": ["BA-4"]}
          ]
        }
      ]
    }
  ],
  "milestones": [
    {"id": "release-1", "name": "Release 1", "detail": "Answer engine", "date": "2027-03-15", "when": "Mid-March"}
  ],
  "deliverables": [
    {"id": "data-map", "name": "Booking data map", "from": "unity", "due": "2027-01-29",
     "task": "map-booking-data", "issues": ["BA-2", "BA-3"]},
    {"id": "testers-named", "name": "Early testers named", "from": "client", "owner": "Team leads",
     "due": "2027-02-05", "issues": []}
  ]
}
```

The page calls some of these by other names: a group is a **phase**, a task is a **milestone**, a sub-task
is a **step**, a milestone is a **release**, and a deliverable from the client is an **action**. This file uses the keys.

- **Groups** are the phases, in the order shown. A plan has at least one group, and each group at least one task.
  A group or task may carry a one-sentence `summary`, shown when it is opened.
- **Tasks** are the boxes on Milestones and the bars inside a phase on the Gantt. `start` and `end` are inclusive
  dates inside the engagement; the box shows the Monday of the week `end` is in ("w/c"). `changes` is the
  task's re-planning record, oldest first: each entry keeps the dates before the change and why it
  changed. It is the team's own record: no page shows it. Once an update has been published, a task whose dates
  differ from that update's plan must have a new `changes` entry holding the published dates, or the
  check fails: a date never moves without its reason. Published entries are never edited or removed; a
  task that moves twice between updates gets two, the first holding the published dates.
  `possible: true` marks a task that may never be built. Its box says "If time allows, not counted", so the
  client can plan for it, and leave it out of every count. Take the key out once the team decides to build it.
  Each group needs at least one task that is not only possible.
- **Sub-tasks** are client-facing outcomes. `name` is written for a client reader, never a Linear
  title. `issues` lists the Linear issue IDs that prove it, and may be empty only when this week's
  update holds a status override for it.
- **Milestones** are dated points: releases and handover. `detail` is an optional short name for what the
  client gets ("Answer engine"), and the pages show it in place of `name` when it is there. `when` is an
  optional display form ("Mid-March") for a date the team has only agreed roughly; `date` still places it.
  `icon` is optional: `chat`, `robot`, `target`, `people`, `screen`, `data`, `microphone`, `shield` or `key`,
  drawn on the Gantt, with a flag when it is left out. Each sits on the row of the first group to end on or
  after its date, or of the last group to end when none does.
- **Deliverables** are things handed over. `from` is `unity` or `client`. `due` is the agreed date,
  or `null` when no date has been agreed, which the page shows as "No date set"; the key is never
  left out. `when` works as for milestones and needs a `due` date. A client deliverable carries an
  `owner` (a name or a role, as the team presents it). `task` ties it to a task, whose box then shows it;
  one of ours with no `task` is on no page. `issues` follows the sub-task rule.

## The registers: client decisions and key dates

Client decisions and key dates live in the project's registers, written by the mattpocock-skills
skills and kept where the project keeps its records: `main`, or its records branch if it has one:

| Register | Where | Format |
| --- | --- | --- |
| Client decisions (CDRs) | `docs/cdr/register.csv` | `CDR-FORMAT.md`, in mattpocock-skills' `design-decision` |
| Key dates | `docs/cdr/key_dates.csv` | `KEY-DATES-FORMAT.md`, beside it |
| Design decisions (DDRs), for built status | `docs/ddr/register.csv` | `DDR-FORMAT.md`, in `domain-modeling` |

This tool never writes them, and stays free of git. Each week the person's agent fetches them, for
example with `git show origin/records:docs/cdr/register.csv`, and passes the files to:

```text
progress-updates records <folder> [--cdr PATH | --no-cdr] [--key-dates PATH | --no-key-dates] [--ddr PATH | --no-ddr]
```

The step reads and checks the registers and writes a snapshot into the draft's `records`:
`{"cdrs": [...], "key_dates": [...], "ddr_built": {"D12": "yes", ...}}`. Each row is kept as the
register holds it, every value text. A register not given counts as empty, but when the draft
already holds rows from it the step refuses unless `--no-cdr` or `--no-key-dates` says the project
really has none, so a forgotten path never empties the page. A file must be UTF-8; one with only its
header row is fine, blank lines and rows of empty fields are skipped, and a byte-order mark (as
Excel saves) is accepted.

`ddr_built` holds the DDRs named in the `ddrs` column of CDRs in force (not `superseded`), with
their `built_production` (`yes`, `partial` or `no`). `--ddr` is needed when any such CDR names DDRs,
unless `--no-ddr` says the project keeps no DDR register; `ddr_built` is then `null`, meaning build
state is not tracked.
The DDR format deletes a DDR when a newer one replaces it, while a CDR's `ddrs` only grows, so a named
DDR takes the build state of whatever now names it in `supersedes`: `yes` or `no` when they all agree,
`partial` otherwise. One that is neither there nor replaced is left out, and `records` names it.

The register never deletes a row, so every CDR id in an update's snapshot must still be in the next
one: `records` refuses a register that lacks a CDR the last published update holds, and `check`
compares the draft with the latest publication and each publication with the one before. A
missing id means the register fetched is not the whole register. Key dates are held to the same rule,
and their `planned_on` never changes, so a slip cannot disappear.

The `records` step, and `check` on every update's snapshot, hold the registers to their formats:

- **CDRs**: the 19 columns in the format's order; `id` is `C` and a number, used once; `status` is
  `open`, `decided` or `superseded`; `raised` is `planned` or `requested`; `subject` and `question`
  are filled in; `deciders` and `decided_by` are JSON lists of `{"name", "role"}`; `decide_by` and
  `decided` are dates when present. An `open` row has no `decision`, `rationale`, `decided` or
  `evidence`, and `decided_by` is `[]`. A `decided` row has a `decision`, a `decided` date and at
  least one decider. `supersedes` and `superseded_by` name other rows and pair up (A's
  `superseded_by` is B exactly when B's `supersedes` is A); a row is `superseded` exactly when it
  has a `superseded_by`, and every chain ends in a current row. `ddrs` is empty or DDR ids
  separated by semicolons, such as `D12;D14`. `options` may be empty; otherwise each line is one option, shown as
  a bullet, and a bullet typed before it is dropped.
- **Key dates**: the 7 columns in the format's order; `id` is `K` and a number, used once;
  `deliverable` is filled in; `planned_on`, and `deliver_on` are dates, `review_by` is a
  date or empty until it is agreed; `reviewers` is
  a JSON list like `deciders`; `status` is `planned`, `delivered` or `reviewed`.

## updates/draft.json and published updates

An update is this week's view of the plan: statuses, the story for the client, the blockers, risks
and questions, the register snapshot and planned leave. A draft is edited until it is published.
Publishing freezes it: the command adds the publication time and copies in the plan as it stood,
so a past update always shows the plan, decisions and leave it was written against. A published
update is checked only against its own frozen plan, so a later change to the plan or the
engagement dates never invalidates it.

`start` begins a draft from the last published update, carrying forward its blockers, risks, unanswered questions,
overrides and the leave that has not ended before the new `as_of`. `records` starts null every week, so
last week's decisions are never published as this week's, and `check` fails until the `records` step has run.

Updates form a chain: each one's `compared_to` names the publication just before it (null only for
the first), its `as_of` is not earlier than that publication's, and a published file's name is its
`published_at` in the form `YYYYMMDDTHHMMSSZ`.

| Field | Rules |
| --- | --- |
| `schema_version` | `3` |
| `kind` | `progress-update` |
| `state` | `draft` or `published` |
| `as_of` | The date the update describes. The page's "today" line sits here. |
| `generated_at` | When the sources were read. Giving `tick` the same states again, or reading a register again, does not move it |
| `published_at` | Null in a draft; set by `publish` |
| `compared_to` | The previous publication's `id` and `published_at`, or null for the first update |
| `headline` | One sentence, change first. Shown under Past updates |
| `changes` | Up to three `{summary, why_it_matters}` items: what moved since the last update and why it matters to the client. Shown under Past updates |
| `issue_states` | Every Linear issue the plan names, mapped to its Linear state type: `triage`, `backlog`, `unstarted`, `started`, `completed`, `canceled`, `duplicate`, or `deleted` for an issue Linear no longer has |
| `overrides` | Status the team sets where Linear cannot show it: `{"<sub-task, deliverable, task or milestone id>": {"status", "reason", "since"}}` |
| `blockers` | `{id, summary, side, owner, since, holds_up, deliverable, why_it_matters}`. `side` is `client`, `unity` or `third_party`. `since` is not after `as_of`. `holds_up` lists task IDs. Each task it holds up is marked on Milestones. `deliverable` optionally names the client deliverable it is waiting for, whose row under Actions then says why it matters; several blockers may name the same one, and none may name a deliverable that is complete. Only `id`, `summary` and `side` are required. |
| `risks` | `{id, summary, impact, mitigation, owner, task}`, all required but `task`: the task it threatens, which the page links to. `owner` is on the internal page only |
| `questions` | `{id, question, answer_owner, unlocks, task, answer}`; only `id` and `question` are required. `task` is the task it is about. One with an `answer` is closed: it stays in this update, every page from then on lists it under Answered questions by this update's date, and `start` leaves it out of the next draft |
| `records` | The register snapshot the `records` step wrote: `{cdrs, key_dates, ddr_built}` (see "The registers") |
| `leave` | Planned leave, ours and the client's, asked in the weekly grilling: `{id, name, side, start, end}`. `side` is `unity` or `client`; `end` is not before `start`; IDs are unique. Write `name` as the registers write the person, since clashes are found by name. |
| `plan` | Published updates only: the plan as it stood |
| `project` | Published updates only: the project's `name`, `client`, `start` and `end` as they stood, so a later change to `project.json` never alters a published page |

Words the client reads (everything but IDs, `issues`, `issue_states`, `overrides` and the registers'
`tracker_issue`, `ddrs` and links) may not name one of the plan's tracker issues, a Linear address or a DDR id its register holds: `check` refuses
a draft that does. It asks about wording that says who does the work ("Led by ..."), a sub-task that shares an issue with a client deliverable, a decision or another sub-task, options written
as one line, a risk or question with no `task`, amounts of money, other trackers' tickets and anything else shaped like a DDR id,
which may be meant. It checks drafts only, since a published update is never changed. Review the wording as well: no
check recognises every sensitive reference, and item IDs are in the client page's data, so keep them neutral.

### How statuses are worked out

- A **sub-task** or **deliverable** with an override takes the override. Otherwise it takes its
  issues: `completed` when every live issue is completed, `in_progress` when any is started or
  completed, `not_started` otherwise. Cancelled, duplicate and deleted issues are ignored, and an
  item whose issues are all ignored fails the check until the team decides what it shows.
- A **task** with an override takes it. Otherwise it is `completed` when every sub-task is,
  `blocked` when any sub-task is blocked, `not_started` while no sub-task has moved, and
  `in_progress` otherwise. A task with no sub-tasks needs an override.
- A **milestone** is `completed` only by override; otherwise the page shows its date.
- Statuses are `not_started`, `in_progress`, `completed` and `blocked`. `blocked` comes only from an
  override, directly or through a blocked sub-task.
- A client deliverable is **overdue** when its date is before `as_of` and it is not complete. Nothing of
  ours is ever marked late, moved or early, on any page: today's dates are shown and left at that.

### What the client sees of it

[how-the-pages-work.md](how-the-pages-work.md) says how the pages draw all this, for whoever changes the app. Someone
running an update needs four facts:

- A decision shows in a task's box only when the row's `milestone` gives the task's name word for word. `check` asks about
  an open one that names no task or milestone in the plan, and says nothing about a decided one.
- Everything is written for the client to read except Linear issues and addresses, the reasons for hand-set statuses, the
  record of moved dates, leave, the owner of a risk or of a blocker or deliverable of ours, how far a decision is built, and
  each CDR's tracker issue and DDR ids. That includes a decision's reasons and evidence, and a blocker on any side.
- A decision or a client deliverable whose date is before `as_of` says "Was due".
- Key dates are on no page. Leave is on the internal page's Gantt only, and pointing at it lists what it clashes with.

### An example of what a draft holds

Only the fields someone edits by hand; the commands fill in the rest.

```json
{
  "headline": "Every booking source is mapped, so testing the answers can start on Monday.",
  "changes": [
    {"summary": "The answer engine now finishes on 26 March, not 12 March, because the test accounts arrived later than planned.",
     "why_it_matters": "Release 1 is still in mid-March, with a smaller set of answers."}
  ],
  "overrides": {
    "testers-named": {"status": "completed", "reason": "Sent by email on 3 February", "since": "2027-02-03"}
  },
  "blockers": [
    {"id": "test-accounts", "summary": "We cannot test bookings until the test accounts arrive.", "side": "client",
     "owner": "Lee Moor", "since": "2027-02-01", "holds_up": ["answer-engine"], "why_it_matters": "Release 1 depends on it."}
  ],
  "risks": [
    {"id": "languages", "summary": "Guests may ask in languages we have not tested.", "impact": "Some answers could be wrong.",
     "mitigation": "We are testing the five most common languages first.", "owner": "Jo Tern", "task": "answer-engine"}
  ],
  "questions": [
    {"id": "winter-hours", "question": "Which hotels open late in winter?", "task": "answer-engine"},
    {"id": "feedback", "question": "Who looks after the guest survey?", "answer": "The guest services team.", "task": "answer-engine"}
  ],
  "leave": [
    {"id": "jo-february", "name": "Jo Tern", "side": "unity", "start": "2027-02-15", "end": "2027-02-19"}
  ]
}
```
