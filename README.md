# মামার টং — Mamar Tong

A single-screen ambient music experience. One tap to enter, then music plays and never stops. Four moods, each with its own songs, ambient soundscape, and palette. No search, no accounts, no library.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Tap the entry screen — audio starts. That's it.

> The seed tracks are **placeholder sample audio** so you can test playback, seeking, next/prev, mood switching, favourites, and keyboard controls right now. They are not the real playlist. See "Adding real songs" below.

## Pages

Five views, navigated by the top bar on desktop and a bottom tab bar on mobile:

| View | What it does |
|---|---|
| হোম | The player — mood switcher, ambient mixer, clock |
| আমাদের সম্পর্কে | About the project |
| গানের তালিকা | Full song list for the current mood, with search |
| গানের কথা | Lyrics for the playing track |
| যোগাযোগ | Contact details + form |

**Navigation is view state, not Next.js routing.** This is deliberate: routing would remount the `<audio>` element and stop the music every time someone changed page. The single audio element lives in `TongApp.tsx` and never unmounts, so playback survives navigation.

## Responsive behaviour

Tested with no horizontal overflow at 320, 390, 834, 1280, and 1440px.

- **≤860px** — top nav hides, bottom tab bar appears
- **≤380px or ≤640px tall** — tab bar shrinks, hero spacing tightens so nothing collides
- Fluid type throughout via `clamp()`; grids use `auto-fit` + `minmax` so columns collapse on their own
- `env(safe-area-inset-*)` respected for iPhone notch and home indicator
- Reduced-motion honoured; keyboard focus rings visible

## What to test

- **Entry curtain** — the tap unlocks audio (browsers block autoplay without a gesture)
- **Playback** — play/pause, prev/next, drag the seek bar, auto-advance at track end
- **Keyboard** — `Space` = play/pause, `←` `→` = prev/next
- **Four moods** — tap মামার টং / কক্সবাজার / বর্ষা / রাত জাগা along the bottom; scene, colours, and songs all change together
- **Ambient mixer** — the শব্দ button, bottom-right; sliders mix background layers (silent until you add ambient files — see below)
- **Personal layer** — favourite a track (★), refresh: your favourites, last mood, ambient mix, and shuffle order all persist. No login involved.
- **Clock** — live Dhaka time in Bengali; the time-of-day word (সন্ধ্যা / দুপুর / বিকেল / রাত) comes from the mood, so it changes as you switch
- **Ambient chips** — the layer names sit under the player and are tappable: tap to mute/unmute, tap ⌄ to open the sliders

## Architecture

```
app/                 Next.js App Router shell + globals
components/
  TongApp.tsx        orchestrator — all state, audio element, keyboard, mood switching
  Scene.tsx          per-mood flat SVG backdrop (placeholder for real illustration)
  EntryCurtain.tsx   tap-to-enter (the autoplay gesture)
  PlayerPanel.tsx    title, seek, transport, favourite
  AmbientPanel.tsx   Web Audio volume sliders
  MoodSwitcher.tsx   the four words
  TopBar.tsx         Dhaka clock, presence, outbound Spotify/YT links
lib/
  ambient-engine.ts  Web Audio: one looping GainNode per layer, slow fades, crossfade
  prefs.ts           localStorage personal layer (anonymous, no PII)
  types.ts
data/moods.ts        the four moods + seed tracks (edit this to add songs)
scripts/seed.ts      pulls Creative Commons tracks from Jamendo by mood tag
```

Music runs through a plain `<audio>` element; ambience runs through the Web Audio API. They're independent on purpose — the radio can go quiet while the rain keeps falling.

## Adding real songs

Two ways, easiest first.

**By hand** — edit the `TRACKS` array in `data/moods.ts`. Each row needs a real, directly-streamable `audioUrl`. Good sources:
- **Internet Archive** — old Bangla / Rabindra Sangeet (public domain: Tagore d. 1941). Verify each item's rights field. Hotlinking allowed.
- **Jamendo** — Creative Commons, streaming URLs, free.
- **Independent artists** — with written permission + credit.

Avoid: Spotify and YouTube (both technically block this — see the design doc), and Nazrul compositions (not public domain until 2036 under Bangladesh's life+60 term).

**With the seed script** — pull a batch from Jamendo automatically:

```bash
# get a free client_id at developer.jamendo.com
JAMENDO_CLIENT_ID=xxxx npx tsx scripts/seed.ts
```

It prints a ready-to-paste `TRACKS` array. Review it, drop it into `data/moods.ts`.

## Swapping in real illustrations

The built-in scenes are hand-drawn SVG. They carry the atmosphere, but a commissioned or generated raster illustration (like Baje Ko Chiya Pasal uses) will always look richer.

To swap one in:

1. Drop the image in `public/scenes/` — e.g. `public/scenes/tong.jpg`
2. Add one line to that mood in `data/moods.ts`:

```ts
{
  slug: "tong",
  nameBn: "মামার টং",
  imageUrl: "/scenes/tong.jpg",   // <- add this
  ...
}
```

That's it. The SVG is bypassed and the image is used, with the same tonal wash and vignette applied on top so the player stays readable. Mix and match freely — some moods can use images while others stay SVG.

Aim for landscape, at least 1920px wide, and busy at the edges but calm in the centre (the player sits there).

## Adding ambient sound

Drop MP3 loops into `public/ambient/` named to match `data/moods.ts` (`rain.mp3`, `kettle.mp3`, `waves.mp3`, …). Free CC0 loops at freesound.org. Until you add them the app runs fine — missing files are skipped silently.

## Security notes

v1 has **no accounts, no payments, no server-stored personal data**, so most of a standard pre-launch audit doesn't apply. What's already baked in:

- **No hardcoded secrets.** Nothing sensitive in source. `.env` is gitignored; `.env.example` documents variables with placeholders.
- **Security headers** set in `next.config.mjs` (`X-Content-Type-Options`, `X-Frame-Options`, HSTS, Referrer-Policy).
- **No PII in localStorage** — only an anonymous device ID and playback preferences. No emails, names, or tokens.

When you wire Supabase later:
- Turn on **Row Level Security** for every table before using the anon key client-side.
- The **service role key is server-side only** — never prefix it with `NEXT_PUBLIC_`.
- Re-run the attacker's-perspective checks from your security guide against any new endpoints.

## Deploy

Push to GitHub, import into Vercel, deploy. No env vars needed for the UI. Add Supabase vars later if you move tracks into a database.
