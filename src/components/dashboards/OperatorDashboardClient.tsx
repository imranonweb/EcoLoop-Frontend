"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Inbox,
  PackageCheck,
  RefreshCw,
  Scale,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { cn, formatDate, formatWeight } from "@/lib/utils";
import type { CollectionRequest } from "@/types";
import { AnimatedCounter } from "@/components/shared/AnimatedCounter";
import { KpiCard } from "@/components/shared/KpiCard";
import { RequestStatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const OperatorChartsPanel = dynamic(
  () =>
    import("@/components/dashboards/charts/OperatorChartsPanel").then(
      (mod) => mod.OperatorChartsPanel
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

interface OperatorAnalyticsData {
  summary: {
    totalAssignedRequests: number;
    newAssignedRequests: number;
    scheduledPickups: number;
    collectedRequests: number;
    completedRequests: number;
    totalCollectedWasteKg: number;
    totalRecycledWasteKg: number;
  };
  collectionStatistics: {
    month: string;
    requests: number;
    completed: number;
    collectedKg: number;
  }[];
  categoryDistribution: {
    category: string;
    collectedKg: number;
    estimatedKg: number;
    count: number;
  }[];
  recentAssigned: CollectionRequest[];
}

type OpQueueTab = "ALL" | "APPROVED" | "SCHEDULED" | "COLLECTED_OR_PAID" | "COMPLETED";

function getOperatorActionLabel(status: string): string {
  switch (status) {
    case "APPROVED":
      return "Confirm Schedule";
    case "SCHEDULED":
      return "Record Weights";
    case "COLLECTED":
      return "Confirm Fee";
    case "PAID":
      return "Sort & Recycle";
    default:
      return "Inspect";
  }
}

export function OperatorDashboardClient({ userName }: { userName: string }) {
  const [data, setData] = useState<OperatorAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [queueTab, setQueueTab] = useState<OpQueueTab>("ALL");
  const [chartView, setChartView] = useState<"all" | "volume" | "weight">("all");

  const loadAnalytics = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await apiFetch<{ success: boolean; data: OperatorAnalyticsData }>(
        "/api/analytics/operator"
      );
      setData(res.data);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to load operator analytics"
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
    totalAssignedRequests: 0,
    newAssignedRequests: 0,
    scheduledPickups: 0,
    collectedRequests: 0,
    completedRequests: 0,
    totalCollectedWasteKg: 0,
    totalRecycledWasteKg: 0,
  };

  const pieData = useMemo(
    () =>
      (data?.categoryDistribution || []).map((row) => ({
        name: row.category,
        value: row.collectedKg > 0 ? row.collectedKg : row.estimatedKg,
      })),
    [data?.categoryDistribution]
  );

  const filteredQueue = useMemo(() => {
    const list = data?.recentAssigned || [];
    if (queueTab === "ALL") return list;
    if (queueTab === "COLLECTED_OR_PAID") {
      return list.filter((r) =>
        ["COLLECTED", "AWAITING_PAYMENT", "PAID"].includes(r.requestStatus)
      );
    }
    return list.filter((r) => r.requestStatus === queueTab);
  }, [data?.recentAssigned, queueTab]);

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <Skeleton className="h-9 w-56 sm:w-72 rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 sm:h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          <Skeleton className="h-64 sm:h-72 rounded-2xl sm:rounded-3xl" />
          <Skeleton className="h-64 sm:h-72 rounded-2xl sm:rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold text-[#0B261E] truncate">
            Operator Dispatch — {userName}
          </h1>
          <p className="text-xs sm:text-sm text-[#4B6358] mt-0.5 sm:mt-1">
            Tap any KPI tile or dispatch tab to filter your live pickup queue.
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
          <Button asChild variant="outline" size="sm" className="rounded-full h-8.5 sm:h-9 text-xs sm:text-sm">
            <Link href="/operator/recycling">Sorting &amp; Recycling</Link>
          </Button>
          <Button asChild variant="emerald" size="sm" className="rounded-full h-8.5 sm:h-9 px-3.5 sm:px-4 text-xs sm:text-sm">
            <Link href="/operator/requests">
              All Assigned
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* 6 Interactive Bento KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
        <KpiCard
          label="Total Assigned Requests"
          value={<AnimatedCounter value={s.totalAssignedRequests} />}
          hint={queueTab === "ALL" ? "Showing full queue" : "Click to show all"}
          icon={ClipboardList}
          tone="pine"
          active={queueTab === "ALL"}
          onClick={() => setQueueTab("ALL")}
        />
        <KpiCard
          label="New Assigned Requests"
          value={<AnimatedCounter value={s.newAssignedRequests} />}
          subtitle="Awaiting pickup scheduling"
          hint="Click to filter queue"
          icon={Inbox}
          tone="amber"
          active={queueTab === "APPROVED"}
          onClick={() =>
            setQueueTab((cur) => (cur === "APPROVED" ? "ALL" : "APPROVED"))
          }
        />
        <KpiCard
          label="Scheduled Pickups"
          value={<AnimatedCounter value={s.scheduledPickups} />}
          subtitle="Ready for doorstep weighing"
          hint="Click to filter queue"
          icon={CalendarClock}
          tone="blue"
          active={queueTab === "SCHEDULED"}
          onClick={() =>
            setQueueTab((cur) => (cur === "SCHEDULED" ? "ALL" : "SCHEDULED"))
          }
        />
        <KpiCard
          label="Collected Requests"
          value={<AnimatedCounter value={s.collectedRequests} />}
          subtitle="Collected, awaiting pay & paid"
          hint="Click to filter queue"
          icon={PackageCheck}
          tone="purple"
          active={queueTab === "COLLECTED_OR_PAID"}
          onClick={() =>
            setQueueTab((cur) =>
              cur === "COLLECTED_OR_PAID" ? "ALL" : "COLLECTED_OR_PAID"
            )
          }
        />
        <KpiCard
          label="Completed Requests"
          value={<AnimatedCounter value={s.completedRequests} />}
          subtitle="Fully sorted & closed"
          hint="Click to filter queue"
          icon={CheckCircle2}
          tone="emerald"
          active={queueTab === "COMPLETED"}
          onClick={() =>
            setQueueTab((cur) => (cur === "COMPLETED" ? "ALL" : "COMPLETED"))
          }
        />
        <KpiCard
          label="Total Collected Waste"
          value={
            <AnimatedCounter
              value={s.totalCollectedWasteKg}
              decimals={1}
              suffix=" kg"
            />
          }
          subtitle={`Recycled: ${formatWeight(s.totalRecycledWasteKg)}`}
          icon={Scale}
          tone="emerald"
        />
      </div>

      {/* Live Actionable Dispatch Queue */}
      <Card className="rounded-2xl sm:rounded-3xl border-[#E2EAE5] min-w-0">
        <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-base sm:text-lg">Active Dispatch Queue</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Filter by stage and jump straight to scheduling, weighing, or sorting.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "ALL", label: "All" },
                { id: "APPROVED", label: "Needs Schedule" },
                { id: "SCHEDULED", label: "Ready to Weigh" },
                { id: "COLLECTED_OR_PAID", label: "Collected / Paid" },
                { id: "COMPLETED", label: "Completed" },
              ] as { id: OpQueueTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setQueueTab(tab.id)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer",
                  queueTab === tab.id
                    ? "bg-[#0B261E] text-white"
                    : "bg-[#F1F5F3] text-[#4B6358] hover:bg-[#E2EAE5] hover:text-[#0B261E]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {!filteredQueue.length ? (
            <p className="py-10 text-center text-sm text-[#4B6358]">
              No assigned pickups in this stage right now.
            </p>
          ) : (
            <div className="divide-y divide-[#E2EAE5]">
              {filteredQueue.map((req) => (
                <div
                  key={req._id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/operator/requests/${req._id}`}
                      className="font-bold text-sm text-[#0B261E] hover:text-[#15803D] hover:underline"
                    >
                      {req.requestNumber}
                    </Link>
                    <p className="text-xs text-[#4B6358] truncate">
                      {req.customerName} · {req.serviceAreaName} ·{" "}
                      {formatDate(req.confirmedPickupDate || req.preferredDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <RequestStatusBadge status={req.requestStatus} />
                    <Button
                      asChild
                      size="sm"
                      variant={
                        ["APPROVED", "SCHEDULED", "PAID"].includes(
                          req.requestStatus
                        )
                          ? "emerald"
                          : "outline"
                      }
                      className="h-7.5 rounded-full px-3.5 text-xs"
                    >
                      <Link href={`/operator/requests/${req._id}`}>
                        {getOperatorActionLabel(req.requestStatus)}
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Interactive Chart Lens Controls + Lazy-Loaded Charts */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-xl font-semibold text-[#0B261E]">
            Field Performance Analytics
          </h2>
          <div className="inline-flex rounded-full border border-[#E2EAE5] bg-white p-1">
            {(
              [
                { id: "all", label: "All Charts" },
                { id: "volume", label: "Request Volume" },
                { id: "weight", label: "Weight Trend" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setChartView(opt.id)}
                className={cn(
                  "rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
                  chartView === opt.id
                    ? "bg-[#0B261E] text-white"
                    : "text-[#4B6358] hover:text-[#0B261E]"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <OperatorChartsPanel
          collectionStatistics={data?.collectionStatistics || []}
          pieData={pieData}
          viewMode={chartView}
        />
      </div>
    </div>
  );
}
