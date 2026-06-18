/**
 * CognitiveLoadIndex
 * Visual "Secret Sauce" indicator for B2B demos.
 *
 * Baseline 85% (critical, red). Each enabled accessibility feature reduces load:
 *   - ADHD Focus Mode:   -30
 *   - Plain language / Bionic / High contrast (text simplification): -25
 *   - Dyslexia font / Noise cleanup (audio clarity):                 -25
 *
 * Below 30% → green with pulse. 30–60% → orange. Above 60% → red.
 */

type Props = {
  adhdFocus: boolean;
  textSimplified: boolean; // bionic OR highContrast OR plain-language used
  audioClean: boolean;     // dyslexiaFont OR noiseClean
};

export function CognitiveLoad({ adhdFocus, textSimplified, audioClean }: Props) {
  let value = 85;
  if (adhdFocus) value -= 30;
  if (textSimplified) value -= 25;
  if (audioClean) value -= 25;
  value = Math.max(5, Math.min(100, value));

  const isGreen = value <= 30;
  const isOrange = !isGreen && value <= 60;
  const color = isGreen ? "#00B894" : isOrange ? "#F59E0B" : "#EF4444";
  const status = isGreen
    ? "Ідеально для сприйняття"
    : isOrange
      ? "Помірне навантаження"
      : "Критичний рівень перевантаження";

  return (
    <div
      style={{
        margin: "0 0 12px",
        padding: "12px 14px",
        borderRadius: 12,
        background: isGreen
          ? "linear-gradient(135deg, rgba(0,184,148,0.10), rgba(0,184,148,0.04))"
          : isOrange
            ? "linear-gradient(135deg, rgba(245,158,11,0.12), rgba(245,158,11,0.04))"
            : "linear-gradient(135deg, rgba(239,68,68,0.12), rgba(239,68,68,0.04))",
        border: `1px solid ${color}55`,
      }}
    >
      <style>{`
        @keyframes im-cl-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(0,184,148,0.55); }
          50%      { box-shadow: 0 0 0 8px rgba(0,184,148,0); }
        }
      `}</style>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 13 }}>🧩</span>
        <div style={{ flex: 1, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, color: "#52525B" }}>
          Когнітивне навантаження сторінки
        </div>
        <div
          style={{
            fontWeight: 800,
            fontSize: 16,
            color,
            animation: isGreen ? "im-cl-pulse 1.6s ease-in-out infinite" : undefined,
            borderRadius: 8,
            padding: "0 6px",
          }}
        >
          {value}%
        </div>
      </div>
      <div
        style={{
          height: 8,
          borderRadius: 8,
          background: "rgba(0,0,0,0.06)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${value}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${color}, ${color}cc)`,
            transition: "width 0.5s cubic-bezier(.4,1.4,.6,1), background 0.5s",
          }}
        />
      </div>
      <div style={{ fontSize: 11, color: "#666", marginTop: 6, display: "flex", alignItems: "center", gap: 6 }}>
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: color,
            display: "inline-block",
          }}
        />
        {status}
      </div>
    </div>
  );
}
