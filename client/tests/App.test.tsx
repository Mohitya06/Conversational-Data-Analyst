import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';
import * as api from '../src/services/api';

// Mock the API module
vi.mock('../src/services/api', () => ({
  sendQuestion: vi.fn(),
  fetchSuggestions: vi.fn(),
  checkHealth: vi.fn(),
}));

const MOCK_SUGGESTIONS = [
  'Show monthly onboarding applications by customer segment',
  'Which branches have the highest rejection rate?',
  'Compare Retail and SME onboarding volumes',
  'Show the top five customers by transaction value',
  'How many applications were approved last month?',
];

const MOCK_ANALYTICS_RESPONSE = {
  intent: 'APPLICATION_STATUS' as const,
  answer: 'Total 500 applications: 275 approved, 125 rejected, 100 pending.',
  visualization: { type: 'bar' as const, title: 'Application Status Distribution' },
  columns: ['status', 'count', 'percentage'],
  rows: [
    { status: 'Approved', count: 275, percentage: 55.0 },
    { status: 'Rejected', count: 125, percentage: 25.0 },
    { status: 'Pending', count: 100, percentage: 20.0 },
  ],
  kpis: [
    { label: 'Total Applications', value: 500, color: 'blue' },
    { label: 'Approved', value: 275, color: 'green' },
    { label: 'Rejected', value: 125, color: 'red' },
  ],
};

const MOCK_UNSUPPORTED_RESPONSE = {
  intent: 'UNSUPPORTED' as const,
  answer: "I couldn't identify a supported analytics question.",
  visualization: { type: 'none' as const, title: '' },
  columns: [],
  rows: [],
  kpis: [],
  suggestions: MOCK_SUGGESTIONS.slice(0, 5),
};

function setupMocks() {
  vi.mocked(api.fetchSuggestions).mockResolvedValue(MOCK_SUGGESTIONS);
  vi.mocked(api.checkHealth).mockResolvedValue(true);
  vi.mocked(api.sendQuestion).mockResolvedValue(MOCK_ANALYTICS_RESPONSE);
}

beforeEach(() => {
  vi.clearAllMocks();
  setupMocks();
});

describe('App — Dashboard renders', () => {
  it('renders the main heading', async () => {
    render(<App />);
    expect(screen.getByText('Analytics Dashboard')).toBeInTheDocument();
  });

  it('renders sidebar with app name', () => {
    render(<App />);
    expect(screen.getByText('Data Analyst')).toBeInTheDocument();
  });

  it('renders New Conversation button', () => {
    render(<App />);
    expect(screen.getByText('New Conversation')).toBeInTheDocument();
  });
});

describe('App — Suggested questions', () => {
  it('shows suggested question cards on empty state', async () => {
    render(<App />);
    // Use getAllByText since text also appears in sidebar
    await waitFor(() => {
      const elements = screen.getAllByText('Show monthly onboarding applications by customer segment');
      expect(elements.length).toBeGreaterThan(0);
    });
  });
});

describe('App — Chat input', () => {
  it('renders a question input field', () => {
    render(<App />);
    expect(screen.getByPlaceholderText('Ask a question about your data...')).toBeInTheDocument();
  });

  it('renders a send button', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /send question/i })).toBeInTheDocument();
  });

  it('send button is disabled when input is empty', () => {
    render(<App />);
    const sendButton = screen.getByRole('button', { name: /send question/i });
    expect(sendButton).toBeDisabled();
  });

  it('send button becomes enabled when input has text', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByPlaceholderText('Ask a question about your data...');
    await user.type(input, 'Show monthly onboarding');
    const sendButton = screen.getByRole('button', { name: /send question/i });
    expect(sendButton).not.toBeDisabled();
  });

  it('does not submit empty input', async () => {
    render(<App />);
    const sendButton = screen.getByRole('button', { name: /send question/i });
    fireEvent.click(sendButton);
    expect(api.sendQuestion).not.toHaveBeenCalled();
  });

  it('submits via send button click', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByPlaceholderText('Ask a question about your data...');
    await user.type(input, 'Show monthly onboarding applications by customer segment');
    await user.click(screen.getByRole('button', { name: /send question/i }));
    expect(api.sendQuestion).toHaveBeenCalledWith(
      'Show monthly onboarding applications by customer segment'
    );
  });

  it('submits via Enter key', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByPlaceholderText('Ask a question about your data...');
    await user.type(input, 'Compare approved applications{Enter}');
    expect(api.sendQuestion).toHaveBeenCalledWith('Compare approved applications');
  });

  it('clears input after submit', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByPlaceholderText('Ask a question about your data...');
    await user.type(input, 'Some question{Enter}');
    expect(input).toHaveValue('');
  });
});

