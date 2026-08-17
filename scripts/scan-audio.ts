/**
 * চুপকথা — audio folder scanner
 *
 * Reads every audio file in public/audio/ and regenerates data/tracks.json.
 * Artist and title are parsed from the filename; moods are assigned round-robin
 * unless the filename starts with a mood prefix.
 *
 *   npx tsx scripts/scan-audio.ts
 *   npx tsx scripts/scan-audio.ts --dry-run
 *
 * FILENAME FORMATS
 *   Artist - Title.mp3                  → parsed, mood assigned round-robin
 *   tong__Artist - Title.mp3            → forced into the "tong" mood
 *   Title.mp3                           → artist falls back to "অজানা"
 *
 * Mood prefixes: tong__  cox__  borsha__  raat__
 *
 * ─────────────────────────────────────────────────────────────
 * BEFORE YOU PUBLISH
 * Only put files here that you have the right to distribute:
 *   • your own recordings
 *   • Creative Commons / public-domain downloads (keep the licence note)
 *   • tracks an artist gave you written permission to use
 * Commercial releases ripped from streaming or download sites are not
 * licensed for republication, and a public deployment using them can be
 * taken down. Local testing is on you; a live site is a distribution.
 * ─────────────────────────────────────────────────────────────
 */

import { readdirSync, writeFileSync, existsSync, copyFileSync, mkdirSync } from "fs";
import { resolve, extname, basename } from "path";

type MoodSlug = "tong" | "cox" | "borsha" | "raat";
const MOODS: MoodSlug[] = ["tong", "cox", "borsha", "raat"];
const AUDIO_EXT = new Set([".mp3", ".m4a", ".ogg", ".wav", ".flac", ".aac", ".opus"]);

const DRY = process.argv.includes("--dry-run");
const AUDIO_DIR = resolve(process.cwd(), "public/audio");
const OUT = resolve(process.cwd(), "data/tracks.json");
const log = (s: string) => process.stderr.write(s + "\n");

interface Track {
  id: string;
  title: string;
  artist: string;
  audioUrl: string;
  source: string;
  license: string;
  mood: MoodSlug;
}

/** Strip the junk that download sites bake into filenames. */
function clean(s: string): string {
  let out = s;
  // strip bracketed site tags, e.g. "(mp3.pm)"
  out = out.replace(/[\(\[][^)\]]*[\)\]]/g, " ");
  // normalise separators before domain removal
  out = out.replace(/[_]+/g, " ");
  // strip any domain-looking token: word.tld, with or without www
  out = out.replace(/\b(?:www\.)?[a-z0-9][a-z0-9-]*\.(?:com|pm|net|bd|org|info|co|in|xyz)\b/gi, " ");
  // leftover bare site words
  out = out.replace(/\b(?:mp3|aimraj|bengali|banglasong|songs?bd)\b/gi, " ");
  out = out.replace(/\b(?:official|audio|video|lyrics?|full song|hd|hq|\d{3} ?kbps)\b/gi, " ");
  // leading track numbers like "3." or "03 -"
  out = out.replace(/^\s*\d{1,2}\s*[.\-–—]\s*/, "");
  // collapse whitespace, then trim stray punctuation from both ends
  out = out.replace(/\s{2,}/g, " ").trim();
  out = out.replace(/^[\s.\-–—]+|[\s.\-–—]+$/g, "").trim();
  return out;
}

function parse(file: string): { artist: string; title: string; forced?: MoodSlug } {
  let name = basename(file, extname(file));
  let forced: MoodSlug | undefined;

  const m = name.match(/^(tong|cox|borsha|raat)__(.*)$/i);
  if (m) {
    forced = m[1].toLowerCase() as MoodSlug;
    name = m[2];
  }

  // Clean the whole name FIRST, so site junk can't survive inside a split part.
  name = clean(name);

  const parts = name.split(/\s*[-–—]\s*/).map((x) => x.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const artist = parts[0];
    const title = parts
      .slice(1)
      .join(" - ")
      .replace(/^\s*\d{1,2}\s*[.\-–—]?\s*/, "")   // leading track number
      .trim();
    if (artist && title) return { artist, title, forced };
  }
  return { artist: "অজানা", title: name || basename(file, extname(file)), forced };
}

function main() {
  if (!existsSync(AUDIO_DIR)) {
    mkdirSync(AUDIO_DIR, { recursive: true });
    log(`Created ${AUDIO_DIR}. Put your audio files there and re-run.`);
    return;
  }

  const all = readdirSync(AUDIO_DIR)
    .filter((f) => AUDIO_EXT.has(extname(f).toLowerCase()))
    .sort();

  // If real music is present, drop the bundled demo pads so they don't mix in.
  const real = all.filter((f) => !/^demo-\d+\./i.test(f));
  const files = real.length > 0 ? real : all;
  if (real.length > 0 && real.length !== all.length) {
    log(`(ignoring ${all.length - real.length} bundled demo file(s))\n`);
  }

  if (files.length === 0) {
    log("No audio files found in public/audio/ — leaving data/tracks.json alone.");
    return;
  }

  log(`Found ${files.length} audio file(s).\n`);

  const tracks: Track[] = files.map((file, i) => {
    const { artist, title, forced } = parse(file);
    const mood = forced ?? MOODS[i % MOODS.length];
    log(`  [${mood.padEnd(6)}] ${artist} — ${title}`);
    return {
      id: `local-${i + 1}`,
      title,
      artist,
      audioUrl: `/audio/${encodeURIComponent(file)}`,
      source: "local",
      license: "local file — confirm you may distribute this before deploying",
      mood,
    };
  });

  const counts = MOODS.map((m) => `${m}=${tracks.filter((t) => t.mood === m).length}`).join("  ");
  log(`\n${tracks.length} tracks   (${counts})`);

  if (DRY) {
    log("\n--dry-run: nothing written.");
    return;
  }

  if (existsSync(OUT)) {
    copyFileSync(OUT, OUT + ".bak");
    log(`Backed up previous playlist to ${OUT}.bak`);
  }
  writeFileSync(OUT, JSON.stringify(tracks, null, 2), "utf8");
  log(`Wrote ${OUT}`);
  log("Restart the dev server to hear them.");
}

main();
