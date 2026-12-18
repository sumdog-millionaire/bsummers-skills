---
"mattpocock-skills": minor
---

Add client decision records and a delivery plan that wayfinder builds on the tracker.

- **CDRs.** A CDR (client decision record) is one row in `docs/cdr/register.csv` for a decision the client owns. It is written when the need is known, its deciders are agreed before it can be decided, and it is never rewritten: a change, a moved date included, is a new row that supersedes it, and the old row stays as history. `domain-modeling` gains `CDR-FORMAT.md`; `design-decision` writes CDRs; `setup-matt-pocock-skills` asks whether a client signs off decisions and creates the register.
- **A Linear tracker template.** `setup-matt-pocock-skills` offers Linear with its own template: milestones as stages with target dates and a design owner, changed only with the project owner's say; issues evenly sized, each in one milestone with one work-type label; client-owed work in the milestone it blocks; and delivery plan operations.
- **Wayfinder ends in the delivery plan**, set out in its new `DELIVERY-PLAN.md`. A project map, run by the design lead, ends by drafting milestones, interface ADRs, a first pass of issues and the planned CDRs, created only on the project owner's yes. A milestone map, one per milestone, refines that milestone's issues. Two new modes: `review` (one comment of numbered changes, one reply, disputes to a joint session) and `check` (a subagent that finds contradictions, duplicated work and broken interfaces across milestones, run first in every session once two milestone maps exist).
- **No `ready-for-agent` from the spec flow.** `to-spec` and `to-tickets` no longer apply it: blocking links and `implement`'s grilling decide what runs next. `to-tickets` puts each ticket in its milestone with a work-type label, and splits a ticket clearly bigger than its neighbours.
