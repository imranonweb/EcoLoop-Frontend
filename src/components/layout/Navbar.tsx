"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  authClient,
  clearCachedAuthToken,
  useSession,
} from "@/lib/auth-client";
import { cn, getDashboardPathForRole } from "@/lib/utils";
import type { UserRole } from "@/types";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Button } from "@/components/ui/button";

const PUBLIC_LINKS = [
  { label: "Home", href: "/", sectionId: "ecoloop-hero" },
  { label: "Categories", href: "/#categories", sectionId: "categories" },
  { label: "How It Works", href: "/#how-it-works", sectionId: "how-it-works" },
  { label: "Calculator", href: "/#estimator", sectionId: "estimator" },
  { label: "Services", href: "/#services", sectionId: "services" },
  { label: "About Us", href: "/#about-us", sectionId: "about-us" },
];

function getProfilePathForRole(role?: string | null): string {
  switch (role) {
    case "admin":
      return "/admin/profile";
    case "operator":
      return "/operator/profile";
    default:
      return "/dashboard/profile";
  }
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [overHero, setOverHero] = useState(pathname === "/");
  const [activeSection, setActiveSection] = useState<string>("ecoloop-hero");

  const isHome = pathname === "/";

  // Keep Navbar glassmorphic across the entire Hero section and highlight active homepage section
  useEffect(() => {
    if (!isHome) {
      setOverHero(false);
      return;
    }

    const updateHeroState = () => {
      const heroEl = document.getElementById("ecoloop-hero");
      if (!heroEl) {
        setOverHero(window.scrollY < window.innerHeight * 0.75);
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      // Remain glassmorphic as long as the bottom of the Hero is below the 72px navbar
      setOverHero(rect.bottom > 76);

      // Highlight whichever homepage section is currently in view
      const orderedIds = PUBLIC_LINKS.map((l) => l.sectionId);
      let current = orderedIds[0];
      for (const id of orderedIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 160) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    updateHeroState();
    window.addEventListener("scroll", updateHeroState, { passive: true });
    window.addEventListener("resize", updateHeroState, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateHeroState);
      window.removeEventListener("resize", updateHeroState);
    };
  }, [isHome]);

  const glassHeroMode = isHome && overHero && !mobileOpen;

  const user = session?.user as
    | {
        id: string;
        name: string;
        email: string;
        image?: string | null;
        role?: UserRole;
      }
    | undefined;

  const dashboardHref = getDashboardPathForRole(user?.role);
  const profileHref = getProfilePathForRole(user?.role);

  const initials = (user?.name || user?.email || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    clearCachedAuthToken();
    try {
      await authClient.signOut();
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  };

  return (
    <header
      className={cn(
        "top-0 z-40 w-full transition-all duration-300",
        isHome ? "fixed left-0 right-0" : "sticky"
      )}
    >
      {/* Glassmorphic Navigation Bar — Frosted dark-emerald glass over Hero, Daylight glass below */}
      <div
        className={cn(
          "w-full transition-all duration-300 border-b",
          glassHeroMode
            ? "bg-[#061812]/38 backdrop-blur-xl border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.14)]"
            : "bg-white/88 backdrop-blur-xl border-[#E2EAE5] shadow-[0_4px_20px_rgba(11,38,30,0.06)]"
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Standard PNG Brand Logo + Wordmark */}
          <BrandLogo
            variant={glassHeroMode ? "light" : "dark"}
            size="md"
            href="/"
          />

          {/* Desktop Navigation Links */}
          <nav
            className="hidden md:flex items-center gap-1"
            aria-label="Main Navigation"
          >
            {PUBLIC_LINKS.map((item) => {
              const active = isHome
                ? activeSection === item.sectionId
                : item.href === "/" && pathname === "/";
              return (
                <Link
                  key={item.href}
                  href={isHome ? `#${item.sectionId}` : item.href}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm transition-all duration-200",
                    glassHeroMode
                      ? active
                        ? "bg-white/16 font-semibold text-white shadow-inner"
                        : "font-medium text-white/85 hover:bg-white/10 hover:text-white"
                      : active
                        ? "bg-[#ECFDF5] font-semibold text-[#0B261E]"
                        : "font-medium text-[#4B6358] hover:bg-[#F1F5F3] hover:text-[#0B261E]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Auth / Role-Aware Controls */}
          <div className="hidden md:flex items-center gap-3">
            {isPending ? (
              <div
                className={cn(
                  "h-9.5 w-36 rounded-full animate-pulse",
                  glassHeroMode ? "bg-white/15" : "bg-[#EAF0EC]"
                )}
              />
            ) : user ? (
              <>
                <Button
                  asChild
                  variant="default"
                  size="sm"
                  className={cn(
                    "h-9.5 rounded-full px-4.5",
                    glassHeroMode &&
                      "bg-white text-[#0B261E] border-white hover:bg-[#ECFDF5] hover:border-[#ECFDF5] shadow-sm"
                  )}
                >
                  <Link href={dashboardHref}>
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Dashboard
                  </Link>
                </Button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setDropdownOpen((o) => !o)}
                    className={cn(
                      "flex items-center gap-2 rounded-full border px-2.5 py-1.5 transition-colors cursor-pointer",
                      glassHeroMode
                        ? "border-white/25 bg-white/10 backdrop-blur-md hover:bg-white/18"
                        : "border-[#E2EAE5] bg-white hover:border-[#0B261E]/30"
                    )}
                    aria-expanded={dropdownOpen}
                  >
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.image}
                        alt={user.name}
                        className="h-6.5 w-6.5 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        className={cn(
                          "flex h-6.5 w-6.5 items-center justify-center rounded-full font-mono text-[11px] font-bold",
                          glassHeroMode
                            ? "bg-[#34D399] text-[#061812]"
                            : "bg-[#0B261E] text-white"
                        )}
                      >
                        {initials}
                      </span>
                    )}
                    <span
                      className={cn(
                        "max-w-[115px] truncate text-xs font-semibold",
                        glassHeroMode ? "text-white" : "text-[#0B261E]"
                      )}
                    >
                      {user.name}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5",
                        glassHeroMode ? "text-white/80" : "text-[#4B6358]"
                      )}
                    />
                  </button>

                  {dropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-30"
                        onClick={() => setDropdownOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 z-40 w-56 rounded-2xl border border-[#E2EAE5] bg-white p-2 shadow-xl space-y-1">
                        <div className="px-3 py-2 border-b border-[#E2EAE5]">
                          <p className="text-sm font-semibold text-[#0B261E] truncate">
                            {user.name}
                          </p>
                          <p className="text-xs text-[#4B6358] truncate">
                            {user.email}
                          </p>
                          <span className="mt-1.5 inline-block rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#15803D]">
                            {user.role || "customer"}
                          </span>
                        </div>
                        <Link
                          href={dashboardHref}
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#0B261E] hover:bg-[#F1F5F3]"
                        >
                          <LayoutDashboard className="h-4 w-4 text-[#15803D]" />
                          Dashboard
                        </Link>
                        <Link
                          href={profileHref}
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#0B261E] hover:bg-[#F1F5F3]"
                        >
                          <UserCircle className="h-4 w-4 text-[#15803D]" />
                          Profile
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <LogOut className="h-4 w-4" />
                          Logout
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm font-semibold transition-colors",
                    glassHeroMode
                      ? "text-white/95 hover:bg-white/10 hover:text-white"
                      : "text-[#0B261E] hover:bg-[#F1F5F3]"
                  )}
                >
                  Login
                </Link>
                <Button
                  asChild
                  variant="default"
                  size="sm"
                  className={cn(
                    "h-9.5 rounded-full px-4.5",
                    glassHeroMode &&
                      "bg-white text-[#0B261E] border-white hover:bg-[#ECFDF5] hover:border-[#ECFDF5] shadow-sm"
                  )}
                >
                  <Link href="/register">
                    Get Started
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={cn(
              "md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
              glassHeroMode
                ? "border-white/25 bg-white/10 backdrop-blur-md text-white hover:bg-white/20"
                : "border-[#E2EAE5] bg-white text-[#0B261E]"
            )}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#E2EAE5] bg-white px-4 py-5 space-y-4 shadow-lg">
            <nav className="flex flex-col gap-1">
              {PUBLIC_LINKS.map((item) => {
                const active = isHome
                  ? activeSection === item.sectionId
                  : item.href === "/" && pathname === "/";
                return (
                  <Link
                    key={item.href}
                    href={isHome ? `#${item.sectionId}` : item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-xl px-3.5 py-2.5 text-base font-medium transition-colors",
                      active
                        ? "bg-[#ECFDF5] font-semibold text-[#0B261E]"
                        : "text-[#4B6358] hover:bg-[#F6F8F7]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-2 border-t border-[#E2EAE5] space-y-2.5">
              {user ? (
                <>
                  <div className="flex items-center gap-3 pb-1">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B261E] font-mono text-xs font-bold text-white">
                      {initials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B261E] truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-[#4B6358] truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <Button
                    asChild
                    variant="default"
                    className="w-full rounded-xl"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Link href={dashboardHref}>
                      <LayoutDashboard className="h-4 w-4" />
                      Go to Dashboard
                    </Link>
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      asChild
                      variant="outline"
                      className="rounded-xl"
                      onClick={() => setMobileOpen(false)}
                    >
                      <Link href={profileHref}>Profile</Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-xl text-red-700 border-red-200 hover:bg-red-50"
                      onClick={handleLogout}
                    >
                      Logout
                    </Button>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    asChild
                    variant="outline"
                    className="rounded-xl"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button
                    asChild
                    variant="default"
                    className="rounded-xl"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Link href="/register">Get Started</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
