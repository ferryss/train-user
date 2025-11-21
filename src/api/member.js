import { post, get } from './request'

export function register(mobile, code) {
  return post('/member/register', { mobile, code })
}

export function sendCode(mobile) {
  return get('/member/code', { mobile })
}