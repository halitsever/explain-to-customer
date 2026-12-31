<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from "vue";
import { gifCommand } from "../gif-command";

const sizes = [
  { name: "Sharp", width: 960, fps: 12, colors: 128 },
  { name: "Smaller", width: 800, fps: 10, colors: 128 },
  { name: "Smallest", width: 480, fps: 10, colors: 64 },
];

const form = reactive({ file: "input.mp4", start: 0, end: 0, width: 960, fps: 12, colors: 128, loop: "forever" as "forever" | "once" });
const video = ref<HTMLVideoElement>();
const url = ref("");
const natural = ref({ width: 0, height: 0, duration: 0 });
const broken = ref(false);
const copied = ref("");

function open(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;
  if (url.value) URL.revokeObjectURL(url.value);
  url.value = URL.createObjectURL(file);
  broken.value = false;
  natural.value = { width: 0, height: 0, duration: 0 };
  Object.assign(form, { file: file.name, start: 0, end: 0 });
}
onBeforeUnmount(() => url.value && URL.revokeObjectURL(url.value));

function loaded() {
  const el = video.value;
  if (!el) return;
  natural.value = { width: el.videoWidth, height: el.videoHeight, duration: Number.isFinite(el.duration) ? el.duration : 0 };
  if (el.videoWidth && form.width > el.videoWidth) form.width = el.videoWidth;
}

function mark(which: "start" | "end") {
  if (video.value) form[which] = Number(video.value.currentTime.toFixed(2));
}

function pick(size: (typeof sizes)[number]) {
  form.width = natural.value.width ? Math.min(size.width, natural.value.width) : size.width;
  form.fps = size.fps;
  form.colors = size.colors;
}

const command = computed(() => gifCommand(form));
const wrong = computed(() => form.end > 0 && form.end <= form.start);
const facts = computed(() => {
  const end = form.end || natural.value.duration;
  if (!end || end <= form.start || !(form.fps > 0)) return "";
  const length = end - form.start;
  const height = natural.value.width ? `, ${form.width} × ${Math.round((form.width * natural.value.height) / natural.value.width)} px` : "";
  return `${Number(length.toFixed(2))} seconds, about ${Math.round(length * form.fps)} frames${height}.`;
});

async function copy() {
  try {
    await navigator.clipboard.writeText(command.value);
    copied.value = "Copied";
  } catch {
    copied.value = "Select the text";
  }
  setTimeout(() => (copied.value = ""), 2000);
}
</script>

<template>
  <div class="gc">
    <label class="gc-file">Open your video<input type="file" accept="video/*,.mkv,.mov" @change="open" /></label>
    <template v-if="url && !broken">
      <video ref="video" :src="url" controls muted playsinline @loadedmetadata="loaded" @error="broken = true"></video>
      <div class="gc-row">
        <button type="button" @click="mark('start')">Start here</button>
        <button type="button" @click="mark('end')">End here</button>
      </div>
    </template>
    <p v-else-if="broken" class="gc-note">Your browser cannot play this file. FFmpeg may still read it, so type the times below.</p>
    <p v-else class="gc-note">The video stays on your computer. Without one, fill in the fields.</p>

    <div class="gc-row" role="group" aria-label="Size">
      <button v-for="size in sizes" :key="size.name" type="button" :aria-pressed="form.fps === size.fps && form.colors === size.colors && (form.width === size.width || form.width === natural.width)" @click="pick(size)">{{ size.name }}</button>
    </div>
    <div class="gc-fields">
      <label>Start (seconds)<input v-model.number="form.start" type="number" min="0" step="0.1" /></label>
      <label>End (0 = to the end)<input v-model.number="form.end" type="number" min="0" step="0.1" /></label>
      <label>Width (px)<input v-model.number="form.width" type="number" min="16" step="10" /></label>
      <label>Loop<select v-model="form.loop"><option value="forever">Forever</option><option value="once">Play once</option></select></label>
    </div>

    <div aria-live="polite">
      <p v-if="wrong" class="gc-wrong">The end is before the start, so the command runs to the end of the video.</p>
      <code class="gc-code">{{ command }}</code>
      <button type="button" class="main" @click="copy">{{ copied || "Copy command" }}</button>
      <p v-if="facts" class="gc-note">{{ facts }}</p>
    </div>
  </div>
</template>

<style scoped>
.gc { margin: 28px 0; padding: 18px; border: 1px solid var(--vp-c-border); border-radius: 14px; background: var(--vp-c-bg-elv); }
.gc label { display: block; font-size: 14px; font-weight: 600; line-height: 1.4; }
.gc-file input { display: block; width: 100%; margin-top: 8px; font-size: 14px; font-weight: 400; }
.gc video { display: block; width: 100%; max-height: 360px; margin-top: 14px; border-radius: 10px; background: #000; }
.gc-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.gc button { padding: 8px 14px; border: 1px solid var(--vp-c-border); border-radius: 9px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); background: var(--vp-c-bg); }
.gc button:hover, .gc button[aria-pressed="true"] { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.gc button.main, .gc button.main:hover { margin-top: 10px; border-color: var(--vp-button-brand-bg); color: var(--vp-button-brand-text); background: var(--vp-button-brand-bg); }
.gc :is(button, input, select):focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.gc-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 12px; margin: 14px 0 16px; }
.gc-fields :is(input, select) { display: block; width: 100%; height: 42px; margin-top: 6px; padding: 0 11px; border: 1px solid var(--vp-c-border); border-radius: 9px; font-size: 16px; font-weight: 400; color: var(--vp-c-text-1); background: var(--vp-c-bg); }
.gc-code { display: block; padding: 12px 14px; border-radius: 10px; font-size: 13.5px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--vp-c-text-1); background: var(--vp-c-bg-alt); }
.gc .gc-note { margin: 10px 0 0; font-size: 13px; line-height: 1.5; color: var(--vp-c-text-2); }
.gc .gc-wrong { margin: 0 0 10px; padding-left: 11px; border-left: 3px solid var(--vp-c-brand-1); font-size: 14px; line-height: 1.5; }
</style>
