import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/dashboard/Sidebar';
import { ChatWindow } from './components/chat/ChatWindow';
import { ChatInput } from './components/chat/ChatInput';
import { SuggestedQuestions } from './components/chat/SuggestedQuestions';
import { Toast, useToast } from './components/common/Toast';
import { useChat } from './hooks/useChat';
import { fetchSuggestions } from './services/api';

export default function App() {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const { messages, isLoading, ask, clearConversation } = useChat();
  const { toast, showToast, hideToast } = useToast();

  useEffect(() => {
    fetchSuggestions()
      .then(setSuggestions)
      .catch(() => {/* Silently handle — suggestions are not critical */});
  }, []);

  const handleAsk = useCallback(
    (question: string) => {
      ask(question);
    },
    [ask]
  );

  const handleCopyResult = useCallback(
    (success: boolean) => {
      showToast(success ? 'Copied to clipboard!' : 'Copy failed', success ? 'success' : 'error');
    },
    [showToast]
  );

  const handleExport = useCallback(() => {
    showToast('CSV exported!', 'success');
  }, [showToast]);

  const recentQuestions = messages
    .filter(m => m.role === 'user')
    .map(m => m.content)
    .reverse();

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar
        suggestions={suggestions}
        onNewConversation={clearConversation}
        onSuggestionClick={handleAsk}
        recentQuestions={recentQuestions}
      />

      <main className="flex-1 flex flex-col min-w-0 h-screen">
        {/* Header */}
        <header className="flex-shrink-0 bg-white border-b border-gray-200 px-6 py-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-lg font-semibold text-gray-900">Analytics Dashboard</h2>
            <p className="text-sm text-gray-500">Ask questions about your banking data</p>
          </div>
        </header>

        {/* Chat area */}
        <ChatWindow
          messages={messages}
          isLoading={isLoading}
          suggestions={suggestions}
          onSuggestionClick={handleAsk}
          onCopyResult={handleCopyResult}
          onExport={handleExport}
        />

        {/* Suggested questions bar (above input) */}
        {messages.length > 0 && (
          <SuggestedQuestions suggestions={suggestions} onSelect={handleAsk} />
        )}

        {/* Input */}
        <ChatInput onSubmit={handleAsk} isLoading={isLoading} />
      </main>

      {/* Toast notification */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  );
}
