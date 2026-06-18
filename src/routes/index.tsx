import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, useCallback, type CSSProperties } from "react";
import { useServerFn } from "@tanstack/react-start";
import { askAI } from "@/lib/ai.functions";
import { RoleSelect, type Role } from "@/components/RoleSelect";
import { TeacherStudio } from "@/components/TeacherStudio";
import { ScannableImage } from "@/components/widget/ScannableImage";
import { CognitiveLoad } from "@/components/widget/CognitiveLoad";
import { SignLanguageAvatar } from "@/components/widget/SignLanguageAvatar";
import { renderWithTerms } from "@/components/widget/TermHighlight";

const ROLE_KEY = "inclusivemind:role";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "InclusiveMind — Когнітивна доступність для онлайн-навчання" },
      {
        name: "description",
        content:
          "Демо інтелектуального B2B-віджета когнітивної доступності для онлайн-шкіл: субтитри, фокус-режим, AI-асистент.",
      },
      { property: "og:title", content: "InclusiveMind MVP" },
      {
        property: "og:description",
        content: "AI-віджет когнітивної доступності для онлайн-шкіл",
      },
    ],
  }),
  component: Index,
});

/* ---------------- Lesson data (decoration) ---------------- */

const LESSONS = [
  "Урок 1: Вступ до UX-дизайну",
  "Урок 2: Дослідження користувачів",
  "Урок 3: Принципи візуального сприйняття",
  "Урок 4: Інформаційна архітектура",
  "Урок 5: Прототипування",
  "Урок 6: Типографіка в інтерфейсах",
  "Урок 7: Колір та контраст",
  "Урок 8: Підсумкова робота",
];

const TIMECODES = [
  { t: "0:00", label: "Вступ" },
  { t: "4:32", label: "Гештальт" },
  { t: "11:15", label: "Теорія кольору" },
  { t: "18:40", label: "Типографіка" },
  { t: "24:00", label: "Підсумок" },
];

const LESSON_PARAGRAPHS = [
  "Візуальне сприйняття — фундамент якісного UX-дизайну. Наш мозок обробляє візуальну інформацію за мілісекунди, але правила, за якими це відбувається, описав ще на початку XX століття гештальт-психологію. Розуміння цих принципів дозволяє дизайнеру керувати увагою користувача та робити інтерфейси інтуїтивними.",
  "Основні принципи гештальту — це близькість, схожість, замкнутість, неперервність та фігура-фон. Коли елементи розташовані поруч, мозок об'єднує їх у групу. Коли вони мають схожий колір або форму, користувач сприймає їх як пов'язані. Саме тому правильні відступи та сітки важливіші за декоративні елементи.",
  "Теорія кольору в інтерфейсах виходить далеко за межі естетики. Контраст між текстом і фоном безпосередньо впливає на швидкість читання та когнітивне навантаження. WCAG рекомендує співвідношення мінімум 4.5:1 для основного тексту. Холодні кольори створюють відчуття простору, теплі — привертають увагу до дій.",
  "Типографіка — мовчазний герой інтерфейсу. Шрифт із зарубками краще читається у друкованому вигляді, гротеск — на екранах. Розмір тексту нижче 14px втомлює очі, а міжрядковий інтервал менше 1.4 ускладнює сканування. Для людей із дислексією окремі шрифти, як-от Lexend або OpenDyslexic, можуть збільшити швидкість читання на 30-40%.",
];

// Лекція — те, що "говорить" відео. Субтитри = ці ж рядки, синхронізовані з TTS.
const SUBTITLE_LINES = [
  "Сьогодні ми розглянемо ключові принципи візуального сприйняття.",
  "Гештальт-психологія описує, як мозок групує елементи у цілісні форми.",
  "Принцип близькості: об'єкти, розташовані поруч, сприймаються разом.",
  "Принцип схожості: елементи однакового кольору чи форми зв'язуються.",
  "Контраст у дизайні — це не лише про колір, а й про розмір та форму.",
  "WCAG рекомендує мінімальний контраст чотири з половиною до одного для основного тексту.",
  "Типографіка прямо впливає на швидкість читання та втому очей.",
  "Шрифти типу Lexend оптимізовані для людей із дислексією.",
  "Білий простір навколо тексту — найдешевший спосіб покращити читабельність.",
  "Запам'ятайте: дизайн працює тоді, коли користувач не помічає його роботи.",
];

// Аудіо-інтерв'ю — рядки, які зачитує TTS під час відтворення аудіо.
const INTERVIEW_LINES = [
  "Когнітивне навантаження — це обсяг розумових зусиль, потрібних для виконання задачі.",
  "У навчанні воно поділяється на внутрішнє, зовнішнє та релевантне.",
  "Зовнішнє навантаження виникає через невдалий дизайн інтерфейсу та зайві відволікання.",
  "Щоб зменшити його, треба прибрати декоративні елементи, які не несуть інформації.",
  "Студенти з СДУГ або дислексією особливо чутливі до зовнішнього навантаження.",
  "Тому інклюзивний дизайн виграє для всіх, а не лише для людей з особливими потребами.",
];

const AI_NOTES = [
  "Візуальне сприйняття — основа UX-дизайну, мозок обробляє візуал за мілісекунди.",
  "Принципи гештальту: близькість, схожість, замкнутість, неперервність, фігура-фон.",
  "Правильні відступи та сітки важливіші за декоративні елементи інтерфейсу.",
  "WCAG рекомендує контраст 4.5:1 для основного тексту — це покращує читабельність.",
  "Гротескні шрифти краще працюють на екранах ніж шрифти із зарубками.",
  "Lexend та OpenDyslexic можуть збільшити швидкість читання на 30-40%.",
];

// Зображення — публічні Unsplash без авторизації.
const IMAGES = {
  hero: "https://images.unsplash.com/photo-1561070791-2526d30994b8?w=1200&q=80",
  gestalt: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=900&q=80",
  color: "https://images.unsplash.com/photo-1502691876148-a84978e59af8?w=900&q=80",
  typo: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900&q=80",
  interview: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80",
  workshop: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=900&q=80",
};

/* ---------------- Color presets ---------------- */

type Preset = {
  id: string;
  icon: string;
  label: string;
  bg: string;
  surface: string;
  text: string;
  text2: string;
  border: string;
};

const PRESETS: Preset[] = [
  { id: "standard", icon: "☀️", label: "Стандарт", bg: "#F0EDE8", surface: "#FFFFFF", text: "#18181B", text2: "#52525B", border: "#E4E1DB" },
  { id: "soft", icon: "🌸", label: "М'який", bg: "#F7EFEA", surface: "#FFF8F4", text: "#3B2A2A", text2: "#7A5C5C", border: "#EAD9CF" },
  { id: "dark", icon: "🌙", label: "Темний", bg: "#0E0E18", surface: "#181828", text: "#E8E8F0", text2: "#A0A0B8", border: "#2A2A40" },
  { id: "cream", icon: "🍦", label: "Кремовий", bg: "#FDF6E3", surface: "#FFFBF0", text: "#3B3A2A", text2: "#7A7558", border: "#EDE3C5" },
  { id: "blue", icon: "❄️", label: "Блакитний", bg: "#EFF6FF", surface: "#FFFFFF", text: "#1A2A4B", text2: "#4A5B82", border: "#D5E3F5" },
  { id: "green", icon: "🌿", label: "Зелений", bg: "#F0FFF4", surface: "#FFFFFF", text: "#1A3A24", text2: "#4A6B58", border: "#CFEBD8" },
];

/* ---------------- Main component ---------------- */

