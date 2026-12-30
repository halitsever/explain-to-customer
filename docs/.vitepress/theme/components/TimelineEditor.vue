<script setup lang="ts">
import { computed, ref } from "vue";
import { EXAMPLES, forMarkdown, parse, pieces } from "../timeline";

const picked = ref(0);
const code = ref(EXAMPLES[0][1]);
const copied = ref("");
const drawn = computed(() => parse(code.value));
const start = computed(() => {
  let n = 0;
  return drawn.value.sections.map((s) => (n += s.periods.length) - s.periods.length);
});
const single = computed(() => drawn.value.sections.length < 2 && !drawn.value.sections[0]?.name);

function load(i: number) {
  picked.value = i;
  code.value = EXAMPLES[i][1];
}

function turn(to: "LR" | "TD") {
  code.value = code.value.replace(/^(\s*timeline)(?:[ \t]+(?:LR|TD))?(?=\s|$)/im, to === "TD" ? "$1 TD" : "$1");
}

async function copy(what: string, text: string) {
  try {
    await navigator.clipboard.writeText(text);
    copied.value = what;
  } catch {
    copied.value = "failed";
  }
  setTimeout(() => (copied.value = ""), 2000);
}
</script>

<template>
  <section class="tl" aria-label="Mermaid timeline editor">
    <div class="tl-row">
      <button v-for="([name], i) in EXAMPLES" :key="name" type="button" :aria-pressed="picked === i" @click="load(i)">{{ name }}</button>
    </div>

    <div class="tl-view" :class="drawn.direction.toLowerCase()" role="img" :aria-label="`Preview: ${drawn.title || 'timeline'}`">
      <p v-if="drawn.title" class="tl-title">{{ drawn.title }}</p>
      <div class="tl-track">
        <div v-for="(section, s) in drawn.sections" :key="s" class="tl-section" :data-tone="s % 4">
          <p v-if="section.name" class="tl-name">{{ section.name }}</p>
          <div class="tl-periods">
            <div v-for="(period, p) in section.periods" :key="p" class="tl-period" :data-tone="single ? (start[s] + p) % 4 : s % 4">
              <p class="tl-head"><template v-for="(t, k) in pieces(period.name)" :key="k"><br v-if="k" />{{ t }}</template></p>
              <div>
                <p v-for="(event, e) in period.events" :key="e" class="tl-event">
                  <template v-for="(t, k) in pieces(event)" :key="k"><br v-if="k" />{{ t }}</template>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <ul v-if="drawn.problems.length" class="tl-problems" role="status">
      <li v-for="problem in drawn.problems" :key="problem">{{ problem }}</li>
    </ul>

    <label class="tl-code">
      Edit the code
      <textarea v-model="code" :rows="Math.min(16, code.split('\n').length + 1)" spellcheck="false" autocapitalize="off"></textarea>
    </label>
    <div class="tl-row">
      <button type="button" class="main" @click="copy('md', forMarkdown(code))">{{ copied === "md" ? "Copied" : "Copy for Markdown" }}</button>
      <button type="button" @click="copy('code', code)">{{ copied === "code" ? "Copied" : "Copy code only" }}</button>
      <button type="button" @click="turn(drawn.direction === 'TD' ? 'LR' : 'TD')">{{ drawn.direction === "TD" ? "Left to right" : "Top to bottom" }}</button>
    </div>
    <p v-if="copied === 'failed'" class="tl-note">The browser did not allow copying. Select the code and copy it by hand.</p>
    <p class="tl-note">This page draws the preview itself, following Mermaid's grammar. GitHub and other tools use their own colours.</p>
  </section>
</template>

<style scoped>
.tl { margin: 28px 0; padding: 18px; border: 1px solid var(--vp-c-border); border-radius: 14px; background: var(--vp-c-bg-elv); }
.tl p { margin: 0; line-height: 1.4; }
.tl-row { display: flex; flex-wrap: wrap; gap: 8px; }
.tl button { padding: 7px 13px; border: 1px solid var(--vp-c-border); border-radius: 9px; font-size: 14px; font-weight: 600; color: var(--vp-c-text-1); background: var(--vp-c-bg); }
.tl button:hover, .tl button[aria-pressed="true"] { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.tl button.main { border-color: var(--vp-button-brand-bg); color: var(--vp-button-brand-text); background: var(--vp-button-brand-bg); }
.tl :is(button, textarea):focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.tl-view { margin: 16px 0; padding: 16px; border-radius: 10px; overflow-x: auto; background: var(--vp-c-bg-alt); }
.tl-title { font-size: 17px; font-weight: 700; }
.tl-track { display: flex; gap: 10px; margin-top: 12px; }
.tl-section { flex: 1 0 auto; min-width: 0; }
.tl-name { padding: 5px 10px; border-radius: 7px; font-size: 13px; font-weight: 700; text-align: center; }
.tl-periods { display: flex; gap: 10px; margin-top: 8px; }
.tl-period { flex: 1 0 128px; width: 128px; }
.tl-head { padding: 9px 10px; border-radius: 7px; font-size: 14px; font-weight: 700; text-align: center; }
.tl-event { margin-top: 8px !important; padding: 8px 10px; border: 1px solid; border-radius: 7px; font-size: 13px; text-align: center; color: var(--vp-c-text-1); overflow-wrap: anywhere; }
.td .tl-track, .td .tl-periods { flex-direction: column; }
.td .tl-period { display: grid; grid-template-columns: minmax(90px, 140px) 1fr; gap: 8px 10px; flex: none; width: auto; }
.td .tl-head { align-self: start; }
.td .tl-event { text-align: left; }
.td .tl-event:first-child { margin-top: 0 !important; }
[data-tone="0"] { --tone: #a8462a; }
[data-tone="1"] { --tone: #2f6b5e; }
[data-tone="2"] { --tone: #6a4a8c; }
[data-tone="3"] { --tone: #7a5a12; }
.tl-name { color: #fff; background: var(--tone); }
.tl-head { color: #fff; background: var(--tone); }
.tl-event { border-color: var(--tone); background: var(--vp-c-bg-elv); }
.tl-problems { margin: 0 0 14px; padding: 0; list-style: none; font-size: 14px; line-height: 1.5; }
.tl-problems li { padding-left: 11px; border-left: 3px solid var(--vp-c-brand-1); }
.tl-code { display: block; margin-bottom: 12px; font-size: 14px; font-weight: 600; }
.tl-code textarea { display: block; width: 100%; margin-top: 6px; padding: 12px; border: 1px solid var(--vp-c-border); border-radius: 9px; font-family: var(--vp-font-family-mono); font-size: 16px; font-weight: 400; line-height: 1.5; white-space: pre; overflow-x: auto; color: var(--vp-c-text-1); background: var(--vp-c-bg); resize: vertical; }
.tl-note { margin-top: 12px !important; font-size: 13px; color: var(--vp-c-text-2); }
@media (min-width: 700px) { .tl-code textarea { font-size: 14px; } }
</style>
