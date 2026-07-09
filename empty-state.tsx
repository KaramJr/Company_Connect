import type { NextAuthConfig } from "next-auth";
import { isAdminRole, type Role } from "@/config/rbac";

/**
 * EDGE-SAFE auth config. Contains no database client, no Node-only modules —
 * safe to import from middleware, which runs on the Edge runtime.
 * The full config (providers, DB lookups) lives in src/auth.ts and is used by
 * Node route handlers and Server Components only.
 */
export const authConfig = {
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 }, // 8h TTL (S2-5)
  pages: { signIn: "/login" },
  providers: [], // populated in src/auth.ts
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.orgId = user.orgId;
      }
      return token;
    },
    session({ session, token }) {
      if (token.role) session.user.role = token.role as Role;
      if (token.orgId) session.user.orgId = token.orgId as string;
      if (token.sub) session.user.id = token.sub;
      return session;
    },
    /** Route authorization, evaluated in middleware without touching the DB. */
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      if (!pathname.startsWith("/admin")) return true;
      const user = auth?.user;
      if (!user) return false; // → redirected to signIn page
      return isAdminRole(user.role);
    },
  },
} satisfies NextAuthConfig;
