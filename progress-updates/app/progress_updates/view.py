"""Shape a progress folder into the data one page renders.

The internal page shows the draft if there is one and keeps Linear links, override reasons, the names
of our own people and the CDRs' tracker issues and DDR ids. The client page shows the latest published
update only, and those fields are never added to it, so they cannot leak through the page's embedded
data. Either page also holds every earlier published update as it stood, so one link shows this week
and any week before it. The one-page version is the client page's Milestones page and nothing else.

The page's words differ from the plan's keys: a plan's task is a "milestone" to the reader, and a plan's
milestone is a "release".
"""

from __future__ import annotations

import json
from datetime import date, timedelta
from typing import Any, Literal

from .folder import ProgressFolder
from .history import Snapshot, moved
from .model import DataError, cdr_chains, cdr_ddrs

Audience = Literal["internal", "client"]
_DUE_SOON_DAYS = 14
_CHANGED_KEYS = ("completed", "started", "blocked", "unblocked", "added")
_BRIEF_KEYS = ("preview", "audience", "project", "update", "figures", "groups", "blockers", "risks", "questions", "answered")


def build_view(folder: ProgressFolder, audience: Audience) -> dict[str, Any]:
    internal = audience == "internal"
    # The client page needs only published updates, so an unfinished draft never blocks it.
    folder.check(include_draft=internal)
    updates = folder.publications()
    draft = folder.draft() if internal else None
    if draft is not None:
        updates.append(("draft", draft))
    if not updates:
        raise DataError(["there is no published update yet"])
    snapshots = [(pid, update, folder.snapshot(update)) for pid, update in updates]
    project = folder.project()
    view = _view(project, snapshots, internal)
    # Each earlier update as it stood. Its history is the tail of this one's, so it is not repeated.
    past = {snapshots[at - 1][0]: _view(project, snapshots[:at], internal) for at in range(1, len(snapshots))}
    for earlier in past.values():
        del earlier["history"]
    return view | {"past": past}


def brief_view(view: dict[str, Any]) -> dict[str, Any]:
    """The Milestones page's own data: no past weeks, no Gantt and no list of decisions."""
    return {"page": "brief"} | {key: view[key] for key in _BRIEF_KEYS}


