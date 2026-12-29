# BlogSphere — Database Design

> **Status:** Phase 3 Prisma schema implemented at [`server/src/prisma/schema.prisma`](../server/src/prisma/schema.prisma).  
> **Provider:** PostgreSQL (compatible with local PostgreSQL `blogsphere_db` and Supabase PostgreSQL).

## 1. ER Diagram (Mermaid)

```mermaid
erDiagram
    User ||--o{ Post : authors
    User ||--o{ Comment : writes
    User ||--o{ Like : gives
    User ||--o{ Bookmark : saves
    User ||--o{ Follow : follower
    User ||--o{ Follow : following
    User ||--o{ Notification : receives
    User ||--o{ Notification : triggers

    Post ||--o{ PostCategory : categorized_in
    Category ||--o{ PostCategory : contains
    Post ||--o{ PostTag : tagged_with
    Tag ||--o{ PostTag : applied_to
    Post ||--o{ Comment : has
    Post ||--o{ Like : receives
    Post ||--o{ Bookmark : saved_in

    Comment ||--o{ Comment : replies

    User {
        uuid id PK
        string name
        string username UK
        string email UK
        string password
        string avatar
        string avatarPublicId
        text bio
        string website
        string location
        json socialLinks
        Role role
        boolean isVerified
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    Post {
        uuid id PK
        string title
        string slug UK
        string excerpt
        text content
        string coverImage
        PostStatus status
        boolean isFeatured
        int viewsCount
        int readingTime
        datetime publishedAt
        uuid authorId FK
        datetime createdAt
        datetime updatedAt
    }

    Category {
        uuid id PK
        string name UK
        string slug UK
        string description
        datetime createdAt
        datetime updatedAt
    }

    Tag {
        uuid id PK
        string name UK
        string slug UK
        datetime createdAt
    }

    PostCategory {
        uuid postId PK, FK
        uuid categoryId PK, FK
        datetime assignedAt
    }

    PostTag {
        uuid postId PK, FK
        uuid tagId PK, FK
        datetime assignedAt
    }

    Comment {
        uuid id PK
        text content
        uuid postId FK
        uuid authorId FK
        uuid parentId FK
        CommentStatus status
        boolean isEdited
        datetime createdAt
        datetime updatedAt
    }

    Like {
        uuid id PK
        uuid userId FK
        uuid postId FK
        datetime createdAt
    }

    Bookmark {
        uuid id PK
        uuid userId FK
        uuid postId FK
        datetime createdAt
    }

    Follow {
        uuid id PK
        uuid followerId FK
        uuid followingId FK
        datetime createdAt
    }

    Notification {
        uuid id PK
        uuid recipientId FK
        uuid actorId FK
        NotificationType type
        string message
        boolean isRead
        datetime createdAt
    }
```

## 2. Enums

- **`Role`**: `USER`, `ADMIN`
- **`PostStatus`**: `DRAFT`, `PUBLISHED`
- **`NotificationType`**: `COMMENT`, `REPLY`, `LIKE`, `BOOKMARK`, `FOLLOW`, `SYSTEM`

## 3. Entity Constraints & Indexes

