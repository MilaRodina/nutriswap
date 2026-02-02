# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install      # Install dependencies
npm run dev      # Start dev server on http://localhost:3000
npm run build    # Production build
npm run preview  # Preview production build
```

## Environment Setup

Set `POLZA_API_KEY` in `.env.local` for Polza.ai API integration.
On Vercel, add this as an environment variable in Dashboard → Settings → Environment Variables.

## Architecture

**NutriSwap** — React/TypeScript app for healthy food swaps using Polza.ai (OpenAI-compatible API). UI is in Russian.

### Core Flow
1. User selects nutritional goal (PROTEIN, LOW_FAT, LOW_CALORIE, GENERAL)
2. User adds products to shopping list
3. AI suggests healthier alternatives based on selected goal
4. Gamification: badges unlock and health score increases with swaps

### Key Files
- `App.tsx` — Main state management (items, badges, stats, modals)
- `types.ts` — All TypeScript interfaces and enums
- `services/aiService.ts` — Client-side AI service (fetch calls to /api/*)
- `api/` — Vercel serverless functions:
  - `analyze-image.ts` — Vision API for product recognition
  - `get-swap-suggestions.ts` — Returns healthy alternatives
  - `get-recipe.ts` — Generates simple recipes
  - `analyze-plate.ts` — Evaluates shopping list against Harvard Healthy Eating Plate

### State Pattern
All state lives in `App.tsx` using `useState`. No external state management library. Props drill down to components.

### AI Integration
Uses Polza.ai API (https://api.polza.ai/api/v1) via serverless functions.
Model: `openai/gpt-4o`

### Styling
Tailwind CSS classes inline. Icons from `lucide-react`. No separate CSS files.

### Deployment
Configured for Vercel deployment. See `vercel.json` for configuration.
