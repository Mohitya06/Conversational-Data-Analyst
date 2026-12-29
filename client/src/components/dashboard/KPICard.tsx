import { KPI } from '../../types';

const colorMap: Record<string, string> = {
  blue: 'bg-blue-50 text-blue-700 border-blue-100',
  green: 'bg-green-50 text-green-700 border-green-100',
  red: 'bg-red-50 text-red-700 border-red-100',
  orange: 'bg-orange-50 text-orange-700 border-orange-100',
  purple: 'bg-purple-50 text-purple-700 border-purple-100',
  gold: 'bg-yellow-50 text-yellow-700 border-yellow-100',
};

interface KPICardProps {
  kpi: KPI;
}

export function KPICard({ kpi }: KPICardProps) {
  const colorClass = colorMap[kpi.color || 'blue'] ?? colorMap.blue;

  return (
    <div className={`rounded-xl border p-4 ${colorClass}`}>
      <p className="text-xs font-medium uppercase tracking-wide opacity-70 mb-1">{kpi.label}</p>
      <p className="text-2xl font-bold leading-tight">
        {kpi.value}
        {kpi.unit && <span className="text-sm font-normal ml-1 opacity-70">{kpi.unit}</span>}
      </p>
    </div>
  );
}

interface KPISectionProps {
  kpis: KPI[];
}

export function KPISection({ kpis }: KPISectionProps) {
  if (!kpis.length) return null;
  return (
    <div
      className={`grid gap-3 mt-3 ${
        kpis.length === 1
          ? 'grid-cols-1'
          : kpis.length === 2
          ? 'grid-cols-2'
          : kpis.length === 3
          ? 'grid-cols-3'
          : 'grid-cols-2 sm:grid-cols-4'
      }`}
    >
      {kpis.map((kpi, i) => (
        <KPICard key={i} kpi={kpi} />
      ))}
    </div>
  );
}
