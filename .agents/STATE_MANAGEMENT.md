# State Management

> State management architecture for XRPLPocket.

This document defines how application state should be organized, stored, persisted, and updated.

The project uses Pinia as the primary state management library.

---

# Principles

Application state should be:

- Predictable
- Minimal
- Reactive
- Typed
- Easy to debug
- Easy to maintain

The store is the source of truth for application state.

---

# Responsibilities

Stores are responsible for:

- Shared application state
- User preferences
- Wallet session
- Network selection
- UI state (when shared)

Stores are NOT responsible for:

- Business logic
- RPC communication
- Wallet signing
- Storage implementation

Those responsibilities belong to Services.

---

# State Categories

Application state is divided into four categories.

## UI State

Temporary interface state.

Examples:

- Sidebar visibility
- Current tab
- Active modal
- Selected menu

Persistence:

No.

---

## Session State

Current runtime state.

Examples:

- Connected wallet
- Current account
- Current balance
- Current network

Persistence:

Depends on the data.

Some values may be restored.

---

## Persistent State

User preferences.

Examples:

- Theme
- Preferred network
- Language
- Last connected wallet

Persistence:

Yes.

Use LocalStorage or IndexedDB through the Storage layer.

---

## Sensitive State

Sensitive user data.

Examples:

- Secret key
- Encrypted wallet
- Wallet credentials

Persistence:

Encrypted storage only.

Never store sensitive information in plain text.

---

# Store Organization

One store per domain.

Examples:

```
stores/

wallet.ts

network.ts

settings.ts

ui.ts
```

Avoid large global stores.

---

# Store Responsibilities

Each store should own one domain.

Example:

```
Wallet Store

↓

Wallet State

↓

Wallet Actions
```

Avoid unrelated state inside a single store.

---

# Store Communication

Stores should remain loosely coupled.

If stores need to communicate:

Prefer:

```
Composable

↓

Service

↓

Store
```

Avoid direct store-to-store dependencies whenever possible.

---

# Source of Truth

Each piece of data should have exactly one owner.

Example:

Wallet address:

```
Wallet Store
```

Theme:

```
Settings Store
```

Network:

```
Network Store
```

Avoid duplicated state.

---

# Derived State

Avoid storing derived values.

Prefer:

```
computed()
```

instead of duplicating state.

Example:

Store:

```
balance
```

Derived:

```
formattedBalance
```

Derived values should be computed.

---

# Mutations

State should change through store actions.

Avoid mutating store state directly outside the store.

---

# Async Operations

Stores should remain lightweight.

Heavy async operations belong to Services.

Preferred flow:

```
Component

↓

Composable

↓

Service

↓

Store Update
```

---

# Persistence

Persistence should use the Storage layer.

Never access:

- localStorage
- sessionStorage
- IndexedDB

directly inside stores.

Use abstraction instead.

Example:

```
Store

↓

Storage Service

↓

Browser Storage
```

---

# Wallet Persistence

Wallet persistence should restore:

- Last connected wallet type
- Selected network
- Public account information

Wallet secrets should never be restored automatically unless encrypted and explicitly unlocked by the user.

---

# UI State

Prefer local component state whenever possible.

Use stores only for UI state shared across multiple pages.

Examples:

Shared:

- Theme
- Sidebar
- Navigation

Local:

- Dropdown
- Modal visibility
- Input focus

---

# Loading State

Avoid one global loading state.

Loading should belong to the feature currently loading.

Examples:

```
Wallet Loading

Transaction Loading

NFT Loading
```

instead of:

```
Global Loading
```

---

# Error State

Error state should remain close to the feature.

Avoid global error objects unless truly global.

---

# Resetting State

Every store should support resetting its state.

Example use cases:

- Disconnect wallet
- Logout
- Switch account

Reset should return the store to its initial state.

---

# Store Lifecycle

Typical flow:

```
Initialize

↓

Load Persistent State

↓

Load Session

↓

Update State

↓

Persist Changes

↓

Reset
```

---

# Reactivity

Avoid unnecessary watchers.

Prefer:

- computed
- store actions

Use watchers only when side effects are required.

---

# Performance

Keep stores small.

Avoid storing:

- Large collections unnecessarily
- Duplicate data
- Computed values

Load data on demand whenever practical.

---

# Security

Stores should never expose:

- Secret keys
- Encryption keys
- Sensitive credentials

Sensitive information should remain inside the Wallet and Storage layers.

---

# Testing

Stores should be:

- Predictable
- Easy to mock
- Easy to reset
- Independent of UI

Business logic should be tested through services.

---

# Review Checklist

Before creating a new store:

- Single responsibility
- Proper domain ownership
- No duplicated state
- Typed state
- Typed actions
- No direct browser storage
- No RPC communication
- No business logic
- Easy to reset
- Easy to test

---

# Summary

State management should remain simple.

Stores own application state.

Services own business logic.

Storage owns persistence.

Components render state.

Each layer has one responsibility.

Maintain a single source of truth and avoid duplicated state.