import { defineConfig } from 'orval'

// Generates everything the frontend knows about the API from the backend's description of it
// (../backend/openapi.json, which the backend exports itself: ./gradlew test -PupdateOpenApi).
// After the description changed: npm run api:client (and commit the result).
const input = '../backend/openapi.json'

export default defineConfig({
  // typed request functions and React Query hooks
  client: {
    input,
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
  // next to them (*.zod.ts) the limits of every input: lengths, patterns and counts, so forms name them without repeating them
  limits: {
    input,
    output: {
      mode: 'tags-split',
      target: 'src/api/generated/endpoints.ts',
      client: 'zod',
      fileExtension: '.zod.ts',
    },
  },
})
