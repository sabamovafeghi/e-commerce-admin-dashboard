# E-Commerce Admin Dashboard

A polished React + Vite admin panel for a modern commerce operation.  
This project is built as a front-end showcase: it combines dashboard analytics, catalog management, order operations, accounting workflows, content editing, team access control, localization, theming, and profile customization in a single cohesive interface.

## Overview

The application simulates a full internal commerce back office with:

- role-based routing and protected pages
- global theme, palette, language, and currency preferences
- dashboard analytics and chart-driven reporting
- product, order, customer, inventory, discount, review, and refund management
- accounting and refund reconciliation workflows
- content and SEO editing tools
- team access management with avatar uploads and pixel-avatar generation
- responsive layout behavior for desktop and mobile

The project currently uses a local mock API/data layer for all resources. It is structured so the UI and state patterns can later be connected to a real backend.

## Stack

- React 19
- Vite
- React Router
- Tailwind CSS v4
- Recharts
- Lucide React

## Getting Started

### Prerequisites

- Node.js `20.19+` or `22.12+` is recommended by Vite
- npm or pnpm

The project currently builds on Node `21.7.3`, but Vite shows a version warning.

### Install

```bash
npm install
```

or

```bash
pnpm install
```

### Run locally

```bash
npm run dev
```

or

```bash
pnpm dev
```

### Production build

```bash
npm run build
```

or

```bash
pnpm build
```

### Preview the production build

```bash
npm run preview
```

or

```bash
pnpm preview
```

## Project Structure

```text
src/
  components/        Reusable UI primitives and shared app components
  hooks/             Shared resource/data hooks
  locales/           Translation dictionaries
  pages/             Route-level pages
  App.jsx            Route tree and lazy page loading
  auth.jsx           Auth/session context
  avatarGenerator.js Local pixel-avatar generator
  data.js            Seeded mock data
  i18n.jsx           Language and direction context
  mockApi.js         In-memory/local persistence API abstraction
  notifications.jsx  Toast/notification provider
  preferences.jsx    Currency preferences and formatting logic
  routes.js          Route titles and subtitles
  styles.css         Global visual system and base styles
  theme.jsx          Theme and accent palette provider
```

## Application Architecture

The app is composed around a small set of top-level providers in [`src/main.jsx`](./src/main.jsx):

- `I18nProvider`
- `PreferencesProvider`
- `ThemeProvider`
- `AuthProvider`
- `NotificationsProvider`
- `BrowserRouter`

These providers make the following systems available globally:

- locale and text direction (`ltr` / `rtl`)
- selected currency and formatting behavior
- theme mode and accent palette
- authenticated user session
- toast notifications

Routing is defined in [`src/App.jsx`](./src/App.jsx) and uses:

- lazy-loaded pages
- a shared shell layout
- role-based access guards

## Core Features

### 1. Dashboard

- summary KPI cards
- revenue area chart
- category mix chart
- top products list
- operational notes

### 2. Commerce Operations

- products
- orders
- customers
- reviews
- categories
- inventory
- inventory transfers
- discounts
- campaign management

### 3. Refunds and Claims

- refund tracking
- refund status analysis
- escalated claims workflow

### 4. Accounting

- ledger management
- deposits and prepaid balance tracking
- refund reconciliation
- discount exposure monitoring
- CSV export flow

### 5. Content and SEO

- content registry
- SEO/content editor modal
- metadata controls
- media editing inputs
- pre-publish review tools

### 6. Team Access

- role and access-level management
- status management
- profile images
- generated pixel-art avatars

### 7. UI Personalization

- dark / light / system theme
- accent color palette switching
- multi-language support
- RTL support for Arabic and Persian
- currency switching

## Authentication Model

Authentication is mock-based and reads from the seeded `users` collection in [`src/data.js`](./src/data.js).

Demo accounts currently include roles such as:

- admin
- manager
- seller
- support
- accountant
- content editor

Example seeded credentials:

- `admin@commerceiq.dev` / `admin123`
- `ops@commerceiq.dev` / `ops123`
- `support@commerceiq.dev` / `support123`
- `accounting@commerceiq.dev` / `account123`
- `content@commerceiq.dev` / `content123`
- `seller@commerceiq.dev` / `seller123`