def _view(project: dict[str, Any], snapshots: list[tuple[str, dict[str, Any], Snapshot]],
          internal: bool) -> dict[str, Any]:
    """One update's page data: the last of `snapshots`, with the updates before it as its history."""
    _, current, now = snapshots[-1]
    previous, previous_as_of = _previous(snapshots[:-1], current)
    changed = _changed(moved(previous, now)) if previous else {}

    # A published update keeps the name and dates it was published with; only the addresses are today's.
    if current["state"] == "published":
        project = project | current["project"]
    as_of = date.fromisoformat(current["as_of"])
    start, end = date.fromisoformat(project["start"]), date.fromisoformat(project["end"])
    # Left out by a project that is not tracked in Linear, whose plan then names no issues to link.
    workspace = project.get("linear_workspace_url", "").rstrip("/")
    task_names = {t["id"]: t["name"] for g in now.plan["groups"] for t in g["tasks"]}
    # A decision names the milestone it holds up in words, so it is matched to the plan by that name.
    task_ids_by_name = {name: task_id for task_id, name in task_names.items()}

    def source(item_id: str) -> dict[str, Any] | None:
        if not internal:
            return None
        resolved = now.statuses[item_id]
        if "override" in resolved:
            override = resolved["override"]
            return {"override": {"reason": override["reason"], "since": override["since"]}}
        if "issues" in resolved:
            return {"issues": [{"id": i["id"], "state": i["state"], "url": f"{workspace}/issue/{i['id']}"}
                               for i in resolved["issues"]]}
        return None

    def about(item: dict[str, Any]) -> dict[str, str | None]:
        """The milestone a risk or a question belongs to."""
        return {"task_id": item.get("task"), "task": task_names[item["task"]] if "task" in item else None}

    deliverables = []
    # Undated deliverables ("no date agreed") come after every dated one.
    for item in sorted(now.plan["deliverables"], key=lambda d: (d["due"] is None, d["due"] or "")):
        status = now.statuses[item["id"]]["status"]
        deliverables.append({
            "id": item["id"], "name": item["name"], "from": item["from"],
            "owner": item.get("owner") if internal or item["from"] == "client" else None,
            "due": item["due"], "when": item.get("when"), "status": status,
            # Only what the client owes is marked past its date; our own dates are shown and never labelled.
            "overdue": (item["from"] == "client" and status != "completed" and item["due"] is not None
                        and date.fromisoformat(item["due"]) < as_of),
            "task_id": item.get("task"), "task": task_names[item["task"]] if "task" in item else None,
            "changed": changed.get(item["id"]), "source": source(item["id"]),
        })
    actions = [d for d in deliverables if d["from"] == "client"]

    records = current["records"]

    def cdr_view(row: dict[str, str]) -> dict[str, Any]:
        deciders, decided_by = json.loads(row["deciders"]), json.loads(row["decided_by"])
        agreed = {_name(person["name"]) for person in deciders}
        decide_by = row["decide_by"] or None
        found = {
            "id": row["id"], "status": row["status"], "raised": row["raised"], "subject": row["subject"],
            "question": row["question"], "options": _lines(row["options"]),
            "recommendation": row["recommendation"] or None, "deciders": deciders, "decide_by": decide_by,
            "decision": row["decision"] or None, "rationale": row["rationale"] or None,
            "decided": row["decided"] or None, "decided_by": decided_by, "evidence": row["evidence"] or None,
            "milestone": row["milestone"] or None, "task_id": task_ids_by_name.get(row["milestone"]),
            "outside_deciders": [p["name"] for p in decided_by if _name(p["name"]) not in agreed],
            "overdue": row["status"] == "open" and decide_by is not None and decide_by < as_of.isoformat(),
        }
        if internal:
            found |= {"built": _built(row, records["ddr_built"]), "tracker_issue": row["tracker_issue"] or None,
                      "ddrs": cdr_ddrs(row)}
        return found

    # A question replaced before any update showed it was never put to the client, so only the team sees it.
    shown_before = {row["id"] for _, update, _ in snapshots[:-1] for row in update["records"]["cdrs"]
                    if row["status"] != "superseded"}
    chains: list[dict[str, Any]] = [{
        "current": cdr_view(chain[-1]),
        "history": [cdr_view(row) for row in chain[:-1] if internal or row["decision"] or row["id"] in shown_before],
    } for chain in cdr_chains(records["cdrs"])]
    # Open decisions by the date they are due, undated last; then decided ones, latest first.
    cdrs = sorted((ch for ch in chains if ch["current"]["status"] == "open"),
                  key=lambda ch: (ch["current"]["decide_by"] is None, ch["current"]["decide_by"] or ""))
    open_decisions = [chain["current"] for chain in cdrs]
    cdrs += sorted((ch for ch in chains if ch["current"]["status"] == "decided"),
                   key=lambda ch: ch["current"]["decided"], reverse=True)
    decisions = [chain["current"] for chain in cdrs]

    def client_steps(task_id: str) -> list[dict[str, Any]]:
        """What the client does or decides for one milestone, still to do first, each by its date."""
        found = [{"kind": "action", "id": d["id"], "name": d["name"], "date": d["due"], "when": d["when"],
                  "status": d["status"], "late": d["overdue"]} for d in actions if d["task_id"] == task_id]
        found += [{"kind": "decision", "id": d["id"], "name": d["subject"], "date": d["decide_by"], "when": None,
                   "status": "completed" if d["status"] == "decided" else "not_started", "late": d["overdue"]}
                  for d in decisions if d["task_id"] == task_id]
        return sorted(found, key=lambda s: (s["status"] == "completed", s["date"] is None, s["date"] or ""))

    groups: list[dict[str, Any]] = []
    for group in now.plan["groups"]:
        tasks: list[dict[str, Any]] = [{
            "id": task["id"], "name": task["name"], "summary": task.get("summary"),
            "start": task["start"], "end": task["end"], "week": _monday(task["end"]),
            "status": now.statuses[task["id"]]["status"],
            # Shown so the client can plan for it, and left out of every count, since it may never be built.
            "possible": "possible" in task,
            "changed": changed.get(task["id"]), "source": source(task["id"]),
            "subtasks": [{
                "id": s["id"], "name": s["name"], "status": now.statuses[s["id"]]["status"],
                "changed": changed.get(s["id"]), "source": source(s["id"]),
            } for s in task["subtasks"]],
            "client_steps": client_steps(task["id"]),
            "handed_over": [{key: d[key] for key in ("name", "due", "when", "status")}
                            for d in deliverables if d["from"] == "unity" and d["task_id"] == task["id"]],
        } for task in group["tasks"]]
        firm = [task for task in tasks if not task["possible"]]
        groups.append({
            "id": group["id"], "name": group["name"], "summary": group.get("summary"),
            "status": _phase_status([task["status"] for task in firm]),
            "start": min(task["start"] for task in firm), "end": max(task["end"] for task in firm),
            "done": sum(task["status"] == "completed" for task in firm), "total": len(firm), "tasks": tasks,
        })

    releases: list[dict[str, Any]] = [{
        "id": m["id"], "name": m["name"], "detail": m.get("detail"), "icon": m.get("icon"), "date": m["date"],
        "when": m.get("when"), "status": now.statuses[m["id"]]["status"], "group_id": _row_for(m["date"], groups),
    } for m in sorted(now.plan["milestones"], key=lambda m: m["date"])]

    # Named people's time away is for the team to plan around, so the client page has none of it.
    leave = [entry | {"clashes": _clashes(entry, records["key_dates"], open_decisions, releases)}
             for entry in sorted(current["leave"], key=lambda e: e["start"])] if internal else []

    # The chart spans the engagement and everything drawn on it.
    drawn = [project["start"], project["end"], current["as_of"]]
    drawn += [d["due"] for d in actions if d["due"]] + [d["decide_by"] for d in open_decisions if d["decide_by"]]
    drawn += [entry[key] for entry in leave for key in ("start", "end")]

    firm_tasks = [task for group in groups for task in group["tasks"] if not task["possible"]]
    view: dict[str, Any] = {
        "page": "full", "preview": False,
        "audience": "internal" if internal else "client",
        "project": {"name": project["name"], "client": project["client"],
                    "start": project["start"], "end": project["end"]},
        "update": {
            "state": current["state"], "as_of": current["as_of"],
            "generated_at": current["generated_at"], "published_at": current["published_at"],
            "compared_to": previous_as_of,
            # Weeks of the engagement, counted from its first day, as the client was told the length.
            "week": (as_of - start).days // 7 + 1, "weeks": (end - start).days // 7 + 1,
        },
        "figures": {
            "done": sum(task["status"] == "completed" for task in firm_tasks), "total": len(firm_tasks),
            "in_progress": sum(task["status"] == "in_progress" for task in firm_tasks),
            "next_release": next((r for r in releases if r["status"] != "completed" and r["date"] >= current["as_of"]), None),
            "last_release": releases[-1] if releases else None,
            "decisions": _still_open([d["decide_by"] for d in open_decisions], as_of),
            "actions": _still_open([d["due"] for d in actions if d["status"] != "completed"], as_of),
        },
        "grid": {"start": _monday(min(drawn)), "end": (date.fromisoformat(_monday(max(drawn))) + timedelta(days=6)).isoformat()},
        "groups": groups,
        "releases": releases,
        "actions": actions,
        "cdrs": cdrs,
        "leave": leave,
        "blockers": [{
            "id": b["id"], "summary": b["summary"], "side": b["side"],
            "owner": b.get("owner") if internal or b["side"] != "unity" else None, "since": b.get("since"),
            "holds_up": [{"id": task_id, "name": task_names[task_id]} for task_id in b.get("holds_up", [])],
            "why_it_matters": b.get("why_it_matters"), "deliverable": b.get("deliverable"),
        } for b in current["blockers"]],
        "risks": [{key: r[key] for key in ("id", "summary", "impact", "mitigation")}
                  | {"owner": r["owner"] if internal else None} | about(r) for r in current["risks"]],
        "questions": [{"id": q["id"], "question": q["question"], "answer_owner": q.get("answer_owner"),
                       "unlocks": q.get("unlocks")} | about(q) for q in current["questions"] if "answer" not in q],
        # Every answer so far, latest week first, each kept in the update it was given in.
        "answered": [{"as_of": update["as_of"], "questions": answers} for _, update, _ in reversed(snapshots)
                     if (answers := [{"question": q["question"], "answer": q["answer"]} for q in update["questions"] if "answer" in q])],
        "history": [{"id": pid, "state": update["state"], "as_of": update["as_of"], "published_at": update["published_at"],
                     "headline": update["headline"], "changes": update["changes"]} for pid, update, _ in reversed(snapshots)],
    }
    if internal:
        view["project"]["linear_project_url"] = project.get("linear_project_url")
    return view


