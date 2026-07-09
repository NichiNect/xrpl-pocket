# Wallet

> Wallet architecture for XRPLPocket.

This document defines the wallet system architecture, connector interfaces, credential handling, signing flow, and security model.

Wallets are the core of XRPLPocket.

Every wallet implementation must follow this specification.

---

# Design Principles

The wallet system should be:

- Non-custodial
- Client-side only
- Extensible
- Secure
- Connector-based
- Type-safe
- Framework independent

---

# Supported Wallet Types

Current MVP:

- Secret Wallet
- Xaman Wallet

Future:

- Hardware Wallet
- WalletConnect
- Browser Extension
- Multi-sign Wallet

Every wallet type should implement the same connector interface.

---

# Supported Credential Types

Secret Wallet must support:

## Seeds

- Ed25519 Seed
- Family Seed (secp256k1)

## Private Keys

- Ed25519 Private Key
- secp256k1 Private Key

The application should automatically detect the credential type.

Users should not be required to manually choose it.

---

# Wallet Architecture

```
Wallet Manager
        │
        ▼
Credential Detector
        │
        ▼
Wallet Connector
        │
        ├── Secret Connector
        ├── Xaman Connector
        └── Future Connectors
                │
                ▼
            Signer
                │
                ▼
          XRPL Client
```

Each layer has a single responsibility.

---

# Wallet Manager

The Wallet Manager coordinates all wallet operations.

Responsibilities:

- Connect wallet
- Disconnect wallet
- Restore session
- Select connector
- Forward requests

Wallet Manager should never perform signing directly.

---

# Credential Detector

The Credential Detector identifies the credential type.

Supported detection:

- Ed25519 Seed
- Family Seed
- Ed25519 Private Key
- secp256k1 Private Key

The detector returns a normalized credential model.

It should not create wallet instances.

---

# Wallet Connector

Every connector must expose a consistent API.

Example responsibilities:

- Connect
- Disconnect
- Sign
- Verify
- Export public account information

UI components should never know which connector is being used.

---

# Secret Connector

Responsible for local wallets.

Supports:

- Ed25519 Seed
- Family Seed
- Ed25519 Private Key
- secp256k1 Private Key

Signing happens locally.

Secrets never leave the user's device.

---

# Xaman Connector

Responsible for remote signing.

Responsibilities:

- Session creation
- QR connection
- Transaction signing
- Session restoration

Private keys are never accessible.

---

# Future Connectors

Future connectors should require no changes to existing UI.

Examples:

- Ledger
- Trezor
- WalletConnect
- Browser Wallet

Only a new connector should be required.

---

# Wallet Interface

Every connector should support the following capabilities.

- Connect
- Disconnect
- Is Connected
- Get Account
- Get Address
- Get Public Key
- Get Network
- Sign Transaction
- Sign Message (future)
- Verify Signature (future)

The API should remain consistent across connectors.

---

# Wallet Session

A wallet session contains public information only.

Examples:

- Wallet type
- Account address
- Public key
- Selected network
- Connector type

Sensitive credentials should not be included.

---

# Sensitive Data

Sensitive data includes:

- Seeds
- Private keys
- Encryption keys

Sensitive data should never:

- Be logged
- Be transmitted
- Be exposed to the UI
- Be stored in plain text

---

# Wallet Storage

Persistent storage may contain:

- Last connector
- Wallet address
- Selected network
- Session metadata

Encrypted storage may contain:

- Encrypted secret wallet

Plain-text credentials must never be stored.

---

# Encryption

Sensitive credentials should be encrypted before persistence.

Encryption should happen entirely on the client.

The encryption implementation should be replaceable.

---

# Address Derivation

Wallet implementations should derive:

- Classic Address
- Public Key

Future support may include:

- X-Address

Address derivation should remain inside the wallet layer.

---

# Signing Flow

```
Component

↓

Composable

↓

Store

↓

Transaction Service

↓

Wallet Manager

↓

Wallet Connector

↓

Signer

↓

Signed Transaction

↓

XRPL Client

↓

XRPL Network
```

Signing should never occur inside components.

---

# Credential Detection Flow

```
User Input

↓

Credential Detector

↓

Credential Type

↓

Wallet Connector

↓

Wallet Instance
```

The UI should never perform credential detection.

---

# Transaction Flow

```
Create Transaction

↓

Autofill

↓

Sign

↓

Submit

↓

Wait for Validation

↓

Update State
```

Each step should remain independent.

---

# Error Model

Wallet errors should be domain specific.

Examples:

- InvalidCredentialError
- WalletLockedError
- WalletNotConnectedError
- UnsupportedCredentialError
- SigningRejectedError
- NetworkMismatchError

Avoid generic exceptions.

---

# Security Rules

Always assume the wallet handles sensitive information.

Rules:

- Never log credentials
- Never expose secrets
- Never cache secrets unnecessarily
- Never transmit secrets
- Always validate credentials
- Always validate network

Security takes priority over convenience.

---

# Extensibility

Adding a new wallet should require:

- A new connector
- Registration in Wallet Manager

Existing UI should not change.

---

# Testing

Wallet implementations should support:

- Unit testing
- Mock connectors
- Mock signing
- Mock network

Wallet logic should be testable independently from Vue.

---

# Review Checklist

Before implementing a wallet feature:

- Supports connector architecture
- No UI knowledge
- No framework dependency
- No plain-text secrets
- Typed interfaces
- Proper error handling
- Secure storage
- Reusable implementation
- Testable

---

# Summary

XRPLPocket uses a connector-based wallet architecture.

Credential detection, wallet management, signing, and storage are separated into independent layers.

The application communicates only with the Wallet Manager.

The Wallet Manager delegates work to wallet connectors.

Secrets remain under the user's control and never leave the client.

This architecture allows new wallet types to be added without changing existing UI or business logic.