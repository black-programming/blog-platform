# BlogSphere — Development Roadmap

## Phase 1: Project Planning & Architecture (Complete)
- Define tech stack, three-layer architecture, and security/RBAC principles.
- Create modular `client/`, `server/`, and `docs/` folder structures.
- Add `.gitignore`, `README.md`, and `.env.example` templates.
- Document project overview, architecture, database design, API contract, roadmap, and folder structure.
- Add minimal placeholder entry files (`App.jsx`, `main.jsx`, `app.js`, `server.js`, `schema.prisma`).

## Phase 2: Project Setup & Core Configuration (Next)
- Initialize `package.json` and install dependencies in `client/` (React, Vite, Tailwind CSS, React Router, Axios, Lucide React) and `server/` (Express, Prisma, bcrypt, JWT, CORS, dotenv, validator).
- Configure Vite, Tailwind CSS (with light/dark theme tokens), ESLint, and Prettier.
- Set up Express app middleware, health endpoint (`/api/v1/health`), centralized error handler, and Axios client instance.
- Set up base frontend routing shell and theme provider.

## Phase 3: Database Implementation & Authentication
- Implement full Prisma models, enums, relations, and indexes from `DATABASE_DESIGN.md`.
- Run initial PostgreSQL migration and create seed script (admin user + sample categories).
- Implement user registration, login, logout, password hashing (`bcrypt`), JWT middleware, and RBAC guards.
- Build frontend auth pages (Sign In, Register) and `AuthContext` with protected routes.

## Phase 4: Core Blogging Features (CRUD & Discovery)
- Implement backend APIs for Posts, Categories, and Tags (create, edit, publish/draft, delete, search, filter, paginate).
- Build public home/feed page, post detail reader view, category/tag filters, and author profile pages.
- Build user dashboard and rich post editor with draft management.
- Implement local dev image upload abstraction (`server/uploads/`).

## Phase 5: Social Engagement & Admin Panel
- Implement Comments (nested replies), Likes, Bookmarks, Follows, and in-app Notifications.
- Build Admin Dashboard for user management, post/comment moderation, and category management.
- Implement reported content workflow.

## Phase 6: Third-Party Integrations, Testing & Deployment
- Integrate **Cloudinary** for production image storage and **Nodemailer** for email verification / password resets.
- Write unit and integration tests in `server/tests/` and frontend smoke tests.
- Conduct security audit, performance tuning, accessibility review, and production deployment setup.
