import { useState, useCallback } from 'react';
import { Message, ChatState, AnalyticsData } from '../types';
import { sendQuestion } from '../services/api';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useChat() {
  const [state, setState] = useState<ChatState>({
    messages: [],
    isLoading: false,
    error: null,
  });

  const addMessage = useCallback((message: Message) => {
    setState(prev => ({
      ...prev,
      messages: [...prev.messages, message],
    }));
  }, []);

  const ask = useCallback(
    async (question: string) => {
      const trimmed = question.trim();
      if (!trimmed || state.isLoading) return;

      // Add user message immediately
      const userMessage: Message = {
        id: generateId(),
        role: 'user',
        content: trimmed,
        timestamp: new Date(),
      };

      setState(prev => ({
        ...prev,
        messages: [...prev.messages, userMessage],
        isLoading: true,
        error: null,
      }));

      try {
        const data: AnalyticsData = await sendQuestion(trimmed);

        const assistantMessage: Message = {
          id: generateId(),
          role: 'assistant',
          content: data.answer,
          timestamp: new Date(),
          data,
        };

        setState(prev => ({
          ...prev,
          messages: [...prev.messages, assistantMessage],
          isLoading: false,
        }));
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to get a response. Please try again.';

        const assistantMessage: Message = {
          id: generateId(),
          role: 'assistant',
          content: errorMessage,
          timestamp: new Date(),
          error: errorMessage,
        };

        setState(prev => ({
          ...prev,
          messages: [...prev.messages, assistantMessage],
          isLoading: false,
          error: errorMessage,
        }));
      }
    },
    [state.isLoading]
  );

  const clearConversation = useCallback(() => {
    setState({ messages: [], isLoading: false, error: null });
  }, []);

  return {
    messages: state.messages,
    isLoading: state.isLoading,
    error: state.error,
    ask,
    clearConversation,
    addMessage,
  };
}
