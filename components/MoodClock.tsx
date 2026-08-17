"use client";

import { useEffect, useState } from "react";
import { Mood } from "@/lib/types";

const BN = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const toBn = (n: number | string) =>
  n.toString().split("").map((c) => (/\d/.test(c) ? BN[+c] : c)).join("");

/** Bengali time-of-day word from the actual hour (0–23), not from the mood. */
function partOfDay(h: number): string {
  if (h >= 4 && h < 6) return "ভোর";
  if (h >= 6 && h < 11) return "সকাল";
  if (h >= 11 && h < 15) return "দুপুর";
  if (h >= 15 && h < 18) return "বিকেল";
  if (h >= 18 && h < 20) return "সন্ধ্যা";
  return "রাত";
}

// Live Dhaka time. The label follows the real clock, so 9 AM reads সকাল
// no matter which mood is selected.
export default function MoodClock({ mood }: { mood: Mood }) {
  const [t, setT] = useState<{ time: string; part: string } | null>(null);
  const p = mood.palette;

  useEffect(() => {
    const tick = () => {
      const now = new Date(
        new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" })
      );
      const h = now.getHours();
      const h12 = h % 12 === 0 ? 12 : h % 12;
      setT({
        time: `${toBn(h12)}:${toBn(now.getMinutes().toString().padStart(2, "0"))}`,
        part: partOfDay(h),
      });
    };
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 9,
        padding: "8px 20px",
        borderRadius: 999,
        background: p.panel,
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.10)",
        whiteSpace: "nowrap",
        lineHeight: 1.6,
      }}
    >
      <span
        style={{
          fontFamily: "var(--display)",
          fontSize: "clamp(1rem, 2.4vw, 1.18rem)",
          color: p.ink,
        }}
      >
        {t?.time ?? "\u00A0\u00A0\u00A0\u00A0"}
      </span>
      <span
        style={{
          fontFamily: "var(--display)",
          fontSize: "clamp(0.85rem, 2vw, 0.98rem)",
          color: p.inkSoft,
        }}
      >
        {t?.part ?? ""}
      </span>
    </div>
  );
}
