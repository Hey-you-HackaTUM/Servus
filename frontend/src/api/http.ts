// The one place where requests leave the app. The generated client (src/api/generated) uses it.
// While developing, Vite forwards /api to the backend (see vite.config.ts).

/** A request the server refused. `detail` is its reason in words for the person using the page. */
export class ApiError extends Error {
  status: number // 0: the server did not answer at all
  detail: string

  constructor(status: number, detail: string) {
    super(detail || `Request failed: ${status}`)
    this.status = status
    this.detail = detail
  }

  /**
   * A clear "no" (4xx): asking again will not help. Anything else may pass: a hiccup of the network or
   * the server, or "too many requests" (429), which means "not now".
   */
  get refused(): boolean {
    return this.status >= 400 && this.status < 500 && this.status !== 429
  }
}

type Sender = (url: string, options?: RequestInit) => Promise<Response>

// What sends a request. The quest desk puts its own sender here, one that adds the access token where a
// request needs it (features/identity). The public pages keep this plain one and never load that code.
let send: Sender = (url, options) => fetch(url, options)

/** Called once by an app that has to sign its requests. */
export function sendRequestsWith(sender: Sender): void {
  send = sender
}

/** JSON, text (the QR codes are SVG) or a file, as the server labels its answer. */
function readBody(response: Response): Promise<unknown> {
  const type = response.headers.get('content-type') ?? ''
  if (type.includes('json')) return response.json()
  return type.startsWith('image/svg') || type.startsWith('text/') ? response.text() : response.blob()
}

export async function http<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await send(url, options).catch((failure: unknown) => {
    // a request given up on purpose (a page was left) is not a failure of the server
    throw failure instanceof DOMException && failure.name === 'AbortError' ? failure : new ApiError(0, '')
  })
  const body = await readBody(response)
  if (!response.ok) {
    // errors are problem details (RFC 9457): {"status": 404, "detail": "Challenge not found"}
    const detail = typeof body === 'object' && body !== null && 'detail' in body && typeof body.detail === 'string' ? body.detail : ''
    throw new ApiError(response.status, detail)
  }
  return body as T
}

export type ErrorType<_Error> = ApiError
