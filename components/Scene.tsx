"use client";

import { Mood } from "@/lib/types";
import { MOODS } from "@/data/moods";

export default function Scene({ mood, dim = false }: { mood: Mood; dim?: boolean }) {
  const p = mood.palette;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 0, overflow: "hidden", pointerEvents: "none" }} aria-hidden="true">
      {/* Pre-rendered background layers for seamless cross-fading */}
      {MOODS.map((m) => {
        const isActive = m.slug === mood.slug;
        return (
          <div
            key={m.slug}
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `url(${m.imageUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              opacity: isActive ? 1 : 0,
              transform: isActive ? "scale(1)" : "scale(1.03)",
              transition: "opacity 0.9s cubic-bezier(0.4, 0, 0.2, 1), transform 1.2s cubic-bezier(0.4, 0, 0.2, 1)",
              filter: "brightness(0.92) contrast(1.05)",
            }}
          />
        );
      })}

      {/* Mood color wash layer */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: p.bg,
          mixBlendMode: "multiply",
          opacity: 0.35,
          transition: "background 0.9s ease, opacity 0.9s ease",
        }}
      />

      {/* Cinematic Vignette Overlay (keeps center & text readable like bajekochiya) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,${
            dim ? 0.72 : 0.18
          }) 0%, rgba(0,0,0,${dim ? 0.82 : 0.32}) 62%, rgba(0,0,0,${dim ? 0.9 : 0.52}) 100%)`,
          transition: "background 0.8s ease",
        }}
      />

      {/* Subtle top/bottom edge gradient for header & footer contrast */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(0,0,0,0.30) 0%, transparent 14%, transparent 86%, rgba(0,0,0,0.34) 100%)",
        }}
      />
    </div>
  );
}

type P = Mood["palette"];
const D = "#000";

