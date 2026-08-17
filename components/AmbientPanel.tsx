"use client";

import { Mood } from "@/lib/types";

export default function AmbientPanel({
  mood,
  volumes,
  enabled,
  expanded,
  onVolumeChange,
  onToggleLayer,
  onToggleExpanded,
  onReset,
}: {
  mood: Mood;
  volumes: Record<string, number>;
  enabled: boolean;
  expanded: boolean;
  onVolumeChange: (id: string, v: number) => void;
  onToggleLayer: (id: string) => void;
  onToggleExpanded: () => void;
  onReset: () => void;
}) {
  const p = mood.palette;

  return (
    <div
      style={{
        width: "min(92vw, 370px)",
        margin: "0 auto",
        flexShrink: 0,
        background: "rgba(0, 0, 0, 0.38)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderRadius: 18,
        border: "1px solid rgba(255, 255, 255, 0.10)",
        padding: expanded ? "10px 14px 12px" : "8px 14px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
        transition: "all 0.25s ease",
      }}
    >
      {/* Sound toggles row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "nowrap", overflowX: "auto" }}>
          {mood.ambient.map((l) => {
            const v = volumes[l.id] ?? l.defaultVolume;
            const on = enabled && v > 0;
            return (
              <button
                key={l.id}
                onClick={() => onToggleLayer(l.id)}
                aria-pressed={on}
                title={on ? `${l.label} বন্ধ করুন` : `${l.label} চালু করুন`}
                style={{
                  fontSize: "clamp(11px, 1.6vh, 12px)",
                  padding: "4px 10px",
                  borderRadius: 999,
                  color: on ? "#ffffff" : p.inkSoft,
                  background: on ? "rgba(255, 255, 255, 0.22)" : "rgba(255, 255, 255, 0.06)",
                  border: `1px solid ${on ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.08)"}`,
                  opacity: on ? 1 : 0.65,
                  transition: "all 0.2s ease",
                  whiteSpace: "nowrap",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: on ? "#10b981" : "rgba(255,255,255,0.3)",
                  }}
                />
                <span>{l.label}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={onToggleExpanded}
          aria-label={expanded ? "শব্দ নিয়ন্ত্রণ বন্ধ করুন" : "শব্দ নিয়ন্ত্রণ খুলুন"}
          title={expanded ? "Hide Volume Sliders" : "Adjust Volumes"}
          style={{
            fontSize: 12,
            color: p.inkSoft,
            padding: "4px 8px",
            borderRadius: 6,
            background: "rgba(255, 255, 255, 0.06)",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            gap: 4,
            transition: "background 0.2s ease",
          }}
        >
          <span style={{ fontSize: 11, opacity: 0.8 }}>শব্দ</span>
          <span
            style={{
              display: "inline-block",
              transform: expanded ? "rotate(180deg)" : "none",
              transition: "transform 0.2s ease",
              fontSize: 10,
            }}
          >
            ▼
          </span>
        </button>
      </div>

      {/* Volume sliders when expanded */}
      {expanded && (
        <div style={{ marginTop: 10, paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          {mood.ambient.map((l) => (
            <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 11, color: p.inkSoft, width: 44, flexShrink: 0 }}>{l.label}</span>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(volumes[l.id] ?? l.defaultVolume)}
                disabled={!enabled}
                onChange={(e) => onVolumeChange(l.id, Number(e.target.value))}
                aria-label={l.label}
                style={{ flex: 1, accentColor: p.accent, height: 3, opacity: enabled ? 1 : 0.4 }}
              />
              <span style={{ fontSize: 10, color: p.inkSoft, width: 22, textAlign: "right", opacity: 0.8 }}>
                {Math.round(volumes[l.id] ?? l.defaultVolume)}%
              </span>
            </div>
          ))}

          <button
            onClick={onReset}
            style={{
              marginTop: 4,
              fontSize: "clamp(10px, 1.7vw, 11.5px)",
              color: p.inkSoft,
              opacity: 0.75,
              padding: "4px 2px",
              width: "100%",
              textAlign: "center",
            }}
          >
            শব্দ রিসেট করুন
          </button>
        </div>
      )}
    </div>
  );
}
