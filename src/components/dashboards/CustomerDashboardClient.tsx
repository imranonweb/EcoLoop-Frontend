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
  Leaf,
  PlusCircle,
  RefreshCw,
  Scale,
  X,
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
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const CustomerStatusChart = dynamic(
  () =>
    import("@/components/dashboards/charts/CustomerStatusChart").then(
      (mod) => mod.CustomerStatusChart
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-64 w-full rounded-2xl" />,
  }
);

interface CustomerAnalyticsData {
  summary: {
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedCollections: number;
    totalWasteCollectedKg: number;
    totalRecycledWasteKg: number;
    totalAmountPaid: number;
  };
  statusOverview: { status: string; count: number }[];
  recentRequests: CollectionRequest[];
}

type QueueFilter = "ALL" | "PENDING" | "SCHEDULED" | "AWAITING_PAYMENT" | "COMPLETED";

export function CustomerDashboardClient({ userName }: { userName: string }) {
  const [data, setData] = useState<CustomerAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [queueFilter, setQueueFilter] = useState<QueueFilter>("ALL");

  const loadAnalytics = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await apiFetch<{ success: boolean; data: CustomerAnalyticsData }>(
        "/api/analytics/customer"
      );
      setData(res.data);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load dashboard"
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
    totalRequests: 0,
    pendingRequests: 0,
    scheduledPickups: 0,
    completedCollections: 0,
    totalWasteCollectedKg: 0,
    totalRecycledWasteKg: 0,
    totalAmountPaid: 0,
  };

  const chartStatusData = useMemo(
    () =>
      (data?.statusOverview || []).map((row) => ({
        name: row.status.replace("_", " "),
        count: row.count,
      })),
    [data?.statusOverview]
  );

  const filteredRequests = useMemo(() => {
    const list = data?.recentRequests || [];
    if (queueFilter === "ALL") return list;
    if (queueFilter === "PENDING") {
      return list.filter((r) =>
        ["REQUESTED", "APPROVED"].includes(r.requestStatus)
      );
    }
    return list.filter((r) => r.requestStatus === queueFilter);
  }, [data?.recentRequests, queueFilter]);

  const recoveryRate =
    s.totalWasteCollectedKg > 0
      ? Math.min(
          100,
          Math.round((s.totalRecycledWasteKg / s.totalWasteCollectedKg) * 100)
        )
      : 0;
  const co2SavedKg = Number((s.totalRecycledWasteKg * 1.9).toFixed(1));

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <Skeleton className="h-9 w-56 sm:w-72 rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 sm:h-28 w-full rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
          <Skeleton className="lg:col-span-5 h-64 sm:h-72 rounded-2xl" />
          <Skeleton className="lg:col-span-7 h-64 sm:h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold text-[#0B261E] truncate">
            Welcome back, {userName}
          </h1>
          <p className="text-xs sm:text-sm text-[#4B6358] mt-0.5 sm:mt-1">
            Tap any KPI tile to filter your pickup queue, pay fees, or track impact.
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
          <Button asChild variant="emerald" size="sm" className="rounded-full h-8.5 sm:h-9 px-3.5 sm:px-5 text-xs sm:text-sm">
            <Link href="/dashboard/request-pickup">
              <PlusCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Request Pickup
            </Link>
          </Button>
        </div>
      </div>

      {/* 6 Interactive Bento KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
        <KpiCard
          label="Total Requests"
          value={<AnimatedCounter value={s.totalRequests} />}
          subtitle="All submitted pickups"
          hint={queueFilter === "ALL" ? "Showing all" : "Click to show all"}
          icon={ClipboardList}
          tone="pine"
          active={queueFilter === "ALL"}
          onClick={() => setQueueFilter("ALL")}
        />
        <KpiCard
          label="Pending Requests"
          value={<AnimatedCounter value={s.pendingRequests} />}
          subtitle="Requested & Approved"
          hint="Click to filter queue"
          icon={Clock}
          tone="amber"
          active={queueFilter === "PENDING"}
          onClick={() =>
            setQueueFilter((cur) => (cur === "PENDING" ? "ALL" : "PENDING"))
          }
        />
        <KpiCard
          label="Scheduled Pickups"
          value={<AnimatedCounter value={s.scheduledPickups} />}
          subtitle="Confirmed operator slots"
          hint="Click to filter queue"
          icon={CalendarClock}
          tone="blue"
          active={queueFilter === "SCHEDULED"}
          onClick={() =>
            setQueueFilter((cur) => (cur === "SCHEDULED" ? "ALL" : "SCHEDULED"))
          }
        />
        <KpiCard
          label="Completed Collections"
          value={<AnimatedCounter value={s.completedCollections} />}
          subtitle="Sorted & recycled"
          hint="Click to filter queue"
          icon={CheckCircle2}
          tone="emerald"
          active={queueFilter === "COMPLETED"}
          onClick={() =>
            setQueueFilter((cur) => (cur === "COMPLETED" ? "ALL" : "COMPLETED"))
          }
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
          subtitle={`Recycled: ${formatWeight(s.totalRecycledWasteKg)}`}
          icon={Scale}
          tone="emerald"
        />
        <KpiCard
          label="Total Amount Paid"
          value={
            <AnimatedCounter
              value={s.totalAmountPaid}
              prefix="$"
              decimals={2}
            />
          }
          subtitle="Verified Stripe payments"
          hint="View payment receipts →"
          icon={CreditCard}
          tone="purple"
          href="/dashboard/payments"
        />
      </div>

      {/* Environmental Impact Bento Strip */}
      <div className="rounded-2xl sm:rounded-3xl bg-[#0B261E] text-white p-4 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-center">
        <div className="md:col-span-5 space-y-1.5 sm:space-y-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 sm:px-3 py-0.5 sm:py-1 text-[11px] sm:text-xs font-semibold text-[#86EFAC]">
            <Leaf className="h-3.5 w-3.5" />
            Your Circular Impact
          </span>
          <h2 className="font-heading text-lg sm:text-2xl font-medium leading-snug">
            {co2SavedKg > 0
              ? `You've helped avoid ~${co2SavedKg} kg of CO₂e`
              : "Start recycling to track your CO₂ savings"}
          </h2>
        </div>
        <div className="md:col-span-7 space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] sm:text-xs">
            <span className="text-white/75">Verified Material Recovery Rate</span>
            <span className="font-mono font-semibold text-[#86EFAC]">
              {recoveryRate}% ({formatWeight(s.totalRecycledWasteKg)} /{" "}
              {formatWeight(s.totalWasteCollectedKg)})
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-white/12 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#86EFAC] transition-all duration-700"
              style={{ width: `${recoveryRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Interactive Status Chart + Actionable Recent Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        <Card className="lg:col-span-5 rounded-2xl sm:rounded-3xl border-[#E2EAE5] min-w-0">
          <CardHeader className="p-4 sm:p-6 pb-2 sm:pb-4">
            <CardTitle className="text-base sm:text-lg">Request Status Overview</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Distribution of your collection requests by lifecycle stage.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
            <CustomerStatusChart data={chartStatusData} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-7 rounded-2xl sm:rounded-3xl border-[#E2EAE5] min-w-0">
          <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="min-w-0">
              <CardTitle className="text-base sm:text-lg">Recent Collection Requests</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Filter by status or jump straight to action.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {queueFilter !== "ALL" && (
                <button
                  type="button"
                  onClick={() => setQueueFilter("ALL")}
                  className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-2.5 py-1 text-xs font-semibold text-[#15803D] cursor-pointer"
                >
                  {queueFilter.replace("_", " ")}
                  <X className="h-3 w-3" />
                </button>
              )}
              <Button asChild variant="outline" size="sm" className="rounded-full">
                <Link href="/dashboard/requests">
                  View All
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {!filteredRequests.length ? (
              <div className="py-12 text-center space-y-3">
                <p className="text-sm text-[#4B6358]">
                  {queueFilter === "ALL"
                    ? "You haven't submitted any collection requests yet."
                    : `No recent requests match "${queueFilter.replace("_", " ")}".`}
                </p>
                {queueFilter !== "ALL" ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => setQueueFilter("ALL")}
                  >
                    Show All Recent Requests
                  </Button>
                ) : (
                  <Button asChild variant="emerald" size="sm" className="rounded-full">
                    <Link href="/dashboard/request-pickup">
                      Book Your First Pickup
                    </Link>
                  </Button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-[#E2EAE5]">
                {filteredRequests.map((req) => (
                  <div
                    key={req._id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/requests/${req._id}`}
                        className="font-bold text-sm text-[#0B261E] hover:text-[#15803D] hover:underline"
                      >
                        {req.requestNumber}
                      </Link>
                      <p className="text-xs text-[#4B6358] truncate">
                        {req.items.map((i) => i.categoryName).join(", ")} ·{" "}
                        {formatDate(req.confirmedPickupDate || req.preferredDate)}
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
                      <Button
                        asChild
                        size="sm"
                        variant={
                          req.requestStatus === "AWAITING_PAYMENT"
                            ? "emerald"
                            : "outline"
                        }
                        className="h-7 rounded-full px-3 text-xs"
                      >
                        <Link href={`/dashboard/requests/${req._id}`}>
                          {req.requestStatus === "AWAITING_PAYMENT"
                            ? "Pay Now"
                            : "Track"}
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
