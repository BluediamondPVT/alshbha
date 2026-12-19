import "dotenv/config";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

const adminEmails = (
  process.env.ADMIN_EMAIL ||
  "salim.whitestone@gmail.com,eagleinfotechh@gmail.com"
)
  .toLowerCase()
  .split(",")
  .map((e) => e.trim());

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = String(credentials.email).toLowerCase().trim();
        const password = String(credentials.password);

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.password) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      const emailToCheck = (token.email || user?.email || "").toLowerCase();
      const isMasterAdmin = emailToCheck ? adminEmails.includes(emailToCheck) : false;
      if (isMasterAdmin) {
        token.role = "ADMIN";
      } else if (!token.role) {
        token.role = (user as { role?: string })?.role || "USER";
      }

      const userRole = (user as { role?: string } | undefined)?.role;
      if (user?.id && isMasterAdmin && userRole !== "ADMIN") {
        try {
          await prisma.user.update({
            where: { id: user.id },
            data: { role: "ADMIN" },
          });
        } catch {
          // Sync attempt silently ignored
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (session.user as any).role = (token.role as string) || "USER";
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
});
