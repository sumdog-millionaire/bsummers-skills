---
name: progress-updates
description: Prepare, change, publish or present a client's weekly progress page for a project - milestones, Gantt, decisions and actions, blockers, risks and questions, with every past week kept - from the data in the project's `docs/progress/`. Use when someone asks for a project's progress update or steering committee (steerco) update, wants something on that page added, reworded, answered or ticked off, approves this week's draft, asks what the client was shown in an earlier week, or wants a new project's page set up. Not for a status email, an update posted in Linear or a slide deck. To record a client's decision, use `design-decision`.
---

# Progress updates

The update is a fixed picture of the agreed plan that gets ticked off week by week. A client opens it to see what
is done, what is moving, and what they have to decide or do. It is useful because it keeps its shape: the same
phases, milestones and wording each week, with ticks advancing and dates moving only for a recorded reason.
Refreshes that rebuilt the structure from tracker titles have dropped agreed items and reworded things, so **the
team owns the plan, and a refresh only works out where it stands.**

**Before Setup, the Weekly update or a change to the draft, read:**

- [references/content.md](references/content.md): what goes where, and how to say it to the client.
- [../../docs/data-contract.md](../../docs/data-contract.md): every file and field.

Each project keeps its data in its own repository, in `docs/progress/` unless its `CLAUDE.md` names another folder.

## The command

`<app>` is the `app` folder two levels above this skill's folder. Run every step from the project's repository:

```
uv run --project <app> progress-updates <step and its arguments>
```

| Step | Does |
| --- | --- |
| `check docs/progress` | Checks every file, lists every problem, then lists what only a person can confirm |
| `start docs/progress --as-of <date>` | Begins this week's draft from the last published update |
| `tick docs/progress <states.json>` | Records this week's Linear state for every issue the plan names, and prints notes for the grilling |
| `records docs/progress [--cdr F \| --no-cdr] [--key-dates F \| --no-key-dates] [--ddr F \| --no-ddr]` | Copies the registers into the draft; it never writes them |
| `moved docs/progress` | Prints what moved since the last published update |
| `build docs/progress --fonts <brand fonts> --out <folder> [--preview] [--pdf]` | Writes the pages. `--fonts` is needed every time. `--preview` writes the client's two as the draft would publish them, and publishes nothing. `--pdf` adds the PDF |
| `publish docs/progress` | Freezes the draft as this week's published update |

The brand fonts are licensed and never kept in this repo. They are in the Unity Credentials plugin: search under
`~/.claude/plugins/` for `unity-credentials/skills/marketing-materials/brand/assets/fonts`. If it is not installed, ask
the user to install it.

Edit `project.json`, `plan.json` and `updates/draft.json` directly, and run `check` after every edit. A file in
`updates/published/` is never edited.

If a command or connector is missing, say everything that is missing in one short list. `uv` and the fonts are needed;
Chrome or Edge only for PDFs; a connector (Linear, Microsoft 365, Notion, Folio) only for what uses it.

## What it builds

- **The client page.** Milestones, Gantt, Decisions and actions, and an archive of past updates.
- **The one-page file** (`-brief`). The Milestones page and nothing else, to send to someone who needs only that. Its
  boxes still open, so its reader sees every step.
- **The PDF.** The Milestones page with every box closed, on a sheet of A4, or two when the right-hand bar is long.
- **The internal page.** This week's draft with Linear links, the reason each hand-set milestone, step or action has its
  status, and planned leave on both sides. For the team only.

## Route the request

- **Set up a project, or rebuild its plan:** follow [references/setup.md](references/setup.md).
- **Prepare or refresh this week's update:** Weekly update, below.
- **Change something in this week's draft** (a word, a status, an answer): edit it, set `as_of` to today, or leave it
  if the update is for a later date, run `check` and `build --preview`, look at what changed and report only that. The
  sources stay unread unless the user asks.
- **Approve or publish:** Publish, below. Do not refresh first.
- **Present, or open for the team:** `build`, then open the client page or the internal page. Nothing is read or changed.
- **See an earlier week:** Past updates, in the header of this week's page.
- **Record or change a client decision:** the `design-decision` skill writes the register; this one only reads it.
- **Change Linear:** only the exact change the user gave, or one they confirmed in the grilling.

