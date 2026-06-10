# AGENTS.md

This repository is a Next.js 15 + React 19 app for AI-assisted React component generation with a live preview and a virtual file system.

## What to read first
- Start with [README.md](README.md) for setup and usage details.
- The app entry points are [src/app/page.tsx](src/app/page.tsx) and [src/app/main-content.tsx](src/app/main-content.tsx).
- The chat generation path lives in [src/app/api/chat/route.ts](src/app/api/chat/route.ts), with model selection and mock fallback in [src/lib/provider.ts](src/lib/provider.ts).
- The live preview and editor state are driven by [src/lib/contexts/file-system-context.tsx](src/lib/contexts/file-system-context.tsx) and [src/lib/transform/jsx-transformer.ts](src/lib/transform/jsx-transformer.ts).

## Common commands
- Install dependencies and initialize the database: npm run setup
- Start development: npm run dev
- Run tests: npm run test
- Build for production: npm run build
- Reset Prisma DB: npm run db:reset

## Project-specific guidance for AI agents
- Prefer the existing App Router structure in [src/app](src/app) and the existing shadcn-style primitives in [src/components/ui](src/components/ui).
- Keep UI changes aligned with the current Tailwind-based styling and existing className patterns instead of introducing a new design system.
- If you change behavior, update the related tests in [src/components](src/components) and [src/lib](src/lib) rather than leaving the change unverified.
- The app supports both real Anthropic output and a mock provider. If ANTHROPIC_API_KEY is not set, the mock path in [src/lib/provider.ts](src/lib/provider.ts) is used automatically.

## Architecture notes
- Chat requests are streamed from the API route and persisted to Prisma projects when the user is authenticated.
- Preview and code-view behavior depend on the virtual file system, not real filesystem writes. Changes to preview/editor logic should preserve that model.
- Prisma schema and migrations are in [prisma/schema.prisma](prisma/schema.prisma) and [prisma/migrations](prisma/migrations).

## Important cautions
- Do not run npm audit fix; the pinned dependency set is intentional and documented in [README.md](README.md).
- If generation or preview behavior seems off, inspect the mock-provider path and the virtual-file-system logic before changing UI code.
- Avoid editing generated Prisma client output under [src/generated](src/generated) unless the task specifically requires it.
