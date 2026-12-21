# DocuMind UI inventory — before → after

- /: product anchor, login/workspace, workflow and pricing links, signup and footer destinations → approved editorial masthead, upload CTA, sample output selector, expandable cards, sample download, workflow and privacy links.
- /about, /contact, /terms, /privacy → illustrated introductions, legal contents navigation and existing contact address. /pricing → all three plans and signup/contact actions. /how-it-works → interactive walkthrough and sample comparison. /faq → searchable categories and disclosures. /testimonials → honest empty state replacing explicitly placeholder quotes.
- /auth/login and /auth/signup → email, password, optional signup display name, cross-links, home, submit, errors, verification and redirect remain with AuthProvider and middleware. Account dropdown → display name/email, dashboard, library, sign out.
- /dashboard → overview counts, sync context, recent PDFs and metadata, library links, multi-file picker/drop, validation, queued file review, upload and status polling, success/error toasts. Replace invented percentages with stages.
- /documents → refresh, filename/summary/type/status search, loading, empty and clear search, processing and generation badges, retry, quota and fallback messages. Card grid → rows opening an in-page reader with size/type/dates/pages/chunks, summary, overview, details, points, concepts, takeaways, notes, cards, extracted text, generate/regenerate, Markdown/text/JSON export.
- No standalone settings, reset, OAuth, billing management, deletion, original download or pagination controls found. No new server contracts. Upload → process/status → document details → study package via existing client; auth and server authorization unchanged.
- Risks found: orphaned help pages, repeated promotional headers, overflowing account names, missing search label, small controls, crowded nested cards, stale progress estimates, legacy purple icon, and mobile navigation hidden by the reference stylesheet.

## Implementation

The reader uses /documents?id=? under the existing library guard. It exposes all available output sections, source-text search, copying and keyboard flashcards. The approved branch supplied the home composition, Alpine illustration and sample export. Shared components provide the masthead, footer, navigation drawer, account controls, document rows and feedback. The two root page snapshots only received JSX entity escaping; auth helper changes remove stale lint directives and unused catch bindings. Neither local AI-service edit belongs to this redesign.

### Second iteration

- Workspace: persistent icon rail, recent uploads, study materials, help and account controls. Ctrl/Cmd+K searches documents.
- Dashboard: latest upload rather than an inferred last-read position, live counts and recent files. Library: status and flashcard filters, date/name sorting, saved list/grid choice, contextual actions.
- Reader: Reading and Split appear when extracted text or chunks exist. Study provides available output tabs; focus mode hides navigation. Use Left/Right in the deck, Space on a card to reveal, or Restart.
- Browser QA: use synthetic responses only in the local test harness. No real user documents were changed. Screens checked at 320, 390, 768, 1280, 1440 and 1920 px.

### Changed and added files

- [package-lock.json](../package-lock.json)
- [package.json](../package.json)
- [page (1).tsx](../page%20%281%29.tsx)
- [page.tsx](../page.tsx)
- [src/app/about/page.tsx](../src/app/about/page.tsx)
- [src/app/auth/login/page.tsx](../src/app/auth/login/page.tsx)
- [src/app/auth/signup/page.tsx](../src/app/auth/signup/page.tsx)
- [src/app/contact/page.tsx](../src/app/contact/page.tsx)
- [src/app/dashboard/page.tsx](../src/app/dashboard/page.tsx)
- [src/app/documents/page.tsx](../src/app/documents/page.tsx)
- [src/app/faq/page.tsx](../src/app/faq/page.tsx)
- [src/app/globals.css](../src/app/globals.css)
- [src/app/how-it-works/page.tsx](../src/app/how-it-works/page.tsx)
- [src/app/icon.tsx](../src/app/icon.tsx)
- [src/app/layout.tsx](../src/app/layout.tsx)
- [src/app/page.tsx](../src/app/page.tsx)
- [src/app/pricing/page.tsx](../src/app/pricing/page.tsx)
- [src/app/privacy/page.tsx](../src/app/privacy/page.tsx)
- [src/app/terms/page.tsx](../src/app/terms/page.tsx)
- [src/app/testimonials/page.tsx](../src/app/testimonials/page.tsx)
- [src/components/auth/auth-form.tsx](../src/components/auth/auth-form.tsx)
- [src/components/auth/user-menu.tsx](../src/components/auth/user-menu.tsx)
- [src/components/empty-state.tsx](../src/components/empty-state.tsx)
- [src/components/processing/document-card.tsx](../src/components/processing/document-card.tsx)
- [src/components/ui/button.tsx](../src/components/ui/button.tsx)
- [src/components/ui/toast.tsx](../src/components/ui/toast.tsx)
- [src/lib/auth/context.tsx](../src/lib/auth/context.tsx)
- [src/lib/supabase/client.ts](../src/lib/supabase/client.ts)
- [tests/processing-lifecycle.test.ts](../tests/processing-lifecycle.test.ts)
- [docs/ui-inventory.md](../docs/ui-inventory.md)
- [public/alpine.txt](../public/alpine.txt)
- [public/alpine.webp](../public/alpine.webp)
- [src/app/auth/layout.tsx](../src/app/auth/layout.tsx)
- [src/app/error.tsx](../src/app/error.tsx)
- [src/app/not-found.tsx](../src/app/not-found.tsx)
- [src/app/paper.css](../src/app/paper.css)
- [src/app/publication.css](../src/app/publication.css)
- [src/app/studio.css](../src/app/studio.css)
- [src/components/artwork.tsx](../src/components/artwork.tsx)
- [src/components/editorial.tsx](../src/components/editorial.tsx)
- [src/components/legal.tsx](../src/components/legal.tsx)
- [src/components/processing/study-output.tsx](../src/components/processing/study-output.tsx)
- [src/components/shelf.tsx](../src/components/shelf.tsx)
- [src/components/workspace.tsx](../src/components/workspace.tsx)
- [vitest.config.mts](../vitest.config.mts)
