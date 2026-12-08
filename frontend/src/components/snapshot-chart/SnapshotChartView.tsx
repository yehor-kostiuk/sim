import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import styles from "./styles.module.css";

export interface ChartPoint {
  week: number;
  value: number;
}

interface SnapshotChartViewProps {
  title: string;
  data: ChartPoint[];
  color: string;
  prefix?: string;
}

export function SnapshotChartView({
  title,
  data,
  color,
  prefix = "",
}: SnapshotChartViewProps) {
  const latestValue = data[data.length - 1]?.value ?? 0;

  return (
    <div className={styles["chart-card"]}>
      <div className={styles["chart-header"]}>
        <h3 className={styles["chart-title"]}>{title}</h3>
        <span className={styles["chart-latest"]} style={{ color }}>
          {prefix}
          {latestValue}
        </span>
      </div>

      <div className={styles["chart-container"]}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#eee" strokeDasharray="3 3" />
            <XAxis
              dataKey="week"
              tickFormatter={(w) => `Т${w}`}
              tick={{ fontSize: 12, fill: "#666" }}
            />
            <YAxis
              tickFormatter={(v) => `${prefix}${v}`}
              tick={{ fontSize: 12, fill: "#666" }}
              width={56}
            />
            <Tooltip
              labelFormatter={(w) => `Тиждень ${w}`}
              formatter={(value) => [`${prefix}${value}`, title]}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2}
              dot={{ r: 4, fill: color }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
