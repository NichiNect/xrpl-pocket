# Roadmap

> Development roadmap for XRPLPocket.

This document defines the planned development phases of XRPLPocket.

The roadmap is organized incrementally to ensure a stable architecture and maintainable codebase.

---

# Development Philosophy

XRPLPocket is developed in small, incremental phases.

Each phase should:

- Be independently testable
- Build upon previous phases
- Avoid unnecessary refactoring
- Maintain architectural consistency

Do not skip phases unless absolutely necessary.

---

# Current Status

| Phase | Status |
|--------|--------|
| Documentation | ✅ Completed |
| Foundation | ✅ Completed |
| Design System | ✅ Completed |
| Layout | ✅ Completed |
| Wallet Core | ✅ Completed |
| Secret Wallet | ✅ Completed |
| Xaman Integration | ✅ Completed |
| Dashboard | ✅ Completed |
| Wallet Features | ✅ Completed |
| Testing & Refactor | ✅ Completed |
| Release Preparation | ✅ Completed |
| Advanced XRPL Features | ⏳ Planned |

---

# Phase 0 — Documentation

Goal:

Establish project documentation and AI development guidelines.

Deliverables:

- README.md
- AI documentation
- Architecture documentation
- Coding standards
- Component guidelines
- Design system
- Development roadmap

Status:

Completed.

---

# Phase 1 — Foundation

Goal:

Prepare the development environment.

Deliverables:

- Nuxt 4
- TypeScript
- Tailwind CSS
- Font Awesome
- Pinia
- ESLint
- Prettier
- Vitest
- Playwright
- Basic project structure

Expected outcome:

A clean and stable development foundation.

---

# Phase 2 — Design System

Goal:

Build reusable UI components.

Deliverables:

- BaseButton
- BaseCard
- BaseInput
- BaseTextarea
- BaseModal
- BaseBottomSheet
- BaseDrawer
- BaseTabs
- BaseBadge
- BaseAvatar
- BaseSpinner
- BaseDivider
- BaseSkeleton
- BaseToast

Expected outcome:

A complete reusable UI foundation.

---

# Phase 3 — Layout

Goal:

Build the application layout.

Deliverables:

- App Header
- Navigation
- Sidebar
- Bottom Navigation
- Layout Containers
- Responsive Layout
- Theme Support

Expected outcome:

Consistent page structure.

---

# Phase 4 — Wallet Core

Goal:

Implement the wallet architecture.

Deliverables:

- Wallet Manager
- Credential Detector
- Wallet Connector Interface
- Secret Connector
- Session Management
- Encryption Layer
- Storage Layer

Expected outcome:

A reusable wallet framework.

---

# Phase 5 — Secret Wallet

Goal:

Support local wallets.

Deliverables:

- Ed25519 Seed
- Family Seed (secp256k1)
- Ed25519 Private Key
- secp256k1 Private Key
- Wallet Import
- Wallet Export
- Session Restore
- Wallet Lock
- Wallet Unlock

Expected outcome:

Fully functional local wallet support.

---

# Phase 6 — Xaman Integration

Goal:

Support Xaman wallets.

Deliverables:

- QR Connection
- Session Restore
- Remote Signing
- Disconnect
- Network Validation

Expected outcome:

Production-ready Xaman integration.

---

# Phase 7 — Dashboard

Goal:

Create the main wallet experience.

Deliverables:

- Portfolio
- XRP Balance
- Token Balance
- NFT Overview
- Recent Transactions
- Quick Actions

Expected outcome:

A usable wallet dashboard.

---

# Phase 8 — Wallet Features

Goal:

Implement essential XRPL functionality.

Deliverables:

- Send XRP
- Receive XRP
- Transaction History
- Trust Lines
- Account Information
- Network Settings

Expected outcome:

Daily-use wallet features.

---

# Phase 9 — XRPL Assets

Goal:

Support XRPL assets.

Deliverables:

- Token List
- Trust Line Management
- NFT Collection
- NFT Details
- NFT Transfer

Expected outcome:

Complete asset management.

---

# Phase 10 — Advanced XRPL Features

Goal:

Support advanced XRPL capabilities.

Deliverables:

- AMM
- DEX
- Escrow
- Checks
- Payment Channels
- Multi-sign

Expected outcome:

Advanced XRPL support.

---

# Phase 11 — Future Expansion

Potential future features:

- Hardware Wallet
- Browser Extension
- WalletConnect
- Push Notifications
- Offline Mode
- PWA
- Plugin System
- Multi-account Management

These features are intentionally deferred until the core wallet is stable.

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

Documentation should always precede implementation.

---

# Definition of Done

A phase is considered complete when:

- Architecture is respected
- Documentation is updated
- Feature is fully implemented
- Tests pass
- No lint errors
- No TypeScript errors
- Code review completed

Partial implementations should not be considered complete.

---

# Long-Term Vision

XRPLPocket aims to become:

- A secure non-custodial wallet
- A modern XRPL reference implementation
- A reusable architecture for XRPL applications
- An AI-friendly open-source project

Success is measured by maintainability, security, and developer experience rather than feature count.

---

# Summary

The roadmap emphasizes incremental development.

Complete each phase before moving to the next.

Maintain consistency across architecture, documentation, implementation, and testing.

A stable foundation is more valuable than rapid feature development.