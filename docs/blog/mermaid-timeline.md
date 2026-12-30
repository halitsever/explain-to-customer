---
title: "Mermaid Timeline Examples for Markdown, with a Live Editor"
titleTemplate: false
description: "Six Mermaid timeline examples for Markdown. Pick one, edit it with a live preview and copy the code block for GitHub. Syntax, sections and common errors."
headline: "Mermaid timelines in Markdown: syntax, sections and colours"
date: "2026-11-28"
updated: "2026-12-30"
keyword: "mermaid timeline markdown example"
faq: [{"q": "How do I add a timeline in Mermaid Markdown?", "a": "Open a fenced code block with the mermaid language, write timeline on the first line, then one period per line followed by a colon and its events, for example 2026 Q1 : Beta launch."}, {"q": "Can a Mermaid timeline show times such as 09:30?", "a": "Yes, inside an event: Morning : 09:30 Welcome. At the start of a line the colon breaks the diagram, so write 09#58;30 there."}, {"q": "Does GitHub support Mermaid timelines?", "a": "GitHub renders Mermaid code blocks in Markdown files, issues and pull requests. Its docs suggest a code block containing only info to see which Mermaid version it runs, since newer syntax needs a recent version."}, {"q": "What is the difference between a Mermaid timeline and a Gantt chart?", "a": "A timeline lists events under periods and has no dates or durations to calculate. A Gantt chart draws tasks as bars on a date axis, with start dates, durations and dependencies."}]
---

::: v-pre

# Mermaid timelines in Markdown: syntax, sections and colours

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time></p>

<p class="lead">A Mermaid timeline lists periods from left to right with one or more events under each. Pick an example, change the text and copy it into your Markdown file.</p>

:::

<TimelineEditor />

::: v-pre

## A timeline in Markdown

In any Markdown file that renders Mermaid, such as a GitHub README, write a fenced code block with the `mermaid` language:

````markdown
```mermaid
timeline
  title Checkout update rollout
  Week 1 : Saved cards for returning customers
  Week 2 : One-page checkout
         : Address autocomplete
  Week 3 : Receipts in the customer's language
```
````

[GitHub's diagram docs](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams) list Markdown files, issues, pull requests, discussions and wikis as places where this renders. They also suggest a block with only `info` in it to see which Mermaid version GitHub runs, which is worth doing before you use a recent feature.

## The syntax

From the [Mermaid timeline docs](https://mermaid.js.org/syntax/timeline.html):

1. Start with `timeline`.
2. Optionally add `title` and the text.
3. Write each period, a colon, then an event: `{time period} : {event}`.

A period can have several events, either on one line or stacked under it:

```mermaid
timeline
  title Support channels
  2024 : Email
  2025 : Email : Live chat
  2026 : Email
       : Live chat
       : WhatsApp
```

Both period and event are plain text. They do not have to be dates, and Mermaid does not sort them: the first period is drawn on the left, the last on the right, and events go top to bottom in the order you wrote them.

## Sections

`section` groups periods, and every period in a section shares its colours:

```mermaid
timeline
  title Mobile app release
  section Testing
    Week 1 : Internal testers
    Week 2 : Closed beta
  section Launch
    Week 3 : App Store review
    Week 4 : Public release
```

Without sections, each period gets its own colour by default. To make them all the same, set `disableMulticolor: true` under `timeline` in the config.

## Why a timeline does not render

The editor above names the line when one of these happens. They come from [Mermaid's timeline grammar](https://github.com/mermaid-js/mermaid/blob/mermaid%4011.14.0/packages/mermaid/src/diagrams/timeline/parser/timeline.jison):

- **A time at the start of a line.** `09:30 : Welcome` breaks the diagram, because a colon needs a space after it there. Write `09#58;30 : Welcome`, or put the time into the event: `Morning : 09:30 Welcome` works.
- **A `#` in a period.** Everything after it is a comment, so `Step #1 : Design` loses the event. Write `Step 1`. In an event, `#12` is fine.
- **A colon with nothing after it.** A last line such as `Week 4 :` is an error.
- **A colon in a section name.** The part after it is read as an event.
- **A second line that starts with `timeline`.** Only the first line may use the word that way.

Extra spaces and indentation do not matter.

## Long text and line breaks

Long periods and events wrap on their own. To force a break, use `<br>` inside the text:

```mermaid
timeline
  Phase 1 : Customers can save<br>several delivery addresses
  Phase 2 : Pick an address<br>at checkout
```

## Direction

Mermaid 11.14 added a direction after the keyword. `timeline TD` draws periods top to bottom instead of left to right. Left to right is the default. Check the version first: renderers on an older Mermaid will not parse `TD` here.

## Colours

The timeline reads twelve theme variables for its sections, `cScale0` to `cScale11`, and `cScaleLabel0` to `cScaleLabel11` for the text on them. After twelve sections the colours repeat. Set them in front matter:

```text
---
config:
  theme: base
  themeVariables:
    cScale0: "#1d4ed8"
    cScaleLabel0: "#ffffff"
---
```

When you set a section colour, set its label colour too, so the text keeps enough contrast.

## Timelines for clients

The skill's diagram guide ([reference/diagrams.md](https://github.com/halitsever/explain-to-customer/blob/main/skills/explain-to-customer/reference/diagrams.md)) lists `timeline` for "rollout phases, what ships when", with a condition in brackets: only dates the user gave you. That rule is worth copying. A timeline in a client message reads as a promise, so if the dates are not agreed, use phases ("Phase 1", "After testing") rather than calendar dates. The same guide keeps labels short and in the customer's language, and leaves colours to the theme.

A timeline pairs well with the [release notes template](/blog/release-notes-template): the notes say what changed, the timeline says when the next parts arrive.

## Timeline or Gantt

If you need start dates, durations or "task B starts after task A", use a [Gantt chart](/blog/mermaid-gantt-chart) instead. A timeline has no date arithmetic at all, which is exactly why it is easier to read.

## Checked

The code blocks in the sections above render with mermaid-cli 12.0.0, tested on 28 November 2026. The editor's reading of the syntax was compared with the results Mermaid records for its own timeline test cases on 30 December 2026. To export one as an image, see [Mermaid to PNG](/blog/mermaid-to-png). For a path with decisions, use a [flowchart](/blog/mermaid-flowchart).

## FAQ

### How do I add a timeline in Mermaid Markdown?

Open a fenced code block with the mermaid language, write timeline on the first line, then one period per line followed by a colon and its events, for example 2026 Q1 : Beta launch.

### Can a Mermaid timeline show times such as 09:30?

Yes, inside an event: Morning : 09:30 Welcome. At the start of a line the colon breaks the diagram, so write 09#58;30 there.

### Does GitHub support Mermaid timelines?

GitHub renders Mermaid code blocks in Markdown files, issues and pull requests. Its docs suggest a code block containing only info to see which Mermaid version it runs, since newer syntax needs a recent version.

### What is the difference between a Mermaid timeline and a Gantt chart?

A timeline lists events under periods and has no dates or durations to calculate. A Gantt chart draws tasks as bars on a date axis, with start dates, durations and dependencies.

## Related posts

- [Mermaid Gantt charts: tasks, dependencies, weekends and milestones](/blog/mermaid-gantt-chart)
- [Writing Mermaid flowcharts: nodes, arrows, decisions and subgraphs](/blog/mermaid-flowchart)
- [A release notes template your clients will actually read](/blog/release-notes-template)
- [All posts](/blog/)

:::
