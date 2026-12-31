export interface GifOptions {
  file: string;
  start: number;
  /** End of the clip in seconds. 0 means until the end of the video. */
  end: number;
  width: number;
  fps: number;
  colors: number;
  loop: "forever" | "once";
}

/** Double quotes work in sh and in the Windows prompt. Characters sh would read inside them need single quotes. */
export function quote(name: string): string {
  const safe = name.startsWith("-") ? `./${name}` : name;
  if (/^[\w@%+=:,./-]+$/.test(safe)) return safe;
  if (/[$`"\\!]/.test(safe)) return `'${safe.replace(/'/g, `'\\''`)}'`;
  return `"${safe}"`;
}

const clamp = (value: number, min: number, max: number, fallback: number) =>
  Number.isFinite(value) && value > 0 ? Math.min(max, Math.max(min, Math.round(value))) : fallback;

/** At most two decimals and never 1e-7 style numbers. */
const seconds = (value: number) => String(Number(Math.max(0, value || 0).toFixed(2)));

export function gifCommand(options: GifOptions): string {
  const file = options.file.trim() || "input.mp4";
  const output = `${file.replace(/\.[^./\\]+$/, "")}.gif`;
  const start = Math.max(0, options.start || 0);
  const end = Math.max(0, options.end || 0);
  const width = clamp(options.width, 16, 3840, 960);
  const fps = clamp(options.fps, 1, 50, 12);
  const colors = clamp(options.colors, 4, 256, 128);

  const parts = ["ffmpeg"];
  if (start > 0) parts.push("-ss", seconds(start));
  if (end > start) parts.push("-t", seconds(end - start));
  parts.push("-i", quote(file));
  parts.push(
    "-vf",
    `"fps=${fps},scale=${width}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=${colors}:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle"`,
  );
  if (options.loop === "once") parts.push("-loop", "-1");
  parts.push(quote(output));
  return parts.join(" ");
}
