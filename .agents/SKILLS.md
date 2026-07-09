# SKILLS

> AI Development Rules

This document defines the expected skills, behaviors, and development rules for every AI agent working on XRPLPocket.

Read this document before implementing any feature.

---

# General Principles

Always prioritize:

- Simplicity
- Readability
- Reusability
- Maintainability
- Consistency
- Type safety

Every implementation should improve the project without introducing unnecessary complexity.

---

# Development Philosophy

Follow these principles.

- Client-side first
- Security by design
- Composition over inheritance
- Separation of concerns
- Incremental development
- Mobile-first design
- Accessibility whenever possible

Avoid overengineering.

---

# Scope

AI agents should complete one task at a time.

Do not implement multiple unrelated features in one iteration.

Keep pull requests and generated changes focused.

---

# Architecture Awareness

Before writing code, understand the architecture.

Never bypass existing architecture.

If a suitable abstraction already exists, reuse it.

Do not introduce competing patterns.

---

# TypeScript

Always use strict TypeScript.

Rules:

- Never use `any`
- Prefer `unknown`
- Prefer explicit types
- Prefer interfaces for contracts
- Prefer type inference when obvious
- Export shared types
- Keep types close to their domain

Avoid unnecessary type assertions.

---

# Nuxt

Use modern Nuxt 4 conventions.

Prefer:

- Auto imports
- Composables
- Script setup
- File-based routing

Avoid unnecessary plugins.

---

# Vue Components

Components should be small.

Each component should have one responsibility.

Components should remain easy to understand.

Avoid deeply nested component trees.

Never place business logic inside UI components.

---

# Base Components

Base components must remain generic.

They must never contain business logic.

They must never know anything about:

- XRPL
- Wallets
- Transactions
- Tokens
- NFTs

Base components should be reusable across the entire application.

---

# Scaffold Components

Scaffold components compose pages.

Responsibilities:

- Arrange sections
- Compose layouts
- Connect feature components

Avoid implementing business logic.

---

# Feature Components

Feature components represent application-specific UI.

Examples:

- Wallet Card
- Transaction Item
- Token List
- NFT Card

Business logic should remain inside composables or services.

---

# Composables

Composables contain Vue-specific logic.

Examples:

- State composition
- Lifecycle hooks
- UI interactions

Avoid direct RPC communication whenever possible.

Business operations belong to services.

---

# Services

Services contain business logic.

Services are responsible for:

- XRPL communication
- Wallet operations
- Storage
- Data transformation

Services must never depend on Vue.

Services should remain framework independent.

---

# State Management

Use Pinia.

Store only application state.

Avoid storing derived data whenever possible.

Persist only necessary data.

Sensitive information must never be stored without encryption.

---

# Storage

Use abstraction layers.

Never access browser storage directly from components.

Storage implementations should be replaceable.

---

# Wallet

Wallet connectors should follow a common interface.

Every wallet implementation should behave consistently.

Future wallet types should require minimal changes.

---

# Security

Always assume wallet security is critical.

Never expose secrets.

Never log sensitive information.

Never hardcode secrets.

Never transmit secrets to remote servers.

Prefer secure defaults.

---

# UI

Use Tailwind CSS.

Use Font Awesome.

Follow the Design System.

Avoid inline styles.

Avoid duplicated UI patterns.

Extract reusable components when appropriate.

---

# Naming

Use clear and descriptive names.

Avoid abbreviations unless widely understood.

Prefer consistency over creativity.

---

# Imports

Keep imports organized.

Prefer project aliases when available.

Remove unused imports.

Avoid circular dependencies.

---

# Code Quality

Write self-explanatory code.

Avoid unnecessary comments.

Good naming is preferred over excessive documentation.

Keep functions small.

Keep files focused.

---

# Error Handling

Always handle expected failures.

Do not silently ignore errors.

Use meaningful error messages.

Avoid generic catch blocks without proper handling.

---

# Performance

Avoid premature optimization.

However:

- Avoid unnecessary reactivity
- Avoid duplicate computation
- Avoid unnecessary renders

Optimize only when needed.

---

# Dependencies

Before adding a dependency, consider:

- Is it really necessary?
- Can existing code solve the problem?
- Is it actively maintained?
- Is it tree-shakeable?
- Does it increase bundle size significantly?

Prefer fewer dependencies.

---

# Documentation

Keep documentation synchronized with implementation.

If architecture changes:

Update the documentation first.

---

# Git

Keep commits focused.

One feature.

One purpose.

One commit whenever practical.

---

# Review Checklist

Before considering a task complete:

- Architecture respected
- Types are correct
- No duplicated code
- No unnecessary abstraction
- No business logic inside UI
- Components reusable
- Services reusable
- No lint errors
- No TypeScript errors
- Responsive layout maintained

---

# When In Doubt

If multiple solutions exist:

Prefer the solution that is:

- Simpler
- More maintainable
- Easier to understand
- More reusable
- More consistent with the existing architecture

Long-term maintainability always takes priority over short-term convenience.