"use client";

import dynamic from "next/dynamic";

const EcoBot = dynamic(
  () => import("@/components/chatbot/EcoBot").then((mod) => mod.EcoBot),
  { ssr: false }
);

export function EcoBotLoader() {
  return <EcoBot />;
}
