import { BarChart3 } from 'lucide-react';

interface EmptyStateProps {
  onSuggestionClick: (q: string) => void;
  suggestions: string[];
}

export function EmptyState({ onSuggestionClick, suggestions }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-navy-50 border border-navy-100 flex items-center justify-center mb-6">
        <BarChart3 className="w-8 h-8 text-navy-600" />
      </div>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">
        Ask a question about your data
      </h2>
      <p className="text-gray-500 text-sm max-w-md mb-8">
        Type a natural-language question below, or choose one of the suggested questions to get
        started.
      </p>
      {suggestions.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-2xl">
          {suggestions.slice(0, 6).map(q => (
            <button
              key={q}
              onClick={() => onSuggestionClick(q)}
              className="text-left px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 hover:border-navy-300 hover:bg-navy-50 hover:text-navy-700 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
