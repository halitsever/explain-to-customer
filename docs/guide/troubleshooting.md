---
description: "Fix common explain-to-customer problems: the skill not found, missing FFmpeg, Chrome or Node issues when rendering, macOS save permissions, fonts and large videos."
---

# Troubleshooting

### `/explain-to-customer` is not found
Run `/reload-skills`, or start a new Claude Code session. Check that `~/.claude/skills/explain-to-customer/SKILL.md` exists.

### FFmpeg is missing
Install it with `brew install ffmpeg`, `winget install Gyan.FFmpeg` or `sudo apt install ffmpeg`. Without admin rights, let the skill install a static build into its tool folder.

### The video render cannot launch Chrome
Run `setup.mjs` again. It downloads Playwright's headless Chromium shell into the shared Playwright cache if it is missing, and its JSON output names the browser path it uses.

### Rendering is slow, or the summary mentions a fallback engine
Video renders with HyperFrames by default. When Node is older than 22, HyperFrames is missing or its render fails, the skill switches to a Playwright engine that screenshots the paused timeline frame by frame and pipes the frames to FFmpeg. The result is the same, but it takes about 3 seconds per second of video instead of under one. Upgrading to Node 22 or newer brings back the faster engine.

### What does the setup download, and where does it go?
Run `node ~/.claude/skills/explain-to-customer/scripts/setup.mjs --dry-run` to see what is missing and roughly how many MB it would download (about 250 MB on a clean machine). The tools go into `~/.cache/explain-to-customer` on macOS and Linux and `%LOCALAPPDATA%\explain-to-customer` on Windows. Set `EXPLAIN_TO_CUSTOMER_HOME` to use another folder. Deleting that folder removes what the setup installed there; the Chromium shell stays in the shared Playwright cache.

### "Operation not permitted" when saving to the Desktop or Movies on macOS
Allow your terminal app in System Settings → Privacy & Security → Files and Folders, then run it again.

### A font falls back to a default one
The style's font is not in the tool folder yet. The skill installs it from Fontsource and renders again. Every font is checked for your language's letters before rendering.

### The video is over 25 MB
Long full-screen screenshot scenes make videos large. The skill re-encodes it smaller automatically; shorter scenes or fewer screenshots help more.

### Text runs off the edge of a scene
QA flags it as `safe-area` or `text-overflow`. The renderer has already shrunk the text to its minimum size, so the fix is shorter wording: pick `Shorter` at the approval step or edit that scene's text.

### My app needs a login for screenshots
Give the skill a local test account or a public route when it asks. It never uses real customer credentials, and the credentials file is deleted after the capture.

### I want the storyboard without rendering
Answer "Not now" to the setup question, or pick only `diagram`. You still get the storyboard, the Mermaid sources and the message.

### One output failed but the others arrived
That is on purpose. If the video fails, you still get the images, diagrams and message, and the summary says what failed and how to fix it. Fix that one thing and ask for only that format again, for example `/explain-to-customer HEAD video`.

### The output folder shows up in `git status`
When you save into the project, the skill offers to add the output folder to `.gitignore`. It changes `.gitignore` only if you say yes, and it never commits anything.

### Getting the latest version
Run `npx skills update explain-to-customer -g`. The skill installs from `main`, so fixes arrive with the next update.
