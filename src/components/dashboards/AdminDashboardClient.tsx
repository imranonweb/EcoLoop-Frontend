"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  DollarSign,
  Factory,
  FolderKanban,
  MapPin,
  Recycle,
  RefreshCw,
  Scale,
  Truck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { cn, formatCurrency, formatDate, formatWeight } from "@/lib/utils";
import type { CollectionRequest } from "@/types";
import { AnimatedCounter } from "@/components/shared/AnimatedCounter";
import { KpiCard } from "@/components/shared/KpiCard";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const AdminChartsPanel = dynamic(
  () =>
    import("@/components/dashboards/charts/AdminChartsPanel").then(
      (mod) => mod.AdminChartsPanel
    ),
  {
    ssr: false,
    loading: () => (
      <div className="grid lg:grid-cols-2 gap-5">
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
    ),
  }
);

interface AdminAnalyticsData {
  summary: {
    totalCustomers: number;
    totalOperators: number;
    totalCollectionRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollectedKg: number;
    totalRecycledWasteKg: number;
    totalNonRecycledWasteKg: number;
    totalRevenue: number;
  };
  monthlyCollectionRequests: {
    month: string;
    requests: number;
    collectedKg: number;
    recycledKg: number;
  }[];
  monthlyRevenue: {
    month: string;
    revenue: number;
    transactions: number;
  }[];
  wasteByCategory: {
    category: string;
    collectedKg: number;
    recycledKg: number;
    requestItems: number;
  }[];
  recycledVsNonRecycled: { name: string; value: number }[];
  statusDistribution: { status: string; count: number }[];
  areaStats: {
    area: string;
    city: string;
    requests: number;
    completed: number;
    collectedKg: number;
  }[];
  recyclingCenterPerformance: {
    center: string;
    batchesProcessed: number;
    recycledKg: number;
    nonRecycledKg: number;
    recoveryRatePct: number;
  }[];
  recentRequests?: CollectionRequest[];
}

type AdminLens = "all" | "revenue" | "materials" | "zones";

