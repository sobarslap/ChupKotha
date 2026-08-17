"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MOODS, getMood, tracksForMood } from "@/data/moods";
import { MoodSlug, Track } from "@/lib/types";
import { loadPrefs, savePrefs, shuffle, Prefs } from "@/lib/prefs";
import { getEngine } from "@/lib/ambient-engine";
import { BRAND } from "@/lib/brand";
import Scene from "./Scene";
import EntryCurtain from "./EntryCurtain";
import PlayerPanel from "./PlayerPanel";
import MoodSwitcher from "./MoodSwitcher";
import AmbientPanel from "./AmbientPanel";
import SiteNav from "./SiteNav";

export default function TongApp() {
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [entered, setEntered] = useState(false);
  const [moodSlug, setMoodSlug] = useState<MoodSlug>("tong");
  const [queue, setQueue] = useState<Track[]>([]);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [ambientOn] = useState(true);
  const [ambientVols, setAmbientVols] = useState<Record<string, number>>({});
  const [ambientExpanded, setAmbientExpanded] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [engineLive, setEngineLive] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mood = getMood(moodSlug);
  const track = queue[idx] ?? null;

  useEffect(() => {
    const p = loadPrefs();
    setPrefs(p);
    setMoodSlug(p.lastMood);
    setEntered(p.hasEntered);
  }, []);

  const buildQueue = useCallback((slug: MoodSlug, p: Prefs) => {
    const all = tracksForMood(slug).filter((t) => !p.hiddenTracks.includes(t.id));
    const saved = p.shuffleOrder[slug];
    let ordered: Track[];
    if (saved && saved.length) {
      const byId = new Map(all.map((t) => [t.id, t]));
      ordered = saved.map((id) => byId.get(id)).filter(Boolean) as Track[];
      all.forEach((t) => {
        if (!saved.includes(t.id)) ordered.push(t);
      });
    } else {
      ordered = shuffle(all);
      p.shuffleOrder[slug] = ordered.map((t) => t.id);
      savePrefs(p);
    }
    return ordered;
  }, []);

  // Rebuild the queue ONLY when the mood actually changes.
  //
  // This effect used to depend on `prefs`, which meant every ambient-slider
  // drag (which writes to prefs) re-ran it and called setIdx(0) — snapping the
  // listener back to the first song mid-track. We read prefs through a ref so
  // changing the mix never touches playback.
  const prefsRef = useRef<Prefs | null>(null);
  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

  const ready = !!prefs;
  useEffect(() => {
    const p = prefsRef.current;
    if (!p) return;
    setQueue(buildQueue(moodSlug, p));
    setIdx(0);
    const m = getMood(moodSlug);
    const savedMix = p.ambientMix[moodSlug];
    const vols: Record<string, number> = {};
    m.ambient.forEach((l) => (vols[l.id] = savedMix?.[l.id] ?? l.defaultVolume));
    setAmbientVols(vols);
  }, [moodSlug, ready, buildQueue]);

  useEffect(() => {
    if (!entered) return;
    const engine = getEngine();
    engine.setEnabled(ambientOn);
    if (!ambientOn) return;
    const beds = mood.ambient.map((l) => ({
      id: l.id,
      url: l.audioUrl,
      volume: ambientVols[l.id] ?? l.defaultVolume,
    }));
    engine.crossfadeTo(beds, 4);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moodSlug, entered, ambientOn, engineLive]);

  // "Should the newly loaded track start playing?" — set when the user skips or
  // a track ends. React state never claims playback that hasn't happened yet.
  const autoAdvance = useRef(false);

  useEffect(() => {
    const a = audioRef.current;
    if (!a || !track) return;
    setAudioError(null);
    a.src = track.audioUrl;
    a.load();
    if (entered && autoAdvance.current) {
      autoAdvance.current = false;
      a.play().catch(() => setPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track?.id]);

  const onNext = useCallback(() => {
    autoAdvance.current = true;
    setIdx((i) => (queue.length ? (i + 1) % queue.length : 0));
  }, [queue.length]);

  const onPrev = useCallback(() => {
    const a = audioRef.current;
    if (a && a.currentTime > 3) {
      a.currentTime = 0;
      return;
    }
    autoAdvance.current = true;
    setIdx((i) => (queue.length ? (i - 1 + queue.length) % queue.length : 0));
  }, [queue.length]);

  // Read the element's ACTUAL state, never React state. The two can drift when
  // a play() promise rejects, and when they do the button feels dead for one
  // click. a.paused is always the truth.
  const onPlayPause = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (!a.paused) {
      a.pause();
    } else {
      setAudioError(null);
      a.play().catch((e) =>
        setAudioError("বাজানো যাচ্ছে না: " + (e?.name ?? "unknown"))
      );
    }
  }, []);

  const onSeek = useCallback((sec: number) => {
    const a = audioRef.current;
    if (a) a.currentTime = sec;
    setCurrent(sec);
  }, []);

  // Returning visitors skip the entry curtain (hasEntered is saved), which used
  // to mean onEnter never ran, getEngine().init() never ran, and no AudioContext
  // ever existed — so the ambient sliders moved but produced silence on every
  // visit after the first. Browsers only allow an AudioContext to start inside a
  // user gesture, so we arm a one-shot listener on the first interaction of any
  // kind and start (or resume) the engine there.
  useEffect(() => {
    if (!entered) return; // the curtain's own tap already handles first visits

    const engine = getEngine();
    if (engine.isRunning()) return;

    const start = () => {
      engine.init();
      if (engine.isRunning()) {
        setEngineLive(true); // re-runs the crossfade effect so beds actually start
        detach();
      }
    };
    const detach = () => {
      ["pointerdown", "touchstart", "keydown", "click"].forEach((ev) =>
        window.removeEventListener(ev, start)
      );
    };
    ["pointerdown", "touchstart", "keydown", "click"].forEach((ev) =>
      window.addEventListener(ev, start, { passive: true })
    );

    // Some browsers allow it immediately if the tab already has activation.
    engine.init();
    if (engine.isRunning()) {
      setEngineLive(true);
      detach();
    }

    return detach;
  }, [entered]);

  const onEnter = useCallback(() => {
    setEntered(true);
    getEngine().init(); // ambient needs the gesture; music waits for the button
    setEngineLive(getEngine().isRunning());
    if (prefs) {
      const p = { ...prefs, hasEntered: true };
      setPrefs(p);
      savePrefs(p);
    }
    // Deliberately do NOT autoplay. Starting paused keeps the button honest:
    // it shows ▶, and one click plays.
  }, [prefs]);

  const onSwitchMood = useCallback(
    (slug: MoodSlug) => {
      if (slug === moodSlug) return;
      setMoodSlug(slug);
      setPlaying(true);
      if (prefs) {
        const p = { ...prefs, lastMood: slug };
        setPrefs(p);
        savePrefs(p);
      }
    },
    [moodSlug, prefs]
  );

  const persistMix = useCallback(
    (mix: Record<string, number>) => {
      if (!prefs) return;
      const p = { ...prefs, ambientMix: { ...prefs.ambientMix, [moodSlug]: mix } };
      setPrefs(p);
      savePrefs(p);
    },
    [moodSlug, prefs]
  );

  const onVolumeChange = useCallback(
    (id: string, v: number) => {
      setAmbientVols((prev) => {
        const next = { ...prev, [id]: v };
        persistMix(next);
        return next;
      });
      getEngine().setLayerVolume(id, v);
    },
    [persistMix]
  );

  const lastLevels = useRef<Record<string, number>>({});
  const onToggleLayer = useCallback(
    (id: string) => {
      setAmbientVols((prev) => {
        const cur = prev[id] ?? 0;
        let v: number;
        if (cur > 0) {
          lastLevels.current[id] = cur;
          v = 0;
        } else {
          const def = mood.ambient.find((l) => l.id === id)?.defaultVolume ?? 40;
          v = lastLevels.current[id] ?? def;
        }
        const next = { ...prev, [id]: v };
        persistMix(next);
        getEngine().setLayerVolume(id, v);
        return next;
      });
    },
    [mood.ambient, persistMix]
  );

  // Restore this mood's default levels and clear its saved mix.
  const onResetAmbient = useCallback(() => {
    const m = getMood(moodSlug);
    const vols: Record<string, number> = {};
    m.ambient.forEach((l) => {
      vols[l.id] = l.defaultVolume;
      getEngine().setLayerVolume(l.id, l.defaultVolume);
    });
    setAmbientVols(vols);
    if (prefs) {
      const mix = { ...prefs.ambientMix };
      delete mix[moodSlug];
      const np = { ...prefs, ambientMix: mix };
      setPrefs(np);
      savePrefs(np);
    }
  }, [moodSlug, prefs]);

  const isFav = track ? (prefs?.favourites.includes(track.id) ?? false) : false;
  const onFav = useCallback(() => {
    if (!track || !prefs) return;
    const has = prefs.favourites.includes(track.id);
    const favourites = has ? prefs.favourites.filter((id) => id !== track.id) : [...prefs.favourites, track.id];
    const p = { ...prefs, favourites };
    setPrefs(p);
    savePrefs(p);
  }, [track, prefs]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!entered) return;
      const el = document.activeElement;
      const typing = el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA");
      if (typing) return;
      if (e.code === "Space") {
        e.preventDefault();
        onPlayPause();
      } else if (e.code === "ArrowRight") onNext();
      else if (e.code === "ArrowLeft") onPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [entered, onPlayPause, onNext, onPrev]);

  if (!prefs) return <div style={{ position: "fixed", inset: 0, background: "#14161f" }} />;

  return (
    <main
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        height: "100dvh",
        width: "100vw",
      }}
    >
      <Scene mood={mood} />

      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => {
          autoAdvance.current = true;
          onNext();
        }}
        onError={() => {
          setPlaying(false);
          const f = track?.audioUrl ? decodeURIComponent(track.audioUrl) : "";
          setAudioError(
            `গানের ফাইল পাওয়া যাচ্ছে না${f ? `: ${f}` : ""} — public/audio/ ফোল্ডারে ফাইলটি রাখুন।`
          );
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        preload="auto"
      />

      {!entered && <EntryCurtain mood={mood} onEnter={onEnter} />}

      {entered && (
        <>
          {/* Header with Clock (left) & English Spotify/YouTube Music buttons (right) */}
          <SiteNav mood={mood} track={track} />

          {/* Centered Main Stage */}
          <div
            style={{
              flex: 1,
              zIndex: 10,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "clamp(6px, 1.6vh, 16px)",
              padding: "clamp(54px, 7vh, 72px) 1rem 0",
              minHeight: 0,
            }}
          >
            {/* Site name as the hero, like Baje Ko Chiya Pasal — the mood is
                shown by the switcher at the bottom, not by the title. */}
            <h1
              style={{
                fontFamily: "var(--display)",
                fontSize: "clamp(2rem, 5.5vh, 4rem)",
                fontWeight: 700,
                color: "#ffffff",
                lineHeight: 1.05,
                textAlign: "center",
                textShadow: "0 2px 24px rgba(0, 0, 0, 0.75), 0 0 12px rgba(0, 0, 0, 0.5)",
                letterSpacing: "0.01em",
                transition: "all 0.5s ease",
              }}
            >
              {BRAND.nameBn}
            </h1>

            <p
              style={{
                fontFamily: "var(--display)",
                fontSize: "clamp(0.82rem, 1.9vh, 1.02rem)",
                color: "rgba(255,255,255,0.78)",
                textAlign: "center",
                marginTop: "-0.15rem",
                textShadow: "0 2px 14px rgba(0,0,0,0.7)",
                letterSpacing: "0.03em",
              }}
            >
              {mood.tagline}
            </p>

            {/* Centered Glassmorphic Player Card */}
            {/* Songs play from local files in public/audio/. */}
            <PlayerPanel
              mood={mood}
              track={track}
              playing={playing}
              current={current}
              duration={duration}
              isFav={isFav}
              onPlayPause={onPlayPause}
              onPrev={onPrev}
              onNext={onNext}
              onSeek={onSeek}
              onFav={onFav}
            />

            {/* Ambient sound mixer seamlessly positioned directly below player */}
            <AmbientPanel
              mood={mood}
              volumes={ambientVols}
              enabled={ambientOn}
              expanded={ambientExpanded}
              onVolumeChange={onVolumeChange}
              onToggleLayer={onToggleLayer}
              onToggleExpanded={() => setAmbientExpanded((v) => !v)}
                onReset={onResetAmbient}
            />
          </div>

          {/* Bottom Mood Switcher */}
          <div
            style={{
              zIndex: 30,
              padding: "clamp(8px, 1.8vh, 18px) 1rem clamp(12px, 2.4vh, 22px)",
              flexShrink: 0,
            }}
          >
            <MoodSwitcher moods={MOODS} current={moodSlug} onSwitch={onSwitchMood} />
          </div>
        </>
      )}
    </main>
  );
}
