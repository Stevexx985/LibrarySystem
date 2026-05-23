import request from './request'

export function loginAPI(data) { return request.post('/users/login', data) }