export function AdminDashboardClient({ userName }: { userName: string }) {
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lens, setLens] = useState<AdminLens>("all");

  const loadAnalytics = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await apiFetch<{ success: boolean; data: AdminAnalyticsData }>(
        "/api/analytics/admin"
      );
      setData(res.data);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to load admin analytics"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics(false);
  }, [loadAnalytics]);

  const s = data?.summary || {
    totalCustomers: 0,
    totalOperators: 0,
    totalCollectionRequests: 0,
    pendingRequests: 0,
    scheduledPickups: 0,
    completedRequests: 0,
    totalWasteCollectedKg: 0,
    totalRecycledWasteKg: 0,
    totalNonRecycledWasteKg: 0,
    totalRevenue: 0,
  };

  const totalSorted = s.totalRecycledWasteKg + s.totalNonRecycledWasteKg;
  const recoveryPct =
    totalSorted > 0
      ? Math.round((s.totalRecycledWasteKg / totalSorted) * 100)
      : 0;

  const statusData = useMemo(
    () =>
      (data?.statusDistribution || []).map((r) => ({
        name: r.status.replace("_", " "),
        count: r.count,
      })),
    [data?.statusDistribution]
  );

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <Skeleton className="h-9 w-56 sm:w-80 rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-24 sm:h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-64 sm:h-72 rounded-2xl sm:rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold text-[#0B261E] truncate">
            Admin Command Workspace
          </h1>
          <p className="text-xs sm:text-sm text-[#4B6358] mt-0.5 sm:mt-1">
            Welcome back, {userName}. Tap KPI cards or switch analytical lenses below.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full h-8.5 sm:h-9 text-xs sm:text-sm"
            disabled={refreshing}
            onClick={() => loadAnalytics(true)}
          >
            <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
            Refresh
          </Button>
          <Button asChild variant="emerald" size="sm" className="rounded-full h-8.5 sm:h-9 px-3.5 sm:px-4 text-xs sm:text-sm">
            <Link href="/admin/requests">Manage Requests</Link>
          </Button>
        </div>
      </div>

      {/* Quick Master-Data Command Strip */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {[
          { label: "Categories", href: "/admin/categories", icon: FolderKanban },
          { label: "Service Areas", href: "/admin/areas", icon: MapPin },
          { label: "Recycling Centers", href: "/admin/recycling-centers", icon: Factory },
          { label: "Operators", href: "/admin/operators", icon: Truck },
          { label: "Payments", href: "/admin/payments", icon: CreditCard },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-[#E2EAE5] bg-white px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-semibold text-[#0B261E] hover:border-[#15803D]/50 hover:bg-[#ECFDF5] hover:text-[#15803D] transition-colors shadow-2xs"
            >
              <Icon className="h-3.5 w-3.5 text-[#15803D] shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* 9 Interactive Admin Bento KPI Cards (2-col balanced mobile grid, 9th card spans full width on mobile) */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4 [&>*:last-child]:col-span-2 lg:[&>*:last-child]:col-span-1">
        <KpiCard
          label="Total Customers"
          value={<AnimatedCounter value={s.totalCustomers} />}
          icon={Users}
          tone="pine"
        />
        <KpiCard
          label="Total Operators"
          value={<AnimatedCounter value={s.totalOperators} />}
          hint="Manage operators →"
          icon={Truck}
          tone="blue"
          href="/admin/operators"
        />
        <KpiCard
          label="Total Collection Requests"
          value={<AnimatedCounter value={s.totalCollectionRequests} />}
          hint="Inspect all requests →"
          icon={ClipboardList}
          tone="pine"
          href="/admin/requests"
        />
        <KpiCard
          label="Pending Requests"
          value={<AnimatedCounter value={s.pendingRequests} />}
          subtitle="Awaiting Admin approval"
          hint="Review & assign →"
          icon={Clock}
          tone="amber"
          href="/admin/requests?status=REQUESTED"
        />
        <KpiCard
          label="Scheduled Pickups"
          value={<AnimatedCounter value={s.scheduledPickups} />}
          subtitle="Confirmed by Operators"
          icon={CalendarClock}
          tone="blue"
          href="/admin/requests?status=SCHEDULED"
        />
        <KpiCard
          label="Completed Requests"
          value={<AnimatedCounter value={s.completedRequests} />}
          subtitle="Fully recycled & closed"
          icon={CheckCircle2}
          tone="emerald"
        />
        <KpiCard
          label="Total Waste Collected"
          value={
            <AnimatedCounter
              value={s.totalWasteCollectedKg}
              decimals={1}
              suffix=" kg"
            />
          }
          icon={Scale}
          tone="purple"
        />
        <KpiCard
          label="Total Recycled Waste"
          value={
            <AnimatedCounter
              value={s.totalRecycledWasteKg}
              decimals={1}
              suffix=" kg"
            />
          }
          subtitle={`${recoveryPct}% recovery rate`}
          icon={Recycle}
          tone="emerald"
        />
        <KpiCard
          label="Total Revenue"
          value={
            <AnimatedCounter
              value={s.totalRevenue}
              prefix="$"
              decimals={2}
            />
          }
          subtitle="Verified Stripe payments"
          hint="Audit payments →"
          icon={DollarSign}
          tone="emerald"
          href="/admin/payments"
        />
      </div>

      {/* Live Pending & Recent Requests Queue */}
      <Card className="rounded-2xl sm:rounded-3xl border-[#E2EAE5] min-w-0">
        <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="min-w-0">
            <CardTitle className="flex flex-wrap items-center gap-2 text-base sm:text-lg">
              Recent &amp; Pending Requests
              {s.pendingRequests > 0 && (
                <Badge variant="amber">{s.pendingRequests} awaiting</Badge>
              )}
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Approve newly submitted requests and assign an active Operator.
            </CardDescription>
          </div>
          <Button asChild variant="outline" size="sm" className="rounded-full shrink-0 self-start sm:self-auto">
            <Link href={s.pendingRequests > 0 ? "/admin/requests?status=REQUESTED" : "/admin/requests"}>
              Manage Queue
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {!data?.recentRequests?.length ? (
            <p className="py-8 text-center text-sm text-[#4B6358]">
              No collection requests submitted yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E2EAE5]">
              {data.recentRequests.map((req) => (
                <div
                  key={req._id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-[#0B261E]">
                      {req.requestNumber}{" "}
                      <span className="font-normal text-[#4B6358]">
                        · {req.customerName}
                      </span>
                    </p>
                    <p className="text-xs text-[#4B6358] truncate">
                      {req.items.map((i) => i.categoryName).join(", ")} ·{" "}
                      {req.serviceAreaName} ·{" "}
                      {formatDate(req.confirmedPickupDate || req.preferredDate)} ·{" "}
                      {req.assignedOperatorName
                        ? `Operator: ${req.assignedOperatorName}`
                        : "Unassigned"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span className="font-mono text-xs font-semibold text-[#0B261E]">
                      {req.finalFee !== null && req.finalFee !== undefined
                        ? formatCurrency(req.finalFee)
                        : `${formatCurrency(req.estimatedFee)} (est.)`}
                    </span>
                    <RequestStatusBadge status={req.requestStatus} />
                    <PaymentStatusBadge status={req.paymentStatus} />
                    {req.requestStatus === "REQUESTED" && (
                      <Button asChild size="sm" variant="emerald" className="h-7 rounded-full px-3 text-xs">
                        <Link href="/admin/requests?status=REQUESTED">
                          Approve &amp; Assign
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Interactive Analytics Lens Switcher + Lazy-Loaded Recharts */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-xl font-semibold text-[#0B261E]">
            Live Platform Analytics
          </h2>
          <div className="inline-flex flex-wrap rounded-full border border-[#E2EAE5] bg-white p-1 gap-0.5">
            {(
              [
                { id: "all", label: "All Insights" },
                { id: "revenue", label: "Revenue & Volume" },
                { id: "materials", label: "Materials & Recovery" },
                { id: "zones", label: "Zones & Status" },
              ] as { id: AdminLens; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLens(tab.id)}
                className={cn(
                  "rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
                  lens === tab.id
                    ? "bg-[#0B261E] text-white"
                    : "text-[#4B6358] hover:text-[#0B261E]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <AdminChartsPanel
          lens={lens}
          monthlyCollectionRequests={data?.monthlyCollectionRequests || []}
          monthlyRevenue={data?.monthlyRevenue || []}
          wasteByCategory={data?.wasteByCategory || []}
          recycledVsNonRecycled={data?.recycledVsNonRecycled || []}
          statusData={statusData}
          areaStats={data?.areaStats || []}
          totalSorted={totalSorted}
          recoveryPct={recoveryPct}
        />
      </div>

      {/* Recycling Center Performance Bento Table */}
      <Card className="rounded-2xl sm:rounded-3xl border-[#E2EAE5] min-w-0">
        <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Factory className="h-4.5 w-4.5 sm:h-5 sm:w-5 text-[#15803D] shrink-0" />
              Recycling Center Performance
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Material recovery volume and efficiency across partner facilities.
            </CardDescription>
          </div>
          <Button asChild variant="outline" size="sm" className="rounded-full self-start sm:self-auto shrink-0">
            <Link href="/admin/recycling-centers">Manage Centers</Link>
          </Button>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
          {!data?.recyclingCenterPerformance?.length ? (
            <p className="py-10 text-center text-xs text-[#4B6358]">
              Facility performance metrics appear once Operators assign sorted
              waste streams to recycling centers.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase tracking-wider text-[#4B6358] border-b border-[#E2EAE5]">
                  <tr>
                    <th className="py-3 pr-4">Recycling Facility</th>
                    <th className="py-3 px-4">Processed Streams</th>
                    <th className="py-3 px-4">Recycled Weight</th>
                    <th className="py-3 px-4">Non-Recycled</th>
                    <th className="py-3 pl-4 text-right">Recovery Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2EAE5]">
                  {data.recyclingCenterPerformance.map((row) => (
                    <tr
                      key={row.center}
                      className="hover:bg-[#F6F8F7] transition-colors"
                    >
                      <td className="py-3 pr-4 font-semibold text-[#0B261E]">
                        {row.center}
                      </td>
                      <td className="py-3 px-4">{row.batchesProcessed}</td>
                      <td className="py-3 px-4 font-semibold text-[#15803D]">
                        {formatWeight(row.recycledKg)}
                      </td>
                      <td className="py-3 px-4 text-[#4B6358]">
                        {formatWeight(row.nonRecycledKg)}
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <Badge variant="emerald">{row.recoveryRatePct}%</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
