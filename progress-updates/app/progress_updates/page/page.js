(() => {
  "use strict";

  const latest = JSON.parse(document.getElementById("progress-data").textContent);
  const app = document.getElementById("app");
  // Unity OS and Folio show the page in a frame that blocks printing, so there the PDF button says to open it full screen first.
  const framed = window.parent !== window;

  // --- Text helpers --------------------------------------------------------------------------

  const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  // A date written in a sentence never breaks between its day and its month.
  const DATE_IN_WORDS = /\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/g;
  // Optional fields arrive as null and print as nothing; a missing field is a bug, so it throws.
  const esc = (value) => {
    if (value === undefined) throw new Error("A value the page needs is missing from its data.");
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ESCAPES[ch]).replace(DATE_IN_WORDS, "$1\u00a0$2");
  };
  const DAY = 86400000;
  const toDay = (iso) => Date.parse(`${iso}T00:00:00Z`);
  const format = (iso, options) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(new Date(toDay(iso)));
  const longDate = (iso) => format(iso, { day: "numeric", month: "long", year: "numeric" });
  const midDate = (iso) => format(iso, { day: "numeric", month: "short", year: "numeric" });
  const shortDate = (iso) => format(iso, { day: "numeric", month: "short" });
  const clock = (stamp) => new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit" }).format(new Date(stamp));
  const num = (text) => `<span class="num">${text}</span>`;
  const span = (start, end) => num(`${shortDate(start)} to ${shortDate(end)}`);
  const people = (list) => list.map((p) => `${esc(p.name)}${p.role ? ` <span class="quiet">(${esc(p.role)})</span>` : ""}`).join(", ");
  const names = (list) => esc(list.map((p) => p.name).join(", "));
  const unseen = (words) => `<span class="unseen">${words}</span>`;

  // --- Icons: one line weight, one family ------------------------------------------------------

  const line = (path, name = "") => `<svg class="icon ${name}" viewBox="0 0 20 20" aria-hidden="true"><path d="${path}"/></svg>`;
  const caret = line("M7 4l6 6-6 6", "caret");
  const arrow = line("M4 10h12 M11 5l5 5-5 5", "arrow");
  const cross = line("M5 5l10 10 M15 5L5 15");
  const filterIcon = line("M3 5h14 M6 10h8 M8.500 15h3");
  const personIcon = line("M10 9.500a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600z M3.800 17c0-3.400 2.700-5.300 6.200-5.300s6.200 1.900 6.200 5.300");
  const blockerIcon = line("M10 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16z M6.200 10h7.600", "blocker-icon");
  const riskIcon = line("M10 2.600L18.200 17H1.800z M10 8v4 M10 14.300v.1", "risk-icon");
  const questionIcon = line("M10 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16z M7.700 7.800a2.400 2.400 0 1 1 3.500 2.100c-.8.4-1.200.9-1.200 1.700 M10 14.200v.1", "question-icon");
  // One drawing for each icon a release may name in the plan (ICONS in model.py), and a flag for one that names none.
  const RELEASE_ICONS = {
    flag: "M5 18V3 M5 3.500h10l-2.400 3.600L15 10.700H5",
    chat: "M3 4h14v9H9l-4 3.500V13H3z",
    robot: "M4 8h12v8H4z M10 8V4.500 M10 3.200v.1 M7.500 11.400v1.200 M12.500 11.400v1.200 M2 11v2.500 M18 11v2.500",
    target: "M10 2.500a7.500 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15z M10 6.300a3.700 3.700 0 1 0 0 7.400 3.700 3.700 0 0 0 0-7.400z M10 9.900v.2",
    people: "M7.500 9.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M2.500 16.500c0-3 2.200-4.700 5-4.700s5 1.700 5 4.700 M13.200 4a2.800 2.800 0 0 1 0 5.400 M14.500 12.100c1.900.5 3 2 3 4.400",
    screen: "M2.500 4h15v10h-15z M7 17h6 M10 14v3",
    data: "M4 5c0-1.300 2.700-2.300 6-2.300s6 1 6 2.300-2.700 2.300-6 2.300S4 6.300 4 5z M4 5v10c0 1.300 2.700 2.300 6 2.300s6-1 6-2.300V5 M4 10c0 1.300 2.700 2.300 6 2.300s6-1 6-2.300",
    microphone: "M10 2.500A2.500 2.500 0 0 0 7.500 5v4a2.500 2.500 0 0 0 5 0V5A2.500 2.500 0 0 0 10 2.500z M5 9a5 5 0 0 0 10 0 M10 14v3.500",
    shield: "M10 2.500L16.500 5v4.500c0 4-2.800 6.800-6.500 8-3.700-1.200-6.500-4-6.500-8V5z",
    key: "M12.500 3a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z M9.300 10.700L3 17 M5.500 14.500l2 2",
  };

  const STATUS = { not_started: "Not started", in_progress: "In progress", completed: "Complete", blocked: "Blocked" };
  const SHAPE = {
    completed: `<circle cx="8" cy="8" r="8" fill="currentColor"/><path d="M4.600 8.300l2.200 2.200 4.600-4.800" fill="none" stroke="#fff" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>`,
    in_progress: `<circle cx="8" cy="8" r="6.900" fill="none" stroke="currentColor" stroke-width="1.800"/><path d="M8 1.100a6.900 6.900 0 0 1 0 13.800z" fill="currentColor"/>`,
    not_started: `<circle cx="8" cy="8" r="6.900" fill="none" stroke="currentColor" stroke-width="1.600"/>`,
    blocked: `<circle cx="8" cy="8" r="8" fill="currentColor"/><path d="M4.600 8h6.800" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>`,
  };
  const mark = (status) => `<svg class="mark" data-status="${esc(status)}" viewBox="0 0 16 16" aria-hidden="true">${SHAPE[status]}</svg>`;
  const state = (status, words = STATUS[status]) => `<span class="state" data-status="${esc(status)}">${mark(status)}${words}</span>`;
  const NOBODY = "To be agreed";
  const NO_DATE = "No date set";
  // Only what the client owes says that its date has passed, and in the calm colour of a request.
  const dueWords = (item) => (item.when ? esc(item.when) : item.date ? num(shortDate(item.date)) : NO_DATE);
  const wasDue = (item) => `<span class="tag">Was due ${dueWords(item)}</span>`;

  // A printed sheet is 190mm high inside its margins. The header, figures and headings take the first rem of it.
  const SHEET = 190 * 96 / 25.4;
  const ABOVE_BOARD = 17;
  const ROW = 4.6; // rem: a two-line name with its date
  const LARGEST_LETTER = 12.5; // px: any larger and long names take three lines
  const SMALLEST_FOR_BAR = 11; // px: a bar that would need smaller letters gets a second sheet

  // --- One update on the page ----------------------------------------------------------------

  // Opening an earlier update draws the page again from that update's own data; this ends the last drawing's listeners.
  let drawn = new AbortController();
  // The address as [past week or null, page, what it points to]. The one-page version has no past weeks.
  function whereTo() {
    const parts = decodeURIComponent(location.hash.slice(1)).split("/");
    return latest.past?.[parts[0]] ? parts : [null, ...parts];
  }

  function drawWeek(id) {
    draw(id ? { ...latest.past[id], history: latest.history.slice(latest.history.findIndex((entry) => entry.id === id)) } : latest, id);
  }

  function draw(data, pastId) {
    drawn.abort();
    drawn = new AbortController();
    const listen = (target, type, handler) => target.addEventListener(type, handler, { signal: drawn.signal });
    // The one-page version is the Milestones page on its own, built from data that holds nothing else.
    const full = data.page === "full";
    const { project, update, figures, groups, blockers, risks, questions, answered } = data;
    const internal = data.audience === "internal";
    const client = esc(project.client);
    const clients = `${client}${client.endsWith("s") ? "'" : "'s"}`;
    const tasks = groups.flatMap((group) => group.tasks);
    // A past week's addresses begin with that week, so a link, a new tab and Back all stay in it.
    const address = (page, target) => `#${pastId ? `${pastId}/` : ""}${page}${target ? `/${esc(target)}` : ""}`;
    const link = (page, target, words, more = "") => `<a href="${address(page, target)}" ${more}>${words}</a>`;
    const toMilestone = (item, more) => link("milestones", item.id, `<span>${esc(item.name)}</span>${arrow}`, `class="to-milestone" ${more ?? ""}`);

    // --- The bar on top: five figures, each leading to its own detail ------------------------------

    const ring = `<svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="${(figures.done / figures.total) * 100} 100"/></svg>`;
    // What is past its date, then what is due within two weeks of the update, or the next date when nothing is.
    function dueSoon({ open, late, soon, until, next }) {
      if (!open) return "";
      const words = [late && `${late} past ${late === 1 ? "its" : "their"} date`, soon ? `${soon} due by ${num(shortDate(until))}` : next && `next ${next.count} due ${num(shortDate(next.date))}`].filter(Boolean).join(", ");
      return words ? words.replace(/^n/, "N") : NO_DATE;
    }
    function topBar() {
      const { next_release: next, last_release: last, decisions, actions } = figures;
      const release = next ?? last;
      const figure = (page, target, name, value, note, more = "") => {
        const words = `${more}<span class="figure-words"><span>${name}</span><b>${value}</b><small>${note}</small></span>`;
        return full || page === "milestones" ? link(page, target, words, `class="figure"`) : `<span class="figure">${words}</span>`;
      };
      return `<div class="card top-bar">${[
        figure("milestones", "in-progress", "Milestones complete", `${figures.done} of ${figures.total}`, `${figures.in_progress} in progress`, ring),
        figure("gantt", "", "Project week", `${update.week} of ${update.weeks}`, `Handover ${num(shortDate(project.end))}`),
        release ? figure("gantt", `release-${release.id}`, next ? "Next release" : "Last release", esc(release.detail ?? release.name), release.when ? esc(release.when) : num(shortDate(release.date))) : "",
        figure("decisions", "open", "Decisions to make", decisions.open ? `${decisions.open} open` : "None open", dueSoon(decisions)),
        figure("decisions", "actions", "Actions to complete", actions.open ? `${actions.open} open` : "None open", dueSoon(actions)),
      ].join("")}</div>`;
    }

    // --- Milestones: a box each, in its phase, opening where it stands ------------------------------

    // What happened to a milestone or a step since the last update.
    const CHANGED = { completed: "Done", started: "Started", blocked: "Blocked", unblocked: "Unblocked", added: "Added" };
    const changedSince = (item) => (item.changed ? `<small>${CHANGED[item.changed]} since ${num(shortDate(update.compared_to))}</small>` : "");
    const holding = (taskId) => blockers.filter((b) => b.holds_up.some((task) => task.id === taskId));
    const isDone = (item) => item.status === "completed";
    // Which kinds the right-hand bar shows. Every week opens with all of them, so a choice made on one never hides another's.
    const showing = { blocker: true, risk: true, question: true };
    // The key above each page explains "Blocked" only in a week that has some.
    const statuses = ["completed", "in_progress", "not_started", ...(tasks.some((task) => task.status === "blocked") ? ["blocked"] : [])];

    const sources = (source) => {
      if (!internal || !source) return "";
      if (source.override) return `<p class="sources">Set by the team on ${num(shortDate(source.override.since))}: ${esc(source.override.reason)}</p>`;
      return `<p class="sources">${source.issues.map((issue) => `<a href="${esc(issue.url)}" target="_blank" rel="noopener" title="${esc(issue.state)} in Linear">${esc(issue.id)}</a>`).join(" ")}</p>`;
    };

    const stepList = (part, title, steps, each) => (steps.length ? `<section class="${part}"><h4>${title}<span>${steps.filter(isDone).length} of ${steps.length} done</span></h4><ul class="steps">${steps.map((step) => `<li>${mark(step.status)}${each(step)}</li>`).join("")}</ul></section>` : "");
    const ourStep = (step) => `<span>${esc(step.name)}${unseen(`, ${STATUS[step.status]}`)}${changedSince(step)}${sources(step.source)}</span>`;
    function clientStep(step) {
      const kind = step.kind === "action" ? "Action" : "Decision";
      const words = `<span>${esc(step.name)}${unseen(`, ${STATUS[step.status]}`)}</span><small><b class="kind" data-kind="${step.kind}">${kind}</b>${isDone(step) ? "" : step.late ? wasDue(step) : `<span class="by">${dueWords(step)}</span>`}</small>`;
      return full ? link("decisions", step.id, words, `class="ask"`) : `<span class="ask">${words}</span>`;
    }

    function boxBody(task) {
      return `<div class="about">${task.summary ? `<p>${esc(task.summary)}</p>` : ""}${sources(task.source)}${changedSince(task)}
        ${holding(task.id).map((b) => `<p class="in-the-way">${blockerIcon}<span>${esc(b.summary)}</span></p>`).join("")}</div>
        ${stepList("ours", "Our steps", task.subtasks, ourStep)}${stepList("theirs", `${clients} steps`, task.client_steps, clientStep)}
        ${task.handed_over.length ? `<section class="handed"><h4>What we hand over</h4><ul class="steps">${task.handed_over.map((d) => `<li>${mark(d.status)}<span>${esc(d.name)}<small>${dueWords({ when: d.when, date: d.due })}</small></span></li>`).join("")}</ul></section>` : ""}`;
    }

    function box(task) {
      const needed = task.client_steps.filter((step) => !isDone(step)).length;
      const when = isDone(task) ? "Complete" : task.possible ? "If time allows, not counted" : `Due w/c ${num(shortDate(task.week))}`;
      return `<li class="box" id="box-${esc(task.id)}" data-status="${task.possible ? "possible" : task.status}"><h3><button type="button" data-box="${esc(task.id)}" aria-expanded="false" aria-controls="steps-${esc(task.id)}">
          ${mark(task.status)}<span class="box-name">${esc(task.name)}${unseen(`, ${STATUS[task.status]}`)}</span>${caret}
          <span class="box-foot"><span>${when}</span>${task.status !== "blocked" && holding(task.id).length ? `<span class="held" title="A blocker holds this up">${blockerIcon}${unseen("A blocker holds this up")}</span>` : ""}${needed ? `<span class="needs">${personIcon}${needed}${unseen(` needed from ${client}`)}</span>` : ""}</span></button></h3>
        <div class="box-body" id="steps-${esc(task.id)}" hidden>${boxBody(task)}</div></li>`;
    }

    const linesOf = (group) => Math.ceil(group.tasks.length / 3);
    const board = () => `<div class="board" style="--rows:${groups.map((group) => `${linesOf(group)}fr`).join(" ")};--lines:${groups.reduce((sum, group) => sum + linesOf(group), 0)}">${groups.map((group) =>
      `<section class="phase" data-phase="${esc(group.id)}"><div class="phase-name"><h2><button type="button" data-open-phase aria-expanded="false"><span>${esc(group.name)}${unseen(", open or close its milestones")}</span>${caret}</button></h2><p>${group.done} of ${group.total} done</p>${group.summary ? `<p class="phase-summary" hidden>${esc(group.summary)}</p>` : ""}</div>
        <ul class="boxes">${group.tasks.map(box).join("")}</ul></section>`).join("")}</div>`;

    // --- The right-hand bar: blockers, risks and questions ------------------------------------------

    const SIDES = { client: `With ${client}`, unity: "With Unity", third_party: "Outside both teams" };
    const blockerItem = (b) => `<li><p class="said">${esc(b.summary)}</p>${b.holds_up.map((task) => toMilestone(task)).join("")}
      <details><summary>More</summary><p>${[SIDES[b.side], esc(b.owner), b.since && `since ${num(shortDate(b.since))}`].filter(Boolean).join(", ")}</p>${b.why_it_matters ? `<p>${esc(b.why_it_matters)}</p>` : ""}</details></li>`;
    const riskItem = (r) => `<li><p class="said">${esc(r.summary)}</p>${r.task_id ? toMilestone({ id: r.task_id, name: r.task }) : ""}
      <details><summary>What it means, and our plan</summary><p>${esc(r.impact)}</p><p><b>What we are doing:</b> ${esc(r.mitigation)}</p>${internal ? `<p class="quiet">Owner: ${esc(r.owner)}</p>` : ""}</details></li>`;
    // Questions about one milestone stand together under its name; any about none come last.
    function questionItems() {
      const about = [...new Set(questions.map((q) => q.task_id))].sort((a, b) => tasks.findIndex((t) => t.id === a) - tasks.findIndex((t) => t.id === b));
      return [...about.filter(Boolean), ...about.filter((id) => !id)].map((id) => {
        const asked = questions.filter((q) => q.task_id === id);
        return `<li>${id ? toMilestone({ id, name: asked[0].task }) : ""}<ul class="asked">${asked.map((q) => `<li>${esc(q.question)}${q.answer_owner || q.unlocks ? `<small>${[esc(q.answer_owner), q.unlocks && `Affects: ${esc(q.unlocks)}`].filter(Boolean).join(". ")}</small>` : ""}</li>`).join("")}</ul></li>`;
      }).join("");
    }
    const answers = answered.reduce((sum, week) => sum + week.questions.length, 0);
    const KINDS = [
      ["blocker", "Blockers", blockerIcon, blockers.length, blockers.map(blockerItem).join("")],
      ["risk", "Risks", riskIcon, risks.length, risks.map(riskItem).join("")],
      ["question", `Questions for ${client}`, questionIcon, questions.length, questionItems()],
    ];
    function sideBar() {
      return `<aside class="card side" aria-label="Blockers, risks and questions"><div class="side-head"><h2>Blockers, risks and questions</h2>
          <button type="button" class="button" data-filter-side aria-expanded="false" aria-controls="side-filter">${filterIcon}<span data-filter-words></span></button>
          <div class="side-filter" id="side-filter" role="group" aria-label="Show" hidden>${KINDS.map(([kind, name, , count]) => `<label><input type="checkbox" data-show="${kind}">${kind === "question" ? "Questions" : name} (${count})</label>`).join("")}</div></div>
        ${KINDS.map(([kind, name, icon, count, items]) => `<section data-kind="${kind}"><h3>${count ? icon : mark("completed")}${count ? `${name}${count > 1 ? ` (${count})` : ""}` : `No ${kind === "question" ? "open questions" : name.toLowerCase()}`}</h3>${count ? `<ul>${items}</ul>` : ""}</section>`).join("")}
        <details class="answered" data-kind="question"><summary>Answered questions (${answers})</summary>${answers ? answered.map((week) => `<section><h4>${num(longDate(week.as_of))}</h4><ul class="asked">${week.questions.map((q) => `<li>${esc(q.question)}<b>${esc(q.answer)}</b></li>`).join("")}</ul></section>`).join("") : `<p class="quiet">None yet. Each answer will be kept here, by week.</p>`}</details></aside>`;
    }

    function milestonesPage() {
      return `${topBar()}<div class="page-head"><h1>Milestones</h1><p class="key">${statuses.map((status) => state(status)).join("")}${blockers.some((b) => b.holds_up.length) ? `<span class="state">${blockerIcon}Held up by a blocker</span>` : ""}<span class="state"><span class="needs">${personIcon}</span>Needed from ${client}</span></p>
          <div class="page-tools"><button type="button" class="button" data-show-side hidden>Show blockers, risks and questions</button>${tasks.some((task) => task.client_steps.length) ? `<button type="button" class="button" data-only-client></button>` : ""}<button type="button" class="button" data-open-boxes></button></div></div>
        <div class="split">${board()}${sideBar()}</div>`;
    }

    // --- Gantt: a bar for each phase, ending in what it delivers, and what the client owes below ------

    const from = full ? toDay(data.grid.start) : 0;
    const wide = full ? toDay(data.grid.end) + DAY - from : 1;
    const pct = (iso, endOfDay = false) => ((toDay(iso) + (endOfDay ? DAY : 0) - from) / wide) * 100;
    const place = (start, end) => `left:${pct(start)}%;width:${pct(end, true) - pct(start)}%`;
    // A mark takes about 3.6% of the chart's width, so dates closer than that share one and none is drawn away from its day.
    function byDate(items) {
      const marks = [];
      [...items].sort((a, b) => toDay(a.date) - toDay(b.date)).forEach((item) => {
        const last = marks.at(-1);
        if (last && pct(item.date) - pct(last[0].date) < 3.6) last.push(item);
        else marks.push([item]);
      });
      return marks;
    }
    // "15 Jan", or "26 Feb to 1 Mar" for a mark that several days share.
    const onDates = (items) => (items[0].date === items.at(-1).date ? num(shortDate(items[0].date)) : span(items[0].date, items.at(-1).date));
    // Under its mark a shared range is short, "10–13 Feb", and drops the month when the next mark is close; its column gives it.
    function underMark(items, next) {
      const [first, last] = [items[0].date, items.at(-1).date];
      if (first === last) return num(shortDate(first));
      const month = (iso) => format(iso, { month: "short" });
      if (next && pct(next[0].date) - pct(first) < 5.5) return num(`${format(first, { day: "numeric" })}–${format(last, { day: "numeric" })}`);
      return num(month(first) === month(last) ? `${format(first, { day: "numeric" })}–${shortDate(last)}` : `${shortDate(first)}–${shortDate(last)}`);
    }
    const openDecisions = full ? data.cdrs.map((chain) => chain.current).filter((d) => d.status === "open") : [];
    const lanes = full ? {
      decisions: ["Decisions", byDate(openDecisions.filter((d) => d.decide_by).map((d) => ({ id: d.id, name: d.subject, who: names(d.deciders), date: d.decide_by, when: null, late: d.overdue })))],
      actions: ["Actions", byDate(data.actions.filter((d) => d.due && !isDone(d)).map((d) => ({ id: d.id, name: d.name, who: esc(d.owner), date: d.due, when: d.when, late: d.overdue })))],
    } : {};

    function ganttPage() {
      const months = [];
      for (let t = from; t < from + wide; t += DAY) {
        const iso = new Date(t).toISOString().slice(0, 10);
        if (iso.endsWith("-01") || t === from) months.push(iso);
      }
      // A month with under twelve days on the chart before the next has no room for its name.
      const named = months.filter((iso, at) => pct(months[at + 1] ?? data.grid.end) - pct(iso) > (12 * DAY / wide) * 100);
      const today = pct(update.as_of);
      const row = (kind, label, time, more = "") => `<div class="row" data-row="${kind}" ${more}><div class="label">${label}</div><div class="time">${time}</div></div>`;
      const release = (r) => `<span class="pin" id="release-${esc(r.id)}" style="left:${pct(r.date, true)}%"${isDone(r) ? " data-done" : ""}>${line(RELEASE_ICONS[r.icon ?? "flag"])}</span>
        <span class="pin-words" data-at="${pct(r.date, true)}"><b>${esc(r.detail ?? r.name)}</b><small>${isDone(r) ? "Done, " : ""}${r.when ? esc(r.when) : num(shortDate(r.date))}</small></span>`;
      const phases = groups.map((group) => {
        const rows = group.tasks.map((task) => row("milestone", link("milestones", task.id, esc(task.name)),
          // The bar leads where the name does, so the keyboard stops only at the name.
          link("milestones", task.id, mark(task.status), `class="bar" tabindex="-1" aria-hidden="true" data-status="${task.possible ? "possible" : task.status}" style="${place(task.start, task.end)}" title="${esc(task.name)}: ${shortDate(task.start)} to ${shortDate(task.end)}, ${task.possible ? "possible, if time allows" : STATUS[task.status].toLowerCase()}"`))).join("");
        return `<div class="phase-rows" data-phase="${esc(group.id)}">${row("phase", `<button type="button" data-open-rows aria-expanded="false">${caret}<span><b>${esc(group.name)}</b><small>${group.done} of ${group.total} done</small></span></button>`,
          `<span class="bar" data-status="${group.status}" style="${place(group.start, group.end)}" title="${esc(group.name)}: ${shortDate(group.start)} to ${shortDate(group.end)}">${mark(group.status)}<span class="bar-dates">${span(group.start, group.end)}</span>${unseen(STATUS[group.status])}</span>${data.releases.filter((r) => r.group_id === group.id).map(release).join("")}`)}
          <div class="milestone-rows" hidden>${rows}</div></div>`;
      }).join("");
      const lane = ([kind, [title, marks]]) => row("lane", title, marks.map((items, at) => link("gantt", `${kind}-${items[0].date}`,
        `<b>${items.length}</b><small aria-hidden="true">${underMark(items, marks[at + 1])}</small>${unseen(`${title}, ${onDates(items)}${items.some((item) => item.late) ? ", past its date" : ""}`)}`, `class="due"${items.some((item) => item.late) ? " data-late" : ""} title="${items.map((item) => esc(item.name)).join("\n")}" style="left:${pct(items[0].date)}%"`)).join("") || `<span class="quiet none">None with a date</span>`);
      // Named people's time away is in the team's data only.
      const leave = data.leave.map((l) => row("leave", `${esc(l.name)} away`, `<span class="bar" data-status="away" style="${place(l.start, l.end)}" title="${esc(l.clashes.map((c) => c.text).join("; "))}"></span>`)).join("");
      return `<div class="page-head"><h1>Gantt</h1><p class="key">${statuses.map((status) => `<span class="state"><i class="swatch" data-status="${status}"></i>${STATUS[status]}</span>`).join("")}</p>
          <div class="page-tools"><button type="button" class="button" data-open-all-rows></button></div></div>
        <div class="card chart"><div class="lines" aria-hidden="true">${months.slice(1).map((iso) => `<i style="left:${pct(iso)}%"></i>`).join("")}<i class="today" style="left:${today}%"></i></div>
          ${row("months", "", `${named.map((iso) => `<span class="month" style="left:${pct(iso)}%">${format(iso, { month: "short" })}</span>`).join("")}<span class="today-tag" style="left:${today}%">${num(shortDate(update.as_of))}</span>`, `aria-hidden="true"`)}
          <div class="phases">${phases}</div>
          <div class="lanes"><h2>Needed from ${client}</h2>${Object.entries(lanes).map(lane).join("")}${leave}</div></div>`;
    }

    // What the window lists for a date selected under "Needed from the client".
    function dueDetail(target) {
      const [, kind, day] = target.match(/^(decisions|actions)-(.+)$/) ?? [];
      const items = kind && lanes[kind][1].find((marks) => marks.some((item) => item.date === day));
      if (!items) return null;
      // The heading has the date, so a row has its own only when several days share the mark.
      const several = items[0].date !== items.at(-1).date;
      return { title: `${lanes[kind][0]} needed from ${client}`, meta: several ? onDates(items) : `By ${onDates(items)}`, body: `<ul class="links">${items.map((item) =>
        `<li>${link("decisions", item.id, `<span><b>${esc(item.name)}</b><small>${[item.who || "Who decides is to be agreed", item.late ? wasDue(item) : several && `by ${dueWords(item)}`].filter(Boolean).join(", ")}</small></span>${arrow}`)}</li>`).join("")}</ul>` };
    }

    // --- Decisions and actions: one list at a time, every row closed until it is opened ---------------

    // "Not built yet" is a note for the team, so only their data carries it.
    const BUILT = { yes: "Built", partly: "Partly built", not_yet: "Not built yet", untracked: "Build not tracked" };
    const part = (title, content) => (content ? `<section><h4>${title}</h4>${content}</section>` : "");

    function decisionBody(chain) {
      const d = chain.current;
      const isOpen = d.status === "open";
      const history = chain.history.map((h) => `<li>${h.decision ? `Decided: ${esc(h.decision)}` : `Asked: ${esc(h.question)}`}${h.decided ? `, ${num(midDate(h.decided))}` : h.decide_by ? `, by ${num(midDate(h.decide_by))}` : ""}${h.decided_by.length ? `, ${names(h.decided_by)}` : ""}${[h.rationale, h.evidence].filter(Boolean).map((words) => `<small>${esc(words)}</small>`).join("")}</li>`).join("");
      return `<p class="question">${esc(d.question)}</p>${d.decision ? `<p class="answer">${mark("completed")}<b>${esc(d.decision)}</b></p>` : ""}
        ${part("Options", isOpen && d.options.length ? (d.options.length > 1 ? `<ul class="bullets">${d.options.map((option) => `<li>${esc(option)}</li>`).join("")}</ul>` : `<p>${esc(d.options[0])}</p>`) : "")}
        ${part("We recommend", isOpen && d.recommendation ? `<p>${esc(d.recommendation)}</p>` : "")}
        ${part("Why", d.rationale ? `<p>${esc(d.rationale)}</p>` : "")}
        ${part("Who decides", isOpen && d.deciders.some((p) => p.role) ? `<p>${people(d.deciders)}</p>` : "")}
        ${part("Decided by", isOpen ? "" : `<p>${d.decided_by.length ? people(d.decided_by) : "Not recorded"}${d.outside_deciders.length ? ` <span class="tag">Decided outside the agreed list</span>` : ""}</p>`)}
        ${part("Where it was agreed", d.evidence ? `<p>${esc(d.evidence)}</p>` : "")}
        ${part("Before this", history && `<ul>${history}</ul>`)}
        ${d.raised === "requested" ? `<p class="quiet">Raised by ${client} along the way.</p>` : ""}
        ${internal ? part("For the team", `<p>${esc([d.tracker_issue, ...d.ddrs, d.built && BUILT[d.built]].filter(Boolean).join(", "))}</p>`) : ""}`;
    }

    // Every list on the page is the same row, so one glance down a column answers "who" or "by when".
    const named = (list) => list.map((p) => p.name);
    const changedMind = (chain) => chain.history.some((h) => h.decision);
    const decisionRow = (chain) => {
      const d = chain.current;
      const isOpen = d.status === "open";
      return { id: d.id, ref: d.id, title: d.subject, people: named(isOpen ? d.deciders : d.decided_by), date: isOpen ? d.decide_by : d.decided, when: null, late: d.overdue,
        milestone: d.milestone, taskId: d.task_id, status: isOpen ? (changedMind(chain) ? "Open again" : "Open") : changedMind(chain) ? `<span class="tag">Changed</span>` : state("completed", "Decided"), body: decisionBody(chain) };
    };
    const actionRow = (d) => ({ id: d.id, ref: null, title: d.name, people: [d.owner], date: d.due, when: d.when, late: d.overdue, milestone: d.task, taskId: d.task_id,
      status: state(d.status, isDone(d) ? "Done" : STATUS[d.status]), body: `${blockers.filter((b) => b.deliverable === d.id && b.why_it_matters).map((b) => `<p>${esc(b.why_it_matters)}</p>`).join("")}${sources(d.source)}` });
    // Each list as [id, its tab, its rows still open, the name of its closed ones, those rows, its columns].
    const lists = !full ? [] : [
      ["open", "Decisions", data.cdrs.filter((c) => c.current.status === "open").map(decisionRow), "Decisions made", data.cdrs.filter((c) => c.current.status === "decided").map(decisionRow), ["Decision", "Who decides", "Needed by"]],
      ["actions", "Actions", data.actions.filter((d) => !isDone(d)).map(actionRow), "Actions completed", data.actions.filter(isDone).map(actionRow), ["Action", "Who", "Needed by"]],
    ];

    // Each list can be cut to one person, one milestone or both, from the heading of that column.
    const CHOICES = { people: (item) => (item.people.length ? item.people : [NOBODY]), milestone: (item) => (item.milestone ? [item.milestone] : []) };
    const valuesOf = (items, key) => [...new Set(items.flatMap(CHOICES[key]))].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
    function filter(items, key, label) {
      const values = valuesOf(items, key);
      if (values.length < 2) return "";
      return `<select data-filter="${key}" aria-label="${label}"><option value="">${label}: all</option>${values.map((value, at) => `<option value="${at}">${esc(value)}</option>`).join("")}</select>`;
    }

    const milestoneName = (item) => (item.taskId ? link("milestones", item.taskId, esc(item.milestone)) : esc(item.milestone));
    // Under its milestone's name a row does not repeat it.
    function listRow(item, [, who, when], underName) {
      const cells = `${item.ref ? `<span class="ref">${esc(item.ref)}</span>` : ""}<b class="row-title">${esc(item.title)}</b><span data-col="${who}">${esc(item.people.join(", ")) || NOBODY}</span><span data-col="${when}">${item.late ? wasDue(item) : dueWords(item)}</span>
        ${underName ? "" : `<span data-col="Milestone">${milestoneName(item)}</span>`}<span data-col="Status">${item.status}</span>`;
      // A row with nothing more to say is not made to look as though it opens.
      return `<li class="card item" id="item-${esc(item.id)}"${item.body ? "" : ` tabindex="-1"`}><div class="item-row">${item.body ? `<button type="button" aria-expanded="false" aria-controls="body-${esc(item.id)}" data-item="${esc(item.id)}">${unseen(esc(item.title))}</button>` : ""}${cells}${item.body ? caret : ""}</div>
        ${item.body ? `<div class="item-body" id="body-${esc(item.id)}" hidden>${item.body}</div>` : ""}</li>`;
    }

    function decisionsPage() {
      const rows = (items, columns, underName) => `<ul>${items.map((item) => listRow(item, columns, underName)).join("")}</ul>`;
      // Rows for one milestone share a dotted box with its name. They come by date, so the milestone needed soonest is first.
      const grouped = (items, columns) => [...new Set(items.map((item) => item.milestone))].map((milestone) => {
        const its = items.filter((item) => item.milestone === milestone);
        return `<fieldset class="group"><legend>${milestone ? milestoneName(its[0]) : "Not tied to a milestone"}</legend>${rows(its, columns, true)}</fieldset>`;
      }).join("");
      // Finished rows have headings of their own, since their date is when a decision was made and not when it was due.
      function madeRows(id, made, what) {
        const columns = id === "open" ? [what, "Decided by", "Decided on"] : [what, "Who", "Was needed by"];
        return `<div class="item-row list-head">${id === "open" ? "<span>Ref</span>" : ""}${[...columns, "Milestone", "Status"].map((name) => `<span>${name}</span>`).join("")}</div>${rows(made, columns, false)}`;
      }
      return `<div class="page-head"><h1>Decisions and actions</h1><nav class="chooser" aria-label="Lists">${lists.map(([id, name, items]) => link("decisions", id, `${name}<span class="num">${items.length}</span>`, `data-list-link="${id}"`)).join("")}</nav>
          <div class="page-tools"><button type="button" class="button" data-open-items hidden></button></div></div>${lists.map(([id, name, items, madeName, made, columns]) => `<section class="list" data-list="${id}" hidden>
        ${items.length ? `<div class="item-row list-head">${id === "open" ? "<span>Ref</span>" : ""}<span>${columns[0]}${filter(items, "milestone", "Milestone")}</span><span>${filter(items, "people", columns[1]) || columns[1]}</span><span>${columns[2]}</span><span>Status</span></div>
        <p class="filtered" hidden><span role="status"></span><button type="button" class="button" data-clear>Clear</button></p>${grouped(items, columns)}` : `<p class="card empty">No ${name.toLowerCase()} are needed from ${client} right now.</p>`}
        <details class="made"><summary>${madeName} (${made.length})</summary>${made.length ? madeRows(id, made, columns[0]) : `<p class="quiet">None yet.</p>`}</details></section>`).join("")}`;
    }

    // --- Past updates: every week's page, saved whole. An archive, so not one of the pages ------------

    // Two updates for one date are told apart by the time each was published.
    const entryName = (entry) => (entry.state === "draft" ? "This week's draft" : `${longDate(entry.as_of)}${latest.history.filter((e) => e.as_of === entry.as_of && e.published_at).length > 1 ? `, ${clock(entry.published_at)} UK time` : ""}`);
    const weekAddress = (id) => (id === latest.history[0].id ? "#milestones" : `#${id}/milestones`);
    function pastPage() {
      const { history } = latest;
      return `<div class="page-head"><h1>Past updates</h1><p class="quiet">${history.length > 1 ? "What was new each week, and the pages as they were shown." : "This is the first update. Every future update will be saved here."}</p></div>
        <ul class="past">${history.map((entry) => `<li class="card"><h2>${entryName(entry)}</h2><div><p><b>${entry.headline ? esc(entry.headline) : "Headline not written yet"}</b></p>${entry.changes.length ? `<ul class="bullets">${entry.changes.map((c) => `<li>${esc(c.summary)} <span class="quiet">${esc(c.why_it_matters)}</span></li>`).join("")}</ul>` : ""}</div>
          <a class="button" href="${weekAddress(entry.id)}">Open${unseen(` the update for ${entryName(entry)}`)}</a></li>`).join("")}</ul>`;
    }

    // --- The page ------------------------------------------------------------------------------------

    const pages = [["milestones", "Milestones", milestonesPage()], ...(full ? [["gantt", "Gantt", ganttPage()], ["decisions", "Decisions and actions", decisionsPage()]] : [])];
    const extra = full ? [["past", "Past updates", pastPage()]] : [];
    const isDraft = update.state === "draft";
    const badges = [internal ? `Internal: not for ${client}` : "", isDraft ? "Draft" : latest.preview && !pastId ? "Preview, not published" : ""].filter(Boolean).map((words) => `<span class="badge">${words}</span>`).join("");
    const reportDate = full && !isDraft ? entryName(data.history[0]) : longDate(update.as_of);
    const linear = internal && project.linear_project_url ? `<a href="${esc(project.linear_project_url)}" target="_blank" rel="noopener">Linear</a>` : "";

    app.innerHTML = `<header><div class="name"><b>${esc(project.name)}</b><span>${client} × Unity Advisory</span></div>
        ${full ? `<nav class="pages" aria-label="Pages">${pages.map(([id, name]) => link(id, "", `${name}${id === "decisions" && figures.decisions.open + figures.actions.open ? `<span class="count num">${figures.decisions.open + figures.actions.open} open</span>` : ""}`, `data-page-link="${id}"`)).join("")}</nav>` : ""}
        <div class="tools">${badges}<span class="date">${reportDate}</span>${linear}${full ? link("past", "", `${line("M2.500 3.500v5h5 M3 8.500a7.400 7.400 0 1 1 .4 4.600 M10 6v4.200l3 1.800")}<span>Past updates</span>`, `data-page-link="past"`) : ""}
          <button type="button" ${framed ? `popovertarget="no-print"` : "data-print"} title="Save the Milestones page as a PDF">${line("M10 2.500v10 M6 8.600l4 4 4-4 M3 13v4h14v-4")}<span>PDF</span></button></div></header>
      ${framed ? `<p class="card no-print" id="no-print" popover>A PDF can't be saved from this window. Open the page full screen and choose PDF there, or ask the team for it.</p>` : ""}
      ${pastId ? `<div class="past-bar"><span>You are looking at a past update</span><a class="button" href="#milestones">Back to the latest</a></div>` : ""}
      <main>${[...pages, ...extra].map(([id, name, content]) => `<section class="page" id="${id}-page" aria-label="${name}" hidden>${content}</section>`).join("")}</main>
      <dialog class="detail" aria-labelledby="detail-title"></dialog>`;
    // The printed page says whose it is.
    const foot = JSON.stringify(`${project.client} × Unity Advisory: ${project.name}. Update for ${reportDate}`);
    document.getElementById("page-foot").textContent = `@page { @bottom-left { content: ${foot}; } }`;
    document.title = `${project.client}: ${project.name}, ${midDate(update.as_of)}`;

    // --- Behaviour: the address says where the reader is, so every link, Back and a new tab all work ----

    const $ = (selector) => app.querySelector(selector);
    const all = (selector) => [...app.querySelectorAll(selector)];
    const isOpen = (button) => button.getAttribute("aria-expanded") === "true";
    const set = (button, on) => button.setAttribute("aria-expanded", String(on));
    const everyOpen = (buttons) => buttons.length > 0 && buttons.every(isOpen);

    // The one window: what is due from the client on a date chosen on the Gantt.
    const detailBox = $(".detail");
    let closesTo = null;
    function showDetail(detail) {
      closesTo = detail ? address("gantt") : null;
      if (!detail) { detailBox.close(); return; }
      detailBox.innerHTML = `<div class="detail-head"><h2 id="detail-title" tabindex="-1">${detail.title}</h2><button type="button" class="close" data-close>${cross}${unseen("Close")}</button><p class="quiet">${detail.meta}</p></div>${detail.body}`;
      if (!detailBox.open) detailBox.showModal();
      detailBox.querySelector("h2").focus();
    }
    // Closed by its button, by Escape or by a click outside it: a step back when it was opened here, so Back never reopens it.
    let openedHere = false;
    listen(detailBox, "close", () => {
      if (!closesTo) return;
      if (openedHere) history.back();
      // A frame filled from text has no address to replace, so it takes a new one.
      else if (location.protocol === "about:") location.hash = closesTo;
      else history.replaceState(null, "", closesTo);
    });
    listen(detailBox, "click", (event) => { if (event.target === detailBox || event.target.closest("[data-close]")) detailBox.close(); });

    // --- Milestones: opening boxes, pointing one out, and the right-hand bar's filter ---

    // With only the client's steps on show, a milestone that has none is hidden, and no button may act on it.
    let onlyClient = false;
    const onShow = (button) => !onlyClient || button.closest(".box").querySelector(".ask");
    const boxButtons = () => all("[data-box]").filter(onShow);
    function showOnlyClient(on) {
      openBoxes(boxButtons(), false);
      onlyClient = on;
      if (on) openBoxes(boxButtons(), true);
      $("#milestones-page").toggleAttribute("data-client-only", on);
      const button = $("[data-only-client]");
      if (button) button.textContent = on ? "Show every step" : `Only ${project.client}${project.client.endsWith("s") ? "'" : "'s"} steps`;
    }
    function openBoxes(buttons, on) {
      const boardBox = $(".board");
      // Each box keeps its closed height while another is open, so its neighbours stay as they were.
      if (on && !boxButtons().some(isOpen)) all(".box").forEach((item) => item.style.setProperty("--closed", `${item.offsetHeight}px`));
      buttons.forEach((button) => {
        set(button, on);
        button.closest(".box").querySelector(".box-body").hidden = !on;
      });
      boardBox.closest(".page").toggleAttribute("data-open", boxButtons().some(isOpen));
      all(".phase").forEach((phase) => {
        const whole = everyOpen([...phase.querySelectorAll("[data-box]")].filter(onShow));
        set(phase.querySelector("[data-open-phase]"), whole);
        const words = phase.querySelector(".phase-summary");
        if (words) words.hidden = !whole;
      });
      $("[data-open-boxes]").textContent = everyOpen(boxButtons()) ? "Close all" : "Expand all";
    }
    // A link to a milestone leaves its box closed and draws a line round it, until the reader does something else.
    function pointOut(items) {
      all("[data-found]").forEach((item) => item.removeAttribute("data-found"));
      items.forEach((item) => item.setAttribute("data-found", ""));
      // An open box can be taller than the window, and then its name must be what shows.
      if (items.length) items[0].scrollIntoView({ block: items.length > 1 ? "nearest" : items[0].offsetHeight > window.innerHeight * .7 ? "start" : "center" });
    }
    function showSide() {
      all("[data-show]").forEach((input) => { input.checked = showing[input.dataset.show]; });
      all(".side [data-kind]").forEach((item) => { item.hidden = !showing[item.dataset.kind]; });
      // The button says how many kinds are turned off, so a blocker is never out of sight without a word.
      const off = Object.values(showing).filter((on) => !on).length;
      $("[data-filter-words]").textContent = off ? `${off} hidden` : "Filter";
      // With all three turned off the milestones take the full width, and one button brings them back.
      const none = off === KINDS.length;
      $(".side").hidden = none;
      $("[data-show-side]").hidden = !none;
    }

    // --- Gantt: opening phases and placing the releases' names ---

    const rowButtons = () => all("[data-open-rows]");
    function openRows(buttons, on) {
      buttons.forEach((button) => {
        set(button, on);
        button.closest(".phase-rows").querySelector(".milestone-rows").hidden = !on;
      });
      $("#gantt-page").toggleAttribute("data-open", rowButtons().some(isOpen));
      $("[data-open-all-rows]").textContent = everyOpen(rowButtons()) ? "Close all" : "Expand all";
    }
    // A release's name stands to the right of its icon when it fits there, and otherwise under the bar, right to left.
    function placeWords() {
      all("[data-row='phase'] .time").forEach((time) => {
        const words = [...time.querySelectorAll(".pin-words")];
        if (!words.length || !time.clientWidth) return;
        const pin = time.querySelector(".pin").offsetWidth;
        const [width, gap] = [time.clientWidth, pin * .35];
        const at = (item) => (Number(item.dataset.at) / 100) * width;
        time.removeAttribute("data-below");
        const [last] = words.slice(-1);
        const bar = time.querySelector(".bar");
        // A release before its phase ends has the bar on its right, so its name goes below.
        const clear = bar.offsetLeft + bar.offsetWidth <= at(last) + pin / 2;
        if (words.length === 1 && clear && at(last) + pin / 2 + gap + last.offsetWidth <= width + pin) {
          last.style.left = `${((at(last) + pin / 2 + gap) / width) * 100}%`;
          return;
        }
        time.setAttribute("data-below", "");
        let edge = width + pin;
        [...words].reverse().forEach((item) => {
          const left = Math.min(at(item) - item.offsetWidth / 2, edge - item.offsetWidth);
          item.style.left = `${(left / width) * 100}%`;
          edge = left - gap * 2;
        });
      });
    }

    // --- Decisions and actions: opening rows and filtering ---

    function openItems(buttons, on) {
      buttons.forEach((button) => {
        set(button, on);
        button.closest(".item").querySelector(".item-body").hidden = !on;
      });
      sayOpenItems();
    }
    const itemsOnShow = () => all(".list:not([hidden]) > .group .item:not([hidden]) [data-item]");
    function sayOpenItems() {
      $("[data-open-items]").hidden = !itemsOnShow().length;
      $("[data-open-items]").textContent = everyOpen(itemsOnShow()) ? "Close all" : "Expand all";
    }
    // Both choices at once, with a line that says how many are left, so a cut list is never taken for the whole.
    function filterList(section) {
      const items = lists.find(([id]) => id === section.dataset.list)[2];
      const want = [...section.querySelectorAll("[data-filter]")].filter((select) => select.value)
        .map((select) => [select.dataset.filter, valuesOf(items, select.dataset.filter)[select.value]]);
      const left = items.filter((item) => want.every(([key, value]) => CHOICES[key](item).includes(value)));
      items.forEach((item) => { document.getElementById(`item-${item.id}`).hidden = !left.includes(item); });
      section.querySelector(".filtered").hidden = !want.length;
      section.querySelector(".filtered span").textContent = want.length ? `Showing ${left.length} of ${items.length}` : "";
      sayOpenItems();
    }
    function clearFilters(section) {
      section.querySelectorAll("[data-filter]").forEach((select) => { select.value = ""; });
      filterList(section);
    }

    const render = {
      milestones(target) {
        showSide();
        const found = target === "in-progress" ? all('.box[data-status="in_progress"]') : target ? all(`#box-${CSS.escape(target)}`) : [];
        // A link never leads to a milestone that is hidden.
        if (found.some((item) => !onShow(item.querySelector("[data-box]")))) showOnlyClient(false);
        pointOut(found);
        // The keyboard goes with the reader to the one box a link led to.
        if (found.length === 1) found[0].querySelector("button").focus({ preventScroll: true });
      },
      gantt(target) {
        placeWords();
        pointOut(target?.startsWith("release-") ? all(`#${CSS.escape(target)}`) : []);
        showDetail(target && dueDetail(target));
      },
      decisions(target, returning) {
        // A link to a whole list shows all of it, whatever was chosen there before.
        const whole = !returning && lists.some(([id, , items]) => id === target && items.length) && $(`[data-list="${target}"]`);
        if (whole) clearFilters(whole);
        const [list] = lists.find(([id, , items, , made]) => id === target || [...items, ...made].some((item) => item.id === target)) ?? lists.find(([, , items]) => items.length) ?? lists[0];
        all("[data-list]").forEach((section) => { section.hidden = section.dataset.list !== list; });
        all("[data-list-link]").forEach((a) => (a.dataset.listLink === list ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
        const landing = target ? document.getElementById(`item-${target}`) : null;
        if (landing) {
          // A link must never lead to a row that is folded away, or that an earlier choice of person or milestone has hidden.
          if (landing.hidden) clearFilters(landing.closest(".list"));
          const made = landing.closest(".made");
          if (made) made.open = true;
          openItems([...landing.querySelectorAll("[data-item]")], true);
          landing.scrollIntoView({ block: "center" });
          (landing.querySelector("button") ?? landing).focus({ preventScroll: true });
        }
        sayOpenItems();
      },
    };

    function route() {
      const [week, page, target] = whereTo();
      if (week !== pastId) { drawWeek(week); return; }
      const current = [...pages, ...extra].some(([id]) => id === page) ? page : "milestones";
      const arriving = $(`#${current}-page`).hidden;
      all(".page").forEach((section) => { section.hidden = section.id !== `${current}-page`; });
      all("[data-page-link]").forEach((a) => (a.dataset.pageLink === current ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
      // Each address remembers how far down it was left, so Back returns the reader to that place.
      const leftAt = history.state?.leftAt;
      if (arriving) window.scrollTo(0, 0);
      showDetail(null);
      render[current]?.(target, leftAt !== undefined);
      if (leftAt !== undefined) window.scrollTo(0, leftAt);
    }

    listen(app, "change", (event) => {
      if (event.target.matches("[data-filter]")) filterList(event.target.closest(".list"));
      if (event.target.matches("[data-show]")) {
        showing[event.target.dataset.show] = event.target.checked;
        showSide();
        if ($(".side").hidden) $("[data-show-side]").focus();
      }
    });
    listen(app, "click", (event) => {
      const hit = (selector) => event.target.closest(selector);
      const a = hit('a[href^="#"]');
      if (a) {
        // In a frame filled from text a link loads the page around it, in a new tab too, so there every click sets the address itself.
        if ((event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) && location.protocol !== "about:") return;
        event.preventDefault();
        openedHere = a.matches(".due");
        // The same link again points the same thing out again.
        if (location.hash === a.getAttribute("href")) { history.replaceState(null, ""); route(); return; }
        history.replaceState({ leftAt: window.scrollY }, "");
        location.hash = a.getAttribute("href");
        return;
      }
      pointOut([]);
      if (hit("[data-print]")) window.print();
      if (hit("[data-box]")) {
        // A box opens with the others beside it, so a row is always read together.
        const row = [...hit(".boxes").children].filter((item) => item.offsetTop === hit(".box").offsetTop);
        openBoxes(row.map((item) => item.querySelector("[data-box]")), !isOpen(hit("[data-box]")));
        // A box low on the screen would open out of sight.
        if (isOpen(hit("[data-box]"))) hit(".box").scrollIntoView({ block: "nearest" });
      }
      // The browser opens a folded part once this click is over, so it is brought into view after that.
      if (hit("summary")) requestAnimationFrame(() => hit("summary").parentElement.scrollIntoView({ block: "nearest" }));
      if (hit("[data-open-phase]")) openBoxes([...hit(".phase").querySelectorAll("[data-box]")].filter(onShow), !isOpen(hit("[data-open-phase]")));
      if (hit("[data-only-client]")) showOnlyClient(!onlyClient);
      if (hit("[data-open-boxes]")) openBoxes(boxButtons(), !everyOpen(boxButtons()));
      if (hit("[data-filter-side]")) {
        set(hit("[data-filter-side]"), !isOpen(hit("[data-filter-side]")));
        $(".side-filter").hidden = !isOpen(hit("[data-filter-side]"));
      }
      if (hit("[data-show-side]")) {
        Object.keys(showing).forEach((kind) => { showing[kind] = true; });
        showSide();
        $("[data-filter-side]").focus();
      }
      if (hit("[data-row='phase']")) {
        const button = hit("[data-row='phase']").querySelector("[data-open-rows]");
        openRows([button], !isOpen(button));
      }
      if (hit("[data-open-all-rows]")) openRows(rowButtons(), !everyOpen(rowButtons()));
      if (hit("[data-open-items]")) openItems(itemsOnShow(), !everyOpen(itemsOnShow()));
      if (hit("[data-clear]")) {
        clearFilters(hit(".list"));
        hit(".list").querySelector("[data-filter]").focus();
      }
      // The whole row opens, not only its title; dragging across its words to copy them does not.
      const row = hit(".item-row")?.querySelector("[data-item]");
      if (row && window.getSelection().isCollapsed) {
        openItems([row], !isOpen(row));
        // The address names the row just opened, so a copied link or a reload opens the same one. A frame filled from text has no address to copy.
        if (location.protocol !== "about:") history.replaceState(null, "", address("decisions", isOpen(row) ? row.dataset.item : row.closest("[data-list]").dataset.list));
      }
    });
    listen(document, "keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      // In a filter the arrow keys choose a value.
      if (detailBox.open || event.target.matches("select, input")) return;
      // The left and right keys go from page to page, as in any presentation.
      const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      const at = pages.findIndex(([id]) => !$(`#${id}-page`).hidden);
      if (by && at >= 0 && pages[at + by]) location.hash = address(pages[at + by][0]);
    });
    listen(window, "hashchange", route);
    // The height a closed box keeps belongs to the window it was measured in.
    listen(window, "resize", () => all(".box").forEach((item) => item.style.removeProperty("--closed")));
    showOnlyClient(false);
    if (full) {
      openRows([], false);
      listen(window, "resize", placeWords);
      // Names are measured in the brand font, so they are placed again once it has loaded.
      document.fonts.ready.then(placeWords);
    }
    // Paper shows each blocker and risk in full; the style sheet closes every box.
    let folded = [];
    listen(window, "beforeprint", () => {
      folded = all(".side details:not(.answered):not([open])");
      folded.forEach((item) => { item.open = true; });
      // The bar is measured laid out as on paper, then the letters are sized so that it and every row fit the sheet.
      const root = document.documentElement;
      const board = $("#milestones-page");
      board.setAttribute("data-measure", "");
      const bar = $(".side").offsetHeight / parseFloat(getComputedStyle(root).fontSize);
      board.removeAttribute("data-measure");
      const letterFor = (height) => SHEET / (ABOVE_BOARD + height);
      const forRows = Math.min(LARGEST_LETTER, letterFor(ROW * $(".board").style.getPropertyValue("--lines")));
      const long = letterFor(bar) < Math.min(forRows, SMALLEST_FOR_BAR);
      $(".side").toggleAttribute("data-long", long);
      root.style.setProperty("--paper-letter", `${long ? forRows : Math.min(forRows, letterFor(bar))}px`);
    });
    listen(window, "afterprint", () => folded.forEach((item) => { item.open = false; }));
    route();
  }

  // The page puts the reader back itself, since the browser would do it before the right page is showing.
  history.scrollRestoration = "manual";
  drawWeek(whereTo()[0]);
})();
