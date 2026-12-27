"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Inbox,
  PackageCheck,
  Scale,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatDate, formatWeight } from "@/lib/utils";
import type { CollectionRequest } from "@/types";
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

const PIE_COLORS = [
  "#0F3D2E",
  "#16A34A",
  "#0EA5E9",
  "#D97706",
  "#7C3AED",
  "#14B8A6",
];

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

export function OperatorDashboardClient({ userName }: { userName: string }) {
  const [data, setData] = useState<OperatorAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; data: OperatorAnalyticsData }>(
      "/api/analytics/operator"
    )
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to load operator analytics"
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
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  const s = data?.summary || {
    totalAssignedRequests: 0,
    newAssignedRequests: 0,
    scheduledPickups: 0,
    collectedRequests: 0,
    completedRequests: 0,
    totalCollectedWasteKg: 0,
    totalRecycledWasteKg: 0,
  };

  const pieData = (data?.categoryDistribution || []).map((row) => ({
    name: row.category,
    value: row.collectedKg > 0 ? row.collectedKg : row.estimatedKg,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
            Operator Dashboard — {userName}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Live metrics and charts computed strictly from your assigned
            collection requests.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/operator/recycling">Sorting &amp; Recycling</Link>
          </Button>
          <Button asChild variant="emerald" size="sm">
            <Link href="/operator/requests">
              My Assigned Requests
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* 5 Required Summary Cards + Total Collected Weight */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard
          label="Total Assigned Requests"
          value={s.totalAssignedRequests}
          icon={ClipboardList}
          tone="pine"
        />
        <KpiCard
          label="New Assigned Requests"
          value={s.newAssignedRequests}
          subtitle="Awaiting pickup scheduling"
          icon={Inbox}
          tone="amber"
        />
        <KpiCard
          label="Scheduled Pickups"
          value={s.scheduledPickups}
          subtitle="Ready for doorstep collection"
          icon={CalendarClock}
          tone="blue"
        />
        <KpiCard
          label="Collected Requests"
          value={s.collectedRequests}
          subtitle="Collected, awaiting pay & paid"
          icon={PackageCheck}
          tone="purple"
        />
        <KpiCard
          label="Completed Requests"
          value={s.completedRequests}
          subtitle="Fully sorted & closed"
          icon={CheckCircle2}
          tone="emerald"
        />
        <KpiCard
          label="Total Collected Waste"
          value={formatWeight(s.totalCollectedWasteKg)}
          subtitle={`Recycled: ${formatWeight(s.totalRecycledWasteKg)}`}
          icon={Scale}
          tone="emerald"
        />
      </div>

      {/* 3 Required Operator Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Collection Statistics</CardTitle>
            <CardDescription>
              Assigned requests vs. completed pickups per month.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!data?.collectionStatistics?.length ? (
              <div className="h-64 flex items-center justify-center text-xs text-muted-foreground">
                No assigned request history yet.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.collectionStatistics}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe5" />
                    <XAxis dataKey="month" fontSize={11} />
                    <YAxis allowDecimals={false} fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#dde4dc",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar
                      dataKey="requests"
                      name="Assigned"
                      fill="#0F3D2E"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="completed"
                      name="Completed"
                      fill="#16A34A"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Waste Category Distribution</CardTitle>
            <CardDescription>
              Weight distribution (kg) across waste categories you handle.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!pieData.length ? (
              <div className="h-64 flex items-center justify-center text-xs text-muted-foreground">
                Category distribution appears once requests are assigned.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {pieData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number) => `${val} kg`}
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#dde4dc",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Total Collected Waste Weight Trend + Recent Assigned */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Total Collected Waste Weight (kg)</CardTitle>
            <CardDescription>
              Verified actual kilograms collected across months.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!data?.collectionStatistics?.length ? (
              <div className="h-60 flex items-center justify-center text-xs text-muted-foreground">
                Weight trend populates as you record actual collected weights.
              </div>
            ) : (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.collectionStatistics}>
                    <defs>
                      <linearGradient id="opWeightGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#16A34A" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#16A34A" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe5" />
                    <XAxis dataKey="month" fontSize={11} />
                    <YAxis fontSize={11} />
                    <Tooltip
                      formatter={(val: number) => `${val} kg`}
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#dde4dc",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="collectedKg"
                      name="Collected (kg)"
                      stroke="#16A34A"
                      strokeWidth={2.5}
                      fill="url(#opWeightGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Assigned Pickups</CardTitle>
              <CardDescription>Quick jump to your active queue.</CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/operator/requests">All Assigned</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {!data?.recentAssigned?.length ? (
              <p className="py-12 text-center text-xs text-muted-foreground">
                No assigned pickups yet.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {data.recentAssigned.map((req) => (
                  <div
                    key={req._id}
                    className="py-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/operator/requests/${req._id}`}
                        className="font-bold text-sm text-[#0F3D2E] hover:text-[#16A34A] hover:underline"
                      >
                        {req.requestNumber}
                      </Link>
                      <p className="text-xs text-muted-foreground truncate">
                        {req.customerName} · {req.serviceAreaName} ·{" "}
                        {formatDate(req.confirmedPickupDate || req.preferredDate)}
                      </p>
                    </div>
                    <RequestStatusBadge status={req.requestStatus} />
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
