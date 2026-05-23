import request from './request'

export function getCompensationList(params) { return request.get('/compensations', { params }) }
export function generateCompensation(data) { return request.post('/compensations/generate', data) }
export function payCompensation(id) { return request.put(`/compensations/pay/${id}`) }
