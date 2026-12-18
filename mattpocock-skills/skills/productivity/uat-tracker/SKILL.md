---
name: uat-tracker
description: Work your share of a client's UAT feedback sheet: plan your open rows into groups, raise a tracker issue per group, fix one group per rewind and write each row's status back. During UAT, also write the release note after each production deploy. Use it when the user wants to work their UAT rows, or a production deploy has just passed its checks during UAT.
---

# UAT tracker

During user-acceptance testing the client's testers log feedback as rows in a shared spreadsheet, each with a priority and an owner. This skill is how one owner works their share: their open rows become a **worklist** of investigation groups, each group gets one tracker issue, and the groups are worked one per rewind until every row is closed with a response the testers can read.

The sheet is the client's and other people edit it while you work. Read it fresh every time, and let the bundled script be its only writer.

The work is a series of sessions around one **rewind point**, set at the end of planning:

| Session | What it does | Ends with |
| --- | --- | --- |
| Plan | Reads the sheet and agrees the worklist with the user | The rewind point |
| Issues | Raises a tracker issue per group | A rewind to the point |
| Work | Works one group, or several once few remain | A commit and a rewind to the point |

Everything read before the rewind point is carried into every later session, so before it use as few tokens as possible: the sheet's rows, the worklist and the build skills, nothing else. Investigation, including a question about one row that arrives during planning, belongs in that row's group session, where the next rewind discards it. A session ends by calling the Skill tool with "prepare-rewind"; the user rewinds to the rewind point and resumes with carry-on-rewind.

## Release notes, after every production deploy

While the project is in UAT, every production deploy that has passed its checks ends with a release note and the delivered rows closed. Read [RELEASE.md](RELEASE.md) and follow it.

## The sheet script

`scripts/sheet.py` is the sheet's only writer; it needs Windows with Excel desktop open. Read the sheet with `rows --owner CODE|all|none [--open]` and change it with `write --id UID ...`; read [SCRIPT.md](SCRIPT.md) for every command and flag before the first write of a session.

- Run each write with `--dry-run` first, check the cells it prints, then run it without.
- Name rows by UID everywhere: the `row` number moves whenever someone sorts the sheet, and the UID never does.
- A response is one line: what was found and the next step, with `--waiting-on` naming who acts next. Anything longer goes in the issue, or in a message drafted for the user to send.

## Set up

When the project has no `docs/agents/uat-tracker.json`, read [SETUP.md](SETUP.md) and follow it.

## Plan

**First, check the UAT rule.** If the project's `CLAUDE.md` does not name the config's `tracker.queue_label`, read [UAT-ONLY.md](UAT-ONLY.md), fill its section for this project, show it to the user and add it to `CLAUDE.md` only on their yes: the file is shared with the team, so it never changes unseen.

1. **Who and where.** Ask which owner the user is and where the workbook sits on this machine, unless the stream's `rewind-durable` file already records both, and record the answers there. That file sits at the repository root, beside `rewind-status`, named for the stream as `prepare-rewind` describes; create it when it is missing.
2. **Read fresh.** Run `ids` (with `--dry-run` first), then `rows --open` three times: `--owner` with the user's code for their own rows, `--owner none` for unowned rows, and `--owner all` for everyone's.
3. **Take the user's rows.** A row is open unless its status is the config's closed word, so a blank status is open. The worklist takes all three kinds of open row below and misses none:
   - **Every row naming the user's code**: everything `--owner` with their code prints. A joint cell such as `AS, BS` or `AS, BS, JC` makes the row the user's as much as `BS` alone does; never narrow it to rows the user owns alone.
   - **Every row waiting on the user's work, whatever its owner cell says.** Read each other owner's open row from `--owner all`. A row whose waiting-on cell names the user, or that waits on a tracker issue assigned to the user, has a half in the user's layer: it joins the worklist, and the grilling proposes adding the user's code to its owner cell.
   - **Unowned rows** from `--owner none` that fit the user's layer as the config describes it.

   Beside the worklist keep three lists:
   - **Confirm**: unowned rows whose layer is unclear, to settle in the grilling.
   - **Waiting**: the user's rows whose own part is done and which wait only on another owner's part, and rows at the built status, which wait only on a deploy; each closes once it is live where the testers test.
   - **Others**: each other owner's open row count and their top-priority rows, as a suggestion. A row with halves in two layers sits in the worklist and in its other owner's list.
