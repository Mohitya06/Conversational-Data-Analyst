import { useEffect, useRef } from 'react';
import { Message } from '../../types';
import { MessageBubble } from './MessageBubble';
import { LoadingIndicator } from '../common/LoadingIndicator';
import { EmptyState } from '../common/EmptyState';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  suggestions: string[];
  onSuggestionClick: (q: string) => void;
  onCopyResult: (success: boolean) => void;
  onExport: () => void;
}

export function ChatWindow({
  messages,
  isLoading,
  suggestions,
  onSuggestionClick,
  onCopyResult,
  onExport,
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current && typeof bottomRef.current.scrollIntoView === 'function') {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto">
      {messages.length === 0 && !isLoading ? (
        <EmptyState onSuggestionClick={onSuggestionClick} suggestions={suggestions} />
      ) : (
        <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col gap-6">
          {messages.map(msg => (
            <MessageBubble
              key={msg.id}
              message={msg}
              onCopyResult={onCopyResult}
              onExport={onExport}
            />
          ))}
          {isLoading && <LoadingIndicator />}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}
