import * as bookApi from '../api/book'

export const bookService = {
  async getList(params) {
    return bookApi.getBookList(params)
  },

  async add(book) {
    return bookApi.addBook(book)
  },

  async update(book) {
    return bookApi.updateBook(book)
  },

  async delete(id) {
    return bookApi.deleteBook(id)
  }
}

export default bookService
