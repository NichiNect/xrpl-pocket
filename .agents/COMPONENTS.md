# Components

> Component architecture and development guidelines.

This document defines how UI components should be organized, structured, and reused throughout XRPLPocket.

Every component must belong to exactly one category.

---

# Component Hierarchy

XRPLPocket uses a layered component architecture.

```
Pages
    │
    ▼
Scaffold Components
    │
    ▼
Feature Components
    │
    ▼
Base Components
```

Each layer has a single responsibility.

---

# Component Categories

There are three primary component categories.

- Base Components
- Feature Components
- Scaffold Components

Pages compose scaffold components and should remain lightweight.

---

# Base Components

Directory:

```
components/base/
```

Base components are generic UI building blocks.

They must not contain any business logic.

They must not know anything about:

- Wallets
- XRPL
- Tokens
- NFTs
- Transactions
- Networks

Examples:

```
Button.vue
Card.vue
Input.vue
Textarea.vue
Modal.vue
BottomSheet.vue
Drawer.vue
Badge.vue
Avatar.vue
Tabs.vue
Spinner.vue
Divider.vue
Skeleton.vue
Empty.vue
```

Responsibilities:

- Rendering
- Styling
- Accessibility
- Generic interaction

Base components should be reusable across any project.

---

# Feature Components

Directory example:

```
components/wallet/
components/token/
components/transaction/
components/nft/
components/account/
```

Feature components represent application-specific UI.

Examples:

```
WalletCard.vue

TokenItem.vue

TransactionItem.vue

NFTCard.vue

BalanceCard.vue
```

Responsibilities:

- Display application data
- Compose base components
- Emit events

Feature components should remain presentation-focused.

Business logic belongs in composables or services.

---

# Scaffold Components

Directory:

```
components/scaffold/
```

Scaffold components assemble complete page sections.

Example:

```
components/scaffold/dashboard/

Header.vue

Portfolio.vue

Assets.vue

RecentTransactions.vue

QuickActions.vue
```

Responsibilities:

- Organize page layout
- Compose feature components
- Connect page sections

Scaffold components should not contain business logic.

---

# Pages

Directory:

```
pages/
```

Pages are application entry points.

Responsibilities:

- Route entry
- Compose scaffold components
- Handle page metadata

Pages should remain as small as possible.

A page should primarily describe layout rather than implementation.

---

# Component Responsibilities

| Category | Responsibility |
|------------|----------------|
| Base | Generic UI |
| Feature | Domain-specific UI |
| Scaffold | Page composition |
| Page | Route entry |

---

# Component Dependencies

Allowed dependency flow:

```
Page

↓

Scaffold

↓

Feature

↓

Base
```

Never reverse this direction.

Example:

✅ Allowed

```
WalletCard

↓

BaseCard
```

❌ Not Allowed

```
BaseCard

↓

WalletCard
```

---

# Business Logic

Business logic should never exist inside components.

Avoid:

- RPC calls
- Storage access
- Wallet operations

Components should receive prepared data.

---

# Props

Props should be:

- Explicit
- Typed
- Minimal

Avoid passing unnecessary data.

Prefer:

```
<TransactionItem
    :transaction="transaction"
/>
```

instead of passing many unrelated props.

---

# Emits

Emit only user interactions.

Examples:

```
click

submit

close

select

remove
```

Do not emit business operations.

---

# Slots

Prefer slots for flexible layouts.

Examples:

- Header
- Footer
- Actions
- Icon
- Empty State

Avoid creating many boolean props for layout customization.

---

# Styling

Use Tailwind CSS.

Avoid:

- Inline styles
- Hardcoded spacing
- Hardcoded colors

Use the design system consistently.

---

# Icons

Use Font Awesome.

Avoid mixing multiple icon libraries.

Icons should remain visually consistent throughout the application.

---

# Naming

Component names should be descriptive.

Examples:

```
BaseButton

BaseCard

WalletCard

TransactionItem

DashboardBalance
```

Avoid abbreviations.

---

# File Naming

Use PascalCase.

Examples:

```
BaseButton.vue

WalletCard.vue

TransactionHistory.vue
```

Avoid:

```
button.vue

wallet-card.vue

transaction_history.vue
```

---

# Component Size

Keep components focused.

If a component becomes difficult to understand, split it into smaller components.

Avoid large components with multiple responsibilities.

---

# Reusability

Before creating a new component, ask:

- Can an existing component be reused?
- Can an existing component be extended?
- Can this become a base component?

Avoid duplicate implementations.

---

# Composition

Prefer composition.

Example:

```
BaseCard

↓

WalletCard

↓

DashboardWallet
```

Avoid copying templates between components.

---

# State

Components should own only local UI state.

Examples:

- Dropdown visibility
- Modal visibility
- Selected tab

Application state belongs to Pinia.

---

# Accessibility

Components should support:

- Keyboard navigation
- Proper semantic HTML
- ARIA attributes where appropriate
- Focus management

Accessibility should not be an afterthought.

---

# Responsive Design

Components should be mobile-first.

Every reusable component should work on:

- Mobile
- Tablet
- Desktop

Avoid desktop-only layouts.

---

# Loading State

Components should support loading when appropriate.

Prefer dedicated loading states over hiding content.

---

# Empty State

Components displaying collections should support empty states.

Avoid rendering blank sections.

---

# Error State

Components should display friendly error messages.

Do not expose technical implementation details to users.

---

# Testing

Reusable components should be easy to test.

Avoid hidden dependencies.

Keep component APIs predictable.

---

# Review Checklist

Before creating a new component, verify:

- Correct category
- Single responsibility
- Reusable
- Typed props
- Typed emits
- Mobile-first
- Accessible
- No business logic
- Uses base components where appropriate
- No duplicated implementation

---

# Summary

XRPLPocket components follow a layered architecture.

```
Page

↓

Scaffold

↓

Feature

↓

Base
```

Each component should have one responsibility.

Business logic belongs outside the UI.

Reusable components are always preferred over duplication.

Consistency is more important than cleverness.