# XRPLPocket

> AI Entry Point

This document is the primary entry point for any AI agent contributing to this project.

Before making any changes, read this document completely. Then continue reading the remaining documentation in the recommended order.

---

# Project Overview

XRPLPocket is a modern, open-source, non-custodial wallet for the XRP Ledger (XRPL).

The application is fully client-side and communicates directly with XRPL RPC/WebSocket nodes without relying on any backend service.

The project prioritizes:

- Security
- Simplicity
- Reusability
- Scalability
- Maintainability
- AI-assisted development

---

# Vision

Build a modern XRPL wallet that is:

- Fast
- Secure
- Modular
- Easy to maintain
- Easy to extend
- Friendly for both developers and AI agents

The architecture should support long-term development while minimizing technical debt.

---

# Goals

## Primary Goals

- Non-custodial wallet
- Client-side only
- Direct XRPL communication
- Modular architecture
- Reusable UI components
- Strict TypeScript
- Mobile-first experience
- AI-friendly project structure

## Secondary Goals

- Open-source
- Easy onboarding for contributors
- Easy feature expansion
- Consistent coding style
- High code quality

---

# Non Goals

The following are intentionally out of scope.

- Backend services
- User account system
- Cloud synchronization
- Server-side credential storage
- Centralized APIs
- Custodial wallet features

---

# Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Nuxt 4 |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Icons | Font Awesome |
| State Management | Pinia |
| XRPL SDK | xrpl.js |
| Storage | IndexedDB + LocalStorage |
| Package Manager | pnpm |

---

# Project Philosophy

XRPLPocket follows these principles.

- Client-side first
- Security by design
- Composition over inheritance
- Reusable components
- Separation of concerns
- Business logic outside UI
- Type-safe implementation
- Mobile-first design
- Incremental development

Every implementation should follow these principles.

---

# Architecture Summary

The application follows a layered architecture.

```
Page
    ↓
Scaffold Components
    ↓
Feature Components
    ↓
Base Components

Composable
    ↓
Store
    ↓
Service
    ↓
Connector
    ↓
XRPL Client
    ↓
XRPL RPC / WebSocket
```

Each layer has a single responsibility.

Business logic must never exist inside UI components.

---

# Project Structure

```
.
├── .agents/
├── .prompts/
├── .examples/
├── app/
├── public/
├── server/
└── README.md
```

Documentation lives inside `.agents`.

Implementation lives inside `app`.

Prompt engineering lives inside `.prompts`.

Reference implementations live inside `.examples`.

---

# Development Workflow

Every feature should follow this workflow.

```
Discussion

↓

Documentation

↓

Prompt

↓

Implementation

↓

Review

↓

Refactor

↓

Testing

↓

Commit
```

Documentation always comes before implementation.

---

# AI Development Workflow

AI agents should work incrementally.

Do NOT implement multiple large features in a single step.

Instead:

1. Read project documentation.
2. Understand the current scope.
3. Complete one small task.
4. Verify correctness.
5. Stop.

Small, focused changes are preferred over large refactoring.

---

# Project Principles

Always prefer:

- Small components
- Small composables
- Small services
- Typed APIs
- Reusable logic
- Predictable architecture

Avoid unnecessary complexity.

---

# Folder Responsibilities

## app/

Contains the application source code.

## .agents/

Contains project documentation for AI.

## .prompts/

Contains implementation prompts.

## .examples/

Contains reference implementations.

---

# Current Scope

Current development focuses on the project foundation.

Priority:

1. Documentation
2. Architecture
3. Design System
4. Base Components
5. Wallet Core
6. Features

Do not skip phases.

---

# Documentation

Project knowledge is separated into multiple documents.

Each document has a single responsibility.

Avoid duplicating information between documents.

If a topic belongs to another document, reference that document instead.

---

# Coding Standards

Coding standards are defined separately.

Do not assume coding conventions.

Always read:

- CODING_STYLE.md

before implementing code.

---

# UI Standards

Component guidelines are defined separately.

Always read:

- COMPONENTS.md
- DESIGN_SYSTEM.md

before creating UI components.

---

# Wallet Standards

Wallet implementation guidelines are defined separately.

Always read:

- WALLET.md

before implementing wallet functionality.

---

# Services

Service architecture is documented separately.

Always read:

- SERVICES.md

before creating or modifying services.

---

# State Management

Pinia architecture and persistence strategy are documented separately.

Always read:

- STATE_MANAGEMENT.md

before creating stores.

---

# Roadmap

Project milestones are maintained separately.

See:

- ROADMAP.md

for the current development status.

---

# Read Order

Every AI agent should read the following documents in order.

1. PROJECT.md
2. SKILLS.md
3. ARCHITECTURE.md
4. COMPONENTS.md
5. DESIGN_SYSTEM.md
6. CODING_STYLE.md
7. STATE_MANAGEMENT.md
8. SERVICES.md
9. WALLET.md
10. ROADMAP.md

Do not skip documents.

---

# Final Notes

Keep the project simple.

Prefer readability over cleverness.

Prefer consistency over personal preference.

Build reusable solutions.

Think long-term.

Every implementation should improve the project without increasing unnecessary complexity.