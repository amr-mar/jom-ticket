const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8766').replace(/\/$/, '')

export async function api(path, session, options = {}) {
  const headers = new Headers(options.headers || {})

  if (session?.access_token) {
    headers.set('Authorization', `Bearer ${session.access_token}`)
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response
  try {
    response = await fetch(`${apiBaseUrl}${path}`, { ...options, headers })
  } catch {
    throw new Error('Could not reach the API. Check that the backend is running and its URL is correct.')
  }

  if (response.status === 204) return null

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const detail = payload?.detail
    throw new Error(typeof detail === 'string' ? detail : 'The request failed. Please try again.')
  }
  return payload
}
