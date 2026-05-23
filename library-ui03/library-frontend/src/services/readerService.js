import * as readerApi from '../api/reader'

export const readerService = {
  async getList(params) {
    return readerApi.getReaderList(params)
  },

  async add(reader) {
    return readerApi.addReader(reader)
  },

  async update(reader) {
    return readerApi.updateReader(reader)
  },

  async delete(id) {
    return readerApi.deleteReader(id)
  }
}

export default readerService
