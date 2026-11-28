# XRPLPocket

> A modern, non-custodial XRPL wallet built with Nuxt 4.

XRPLPocket is an open-source, client-side wallet for the XRP Ledger (XRPL). It is designed with a strong focus on security, modular architecture, reusable components, and accessible UI/UX across desktop and mobile.

Unlike custodial web applications, XRPLPocket **never** stores user private keys or seeds on any remote server. All key derivation, vault encryption, and transaction signing happen locally in the browser while communicating directly with XRPL WebSocket nodes.

---

## Features

### Current

- **Non-Custodial Password Vault:** Encrypts seeds and private keys locally in IndexedDB using **PBKDF2-SHA256 (310,000 iterations) + AES-256-GCM** derived from a user-chosen Vault Password (no raw encryption keys stored in `localStorage`).
- **Wallet Onboarding & Management:**
  - **Create New Wallet** (`Wallet.generate()`) with mandatory seed backup confirmation.
  - **Import Wallet** with automatic format detection for Ed25519 seeds (`sEd...`), Family seeds (`s...`), and 64/66-character hex private keys (`ED...` / `00...`).
  - **Lock / Unlock**, **10-minute inactivity auto-lock**, and password-verified **Backup / Reveal Secret**.
- **Xaman Integration:** Connect and sign transactions with Xaman via Nuxt server proxy routes (`/api/xaman/*`) to avoid browser CORS blocks.
- **Network & Singleton WebSocket Manager:**
  - Single persistent XRPL WebSocket connection shared across pages (no disconnect/reconnect churn on navigation) with in-flight request deduplication and timeouts.
  - Built-in **Mainnet**, **Testnet**, **Devnet**, and persisted **Custom Networks**.
  - One-click **Testnet / Devnet Faucet** funding for unactivated accounts.
- **Portfolio Dashboard:** Live XRP balance, USD / IDR fiat valuation, account activation status, token balances, NFT count, and recent activity.
- **Send & Receive:**
  - Send **XRP and issued IOU tokens** using `client.autofill()` and `submitAndWait()`.
  - Built-in safety checks for self-send prevention, destination tag validation, memo byte limit, and unactivated destination account reserve warnings.
  - Receive page with dynamic `xrpl:` QR code and optional Destination Tag.
- **Transactions:**
  - Partial-payment safe amount display (`meta.delivered_amount`) with clear Sent / Received indicators.
  - In-app **Transaction Detail** view (`/transactions/[id]`) with ledger metadata, raw JSON inspector, and network-aware explorer links.
- **Trust Lines:** Add and remove XRPL trust lines with standard 3-letter codes, auto-encoded non-standard symbols (e.g. `RLUSD` → 40-char hex), official `TrustSetFlags`, and zero-balance removal checks.
- **Responsive UI & Theming:** Desktop top header navigation with quick network badge & lock button, mobile bottom tab bar, and class-based **Light / Dark / System** theme switching (Tailwind CSS v4).

### Planned

- NFT gallery & transfers
- XRPL DEX & AMM
- Escrow & Checks
- Multi-sign & Hardware Wallet support
- PWA & Plugin system

---

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Nuxt 4 (Vue 3.5) |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Icons | Font Awesome 6 |
| State Management | Pinia 3 |
| XRPL SDK | `xrpl` v4 |
| Security & Storage | Web Crypto API (PBKDF2 + AES-GCM), IndexedDB, LocalStorage |
| Testing | Vitest, Vue Test Utils, Happy DOM, Playwright |
| Package Manager | npm |

---

## Project Structure

