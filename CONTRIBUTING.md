# Contributing to XRPLPocket

Thank you for your interest in contributing to XRPLPocket.

This document provides guidelines for contributing to this project.

## Code of Conduct

Be respectful, constructive, and professional.

## How to Contribute

### Reporting Bugs

1. Check existing issues to avoid duplicates.
2. Provide a clear description of the bug.
3. Include steps to reproduce.
4. Mention your environment (OS, browser, Node.js version).

### Suggesting Features

1. Describe the feature and its use case.
2. Explain how it fits the project's architecture.
3. If possible, outline an implementation approach.

### Pull Requests

1. Read all AI documentation in `.agents/` before starting.
2. Follow the existing architecture and coding style.
3. Write or update tests for your changes.
4. Ensure all tests pass (`npm run test:run`).
5. Ensure lint passes (`npm run lint`).
6. Ensure type checks pass (`npm run typecheck`).
7. Keep pull requests focused on a single change.

## Development Setup

```bash
git clone <repo-url>
cd xrpl-pocket
npm install --legacy-peer-deps
npm run dev
```

## Project Structure

See `README.md` and `.agents/` for detailed documentation.

## Code Style

This project follows strict coding standards defined in `.agents/CODING_STYLE.md`.

Key points:

- TypeScript with strict mode
- Vue 3 Composition API with `<script setup>`
- Tailwind CSS for styling
- Business logic outside Vue components
- Reusable components

## Testing

- Unit tests: `npm run test:run`
- Watch mode: `npm test`
- E2E tests: `npm run test:e2e`
- Coverage: `npx vitest run --coverage`

## Questions?

Open a discussion or issue on GitHub.
