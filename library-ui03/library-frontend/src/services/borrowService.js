import * as borrowApi from '../api/borrow'

export const borrowService = {
  async getList(params) {
    return borrowApi.getBorrowRecords(params)
  },

  async borrow(data) {
    return borrowApi.borrowBook(data)
  },

  async returnBook(borrowId) {
    return borrowApi.returnBook(borrowId)
  },

  async renew(borrowId) {
    return borrowApi.renewBook(borrowId)
  },

  async markLost(borrowId) {
    return borrowApi.markLost(borrowId)
  },

  async markDamage(borrowId) {
    return borrowApi.markDamage(borrowId)
  }
}

export default borrowService
