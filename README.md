# XRPLPocket

> A modern, non-custodial XRPL wallet built with Nuxt 4.

XRPLPocket is an open-source, client-side wallet for the XRP Ledger (XRPL). It is designed with a strong focus on security, modular architecture, reusable components, and AI-assisted development.

Unlike traditional web applications, XRPLPocket does **not** store user credentials on any server. All wallet operations are performed locally in the browser while communicating directly with XRPL RPC/WebSocket nodes.

## ✨ Features

### Current Goals (MVP)

- Non-custodial wallet
- Direct communication with XRPL RPC/WebSocket
- Secret Key wallet
- Xaman wallet integration
- Portfolio dashboard
- Send & Receive XRP
- Transaction history
- Trust Lines
- Responsive UI
- Dark mode
- Progressive enhancement

### Planned Features

- NFT support
- XRPL DEX
- AMM
- Escrow
- Checks
- Multi-sign
- Hardware Wallet support
- PWA
- Plugin system

---

# Philosophy

XRPLPocket follows several core principles:

- Client-side first
- Security by design
- Modular architecture
- Reusable components
- AI-friendly development
- Type-safe implementation
- Mobile-first UI
- Open-source mindset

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
| Storage | IndexedDB + Local Storage |
| Package Manager | yarn |

---

# Project Structure

```text
.
├── .agents/
├── .prompts/
├── app/
├── public/
├── server/
├── README.md
└── package.json
```

Detailed project documentation can be found inside the `.agents` directory.

---

# Getting Started

## Requirements

- Node.js 22+
- yarn
- Git

## Installation

```bash
git clone https://github.com/<your-org>/xrpl-pocket.git

cd xrpl-pocket

yarn install
```

## Development

```bash
yarn dev
```

## Build

```bash
yarn build
```

## Preview

```bash
yarn preview
```

## Testing

```bash
# Run all tests
yarn test:run

# Run tests in watch mode
yarn test

# Run with coverage
npx vitest run --coverage
```

### Test Structure

| Category | Location | Tests |
|----------|----------|-------|
| Unit | `test/unit/` | credential-detector, encryption |
| Services | `test/services/` | account, transaction, wallet-service |
| Stores | `test/stores/` | wallet, network, settings |
| Components | `test/components/` | BaseButton, BaseInput, BaseCard, BaseBadge |

### Linting

```bash
yarn lint
yarn lint:fix
```

### Type Checking

```bash
yarn typecheck
```

---

# Documentation

Project documentation is separated into two categories.

## For Developers

- README.md

## For AI Agents

```
.agents/
```

Contains project architecture, coding standards, development workflow, and implementation guidelines.

---

# AI-Assisted Development

XRPLPocket is designed to work seamlessly with AI coding assistants.

The repository includes:

```
.agents/
```

Project knowledge and development rules.

```
.prompts/
```

Step-by-step implementation prompts.

This structure enables even lightweight AI models to understand the project consistently.

---

# Development Workflow

Every new feature should follow this workflow:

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

Documentation should always be updated before implementation.

---

# Design Principles

- Reusable components first
- Composition over inheritance
- Business logic outside Vue components
- Strict TypeScript
- No duplicated code
- Mobile-first design
- Accessibility whenever possible

---

# Security

XRPLPocket is a **non-custodial wallet**.

The application never stores user credentials on any remote server.

Sensitive information remains on the user's device.

---

# Contributing

Contributions are welcome.

Before creating a Pull Request, please read:

- README.md
- `.agents/PROJECT.md`
- `.agents/SKILLS.md`

More contribution guidelines will be available in `CONTRIBUTING.md`.

---

# Roadmap

Current development focuses on the following milestones:

- Foundation
- Design System
- Wallet Core
- Secret Wallet
- Xaman Integration
- Dashboard
- Wallet Features
- Advanced XRPL Features

See `.agents/ROADMAP.md` for detailed planning.

---

# License

This project is released under the MIT License.

---

# Acknowledgements

Built on top of the XRP Ledger ecosystem.

Special thanks to the open-source community and everyone contributing to XRPL.

---

## Read Next

If you are an AI agent or a contributor, continue reading in the following order:

1. `.agents/PROJECT.md`
2. `.agents/SKILLS.md`
3. `.agents/ARCHITECTURE.md`
4. `.agents/COMPONENTS.md`
5. `.agents/DESIGN_SYSTEM.md`
6. `.agents/CODING_STYLE.md`
7. `.agents/STATE_MANAGEMENT.md`
8. `.agents/SERVICES.md`
9. `.agents/WALLET.md`
10. `.agents/ROADMAP.md`