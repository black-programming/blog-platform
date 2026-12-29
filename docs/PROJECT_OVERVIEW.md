# BlogSphere — Project Overview

## 1. Vision & Purpose

**BlogSphere** is a modern, full-stack blogging platform designed for writers, readers, and content administrators. It provides a clean, distraction-free publishing experience paired with community engagement features (comments, likes, bookmarks, follows, notifications) and a scalable REST API backend.

## 2. Core Objectives

- Deliver a **maintainable, modular codebase** separating frontend, backend, and database concerns.
- Provide **secure authentication and role-based access control (RBAC)** for standard users and administrators.
- Support **rich content discovery** through categories, tags, search, and author profiles.
- Enable **responsive, accessible UI/UX** with light and dark themes and subtle glassmorphism-inspired surfaces.
- Prepare cleanly for **future third-party integrations** (Cloudinary for media hosting, Nodemailer for transactional emails).

## 3. Target Users & Roles

### `USER` (Standard User)
- Register, log in, log out, and manage personal profile (bio, avatar, social links).
- Create, edit, save as draft, publish, and delete **own** blog posts.
- Browse, search, and filter published posts by category, tag, or author.
- Comment on posts (including nested replies), like posts, bookmark posts for later reading, and follow other authors.
- Receive and manage in-app notifications for relevant activity.

### `ADMIN` (Platform Administrator)
- Includes all `USER` capabilities.
- Manage users (view list, suspend/reactivate, update role where permitted).
- Moderate posts and comments across the platform (unpublish, delete, review reported content).
- Manage taxonomy (create, edit, delete categories and tags).
- Review reported content and oversee platform health via an admin dashboard.

### Guest (Unauthenticated Visitor)
- Browse public landing pages, published blog posts, categories, tags, and public author profiles.
- View public comments.
- Prompted to register or sign in to create content or interact.

## 4. Technology Stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | React.js + Vite (ES6+) | Fast, component-driven SPA |
| Styling | Tailwind CSS | Utility-first styling, light/dark themes |
| Routing | React Router | Client-side navigation & route guards |
| State Management | Context API | Auth state, theme preference, notifications |
| HTTP Client | Axios | Centralized API client with interceptors |
| Icons | Lucide React | Consistent, lightweight UI iconography |
| Backend | Node.js + Express.js | RESTful API server |
| Auth & Security | JWT + bcrypt | Stateless auth tokens & salted password hashing |
| Database | PostgreSQL | Relational data store with strong integrity |
| ORM | Prisma ORM | Type-safe schema, migrations, and query layer |
| Media (Planned) | Cloudinary | Cloud image optimization and storage |
| Email (Planned) | Nodemailer | Password resets & email verification |

## 5. Design Direction

BlogSphere's interface follows these core design guidelines (to be implemented in later phases):
- **Modern editorial aesthetic:** Generous whitespace, strong reading measure, and refined typographic hierarchy.
- **Glassmorphism-inspired UI:** Subtle translucent cards, sticky headers, and modals layered cleanly over soft neutral surfaces.
- **Light & dark themes:** Token-driven color system with accessible contrast in both modes.
- **Responsive layouts:** Mobile-first grids adapting gracefully to tablet, desktop, and widescreen viewports.
- **Consistent navigation:** Clean top navigation for public discovery and structured sidebar layouts for user and admin dashboards.
- **Reusable component system:** Shared primitives in `client/src/components/common/` to avoid duplication.

## 6. Scope Boundaries (Phase 1)

Phase 1 covers **planning, folder scaffolding, environment templates, and documentation only**. Feature implementation (authentication, CRUD APIs, comments, UI pages, dashboards, and external integrations) is intentionally deferred to Phases 2–6. See [DEVELOPMENT_ROADMAP.md](./DEVELOPMENT_ROADMAP.md).
