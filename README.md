# Next Passphrase

[![CI](https://github.com/cdanielsen/next-long-pass/actions/workflows/ci.yml/badge.svg)](https://github.com/cdanielsen/next-long-pass/actions/workflows/ci.yml)

Generates long, random passphrases that are easy to remember, with an optional AI-written sentence (a mnemonic) to help them stick.

- Words are picked in your browser from the [EFF Large Wordlist](https://www.eff.org/dice). Choose 3–6 words with a slider, which says how long that many would take to crack in the worst case (100 billion guesses a second). Each word adds about 12.9 bits. Every word shows the five dice rolls it matches on the EFF list.
- The AI mnemonic is **off by default**. Your words leave the device only after you pick a style (Plain or McConaughey).
- Light and dark mode follow your system setting, or pick one in the header's Appearance menu, along with an accent color (blue, violet or teal). Both are remembered on your device.
- Installable as an app (PWA): add it to your home screen and it opens full screen, and works offline except for the mnemonic.

Inspired by [xkcd 936](https://xkcd.com/936/).

## How it works

Passphrases:

- Words drawn from the EFF Large Wordlist (7,776 words), licensed [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)
- Selected with `crypto.getRandomValues` (rejection sampling, no modulo bias)

AI mnemonic:

- `POST /api/mnemonic` is a [Netlify function](https://docs.netlify.com/functions/overview/) (`netlify/functions/mnemonic`). The provider (currently OpenAI) is an implementation detail of the function.
- After you re-roll words, the UI waits 1s (`MNEMONIC_DEBOUNCE_MS`), so rapid re-rolls make a single request for the final words. Changing the style or pressing New mnemonic requests immediately.
- Rate limited to 10 requests per minute per IP by Netlify (`config.rateLimit`). The platform rejects excess requests with a 429 before the function runs. `netlify dev` doesn't enforce the limit.
- Errors return `{ "error": "<message>" }` with a complete, user-facing message. The UI shows it verbatim, so the server decides whether to suggest retrying:

  | Cause                                                   | Status              | Retry suggested |
  | ------------------------------------------------------- | ------------------- | --------------- |
  | Invalid request                                         | 400                 | –               |
  | Provider busy (upstream rate limit)                     | 503 + `Retry-After` | yes             |
  | Quota exhausted, bad key, unknown model, missing config | 503 / 500           | no              |
  | Any other provider failure                              | 502                 | yes             |

## Tech stack

- [Vite](https://vite.dev/) + React 19 + TypeScript, [React Router](https://reactrouter.com/)
- Plain CSS, no component library:
  - `src/styles/tokens.css`: every color, font and spacing value as CSS custom properties. Light by default; dark follows the system setting unless `<html data-theme>` says otherwise. Restyle the app here.
  - `src/styles/global.css`: reset and base element styles
  - CSS Modules (`*.module.css`) next to each component, sharing labels and buttons from `src/styles/ui.module.css`
  - Appearance menu in the header: Light / Dark / Auto sets or clears `<html data-theme>`, and the accent sets `<html data-accent>` (`tokens.css` defines each accent's light and dark shade). Both are saved in localStorage, and an inline script in `index.html` applies them before first paint.
  - One column that scales with `clamp()`, plus a single 600px breakpoint for phone spacing
- Fonts self-hosted via Fontsource: [Archivo](https://fonts.google.com/specimen/Archivo) (UI, wide uppercase titles) and [Martian Mono](https://fonts.google.com/specimen/Martian+Mono) (passphrase words)
- Inline SVG icons (`src/components/icons.tsx`)
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) for the web app manifest and a Workbox service worker that precaches the app (never `/api/`). The app icon's source is `design/app-icon.svg`; the PNGs are rendered from it: `public/icons/` at 512 and 192 px (the 512 doubles as the maskable icon), and the 180 px `public/apple-touch-icon.png` for iOS, which stays at the root where iOS looks for it.
- Netlify Functions (Node) + the `openai` SDK for the mnemonic
- Vitest + Testing Library, ESLint (typescript-eslint strict), Prettier; a husky pre-commit hook lints and formats staged files

## Project layout

```
src/
  components/      UI components, each with its CSS Module
  clients/mnemonic fetchMnemonic + useMnemonic (calls /api/mnemonic)
  hooks/           useRollingWords (dice-roll animation), useDebouncedCallback
  lib/             passphrase generation + entropy, dice, crack time, mnemonic highlighting, theme, EFF wordlist
  routes/          Home page (Root) and How it works (About, at /about)
  styles/          tokens, global styles, shared UI classes
netlify/functions/mnemonic/
  index.ts         handler + Netlify config (path, rate limit)
  validate.ts      request validation
  prompt.ts        prompt per style
  errors.ts        provider error -> user-facing response
  mock.ts          canned mnemonics for MOCK_AI
shared/            request/response contract and word limits, used by both sides
```

## Local development

Requires the Node version in `.nvmrc` (`nvm use`).

```sh
npm install
cp .env.example .env
npm run dev
```

`npm run dev` starts `netlify dev` at http://localhost:8888, which proxies the Vite dev server and serves the function. `netlify dev` reads `.env` only at startup, so restart it after changing env vars. `npm run client:dev` runs Vite alone (the AI mnemonic won't work).

| Variable       | Purpose                                                                                        |
| -------------- | ---------------------------------------------------------------------------------------------- |
| `OPEN_AI_KEY`  | OpenAI API key. Use a Restricted project key with only **Model capabilities: Write**.          |
| `OPENAI_MODEL` | Optional model override (default `gpt-6-luna`). Must accept `reasoning_effort: "none"`.        |
| `MOCK_AI`      | `true` returns canned mnemonics without calling OpenAI (default for local dev). Unset in prod. |

Checks:

```sh
npm test        # unit tests
npm run ci      # everything CI runs: lint, typecheck, tests, build, function bundle check
npm run format  # Prettier on the whole repo
```

## Deployment

Netlify builds `main` and posts a deploy preview on every pull request. The GitHub Actions `checks` job (`npm run ci`) must pass before merging.

Production env vars (Netlify site settings): set `OPEN_AI_KEY`, optionally `OPENAI_MODEL`, and leave `MOCK_AI` unset. A spending cap on the OpenAI project keeps an exhausted budget showing "AI mnemonics are unavailable right now" instead of running up a bill.
