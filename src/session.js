import { send, checkValidation } from './http'

const STORAGE_KEYS = {
  token: 'hotel_session_token',
  role: 'hotel_session_role',
  login: 'hotel_session_login',
}

function readStorage(key) {
  try {
    return localStorage.getItem(key) || ''
  } catch {
    return ''
  }
}

function writeStorage(key, value) {
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
  } catch {
    // ignore storage errors
  }
}

export const session = {
  token: readStorage(STORAGE_KEYS.token),
  role: readStorage(STORAGE_KEYS.role),
  login: readStorage(STORAGE_KEYS.login),
}

const listeners = new Set()

export function onSessionChange(callback) {
  listeners.add(callback)
  return () => listeners.delete(callback)
}

export function setSession({ token, role = '', login = '' }) {
  session.token = token
  session.role = role
  session.login = login
  writeStorage(STORAGE_KEYS.token, token)
  writeStorage(STORAGE_KEYS.role, role)
  writeStorage(STORAGE_KEYS.login, login)
  listeners.forEach((callback) => callback({ ...session }))
}

export function clearSession() {
  setSession({ token: '', role: '', login: '' })
}

async function detectRole(token) {
  try {
    const { response, data } = await send('/user', { token, timeout: 8000 })
    if (response.ok && data && !data.error) return 'admin'
  } catch {
    // default to manager when admin probe fails
  }
  return 'manager'
}

export function isLocalSession() {
  return session.token.startsWith('local-')
}

export async function signIn(login, password) {
  let result
  try {
    result = await send('/login', { method: 'POST', payload: { login, password }, timeout: 3500 })
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      throw new Error('Сервер не ответил на запрос входа.')
    }
    throw new Error('Не удалось подключиться к серверу входа.')
  }

  const { response, data } = result
  const errorCode = Number(data?.error?.code ?? response.status)

  if (!response.ok || data?.error) {
    checkValidation(data)
    if ([400, 401, 403, 422].includes(errorCode)) {
      throw new Error('Неверный логин или пароль.')
    }
    throw new Error(`Ошибка сервера при входе (HTTP ${errorCode}).`)
  }

  const token =
    data?.data?.user_token ??
    data?.user_token ??
    data?.token ??
    data?.access_token ??
    data?.data?.token ??
    data?.data?.access_token

  if (typeof token !== 'string' || !token.trim()) {
    throw new Error('Сервер не вернул токен входа.')
  }

  const cleanToken = token.trim()
  const role = await detectRole(cleanToken)
  setSession({ token: cleanToken, role, login })

  return { token: cleanToken, role, login }
}

export async function signOut(token) {
  clearSession()
  if (token && !token.startsWith('local-')) {
    const { response, data } = await send('/logout', { token, timeout: 8000 })
    if (!response.ok || data?.error) throw new Error('Сервер не подтвердил выход.')
  }
}
