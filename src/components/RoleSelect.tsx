import { type CSSProperties } from "react";

export type Role = "student" | "teacher";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700&display=swap');
@keyframes rs-pop { from { opacity:0; transform: translateY(20px) scale(0.96); } to { opacity:1; transform:none; } }
@keyframes rs-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
.rs-card { transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease; }
.rs-card:hover { transform: translateY(-6px); box-shadow: 0 24px 60px rgba(108,71,255,0.25); border-color: #6C47FF !important; }
.rs-card:hover .rs-icon { animation: rs-float 2s ease-in-out infinite; }
`;

const cardStyle: CSSProperties = {
  flex: "1 1 320px",
  maxWidth: 380,
  background: "#FFFFFF",
  border: "2px solid #E4E1DB",
  borderRadius: 24,
  padding: "36px 28px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 14,
  cursor: "pointer",
  textAlign: "center",
  boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
  fontFamily: '"Inter", system-ui, sans-serif',
};

export function RoleSelect({ onSelect }: { onSelect: (r: Role) => void }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #F0EDE8 0%, #EAE4F8 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
        fontFamily: '"Inter", system-ui, sans-serif',
        animation: "rs-pop 0.5s ease",
      }}
    >
      <style>{FONTS}</style>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: "linear-gradient(135deg,#6C47FF,#00B894)",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            fontWeight: 800,
            fontSize: 22,
            boxShadow: "0 8px 24px rgba(108,71,255,0.35)",
          }}
        >
          ♿
        </div>
        <div style={{ fontFamily: '"Sora", sans-serif', fontWeight: 700, fontSize: 22, color: "#18181B" }}>
          InclusiveMind
        </div>
      </div>

      <h1
        style={{
          fontFamily: '"Sora", sans-serif',
          fontSize: "clamp(28px, 5vw, 44px)",
          fontWeight: 700,
          color: "#18181B",
          margin: 0,
          textAlign: "center",
          maxWidth: 720,
          lineHeight: 1.15,
        }}
      >
        Оберіть свою роль
      </h1>
      <p
        style={{
          fontSize: 16,
          color: "#52525B",
          margin: "8px 0 36px",
          textAlign: "center",
          maxWidth: 540,
          lineHeight: 1.5,
        }}
      >
        Демо-режим інтелектуального віджета когнітивної доступності.
        Виберіть, як ви хочете протестувати платформу.
      </p>

      <div
        style={{
          display: "flex",
          gap: 24,
          flexWrap: "wrap",
          justifyContent: "center",
          width: "100%",
          maxWidth: 880,
        }}
      >
        <button
          type="button"
          onClick={() => onSelect("student")}
          className="rs-card"
          style={cardStyle}
        >
          <div
            className="rs-icon"
            style={{
              width: 84,
              height: 84,
              borderRadius: 24,
              background: "linear-gradient(135deg,#6C47FF,#9F7BFF)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontSize: 40,
              boxShadow: "0 12px 28px rgba(108,71,255,0.4)",
            }}
          >
            🎓
          </div>
          <div
            style={{
              fontFamily: '"Sora", sans-serif',
              fontSize: 24,
              fontWeight: 700,
              color: "#18181B",
              marginTop: 4,
            }}
          >
            Я Студент
          </div>
          <div style={{ fontSize: 14, color: "#52525B", lineHeight: 1.5 }}>
            Урок з відео, текстом та інтерактивним аудіо. Налаштуй платформу під свій мозок:
            субтитри, фокус-режим, шрифти для дислексії, AI-асистент.
          </div>
          <div
            style={{
              marginTop: 8,
              background: "rgba(108,71,255,0.1)",
              color: "#6C47FF",
              padding: "8px 14px",
              borderRadius: 9,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Відкрити урок →
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelect("teacher")}
          className="rs-card"
          style={cardStyle}
        >
          <div
            className="rs-icon"
            style={{
              width: 84,
              height: 84,
              borderRadius: 24,
              background: "linear-gradient(135deg,#00B894,#3DD8B5)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontSize: 40,
              boxShadow: "0 12px 28px rgba(0,184,148,0.4)",
            }}
          >
            👨‍🏫
          </div>
          <div
            style={{
              fontFamily: '"Sora", sans-serif',
              fontSize: 24,
              fontWeight: 700,
              color: "#18181B",
              marginTop: 4,
            }}
          >
            Я Викладач
          </div>
          <div style={{ fontSize: 14, color: "#52525B", lineHeight: 1.5 }}>
            LearnFlow Studio — робоча панель автора курсів. Завантажуй відео та аудіо,
            спрощуй тексти через AI, генеруй озвучку, проходь UX-аудит.
          </div>
          <div
            style={{
              marginTop: 8,
              background: "rgba(0,184,148,0.1)",
              color: "#00B894",
              padding: "8px 14px",
              borderRadius: 9,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Відкрити студію →
          </div>
        </button>
      </div>

      <div style={{ marginTop: 40, fontSize: 12, color: "#A0A0A0" }}>
        Ви зможете змінити роль будь-коли через кнопку у верхньому куті.
      </div>
    </div>
  );
}
