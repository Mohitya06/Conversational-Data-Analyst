import { Download, Copy } from 'lucide-react';
import { copyToClipboard, rowsToCSV, downloadCSV } from '../../utils/export';

interface DataTableProps {
  columns: string[];
  rows: Record<string, string | number | null>[];
  title?: string;
  onCopy?: (success: boolean) => void;
  onExport?: () => void;
}

function formatHeader(col: string): string {
  return col
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

function formatCell(value: string | number | null): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'number') {
    // Format numbers with commas if large
    if (value >= 1000 && Number.isInteger(value)) return value.toLocaleString();
    if (typeof value === 'number' && !Number.isInteger(value)) {
      return value.toFixed(2);
    }
  }
  return String(value);
}

export function DataTable({ columns, rows, title, onCopy, onExport }: DataTableProps) {
  if (!columns.length || !rows.length) return null;

  const handleCopyCSV = async () => {
    const csv = rowsToCSV(columns, rows);
    const success = await copyToClipboard(csv);
    onCopy?.(success);
  };

  const handleExport = () => {
    const csv = rowsToCSV(columns, rows);
    const filename = `${(title ?? 'data').toLowerCase().replace(/\s+/g, '-')}.csv`;
    downloadCSV(filename, csv);
    onExport?.();
  };

  return (
    <div className="mt-4 rounded-xl border border-gray-200 overflow-hidden bg-white">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          {title ?? 'Results'} ({rows.length} rows)
        </span>
        <div className="flex gap-2">
          <button
            onClick={handleCopyCSV}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-navy-700 transition-colors px-2 py-1 rounded hover:bg-white"
            title="Copy as CSV"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-navy-700 transition-colors px-2 py-1 rounded hover:bg-white"
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              {columns.map(col => (
                <th
                  key={col}
                  className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"
                >
                  {formatHeader(col)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className={`border-b border-gray-50 last:border-0 ${
                  i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                } hover:bg-navy-50/30 transition-colors`}
              >
                {columns.map(col => (
                  <td key={col} className="px-4 py-2.5 text-gray-700 whitespace-nowrap">
                    {formatCell(row[col] as string | number | null)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
