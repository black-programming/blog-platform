# BlogSphere — Folder Structure

> **Note:** In this workspace, `c:\Users\sakth\blog platform\` serves as the `BlogSphere/` project root directory.

```text
BlogSphere/
├── client/                         # Frontend (React + Vite + Tailwind CSS)
│   ├── .env.example                # Frontend environment variable template
│   └── src/
│       ├── assets/                 # Static images, logos, fonts
│       ├── components/
│       │   ├── common/             # Reusable primitives (Button, Input, Modal, Badge, Avatar)
│       │   ├── layout/             # Navbar, Footer, Sidebar, ThemeToggle
│       │   ├── blog/               # PostCard, PostGrid, Editor, TagList, CategoryFilter
│       │   ├── comments/           # CommentList, CommentItem, CommentForm
│       │   └── dashboard/          # StatsCard, DataTable, SidebarNav
│       ├── pages/
│       │   ├── auth/               # Login, Register, ForgotPassword
│       │   ├── public/             # Home, PostDetail, AuthorProfile, Search
│       │   ├── user/               # Dashboard, MyPosts, PostEditor, Bookmarks, Settings
│       │   └── admin/              # AdminDashboard, ManageUsers, ManagePosts, ManageCategories
│       ├── layouts/                # PublicLayout, DashboardLayout, AuthLayout
│       ├── routes/                 # AppRoutes, ProtectedRoute, AdminRoute
│       ├── context/                # AuthContext, ThemeContext, NotificationContext
│       ├── hooks/                  # Custom hooks (useAuth, useDebounce, usePagination)
│       ├── services/               # Axios instance & domain API modules
│       ├── utils/                  # Formatters, validators, helpers
│       ├── constants/              # Route paths, roles, UI constants
│       ├── styles/                 # Global CSS, Tailwind layers, theme variables
│       ├── App.jsx                 # Root React component (Phase 1 placeholder)
│       └── main.jsx                # React DOM entry point (Phase 1 placeholder)
├── server/                         # Backend (Node.js + Express + Prisma)
│   ├── .env.example                # Backend environment variable template
│   ├── prisma/
│   │   └── migrations/             # Prisma migration history (Phase 3+)
│   ├── uploads/                    # Temporary local dev uploads (gitignored)
│   ├── tests/                      # Unit & integration test suites
│   └── src/
│       ├── config/                 # Env loader, Prisma singleton, CORS, external clients
│       ├── controllers/            # Thin HTTP request/response handlers
│       ├── middleware/             # Auth (JWT), RBAC, error handler, validation, uploads
│       ├── routes/                 # Express REST routers (/api/v1/*)
│       ├── services/               # Business logic & database orchestration
│       ├── validators/             # Request body/param/query schemas
│       ├── utils/                  # JWT, bcrypt, pagination, response & error helpers
│       ├── constants/              # Roles, HTTP statuses, error codes
│       ├── prisma/
│       │   └── schema.prisma       # Prisma schema (Phase 1 placeholder)
│       ├── app.js                  # Express app configuration (Phase 1 placeholder)
│       └── server.js               # HTTP server entry point (Phase 1 placeholder)
├── docs/                           # Project planning & architecture documentation
│   ├── PROJECT_OVERVIEW.md
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── DATABASE_DESIGN.md
│   ├── API_DOCUMENTATION.md
│   ├── DEVELOPMENT_ROADMAP.md
│   └── FOLDER_STRUCTURE.md
├── .gitignore                      # Git exclusion rules
└── README.md                       # Root project overview & links
```

## Directory Guidelines

- Empty placeholder directories contain `.gitkeep` so Git preserves the scaffold until source files are added in later phases.
- `server/uploads/` is ignored by Git (except `.gitkeep`) and is strictly for temporary local development uploads until Cloudinary is integrated.
- `.env` files are never committed; only `.env.example` templates are tracked.
- `client/` and `server/` remain independent with their own `package.json` files (added in Phase 2).
