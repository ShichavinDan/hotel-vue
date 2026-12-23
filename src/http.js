import { apiBase } from './apiConfig'

export async function send(path, { method = 'GET', payload, token, timeout = 12000 } = {}) {
  const headers = { Accept: 'application/json' }
  if (token !== undefined) headers.Authorization = 'Bearer ' + token

  let body = payload
  if (payload !== undefined && !(payload instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(payload)
  }

  const response = await fetch(apiBase + path, {
    method, headers, body, signal: AbortSignal.timeout(timeout),
  })
  const data = await response.json().catch(() => null)
  return { response, data }
}

export function checkValidation(data) {
  const fields = data?.errors ?? data?.error?.errors
  if (fields) throw new Error(Object.values(fields).flat().join(' '))
}
