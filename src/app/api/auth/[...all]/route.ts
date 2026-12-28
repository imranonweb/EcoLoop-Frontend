import { getAuth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await getAuth();
  const { GET: handleGet } = toNextJsHandler(auth);
  return handleGet(request);
}

export async function POST(request: Request) {
  const auth = await getAuth();
  const { POST: handlePost } = toNextJsHandler(auth);
  return handlePost(request);
}
