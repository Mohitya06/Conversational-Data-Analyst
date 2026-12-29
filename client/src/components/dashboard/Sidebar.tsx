import { useState, useEffect } from 'react';
import { BarChart3, Plus, Wifi, WifiOff, ChevronRight } from 'lucide-react';
import { checkHealth } from '../../services/api';

interface SidebarProps {
  suggestions: string[];
  onNewConversation: () => void;
  onSuggestionClick: (q: string) => void;
  recentQuestions: string[];
}

export function Sidebar({
  suggestions,
  onNewConversation,
  onSuggestionClick,
  recentQuestions,
}: SidebarProps) {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);

  useEffect(() => {
    checkHealth().then(connected => setIsConnected(connected));
    // Poll every 30 seconds
    const interval = setInterval(() => {
      checkHealth().then(connected => setIsConnected(connected));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <aside className="w-64 flex-shrink-0 bg-navy-950 text-white flex flex-col h-screen">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-navy-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-navy-600 flex items-center justify-center">
            <BarChart3 className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold leading-tight">Data Analyst</h1>
            <p className="text-xs text-navy-300">Banking Analytics</p>
          </div>
        </div>
      </div>

      {/* New Conversation */}
      <div className="px-4 py-3 border-b border-navy-800">
        <button
          onClick={onNewConversation}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-sm text-white transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Conversation
        </button>
      </div>

      {/* Suggested Questions */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {recentQuestions.length > 0 && (
          <div className="mb-6">
            <p className="text-xs font-medium text-navy-400 uppercase tracking-wide mb-2">
              Recent
            </p>
            <div className="flex flex-col gap-1">
              {recentQuestions.slice(0, 5).map((q, i) => (
                <button
                  key={i}
                  onClick={() => onSuggestionClick(q)}
                  className="text-left text-xs text-navy-200 hover:text-white px-2 py-1.5 rounded hover:bg-navy-800 transition-colors truncate flex items-center gap-1.5"
                  title={q}
                >
                  <ChevronRight className="w-3 h-3 flex-shrink-0 opacity-50" />
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <p className="text-xs font-medium text-navy-400 uppercase tracking-wide mb-2">
            Example Questions
          </p>
          <div className="flex flex-col gap-1">
            {suggestions.map((q, i) => (
              <button
                key={i}
                onClick={() => onSuggestionClick(q)}
                className="text-left text-xs text-navy-200 hover:text-white px-2 py-1.5 rounded hover:bg-navy-800 transition-colors line-clamp-2 flex items-start gap-1.5"
                title={q}
              >
                <ChevronRight className="w-3 h-3 flex-shrink-0 mt-0.5 opacity-50" />
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Connection Status */}
      <div className="px-4 py-4 border-t border-navy-800">
        <div className="flex items-center gap-2">
          {isConnected === null ? (
            <div className="w-2 h-2 rounded-full bg-gray-500 animate-pulse" />
          ) : isConnected ? (
            <Wifi className="w-3.5 h-3.5 text-green-400" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-red-400" />
          )}
          <span className="text-xs text-navy-400">
            {isConnected === null ? 'Connecting...' : isConnected ? 'Database connected' : 'Database offline'}
          </span>
        </div>
      </div>
    </aside>
  );
}
