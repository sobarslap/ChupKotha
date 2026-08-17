/**
 * চুপকথা — playlist seeder
 *
 * Pulls real, legally-streamable tracks from three sources and writes
 * data/tracks.json, which the app reads at startup.
 *
 *   ROUTE 1  Jamendo      — Creative Commons, needs a free client_id
 *   ROUTE 2  Archive.org  — ONLY items with an explicit licence, or 78rpm
 *   ROUTE 3  Manual       — songs you pick yourself (MANUAL_PICKS below)
 *
 * Usage:
 *   JAMENDO_CLIENT_ID=xxxx npx tsx scripts/seed.ts
 *   npx tsx scripts/seed.ts --dry-run        show, don't write
 *   npx tsx scripts/seed.ts --skip-jamendo   routes 2 + 3 only
 *
 * ─────────────────────────────────────────────────────────────
 * WHY THE LICENCE FILTER MATTERS
 * Internet Archive hosting does NOT mean a recording is free to use.
 * Anyone can upload anything, and much of the Bengali music there is
 * unauthorised commercial rips. Tagore's *compositions* are public domain
 * (d. 1941), but each *recording* carries its own copyright — 60 years
 * from publication under Bangladesh's Copyright Act 2000. So this script
 * accepts an Archive item only if it either:
 *   (a) declares a licenseurl (Creative Commons / public domain), or
 *   (b) sits in the 78rpm collection (pre-1955, genuinely expired).
 * Everything else is rejected and logged so you can see what was skipped.
 * ─────────────────────────────────────────────────────────────
 */

import { writeFileSync, mkdirSync, existsSync, copyFileSync } from "fs";
import { dirname, resolve } from "path";

type MoodSlug = "tong" | "cox" | "borsha" | "raat";

interface SeedTrack {
  id: string;
  title: string;
  artist: string;
  artistUrl?: string;
  audioUrl: string;
  source: string;
  license: string;
  mood: MoodSlug;
}

const ARGS = process.argv.slice(2);
const DRY = ARGS.includes("--dry-run");
const SKIP_JAMENDO = ARGS.includes("--skip-jamendo");
const SKIP_ARCHIVE = ARGS.includes("--skip-archive");

// Your registered Jamendo Client ID. This is a PUBLIC identifier — safe in source.
// (The Client Secret is not, and is never used here.)
// Override with: JAMENDO_CLIENT_ID=xxxx npx tsx scripts/seed.ts
const CLIENT_ID = process.env.JAMENDO_CLIENT_ID || "03b2b9f5";
const OUT = resolve(process.cwd(), "data/tracks.json");
const MOODS: MoodSlug[] = ["tong", "cox", "borsha", "raat"];
const log = (s: string) => process.stderr.write(s + "\n");

/* ═══ ROUTE 1 — Jamendo ═══════════════════════════════════ */

const JAMENDO_TAGS: Record<MoodSlug, string> = {
  tong: "acoustic+folk",
  cox: "instrumental+chillout",
  borsha: "ambient+piano",
  raat: "ambient+slow",
};
const PER_MOOD = 8;

interface JamendoTrack {
  id: string; name: string; artist_name: string;
  audio: string; shareurl: string; license_ccurl: string;
}

async function fetchJamendo(mood: MoodSlug): Promise<SeedTrack[]> {
  if (!CLIENT_ID) return [];
  const url =
    `https://api.jamendo.com/v3.0/tracks/?client_id=${CLIENT_ID}` +
    `&format=json&limit=${PER_MOOD}&tags=${JAMENDO_TAGS[mood]}` +
    `&audioformat=mp32&order=popularity_total`;
  const res = await fetch(url);
  if (!res.ok) { log(`   ! Jamendo HTTP ${res.status} (${mood})`); return []; }
  const data = (await res.json()) as { results?: JamendoTrack[] };
  return (data.results ?? []).filter((t) => t.audio).map((t) => ({
    id: `jam-${t.id}`,
    title: t.name,
    artist: t.artist_name,
    artistUrl: t.shareurl,
    audioUrl: t.audio,
    source: "jamendo",
    license: t.license_ccurl || "CC",
    mood,
  }));
}