```text
.
├── .agents/                  # Architecture & AI development docs
├── .github/                  # CI/CD workflows & issue/PR templates
├── app/
│   ├── assets/css/           # Tailwind CSS v4 theme & custom dark variant
│   ├── components/
│   │   ├── base/             # Reusable UI primitives (Button, Input, Modal, Badge, etc.)
│   │   ├── layout/           # AppHeader, BottomNavigation, AppContainer
│   │   ├── scaffold/         # Dashboard widgets (PortfolioCard, QuickActions, etc.)
│   │   └── wallet/           # WalletQrDialog
│   ├── composables/          # useWallet, useNetwork, useAccount, useAutoLock, useTheme, etc.
│   ├── layouts/              # Default responsive layout
│   ├── middleware/           # Client-safe auth route guard
│   ├── pages/                # Dashboard, Wallet, Send, Receive, Transactions, Trust Lines, Settings
│   ├── plugins/              # FontAwesome, wallet restore, settings & network persistence
│   ├── services/             # XRPL client, encryption, IndexedDB, connectors, domain services
│   ├── stores/               # Pinia stores (wallet, network, settings)
│   ├── types/                # Shared TypeScript interfaces
│   └── utils/                # Address/hash/explorer formatting helpers
├── server/
│   └── api/xaman/            # Server proxy endpoints for Xaman Platform API
├── test/                     # Unit, service, store, and component tests
├── nuxt.config.ts            # Nuxt, Vite, Tailwind, and CSP configuration
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## Getting Started

### Requirements

- Node.js 22+
- npm
- Git

### Installation

```bash
git clone <repo-url>
cd xrpl-pocket
npm install
```

### Environment Variables (Optional — for Xaman Server Proxy)

If you use the Xaman connector in production, configure your Xaman Platform API credentials on the server (or enter them in Settings for local development):

```bash
XAMAN_API_KEY=your_xaman_api_key
XAMAN_API_SECRET=your_xaman_api_secret
```

### Development

```bash
npm run dev
```

### Production Build & Preview

```bash
npm run build
npm run preview
```

---

## Quality & Testing

```bash
# Run unit & component tests
npm run test:run

# Run tests in watch mode
npm test

# Type checking
npm run typecheck

# Linting
npm run lint
npm run lint:fix

# Code formatting
npm run format
```

### Test Coverage

| Category | Location | Modules |
|----------|----------|---------|
| Unit | `test/unit/` | `credential-detector` |
| Services | `test/services/` | `account`, `transaction`, `wallet-service` |
| Stores | `test/stores/` | `wallet`, `network`, `settings` |
| Components | `test/components/` | `BaseButton`, `BaseInput`, `BaseCard`, `BaseBadge` |

---

## Security Model

XRPLPocket is a **non-custodial wallet**:

- **Zero Server Key Storage:** Seeds and private keys never leave the user's browser.
- **Password-Derived Vault:** Secrets are encrypted with AES-256-GCM using a key derived via PBKDF2-SHA256 (310,000 iterations, random 16-byte salt, random 12-byte IV) from the user's Vault Password.
- **Memory-Only Unlocked State:** Decrypted keys exist only in memory while unlocked and are cleared on manual lock, page refresh, disconnect, or after 10 minutes of inactivity.
- **XRPL Protocol Safeguards:** Uses `meta.delivered_amount` to prevent partial-payment display spoofing, `client.autofill()` with `LastLedgerSequence` to prevent stale transactions, and strict Content-Security-Policy (CSP) headers.

---

## Documentation

Project architecture and contributor documentation lives in `.agents/`:

1. `.agents/PROJECT.md` — Project overview and entry point
2. `.agents/SKILLS.md` — AI development rules
3. `.agents/ARCHITECTURE.md` — Layered architecture
4. `.agents/COMPONENTS.md` — Component hierarchy and rules
5. `.agents/DESIGN_SYSTEM.md` — Visual design guidelines
6. `.agents/CODING_STYLE.md` — TypeScript and Vue conventions
7. `.agents/STATE_MANAGEMENT.md` — Pinia stores and persistence
8. `.agents/SERVICES.md` — Business logic architecture
9. `.agents/WALLET.md` — Wallet architecture
10. `.agents/ROADMAP.md` — Development roadmap

---

## Contributing

Contributions are welcome. See [`CONTRIBUTING.md`](CONTRIBUTING.md) for guidelines.

## License

[MIT](LICENSE)