/* ═══ সাঁঝবাতি — a crowded Dhaka tea stall ═══════════════ */
function TongScene({ p }: { p: P }) {
  return (
    <g>
      <rect x="0" y="0" width="1400" height="850" fill={p.bgFar} />
      <rect x="0" y="470" width="1400" height="380" fill={p.bg} opacity="0.45" />

      {/* corrugated back wall */}
      {[...Array(46)].map((_, i) => (
        <rect key={`w${i}`} x={i * 31} y="150" width="15" height="340" fill={D} opacity={i % 2 ? 0.1 : 0.05} />
      ))}

      {/* awning with scalloped edge */}
      <rect x="0" y="70" width="1400" height="52" fill={p.accent} opacity="0.3" />
      {[...Array(20)].map((_, i) => (
        <rect key={`st${i}`} x={i * 70} y="70" width="35" height="52" fill={D} opacity="0.12" />
      ))}
      {[...Array(28)].map((_, i) => (
        <path key={`sc${i}`} d={`M${i * 50} 122 l25 28 l25 -28 z`} fill={p.accent} opacity={i % 2 ? 0.36 : 0.22} />
      ))}

      {/* two strings of bunting */}
      <path d="M10 200 Q350 250 700 205 Q1050 160 1390 212" stroke={p.inkSoft} strokeWidth="2" fill="none" opacity="0.42" />
      {[...Array(21)].map((_, i) => {
        const x = 30 + i * 65;
        const y = 207 + Math.sin(i * 0.62) * 20;
        return <path key={`b1${i}`} d={`M${x} ${y} l11 24 l11 -24 z`} fill={p.accent} opacity={0.26 + (i % 4) * 0.1} />;
      })}
      <path d="M10 262 Q350 306 700 266 Q1050 226 1390 272" stroke={p.inkSoft} strokeWidth="1.6" fill="none" opacity="0.3" />
      {[...Array(21)].map((_, i) => {
        const x = 45 + i * 65;
        const y = 268 + Math.sin(i * 0.62) * 18;
        return <path key={`b2${i}`} d={`M${x} ${y} l9 19 l9 -19 z`} fill={p.accent} opacity={0.18 + (i % 3) * 0.08} />;
      })}

      {/* left shelving — jars, packets, biscuit tins */}
      <rect x="40" y="290" width="285" height="230" fill={D} opacity="0.26" />
      {[0, 1, 2, 3].map((r) => (
        <g key={`ls${r}`}>
          <rect x="40" y={290 + r * 58} width="285" height="6" fill={p.accent} opacity="0.42" />
          {[0, 1, 2, 3, 4].map((c) => {
            const kind = (r + c) % 3;
            const x = 50 + c * 55;
            const y = 296 + r * 58;
            return kind === 0 ? (
              <rect key={c} x={x} y={y} width="38" height="46" rx="5" fill={p.accent} opacity="0.2" />
            ) : kind === 1 ? (
              <g key={c}>
                <rect x={x + 3} y={y + 6} width="32" height="40" rx="3" fill={p.accent} opacity="0.28" />
                <rect x={x + 3} y={y + 6} width="32" height="9" fill={D} opacity="0.22" />
              </g>
            ) : (
              <circle key={c} cx={x + 19} cy={y + 26} r="19" fill={p.accent} opacity="0.16" />
            );
          })}
        </g>
      ))}

      {/* hanging snack packets */}
      {[...Array(9)].map((_, i) => (
        <g key={`hp${i}`}>
          <line x1={370 + i * 26} y1="300" x2={370 + i * 26} y2="330" stroke={p.inkSoft} strokeWidth="1" opacity="0.3" />
          <rect x={362 + i * 26} y="330" width="17" height="26" rx="2" fill={p.accent} opacity={0.18 + (i % 3) * 0.08} />
        </g>
      ))}

      {/* right shelving + the radio */}
      <rect x="1060" y="300" width="300" height="215" fill={D} opacity="0.26" />
      <rect x="1060" y="300" width="300" height="6" fill={p.accent} opacity="0.42" />
      <rect x="1060" y="400" width="300" height="6" fill={p.accent} opacity="0.42" />
      <rect x="1060" y="500" width="300" height="6" fill={p.accent} opacity="0.42" />
      {/* radio body */}
      <rect x="1100" y="316" width="176" height="82" rx="9" fill={p.accent} opacity="0.55" />
      <rect x="1108" y="324" width="90" height="52" rx="4" fill={D} opacity="0.3" />
      {[...Array(9)].map((_, i) => (
        <rect key={`g${i}`} x={1114 + i * 10} y="330" width="5" height="40" rx="2" fill={p.accent} opacity="0.35" />
      ))}
      <circle cx="1234" cy="343" r="17" fill={D} opacity="0.4" />
      <circle cx="1234" cy="343" r="10" fill={p.accent} opacity="0.75" />
      <circle cx="1234" cy="378" r="11" fill={D} opacity="0.35" />
      <line x1="1266" y1="316" x2="1320" y2="222" stroke={p.inkSoft} strokeWidth="3" opacity="0.5" />
      <circle cx="1320" cy="220" r="4" fill={p.inkSoft} opacity="0.5" />
      <text x="1300" y="272" fontSize="34" fill={p.ink} opacity="0.36">♪</text>
      <text x="1342" y="308" fontSize="24" fill={p.ink} opacity="0.26">♫</text>
      {/* bottles on lower shelf */}
      {[...Array(7)].map((_, i) => (
        <g key={`bo${i}`}>
          <rect x={1078 + i * 38} y="424" width="21" height="62" rx="4" fill={p.accent} opacity={0.2 + (i % 3) * 0.08} />
          <rect x={1084 + i * 38} y="414" width="9" height="14" fill={p.accent} opacity="0.3" />
        </g>
      ))}

      {/* hanging bulbs — three, one bright */}
      {[
        [700, 1, 22],
        [430, 0.45, 15],
        [980, 0.45, 15],
      ].map(([x, o, r], i) => (
        <g key={`bulb${i}`}>
          <line x1={x} y1="122" x2={x} y2={252 - (r as number)} stroke={p.inkSoft} strokeWidth="2.4" opacity="0.5" />
          <circle cx={x as number} cy={262} r={r as number} fill={p.accent} opacity={0.95 * (o as number)} />
          <circle cx={x as number} cy={262} r={(r as number) * 3} fill={p.accent} opacity={0.15 * (o as number)} />
          <circle cx={x as number} cy={262} r={(r as number) * 6} fill={p.accent} opacity={0.06 * (o as number)} />
        </g>
      ))}

      {/* wind chime */}
      <line x1="1180" y1="122" x2="1180" y2="180" stroke={p.inkSoft} strokeWidth="1.5" opacity="0.4" />
      <ellipse cx="1180" cy="184" rx="26" ry="7" fill={p.accent} opacity="0.35" />
      {[...Array(6)].map((_, i) => (
        <line key={`ch${i}`} x1={1158 + i * 9} y1="188" x2={1158 + i * 9} y2={214 + (i % 3) * 14} stroke={p.inkSoft} strokeWidth="2" opacity="0.34" />
      ))}

      {/* counter */}
      <rect x="120" y="520" width="1160" height="30" rx="6" fill={p.accent} opacity="0.5" />
      <rect x="145" y="550" width="1110" height="210" fill={D} opacity="0.32" />
      {[...Array(11)].map((_, i) => (
        <line key={`cp${i}`} x1={190 + i * 100} y1="556" x2={190 + i * 100} y2="756" stroke={p.accent} strokeWidth="1.5" opacity="0.16" />
      ))}

      {/* stove + kettle + steam */}
      <rect x="270" y="492" width="106" height="26" rx="5" fill={D} opacity="0.4" />
      <ellipse cx="323" cy="500" rx="44" ry="9" fill={p.accent} opacity="0.35" />
      <path d="M288 500 q0 -58 35 -58 q35 0 35 58 z" fill={p.accent} opacity="0.65" />
      <rect x="312" y="428" width="22" height="14" rx="3" fill={p.accent} opacity="0.78" />
      <path d="M358 466 q30 -9 23 -34" stroke={p.accent} strokeWidth="7" fill="none" opacity="0.6" />
      <path d="M323 420 q16 -34 0 -60 q-16 -26 7 -52" stroke={p.ink} strokeWidth="4.5" fill="none" opacity="0.3" strokeLinecap="round" />
      <path d="M350 426 q12 -28 1 -48" stroke={p.ink} strokeWidth="3" fill="none" opacity="0.2" strokeLinecap="round" />
      <path d="M298 424 q-11 -26 0 -44" stroke={p.ink} strokeWidth="2.5" fill="none" opacity="0.15" strokeLinecap="round" />

      {/* row of tea glasses */}
      {[...Array(9)].map((_, i) => {
        const x = 760 + i * 34;
        return (
          <g key={`tg${i}`}>
            <rect x={x} y="480" width="23" height="34" rx="3" fill={p.accent} opacity="0.4" />
            <rect x={x} y="492" width="23" height="22" rx="2" fill={p.accent} opacity="0.62" />
            <ellipse cx={x + 11} cy="480" rx="11" ry="3" fill={p.ink} opacity="0.18" />
          </g>
        );
      })}
      {/* stacked plates + snacks */}
      {[...Array(4)].map((_, i) => (
        <ellipse key={`pl${i}`} cx="620" cy={512 - i * 7} rx="38" ry="8" fill={p.accent} opacity={0.22 + i * 0.05} />
      ))}
      {[...Array(6)].map((_, i) => (
        <circle key={`sn${i}`} cx={540 + (i % 3) * 22} cy={490 + Math.floor(i / 3) * 16} r="10" fill={p.accent} opacity="0.3" />
      ))}

      {/* stall owner pouring tea */}
      <g opacity="0.6">
        <circle cx="1000" cy="430" r="32" fill={D} />
        <path d="M966 424 q34 -30 68 0 z" fill={D} />
        <path d="M948 520 q52 -68 104 0 z" fill={D} />
        <path d="M1040 470 q30 6 34 34" stroke={D} strokeWidth="13" fill="none" strokeLinecap="round" />
      </g>
      {/* second worker */}
      <g opacity="0.42">
        <circle cx="880" cy="452" r="26" fill={D} />
        <path d="M846 520 q34 -50 68 0 z" fill={D} />
      </g>

      {/* foreground customers, cropped by the frame */}
      <g opacity="0.66">
        <circle cx="170" cy="672" r="46" fill={D} />
        <path d="M96 850 q74 -122 148 0 z" fill={D} />
      </g>
      <g opacity="0.52">
        <circle cx="1210" cy="700" r="42" fill={D} />
        <path d="M1144 850 q66 -112 132 0 z" fill={D} />
      </g>
      <g opacity="0.4">
        <circle cx="470" cy="748" r="36" fill={D} />
        <path d="M414 850 q56 -92 112 0 z" fill={D} />
      </g>
      <g opacity="0.32">
        <circle cx="800" cy="776" r="33" fill={D} />
        <path d="M748 850 q52 -84 104 0 z" fill={D} />
      </g>
      {/* a raised glass in the foreground */}
      <g opacity="0.45">
        <rect x="300" y="700" width="30" height="44" rx="4" fill={D} />
        <path d="M290 700 q25 -16 50 0 z" fill={D} />
      </g>
    </g>
  );
}

