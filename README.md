# Voice Depth Analyzer

A desktop-first Next.js app that records microphone input in the browser, estimates the fundamental frequency (F0), and summarizes voice depth as a simple pitch-based score.

## Features

- Live microphone pitch analysis using the Web Audio API
- Autocorrelation-based pitch detection in the browser
- Current pitch, note name, confidence, average, min, and max pitch
- Configurable depth score and category thresholds
- Session summary with duration, median, range, and pitch timeline
- Local history saved to `localStorage`
- Privacy-friendly flow: audio stays in the browser

## Stack

- Next.js
- TypeScript
- Tailwind CSS
- Web Audio API

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open `http://localhost:3000`.

## Notes

- Use a secure origin for microphone access. `localhost` works for local development.
- Best results come from steady voiced sounds in a quiet room.
- This app does not infer gender, health status, or identity. It only describes detected pitch and a rough depth estimate.

## Project Structure

```text
app/
components/
lib/audio/
lib/scoring/
lib/storage/
types/
```

## Configuring Depth Thresholds

Edit `DEFAULT_DEPTH_CONFIG` in `lib/scoring/depth.ts` to change the score mapping and label thresholds.
