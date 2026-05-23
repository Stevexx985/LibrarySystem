import request from './request'

export function getBorrowRecords(params) {
  return request.get('/borrow/list', { params })
}

export function borrowBook(data) {
  return request.post('/borrow/add', data)
}

export function returnBook(borrowId) {
  return request.post(`/borrow/return/${borrowId}`)
}

export function renewBook(borrowId) {
  return request.post(`/borrow/renew/${borrowId}`)
}

export function markLost(borrowId) {
  return request.post(`/borrow/lost/${borrowId}`)
}

export function markDamage(borrowId) {
  return request.post(`/borrow/damage/${borrowId}`)
}
