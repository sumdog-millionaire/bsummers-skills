# Design decisions

Why the steering committee update is built the way it is. Each entry is a choice between real
alternatives.

1. **The team owns the plan; a refresh only ticks it.** Kept from the old skill. Refreshes that
   rebuilt the structure from Linear titles dropped agreed items and reworded them, and the client
   relies on the update keeping its shape from week to week. Linear issues are mapped to client-facing
   sub-tasks; a new or changed item is proposed in the grilling and never applied silently.

2. **The plan carries real dates, and a moved date keeps its old dates and the reason.** The old
   timeline needed a relative-week table in a Linear document, and without one it showed no
   timeline at all. The plan the client is given has calendar dates. Since 30 December 2026 no page
   marks our own dates as moved, late or early: small moves drew attention away from what matters. Nothing is
   hidden, because every past week opens with the dates it had, and each move is offered to the team as a
   line in that week's changes.

3. **Git is the store, not a database.** The pages are static files on Folio and cannot read a
   database while open; the data is a few small files. Git gives the history, review in pull
   requests, and the same copy on every machine. Published updates are written once and never
   changed, as before.

4. **The data lives in the project's repository; the plugin holds none.** Any of the team can run
   the update from the project they are working in, and the skills repository is public. The
   project's client can read its repository, so nothing goes in the data that the client should
   not see: the internal page differs only in Linear links, reasons for manual statuses, the CDRs'
   tracker issues, DDR ids and build state, our own owners, leave, and drafts.

5. **Client decisions and key dates live in the mattpocock-skills registers; this tool only reads
   them.** The client decision register (`docs/cdr/register.csv`, format in `CDR-FORMAT.md`) and the
   key dates register (`docs/cdr/key_dates.csv`, format in `KEY-DATES-FORMAT.md`), both under
   mattpocock-skills' `design-decision`, are written by other skills where the project keeps
   its records, so there is one writer and nothing to reconcile. Each week the agent fetches them from
   there and passes them to `progress-updates records`, which checks them against their
   formats and keeps a snapshot in the update, with the production build state of each DDR a CDR
   names. The tool never writes a register and needs no git, and the snapshot is frozen with the
   update, so a past update shows the decisions as they stood. This replaces the tool's own
   decision record: the registers are design records, not build plans, so they carry no rework
   estimate in days.

6. **The client's pages and the internal page come from one build.** The separation is about timing and
   traceability, not secrecy, since the client can read the repository (4). The client page is built
   only from a published update, so an unapproved draft never reaches the client; and it leaves out
   issue IDs, Linear addresses, the reasons for hand-set statuses and the CDRs' tracker issues and
   DDR ids, which are working notes for the team rather than secrets. The internal page says "Internal" so it is never screen-shared by
   mistake.

7. **The skill reads Linear, the main and test branches and the meetings.** Linear sets the ticks. The main
   branch and the meeting transcripts only supply candidates for the grilling (finished work,
   decisions, dates, blockers), because they are evidence, not status. Feature branches are not
   read: they are split across people and misled past refreshes.

8. **Waiting on the client is a blocker that names what it waits for.** Waiting on the client's
   teams has been the most common blocker. A client blocker names the client action, what it
   holds up and since when. The milestones it holds up are marked, and the action's own row says why it matters.

9. **Delivered through Folio and Unity OS.** Unity OS shows a Folio page to the client as a
   deliverable on their service, with its own version history. It goes there through Unity OS's MCP
   where that is connected and through its portal otherwise; a Folio link that sends each reader a
   code by email is only for a client who has no Unity OS service.

10. **No third-party chart library.** The Gantt chart is plain HTML and CSS, as the old research
    recommended: a few dozen bars against week columns, read-only, with every date repeated as text.
    The page is one self-contained file with no build step, so Folio can host it as it is.

11. **Leave is asked in the weekly grilling and kept in the update.** It is the one thing on the
    pages that people would enter themselves, and the grilling already asks about what the sources
    cannot show. Kept in the update, it is frozen with each publication like the rest, and `start`
    carries forward leave that has not ended. Clashes with reviews and decisions are found by
    matching names with the registers' reviewers and deciders. It shows on the internal page only: the
    client's page is no place for named people's holidays.

