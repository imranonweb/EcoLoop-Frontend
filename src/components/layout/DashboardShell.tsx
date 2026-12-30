"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ClipboardList,
  CreditCard,
  Factory,
  FolderKanban,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PlusCircle,
  Recycle,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient, clearCachedAuthToken } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { SessionUser, UserRole } from "@/types";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { Button } from "@/components/ui/button";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  admin: [
    { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Waste Categories", href: "/admin/categories", icon: FolderKanban },
    { label: "Manage Operators", href: "/admin/operators", icon: Users },
    { label: "Collection Areas", href: "/admin/areas", icon: MapPin },
    { label: "Recycling Centers", href: "/admin/recycling-centers", icon: Factory },
    { label: "Collection Requests", href: "/admin/requests", icon: ClipboardList },
    { label: "Payments Log", href: "/admin/payments", icon: CreditCard },
    { label: "My Profile", href: "/admin/profile", icon: UserCircle },
  ],
  operator: [
    { label: "Overview", href: "/operator/dashboard", icon: LayoutDashboard },
    { label: "Assigned Pickups", href: "/operator/requests", icon: ClipboardList },
    { label: "Sorting & Recycling", href: "/operator/recycling", icon: Recycle },
    { label: "My Profile", href: "/operator/profile", icon: UserCircle },
  ],
  customer: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Request Pickup", href: "/dashboard/request-pickup", icon: PlusCircle },
    { label: "My Requests", href: "/dashboard/requests", icon: ClipboardList },
    { label: "Payment History", href: "/dashboard/payments", icon: CreditCard },
    { label: "My Profile", href: "/dashboard/profile", icon: UserCircle },
  ],
};

const PROFILE_PATH_BY_ROLE: Record<UserRole, string> = {
  admin: "/admin/profile",
  operator: "/operator/profile",
  customer: "/dashboard/profile",
};

interface DashboardShellProps {
  user: SessionUser;
  children: React.ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const navItems = NAV_BY_ROLE[user.role] || NAV_BY_ROLE.customer;
  const profilePath = PROFILE_PATH_BY_ROLE[user.role];

  const isActiveLink = (href: string) => {
    if (
      href === "/dashboard" ||
      href === "/admin/dashboard" ||
      href === "/operator/dashboard"
    ) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    clearCachedAuthToken();
    try {
      await authClient.signOut();
      toast.success("Signed out of EcoLoop");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out");
    }
  };

  const initials = (user.name || user.email || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0B261E] text-[#F5F1E8] border-r border-white/10">
      <div className="space-y-5 p-4 sm:p-5 overflow-y-auto">
        <div className="flex items-center justify-between">
          <BrandLogo variant="light" size="md" href="/" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 transition-colors"
            aria-label="Close sidebar"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="rounded-xl bg-white/6 border border-white/12 px-3.5 py-2.5 flex items-center justify-between">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/70">
            Workspace
          </span>
          <span className="rounded-full bg-[#10B981]/20 border border-[#34D399]/35 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#86EFAC]">
            {user.role}
          </span>
        </div>

        <nav className="space-y-1" aria-label="Dashboard Navigation">
          {navItems.map((item) => {
            const active = isActiveLink(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-[#15803D] text-white shadow-xs"
                    : "text-white/75 hover:bg-white/8 hover:text-white"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 p-4 space-y-2.5 shrink-0">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center justify-between rounded-xl bg-white/6 px-3.5 py-2.5 text-xs font-medium text-emerald-100/85 hover:bg-white/12 transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Home className="h-3.5 w-3.5" />
            Home
          </span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-200 hover:bg-red-500/20 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F8F7] overflow-x-hidden">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Blowing-Raindrop Drawer Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 bg-[#061812]/55 backdrop-blur-[2px]"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ clipPath: "circle(20px at 28px 28px)", opacity: 0.6 }}
              animate={{ clipPath: "circle(155% at 28px 28px)", opacity: 1 }}
              exit={{ clipPath: "circle(20px at 28px 28px)", opacity: 0.4 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-72 max-w-[84vw] h-full shadow-2xl overflow-hidden"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 sm:h-16 border-b border-[#E2EAE5] bg-white/95 backdrop-blur-md px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="lg:hidden h-9 w-9 rounded-full border-[#D2DFD8] shrink-0"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-4.5 w-4.5" />
            </Button>
            <div className="lg:hidden shrink-0">
              <BrandLogo size="sm" href="/" />
            </div>
            <div className="hidden lg:block">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#4B6358]">
                EcoLoop · {user.role} Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <NotificationBell role={user.role} />

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((prev) => !prev);
                }}
                className="flex items-center gap-2 rounded-full sm:rounded-xl border border-[#E2EAE5] bg-white p-1 sm:px-2.5 sm:py-1.5 hover:bg-[#F6F8F7] transition-colors cursor-pointer"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={user.name}
                    className="h-7 w-7 rounded-full sm:rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full sm:rounded-lg bg-[#0B261E] text-xs font-bold text-white">
                    {initials}
                  </span>
                )}
                <span className="hidden md:flex flex-col items-start leading-tight text-left">
                  <span className="text-xs font-semibold text-foreground max-w-[130px] truncate">
                    {user.name}
                  </span>
                  <span className="text-[11px] text-muted-foreground capitalize">
                    {user.role}
                  </span>
                </span>
              </button>

              {profileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setProfileMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 z-40 w-56 rounded-2xl border border-[#E2EAE5] bg-white p-2 shadow-xl space-y-1">
                    <div className="px-3 py-2 border-b border-[#E2EAE5]">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {user.email}
                      </p>
                    </div>
                    <Link
                      href={profilePath}
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-[#F6F8F7]"
                    >
                      <UserCircle className="h-4 w-4 text-[#0B261E]" />
                      Profile Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 w-full max-w-[1440px] mx-auto min-w-0 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
