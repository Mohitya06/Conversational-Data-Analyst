import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { VisualizationType } from '../../types';

const COLORS = ['#1e36f5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899'];

interface ChartRendererProps {
  type: VisualizationType;
  title: string;
  columns: string[];
  rows: Record<string, string | number | null>[];
}

function detectAxes(columns: string[]): { xKey: string; valueKeys: string[] } {
  // Heuristic: first string-ish column is x-axis, numeric columns are values
  const xKey = columns[0] ?? 'name';
  const valueKeys = columns.slice(1).filter(c => c !== xKey);
  return { xKey, valueKeys };
}

function transformForPivot(rows: Record<string, string | number | null>[], xKey: string, segmentKey: string, valueKey: string) {
  // Pivot: { [xVal]: { seg1: v, seg2: v } }
  const pivot: Record<string, Record<string, number>> = {};
  const segments = new Set<string>();
  for (const row of rows) {
    const x = String(row[xKey] ?? '');
    const seg = String(row[segmentKey] ?? '');
    const val = Number(row[valueKey] ?? 0);
    if (!pivot[x]) pivot[x] = {};
    pivot[x][seg] = (pivot[x][seg] ?? 0) + val;
    segments.add(seg);
  }
  const data = Object.entries(pivot).map(([x, segs]) => ({ [xKey]: x, ...segs }));
  return { data, segments: [...segments] };
}

function LineChartComponent({ columns, rows }: { columns: string[]; rows: Record<string, string | number | null>[] }) {
  if (!rows.length) return null;

  // Check if this is multi-series (has a segment/category column)
  const hasSegment = columns.length >= 3 && typeof rows[0][columns[1]] === 'string';

  if (hasSegment) {
    const xKey = columns[0];
    const segKey = columns[1];
    const valKey = columns[2];
    const { data, segments } = transformForPivot(rows, xKey, segKey, valKey);

    return (
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          {segments.map((seg, i) => (
            <Line
              key={seg}
              type="monotone"
              dataKey={seg}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  const { xKey, valueKeys } = detectAxes(columns);
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={rows} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip />
        <Legend />
        {valueKeys.map((key, i) => (
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            stroke={COLORS[i % COLORS.length]}
            strokeWidth={2}
            dot={{ r: 3 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

function BarChartComponent({ columns, rows }: { columns: string[]; rows: Record<string, string | number | null>[] }) {
  if (!rows.length) return null;
  const { xKey, valueKeys } = detectAxes(columns);
  const displayRows = rows.slice(0, 20); // cap for readability

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={displayRows} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey={xKey}
          tick={{ fontSize: 10 }}
          interval={0}
          angle={displayRows.length > 6 ? -30 : 0}
          textAnchor={displayRows.length > 6 ? 'end' : 'middle'}
          height={displayRows.length > 6 ? 60 : 30}
        />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip />
        <Legend />
        {valueKeys.map((key, i) => (
          <Bar
            key={key}
            dataKey={key}
            fill={COLORS[i % COLORS.length]}
            radius={[3, 3, 0, 0]}
            maxBarSize={50}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

function PieChartComponent({ columns, rows }: { columns: string[]; rows: Record<string, string | number | null>[] }) {
  if (!rows.length) return null;
  const nameKey = columns[0] ?? 'name';
  const valueKey = columns[1] ?? 'value';

  const data = rows.map(row => ({
    name: String(row[nameKey] ?? ''),
    value: Number(row[valueKey] ?? 0),
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={110}
          dataKey="value"
          nameKey="name"
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          labelLine={true}
        >
          {data.map((_entry, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(val: number) => [val.toLocaleString(), 'Count']} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function ChartRenderer({ type, title, columns, rows }: ChartRendererProps) {
  if (!rows.length || type === 'none' || type === 'kpi') return null;

  return (
    <div className="mt-4 bg-white border border-gray-200 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>
      {type === 'line' && <LineChartComponent columns={columns} rows={rows} />}
      {type === 'bar' && <BarChartComponent columns={columns} rows={rows} />}
      {type === 'pie' && <PieChartComponent columns={columns} rows={rows} />}
    </div>
  );
}
