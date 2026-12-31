# How the pages work

For whoever changes the app. Someone running an update needs only [data-contract.md](data-contract.md), which defines the
files and how each status is worked out. Keys are the files' own: a task is a milestone on the page, a sub-task a step, a
milestone a release, and a client deliverable an action.

## What `build` writes

`progress-updates build` writes three self-contained HTML files from the folder:

- **client**: the latest published update only. It is built from published data, so an unfinished
  draft or plan never stops it.
- **brief** is the client page's Milestones page on its own, for sending to people. Its data holds the same phases,
  boxes, steps, blockers, risks and questions, and no past update, no Gantt and no decision beyond its name, date and
  status.
- **internal**: the draft if there is one, otherwise the latest published update. It adds Linear
  links, an "Internal" and a "Draft" marker, leave, and the reason a milestone, step or action has a status set by hand.
  An unfinished draft stops this page, and `build` lists why.

The client page carries everything in the update and the plan except Linear issue IDs and
addresses, the reasons for hand-set statuses, the record of moved dates, leave, the owner of a risk or of a blocker or
deliverable of ours, how far each decision is built, and each CDR's tracker issue and DDR ids.

The client and internal pages carry every earlier published update as it stood (`past`), built from its
own frozen data, so one link opens any week. The list of past updates gives each one's date, headline and changes.

`build --preview` writes the client page and the brief from a copy of the folder in which the draft has
been published, so what is approved is what is later published; both say "Preview, not published". `build --pdf` prints the
client page with Chrome or Edge. Any page prints as its Milestones page, with every box closed, on one sheet of A4. Just
before printing, the page picks the letter size from its number of rows and the length of its right-hand bar, and the boxes
stretch to the foot of the sheet, so any number of milestones fills it. A bar too long to stand beside the milestones takes
a second sheet.

## What each part shows

- **CDRs** are shown as chains: each current row (one nothing supersedes) with the rows it replaced,
  oldest first. Open chains come first, by `decide_by` with undated ones last, then decided chains,
  latest decision first. An open CDR is **overdue** when `decide_by` is before `as_of`: it then says "Was due"
  and its date, as an overdue action does. Anyone in `decided_by` who is not among the
  `deciders` (names compared trimmed and ignoring case) is shown as deciding **outside** the agreed
  list. A decided CDR is **built** when every DDR it names is built in
  production, **partly** built when any is built or partly built, and **not yet** when all are unbuilt.
  It is **not tracked** when `ddr_built` is `null` or lacks any DDR it names (or it names none): the
  internal page then says the build is not tracked. The client page never says how far a decision is built. A
  decision that replaced an agreed one says "Changed" and opens to what was decided before; rewording an open
  question or moving its date does not.
- A CDR row that was asked and replaced before any update showed it is left out of the client page's
  history, since the client never saw it. The team's page keeps it.
- **Key dates** are on no page. They feed the grilling, `moved` and the clashes with leave. What the client must
  approve is a CDR, and that is what the pages show.
- **Leave** is on the internal page only. It **clashes** (`kind`, `id`, `text`) with a key date not yet `reviewed` whose
  delivery-to-review window overlaps it, when the person is one of its reviewers (`Review of
  <deliverable>`), and with an open CDR whose `decide_by` falls inside it, when the person is one of
  its deciders (`Decision due: <subject>`). Our own team's leave (`side` `unity`) also clashes with
  a `planned` key date whose `deliver_on` falls inside it (`Delivery of <deliverable>`) and a
  milestone not yet completed whose date does (kind `release`, `Release: <name>`).
- **The top bar** (`figures`) counts the tasks complete, leaving out any only possible; the project week; the next
  milestone not completed and not past; and the open CDRs and client deliverables. Of those last two it says how many
  are past their date, then how many are due within 14 days of `as_of` or, when none is, the next date and how many fall
  on it.
- **The client's steps** in a task's box (`client_steps`) are its client deliverables and the CDRs whose `milestone` gives
  the task's name word for word, those still to do first and by date.
- **The Gantt** covers the engagement, the reporting date, open CDRs, client deliverables and, on the internal page,
  leave. Items due on one day, or within a few days on a long project, share one mark, which opens to all of them.
- **What moved** is what the `moved` command tells the team for the grilling, reopened items and moved dates
  included. No page lists it; an open box only says that it or a step in it was done or started since the last update. It puts each CDR row under one kind at most: `changed` for a new row that supersedes
  a decided one, `restated` for one that supersedes a question not yet decided, `decided` for a row that is new and decided or has just become decided, and
  `new_decisions` for any other new row. A question decided since the last update is `decided` even when
  it was reworded first or changed again after. An undecided row replaced before the next update is skipped, and the row
  that replaced it is compared with the last one an update showed. `key_dates` lists every key date that is new or whose
  `deliver_on` or `status` changed: `{id, deliverable, was_deliver_on, deliver_on, was_status,
  status}`, the `was_` fields null for a new one.
