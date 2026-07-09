// Company Connect — Prisma schema.
// This is the ORM layer over the canonical PostgreSQL schema. Model/column names
// map to the existing snake_case tables via @@map/@map, so Prisma and the SQL stay
// in sync. The schema grows one feature at a time (matching the endpoints).
//
// Sync options:
//   - Fresh DB:      npx prisma migrate dev     (Prisma generates the tables)
//   - Existing SQL:  apply company_connect_schema.sql, then npx prisma db pull

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum ContentStatus {
  draft
  in_review
  approved
  scheduled
  published
  archived

  @@map("content_status")
}

enum ArticleKind {
  magazine
  story
  knowledge

  @@map("article_kind")
}

model Organization {
  id        String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  name      String
  slug      String   @unique
  /// Email domain used to auto-provision employees on first sign-in ("acme.com").
  domain    String?  @unique
  plan      String   @default("trial")
  status    String   @default("active")
  timezone  String   @default("UTC")
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  users    User[]
  issues   Issue[]
  outbox   OutboxJob[]
  articles Article[]
  blocks   Block[]
  media    MediaAsset[]
  audit    AuditLog[]

  @@map("organizations")
}

model User {
  id             String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId String    @map("organization_id") @db.Uuid
  email          String    @unique
  /// Auth.js writes this; also our "name" field.
  name           String?
  emailVerified  DateTime? @map("email_verified") @db.Timestamptz(6)
  image          String?
  /// owner | publisher | editor | contributor | analyst | reader
  role           String    @default("reader")
  status         String    @default("active")
  createdAt      DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt      DateTime  @updatedAt @map("updated_at") @db.Timestamptz(6)

  organization    Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  createdIssues   Issue[]      @relation("IssueCreatedBy")
  authoredArticle Article[]    @relation("ArticleAuthor")
  auditLogs       AuditLog[]
  accounts        Account[]
  sessions        Session[]

  @@index([organizationId])
  @@map("users")
}

/// ---- Auth.js (NextAuth) adapter tables ----
/// Required so magic-link sign-in can store and verify one-time tokens.
model Account {
  id                String  @id @default(cuid())
  userId            String  @map("user_id") @db.Uuid
  type              String
  provider          String
  providerAccountId String  @map("provider_account_id")
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique @map("session_token")
  userId       String   @map("user_id") @db.Uuid
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("sessions")
}

/// The magic-link token store: a hashed, single-use, expiring token per email.
model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
  @@map("verification_tokens")
}

model Issue {
  id             String        @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId String        @map("organization_id") @db.Uuid
  title          String
  subtitle       String?
  slug           String
  coverMediaId   String?       @map("cover_media_id") @db.Uuid
  status         ContentStatus @default(draft)
  createdById    String?       @map("created_by") @db.Uuid
  scheduledAt    DateTime?     @map("scheduled_at") @db.Timestamptz(6)
  publishedAt    DateTime?     @map("published_at") @db.Timestamptz(6)
  version        Int           @default(1) // optimistic concurrency (S2-12)
  createdAt      DateTime      @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt      DateTime      @updatedAt @map("updated_at") @db.Timestamptz(6)
  deletedAt      DateTime?     @map("deleted_at") @db.Timestamptz(6)

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  createdBy    User?        @relation("IssueCreatedBy", fields: [createdById], references: [id], onDelete: SetNull)
  cover        MediaAsset?  @relation(fields: [coverMediaId], references: [id], onDelete: SetNull)
  articles     Article[]

  @@unique([organizationId, slug])
  @@index([organizationId, status])
  @@map("issues")
}

model Article {
  id             String        @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId String        @map("organization_id") @db.Uuid
  issueId        String?       @map("issue_id") @db.Uuid
  kind           ArticleKind   @default(magazine)
  title          String
  slug           String
  excerpt        String?
  status         ContentStatus @default(draft)
  position       Int?
  authorId       String?       @map("author_id") @db.Uuid
  publishedAt    DateTime?     @map("published_at") @db.Timestamptz(6)
  version        Int           @default(1) // optimistic concurrency (S2-12)
  createdAt      DateTime      @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt      DateTime      @updatedAt @map("updated_at") @db.Timestamptz(6)
  deletedAt      DateTime?     @map("deleted_at") @db.Timestamptz(6)

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  issue        Issue?       @relation(fields: [issueId], references: [id], onDelete: Cascade)
  author       User?        @relation("ArticleAuthor", fields: [authorId], references: [id], onDelete: SetNull)
  blocks       Block[]

  @@unique([organizationId, slug])
  @@index([organizationId, status])
  @@map("articles")
}

model Block {
  id             String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId String   @map("organization_id") @db.Uuid
  articleId      String   @map("article_id") @db.Uuid
  position       Int
  type           String
  data           Json     @default("{}")
  createdAt      DateTime @default(now()) @map("created_at") @db.Timestamptz(6)

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  article      Article      @relation(fields: [articleId], references: [id], onDelete: Cascade)

  @@index([articleId])
  @@map("blocks")
}

model MediaAsset {
  id             String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId String   @map("organization_id") @db.Uuid
  type           String
  storageKey     String   @map("storage_key")
  url            String?
  filename       String?
  mimeType       String?  @map("mime_type")
  bytes          BigInt?
  width          Int?
  height         Int?
  altText        String?  @map("alt_text")
  uploadedById   String?  @map("uploaded_by") @db.Uuid
  createdAt      DateTime @default(now()) @map("created_at") @db.Timestamptz(6)

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  issues       Issue[]

  @@index([organizationId])
  @@map("media_assets")
}

model AuditLog {
  id             BigInt   @id @default(autoincrement())
  organizationId String   @map("organization_id") @db.Uuid
  actorId        String?  @map("actor_id") @db.Uuid
  action         String
  entityType     String?  @map("entity_type")
  entityId       String?  @map("entity_id") @db.Uuid
  metadata       Json     @default("{}")
  createdAt      DateTime @default(now()) @map("created_at") @db.Timestamptz(6)

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  actor        User?        @relation(fields: [actorId], references: [id], onDelete: SetNull)

  @@index([organizationId, createdAt])
  @@map("audit_logs")
}


/// Transactional outbox — durable, retryable side effects (S2-11).
/// Jobs are written in the same transaction as the state change they follow,
/// so a publish can never commit without its notification job (or vice versa).
model OutboxJob {
  id             BigInt    @id @default(autoincrement())
  organizationId String    @map("organization_id") @db.Uuid
  type           String
  payload        Json      @default("{}")
  attempts       Int       @default(0)
  lastError      String?   @map("last_error")
  runAfter       DateTime  @default(now()) @map("run_after") @db.Timestamptz(6)
  processedAt    DateTime? @map("processed_at") @db.Timestamptz(6)
  createdAt      DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)

  @@index([processedAt, runAfter])
  @@map("outbox_jobs")
}
