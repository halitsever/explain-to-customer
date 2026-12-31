---
title: "FFmpeg MP4 to GIF: Get the Command for Your Clip"
titleTemplate: false
description: "Open a video, mark the part you want and copy the FFmpeg command that turns the MP4 into a GIF, with palette, width, frame rate and loops explained."
headline: "Turning an MP4 into a GIF with FFmpeg palettegen and paletteuse"
date: "2026-11-28"
updated: "2026-12-31"
keyword: "ffmpeg mp4 to gif"
faq: [{"q": "How do I convert MP4 to GIF with FFmpeg?", "a": "Run ffmpeg -i in.mp4 -vf with fps=12, a scale, then split, palettegen and paletteuse in one filter chain, and an output file ending in .gif. This post builds the full command for your clip."}, {"q": "Why does my FFmpeg GIF look grainy or banded?", "a": "GIF has at most 256 colours. Without a palette built from the video, FFmpeg uses a generic one. palettegen picks colours from your clip and paletteuse maps frames onto them with dithering."}, {"q": "How do I make an FFmpeg GIF smaller?", "a": "Lower the frame rate, the width and the number of palette colours, or trim the clip with -t. The skill retries at 10 fps and 800 px, then trims to 15 seconds."}]
---

::: v-pre

# Turning an MP4 into a GIF with FFmpeg palettegen and paletteuse

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time>, updated <time datetime="2026-12-31">31 December 2026</time></p>

<p class="lead">GIFs still go where video does not: an email, a GitHub comment, a chat that will not autoplay MP4. FFmpeg converts one in a single command, and the quality depends on one idea: build a palette from the video first. This post walks through the exact filter chain the explain-to-customer skill uses for its preview GIFs, with numbers from a test run.</p>

## Get the command for your clip

Open the video, play it to the right spot and mark the start and the end.

:::

<GifCommand />

::: v-pre

`-ss` and `-t` come before `-i`, so FFmpeg jumps to the start instead of decoding everything before it. The fast way without any of this is `ffmpeg -i input.mp4 output.gif`, but it keeps the full size and frame rate and uses a generic palette.

## The command, piece by piece

```bash
ffmpeg -i demo.mp4 -vf "fps=12,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" demo.gif
```

This is the filter chain in the skill's [render-video.mjs](https://github.com/halitsever/explain-to-customer/blob/main/skills/explain-to-customer/scripts/render-video.mjs), which writes a `-preview.gif` next to every MP4 it renders. The parts:

- `fps=12`: keeps 12 frames per second. GIF size grows with every frame.
- `scale=960:-1:flags=lanczos`: 960 px wide, height kept in proportion, sharp downscale.
- `split[a][b]`: copies the stream: one for building the palette, one for the frames.
- `palettegen=max_colors=128:stats_mode=diff`: builds a palette from the clip, weighting pixels that change.
- `paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`: maps frames onto it with an ordered dither and redraws only the changed rectangle.

## Why the palette matters

A GIF frame can hold at most 256 colours. Without `palettegen`, FFmpeg uses a generic palette that knows nothing about your video, which is where banded gradients and speckled skin tones come from. `palettegen` looks at the actual frames and picks the colours they use. `paletteuse` then maps each frame to that palette.

`stats_mode=diff` tells `palettegen` to count only pixels that differ from the previous frame. In a screen recording or a UI walkthrough most of the frame is static, so the colours that matter are the moving ones: a cursor, a toast, a highlighted button.

`dither=bayer` uses an ordered, fixed pattern instead of error diffusion, so the dots sit in the same place from frame to frame. `bayer_scale` runs from 0 to 5. The FFmpeg filter docs describe the trade: a low value gives a more visible pattern and less banding, a high value a less visible pattern and more banding. `diff_mode=rectangle` limits the work to the part of the frame that changed.

## Two passes or one

Older guides run FFmpeg twice: once to write `palette.png`, once to apply it. The `split` form does both in one command and needs no temporary file. The result is the same idea.

## What we measured

We ran both commands with FFmpeg 6.1.1 on a 10 second, 1920 by 1080 test pattern (FFmpeg's own `testsrc2`, encoded to MP4 at CRF 20). At 12 fps and 960 px:

| Method | GIF size |
| --- | --- |
| no palette (`fps` and `scale` only) | 3.06 MB |
| palette chain above | 3.52 MB |

So the palette chain is not a size trick: on this clip it came out larger. What it buys is colour accuracy. A synthetic test pattern is not a screen recording either, so measure on your own clip.

## Fitting a size budget

The skill caps preview GIFs at 10 MB and steps down when a render is over, as its video reference ([reference/video.md](https://github.com/halitsever/explain-to-customer/blob/main/skills/explain-to-customer/reference/video.md)) describes:

1. 12 fps at 960 px.
2. 10 fps at 800 px.
3. 10 fps at 800 px, trimmed to the first 15 seconds.
4. Skip the GIF and say so.

To trim by hand, put `-t 15` before the output file. To shrink further, lower `max_colors` (64 often still looks fine for UI) or the width. Each halving of the width roughly quarters the pixels per frame.

## Loop forever, a few times or once

FFmpeg GIFs repeat forever unless you say otherwise. The [GIF muxer options](https://ffmpeg.org/ffmpeg-formats.html) control it, and they go right before the output file:

| Option | Result |
| --- | --- |
| `-loop 0` | repeats forever, the default |
| `-loop -1` | plays once and stops |
| `-final_delay 200` | holds the last frame for 2 seconds |

## GIF back to MP4

```bash
ffmpeg -i input.gif -movflags +faststart -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" output.mp4
```

H.264 with `yuv420p` needs an even width and height, and many GIFs have an odd one. The `scale` part rounds an odd side down by one pixel. Colours lost in the GIF do not come back.

## GIF or MP4

A short MP4 at the same size usually looks far better than a GIF, so the skill delivers the MP4 as the main file and the GIF as a preview for places that will not play video. If a platform accepts MP4, send that. The [CRF guide](/blog/ffmpeg-crf) covers how the skill sizes its MP4s, and the [product update video post](/blog/product-update-video-from-pull-request) covers the whole render.

## FAQ

### How do I convert MP4 to GIF with FFmpeg?

Run ffmpeg -i in.mp4 -vf with fps=12, a scale, then split, palettegen and paletteuse in one filter chain, and an output file ending in .gif. This post builds the full command for your clip.

### Why does my FFmpeg GIF look grainy or banded?

GIF has at most 256 colours. Without a palette built from the video, FFmpeg uses a generic one. palettegen picks colours from your clip and paletteuse maps frames onto them with dithering.

### How do I make an FFmpeg GIF smaller?

Lower the frame rate, the width and the number of palette colours, or trim the clip with -t. The skill retries at 10 fps and 800 px, then trims to 15 seconds.

## Related posts

- [Choosing an FFmpeg CRF for H.264, with faststart and yuv420p](/blog/ffmpeg-crf)
- [From pull request to a short product update video](/blog/product-update-video-from-pull-request)
- [A release notes template your clients will actually read](/blog/release-notes-template)
- [All posts](/blog/)

:::
