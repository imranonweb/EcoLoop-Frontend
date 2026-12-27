"use client";

import type { ServiceArea, WasteCategory } from "@/types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export async function fetchActiveCategories(): Promise<WasteCategory[]> {
  const res = await fetch(`${API_BASE_URL}/api/categories/active`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error("Could not load active waste categories");
  }
  const json = (await res.json()) as { success: boolean; data?: WasteCategory[] };
  return json.data || [];
}

export async function fetchActiveAreas(): Promise<ServiceArea[]> {
  const res = await fetch(`${API_BASE_URL}/api/areas/active`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error("Could not load active service areas");
  }
  const json = (await res.json()) as { success: boolean; data?: ServiceArea[] };
  return json.data || [];
}
