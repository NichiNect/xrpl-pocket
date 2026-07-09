# Design System

> UI and visual design guidelines for XRPLPocket.

This document defines the visual language used throughout XRPLPocket.

The goal is to provide a consistent, accessible, and reusable design system that scales with the project.

---

# Design Principles

Every UI should follow these principles.

- Clean
- Modern
- Minimal
- Consistent
- Accessible
- Mobile-first
- Responsive

Avoid unnecessary visual complexity.

---

# Design Tokens

The application should rely on design tokens instead of hardcoded values.

Examples:

- primary
- secondary
- success
- warning
- danger
- surface
- background
- border
- text-primary
- text-secondary

Components should never hardcode colors.

---

# Color Roles

Use colors by semantic meaning.

| Role | Purpose |
|------|----------|
| Primary | Primary actions |
| Secondary | Secondary actions |
| Success | Success state |
| Warning | Warning state |
| Danger | Error or destructive action |
| Info | Informational content |
| Background | Application background |
| Surface | Cards, modals, sheets |
| Border | Dividers and borders |
| Text Primary | Main content |
| Text Secondary | Supporting content |

Always prefer semantic colors.

---

# Typography

Typography should establish a clear visual hierarchy.

Recommended hierarchy:

```
Display

Heading

Title

Subtitle

Body

Caption

Label
```

Text should remain readable across all screen sizes.

---

# Font Weight

Recommended weights:

| Usage | Weight |
|---------|---------|
| Display | Bold |
| Heading | Bold |
| Title | Semi Bold |
| Subtitle | Medium |
| Body | Regular |
| Caption | Regular |

Avoid excessive font weight variations.

---

# Spacing

Use consistent spacing throughout the application.

Spacing should follow a fixed scale.

Example:

```
xs

sm

md

lg

xl

2xl

3xl
```

Avoid arbitrary spacing values.

---

# Border Radius

Corner radius should also follow a consistent scale.

Example:

```
none

sm

md

lg

xl

full
```

Use larger radius for modern UI while maintaining consistency.

---

# Shadows

Use elevation intentionally.

Recommended levels:

```
none

sm

md

lg

xl
```

Avoid excessive shadows.

---

# Borders

Borders should remain subtle.

Prefer borders over heavy shadows for content separation.

---

# Icons

Use Font Awesome exclusively.

Guidelines:

- Consistent size
- Consistent stroke weight
- Consistent alignment

Avoid mixing multiple icon libraries.

---

# Buttons

Buttons should follow consistent variants.

Recommended variants:

- Primary
- Secondary
- Outline
- Ghost
- Danger

Recommended sizes:

- Small
- Medium
- Large

Buttons should support:

- Disabled
- Loading
- Icon
- Icon Only

---

# Cards

Cards are primary content containers.

Cards should support:

- Header
- Body
- Footer
- Actions

Avoid deeply nested cards.

---

# Inputs

Inputs should have consistent behavior.

Support:

- Label
- Placeholder
- Helper Text
- Error Message
- Disabled State
- Readonly State

Validation feedback should remain consistent.

---

# Modal

Modals are used for focused interactions.

Use modals only when users must complete or confirm an action.

Avoid placing large workflows inside modals.

---

# Bottom Sheet

Bottom sheets are preferred on mobile devices.

Use for:

- Action selection
- Wallet selection
- Filters
- Menus

Avoid replacing every modal with a bottom sheet.

Choose the appropriate component based on the interaction.

---

# Dialog

Dialogs should be reserved for confirmation.

Examples:

- Delete
- Logout
- Disconnect Wallet
- Remove Account

Dialogs should remain concise.

---

# Navigation

Navigation should remain predictable.

Primary navigation should be accessible from every page.

Avoid deep navigation hierarchies.

---

# Lists

Lists should support:

- Empty State
- Loading State
- Error State

Large datasets should support pagination or lazy loading.

---

# Tables

Use tables only when necessary.

On mobile devices, prefer cards over tables.

---

# Loading

Loading indicators should communicate progress clearly.

Prefer skeleton loading for content.

Use spinners for short operations.

Avoid blocking the entire UI unless necessary.

---

# Empty State

Every collection view should provide an empty state.

Empty states should include:

- Illustration or icon
- Title
- Description
- Optional action

---

# Error State

Error states should be understandable.

Avoid exposing technical messages.

Provide actionable guidance whenever possible.

---

# Toast

Use toast notifications for non-blocking feedback.

Examples:

- Transaction submitted
- Wallet connected
- Copied to clipboard

Avoid using toast for critical confirmations.

---

# Accessibility

Every component should support:

- Keyboard navigation
- Visible focus state
- Semantic HTML
- Screen readers
- Sufficient color contrast

Accessibility is part of the design system.

---

# Responsive Design

The project follows a mobile-first approach.

Design order:

```
Mobile

↓

Tablet

↓

Desktop
```

Components should adapt naturally across screen sizes.

---

# Motion

Animations should be subtle.

Use motion to communicate:

- State changes
- Navigation
- Feedback

Avoid decorative animations.

---

# Consistency

Before creating a new visual pattern, ask:

- Does this already exist?
- Can an existing component be reused?
- Does it follow the design system?

Consistency is more valuable than uniqueness.

---

# Review Checklist

Before implementing UI:

- Uses design tokens
- Mobile-first
- Responsive
- Accessible
- Uses Tailwind CSS
- Uses Font Awesome
- Consistent spacing
- Consistent typography
- Consistent button styles
- Consistent card styles
- Supports loading
- Supports empty state
- Supports error state

---

# Summary

The XRPLPocket design system is built around:

- Simplicity
- Consistency
- Reusability
- Accessibility
- Responsive design

Every UI element should reinforce these principles.

The design system exists to reduce visual inconsistency and improve long-term maintainability.