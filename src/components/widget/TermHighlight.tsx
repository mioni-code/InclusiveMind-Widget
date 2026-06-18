/**
 * TermHighlight — підсвічування складних термінів у тексті уроку.
 *
 * Використовується разом із модулем SignLanguageAvatar (режим Дактиль):
 * наведення курсора на термін запускає у аватара політерний переклад.
 *
 * Самодостатній; жодних залежностей від основного коду.
 */

import type { ReactNode } from "react";

export const HIGHLIGHT_TERMS = [
  "гештальт",
  "контраст",
  "типографіка",
  "WCAG",
  "Lexend",
  "OpenDyslexic",
  "дислексія",
  "когнітивне навантаження",
  "близькості",
  "схожості",
  "фігура-фон",
];

type Opts = {
  /** Активне підсвічування (Дактиль увімкнено). Якщо false — повертаємо текст як є. */
  active: boolean;
  /** Опціональна трансформація неперекладеного тексту (напр. біонічне читання). */
  renderPlain?: (text: string) => ReactNode;
  /** Callbacks для тригера аватара. */
  onTermEnter: (term: string) => void;
  onTermLeave: () => void;
};

export function renderWithTerms(text: string, opts: Opts): ReactNode {
  if (!opts.active) {
    return opts.renderPlain ? opts.renderPlain(text) : text;
  }
  const pattern = new RegExp(
    `(${HIGHLIGHT_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "gi",
  );
  const parts: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = pattern.exec(text)) !== null) {
    if (m.index > last) {
      const seg = text.slice(last, m.index);
      parts.push(
        <span key={`p${key++}`}>
          {opts.renderPlain ? opts.renderPlain(seg) : seg}
        </span>,
      );
    }
    const matched = m[0];
    parts.push(
      <mark
        key={`m${key++}`}
        onMouseEnter={() => opts.onTermEnter(matched)}
        onMouseLeave={() => opts.onTermLeave()}
        onFocus={() => opts.onTermEnter(matched)}
        onBlur={() => opts.onTermLeave()}
        tabIndex={0}
        style={{
          background: "linear-gradient(120deg, rgba(108,71,255,0.15), rgba(0,184,148,0.15))",
          borderBottom: "2px dashed #6C47FF",
          color: "inherit",
          padding: "0 3px",
          borderRadius: 4,
          cursor: "help",
          transition: "background 0.2s",
        }}
        title={`Дактиль: показати слово «${matched}» по літерах`}
      >
        {matched}
      </mark>,
    );
    last = m.index + matched.length;
  }
  if (last < text.length) {
    const seg = text.slice(last);
    parts.push(
      <span key={`p${key++}`}>
        {opts.renderPlain ? opts.renderPlain(seg) : seg}
      </span>,
    );
  }
  return <>{parts}</>;
}
