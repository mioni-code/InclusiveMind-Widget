# InclusiveMind Widget

An AI-powered cognitive accessibility widget for online schools (B2B MVP / demo).
It helps students with ADHD, dyslexia and other learning differences get through lesson content with less effort — and gives teachers tools to make that content accessible in the first place.

## Features

- **Reading mode** – dyslexia-friendly font, bionic reading, high contrast
- **ADHD focus mode** – removes distractions, highlights what matters
- **Plain-language rewriting** – AI simplifies complex lesson text
- **Term highlighting** – hover to get quick explanations of difficult terms
- **Scannable images** – AI describes images and diagrams
- **Sign language avatar** – visual support alongside video
- **Cognitive Load indicator** – shows how much each feature reduces mental load
- **Teacher Studio** – transcribe lesson videos and export subtitles (`.srt`)

## Tech stack

TanStack Start · React · TypeScript · Tailwind · shadcn/ui · Google Gemini API

## Run locally

1. Install [Bun](https://bun.sh).
2. Copy `.env.example` to `.env` and add your free Gemini key from <https://aistudio.google.com/apikey>:
   ```
   GEMINI_API_KEY=your_key_here
   ```
3. Install and start:
   ```bash
   bun install
   bun run dev
   ```
4. Open the local address shown in the terminal.

> Never commit your `.env` file — it is already in `.gitignore`.

## Status

Early MVP built for demonstration purposes.
