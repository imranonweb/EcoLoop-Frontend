import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { APIError } from "better-auth/api";
import { getMongoDb } from "@/lib/mongodb";

const googleConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);

const trustedOrigins = Array.from(
  new Set(
    [
      process.env.BETTER_AUTH_URL,
      process.env.NEXT_PUBLIC_APP_URL,
      "http://localhost:3000",
    ].filter((value): value is string => Boolean(value))
  )
);

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  trustedOrigins,
  database: mongodbAdapter(getMongoDb()),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 8,
  },
  ...(googleConfigured
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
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
            ? { $or: [{ _id: new ObjectId(session.userId) }, { id: session.userId }] }
            : { id: session.userId };

          const userDoc = await db.collection("user").findOne(query);
          if (userDoc && userDoc.isActive === false) {
            throw new APIError("FORBIDDEN", {
              message: "Your account has been deactivated. Please contact EcoLoop support.",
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
