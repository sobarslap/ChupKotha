"use client";

import { Mood } from "@/lib/types";
import { BRAND } from "@/lib/brand";

export default function EntryCurtain({
  mood,
  onEnter,
}: {
  mood: Mood;
  onEnter: () => void;
}) {
  return (
    <button
      onClick={onEnter}
      aria-label="ভেতরে আসুন"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1.5rem",
        background: `linear-gradient(180deg, ${mood.palette.bgFar} 0%, ${mood.palette.bg} 100%)`,
        color: mood.palette.ink,
        textAlign: "center",
        padding: "2rem",
      }}
    >
      <div
        style={{
          fontFamily: "var(--display)",
          fontSize: "clamp(2.5rem, 9vw, 5.5rem)",
          fontWeight: 600,
          lineHeight: 1.1,
        }}
      >
        {BRAND.nameBn}
      </div>
      <div
        style={{
          fontSize: "clamp(1rem, 3.5vw, 1.4rem)",
          color: mood.palette.inkSoft,
          fontWeight: 300,
          letterSpacing: "0.02em",
        }}
      >
        {BRAND.tagline}
      </div>
      <div
        style={{
          marginTop: "1rem",
          fontSize: "0.85rem",
          color: mood.palette.inkSoft,
          opacity: 0.6,
        }}
      >
        বসুন, চা আসছে · ছুঁয়ে দিন
      </div>
    </button>
  );
}
