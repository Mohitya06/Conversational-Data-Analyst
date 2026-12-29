import { Lightbulb } from 'lucide-react';

interface SuggestedQuestionsProps {
  suggestions: string[];
  onSelect: (q: string) => void;
}

export function SuggestedQuestions({ suggestions, onSelect }: SuggestedQuestionsProps) {
  if (!suggestions.length) return null;

  return (
    <div className="px-4 pb-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-2 mb-2">
          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
          <span className="text-xs font-medium text-gray-500">Suggested questions</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {suggestions.slice(0, 5).map(q => (
            <button
              key={q}
              onClick={() => onSelect(q)}
              className="text-xs px-3 py-1.5 bg-white border border-gray-200 rounded-full text-gray-600 hover:border-navy-300 hover:text-navy-700 hover:bg-navy-50 transition-colors truncate max-w-[260px]"
              title={q}
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
