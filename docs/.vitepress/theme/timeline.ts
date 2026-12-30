export interface Period {
  name: string;
  events: string[];
}

export interface Timeline {
  title: string;
  direction: "LR" | "TD";
  sections: { name: string; periods: Period[] }[];
  problems: string[];
}

const NAMED: Record<string, string> = { quot: '"', amp: "&", lt: "<", gt: ">", nbsp: "\u00a0" };

/** Mermaid takes #58; or #amp; before it reads the line, so the sign does not start a comment. */
const ENTITY = /#(\d+|quot|amp|lt|gt|nbsp);/g;
const hide = (line: string) => line.replace(ENTITY, "\ue000$1\ue001");
const show = (text: string) =>
  text.replace(/\ue000(\w+)\ue001/g, (_, id) => NAMED[id] ?? String.fromCodePoint(Math.min(Number(id), 0x10ffff))).trim();

/** Follows the token rules of Mermaid's own timeline.jison, where the first matching rule wins. */
export function parse(source: string): Timeline {
  const result: Timeline = { title: "", direction: "LR", sections: [], problems: [] };
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  let skipTo = 0;
  if (lines[0]?.trim() === "---") {
    const close = lines.indexOf("---", 1);
    if (close > 0) skipTo = close + 1;
  }
  let started = false;
  let period: Period | null = null;
  let described = -1;

  for (let i = skipTo; i < lines.length; i++) {
    const at = `Line ${i + 1}`;
    let rest = hide(lines[i]);
    if (/^\s*(```|~~~)/.test(rest)) {
      result.problems.push(`${at}: leave the code fence out here. "Copy for Markdown" adds it.`);
      continue;
    }
    if (described >= 0) {
      if (rest.includes("}")) described = -1;
      continue;
    }
    if (/^\s*%%/.test(rest)) continue;
    if (!started) {
      if (rest.trim() === "") continue;
      const head = /^\s*timeline(?:[ \t]+(LR|TD))?(?=\s|$)/i.exec(rest);
      if (!head) {
        result.problems.push(`${at}: the first line has to be the word timeline.`);
        return result;
      }
      if (head[1]) result.direction = head[1].toUpperCase() as "LR" | "TD";
      started = true;
      rest = rest.slice(head[0].length);
    }

    while (rest.trim() !== "") {
      rest = rest.trimStart();
      let m: RegExpExecArray | null;
      if (rest.startsWith("#")) {
        result.problems.push(`${at}: Mermaid drops "${show(rest).slice(0, 30)}", because # starts a comment here.`);
        break;
      }
      if ((m = /^title\s(.+)/i.exec(rest))) {
        result.title = show(m[1]);
      } else if (/^accDescr\s*\{/i.test(rest)) {
        if (!rest.includes("}")) described = i;
        break;
      } else if (/^acc(Title|Descr)\s*:/i.test(rest)) {
        if (/:\s*$/.test(rest) && !lines[i + 1]?.trim()) result.problems.push(`${at}: there is no text after ${rest.trim()}`);
        break;
      } else if (/^timeline/i.test(rest)) {
        result.problems.push(`${at}: a line cannot start with the word timeline again.`);
        break;
      } else if (/^section\s*$/i.test(rest)) {
        result.problems.push(`${at}: the section has no name.`);
        break;
      } else if ((m = /^section\s([^:]+)/i.exec(rest))) {
        result.sections.push({ name: show(m[1]), periods: [] });
        if (rest.length > m[0].length) {
          result.problems.push(`${at}: a section name cannot contain a colon.`);
          break;
        }
      } else if ((m = /^:\s((?:[^:]|:(?!\s|$))+)/.exec(rest)) && m[1].trim() !== "") {
        if (!period) {
          result.problems.push(`${at}: this event has no period in front of it.`);
          break;
        }
        period.events.push(show(m[1]));
      } else if (rest.startsWith(":")) {
        result.problems.push(
          rest.trim() === ":"
            ? `${at}: there is no event after the last colon.`
            : `${at}: a colon needs a space after it. A time cannot start a line as 09:30, write 09#58;30.`,
        );
        break;
      } else {
        m = /^[^#:]+/.exec(rest)!;
        period = { name: show(m[0]), events: [] };
        if (result.sections.length === 0) result.sections.push({ name: "", periods: [] });
        result.sections[result.sections.length - 1].periods.push(period);
      }
      rest = rest.slice(m![0].length);
    }
  }
  if (described >= 0) result.problems.push(`Line ${described + 1}: the description is never closed with }.`);
  if (!started) result.problems.push("Start with a line that says timeline.");
  return result;
}

export const forMarkdown = (code: string) => "```mermaid\n" + code.trim() + "\n```\n";

/** Mermaid breaks a line at <br>, in any of its spellings. */
export const pieces = (text: string) => text.split(/<br\s*\/?>/i);

export const EXAMPLES: [string, string][] = [
  [
    "Basic",
    `timeline
  title Checkout update rollout
  Week 1 : Saved cards
  Week 2 : One-page checkout
         : Address autocomplete
  Week 3 : Translated receipts`,
  ],
  [
    "With sections",
    `timeline
  title Mobile app release
  section Testing
    Week 1 : Internal testers
    Week 2 : Closed beta
  section Launch
    Week 3 : App Store review
    Week 4 : Public release`,
  ],
  [
    "Product roadmap",
    `timeline
  title Roadmap 2027
  section First half
    Q1 : Single sign-on : Audit log
    Q2 : Mobile app
  section Second half
    Q3 : Public API : Webhooks
    Q4 : Offline mode`,
  ],
  [
    "Project plan",
    `timeline
  title Website relaunch
  section Plan
    Phase 1 : Interviews<br>with customers
    Phase 2 : Sitemap : Wireframes
  section Build
    Phase 3 : Design : Content
    Phase 4 : Development
  section Go live
    Phase 5 : Test : Launch`,
  ],
  [
    "Company history",
    `timeline
  title Our story
  2019 : Two people, one desk
  2021 : First 100 customers
  2024 : Second office
  2026 : Open source release`,
  ],
  [
    "Day schedule",
    `timeline TD
  title Workshop day
  Morning : 09:30 Welcome
          : 10:00 Hands-on session
  Noon : 12:30 Lunch
  Afternoon : 13:30 Group work
            : 16:00 Results`,
  ],
];
