# What goes on the page, and how to say it

The reader is someone senior at the client. They open the page in the client portal, often alone and weeks after
anything was discussed, with nobody there to explain it. **The test for every sentence: would they understand it
on one reading, knowing nothing else?** Say what a thing does rather than what the team calls it: "the check that
catches invoices sent twice", not "the dedupe pass".

## The page's words

The page and the files use different words for the same things. Use the page's words with everyone; use the keys only
when editing a file.

| On the page | In the files | What it is |
| --- | --- | --- |
| Phase | `groups` in `plan.json` | A stretch of the project, ending in something delivered |
| **Milestone** | `tasks` | A box on the page: a piece of work with an end date |
| Step | `subtasks` | One line inside a milestone: work our team does |
| **Release** | `milestones` | A date the client gets something to use, and handover |
| Action | `deliverables` from `client` | A task the client does |
| What we hand over | `deliverables` from `unity` | A thing the client receives when a milestone ends, such as a report. Not a second copy of a step. Needs a `task`, or no page shows it |
| Decision | a row in the client decision register (a CDR) | A choice the client makes |
| Question | `questions` in the update | A fact only the client knows |

`moved` and `check` speak in the files' words: their "task" is a milestone, their "milestone" a release and their
"subtask" a step. Translate before asking the user. The tracker's own milestones are a third thing, and may match the
page's phases or its milestones; `sources.md` says which.

## Where a thing goes

| It is | Because | So |
| --- | --- | --- |
| An **action** | The client has to do, build, supply or arrange it | A client deliverable, tied to its milestone, with who does it and an exact date |
| A **decision** | The client has to choose. The test: could we recommend an answer? | A row in the register, which the `design-decision` skill writes |
| A **question** | Only they know the answer, and there is nothing to choose | In the update, with the milestone it is about |
| A **step** | Our team does it | In its milestone |
| A **blocker** | Work has stopped, or will on a known date | In the update, naming the milestones it holds up, and whose side it is on: `client`, `unity`, or `third_party` for a supplier who belongs to neither |
| A **risk** | It might happen | In the update, with the milestone it threatens, what it could mean and what we are doing |

When two fit, take the first that does:

1. They must produce, send, sign, buy or arrange something: an **action**, even if someone has to approve it first.
2. They could reasonably say no, or choose between answers: a **decision**.
3. Someone could answer it in a sentence, and no work waits on a day: a **question**. If work does wait on a day, ask for
   it as an action, "Tell us which bank account to use for testing", so that it has an owner and a date.

**An approval is a decision.** For each release, and each thing the client will be shown (a final design, a list, a test
result), ask what they must approve before the work can go on, and look for each answer in the register. These get missed
because the plan holds only our own work of making the thing. An early version shown for comments needs no row; the final
one does. A key date says when they are shown it; the decision says by when they must answer. Where no source gives that
day, propose one and say that it is yours.

**A decision finds its milestone by name.** The register names it in words, letter for letter as the page does, and a
written row is never edited. So settle the names before the decisions are written.

**Each thing appears once.** Work that is the client's goes under the client and has no step of ours beside it, or
they read one job twice. A step stays only when our team has separate work to do for it, and its name says what that is.

**A blocker does not change a status.** It marks the milestone as held up. Set the status to `blocked` as well only when all
work on it has stopped. Work built and waiting for a release is `in_progress`.

**Each step sits in the milestone its tracker issue belongs to.** Where the tracker itself looks wrong, such as a design
issue in a later building milestone that must be settled first, ask.

**Two things are two lines.** "Design the invoice and the reminder" is two designs: two steps, each with its own
issues, or two milestones if they finish at different times. One issue proves one step; where it covers two, propose
splitting it.

## Saying it

| Kind | Not this | This |
| --- | --- | --- |
| Milestone or step | Invoice data workstream | Find every unpaid invoice |
| Milestone summary | Delivers the reminders module | Late payers get a reminder without anyone having to send it |
| Action | Accounts package access | Give us a test login to your accounts package |
| Decision | Confirm reminder cadence | How many days after the due date is the first reminder sent? |
| Its options, one a line | 7 or 14 days | 7 days: earlier payment, more complaints<br>14 days: fewer complaints, slower payment |
| Question | Confirm template owner | Who writes the wording on your invoices today? |
| Blocker | Awaiting access | We cannot send test invoices until the test login arrives |
| Risk | Data quality issues | Some suppliers are listed twice, so they could be paid twice |
| Headline | Good progress on data workstream | Every unpaid invoice is now found, so building the reminders can start on Monday |

- **Milestones and steps** start with a verb. Leave out words that repeat down the page and add nothing, such as
  "workstream". A name fits on one line at up to about 45 characters, or 28 for an action or decision,
  whose date stands beside it.
- **Every step is an action that is clearly done or not done.** The client watches these tick, so name the result that
  ticks it: a session held, a thing built, a number counted, a list agreed, an approval given. "Check", "look into",
  "understand" and "settle" never clearly finish: write "Count the invoices with no due date", not "Understand the gaps
  in the invoices". Give a meeting its purpose: "Session with Finance to agree the reminder wording".
- **Decisions** have a short name, one question, and one line for each option. Leave the options empty where the
  client should answer freely.
- **Bad news is said plainly, once, with what happens next.** The page shows a new date without saying it moved, so when a
  date the client may have planned around moves, propose a line under changes: what moved, from when to when, and why in
  one clause. When the cause is the client's, state the fact without blame: "Testing can start once the test accounts
  arrive", not "delayed by your IT team".
- **Leave out what is ours to worry about**: who on our side leads or builds something, our working methods, fees,
  ticket numbers, and any verdict on the project as a whole. Each one ties the team to something the client never
  needed to know. A slip that affects them is theirs to know.
- **Leave out private things**: a customer's details, an opinion about a person, a remark made in
  confidence. The register's reasons and evidence are shown too, so read those cells.
- Keep the client's own names for their systems and teams, from the project's `CLAUDE.md`.

## Dates

Our milestones show the week they end in ("w/c 11 Jan"). Actions, decisions and releases show the exact day, since
someone has to act or turn up on it; where only a rough date is agreed, `when` holds the words to show. Give an exact
date in the files either way. A step has no date.
