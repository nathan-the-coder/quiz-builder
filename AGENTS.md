# Agent Guidelines for quiz-builder

## Overview

This is a React 19 + TypeScript + Vite project with Tailwind CSS v4 and Firebase. It's a quiz-builder application with student and teacher roles.

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production (tsc + vite build) |
| `npm run lint` | Run ESLint on entire project |
| `npm run preview` | Preview production build |

**Note:** There are no tests configured in this project yet.

## Project Structure

```
src/
├── components/     # Reusable UI components (teacher/, *.tsx)
├── contexts/       # React contexts (AuthContext.tsx)
├── lib/            # Utilities (firebase.ts, swal.ts)
├── pages/          # Route pages (AuthPage, student/, teacher/)
├── types/          # TypeScript interfaces and utilities
├── main.tsx        # App entry point
└── App.tsx         # Root component with routing
```

## Code Style

### TypeScript

- Use explicit TypeScript types; avoid `any`
- Define shared types in `src/types/index.ts`
- Use interfaces for objects, type for unions/aliases

### Naming Conventions

- **Components**: PascalCase (e.g., `QuizSection.tsx`, `StudentDashboard.tsx`)
- **Functions/variables**: camelCase
- **Types/Interfaces**: PascalCase
- **Files**: kebab-case for utilities, PascalCase for components
- **Constants**: SCREAMING_SNAKE_CASE

### Imports

Order imports by:
1. React/router imports
2. External libraries (firebase, sweetalert2, etc.)
3. Internal components/hooks/contexts
4. Types
5. Relative path utilities

```tsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { collection, getDocs } from 'firebase/firestore'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import type { Quiz, Subject } from './types'
import { db } from './lib/firebase'
```

### React Patterns

- Use functional components with hooks
- Use `useAuth()` hook for authentication state
- Use `<ProtectedRoute>` for protected routes
- Extract reusable logic into custom hooks

### Error Handling

- Use try/catch with async operations
- Use SweetAlert2 (`import { showError, showSuccess } from './lib/swal'`) for user-facing errors
- Handle Firebase errors gracefully with user-friendly messages

### Tailwind CSS

- Use Tailwind v4 utility classes
- Keep custom CSS minimal; use CSS variables when needed
- Organize layout with flexbox/grid utilities

### ESLint

The project uses:
- `@eslint/js` recommended rules
- `typescript-eslint` recommended rules
- `eslint-plugin-react-hooks` recommended
- `eslint-plugin-react-refresh` for HMR-safe code

Run `npm run lint` before committing.

## Common Tasks

### Adding a new page
1. Create component in appropriate folder (`pages/student/` or `pages/teacher/`)
2. Add route in `App.tsx` wrapped in `<ProtectedRoute>`
3. Add navigation link in layout component

### Adding a type
1. Add interface/type to `src/types/index.ts`
2. Export it from that file
3. Import where needed: `import type { MyType } from './types'`

### Firebase operations
1. Use functions from `src/lib/firebase`
2. Wrap in try/catch
3. Show errors via `showError()` from `src/lib/swal`

## Environment

Create a `.env` file with Firebase config (see Firebase console for values):
```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
```