import request from './request'

export function getReaderList(params) {
  return request.get('/readers', { params })
}

export function addReader(data) {
  return request.post('/readers', data)
}

export function updateReader(data) {
  return request.put('/readers', data)
}

export function deleteReader(id) {
  return request.delete(`/readers/${id}`)
}
