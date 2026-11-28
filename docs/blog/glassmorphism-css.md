---
title: "Glassmorphism CSS: Frosted Glass That Stays Readable"
titleTemplate: false
description: "Glassmorphism CSS explained: backdrop-filter blur, translucent fills, borders and gradients, browser support, and keeping text readable at WCAG AA contrast."
headline: "Frosted glass panels in CSS, with contrast that passes"
date: "2026-11-28"
keyword: "glassmorphism css"
faq: [{"q": "How do you make a glass effect in CSS?", "a": "Give the panel a semi-transparent background such as rgba(255,255,255,0.14), a thin light border, a large radius and backdrop-filter: blur(20px). Put it over a colourful background so there is something to blur."}, {"q": "Does backdrop-filter work in all browsers?", "a": "It works unprefixed in Chrome 76, Edge 79, Firefox 103 and Safari 18 and later, per MDN's compatibility data. Older Safari versions need the -webkit- prefix, so write both."}, {"q": "Is glassmorphism accessible?", "a": "It can be, if text contrast is checked against every colour that can appear behind the panel. A dark scrim over the background and white text help keep it at WCAG AA, 4.5:1 for normal text."}]
---

::: v-pre

# Frosted glass panels in CSS, with contrast that passes

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time></p>

<p class="lead">Glassmorphism is the frosted glass look: a translucent panel that blurs whatever sits behind it, over a bright gradient. It takes four CSS properties. The hard part is keeping text readable on a background that changes. This post builds the effect from the Glassmorphism style that ships with the explain-to-customer skill, including the contrast checks it runs before rendering.</p>

## The four properties

```css
.card {
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 24px;
  -webkit-backdrop-filter: blur(20px) saturate(140%);
  backdrop-filter: blur(20px) saturate(140%);
}
```

- **A translucent fill.** 14 % white lets the background show through.
- **A light border.** 30 % white gives the edge that reads as glass.
- **A large radius.** 24 px here. Glass panels look wrong with sharp corners.
- **`backdrop-filter`.** Blurs what is behind the element, not the element itself. `filter: blur()` would blur the text too.

These values are not invented for this post. They are the Glassmorphism style in the skill, [styles/glass.json](https://github.com/halitsever/explain-to-customer/blob/main/skills/explain-to-customer/styles/glass.json), and the `glass` block of [templates/scenes/effects.css](https://github.com/halitsever/explain-to-customer/blob/main/skills/explain-to-customer/templates/scenes/effects.css), which renders its video scenes and slides.

## The background does half the work

Glass over a flat grey page looks like a grey box. The effect needs colour and shapes behind it. The skill's style uses a 135 degree gradient from `#667EEA` to `#764BA2`, with blurred blobs of three more colours on top:

```css
.stage {
  background: linear-gradient(135deg, #667eea, #764ba2);
}
.stage::before {
  content: "";
  position: absolute;
  inset: 0;
  filter: blur(80px);
  opacity: 0.32;
  background:
    radial-gradient(30% 35% at 18% 22%, #f093fb, transparent 70%),
    radial-gradient(28% 32% at 82% 30%, #4facfe, transparent 70%),
    radial-gradient(30% 34% at 60% 88%, #43e97b, transparent 70%);
}
```

The soft shadow under the panel, `0 8px 32px rgba(15, 10, 60, 0.35)`, lifts it off that background.

## Browser support

From [MDN's compatibility data](https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter), checked on 28 November 2026: unprefixed `backdrop-filter` works in Chrome 76, Edge 79, Firefox 103 and Safari 18 and later. Safari supported it with the `-webkit-` prefix from version 9, so keep both lines. MDN also notes that Firefox before 123 did not apply it on systems with an unknown GPU vendor.

Where the filter is missing, the panel falls back to the plain translucent fill. Check that the text is still readable in that case, because the blur is what calms a busy background.

## Readable text on glass

This is where most glass designs fail. Text sits on a panel whose colour depends on what is behind it, so one contrast check is not enough. The style file states its rules plainly: white text "kept at AA with a dark scrim", and in its avoid list, "dark text on glass".

The skill's [theme.mjs](https://github.com/halitsever/explain-to-customer/blob/main/skills/explain-to-customer/scripts/theme.mjs) does the check before anything renders:

1. It lays the scrim, `rgba(16,10,48,0.38)`, over each gradient stop.
2. It lays the 14 % white surface over each of those results.
3. It checks the foreground and muted text against every one of those colours, and nudges a colour until it reaches 4.5:1, the WCAG AA minimum for normal text. Each change is reported.

You can do the same by hand. Composite the panel colour over the darkest and lightest parts of your background, then run both through a contrast checker. If either fails, darken the background with a scrim rather than shrinking the blur. The `text-shadow` the skill adds to headings, `0 2px 24px rgba(10, 6, 40, 0.35)`, helps a little on top, but it is not a substitute for contrast.

## When to use it

The style file says the look is best for "consumer apps, mobile features, visually rich launches". It sits in the skill's Bold and creative family, next to neo-brutalism and hand-drawn styles. For a client update about an invoice export or a permissions change, a calmer style reads as more serious. The [product update video guide](/blog/product-update-video-from-pull-request) shows how the skill picks a style per project, including Match my project, which copies the client's own colours and fonts instead.

## FAQ

### How do you make a glass effect in CSS?

Give the panel a semi-transparent background such as rgba(255,255,255,0.14), a thin light border, a large radius and backdrop-filter: blur(20px). Put it over a colourful background so there is something to blur.

### Does backdrop-filter work in all browsers?

It works unprefixed in Chrome 76, Edge 79, Firefox 103 and Safari 18 and later, per MDN's compatibility data. Older Safari versions need the -webkit- prefix, so write both.

### Is glassmorphism accessible?

It can be, if text contrast is checked against every colour that can appear behind the panel. A dark scrim over the background and white text help keep it at WCAG AA, 4.5:1 for normal text.

## Related posts

- [From pull request to a short product update video](/blog/product-update-video-from-pull-request)
- [Writing Mermaid flowcharts: nodes, arrows, decisions and subgraphs](/blog/mermaid-flowchart)
- [Choosing an FFmpeg CRF for H.264, with faststart and yuv420p](/blog/ffmpeg-crf)
- [All posts](/blog/)

:::