function Index() {
  // Role gate: shown on first visit. Persisted in localStorage.
  const [role, setRole] = useState<Role | null>(null);
  const [roleHydrated, setRoleHydrated] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(ROLE_KEY);
    if (saved === "student" || saved === "teacher") setRole(saved);
    setRoleHydrated(true);
  }, []);
  const chooseRole = (r: Role) => {
    setRole(r);
    if (typeof window !== "undefined") window.localStorage.setItem(ROLE_KEY, r);
  };
  const clearRole = () => {
    setRole(null);
    if (typeof window !== "undefined") window.localStorage.removeItem(ROLE_KEY);
  };

  if (!roleHydrated) return null;
  if (role === null) return <RoleSelect onSelect={chooseRole} />;
  if (role === "teacher") return <TeacherStudio onChangeRole={clearRole} />;

  return <StudentApp onChangeRole={clearRole} />;
}

function StudentApp({ onChangeRole }: { onChangeRole: () => void }) {
  const askAIFn = useServerFn(askAI);


  // Widget state
  const [widgetOpen, setWidgetOpen] = useState(false);
  const [tab, setTab] = useState<"vision" | "focus" | "audio" | "ai">("vision");

  // Vision
  const [preset, setPreset] = useState("standard");
  const [fontSize, setFontSize] = useState(100);
  const [dyslexiaFont, setDyslexiaFont] = useState(false);
  const [bionic, setBionic] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  // Focus
  const [adhdFocus, setAdhdFocus] = useState(false);
  const [readingRuler, setReadingRuler] = useState(false);
  const [screenMask, setScreenMask] = useState(false);
  const [safeMotion, setSafeMotion] = useState(false);
  const [flashFilter, setFlashFilter] = useState(false);

  // Audio
  const [subtitles, setSubtitles] = useState(false);
  const [noiseClean, setNoiseClean] = useState(false);
  const [ttsOnSelect, setTtsOnSelect] = useState(true);
  const [speechRate, setSpeechRate] = useState(1.0);
  const rateSteps = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

  // Sign language avatar (isolated module)
  const [signLanguage, setSignLanguage] = useState(false);
  const [daktyl, setDaktyl] = useState(false);
  const [daktylWord, setDaktylWord] = useState<string | null>(null);

  // Subtitle line (driven by lecture TTS)
  const [subIdx, setSubIdx] = useState(0);

  // Lecture / audio playback
  const [lecturePlaying, setLecturePlaying] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioIdx, setAudioIdx] = useState(0);
  const speechAbortRef = useRef(false);

  // Mouse pos for ruler/mask
  const [mouseY, setMouseY] = useState(0);

  // Toast
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  // Selection popup
  const [selPopup, setSelPopup] = useState<{ x: number; y: number; text: string } | null>(null);

  // AI
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiAnswers, setAiAnswers] = useState<Array<{ q: string; a: string }>>([]);
  const [aiLoading, setAiLoading] = useState(false);

  /* --- Apply preset CSS vars --- */
  useEffect(() => {
    const p = PRESETS.find((x) => x.id === preset) ?? PRESETS[0];
    const root = document.documentElement;
    root.style.setProperty("--user-bg", p.bg);
    root.style.setProperty("--user-surface", p.surface);
    root.style.setProperty("--user-text", p.text);
    root.style.setProperty("--user-text2", p.text2);
    root.style.setProperty("--user-border", p.border);
  }, [preset]);

  /* --- Font size --- */
  useEffect(() => {
    document.documentElement.style.setProperty("--user-font-size", `${fontSize}%`);
  }, [fontSize]);

  /* --- Dyslexia font (load Lexend dynamically) --- */
  useEffect(() => {
    if (dyslexiaFont) {
      const id = "lexend-font-link";
      if (!document.getElementById(id)) {
        const link = document.createElement("link");
        link.id = id;
        link.rel = "stylesheet";
        link.href = "https://fonts.googleapis.com/css2?family=Lexend:wght@400;600;700&display=swap";
        document.head.appendChild(link);
      }
    }
  }, [dyslexiaFont]);

  /* --- Safe motion injection --- */
  useEffect(() => {
    const id = "safe-motion-style";
    let el = document.getElementById(id) as HTMLStyleElement | null;
    if (safeMotion) {
      if (!el) {
        el = document.createElement("style");
        el.id = id;
        el.textContent = `*,*::before,*::after{animation:none !important;transition:none !important;}`;
        document.head.appendChild(el);
      }
    } else if (el) {
      el.remove();
    }
  }, [safeMotion]);

  /* --- Mouse tracking for ruler/mask --- */
  useEffect(() => {
    if (!readingRuler && !screenMask) return;
    const onMove = (e: MouseEvent) => setMouseY(e.clientY);
    document.addEventListener("mousemove", onMove);
    return () => document.removeEventListener("mousemove", onMove);
  }, [readingRuler, screenMask]);

  /* --- Init speechSynthesis voices + cleanup on unmount --- */
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    // Trigger voices load
    window.speechSynthesis.getVoices();
    const onVoices = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", onVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", onVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  /* --- Text selection popup + TTS --- */
  useEffect(() => {
    if (!ttsOnSelect) {
      setSelPopup(null);
      return;
    }
    const onUp = () => {
      const sel = window.getSelection();
      const text = sel?.toString().trim() ?? "";
      if (!text || text.length < 3) {
        setSelPopup(null);
        return;
      }
      const range = sel?.getRangeAt(0);
      const rect = range?.getBoundingClientRect();
      if (!rect) return;
      setSelPopup({
        x: rect.left + rect.width / 2,
        y: rect.top - 8,
        text,
      });
    };
    document.addEventListener("mouseup", onUp);
    return () => document.removeEventListener("mouseup", onUp);
  }, [ttsOnSelect]);

  /* --- Pick best available Ukrainian voice (fallback to ru/en) --- */
  const pickVoice = (): SpeechSynthesisVoice | null => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith("uk")) ??
      voices.find((v) => v.lang.toLowerCase().startsWith("ru")) ??
      voices.find((v) => v.lang.toLowerCase().startsWith("en")) ??
      voices[0]
    );
  };

  // Speak arbitrary selected text. Created sync inside the click handler so the
  // gesture-context requirement of speechSynthesis is preserved.
  const speak = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      showToast("Браузер не підтримує озвучування");
      return;
    }
    window.speechSynthesis.cancel();
    speechAbortRef.current = true; // cancel any sequence in progress
    const u = new SpeechSynthesisUtterance(text);
    u.rate = speechRate;
    u.pitch = 1;
    u.volume = 1;
    u.lang = "uk-UA";
    const v = pickVoice();
    if (v) u.voice = v;
    u.onerror = (e) => {
      // Ignore "interrupted" — happens when we cancel deliberately.
      if (e.error && e.error !== "interrupted" && e.error !== "canceled") {
        showToast("Не вдалося озвучити: " + e.error);
      }
    };
    window.speechSynthesis.speak(u);
  };

  /* --- Sequentially speak an array of lines, updating a current-index state --- */
  const playSequence = (
    lines: string[],
    onIndex: (i: number) => void,
    onDone: () => void,
  ) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      showToast("Браузер не підтримує озвучування");
      onDone();
      return;
    }
    window.speechSynthesis.cancel();
    speechAbortRef.current = false;
    const voice = pickVoice();
    const speakOne = (i: number) => {
      if (speechAbortRef.current || i >= lines.length) {
        onDone();
        return;
      }
      onIndex(i);
      const u = new SpeechSynthesisUtterance(lines[i]);
      u.rate = speechRate;
      u.lang = "uk-UA";
      if (voice) u.voice = voice;
      u.onend = () => speakOne(i + 1);
      u.onerror = (e) => {
        if (e.error === "interrupted" || e.error === "canceled") return;
        showToast("TTS помилка: " + e.error);
        onDone();
      };
      window.speechSynthesis.speak(u);
    };
    speakOne(0);
  };

  const stopAllSpeech = () => {
    speechAbortRef.current = true;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setLecturePlaying(false);
    setAudioPlaying(false);
  };

  const playLecture = () => {
    if (lecturePlaying) {
      stopAllSpeech();
      return;
    }
    setAudioPlaying(false);
    setLecturePlaying(true);
    setSubtitles(true);
    playSequence(
      SUBTITLE_LINES,
      (i) => setSubIdx(i),
      () => setLecturePlaying(false),
    );
  };

  const playInterview = () => {
    if (audioPlaying) {
      stopAllSpeech();
      return;
    }
    setLecturePlaying(false);
    setAudioPlaying(true);
    playSequence(
      INTERVIEW_LINES,
      (i) => setAudioIdx(i),
      () => setAudioPlaying(false),
    );
  };



  /* --- ADHD focus toast --- */
  const toggleADHD = () => {
    setAdhdFocus((v) => {
      const nv = !v;
      if (nv) showToast("Режим фокусу увімкнено — відволікання приховано");
      return nv;
    });
  };

  const toggleSafeMotion = () => {
    setSafeMotion((v) => {
      const nv = !v;
      if (nv) showToast("Всі анімації зупинено — безпечний режим увімкнено");
      return nv;
    });
  };

  const toggleNoise = () => {
    setNoiseClean((v) => {
      const nv = !v;
      if (nv) showToast("Фонові шуми фільтруються — голос лектора очищено");
      return nv;
    });
  };

  /* --- AI ask --- */
  const runAI = async (prompt: string, q: string) => {
    setAiLoading(true);
    try {
      const lessonContext = `Урок 3: Принципи візуального сприйняття. Теми: гештальт, теорія кольору, типографіка. Конспект: ${AI_NOTES.join(" ")}`;
      const res = await askAIFn({ data: { prompt, context: lessonContext } });
      setAiAnswers((prev) => [{ q, a: res.content }, ...prev]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Помилка AI";
      setAiAnswers((prev) => [{ q, a: `⚠️ ${msg}` }, ...prev]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAsk = async () => {
    const p = aiPrompt.trim();
    if (!p) return;
    setAiPrompt("");
    await runAI(p, p);
  };

  const handleQuick = (kind: string) => {
    const prompts: Record<string, { p: string; q: string }> = {
      sum: { p: "Сформулюй 5 ключових тез цього уроку списком.", q: "📝 Підсумувати урок" },
      img: { p: "Опиши діаграму принципів гештальту для студента з порушенням зору. 2-3 речення.", q: "🖼️ Описати зображення" },
      vid: { p: "Про що це відео-урок? Розкажи коротко, 2-3 речення.", q: "▶️ Про що це відео?" },
      keys: { p: "Назви 5 ключових термінів цього уроку з дуже простими поясненнями.", q: "🔑 Ключові терміни" },
    };
    const c = prompts[kind];
    if (c) runAI(c.p, c.q);
  };

  /* --- Generate AI summary (конспект) for a piece of content --- */
  const summarize = (kind: "video" | "text" | "audio") => {
    const map = {
      video: { src: SUBTITLE_LINES.join(" "), q: "📝 Конспект відео" },
      text: { src: LESSON_PARAGRAPHS.join("\n\n"), q: "📝 Конспект тексту" },
      audio: { src: INTERVIEW_LINES.join(" "), q: "📝 Конспект аудіо" },
    } as const;
    const item = map[kind];
    setWidgetOpen(true);
    setTab("ai");
    runAI(
      `Склади короткий конспект з 5-7 ключових тез у вигляді нумерованого списку. Пиши простою мовою, без води. Матеріал:\n\n${item.src}`,
      item.q,
    );
  };


  /* --- Local AI image analysis (no network — instant, deterministic) --- */
  const analyzeImage = useCallback((label: string, description: string) => {
    setWidgetOpen(true);
    setTab("ai");
    setAiPrompt(`Аналіз зображення: ${label}`);
    setAiAnswers((prev) => [
      { q: `🖼️ Аналіз зображення: ${label}`, a: description },
      ...prev,
    ]);
  }, []);




  /* --- Reset all --- */
  const resetAll = () => {
    setPreset("standard");
    setFontSize(100);
    setDyslexiaFont(false);
    setBionic(false);
    setHighContrast(false);
    setAdhdFocus(false);
    setReadingRuler(false);
    setScreenMask(false);
    setSafeMotion(false);
    setFlashFilter(false);
    setSubtitles(false);
    setNoiseClean(false);
    setTtsOnSelect(true);
    setSpeechRate(1.0);
    setSignLanguage(false);
    setDaktyl(false);
    setDaktylWord(null);
    showToast("Усі налаштування скинуто");
  };

  /* --- Bionic reading transform --- */
  const renderBionic = (text: string) => {
    if (!bionic) return text;
    return (
      <>
        {text.split(/(\s+)/).map((tok, i) => {
          if (/^\s+$/.test(tok)) return tok;
          const half = Math.max(1, Math.ceil(tok.length / 2));
          return (
            <span key={i}>
              <strong>{tok.slice(0, half)}</strong>
              {tok.slice(half)}
            </span>
          );
        })}
      </>
    );
  };

  /* --- Computed body styles --- */
  const bodyStyle: CSSProperties = {
    backgroundColor: highContrast ? "#000000" : "var(--user-bg, #F0EDE8)",
    color: highContrast ? "#FFFF00" : "var(--user-text, #18181B)",
    fontFamily: dyslexiaFont
      ? '"Lexend", system-ui, sans-serif'
      : '"Inter", system-ui, sans-serif',
    fontSize: "var(--user-font-size, 100%)",
    letterSpacing: dyslexiaFont ? "0.05em" : undefined,
    lineHeight: dyslexiaFont ? 2 : 1.6,
    filter: flashFilter ? "saturate(0.4) contrast(0.75)" : undefined,
    minHeight: "100vh",
    transition: "background-color 0.3s ease, color 0.3s ease",
  };

  const surfaceStyle: CSSProperties = {
    backgroundColor: highContrast ? "#0A0A0A" : "var(--user-surface, #FFFFFF)",
    color: highContrast ? "#FFFF00" : "var(--user-text, #18181B)",
    borderColor: highContrast ? "#444" : "var(--user-border, #E4E1DB)",
  };

  const mutedColor = highContrast ? "#FFFF00" : "var(--user-text2, #52525B)";

  return (
    <div style={bodyStyle}>
      {/* Inline keyframes / utility */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700&display=swap');
        @keyframes im-blink { 0%,100%{opacity:1} 50%{opacity:0.55} }
        @keyframes im-wave { 0%,100%{transform:scaleY(0.3)} 50%{transform:scaleY(1)} }
        @keyframes im-bounce { 0%,80%,100%{transform:scale(0)} 40%{transform:scale(1)} }
        @keyframes im-pop { from{opacity:0;transform:translateY(16px) scale(0.96)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes im-fadein { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
        .im-h1, .im-h2, .im-h3 { font-family: "Sora", "Inter", sans-serif; }
        .im-fab:hover { transform: translateY(-2px); }
        .im-btn:hover { transform: translateY(-1px); }
        .im-chip:hover { background: rgba(108,71,255,0.08); }
        .im-tab-active { color: #6C47FF; border-bottom: 2px solid #6C47FF; }
        .im-loader span { display:inline-block; width:8px; height:8px; margin:0 2px; background:#6C47FF; border-radius:50%; animation: im-bounce 1.4s infinite ease-in-out both; }
        .im-loader span:nth-child(1){animation-delay:-0.32s}
        .im-loader span:nth-child(2){animation-delay:-0.16s}
        @media (max-width: 768px) {
          .im-sidebar { display: none !important; }
          .im-grid { grid-template-columns: 1fr !important; }
          .im-widget-panel { width: calc(100vw - 24px) !important; right: 12px !important; }
        }
      `}</style>

      {/* Distraction: promo banner */}
      {!adhdFocus && (
        <div
          className="distraction"
          style={{
            background: "linear-gradient(90deg, #FF6B6B, #FFA500)",
            color: "#fff",
            textAlign: "center",
            padding: "10px",
            fontWeight: 600,
            animation: "im-blink 1.2s infinite",
          }}
        >
          🔥 Розпродаж! −50% на всі курси — лише сьогодні!
        </div>
      )}

      {/* Header */}
      <header
        style={{
          ...surfaceStyle,
          borderBottom: `1px solid ${surfaceStyle.borderColor}`,
          padding: "14px 24px",
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              background: "linear-gradient(135deg, #6C47FF, #00B894)",
              display: "grid",
              placeItems: "center",
              color: "white",
              fontWeight: 700,
            }}
          >
            L
          </div>
          <span className="im-h2" style={{ fontWeight: 700, fontSize: 18 }}>
            LearnFlow
          </span>
        </div>
        <div style={{ flex: 1, color: mutedColor, fontSize: 14 }}>
          Курс: <strong style={{ color: surfaceStyle.color }}>UX-дизайн з нуля</strong>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 220 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: mutedColor }}>Прогрес: 34%</div>
            <div
              style={{
                height: 6,
                background: highContrast ? "#222" : "rgba(0,0,0,0.08)",
                borderRadius: 6,
                overflow: "hidden",
                marginTop: 4,
              }}
            >
              <div
                style={{
                  width: "34%",
                  height: "100%",
                  background: "linear-gradient(90deg, #6C47FF, #00B894)",
                }}
              />
            </div>
          </div>
          <button
            onClick={onChangeRole}
            className="im-btn"
            style={{
              background: "transparent",
              border: `1px solid ${surfaceStyle.borderColor}`,
              color: surfaceStyle.color,
              padding: "6px 12px",
              borderRadius: 9,
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
            title="Повернутись до вибору ролі"
          >
            🔄 Змінити роль
          </button>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "linear-gradient(135deg,#00B894,#6C47FF)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontWeight: 700,
            }}
          >
            А
          </div>
        </div>
      </header>


      <div
        className="im-grid"
        style={{
          display: "grid",
          gridTemplateColumns: adhdFocus ? "0 1fr 0" : "260px 1fr 320px",
          gap: 20,
          padding: 20,
          maxWidth: 1400,
          margin: "0 auto",
          transition: "grid-template-columns 0.3s ease",
        }}
      >
        {/* Sidebar: lessons */}
        <aside
          className="im-sidebar"
          style={{
            ...surfaceStyle,
            border: `1px solid ${surfaceStyle.borderColor}`,
            borderRadius: 16,
            padding: 16,
            height: "fit-content",
            opacity: adhdFocus ? 0 : 1,
            transition: "opacity 0.3s",
            overflow: "hidden",
          }}
        >
          <div className="im-h3" style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>
            Зміст курсу
          </div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }}>
            {LESSONS.map((l, i) => {
              const active = i === 2;
              return (
                <li
                  key={i}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 9,
                    background: active ? "rgba(108,71,255,0.12)" : "transparent",
                    color: active ? "#6C47FF" : surfaceStyle.color,
                    fontWeight: active ? 600 : 400,
                    fontSize: 14,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    position: "relative",
                  }}
                >
                  <span style={{ fontSize: 11, opacity: 0.6 }}>{String(i + 1).padStart(2, "0")}</span>
                  <span>{l.replace(/^Урок \d+: /, "")}</span>
                  {i === 4 && !adhdFocus && (
                    <span
                      className="distraction"
                      style={{
                        marginLeft: "auto",
                        background: "#FF6B6B",
                        color: "#fff",
                        fontSize: 10,
                        padding: "2px 6px",
                        borderRadius: 8,
                        fontWeight: 700,
                        animation: "im-blink 1s infinite",
                      }}
                    >
                      NEW
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Main */}
        <main style={{ display: "flex", flexDirection: "column", gap: 20, outline: adhdFocus ? "2px solid rgba(108,71,255,0.4)" : "none", outlineOffset: 8, borderRadius: 16 }}>
          {/* Video card */}
          <section
            style={{
              ...surfaceStyle,
              border: `1px solid ${surfaceStyle.borderColor}`,
              borderRadius: 16,
              padding: 16,
              boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <h1 className="im-h1" style={{ fontSize: 22, fontWeight: 700, margin: 0, flex: 1 }}>
                Урок 3: Принципи візуального сприйняття
              </h1>
              <span
                style={{
                  background: "rgba(108,71,255,0.12)",
                  color: "#6C47FF",
                  fontWeight: 600,
                  fontSize: 12,
                  padding: "4px 10px",
                  borderRadius: 9,
                }}
              >
                ⏱ 28:15
              </span>
            </div>
            {/* Custom "video" — TTS narration with перфектно синхронізованими субтитрами */}
            <div
              style={{
                position: "relative",
                paddingTop: "56.25%",
                borderRadius: 12,
                overflow: "hidden",
                background: "#000",
              }}
            >
              <img
                src={IMAGES.hero}
                alt="Лекція з UX-дизайну"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: 0.55,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(180deg, rgba(0,0,0,0.1), rgba(0,0,0,0.7))",
                }}
              />
              {/* Play / pause overlay */}
              <button
                onClick={playLecture}
                aria-label={lecturePlaying ? "Пауза" : "Відтворити лекцію"}
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%,-50%)",
                  width: 72,
                  height: 72,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg,#6C47FF,#00B894)",
                  color: "#fff",
                  border: 0,
                  fontSize: 30,
                  cursor: "pointer",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.45)",
                }}
              >
                {lecturePlaying ? "❚❚" : "▶"}
              </button>
              {/* Live progress bar by sentence */}
              <div
                style={{
                  position: "absolute",
                  left: 12,
                  right: 12,
                  bottom: 12,
                  height: 4,
                  background: "rgba(255,255,255,0.25)",
                  borderRadius: 4,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${
                      lecturePlaying
                        ? ((subIdx + 1) / SUBTITLE_LINES.length) * 100
                        : 0
                    }%`,
                    height: "100%",
                    background: "linear-gradient(90deg,#6C47FF,#00B894)",
                    transition: "width 0.4s ease",
                  }}
                />
              </div>
              {subtitles && lecturePlaying && (
                <div
                  style={{
                    position: "absolute",
                    bottom: 32,
                    left: "50%",
                    transform: "translateX(-50%)",
                    background: "rgba(0,0,0,0.82)",
                    color: "#fff",
                    padding: "10px 16px",
                    borderRadius: 10,
                    fontSize: 16,
                    maxWidth: "90%",
                    textAlign: "center",
                    fontFamily: "Inter, sans-serif",
                    lineHeight: 1.4,
                  }}
                >
                  {SUBTITLE_LINES[subIdx]}
                </div>
              )}
              {subtitles && (
                <div
                  style={{
                    position: "absolute",
                    top: 12,
                    right: 12,
                    background: "#6C47FF",
                    color: "#fff",
                    fontWeight: 700,
                    padding: "4px 8px",
                    borderRadius: 6,
                    fontSize: 11,
                  }}
                >
                  CC
                </div>
              )}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14, alignItems: "center" }}>
              {TIMECODES.map((tc) => (
                <button
                  key={tc.t}
                  className="im-chip im-btn"
                  style={{
                    background: "transparent",
                    border: `1px solid ${surfaceStyle.borderColor}`,
                    color: surfaceStyle.color,
                    padding: "6px 12px",
                    borderRadius: 9,
                    fontSize: 13,
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  <strong style={{ color: "#6C47FF" }}>{tc.t}</strong>{" "}
                  <span style={{ color: mutedColor }}>{tc.label}</span>
                </button>
              ))}
              <button
                onClick={() => summarize("video")}
                disabled={aiLoading}
                className="im-btn"
                style={{
                  marginLeft: "auto",
                  background: "linear-gradient(135deg,#6C47FF,#00B894)",
                  color: "#fff",
                  border: 0,
                  padding: "8px 14px",
                  borderRadius: 9,
                  fontSize: 13,
                  cursor: aiLoading ? "not-allowed" : "pointer",
                  fontWeight: 600,
                  opacity: aiLoading ? 0.6 : 1,
                }}
              >
                📝 Конспект відео
              </button>
            </div>
          </section>

          {/* Text content */}
          <section
            style={{
              ...surfaceStyle,
              border: `1px solid ${surfaceStyle.borderColor}`,
              borderRadius: 16,
              padding: 24,
              boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
            }}
          >
            <h2 className="im-h2" style={{ fontSize: 18, fontWeight: 700, marginTop: 0, marginBottom: 16 }}>
              Теоретичний матеріал
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, fontSize: 15.5, lineHeight: dyslexiaFont ? 2 : 1.7 }}>
              {LESSON_PARAGRAPHS.map((p, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <p style={{ margin: 0 }}>
                    {renderWithTerms(p, {
                      active: daktyl,
                      renderPlain: (seg) => renderBionic(seg),
                      onTermEnter: (t) => setDaktylWord(t),
                      onTermLeave: () => setDaktylWord(null),
                    })}
                  </p>
                  {i === 1 && (
                    <ScannableImage
                      src={IMAGES.gestalt}
                      alt="Приклад принципів гештальту в дизайні"
                      label="Діаграма принципів гештальту"
                      descriptionKey="gestalt"
                      caption="Принципи гештальту в дії: близькість і схожість групують елементи"
                      onAnalyze={analyzeImage}
                      imgStyle={{ borderRadius: 12 }}
                    />
                  )}
                  {i === 2 && (
                    <ScannableImage
                      src={IMAGES.color}
                      alt="Палітра кольорів у дизайні"
                      label="Палітра кольорів"
                      descriptionKey="color"
                      caption="Контраст і колір формують ієрархію уваги"
                      onAnalyze={analyzeImage}
                      imgStyle={{ borderRadius: 12, maxHeight: 280, objectFit: "cover" }}
                    />
                  )}
                  {i === 3 && (
                    <ScannableImage
                      src={IMAGES.typo}
                      alt="Типографіка крупним планом"
                      label="Типографічна композиція"
                      descriptionKey="typo"
                      caption="Шрифт і міжрядковий інтервал безпосередньо впливають на читабельність"
                      onAnalyze={analyzeImage}
                      imgStyle={{ borderRadius: 12, maxHeight: 260, objectFit: "cover" }}
                    />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
              <button
                onClick={() => summarize("text")}
                disabled={aiLoading}
                className="im-btn"
                style={{
                  background: "linear-gradient(135deg,#6C47FF,#00B894)",
                  color: "#fff",
                  border: 0,
                  padding: "8px 14px",
                  borderRadius: 9,
                  fontSize: 13,
                  cursor: aiLoading ? "not-allowed" : "pointer",
                  fontWeight: 600,
                  opacity: aiLoading ? 0.6 : 1,
                }}
              >
                📝 Конспект тексту
              </button>
            </div>
          </section>

          {/* Audio card */}
          <section
            style={{
              ...surfaceStyle,
              border: `1px solid ${surfaceStyle.borderColor}`,
              borderRadius: 16,
              padding: 20,
              display: "flex",
              flexDirection: "column",
              gap: 14,
              boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
              <img
                src={IMAGES.interview}
                alt="Доктор Сара Кім"
                loading="lazy"
                style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
              />
              <button
                onClick={playInterview}
                aria-label={audioPlaying ? "Пауза" : "Відтворити аудіо"}
                className="im-btn"
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg,#6C47FF,#00B894)",
                  color: "#fff",
                  border: 0,
                  fontSize: 20,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                {audioPlaying ? "❚❚" : "▶"}
              </button>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
                  🎙 Інтерв'ю: Доктор Сара Кім про когнітивне навантаження
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 2, height: 32 }}>
                  {Array.from({ length: 40 }).map((_, i) => (
                    <div
                      key={i}
                      style={{
                        width: 3,
                        flex: 1,
                        maxWidth: 6,
                        background: audioPlaying
                          ? "#6C47FF"
                          : noiseClean
                            ? "#6C47FF"
                            : "#9CA3AF",
                        borderRadius: 2,
                        animation: audioPlaying
                          ? `im-wave ${0.4 + (i % 5) * 0.12}s infinite ease-in-out`
                          : "none",
                        animationDelay: `${i * 0.04}s`,
                        transformOrigin: "center",
                        transition: "background 0.3s",
                        height: audioPlaying ? "100%" : "40%",
                      }}
                    />
                  ))}
                </div>
              </div>
              <div style={{ color: mutedColor, fontSize: 13, fontVariantNumeric: "tabular-nums" }}>
                {audioPlaying ? `${audioIdx + 1} / ${INTERVIEW_LINES.length}` : "12:34"}
              </div>
            </div>
            {audioPlaying && (
              <div
                style={{
                  background: highContrast ? "#111" : "rgba(108,71,255,0.07)",
                  border: `1px solid ${highContrast ? "#444" : "rgba(108,71,255,0.2)"}`,
                  borderRadius: 10,
                  padding: "10px 14px",
                  fontSize: 14,
                  lineHeight: 1.5,
                  color: surfaceStyle.color,
                }}
              >
                <strong style={{ color: "#6C47FF", fontSize: 11, letterSpacing: 0.5 }}>ЗАРАЗ ГОВОРИТЬ</strong>
                <div style={{ marginTop: 4 }}>{INTERVIEW_LINES[audioIdx]}</div>
              </div>
            )}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                onClick={toggleNoise}
                className="im-btn"
                style={{
                  background: noiseClean ? "#6C47FF" : "transparent",
                  color: noiseClean ? "#fff" : surfaceStyle.color,
                  border: `1px solid ${noiseClean ? "#6C47FF" : surfaceStyle.borderColor}`,
                  padding: "8px 14px",
                  borderRadius: 9,
                  fontSize: 13,
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                🎙 Прибрати шум
              </button>
              <button
                onClick={() => summarize("audio")}
                disabled={aiLoading}
                className="im-btn"
                style={{
                  marginLeft: "auto",
                  background: "linear-gradient(135deg,#6C47FF,#00B894)",
                  color: "#fff",
                  border: 0,
                  padding: "8px 14px",
                  borderRadius: 9,
                  fontSize: 13,
                  cursor: aiLoading ? "not-allowed" : "pointer",
                  fontWeight: 600,
                  opacity: aiLoading ? 0.6 : 1,
                }}
              >
                📝 Конспект аудіо
              </button>
            </div>
          </section>

          {/* Extra inspiration gallery */}
          <section
            style={{
              ...surfaceStyle,
              border: `1px solid ${surfaceStyle.borderColor}`,
              borderRadius: 16,
              padding: 20,
              boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
            }}
          >
            <h2 className="im-h2" style={{ fontSize: 16, fontWeight: 700, margin: "0 0 12px" }}>
              Натхнення з реальних воркшопів
            </h2>
            <ScannableImage
              src={IMAGES.workshop}
              alt="UX-воркшоп у дії"
              label="UX-воркшоп"
              descriptionKey="workshop"
              onAnalyze={analyzeImage}
              imgStyle={{ borderRadius: 12, maxHeight: 320, objectFit: "cover" }}
            />
            <p style={{ fontSize: 13, color: mutedColor, margin: "10px 0 0" }}>
              Командна робота над прототипами допомагає швидше виявити проблеми сприйняття.
            </p>
          </section>
        </main>

        {/* Right column */}
        <aside style={{ display: "flex", flexDirection: "column", gap: 16, opacity: adhdFocus ? 0 : 1, transition: "opacity 0.3s", overflow: "hidden" }}>
          <div
            style={{
              ...surfaceStyle,
              border: `1px solid ${surfaceStyle.borderColor}`,
              borderRadius: 16,
              padding: 18,
              boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <span
                style={{
                  background: "linear-gradient(135deg,#6C47FF,#00B894)",
                  color: "#fff",
                  padding: "3px 8px",
                  borderRadius: 6,
                  fontSize: 10,
                  fontWeight: 700,
                }}
              >
                AI
              </span>
              <div className="im-h3" style={{ fontWeight: 700, fontSize: 14 }}>Когнітивний конспект</div>
            </div>
            <ol style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 10, fontSize: 13, color: surfaceStyle.color }}>
              {AI_NOTES.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ol>
            <button
              onClick={() => {
                setWidgetOpen(true);
                setTab("ai");
                setTimeout(() => handleQuick("sum"), 200);
              }}
              className="im-btn"
              style={{
                marginTop: 14,
                width: "100%",
                background: "linear-gradient(135deg,#6C47FF,#00B894)",
                color: "#fff",
                border: 0,
                padding: "10px",
                borderRadius: 9,
                fontWeight: 600,
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              ✨ Розгорнути з AI
            </button>
          </div>

          {!adhdFocus && (
            <>
              <div
                className="distraction"
                style={{
                  ...surfaceStyle,
                  border: `1px solid ${surfaceStyle.borderColor}`,
                  borderRadius: 16,
                  padding: 16,
                  background: "linear-gradient(135deg,#FFE5B4,#FFB6B9)",
                  color: "#3B2A2A",
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 6 }}>📣 Новий курс!</div>
                <div style={{ fontSize: 13 }}>Senior UX за 60 днів. Знижка −40% до п'ятниці.</div>
              </div>
              <div
                className="distraction"
                style={{
                  ...surfaceStyle,
                  border: `1px solid ${surfaceStyle.borderColor}`,
                  borderRadius: 16,
                  padding: 16,
                  background: "linear-gradient(135deg,#C7F0FF,#D6BFFF)",
                  color: "#1A2A4B",
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 6 }}>🎁 Запроси друга</div>
                <div style={{ fontSize: 13 }}>Отримай 200₴ на наступний курс.</div>
              </div>
            </>
          )}
        </aside>
      </div>

      {/* Reading ruler */}
      {readingRuler && (
        <div
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            top: mouseY - 18,
            height: 36,
            background: "rgba(108,71,255,0.15)",
            borderTop: "1px solid rgba(108,71,255,0.5)",
            borderBottom: "1px solid rgba(108,71,255,0.5)",
            pointerEvents: "none",
            zIndex: 9998,
          }}
        />
      )}

      {/* Screen mask */}
      {screenMask && (
        <>
          <div
            style={{
              position: "fixed",
              left: 0,
              right: 0,
              top: 0,
              height: Math.max(0, mouseY - 30),
              background: "rgba(0,0,0,0.7)",
              pointerEvents: "none",
              zIndex: 9997,
            }}
          />
          <div
            style={{
              position: "fixed",
              left: 0,
              right: 0,
              top: mouseY + 30,
              bottom: 0,
              background: "rgba(0,0,0,0.7)",
              pointerEvents: "none",
              zIndex: 9997,
            }}
          />
        </>
      )}

      {/* Selection popup */}
      {selPopup && ttsOnSelect && (
        <div
          style={{
            position: "fixed",
            left: selPopup.x,
            top: selPopup.y,
            transform: "translate(-50%, -100%)",
            background: "#18181B",
            color: "#fff",
            borderRadius: 10,
            padding: 4,
            display: "flex",
            gap: 2,
            zIndex: 10001,
            boxShadow: "0 6px 24px rgba(0,0,0,0.3)",
            animation: "im-fadein 0.18s ease",
          }}
        >
          <button
            onClick={() => speak(selPopup.text)}
            style={{ background: "transparent", border: 0, color: "#fff", padding: "6px 10px", cursor: "pointer", fontSize: 13, borderRadius: 6 }}
          >
            🔊 Прочитати
          </button>
          <button
            onClick={() => {
              setWidgetOpen(true);
              setTab("ai");
              setAiPrompt(`Поясни простіше: "${selPopup.text}"`);
              setSelPopup(null);
            }}
            style={{ background: "transparent", border: 0, color: "#fff", padding: "6px 10px", cursor: "pointer", fontSize: 13, borderRadius: 6 }}
          >
            ✨ Ask AI
          </button>
        </div>
      )}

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
            animation: "im-fadein 0.25s ease",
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
          className="im-fab"
          aria-label="Відкрити віджет доступності"
          style={{
            position: "fixed",
            right: 24,
            bottom: 24,
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "linear-gradient(135deg,#6C47FF,#00B894)",
            color: "#fff",
            border: 0,
            cursor: "pointer",
            fontSize: 26,
            boxShadow: "0 4px 24px rgba(108,71,255,0.5)",
            zIndex: 10000,
            transition: "transform 0.2s",
          }}
        >
          ♿
        </button>
      )}

      {/* ===== ISOLATED MODULE: Sign Language Avatar (Beta) =====
          Видалення цього блоку та тогла в AudioTab повністю відключає функцію. */}
      {signLanguage && (
        <div
          style={{
            position: "fixed",
            left: 24,
            bottom: 24,
            zIndex: 9999,
            animation: "im-pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          <SignLanguageAvatar
            active={lecturePlaying || audioPlaying}
            caption={
              lecturePlaying
                ? SUBTITLE_LINES[subIdx]
                : audioPlaying
                  ? INTERVIEW_LINES[audioIdx]
                  : undefined
            }
            fingerspell={daktyl ? daktylWord : null}
          />
        </div>
      )}
      {/* ===== END ISOLATED MODULE ===== */}


      {/* Widget panel */}
      {widgetOpen && (
        <Panel
          onClose={() => setWidgetOpen(false)}
          tab={tab}
          setTab={setTab}
          // vision
          preset={preset}
          setPreset={setPreset}
          fontSize={fontSize}
          setFontSize={setFontSize}
          dyslexiaFont={dyslexiaFont}
          setDyslexiaFont={setDyslexiaFont}
          bionic={bionic}
          setBionic={setBionic}
          highContrast={highContrast}
          setHighContrast={setHighContrast}
          // focus
          adhdFocus={adhdFocus}
          toggleADHD={toggleADHD}
          readingRuler={readingRuler}
          setReadingRuler={setReadingRuler}
          screenMask={screenMask}
          setScreenMask={setScreenMask}
          safeMotion={safeMotion}
          toggleSafeMotion={toggleSafeMotion}
          flashFilter={flashFilter}
          setFlashFilter={setFlashFilter}
          // audio
          subtitles={subtitles}
          setSubtitles={setSubtitles}
          noiseClean={noiseClean}
          toggleNoise={toggleNoise}
          ttsOnSelect={ttsOnSelect}
          setTtsOnSelect={setTtsOnSelect}
          speechRate={speechRate}
          setSpeechRate={(r: number) => setSpeechRate(r)}
          rateSteps={rateSteps}
          // ai
          aiPrompt={aiPrompt}
          setAiPrompt={setAiPrompt}
          aiAnswers={aiAnswers}
          aiLoading={aiLoading}
          handleAsk={handleAsk}
          handleQuick={handleQuick}
          // sign language (isolated module)
          signLanguage={signLanguage}
          setSignLanguage={setSignLanguage}
          daktyl={daktyl}
          setDaktyl={setDaktyl}
          // reset
          resetAll={resetAll}
        />
      )}
    </div>
  );
}

/* ---------------- Panel ---------------- */

type PanelProps = {
  onClose: () => void;
  tab: "vision" | "focus" | "audio" | "ai";
  setTab: (t: "vision" | "focus" | "audio" | "ai") => void;
  preset: string;
  setPreset: (s: string) => void;
  fontSize: number;
  setFontSize: (n: number) => void;
  dyslexiaFont: boolean;
  setDyslexiaFont: (b: boolean) => void;
  bionic: boolean;
  setBionic: (b: boolean) => void;
  highContrast: boolean;
  setHighContrast: (b: boolean) => void;
  adhdFocus: boolean;
  toggleADHD: () => void;
  readingRuler: boolean;
  setReadingRuler: (b: boolean) => void;
  screenMask: boolean;
  setScreenMask: (b: boolean) => void;
  safeMotion: boolean;
  toggleSafeMotion: () => void;
  flashFilter: boolean;
  setFlashFilter: (b: boolean) => void;
  subtitles: boolean;
  setSubtitles: (b: boolean) => void;
  noiseClean: boolean;
  toggleNoise: () => void;
  ttsOnSelect: boolean;
  setTtsOnSelect: (b: boolean) => void;
  speechRate: number;
  setSpeechRate: (n: number) => void;
  rateSteps: number[];
  aiPrompt: string;
  setAiPrompt: (s: string) => void;
  aiAnswers: Array<{ q: string; a: string }>;
  aiLoading: boolean;
  handleAsk: () => void;
  handleQuick: (k: string) => void;
  signLanguage: boolean;
  setSignLanguage: (b: boolean) => void;
  daktyl: boolean;
  setDaktyl: (b: boolean) => void;
  resetAll: () => void;
};

function Panel(p: PanelProps) {
  return (
    <div
      className="im-widget-panel"
      style={{
        position: "fixed",
        right: 24,
        bottom: 24,
        width: 340,
        maxHeight: "85vh",
        background: "#fff",
        color: "#18181B",
        borderRadius: 18,
        boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
        display: "flex",
        flexDirection: "column",
        zIndex: 10000,
        animation: "im-pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
        overflow: "hidden",
        fontFamily: '"Inter", system-ui, sans-serif',
        fontSize: 14,
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(135deg,#6C47FF,#00B894)",
          color: "#fff",
          padding: "16px 18px",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div style={{ fontSize: 26 }}>🧠</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 16, fontFamily: '"Sora", sans-serif' }}>InclusiveMind</div>
          <div style={{ fontSize: 12, opacity: 0.9 }}>Налаштуй під свій мозок</div>
        </div>
        <button
          onClick={p.onClose}
          aria-label="Закрити"
          style={{ background: "rgba(255,255,255,0.2)", color: "#fff", border: 0, width: 30, height: 30, borderRadius: 8, cursor: "pointer", fontSize: 16 }}
        >
          ✕
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid #eee", background: "#fafafa" }}>
        {([
          ["vision", "Зір"],
          ["focus", "Фокус"],
          ["audio", "Аудіо"],
          ["ai", "Ask AI"],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            onClick={() => p.setTab(id)}
            className={p.tab === id ? "im-tab-active" : ""}
            style={{
              flex: 1,
              background: "transparent",
              border: 0,
              padding: "12px 0",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              color: p.tab === id ? "#6C47FF" : "#666",
              borderBottom: p.tab === id ? "2px solid #6C47FF" : "2px solid transparent",
              transition: "all 0.2s",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Body */}
      <div style={{ overflow: "auto", padding: 16, flex: 1 }}>
        <CognitiveLoad
          adhdFocus={p.adhdFocus}
          textSimplified={p.bionic || p.highContrast}
          audioClean={p.dyslexiaFont || p.noiseClean}
        />
        {p.tab === "vision" && <VisionTab p={p} />}
        {p.tab === "focus" && <FocusTab p={p} />}
        {p.tab === "audio" && <AudioTab p={p} />}
        {p.tab === "ai" && <AITab p={p} />}
      </div>

      {/* Footer */}
      <div style={{ borderTop: "1px solid #eee", padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fafafa" }}>
        <span style={{ fontSize: 11, color: "#999" }}>InclusiveMind</span>
        <button
          onClick={p.resetAll}
          style={{ background: "transparent", border: "1px solid #ddd", color: "#666", fontSize: 12, padding: "5px 10px", borderRadius: 7, cursor: "pointer", fontWeight: 600 }}
        >
          Скинути все
        </button>
      </div>
    </div>
  );
}

/* ---------------- Tabs ---------------- */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "#888", letterSpacing: 0.5, marginBottom: 10 }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function Toggle({ on, onClick, icon, label }: { on: boolean; onClick: () => void; icon: string; label: string }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        background: on ? "rgba(108,71,255,0.06)" : "#fff",
        border: `1px solid ${on ? "#6C47FF" : "#e5e5e5"}`,
        borderRadius: 12,
        padding: "10px 12px",
        display: "flex",
        alignItems: "center",
        gap: 10,
        cursor: "pointer",
        marginBottom: 8,
        transition: "all 0.2s",
      }}
    >
      <span style={{ fontSize: 18 }}>{icon}</span>
      <span style={{ flex: 1, textAlign: "left", fontSize: 13, fontWeight: 500, color: "#18181B" }}>{label}</span>
      <span
        style={{
          width: 36,
          height: 20,
          borderRadius: 12,
          background: on ? "#6C47FF" : "#ddd",
          position: "relative",
          transition: "background 0.2s",
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 2,
            left: 2,
            width: 16,
            height: 16,
            borderRadius: "50%",
            background: "#fff",
            transform: on ? "translateX(16px)" : "translateX(0)",
            transition: "transform 0.2s",
            boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
          }}
        />
      </span>
    </button>
  );
}

function VisionTab({ p }: { p: PanelProps }) {
  return (
    <>
      <Section title="Колірний режим">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          {PRESETS.map((pr) => (
            <button
              key={pr.id}
              onClick={() => p.setPreset(pr.id)}
              style={{
                background: pr.bg,
                color: pr.text,
                border: p.preset === pr.id ? "2px solid #6C47FF" : "1px solid #e5e5e5",
                borderRadius: 10,
                padding: "10px 6px",
                cursor: "pointer",
                fontSize: 11,
                fontWeight: 600,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 3,
              }}
            >
              <span style={{ fontSize: 18 }}>{pr.icon}</span>
              <span>{pr.label}</span>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Розмір тексту">
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#f5f5f5", borderRadius: 10, padding: 6 }}>
          <button
            onClick={() => p.setFontSize(Math.max(75, p.fontSize - 12))}
            style={{ background: "#fff", border: 0, width: 36, height: 32, borderRadius: 7, cursor: "pointer", fontSize: 14, fontWeight: 700 }}
          >
            A−
          </button>
          <div style={{ flex: 1, textAlign: "center", fontWeight: 600, fontSize: 13 }}>{p.fontSize}%</div>
          <button
            onClick={() => p.setFontSize(Math.min(150, p.fontSize + 12))}
            style={{ background: "#fff", border: 0, width: 36, height: 32, borderRadius: 7, cursor: "pointer", fontSize: 16, fontWeight: 700 }}
          >
            A+
          </button>
        </div>
      </Section>
      <Section title="Типографіка">
        <Toggle on={p.dyslexiaFont} onClick={() => p.setDyslexiaFont(!p.dyslexiaFont)} icon="📖" label="Шрифт для дислексії" />
        <Toggle on={p.bionic} onClick={() => p.setBionic(!p.bionic)} icon="🔤" label="Біонічне читання" />
        <Toggle on={p.highContrast} onClick={() => p.setHighContrast(!p.highContrast)} icon="⚡" label="Високий контраст (AAA)" />
      </Section>
    </>
  );
}

function FocusTab({ p }: { p: PanelProps }) {
  return (
    <>
      <Section title="Підтримка уваги">
        <Toggle on={p.adhdFocus} onClick={p.toggleADHD} icon="⚡" label="ADHD Focus Mode" />
        <Toggle on={p.readingRuler} onClick={() => p.setReadingRuler(!p.readingRuler)} icon="📏" label="Лінійка читання" />
        <Toggle on={p.screenMask} onClick={() => p.setScreenMask(!p.screenMask)} icon="🕶️" label="Екранна маска" />
      </Section>
      <Section title="Епілепсія та фоточутливість">
        <Toggle on={p.safeMotion} onClick={p.toggleSafeMotion} icon="🛡️" label="Safe Motion Mode" />
        <Toggle on={p.flashFilter} onClick={() => p.setFlashFilter(!p.flashFilter)} icon="🌑" label="Фільтр спалахів" />
      </Section>
    </>
  );
}

function AudioTab({ p }: { p: PanelProps }) {
  return (
    <>
      <Section title="Відео та аудіо">
        <Toggle on={p.subtitles} onClick={() => p.setSubtitles(!p.subtitles)} icon="💬" label="CC Субтитри" />
        <Toggle on={p.noiseClean} onClick={p.toggleNoise} icon="🎙" label="Очищення аудіо" />
        <Toggle on={p.ttsOnSelect} onClick={() => p.setTtsOnSelect(!p.ttsOnSelect)} icon="🔊" label="Text-to-Speech при виділенні" />
      </Section>
      <Section title="Швидкість мовлення">
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#f5f5f5", borderRadius: 10, padding: 6 }}>
          <button
            onClick={() => {
              const i = p.rateSteps.indexOf(p.speechRate);
              if (i > 0) p.setSpeechRate(p.rateSteps[i - 1]);
            }}
            style={{ background: "#fff", border: 0, width: 36, height: 32, borderRadius: 7, cursor: "pointer", fontSize: 16, fontWeight: 700 }}
          >
            −
          </button>
          <div style={{ flex: 1, textAlign: "center", fontWeight: 600, fontSize: 13 }}>{p.speechRate.toFixed(2)}x</div>
          <button
            onClick={() => {
              const i = p.rateSteps.indexOf(p.speechRate);
              if (i < p.rateSteps.length - 1) p.setSpeechRate(p.rateSteps[i + 1]);
            }}
            style={{ background: "#fff", border: 0, width: 36, height: 32, borderRadius: 7, cursor: "pointer", fontSize: 16, fontWeight: 700 }}
          >
            +
          </button>
        </div>
      </Section>
      <Section title="Жестова мова (Beta)">
        <Toggle
          on={p.signLanguage}
          onClick={() => p.setSignLanguage(!p.signLanguage)}
          icon="🤖"
          label="ШІ-Аватар жестової мови"
        />
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 12px",
            borderRadius: 12,
            border: `1px solid ${p.daktyl ? "#6C47FF" : "#e5e5e5"}`,
            background: p.daktyl ? "rgba(108,71,255,0.06)" : "#fff",
            opacity: p.signLanguage ? 1 : 0.5,
            cursor: p.signLanguage ? "pointer" : "not-allowed",
            fontSize: 13,
            fontWeight: 500,
            color: "#18181B",
          }}
        >
          <input
            type="checkbox"
            checked={p.daktyl}
            disabled={!p.signLanguage}
            onChange={(e) => p.setDaktyl(e.target.checked)}
            style={{ accentColor: "#6C47FF", width: 16, height: 16, cursor: "inherit" }}
          />
          <span style={{ fontSize: 16 }}>🔤</span>
          <span style={{ flex: 1, textAlign: "left" }}>
            Увімкнути Дактиль
            <div style={{ fontSize: 11, color: "#888", fontWeight: 400, marginTop: 2 }}>
              Політерний переклад термінів при наведенні
            </div>
          </span>
        </label>
      </Section>
    </>
  );
}

function AITab({ p }: { p: PanelProps }) {
  return (
    <>
      <textarea
        value={p.aiPrompt}
        onChange={(e) => p.setAiPrompt(e.target.value)}
        placeholder="Опиши що хочеш пояснити... напр. 'Поясни цей абзац простіше' або 'Про що це відео?'"
        rows={3}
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
        }}
      />
      <button
        onClick={p.handleAsk}
        disabled={p.aiLoading || !p.aiPrompt.trim()}
        style={{
          marginTop: 8,
          width: "100%",
          background: "linear-gradient(135deg,#6C47FF,#00B894)",
          color: "#fff",
          border: 0,
          padding: "10px",
          borderRadius: 9,
          fontWeight: 600,
          cursor: p.aiLoading ? "not-allowed" : "pointer",
          opacity: p.aiLoading || !p.aiPrompt.trim() ? 0.6 : 1,
          fontSize: 13,
        }}
      >
        {p.aiLoading ? "Думаю..." : "✨ Запитати AI"}
      </button>

      <div style={{ marginTop: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "#888", letterSpacing: 0.5, marginBottom: 8 }}>
          Швидкі дії
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
          {[
            ["sum", "📝 Підсумувати"],
            ["img", "🖼️ Описати зображення"],
            ["vid", "▶️ Про це відео"],
            ["keys", "🔑 Ключові терміни"],
          ].map(([k, l]) => (
            <button
              key={k}
              onClick={() => p.handleQuick(k)}
              disabled={p.aiLoading}
              style={{
                background: "#fff",
                border: "1px solid #e5e5e5",
                padding: "8px",
                borderRadius: 8,
                fontSize: 11.5,
                cursor: p.aiLoading ? "not-allowed" : "pointer",
                fontWeight: 600,
                color: "#18181B",
                textAlign: "left",
                opacity: p.aiLoading ? 0.5 : 1,
              }}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {p.aiLoading && (
        <div className="im-loader" style={{ marginTop: 14, textAlign: "center" }}>
          <span /><span /><span />
        </div>
      )}

      <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        {p.aiAnswers.map((a, i) => (
          <div
            key={i}
            style={{
              background: "#FAFAFA",
              borderLeft: "3px solid #6C47FF",
              padding: "10px 12px",
              borderRadius: "0 8px 8px 0",
              animation: "im-fadein 0.3s ease",
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: "#6C47FF", marginBottom: 4 }}>{a.q}</div>
            <div style={{ fontSize: 13, lineHeight: 1.5, color: "#18181B", whiteSpace: "pre-wrap" }}>{a.a}</div>
          </div>
        ))}
      </div>
    </>
  );
}
