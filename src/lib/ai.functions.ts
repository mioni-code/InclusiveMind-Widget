import { createServerFn } from "@tanstack/react-start";

type AskInput = {
  prompt: string;
  context?: string;
};

export const askAI = createServerFn({ method: "POST" })
  .inputValidator((data: unknown): AskInput => {
    const d = data as AskInput;
    if (!d || typeof d.prompt !== "string" || !d.prompt.trim()) {
      throw new Error("prompt required");
    }
    return { prompt: d.prompt, context: d.context };
  })
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt =
      "Ти — AI-асистент із когнітивної доступності для навчальної платформи. Відповідай чітко, коротко, 2-3 реченнями українською мовою. Уникай складних термінів. Оптимізовано для студентів із СДУГ та дислексією.";

    const userContent = data.context
      ? `Контекст уроку:\n${data.context}\n\nЗапит: ${data.prompt}`
      : data.prompt;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": key,
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        max_tokens: 400,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent },
        ],
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      if (res.status === 429)
        throw new Error("Забагато запитів. Спробуйте за хвилину.");
      if (res.status === 402)
        throw new Error("Закінчились AI-кредити в робочому просторі.");
      throw new Error(`AI помилка: ${res.status} ${text.slice(0, 200)}`);
    }

    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = json.choices?.[0]?.message?.content?.trim() ?? "";
    return { content };
  });
