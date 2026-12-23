
"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface AccountChartProps {
  chartData: {
    name: string;
    movies: number;
  }[];
}

export default function AccountChart({ chartData }: AccountChartProps) {
  return (
    <div className="bg-white/10 rounded-md p-5 border border-white/10 h-full min-h-[320px]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-white text-xl font-semibold">
            Movie Collection
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Your personal movie statistics
          </p>
        </div>

        <span className="text-[#E50914] text-sm font-semibold">
          CINEVO
        </span>
      </div>

      <div className="w-full h-[230px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 15, left: 5, bottom: 5 }}
            barSize={18}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#ffffff15"
              horizontal={false}
            />

            <XAxis
              type="number"
              stroke="#9CA3AF"
              tick={{ fill: "#9CA3AF", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />

            <YAxis
              type="category"
              dataKey="name"
              stroke="#9CA3AF"
              tick={{ fill: "#E5E7EB", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={85}
            />

            <Tooltip
              cursor={{ fill: "#ffffff08" }}
              contentStyle={{
                backgroundColor: "#151515",
                border: "1px solid #333",
                borderRadius: "8px",
                color: "#fff",
              }}
              labelStyle={{ color: "#fff" }}
              formatter={(value) => [`${value} Movies`, "Collection"]}
            />

            <Bar
              dataKey="movies"
              fill="#E50914"
              radius={[0, 6, 6, 0]}
              background={{ fill: "#ffffff0a" }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 pt-4 border-t border-white/10 flex justify-between">
        <span className="text-gray-400 text-xs">
          Total Collection
        </span>

        <span className="text-white font-semibold text-sm">
          {chartData.reduce((total, item) => total + item.movies, 0)}
        </span>
      </div>
    </div>
  );
}
