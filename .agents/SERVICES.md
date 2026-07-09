# Services

> Business logic architecture for XRPLPocket.

This document defines how services should be designed, organized, and interact with other layers.

Services are responsible for all business logic in the application.

---

# Principles

Services should be:

- Framework independent
- Reusable
- Testable
- Stateless whenever possible
- Domain-driven

Services should never depend on Vue or UI components.

---

# Responsibilities

Services are responsible for:

- Business logic
- XRPL communication
- Wallet operations
- Data transformation
- Validation
- Storage coordination
- Network coordination

Services are NOT responsible for:

- Rendering UI
- Managing component state
- Styling
- Layout

---

# Service Layer

```
Component

↓

Composable

↓

Store

↓

Service

↓

Wallet
Storage
XRPL Client
```

Services coordinate lower-level modules.

---

# Domain Organization

Services should be organized by business domain.

Example:

```
services/

wallet/

account/

transaction/

token/

trustline/

nft/

network/

storage/
```

Avoid placing unrelated logic in the same service.

---

# Service Categories

## Wallet Service

Responsibilities:

- Connect wallet
- Disconnect wallet
- Detect credential type
- Load wallet
- Export public information

---

## Account Service

Responsibilities:

- Load account info
- Load balances
- Load reserve
- Load sequence

---

## Transaction Service

Responsibilities:

- Build transactions
- Autofill transactions
- Submit transactions
- Query transaction history

---

## Token Service

Responsibilities:

- Trust lines
- Token balances
- Token metadata

---

## NFT Service

Responsibilities:

- NFT list
- NFT metadata
- NFT transfers

---

## Network Service

Responsibilities:

- RPC endpoint
- WebSocket endpoint
- Network selection
- Connection status

---

## Storage Service

Responsibilities:

- Save
- Load
- Delete
- Encrypt
- Decrypt

Storage implementation should remain hidden from callers.

---

# Service Communication

Services may communicate with:

- Wallet Layer
- Storage Layer
- XRPL Client

Avoid unnecessary service-to-service dependencies.

If multiple services are required, compose them carefully.

---

# Dependency Rules

Allowed:

```
Service

↓

Wallet

↓

XRPL Client
```

Allowed:

```
Service

↓

Storage
```

Not Allowed:

```
Service

↓

Vue Component
```

Not Allowed:

```
Service

↓

Browser UI APIs
```

---

# XRPL Client

All XRPL communication should go through a dedicated client.

Never call xrpl.js directly from components or stores.

Example flow:

```
Transaction Service

↓

XRPL Client

↓

XRPL Node
```

---

# Wallet Integration

Wallet operations should always use the Wallet layer.

Never sign transactions directly inside services.

Preferred flow:

```
Transaction Service

↓

Wallet Connector

↓

Sign Transaction
```

---

# Validation

Validate inputs before performing operations.

Examples:

- Address validation
- Seed validation
- Private key validation
- Transaction validation

Never rely solely on UI validation.

---

# Error Handling

Services should throw meaningful domain-specific errors.

Avoid generic errors.

Examples:

- InvalidCredentialError
- WalletLockedError
- NetworkUnavailableError
- InvalidTransactionError

---

# Async Operations

Use async/await.

Avoid nested promise chains.

Long-running operations should be cancellable when appropriate.

---

# Data Transformation

Transform external data into application models.

Do not expose raw RPC responses directly to the UI.

Example:

```
XRPL Response

↓

Mapper

↓

Application Model
```

---

# Security

Services must never:

- Log secrets
- Store secrets in plain text
- Transmit secrets to remote services

Sensitive data should remain inside secure wallet operations.

---

# Testing

Services should be easy to unit test.

Mock:

- Wallet
- Storage
- XRPL Client

Avoid hidden dependencies.

---

# Review Checklist

Before creating a new service:

- Single responsibility
- Framework independent
- No Vue imports
- No UI logic
- No duplicated business logic
- Proper error handling
- Typed interfaces
- Testable
- Reusable

---

# Summary

Services contain the business logic of XRPLPocket.

They coordinate wallet operations, storage, and XRPL communication while remaining independent from the UI framework.

A clean service layer ensures the application remains modular, maintainable, and easy to extend.