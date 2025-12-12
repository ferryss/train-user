import axios from 'axios'
import store from '@/store'
import router from '@/router'
import { message } from 'ant-design-vue'

const host = process.env.VUE_APP_API_HOST
const port = process.env.VUE_APP_API_PORT
const API_BASE = process.env.NODE_ENV === 'development'
  ? ''
  : (process.env.VUE_APP_API_BASE || (host && port ? `http://${host}:${port}` : ''))

function tryParseJSON(raw) {
  try { return JSON.parse(raw) } catch (_) { return raw }
}

function safeBigIntJSON(raw) {
  if (typeof raw !== 'string') return raw
  try {
    const normalized = raw
      .replace(/("id"\s*:\s*)(\d{16,})/g, '$1"$2"')
      .replace(/("memberId"\s*:\s*)(\d{16,})/g, '$1"$2"')
    return JSON.parse(normalized)
  } catch (e) {
    return tryParseJSON(raw)
  }
}

const instance = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  transformResponse: [function (data, headers) {
    const ct = headers && (headers['content-type'] || headers['Content-Type'])
    if (ct && ct.includes('application/json')) {
      return safeBigIntJSON(data)
    }
    return data
  }]
})

instance.interceptors.request.use(
  config => {
    const method = (config.method || 'GET').toUpperCase()
    const url = (config.baseURL || '') + (config.url || '')
    console.log('[request]', method, url, {
      headers: config.headers,
      params: config.params,
      data: config.data
    })
    const token = store.getters && store.getters.token
    if (token) {
      config.headers = config.headers || {}
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  error => {
    console.error('[request:error]', error)
    return Promise.reject(error)
  }
)

instance.interceptors.response.use(
  response => {
    const url = response.config && response.config.url
    console.log('[response]', response.status, url, response.data)
    const data = response && response.data
    const hasSuccess = data && typeof data === 'object' && Object.prototype.hasOwnProperty.call(data, 'success')
    if (hasSuccess && !(data.success === true || data.success === 'true')) {
      const err = new Error((data && (data.message || data.msg || data.error || '请求失败')) || '请求失败')
      err.response = response
      return Promise.reject(err)
    }
    return response
  },
  error => {
    if (error.response) {
      const url = error.response.config && error.response.config.url
      const status = error.response.status
      console.error('[response:error]', status, url, error.response.data)
      if (status === 401) {
        router.push('/login')
        message.error('登录超时或未登录')
        try { store.dispatch('logout') } catch (e) { console.log(e && e.message) }
      }
    } else {
      console.error('[response:error]', error.message || error)
    }
    return Promise.reject(error)
  }
)

export function get(path, params) {
  return instance.get(path, { params }).then(res => res.data)
}

export function post(path, data) {
  return instance.post(path, data).then(res => res.data)
}

export function del(path) {
  return instance.delete(path).then(res => res.data)
}

export { API_BASE }
