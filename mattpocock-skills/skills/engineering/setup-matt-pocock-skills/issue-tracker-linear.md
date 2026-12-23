# Issue tracker: Linear

Issues and specs for this repo live in Linear, in the project **<Project>** (team **<Team>**, key
`<KEY>`): <project URL>

Use the Linear MCP tools for all operations. Every issue created for this repo goes in that project.
Issue identifiers look like `<KEY>-123`.

## Conventions

Only `RetrieveEntities` takes `<KEY>-123`. Every other tool takes the long id that it returns.

- **Create an issue**: `CreateIssue` with `team`, `project`, `title`, a Markdown `description`,
  `milestone`, `labels` and `assignee`.
- **Read an issue**: `RetrieveEntities` with `{"type": "Issue", "id": "<KEY>-123"}`. Name the fields
  in `selectByType`: `description`, `status`, `labels`, `assignee`, `projectMilestone`,
  `parentIssue`, `subIssues`, `relations`, `comments`.
- **List the open issues**: `ListIssues` with the view `{"type": "Project", "projectId": …}` and the
  filter `{"status": {"$not": ["Done", "Canceled", "Duplicate"]}}`. The view `ProjectMilestone`
  lists one milestone. No filter finds the sub-issues of one parent: read the parent's `subIssues`.
- **Change an issue**: `UpdateIssue`. Its `labels` adds or removes, and leaves the other labels
  alone.
- **Make an issue a sub-issue of a parent**: `parent`.
- **Blocking**: Linear's native relation, `isBlockedBy`, in `issueRelations` on `UpdateIssue` and in
  `relationships` on `CreateIssue`. A ticket is unblocked when every blocker is closed.
- **Comment on an issue**: `PostComment` with the target `{"type": "Issue", "id": …}`.
- **Create a label**: `CreateIssueLabel`, with the user's go.
- **Close**: add a closing comment, then set the state `Done`, or `Canceled` for `wontfix`.
- **Delete**: never through the tools. Label the issue `delete` and a team member deletes it by
  hand.

## Levels

| Level | What it is | Rule |
|---|---|---|
| Milestone | A stage of delivery that whoever follows the project, such as a steering committee, tracks week by week | Usually 10 to 20 a project, more for a big one. Numbered, title and description in plain English |
| Issue | One piece of work or one decision | Exactly one milestone. Title in plain English, saying what is done, since done issues feed progress updates |
| Sub-issue | A split of an issue that appears during the build | One level deep. An issue that needs a deeper level is probably a milestone |

A parent that only groups other issues is not allowed. Deleting or archiving a parent archives its
sub-issues too, so never use a parent as a queue or a group.

## Issues written for others

- One issue per whole feature, naming each person who builds a part, rather than one issue per person. Merge issues that are two sides of the same thing.
- An issue, comment or handover for a colleague to build from is exhaustive: every decision made in the grilling, with its reason. A point is left to the builder only when the project owner says so, and the issue names it as theirs.

## Milestones

- A milestone's description says what the team builds in it, what the client supplies for it, and
  who owns its design (`Design owner: <name>`).
- Every milestone has a target date, so the plan can be drawn as a chart over time.
- Milestones and their dates are created, renamed or moved only with the project owner's say:
  progress reports treat them as fixed stages, and a quiet change rewrites the plan the client was
  shown.
- **Even sizing.** A milestone's progress counts each issue equally, unless the team turns estimates
  on, which is a team-wide setting. So an issue clearly bigger than its neighbours is split.

## Labels

| Label | Where |
|---|---|
| One work type: `Coding`, `Design`, `Testing`, `Specification`, `Information gathering`, `UAT` | Every delivery issue |
| `Dependency` | Work the client owes. It sits in the milestone it blocks, so whoever follows the milestones sees why a stage is waiting, and it is assigned to the team member who chases it |
| `Optional` | Work the plan can drop |
| `decision-needed` | Someone must decide before it is built. The tracker's decision label: each open CDR has one issue carrying it |
| Triage labels (`needs-triage`, `ready-for-human` and the rest) | As `docs/agents/triage-labels.md` defines them |
| `wayfinder:map`, `wayfinder:<type>` | Map issues and their tickets only, never delivery issues |
| `delete` | To be deleted by hand |

The assignee owns the issue. No issue is unassigned.

## Status

- Backlog: not started.
- In Progress: someone is working on it.
- In Review: a pull request is open for review.
- Done: merged.
- Canceled: not going ahead.
- Duplicate: another issue covers it.

## Asks to people outside the team

- One issue per conversation batch: one person and one purpose, not one issue per question.
- Label it `ready-for-human` and assign it to the team member who owns the work; questions go through
  them.
- An ask closes only when its answer is recorded in the issue that owns the work, or when its owner
  defers it with a reason.

## Pull requests as a triage surface

**PRs as a request surface: no.** _(Set to `yes` if this repo treats external PRs as feature
requests; `/triage` reads this flag.)_

## When a skill says "publish to the issue tracker"

Create a Linear issue in the project above, in its milestone, with its work-type label.

## When a skill says "fetch the relevant ticket"

Read the issue as under Conventions, with its `comments` and `relations`.

## Wayfinding operations

Used by `/wayfinder`. A **map** is a single issue with **child** issues as tickets. The project map
sits in no milestone; a milestone map sits in its milestone.

- **Map**: one issue labelled `wayfinder:map`, holding the Destination / Notes / Decisions-so-far /
  Fog body.
- **Child ticket**: a sub-issue of the map, labelled `wayfinder:<type>` (`research` / `prototype` /
  `grilling` / `task`).
- **Blocking**: see **Blocking** under Conventions.
- **Frontier query**: read the map's `subIssues` with `limit: 50` and the fields `identifier`,
  `title`, `status`, `assignee` and `relations`. Drop any ticket that is closed, has an assignee, or
  has a `blockedBy` relation to an open issue. First in map order wins.
- **Claim**: `UpdateIssue` with `assignee` set to the id from `GetCurrentUser`, the session's first
  write.
- **Resolve**: `PostComment` with the answer, then the state `Done`, then add a context pointer under
  the map's `## Decisions so far`.
- **Review**: one comment on the milestone map holding the numbered proposed changes; the
  owner answers in one reply, and the items still disputed go under a `## For the joint session`
  heading in that reply.

## Delivery plan operations

Used by `/wayfinder` when it builds the delivery plan, and by `/to-tickets`.

- **List milestones**: `RetrieveEntities` with `{"type": "Project", "id": …}` and the field
  `milestones`.
- **Create or change a milestone**: `CreateProjectMilestone` or `UpdateProjectMilestone` with `name`,
  `description` and `targetDate`, only on the project owner's yes.
- **Put an issue in a milestone**: `UpdateIssue` with `milestone`.

## Keeping the tracker true

The tracker is the plan, so every skill that writes to it keeps it true.

- **Order is blocking links**, set when a ticket is written. A numbered list in a document is never
  the order. The next ticket in a scope (a label, a milestone, a parent issue) is its **frontier**:
  the open ticket whose blockers are all closed.
- **Lineage is links.** A ticket that is part of a larger one is its sub-issue; a ticket that came out
  of another references it. From any ticket a reader can walk to why it exists.
- **Writing a ticket checks the tickets already open.** Before publishing, search them for any the new
  ticket duplicates, overlaps or makes obsolete, and propose closing, merging or re-linking each.
- **The tracker is swept** with `/triage sweep`, which proposes closing what is done, stale or
  duplicated. Nothing closes without the maintainer's yes.
