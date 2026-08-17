import { Mood, Track } from "@/lib/types";
import seeded from "./tracks.json";

// ─────────────────────────────────────────────────────────────
// NOTE ON THE SEED AUDIO
// The track URLs below are PLACEHOLDERS chosen only so the player
// actually makes sound while you test the UI and functionality.
// They are royalty-free / public sample files, not the curated
// Bangla playlist. Replace them via data/tracks.json + the seed
// script once you've curated real tracks from Internet Archive /
// Jamendo. Everything else (moods, ambient, UI) is final.
// ─────────────────────────────────────────────────────────────

// Free-to-use sample music (Google's public sample bucket + Kevin MacLeod CC-BY via incompetech mirror on archive.org style hosts).
// These are stand-ins purely for testing playback/seek/next.
const SAMPLE = {
  s1: "https://storage.googleapis.com/media-session/sintel/snow-fight.mp3",
  s2: "https://storage.googleapis.com/media-session/elephants-dream/the-wires.mp3",
  s3: "https://storage.googleapis.com/media-session/big-buck-bunny/prelude.mp3",
  s4: "https://storage.googleapis.com/media-session/caminandes/original.mp3",
};

// Ambient loops — served locally from /public/ambient (see README for how to add real ones).
// Falls back gracefully if a file is missing.
const amb = (file: string) => `/ambient/${file}`;

export const MOODS: Mood[] = [
  {
    slug: "tong",
    nameBn: "সাঁঝবাতি",
    nameEn: "Shanjhbati",
    tagline: "সন্ধ্যা নামে, কেটলি বসে যায় চুলোয়",
    timeLabel: "সন্ধ্যা",
    imageUrl: "/scenes/tong.webp",
    spotifyPlaylistUrl: "", // paste your Spotify playlist link here
    palette: {
      bg: "#2b1d12",
      bgFar: "#4a3018",
      ink: "#f4e4c9",
      inkSoft: "#c9a878",
      panel: "rgba(30,20,12,0.65)",
      accent: "#e0a54a",
    },
    defaultStartHour: 17,
    defaultEndHour: 24,
    ambient: [
      { id: "street", label: "রাস্তা", audioUrl: amb("street.mp3"), defaultVolume: 81 },
      { id: "chatter", label: "আড্ডা", audioUrl: amb("chatter.mp3"), defaultVolume: 60 },
    ],
  },
  {
    slug: "cox",
    nameBn: "বালুবেলা",
    nameEn: "Balubela",
    tagline: "নোনা বাতাস আর একটা খোলা দুপুর",
    timeLabel: "দুপুর",
    imageUrl: "/scenes/cox.webp",
    spotifyPlaylistUrl: "", // paste your Spotify playlist link here
    palette: {
      bg: "#173a4a",
      bgFar: "#2d6b82",
      ink: "#e8f4f8",
      inkSoft: "#a8cdd9",
      panel: "rgba(15,40,55,0.65)",
      accent: "#5bb6d6",
    },
    defaultStartHour: 6,
    defaultEndHour: 17,
    ambient: [
      { id: "waves", label: "ঢেউ", audioUrl: amb("waves.mp3"), defaultVolume: 85 },
      { id: "wind", label: "বাতাস", audioUrl: amb("wind.mp3"), defaultVolume: 60 },
    ],
  },
  {
    slug: "borsha",
    nameBn: "শ্রাবণ",
    nameEn: "Srabon",
    tagline: "টিনের চালে সারাদিন, কোথাও যাওয়ার নেই",
    timeLabel: "বিকেল",
    imageUrl: "/scenes/borsha.webp",
    spotifyPlaylistUrl: "", // paste your Spotify playlist link here
    palette: {
      bg: "#2a3138",
      bgFar: "#3f4c52",
      ink: "#e4ece8",
      inkSoft: "#a7b7b2",
      panel: "rgba(30,38,42,0.65)",
      accent: "#8fa9a0",
    },
    defaultStartHour: -1, // weather-triggered, no fixed hours
    defaultEndHour: -1,
    ambient: [
      { id: "rain", label: "বৃষ্টি", audioUrl: amb("rain.mp3"), defaultVolume: 81 },
      { id: "thunder", label: "বজ্র", audioUrl: amb("thunder.mp3"), defaultVolume: 54 },
    ],
  },
  {
    slug: "raat",
    nameBn: "নিশীথ",
    nameEn: "Nishith",
    tagline: "শহর ঘুমিয়ে গেছে, তুমি জেগে",
    timeLabel: "রাত",
    imageUrl: "/scenes/raat.webp",
    spotifyPlaylistUrl: "", // paste your Spotify playlist link here
    palette: {
      bg: "#14161f",
      bgFar: "#20263a",
      ink: "#dfe3ee",
      inkSoft: "#8a92a8",
      panel: "rgba(16,18,26,0.68)",
      accent: "#7c8be0",
    },
    defaultStartHour: 0,
    defaultEndHour: 6,
    ambient: [
      { id: "traffic", label: "দূরের শহর", audioUrl: amb("traffic.mp3"), defaultVolume: 74 },
      { id: "wind", label: "বাতাস", audioUrl: amb("wind.mp3"), defaultVolume: 47 },
    ],
  },
];