## Weekly update

1. **Start** with `start --as-of <steering committee date>`. If the date is not in the request, `sources.md` or the
   calendar, ask for it first. `start` carries forward blockers, risks, unanswered questions, hand-set statuses and current
   leave. The draft is on the machine that made it, so if a colleague began this week's, get their file rather than
   starting another. If a draft exists, carry on with it: set `as_of` to today, or to the later date it is for, take out leave that
   has ended, read the sources again and re-run `tick`. Nothing in it counts as confirmed until this week's grilling. If last
   week's update was committed on a branch of its own, merge that first: two updates started from the same one cannot both
   be kept.

2. **Read the sources** the project's `sources.md` names, as [references/sources.md](references/sources.md) describes.
   Done when each source is read, or is on your list of what was not read and why. If `sources.md` is missing or
   unclear, ask for the scope before looking outside the progress folder.

3. **Read the registers.** Run `git fetch origin`, then in Bash save each from the branch that holds the project's records
   (the one its `CLAUDE.md` names, else `main`) to a file outside the folder, such as
   `git show origin/<branch>:docs/cdr/register.csv > <file>`, and run `records`. The three are `docs/cdr/register.csv`,
   `docs/cdr/key_dates.csv` and `docs/ddr/register.csv`. Pass `--no-cdr`, `--no-key-dates` or `--no-ddr` for one the project
   does not have. Report a row it refuses, or a decision or date that has gone missing: only the skill that writes the
   register may fix it.

4. **Tick.** Write `{issue: state type}` for every issue the plan names to a file outside the folder and run `tick`. It
   refuses a plan issue with no state: fetch that issue rather than guess. One Linear cannot find, or shows as trashed,
   goes in as `deleted`.

   Anything with no issues needs a status set by hand: every step and action on a project with no Linear, and elsewhere
   most client actions. Give each one that has none a temporary override: `not_started`, reason "To confirm in the
   grilling", since `as_of`. Without it `check` stops before it reaches its questions.

5. **Run `moved`, then `check`.** Write your proposed headline and changes into the draft first, for the same reason. Keep
   everything `check` lists for the grilling.

6. **Look for what the page would get wrong.** Go through the plan and the registers against content.md. `check` finds
   some of this and cannot find the rest:
   - every approval missing from the register;
   - the same job twice, two things in one line, and a question, action or decision that is really one of the others;
   - a step in the wrong milestone: where the tracker has milestones, compare each step's issues with the one they belong to;
   - an issue that covers two releases, or optional work inside a step that is not optional, since a step ticks only when
     all its issues are done;
   - words the client would stop at, and any mention of who on our side does the work.

   Read in full any open issue whose title mentions the client, an approval, a release or a condition: what it says often
   contradicts the plan. Done when every phase, open decision, action, risk and question has been looked at.

7. **Grill, in one round,** after all the reading, so preparing an update stays quick. Number the questions, explain each
   item before asking about it, and give each a recommended answer that "yes" accepts. Put what changes the client's page
   first. Group what the user will simply agree to into one list they can accept with a single yes. Ask about:
   - **What steps 2 to 6 turned up:** the notes from `tick` and `check`, each finding from step 6 with its proposed fix, the
     items marked "To confirm in the grilling" by milestone, and the tracker's new or changed issues that no step holds.
   - **What moved outside Linear:** access given, approvals, work the client finished, work built and waiting for a
     release. Each becomes an override with a dated reason, or a Linear change if the user says so.
   - **Questions the client has answered,** and what they said.
   - **Blockers** raised or cleared: what each holds up, since when, and the action it waits for. **Risks** and
     **questions** to add or close, each with its milestone.
   - **Releases whose date has come.** Only a hand-set override completes one.
   - **Plan changes,** proposed and never applied silently: a new, renamed, split or removed item, or a date that has to
     move, with its reason and which milestones around it move too.
   - **Decisions and approvals the register lacks,** and rows that look out of date, with proposed wording. A decider is
     recorded only once the client has agreed who decides, so ask for agreed names and never a guess.
   - **The headline and up to three changes,** with your wording. They appear under Past updates. A first update says
     what has been done since the project began.
   - **Leave** in the next eight weeks, ours and the client's. Internal page only.
   - On a **first publication**, who in the team should see the internal page.

   A plan the user has never been through belongs in Setup step 5 first: its names, dates and missing approvals are a round
   of their own.

   Leave out what nobody knows, and never fill a gap yourself: the client reads it as our promise. A blocker needs a
   summary and a side, and a question its words. A risk needs what it could mean, what we are doing about it and who on our
   side owns it, so ask for all three or leave it out. An action needs a person, by name wherever one is known.

   Done when every item has an answer, or the user has said to leave it. What is left unanswered stays as it stood last
   week and is named in the report, and nothing new goes on the page unconfirmed. If the answers raise something new, ask it
   with the report.

