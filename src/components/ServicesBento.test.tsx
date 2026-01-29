import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor, screen } from '@testing-library/react';
import ServicesBento from './ServicesBento';
import { supabase } from '@/integrations/supabase/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const { mockFrom, mockSelect, mockOrder } = vi.hoisted(() => {
  const mockOrder = vi.fn();
  const mockSelect = vi.fn(() => ({
    order: mockOrder,
  }));
  const mockFrom = vi.fn(() => ({
    select: mockSelect,
  }));
  return { mockFrom, mockSelect, mockOrder };
});

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: mockFrom,
  },
}));

describe('ServicesBento', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default success response
    mockOrder.mockResolvedValue({
      data: [
        { id: '1', title: 'Service 1', icon_name: 'Code2', focus_text: 'Text 1' },
        { id: '2', title: 'Service 2', icon_name: 'Smartphone', focus_text: 'Text 2' }
      ],
      error: null,
    });
  });

  it('fetches services on mount', async () => {
    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ServicesBento />
        </BrowserRouter>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Service 1')).toBeInTheDocument();
    });

    expect(mockFrom).toHaveBeenCalledWith('services');
    expect(mockSelect).toHaveBeenCalledWith('*');
    expect(mockOrder).toHaveBeenCalledWith('created_at', { ascending: true });
    expect(mockFrom).toHaveBeenCalledTimes(1);
  });

  it('uses cached data on remount (performance improvement)', async () => {
    const queryClient = new QueryClient();
    const Wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          {children}
        </BrowserRouter>
      </QueryClientProvider>
    );

    const { unmount } = render(
      <ServicesBento />,
      { wrapper: Wrapper }
    );

    await waitFor(() => {
      expect(screen.getByText('Service 1')).toBeInTheDocument();
    });

    expect(mockFrom).toHaveBeenCalledTimes(1);

    unmount();

    // Re-render with same query client (via Wrapper)
    render(
      <ServicesBento />,
      { wrapper: Wrapper }
    );

    await waitFor(() => {
      expect(screen.getByText('Service 1')).toBeInTheDocument();
    });

    // Should NOT fetch again because of staleTime
    expect(mockFrom).toHaveBeenCalledTimes(1);
  });
});