These are for demo/development use only.

## Data Layer

The app uses [`src/mockApi.js`](./src/mockApi.js) plus seeded data from [`src/data.js`](./src/data.js).

Current behavior:

- resources are loaded locally
- edits are persisted in browser storage through the mock layer
- no external backend is required to use the interface

This makes the project suitable for:

- UI prototyping
- front-end portfolio presentation
- interaction and state-management demos
- later migration to a real API

## Internationalization and RTL

Language dictionaries live in [`src/locales`](./src/locales).

Supported locales currently include:

- English
- Chinese
- Arabic
- Persian
- Spanish
- French

The `i18n` layer also controls:

- document language
- document direction
- RTL-aware layout behavior in shared UI components

Arabic and Persian typography are supported with dedicated Google Fonts configured in [`src/styles.css`](./src/styles.css).

## Currency System

Currency preference is managed in [`src/preferences.jsx`](./src/preferences.jsx).

Current behavior:

- one selected currency is applied across the visible UI
- seeded base money values are formatted through the shared preference layer
- static conversion rates are used
- this is not live market data

Supported currencies currently include:

- USD
- EUR
- CNY
- AED
- SAR
- IRR

## Theming and Layout Controls

Theme and palette behavior is managed through [`src/theme.jsx`](./src/theme.jsx) and surfaced in the app-wide layout settings control:

- theme mode switching
- palette switching
- language switching

The layout settings rail is implemented in [`src/components/LayoutSetting.jsx`](./src/components/LayoutSetting.jsx).

## Design Notes

This project intentionally aims beyond a basic CRUD admin template. The UI includes:

- custom glass and panel surfaces
- dynamic accent palette styling
- custom select menus
- custom global scrollbar styling
- responsive dashboard and data views
- app-wide quick search
- avatar generation

## Reusable UI Components

Notable shared components include:

- [`src/components/Card.jsx`](./src/components/Card.jsx)
- [`src/components/DataTable.jsx`](./src/components/DataTable.jsx)
- [`src/components/SelectMenu.jsx`](./src/components/SelectMenu.jsx)
- [`src/components/Charts.jsx`](./src/components/Charts.jsx)
- [`src/components/EntityModal.jsx`](./src/components/EntityModal.jsx)
- [`src/components/ProductModal.jsx`](./src/components/ProductModal.jsx)
- [`src/components/ContentEditorModal.jsx`](./src/components/ContentEditorModal.jsx)
- [`src/components/QuickSearch.jsx`](./src/components/QuickSearch.jsx)
- [`src/components/Header.jsx`](./src/components/Header.jsx)
- [`src/components/Sidebar.jsx`](./src/components/Sidebar.jsx)

## Responsive Behavior

The app is designed to work across desktop and mobile sizes with:

- adaptive shell spacing
- mobile header behavior
- responsive tables and cards
- mobile-aware layout settings rail
- modal sizing constraints
- RTL-aware interface behavior

## Current Limitations

- the project uses mock/local data rather than a real backend
- currency conversion is static, not live
- authentication is seeded and demo-only
- rich-text editing uses browser `execCommand`, which is acceptable for a demo but not ideal for long-term production editor architecture

## Suggested Next Steps

If this project is extended further, the most valuable improvements would be:

1. Replace the mock API with a real backend or typed API client.
2. Add live exchange-rate fetching and caching.
3. Introduce stronger validation and error handling for forms.
4. Add test coverage for provider logic, routing guards, and formatters.
5. Replace `execCommand` editing with a modern editor framework.
6. Add image storage/upload handling beyond local data URLs.

## Why This Project Works Well as a Portfolio Piece

This codebase demonstrates practical front-end engineering across:

- routing and access control
- design systems and global styling
- reusable component architecture
- dashboard data presentation
- localization and RTL handling
- stateful admin workflows
- theming and preferences
- responsive UI implementation

It is not just a page mockup. It is a working front-end system with multiple interconnected admin modules and shared platform behavior.
