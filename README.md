# AlgoForge

AlgoForge is a full-stack TypeScript monorepo for a collaborative learning and project-workspace platform. It combines a React web client, an Express + Prisma backend, realtime Socket.IO features, background workers, and a small Python execution layer for code-related workflows.

## What This Project Does

The application appears to support:

- Authentication and user sessions
- Public onboarding and profile flows
- Project creation and project workspaces
- Project code, theory, experiments, comments, and collaborators
- Learning roadmap and topic-based learning content
- Notifications, search, tags, and admin tools
- Realtime updates through sockets and background jobs

## Tech Stack

- Frontend: React 18, Vite, TypeScript, Tailwind, shadcn-style UI primitives, Zustand, TanStack Query, Socket.IO client
- Backend: Node.js, Express 5, TypeScript, Prisma, PostgreSQL, Passport, JWT, Socket.IO, BullMQ, Redis
- Python support: execution and metric parsing helpers under `backend/python`

## Repository Structure

### Root

- `package.json`: monorepo workspace definition and root dev scripts
- `package-lock.json`: root npm lockfile
- `.gitignore`: ignored files and folders
- `.vscode/`: workspace-specific editor settings and metadata
- `backend/`: server-side application
- `frontend/`: web client application

### `backend/`

The backend is the API and realtime server for the app.

- `.env`, `.env.example`: environment variables
- `package.json`: backend scripts and dependencies
- `tsconfig.json`: TypeScript config
- `nodemon.json`: development restart config
- `clean.js`: local cleanup utility
- `full_tsc_output.txt`: saved TypeScript compiler output
- `dist/`: compiled backend output
- `prisma/`: database schema and seed data
- `python/`: Python execution/runtime helpers
- `src/`: application source

#### `backend/src/`

- `app.ts`: Express app setup, middleware, and route registration
- `server.ts`: HTTP server bootstrap, Socket.IO setup, and worker initialization
- `config/`: database, Redis, Passport, logger, multer, BullMQ, and socket wiring
- `controllers/`: request handlers for auth, projects, users, admin, search, comments, experiments, learning, settings, and more
- `middleware/`: auth, permissions, validation, rate limiting, and error handlers
- `routes/`: route modules mounted under `/api`
- `schemas/`: request validation schemas
- `services/`: business logic and integration services
- `sockets/`: realtime event handlers
- `types/`: TypeScript declarations and shared types
- `utils/`: helpers such as JWT, crypto, slug, diff, and metrics utilities
- `workers/`: background job workers for email, experiments, and export tasks

#### `backend/prisma/`

- `schema.prisma`: PostgreSQL schema for users, sessions, projects, collaborations, roadmap content, learning progress, notifications, comments, tags, and related entities
- `seeds/roadmap.seed.ts`: roadmap seed data

#### `backend/python/`

- `main.py`: Python entrypoint
- `executor.py`: execution helper
- `metric_parser.py`: metrics parsing helper
- `requirements.txt`: Python dependencies
- `venv/`: local virtual environment
- `__pycache__/`: Python bytecode cache

### `frontend/`

The frontend is the React web application.

- `.env`, `.env.example`: frontend environment variables
- `package.json`: frontend dependencies and scripts
- `pnpm-lock.yaml`, `pnpm-workspace.yaml`: pnpm metadata
- `vite.config.ts`: Vite configuration
- `tsconfig.json`, `tsconfig.node.json`: TypeScript configs
- `index.html`: app shell
- `postcss.config.mjs`: PostCSS config
- `README.md`: frontend-specific notes
- `ATTRIBUTIONS.md`: third-party attribution notes
- `default_shadcn_theme.css`: theme defaults
- `dist/`: built frontend output
- `guidelines/`: project-specific UI or implementation guidance
- `src/`: frontend source

#### `frontend/src/`

- `main.tsx`: React root entrypoint
- `api/`: API client and endpoint wrappers
- `app/`: application routing, screens, layouts, and UI composition
- `socket/`: Socket.IO client setup and realtime hooks
- `store/`: global state, currently auth state
- `styles/`: global styles, theme, fonts, and Tailwind CSS files
- `vite-env.d.ts`: Vite type declarations

#### `frontend/src/api/`

API wrappers exist for:

- `auth`
- `admin`
- `projects`
- `collaborators`
- `comments`
- `experiments`
- `explore`
- `learning`
- `notifications`
- `roadmap`
- `search`
- `sections`
- `settings`
- `tags`

#### `frontend/src/app/`

- `App.tsx`: browser routing and auth initialization
- `routes.tsx`: route tree for the main app shell
- `ProtectedRoute.tsx`: auth-gated routing
- `AdminRoute.tsx`: admin-gated routing
- `components/`: dashboard, project, roadmap, learning, explore, collaboration, and shared UI pieces
- `pages/`: public and protected page shells like login, register, onboarding, profile, settings, project workspace, admin, and auth callbacks

#### `frontend/src/app/components/`

Notable areas inside this folder:

- `ui/`: reusable design-system components such as buttons, dialogs, inputs, tabs, sheets, tables, tooltips, and more
- `shared/`: shared empty-state and loading components
- `figma/`: image fallback helper for design-related content

## Core Runtime Behavior

- The backend exposes routes under `/api` and protects most endpoints with JWT auth.
- The frontend uses Axios with token refresh handling and a Socket.IO client for realtime features.
- Prisma manages the data model in PostgreSQL.
- BullMQ workers handle background processing.
- Python helpers support execution and metric parsing for code/experiment workflows.

## Root Scripts

From the root `package.json`:

- `npm run dev`: run frontend and backend together
- `npm run frontend`: run only the frontend workspace
- `npm run backend`: run only the backend workspace

## Notes

- Generated folders like `dist/`, `node_modules/`, and `__pycache__/` are build/runtime artifacts, not primary source.
- The overall product is best described as a collaborative project learning and experimentation platform with realtime support.