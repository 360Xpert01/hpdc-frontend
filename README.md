# hpdc-cert-frontend

Frontend for the HPDC certificate verification platform. Bilingual ar/en (Arabic RTL + English LTR) Next.js App Router app: public landing, certificate verify, public registry, company/individual dashboards, admin panel.

Scaffolded from [`../next-boiler-plate/`](../next-boiler-plate). The architecture, conventions, and the form/layout/locale systems are documented in the workspace [`CLAUDE.md`](../CLAUDE.md) — read that first.

## Quick start

```bash
nvm use 22
npm install
npm run dev   # next dev → http://localhost:3000/en or /ar
```

Point at the local backend by setting `NEXT_PUBLIC_API_BASE_URL=http://localhost:7001/api/v1/` (or the Vercel-hosted backend URL — see `lib/axios/axios-instance.ts` for the default).

## Locales

Drop the boilerplate's Urdu locale; HPDC needs Arabic + English only. Touch points:

- `i18n/routing.ts` — change `locales: ["en", "ur", "ar"]` → `["en", "ar"]`.
- `i18n/messages/` — delete the `ur/` directory.
- `proxy.ts` — update locale regexes to `(en|ar)`.

## Branding

Brand colors live in `app/globals.css` as CSS variables:
- Deep green `#1a5c38` → `--primary`
- Gold `#c5a028` → `--secondary` (or `--accent`)

Apply via Tailwind 4 theme in `app/globals.css`. The boilerplate's `light` / `dark` / `ocean` themes can be replaced by an `hpdc` theme in the `next-themes` config (`providers/providers.tsx`).

## Project conventions

- Pages live under `app/[locale]/...`. Always.
- Middleware is `proxy.ts`, not `middleware.ts`.
- Forms via `<BaseForm fields={...} onSubmit={...} />` — field types dispatched by `FieldComponents` in `components/form/base-form.tsx`.
- Layouts via `LayoutProvider` (`website` or `dashboard`).
- Auth state via `useAuth()`; HTTP via `axiosInstance`; sockets via `socket/index.ts`.
- Use logical Tailwind classes (`ms-*`, `me-*`, `start-*`, `end-*`) so RTL works automatically.

To add a new page, use the [`scaffold-fe-page`](../.claude/skills/scaffold-fe-page/SKILL.md) skill or invoke the [`frontend-dev`](../.claude/agents/frontend-dev.md) agent.

## Source of truth

- Domain spec: [`../HPDC-CERT-SPEC.md`](../HPDC-CERT-SPEC.md) — produced by the `architect` agent.
- Boilerplate conventions: [`../CLAUDE.md`](../CLAUDE.md).
- OWASP coverage: invoke the [`security-audit`](../.claude/skills/security-audit/SKILL.md) skill before each release.
