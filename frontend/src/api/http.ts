// The one place where requests leave the app. The generated client (src/api/generated) uses it.
// In dev mode, Vite forwards /api to http://localhost:8000 (see vite.config.ts).

export class ApiError extends Error {
  status: number
  detail: string

  constructor(status: number, detail: string) {
    super(detail || `Request failed: ${status}`)
    this.status = status
    this.detail = detail
  }
}

export async function http<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options)
  const body = res.headers.get('content-type')?.includes('application/json') ? await res.json() : await res.blob()
  if (!res.ok) throw new ApiError(res.status, typeof body?.detail === 'string' ? body.detail : '')
  return body as T
}

export type ErrorType<_Error> = ApiError
