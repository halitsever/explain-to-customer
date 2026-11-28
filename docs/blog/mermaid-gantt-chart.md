---
title: "Mermaid Gantt Chart: Syntax, Dates and Milestones"
titleTemplate: false
description: "Mermaid Gantt chart syntax with examples: dateFormat, task metadata, after and until, excluding weekends, milestones, vertical markers and a client plan."
headline: "Mermaid Gantt charts: tasks, dependencies, weekends and milestones"
date: "2026-11-28"
keyword: "mermaid gantt chart"
faq: [{"q": "How do I make a Gantt chart in Mermaid?", "a": "Start with gantt, set dateFormat YYYY-MM-DD, add a section, then one task per line: a name, a colon and metadata such as an id, a start date and a duration like 5d."}, {"q": "How do I make one task start after another in Mermaid?", "a": "Give the first task an id and start the second with after and that id, for example Build :b1, after a1, 3d. Several ids after after use the latest end date."}, {"q": "How do I skip weekends in a Mermaid Gantt chart?", "a": "Add excludes weekends. Excluded days are marked on the chart and the task is extended by the same number of days, so a 5d task still covers five working days."}]
---

::: v-pre

# Mermaid Gantt charts: tasks, dependencies, weekends and milestones

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time></p>

<p class="lead">A Gantt chart draws each task as a bar on a date axis, so a reader can see what runs in parallel and what waits for what. Mermaid builds one from a short text block. This guide follows the Mermaid Gantt docs, then covers when a simpler timeline is the better diagram to send a client.</p>

## A minimal Gantt chart

```mermaid
gantt
  title Checkout update
  dateFormat YYYY-MM-DD
  section Build
    Saved cards        :a1, 2026-12-01, 5d
    One-page checkout  :a2, after a1, 4d
  section Release
    Testing            :after a2, 3d
    Live               :milestone, 2026-12-15, 0d
```

`dateFormat` tells Mermaid how to read the dates you type. `section` starts a group and needs a name. Each task line is a name, a colon, then metadata separated by commas.

## Task metadata

From the [Mermaid Gantt docs](https://mermaid.js.org/syntax/gantt.html). Tags come first and are optional: `active`, `done`, `crit` and `milestone`. What follows depends on how many items there are:

| You write | Start | End |
| --- | --- | --- |
| `5d` | end of the previous task | start + 5 days |
| `2026-12-01, 5d` | that date | start + 5 days |
| `a1, 2026-12-01, 5d` | that date, and the task gets id `a1` | start + 5 days |
| `after a1, 3d` | end of task `a1` | start + 3 days |
| `after a1, until m1` | end of task `a1` | start of task `m1` |

Tasks are sequential by default: with no start, a task begins when the one above it ends. `after` accepts several ids, `after b a`, and then starts at the latest of their end dates. `until` (Mermaid 10.9 and later) ends a task when another one starts.

Durations take a number and a unit: `ms`, `s`, `m`, `h`, `d`, `w`, `M` for months, `y`. Decimals such as `1.5d` work. The docs warn that an invalid token like `3dX` is ignored and the task gets zero length, which is an easy way to lose a bar without an error.

## Weekends and holidays

```text
excludes weekends
excludes 2026-12-24 2026-12-25
```

`excludes` takes dates in your `dateFormat`, weekday names such as `sunday`, or `weekends`, but not `weekdays`. Excluded days are marked on the chart and the task is extended by the same number of days, so `5d` still means five working days. If your weekend is Friday and Saturday, add `weekend friday` (Mermaid 11 and later).

## Milestones and markers

A milestone is a point in time, not a bar:

```mermaid
gantt
  dateFormat YYYY-MM-DD
  Design approved :milestone, m1, 2026-12-03, 0d
  Build           :after m1, 6d
  Launch          :milestone, m2, 2026-12-14, 0d
```

`vert` draws a vertical line across the whole chart without taking a row, which suits a deadline or a release freeze: `Code freeze : vert, v1, 2026-12-10, 0d`.

## Axis and compact mode

`axisFormat` sets the labels on the date axis with d3 time format codes, for example `axisFormat %d %b`. `tickInterval` (Mermaid 10.3 and later) sets the spacing, such as `1week`. A compact display mode puts several tasks on one row when they do not overlap; it is set with `displayMode: compact` in the YAML front matter above the diagram.

## A plan for a client

Gantt charts carry dates and durations, and readers treat both as commitments. The explain-to-customer skill's diagram guide ([reference/diagrams.md](https://github.com/halitsever/explain-to-customer/blob/main/skills/explain-to-customer/reference/diagrams.md)) does not include Gantt charts at all. For "what ships when" it uses a `timeline`, and only with dates the user supplied. If you do send a Gantt chart to a client:

- Show phases they recognise ("Testing", "Live"), not internal tickets.
- Use `crit` for the one path that decides the date, and only that.
- Agree the dates before the chart goes out. A bar that moves later reads as a delay even when nothing went wrong.

For a phase plan without dates, a [Mermaid timeline](/blog/mermaid-timeline) says the same thing with less to defend.

## Render it

The charts above render with mermaid-cli 12.0.0, checked on 28 November 2026. GitHub renders Gantt blocks in Markdown files and issues. To export a PNG or SVG for a document, see [Mermaid to PNG](/blog/mermaid-to-png).

## FAQ

### How do I make a Gantt chart in Mermaid?

Start with gantt, set dateFormat YYYY-MM-DD, add a section, then one task per line: a name, a colon and metadata such as an id, a start date and a duration like 5d.

### How do I make one task start after another in Mermaid?

Give the first task an id and start the second with after and that id, for example Build :b1, after a1, 3d. Several ids after after use the latest end date.

### How do I skip weekends in a Mermaid Gantt chart?

Add excludes weekends. Excluded days are marked on the chart and the task is extended by the same number of days, so a 5d task still covers five working days.

## Related posts

- [Mermaid timelines in Markdown: syntax, sections and colours](/blog/mermaid-timeline)
- [Writing Mermaid flowcharts: nodes, arrows, decisions and subgraphs](/blog/mermaid-flowchart)
- [A release notes template your clients will actually read](/blog/release-notes-template)
- [All posts](/blog/)

:::
