"use client";

import { Mood, Track } from "@/lib/types";

function fmt(sec: number): string {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function PlayerPanel({
  mood,
  track,
  playing,
  current,
  duration,
  isFav,
  onPlayPause,
  onPrev,
  onNext,
  onSeek,
  onFav,
}: {
  mood: Mood;
  track: Track | null;
  playing: boolean;
  current: number;
  duration: number;
  isFav: boolean;
  onPlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (sec: number) => void;
  onFav: () => void;
}) {
  const p = mood.palette;

  return (
    <div
      style={{
        width: "min(92vw, 370px)",
        margin: "0 auto",
        flexShrink: 0,
        background: "rgba(0, 0, 0, 0.42)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        borderRadius: 22,
        padding: "clamp(14px, 2.4vh, 20px) clamp(16px, 3.5vw, 24px)",
        border: "1px solid rgba(255, 255, 255, 0.12)",
        boxShadow: "0 12px 36px rgba(0, 0, 0, 0.35)",
        textAlign: "center",
        color: p.ink,
      }}
    >
      {/* Radio indicator */}
      <div
        style={{
          fontSize: 12,
          color: p.inkSoft,
          marginBottom: 10,
          letterSpacing: "0.08em",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: playing ? "#10b981" : p.inkSoft,
            boxShadow: playing ? "0 0 8px #10b981" : "none",
            transition: "all 0.3s ease",
          }}
        />
        <span>রেডিও</span>
      </div>

      {/* Song Title */}
      <div
        style={{
          fontFamily: "var(--display)",
          fontSize: "clamp(1.15rem, 2.6vh, 1.35rem)",
          fontWeight: 600,
          color: p.ink,
          marginBottom: 3,
          lineHeight: 1.2,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {track?.title ?? "গান নির্বাচন করা হচ্ছে..."}
      </div>

      {/* Artist */}
      <div
        style={{
          fontSize: "clamp(0.8rem, 1.8vh, 0.9rem)",
          color: p.inkSoft,
          marginBottom: "clamp(10px, 1.8vh, 16px)",
          opacity: 0.85,
        }}
      >
        {track?.artist ?? "Mamar Tong Playlist"}
      </div>

      {/* Seekbar */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "clamp(10px, 1.8vh, 16px)" }}>
        <span style={{ fontSize: 11, color: p.inkSoft, width: 30, textAlign: "right", opacity: 0.8 }}>
          {fmt(current)}
        </span>
        <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center" }}>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={current}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="seek track"
            style={{
              width: "100%",
              height: 4,
              accentColor: p.accent,
            }}
          />
        </div>
        <span style={{ fontSize: 11, color: p.inkSoft, width: 30, textAlign: "left", opacity: 0.8 }}>
          {fmt(duration)}
        </span>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <button
          onClick={onPrev}
          aria-label="আগের গান"
          style={ctrlBtn(p.ink)}
          title="Previous Track"
        >
          ‹
        </button>

        <button
          onClick={onPlayPause}
          aria-label={playing ? "থামান" : "বাজান"}
          title={playing ? "Pause" : "Play"}
          style={{
            width: "clamp(42px, 5.6vh, 48px)",
            height: "clamp(42px, 5.6vh, 48px)",
            borderRadius: "50%",
            background: "rgba(255, 255, 255, 0.22)",
            backdropFilter: "blur(8px)",
            color: "#ffffff",
            fontSize: playing ? 13 : 15,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid rgba(255, 255, 255, 0.35)",
            boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
            transition: "all 0.2s ease",
            paddingLeft: playing ? 0 : 2,
          }}
        >
          {playing ? "❚❚" : "▶"}
        </button>

        <button
          onClick={onNext}
          aria-label="পরের গান"
          style={ctrlBtn(p.ink)}
          title="Next Track"
        >
          ›
        </button>
      </div>

      {/* Footer message / Favorite */}
      <div
        style={{
          marginTop: "clamp(10px, 1.8vh, 14px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
        }}
      >
        <span
          style={{
            fontSize: "clamp(11px, 1.9vw, 12.5px)",
            color: p.inkSoft,
            opacity: 0.8,
            fontFamily: "var(--display)",
            letterSpacing: "0.02em",
          }}
        >
          বাজছে ধীরে, শুনছে শহর
        </span>
      </div>
    </div>
  );
}

function ctrlBtn(color: string): React.CSSProperties {
  return {
    width: "clamp(32px, 4.4vh, 36px)",
    height: "clamp(32px, 4.4vh, 36px)",
    borderRadius: "50%",
    background: "rgba(255, 255, 255, 0.08)",
    backdropFilter: "blur(6px)",
    color,
    fontSize: 20,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid rgba(255, 255, 255, 0.10)",
    transition: "background 0.2s ease, transform 0.15s ease",
  };
}
