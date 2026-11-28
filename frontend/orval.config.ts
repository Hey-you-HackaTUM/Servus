import { defineConfig } from 'orval'

// Generates the typed API client and React Query hooks from the backend's OpenAPI schema.
// After changing backend routes or models: npm run api:generate (and commit the result).
export default defineConfig({
  heyYou: {
    input: '../backend/openapi.json',
    output: {
      mode: 'tags-split',
      target: 'src/api/generated/endpoints.ts',
      schemas: 'src/api/generated/model',
      client: 'react-query',
      httpClient: 'fetch',
      clean: true,
      override: {
        mutator: { path: 'src/api/http.ts', name: 'http' },
        fetch: { includeHttpResponseReturnType: false },
      },
    },
  },
})