/* ═══ ROUTE 2 — Internet Archive ══════════════════════════ */

const ARCHIVE_QUERIES: { mood: MoodSlug; q: string }[] = [
  { mood: "tong",   q: "collection:(78rpm) AND language:(Bengali)" },
  { mood: "tong",   q: "collection:(78rpm) AND subject:(India)" },
  { mood: "raat",   q: "mediatype:(audio) AND subject:(sitar) AND licenseurl:(*creativecommons*)" },
  { mood: "borsha", q: "mediatype:(audio) AND subject:(ambient) AND licenseurl:(*creativecommons*)" },
  { mood: "cox",    q: "mediatype:(audio) AND subject:(folk) AND licenseurl:(*creativecommons*)" },
];

interface ArchiveDoc {
  identifier: string;
  title?: string | string[];
  creator?: string | string[];
  licenseurl?: string;
  collection?: string | string[];
}
interface ArchiveFile { name: string; format: string; }

const first = (v: string | string[] | undefined, fb: string) =>
  Array.isArray(v) ? v[0] ?? fb : v ?? fb;

async function searchArchive(q: string, rows = 6): Promise<ArchiveDoc[]> {
  const url =
    "https://archive.org/advancedsearch.php?q=" + encodeURIComponent(q) +
    "&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=creator&fl%5B%5D=licenseurl&fl%5B%5D=collection" +
    `&rows=${rows}&page=1&output=json`;
  const res = await fetch(url);
  if (!res.ok) { log(`   ! Archive search HTTP ${res.status}`); return []; }
  const data = (await res.json()) as { response?: { docs?: ArchiveDoc[] } };
  return data.response?.docs ?? [];
}

function isClear(doc: ArchiveDoc): boolean {
  const col = Array.isArray(doc.collection) ? doc.collection : [doc.collection ?? ""];
  if (col.includes("78rpm")) return true;
  const lic = (doc.licenseurl ?? "").toLowerCase();
  return lic.includes("creativecommons.org") || lic.includes("publicdomain");
}

async function filesFor(id: string): Promise<ArchiveFile[]> {
  const res = await fetch(`https://archive.org/metadata/${id}`);
  if (!res.ok) return [];
  const data = (await res.json()) as { files?: ArchiveFile[] };
  return data.files ?? [];
}

async function fetchArchive(mood: MoodSlug, q: string): Promise<SeedTrack[]> {
  const docs = await searchArchive(q);
  const out: SeedTrack[] = [];
  for (const doc of docs) {
    if (!isClear(doc)) { log(`   – skipped, no licence: ${doc.identifier}`); continue; }
    const mp3s = (await filesFor(doc.identifier))
      .filter((f) => f.name.toLowerCase().endsWith(".mp3"));
    for (const f of mp3s.slice(0, 2)) {
      out.push({
        id: `ia-${doc.identifier}-${f.name.replace(/[^a-z0-9]/gi, "").slice(0, 10)}`,
        title: f.name.replace(/\.mp3$/i, "").replace(/_/g, " ").slice(0, 80),
        artist: first(doc.creator, "Unknown"),
        artistUrl: `https://archive.org/details/${doc.identifier}`,
        audioUrl: `https://archive.org/download/${doc.identifier}/${encodeURIComponent(f.name)}`,
        source: "archive.org",
        license: doc.licenseurl ?? "78rpm / public domain",
        mood,
      });
    }
  }
  return out;
}

