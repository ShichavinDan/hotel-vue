import { send, checkValidation } from './http'

export async function guestRequest(path, payload) {
  let result
  try {
    result = await send(path, { method: payload === undefined ? 'GET' : 'POST', payload })
  } catch {
    if (path === '/booking') {
      const error = new Error('Сервер не подтвердил отправку. Заявка могла быть создана.')
      error.submissionUnconfirmed = true
      throw error
    }
    throw new Error('Сервер недоступен. Не удалось загрузить актуальные данные.')
  }

  const { response, data: body } = result
  if (path.startsWith('/booking/') && [403, 404].includes(body?.error?.code ?? response.status)) {
    throw new Error('Заявка с таким кодом не найдена.')
  }
  if (!response.ok || body?.error) {
    checkValidation(body)
    throw new Error(`Сервер отклонил запрос (HTTP ${body?.error?.code ?? response.status}).`)
  }
  if (!body) throw new Error('Сервер вернул ответ в неизвестном формате.')
  return body.data ?? body
}
