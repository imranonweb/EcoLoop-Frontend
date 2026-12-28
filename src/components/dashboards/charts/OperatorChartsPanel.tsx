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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const PIE_COLORS = [
  "#0B261E",
  "#15803D",
  "#0EA5E9",
  "#D97706",
  "#7C3AED",
  "#14B8A6",
];

interface OperatorChartsPanelProps {
  collectionStatistics: {
    month: string;
    requests: number;
    completed: number;
    collectedKg: number;
  }[];
  pieData: { name: string; value: number }[];
  viewMode: "all" | "volume" | "weight";
}

export function OperatorChartsPanel({
  collectionStatistics,
  pieData,
  viewMode,
}: OperatorChartsPanelProps) {
  return (
    <div className="grid lg:grid-cols-12 gap-5">
      {(viewMode === "all" || viewMode === "volume") && (
        <Card className={viewMode === "volume" ? "lg:col-span-7" : "lg:col-span-6"}>
          <CardHeader>
            <CardTitle>Collection Statistics</CardTitle>
            <CardDescription>
              Assigned requests vs. completed pickups per month.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!collectionStatistics.length ? (
              <div className="h-64 flex items-center justify-center text-xs text-muted-foreground">
                No assigned request history yet.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={collectionStatistics}>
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
                      name="Assigned"
                      fill="#0B261E"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="completed"
                      name="Completed"
                      fill="#15803D"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {(viewMode === "all" || viewMode === "weight") && (
        <Card className={viewMode === "weight" ? "lg:col-span-7" : "lg:col-span-6"}>
          <CardHeader>
            <CardTitle>Collected Weight Trend (kg)</CardTitle>
            <CardDescription>
              Verified actual kilograms collected across months.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!collectionStatistics.length ? (
              <div className="h-64 flex items-center justify-center text-xs text-muted-foreground">
                Weight trend populates as you record actual collected weights.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={collectionStatistics}>
                    <defs>
                      <linearGradient id="opWeightGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#15803D" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#15803D" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2eae5" />
                    <XAxis dataKey="month" fontSize={11} />
                    <YAxis fontSize={11} />
                    <Tooltip
                      formatter={(val: number) => `${val} kg`}
                      contentStyle={{
                        borderRadius: "14px",
                        borderColor: "#e2eae5",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="collectedKg"
                      name="Collected (kg)"
                      stroke="#15803D"
                      strokeWidth={2.5}
                      fill="url(#opWeightGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card className={viewMode === "all" ? "lg:col-span-12" : "lg:col-span-5"}>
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
  );
}
