"use client";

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
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const RECYCLE_COLORS = ["#15803D", "#D97706"];

interface AdminChartsPanelProps {
  lens: "all" | "revenue" | "materials" | "zones";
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
  statusData: { name: string; count: number }[];
  areaStats: {
    area: string;
    city: string;
    requests: number;
    completed: number;
    collectedKg: number;
  }[];
  totalSorted: number;
  recoveryPct: number;
}

export function AdminChartsPanel({
  lens,
  monthlyCollectionRequests,
  monthlyRevenue,
  wasteByCategory,
  recycledVsNonRecycled,
  statusData,
  areaStats,
  totalSorted,
  recoveryPct,
}: AdminChartsPanelProps) {
  return (
    <div className="space-y-5">
      {(lens === "all" || lens === "revenue") && (
        <div className="grid lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Collection Requests</CardTitle>
              <CardDescription>
                Request volume and collected kilograms by month.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!monthlyCollectionRequests.length ? (
                <div className="h-64 flex items-center justify-center text-xs text-muted-foreground">
                  Monthly collection statistics will appear as requests are
                  submitted.
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyCollectionRequests}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2eae5" />
                      <XAxis dataKey="month" fontSize={11} />
                      <YAxis allowDecimals={false} fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "14px",
                          borderColor: "#e2eae5",
                          fontSize: "12px",
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Bar
                        dataKey="requests"
                        name="Requests"
                        fill="#0B261E"
                        radius={[6, 6, 0, 0]}
                      />
                      <Bar
                        dataKey="collectedKg"
                        name="Collected (kg)"
                        fill="#15803D"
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
              {!monthlyRevenue.length ? (
                <div className="h-64 flex items-center justify-center text-xs text-muted-foreground">
                  Revenue chart will populate after verified Stripe payments.
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyRevenue}>
                      <defs>
                        <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#15803D" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#15803D" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2eae5" />
                      <XAxis dataKey="month" fontSize={11} />
                      <YAxis fontSize={11} />
                      <Tooltip
                        formatter={(val: number) => formatCurrency(val)}
                        contentStyle={{
                          borderRadius: "14px",
                          borderColor: "#e2eae5",
                          fontSize: "12px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue ($)"
                        stroke="#15803D"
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
      )}

      {(lens === "all" || lens === "materials") && (
        <div className="grid lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Waste Category Distribution</CardTitle>
              <CardDescription>
                Total collected vs. recycled kilograms across active streams.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!wasteByCategory.length ? (
                <div className="h-68 flex items-center justify-center text-xs text-muted-foreground">
                  Category analytics will populate once pickups are logged.
                </div>
              ) : (
                <div className="h-68 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={wasteByCategory}
                      layout="vertical"
                      margin={{ left: 20, right: 16 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2eae5" />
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
                          borderRadius: "14px",
                          borderColor: "#e2eae5",
                          fontSize: "12px",
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Bar
                        dataKey="collectedKg"
                        name="Collected (kg)"
                        fill="#0B261E"
                        radius={[0, 6, 6, 0]}
                      />
                      <Bar
                        dataKey="recycledKg"
                        name="Recycled (kg)"
                        fill="#15803D"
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
                        data={recycledVsNonRecycled}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={90}
                        paddingAngle={4}
                      >
                        {recycledVsNonRecycled.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={RECYCLE_COLORS[idx % RECYCLE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: number) => `${val} kg`}
                        contentStyle={{
                          borderRadius: "14px",
                          borderColor: "#e2eae5",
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
      )}

      {(lens === "all" || lens === "zones") && (
        <div className="grid lg:grid-cols-2 gap-5">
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
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2eae5" />
                      <XAxis dataKey="name" fontSize={10} />
                      <YAxis allowDecimals={false} fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "14px",
                          borderColor: "#e2eae5",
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
              {!areaStats.length ? (
                <div className="h-64 flex items-center justify-center text-xs text-muted-foreground">
                  Area-wise statistics populate as requests arrive across zones.
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={areaStats}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2eae5" />
                      <XAxis dataKey="area" fontSize={11} />
                      <YAxis fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "14px",
                          borderColor: "#e2eae5",
                          fontSize: "12px",
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Bar
                        dataKey="requests"
                        name="Requests"
                        fill="#0B261E"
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
      )}
    </div>
  );
}
