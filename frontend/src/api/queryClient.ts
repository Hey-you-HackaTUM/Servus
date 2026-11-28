import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './http'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2000,
      // Network hiccups and short restarts: try again. A clear "no" from the server: don't.
      retry: (count, error) => count < 3 && !(error instanceof ApiError && error.status < 500),
    },
  },
})
