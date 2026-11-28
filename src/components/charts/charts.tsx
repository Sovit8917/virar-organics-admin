'use client';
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
} from 'recharts';

const BRAND = '#0f7f56';
const PALETTE = ['#0f7f56', '#3fb986', '#79d3ab', '#98a2b3', '#475467', '#d0d5dd', '#0d4230'];
const axis = { fontSize: 12, fill: '#667085' };
const tooltipStyle = {
  borderRadius: 10,
  border: '1px solid #e4e7ec',
  boxShadow: '0 12px 16px -4px rgb(16 24 40 / 0.08), 0 4px 6px -2px rgb(16 24 40 / 0.03)',
  fontSize: 13,
  padding: '8px 12px',
};

export interface Point {
  label: string;
  value: number;
}

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('en-IN', { notation: 'compact' });

export function TrendChart({ data, currency, height = 280, name = 'Revenue' }: { data: Point[]; currency?: boolean; height?: number; name?: string }) {
  const fmt = (v: number) => (currency ? inr.format(v) : String(v));
  return (
    <div style={{ height }} role="img" aria-label={`${name} trend chart`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={BRAND} stopOpacity={0.16} />
              <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#f0f2f5" vertical={false} />
          <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} minTickGap={28} tickMargin={8} />
          <YAxis tick={axis} tickLine={false} axisLine={false} width={56} tickFormatter={(v: number) => (currency ? compact.format(v) : String(v))} />
          <Tooltip formatter={(v) => [fmt(Number(v)), name]} contentStyle={tooltipStyle} cursor={{ stroke: '#d0d5dd', strokeDasharray: '3 3' }} />
          <Area type="monotone" dataKey="value" stroke={BRAND} strokeWidth={2} fill="url(#trend-fill)" activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff', fill: BRAND }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarsChart({ data, currency, height = 280, horizontal, name = 'Value' }: { data: Point[]; currency?: boolean; height?: number; horizontal?: boolean; name?: string }) {
  const fmt = (v: number) => (currency ? inr.format(v) : String(v));
  return (
    <div style={{ height }} role="img" aria-label={`${name} bar chart`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#f0f2f5" vertical={horizontal} horizontal={!horizontal} />
          {horizontal ? (
            <>
              <XAxis type="number" tick={axis} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="label" tick={axis} tickLine={false} axisLine={false} width={120} />
            </>
          ) : (
            <>
              <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tick={axis} tickLine={false} axisLine={false} width={44} allowDecimals={false} />
            </>
          )}
          <Tooltip formatter={(v) => [fmt(Number(v)), name]} contentStyle={tooltipStyle} cursor={{ fill: '#f7f8fa' }} />
          <Bar dataKey="value" fill={BRAND} radius={horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({ data, height = 260 }: { data: Point[]; height?: number }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return null;
  return (
    <div style={{ height }} role="img" aria-label="Distribution chart">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="label" innerRadius="62%" outerRadius="88%" paddingAngle={2} stroke="#fff" strokeWidth={2}>
            {data.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
          <Legend verticalAlign="bottom" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: '#475467' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
