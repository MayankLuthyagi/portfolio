Project: personal

Project Root
- `package.json`, `package-lock.json`, `README.md`, `next-env.d.ts`, `next.config.ts`, `tsconfig.json`, `vercel.json`, `eslint.config.mjs`, `postcss.config.mjs`, `.gitignore`

Public
- `public/`
  - `assets/` (`favicon.ico`, `mayank.webp`)
  - `logo/` (provider logos and images: `openai.webp`, `google.webp`, `anthropic.webp`, `mistralai.webp`, `grok.webp`, `zhipuai.webp`, `perplexityai.webp`, `luneblaze.webp`, `luneblaze_logo.webp`, `jcbose_logo.webp`, `mdu_logo.webp`, `hello.gif`, `hello2.gif`, `india.jpg`)
  - `project_thumbnails/` (`nta_portfolio.webp`, `omni.webp`, `wonderplast_seo.webp`, `schedular.webp`)

Scripts
- `scripts/`
  - `seed-user.js`

Source
- `src/`
  - `proxy.ts`
  - `lib/`
    - `db.ts` — database helpers
    - `session.ts` — session helpers
    - `utils/`
      - `tokenCounter.ts` — token counting utilities
    - `services/`
      - `emailService.ts` — mail helpers
      - `googleCalendar.ts` — calendar integration
    - `models/`
      - `chat/`
        - `ChatSession.ts`
        - `TokenUsage.ts`
      - `coins/`
        - `Coin.ts`
      - `modals/`
        - `Modal.ts`
  - `components/` (organized by feature)
    - `ui/` — Reusable UI components
      - `PriceChart.tsx`, `PriceCard.tsx`, `HistoryChart.tsx`, `CoinsSelector.tsx`, `BookingModal.tsx`
    - `layout/` — Layout components
      - `Navbar.tsx`, `SideMenu.tsx`
    - `profile/` — Profile-related components
      - `ProfileBox.tsx`, `ProfileSidebar.tsx`, `ProfileContent.tsx`, `SkillsBox.tsx`, `JourneyBox.tsx`
    - `projects/`
      - `ProjectsBox.tsx`
    - `stats/` — Statistics components
      - `ProviderStats.tsx`, `MapClient.tsx`
    - `navigation/` — Navigation components
      - `DropBar.tsx`, `DropBarSplit.tsx`
    - `auth/` — Authentication components
      - `LoginModal.tsx`
    - `contact/`
      - `ContactBox.tsx`
  - `app/` (Next.js `app/` router)
    - top-level: `page.tsx`, `layout.tsx`, `globals.css`, `favicon.ico`
    - `dashboard/` — `layout.tsx`, `page.tsx`
    - `login/` — `page.tsx`
    - `me/` — `page.tsx`
    - `profile/` — `page.tsx`
    - `projects/` — `page.tsx`
    - `provider-stats/` — `page.tsx` (renamed from `providerStats`)
    - `stats/` — `page.tsx`
    - `coins/`
      - `add/page.tsx`
      - `[symbol]/page.tsx`
    - `admin/`
      - `panel/` (admin panel area)
    - `api/` (server routes)
      - `auth/` — `route.ts`, `logout/route.ts`, `callback/google/route.ts`
      - `chat/route.ts`
      - `chat-sessions/route.ts`
      - `coins/` — `route.ts`, `prices/route.ts`, `crud/[id]/route.ts`, `[symbol]/price/route.ts`, `[symbol]/history/route.ts`
      - `modals/` — `route.ts`, `update-pricing/route.ts`, `recalculate-costs/route.ts`, `sync/route.ts`
      - `providers/route.ts`
      - `provider-configs/route.ts`
      - `bookings/route.ts`, `bookings/available-slots/route.ts`
      - `stats/route.ts`
      - `token-usage/route.ts`

Notes
- Next.js app uses the `app/` router (server components + API routes under `src/app/api`).
- Core backend logic lives in `src/lib/` with organized subdirectories:
  - `utils/` for utility functions
  - `services/` for external service integrations
  - `models/` organized by domain (chat, coins, modals)
- Components are organized by feature in `src/components/`:
  - `ui/` for reusable UI components
  - `layout/`, `profile/`, `stats/`, `navigation/`, `auth/`, `contact/`, `projects/` for feature-specific components

Key files to inspect for app behavior
- `src/app/api/chat/route.ts` — chat endpoint
- `src/lib/db.ts` — database connection & queries
- `src/lib/session.ts` — session management
- `src/lib/utils/tokenCounter.ts` — token counting logic
- `src/lib/services/` — external service integrations (email, calendar)
- `src/app/layout.tsx` and `src/app/dashboard/layout.tsx` — layout and global UI

Migration completed on 2025-12-12
