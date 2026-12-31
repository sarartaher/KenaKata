import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { db } from "./mongodb";

const socialProviders = {};
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  };
}

export const auth = betterAuth({
  database: mongodbAdapter(db),
  secret: process.env.BETTER_AUTH_SECRET || "dev-secret-change-me-in-env-local",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  trustedOrigins: [
    "http://localhost:3000",
    "https://kenakata-seven.vercel.app",
    process.env.BETTER_AUTH_URL,
  ].filter(Boolean),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders,
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "user",
        input: true,
      },
      phone: {
        type: "string",
        defaultValue: "",
        input: true,
      },
      district: {
        type: "string",
        defaultValue: "",
        input: true,
      },
      address: {
        type: "string",
        defaultValue: "",
        input: true,
      },
      farmName: {
        type: "string",
        defaultValue: "",
        input: true,
      },
      isVerified: {
        type: "boolean",
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Never allow self-registering as admin; only 'user' or 'operator'
          const safeRole = user.role === "operator" ? "operator" : "user";
          return {
            data: {
              ...user,
              role: safeRole,
              isVerified: false,
            },
          };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role || "user",
        }),
      },
    }),
    nextCookies(),
  ],
});
