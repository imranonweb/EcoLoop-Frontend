import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import type { SessionUser, UserRole } from "@/types";

export async function getServerSessionUser(): Promise<SessionUser | null> {
  const auth = await getAuth();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return null;
  }

  const raw = session.user as Record<string, unknown>;
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image ?? null,
    role: ((raw.role as UserRole) || "customer") as UserRole,
    phone: (raw.phone as string) || "",
    address: (raw.address as string) || "",
    isActive: raw.isActive !== false,
  };
}

export async function requireServerRole(
  allowedRoles: UserRole[],
  callbackPath?: string
): Promise<SessionUser> {
  const user = await getServerSessionUser();

  if (!user) {
    const query = callbackPath ? `?callbackUrl=${encodeURIComponent(callbackPath)}` : "";
    redirect(`/login${query}`);
  }

  if (!user.isActive) {
    redirect("/access-denied?reason=inactive");
  }

  if (!allowedRoles.includes(user.role)) {
    redirect("/access-denied");
  }

  return user;
}
