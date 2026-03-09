# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup        # First-time setup: install deps, generate Prisma client, run migrations
npm run dev          # Start dev server (Next.js with Turbopack)
npm run build        # Production build
npm run lint         # Run ESLint
npm run test         # Run Vitest (jsdom environment)
npm run db:reset     # Reset SQLite database
npx prisma generate  # Regenerate Prisma client after schema changes
npx prisma migrate dev  # Run new migrations
```

## Environment Variables

- `ANTHROPIC_API_KEY` — optional; falls back to a mock provider if absent
- `JWT_SECRET` — defaults to a dev key if not set

## Architecture

UIGen is a Next.js 15 app (App Router) that lets users generate React components via Claude AI. It uses a **virtual file system** (in-memory, no disk writes) and renders component output in a sandboxed iframe.

### Key Data Flow

```
User message → ChatContext (useChat) → POST /api/chat → Claude (streamText)
  → Tool calls (str_replace_editor / file_manager)
  → FileSystemContext updates
  → PreviewFrame re-renders (Babel JSX transform → import map → iframe)
```

### State Management via React Contexts

- **`FileSystemContext`** (`src/lib/contexts/file-system-context.tsx`) — owns the virtual file system (`VirtualFileSystem` class), current file selection, and editor state. Handles AI tool call results to mutate files.
- **`ChatContext`** (`src/lib/contexts/chat-context.tsx`) — wraps Vercel AI SDK's `useChat`, passes tool results back to FileSystemContext, tracks anonymous session work.

### AI Integration

- Provider: `src/lib/provider.ts` — Anthropic `claude-haiku-4-5` via `@ai-sdk/anthropic`; falls back to mock if no API key.
- Chat API: `src/app/api/chat/route.ts` — uses `streamText` with `maxSteps` for agentic tool use; saves project state on completion.
- Tools defined in `src/lib/tools/`: `str_replace_editor` (create/view/replace/insert file content) and `file_manager` (rename/delete).
- System prompt: `src/lib/prompts/generation.tsx` — instructs Claude to produce React + Tailwind components.

### Preview Pipeline

`src/lib/transform/jsx-transformer.ts` uses Babel standalone to transpile JSX, generates an HTML document with an import map pointing to `esm.sh` CDN for dependencies, and feeds it into `PreviewFrame.tsx` (sandboxed iframe). Entry point detection looks for `App.jsx/tsx` or `index.jsx/tsx`.

### Project Persistence

- Database: SQLite via Prisma (`prisma/schema.prisma`). Models: `User`, `Project`.
- Projects store chat messages and virtual file data as JSON columns.
- Auth: JWT in HTTP-only cookies (`src/lib/auth.ts`), managed via server actions in `src/actions/`.

### Routing

- `/` — redirects authenticated users to their latest project (or creates one); shows anonymous session otherwise.
- `/[projectId]` — protected route; loads persisted project and renders the three-panel layout (Chat | Preview/Code toggle).
- `src/app/main-content.tsx` — the main layout: wraps with providers, renders `ChatInterface` (left) and `PreviewFrame`/`CodeEditor`+`FileTree` (right) using `react-resizable-panels`.

## Code Style

- Use comments sparingly. Only comment complex or non-obvious code.

### Path Alias

`@/*` maps to `./src/*` (configured in `tsconfig.json`).

### UI Stack

- Tailwind CSS v4 + shadcn/ui (new-york style, neutral base, lucide icons)
- Monaco Editor for the code editor
- Radix UI primitives underneath shadcn components
