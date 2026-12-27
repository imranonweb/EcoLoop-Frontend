"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  PlusCircle,
  Scale,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate, formatWeight } from "@/lib/utils";
import type { CollectionRequest } from "@/types";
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

export function CustomerDashboardClient({ userName }: { userName: string }) {
  const [data, setData] = useState<CustomerAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; data: CustomerAnalyticsData }>(
      "/api/analytics/customer"
    )
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load dashboard"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
        <div className="grid lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-5 h-72 rounded-2xl" />
          <Skeleton className="lg:col-span-7 h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  const s = data?.summary || {
    totalRequests: 0,
    pendingRequests: 0,
    scheduledPickups: 0,
    completedCollections: 0,
    totalWasteCollectedKg: 0,
    totalRecycledWasteKg: 0,
    totalAmountPaid: 0,
  };

  const chartStatusData = (data?.statusOverview || []).map((row) => ({
    name: row.status.replace("_", " "),
    count: row.count,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
            Welcome back, {userName}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track your waste pickup requests, verified weights, payments, and
            recycling impact.
          </p>
        </div>
        <Button asChild variant="emerald">
          <Link href="/dashboard/request-pickup">
            <PlusCircle className="h-4 w-4" />
            Request Waste Pickup
          </Link>
        </Button>
      </div>

      {/* 6 Required Customer Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard
          label="Total Requests"
          value={s.totalRequests}
          icon={ClipboardList}
          tone="pine"
        />
        <KpiCard
          label="Pending Requests"
          value={s.pendingRequests}
          subtitle="Requested & Approved"
          icon={Clock}
          tone="amber"
        />
        <KpiCard
          label="Scheduled Pickups"
          value={s.scheduledPickups}
          subtitle="Confirmed slots"
          icon={CalendarClock}
          tone="blue"
        />
        <KpiCard
          label="Completed Collections"
          value={s.completedCollections}
          subtitle="Sorted & recycled"
          icon={CheckCircle2}
          tone="emerald"
        />
        <KpiCard
          label="Total Waste Collected"
          value={formatWeight(s.totalWasteCollectedKg)}
          subtitle={`Recycled: ${formatWeight(s.totalRecycledWasteKg)}`}
          icon={Scale}
          tone="emerald"
        />
        <KpiCard
          label="Total Amount Paid"
          value={formatCurrency(s.totalAmountPaid)}
          subtitle="Verified Stripe payments"
          icon={CreditCard}
          tone="purple"
        />
      </div>

      {/* Status Overview + Recent Collection Requests */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Request Status Overview</CardTitle>
            <CardDescription>
              Distribution of your collection requests by lifecycle stage.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {chartStatusData.length === 0 ? (
              <div className="h-60 flex items-center justify-center text-xs text-muted-foreground text-center px-4">
                Submit your first waste pickup request to see your live status
                breakdown here.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartStatusData}
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe5" />
                    <XAxis type="number" allowDecimals={false} fontSize={11} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={110}
                      fontSize={11}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#dde4dc",
                        fontSize: "12px",
                      }}
                    />
                    <Bar
                      dataKey="count"
                      name="Requests"
                      fill="#16A34A"
                      radius={[0, 8, 8, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Recent Collection Requests</CardTitle>
              <CardDescription>
                Your 5 latest doorstep waste pickup orders.
              </CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/requests">
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {!data?.recentRequests?.length ? (
              <div className="py-12 text-center space-y-3">
                <p className="text-sm text-muted-foreground">
                  You haven&apos;t submitted any collection requests yet.
                </p>
                <Button asChild variant="emerald" size="sm">
                  <Link href="/dashboard/request-pickup">
                    Book Your First Pickup
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {data.recentRequests.map((req) => (
                  <div
                    key={req._id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/requests/${req._id}`}
                        className="font-bold text-sm text-[#0F3D2E] hover:text-[#16A34A] hover:underline"
                      >
                        {req.requestNumber}
                      </Link>
                      <p className="text-xs text-muted-foreground truncate">
                        {req.items.map((i) => i.categoryName).join(", ")} ·{" "}
                        {formatDate(req.confirmedPickupDate || req.preferredDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold text-foreground">
                        {req.finalFee !== null && req.finalFee !== undefined
                          ? formatCurrency(req.finalFee)
                          : `${formatCurrency(req.estimatedFee)} (est.)`}
                      </span>
                      <RequestStatusBadge status={req.requestStatus} />
                      <PaymentStatusBadge status={req.paymentStatus} />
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
