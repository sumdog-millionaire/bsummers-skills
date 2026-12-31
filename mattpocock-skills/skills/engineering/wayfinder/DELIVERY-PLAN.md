# The delivery plan, milestone maps, review and check

## Roles

- **Design lead**: runs the project map and does most of the design: each milestone's shape and a
  first pass at its issues, grilled per milestone as deeply as they choose.
- **Design owner**: runs one milestone's map, refining its issues.
- **Project owner**: approves milestones and their dates. Often the design lead too.

## The delivery plan

When the project map's frontier and fog are both empty, the next session drafts the delivery plan,
following the tracker doc's milestone and label rules:

1. **Milestones**: the stages the client follows week by week, each with a target date, what the
   team builds, what the client supplies and its design owner.
2. **Interfaces**: one ADR for each contract between the parts of the product that milestones build
   (the data one passes to another), tagged `structure` / `interfaces` with the parts it connects.
   Changing one needs the design lead and every affected design owner, because the milestones on
   both sides were planned against it.
3. **Issues**: a first pass in each milestone, each in one milestone with one work-type label.
   Client-owed work sits in the milestone it blocks.
4. **CDRs**, where the project has a client decision register: a row for each decision the
   engagement already names (`raised` is `planned`, `status` is `open`), with its `decide_by` date and
   a decision issue in the milestone it blocks. Call the Skill tool with "design-decision" to write
   them, and in the same call draft a key date for each thing the client will be shown to review.

Show the whole draft and create nothing until the project owner says yes: milestones and their dates
are what the client is shown. Then close the project map.

If the project has a client decision register and the `progress-updates` skill is installed, offer to
set up the client's weekly progress update next, and on yes call the Skill tool with
"progress-updates". Its milestones come from these, so it cannot be set up sooner. The plan can
still change afterwards.

## Milestone maps

Chart one by invoking with a milestone. The map issue sits in that milestone, its destination is the
milestone's issues, and its first tickets refine the issues the project map drafted. It works inside
the interfaces, and leaves its DDRs `proposed` for review.

## Review

User invokes with "review" and a milestone map. One loop, no more, so review never turns into an
endless thread:

1. Read the milestone's issues and its `proposed` DDRs.
2. Post one comment on the map with numbered proposed changes, each with its reason.
3. The design owner answers accept or reject to each in one reply, and puts any still disputed under
   `## For the joint session`.

DDRs stay `proposed` until the team's joint session; then the design lead marks them `accepted`, with
the session's date.

## Check

Run it at the start of a session once two or more milestone maps exist, because contradictions only
show across maps; the user can also invoke it with "check". Start a subagent with a fresh context
window to read every interface ADR and every DDR touching the parts in play, from all milestones, and
report contradictions, work done twice and interface breaches. It changes nothing; each finding goes
to the user, and a broken interface to the design lead.
