import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { APIError } from "better-auth/api";
import { getMongoDb } from "@/lib/mongodb";

function normalizeOrigin(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim() || "";
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";
const googleConfigured = Boolean(googleClientId && googleClientSecret);

const resolvedBaseURL =
  normalizeOrigin(process.env.BETTER_AUTH_URL) ||
  normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL) ||
  normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
  normalizeOrigin(process.env.VERCEL_URL) ||
  "http://localhost:3000";

const trustedOrigins = Array.from(
  new Set(
    [
      resolvedBaseURL,
      normalizeOrigin(process.env.BETTER_AUTH_URL),
      normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL),
      normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL),
      normalizeOrigin(process.env.VERCEL_URL),
      "http://localhost:3000",
    ].filter((value): value is string => Boolean(value))
  )
);

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET?.trim(),
  baseURL: resolvedBaseURL,
  trustedOrigins,
  advanced: {
    useSecureCookies: resolvedBaseURL.startsWith("https://"),
  },
  database: mongodbAdapter(getMongoDb()),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 8,
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },
  ...(googleConfigured
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            prompt: "select_account",
          },
        },
      }
    : {}),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false, // Public signup can NEVER assign admin or operator roles
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const db = getMongoDb();
          const { ObjectId } = await import("mongodb");
          const query = ObjectId.isValid(session.userId)
            ? {
                $or: [
                  { _id: new ObjectId(session.userId) },
                  { id: session.userId },
                ],
              }
            : { id: session.userId };

          const userDoc = await db.collection("user").findOne(query);
          if (userDoc && userDoc.isActive === false) {
            throw new APIError("FORBIDDEN", {
              message:
                "Your account has been deactivated. Please contact EcoLoop support.",
            });
          }
          return { data: session };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        expirationTime: "2h",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as Record<string, unknown>).role ?? "customer",
          isActive: (user as Record<string, unknown>).isActive ?? true,
        }),
      },
    }),
    nextCookies(),
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
