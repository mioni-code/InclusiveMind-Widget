import { useState, type CSSProperties } from "react";

/**
 * ScannableImage
 * Wraps an <img> with a hover button "👁️ Сканувати з InclusiveMind AI",
 * runs a 2s laser-scan overlay, then triggers onAnalyze(label, description).
 *
 * Descriptions are looked up locally — no network call needed.
 */

export const IMAGE_DESCRIPTIONS: Record<string, string> = {
  hero:
    "На зображенні — інтер'єр лекційної аудиторії з людьми, які слухають доповідь. Світло сфокусоване на сцені, увага глядачів спрямована в одну точку. Це ілюструє принцип фігура-фон: одна виразна зона притягує погляд, решта фону відступає.",
  gestalt:
    "Композиція з повторюваних геометричних форм, розташованих сітками та групами. Око автоматично об'єднує близькі елементи в кластери (принцип близькості), а схожі за кольором — у пари (принцип схожості). Так мозок без зусиль зчитує структуру.",
  color:
    "Палітра кольорів: ряд зразків переходить від холодних відтінків до теплих. Сусідні кольори м'яко перетікають один в одного, контрастні — створюють чіткі межі. Це показує, як контраст керує ієрархією уваги в інтерфейсі.",
  typo:
    "Крупний план типографічної композиції: різні накреслення та розміри літер. Великі заголовки притягують погляд першими, дрібний текст читається уважно. Достатній міжрядковий інтервал робить блок повітряним і легким для сприйняття.",
  interview:
    "Портрет експертки у професійному середовищі. Обличчя в фокусі, фон розмитий — це типовий прийом, щоб глядач концентрувався на людині та її повідомленні, а не на оточенні.",
  workshop:
    "Робочий стіл під час UX-воркшопу: стікери, маркери, ноутбук, кілька рук одночасно у кадрі. Видно командну взаємодію — кожен учасник додає свій елемент до спільної мапи ідей.",
};

export function getImageDescription(key: string, fallbackLabel?: string): string {
  const known = IMAGE_DESCRIPTIONS[key];
  if (known) return known;
  // Generic structural description for unknown / user-uploaded images.
  return `Зображення «${fallbackLabel ?? key}» — користувацький файл. Структурно: центральний об'єкт у фокусі, навколо допоміжний контекст. Якщо це діаграма — елементи групуються через близькість і колір; якщо фото — головний сюжет займає більшу частину кадру. Для глибокого аналізу скористайся текстовою підказкою у віджеті.`;
}

type Props = {
  src: string;
  alt: string;
  label: string;
  descriptionKey?: string;
  caption?: string;
  onAnalyze: (label: string, description: string) => void;
  style?: CSSProperties;
  imgStyle?: CSSProperties;
};

export function ScannableImage({
  src,
  alt,
  label,
  descriptionKey,
  caption,
  onAnalyze,
  style,
  imgStyle,
}: Props) {
  const [hover, setHover] = useState(false);
  const [scanning, setScanning] = useState(false);

  const handleScan = () => {
    if (scanning) return;
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      const desc = getImageDescription(descriptionKey ?? "", label);
      onAnalyze(label, desc);
    }, 2000);
  };

  return (
    <figure style={{ margin: 0, ...style }}>
      <div
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{ position: "relative", borderRadius: 12, overflow: "hidden" }}
      >
        <style>{`
          @keyframes im-scan-line {
            0% { transform: translateY(-4px); }
            100% { transform: translateY(var(--scan-h, 300px)); }
          }
          @keyframes im-scan-fade {
            0% { opacity: 0; }
            10%, 90% { opacity: 1; }
            100% { opacity: 0; }
          }
          .im-scan-btn { transition: opacity .2s ease, transform .2s ease; }
          .im-scan-btn:hover { transform: translateY(-1px) scale(1.02); }
        `}</style>

        <img
          src={src}
          alt={alt}
          loading="lazy"
          style={{ width: "100%", display: "block", ...imgStyle }}
        />

        {/* Hover button */}
        <button
          type="button"
          onClick={handleScan}
          className="im-scan-btn"
          aria-label={`Сканувати зображення: ${label}`}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            display: hover || scanning ? "flex" : "none",
            alignItems: "center",
            gap: 6,
            background: "rgba(24,24,27,0.86)",
            color: "#fff",
            border: "1px solid rgba(108,71,255,0.7)",
            backdropFilter: "blur(6px)",
            padding: "7px 11px",
            borderRadius: 9,
            fontSize: 12,
            fontWeight: 600,
            cursor: scanning ? "wait" : "pointer",
            boxShadow: "0 4px 18px rgba(108,71,255,0.45)",
            zIndex: 3,
          }}
        >
          👁️ Сканувати з InclusiveMind AI
        </button>

        {/* Scan overlay */}
        {scanning && (
          <div
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(108,71,255,0.10), rgba(0,184,148,0.10))",
              pointerEvents: "none",
              animation: "im-scan-fade 2s ease forwards",
              zIndex: 2,
            }}
          >
            {/* Grid lines for AI feel */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage:
                  "linear-gradient(rgba(108,71,255,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(108,71,255,0.18) 1px, transparent 1px)",
                backgroundSize: "32px 32px",
                opacity: 0.7,
              }}
            />
            {/* Moving laser line */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                height: 3,
                background:
                  "linear-gradient(90deg, transparent, #6C47FF, #00B894, transparent)",
                boxShadow:
                  "0 0 14px #6C47FF, 0 0 28px rgba(0,184,148,0.6)",
                animation: "im-scan-line 2s linear forwards",
                ["--scan-h" as string]: "100%",
              } as CSSProperties}
            />
            {/* Corner brackets */}
            {[
              { top: 8, left: 8, b: "borderTop", b2: "borderLeft" },
              { top: 8, right: 8, b: "borderTop", b2: "borderRight" },
              { bottom: 8, left: 8, b: "borderBottom", b2: "borderLeft" },
              { bottom: 8, right: 8, b: "borderBottom", b2: "borderRight" },
            ].map((c, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  width: 18,
                  height: 18,
                  [c.b]: "2px solid #00B894",
                  [c.b2]: "2px solid #00B894",
                  top: c.top,
                  left: c.left,
                  right: c.right,
                  bottom: c.bottom,
                } as CSSProperties}
              />
            ))}
            {/* Label */}
            <div
              style={{
                position: "absolute",
                bottom: 14,
                left: "50%",
                transform: "translateX(-50%)",
                background: "rgba(24,24,27,0.85)",
                color: "#00B894",
                padding: "5px 10px",
                borderRadius: 7,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 0.6,
                textTransform: "uppercase",
              }}
            >
              ⟳ Аналіз зображення…
            </div>
          </div>
        )}
      </div>
      {caption && (
        <figcaption
          style={{
            fontSize: 12,
            color: "var(--user-text2, #52525B)",
            marginTop: 6,
            textAlign: "center",
          }}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
