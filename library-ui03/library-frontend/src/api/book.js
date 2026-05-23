import request from './request'

export function getBookList(params) {
  return request.get('/books', { params })
}

export function addBook(data) {
  return request.post('/books', data)
}

export function updateBook(data) {
  return request.put('/books', data)
}

export function deleteBook(id) {
  return request.delete(`/books/${id}`)
}
