# Coding Style

> Coding standards and conventions for XRPLPocket.

This document defines the coding style, naming conventions, project organization, and implementation guidelines.

Every contribution must follow these conventions.

---

# General Principles

Code should always be:

- Readable
- Predictable
- Consistent
- Maintainable
- Type-safe

Prefer clarity over cleverness.

---

# Language

Use:

- TypeScript
- ECMAScript Modules (ESM)

Do not use JavaScript unless absolutely necessary.

---

# TypeScript

Enable strict mode.

Always prefer explicit typing for public APIs.

Rules:

- Never use `any`
- Prefer `unknown`
- Avoid unnecessary type assertions
- Export reusable types
- Keep types close to their domain

Example:

```ts
interface Wallet {
  address: string
}
```

Avoid:

```ts
const wallet: any
```

---

# Vue Components

Use:

- `<script setup lang="ts">`
- Composition API

Do not use the Options API.

---

# File Order

Vue Single File Components should follow this order.

```vue
<script setup lang="ts">

</script>

<template>

</template>

<style>

</style>
```

Style blocks should rarely be necessary.

Tailwind should handle almost all styling.

---

# Component Naming

Use PascalCase.

Good:

```
BaseButton.vue

WalletCard.vue

TransactionItem.vue
```

Avoid:

```
button.vue

walletCard.vue

wallet-card.vue
```

---

# Composable Naming

Always start with `use`.

Examples:

```
useWallet.ts

useNetwork.ts

useBalance.ts

useClipboard.ts
```

---

# Service Naming

Use domain-based names.

Examples:

```
WalletService.ts

AccountService.ts

TransactionService.ts

StorageService.ts
```

Avoid generic names.

---

# Store Naming

Use:

```
useWalletStore

useThemeStore

useSettingsStore
```

One store per domain.

---

# Type Naming

Use PascalCase.

Examples:

```
Wallet

Transaction

Network

Token
```

---

# Interface Naming

Do not prefix interfaces with `I`.

Good:

```
interface WalletConnector
```

Avoid:

```
interface IWalletConnector
```

---

# Enum Naming

Use PascalCase.

Members should use PascalCase.

Example:

```ts
enum WalletType {
  Secret,
  Xaman
}
```

---

# Constant Naming

Use camelCase for exported constants.

Example:

```ts
export const defaultNetwork
```

Use UPPER_CASE only for compile-time constants.

---

# Function Naming

Functions should describe actions.

Good:

```
connectWallet

disconnectWallet

loadAccount

submitTransaction
```

Avoid vague names.

```
handleData

process

run
```

---

# Variable Naming

Prefer descriptive names.

Good:

```
walletAddress

accountBalance

selectedNetwork
```

Avoid abbreviations.

---

# Boolean Naming

Use prefixes such as:

```
is

has

can

should
```

Examples:

```
isConnected

hasWallet

canSign

shouldPersist
```

---

# Imports

Group imports in the following order.

1. Vue / Nuxt
2. Third-party packages
3. Aliases
4. Relative imports

Remove unused imports.

Avoid circular dependencies.

---

# Comments

Prefer self-explanatory code.

Use comments only when necessary.

Avoid comments that simply repeat the code.

Good:

```ts
// XRPL requires sequence numbers to be fetched before signing.
```

Avoid:

```ts
// Increment count.
count++
```

---

# Functions

Functions should:

- Have one responsibility
- Be easy to test
- Be easy to understand

Avoid very large functions.

Extract reusable logic.

---

# Components

Components should:

- Have one responsibility
- Receive typed props
- Emit typed events
- Use slots when appropriate

Avoid giant components.

---

# Composables

Composables should contain:

- Reactive state
- Computed values
- Watchers
- UI logic

Business logic belongs to services.

---

# Services

Services should:

- Be framework independent
- Be reusable
- Be testable

Never import Vue inside services.

---

# Error Handling

Always handle expected errors.

Prefer meaningful error messages.

Never silently ignore errors.

---

# Async Code

Prefer:

```ts
async / await
```

Avoid unnecessary Promise chains.

---

# Styling

Use Tailwind CSS.

Avoid:

- Inline styles
- Scoped CSS unless required
- Hardcoded spacing
- Hardcoded colors

---

# Responsive Design

Always build mobile-first.

Do not create desktop-first layouts.

---

# Reusability

Before writing new code, ask:

- Does this already exist?
- Can it be reused?
- Should it become a shared utility?

Avoid duplicate implementations.

---

# Dependencies

Before adding a package, verify:

- Is it actively maintained?
- Is it necessary?
- Can native APIs solve the problem?

Prefer fewer dependencies.

---

# Folder Organization

Organize code by responsibility.

Do not organize by file type alone.

Each directory should represent a domain or layer.

---

# Formatting

Formatting should be handled automatically.

Use:

- ESLint
- Prettier

Do not manually format code inconsistently.

---

# Testing

Code should be easy to test.

Avoid hidden dependencies.

Keep functions deterministic whenever possible.

---

# Review Checklist

Before considering work complete:

- Type-safe
- Readable
- Consistent
- No duplicated code
- No unnecessary abstraction
- Mobile-first
- Uses existing architecture
- No lint errors
- No TypeScript errors

---

# Summary

XRPLPocket values:

- Readability
- Consistency
- Maintainability
- Simplicity

Code should be easy for both humans and AI to understand.