/* ═══ কক্সবাজার — the long beach ══════════════════════════ */
function CoxScene({ p }: { p: P }) {
  return (
    <g>
      <rect x="0" y="0" width="1400" height="470" fill={p.bgFar} />
      {[...Array(9)].map((_, i) => (
        <rect key={`hz${i}`} x="0" y={30 + i * 46} width="1400" height="26" fill={p.ink} opacity={0.025 + i * 0.009} />
      ))}
      {/* clouds */}
      {[
        [260, 120, 130],
        [700, 88, 96],
        [1120, 140, 150],
        [480, 190, 78],
      ].map(([x, y, w], i) => (
        <g key={`cl${i}`} opacity="0.16">
          <ellipse cx={x as number} cy={y as number} rx={w as number} ry={(w as number) * 0.3} fill={p.ink} />
          <ellipse cx={(x as number) - (w as number) * 0.4} cy={(y as number) + 10} rx={(w as number) * 0.55} ry={(w as number) * 0.22} fill={p.ink} />
        </g>
      ))}

      <circle cx="1010" cy="230" r="66" fill={p.accent} opacity="0.5" />
      <circle cx="1010" cy="230" r="150" fill={p.accent} opacity="0.11" />
      <circle cx="1010" cy="230" r="250" fill={p.accent} opacity="0.05" />

      {/* sea */}
      <rect x="0" y="440" width="1400" height="230" fill={p.accent} opacity="0.3" />
      {[...Array(13)].map((_, i) => (
        <path
          key={`wv${i}`}
          d={`M0 ${462 + i * 18} q70 -10 140 0 t140 0 t140 0 t140 0 t140 0 t140 0 t140 0 t140 0 t140 0 t140 0`}
          stroke={p.ink}
          strokeWidth="1.7"
          fill="none"
          opacity={0.17 - i * 0.01}
        />
      ))}
      {/* sun glitter path */}
      {[...Array(20)].map((_, i) => (
        <rect
          key={`gl${i}`}
          x={960 + ((i * 43) % 110) - 20}
          y={452 + i * 10}
          width={52 - i * 1.6}
          height="3"
          fill={p.accent}
          opacity={0.32 - i * 0.012}
        />
      ))}
      {/* breaking surf */}
      <path d="M0 668 q90 -20 180 0 t180 0 t180 0 t180 0 t180 0 t180 0 t180 0 t180 0" stroke={p.ink} strokeWidth="5" fill="none" opacity="0.24" />

      {/* wet sand + dry sand */}
      <path d="M0 680 q350 -30 700 8 q350 38 700 -14 L1400 850 L0 850 Z" fill={p.bg} opacity="0.6" />
      <path d="M0 700 q350 -26 700 8 q350 34 700 -12" stroke={p.ink} strokeWidth="2" fill="none" opacity="0.14" />
      {[...Array(9)].map((_, i) => (
        <path
          key={`rp${i}`}
          d={`M0 ${736 + i * 14} q350 -${10 + i} 700 ${4 + i} q350 ${14 + i} 700 -${6 + i}`}
          stroke={p.ink}
          strokeWidth="1"
          fill="none"
          opacity="0.07"
        />
      ))}

      {/* umbrellas + chairs */}
      {[
        [170, 686, 1],
        [400, 700, 0.86],
        [1180, 690, 0.94],
      ].map(([x, y, s], i) => (
        <g key={`um${i}`} opacity="0.42">
          <line x1={x as number} y1={y as number} x2={x as number} y2={(y as number) - 68 * (s as number)} stroke={D} strokeWidth="3.5" />
          <path
            d={`M${(x as number) - 54 * (s as number)} ${(y as number) - 64 * (s as number)} q${54 * (s as number)} ${-40 * (s as number)} ${108 * (s as number)} 0 z`}
            fill={D}
          />
          <rect x={(x as number) + 20} y={(y as number) - 22} width="42" height="8" rx="3" fill={D} opacity="0.8" />
        </g>
      ))}

      {/* fishing boat on the water */}
      <g opacity="0.4">
        <path d="M560 604 q52 26 104 0 l-14 20 l-76 0 z" fill={D} />
        <line x1="612" y1="604" x2="612" y2="546" stroke={D} strokeWidth="3" />
        <path d="M612 548 l40 44 l-40 0 z" fill={D} opacity="0.7" />
      </g>

      {/* gulls at several depths */}
      {[
        [240, 176, 1],
        [316, 138, 0.85],
        [700, 118, 0.7],
        [762, 164, 0.62],
        [1160, 200, 0.5],
      ].map(([x, y, s], i) => (
        <path
          key={`gu${i}`}
          d={`M${x} ${y} q${13 * (s as number)} ${-12 * (s as number)} ${26 * (s as number)} 0 q${13 * (s as number)} ${-12 * (s as number)} ${26 * (s as number)} 0`}
          stroke={p.ink}
          strokeWidth={2.4 * (s as number)}
          fill="none"
          opacity="0.48"
        />
      ))}

      {/* two figures walking the tideline */}
      <g opacity="0.44">
        <circle cx="880" cy="712" r="18" fill={D} />
        <path d="M862 850 q18 -104 36 0 z" fill={D} />
      </g>
      <g opacity="0.36">
        <circle cx="922" cy="720" r="15" fill={D} />
        <path d="M907 850 q15 -92 30 0 z" fill={D} />
      </g>
    </g>
  );
}

