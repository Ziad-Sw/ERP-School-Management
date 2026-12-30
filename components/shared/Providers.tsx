'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { initMocks } from '@/mocks/init';

/**
 * One query client per document, not per mount: switching locale remounts the
 * locale layout, and a fresh client there would drop every cached page and refetch
 * it before the mock worker is listening.
 */
let browserQueryClient: QueryClient | undefined;

function getQueryClient() {
  if (!browserQueryClient) {
    browserQueryClient = new QueryClient({
      defaultOptions: {
        queries: {
          refetchOnWindowFocus: false,
          retry: 1,
        },
      },
    });
  }

  return browserQueryClient;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(getQueryClient);

  useEffect(() => {
    void initMocks();
  }, []);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
