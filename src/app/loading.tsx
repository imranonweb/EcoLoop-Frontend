import { Loader2 } from "lucide-react";

export default function RootLoading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E] shadow-xs">
        <Loader2 className="h-6 w-6 animate-spin text-[#16A34A]" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Loading EcoLoop...
      </p>
    </div>
  );
}