describe('App — Messages', () => {
  it('shows user message after submission', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByPlaceholderText('Ask a question about your data...');
    await user.type(input, 'Compare applications status{Enter}');
    // Use getAllByText and check the message bubble specifically
    await waitFor(() => {
      const elements = screen.getAllByText('Compare applications status');
      expect(elements.length).toBeGreaterThan(0);
    });
  });

  it('shows assistant response text', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByPlaceholderText('Ask a question about your data...');
    await user.type(input, 'Compare applications{Enter}');

    await waitFor(() => {
      expect(screen.getByText(MOCK_ANALYTICS_RESPONSE.answer)).toBeInTheDocument();
    });
  });

  it('shows KPI cards from API response', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByPlaceholderText('Ask a question about your data...');
    await user.type(input, 'Compare applications{Enter}');

    await waitFor(() => {
      expect(screen.getByText('Total Applications')).toBeInTheDocument();
    });
    // 'Approved' appears in multiple places; check that KPI card label exists
    expect(screen.getByText('Total Applications')).toBeInTheDocument();
  });

  it('shows data table rows from API response', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByPlaceholderText('Ask a question about your data...');
    await user.type(input, 'Compare applications{Enter}');

    await waitFor(() => {
      expect(screen.getByText(MOCK_ANALYTICS_RESPONSE.answer)).toBeInTheDocument();
    });
    // Table should show data from the response
    expect(screen.getAllByText('Approved').length).toBeGreaterThan(0);
  });

  it('handles unsupported question gracefully', async () => {
    vi.mocked(api.sendQuestion).mockResolvedValueOnce(MOCK_UNSUPPORTED_RESPONSE);
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByPlaceholderText('Ask a question about your data...');
    await user.type(input, 'What is the weather?{Enter}');

    await waitFor(() => {
      expect(screen.getByText(MOCK_UNSUPPORTED_RESPONSE.answer)).toBeInTheDocument();
    });
  });

  it('shows error state when API fails', async () => {
    vi.mocked(api.sendQuestion).mockRejectedValueOnce(new Error('Network error'));
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByPlaceholderText('Ask a question about your data...');
    await user.type(input, 'Some question{Enter}');

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });
  });
});

describe('App — New conversation', () => {
  it('clears messages when New Conversation is clicked', async () => {
    const user = userEvent.setup();
    render(<App />);
    const input = screen.getByPlaceholderText('Ask a question about your data...');
    await user.type(input, 'Compare applications{Enter}');

    await waitFor(() => {
      expect(screen.getByText(MOCK_ANALYTICS_RESPONSE.answer)).toBeInTheDocument();
    });

    await user.click(screen.getByText('New Conversation'));

    await waitFor(() => {
      expect(screen.queryByText(MOCK_ANALYTICS_RESPONSE.answer)).not.toBeInTheDocument();
    });
  });
});

describe('App — Suggested question click', () => {
  it('submits question when suggestion is clicked', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      const elements = screen.getAllByText('Show monthly onboarding applications by customer segment');
      expect(elements.length).toBeGreaterThan(0);
    });

    // Click the first occurrence (EmptyState suggestion card)
    const elements = screen.getAllByText('Show monthly onboarding applications by customer segment');
    await user.click(elements[0]);

    expect(api.sendQuestion).toHaveBeenCalledWith(
      'Show monthly onboarding applications by customer segment'
    );
  });
});
