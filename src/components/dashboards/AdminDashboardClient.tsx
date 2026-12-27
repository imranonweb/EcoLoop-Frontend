"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  Factory,
  Recycle,
  Scale,
  Truck,
  Users,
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
import { formatCurrency, formatWeight } from "@/lib/utils";
import { KpiCard } from "@/components/shared/KpiCard";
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

const RECYCLE_COLORS = ["#16A34A", "#D97706"];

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
}

export function AdminDashboardClient({ userName }: { userName: string }) {
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; data: AdminAnalyticsData }>(
      "/api/analytics/admin"
    )
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to load admin analytics"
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
        <Skeleton className="h-10 w-80" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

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

  const statusData = (data?.statusDistribution || []).map((r) => ({
    name: r.status.replace("_", " "),
    count: r.count,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
            Admin Analytics Overview
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Welcome back, {userName}. Real-time platform KPIs and MongoDB
            aggregation insights.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/categories">Categories</Link>
          </Button>
          <Button asChild variant="emerald" size="sm">
            <Link href="/admin/requests">Manage Requests</Link>
          </Button>
        </div>
      </div>

      {/* 9 Required Admin Summary Cards (§5.3 A) */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard
          label="Total Customers"
          value={s.totalCustomers}
          icon={Users}
          tone="pine"
        />
        <KpiCard
          label="Total Operators"
          value={s.totalOperators}
          icon={Truck}
          tone="blue"
        />
        <KpiCard
          label="Total Collection Requests"
          value={s.totalCollectionRequests}
          icon={ClipboardList}
          tone="pine"
        />
        <KpiCard
          label="Pending Requests"
          value={s.pendingRequests}
          subtitle="Awaiting Admin approval"
          icon={Clock}
          tone="amber"
        />
        <KpiCard
          label="Scheduled Pickups"
          value={s.scheduledPickups}
          subtitle="Confirmed by Operators"
          icon={CalendarClock}
          tone="blue"
        />
        <KpiCard
          label="Completed Requests"
          value={s.completedRequests}
          subtitle="Fully recycled & closed"
          icon={CheckCircle2}
          tone="emerald"
        />
        <KpiCard
          label="Total Waste Collected"
          value={formatWeight(s.totalWasteCollectedKg)}
          icon={Scale}
          tone="purple"
        />
        <KpiCard
          label="Total Recycled Waste"
          value={formatWeight(s.totalRecycledWasteKg)}
          subtitle={`${recoveryPct}% recovery rate`}
          icon={Recycle}
          tone="emerald"
        />
        <KpiCard
          label="Total Revenue"
          value={formatCurrency(s.totalRevenue)}
          subtitle="Verified Stripe payments"
          icon={DollarSign}
          tone="emerald"
        />
      </div>

      {/* Row 1: Monthly Collection Requests & Monthly Revenue */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Collection Requests</CardTitle>
            <CardDescription>
              Request volume and collected kilograms by month.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!data?.monthlyCollectionRequests?.length ? (
              <div className="h-64 flex items-center justify-center text-xs text-muted-foreground">
                Monthly collection statistics will appear as requests are
                submitted.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlyCollectionRequests}>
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
                      name="Requests"
                      fill="#0F3D2E"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="collectedKg"
                      name="Collected (kg)"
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
            <CardTitle>Monthly Revenue (USD)</CardTitle>
            <CardDescription>
              Verified Stripe payment revenue aggregated by month.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!data?.monthlyRevenue?.length ? (
              <div className="h-64 flex items-center justify-center text-xs text-muted-foreground">
                Revenue chart will populate after verified Stripe payments.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthlyRevenue}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#16A34A" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#16A34A" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe5" />
                    <XAxis dataKey="month" fontSize={11} />
                    <YAxis fontSize={11} />
                    <Tooltip
                      formatter={(val: number) => formatCurrency(val)}
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#dde4dc",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue ($)"
                      stroke="#16A34A"
                      strokeWidth={2.5}
                      fill="url(#revGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Waste Category Distribution & Recycled vs Non-Recycled */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Waste Category Distribution</CardTitle>
            <CardDescription>
              Total collected vs. recycled kilograms across active waste
              streams.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!data?.wasteByCategory?.length ? (
              <div className="h-68 flex items-center justify-center text-xs text-muted-foreground">
                Category analytics will populate once pickups are logged.
              </div>
            ) : (
              <div className="h-68 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.wasteByCategory}
                    layout="vertical"
                    margin={{ left: 20, right: 16 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe5" />
                    <XAxis type="number" fontSize={11} />
                    <YAxis
                      type="category"
                      dataKey="category"
                      width={130}
                      fontSize={11}
                    />
                    <Tooltip
                      formatter={(val: number) => `${val} kg`}
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#dde4dc",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar
                      dataKey="collectedKg"
                      name="Collected (kg)"
                      fill="#0F3D2E"
                      radius={[0, 6, 6, 0]}
                    />
                    <Bar
                      dataKey="recycledKg"
                      name="Recycled (kg)"
                      fill="#16A34A"
                      radius={[0, 6, 6, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recycled vs Non-Recycled</CardTitle>
              <CardDescription>
                Sorted material recovery split (kg).
              </CardDescription>
            </div>
            <Badge variant="emerald">{recoveryPct}% Recycled</Badge>
          </CardHeader>
          <CardContent>
            {totalSorted <= 0 ? (
              <div className="h-68 flex items-center justify-center text-xs text-muted-foreground text-center px-4">
                Sorting split appears after Operators record recycling weights
                for paid pickups.
              </div>
            ) : (
              <div className="h-68 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data?.recycledVsNonRecycled || []}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={90}
                      paddingAngle={4}
                    >
                      {(data?.recycledVsNonRecycled || []).map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={RECYCLE_COLORS[idx % RECYCLE_COLORS.length]}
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

      {/* Row 3: Request Status Distribution & Area-Wise Collection Stats */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Collection Request Status Distribution</CardTitle>
            <CardDescription>
              Live count of all requests grouped by workflow state.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!statusData.length ? (
              <div className="h-64 flex items-center justify-center text-xs text-muted-foreground">
                No requests recorded yet.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe5" />
                    <XAxis dataKey="name" fontSize={10} />
                    <YAxis allowDecimals={false} fontSize={11} />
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
                      fill="#0EA5E9"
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
            <CardTitle>Area-Wise Collection Statistics</CardTitle>
            <CardDescription>
              Requests and collected kilograms per active service area.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!data?.areaStats?.length ? (
              <div className="h-64 flex items-center justify-center text-xs text-muted-foreground">
                Area-wise statistics populate as requests arrive across zones.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.areaStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe5" />
                    <XAxis dataKey="area" fontSize={11} />
                    <YAxis fontSize={11} />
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
                      name="Requests"
                      fill="#0F3D2E"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="collectedKg"
                      name="Collected (kg)"
                      fill="#D97706"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 4: Recycling Center Performance (Challenge 3 #6) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Factory className="h-5 w-5 text-[#16A34A]" />
              Recycling Center Performance
            </CardTitle>
            <CardDescription>
              Material recovery volume and efficiency across partner facilities.
            </CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/recycling-centers">Manage Centers</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {!data?.recyclingCenterPerformance?.length ? (
            <p className="py-10 text-center text-xs text-muted-foreground">
              Facility performance metrics appear once Operators assign sorted
              waste streams to recycling centers.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                  <tr>
                    <th className="py-3 pr-4">Recycling Facility</th>
                    <th className="py-3 px-4">Processed Streams</th>
                    <th className="py-3 px-4">Recycled Weight</th>
                    <th className="py-3 px-4">Non-Recycled</th>
                    <th className="py-3 pl-4 text-right">Recovery Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.recyclingCenterPerformance.map((row) => (
                    <tr key={row.center}>
                      <td className="py-3 pr-4 font-semibold text-[#0F3D2E]">
                        {row.center}
                      </td>
                      <td className="py-3 px-4">{row.batchesProcessed}</td>
                      <td className="py-3 px-4 font-semibold text-[#16A34A]">
                        {formatWeight(row.recycledKg)}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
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
