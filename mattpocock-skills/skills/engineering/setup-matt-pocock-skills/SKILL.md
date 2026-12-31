---
name: setup-matt-pocock-skills
description: "Configure this repo for the engineering skills: set up its issue tracker, triage label vocabulary, and domain doc layout. Run once before first use of the other engineering skills."
disable-model-invocation: true
---

# Setup Matt Pocock's Skills

Scaffold the per-repo configuration that the engineering skills assume:

- **Issue tracker**: where issues live (GitHub by default; local markdown is also supported out of the box)
- **Triage labels**: the strings used for the five canonical triage roles
- **Domain docs**: where `GLOSSARY.md`, ADRs and the DDR register live, and the consumer rules for reading them

This is a prompt-driven skill, not a deterministic script. Explore, present what you found, confirm with the user, then write.

## Process

### 1. Explore

Look at the current repo to understand its starting state. Read whatever exists; don't assume:

- `git remote -v` and `.git/config`: is this a GitHub repo? Which one?
- `AGENTS.md` and `CLAUDE.md` at the repo root: does either exist? Is there already an `## Agent skills` section in either?
- `GLOSSARY.md` and `GLOSSARY-MAP.md` at the repo root, and the legacy `CONTEXT.md` / `CONTEXT-MAP.md`. If a legacy file exists and is a glossary of domain terms (not, say, the agent context file `CLAUDE.md` links to), offer to `git mv` it to its `GLOSSARY` name and rewrite those names in `docs/agents/domain.md`.
- `docs/adr/` and any `src/*/docs/adr/` directories
- `docs/agents/`: does this skill's prior output already exist?
- `.scratch/`: a sign that a local-markdown issue tracker convention is already in use
- Is the `triage` skill installed? (a `triage` skill folder alongside this one, or `triage` in your available skills.) This decides whether Section B runs at all.
- [Bounded contexts](https://martinfowler.com/bliki/BoundedContext.html), in the DDD sense. Almost every repo has just one.

### 2. Present findings and ask

Summarise what's present and what's missing. Then call the Skill tool with "grilling" and put the sections below to the user as it says: one round, a question per section that needs one.

Lead each section with the recommended answer so the user can accept it in a word. Give a one-line explainer only when the choice genuinely branches; skip the section entirely when exploration already settled it (Section B when `triage` isn't installed, Section C's layout question when there's only one bounded context; the rest of Section C always runs).

**Section A: Issue tracker.**

> Explainer: The "issue tracker" is where issues live for this repo. Skills like `to-tickets`, `triage`, and `to-spec` read from and write to it. They need to know whether to call `gh issue create`, write a markdown file under `.scratch/`, or follow some other workflow you describe. Pick the place you actually track work for this repo.

Default posture: these skills were designed for GitHub. If a `git remote` points at GitHub, propose that. If a `git remote` points at GitLab (`gitlab.com` or a self-hosted host), propose GitLab. Otherwise (or if the user prefers), offer:

- **GitHub**: issues live in the repo's GitHub Issues (uses the `gh` CLI)
- **GitLab**: issues live in the repo's GitLab Issues (uses the [`glab`](https://gitlab.com/gitlab-org/cli) CLI)
- **Local markdown**: issues live as files under `.scratch/<feature>/` in this repo (good for solo projects or repos without a remote)
- **Linear**: issues live in a Linear project, with milestones as the delivery plan (uses the Linear MCP tools). Ask for the team, project and issue key
- **Other** (Jira, etc.): ask the user to describe the workflow in one paragraph; the skill will record it as freeform prose

Record the choice in `docs/agents/issue-tracker.md`. The GitHub and GitLab templates carry a "PRs as a request surface" flag, defaulted **off**. Leave it off: a user who wants external PRs in the triage queue can flip the flag in the file later.

A GitHub or GitLab tracker needs a reachable repo. When the user picks one and no `git remote` points at that host, get the repo URL from them and wire it up (`git init` if needed, `git remote add origin <url>`) before going further. Done when `gh repo view` / `glab repo view` prints the project from inside this directory; if it can't, stop and tell the user what's missing.

**Section B: Triage label vocabulary.** Skip this section entirely if the `triage` skill isn't installed (exploration told you), since an uninstalled skill needs no labels.

If it is installed, ask exactly one question:

> Do you want to keep the default triage labels? (recommended: **yes**)

The defaults are the five canonical roles, each label string equal to its name: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. On **yes**, write them as-is. Only if the user says no, usually because their tracker already uses other names (e.g. `bug:triage` for `needs-triage`), collect the overrides so `triage` applies existing labels instead of creating duplicates.

**Section C: Domain docs.** Default to **single-context** (one `GLOSSARY.md` + `docs/adr/` + `docs/ddr/register.csv` at the repo root). This fits almost every repo; write it without asking.

Offer **multi-context** (a root `GLOSSARY-MAP.md` pointing to per-context `GLOSSARY.md` files) only when exploration found several bounded contexts. Then confirm which layout they want.

Then ask for the **project taxonomy**: the few big parts the project is built from as its people talk about them (the main screen, an admin screen, a data import, the emails it sends), each with a one-line definition. Propose a list from what exploration found and let the user cut and rename it; do not slice the product by data entity. Write it as `docs/ddr/project_taxonomy.json` beside the register ([DDR-FORMAT.md](../domain-modeling/DDR-FORMAT.md), "The project taxonomy").

If the project has a design rulebook (a `DESIGN.md` or similar values file), write its path into `docs/agents/domain.md`. Any record kept away from its default path is named there too, and never in `CLAUDE.md` or `AGENTS.md`.

Then ask whether a client signs off decisions on this project. If so, call the Skill tool with "design-decision", create `docs/cdr/register.csv` and `docs/cdr/key_dates.csv` with the header rows its CDR and key dates formats give, list both in `records.json`, and give the user the checklist in [CLIENT-PROJECT.md](./CLIENT-PROJECT.md).

If a client does and the `progress-updates` skill is installed, also ask whether the client gets a weekly progress update. On yes, list `docs/progress` in `records.json` and add `/docs/progress/updates/draft.json` to `.gitignore`: the hooks push every listed file at the end of each turn, and an unapproved draft must not reach `main`. Write nothing else for it now. The update is built from the delivery plan's milestones, so `wayfinder` offers to set it up once that plan is agreed.

Then settle **the user's name**. Every DDR says who proposed it, and the name comes from git. Run `git var GIT_AUTHOR_IDENT` and show the user the name it prints. If that is a login rather than their full name, propose `git config --global user.name "<full name>"` and run it on their yes; it also puts that name on their later commits. The name is kept on their machine and never in the repo, so tell the user that everyone else who writes records sets theirs once too.

If `docs/ddr/register.csv` already exists with different columns from the ones [DDR-FORMAT.md](../domain-modeling/DDR-FORMAT.md) lists, tell the user the check will refuse every push until it is converted, and offer to convert it: fill `proposed_by` from the author of the commit that first added each row, show the user the count of rows per name, and commit the register directly to `main` on their yes.

Then write **`docs/agents/records.json`**, which only the sync hooks read: `paths` (every record file and folder), `register` and `adrs`. Once it is on `main`, the hooks keep the records on `main` for every branch.

If `docs/adr/` already holds ADRs without the front matter the records check needs (`status`, `date`, `area`, `sub_area`, and `project_taxonomy` where a part applies; [ADR-FORMAT.md](../domain-modeling/ADR-FORMAT.md)), tell the user the check will refuse every push until they are tagged, and offer a tagging pass: one brief file, subagents each started with a fresh context window and taking a batch of ADRs, front matter only, each date taken from the commit that added the file. Run `scripts/check_records.py` once it is done, and push `records.json` only when it passes.

### 3. Confirm and edit

Show the user a draft of:

- The `## Agent skills` block to add to whichever of `CLAUDE.md` / `AGENTS.md` is being edited (see step 4 for selection rules)
- The contents of `docs/agents/issue-tracker.md`, `docs/agents/domain.md`, and `docs/agents/triage-labels.md` (the last only when `triage` is installed)

Let them edit before writing.

### 4. Write

**Pick the file to edit:**

- If `CLAUDE.md` exists, edit it.
- Else if `AGENTS.md` exists, edit it.
- If neither exists, ask the user which one to create; don't pick for them.

Never create `AGENTS.md` when `CLAUDE.md` already exists (or vice versa); always edit the one that's already there.

If an `## Agent skills` block already exists in the chosen file, update its contents in-place rather than appending a duplicate. Don't overwrite user edits to the surrounding sections.

The block:

```markdown
## Agent skills

### Issue tracker

[one-line summary of where issues are tracked]. See `docs/agents/issue-tracker.md`.

### Triage labels

[one-line summary of the label vocabulary]. See `docs/agents/triage-labels.md`.

### Domain docs

[one-line summary of layout: "single-context" or "multi-context"]. See `docs/agents/domain.md`.
```

On GitLab, end the `### Issue tracker` summary with: "Write merge request (MR) descriptions with the `pr` skill."

Include the `### Triage labels` sub-block, and write `docs/agents/triage-labels.md`, only when `triage` is installed and Section B ran. When it isn't, both are omitted.

When Section B ran on GitHub or GitLab, create each configured label the tracker lacks (`gh label create` / `glab label create`).

Then write the docs files using the seed templates in this skill folder as a starting point:

- [issue-tracker-github.md](./issue-tracker-github.md): GitHub issue tracker
- [issue-tracker-gitlab.md](./issue-tracker-gitlab.md): GitLab issue tracker
- [issue-tracker-local.md](./issue-tracker-local.md): local-markdown issue tracker
- [issue-tracker-linear.md](./issue-tracker-linear.md): Linear issue tracker, filled in with the team, project and key
- [triage-labels.md](./triage-labels.md): label mapping (only if `triage` is installed)
- [domain.md](./domain.md): domain doc consumer rules + layout

For "other" issue trackers, write `docs/agents/issue-tracker.md` from scratch using the user's description.

### 5. Done

Tell the user the setup is complete. Mention they can edit `docs/agents/*.md` directly later; re-running this skill is only necessary if they want to switch issue trackers or restart from scratch.
