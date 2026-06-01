import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/User";
import bcrypt from "bcryptjs";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        await connectToDatabase();

        const user = await User.findOne({ email: credentials.email });
        if (!user || !user.password) {
          return null;
        }

        // Check if the user password is valid
        const isValid = await bcrypt.compare(credentials.password as string, user.password);
        if (!isValid) {
          return null;
        }

        // Prevent banned users from logging in
        if (user.status === "Banned") {
          throw new Error("Your account has been banned. Please contact support.");
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          plan: user.plan,
          avatar: user.avatar,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id as string;
        token.role = (user as any).role || "USER";
        token.plan = (user as any).plan || "Free";
        token.avatar = (user as any).avatar || "/avatars/default.png";
      }

      // Allow dynamic token updates (e.g. updating profile details)
      if (trigger === "update" && session) {
        token.name = session.name || token.name;
        token.avatar = session.avatar || token.avatar;
        token.plan = session.plan || token.plan;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.plan = token.plan;
        session.user.avatar = token.avatar;
      }
      return session;
    },
    async signIn({ account, profile }) {
      // For Google Social signin, check if database record exists, otherwise create it
      if (account?.provider === "google" && profile) {
        await connectToDatabase();
        let user = await User.findOne({ email: profile.email });
        if (!user) {
          user = await User.create({
            name: profile.name || "Google User",
            email: profile.email,
            avatar: profile.picture || "/avatars/default.png",
            role: "USER",
            plan: "Free",
            status: "Active",
          });
        }
        if (user.status === "Banned") {
          return false; // Blocks sign-in process
        }
      }
      return true;
    },
  },
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  secret: process.env.AUTH_SECRET,
});
