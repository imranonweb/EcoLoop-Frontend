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
  { label: "Home", href: "/", num: "01" },
  { label: "About Us", href: "/about", num: "02" },
  { label: "Services", href: "/services", num: "03" },
  { label: "Categories", href: "/waste-categories", num: "04" },
];

const TICKER_ITEMS = [
  "ISSUE 01 — URBAN RECOVERY JOURNAL",
  "VERIFIED DOORSTEP WEIGHING",
  "ZERO HIDDEN COLLECTION FEES",
  "CERTIFIED MATERIAL SORTING",
  "MULTI-STREAM PICKUPS IN ONE BOOKING",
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
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";
  const overlayMode = isHome && !scrolled && !mobileOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
        "top-0 z-40 w-full transition-colors duration-300",
        isHome ? "fixed left-0 right-0" : "sticky"
      )}
    >
      {/* Ambient Editorial Top Ticker Ribbon */}
      <div
        className={cn(
          "ticker-wrapper w-full overflow-hidden text-[#F5F1E8] border-b transition-colors duration-300",
          overlayMode
            ? "bg-[#091B15]/52 backdrop-blur-sm border-[#F5F1E8]/12"
            : "bg-[#102A22] border-[#F5F1E8]/10"
        )}
      >
        <div className="animate-editorial-ticker py-1.5">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1}
              className="flex items-center shrink-0"
            >
              {TICKER_ITEMS.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center gap-4 px-5 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#F5F1E8]/90"
                >
                  <span
                    className={cn(
                      "h-1 w-1 rounded-full",
                      overlayMode ? "bg-[#86EFAC]" : "bg-[#C25934]"
                    )}
                  />
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main Navigation Bar — Seamless over Greenery Hero on Home, Solid Paper on Scroll / Inner Pages */}
      <div
        className={cn(
          "w-full transition-all duration-300 border-b",
          overlayMode
            ? "bg-gradient-to-b from-[#091B15]/68 via-[#091B15]/38 to-[#091B15]/14 backdrop-blur-[3px] border-[#F5F1E8]/15"
            : scrolled
              ? "bg-[#FDFBF7]/95 backdrop-blur-md border-[#D8D2C5] shadow-[0_6px_24px_rgba(16,42,34,0.06)]"
              : "bg-[#F5F1E8]/95 backdrop-blur-sm border-[#D8D2C5]/80"
        )}
      >
        <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Standard PNG Brand Logo + Wordmark */}
          <BrandLogo
            variant={overlayMode ? "light" : "dark"}
            size="md"
            href="/"
          />

          {/* Desktop Editorial Nav Links with Mono Index */}
          <nav
            className="hidden md:flex items-center gap-7"
            aria-label="Main Navigation"
          >
            {PUBLIC_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-active={active}
                  className={cn(
                    "editorial-link group inline-flex items-baseline gap-1.5 py-1 text-sm transition-colors",
                    overlayMode
                      ? active
                        ? "font-semibold text-white"
                        : "font-medium text-[#F5F1E8]/90 hover:text-white"
                      : active
                        ? "font-semibold text-[#102A22]"
                        : "font-medium text-[#4C5E56] hover:text-[#102A22]"
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[10px]",
                      overlayMode ? "text-[#86EFAC]" : "text-[#C25934]/85"
                    )}
                  >
                    {item.num}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop Auth / Role-Aware Controls */}
          <div className="hidden md:flex items-center gap-3">
            {isPending ? (
              <div
                className={cn(
                  "h-9.5 w-36 rounded-lg animate-pulse",
                  overlayMode ? "bg-[#F5F1E8]/20" : "bg-[#E9E3D6]"
                )}
              />
            ) : user ? (
              <>
                <Button
                  asChild
                  variant="default"
                  size="sm"
                  className={cn(
                    "h-9.5 px-4",
                    overlayMode &&
                      "bg-[#F5F1E8] text-[#102A22] border-[#F5F1E8] hover:bg-white hover:border-white shadow-sm"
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
                      "flex items-center gap-2 rounded-lg border px-2.5 py-1.5 transition-colors cursor-pointer",
                      overlayMode
                        ? "border-[#F5F1E8]/35 bg-[#091B15]/55 backdrop-blur-md hover:border-[#F5F1E8]/70"
                        : "border-[#D8D2C5] bg-[#FDFBF7] hover:border-[#102A22]/40"
                    )}
                    aria-expanded={dropdownOpen}
                  >
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.image}
                        alt={user.name}
                        className="h-6.5 w-6.5 rounded-md object-cover"
                      />
                    ) : (
                      <span
                        className={cn(
                          "flex h-6.5 w-6.5 items-center justify-center rounded-md font-mono text-[11px] font-bold",
                          overlayMode
                            ? "bg-[#86EFAC] text-[#091B15]"
                            : "bg-[#102A22] text-[#F5F1E8]"
                        )}
                      >
                        {initials}
                      </span>
                    )}
                    <span
                      className={cn(
                        "max-w-[115px] truncate text-xs font-semibold",
                        overlayMode ? "text-[#F5F1E8]" : "text-[#102A22]"
                      )}
                    >
                      {user.name}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5",
                        overlayMode ? "text-[#F5F1E8]/85" : "text-[#4C5E56]"
                      )}
                    />
                  </button>

                  {dropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-30"
                        onClick={() => setDropdownOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 z-40 w-56 rounded-xl border border-[#D8D2C5] bg-[#FDFBF7] p-2 shadow-xl space-y-1">
                        <div className="px-3 py-2 border-b border-[#D8D2C5]">
                          <p className="text-sm font-semibold text-[#102A22] truncate">
                            {user.name}
                          </p>
                          <p className="text-xs text-[#4C5E56] truncate">
                            {user.email}
                          </p>
                          <span className="mt-1.5 inline-block rounded-sm bg-[#E1ECE4] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#102A22]">
                            {user.role || "customer"}
                          </span>
                        </div>
                        <Link
                          href={dashboardHref}
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#102A22] hover:bg-[#EBE5D8]"
                        >
                          <LayoutDashboard className="h-4 w-4 text-[#1E7E4C]" />
                          Dashboard
                        </Link>
                        <Link
                          href={profileHref}
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#102A22] hover:bg-[#EBE5D8]"
                        >
                          <UserCircle className="h-4 w-4 text-[#1E7E4C]" />
                          Profile
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-700 hover:bg-red-50 cursor-pointer"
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
                    "editorial-link text-sm font-semibold px-2 py-1 transition-colors",
                    overlayMode
                      ? "text-[#F5F1E8] hover:text-white"
                      : "text-[#102A22]"
                  )}
                >
                  Login
                </Link>
                <Button
                  asChild
                  variant="default"
                  size="sm"
                  className={cn(
                    "h-9.5 px-4",
                    overlayMode &&
                      "bg-[#F5F1E8] text-[#102A22] border-[#F5F1E8] hover:bg-white hover:border-white shadow-sm"
                  )}
                >
                  <Link href="/register">
                    Register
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
              "md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors",
              overlayMode
                ? "border-[#F5F1E8]/35 bg-[#091B15]/55 backdrop-blur-md text-[#F5F1E8] hover:bg-[#091B15]/75"
                : "border-[#D8D2C5] bg-[#FDFBF7] text-[#102A22]"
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

        {/* Mobile Editorial Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#D8D2C5] bg-[#FDFBF7] px-4 py-5 space-y-4 shadow-lg">
            <nav className="flex flex-col divide-y divide-[#D8D2C5]/70">
              {PUBLIC_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center justify-between py-3 text-base font-heading",
                      active
                        ? "font-semibold text-[#102A22]"
                        : "text-[#4C5E56]"
                    )}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-[#C25934]">
                      {item.num}
                    </span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-2 space-y-2.5">
              {user ? (
                <>
                  <div className="flex items-center gap-3 pb-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#102A22] font-mono text-xs font-bold text-[#F5F1E8]">
                      {initials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#102A22] truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-[#4C5E56] truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <Button
                    asChild
                    variant="default"
                    className="w-full"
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
                      onClick={() => setMobileOpen(false)}
                    >
                      <Link href={profileHref}>Profile</Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="text-red-700 border-red-200 hover:bg-red-50"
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
                    onClick={() => setMobileOpen(false)}
                  >
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button
                    asChild
                    variant="default"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Link href="/register">Register</Link>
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
