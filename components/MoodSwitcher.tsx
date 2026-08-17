"use client";

import { Mood, MoodSlug } from "@/lib/types";

export default function MoodSwitcher({
  moods,
  current,
  onSwitch,
}: {
  moods: Mood[];
  current: MoodSlug;
  onSwitch: (slug: MoodSlug) => void;
}) {
  return (
    <nav
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "clamp(6px, 1.8vw, 16px)",
        padding: "clamp(8px, 1.5vh, 14px) clamp(12px, 3vw, 24px)",
        background: "rgba(0, 0, 0, 0.42)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        borderRadius: 999,
        border: "1px solid rgba(255, 255, 255, 0.12)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
        maxWidth: "fit-content",
        margin: "0 auto",
        pointerEvents: "auto",
      }}
    >
      {moods.map((m) => {
        const isActive = m.slug === current;
        return (
          <button
            key={m.slug}
            onClick={() => onSwitch(m.slug)}
            aria-current={isActive}
            style={{
              fontFamily: "var(--display)",
              fontSize: "clamp(0.85rem, 1.4vw, 1.05rem)",
              fontWeight: isActive ? 600 : 400,
              color: isActive ? "#ffffff" : "rgba(255, 255, 255, 0.65)",
              background: isActive ? "rgba(255, 255, 255, 0.18)" : "transparent",
              padding: "clamp(5px, 0.8vh, 7px) clamp(10px, 1.6vw, 16px)",
              borderRadius: 999,
              border: `1px solid ${isActive ? "rgba(255, 255, 255, 0.25)" : "transparent"}`,
              boxShadow: isActive ? "0 2px 10px rgba(0,0,0,0.2)" : "none",
              whiteSpace: "nowrap",
              transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
              cursor: "pointer",
            }}
          >
            {m.nameBn}
          </button>
        );
      })}
    </nav>
  );
}