def _still_open(dates: list[str | None], as_of: date) -> dict[str, Any]:
    """How many are open, past their date, and due within two weeks of the update; and if none is due, which come next."""
    today, until = as_of.isoformat(), (as_of + timedelta(days=_DUE_SOON_DAYS)).isoformat()
    dated = sorted(day for day in dates if day)
    soon, later = [day for day in dated if today <= day <= until], [day for day in dated if day > until]
    return {"open": len(dates), "late": sum(day < today for day in dated), "soon": len(soon), "until": until,
            "next": {"date": later[0], "count": later.count(later[0])} if later and not soon else None}


def _row_for(day: str, groups: list[dict[str, Any]]) -> str:
    """The phase whose row on the Gantt a release sits on: the first to end on or after its day, or the last of all."""
    after = [group for group in groups if group["end"] >= day]
    return min(after, key=lambda g: g["end"])["id"] if after else max(groups, key=lambda g: g["end"])["id"]


def _clashes(entry: dict[str, str], key_dates: list[dict[str, str]], open_decisions: list[dict[str, Any]],
             releases: list[dict[str, Any]]) -> list[dict[str, str]]:
    """Reviews and open decisions that fall while this person is away, and for our team, deliveries and releases."""
    name = _name(entry["name"])
    # A review already done cannot clash with anyone's leave.
    found = [{"kind": "key_date", "id": k["id"], "text": f"Review of {k['deliverable']}"} for k in key_dates
             if k["status"] != "reviewed" and k["deliver_on"] <= entry["end"] and entry["start"] <= (k["review_by"] or k["deliver_on"])
             and name in {_name(p["name"]) for p in json.loads(k["reviewers"])}]
    found += [{"kind": "decision", "id": d["id"], "text": f"Decision due: {d['subject']}"} for d in open_decisions
              if d["decide_by"] and entry["start"] <= d["decide_by"] <= entry["end"]
              and name in {_name(p["name"]) for p in d["deciders"]}]
    if entry["side"] == "unity":
        # Only what is still to be delivered or reached can clash, as with reviews above.
        found += [{"kind": "key_date", "id": k["id"], "text": f"Delivery of {k['deliverable']}"} for k in key_dates
                  if k["status"] == "planned" and entry["start"] <= k["deliver_on"] <= entry["end"]]
        found += [{"kind": "release", "id": r["id"], "text": f"Release: {r['name']}"} for r in releases
                  if r["status"] != "completed" and entry["start"] <= r["date"] <= entry["end"]]
    return found


