---
title: "FFmpeg CRF Explained: Pick a Value for H.264"
titleTemplate: false
description: "FFmpeg CRF for H.264 explained: the 0 to 51 scale, why +6 roughly halves the size, presets, a tested size table, and the faststart and yuv420p flags."
headline: "Choosing an FFmpeg CRF for H.264, with faststart and yuv420p"
date: "2026-11-28"
keyword: "ffmpeg crf"
faq: [{"q": "What is a good CRF value for FFmpeg?", "a": "FFmpeg's H.264 guide calls 17 to 28 the sane range, 23 the default and 17 or 18 visually lossless or nearly so. Pick the highest value whose output still looks right to you."}, {"q": "Does a lower CRF mean higher quality?", "a": "Yes. Lower CRF means higher quality and a bigger file. 0 is lossless for 8-bit x264 and 51 is the worst quality. Each +6 roughly halves the file size."}, {"q": "What does -movflags +faststart do?", "a": "It moves the moov atom, the index of the file, to the start, so a browser can begin playing the MP4 before the whole file has downloaded."}]
---

::: v-pre

# Choosing an FFmpeg CRF for H.264, with faststart and yuv420p

<p class="post-meta">By <a href="https://halit.org">Halit Sever</a> · <time datetime="2026-11-28">28 November 2026</time></p>

<p class="lead">CRF, constant rate factor, is the setting that decides how good an H.264 video looks and, as a side effect, how big the file is. FFmpeg's own guide calls it the recommended rate control for most uses. Here is what the numbers mean, what we measured on a test clip, and the two other flags the explain-to-customer skill always adds to its MP4s.</p>

## The scale

From [FFmpeg's H.264 encoding guide](https://trac.ffmpeg.org/wiki/Encode/H.264), for the libx264 encoder:

- The range is 0 to 51. 0 is lossless (8-bit only), 23 is the default, 51 is the worst.
- Lower is better quality and a bigger file.
- 17 to 28 is the sane range. 17 or 18 looks the same or nearly the same as the input.
- The scale is exponential: +6 roughly halves the bitrate, -6 roughly doubles it.

The guide's advice is to choose the highest CRF that still gives acceptable quality. If the output looks good, try a higher number. If it looks bad, go lower.

```bash
ffmpeg -i input.mov -c:v libx264 -crf 23 -preset medium output.mp4
```

## What we measured

We encoded the same 10 second, 1920 by 1080, 30 fps test clip (FFmpeg's `testsrc2` pattern) with FFmpeg 6.1.1, preset `medium`:

| CRF | File size |
| --- | --- |
| 18 | 12.5 MB |
| 20 | 10.5 MB |
| 23 | 8.0 MB |
| 24 | 7.1 MB |
| 28 | 3.8 MB |

From 18 to 24 the file dropped to 57 % of its size, and from 23 to 28 to 47 %, close to the guide's "+6 halves it". A test pattern is harder to compress than most real footage and easier than film grain, so treat the table as a shape, not a prediction for your video.

## Presets

CRF sets quality. The preset sets how hard the encoder works to reach it: `ultrafast` to `veryslow`, with `medium` as the default. A slower preset gives a smaller file at the same CRF. The guide's advice: use the slowest preset you have patience for. `-tune` adjusts for the content, for example `animation` or `stillimage`.

One limit to know: CRF does not let you hit an exact file size. If you need a size or bitrate ceiling, the guide points to two-pass encoding instead.

## How the skill uses CRF

The skill's [render-video.mjs](https://github.com/halitsever/explain-to-customer/blob/main/skills/explain-to-customer/scripts/render-video.mjs) renders through HyperFrames at CRF 20, then checks the result. Its video reference ([reference/video.md](https://github.com/halitsever/explain-to-customer/blob/main/skills/explain-to-customer/reference/video.md)) describes the rest: the file must be H.264, `yuv420p`, the right frame size and 30 fps. If the MP4 is over 25 MB, it re-encodes at CRF 24 and then at CRF 28 until it fits. That is the "+6 halves the size" rule used as a budget: two steps cover a file up to roughly four times too large.

25 MB is not arbitrary for a client video. It is the kind of size that still goes through as an email attachment or a chat upload.

## faststart

```bash
ffmpeg -i input.mp4 -c copy -movflags +faststart output.mp4
```

An MP4 has an index, the `moov` atom, that players need before they can show a frame. FFmpeg writes it at the end by default. `-movflags +faststart` moves it to the front, so a browser can start playing while the rest downloads. The guide recommends it for video watched in a browser.

We checked the atom order with `ffprobe -v trace` on our test file: without the flag, `mdat` (the video data) came first and `moov` last. After the `-c copy` remux above, `moov` came first. The remux does not re-encode, so it takes seconds.

## yuv420p

```bash
ffmpeg -i input.mov -c:v libx264 -crf 23 -pix_fmt yuv420p output.mp4
```

Some sources, such as screen recordings or PNG sequences, carry colour data that x264 can encode but many players cannot decode. The guide says QuickTime and most other players support only `yuv420p` for H.264, so add `-pix_fmt yuv420p` (or `-vf format=yuv420p`) for files people will open on their own devices. The skill always outputs `yuv420p`.

## A command for client videos

```bash
ffmpeg -i input.mov -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -movflags +faststart output.mp4
```

Start at 23, look at the result on the screen your client will use, and move up or down by two or three. For a short preview that plays where MP4 cannot, see [FFmpeg MP4 to GIF](/blog/ffmpeg-mp4-to-gif).

## FAQ

### What is a good CRF value for FFmpeg?

FFmpeg's H.264 guide calls 17 to 28 the sane range, 23 the default and 17 or 18 visually lossless or nearly so. Pick the highest value whose output still looks right to you.

### Does a lower CRF mean higher quality?

Yes. Lower CRF means higher quality and a bigger file. 0 is lossless for 8-bit x264 and 51 is the worst quality. Each +6 roughly halves the file size.

### What does -movflags +faststart do?

It moves the moov atom, the index of the file, to the start, so a browser can begin playing the MP4 before the whole file has downloaded.

## Related posts

- [Turning an MP4 into a GIF with FFmpeg palettegen and paletteuse](/blog/ffmpeg-mp4-to-gif)
- [From pull request to a short product update video](/blog/product-update-video-from-pull-request)
- [Frosted glass panels in CSS, with contrast that passes](/blog/glassmorphism-css)
- [All posts](/blog/)

:::