/* ═══ ROUTE 3 — Manual picks ══════════════════════════════
   Add songs you choose yourself.

   A) Internet Archive — open the item, right-click an MP3 under
      DOWNLOAD OPTIONS, Copy Link Address. Confirm the item declares
      a licence before using it.
   B) Artist gave permission — host the file yourself (Supabase Storage,
      Cloudflare R2) and paste that public URL. Keep the permission in writing.

   Do NOT paste Spotify or YouTube links. Neither will play, and both
   forbid it in their terms.
   ══════════════════════════════════════════════════════════ */

const MANUAL_PICKS: SeedTrack[] = [
  // {
  //   id: "man-1",
  //   title: "গানের নাম",
  //   artist: "শিল্পীর নাম",
  //   artistUrl: "https://instagram.com/artist",
  //   audioUrl: "https://xxxx.supabase.co/storage/v1/object/public/songs/track.mp3",
  //   source: "manual",
  //   license: "artist permission 2026-08-15",
  //   mood: "tong",
  // },
];

/* ═══ validate + write ════════════════════════════════════ */

async function alive(t: SeedTrack): Promise<boolean> {
  try {
    const res = await fetch(t.audioUrl, { method: "HEAD", redirect: "follow" });
    return res.ok;
  } catch { return false; }
}

async function main() {
  const all: SeedTrack[] = [];

  if (!SKIP_JAMENDO) {
    if (!CLIENT_ID) {
      log("! No JAMENDO_CLIENT_ID — skipping route 1.");
      log("  Free ID at https://developer.jamendo.com, then re-run:");
      log("  JAMENDO_CLIENT_ID=xxxx npx tsx scripts/seed.ts\n");
    } else {
      log("ROUTE 1 — Jamendo");
      for (const m of MOODS) {
        const r = await fetchJamendo(m);
        log(`   ${m}: ${r.length}`);
        all.push(...r);
      }
    }
  }

  if (!SKIP_ARCHIVE) {
    log("\nROUTE 2 — Internet Archive (licence-filtered)");
    for (const { mood, q } of ARCHIVE_QUERIES) {
      try {
        const r = await fetchArchive(mood, q);
        log(`   ${mood}: ${r.length} accepted`);
        all.push(...r);
      } catch (e) { log(`   ! ${mood} failed: ${String(e).slice(0, 70)}`); }
    }
  }

  if (MANUAL_PICKS.length) {
    log(`\nROUTE 3 — Manual: ${MANUAL_PICKS.length}`);
    all.push(...MANUAL_PICKS);
  }

  const seen = new Set<string>();
  const uniq = all.filter((t) => (seen.has(t.audioUrl) ? false : (seen.add(t.audioUrl), true)));

  log(`\nValidating ${uniq.length} URLs…`);
  const ok: SeedTrack[] = [];
  for (const t of uniq) {
    if (await alive(t)) ok.push(t);
    else log(`   – dead: ${t.title.slice(0, 40)}`);
  }

  log(`\nFinal: ${ok.length} playable   (${MOODS.map((m) => `${m}=${ok.filter((t) => t.mood === m).length}`).join("  ")})`);
  const thin = MOODS.filter((m) => ok.filter((t) => t.mood === m).length < 3);
  if (thin.length) log(`! Thin moods: ${thin.join(", ")} — widen queries or add MANUAL_PICKS.`);

  if (DRY) { log("\n--dry-run: nothing written."); console.log(JSON.stringify(ok, null, 2)); return; }

  // Never destroy a working playlist with an empty result.
  if (ok.length === 0) {
    log("\nNothing playable was found — leaving data/tracks.json untouched.");
    log("Check your network, or run with --dry-run to debug.");
    return;
  }

  // Back up whatever is there now, so a bad run is always reversible.
  if (existsSync(OUT)) {
    copyFileSync(OUT, OUT + ".bak");
    log(`\nBacked up existing playlist to ${OUT}.bak`);
  }

  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(ok, null, 2), "utf8");
  log(`Wrote ${ok.length} tracks to ${OUT}`);
  log("Restart the dev server to hear them.");
}

main().catch((e) => { log("Failed: " + String(e)); process.exit(1); });