def _phase_status(milestones: list[str]) -> str:
    """A phase is complete when every milestone is, blocked when any is, and in progress once any has started."""
    if all(status == "completed" for status in milestones):
        return "completed"
    if "blocked" in milestones:
        return "blocked"
    return "in_progress" if any(status != "not_started" for status in milestones) else "not_started"


def _previous(snapshots: list[tuple[str, dict[str, Any], Snapshot]],
              current: dict[str, Any]) -> tuple[Snapshot | None, str | None]:
    """The update this one is compared with, and its as-of date for "since <date>" wording."""
    compared = current["compared_to"]
    if compared is None:
        return None, None
    for pid, update, snap in snapshots:
        if pid == compared["id"]:
            return snap, update["as_of"]
    raise DataError([f"compared_to names {compared['id']}, which is not in updates/published"])


def _changed(moves: dict[str, list[dict[str, Any]]]) -> dict[str, str]:
    """What happened to each item since the last update: the first of _CHANGED_KEYS that holds it."""
    return {item["id"]: key for key in reversed(_CHANGED_KEYS) for item in moves[key]}


def _monday(day: str) -> str:
    """The Monday of a day's week, as "w/c" gives it."""
    found = date.fromisoformat(day)
    return (found - timedelta(days=found.weekday())).isoformat()


def _lines(text: str) -> list[str]:
    """A register cell that holds one option a line, without any bullet typed before it."""
    return [line.strip().lstrip("-*•").strip() for line in text.splitlines() if line.strip()]


def _name(value: str) -> str:
    """A person's name as compared: trimmed and case-folded."""
    return value.strip().casefold()


def _built(row: dict[str, str], ddr_built: dict[str, str] | None) -> str | None:
    """How far a decided CDR is built in production, from every DDR it names; null until decided.

    "untracked" when the registers do not say: no DDR register, no DDRs named, or one of them lost from
    it. The page never claims "built" or "not yet" on part of the evidence.
    """
    if row["status"] != "decided":
        return None
    named = cdr_ddrs(row)
    if not named or ddr_built is None or any(ddr_id not in ddr_built for ddr_id in named):
        return "untracked"
    states = [ddr_built[ddr_id] for ddr_id in named]
    if all(state == "yes" for state in states):
        return "yes"
    if any(state in ("yes", "partial") for state in states):
        return "partly"
    return "not_yet"
