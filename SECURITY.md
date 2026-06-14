# Security Review

Date: 2026-06-14 · Scope: the `badminton-fighter` browser game (client-side only).

## Summary

**No security risks found in the shipped game.** It is a fully client-side, offline browser game: it makes
**no network requests**, stores **no data**, takes **no untrusted input**, and uses **no dynamic code
execution**. Dependency audit is clean.

## 1. Dependency audit (`npm audit`)

- **Result: 0 vulnerabilities.**
- An initial audit flagged 2 issues (1 high, 1 moderate) in **dev-only** transitive dependencies
  (`esbuild` via Vite 5) affecting only the local dev server. These were resolved by upgrading to
  **Vite 8.0.16**. The production build never contained these at runtime regardless (the bundle has no
  esbuild/Vite runtime).
- Runtime dependency: **Phaser 3** only.

## 2. Source scan for risky patterns

Scanned `src/` for `eval`, `new Function`, `innerHTML`/`outerHTML`, `document.write`, `fetch`,
`XMLHttpRequest`, `WebSocket`, `localStorage`/`sessionStorage`, `document.cookie`, dynamic `import()`, and
assignment to `.src`. **Result: none present.**

## 3. Threat model (client-side game)

| Vector | Status |
|---|---|
| Remote code execution / injection | N/A — no `eval`/`Function`, no dynamic script loading |
| XSS / DOM injection | N/A — no `innerHTML` with dynamic data; all UI is canvas-drawn by Phaser. The only HTML is the static boot splash in `index.html` (no interpolation) |
| Network exfiltration / tracking | None — no `fetch`/XHR/WebSocket; the game never contacts a server |
| Sensitive data / PII | None collected, stored, or transmitted (no storage, no cookies) |
| Supply chain | Single runtime dep (Phaser); dev tooling audited clean |
| Untrusted input | Only keyboard/pointer events consumed by the game loop; no user-supplied content is parsed or rendered |

## 4. Notes & good practices

- The dev-only inspection hook (`window.__game`) is guarded by `import.meta.env.DEV` and is **stripped
  from production builds** (verified absent in `dist/`).
- The local dev server (`npm run dev`) binds to localhost by default — do not expose it on an untrusted
  network. The **built** `dist/` is static and safe to serve anywhere.
- No telemetry, analytics, ads, or third-party scripts are included.

## How to re-run this review

```bash
cd badminton-fighter
npm audit
grep -rnE "eval\(|new Function|innerHTML|document\.write|fetch\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage|document\.cookie|import\(" src
npm run build && grep -c "__game" dist/assets/*.js   # expect 0
```
