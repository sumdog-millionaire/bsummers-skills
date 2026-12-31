# progress-updates

A project's steering committee update, kept as data in the project's own repository and built into
pages: one for the client, a one-screen brief, and one for the team. Before each steering committee, someone asks
the agent for the update. It checks the sources agreed for that project, such as Linear, the code
and meeting notes. It asks the person running it about gaps and how to present the work, then builds the pages. Publishing freezes that week's update, so
the next one can show what moved.

It replaces the local Progress Updates app, which ran on one laptop and showed one screen. The
skill's core is unchanged: the team owns the plan's shape and wording, and a refresh only ticks it.

## The page

Three pages, on one link for the whole project, made to be shown on a shared screen each week and then
read alone. With everything closed, the first two fit a laptop screen without scrolling. Each shows only the key
information and keeps the rest one click away.

| Page | Shows | One click away |
| --- | --- | --- |
| Milestones | A bar of five figures: milestones complete, project week, next release, decisions to make and actions to complete, each leading to its own detail. A box for every milestone, in its phase, with its status, the week it is due and how much it needs from the client. Blockers, risks and questions on the right, with a filter; with all three off, the milestones take the full width | A box opens in place, with the others in its row and all at one height: what it is for, our steps, then the client's. A phase's name opens all its boxes, one button opens every box, and another shows only the client's steps, open in their milestones. Anything in the right-hand bar leads to its milestone. Answered questions, by week, at the bottom of the bar |
| Gantt | A bar for each phase, ending in an icon for what it delivers, with a line at the reporting date. Below, the dates the client has decisions and actions due | A phase opens to its milestones' bars. A date lists what is due on it |
| Decisions and actions | One list at a time. Every row is closed: reference, title, who, date and status. A dotted box holds each milestone's rows, with its name in the border. The headings cut a list to one person or milestone | A decision's question, options and our recommendation and, once decided, the reason, who decided and what it replaced. What is already decided or done, in one closed line below |

Everything links to its counterpart: a decision inside a milestone opens that decision, and its milestone leads
back. The links are ordinary ones, so the browser's Back works and ctrl+click opens a new tab. The left
and right arrow keys move from page to page. Our own dates are never marked late, moved or early.

**Past updates**, in the header, is the archive: what was new each week, and that week's pages as they were given.

**PDF** saves the Milestones page with every box closed, whichever page is open, on one sheet of A4, or two when the
right-hand bar is long. A frame that
blocks printing, such as Unity OS's, cannot save one, and the button there says to open the page full screen first.

Every status has its own symbol as well as its colour.

- The **client** page shows the latest published update. Issue IDs, Linear links, the reasons a status was set by
  hand and who on the team does the work are left out of the page and its data.
- The **brief** is the Milestones page on its own, in a file to send to someone who needs nothing else. For the
  overview without the steps, send the PDF.
- The **internal** page shows this week's draft, links every step to its Linear issues, says why a milestone, step or
  action has a status set by hand, and shows planned leave.

## How it works

```text
project repository
└── docs/progress/            plan.json, updates/   (the data contract; decisions and key dates are read from docs/cdr/)
        │
        │  the skill: read Linear, main and meetings → tick → grill → write
        ▼
progress-updates check │ start │ records │ tick │ moved │ build │ publish        (app/, Python)
        │
        ▼
<id>-client.html, <id>-brief.html, <id>-internal.html → Folio → Unity OS (client portal)
```

- [`docs/data-contract.md`](docs/data-contract.md) defines every file and how each status is
  worked out.
- [`docs/how-the-pages-work.md`](docs/how-the-pages-work.md) says how the pages draw it, for whoever changes the app.
- [`skills/progress-updates/SKILL.md`](skills/progress-updates/SKILL.md) is what the agent follows.
- [`docs/decisions.md`](docs/decisions.md) records why it is built this way.

## Set up

**Once per machine**

| Needed | For |
| --- | --- |
| This plugin, and mattpocock-skills beside it | The skill, and the way it asks its questions |
| [uv](https://docs.astral.sh/uv/) and Python 3.13 | Running the app, which has no dependencies |
| The Unity Credentials plugin | Unity's brand fonts, which are licensed and never kept here |
| Google Chrome or Microsoft Edge | PDFs only |
| Connectors, signed in | Only for what a project uses: Linear for the ticks, Microsoft 365 or Notion for meetings and email, Folio to put the page online |

**Once per project:** ask the agent to "set up progress updates for this project". It asks where the plan, work, meetings
and emails are, proposes the plan for you to correct, and writes the project's folder. Nothing is filled in by hand.

**Every week:** ask it to "prepare this week's progress update". It reads the project's sources, asks one round of
questions, builds the pages and shows you a preview. Approving the draft freezes that week locally.
Sharing with the client needs a separate go-ahead.

**If someone has already set up the project**, keep their `docs/progress/` folder. Check `sources.md`
before the first run. Name the places to read, use `ask` for anything you will supply yourself and
`none` to leave a source out. These are instructions for the agent. They do not change connector permissions.

> Prepare this week's progress update from the existing draft. Show me which sources you could
> read, what changed and what still needs my decision. Stop at the preview.

Check the reporting date, the plan's dates and who owns each open decision.
The first publication sets the dates later updates are measured against.

No source is required. A project with no Linear, no code or no recorded meetings is simply asked more.

## Development

From `app/`:

```
uv run python -m unittest discover -s tests
uv tool run ruff check progress_updates tests
uv tool run ty check --extra-search-path tests progress_updates tests
```

The tests use a made-up project (`tests/fixture.py`) and need no network. Nothing about a client is in the code: names, titles, dates and
people come from the project's own files.

Check a change to the page in a browser at 1536 × 750 (a laptop, less Chrome's own bars), 1280 × 640,
1920 × 950 and 390 wide, on every page, with a phase, a box and a decision open, with the filters off,
and in the printed PDF. Milestones and the Gantt must not scroll at the first three while everything is closed.
