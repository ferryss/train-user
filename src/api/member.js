import { post, get, del } from './request'

export function register(mobile, code) {
  return post('/member/member/register', { mobile, code })
}

export function sendCode(mobile) {
  return get('/member/member/code', { mobile })
}

export function listPassengers(size, page) {
  return get('/member/passenger/list', { size, page })
}

export function savePassenger(payload) {
  return post('/member/passenger/save', payload)
}

export function updatePassenger(payload) {
  return post('/member/passenger/update', payload)
}

export function deletePassenger(id) {
  return del(`/member/passenger/${id}`)
}

export function getPassenger(id) {
  return get(`/member/passenger/${id}`)
}

export function getAllPassengers() {
  return get('/member/member/passenger')
}

export function queryMemberTicketList(page, size) {
  return get('/member/ticket/query-list', { page, size })
}
