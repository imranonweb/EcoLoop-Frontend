"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface CustomerStatusChartProps {
  data: { name: string; count: number }[];
}

export function CustomerStatusChart({ data }: CustomerStatusChartProps) {
  if (!data.length) {
    return (
      <div className="h-60 flex items-center justify-center text-xs text-muted-foreground text-center px-4">
        Submit your first waste pickup request to see your live status breakdown
        here.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2eae5" />
          <XAxis type="number" allowDecimals={false} fontSize={11} />
          <YAxis type="category" dataKey="name" width={110} fontSize={11} />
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
            fill="#15803D"
            radius={[0, 8, 8, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
