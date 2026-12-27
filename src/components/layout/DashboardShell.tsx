"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  ClipboardList,
  CreditCard,
  ExternalLink,
  Factory,
  FolderKanban,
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
import { Badge } from "@/components/ui/badge";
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
  const [notifOpen, setNotifOpen] = useState(false);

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
    <div className="flex h-full flex-col justify-between bg-[#0F3D2E] text-white">
      <div className="space-y-6 p-5">
        <div className="flex items-center justify-between">
          <BrandLogo variant="light" size="md" href="/" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-emerald-100 hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-2xl bg-white/8 border border-white/10 px-3.5 py-2.5 flex items-center justify-between">
          <span className="text-xs text-emerald-100/80 font-medium">
            Workspace
          </span>
          <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-200">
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
                    ? "bg-[#16A34A] text-white shadow-sm"
                    : "text-emerald-100/80 hover:bg-white/10 hover:text-white"
                )}
              >
                <item.icon className="h-4.5 w-4.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 p-4 space-y-3">
        <Link
          href="/"
          className="flex items-center justify-between rounded-xl bg-white/6 px-3.5 py-2.5 text-xs font-medium text-emerald-100/85 hover:bg-white/12 transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5" />
            Public Website
          </span>
          <ExternalLink className="h-3.5 w-3.5" />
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
    <div className="min-h-screen flex bg-background">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-border bg-white/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                EcoLoop {user.role} Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Notification Bell (wired to live MongoDB notifications in Phase 5) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileMenuOpen(false);
                }}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white text-foreground hover:bg-secondary transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-4.5 w-4.5" />
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 z-40 w-80 rounded-2xl border border-border bg-white p-4 shadow-xl">
                    <div className="flex items-center justify-between pb-2 border-b border-border">
                      <p className="text-sm font-bold text-[#0F3D2E]">
                        Notifications
                      </p>
                      <Badge variant="secondary">Up to date</Badge>
                    </div>
                    <p className="py-6 text-center text-xs text-muted-foreground">
                      No unread notifications right now. Workflow alerts will
                      appear here automatically.
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 rounded-xl border border-border bg-white px-2.5 py-1.5 hover:bg-secondary transition-colors cursor-pointer"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={user.name}
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F3D2E] text-xs font-bold text-white">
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
                  <div className="absolute right-0 mt-2 z-40 w-56 rounded-2xl border border-border bg-white p-2 shadow-xl space-y-1">
                    <div className="px-3 py-2 border-b border-border">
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
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-secondary"
                    >
                      <UserCircle className="h-4 w-4 text-[#0F3D2E]" />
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

        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full max-w-[1440px] mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
