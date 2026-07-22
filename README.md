# XRPLPocket

> A modern, non-custodial XRPL wallet built with Nuxt 4.

XRPLPocket is an open-source, client-side wallet for the XRP Ledger (XRPL). It is designed with a strong focus on security, modular architecture, reusable components, and AI-assisted development.

Unlike traditional web applications, XRPLPocket does **not** store user credentials on any server. All wallet operations are performed locally in the browser while communicating directly with XRPL RPC/WebSocket nodes.

## Features

### Current (MVP)

- Non-custodial wallet
- Direct communication with XRPL RPC/WebSocket
- Secret Key wallet (Ed25519, secp256k1)
- Xaman wallet integration
- Portfolio dashboard
- Send & Receive XRP
- Transaction history
- Trust Lines
- Responsive UI
- Dark mode

### Planned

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

# Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Nuxt 4 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Icons | Font Awesome |
| State Management | Pinia |
| XRPL SDK | xrpl.js |
| Storage | IndexedDB + Local Storage |
| Package Manager | npm |

---

# Project Structure

```text
.
├── .agents/          # AI documentation
├── .prompts/         # Implementation prompts
├── .github/          # CI/CD workflows & templates
├── app/              # Application source code
├── public/           # Static assets
├── server/           # Server routes (Nuxt)
├── test/             # Test files
├── LICENSE
├── CONTRIBUTING.md
└── README.md
```

---

# Getting Started

## Requirements

- Node.js 22+
- npm
- Git

## Installation

```bash
git clone <repo-url>

cd xrpl-pocket

npm install --legacy-peer-deps
```

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Preview

```bash
npm run preview
```

## Testing

```bash
# Run all tests
npm run test:run

# Run tests in watch mode
npm test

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
npm run lint
npm run lint:fix
```

### Type Checking

```bash
npm run typecheck
```

---

# Documentation

AI documentation lives in `.agents/`:

- `PROJECT.md` — Project overview and entry point
- `SKILLS.md` — AI development rules
- `ARCHITECTURE.md` — Layered architecture
- `COMPONENTS.md` — Component hierarchy and rules
- `DESIGN_SYSTEM.md` — Visual design guidelines
- `CODING_STYLE.md` — TypeScript and Vue conventions
- `STATE_MANAGEMENT.md` — Pinia stores and persistence
- `SERVICES.md` — Business logic architecture
- `WALLET.md` — Wallet architecture
- `ROADMAP.md` — Development roadmap

---

# Contributing

Contributions are welcome. See [`CONTRIBUTING.md`](CONTRIBUTING.md) for guidelines.

---

# Security

XRPLPocket is a **non-custodial wallet**.

The application never stores user credentials on any remote server.

Sensitive information remains on the user's device.

---

# License

[MIT](LICENSE)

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