import Link from "next/link";
import { Compass, Home, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-eco-grid flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full rounded-3xl border border-border bg-white p-8 sm:p-10 shadow-sm space-y-6">
        <div className="flex justify-center">
          <BrandLogo size="md" />
        </div>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
          <Compass className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#16A34A]">
            Error 404
          </p>
          <h1 className="text-3xl font-bold text-[#0F3D2E]">Page Not Found</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The page you are looking for might have been moved, recycled, or
            never existed.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Button asChild>
            <Link href="/">
              <Home className="h-4 w-4" />
              Back to Home
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/waste-categories">
              <ArrowLeft className="h-4 w-4" />
              Explore Categories
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