/* ═══ বর্ষা — monsoon street from under a tin roof ════════ */
function BorshaScene({ p }: { p: P }) {
  return (
    <g>
      <rect x="0" y="0" width="1400" height="850" fill={p.bgFar} />

      {/* far buildings, blurred by rain */}
      {[...Array(13)].map((_, i) => (
        <rect key={`fb${i}`} x={i * 112 - 20} y={300 + ((i * 61) % 140)} width="98" height="560" fill={D} opacity={0.12 + (i % 3) * 0.04} />
      ))}
      {[...Array(9)].map((_, i) => (
        <rect key={`nb${i}`} x={i * 168 - 30} y={400 + ((i * 47) % 100)} width="140" height="460" fill={D} opacity={0.2 + (i % 2) * 0.06} />
      ))}
      {/* smeared lit windows */}
      {[...Array(42)].map((_, i) => (
        <rect
          key={`lw${i}`}
          x={((i * 97) % 1360) + 14}
          y={380 + ((i * 71) % 300)}
          width="12"
          height="16"
          fill={p.accent}
          opacity={0.14 + (i % 4) * 0.07}
        />
      ))}

      {/* rickshaw silhouette in the street */}
      <g opacity="0.34">
        <circle cx="330" cy="712" r="38" fill="none" stroke={D} strokeWidth="6" />
        <circle cx="430" cy="712" r="38" fill="none" stroke={D} strokeWidth="6" />
        <path d="M300 712 L470 712 L470 660 L300 660 z" fill={D} opacity="0.7" />
        <path d="M296 660 q86 -66 172 0 z" fill={D} />
        <line x1="470" y1="686" x2="540" y2="654" stroke={D} strokeWidth="5" />
      </g>

      {/* tin roof overhang across the top */}
      <path d="M-50 270 L700 182 L1450 270 L1450 312 L-50 312 Z" fill={D} opacity="0.46" />
      {[...Array(26)].map((_, i) => (
        <line key={`tr${i}`} x1={-30 + i * 58} y1="276" x2={-30 + i * 58} y2="312" stroke={p.ink} strokeWidth="1.5" opacity="0.15" />
      ))}
      <rect x="-50" y="312" width="1500" height="10" fill={p.accent} opacity="0.32" />
      {/* rust patches */}
      {[...Array(7)].map((_, i) => (
        <ellipse key={`ru${i}`} cx={120 + i * 190} cy={292 + (i % 3) * 8} rx="42" ry="10" fill={p.accent} opacity="0.12" />
      ))}

      {/* drips falling off the edge */}
      {[...Array(26)].map((_, i) => (
        <ellipse key={`dr${i}`} cx={18 + i * 54} cy={328 + ((i * 43) % 90)} rx="2.6" ry="8" fill={p.ink} opacity="0.3" />
      ))}

      {/* rain — four depth layers */}
      {[...Array(120)].map((_, i) => {
        const x = (i * 71) % 1400;
        const y = (i * 113) % 850;
        return <line key={`r1${i}`} x1={x} y1={y} x2={x - 8} y2={y + 30} stroke={p.ink} strokeWidth="0.9" opacity="0.14" />;
      })}
      {[...Array(70)].map((_, i) => {
        const x = (i * 137) % 1400;
        const y = (i * 89) % 850;
        return <line key={`r2${i}`} x1={x} y1={y} x2={x - 12} y2={y + 46} stroke={p.ink} strokeWidth="1.5" opacity="0.2" />;
      })}
      {[...Array(34)].map((_, i) => {
        const x = (i * 191) % 1400;
        const y = (i * 157) % 850;
        return <line key={`r3${i}`} x1={x} y1={y} x2={x - 17} y2={y + 66} stroke={p.ink} strokeWidth="2.3" opacity="0.18" />;
      })}
      {[...Array(14)].map((_, i) => {
        const x = (i * 233) % 1400;
        const y = (i * 199) % 850;
        return <line key={`r4${i}`} x1={x} y1={y} x2={x - 24} y2={y + 92} stroke={p.ink} strokeWidth="3.2" opacity="0.12" />;
      })}

      {/* figure under an umbrella */}
      <g opacity="0.4">
        <path d="M700 640 q58 -50 116 0 z" fill={D} />
        <line x1="758" y1="640" x2="758" y2="742" stroke={D} strokeWidth="3" />
        <circle cx="758" cy="700" r="20" fill={D} />
        <path d="M732 800 q26 -78 52 0 z" fill={D} />
      </g>

      {/* flooded street + reflections */}
      <rect x="0" y="770" width="1400" height="80" fill={D} opacity="0.34" />
      {[...Array(20)].map((_, i) => (
        <rect key={`rf${i}`} x={(i * 89) % 1360} y={782 + (i % 4) * 15} width={40 + (i % 5) * 18} height="3.5" fill={p.accent} opacity="0.15" />
      ))}
      {/* ripple rings where drops land */}
      {[...Array(9)].map((_, i) => (
        <ellipse
          key={`rr${i}`}
          cx={90 + i * 155}
          cy={798 + (i % 3) * 18}
          rx={12 + (i % 4) * 7}
          ry={3 + (i % 3)}
          fill="none"
          stroke={p.ink}
          strokeWidth="1.2"
          opacity="0.18"
        />
      ))}
    </g>
  );
}

