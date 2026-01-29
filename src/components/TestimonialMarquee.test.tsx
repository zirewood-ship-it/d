import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import TestimonialMarquee from './TestimonialMarquee';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

// Mock Supabase
const { mockOrder, mockEq, mockSelect, mockFrom } = vi.hoisted(() => {
  const mockOrder = vi.fn();
  const mockEq = vi.fn(() => ({ order: mockOrder }));
  const mockSelect = vi.fn(() => ({ eq: mockEq }));
  const mockFrom = vi.fn(() => ({ select: mockSelect, insert: vi.fn() }));
  return { mockOrder, mockEq, mockSelect, mockFrom };
});

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: mockFrom,
  },
}));

// Mock ResizeObserver
vi.stubGlobal('ResizeObserver', class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
});

// Mock IntersectionObserver
vi.stubGlobal('IntersectionObserver', class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
});

// Mock ScrollReveal
vi.mock('./ScrollReveal', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

// Mock Toaster hooks
vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

describe('TestimonialMarquee', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });
    vi.clearAllMocks();
  });

  it('renders testimonials after fetching', async () => {
    const mockData = [
      {
        id: '1',
        client_name: 'John Doe',
        company_name: 'Acme Corp',
        quote: 'Great service!',
        created_at: '2023-01-01',
      },
      {
        id: '2',
        client_name: 'Jane Smith',
        company_name: 'Tech Inc',
        quote: 'Amazing results!',
        created_at: '2023-01-02',
      },
    ];

    mockOrder.mockResolvedValue({ data: mockData, error: null });

    render(
      <QueryClientProvider client={queryClient}>
        <TestimonialMarquee />
      </QueryClientProvider>
    );

    await waitFor(() => {
      // Check if the component is rendering at all
      expect(screen.getByText('SOCIAL PROOF')).toBeInTheDocument();
      // Debug the rendered HTML
      // screen.debug();
      expect(screen.getAllByText('John Doe')[0]).toBeInTheDocument();
    });
  });

  it('uses cached data on subsequent renders', async () => {
    const mockData = [
      {
        id: '1',
        client_name: 'John Doe',
        company_name: 'Acme Corp',
        quote: 'Great service!',
        created_at: '2023-01-01',
      }
    ];

    mockOrder.mockResolvedValue({ data: mockData, error: null });

    const { unmount } = render(
      <QueryClientProvider client={queryClient}>
        <TestimonialMarquee />
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('SOCIAL PROOF')).toBeInTheDocument();
    });

    // Initial fetch
    expect(mockFrom).toHaveBeenCalledTimes(1);

    unmount();

    // Re-render with same queryClient
    render(
      <QueryClientProvider client={queryClient}>
        <TestimonialMarquee />
      </QueryClientProvider>
    );

    await waitFor(() => {
       expect(screen.getByText('SOCIAL PROOF')).toBeInTheDocument();
    });

    // Should still be 1 call because of cache (staleTime)
    expect(mockFrom).toHaveBeenCalledTimes(1);
  });
});
