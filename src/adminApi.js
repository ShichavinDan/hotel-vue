import { send, checkValidation } from './http'
import { session } from './session'

export async function adminRequest(path, method = 'GET', payload) {
  const { response, data } = await send(path, { method, payload, token: session.token })
  if (!response.ok || data?.error) {
    checkValidation(data)
    throw new Error(data?.error?.message || data?.message || 'Ошибка сервера (HTTP ' + response.status + ').')
  }
  return data?.data ?? data
}
