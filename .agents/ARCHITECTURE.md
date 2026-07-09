# Architecture

> High-level architecture of XRPLPocket.

This document describes the overall architecture, layer responsibilities, dependency rules, and communication flow used throughout the project.

Every implementation must follow this architecture.

---

# Design Principles

The architecture follows these principles.

- Separation of concerns
- Single responsibility
- Composition over inheritance
- Dependency inversion
- Framework-independent business logic
- Reusable modules
- Client-side first
- Security by design

---

# High-Level Architecture

```
                     UI Layer
┌───────────────────────────────────────────┐
│ Pages                                     │
│ Scaffold Components                       │
│ Feature Components                        │
│ Base Components                           │
└───────────────────────────────────────────┘
                    │
                    ▼
┌───────────────────────────────────────────┐
│ Composables                              │
└───────────────────────────────────────────┘
                    │
                    ▼
┌───────────────────────────────────────────┐
│ Pinia Stores                             │
└───────────────────────────────────────────┘
                    │
                    ▼
┌───────────────────────────────────────────┐
│ Services                                 │
└───────────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
┌───────────────┐      ┌──────────────────┐
│ Wallet Layer  │      │ Storage Layer    │
└───────────────┘      └──────────────────┘
        │                       │
        └───────────┬───────────┘
                    ▼
┌───────────────────────────────────────────┐
│ XRPL Client                              │
└───────────────────────────────────────────┘
                    │
                    ▼
         XRPL RPC / WebSocket Nodes
```

---

# Layer Responsibilities

## UI Layer

Responsible for rendering.

Includes:

- Pages
- Layouts
- Base Components
- Scaffold Components
- Feature Components

Responsibilities:

- Render UI
- Handle user interaction
- Display state

Must NOT:

- Access XRPL directly
- Access browser storage directly
- Implement business logic

---

## Composables

Composables connect the UI with application logic.

Responsibilities:

- UI state
- Page logic
- Reactive helpers
- Lifecycle integration

May use:

- Pinia
- Services

Should remain lightweight.

---

## Stores

Stores manage shared application state.

Responsibilities:

- Wallet state
- User preferences
- Theme
- Network selection

Stores should never become business logic containers.

Business operations belong to Services.

---

## Services

Services contain business logic.

Examples:

- Wallet Service
- Account Service
- Transaction Service
- Network Service

Responsibilities:

- Execute business operations
- Coordinate multiple layers
- Transform data
- Validate requests

Services should remain framework independent.

---

## Wallet Layer

Responsible for wallet management.

Examples:

- Wallet Manager
- Wallet Connector
- Secret Wallet
- Xaman Wallet

Responsibilities:

- Connect wallets
- Disconnect wallets
- Sign transactions
- Export public information

Wallet implementations should follow a common interface.

---

## Storage Layer

Responsible for persistence.

Examples:

- IndexedDB
- LocalStorage
- Secure Storage

Responsibilities:

- Save data
- Load data
- Remove data
- Encrypt sensitive data

The rest of the application should never depend on browser storage directly.

---

## XRPL Client

Single gateway to XRPL.

Responsibilities:

- RPC communication
- WebSocket communication
- Request execution
- Response normalization

The XRPL client should be the only layer communicating with the blockchain.

---

# Dependency Rules

Dependencies should only flow downward.

```
Page
    ↓
Scaffold
    ↓
Feature
    ↓
Base

↓

Composable

↓

Store

↓

Service

↓

Wallet / Storage

↓

XRPL Client

↓

XRPL Network
```

Lower layers must never depend on upper layers.

---

# Dependency Matrix

| Layer | May Depend On |
|---------|---------------|
| Pages | Scaffold, Composables |
| Scaffold | Feature, Base |
| Feature | Base, Composables |
| Base | None |
| Composables | Stores, Services |
| Stores | Services |
| Services | Wallet, Storage, XRPL Client |
| Wallet | XRPL Client |
| Storage | Browser APIs |
| XRPL Client | xrpl.js |

---

# Communication Flow

A typical user action should follow this flow.

```
User

↓

Component

↓

Composable

↓

Store

↓

Service

↓

Wallet

↓

XRPL Client

↓

XRPL Network
```

The response returns through the same path.

---

# Error Flow

Errors should propagate upward.

```
XRPL

↓

XRPL Client

↓

Service

↓

Store

↓

Composable

↓

UI
```

Each layer should either:

- Handle the error
- Transform the error
- Propagate the error

Errors should never disappear silently.

---

# Storage Strategy

Application state is divided into three categories.

## Temporary State

Examples:

- Loading
- Dialog state
- Selected tab

Persistence:

None.

---

## Persistent State

Examples:

- Theme
- Preferred network
- Last connected wallet

Persistence:

Local Storage or IndexedDB.

---

## Sensitive State

Examples:

- Secret key
- Encrypted wallet

Persistence:

Encrypted storage only.

Sensitive data must never be stored in plain text.

---

# Wallet Architecture

Wallets should be implemented using connectors.

```
Wallet Manager

↓

Wallet Connector

├── Secret Connector
├── Xaman Connector
└── Future Connectors
```

Every connector should expose a consistent API.

Adding a new wallet should not require changing existing UI.

---

# Service Architecture

Business logic should be organized by domain.

Example domains:

- Wallet
- Account
- Transaction
- Token
- NFT
- Trust Line
- Network

Avoid creating large, monolithic services.

---

# Component Architecture

Components are divided into three categories.

```
Base

↓

Feature

↓

Scaffold
```

Each category has a separate responsibility.

See `COMPONENTS.md` for details.

---

# Security Principles

Security has the highest priority.

Always assume:

- User devices may be compromised.
- Browser storage is not inherently secure.
- Secrets must remain under user control.

Never transmit secrets to external servers.

---

# Extensibility

The architecture should support future additions without major refactoring.

Examples:

- Additional wallet connectors
- Hardware wallets
- Plugin system
- Multiple XRPL networks
- Offline capabilities

New features should extend the architecture rather than replace it.

---

# Summary

XRPLPocket follows a layered architecture where:

- UI is responsible for presentation.
- Composables coordinate interaction.
- Stores manage application state.
- Services contain business logic.
- Wallets handle signing.
- Storage handles persistence.
- XRPL Client communicates with the blockchain.

Every layer has a single responsibility.

Every dependency flows downward.

Business logic remains isolated from the UI.

This architecture should remain stable throughout the lifetime of the project.