/* ═══ রাত জাগা — a rooftop after midnight ════════════════ */
function RaatScene({ p }: { p: P }) {
  return (
    <g>
      <rect x="0" y="0" width="1400" height="850" fill={p.bgFar} />
      <rect x="0" y="0" width="1400" height="520" fill={p.bg} opacity="0.42" />

      {/* stars */}
      {[...Array(130)].map((_, i) => {
        const x = (i * 131) % 1400;
        const y = (i * 79) % 470;
        return (
          <circle
            key={`s${i}`}
            cx={x}
            cy={y}
            r={i % 13 === 0 ? 2.2 : i % 4 === 0 ? 1.3 : 0.8}
            fill={p.ink}
            opacity={0.18 + (i % 6) * 0.1}
          />
        );
      })}

      {/* moon with soft halo */}
      <circle cx="1120" cy="150" r="120" fill={p.ink} opacity="0.05" />
      <circle cx="1120" cy="150" r="70" fill={p.ink} opacity="0.09" />
      <circle cx="1120" cy="150" r="44" fill={p.ink} opacity="0.3" />
      <circle cx="1104" cy="140" r="40" fill={p.bgFar} opacity="0.95" />

      {/* far skyline */}
      {[...Array(19)].map((_, i) => (
        <rect key={`f${i}`} x={i * 76} y={430 + ((i * 61) % 100)} width="64" height="420" fill={D} opacity="0.28" />
      ))}
      {/* mid skyline with antennas */}
      {[...Array(11)].map((_, i) => (
        <g key={`m${i}`}>
          <rect x={i * 132 - 10} y={510 + ((i * 47) % 80)} width="112" height="340" fill={D} opacity="0.46" />
          {i % 3 === 0 && (
            <line
              x1={i * 132 + 46}
              y1={510 + ((i * 47) % 80)}
              x2={i * 132 + 46}
              y2={462 + ((i * 47) % 80)}
              stroke={D}
              strokeWidth="2.5"
              opacity="0.5"
            />
          )}
        </g>
      ))}
      {/* windows, mostly dark */}
      {[...Array(56)].map((_, i) => {
        const x = ((i * 173) % 1380) + 10;
        const y = 540 + ((i * 91) % 250);
        return <rect key={`w${i}`} x={x} y={y} width="10" height="13" fill={p.accent} opacity={i % 6 === 0 ? 0.7 : 0.16} />;
      })}

      {/* water tank on a nearby roof */}
      <g opacity="0.5">
        <rect x="240" y="530" width="86" height="60" rx="6" fill={D} />
        <rect x="256" y="590" width="10" height="46" fill={D} />
        <rect x="300" y="590" width="10" height="46" fill={D} />
      </g>

      {/* foreground rooftop railing */}
      <rect x="0" y="700" width="1400" height="8" fill={D} opacity="0.68" />
      <rect x="0" y="778" width="1400" height="8" fill={D} opacity="0.68" />
      {[...Array(30)].map((_, i) => (
        <rect key={`ra${i}`} x={i * 48} y="700" width="6" height="150" fill={D} opacity="0.62" />
      ))}

      {/* one close lit window, the single warm point */}
      <rect x="96" y="596" width="52" height="66" fill={p.accent} opacity="0.55" />
      <rect x="96" y="596" width="52" height="66" fill={p.accent} opacity="0.25" />
      <line x1="122" y1="596" x2="122" y2="662" stroke={D} strokeWidth="3" opacity="0.4" />

      {/* a mug left on the railing */}
      <g opacity="0.55">
        <rect x="620" y="666" width="30" height="34" rx="4" fill={D} />
        <path d="M650 674 q18 8 0 18" stroke={D} strokeWidth="5" fill="none" />
        <path d="M632 660 q9 -20 0 -34" stroke={p.ink} strokeWidth="2.5" fill="none" opacity="0.3" strokeLinecap="round" />
      </g>
    </g>
  );
}
