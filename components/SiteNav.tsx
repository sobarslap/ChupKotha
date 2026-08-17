"use client";

import { Mood } from "@/lib/types";
import MoodClock from "./MoodClock";

export default function SiteNav({
  mood,
  track,
}: {
  mood: Mood;
  track: { title: string; artist: string } | null;
}) {
  const p = mood.palette;
  const q = track ? encodeURIComponent(`${track.title} ${track.artist}`) : "";

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "clamp(12px, 2.5vh, 24px) clamp(16px, 3.5vw, 36px)",
        pointerEvents: "none",
      }}
    >
      {/* Top left: just the time. No brand mark, no title. */}
      <div style={{ pointerEvents: "auto" }}>
        <MoodClock mood={mood} />
      </div>

      {/* Top Right: Spotify & YouTube Music (in English with official logos) */}
      <div style={{ display: "flex", gap: "clamp(6px, 1.2vw, 12px)", alignItems: "center", pointerEvents: "auto" }}>
        <a
          href={track ? `https://open.spotify.com/search/${q}` : "https://open.spotify.com"}
          target="_blank"
          rel="noopener noreferrer"
          style={btnPill(p)}
          title="Open in Spotify"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#1DB954" style={{ flexShrink: 0 }}>
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.485 17.31c-.215.353-.675.467-1.028.252-2.825-1.728-6.381-2.118-10.57-1.16-.402.092-.8-.16-.892-.562-.093-.402.16-.8.562-.892 4.588-1.047 8.528-.604 11.677 1.334.353.215.467.675.251 1.028zm1.464-3.255c-.27.442-.849.585-1.291.315-3.235-1.99-8.167-2.563-11.994-1.401-.497.151-1.025-.133-1.176-.63-.151-.497.133-1.025.63-1.176 4.375-1.328 9.813-.692 13.516 1.599.442.27.585.849.315 1.293zm.126-3.41c-3.878-2.302-10.28-2.515-13.992-1.388-.595.18-1.226-.157-1.406-.752-.18-.595.157-1.226.752-1.406 4.267-1.296 11.332-1.043 15.807 1.614.536.318.71 1.01.392 1.546-.318.536-1.01.71-1.553.386z"/>
          </svg>
          <span style={{ fontWeight: 500, letterSpacing: "-0.01em" }}>Spotify</span>
          <span style={{ opacity: 0.6, fontSize: "0.85em", marginLeft: -1 }}>↗</span>
        </a>

        <a
          href={track ? `https://music.youtube.com/search?q=${q}` : "https://music.youtube.com"}
          target="_blank"
          rel="noopener noreferrer"
          style={btnPill(p)}
          title="Open in YouTube Music"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#FF0000" style={{ flexShrink: 0 }}>
            <path d="M12 0C5.376 0 0 5.376 0 12s5.376 12 12 12 12-5.376 12-12S18.624 0 12 0zm0 19c-3.86 0-7-3.14-7-7s3.14-7 7-7 7 3.14 7 7-3.14 7-7 7zm0-11.5c-2.485 0-4.5 2.015-4.5 4.5s2.015 4.5 4.5 4.5 4.5-2.015 4.5-4.5-2.015-4.5-4.5-4.5zm-1 6.5v-4l3.5 2-3.5 2z"/>
          </svg>
          <span className="yt-label" style={{ fontWeight: 500, letterSpacing: "-0.01em" }}>YouTube<span className="yt-music"> Music</span></span>
          <span style={{ opacity: 0.6, fontSize: "0.85em", marginLeft: -1 }}>↗</span>
        </a>
      </div>
    </header>
  );
}

function btnPill(p: Mood["palette"]): React.CSSProperties {
  return {
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    fontSize: "clamp(0.78rem, 1.1vw, 0.88rem)",
    color: p.ink,
    background: "rgba(0, 0, 0, 0.38)",
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    borderRadius: 999,
    padding: "clamp(6px, 1vh, 8px) clamp(12px, 1.5vw, 16px)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
    whiteSpace: "nowrap",
    transition: "all 0.25s ease",
    textDecoration: "none",
  };
}