| Model / Table | Primary Key | Unique Constraints | Foreign Keys (Cascade Rules) | Indexes |
|---|---|---|---|---|
| `User` (`users`) | `id` (UUID) | `username`, `email` | — | `email`, `username`, `role` |
| `Post` (`posts`) | `id` (UUID) | `slug` | `authorId → User.id` (`Cascade`) | `slug`, `authorId`, `(status, publishedAt DESC)` |
| `Category` (`categories`) | `id` (UUID) | `name`, `slug` | — | `slug` |
| `Tag` (`tags`) | `id` (UUID) | `name`, `slug` | — | `slug` |
| `PostCategory` (`post_categories`) | `(postId, categoryId)` | PK composite | `postId → Post.id` (`Cascade`), `categoryId → Category.id` (`Cascade`) | `categoryId` |
| `PostTag` (`post_tags`) | `(postId, tagId)` | PK composite | `postId → Post.id` (`Cascade`), `tagId → Tag.id` (`Cascade`) | `tagId` |
| `Comment` (`comments`) | `id` (UUID) | — | `postId → Post.id` (`Cascade`), `authorId → User.id` (`Cascade`), `parentId → Comment.id` (`Cascade`) | `(postId, createdAt)`, `authorId`, `parentId` |
| `Like` (`likes`) | `id` (UUID) | `(userId, postId)` | `userId → User.id` (`Cascade`), `postId → Post.id` (`Cascade`) | `postId` |
| `Bookmark` (`bookmarks`) | `id` (UUID) | `(userId, postId)` | `userId → User.id` (`Cascade`), `postId → Post.id` (`Cascade`) | `(userId, createdAt DESC)` |
| `Follow` (`follows`) | `id` (UUID) | `(followerId, followingId)` | `followerId → User.id` (`Cascade`), `followingId → User.id` (`Cascade`) | `followingId` |
| `Notification` (`notifications`) | `id` (UUID) | — | `recipientId → User.id` (`Cascade`), `actorId → User.id` (`SetNull`) | `(recipientId, isRead, createdAt DESC)` |

## 5. Authentication & Session Models (Phase 4)

Migration: `20261229140402_add_auth_system`

| Model / Table | Primary Key | Unique Constraints | Foreign Keys | Key Fields & Indexes |
|---|---|---|---|---|
| `Session` (`sessions`) | `id` (UUID) | `refreshTokenHash` | `userId → User.id` (`Cascade`) | `userAgent`, `ipAddress`, `expiresAt`, `revokedAt`, `createdAt`; indexes on `userId`, `expiresAt` |
| `EmailVerificationToken` (`email_verification_tokens`) | `id` (UUID) | `tokenHash` | `userId → User.id` (`Cascade`) | `expiresAt`, `usedAt`, `createdAt`; indexes on `userId`, `expiresAt` |
| `PasswordResetToken` (`password_reset_tokens`) | `id` (UUID) | `tokenHash` | `userId → User.id` (`Cascade`) | `expiresAt`, `usedAt`, `createdAt`; indexes on `userId`, `expiresAt` |

- **Security:** Only SHA-256 hashes of verification, reset, and refresh tokens are stored in PostgreSQL; raw tokens are never persisted or logged.
## 6. Media Library Model (Phase 7)

Migration: `20261229144451_add_media_library`

| Model / Table | Primary Key | Unique Constraints | Foreign Keys | Key Fields & Indexes |
|---|---|---|---|---|
| `Media` (`media`) | `id` (UUID) | `publicId` | `userId → User.id` (`Cascade`) | `filename`, `url`, `mimeType`, `size`, `width`, `height`, `altText`, `createdAt`; indexes on `(userId, createdAt DESC)`, `mimeType` |

- Binary image data is **never** stored in PostgreSQL; only Cloudinary metadata and `secure_url` are persisted.

## 7. Admin Moderation, Audit & Settings Models (Phase 13)

Migration: `add_admin_moderation_system`

| Model / Table | Primary Key | Unique Constraints | Foreign Keys | Key Fields & Indexes |
|---|---|---|---|---|
| `Report` (`reports`) | `id` (UUID) | — | `reporterId → User.id` (`Cascade`), `reviewedById → User.id` (`SetNull`) | `targetType` (`POST`\|`COMMENT`), `targetId`, `reason`, `description`, `status` (`PENDING`\|`UNDER_REVIEW`\|`RESOLVED`\|`DISMISSED`), `moderationNotes`, `reviewedAt`, `createdAt`; indexes on `(status, createdAt DESC)`, `(targetType, targetId)`, `reporterId` |
| `AdminAuditLog` (`admin_audit_logs`) | `id` (UUID) | — | `adminId → User.id` (`SetNull`) | `action`, `targetType`, `targetId`, `details` (JSON), `createdAt`; indexes on `(createdAt DESC)`, `adminId`, `action` |
| `PlatformSetting` (`platform_settings`) | `key` (String) | PK `key` | — | `value` (JSON), `updatedAt` |
