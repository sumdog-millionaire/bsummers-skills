# Set up a project

Done once, when whoever designs the project has made a first full pass and its milestones are agreed (if the `wayfinder`
skill planned the project, when it writes the delivery plan). If there are no milestones yet, say so and stop.

Read [content.md](content.md) first. It says what each part of the plan is and how to word it.

**Rebuilding a plan that has been published:** change `plan.json` in place, and keep the `id` of everything that is still
the same piece of work, whatever it is now called. The `id` is how each update is compared with the last, so a new one
reads as one item removed and another added, and a moved date is then missed. Show the user what is new, renamed, moved
and removed before saving, then return to the weekly update at step 4.

1. **Find the agreed plan:** the engagement letter, the latest steering committee deck, the tracker's milestones and
   their target dates, and the project's `CLAUDE.md` for the client's names and terms. Then ask the user for whatever
   is not written down; that can be all of it.

2. **Write `project.json`.** The start date is the kick-off and the end date is handover. Leave out the two Linear
   addresses when the project is not tracked there.

3. **Write `sources.md`** beside it, going through this list with the user: the tracker (Linear, Jira, Planner), the code
   (GitHub, Azure DevOps), the decision registers, meetings (Teams, Notion), client emails (Outlook), team chats and
   channels (Teams, Slack), chats no connector reaches (WhatsApp), and documents (SharePoint, OneDrive, Notion). One line
   each, with the exact project, channel, people or folder to read, "ask" where only the user can look, and "none" where
   there is none. For the tracker, say whether its own milestones match the page's phases or its milestones; with one other
   than Linear, list here which tickets prove which step. If the client can read this repository they can read this file,
   so describe an internal chat plainly or put "ask", and keep secrets out. Done when each of the eight has a place, "ask"
   or "none".

4. **Keep the draft off `main`.** If the project has `docs/agents/records.json`, list `docs/progress` in its `paths` and
   add `/docs/progress/updates/draft.json` to `.gitignore`, both before anything is written here. The mattpocock-skills
   hooks push every listed file to `main` at the end of each turn, so without the ignore line an unapproved draft
   reaches the client's repository, and returns after it is published.

5. **Propose the plan** in one grilling round, then save `plan.json` once it is approved.
   - **Phases and milestones** follow the plan the client was shown, in its order. Every milestone (`tasks`) has an exact
     start and end, settled now: once an update is published, moving either needs a `changes` entry with the reason.
     Where a decision row already names one, keep that name or say the row needs replacing.
   - **Steps** group the tracker's issues by subject, one step a subject, under a client-facing name. Map each step to
     the issues that prove it. Work with no issues yet gets an override ("Planned; not yet in Linear") in the first
     update. A project with no Linear gives every step and action an empty `issues` list and an override. Optional issues
     stay out of a step that is not optional, or it cannot tick until they are done.
   - **Releases** (`milestones`) each get an `icon` for the Gantt: `chat`, `robot`, `target`, `people`, `screen`, `data`,
     `microphone`, `shield` or `key`. One left out shows a flag.
   - **Actions** (`deliverables`) have an owner: the person who will do it, by name where known.
   - **A release or an action with a date agreed only roughly** ("mid-March") gets a `when`, beside the exact date it
     stands for.
   - **A milestone that may never be built** gets `"possible": true`. The client can plan for it, and it counts
     towards nothing until the team decides to build it.
   - **Client decisions and key dates** are drafted into the project's registers by the `design-decision` skill, once the
     milestones' names are settled. List every approval the register lacks, as content.md describes, for the user to
     record. If the project keeps no register, say so before the plan is agreed, since the page cannot show a decision
     without one, and offer to set it up with `design-decision`. If the user says no, list the approvals in your report,
     not on the page.

   The proposal is ready when every issue in the tracker's milestones is in one step, in one action, or on a list you
   show the user of what you left out.

6. **Run the first weekly update** and publish it once approved. It is the baseline that every later one is compared with.
