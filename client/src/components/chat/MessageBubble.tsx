import { Copy, AlertTriangle } from 'lucide-react';
import { Message } from '../../types';
import { KPISection } from '../dashboard/KPICard';
import { DataTable } from '../tables/DataTable';
import { ChartRenderer } from '../charts/ChartRenderer';
import { copyToClipboard } from '../../utils/export';

interface MessageBubbleProps {
  message: Message;
  onCopyResult?: (success: boolean) => void;
  onExport?: () => void;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MessageBubble({ message, onCopyResult, onExport }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const hasData = !!message.data;
  const isError = !!message.error;

  const handleCopyAnswer = async () => {
    const success = await copyToClipboard(message.content);
    onCopyResult?.(success);
  };

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[75%]">
          <div className="bg-navy-700 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm">
            <p className="text-sm">{message.content}</p>
          </div>
          <p className="text-right text-xs text-gray-400 mt-1 mr-1">{formatTime(message.timestamp)}</p>
        </div>
      </div>
    );
  }

  // Assistant message
  return (
    <div className="flex items-start gap-3 max-w-full">
      <div className="w-8 h-8 rounded-full bg-navy-700 flex items-center justify-center flex-shrink-0 mt-0.5">
        <span className="text-white text-xs font-bold">AI</span>
      </div>
      <div className="flex-1 min-w-0">
        <div
          className={`bg-white border rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm ${
            isError ? 'border-red-200 bg-red-50' : 'border-gray-200'
          }`}
        >
          {isError ? (
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-red-700">{message.content}</p>
            </div>
          ) : (
            <p className="text-sm text-gray-800 leading-relaxed">{message.content}</p>
          )}

          {/* Suggestions for unsupported questions */}
          {message.data?.suggestions && message.data.suggestions.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <p className="text-xs font-medium text-gray-500 mb-2">Try one of these:</p>
              <div className="flex flex-col gap-1.5">
                {message.data.suggestions.map(s => (
                  <span key={s} className="text-xs text-navy-600 bg-navy-50 rounded-lg px-3 py-1.5">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Analytics output */}
        {hasData && !isError && message.data && (
          <div className="mt-2">
            {/* KPI Cards */}
            {message.data.kpis.length > 0 && <KPISection kpis={message.data.kpis} />}

            {/* Chart */}
            {message.data.visualization.type !== 'none' && (
              <ChartRenderer
                type={message.data.visualization.type}
                title={message.data.visualization.title}
                columns={message.data.columns}
                rows={message.data.rows}
              />
            )}

            {/* Data Table */}
            {message.data.rows.length > 0 && (
              <DataTable
                columns={message.data.columns}
                rows={message.data.rows}
                title={message.data.visualization.title}
                onCopy={onCopyResult}
                onExport={onExport}
              />
            )}
          </div>
        )}

        {/* Copy answer button */}
        {!isError && (
          <div className="flex items-center gap-2 mt-2">
            <button
              onClick={handleCopyAnswer}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-navy-600 transition-colors"
              title="Copy answer"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy answer
            </button>
            <span className="text-xs text-gray-300">{formatTime(message.timestamp)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
