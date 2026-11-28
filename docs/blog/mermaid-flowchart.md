---
title: "Mermaid Flowchart Syntax, with Real Examples"
titleTemplate: false
description: "Mermaid flowchart syntax with examples: direction, node shapes, arrows and labels, decisions, subgraphs, the end keyword trap and the Mermaid 12 defaults."
headline: "Writing Mermaid flowcharts: nodes, arrows, decisions and subgraphs"
date: "2026-11-28"
keyword: "mermaid flowchart"
faq: [{"q": "How do I make a flowchart in Mermaid?", "a": "Start with flowchart followed by a direction such as LR or TD, then write one connection per line, for example A[Start] --> B{Valid?}. Render it in mermaid.live, on GitHub or with mermaid-cli."}, {"q": "What is the difference between graph and flowchart in Mermaid?", "a": "Both keywords start a flowchart. The Mermaid docs write flowchart and mention graph as an alternative, so flowchart is the safer choice for new diagrams."}, {"q": "Why does my Mermaid flowchart break on the word end?", "a": "end closes a subgraph, so a lowercase end inside a node breaks the parser. The Mermaid docs say to capitalise it, for example End, or quote the label."}]
---

::: v-pre

# Writing Mermaid flowcharts: nodes, arrows, decisions and subgraphs

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time></p>

<p class="lead">A flowchart is the diagram most people mean when they say diagram: boxes, arrows and a few yes or no questions. Mermaid draws one from plain text, so it can live next to the code and change with it. This guide covers the syntax from the Mermaid docs and the rules the explain-to-customer skill follows when it draws a user's path through a feature for a client.</p>

## The smallest flowchart

```mermaid
flowchart LR
  A[Customer fills in the form] --> B{All fields valid?}
  B -- Yes --> C([Account created])
  B -- No --> D[Field marked in red]
```

Line one names the diagram type and the direction. Every other line connects two nodes. A node is created the first time its id appears, and its text goes in the brackets. After that you can refer to it by id alone.

## Direction

From the [Mermaid flowchart docs](https://mermaid.js.org/syntax/flowchart.html):

| Keyword | Direction |
| --- | --- |
| `TB` or `TD` | top to bottom |
| `BT` | bottom to top |
| `LR` | left to right |
| `RL` | right to left |

Wide `LR` charts suit slides and 16:9 video frames. The skill's diagram guide ([reference/diagrams.md](https://github.com/halitsever/explain-to-customer/blob/main/skills/explain-to-customer/reference/diagrams.md)) says so directly: wide flowcharts fit 16:9 scenes best, and tall ones should stay within five rows.

## Node shapes

The bracket style picks the shape:

```mermaid
flowchart LR
  a[Rectangle] --> b(Rounded) --> c([Stadium]) --> d{Decision}
  d --> e[(Database)] --> f((Circle)) --> g{{Hexagon}}
```

Mermaid 11.3 added a longer list of named shapes with an `@{ shape: ... }` syntax, for example `doc@{ shape: doc, label: "Invoice" }`. The classic brackets above still work and are enough for most diagrams.

A convention from the skill's guide that makes charts easier to read: decisions in `{...}`, start and end points as stadiums `([...])`, everything else as plain rectangles.

## Arrows and labels

| Syntax | Draws |
| --- | --- |
| `A --> B` | arrow |
| `A --- B` | line without an arrow |
| `A -.-> B` | dotted arrow |
| `A ==> B` | thick arrow |
| `A -- text --> B` or `A -->|text| B` | arrow with a label |
| `A --o B` / `A --x B` | circle or cross end |

You can chain links on one line, `A --> B --> C`, and fan out with `&`: `A --> B & C`.

## Decisions and loops

A decision is a node in curly braces with two labelled exits. Arrows can point back to an earlier node to show a retry:

```mermaid
flowchart LR
  A([Customer fills in the form]) --> B{All fields valid?}
  B -- Yes --> C([Account created])
  B -- No --> D[Field marked in red]
  D --> E[Hint explains the fix]
  E --> A
```

This is the example in the skill's diagram guide, word for word.

## Subgraphs

Group nodes with `subgraph` and `end`:

```mermaid
flowchart LR
  subgraph Shop
    Cart[Cart] --> Pay[Checkout]
  end
  subgraph Provider["Payment provider"]
    Charge[Card charged]
  end
  Pay --> Charge
```

A subgraph can have its own `direction` line. The Mermaid docs note a limit: if any node inside the subgraph links to the outside, the subgraph ignores its own direction and follows the parent's.

## Two traps

The flowchart docs open with two warnings:

- **The word `end`.** A node labelled `end` in lowercase breaks the chart, because `end` closes a subgraph. Write `End`, `END` or put it in quotes.
- **Nodes starting with o or x.** `A---oB` draws a circle edge and `A---xB` a cross edge. Add a space or capitalise: `dev--- ops`.

Labels with brackets, colons or other punctuation go in double quotes: `id1["Paid (by card)"]`. The skill's guide asks for the same quoting.

## Mermaid 12 changed the default look

Since version 12, flowcharts use the `redux-color` theme and the `neo` look by default, and the ELK engine lays them out instead of Dagre. A chart that looked one way last year can render differently today. To get the old appearance back for one diagram, the docs give this front matter:

```text
---
config:
  theme: default
  look: classic
  layout: dagre
---
```

The skill pins mermaid-cli 12.0.0 in its setup script and sets `theme: "base"` with colours mapped from the chosen style, so its diagrams do not depend on those defaults.

## Rules for client-facing flowcharts

From the skill's diagram guide:

- 4 to 9 nodes per diagram. Split rather than crowd.
- Labels of 2 to 5 words, in the customer's language and in sentence case.
- No code identifiers, table names, endpoints or library names in labels.
- No `classDef`, `style` lines or `%%{init}%%` blocks: colours come from the theme config.

Those rules matter more than any syntax detail. A client reads "Payment received?", not `POST /webhooks/stripe`.

## Render and share

We checked every diagram on this page with mermaid-cli 12.0.0 on 28 November 2026: all render without errors. To turn one into an image, see [Mermaid to PNG](/blog/mermaid-to-png). GitHub renders fenced `mermaid` blocks in Markdown files, issues and pull requests. For behind-the-scenes calls between systems a [sequence diagram](/blog/mermaid-sequence-diagram) fits better, and for what ships when, a [timeline](/blog/mermaid-timeline).

## FAQ

### How do I make a flowchart in Mermaid?

Start with flowchart followed by a direction such as LR or TD, then write one connection per line, for example A[Start] --> B{Valid?}. Render it in mermaid.live, on GitHub or with mermaid-cli.

### What is the difference between graph and flowchart in Mermaid?

Both keywords start a flowchart. The Mermaid docs write flowchart and mention graph as an alternative, so flowchart is the safer choice for new diagrams.

### Why does my Mermaid flowchart break on the word end?

end closes a subgraph, so a lowercase end inside a node breaks the parser. The Mermaid docs say to capitalise it, for example End, or quote the label.

## Related posts

- [Writing a Mermaid sequence diagram, from arrows to loops](/blog/mermaid-sequence-diagram)
- [Mermaid timelines in Markdown: syntax, sections and colours](/blog/mermaid-timeline)
- [Turning a Mermaid diagram into a PNG or SVG file](/blog/mermaid-to-png)
- [All posts](/blog/)

:::
