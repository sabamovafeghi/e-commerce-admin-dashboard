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
import { useI18n } from "../i18n";
import { useTheme } from "../theme";

const axisStyle = {
  fontSize: 12,
  fill: "var(--muted)",
};

function getYAxisTickStyle(isRtl) {
  return {
    ...axisStyle,
    textAnchor: isRtl ? "start" : "end",
    dx: isRtl ? 6 : -6,
  };
}

function chartTooltipStyle() {
  return {
    backgroundColor: "var(--panel-solid)",
    border: "1px solid var(--border)",
    borderRadius: "18px",
    color: "var(--text)",
  };
}

function getCartesianChartProps(isRtl) {
  return {
    margin: {
      top: 8,
      right: isRtl ? 28 : 16,
      left: isRtl ? 16 : 8,
      bottom: 0,
    },
    xAxisProps: {
      reversed: isRtl,
      tickMargin: 10,
    },
    yAxisProps: {
      orientation: isRtl ? "right" : "left",
      mirror: false,
      width: isRtl ? 68 : 56,
      tickMargin: isRtl ? 16 : 12,
    },
    tooltipProps: {
      wrapperStyle: {
        direction: isRtl ? "rtl" : "ltr",
        textAlign: isRtl ? "right" : "left",
      },
    },
  };
}

export function RevenueAreaChart({ data, dataKey = "revenue", tickFormatter, tooltipFormatter }) {
  const { dir } = useI18n();
  const { paletteOptions, colorPalette } = useTheme();
  const isRtl = dir === "rtl";
  const { margin, xAxisProps, yAxisProps, tooltipProps } = getCartesianChartProps(isRtl);
  const accent = paletteOptions[colorPalette]?.accent ?? "#8b5cf6";
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={margin}>
        <defs>
          <linearGradient id="revenueFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="5%" stopColor={accent} stopOpacity={0.55} />
            <stop offset="95%" stopColor={accent} stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} {...xAxisProps} />
        <YAxis tick={getYAxisTickStyle(isRtl)} tickFormatter={tickFormatter} axisLine={false} tickLine={false} {...yAxisProps} />
        <Tooltip contentStyle={chartTooltipStyle()} formatter={tooltipFormatter} {...tooltipProps} />
        <Area type="monotone" dataKey={dataKey} stroke={accent} strokeWidth={3} fill="url(#revenueFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function RevenueBarChart({ data, tickFormatter, tooltipFormatter }) {
  const { dir } = useI18n();
  const { paletteOptions, colorPalette } = useTheme();
  const isRtl = dir === "rtl";
  const { margin, xAxisProps, yAxisProps, tooltipProps } = getCartesianChartProps(isRtl);
  const accent = paletteOptions[colorPalette]?.accent ?? "#8b5cf6";
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={margin}>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} {...xAxisProps} />
        <YAxis tick={getYAxisTickStyle(isRtl)} tickFormatter={tickFormatter} axisLine={false} tickLine={false} {...yAxisProps} />
        <Tooltip contentStyle={chartTooltipStyle()} formatter={tooltipFormatter} {...tooltipProps} />
        <Bar dataKey="revenue" radius={[12, 12, 0, 0]} fill={accent} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CategoryPieChart({ data }) {
  const { dir } = useI18n();
  const { paletteOptions, colorPalette } = useTheme();
  const isRtl = dir === "rtl";
  const palette = paletteOptions[colorPalette] ?? paletteOptions.violet;
  const pieColors = palette.chartColors ?? ["#8b5cf6", "#22d3ee", "#34d399", "#f59e0b", "#f97316"];
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={68} outerRadius={100} paddingAngle={4}>
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={chartTooltipStyle()}
          wrapperStyle={{ direction: isRtl ? "rtl" : "ltr", textAlign: isRtl ? "right" : "left" }}
        />
        <Legend iconType="circle" wrapperStyle={{ direction: isRtl ? "rtl" : "ltr" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function OrdersGrowthChart({ data, tickFormatter, tooltipFormatter }) {
  const { dir } = useI18n();
  const { paletteOptions, colorPalette } = useTheme();
  const isRtl = dir === "rtl";
  const { margin, xAxisProps, yAxisProps, tooltipProps } = getCartesianChartProps(isRtl);
  const accent = paletteOptions[colorPalette]?.accent ?? "#8b5cf6";
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={margin}>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} {...xAxisProps} />
        <YAxis tick={getYAxisTickStyle(isRtl)} tickFormatter={tickFormatter} axisLine={false} tickLine={false} {...yAxisProps} />
        <Tooltip contentStyle={chartTooltipStyle()} formatter={tooltipFormatter} {...tooltipProps} />
        <Legend wrapperStyle={{ direction: isRtl ? "rtl" : "ltr" }} />
        <Bar dataKey="current" fill={accent} radius={[12, 12, 0, 0]} />
        <Bar dataKey="previous" fill="#334155" radius={[12, 12, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