8. **Apply only what the user confirmed,** in this order:
   - **Names first.** A decision finds its milestone by name, so a rename disconnects it. Before renaming one, list the
     decisions that name it: each open one needs a replacement row.
   - **A moved milestone** (`tasks`) gets a `changes` entry with its old dates and the reason before its dates change. A
     release or an action has nowhere to keep a reason, so say why in this week's changes.
   - **An answered question** stays in this update with its `answer` added. It then shows under Answered questions, and
     `start` leaves it out of next week.
   - **Hand-set statuses.** An override beats Linear for as long as it is there, so delete it once Linear shows the same
     thing. Search the draft for "To confirm in the grilling": none may be left.
   - **`tick` again** if the plan's issues or Linear changed, with any new state put in the states file first.
   - **Decisions and key dates** the user agreed to: they record them now with `design-decision`. Then run `records` again,
     passing the register file that skill has just written, since `origin` may not have it until the turn ends. Check the
     new row's ID is in the draft. A register row whose wording `check` refuses is put right the same way, never in the
     draft.
   - **`check`** until it passes.

9. **Build and look.** Run `build --preview` and open `<id>-client-preview.html` in a browser tool, at 1366 by 768. With no
   browser tool, give the user the path and say plainly that nobody has looked at it yet. Use it as the client would:
   - **Milestones:** read the top bar, open every box, follow one item in the right-hand bar to its milestone.
   - **Gantt:** open every phase, and one date under "Needed from ...".
   - **Decisions and actions:** open every row.

   Milestones and the Gantt should fit the screen while everything is closed. A long name is the usual reason they do not,
   so propose a shorter one and list the decisions that name it. Read each new sentence as someone who has seen nothing
   else: if you had to know something from the sources to follow it, put that in the sentence or cut the sentence. Check
   above all for a customer's details, which publishing freezes. Done when each of these has been opened and every
   new sentence read.

10. **Report:** the page's path; what ticked, what moved and why; each status still set by hand; every sentence that is new
    for the client, with the source it came from; which sources were read and which were not; and what is still open.
    Stop here until the user approves.

## Publish

Only after the user approves the draft they have seen:

1. `publish`, then `build --pdf`. Open the client page and read it before it goes anywhere. Report the publication ID.
   If something is wrong, upload nothing. For a mistake, run `start` with the same date, correct it and publish again;
   both stay in Past updates. For a customer's details, or anything private, tell the user before the turn ends,
   since the hooks push the file then. Only they can decide to take a published file out.
2. Put the client page online as [references/publishing.md](references/publishing.md) describes, as a new version of the page
   it already has, so the client keeps one link for the whole project. The internal and one-page files go up only if the
   project already has a page for them or the user asks. Sharing with the client needs a separate approval that names the
   service, version and audience.
3. **Keep the history.** If the project's `docs/agents/records.json` lists the folder, the hooks push it to `main` at the
   end of the turn: commit nothing, and check it arrived. Otherwise commit it on a branch named `progress/<as_of>`,
   following the repository's rules, once the page IDs are in `project.json`; push only on the user's go. If the folder is
   in no repository, it is the only copy: keep it in the team's shared, backed-up drive and say where.