12. **Updated once a week, by a person.** The page matches the weekly client meeting. A daily or
    automatic refresh was considered and turned down: left alone the agent can get a status wrong,
    and answering its questions every day would cost about half an hour a day. Because the link can
    be opened at any time in between, the date it describes is always in the header.

13. **Three pages, key information first, and no scrolling until something is opened.** Milestones, Gantt, then
    Decisions and actions, so the meeting ends on what is asked. On 30 December 2026 the team called the five
    pages before these far too busy: on the presenter's laptop each ran one to six screens past the bottom, and each
    repeated the others. A first redesign that day kept a Summary page and opened detail in windows; the Summary
    was judged useless and became a bar of five figures above the milestones, and last week's news moved to Past
    updates. A closed page shows the key information, and the rest is one click away, as more of the same thing and
    never as something different. Blockers, risks and questions sit beside the milestones, where they matter. Every size
    follows the window, as a slide's does, so the pages fill a small laptop and a large screen alike.

14. **Past updates is an archive in the header, not a step.** Nobody presents the history. Each week's
    presentation is kept whole, from its frozen file, and opens in the same page with its own steps, so
    the client keeps one link and what they see of a past week is what they were shown. Folio and Unity
    OS keep versions of a page, but the client cannot open an old one there. A week adds about 50 KB.
    It is drawn with today's design; only what it says is frozen.

15. **The brief is a separate file, not a setting.** It is for a reader who should not open the rest.
    Hiding the other pages would leave everything readable in the page's source, so the brief is built with only
    the data it shows. It is the Milestones page, drawn by the same script, so the two never drift apart.

16. **Export uses the browser's own printing, and the PDF is only ever the Milestones page.** It is the overview
    people pass round: one sheet, every box closed, the same each week whatever is open on screen. The earlier PDF of
    everything ran to many sheets that nobody asked for. No library is needed and the text stays selectable.
    Unity OS's frame does not allow printing or downloads, so the button says there to open the page full screen, and
    `build --pdf` makes the file for whoever sends it.

17. **No overall verdict.** The page never says on track, at risk or off track. It was optional at first
    and was removed on 30 December 2026: one small delay turns it into bad news about the whole project, and
    each milestone already shows whether it is finished, in progress or not started.

18. **A milestone is a box that opens where it stands.** Three columns down the whole page, in small text, so a step takes one line and an open row fits one screen, with the phase's name on
    the left. A box opens with the others in its row, all as tall as the longest, and the rows below move down, so
    a presenter can talk through one without the rest of the screen changing. A window over the page was tried and
    turned down: it hid the plan while its detail was read. A link to a milestone draws a line round its box and leaves
    it closed.

19. **A reworded question is not a changed decision.** Only a row that replaced an agreed decision says "Changed". A
    new date or clearer wording for an open question says nothing, so the page never implies that the client went back
    on something.

20. **The page says little, and the presenter says the rest.** On 30 December 2026 the team took off how far
    each decision is built, the log of what moved, and the warning on a page over a week old. Each needs an explanation
    that a page cannot give. An open box still says what was done or started since the last update. A
    decision made outside the agreed list stays, because it is a decision over and above what was agreed.

21. **What a rule cannot judge is asked, not refused.** `check` lists hand-set statuses nobody has touched
    since the last update, milestones whose date has come, milestones and deliverables that moved, a draft more than
    six days old, other trackers' ticket numbers and amounts of money, for the person running it to confirm. Refusing them would block a real "COVID-19" or a finance project; saying nothing let last
    week's statuses go out as this week's.

22. **A milestone that may never be built is shown as possible and never counted.** The client needs to know it
    might come, to plan for it. Counted, it would leave the plan unfinished if it was never built.

23. **A redesign keeps what the page could do.** Before a feature goes, name it and ask.

24. **The client is asked for two kinds of thing: decisions and actions.** There were four lists: decisions, things to
    provide, things to review and what we will share. Approving a prototype is a choice, so it is a decision, and one
    list of choices and one of tasks is all the client has to follow. A question is neither: it is a fact only they
    know, so it stays beside the milestones, in view, until it is answered. The test is whether we could recommend an
    answer.

25. **Our milestones show a week, and the client's items a day.** A week is as exact as our own work can honestly be
    months ahead. Someone at the client has to act by theirs, so a week would not do.

26. **The page never says who on our side does the work.** It does not concern the client, and it ties the team to an
    arrangement that may change.
