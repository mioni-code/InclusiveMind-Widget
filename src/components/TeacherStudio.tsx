import { useEffect, useRef, useState, type CSSProperties, type DragEvent } from "react";

const NAV = [
  { id: "courses", icon: "📚", label: "Мої курси" },
  { id: "analytics", icon: "📊", label: "Аналітика" },
  { id: "uploads", icon: "⬆️", label: "Завантаження" },
  { id: "settings", icon: "⚙️", label: "Налаштування" },
] as const;

const COMPLEX_TEXT = `Когнітивна доступність освітнього контенту обумовлюється комплексом нейропсихологічних чинників, серед яких визначальну роль відіграє редукція екстринсивного когнітивного навантаження шляхом елімінації семантично-надлишкових візуальних подразників та імплементації принципів граматично-синтаксичної простоти, що в комплексі забезпечує підвищення ефективності рецепції навчального матеріалу студентами з порушеннями нейрокогнітивного спектру.`;

const SIMPLIFIED_TEXT = `Як зробити навчання зрозумілим для всіх:

• Прибрати все зайве зі сторінки — мозок не повинен відволікатися.
• Писати короткими реченнями, простими словами.
• Один екран — одна головна думка.
• Картинки і схеми пояснюють краще, ніж довгі абзаци.
• Робити паузи між блоками інформації.

Це особливо допомагає учням з дислексією та СДУГ, але корисно всім.`;

const WCAG_CRITERIA = [
  "Перевірено контраст слайдів (мінімум 4.5:1)",
  "Відсутнє миготіння більше 3 Гц",
  "Відео розбито на короткі блоки до 6 хвилин",
  "Усі зображення мають альтернативний опис (alt)",
  "Відео має субтитри або транскрипт",
  "Інтерактивні елементи доступні з клавіатури",
];

const COURSES = [
  { name: "UX-дизайн з нуля", students: 248, status: "Опубліковано" },
  { name: "Принципи когнітивного навантаження", students: 124, status: "Чернетка" },
  { name: "Доступність у дизайні", students: 89, status: "Опубліковано" },
];

const STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700&display=swap');
@keyframes ts-blink { 0%,100%{opacity:1} 50%{opacity:0.55} }
@keyframes ts-bounce { 0%,80%,100%{transform:scale(0)} 40%{transform:scale(1)} }
@keyframes ts-pop { from{opacity:0;transform:translateY(16px) scale(0.96)} to{opacity:1;transform:none} }
@keyframes ts-fadein { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:none} }
@keyframes ts-wave { 0%,100%{transform:scaleY(0.3)} 50%{transform:scaleY(1)} }
.ts-loader span { display:inline-block; width:8px; height:8px; margin:0 2px; background:#00B894; border-radius:50%; animation: ts-bounce 1.4s infinite ease-in-out both; }
.ts-loader span:nth-child(1){animation-delay:-0.32s}
.ts-loader span:nth-child(2){animation-delay:-0.16s}
.ts-btn { transition: transform 0.15s ease, background 0.2s ease; }
.ts-btn:hover:not(:disabled) { transform: translateY(-1px); }
.ts-nav-item:hover { background: rgba(0,184,148,0.08); }
.ts-drop { transition: all 0.2s ease; }
.ts-drop.active { border-color: #00B894 !important; background: rgba(0,184,148,0.06) !important; }
`;

function pickVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith("uk")) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("ru")) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("en")) ??
    voices[0]
  );
}

export function TeacherStudio({ onChangeRole }: { onChangeRole: () => void }) {
  const [activeNav, setActiveNav] = useState<(typeof NAV)[number]["id"]>("courses");
  const [widgetOpen, setWidgetOpen] = useState(false);
  const [tab, setTab] = useState<"upload" | "simplify" | "audio" | "dub" | "audit">("upload");

  // Uploaded files
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoName, setVideoName] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioName, setAudioName] = useState<string | null>(null);

  // Audio cleaning
  const [audioClean, setAudioClean] = useState(false);
  const [audioCleaning, setAudioCleaning] = useState(false);

  // Simplify
  const [complexText, setComplexText] = useState(COMPLEX_TEXT);
  const [simplifying, setSimplifying] = useState(false);
  const [simplifiedText, setSimplifiedText] = useState<string | null>(null);

  // Dub
  const [dubText, setDubText] = useState(
    "Сьогодні ми поговоримо про когнітивне навантаження. Це обсяг розумових зусиль, які мозок витрачає на засвоєння інформації.",
  );
  const [dubbing, setDubbing] = useState(false);

  // Audit
  const [audit, setAudit] = useState<boolean[]>(WCAG_CRITERIA.map(() => false));

  // Toast
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  // Init voices
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.getVoices();
    const onVoices = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", onVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", onVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  // Revoke object URLs on unmount/replace
  useEffect(
    () => () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    },
    [videoUrl],
  );
  useEffect(
    () => () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    },
    [audioUrl],
  );

  /* --- File handlers --- */
  const acceptVideo = (file: File) => {
    if (!file.type.startsWith("video/")) {
      showToast("Це не відеофайл");
      return;
    }
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setVideoName(file.name);
    showToast(`Відео завантажено: ${file.name}`);
  };

  const acceptAudio = (file: File) => {
    if (!file.type.startsWith("audio/")) {
      showToast("Це не аудіофайл");
      return;
    }
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setAudioName(file.name);
    setAudioClean(false);
    showToast(`Аудіо завантажено: ${file.name}`);
  };

  const handleAnyFile = (file: File) => {
    if (file.type.startsWith("video/")) acceptVideo(file);
    else if (file.type.startsWith("audio/")) acceptAudio(file);
    else showToast("Підтримуються лише відео (.mp4) та аудіо (.mp3, .wav)");
  };

  /* --- Drag-and-drop helpers --- */
  const [dropActive, setDropActive] = useState(false);
  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDropActive(false);
    const files = Array.from(e.dataTransfer.files);
    files.forEach(handleAnyFile);
  };
  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDropActive(true);
  };
  const onDragLeave = () => setDropActive(false);

  /* --- Plain Language Converter (mocked AI) --- */
  const runSimplify = () => {
    if (!complexText.trim() || simplifying) return;
    setSimplifying(true);
    setSimplifiedText(null);
    setTimeout(() => {
      setSimplifiedText(SIMPLIFIED_TEXT);
      setSimplifying(false);
      showToast("Текст спрощено для студентів з дислексією");
    }, 1500);
  };

  /* --- Audio noise cleanup (mock) --- */
  const cleanAudio = () => {
    if (!audioUrl) {
      showToast("Спочатку завантажте аудіофайл");
      return;
    }
    if (audioCleaning) return;
    setAudioCleaning(true);
    setTimeout(() => {
      setAudioClean(true);
      setAudioCleaning(false);
      showToast("Фонові шуми видалено, акцент на голосі лектора увімкнено");
    }, 1500);
  };

  /* --- Generate dub (TTS) --- */
  const generateDub = () => {
    if (!dubText.trim()) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      showToast("Браузер не підтримує озвучування");
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(dubText);
    u.lang = "uk-UA";
    u.rate = 1;
    u.pitch = 1.05;
    u.volume = 1;
    const v = pickVoice();
    if (v) u.voice = v;
    setDubbing(true);
    u.onend = () => setDubbing(false);
    u.onerror = (e) => {
      setDubbing(false);
      if (e.error && e.error !== "interrupted" && e.error !== "canceled") {
        showToast("Помилка TTS: " + e.error);
      }
    };
    window.speechSynthesis.speak(u);
  };

  const stopDub = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setDubbing(false);
  };

  /* --- Audit --- */
  const auditDone = audit.every(Boolean);
  const toggleAudit = (i: number) =>
    setAudit((arr) => arr.map((v, j) => (j === i ? !v : v)));

  /* --- Styles --- */
  const shell: CSSProperties = {
    minHeight: "100vh",
    background: "#F4F2EE",
    fontFamily: '"Inter", system-ui, sans-serif',
    color: "#18181B",
    display: "flex",
    flexDirection: "column",
  };

  return (
    <div style={shell}>
      <style>{STYLE}</style>

      {/* Top bar */}
      <header
        style={{
          background: "#FFFFFF",
          borderBottom: "1px solid #E4E1DB",
          padding: "12px 24px",
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              background: "linear-gradient(135deg,#00B894,#6C47FF)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontWeight: 800,
            }}
          >
            L
          </div>
          <div style={{ fontFamily: '"Sora",sans-serif', fontWeight: 700, fontSize: 17 }}>
            LearnFlow <span style={{ color: "#00B894" }}>Studio</span>
          </div>
        </div>
        <div
          style={{
            background: "rgba(0,184,148,0.1)",
            color: "#00B894",
            padding: "4px 10px",
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          👨‍🏫 Викладач
        </div>
        <div style={{ flex: 1 }} />
        <button
          onClick={onChangeRole}
          className="ts-btn"
          style={{
            background: "#fff",
            border: "1px solid #E4E1DB",
            color: "#18181B",
            padding: "8px 14px",
            borderRadius: 9,
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          🔄 Змінити роль
        </button>
      </header>

      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {/* Sidebar */}
        <aside
          style={{
            width: 240,
            background: "#FFFFFF",
            borderRight: "1px solid #E4E1DB",
            padding: 16,
            display: "flex",
            flexDirection: "column",
            gap: 4,
          }}
        >
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              textTransform: "uppercase",
              color: "#888",
              letterSpacing: 0.5,
              margin: "6px 8px 10px",
            }}
          >
            Робочий простір
          </div>
          {NAV.map((n) => {
            const active = activeNav === n.id;
            return (
              <button
                key={n.id}
                onClick={() => setActiveNav(n.id)}
                className="ts-nav-item"
                style={{
                  background: active ? "rgba(0,184,148,0.12)" : "transparent",
                  color: active ? "#00B894" : "#18181B",
                  border: 0,
                  padding: "10px 12px",
                  borderRadius: 9,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  cursor: "pointer",
                  fontWeight: active ? 600 : 500,
                  fontSize: 14,
                  textAlign: "left",
                }}
              >
                <span style={{ fontSize: 16 }}>{n.icon}</span>
                <span>{n.label}</span>
              </button>
            );
          })}

          <div style={{ marginTop: "auto", padding: 12, borderRadius: 12, background: "rgba(108,71,255,0.08)" }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4, color: "#6C47FF" }}>
              💡 Порада
            </div>
            <div style={{ fontSize: 12, color: "#52525B", lineHeight: 1.5 }}>
              Відкрийте віджет InclusiveMind, щоб адаптувати урок для людей з порушеннями сприйняття.
            </div>
          </div>
        </aside>

        {/* Main workspace */}
        <main
          style={{
            flex: 1,
            padding: 24,
            overflow: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 20,
            maxWidth: "100%",
          }}
        >
          {activeNav === "courses" && (
            <CoursesView
              courses={COURSES}
              videoUrl={videoUrl}
              videoName={videoName}
              audioUrl={audioUrl}
              audioName={audioName}
              audioClean={audioClean}
              audioCleaning={audioCleaning}
              cleanAudio={cleanAudio}
              onPickVideo={acceptVideo}
              onPickAudio={acceptAudio}
              dropActive={dropActive}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              auditDone={auditDone}
            />
          )}
          {activeNav === "analytics" && <PlaceholderView title="Аналітика" emoji="📊" text="Тут буде статистика залученості студентів, прогрес уроків та теплові карти уваги." />}
          {activeNav === "uploads" && (
            <UploadsView
              videoUrl={videoUrl}
              videoName={videoName}
              audioUrl={audioUrl}
              audioName={audioName}
              onPickVideo={acceptVideo}
              onPickAudio={acceptAudio}
              dropActive={dropActive}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
            />
          )}
          {activeNav === "settings" && <PlaceholderView title="Налаштування" emoji="⚙️" text="Профіль викладача, бренд курсів, доменні налаштування, інтеграції." />}
        </main>
      </div>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 90,
            left: "50%",
            transform: "translateX(-50%)",
            background: "#18181B",
            color: "#fff",
            padding: "12px 18px",
            borderRadius: 10,
            fontSize: 14,
            zIndex: 10002,
            boxShadow: "0 6px 24px rgba(0,0,0,0.3)",
            animation: "ts-fadein 0.25s ease",
            maxWidth: "85vw",
            textAlign: "center",
          }}
        >
          {toast}
        </div>
      )}

      {/* FAB */}
      {!widgetOpen && (
        <button
          onClick={() => setWidgetOpen(true)}
          aria-label="Відкрити віджет викладача"
          style={{
            position: "fixed",
            right: 24,
            bottom: 24,
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "linear-gradient(135deg,#00B894,#6C47FF)",
            color: "#fff",
            border: 0,
            cursor: "pointer",
            fontSize: 26,
            boxShadow: "0 4px 24px rgba(0,184,148,0.5)",
            zIndex: 10000,
          }}
        >
          🧠
        </button>
      )}

      {widgetOpen && (
        <div
          style={{
            position: "fixed",
            right: 24,
            bottom: 24,
            width: 380,
            maxHeight: "88vh",
            background: "#fff",
            color: "#18181B",
            borderRadius: 18,
            boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
            display: "flex",
            flexDirection: "column",
            zIndex: 10000,
            animation: "ts-pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div style={{ background: "linear-gradient(135deg,#00B894,#6C47FF)", color: "#fff", padding: "16px 18px", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ fontSize: 26 }}>🧠</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 16, fontFamily: '"Sora",sans-serif' }}>InclusiveMind Studio</div>
              <div style={{ fontSize: 12, opacity: 0.9 }}>Адаптуй контент під будь-який мозок</div>
            </div>
            <button
              onClick={() => setWidgetOpen(false)}
              aria-label="Закрити"
              style={{ background: "rgba(255,255,255,0.2)", color: "#fff", border: 0, width: 30, height: 30, borderRadius: 8, cursor: "pointer", fontSize: 16 }}
            >
              ✕
            </button>
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", borderBottom: "1px solid #eee", background: "#fafafa", overflowX: "auto" }}>
            {([
              ["upload", "📁"],
              ["simplify", "✨"],
              ["audio", "🎙"],
              ["dub", "🔊"],
              ["audit", "✅"],
            ] as const).map(([id, icon]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                style={{
                  flex: 1,
                  background: "transparent",
                  border: 0,
                  padding: "12px 0",
                  fontSize: 18,
                  cursor: "pointer",
                  color: tab === id ? "#00B894" : "#666",
                  borderBottom: tab === id ? "2px solid #00B894" : "2px solid transparent",
                  transition: "all 0.2s",
                  minWidth: 50,
                }}
                title={id}
              >
                {icon}
              </button>
            ))}
          </div>

          <div style={{ overflow: "auto", padding: 16, flex: 1 }}>
            {tab === "upload" && (
              <WidgetUpload
                videoName={videoName}
                audioName={audioName}
                onPickVideo={acceptVideo}
                onPickAudio={acceptAudio}
                dropActive={dropActive}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
              />
            )}
            {tab === "simplify" && (
              <WidgetSimplify
                complexText={complexText}
                setComplexText={setComplexText}
                simplifying={simplifying}
                simplifiedText={simplifiedText}
                runSimplify={runSimplify}
              />
            )}
            {tab === "audio" && (
              <WidgetAudio
                audioName={audioName}
                audioClean={audioClean}
                audioCleaning={audioCleaning}
                cleanAudio={cleanAudio}
              />
            )}
            {tab === "dub" && (
              <WidgetDub
                dubText={dubText}
                setDubText={setDubText}
                dubbing={dubbing}
                generateDub={generateDub}
                stopDub={stopDub}
              />
            )}
            {tab === "audit" && (
              <WidgetAudit audit={audit} toggleAudit={toggleAudit} done={auditDone} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Workspace views ---------------- */

type DropProps = {
  dropActive: boolean;
  onDrop: (e: DragEvent<HTMLDivElement>) => void;
  onDragOver: (e: DragEvent<HTMLDivElement>) => void;
  onDragLeave: () => void;
};

function Card({ children, title, action }: { children: React.ReactNode; title?: string; action?: React.ReactNode }) {
  return (
    <section
      style={{
        background: "#fff",
        border: "1px solid #E4E1DB",
        borderRadius: 16,
        padding: 20,
        boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
      }}
    >
      {title && (
        <div style={{ display: "flex", alignItems: "center", marginBottom: 14, gap: 10 }}>
          <h2 style={{ fontFamily: '"Sora",sans-serif', fontSize: 16, fontWeight: 700, margin: 0, flex: 1 }}>{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function CoursesView(
  props: {
    courses: typeof COURSES;
    videoUrl: string | null;
    videoName: string | null;
    audioUrl: string | null;
    audioName: string | null;
    audioClean: boolean;
    audioCleaning: boolean;
    cleanAudio: () => void;
    onPickVideo: (f: File) => void;
    onPickAudio: (f: File) => void;
    auditDone: boolean;
  } & DropProps,
) {
  const videoRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <h1 style={{ fontFamily: '"Sora",sans-serif', fontSize: 24, fontWeight: 700, margin: 0, flex: 1 }}>
          Робоча зона уроку
        </h1>
        {props.auditDone && (
          <span
            style={{
              background: "rgba(0,184,148,0.15)",
              color: "#00B894",
              padding: "6px 12px",
              borderRadius: 9,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            ✅ Безпечно для СДУГ та епілепсії
          </span>
        )}
        <button
          className="ts-btn"
          style={{
            background: "linear-gradient(135deg,#00B894,#6C47FF)",
            color: "#fff",
            border: 0,
            padding: "10px 18px",
            borderRadius: 9,
            fontWeight: 600,
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          📤 Опублікувати
        </button>
      </div>

      <Card title="Курс: UX-дизайн з нуля · Урок 3">
        <div style={{ fontSize: 13, color: "#52525B", marginBottom: 12 }}>
          Принципи візуального сприйняття · 28:15 · Чернетка
        </div>
        <input
          type="text"
          defaultValue="Принципи візуального сприйняття"
          style={{
            width: "100%",
            padding: "10px 12px",
            border: "1px solid #E4E1DB",
            borderRadius: 9,
            fontSize: 15,
            fontWeight: 600,
            boxSizing: "border-box",
            outline: "none",
          }}
        />
        <textarea
          defaultValue="Опис уроку для студентів. Розкажіть, чого вони навчаться, які теми будуть розкриті, що знадобиться."
          rows={3}
          style={{
            width: "100%",
            marginTop: 8,
            padding: "10px 12px",
            border: "1px solid #E4E1DB",
            borderRadius: 9,
            fontSize: 13,
            resize: "vertical",
            boxSizing: "border-box",
            outline: "none",
            fontFamily: "inherit",
          }}
        />
      </Card>

      <Card title="Медіа уроку">
        <div
          className={`ts-drop${props.dropActive ? " active" : ""}`}
          onDrop={props.onDrop}
          onDragOver={props.onDragOver}
          onDragLeave={props.onDragLeave}
          style={{
            border: "2px dashed #C8C4BB",
            borderRadius: 12,
            padding: "28px 20px",
            textAlign: "center",
            background: "#FAF8F4",
            marginBottom: 16,
          }}
        >
          <div style={{ fontSize: 32, marginBottom: 8 }}>📥</div>
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>
            Перетягніть відео (.mp4) або аудіо (.mp3, .wav) сюди
          </div>
          <div style={{ fontSize: 13, color: "#52525B", marginBottom: 14 }}>
            або оберіть файл вручну
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              onClick={() => videoRef.current?.click()}
              className="ts-btn"
              style={{
                background: "#6C47FF",
                color: "#fff",
                border: 0,
                padding: "9px 16px",
                borderRadius: 9,
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              🎬 Завантажити відео
            </button>
            <button
              onClick={() => audioRef.current?.click()}
              className="ts-btn"
              style={{
                background: "#00B894",
                color: "#fff",
                border: 0,
                padding: "9px 16px",
                borderRadius: 9,
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              🎙 Завантажити аудіо
            </button>
          </div>
          <input
            ref={videoRef}
            type="file"
            accept="video/*"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) props.onPickVideo(f);
              e.target.value = "";
            }}
          />
          <input
            ref={audioRef}
            type="file"
            accept="audio/*"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) props.onPickAudio(f);
              e.target.value = "";
            }}
          />
        </div>

        {/* Video player */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
            Відео
          </div>
          {props.videoUrl ? (
            <>
              <video
                key={props.videoUrl}
                src={props.videoUrl}
                controls
                style={{ width: "100%", borderRadius: 12, background: "#000", maxHeight: 420 }}
              />
              <div style={{ fontSize: 12, color: "#52525B", marginTop: 6 }}>📎 {props.videoName}</div>
            </>
          ) : (
            <div style={{
              padding: 24,
              borderRadius: 12,
              background: "#F4F2EE",
              color: "#888",
              fontSize: 14,
              textAlign: "center",
            }}>
              Відео ще не завантажено
            </div>
          )}
        </div>

        {/* Audio player */}
        <div>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 8, gap: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: 0.5, flex: 1 }}>
              Аудіо
            </div>
            <button
              onClick={props.cleanAudio}
              disabled={!props.audioUrl || props.audioCleaning}
              className="ts-btn"
              style={{
                background: props.audioClean ? "#00B894" : "transparent",
                color: props.audioClean ? "#fff" : "#18181B",
                border: `1px solid ${props.audioClean ? "#00B894" : "#E4E1DB"}`,
                padding: "6px 12px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                cursor: props.audioUrl && !props.audioCleaning ? "pointer" : "not-allowed",
                opacity: !props.audioUrl ? 0.5 : 1,
              }}
            >
              {props.audioCleaning ? "Обробка..." : props.audioClean ? "✓ Голос очищено" : "🎙 Очистити голос"}
            </button>
          </div>
          {props.audioUrl ? (
            <>
              <audio
                key={props.audioUrl}
                src={props.audioUrl}
                controls
                style={{ width: "100%" }}
              />
              <div style={{ display: "flex", alignItems: "center", gap: 2, height: 28, marginTop: 8 }}>
                {Array.from({ length: 60 }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: 3,
                      flex: 1,
                      maxWidth: 5,
                      background: props.audioClean
                        ? i % 2 === 0
                          ? "#00B894"
                          : "#6C47FF"
                        : "#9CA3AF",
                      borderRadius: 2,
                      animation: `ts-wave ${0.5 + (i % 5) * 0.13}s infinite ease-in-out`,
                      animationDelay: `${i * 0.03}s`,
                      transformOrigin: "center",
                      transition: "background 0.3s",
                      filter: props.audioCleaning ? "blur(2px)" : "none",
                    }}
                  />
                ))}
              </div>
              <div style={{ fontSize: 12, color: "#52525B", marginTop: 6 }}>📎 {props.audioName}</div>
            </>
          ) : (
            <div style={{
              padding: 24,
              borderRadius: 12,
              background: "#F4F2EE",
              color: "#888",
              fontSize: 14,
              textAlign: "center",
            }}>
              Аудіо ще не завантажено
            </div>
          )}
        </div>
      </Card>

      <Card title="Останні курси">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {props.courses.map((c) => (
            <div
              key={c.name}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 12px",
                background: "#FAF8F4",
                borderRadius: 9,
                gap: 12,
              }}
            >
              <div style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>{c.name}</div>
              <div style={{ fontSize: 12, color: "#52525B" }}>👥 {c.students}</div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  padding: "3px 8px",
                  borderRadius: 6,
                  background: c.status === "Опубліковано" ? "rgba(0,184,148,0.15)" : "rgba(108,71,255,0.12)",
                  color: c.status === "Опубліковано" ? "#00B894" : "#6C47FF",
                }}
              >
                {c.status}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

function UploadsView(
  props: {
    videoUrl: string | null;
    videoName: string | null;
    audioUrl: string | null;
    audioName: string | null;
    onPickVideo: (f: File) => void;
    onPickAudio: (f: File) => void;
  } & DropProps,
) {
  const videoRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <h1 style={{ fontFamily: '"Sora",sans-serif', fontSize: 24, fontWeight: 700, margin: 0 }}>
        Менеджер завантажень
      </h1>
      <Card title="Завантажити нові медіа">
        <div
          className={`ts-drop${props.dropActive ? " active" : ""}`}
          onDrop={props.onDrop}
          onDragOver={props.onDragOver}
          onDragLeave={props.onDragLeave}
          style={{
            border: "2px dashed #C8C4BB",
            borderRadius: 12,
            padding: 40,
            textAlign: "center",
            background: "#FAF8F4",
          }}
        >
          <div style={{ fontSize: 48 }}>📂</div>
          <div style={{ fontWeight: 600, fontSize: 16, margin: "8px 0" }}>
            Перетягніть сюди .mp4, .mp3 або .wav
          </div>
          <div style={{ fontSize: 13, color: "#52525B", marginBottom: 16 }}>
            або
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              onClick={() => videoRef.current?.click()}
              className="ts-btn"
              style={{ background: "#6C47FF", color: "#fff", border: 0, padding: "10px 18px", borderRadius: 9, fontWeight: 600, cursor: "pointer" }}
            >
              🎬 Обрати відео
            </button>
            <button
              onClick={() => audioRef.current?.click()}
              className="ts-btn"
              style={{ background: "#00B894", color: "#fff", border: 0, padding: "10px 18px", borderRadius: 9, fontWeight: 600, cursor: "pointer" }}
            >
              🎙 Обрати аудіо
            </button>
          </div>
          <input ref={videoRef} type="file" accept="video/*" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (f) props.onPickVideo(f); e.target.value=""; }} />
          <input ref={audioRef} type="file" accept="audio/*" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (f) props.onPickAudio(f); e.target.value=""; }} />
        </div>
      </Card>
      {(props.videoUrl || props.audioUrl) && (
        <Card title="Завантажено">
          {props.videoUrl && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>🎬 {props.videoName}</div>
              <video src={props.videoUrl} controls style={{ width: "100%", borderRadius: 10, maxHeight: 320, background: "#000" }} />
            </div>
          )}
          {props.audioUrl && (
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>🎙 {props.audioName}</div>
              <audio src={props.audioUrl} controls style={{ width: "100%" }} />
            </div>
          )}
        </Card>
      )}
    </>
  );
}

function PlaceholderView({ title, emoji, text }: { title: string; emoji: string; text: string }) {
  return (
    <>
      <h1 style={{ fontFamily: '"Sora",sans-serif', fontSize: 24, fontWeight: 700, margin: 0 }}>
        {title}
      </h1>
      <Card>
        <div style={{ textAlign: "center", padding: 40, color: "#888" }}>
          <div style={{ fontSize: 56 }}>{emoji}</div>
          <div style={{ fontSize: 14, marginTop: 12, maxWidth: 420, margin: "12px auto 0", lineHeight: 1.6 }}>
            {text}
          </div>
        </div>
      </Card>
    </>
  );
}

/* ---------------- Widget panels ---------------- */

function WidgetUpload(
  props: {
    videoName: string | null;
    audioName: string | null;
    onPickVideo: (f: File) => void;
    onPickAudio: (f: File) => void;
  } & DropProps,
) {
  const videoRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <SectionLabel>Завантажити файл для тестування</SectionLabel>
      <div
        className={`ts-drop${props.dropActive ? " active" : ""}`}
        onDrop={props.onDrop}
        onDragOver={props.onDragOver}
        onDragLeave={props.onDragLeave}
        style={{
          border: "2px dashed #C8C4BB",
          borderRadius: 12,
          padding: 20,
          textAlign: "center",
          background: "#FAF8F4",
        }}
      >
        <div style={{ fontSize: 28 }}>📥</div>
        <div style={{ fontSize: 13, fontWeight: 600, margin: "6px 0" }}>
          Перетягніть або оберіть файл
        </div>
        <div style={{ fontSize: 11, color: "#52525B", marginBottom: 10 }}>
          .mp4 · .mp3 · .wav
        </div>
        <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
          <button onClick={() => videoRef.current?.click()} className="ts-btn" style={btnPrimary}>🎬 Відео</button>
          <button onClick={() => audioRef.current?.click()} className="ts-btn" style={btnAccent}>🎙 Аудіо</button>
        </div>
        <input ref={videoRef} type="file" accept="video/*" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (f) props.onPickVideo(f); e.target.value=""; }} />
        <input ref={audioRef} type="file" accept="audio/*" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (f) props.onPickAudio(f); e.target.value=""; }} />
      </div>
      <div style={{ marginTop: 12, fontSize: 12, color: "#52525B" }}>
        {props.videoName && <div>🎬 {props.videoName}</div>}
        {props.audioName && <div>🎙 {props.audioName}</div>}
        {!props.videoName && !props.audioName && <em style={{ color: "#aaa" }}>Файли з'являться у плеєрі на головній панелі.</em>}
      </div>
    </>
  );
}

function WidgetSimplify(props: {
  complexText: string;
  setComplexText: (s: string) => void;
  simplifying: boolean;
  simplifiedText: string | null;
  runSimplify: () => void;
}) {
  return (
    <>
      <SectionLabel>Plain Language Converter</SectionLabel>
      <textarea
        value={props.complexText}
        onChange={(e) => props.setComplexText(e.target.value)}
        rows={6}
        placeholder="Вставте складний науковий текст..."
        style={{
          width: "100%",
          border: "1px solid #e5e5e5",
          borderRadius: 10,
          padding: 10,
          fontSize: 12,
          fontFamily: "inherit",
          resize: "vertical",
          outline: "none",
          boxSizing: "border-box",
          lineHeight: 1.5,
        }}
      />
      <button
        onClick={props.runSimplify}
        disabled={props.simplifying || !props.complexText.trim()}
        className="ts-btn"
        style={{
          marginTop: 8,
          width: "100%",
          background: "linear-gradient(135deg,#00B894,#6C47FF)",
          color: "#fff",
          border: 0,
          padding: 10,
          borderRadius: 9,
          fontWeight: 600,
          cursor: props.simplifying ? "not-allowed" : "pointer",
          opacity: props.simplifying || !props.complexText.trim() ? 0.6 : 1,
          fontSize: 13,
        }}
      >
        {props.simplifying ? "Обробка..." : "✨ Спростити через ШІ"}
      </button>
      {props.simplifying && (
        <div className="ts-loader" style={{ marginTop: 14, textAlign: "center" }}>
          <span /><span /><span />
        </div>
      )}
      {props.simplifiedText && (
        <div
          style={{
            marginTop: 14,
            background: "rgba(0,184,148,0.08)",
            borderLeft: "3px solid #00B894",
            padding: "12px 14px",
            borderRadius: "0 8px 8px 0",
            fontSize: 13,
            lineHeight: 1.6,
            whiteSpace: "pre-wrap",
            animation: "ts-fadein 0.3s ease",
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, color: "#00B894", marginBottom: 4 }}>
            ✓ СПРОЩЕНО
          </div>
          {props.simplifiedText}
        </div>
      )}
    </>
  );
}

function WidgetAudio(props: {
  audioName: string | null;
  audioClean: boolean;
  audioCleaning: boolean;
  cleanAudio: () => void;
}) {
  return (
    <>
      <SectionLabel>Пакетна очистка аудіо</SectionLabel>
      <div style={{ fontSize: 12, color: "#52525B", marginBottom: 12, lineHeight: 1.5 }}>
        Видалення фонових шумів, підсилення голосу лектора. Працює із завантаженим аудіофайлом.
      </div>
      <div
        style={{
          padding: 14,
          borderRadius: 10,
          background: "#FAF8F4",
          border: "1px solid #E4E1DB",
          marginBottom: 12,
          fontSize: 12,
        }}
      >
        {props.audioName ? (
          <>
            <div style={{ fontWeight: 600 }}>📎 {props.audioName}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 2, height: 22, marginTop: 8 }}>
              {Array.from({ length: 36 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 3,
                    flex: 1,
                    maxWidth: 5,
                    background: props.audioClean ? (i % 2 === 0 ? "#00B894" : "#6C47FF") : "#9CA3AF",
                    borderRadius: 2,
                    animation: `ts-wave ${0.5 + (i % 5) * 0.13}s infinite ease-in-out`,
                    animationDelay: `${i * 0.03}s`,
                    transformOrigin: "center",
                    transition: "background 0.3s",
                    filter: props.audioCleaning ? "blur(2px)" : "none",
                  }}
                />
              ))}
            </div>
          </>
        ) : (
          <em style={{ color: "#aaa" }}>Спочатку завантажте аудіо у вкладці «📁».</em>
        )}
      </div>
      <button
        onClick={props.cleanAudio}
        disabled={!props.audioName || props.audioCleaning}
        className="ts-btn"
        style={{
          width: "100%",
          background: props.audioClean ? "#00B894" : "linear-gradient(135deg,#00B894,#6C47FF)",
          color: "#fff",
          border: 0,
          padding: 10,
          borderRadius: 9,
          fontWeight: 600,
          cursor: props.audioName && !props.audioCleaning ? "pointer" : "not-allowed",
          opacity: !props.audioName ? 0.5 : 1,
          fontSize: 13,
        }}
      >
        {props.audioCleaning ? "Очищення..." : props.audioClean ? "✓ Голос очищено" : "🎙 Очистити голос"}
      </button>
      {props.audioCleaning && (
        <div className="ts-loader" style={{ marginTop: 14, textAlign: "center" }}>
          <span /><span /><span />
        </div>
      )}
      {props.audioClean && (
        <div
          style={{
            marginTop: 14,
            padding: 12,
            background: "rgba(0,184,148,0.1)",
            borderRadius: 9,
            fontSize: 12,
            color: "#00734D",
            animation: "ts-fadein 0.3s ease",
          }}
        >
          ✅ Фонові шуми видалено, акцент на голосі лектора увімкнено.
        </div>
      )}
    </>
  );
}

function WidgetDub(props: {
  dubText: string;
  setDubText: (s: string) => void;
  dubbing: boolean;
  generateDub: () => void;
  stopDub: () => void;
}) {
  return (
    <>
      <SectionLabel>Адаптивний дубляж</SectionLabel>
      <textarea
        value={props.dubText}
        onChange={(e) => props.setDubText(e.target.value)}
        rows={5}
        placeholder="Введіть сценарій слайда для озвучки..."
        style={{
          width: "100%",
          border: "1px solid #e5e5e5",
          borderRadius: 10,
          padding: 10,
          fontSize: 13,
          fontFamily: "inherit",
          resize: "vertical",
          outline: "none",
          boxSizing: "border-box",
          lineHeight: 1.5,
        }}
      />
      <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
        <button
          onClick={props.generateDub}
          disabled={!props.dubText.trim() || props.dubbing}
          className="ts-btn"
          style={{
            flex: 1,
            background: "linear-gradient(135deg,#00B894,#6C47FF)",
            color: "#fff",
            border: 0,
            padding: 10,
            borderRadius: 9,
            fontWeight: 600,
            cursor: !props.dubText.trim() || props.dubbing ? "not-allowed" : "pointer",
            opacity: !props.dubText.trim() ? 0.5 : 1,
            fontSize: 13,
          }}
        >
          {props.dubbing ? "▶ Відтворюється..." : "🔊 Згенерувати озвучку"}
        </button>
        {props.dubbing && (
          <button
            onClick={props.stopDub}
            className="ts-btn"
            style={{
              background: "#fff",
              border: "1px solid #E4E1DB",
              padding: "0 14px",
              borderRadius: 9,
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            ⏹
          </button>
        )}
      </div>
      <div style={{ marginTop: 12, fontSize: 11, color: "#52525B", lineHeight: 1.5 }}>
        Використовується нейронний голос браузера. Озвучка зрозуміла для людей із порушеннями сприйняття.
      </div>
    </>
  );
}

function WidgetAudit({ audit, toggleAudit, done }: { audit: boolean[]; toggleAudit: (i: number) => void; done: boolean }) {
  const completed = audit.filter(Boolean).length;
  return (
    <>
      <SectionLabel>UX-аудит (WCAG / ДСТУ EN 301 549)</SectionLabel>
      <div
        style={{
          height: 6,
          background: "rgba(0,0,0,0.07)",
          borderRadius: 6,
          overflow: "hidden",
          marginBottom: 12,
        }}
      >
        <div
          style={{
            width: `${(completed / audit.length) * 100}%`,
            height: "100%",
            background: done ? "#00B894" : "linear-gradient(90deg,#6C47FF,#00B894)",
            transition: "width 0.3s ease",
          }}
        />
      </div>
      <div style={{ fontSize: 11, color: "#52525B", marginBottom: 12 }}>
        {completed} / {audit.length} критеріїв виконано
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {WCAG_CRITERIA.map((c, i) => (
          <label
            key={i}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              padding: "10px 12px",
              border: `1px solid ${audit[i] ? "#00B894" : "#e5e5e5"}`,
              background: audit[i] ? "rgba(0,184,148,0.06)" : "#fff",
              borderRadius: 9,
              cursor: "pointer",
              fontSize: 13,
              lineHeight: 1.4,
            }}
          >
            <input
              type="checkbox"
              checked={audit[i]}
              onChange={() => toggleAudit(i)}
              style={{ marginTop: 2, accentColor: "#00B894", flexShrink: 0 }}
            />
            <span style={{ color: audit[i] ? "#00734D" : "#18181B", fontWeight: audit[i] ? 600 : 400 }}>
              {c}
            </span>
          </label>
        ))}
      </div>
      {done && (
        <div
          style={{
            marginTop: 14,
            padding: 14,
            borderRadius: 10,
            background: "rgba(0,184,148,0.12)",
            color: "#00734D",
            fontSize: 13,
            fontWeight: 600,
            textAlign: "center",
            border: "1px solid rgba(0,184,148,0.3)",
            animation: "ts-fadein 0.3s ease",
          }}
        >
          ✅ Контент безпечний для СДУГ та епілепсії
        </div>
      )}
    </>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontSize: 11,
        fontWeight: 700,
        textTransform: "uppercase",
        color: "#888",
        letterSpacing: 0.5,
        marginBottom: 10,
      }}
    >
      {children}
    </div>
  );
}

const btnPrimary: CSSProperties = {
  background: "#6C47FF",
  color: "#fff",
  border: 0,
  padding: "8px 14px",
  borderRadius: 9,
  fontWeight: 600,
  fontSize: 12,
  cursor: "pointer",
};
const btnAccent: CSSProperties = {
  background: "#00B894",
  color: "#fff",
  border: 0,
  padding: "8px 14px",
  borderRadius: 9,
  fontWeight: 600,
  fontSize: 12,
  cursor: "pointer",
};