4. **Order by priority.** Take every row at the top priority, then the next, then the next. Within a priority the order is yours to propose. Raise any row whose priority looks wrong against the config's meanings and say why: the user decides, and only a priority they agree is written, with `write --priority`. A theme that several different testers raise, closed rows included, is clearly an important point for the people using the product: propose its rows for the top priority. Count testers, not rows, since one person logging the same thing five times is one voice. Propose a size for each unsized row beside its priority, an estimate from the row's text, written with `write --size` once agreed, so the testers see what each fix costs.
5. **Group for investigation.** Group rows that look like one cause: one issue may cover rows 1, 8 and 22. This is a starting point for investigation, not a build plan. Group from what `rows` printed alone; a wrong grouping is corrected in the group's session. An L row is a group of its own, marked "possible change request" in the worklist.
6. **Grill.** Call the Skill tool with "grilling" and ask as much as the worklist needs, front-loaded: which rows are in, the groups, the order, what waits. Ask in rounds where an answer opens new questions.
7. **Fix the worklist.** Write it in chat as a table: group, row IDs, each row in plain words, priority, any existing issue, and why the rows are grouped. Record it in the `rewind-durable` file.
8. **Load the build skills, then set the point.** Once the user agrees the worklist, call the Skill tool four times, for "implement", "grilling", "domain-modeling" and "design-decision", and start no ticket: loaded here, above the point, every group's session has them without loading them again. Then end your message with a line of its own opening `**Rewind point.**`, saying the worklist and the skills above hold for the series.

Done when the user has agreed the worklist, the build skills are loaded and the rewind point line is written after them.

## Issues

The first session after the rewind point. Read [ISSUES.md](ISSUES.md) and follow it.

Done when every group has an issue and `rows` shows each of the group's rows linking it. Then call the Skill tool with "prepare-rewind".

## Work a group

Each later session takes the next group from the worklist in the `rewind-durable` file. Once few rows remain or their causes are plain, offer to take several groups in one session.

1. **Say what the group is about, first.** Your first message on the group, before any tool call that searches, reads code, queries data, opens the group's issue or starts a subagent, tells the user in plain words what each tester asked for, from the worklist and the row's own text alone: what they tried, what happened, and what they want instead, in their terms rather than the code's. A user told what the task is only after the searching cannot steer it. The depth comes later, at step 4.
2. **Flip.** Set the group's rows to the in-progress status.
3. **Investigate.** Read the code, the saved data and how the old system behaved, saying what each step found as it lands. Measure a subagent's inference before recommending on it. A script written to investigate goes in the project's scripts folder under the topic it touches, named for what it shows, never for a group, a row or a tester.
4. **Say the cause.** Explain what happened and why, in depth and in plain words. Before answering a row as cannot-reproduce, check it against the old behaviour yourself. A data problem goes back to the client through the row's response, with no code. Correct the row's size now the cause is known. A fix that changes something the client decided is a change request: call the Skill tool with "design-decision" for a superseding CDR, its effect on timeline and fees agreed before it is built.
5. **Build.** When the group needs code, follow `implement`, loaded above the rewind point with its companions, so neither is loaded again: start at its ticket fetch with the group's issue and the cause from step 4. It explains the fix, grills whatever is still open, records each decision, builds test-first, reviews and commits. The worklist's rewind point stands for the series, so `implement` keeps it and builds the group in one part. A group whose rows are all data problems or answered questions has nothing to build and goes on to step 7. Every commit subject starts with the group's tracker issue and the sheet UID of each row it answers, such as `ENG-123, ID_288: <what changed>`, and its branch is named for the issue. The promoter's closing step reads these to find the rows a release delivers, so a commit without them is missed.
6. **Ship** as the project's `CLAUDE.md` says: merge, deploy. Report every test failure found, whoever caused it.
7. **Hand over the other halves.** For each part another owner builds, raise a tracker issue or comment on the group's issue, saying what changed and what they need to do, and draft a message for the user to send them.
8. **Answer the rows.** Write each row's response, status and who it now waits on. The status words mean this: in progress while the work is under way or a part is still missing, including another owner's half; built when the change is in the branch that runs on the test environment and deployed there, set by whoever pushes it, in the same step as shipping; closed when it is live where the testers test. A row with another owner's half outstanding stays in progress. A row answered with no code closes at once.
9. **Close the issue.** When every row in the group is closed, post a short Done / Needed comment on the group's issue and move it to done.
10. **Hand over.** Record in the `rewind-durable` file what the group produced (commits, issues, each row's status), then call the Skill tool with "prepare-rewind".

Done when `rows` reads back each row's status and response as written and the handover is written.
