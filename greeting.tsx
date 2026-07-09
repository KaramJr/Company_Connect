import NextAuth, { type DefaultSession } from "next-auth";
import Nodemailer from "next-auth/providers/nodemailer";
import { PrismaAdapter } from "@auth/prisma-adapter";
import type { Adapter, AdapterUser } from "next-auth/adapters";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { authConfig } from "@/auth.config";
import { sendMagicLink } from "@/lib/email";
import { logger } from "@/lib/logger";
import type { Role } from "@/config/rbac";

declare module "next-auth" {
  interface Session {
    user: { id: string; role: Role; orgId: string } & DefaultSession["user"];
  }
  interface User {
    role?: Role;
    orgId?: string;
    organizationId?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: Role;
    orgId?: string;
  }
}

/**
 * EMPLOYEE SIGN-IN — passwordless magic link.
 *
 * An employee types their work email. We look up the organization by the email
 * domain ("amara@acme.com" → the org whose `domain` is "acme.com"). If it
 * matches, we email a single-use sign-in link. If it doesn't, we refuse: nobody
 * outside a registered company can create an account.
 *
 * New employees are auto-provisioned as `reader` on first sign-in. Admin roles
 * are granted deliberately, never inferred from an email address.
 */

/** Resolve an org from the email domain. Returns null when the domain is unknown. */
async function orgForEmail(email: string) {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain) return null;
  return prisma.organization.findFirst({
    where: { domain, status: "active" },
    select: { id: true },
  });
}

/**
 * The stock Prisma adapter calls `createUser` without an organizationId, which
 * our schema requires. We wrap it so the org is derived from the email domain
 * and unknown domains are rejected at account-creation time.
 */
function scopedAdapter(): Adapter {
  const base = PrismaAdapter(prisma) as Adapter;
  return {
    ...base,
    async createUser(user) {
      const org = await orgForEmail(user.email);
      if (!org) throw new Error("NO_ORGANIZATION_FOR_DOMAIN");

      const created = await prisma.user.create({
        data: {
          email: user.email,
          name: user.name ?? user.email.split("@")[0],
          emailVerified: user.emailVerified ?? new Date(),
          image: user.image,
          organizationId: org.id,
          role: "reader", // employees consume by default (D02)
          status: "active",
        },
      });
      logger.info("user.provisioned", { userId: created.id, orgId: org.id });
      return created as unknown as AdapterUser;
    },
  };
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: scopedAdapter(),
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  providers: [
    Nodemailer({
      server: {
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
      },
      from: env.EMAIL_FROM,
      maxAge: 15 * 60, // link valid for 15 minutes
      async sendVerificationRequest({ identifier, url }) {
        await sendMagicLink(identifier, url);
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,

    /** Gate sign-in: only emails on a registered company domain may proceed. */
    async signIn({ user }) {
      if (!user.email) return false;

      const existing = await prisma.user.findUnique({
        where: { email: user.email },
        select: { status: true },
      });
      if (existing) return existing.status === "active";

      const org = await orgForEmail(user.email);
      if (!org) {
        logger.warn("signin.rejected_domain", { email: user.email });
        return false;
      }
      return true;
    },

    /** Load role + org onto the JWT (refreshed from the DB on each sign-in). */
    async jwt({ token, user }) {
      if (user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
          select: { id: true, role: true, organizationId: true },
        });
        if (dbUser) {
          token.sub = dbUser.id;
          token.role = dbUser.role as Role;
          token.orgId = dbUser.organizationId;
        }
      }
      return token;
    },
  },
  pages: {
    signIn: "/login",
    verifyRequest: "/login/check-email",
    error: "/login",
  },
});
