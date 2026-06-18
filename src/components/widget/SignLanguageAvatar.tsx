/**
 * SignLanguageAvatar (Beta) — ізольований модуль ШІ-перекладача жестової мови.
 *
 * Повністю самодостатній: щоб вимкнути функцію — приберіть єдиний рендер
 * <SignLanguageAvatar ... /> в index.tsx разом із його state. Жодних побічних
 * залежностей від основного коду.
 *
 * Режими:
 *   1) active=true       — звичайна жестикуляція в темпі мовлення.
 *   2) fingerspell="..." — переривання звичайної анімації, зум на руки,
 *      швидке політерне «відтворення» слова (Дактиль / fingerspelling).
 *   3) інакше — поза спокою.
 */

import { useEffect, useState } from "react";

type Props = {
  active: boolean;
  caption?: string;
  /** Якщо встановлено — аватар входить у режим Дактиль і «проговорює» слово. */
  fingerspell?: string | null;
};

export function SignLanguageAvatar({ active, caption, fingerspell }: Props) {
  const isSpelling = !!fingerspell && fingerspell.trim().length > 0;
  const word = (fingerspell ?? "").toUpperCase();
  const [letterIdx, setLetterIdx] = useState(0);

  // Цикл по літерах слова (≈220ms на літеру).
  useEffect(() => {
    if (!isSpelling) return;
    setLetterIdx(0);
    const id = setInterval(() => {
      setLetterIdx((i) => (i + 1) % Math.max(1, word.length));
    }, 220);
    return () => clearInterval(id);
  }, [isSpelling, word]);

  const animate = active || isSpelling;
  // У режимі Дактиль — швидші руки, нерухома голова, зум.
  const armDur = isSpelling ? "0.45s" : "1.6s";
  const handDur = isSpelling ? "0.22s" : "0.8s";
  const zoomScale = isSpelling ? 1.7 : 1;
  const zoomTY = isSpelling ? -38 : 0; // піднімаємо кадр, щоб руки опинились по центру
  const currentLetter = word[letterIdx] ?? "";

  return (
    <div
      className="im-sign-language-container"
      style={{
        background: "linear-gradient(180deg,#0E0E18,#181828)",
        border: "1px solid rgba(108,71,255,0.35)",
        borderRadius: 16,
        padding: 14,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        boxShadow: "0 8px 28px rgba(108,71,255,0.25)",
        color: "#E8E8F0",
        minWidth: 200,
        position: "relative",
      }}
    >
      <style>{`
        @keyframes im-sl-headbob { 0%,100%{transform:translateY(0) rotate(-2deg)} 50%{transform:translateY(-2px) rotate(2deg)} }
        @keyframes im-sl-armL { 0%{transform:rotate(-10deg)} 25%{transform:rotate(35deg)} 50%{transform:rotate(-25deg)} 75%{transform:rotate(20deg)} 100%{transform:rotate(-10deg)} }
        @keyframes im-sl-armR { 0%{transform:rotate(10deg)} 25%{transform:rotate(-30deg)} 50%{transform:rotate(25deg)} 75%{transform:rotate(-15deg)} 100%{transform:rotate(10deg)} }
        @keyframes im-sl-handL { 0%,100%{transform:rotate(0deg)} 50%{transform:rotate(-25deg)} }
        @keyframes im-sl-handR { 0%,100%{transform:rotate(0deg)} 50%{transform:rotate(25deg)} }
        @keyframes im-sl-ring  { 0%,100%{box-shadow:0 0 18px rgba(108,71,255,0.55), inset 0 0 12px rgba(0,184,148,0.25)} 50%{box-shadow:0 0 28px rgba(0,184,148,0.7), inset 0 0 18px rgba(108,71,255,0.4)} }
        @keyframes im-sl-finger1 { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-3px) rotate(-12deg)} }
        @keyframes im-sl-finger2 { 0%,100%{transform:translateY(0) rotate(8deg)} 50%{transform:translateY(-4px) rotate(-6deg)} }
        @keyframes im-sl-finger3 { 0%,100%{transform:translateY(0) rotate(-6deg)} 50%{transform:translateY(-2px) rotate(14deg)} }
        @keyframes im-sl-finger4 { 0%,100%{transform:translateY(0) rotate(0)} 50%{transform:translateY(-3px) rotate(10deg)} }
        @keyframes im-sl-thumb   { 0%,100%{transform:rotate(0)} 50%{transform:rotate(30deg)} }
        @keyframes im-sl-bubble  { from{opacity:0;transform:translate(-50%,-4px)} to{opacity:1;transform:translate(-50%,0)} }
        @keyframes im-sl-letter  { from{opacity:0;transform:scale(0.6)} to{opacity:1;transform:scale(1)} }
      `}</style>

      <div style={{ display: "flex", alignItems: "center", gap: 8, alignSelf: "stretch" }}>
        <span
          style={{
            background: "linear-gradient(135deg,#6C47FF,#00B894)",
            color: "#fff",
            padding: "2px 7px",
            borderRadius: 6,
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 0.5,
          }}
        >
          BETA
        </span>
        <div style={{ fontSize: 12, fontWeight: 700, flex: 1 }}>
          🤖 ШІ-аватар жестової мови
        </div>
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: isSpelling ? "#6C47FF" : active ? "#00B894" : "#52525B",
            boxShadow: isSpelling
              ? "0 0 10px #6C47FF"
              : active
                ? "0 0 8px #00B894"
                : "none",
          }}
        />
      </div>

      {/* Хмаринка тексту над аватаром (режим Дактиль) */}
      {isSpelling && (
        <div
          style={{
            position: "absolute",
            top: -10,
            left: "50%",
            transform: "translateX(-50%)",
            background: "#fff",
            color: "#18181B",
            padding: "5px 10px",
            borderRadius: 10,
            fontSize: 11,
            fontWeight: 600,
            whiteSpace: "nowrap",
            boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
            animation: "im-sl-bubble 0.25s ease",
            zIndex: 2,
          }}
        >
          ✋ Переклад терміна літерами…
          <span
            style={{
              position: "absolute",
              bottom: -5,
              left: "50%",
              transform: "translateX(-50%) rotate(45deg)",
              width: 10,
              height: 10,
              background: "#fff",
            }}
          />
        </div>
      )}

      <div
        style={{
          width: 180,
          height: 180,
          borderRadius: "50%",
          background: "radial-gradient(circle at 50% 35%, #232342, #0E0E18)",
          display: "grid",
          placeItems: "center",
          animation: "im-sl-ring 2.4s ease-in-out infinite",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <svg
          viewBox="0 0 200 200"
          width="170"
          height="170"
          aria-hidden
          style={{
            transform: `scale(${zoomScale}) translateY(${zoomTY}px)`,
            transition: "transform 0.45s cubic-bezier(.4,1.4,.6,1)",
          }}
        >
          <ellipse cx="100" cy="170" rx="48" ry="20" fill="#1F1F35" />
          <path d="M65 175 Q65 115 100 115 Q135 115 135 175 Z" fill="url(#bodyGrad)" />
          <defs>
            <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6C47FF" />
              <stop offset="1" stopColor="#00B894" />
            </linearGradient>
          </defs>

          {/* Голова — у режимі Дактиль не хитається (фокус на руках) */}
          <g
            style={{
              transformOrigin: "100px 80px",
              animation: active && !isSpelling ? "im-sl-headbob 1.8s ease-in-out infinite" : undefined,
            }}
          >
            <circle cx="100" cy="80" r="28" fill="#F5DEB3" />
            <circle cx="91" cy="78" r="2.4" fill="#18181B" />
            <circle cx="109" cy="78" r="2.4" fill="#18181B" />
            <path d="M92 90 Q100 95 108 90" stroke="#18181B" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <path d="M72 78 Q100 50 128 78" stroke="#6C47FF" strokeWidth="3" fill="none" />
          </g>

          {/* Ліва рука */}
          <g
            style={{
              transformOrigin: "78px 125px",
              animation: animate ? `im-sl-armL ${armDur} ease-in-out infinite` : undefined,
            }}
          >
            <rect x="72" y="122" width="12" height="46" rx="6" fill="#F5DEB3" />
            <g
              style={{
                transformOrigin: "78px 168px",
                animation: animate ? `im-sl-handL ${handDur} ease-in-out infinite` : undefined,
              }}
            >
              <circle cx="78" cy="172" r="9" fill="#F5DEB3" />
              {/* Деталізовані пальці — видно при зумі (Дактиль) */}
              {isSpelling && (
                <g>
                  <rect x="74" y="156" width="2" height="10" rx="1" fill="#F5DEB3"
                    style={{ transformOrigin: "75px 166px", animation: "im-sl-finger1 0.22s ease-in-out infinite" }} />
                  <rect x="77" y="154" width="2" height="12" rx="1" fill="#F5DEB3"
                    style={{ transformOrigin: "78px 166px", animation: "im-sl-finger2 0.22s ease-in-out infinite" }} />
                  <rect x="80" y="156" width="2" height="10" rx="1" fill="#F5DEB3"
                    style={{ transformOrigin: "81px 166px", animation: "im-sl-finger3 0.22s ease-in-out infinite" }} />
                  <rect x="82" y="166" width="6" height="2" rx="1" fill="#F5DEB3"
                    style={{ transformOrigin: "82px 167px", animation: "im-sl-thumb 0.22s ease-in-out infinite" }} />
                </g>
              )}
            </g>
          </g>

          {/* Права рука */}
          <g
            style={{
              transformOrigin: "122px 125px",
              animation: animate ? `im-sl-armR ${armDur} ease-in-out infinite` : undefined,
            }}
          >
            <rect x="116" y="122" width="12" height="46" rx="6" fill="#F5DEB3" />
            <g
              style={{
                transformOrigin: "122px 168px",
                animation: animate ? `im-sl-handR ${handDur} ease-in-out infinite` : undefined,
              }}
            >
              <circle cx="122" cy="172" r="9" fill="#F5DEB3" />
              {isSpelling && (
                <g>
                  <rect x="118" y="156" width="2" height="10" rx="1" fill="#F5DEB3"
                    style={{ transformOrigin: "119px 166px", animation: "im-sl-finger4 0.22s ease-in-out infinite" }} />
                  <rect x="121" y="154" width="2" height="12" rx="1" fill="#F5DEB3"
                    style={{ transformOrigin: "122px 166px", animation: "im-sl-finger2 0.22s ease-in-out infinite" }} />
                  <rect x="124" y="156" width="2" height="10" rx="1" fill="#F5DEB3"
                    style={{ transformOrigin: "125px 166px", animation: "im-sl-finger3 0.22s ease-in-out infinite" }} />
                  <rect x="112" y="166" width="6" height="2" rx="1" fill="#F5DEB3"
                    style={{ transformOrigin: "118px 167px", animation: "im-sl-thumb 0.22s ease-in-out infinite" }} />
                </g>
              )}
            </g>
          </g>
        </svg>

        {/* Велика літера, що змінюється — наочна «проговорка» */}
        {isSpelling && currentLetter && (
          <div
            key={`${word}-${letterIdx}`}
            style={{
              position: "absolute",
              right: 10,
              top: 10,
              background: "linear-gradient(135deg,#6C47FF,#00B894)",
              color: "#fff",
              width: 36,
              height: 36,
              borderRadius: 10,
              display: "grid",
              placeItems: "center",
              fontSize: 18,
              fontWeight: 800,
              fontFamily: '"Sora","Inter",sans-serif',
              boxShadow: "0 4px 12px rgba(108,71,255,0.5)",
              animation: "im-sl-letter 0.18s ease",
            }}
          >
            {currentLetter}
          </div>
        )}
      </div>

      <div
        style={{
          fontSize: 11,
          color: isSpelling ? "#6C47FF" : active ? "#00B894" : "#9CA3AF",
          textAlign: "center",
          minHeight: 28,
          lineHeight: 1.35,
          fontWeight: isSpelling ? 700 : 400,
        }}
      >
        {isSpelling
          ? `Дактиль: «${word}»`
          : active
            ? caption ?? "Переклад у реальному часі…"
            : "Очікую старту відтворення"}
      </div>
    </div>
  );
}