export const TRACKS: Track[] = [
  // সাঁঝবাতি
  {
    id: "t1", title: "সন্ধ্যাবেলা", artist: "Placeholder Artist", audioUrl: SAMPLE.s1,
    source: "sample", license: "test-only", mood: "tong",
    lyrics: "সন্ধ্যা নামে ধীরে, চায়ের কাপে ধোঁয়া\nবেঞ্চের কোণে বসে, পুরনো কথা শোনা\n\nরেডিওতে বাজে সেই চেনা সুর\nমামা হাসে, দিন কেটে যায় বহুদূর\n\nএকটা কাপ, একটা গান\nএকটা সন্ধ্যা, একটা প্রাণ",
  },
  { id: "t2", title: "পুরনো রেডিও", artist: "Placeholder Artist", audioUrl: SAMPLE.s2, source: "sample", license: "test-only", mood: "tong" },
  { id: "t3", title: "চায়ের কাপ", artist: "Placeholder Artist", audioUrl: SAMPLE.s3, source: "sample", license: "test-only", mood: "tong" },
  // কক্সবাজার
  { id: "c1", title: "সমুদ্রপাড়", artist: "Placeholder Artist", audioUrl: SAMPLE.s4, source: "sample", license: "test-only", mood: "cox" },
  { id: "c2", title: "বালির ওপর", artist: "Placeholder Artist", audioUrl: SAMPLE.s1, source: "sample", license: "test-only", mood: "cox" },
  { id: "c3", title: "দিগন্ত", artist: "Placeholder Artist", audioUrl: SAMPLE.s2, source: "sample", license: "test-only", mood: "cox" },
  // বর্ষা
  {
    id: "b1", title: "বৃষ্টির দিন", artist: "Placeholder Artist", audioUrl: SAMPLE.s3,
    source: "sample", license: "test-only", mood: "borsha",
    lyrics: "টিনের চালে বৃষ্টি পড়ে টুপটাপ\nজানালার কাচে জমে আছে ভাপ\n\nআজ কোথাও যাওয়ার নেই তাড়া\nসারাটা দিন শুধু বৃষ্টির পাহারা",
  },
  { id: "b2", title: "জানালার পাশে", artist: "Placeholder Artist", audioUrl: SAMPLE.s4, source: "sample", license: "test-only", mood: "borsha" },
  { id: "b3", title: "মেঘলা", artist: "Placeholder Artist", audioUrl: SAMPLE.s1, source: "sample", license: "test-only", mood: "borsha" },
  // রাত জাগা
  { id: "r1", title: "নিঝুম রাত", artist: "Placeholder Artist", audioUrl: SAMPLE.s2, source: "sample", license: "test-only", mood: "raat" },
  { id: "r2", title: "শেষ প্রহর", artist: "Placeholder Artist", audioUrl: SAMPLE.s3, source: "sample", license: "test-only", mood: "raat" },
  { id: "r3", title: "একলা", artist: "Placeholder Artist", audioUrl: SAMPLE.s4, source: "sample", license: "test-only", mood: "raat" },
];

export function getMood(slug: string): Mood {
  return MOODS.find((m) => m.slug === slug) ?? MOODS[0];
}

// Tracks seeded by scripts/seed.ts take priority. If data/tracks.json is
// empty (or the seeder hasn't been run yet) we fall back to the built-in
// placeholder list so the app always plays something.
const SEEDED = seeded as unknown as Track[];
export const ACTIVE_TRACKS: Track[] = SEEDED.length > 0 ? SEEDED : TRACKS;

export function tracksForMood(slug: string): Track[] {
  const rows = ACTIVE_TRACKS.filter((t) => t.mood === slug);
  // if the seeder produced nothing for this mood, fall back for that mood only
  return rows.length ? rows : TRACKS.filter((t) => t.mood === slug);
}
